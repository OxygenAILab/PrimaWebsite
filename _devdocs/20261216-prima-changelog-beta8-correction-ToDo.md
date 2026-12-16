# Prima changelog Beta 8 source correction - 2026-12-16

## Scope

- [x] Reject OxygenAI blog RSS and Prima Service component releases as changelog sources.
- [x] Publish a dedicated `prima-software-releases/v1` feed from OxygenAI.
- [x] Read the feed through the same-origin `/changelog/api/releases` BFF.
- [x] Replace product aggregation with version, build, channel, date, and change records.
- [x] Migrate the client cache so old release groups cannot survive an update.
- [x] Deploy the Oxygen feed and verify the public JSON response.
- [x] Deploy the Prima BFF and static site.
- [x] Verify only `v26.0 Beta 8`, build `1078`, and eight changes are visible.

## Local verification

- `npm run lint`: passed.
- `npm run test:gate`: 9/9 passed.
- `npm run build`: passed.
- Built assets: `main-D2S8FvRl.js`, `main-DJzTW26K.css`.
- Source JSON: `v26.0 Beta 8`, build `1078`, channel `BetaA / BetaB`, date `2026-12-14`, eight changes.
- Source JSON SHA-256: `85BE49334500B5C3F381ED010B9D5113B2EAABAAEB62DB3391D9D66DCEE393E3`.
- BFF SHA-256: `2A96CBB7964AF8FBA6DB4414F89D9473F283B5FDEBFFDBBA9DD97E3E124BC02C`.
- Static archive SHA-256: `38351087D3F6147F8ED8B7A33A4F0AD7B7FDD0A5C25EB09D8F2768AFDDF85057`.
- Live Oxygen feed returns `application/json` with schema `prima-software-releases/v1`, one release, and eight changes.
- Live Prima BFF returns the Oxygen source, one release, build `1078`, and no PrimaLauncher or Alpha component records.
- Live desktop `1440x1000` and mobile `390x844` Playwright checks show one release, eight changes, valid Oxygen links, no horizontal overflow, and no console errors.
- Service worker cache advanced to `prima-site-v19`.

## Deployment

- Oxygen commit: `429400d`.
- Prima commit: `909d6bc`.
- Static backup:
  `/opt/1panel/www/sites/prima.oxygenai.top/backups/index-before-20261216-beta8.tar.gz`.
- Static backup SHA-256:
  `c2e8e7e40de858a9f9e9a887d40649689bf93ad18d8b673d46708d51e3097b03`.
- BFF backup:
  `/opt/prima-download-gate/download-gate.mjs.before-20261216-beta8`.
- Visual evidence: `changelog-beta8-desktop.png`, `changelog-beta8-mobile.png`.
