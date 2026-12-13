import { Check, X } from "lucide-react";
import { pricingGroups, type PlanFamily } from "../data/pricing";
import type { Localized } from "../data/content";
import { useI18n } from "../i18n";
import BetaCta from "./BetaCta";

export type PlanPageKey = "free" | "basic" | "plus" | "pro" | "prima";

type PlanDefinition = {
  family: PlanFamily;
  group: string;
  title: string;
  kicker: Localized;
  description: Localized;
  features: Array<{ title: Localized; copy: Localized }>;
  fits: Localized[];
  notFits: Localized[];
  cta: Localized;
};

const workflow: Array<{ title: Localized; copy: Localized }> = [
  {
    title: { zh: "建立任务上下文", en: "Establish task context" },
    copy: { zh: "收拢目标、文件、约束和已有结论。", en: "Collect goals, files, constraints, and confirmed decisions." },
  },
  {
    title: { zh: "拆分与执行", en: "Plan and execute" },
    copy: { zh: "把长任务拆成可推进、可检查的工作段。", en: "Break long work into executable, inspectable stages." },
  },
  {
    title: { zh: "验证与修正", en: "Verify and correct" },
    copy: { zh: "保留失败原因，围绕验证结果继续修正。", en: "Retain failure causes and correct against verification results." },
  },
  {
    title: { zh: "交付可复核结果", en: "Deliver reviewable output" },
    copy: { zh: "让输出、依据和关键判断一起被看见。", en: "Keep output, evidence, and key decisions visible together." },
  },
];

