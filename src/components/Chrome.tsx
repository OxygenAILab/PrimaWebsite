import { useEffect, useRef, useState, type CSSProperties } from "react";
import { siteConfig } from "../config";
import logoImage from "../../assets/images/logo.png";
import { useI18n } from "../i18n";
import type { Localized } from "../data/content";
import type { PrimaPage } from "../PageApp";

type NavEntry = {
  id: string;
  page?: PrimaPage;
  href?: string;
  label: Localized;
  children?: Array<{
    page?: PrimaPage;
    href?: string;
    label: Localized;
    kind?: "link" | "heading";
  }>;
};

/* Top-level destinations; research pages live under one menu. */
const navEntries: NavEntry[] = [
  { id: "home", page: "home", label: { zh: "简介", en: "Overview" } },
  { id: "hub", href: siteConfig.primaHubUrl, label: { zh: "回响 Hub", en: "PrimaHub" } },
  {
    id: "pricing",
    page: "pricing",
    label: { zh: "定价", en: "Pricing" },
    children: [
      { kind: "heading", href: "/plans/overview/", label: { zh: "概览", en: "Overview" } },
      { page: "plan-free", href: "/plans/free/", label: { zh: "Free", en: "Free" } },
      { page: "plan-basic", href: "/plans/basic/", label: { zh: "Basic", en: "Basic" } },
      { page: "plan-plus", href: "/plans/plus/", label: { zh: "Plus", en: "Plus" } },
      { page: "plan-pro", href: "/plans/pro/", label: { zh: "Pro", en: "Pro" } },
      { page: "plan-prima", href: "/plans/prima/", label: { zh: "PrimaPlan", en: "PrimaPlan" } },
      { href: "/pricing/#credit-plus", label: { zh: "Credit+", en: "Credit+" } },
      { page: "model-list", href: "/model-list/", label: { zh: "模型列表", en: "Model list" } },
    ],
  },
  { id: "download", page: "download", label: { zh: "下载", en: "Download" } },
  { id: "changelog", page: "changelog", label: { zh: "更新日志", en: "Changelog" } },
];

const reservationOpenAt = Date.parse(siteConfig.reservationOpenAt);

