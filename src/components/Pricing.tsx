import { useEffect, useState, type CSSProperties } from "react";
import { Check } from "lucide-react";
import {
  pricingFamilies,
  pricingGroups,
  type PlanFamily,
  type PricingGroup,
  type PricingVariant,
} from "../data/pricing";
import type { Localized } from "../data/content";
import { useI18n } from "../i18n";

const RATE_CACHE_KEY = "prima-usd-rate";
const RATE_CACHE_TTL_MS = 60 * 60 * 1000;

type RateCache = { rate: number; timestamp: number };

function readCachedRate(): number | null {
  try {
    const raw = window.sessionStorage.getItem(RATE_CACHE_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw) as RateCache;
    if (typeof cache.rate !== "number" || cache.rate <= 0) return null;
    if (!Number.isFinite(cache.timestamp) || Date.now() - cache.timestamp > RATE_CACHE_TTL_MS) {
      return null;
    }
    return cache.rate;
  } catch {
    return null;
  }
}

function currency(
  variant: { price: string; usdPrice: string },
  locale: "zh" | "en",
  rate: number | null,
) {
  if (locale !== "en") return `¥${variant.price}`;
  if (rate && rate > 0) {
    const cny = Number.parseFloat(variant.price.replace(/,/g, ""));
    if (Number.isFinite(cny) && cny > 0) {
      const usd = cny * rate;
      const whole = Math.floor(usd);
      return whole >= 1 ? `$${whole}.99` : "$0.99";
    }
    return "$0";
  }
  return `$${variant.usdPrice}`;
}

const groupTaglines: Record<string, Localized> = {
  Free: {
    zh: "日常任务的基础起点。",
    en: "A straightforward start for everyday work.",
  },
  "Free+": {
    zh: "解锁完整模型与更高额度。",
    en: "Unlock every model and a higher allocation.",
  },
  Start: {
    zh: "适合轻量创作与偶发批处理。",
    en: "For lighter creative and batch work.",
  },
  Basic: {
    zh: "稳定使用图像、音频与长文本。",
    en: "Steady image, audio, and long-form work.",
  },
  Plus: {
    zh: "面向高频多任务工作流。",
    en: "For high-frequency multi-task workflows.",
  },
  Pro: {
    zh: "更高并行与更大的任务吞吐。",
    en: "More concurrency and higher task throughput.",
  },
  "100": {
    zh: "小幅补充现有订阅额度。",
    en: "A small top-up for an existing plan.",
  },
  "500": {
    zh: "适合持续创作与阶段性高峰。",
    en: "For sustained creation and short demand peaks.",
  },
  "1000": {
    zh: "面向高强度、连续性的任务需求。",
    en: "For continuous high-intensity work.",
  },
};

const planPaths: Record<string, string> = {
  Free: "/plans/free/",
  Basic: "/plans/basic/",
  Plus: "/plans/plus/",
  Pro: "/plans/pro/",
  PrimaPlan: "/plans/prima/",
};

const comparisonPlans = ["Free", "Basic", "Plus", "Pro"] as const;

