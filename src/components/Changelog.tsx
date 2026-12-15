import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, CircleAlert, RefreshCw, ServerCog } from "lucide-react";
import { siteConfig } from "../config";
import { useI18n, type Locale } from "../i18n";

type SoftwareRelease = {
  version: string;
  channel: string;
  notes: string;
  withdrawn: boolean;
};

type SoftwareProduct = {
  name: string;
  latest: string | null;
  releases: SoftwareRelease[];
};

type ReleaseLog = {
  fetchedAt: number;
  products: SoftwareProduct[];
  stale: boolean;
};

type SyncStatus = "loading" | "refreshing" | "ready" | "stale" | "error";

const CACHE_KEY = "prima-software-changelog-v1";
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const productOrder = [
  "prima",
  "prima-launcher",
  "primaapp-windows",
  "primaapp-desktop",
  "primaapp-linux",
  "primaapp-android",
  "primaapp-web",
  "prima-official-skills",
];

const productLabels: Record<string, { zh: string; en: string }> = {
  prima: { zh: "Prima 核心发布", en: "Prima core releases" },
  "prima-launcher": { zh: "PrimaLauncher", en: "PrimaLauncher" },
  "primaapp-windows": { zh: "Prima · Windows", en: "Prima · Windows" },
  "primaapp-desktop": { zh: "Prima · Desktop", en: "Prima · Desktop" },
  "primaapp-linux": { zh: "Prima · Linux", en: "Prima · Linux" },
  "primaapp-android": { zh: "Prima · Android", en: "Prima · Android" },
  "primaapp-web": { zh: "Prima · Web", en: "Prima · Web" },
  "prima-official-skills": { zh: "官方技能包", en: "Official Skills" },
};

const copy = {
  eyebrow: { zh: "Prima", en: "Prima" },
  title: { zh: "更新日志", en: "Changelog" },
  lead: {
    zh: "Prima 客户端、PrimaLauncher、各平台安装包与官方技能包的软件版本记录。",
    en: "Software version history for Prima, PrimaLauncher, platform packages, and official skills.",
  },
  source: { zh: "Prima Service 软件发布目录", en: "Prima Service release catalog" },
  latest: { zh: "版本历史", en: "Version history" },
  latestLead: {
    zh: "这里只展示软件发布版本，不包含博客、研究或公司动态。页面保持打开时每 5 分钟自动同步。",
    en: "Only software releases appear here: no blog posts, research, or company news. The catalog refreshes every five minutes while this page remains open.",
  },
  official: { zh: "查看下载与安装", en: "View downloads and installation" },
  refresh: { zh: "立即同步", en: "Sync now" },
  refreshing: { zh: "正在同步…", en: "Syncing..." },
  loading: { zh: "正在载入软件版本…", en: "Loading software releases..." },
  synced: { zh: "上次同步", en: "Last synced" },
  notSynced: { zh: "尚未完成首次同步", en: "Not synced yet" },
  auto: { zh: "软件发布同步已开启", en: "Software release sync enabled" },
  stale: {
    zh: "当前显示最近一次成功同步的版本目录，网络恢复后会自动更新。",
    en: "Showing the last successful release catalog. It will update automatically when connectivity returns.",
  },
  errorTitle: { zh: "暂时无法同步软件版本", en: "Software releases are temporarily unavailable" },
  errorCopy: {
    zh: "可以前往下载页确认当前版本，或稍后重试。",
    en: "Open the download page to confirm the current build, or try again shortly.",
  },
  retry: { zh: "重新同步", en: "Try again" },
  empty: {
    zh: "软件发布目录暂时没有可显示的版本。",
    en: "The software release catalog currently has no published versions.",
  },
  latestVersion: { zh: "最新版本", en: "Latest" },
  versions: { zh: "{count} 个版本", en: "{count} versions" },
  withdrawn: { zh: "已撤回", en: "Withdrawn" },
  noNotes: { zh: "该版本没有附加发布说明。", en: "No additional release notes were published for this build." },
  originalLanguage: {
    zh: "版本说明由发布系统原样提供。",
    en: "Release notes are shown as supplied by the publishing system.",
  },
} satisfies Record<string, { zh: string; en: string }>;

function productLabel(name: string, locale: Locale) {
  return productLabels[name]?.[locale] ?? name;
}

