import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  configFromEnv,
  createDownloadGate,
  isOpenAt,
  parseRange,
  RELEASES,
  signPayload,
  verifyPayload,
} from "./download-gate.mjs";
import { openReservationStore } from "./reservation-store.mjs";

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

test("range parsing accepts bounded, open, and suffix ranges", () => {
  assert.deepEqual(parseRange("bytes=10-19", 100), { start: 10, end: 19 });
  assert.deepEqual(parseRange("bytes=90-", 100), { start: 90, end: 99 });
  assert.deepEqual(parseRange("bytes=-5", 100), { start: 95, end: 99 });
  assert.equal(parseRange("bytes=100-", 100), false);
  assert.equal(parseRange("items=0-1", 100), false);
});

test("the download releases expose PrimaLauncher alpha for Windows and Linux preview", () => {
  assert.equal(RELEASES.length, 2);
  const windows = RELEASES.find((release) => release.id === "windows");
  const linux = RELEASES.find((release) => release.id === "linux");
  assert.ok(windows);
  assert.equal(windows.platform, "windows");
  assert.equal(windows.filename, "PrimaLauncher-26.1.0-alpha.8-b20261219-x64.exe");
  assert.equal(windows.bytes, 114_258_380);
  assert.equal(
    windows.sha256,
    "b244a063b099fd5cd2bb121cbed1ef31a9fae74e5b8cc66b43a8a0792797dc40",
  );
  assert.ok(linux);
  assert.equal(linux.platform, "linux");
  assert.equal(linux.filename, "PrimaLauncher-26.1.0-alpha.8-linux-x64.tar.gz");
  assert.equal(linux.bytes, 125_657_131);
  assert.equal(
    linux.sha256,
    "7c74be0d5982636e987780d08244ede2c4754af542baa82bc50a8fa55acdedf1",
  );
});

test("signed cookies reject tampering and expiry", () => {
  const secret = "x".repeat(48);
  const token = signPayload({ email: "alphatest1@oxygenai.top", exp: 2_000 }, secret);
  assert.equal(verifyPayload(token, secret, 1_000).email, "alphatest1@oxygenai.top");
  assert.equal(verifyPayload(token.slice(0, -1) + "A", secret, 1_000), null);
  assert.equal(verifyPayload(token, secret, 2_001), null);
});

test("opening time is inclusive and based on the supplied clock", () => {
  const openAt = Date.parse("2026-11-22T20:45:00+08:00");
  assert.equal(isOpenAt(openAt, openAt - 1), false);
  assert.equal(isOpenAt(openAt, openAt), true);
});