const faqs: Array<{ question: Localized; answer: Localized }> = [
  {
    question: { zh: "Prima 的定价方式是怎样的？", en: "How does Prima pricing work?" },
    answer: {
      zh: "Free 对所有用户开放。SparkPlan 按月订阅，PrimaPlan 面向长任务与团队额度，Credit+ 为现有订阅补充积分。",
      en: "Free is available to everyone. SparkPlan is billed monthly, PrimaPlan targets long-task and team allocation, and Credit+ adds credits to an active subscription.",
    },
  },
  {
    question: { zh: "SparkPlan 可以免费使用吗？", en: "Can I use SparkPlan for free?" },
    answer: {
      zh: "可以。Free 档无需付费，包含 375 积分和 Free 优选模型；需要完整模型或更高额度时可升级。",
      en: "Yes. The Free tier includes 375 credits and Free preferred models. Upgrade when you need the full model set or a larger allocation.",
    },
  },
  {
    question: { zh: "Free+ 和 Free 有什么区别？", en: "What is the difference between Free+ and Free?" },
    answer: {
      zh: "Free+ 是独立档位，提供全部模型与更高限速；一个机器码仅可订阅一次。",
      en: "Free+ is a separate tier with all models and higher limits. It can be purchased once per machine code.",
    },
  },
  {
    question: { zh: "PrimaPlan 什么时候支持团队共享？", en: "When will PrimaPlan support team sharing?" },
    answer: {
      zh: "“团队”将在未来推出，可由多个独立账号共同使用 PrimaPlan。当前阶段先提供个人账号的大额度订阅。",
      en: "Team sharing will arrive later and will let multiple independent accounts use PrimaPlan together. Current plans provide large allocations for individual accounts.",
    },
  },
  {
    question: { zh: "Credit+ 可以单独购买吗？", en: "Can Credit+ be purchased alone?" },
    answer: {
      zh: "不能。Credit+ 需配合任意有效 Plan 使用，并延续当前订阅的模型、限速与并行能力。",
      en: "No. Credit+ requires an active Plan and follows that plan's model, rate, and concurrency capabilities.",
    },
  },
  {
    question: { zh: "媒体生成如何扣除积分？", en: "How are media generations charged?" },
    answer: {
      zh: "媒体生成按当前档位倍率扣除积分。档位越高，倍率越低；Credit+ 延续当前订阅倍率。",
      en: "Media generation uses the current tier multiplier. Higher tiers lower the multiplier, while Credit+ follows the active subscription.",
    },
  },
];

function planHref(group: PricingGroup) {
  return planPaths[group.family === "PrimaPlan" ? "PrimaPlan" : group.name] ?? "/reservation/";
}