function PanelRightIcon() {
  return (
    <svg
      className="nav-toggle-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M15 3v18" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="mobile-menu-chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      className="nav-caret"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

function Announce() {
  const { t } = useI18n();
  const [opened, setOpened] = useState(() => Date.now() >= reservationOpenAt);

  useEffect(() => {
    const tick = window.setInterval(
      () => setOpened(Date.now() >= reservationOpenAt),
      30_000,
    );
    return () => window.clearInterval(tick);
  }, []);

  return (
    <div className="announce">
      <a href="/reservation/">
        {opened ? t("announce.reservationOpen") : t("announce.reservation")}
      </a>
    </div>
  );
}

function navHref(id: PrimaPage | undefined, active: PrimaPage): string {
  if (!id) return "#top";
  if (id === "home") return active === "home" ? "#top" : "/";
  if (id === active) return "#top";
  return `/${id}/`;
}

/* 页脚链接：首页用 ./x/，子页用 ../x/ */
function fromPage(path: string): string {
  return `/${path}`;
}

export function Header({ active = "home" }: { active?: PrimaPage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [pricingMenuOpen, setPricingMenuOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const categoryRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const submenuRef = useRef(mobileSubmenu);
  const focusMenuOnOpenRef = useRef(false);
  const restoreMenuFocusRef = useRef(false);
  const { locale, pick } = useI18n();

  useEffect(() => {
    submenuRef.current = mobileSubmenu;
  }, [mobileSubmenu]);

  useEffect(() => {
    if (!menuOpen) return;

    const inertTargets = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".skip-link, .announce, .region-banner, .site-header .brand, main, .section-rail, .site-footer",
      ),
    );
    const previousInert = inertTargets.map((element) => element.inert);
    inertTargets.forEach((element) => {
      element.inert = true;
    });
    const updateMenuTop = () => {
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
      setMenuTop(Math.max(0, Math.round(headerBottom)));
    };
    const closeAndRestoreFocus = () => {
      restoreMenuFocusRef.current = true;
      setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (submenuRef.current) {
          setMobileSubmenu(null);
          window.requestAnimationFrame(() => categoryRef.current?.focus());
        } else {
          closeAndRestoreFocus();
        }
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [
        ...Array.from(
          headerRef.current?.querySelectorAll<HTMLElement>(".header-auth a") ?? [],
        ),
        toggleRef.current,
        ...Array.from(
          menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [],
        ),
      ].filter((element): element is HTMLElement => Boolean(element));
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    updateMenuTop();
    const resizeObserver = new ResizeObserver(updateMenuTop);
    [headerRef.current, document.querySelector(".announce"), document.querySelector(".region-banner")]
      .filter((element): element is Element => Boolean(element))
      .forEach((element) => resizeObserver.observe(element));
    window.addEventListener("resize", updateMenuTop);
    window.visualViewport?.addEventListener("resize", updateMenuTop);

    const focusFrame = window.requestAnimationFrame(() => {
      if (focusMenuOnOpenRef.current) {
        menuRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
      }
    });

    return () => {
      document.removeEventListener("keydown", onKey);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateMenuTop);
      window.visualViewport?.removeEventListener("resize", updateMenuTop);
      window.cancelAnimationFrame(focusFrame);
      inertTargets.forEach((element, index) => {
        element.inert = previousInert[index];
      });
    };
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen || !restoreMenuFocusRef.current) return;
    restoreMenuFocusRef.current = false;
    const frame = window.requestAnimationFrame(() => toggleRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [menuOpen]);

  useEffect(() => {
    if (!pricingMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPricingMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [pricingMenuOpen]);

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 960px)");
    const closeForDesktop = (event: MediaQueryListEvent) => {
      if (!event.matches) {
        setMobileSubmenu(null);
        setMenuOpen(false);
      }
    };
    mobileViewport.addEventListener("change", closeForDesktop);
    return () => mobileViewport.removeEventListener("change", closeForDesktop);
  }, []);

  return (
    <>
      <Announce />
      <header ref={headerRef} className={menuOpen ? "site-header is-menu-open" : "site-header"} id="top">
        <div className="container header-inner">
          <a className="brand" href="/" aria-label={pick({ zh: `${siteConfig.brandShortName} 首页`, en: `${siteConfig.brandShortName} home` })}>
            <img className="brand-mark" src={logoImage} alt="" width={30} height={30} />
            <span>{siteConfig.brandShortName}</span>
          </a>
          <nav className="site-nav" aria-label={pick({ zh: "主导航", en: "Main navigation" })}>
            {navEntries.map((entry) =>
              entry.children ? (
                <div
                  key={entry.id}
                  className={`nav-group${active === entry.page || active.startsWith("plan-") ? " is-current" : ""}`}
                  onMouseLeave={() => setPricingMenuOpen(false)}
                >
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={pricingMenuOpen}
                    aria-controls={`nav-panel-${entry.id}`}
                    onClick={() => setPricingMenuOpen((open) => !open)}
                  >
                    {entry.label[locale]}
                    <ChevronDownIcon />
                  </button>
                  <div className="nav-panel" id={`nav-panel-${entry.id}`}>
                    <div className="nav-card nav-card-pricing">
                      {entry.children.map((child, index) =>
                        child.kind === "heading" ? (
                          <a
                            className="nav-card-heading"
                            href={child.href ?? "/pricing/"}
                            key={`${child.label.en}-${index}`}
                            onClick={() => setPricingMenuOpen(false)}
                          >
                            {child.label[locale]}
                          </a>
                        ) : (
                          <a
                            key={`${child.label.en}-${index}`}
                            href={child.href ?? navHref(child.page, active)}
                            aria-current={child.page === active ? "page" : undefined}
                            onClick={() => setPricingMenuOpen(false)}
                          >
                            {child.label[locale]}
                          </a>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              ) : entry.href ? (
                <a key={entry.id} href={entry.href} target="_blank" rel="noopener noreferrer">
                  {entry.label[locale]}
                </a>
              ) : (
                <a
                  key={entry.id}
                  href={navHref(entry.page, active)}
                  aria-current={entry.page === active ? "page" : undefined}
                >
                  {entry.label[locale]}
                </a>
              ),
            )}
          </nav>
          <div
            className="header-auth"
            aria-label={pick({ zh: "账号入口", en: "Account actions" })}
          >
            <a
              className="button primary compact"
              href={siteConfig.loginUrl}
              aria-label={pick({ zh: "使用 OxygenAccount 授权登录", en: "Authorize with OxygenAccount" })}
            >
              {pick({ zh: "登录", en: "Sign in" })}
            </a>
            <a
              className="button ghost compact"
              href={siteConfig.accountUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={pick({ zh: "注册 OxygenAccount", en: "Create an OxygenAccount" })}
            >
              {pick({ zh: "免费注册", en: "Sign up free" })}
            </a>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? (pick({ zh: "关闭菜单", en: "Close menu" })) : (pick({ zh: "打开菜单", en: "Open menu" }))}
            onClick={(event) => {
              focusMenuOnOpenRef.current = event.detail === 0;
              setMobileSubmenu(null);
              setPricingMenuOpen(false);
              setMenuOpen((open) => !open);
            }}
          >
            <PanelRightIcon />
          </button>
        </div>
      </header>
      <div
        ref={menuRef}
        className={menuOpen ? "mobile-menu open" : "mobile-menu"}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={pick({ zh: "移动端导航", en: "Mobile navigation" })}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        style={{ "--mobile-menu-top": `${menuTop}px` } as CSSProperties}
      >
        <div
          className="mobile-menu-backdrop"
          aria-hidden="true"
          onClick={() => {
            restoreMenuFocusRef.current = true;
            setMobileSubmenu(null);
            setMenuOpen(false);
          }}
        />
        <nav className="container mobile-menu-nav">
          {mobileSubmenu ? (
            <div
              id={`mobile-menu-${mobileSubmenu}`}
              className="mobile-menu-list mobile-menu-panel mobile-menu-submenu"
            >
              <button
                ref={backRef}
                type="button"
                className="mobile-menu-back"
                onClick={() => {
                  setMobileSubmenu(null);
                  window.requestAnimationFrame(() => categoryRef.current?.focus());
                }}
              >
                {pick({ zh: "返回", en: "Back" })}
              </button>
              {navEntries
                .find((entry) => entry.id === mobileSubmenu)
                ?.children?.map((child, index) =>
                  child.kind === "heading" ? (
                    <a
                      className="mobile-menu-heading"
                      href={child.href ?? "/pricing/"}
                      key={`${child.label.en}-${index}`}
                      onClick={() => {
                        setMobileSubmenu(null);
                        setMenuOpen(false);
                      }}
                    >
                      {child.label[locale]}
                    </a>
                  ) : (
                    <a
                      key={`${child.label.en}-${index}`}
                      href={child.href ?? navHref(child.page, active)}
                      aria-current={child.page === active ? "page" : undefined}
                      onClick={() => {
                        setMobileSubmenu(null);
                        setMenuOpen(false);
                      }}
                    >
                      {child.label[locale]}
                    </a>
                  ),
                )}
            </div>
          ) : (
            <div className="mobile-menu-list mobile-menu-panel">
              {navEntries.map((entry) =>
                entry.children ? (
                  <button
                    ref={categoryRef}
                    key={entry.id}
                    type="button"
                    className="mobile-menu-category"
                    aria-haspopup="true"
                    aria-expanded={false}
                    aria-controls={`mobile-menu-${entry.id}`}
                    onClick={() => {
                      setMobileSubmenu(entry.id);
                      window.requestAnimationFrame(() => backRef.current?.focus());
                    }}
                  >
                    <span>{entry.label[locale]}</span>
                    <ChevronRightIcon />
                  </button>
                ) : entry.href ? (
                  <a
                    key={entry.id}
                    href={entry.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                  >
                    {entry.label[locale]}
                  </a>
                ) : (
                  <a
                    key={entry.id}
                    href={navHref(entry.page, active)}
                    aria-current={entry.page === active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {entry.label[locale]}
                  </a>
                ),
              )}
            </div>
          )}
        </nav>
      </div>
    </>
  );
}

/* 页脚链接分三列：项目 / 产品 / 参与。分组只为三列高度齐平，条目本身不增不减 */
const footerProject: Array<{ path: string; label: Localized }> = [
  { path: "plans/free/", label: { zh: "Prima Free", en: "Prima Free" } },
  { path: "plans/basic/", label: { zh: "Prima Basic", en: "Prima Basic" } },
  { path: "plans/plus/", label: { zh: "Prima Plus", en: "Prima Plus" } },
  { path: "plans/pro/", label: { zh: "Prima Pro", en: "Prima Pro" } },
  { path: "plans/prima/", label: { zh: "PrimaPlan", en: "PrimaPlan" } },
];
const footerProduct: Array<{ path: string; label: Localized }> = [
  { path: "plans/overview/", label: { zh: "定价", en: "Pricing" } },
  { path: "model-list/", label: { zh: "模型列表", en: "Model list" } },
  { path: "download/", label: { zh: "下载", en: "Download" } },
  { path: "changelog/", label: { zh: "更新日志", en: "Changelog" } },
];

export function Footer({ active = "home" }: { active?: PrimaPage }) {
  const { locale, pick, t } = useI18n();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <a className="footer-brand" href="/" aria-label={pick({ zh: `${siteConfig.brandShortName} 首页`, en: `${siteConfig.brandShortName} home` })}>
            <img className="footer-logo" src={logoImage} alt="" width={28} height={28} />
            {siteConfig.brandShortName}
          </a>
          <p className="footer-slogan">{t("prima.slogan")}</p>
        </div>
        <nav aria-label={pick({ zh: "项目导航", en: "Project navigation" })}>
          {active === "home" ? null : <a href="/">{pick({ zh: "返回首页", en: "Back home" })}</a>}
          <a href={siteConfig.primaHubUrl} target="_blank" rel="noopener noreferrer">{pick({ zh: "回响 Hub", en: "PrimaHub" })}</a>
          <a href={active === "home" ? "#pricing-cta" : "/#pricing-cta"}>{pick({ zh: "套餐与价格", en: "Plans and pricing" })}</a>
          {footerProject.map((item) => (
            <a key={item.path} href={fromPage(item.path)}>
              {item.label[locale]}
            </a>
          ))}
        </nav>
        <nav aria-label={pick({ zh: "产品导航", en: "Product navigation" })}>
          {footerProduct.map((item) => (
            <a key={item.path} href={fromPage(item.path)}>
              {item.label[locale]}
            </a>
          ))}
        </nav>
        <nav aria-label={pick({ zh: "参与入口", en: "Participation links" })}>
          <a href={fromPage("reservation/")}>{pick({ zh: "公测预约", en: "Beta reservations" })}</a>
          <a href={siteConfig.oxygenUrl} target="_blank" rel="noopener noreferrer">OxygenAI</a>
          <a href={siteConfig.labUrl} target="_blank" rel="noopener noreferrer">OxygenAI Lab</a>
          <a href="https://oxygenai.top/progress/" target="_blank" rel="noopener noreferrer">{pick({ zh: "模型研究", en: "Model research" })}</a>
          <a href="mailto:contact@oxygenai.top">contact@oxygenai.top</a>
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>&copy; 2026 OxygenAI</p>
        <nav className="footer-legal" aria-label={pick({ zh: "法务与页脚工具", en: "Legal and footer tools" })}>
          <a href={fromPage("privacy/")}>{pick({ zh: "隐私", en: "Privacy" })}</a>
          <a href={fromPage("terms/")}>{pick({ zh: "条款", en: "Terms" })}</a>
          {/* 用锚点而不是 JS：html 已有 scroll-behavior，减弱动效时自动变成立刻到顶 */}
          <a className="back-to-top" href="#top" aria-label={pick({ zh: "返回顶部", en: "Back to top" })}>&uarr;</a>
        </nav>
      </div>
    </footer>
  );
}
