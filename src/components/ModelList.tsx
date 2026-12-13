import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Download as DownloadIcon } from "lucide-react";
import {
  groupModelsByPlan,
  modelPlans,
  supportedModels,
  uniqueVendors,
  type ModelEntry,
} from "../data/models";
import { useI18n, type Locale } from "../i18n";

const copy = {
  "model-list.eyebrow": { zh: "模型列表", en: "Model list" },
  "model-list.lead": {
    zh: "模型按 Free、Spark、Spark+ 与 Prima 套餐展示。实际可用性以订阅和开通状态为准。",
    en: "Models are grouped by the Free, Spark, Spark+ and Prima plans. Availability follows subscription and activation status.",
  },
  "model-list.supported": { zh: "支持模型", en: "Supported models" },
  "model-list.grouped": { zh: "按套餐查看。", en: "View by plan." },
  "model-list.statModels": { zh: "全部模型", en: "Models" },
  "model-list.statVendors": { zh: "覆盖厂商", en: "Vendors" },
  "model-list.statPlans": { zh: "套餐分组", en: "Plans" },
  "model-list.groupCount": { zh: "{count} 个模型", en: "{count} models" },
  "model-list.groupCountOne": { zh: "{count} 个模型", en: "{count} model" },
  "model-list.faqPlanTitle": { zh: "列表按什么分组？", en: "How is this list grouped?" },
  "model-list.faqPlanCopy": {
    zh: "当前只按 Free、Spark、Spark+ 与 Prima 套餐展示；模型或套餐归属调整时会同步更新。",
    en: "The list is grouped only by the Free, Spark, Spark+ and Prima plans and updates when a model or plan assignment changes.",
  },
  "model-list.faqUpdatesTitle": { zh: "名单会更新吗？", en: "Will this list change?" },
  "model-list.faqUpdatesCopy": {
    zh: "会。模型或套餐归属调整时，这里会同步更新；具体权益以订阅页面为准。",
    en: "Yes. This page updates when a model or its plan assignment changes; subscription terms remain authoritative.",
  },
  "model-list.search": { zh: "搜索模型或厂商", en: "Search models or vendors" },
  "model-list.filters": { zh: "按厂商筛选", en: "Filter by vendor" },
  "model-list.allVendors": { zh: "全部厂商", en: "All vendors" },
  "model-list.filterCount": {
    zh: "当前显示 {count} / {total} 个模型。",
    en: "Showing {count} of {total} models.",
  },
  "model-list.totalCount": { zh: "共 {total} 个模型。", en: "{total} models total." },
  "model-list.emptyTitle": { zh: "没有匹配的模型", en: "No matching models" },
  "model-list.empty": {
    zh: "换个关键词，或清掉厂商筛选。",
    en: "Try another keyword or clear the vendor filter.",
  },
  "model-list.closingEyebrow": { zh: "继续了解", en: "Keep exploring" },
  "model-list.closingTitle": { zh: "找到适合你的任务额度。", en: "Find the right allocation for your work." },
  "model-list.closingCopy": {
    zh: "模型权益随套餐变化；选择前可对照完整额度、限速与并行限制。",
    en: "Model access changes with each plan. Compare allocation, rate limits, and concurrency before choosing.",
  },
  "model-list.planCta": { zh: "查看套餐与价格", en: "View plans and pricing" },
  "model-list.downloadCta": { zh: "下载应用", en: "Download app" },
} satisfies Record<string, { zh: string; en: string }>;