function PriceCard({
  group,
  locale,
  rate,
  pick,
}: {
  group: PricingGroup;
  locale: "zh" | "en";
  rate: number | null;
  pick: (value: Localized) => string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const variant = group.variants[activeIndex] ?? group.variants[0];
  const freeTier = group.family === "SparkPlan" && group.name === "Free";
  const tagline = groupTaglines[group.name];

  return (
    <article className="pricing-v3-card">
      <div className="pricing-v3-card-head">
        <span className="pricing-v3-family">
          {group.family}
          {group.family === "PrimaPlan" ? <sup>*</sup> : null}
        </span>
        {group.variants.length > 1 ? (
          <div
            className="pricing-v3-variants has-slider"
            role="radiogroup"
            aria-label={pick({ zh: `${group.name} 档位`, en: `${group.name} tiers` })}
            style={{
              "--variant-index": activeIndex,
              "--variant-count": group.variants.length,
            } as CSSProperties}
          >
            <span className="pricing-v3-variant-indicator" aria-hidden="true" />
            {group.variants.map((option, index) => (
              <button
                key={option.tier}
                type="button"
                role="radio"
                aria-checked={index === activeIndex}
                className={index === activeIndex ? "active" : ""}
                onClick={() => setActiveIndex(index)}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <h2>{group.name}</h2>
      {tagline ? <p className="pricing-v3-tagline">{pick(tagline)}</p> : null}

      <div className="pricing-v3-price" aria-live="polite">
        <strong>{currency(variant, locale, rate)}</strong>
        <span>/{variant.period[locale]}</span>
      </div>

      <a className="button primary pricing-v3-cta" href={planHref(group)}>
        {pick({ zh: `获取 ${group.name}`, en: `Get ${group.name}` })}
      </a>

      <p className="pricing-v3-credits">
        <strong>
          {variant.credits}
          <sup>{group.family === "Credit+" ? "††" : "**"}</sup>
        </strong>
        <span>{pick({ zh: "积分", en: "credits" })}</span>
      </p>

      <Features variant={variant} locale={locale} freeTier={freeTier} />

      {variant.note ? <p className="pricing-v3-note">{variant.note[locale]}</p> : null}
    </article>
  );
}

function Features({
  variant,
  locale,
  freeTier,
}: {
  variant: PricingVariant;
  locale: "zh" | "en";
  freeTier: boolean;
}) {
  const rows: Array<{ label: Localized; value: string; marker?: string }> = [
    { label: { zh: "模型权益", en: "Model access" }, value: variant.models[locale] },
    {
      label: { zh: "限速", en: "Rate limit" },
      value: variant.rateLimit[locale],
      marker: freeTier ? "†" : undefined,
    },
    {
      label: { zh: "并行限制", en: "Parallel limit" },
      value: variant.parallelLimit[locale],
      marker: freeTier ? "†" : undefined,
    },
    {
      label: { zh: "媒体生成倍率", en: "Media multiplier" },
      value: variant.mediaRate[locale],
      marker: "***",
    },
  ];

  return (
    <dl className="pricing-v3-features">
      {rows.map((row) => (
        <div key={row.label.en}>
          <dt>{row.label[locale]}</dt>
          <dd>
            {row.value}
            {row.marker ? <sup>{row.marker}</sup> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PlanGrid({
  groups,
  locale,
  rate,
  pick,
  secondary = false,
}: {
  groups: PricingGroup[];
  locale: "zh" | "en";
  rate: number | null;
  pick: (value: Localized) => string;
  secondary?: boolean;
}) {
  return (
    <div
      className={`pricing-v3-grid${secondary ? " is-secondary" : ""}`}
      data-count={Math.min(groups.length, 4)}
    >
      {groups.map((group) => (
        <PriceCard
          key={`${group.family}-${group.name}`}
          group={group}
          locale={locale}
          rate={rate}
          pick={pick}
        />
      ))}
    </div>
  );
}

function ComparisonTable({
  locale,
  rate,
  pick,
}: {
  locale: "zh" | "en";
  rate: number | null;
  pick: (value: Localized) => string;
}) {
  const plans = comparisonPlans.map((name) =>
    pricingGroups.find((group) => group.family === "SparkPlan" && group.name === name),
  );

  return (
    <div className="pricing-v3-table-wrap" tabIndex={0} aria-label={pick({ zh: "套餐功能对照", en: "Plan feature comparison" })}>
      <table className="pricing-v3-table">
        <thead>
          <tr>
            <th scope="col">{pick({ zh: "核心功能", en: "Core features" })}</th>
            {plans.map((group, index) => {
              const variant = group?.variants[0];
              return (
                <th scope="col" key={comparisonPlans[index]}>
                  <span>{comparisonPlans[index]}</span>
                  <strong>{variant ? currency(variant, locale, rate) : "—"}</strong>
                  <a href={group ? planHref(group) : "/pricing/"}>
                    {pick({ zh: "查看详情", en: "View details" })}
                  </a>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{pick({ zh: "积分", en: "Credits" })}</th>
            {plans.map((group) => <td key={group?.name}>{group?.variants[0].credits ?? "—"}</td>)}
          </tr>
          <tr>
            <th scope="row">{pick({ zh: "模型权益", en: "Model access" })}</th>
            {plans.map((group) => <td key={group?.name}>{group?.variants[0].models[locale] ?? "—"}</td>)}
          </tr>
          <tr>
            <th scope="row">{pick({ zh: "限速", en: "Rate limit" })}</th>
            {plans.map((group) => <td key={group?.name}>{group?.variants[0].rateLimit[locale] ?? "—"}</td>)}
          </tr>
          <tr>
            <th scope="row">{pick({ zh: "并行限制", en: "Parallel limit" })}</th>
            {plans.map((group) => <td key={group?.name}>{group?.variants[0].parallelLimit[locale] ?? "—"}</td>)}
          </tr>
          <tr>
            <th scope="row">{pick({ zh: "媒体生成倍率", en: "Media multiplier" })}</th>
            {plans.map((group) => <td key={group?.name}>{group?.variants[0].mediaRate[locale] ?? "—"}</td>)}
          </tr>
          <tr>
            <th scope="row">{pick({ zh: "长任务上下文", en: "Long-task context" })}</th>
            {plans.map((group) => (
              <td className="is-check" key={group?.name}>
                <Check size={18} strokeWidth={2} aria-hidden="true" />
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">{pick({ zh: "项目与文件", en: "Projects and files" })}</th>
            {plans.map((group) => (
              <td className="is-check" key={group?.name}>
                <Check size={18} strokeWidth={2} aria-hidden="true" />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function Pricing() {
  const { locale, pick } = useI18n();
  const [activeFamily, setActiveFamily] = useState<PlanFamily>("SparkPlan");
  const [showMore, setShowMore] = useState(false);
  const [usdRate, setUsdRate] = useState<number | null>(() => readCachedRate());
  const activeFamilyIndex = Math.max(
    pricingFamilies.findIndex((family) => family.id === activeFamily),
    0,
  );
  const groups = pricingGroups.filter((group) => group.family === activeFamily);
  const primaryGroups = activeFamily === "SparkPlan"
    ? groups.filter((group) => !["Free+", "Start"].includes(group.name))
    : groups;
  const secondaryGroups = activeFamily === "SparkPlan"
    ? groups.filter((group) => ["Free+", "Start"].includes(group.name))
    : [];

  useEffect(() => {
    if (window.location.hash === "#credit-plus") {
      setActiveFamily("Credit+");
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch("https://open.er-api.com/v6/latest/CNY", {
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as { result?: string; rates?: { USD?: number } };
        if (data.result !== "success" || !data.rates?.USD || data.rates.USD <= 0) {
          throw new Error("rate unavailable");
        }
        if (!active) return;
        window.sessionStorage.setItem(
          RATE_CACHE_KEY,
          JSON.stringify({ rate: data.rates.USD, timestamp: Date.now() }),
        );
        setUsdRate(data.rates.USD);
      } catch {
        if (active) setUsdRate(null);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main id="main" className="pricing-v3-page">
      <section className="pricing-v3-hero" aria-labelledby="pricing-v3-title">
        <div className="container">
          <p className="pricing-v3-product">Prima</p>
          <h1 id="pricing-v3-title">{pick({ zh: "定价", en: "Pricing" })}</h1>
          <p>
            {pick({
              zh: "查看我们的个人、团队* 和 积分加量 套餐定价",
              en: "Explore pricing for individuals, teams*, and credit top-ups.",
            })}
          </p>
        </div>
      </section>

      <section className="container pricing-v3-plans" aria-labelledby="pricing-plans-title">
        <span id="credit-plus" className="visually-hidden" aria-hidden="true" />
        <h2 id="pricing-plans-title" className="visually-hidden">
          {pick({ zh: "套餐方案", en: "Plan options" })}
        </h2>

        <div
          className="pricing-v3-audience"
          role="radiogroup"
          aria-label={pick({ zh: "选择套餐类型", en: "Choose a plan family" })}
          style={{
            "--audience-index": activeFamilyIndex,
            "--audience-count": pricingFamilies.length,
          } as CSSProperties}
        >
          <span className="pricing-v3-audience-indicator" aria-hidden="true" />
          {pricingFamilies.map((family) => (
            <button
              key={family.id}
              type="button"
              role="radio"
              aria-checked={activeFamily === family.id}
              className={activeFamily === family.id ? "active" : ""}
              onClick={() => {
                setActiveFamily(family.id);
                setShowMore(false);
              }}
            >
              {family.label}
            </button>
          ))}
        </div>

        <PlanGrid groups={primaryGroups} locale={locale} rate={usdRate} pick={pick} />

        {activeFamily === "SparkPlan" ? (
          <>
            <button
              type="button"
              className="pricing-v3-more"
              aria-expanded={showMore}
              aria-controls="pricing-more-plans"
              onClick={() => setShowMore((shown) => !shown)}
            >
              <span>{pick({ zh: "点此查看更多订阅档位", en: "Show more subscription tiers" })}</span>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="m5 7 5 5 5-5" />
              </svg>
            </button>
            <div id="pricing-more-plans" hidden={!showMore}>
              {showMore ? (
                <PlanGrid groups={secondaryGroups} locale={locale} rate={usdRate} pick={pick} secondary />
              ) : null}
            </div>
          </>
        ) : null}

        <div className="pricing-v3-footnotes">
          <p>
            <span>*</span>
            {pick({ zh: "“团队”将在未来推出，可由多个独立账号共同使用 PrimaPlan。", en: "Team sharing will arrive later and will let multiple independent accounts use PrimaPlan together." })}
          </p>
          <p>
            <span>†</span>
            {pick({ zh: "当存在其他有效订阅时，Free 的限速与并行限制取消，其他规则继续保留。", en: "With another active subscription, Free rate and parallel limits are lifted while other rules remain." })}
          </p>
          <p>
            <span>**</span>
            {pick({ zh: "付费计划积分叠加在 Free 额度之上，并优先消耗免费额度。", en: "Paid-plan credits stack on top of Free credits, and free credits are consumed first." })}
          </p>
          <p>
            <span>***</span>
            {pick({ zh: "媒体生成按当前档位倍率扣除积分；Credit+ 延续当前订阅倍率。", en: "Media generations use the current tier multiplier; Credit+ follows the active subscription multiplier." })}
          </p>
          <p>
            <span>††</span>
            {pick({ zh: "Credit+ 不能单独使用，需持有任意一种有效 Plan。", en: "Credit+ cannot be used alone and requires any active Plan." })}
          </p>
        </div>
      </section>

      <section className="container pricing-v3-compare" aria-labelledby="pricing-compare-title">
        <div className="pricing-v3-section-head">
          <h2 id="pricing-compare-title">{pick({ zh: "比较各个套餐的功能", en: "Compare plan features" })}</h2>
          <p>{pick({ zh: "按额度、模型与工作方式选择适合的方案。", en: "Choose by allocation, model access, and working style." })}</p>
        </div>
        <ComparisonTable locale={locale} rate={usdRate} pick={pick} />
        <div className="pricing-v3-table-notes">
          <p>{pick({ zh: "* 使用须合理，并遵守 Prima 的服务政策。", en: "* Use must be reasonable and comply with Prima's service policies." })}</p>
          <p>{pick({ zh: "** 团队共享将在后续阶段开放。", en: "** Team sharing will become available in a later phase." })}</p>
          <p>{pick({ zh: "*** 输入可用空间会随工具、记忆和系统指令变化。", en: "*** Available input space varies with tools, memory, and system instructions." })}</p>
          <p>{pick({ zh: "† Credit+ 需要有效订阅；未使用积分按计费周期规则处理。", en: "† Credit+ requires an active subscription; unused credits follow billing-period rules." })}</p>
        </div>
      </section>

      <section className="container pricing-v3-faq" aria-labelledby="pricing-faq-title">
        <div className="pricing-v3-section-head">
          <h2 id="pricing-faq-title">{pick({ zh: "常见问题解答", en: "Frequently asked questions" })}</h2>
        </div>
        <div className="pricing-v3-faq-list">
          {faqs.map((item) => (
            <details key={item.question.en}>
              <summary>{item.question[locale]}</summary>
              <p>{item.answer[locale]}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="pricing-v3-final" aria-labelledby="pricing-cta-title">
        <div className="container">
          <h2 id="pricing-cta-title">
            {pick({ zh: "准备好开始了吗？", en: "Ready to get started?" })}
          </h2>
          <p>
            {pick({
              zh: "公测预约将在 2026 年 12 月 14 日 00:00 开放。",
              en: "Public beta reservations open on 14 December 2026 at 00:00.",
            })}
          </p>
          <a className="button primary" href="/reservation/">
            {pick({ zh: "预约公测", en: "Reserve beta" })}
          </a>
        </div>
      </section>
    </main>
  );
}
