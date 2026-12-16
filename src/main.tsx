import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Lora 拉丁字面自托管（标题西文字符）；中文标题走系统衬线回退（思源宋体/宋体）
import "@fontsource/lora/400.css";
import "@fontsource/lora/500.css";
import type { PrimaPage } from "./PageApp";
import { I18nProvider } from "./i18n";
import OfflineBanner from "./components/OfflineBanner";
import { createPageTree } from "./pageRegistry";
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

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider>
      <OfflineBanner />
      {createPageTree(pageId)}
    </I18nProvider>
  </StrictMode>,
);