function localText(key: keyof typeof copy, locale: Locale, values?: Record<string, string | number>) {
  let text = copy[key][locale];
  if (values) {
    for (const [name, value] of Object.entries(values)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

function vendorToken(vendor: string) {
  return vendor.slice(0, 2).toUpperCase();
}

/* 统计数字滚动：减少动态偏好下直接写值，避免筛选时持续闪动 */
function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLElement | null>(null);
  const shown = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown.current === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      el.textContent = String(value);
      return;
    }
    const from = shown.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 360, 1);
      const eased = 1 - (1 - progress) ** 3;
      shown.current = Math.round(from + (value - from) * eased);
      el.textContent = String(shown.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <dd ref={ref}>{value}</dd>;
}

//G itH ub@OxygenAILab | OxygenAI Lab@Starsai lsClover
export default function ModelList() {
  const { locale } = useI18n();
  const [query, setQuery] = useState("");
  const [vendor, setVendor] = useState<string | "all">("all");

  const vendors = uniqueVendors(supportedModels);
  const needle = query.trim().toLowerCase();
  const filtering = vendor !== "all" || needle !== "";
  const shown = supportedModels.filter((item) => {
    if (vendor !== "all" && item.vendor.key !== vendor) return false;
    if (!needle) return true;
    const plan = modelPlans.find((entry) => entry.id === item.plan)?.label ?? "";
    return [item.name, item.vendor.name.zh, item.vendor.name.en, plan]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
  const groups = groupModelsByPlan(shown);

  return (
    <main id="main" className="about-page model-list-page">
      <section className="pricing-v3-hero model-list-hero" aria-labelledby="model-list-title">
        <div className="container">
          <p className="pricing-v3-product">Prima</p>
          <h1 id="model-list-title">{localText("model-list.eyebrow", locale)}</h1>
          <p>{localText("model-list.lead", locale)}</p>
        </div>
      </section>

      <section className="container about-section" aria-labelledby="supported-models-title">
        <div className="section-head reveal">
          <p className="eyebrow">{localText("model-list.supported", locale)}</p>
          <h2 id="supported-models-title">{localText("model-list.grouped", locale)}</h2>
        </div>

        <dl className="model-summary model-summary-plan reveal">
          <div>
            <dt>{localText("model-list.statModels", locale)}</dt>
            <Counter value={supportedModels.length} />
          </div>
          <div>
            <dt>{localText("model-list.statVendors", locale)}</dt>
            <Counter value={vendors.length} />
          </div>
          <div>
            <dt>{localText("model-list.statPlans", locale)}</dt>
            <Counter value={modelPlans.length} />
          </div>
        </dl>

        <div className="model-filter reveal">
          <div className="model-filter-top">
            <input
              className="model-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={localText("model-list.search", locale)}
              placeholder={localText("model-list.search", locale)}
            />
            <p className="model-filter-status" aria-live="polite">
              {filtering
                ? localText("model-list.filterCount", locale, {
                    count: shown.length,
                    total: supportedModels.length,
                  })
                : localText("model-list.totalCount", locale, {
                    total: supportedModels.length,
                  })}
            </p>
          </div>
          <div className="model-filter-rail" role="group" aria-label={localText("model-list.filters", locale)}>
            <button
              type="button"
              className="model-chip"
              aria-pressed={vendor === "all"}
              onClick={() => setVendor("all")}
            >
              {localText("model-list.allVendors", locale)}
            </button>
            {vendors.map((item) => (
              <button
                key={item.key}
                type="button"
                className="model-chip"
                aria-pressed={vendor === item.key}
                onClick={() => setVendor(item.key)}
              >
                {item.icon ? (
                  <img src={item.icon} alt="" width={14} height={14} loading="lazy" />
                ) : (
                  <span className="model-vendor-token" aria-hidden="true">
                    {vendorToken(item.name.en)}
                  </span>
                )}
                <span>{item.name[locale]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="model-plan-groups reveal" id="model-grid" aria-live="polite">
          {groups.length === 0 ? (
            <div className="model-empty">
              <h3>{localText("model-list.emptyTitle", locale)}</h3>
              <p>{localText("model-list.empty", locale)}</p>
            </div>
          ) : null}

          {groups.map(({ plan, models }, groupIndex) => {
            const countLabel = localText(
              models.length === 1 ? "model-list.groupCountOne" : "model-list.groupCount",
              locale,
              { count: models.length },
            );

            return (
              <section
                className="model-plan-group"
                key={plan.id}
                aria-labelledby={`plan-${plan.id}`}
                style={{ "--model-group-index": groupIndex } as CSSProperties}
              >
                <header className="model-plan-head">
                  <h3 id={`plan-${plan.id}`}>{plan.label}</h3>
                  <span className="model-group-count">{countLabel}</span>
                </header>
                <ol className="model-plan-list">
                  {models.map((model: ModelEntry, rowIndex) => (
                    <li
                      className="model-plan-row"
                      key={model.id}
                      style={{ "--model-row-index": rowIndex } as CSSProperties}
                    >
                      <span className="model-index" aria-label={`${model.id}`}>
                        {String(model.id).padStart(2, "0")}
                      </span>
                      <span className="model-name">{model.name}</span>
                      <span className="model-vendor">
                        {model.vendor.icon ? (
                          <img src={model.vendor.icon} alt="" width={15} height={15} loading="lazy" />
                        ) : (
                          <span className="model-vendor-token" aria-hidden="true">
                            {vendorToken(model.vendor.name.en)}
                          </span>
                        )}
                        {model.vendor.name[locale]}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </section>

      <section className="container model-list-closing reveal" aria-labelledby="model-list-closing-title">
        <div>
          <p className="eyebrow">{localText("model-list.closingEyebrow", locale)}</p>
          <h2 id="model-list-closing-title">{localText("model-list.closingTitle", locale)}</h2>
          <p>{localText("model-list.closingCopy", locale)}</p>
        </div>
        <div className="model-list-closing-actions">
          <a className="button primary" href="/plans/overview/">
            {localText("model-list.planCta", locale)}
            <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
          </a>
          <a className="button ghost" href="/download/">
            <DownloadIcon size={16} strokeWidth={1.8} aria-hidden="true" />
            {localText("model-list.downloadCta", locale)}
          </a>
        </div>
      </section>
    </main>
  );
}
