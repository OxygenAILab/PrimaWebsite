import type { Localized } from "./data/content";

export const siteConfig = {
  brandShortName: "Prima",
  oxygenUrl: "https://oxygenai.top/",
  accountUrl: "https://account.oxygenai.top/",
  loginUrl: "/download/api/auth/start?mode=site",
  labUrl: "https://lab.oxygenai.top/",
  primaHubUrl: "https://hub.primaai.top/",
  changelogUrl: "/download/",
  changelogFeedUrl: "/changelog/api/releases",
  reservationOpenAt: "2026-12-14T00:00:00+08:00",
  reservationOpenLabel: {
    zh: "2026 年 12 月 14 日 00:00",
    en: "14 December 2026, 00:00",
  } satisfies Localized,
  reservationCloseAt: "2027-01-01T00:00:00+08:00",
  reservationCloseLabel: {
    zh: "2027 年 1 月 1 日 00:00",
    en: "1 January 2027, 00:00",
  } satisfies Localized,
  alphaOpenAt: "2026-11-22T20:45:00+08:00",
  alphaOpenLabel: {
    zh: "2026 年 11 月 22 日 20:45",
    en: "22 November 2026 at 20:45",
  } satisfies Localized,
  betaStatus: {
    zh: "公测预约 · 12 月 14 日开放",
    en: "Public beta · reservations open 14 Dec",
  } satisfies Localized,
};