const definitions: Record<PlanPageKey, PlanDefinition> = {
  free: {
    family: "SparkPlan",
    group: "Free",
    title: "Prima Free",
    kicker: { zh: "免费开始", en: "Start for free" },
    description: {
      zh: "写作、学习、规划与快速获得答案，无需付费。",
      en: "Write, learn, plan, and get answers quickly without paying.",
    },
    features: [
      {
        title: { zh: "日常智能工具", en: "Everyday AI tools" },
        copy: { zh: "处理写作、总结、规划与日常问答。", en: "Handle writing, summaries, planning, and everyday questions." },
      },
      {
        title: { zh: "Free 优选模型", en: "Free preferred models" },
        copy: { zh: "从免费模型集合开始验证工作流。", en: "Start validating workflows with the Free model set." },
      },
      {
        title: { zh: "基础上下文", en: "Essential context" },
        copy: { zh: "在单个任务里保留必要背景和已确认信息。", en: "Keep essential background and confirmed details within a task." },
      },
    ],
    fits: [
      { zh: "日常写作、学习和规划", en: "Everyday writing, learning, and planning" },
      { zh: "第一次验证 Prima 工作流", en: "First validation of the Prima workflow" },
    ],
    notFits: [
      { zh: "需要完整模型集合的高频任务", en: "High-frequency work needing the full model set" },
      { zh: "大量并行长任务", en: "Many parallel long tasks" },
    ],
    cta: { zh: "开始使用 Free", en: "Start with Free" },
  },
  basic: {
    family: "SparkPlan",
    group: "Basic",
    title: "Prima Basic",
    kicker: { zh: "稳定创作", en: "Create consistently" },
    description: {
      zh: "为图像、音频、长文本和持续创作提供更稳定的额度。",
      en: "A steadier allocation for image, audio, long-form text, and sustained creation.",
    },
    features: [
      {
        title: { zh: "Spark+ 优选模型", en: "Spark+ preferred models" },
        copy: { zh: "解锁更高能力模型和更完整的创作工具。", en: "Unlock higher-capability models and a fuller creative toolset." },
      },
      {
        title: { zh: "稳定并行", en: "Reliable concurrency" },
        copy: { zh: "最多 5 个并行任务，适合持续内容生产。", en: "Up to five parallel tasks for ongoing content production." },
      },
      {
        title: { zh: "更低媒体倍率", en: "Lower media multiplier" },
        copy: { zh: "媒体生成按 2× 扣除，适合常规创作节奏。", en: "Media generation uses a 2x multiplier for regular creative cadence." },
      },
    ],
    fits: [
      { zh: "个人创作者持续生产内容", en: "Individual creators producing continuously" },
      { zh: "图像、音频与长文本的常规组合", en: "Regular image, audio, and long-text combinations" },
    ],
    notFits: [
      { zh: "几十路并行的重度任务", en: "Heavy workflows with dozens of parallel tasks" },
      { zh: "生产级速率要求", en: "Production-grade request rates" },
    ],
    cta: { zh: "获取 Basic", en: "Get Basic" },
  },
  plus: {
    family: "SparkPlan",
    group: "Plus",
    title: "Prima Plus",
    kicker: { zh: "高频任务", en: "High-frequency work" },
    description: {
      zh: "面向多任务并行、长文档和更高频的日常工作流。",
      en: "Built for parallel tasks, long documents, and higher-frequency daily workflows.",
    },
    features: [
      {
        title: { zh: "更高并行额度", en: "More parallel work" },
        copy: { zh: "最多 15 个并行任务，减少等待与切换成本。", en: "Run up to 15 parallel tasks with less waiting and context switching." },
      },
      {
        title: { zh: "更强模型访问", en: "Broader model access" },
        copy: { zh: "在创作、分析、编程和研究间切换更顺畅。", en: "Move more smoothly across creation, analysis, coding, and research." },
      },
      {
        title: { zh: "高频工作流", en: "High-frequency workflows" },
        copy: { zh: "50 RPM 与 8,137 积分覆盖持续工作负载。", en: "50 RPM and 8,137 credits support continuous workloads." },
      },
    ],
    fits: [
      { zh: "高频多任务与长文档工作", en: "High-frequency multi-task and long-document work" },
      { zh: "需要更多并行额度的个人用户", en: "Individuals needing more parallel allocation" },
    ],
    notFits: [
      { zh: "极少使用、仅做轻量问答", en: "Occasional use for lightweight questions only" },
      { zh: "需要无限制团队额度", en: "Unlimited team-level allocation" },
    ],
    cta: { zh: "获取 Plus", en: "Get Plus" },
  },
  pro: {
    family: "SparkPlan",
    group: "Pro",
    title: "Prima Pro",
    kicker: { zh: "更高吞吐", en: "Higher throughput" },
    description: {
      zh: "为重度个人工作流和需要接入内部工具的小型团队提供更高吞吐。",
      en: "Higher throughput for heavy individual workflows and small teams connecting internal tools.",
    },
    features: [
      {
        title: { zh: "75 RPM", en: "75 RPM" },
        copy: { zh: "更高请求频率，减少长任务之间的排队。", en: "A higher request rate reduces queueing between long tasks." },
      },
      {
        title: { zh: "25 路并行", en: "25 parallel tasks" },
        copy: { zh: "同时推进更多分析、生成与验证任务。", en: "Advance more analysis, generation, and verification tasks at once." },
      },
      {
        title: { zh: "低媒体倍率", en: "Low media multiplier" },
        copy: { zh: "媒体生成按 1× 扣除，适合持续生产。", en: "Media generation uses a 1x multiplier for continuous production." },
      },
    ],
    fits: [
      { zh: "重度个人工作流", en: "Heavy individual workflows" },
      { zh: "把模型能力接入内部工具的小团队", en: "Small teams connecting models to internal tools" },
    ],
    notFits: [
      { zh: "只需要免费额度验证", en: "Free allocation is enough for validation" },
      { zh: "需要多账号共享团队席位", en: "Shared team seats across multiple accounts" },
    ],
    cta: { zh: "获取 Pro", en: "Get Pro" },
  },
  prima: {
    family: "PrimaPlan",
    group: "Plus",
    title: "PrimaPlan",
    kicker: { zh: "长任务与生产额度", en: "Long tasks and production allocation" },
    description: {
      zh: "为持续运行的长任务提供大额度、全部模型和不限速的订阅方案。",
      en: "A large-allocation subscription for long-running tasks, with all models and no rate limit.",
    },
    features: [
      {
        title: { zh: "全部模型", en: "All models" },
        copy: { zh: "覆盖面向团队长任务开放的全部模型能力。", en: "Access the full model set available for team-scale long tasks." },
      },
      {
        title: { zh: "不限速", en: "No rate limit" },
        copy: { zh: "移除常规 RPM 限制，适合连续任务流。", en: "Remove normal RPM limits for continuous task flows." },
      },
      {
        title: { zh: "无并行限制", en: "Unlimited concurrency" },
        copy: { zh: "让多个长任务同时运行，减少相互等待。", en: "Keep multiple long tasks running without waiting on one another." },
      },
    ],
    fits: [
      { zh: "持续数小时或数天的长任务", en: "Long tasks running for hours or days" },
      { zh: "需要完整模型与高额度的团队工作流", en: "Team workflows needing all models and large allocation" },
    ],
    notFits: [
      { zh: "轻量、偶发的个人问答", en: "Light, occasional individual questions" },
      { zh: "当前就需要多人共享同一席位的团队", en: "Teams needing one shared seat immediately" },
    ],
    cta: { zh: "获取 PrimaPlan", en: "Get PrimaPlan" },
  },
};

