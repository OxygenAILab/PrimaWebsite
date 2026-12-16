import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, CircleAlert, ExternalLink, RefreshCw, ServerCog } from "lucide-react";
import { siteConfig } from "../config";
import { useI18n, type Locale } from "../i18n";

type LocalizedText = {
  zh: string;
  en: string;
};

type SoftwareReleaseLink = {
  label: LocalizedText;
  href: string;
};

type SoftwareChange = {
  title: LocalizedText;
  body: LocalizedText;
  tickets: string[];
  links: SoftwareReleaseLink[];
};

type SoftwareRelease = {
  version: string;
  build: string;
  channel: string;
  publishedAt: string;
  status: string;
  title: LocalizedText;
  summary: LocalizedText;
  releaseUrl: string;
  changes: SoftwareChange[];
};

type ReleaseLog = {
  fetchedAt: number;
  generatedAt: string;
  source: string;
  releases: SoftwareRelease[];
  stale: boolean;
};

type SyncStatus = "loading" | "refreshing" | "ready" | "stale" | "error";

const CACHE_KEY = "prima-software-changelog-v2";
const LEGACY_CACHE_KEY = "prima-software-changelog-v1";
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const copy = {
  eyebrow: { zh: "Prima Software", en: "Prima Software" },
  title: { zh: "更新日志", en: "Changelog" },
  lead: {
    zh: "Prima 客户端与 Harness 的正式软件发布记录。",
    en: "Official software releases for the Prima client and Harness.",
  },
  source: { zh: "OxygenAI 软件发布源", en: "OxygenAI software release feed" },
  latest: { zh: "当前版本", en: "Current release" },
  latestLead: {
    zh: "这里只展示 Prima 软件版本、构建信息与发布说明，不混入研究、博客或公司动态。页面打开时会自动同步。",
    en: "Only Prima software versions, build details, and release notes appear here. The page refreshes automatically while open.",
  },
  official: { zh: "查看下载与安装", en: "View downloads and installation" },
  refresh: { zh: "立即同步", en: "Sync now" },
  refreshing: { zh: "正在同步…", en: "Syncing..." },
  loading: { zh: "正在载入软件版本…", en: "Loading software releases..." },
  synced: { zh: "上次同步", en: "Last synced" },
  notSynced: { zh: "尚未完成首次同步", en: "Not synced yet" },
  auto: { zh: "发布源已连接", en: "Release feed connected" },
  stale: {
    zh: "当前显示最近一次成功同步的版本记录，网络恢复后会自动更新。",
    en: "Showing the last successful release record. It will update automatically when connectivity returns.",
  },
  errorTitle: { zh: "暂时无法同步软件版本", en: "Software releases are temporarily unavailable" },
  errorCopy: {
    zh: "可以前往下载页确认当前版本，或稍后重试。",
    en: "Open the download page to confirm the current build, or try again shortly.",
  },
  retry: { zh: "重新同步", en: "Try again" },
  empty: {
    zh: "软件发布源暂时没有可显示的版本。",
    en: "The software release feed currently has no published versions.",
  },
  current: { zh: "当前版本", en: "Current release" },
  historical: { zh: "历史版本", en: "Previous release" },
  version: { zh: "版本", en: "Version" },
  build: { zh: "构建", en: "Build" },
  channel: { zh: "通道", en: "Channel" },
  published: { zh: "发布日期", en: "Published" },
  changes: { zh: "{count} 项变更", en: "{count} changes" },
  viewRelease: { zh: "查看完整公告", en: "Read the full announcement" },
  tickets: { zh: "相关工单", en: "Related tickets" },
  related: { zh: "相关阅读", en: "Related reading" },
  originalLanguage: {
    zh: "数据由 OxygenAI 官方软件发布源提供。",
    en: "Data is supplied by the official OxygenAI software release feed.",
  },
} satisfies Record<string, { zh: string; en: string }>;

function normalizeLocalizedText(input: unknown): LocalizedText | null {
  if (!input || typeof input !== "object") return null;
  const value = input as { zh?: unknown; en?: unknown };
  if (typeof value.zh !== "string" || typeof value.en !== "string") return null;
  return { zh: value.zh, en: value.en };
}

function normalizeReleaseLinks(input: unknown): SoftwareReleaseLink[] {
  if (!Array.isArray(input)) return [];
  const links: SoftwareReleaseLink[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const value = item as { label?: unknown; href?: unknown };
    const label = normalizeLocalizedText(value.label);
    if (!label || typeof value.href !== "string" || !value.href.trim()) continue;
    links.push({ label, href: value.href.trim() });
  }
  return links;
}

function normalizeChanges(input: unknown): SoftwareChange[] {
  if (!Array.isArray(input)) return [];
  const changes: SoftwareChange[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const value = item as {
      title?: unknown;
      body?: unknown;
      tickets?: unknown;
      links?: unknown;
    };
    const title = normalizeLocalizedText(value.title);
    const body = normalizeLocalizedText(value.body);
    if (!title || !body) continue;
    const tickets = Array.isArray(value.tickets)
      ? [...new Set(value.tickets.filter((ticket): ticket is string =>
          typeof ticket === "string" && ticket.trim().length > 0
        ).map((ticket) => ticket.trim()))]
      : [];
    changes.push({
      title,
      body,
      tickets,
      links: normalizeReleaseLinks(value.links),
    });
  }
  return changes;
}

