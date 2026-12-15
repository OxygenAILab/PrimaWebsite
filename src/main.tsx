import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Lora 拉丁字面自托管（标题西文字符）；中文标题走系统衬线回退（思源宋体/宋体）
import "@fontsource/lora/400.css";
import "@fontsource/lora/500.css";
import App from "./App";
import PageApp, { type PrimaPage } from "./PageApp";
import Reservation from "./components/Reservation";
import Pricing from "./components/Pricing";
import ModelList from "./components/ModelList";
import Download from "./components/Download";
import Changelog from "./components/Changelog";
import { Privacy, Terms } from "./components/Legal";
import PlanDetail from "./components/PlanDetail";
import { I18nProvider } from "./i18n";
import OfflineBanner from "./components/OfflineBanner";
import "./site.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((registration) => {
      void registration.update();
      window.setInterval(() => void registration.update(), 60_000);
    })
    .catch(() => {});
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Missing #root element");
}

const pageId = (document.body.dataset.page ?? "home") as PrimaPage;

/* 首页由 App 自带完整版式，其余子页共用 PageApp 外壳 */
const pageMap: Partial<Record<PrimaPage, React.ReactNode>> = {
  reservation: <Reservation />,
  pricing: <Pricing />,
  "model-list": <ModelList />,
  download: <Download />,
  changelog: <Changelog />,
  privacy: <Privacy />,
  terms: <Terms />,
  "plan-overview": <Pricing />,
  "plan-free": <PlanDetail plan="free" />,
  "plan-basic": <PlanDetail plan="basic" />,
  "plan-plus": <PlanDetail plan="plus" />,
  "plan-pro": <PlanDetail plan="pro" />,
  "plan-prima": <PlanDetail plan="prima" />,
};

const page = pageMap[pageId];

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider>
      <OfflineBanner />
      {page ? <PageApp active={pageId}>{page}</PageApp> : <App />}
    </I18nProvider>
  </StrictMode>,
);
