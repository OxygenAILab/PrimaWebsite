import { renderToStaticMarkup } from "react-dom/server";
import type { PrimaPage } from "../PageApp";
import OfflineBanner from "../components/OfflineBanner";
import { I18nProvider } from "../i18n";
import { createPageTree } from "../pageRegistry";

export function renderPage(pageId: PrimaPage) {
  return renderToStaticMarkup(
    <I18nProvider>
      <OfflineBanner />
      {createPageTree(pageId)}
    </I18nProvider>,
  );
}
