import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, CircleAlert, RefreshCw, Rss } from "lucide-react";
import { siteConfig } from "../config";
import { useI18n } from "../i18n";

type ChangelogItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  publishedAt: string;
};

type CachedFeed = {
  items: ChangelogItem[];
  syncedAt: number;
};

type SyncStatus = "loading" | "refreshing" | "ready" | "stale" | "error";

const CACHE_KEY = "prima-changelog-feed-v1";
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const copy = {
  eyebrow: { zh: "Prima", en: "Prima" },
  title: { zh: "更新日志", en: "Changelog" },
  lead: {
    zh: "产品、模型与平台更新会从 OxygenAI 官方发布说明自动同步到这里，无需重新发布 Prima 官网。",
    en: "Product, model, and platform updates sync automatically from the official OxygenAI release notes without redeploying the Prima site.",
  },
  source: { zh: "OxygenAI 官方发布说明", en: "Official OxygenAI release notes" },
  latest: { zh: "最新更新", en: "Latest updates" },
  latestLead: {
    zh: "每次进入页面都会检查更新；保持页面打开时，每 5 分钟自动刷新一次。",
    en: "The feed is checked whenever the page opens and refreshes every five minutes while it remains open.",
  },
  official: { zh: "查看完整官方日志", en: "Open the official release log" },
  refresh: { zh: "立即同步", en: "Sync now" },
  refreshing: { zh: "正在同步…", en: "Syncing..." },
  loading: { zh: "正在载入官方日志…", en: "Loading the official feed..." },
  synced: { zh: "上次同步", en: "Last synced" },
  notSynced: { zh: "尚未完成首次同步", en: "Not synced yet" },
  auto: { zh: "自动同步已开启", en: "Auto-sync enabled" },
  stale: {
    zh: "当前显示最近一次成功同步的内容，网络恢复后会自动更新。",
    en: "Showing the last successful sync. The feed will update automatically when connectivity returns.",
  },
  errorTitle: { zh: "暂时无法同步官方日志", en: "The official feed is temporarily unavailable" },
  errorCopy: {
    zh: "可以直接前往 OxygenAI 发布说明查看最新内容，或稍后重试。",
    en: "Open the OxygenAI release notes directly for the latest entries, or try again shortly.",
  },
  retry: { zh: "重新同步", en: "Try again" },
  empty: {
    zh: "官方日志暂时没有可显示的条目。",
    en: "The official feed does not currently contain any entries.",
  },
  languageNote: {
    zh: "官方条目标题保留发布时的语言。",
    en: "Official entry titles remain in their published language.",
  },
} satisfies Record<string, { zh: string; en: string }>;

function readCache(): CachedFeed | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedFeed>;
    if (
      !Array.isArray(parsed.items) ||
      !parsed.items.every((item) => (
        item &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.description === "string" &&
        typeof item.href === "string" &&
        typeof item.publishedAt === "string"
      )) ||
      typeof parsed.syncedAt !== "number"
    ) {
      return null;
    }
    return { items: parsed.items, syncedAt: parsed.syncedAt };
  } catch {
    return null;
  }
}

function absoluteLink(value: string) {
  try {
    return new URL(value, siteConfig.changelogUrl).toString();
  } catch {
    return siteConfig.changelogUrl;
  }
}

function parseFeed(source: string): ChangelogItem[] {
  const documentNode = new DOMParser().parseFromString(source, "application/xml");
  if (documentNode.querySelector("parsererror")) {
    throw new Error("Invalid RSS document");
  }

  const unique = new Map<string, ChangelogItem>();
  for (const node of Array.from(documentNode.querySelectorAll("item"))) {
    const title = node.querySelector("title")?.textContent?.trim() ?? "";
    const link = node.querySelector("link")?.textContent?.trim() ?? "";
    const description = node.querySelector("description")?.textContent?.trim() ?? "";
    const guid = node.querySelector("guid")?.textContent?.trim() ?? "";
    const pubDate = node.querySelector("pubDate")?.textContent?.trim() ?? "";
    const publishedAt = Number.isFinite(Date.parse(pubDate))
      ? new Date(pubDate).toISOString()
      : "";
    if (!title || !link || !publishedAt) continue;
    const href = absoluteLink(link);
    const id = guid || href;
    unique.set(id, { id, title, description, href, publishedAt });
  }

  return Array.from(unique.values()).sort(
    (left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt),
  );
}