function normalizeReleaseLog(input: unknown): ReleaseLog | null {
  if (!input || typeof input !== "object") return null;
  const value = input as {
    generated_at?: unknown;
    fetched_at?: unknown;
    source?: unknown;
    stale?: unknown;
    releases?: unknown;
  };
  if (!Array.isArray(value.releases)) return null;

  const releases: SoftwareRelease[] = [];
  for (const item of value.releases) {
    if (!item || typeof item !== "object") continue;
    const release = item as Record<string, unknown>;
    const title = normalizeLocalizedText(release.title);
    const summary = normalizeLocalizedText(release.summary);
    if (
      typeof release.version !== "string" ||
      typeof release.build !== "string" ||
      typeof release.channel !== "string" ||
      typeof release.published_at !== "string" ||
      typeof release.release_url !== "string" ||
      !title ||
      !summary
    ) {
      continue;
    }
    const changes = normalizeChanges(release.changes);
    if (changes.length === 0) continue;
    releases.push({
      version: release.version,
      build: release.build,
      channel: release.channel,
      publishedAt: release.published_at,
      status: typeof release.status === "string" ? release.status : "",
      title,
      summary,
      releaseUrl: release.release_url,
      changes,
    });
  }

  if (releases.length === 0) return null;
  releases.sort((left, right) =>
    Date.parse(right.publishedAt) - Date.parse(left.publishedAt)
  );
  const generatedAt =
    typeof value.generated_at === "string"
      ? value.generated_at
      : typeof value.fetched_at === "string"
        ? value.fetched_at
        : new Date().toISOString();
  const parsedGeneratedAt = Date.parse(generatedAt);
  return {
    fetchedAt: Number.isFinite(parsedGeneratedAt) ? parsedGeneratedAt : Date.now(),
    generatedAt,
    source: typeof value.source === "string" ? value.source : "",
    releases,
    stale: value.stale === true,
  };
}

