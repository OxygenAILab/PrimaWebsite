import App from "./App";
import PageApp, { type PrimaPage } from "./PageApp";
import Reservation from "./components/Reservation";
import Pricing from "./components/Pricing";
import ModelList from "./components/ModelList";
import Download from "./components/Download";
import Changelog from "./components/Changelog";
import { Privacy, Terms } from "./components/Legal";
import PlanDetail from "./components/PlanDetail";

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

export function createPageTree(pageId: PrimaPage) {
  if (pageId === "home") return <App />;
  return (
    <PageApp active={pageId}>
      {pageMap[pageId] ?? <App />}
    </PageApp>
  );
}