function formatDate(value: string, locale: "zh" | "en") {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatSyncTime(value: number | null, locale: "zh" | "en") {
  if (!value) return copy.notSynced[locale];
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function Changelog() {
  const { locale } = useI18n();
  const [cached] = useState<CachedFeed | null>(() => readCache());
  const [items, setItems] = useState<ChangelogItem[]>(cached?.items ?? []);
  const [syncedAt, setSyncedAt] = useState<number | null>(cached?.syncedAt ?? null);
  const [status, setStatus] = useState<SyncStatus>(cached ? "ready" : "loading");
  const inFlight = useRef(false);
  const itemsRef = useRef(items);
  const syncedAtRef = useRef<number | null>(syncedAt);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.title = locale === "zh" ? "更新日志 · Prima" : "Changelog · Prima";
  }, [locale]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    syncedAtRef.current = syncedAt;
  }, [syncedAt]);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus(itemsRef.current.length > 0 ? "refreshing" : "loading");

    try {
      const response = await fetch(siteConfig.changelogFeedUrl, {
        cache: "no-cache",
        headers: {
          Accept: "application/rss+xml, application/xml, text/xml",
        },
        mode: "cors",
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const nextItems = parseFeed(await response.text());
      if (nextItems.length === 0) {
        throw new Error("Empty release feed");
      }
      const nextSyncedAt = Date.now();
      setItems(nextItems);
      setSyncedAt(nextSyncedAt);
      setStatus("ready");
      window.localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ items: nextItems, syncedAt: nextSyncedAt } satisfies CachedFeed),
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus(itemsRef.current.length > 0 ? "stale" : "error");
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
  const hasItems = items.length > 0;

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
            <p className="eyebrow"><Rss size={14} aria-hidden="true" />{copy.auto[locale]}</p>
            <h2 id="changelog-latest-title">{copy.latest[locale]}</h2>
            <p>{copy.latestLead[locale]}</p>
          </div>
          <a href={siteConfig.changelogUrl} target="_blank" rel="noopener noreferrer">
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

        {!hasItems && busy ? (
          <div className="changelog-skeleton" aria-label={copy.loading[locale]}>
            {[0, 1, 2].map((index) => (
              <div key={index} className="changelog-skeleton-row">
                <span />
                <div><i /><i /></div>
              </div>
            ))}
          </div>
        ) : null}

        {!hasItems && status === "error" ? (
          <div className="changelog-empty" role="alert">
            <CircleAlert size={24} aria-hidden="true" />
            <h2>{copy.errorTitle[locale]}</h2>
            <p>{copy.errorCopy[locale]}</p>
            <div>
              <button type="button" onClick={() => void refresh()}>{copy.retry[locale]}</button>
              <a href={siteConfig.changelogUrl} target="_blank" rel="noopener noreferrer">
                {copy.official[locale]}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}

        {hasItems ? (
          <ol className="changelog-list">
            {items.map((item, index) => (
              <li key={item.id}>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  <span className="changelog-index">{String(index + 1).padStart(2, "0")}</span>
                  <time dateTime={item.publishedAt}>{formatDate(item.publishedAt, locale)}</time>
                  <div>
                    <h3>{item.title}</h3>
                    {item.description ? <p>{item.description}</p> : null}
                  </div>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        ) : null}

        {hasItems && status === "error" ? (
          <p className="changelog-notice" role="status">
            <CircleAlert size={16} aria-hidden="true" />
            {copy.errorCopy[locale]}
          </p>
        ) : null}

        <footer className="changelog-footer">
          <p>{copy.languageNote[locale]}</p>
          <a href={siteConfig.changelogUrl} target="_blank" rel="noopener noreferrer">
            {copy.official[locale]}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </footer>
      </section>
    </main>
  );
}