export default function PlanDetail({ plan }: { plan: PlanPageKey }) {
  const { locale, pick } = useI18n();
  const definition = definitions[plan];
  const group = pricingGroups.find(
    (item) => item.family === definition.family && item.name === definition.group,
  );
  const variant = group?.variants[0];

  return (
    <main id="main" className="pricing-v3-page plan-detail-page">
      <section className="pricing-v3-hero plan-detail-hero" aria-labelledby="plan-title">
        <div className="container">
          <p className="pricing-v3-product">Prima</p>
          <p className="plan-detail-kicker">{pick(definition.kicker)}</p>
          <h1 id="plan-title">{definition.title}</h1>
          <p>{pick(definition.description)}</p>
          <div className="plan-detail-actions">
            <a className="button pricing-v3-light-button" href="/reservation/">{pick(definition.cta)}</a>
            <a className="plan-detail-compare" href="/pricing/">
              {pick({ zh: "比较套餐", en: "Compare plans" })} <span aria-hidden="true">›</span>
            </a>
          </div>
        </div>
      </section>

      <section className="container plan-detail-intro" aria-labelledby="plan-features-title">
        <div className="pricing-v3-section-head">
          <h2 id="plan-features-title">
            {pick({ zh: `充分使用 ${definition.title}`, en: `Get more from ${definition.title}` })}
          </h2>
          <p>{pick({ zh: "按真实长任务的需要组织额度、模型和并行能力。", en: "Allocation, models, and concurrency organized around real long tasks." })}</p>
        </div>
        <div className="plan-detail-feature-grid">
          {definition.features.map((feature) => (
            <article key={feature.title.en}>
              <span aria-hidden="true">
                <Check size={16} strokeWidth={2} />
              </span>
              <h3>{feature.title[locale]}</h3>
              <p>{feature.copy[locale]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container plan-detail-workflow" aria-labelledby="plan-workflow-title">
        <div className="pricing-v3-section-head">
          <h2 id="plan-workflow-title">{pick({ zh: "从任务开始到交付", en: "From task start to delivery" })}</h2>
          <p>{pick({ zh: "同一份上下文贯穿整个过程，减少重复解释与返工。", en: "One context runs through the entire process, reducing repeated explanation and rework." })}</p>
        </div>
        <ol>
          {workflow.map((step, index) => (
            <li key={step.title.en}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title[locale]}</h3>
              <p>{step.copy[locale]}</p>
            </li>
          ))}
        </ol>
      </section>

      {variant ? (
        <section className="container plan-detail-included" aria-labelledby="plan-included-title">
          <div>
            <p className="eyebrow">{pick({ zh: "套餐包含", en: "Included" })}</p>
            <h2 id="plan-included-title">{group?.name} {variant.credits}</h2>
            <p>{pick({ zh: "积分按月发放；模型、限速与并行能力随档位生效。", en: "Credits are issued monthly; model access, rate, and concurrency follow the selected tier." })}</p>
          </div>
          <dl>
            <div><dt>{pick({ zh: "模型权益", en: "Model access" })}</dt><dd>{variant.models[locale]}</dd></div>
            <div><dt>{pick({ zh: "限速", en: "Rate limit" })}</dt><dd>{variant.rateLimit[locale]}</dd></div>
            <div><dt>{pick({ zh: "并行限制", en: "Parallel limit" })}</dt><dd>{variant.parallelLimit[locale]}</dd></div>
            <div><dt>{pick({ zh: "媒体生成倍率", en: "Media multiplier" })}</dt><dd>{variant.mediaRate[locale]}</dd></div>
          </dl>
        </section>
      ) : null}

      <section className="container plan-detail-fit" aria-labelledby="plan-fit-title">
        <div className="pricing-v3-section-head">
          <h2 id="plan-fit-title">{pick({ zh: "这项套餐适合谁？", en: "Who is this plan for?" })}</h2>
        </div>
        <div>
          <article>
            <header>
              <Check size={18} strokeWidth={2} aria-hidden="true" />
              <h3>{pick({ zh: "适合", en: "A good fit" })}</h3>
            </header>
            <ul>
              {definition.fits.map((item) => <li key={item.en}>{item[locale]}</li>)}
            </ul>
          </article>
          <article>
            <header>
              <X size={18} strokeWidth={2} aria-hidden="true" />
              <h3>{pick({ zh: "可能不适合", en: "May not fit" })}</h3>
            </header>
            <ul>
              {definition.notFits.map((item) => <li key={item.en}>{item[locale]}</li>)}
            </ul>
          </article>
        </div>
      </section>

      <section className="container plan-detail-faq" aria-labelledby="plan-faq-title">
        <div className="pricing-v3-section-head">
          <h2 id="plan-faq-title">{pick({ zh: "常见问题", en: "Questions" })}</h2>
        </div>
        <details>
          <summary>{pick({ zh: "什么时候可以订阅？", en: "When can I subscribe?" })}</summary>
          <p>{pick({ zh: "公测预约将在 2026 年 12 月 14 日 00:00 开放，实际开通以通知为准。", en: "Beta reservations open on 14 December 2026 at 00:00; activation follows the official notice." })}</p>
        </details>
        <details>
          <summary>{pick({ zh: "之后可以升级档位吗？", en: "Can I upgrade later?" })}</summary>
          <p>{pick({ zh: "可以。升级后按新档位的模型、限速与并行能力生效。", en: "Yes. An upgrade applies the new tier's models, rate, and concurrency." })}</p>
        </details>
        <details>
          <summary>{pick({ zh: "积分如何发放？", en: "How are credits issued?" })}</summary>
          <p>{pick({ zh: "订阅积分按月发放；Credit+ 作为加购包补充余额。", en: "Subscription credits are issued monthly; Credit+ adds balance separately." })}</p>
        </details>
      </section>

      <BetaCta
        id="plan-detail-cta-title"
        title={{ zh: "加入 Prima 公测", en: "Join the Prima beta" }}
        copy={{ zh: "公测预约将在 2026 年 12 月 14 日 00:00 开放。", en: "Public beta reservations open on 14 December 2026 at 00:00." }}
      />
    </main>
  );
}