function normalizeReleaseLog(input: unknown): ReleaseLog | null {
  if (!input || typeof input !== "object") return null;
  const value = input as {
    fetched_at?: unknown;
    stale?: unknown;
    products?: unknown;
  };
  if (!Array.isArray(value.products)) return null;
  const products: SoftwareProduct[] = [];
  for (const rawProduct of value.products) {
    if (!rawProduct || typeof rawProduct !== "object") continue;
    const product = rawProduct as {
      name?: unknown;
      latest?: unknown;
      releases?: unknown;
    };
    if (typeof product.name !== "string" || !Array.isArray(product.releases)) continue;
    const releases: SoftwareRelease[] = [];
    for (const rawRelease of product.releases) {
      if (!rawRelease || typeof rawRelease !== "object") continue;
      const release = rawRelease as Record<string, unknown>;
      if (typeof release.version !== "string") continue;
      releases.push({
        version: release.version,
        channel: typeof release.channel === "string" ? release.channel : "",
        notes: typeof release.notes === "string" ? release.notes : "",
        withdrawn: release.withdrawn === true,
      });
    }
    if (releases.length === 0) continue;
    products.push({
      name: product.name,
      latest: typeof product.latest === "string" ? product.latest : null,
      releases,
    });
  }
  if (products.length === 0) return null;
  products.sort((left, right) => {
    const leftIndex = productOrder.indexOf(left.name);
    const rightIndex = productOrder.indexOf(right.name);
    if (leftIndex !== -1 || rightIndex !== -1) {
      if (leftIndex === -1) return 1;
      if (rightIndex === -1) return -1;
      return leftIndex - rightIndex;
    }
    return left.name.localeCompare(right.name);
  });
  const fetchedAt = typeof value.fetched_at === "string"
    ? Date.parse(value.fetched_at)
    : Date.now();
  return {
    fetchedAt: Number.isFinite(fetchedAt) ? fetchedAt : Date.now(),
    products,
    stale: value.stale === true,
  };
}

function readCache(): ReleaseLog | null {
  try {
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

function versionLabel(count: number, locale: Locale) {
  return copy.versions[locale].replace("{count}", String(count));
}

export default function Changelog() {
  const { locale } = useI18n();
  const [cached] = useState<ReleaseLog | null>(() => readCache());
  const [products, setProducts] = useState<SoftwareProduct[]>(cached?.products ?? []);
  const [syncedAt, setSyncedAt] = useState<number | null>(cached?.fetchedAt ?? null);
  const [status, setStatus] = useState<SyncStatus>(cached ? "ready" : "loading");
  const inFlight = useRef(false);
  const productsRef = useRef(products);
  const syncedAtRef = useRef<number | null>(syncedAt);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.title = locale === "zh" ? "更新日志 · Prima" : "Changelog · Prima";
  }, [locale]);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    syncedAtRef.current = syncedAt;
  }, [syncedAt]);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus(productsRef.current.length > 0 ? "refreshing" : "loading");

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
        throw new Error("Empty software release catalog");
      }
      setProducts(next.products);
      setSyncedAt(next.fetchedAt);
      setStatus(next.stale ? "stale" : "ready");
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus(productsRef.current.length > 0 ? "stale" : "error");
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
  const hasProducts = products.length > 0;
  const totalReleases = products.reduce((total, product) => total + product.releases.length, 0);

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

        {!hasProducts && busy ? (
          <div className="changelog-skeleton" aria-label={copy.loading[locale]}>
            {[0, 1, 2].map((index) => (
              <div key={index} className="changelog-skeleton-row">
                <span />
                <div><i /><i /></div>
              </div>
            ))}
          </div>
        ) : null}

        {!hasProducts && status === "error" ? (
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

        {hasProducts ? (
          <div className="software-release-groups">
            <p className="software-release-summary">{versionLabel(totalReleases, locale)}</p>
            {products.map((product, productIndex) => (
              <section className="software-release-group" key={product.name}>
                <header>
                  <div>
                    <span>{String(productIndex + 1).padStart(2, "0")}</span>
                    <h3>{productLabel(product.name, locale)}</h3>
                  </div>
                  <p>{copy.latestVersion[locale]} · {product.latest ?? product.releases[0]?.version}</p>
                </header>
                <ol>
                  {product.releases.map((release) => (
                    <li key={`${product.name}-${release.version}`}>
                      <div className="software-release-version">
                        <strong>{release.version}</strong>
                        <span>{release.channel || "release"}</span>
                        {release.withdrawn ? <em>{copy.withdrawn[locale]}</em> : null}
                      </div>
                      <p>{release.notes || copy.noNotes[locale]}</p>
                    </li>
                  ))}
                </ol>
              </section>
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