function readCache(): ReleaseLog | null {
  try {
    window.localStorage.removeItem(LEGACY_CACHE_KEY);
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? normalizeReleaseLog(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function formatSyncTime(value: number | null, locale: Locale) {
  if (!value) return copy.notSynced[locale];
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatPublishedDate(value: string, locale: Locale) {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]), 12)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function changeCount(count: number, locale: Locale) {
  return copy.changes[locale].replace("{count}", String(count));
}

function oxygenHref(href: string) {
  try {
    return new URL(href, siteConfig.oxygenUrl).toString();
  } catch {
    return siteConfig.oxygenUrl;
  }
}

export default function Changelog() {
  const { locale } = useI18n();
  const [cached] = useState<ReleaseLog | null>(() => readCache());
  const [releases, setReleases] = useState<SoftwareRelease[]>(cached?.releases ?? []);
  const [syncedAt, setSyncedAt] = useState<number | null>(cached?.fetchedAt ?? null);
  const [status, setStatus] = useState<SyncStatus>(cached ? "ready" : "loading");
  const inFlight = useRef(false);
  const releasesRef = useRef(releases);
  const syncedAtRef = useRef<number | null>(syncedAt);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.title = locale === "zh" ? "更新日志 · Prima" : "Changelog · Prima";
  }, [locale]);

  useEffect(() => {
    releasesRef.current = releases;
  }, [releases]);

  useEffect(() => {
    syncedAtRef.current = syncedAt;
  }, [syncedAt]);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus(releasesRef.current.length > 0 ? "refreshing" : "loading");

    try {
      const response = await fetch(siteConfig.changelogFeedUrl, {
        cache: "no-cache",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const next = normalizeReleaseLog(await response.json());
      if (!next) {
        throw new Error("Invalid software release record");
      }
      setReleases(next.releases);
      setSyncedAt(next.fetchedAt);
      setStatus(next.stale ? "stale" : "ready");
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus(releasesRef.current.length > 0 ? "stale" : "error");
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(), REFRESH_INTERVAL_MS);
    const onFocus = () => {
      const lastSync = syncedAtRef.current;
      if (!lastSync || Date.now() - lastSync >= REFRESH_INTERVAL_MS) {
        void refresh();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") onFocus();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      abortRef.current?.abort();
    };
  }, [refresh]);

  const busy = status === "loading" || status === "refreshing";
  const hasReleases = releases.length > 0;

  return (
    <main id="main" className="changelog-page">
      <section className="pricing-v3-hero changelog-hero" aria-labelledby="changelog-title">
        <div className="container">
          <p className="pricing-v3-product">{copy.eyebrow[locale]}</p>
          <h1 id="changelog-title">{copy.title[locale]}</h1>
          <p>{copy.lead[locale]}</p>
          <div className="changelog-syncbar" aria-live="polite">
            <span className={`changelog-live-dot status-${status}`} aria-hidden="true" />
            <span>{copy.source[locale]}</span>
            <span className="changelog-sync-time">
              {copy.synced[locale]} · {formatSyncTime(syncedAt, locale)}
            </span>
            <button type="button" onClick={() => void refresh()} disabled={busy}>
              <RefreshCw className={busy ? "is-spinning" : ""} size={15} aria-hidden="true" />
              {busy ? copy.refreshing[locale] : copy.refresh[locale]}
            </button>
          </div>
        </div>
      </section>

      <section className="container changelog-content" aria-labelledby="changelog-latest-title">
        <header className="changelog-content-head">
          <div>
            <p className="eyebrow"><ServerCog size={14} aria-hidden="true" />{copy.auto[locale]}</p>
            <h2 id="changelog-latest-title">{copy.latest[locale]}</h2>
            <p>{copy.latestLead[locale]}</p>
          </div>
          <a href={siteConfig.changelogUrl}>
            {copy.official[locale]}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </header>

        {status === "stale" ? (
          <p className="changelog-notice" role="status">
            <CircleAlert size={16} aria-hidden="true" />
            {copy.stale[locale]}
          </p>
        ) : null}

        {!hasReleases && busy ? (
          <div className="changelog-skeleton" aria-label={copy.loading[locale]}>
            {[0, 1, 2].map((index) => (
              <div key={index} className="changelog-skeleton-row">
                <span />
                <div><i /><i /></div>
              </div>
            ))}
          </div>
        ) : null}

        {!hasReleases && status === "error" ? (
          <div className="changelog-empty" role="alert">
            <CircleAlert size={24} aria-hidden="true" />
            <h2>{copy.errorTitle[locale]}</h2>
            <p>{copy.errorCopy[locale]}</p>
            <div>
              <button type="button" onClick={() => void refresh()}>{copy.retry[locale]}</button>
              <a href={siteConfig.changelogUrl}>{copy.official[locale]}</a>
            </div>
          </div>
        ) : null}

        {!hasReleases && !busy && status !== "error" ? (
          <div className="changelog-empty" role="status">
            <CircleAlert size={24} aria-hidden="true" />
            <h2>{copy.empty[locale]}</h2>
            <a href={siteConfig.changelogUrl}>{copy.official[locale]}</a>
          </div>
        ) : null}

        {hasReleases ? (
          <div className="software-release-stack">
            {releases.map((release) => (
              <article
                className="software-release"
                key={`${release.version}-${release.build}`}
              >
                <header className="software-release-head">
                  <div className="software-release-copy">
                    <p className="software-release-kicker">
                      <span>{release.status === "current" ? copy.current[locale] : copy.historical[locale]}</span>
                      <span>{changeCount(release.changes.length, locale)}</span>
                    </p>
                    <h3>{release.title[locale]}</h3>
                    <p>{release.summary[locale]}</p>
                  </div>
                  <dl className="software-release-specs">
                    <div>
                      <dt>{copy.version[locale]}</dt>
                      <dd>{release.version}</dd>
                    </div>
                    <div>
                      <dt>{copy.build[locale]}</dt>
                      <dd>{release.build}</dd>
                    </div>
                    <div>
                      <dt>{copy.channel[locale]}</dt>
                      <dd>{release.channel}</dd>
                    </div>
                    <div>
                      <dt>{copy.published[locale]}</dt>
                      <dd><time dateTime={release.publishedAt}>{formatPublishedDate(release.publishedAt, locale)}</time></dd>
                    </div>
                  </dl>
                </header>

                <div className="software-release-actionbar">
                  <a href={oxygenHref(release.releaseUrl)}>
                    {copy.viewRelease[locale]}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>

                <ol className="software-change-list">
                  {release.changes.map((change, index) => (
                    <li key={`${release.build}-${index}-${change.title.en}`}>
                      <span className="software-change-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="software-change-copy">
                        <h4>{change.title[locale]}</h4>
                        <p>{change.body[locale]}</p>
                        {change.tickets.length > 0 || change.links.length > 0 ? (
                          <div className="software-change-meta">
                            {change.tickets.length > 0 ? (
                              <div className="software-change-tickets" aria-label={copy.tickets[locale]}>
                                {change.tickets.map((ticket) => <span key={ticket}>{ticket}</span>)}
                              </div>
                            ) : null}
                            {change.links.length > 0 ? (
                              <div className="software-change-links" aria-label={copy.related[locale]}>
                                {change.links.map((link) => (
                                  <a href={oxygenHref(link.href)} key={`${link.href}-${link.label.en}`}>
                                    {link.label[locale]}
                                    <ExternalLink size={13} aria-hidden="true" />
                                  </a>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        ) : null}

        <footer className="changelog-footer">
          <p>{copy.originalLanguage[locale]}</p>
          <a href={siteConfig.changelogUrl}>
            {copy.official[locale]}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </footer>
      </section>
    </main>
  );
}
