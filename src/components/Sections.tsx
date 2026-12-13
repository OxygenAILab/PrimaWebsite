import { useEffect, useRef, useState } from "react";
import { PhraseTitle } from "./SplitTitle";
import { useI18n } from "../i18n";
import HeroArtwork from "./HeroArtwork";
import InspirationArtwork, { type InspirationArtworkKind } from "./InspirationArtwork";
import type { Localized } from "../data/content";

const inspirations: Array<{ title: Localized; copy: Localized; artwork: InspirationArtworkKind; href: string }> = [
  {
    title: { zh: "从提纲写到长文", en: "From outline to long-form draft" },
    copy: {
      zh: "让术语、语气和每一轮修订意图持续留在同一份工作记忆里。",
      en: "Keep terminology, voice, and every revision intent in one working memory.",
    },
    artwork: "writing",
    href: "/plans/plus/",
  },
  {
    title: { zh: "跨文件完成一次修改", en: "Carry one change across files" },
    copy: {
      zh: "在编辑、调试与验证之间保留约束、失败原因和已经确认的事实。",
      en: "Preserve constraints, failure causes, and confirmed facts across edits, debugging, and verification.",
    },
    artwork: "code",
    href: "/plans/pro/",
  },
  {
    title: { zh: "让研究持续可查", en: "Keep research traceable" },
    copy: {
      zh: "把资料、判断与引用关系组织成可以继续推进的项目上下文。",
      en: "Organize sources, decisions, and citations into project context that can keep moving.",
    },
    artwork: "research",
    href: "/plans/prima/",
  },
];

const useCases: Array<{ title: Localized; copy: Localized }> = [
  {
    title: { zh: "写作", en: "Writing" },
    copy: {
      zh: "从提纲、资料到长文档，保留术语、语气、受众与每一轮修订意图。",
      en: "Move from outline and source material to long-form drafts while preserving terminology, voice, audience, and revision intent.",
    },
  },
  {
    title: { zh: "图像", en: "Image" },
    copy: {
      zh: "把视觉参考、审稿意见与系列产出放进同一条创作上下文，减少风格漂移。",
      en: "Keep visual references, review notes, and a series of outputs in one creative context to reduce style drift.",
    },
  },
  {
    title: { zh: "视频", en: "Video" },
    copy: {
      zh: "让脚本、镜头、素材与版本意见贯穿长流程，后续修改仍能看到先前决定。",
      en: "Carry scripts, shots, assets, and version notes through a long production flow so later changes retain earlier decisions.",
    },
  },
  {
    title: { zh: "工作", en: "Work" },
    copy: {
      zh: "把会议、邮件、文件与待办组织成可以继续推进的工作记忆。",
      en: "Organize meetings, messages, files, and action items into working memory that can keep moving.",
    },
  },
  {
    title: { zh: "编程", en: "Code" },
    copy: {
      zh: "在多文件修改、调试与验证之间保留约束、失败原因和已经确认的事实。",
      en: "Maintain constraints, failure causes, and confirmed facts across multi-file edits, debugging, and verification.",
    },
  },
  {
    title: { zh: "协作", en: "Collaboration" },
    copy: {
      zh: "让同一项目里的分工、依赖关系与关键决策持续可见，减少重复解释。",
      en: "Keep ownership, dependencies, and key decisions visible across one project to reduce repeated explanation.",
    },
  },
];