test("the software changelog serves the authoritative Beta 8 release", async () => {
  const releaseUrl =
    "https://oxygen.test/products/release-notes/prima-software.json";
  const releaseDocument = {
    schema: "prima-software-releases/v1",
    generated_at: "2026-12-14T00:00:00+08:00",
    releases: [
      {
        version: "v26.0 Beta 8",
        build: "1078",
        channel: "BetaA / BetaB",
        published_at: "2026-12-14",
        status: "current",
        title: {
          zh: "Prima BetaA / BetaB 版本更新公告",
          en: "Prima BetaA / BetaB release notes",
        },
        summary: {
          zh: "本次版本同时面向 BetaA、BetaB 两条测试分支推送。",
          en: "This release ships to both BetaA and BetaB.",
        },
        release_url: "/news/prima-beta-8/",
        changes: [
          {
            title: { zh: "Harness 第二代重构", en: "Second-generation Harness rewrite" },
            body: { zh: "前端及配套后端从零重构。", en: "The frontend and backend were rebuilt." },
            tickets: ["#0021"],
          },
        ],
      },
    ],
  };
  const fakeFetch = async (input) => {
    assert.equal(String(input), releaseUrl);
    return new Response(JSON.stringify(releaseDocument), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
  const gate = createDownloadGate({
    config: {
      openAt: Date.parse("2026-11-22T20:45:00+08:00"),
      publicUrl: "http://127.0.0.1:1",
      reservationOpenAt: Date.parse("2026-12-14T00:00:00+08:00"),
      reservationCloseAt: Date.parse("2026-12-19T00:00:00+08:00"),
      sessionSecret: "s".repeat(48),
      cookieDomain: "",
      secureCookies: false,
      fileRoot: tmpdir(),
      staticDir: "",
      allowedSubjects: new Set(),
      subjectEmails: new Map(),
      releases: [],
      softwareReleaseUrl: releaseUrl,
    },
    fetch: fakeFetch,
  });
  const port = await listen(gate);
  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/changelog/api/releases`,
    );
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.source, releaseUrl);
    assert.equal(body.releases.length, 1);
    assert.equal(body.releases[0].version, "v26.0 Beta 8");
    assert.equal(body.releases[0].build, "1078");
    assert.equal(body.releases[0].channel, "BetaA / BetaB");
    assert.equal(body.releases[0].published_at, "2026-12-14");
  } finally {
    await close(gate);
  }
});

test("open gate serves public files and scoped sessions", async () => {
  const fileRoot = mkdtempSync(join(tmpdir(), "prima-download-gate-"));
  for (const release of RELEASES) {
    writeFileSync(join(fileRoot, release.filename), "download-test-bytes");
  }
  const fixture = RELEASES.map((release) => ({ ...release, bytes: 19 }));

  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key" };
  let issuer = "";
  const idToken = () => {
    const header = Buffer.from(
      JSON.stringify({ alg: "RS256", typ: "JWT", kid: "test-key" }),
    ).toString("base64url");
    const claims = Buffer.from(
      JSON.stringify({
        iss: issuer,
        aud: "oa_test",
        token_use: "id",
        sub: "alpha-sub",
        email: "AlphaTest1@oxygenai.top",
        email_verified: true,
        account_type: "user",
        exp: Math.floor(Date.now() / 1000) + 600,
      }),
    ).toString("base64url");
    const signature = sign(
      "RSA-SHA256",
      Buffer.from(`${header}.${claims}`),
      privateKey,
    ).toString("base64url");
    return `${header}.${claims}.${signature}`;
  };
  const account = createServer((request, response) => {
    if (request.url === "/oauth2/token") {
      response.setHeader("content-type", "application/json");
      response.end(
        JSON.stringify({
          access_token: "access-test",
          id_token: idToken(),
        }),
      );
      return;
    }
    if (request.url === "/.well-known/jwks.json") {
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify({ keys: [jwk] }));
      return;
    }
    if (request.url === "/oauth2/userinfo") {
      response.setHeader("content-type", "application/json");
      response.end(
        JSON.stringify({
          sub: "alpha-sub",
          email_verified: true,
          account_type: "user",
          name: "Alpha Test 1",
        }),
      );
      return;
    }
    response.statusCode = 404;
    response.end();
  });
  const issuerPort = await listen(account);
  issuer = `http://127.0.0.1:${issuerPort}`;
  const now = Date.parse("2026-11-22T20:45:01+08:00");
  const secret = "s".repeat(48);
  const config = {
    openAt: Date.parse("2026-11-22T20:45:00+08:00"),
    publicUrl: "http://127.0.0.1:1",
    issuer,
    clientId: "oa_test",
    scopes: "openid profile email",
    sessionSecret: secret,
    cookieDomain: "",
    secureCookies: false,
    fileRoot,
    staticDir: "",
    allowedSubjects: new Set(["alpha-sub"]),
    subjectEmails: new Map([["alpha-sub", "alphatest1@oxygenai.top"]]),
    releases: fixture,
  };
  const gate = createDownloadGate({ config, now: () => now });
  const gatePort = await listen(gate);
  const base = `http://127.0.0.1:${gatePort}`;
  const siteGate = createDownloadGate({
    config: {
      ...config,
      allowedSubjects: new Set(),
      subjectEmails: new Map(),
    },
    now: () => now,
  });
  const siteGatePort = await listen(siteGate);
  const siteBase = `http://127.0.0.1:${siteGatePort}`;

  try {
    const publicStatus = await fetch(`${base}/download/api/status`).then((response) =>
      response.json(),
    );
    assert.equal(publicStatus.authorized, false);
    assert.equal(publicStatus.releases.length, fixture.length);

    const publicVerify = await fetch(`${base}/download/api/auth/verify`);
    assert.equal(publicVerify.status, 204);

    const publicDownload = await fetch(
      `${base}/download/api/files/windows`,
      { headers: { range: "bytes=0-3" } },
    );
    assert.equal(publicDownload.status, 206);
    assert.equal(await publicDownload.text(), "down");

    const start = await fetch(`${base}/download/api/auth/start`, {
      redirect: "manual",
    });
    assert.equal(start.status, 303);
    const location = new URL(start.headers.get("location"));
    const flowCookie = start.headers.get("set-cookie").split(";")[0];
    const state = location.searchParams.get("state");
    const callback = await fetch(
      `${base}/download/api/auth/callback?code=test&state=${encodeURIComponent(state)}`,
      {
        redirect: "manual",
        headers: { cookie: flowCookie },
      },
    );
    assert.equal(callback.status, 303);
    const sessionCookie = callback.headers
      .getSetCookie()
      .find((value) => value.startsWith("prima_download_session="))
      .split(";")[0];
    const status = await fetch(`${base}/download/api/status`, {
      headers: { cookie: sessionCookie },
    }).then((response) => response.json());
    assert.equal(status.authorized, true);
    assert.equal(status.account.email, "alphatest1@oxygenai.top");
    assert.equal(status.releases.length, fixture.length);

    const download = await fetch(`${base}/download/api/files/windows`, {
      headers: { cookie: sessionCookie, range: "bytes=0-3" },
    });
    assert.equal(download.status, 206);
    assert.equal(await download.text(), "down");

    const siteStart = await fetch(
      `${siteBase}/download/api/auth/start?mode=site`,
      { redirect: "manual" },
    );
    assert.equal(siteStart.status, 303);
    const siteLocation = new URL(siteStart.headers.get("location"));
    const siteFlowCookie = siteStart.headers.get("set-cookie").split(";")[0];
    assert.equal(
      siteLocation.pathname,
      "/oauth2/authorize",
    );
    assert.equal(siteLocation.searchParams.get("prompt"), "consent");
    const siteState = siteLocation.searchParams.get("state");
    const siteCallback = await fetch(
      `${siteBase}/download/api/auth/callback?code=test&state=${encodeURIComponent(siteState)}`,
      {
        redirect: "manual",
        headers: { cookie: siteFlowCookie },
      },
    );
    assert.equal(siteCallback.status, 303);
    assert.equal(siteCallback.headers.get("location"), "/?auth=ok");
    const siteSessionCookie = siteCallback.headers
      .getSetCookie()
      .find((value) => value.startsWith("prima_download_session="))
      .split(";")[0];
    const siteDownloadStatus = await fetch(`${siteBase}/download/api/status`, {
      headers: { cookie: siteSessionCookie },
    }).then((response) => response.json());
    assert.equal(siteDownloadStatus.signed_in, false);
    assert.equal(siteDownloadStatus.authorized, false);
  } finally {
    await close(siteGate);
    await close(gate);
    await close(account);
  }
});

test("closed gate does not start a login flow", async () => {
  const config = {
    openAt: Date.parse("2026-11-22T20:45:00+08:00"),
    publicUrl: "http://127.0.0.1:1",
    issuer: "http://127.0.0.1:2",
    clientId: "oa_test",
    scopes: "openid profile email",
    sessionSecret: "s".repeat(48),
    cookieDomain: "",
    secureCookies: false,
    fileRoot: tmpdir(),
    staticDir: "",
    allowedSubjects: new Set(["alpha-sub"]),
    subjectEmails: new Map([["alpha-sub", "alphatest1@oxygenai.top"]]),
    releases: [],
  };
  const gate = createDownloadGate({
    config,
    now: () => Date.parse("2026-11-22T20:44:59+08:00"),
  });
  const port = await listen(gate);
  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/download/api/auth/start`,
      { redirect: "manual" },
    );
    assert.equal(response.status, 303);
    assert.match(response.headers.get("location"), /auth_error=not_open/);
  } finally {
    await close(gate);
  }
});

test("reservation API requires a signed account, stores unique subjects, and exposes an admin list", async () => {
  const now = Date.parse("2026-12-14T00:00:01+08:00");
  const openAt = Date.parse("2026-12-14T00:00:00+08:00");
  const secret = "r".repeat(48);
  const config = {
    openAt: Date.parse("2026-11-22T20:45:00+08:00"),
    publicUrl: "http://127.0.0.1:1",
    issuer: "http://127.0.0.1:2",
    clientId: "oa_test",
    scopes: "openid profile email",
    sessionSecret: secret,
    cookieDomain: "",
    secureCookies: false,
    fileRoot: tmpdir(),
    staticDir: "",
    allowedSubjects: new Set(),
    subjectEmails: new Map(),
    releases: [],
    reservationOpenAt: openAt,
    reservationCloseAt: openAt + 5 * 24 * 60 * 60 * 1000,
    reservationAdminToken: "admin-secret",
  };
  const reservationStore = openReservationStore(":memory:");
  const gate = createDownloadGate({
    config,
    now: () => now,
    reservationStore,
  });
  const port = await listen(gate);
  const base = `http://127.0.0.1:${port}`;
  const session = signPayload(
    {
      sub: "reservation-subject",
      email: "",
      name: "Reservation User",
      accountType: "user",
      kind: "reservation",
      csrf: "csrf-token",
      exp: now + 60_000,
    },
    secret,
  );
  const cookieHeader = `prima_download_session=${session}`;
  const downloadSession = signPayload(
    {
      sub: "reservation-subject",
      email: "alpha@oxygenai.top",
      name: "Download Session",
      kind: "download",
      exp: now + 60_000,
    },
    secret,
  );

  try {
    const anonymous = await fetch(`${base}/reservation/api/status`).then((response) =>
      response.json(),
    );
    assert.equal(anonymous.open, true);
    assert.equal(anonymous.count, 0);
    assert.equal(anonymous.signed_in, false);
    assert.equal(anonymous.login_path, "/reservation/api/auth/start");

    const downloadOnly = await fetch(`${base}/reservation/api/status`, {
      headers: {
        cookie: `prima_download_session=${downloadSession}`,
      },
    }).then((response) => response.json());
    assert.equal(downloadOnly.signed_in, false);

    const start = await fetch(`${base}/reservation/api/auth/start`, {
      redirect: "manual",
    });
    assert.equal(start.status, 303);
    assert.match(
      start.headers.get("location"),
      /\/oauth2\/authorize\?/,
    );
    assert.match(start.headers.get("set-cookie"), /prima_download_flow=/);

    const unauthorized = await fetch(`${base}/reservation/api/reserve`, {
      method: "POST",
      headers: {
        "x-prima-csrf": "csrf-token",
      },
    });
    assert.equal(unauthorized.status, 401);

    const reserved = await fetch(`${base}/reservation/api/reserve`, {
      method: "POST",
      headers: {
        cookie: cookieHeader,
        "x-prima-csrf": "csrf-token",
      },
    }).then((response) => response.json());
    assert.equal(reserved.count, 1);
    assert.equal(reserved.already_reserved, false);

    const duplicate = await fetch(`${base}/reservation/api/reserve`, {
      method: "POST",
      headers: {
        cookie: cookieHeader,
        "x-prima-csrf": "csrf-token",
      },
    }).then((response) => response.json());
    assert.equal(duplicate.count, 1);
    assert.equal(duplicate.already_reserved, true);

    const status = await fetch(`${base}/reservation/api/status`, {
      headers: { cookie: cookieHeader },
    }).then((response) => response.json());
    assert.equal(status.signed_in, true);
    assert.equal(status.reserved, true);
    assert.equal(status.count, 1);
    assert.equal(status.account.name, "Reservation User");
    assert.equal(status.close_at, "2026-12-18T16:00:00.000Z");
    assert.equal(status.duration_days, 5);

    const admin = await fetch(`${base}/reservation/api/admin/list`, {
      headers: { authorization: "Bearer admin-secret" },
    }).then((response) => response.json());
    assert.equal(admin.count, 1);
    assert.equal(admin.accounts[0].subject, "reservation-subject");
    assert.equal(admin.accounts[0].name, "Reservation User");
  } finally {
    await close(gate);
    reservationStore.close();
  }
});

test("reservation window defaults to 2027-01-01 00:00 +08:00 and honours PRIMA_RESERVATION_CLOSE_AT", () => {
  const baseEnv = {
    PRIMA_DOWNLOAD_OIDC_CLIENT_ID: "oa_test",
    PRIMA_DOWNLOAD_SESSION_SECRET: "s".repeat(48),
  };
  const defaults = configFromEnv(baseEnv);
  assert.equal(new Date(defaults.reservationOpenAt).toISOString(), "2026-12-13T16:00:00.000Z");
  assert.equal(new Date(defaults.reservationCloseAt).toISOString(), "2026-12-31T16:00:00.000Z");

  const extended = configFromEnv({
    ...baseEnv,
    PRIMA_RESERVATION_CLOSE_AT: "2027-01-02T00:00:00+08:00",
  });
  assert.equal(extended.reservationCloseAt, Date.parse("2027-01-02T00:00:00+08:00"));
  assert.throws(
    () => configFromEnv({ ...baseEnv, PRIMA_RESERVATION_CLOSE_AT: "2026-12-01T00:00:00+08:00" }),
    /after PRIMA_RESERVATION_OPEN_AT/,
  );
});

test("reservation API rejects requests outside the five-day window", async () => {
  const reservationOpenAt = Date.parse("2026-12-14T00:00:00+08:00");
  let observed = reservationOpenAt - 1;
  const config = {
    openAt: Date.parse("2026-11-22T20:45:00+08:00"),
    publicUrl: "http://127.0.0.1:1",
    issuer: "http://127.0.0.1:2",
    clientId: "oa_test",
    scopes: "openid profile email",
    sessionSecret: "r".repeat(48),
    cookieDomain: "",
    secureCookies: false,
    fileRoot: tmpdir(),
    staticDir: "",
    allowedSubjects: new Set(),
    subjectEmails: new Map(),
    releases: [],
    reservationOpenAt,
    reservationCloseAt: reservationOpenAt + 5 * 24 * 60 * 60 * 1000,
    reservationDbPath: ":memory:",
    reservationAdminToken: "",
  };
  const gate = createDownloadGate({
    config,
    now: () => observed,
  });
  const port = await listen(gate);
  const base = `http://127.0.0.1:${port}`;
  try {
    const early = await fetch(`${base}/reservation/api/reserve`, {
      method: "POST",
    });
    assert.equal(early.status, 403);

    observed = config.reservationCloseAt;
    const late = await fetch(`${base}/reservation/api/reserve`, {
      method: "POST",
    });
    assert.equal(late.status, 410);
  } finally {
    await close(gate);
  }
});