export function Hero() {
  const { locale, t } = useI18n();

  return (
    <section className="hero hero-centered" aria-labelledby="hero-title">
      <HeroArtwork />
      <div className="container">
        <div className="hero-inner hero-inner-centered">
          <h1 id="hero-title">
            {locale === "zh" ? (
              <>
                <span className="hero-title-line">现在，你可以在</span>
                <span className="hero-title-line">同一个平台内进行</span>
                <span className="hero-title-line">聊天、工作和编程。</span>
              </>
            ) : (
              "Now you can chat, work, and code on one platform."
            )}
          </h1>
          <div className="hero-actions">
            <a className="button primary" href="./reservation/">{t("cta.reserveBeta")}</a>
            <a className="button ghost" href="./download/">{t("cta.downloadApp")}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Product() {
  const { locale, pick } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(true);

  const syncNavigation = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanGoBack(track.scrollLeft > 4);
    setCanGoForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    syncNavigation();
    const observer = new ResizeObserver(syncNavigation);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(".use-case-card");
    if (!track || !card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = card.getBoundingClientRect().width + gap;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * distance,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section className="section use-cases-section" id="product" aria-labelledby="product-title">
      <div className="container">
        <div className="use-cases-heading reveal" data-reveal-at-half>
          <p className="eyebrow">{pick({ zh: "跨场景的连续工作", en: "Continuous work across surfaces" })}</p>
          <h2 id="product-title">
            {pick({
              zh: "将 Prima 运用于工作、生活及一切所需之处。",
              en: "Use Prima for work, life, and everything in between.",
            })}
          </h2>
          <p className="section-copy">
            {pick({
              zh: "任务会从一个入口开始，在多个场景里继续。Prima 让上下文、选择与已确认的结果随任务一起流动。",
              en: "A task begins at one entry point and continues across contexts. Prima carries its context, choices, and confirmed results forward.",
            })}
          </p>
          <div className="use-case-controls" aria-label={pick({ zh: "横向浏览应用场景", en: "Browse use cases horizontally" })}>
            <button
              type="button"
              className="use-case-arrow"
              aria-label={pick({ zh: "上一组场景", en: "Previous use cases" })}
              onClick={() => move(-1)}
              disabled={!canGoBack}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              className="use-case-arrow"
              aria-label={pick({ zh: "下一组场景", en: "Next use cases" })}
              onClick={() => move(1)}
              disabled={!canGoForward}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="container use-case-carousel">
        <div
          ref={trackRef}
          className="use-case-track reveal"
          data-reveal-at-half
          tabIndex={0}
          aria-label={pick({ zh: "应用场景横向列表，可使用左右方向键浏览", en: "Use case list. Use the left and right arrow keys to browse." })}
          onScroll={syncNavigation}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              move(-1);
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              move(1);
            }
          }}
        >
          {useCases.map((item, index) => (
            <article className="use-case-card" key={item.title.en}>
              <div className="use-case-copy">
                <span className="use-case-index">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title[locale]}</h3>
                <p>{item.copy[locale]}</p>
              </div>
              <div className="use-case-media" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingCta() {
  const { pick } = useI18n();

  return (
    <section className="section pricing-cta-section" id="pricing-cta" aria-labelledby="pricing-cta-title">
      <div className="container">
        <div className="pricing-cta-panel reveal">
          <p className="eyebrow">{pick({ zh: "按阶段与用量", en: "By stage and usage" })}</p>
          <h2 id="pricing-cta-title">{pick({ zh: "套餐和价格。", en: "Plans and pricing." })}</h2>
          <p>
            {pick({
              zh: "从个人验证到团队长任务，按并行需求、模型范围与额度强度选择适合的方案。",
              en: "Choose a plan by concurrency, model access, and credit intensity, from individual validation to team-scale long tasks.",
            })}
          </p>
          <a className="button pricing-cta-button" href="./pricing/">
            {pick({ zh: "查看套餐与价格", en: "View plans and pricing" })}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Safety() {
  const { pick } = useI18n();

  return (
    <section className="section safety-section" id="safety" aria-labelledby="safety-title">
      <div className="container">
        <div className="safety-heading reveal">
          <p className="eyebrow">{pick({ zh: "安全与数据边界", en: "Safety and data boundaries" })}</p>
          <h2 id="safety-title">{pick({ zh: "旨在保障你的安全。", en: "Built to keep you safe." })}</h2>
          <p>
            {pick({
              zh: "我们致力于保护用户与工作数据。安全、隐私与记忆控制是 Prima 的构建基础，而不是上线后的补丁。",
              en: "We are committed to protecting user and work data. Safety, privacy, and memory control are foundations of Prima, not post-launch patches.",
            })}
          </p>
        </div>
        <div className="safety-grid reveal">
          <article className="safety-card">
            <h3>{pick({ zh: "用户隐私", en: "User privacy" })}</h3>
            <p>
              {pick({
                zh: "你可以了解数据如何被使用，并查看、修正或清除长期记忆中的内容。Prima 不会把私有资料默认用作训练素材。",
                en: "Understand how data is used, then review, correct, or remove long-term memory. Prima does not treat private material as default training data.",
              })}
            </p>
            <a className="button safety-card-button" href="./privacy/">
              {pick({ zh: "了解更多", en: "Learn more" })}
            </a>
          </article>
          <article className="safety-card" id="minor-protection">
            <h3>{pick({ zh: "未成年人保护", en: "Youth safety" })}</h3>
            <p>
              {pick({
                zh: "我们关照青少年身心健康，了解我们的未成年人保护政策。未成年人应在监护人知情和指导下使用相关服务。",
                en: "We support the wellbeing of young people through our minors protection policy. Minors should use relevant services with guardian awareness and guidance.",
              })}
            </p>
            <a className="button safety-card-button" href="./terms/#minor-protection">
              {pick({ zh: "了解更多", en: "Learn more" })}
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}

export function ReservationCta() {
  const { pick } = useI18n();

  return (
    <section className="cta-section" id="reservation" aria-labelledby="reservation-cta-title">
      <div className="container reveal">
        <p className="eyebrow">{pick({ zh: "公测预约", en: "Beta reservations" })}</p>
        <PhraseTitle id="reservation-cta-title" title={{ zh: "12 月 14 日，预约 Prima 公测", en: "Reserve Prima beta on 14 December" }} />
        <p className="section-copy">
          {pick({ zh: "公测预约将在北京时间 2026 年 12 月 14 日 00:00 开放。正式入口开放前，页面会持续显示倒计时。", en: "Public beta reservations open at 00:00 Beijing time on 14 December 2026. The countdown remains available until the official entry opens." })}
        </p>
        <div className="hero-actions">
          <a className="button primary" href="./reservation/">{pick({ zh: "查看预约倒计时", en: "View reservation countdown" })}</a>
        </div>
      </div>
    </section>
  );
}

export function Inspiration() {
  const { locale, pick } = useI18n();

  return (
    <section className="section inspiration-section" id="inspiration" aria-labelledby="inspiration-title">
      <div className="container">
        <div className="inspiration-heading reveal">
          <h2 id="inspiration-title">{pick({ zh: "获取灵感", en: "Find inspiration" })}</h2>
          <p>{pick({ zh: "了解人们如何使用 Prima。", en: "See how people use Prima." })}</p>
        </div>
        <div className="inspiration-grid reveal">
          {inspirations.map((item) => (
            <a
              className="inspiration-card"
              href={item.href}
              key={item.title.en}
              aria-label={`${item.title[locale]}：${pick({ zh: "查看套餐详情", en: "View plan details" })}`}
            >
              <div className={`inspiration-media inspiration-media-${item.artwork}`}>
                <InspirationArtwork kind={item.artwork} />
              </div>
              <div className="inspiration-card-copy">
                <div>
                  <h3>{item.title[locale]}</h3>
                  <p>{item.copy[locale]}</p>
                </div>
                <span className="inspiration-arrow" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M4 10h11M11 5l5 5-5 5" />
                  </svg>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
