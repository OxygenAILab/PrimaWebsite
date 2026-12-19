# Prima website

Prima 站的源码，React 19 + Vite 7 + TypeScript，GitHub Pages 自动部署。

## Commands

```bash
npm install
npm run dev        # 本地预览
npm run build      # tsc -b + vite build → dist/
npm run lint       # tsc --noEmit
npm run preview
```

## 页面结构

多入口静态站。React 正文页为首页以及
`download/ changelog/ model-list/ pricing/ plans/overview/ plans/free/ plans/basic/ plans/plus/ plans/pro/ plans/prima/
privacy/ reservation/ terms/`。
`about/ how-it-works/ roadmap/ faq/ beta/` 是不挂 React 的静态跳转页；旧内容页分别回到首页、
定价、公测预约或对应的新入口。`scenarios/` 与 `security/` 已下线并回到定价页。
新增正文页时要同时改三处：`vite.config.ts` 的
`rollupOptions.input`、`src/PageApp.tsx` 的 `PrimaPage`、`src/main.tsx` 的 `pageMap`。

## 部署

`.github/workflows/deploy.yml` 推 `Website-Prima` 分支时构建 `dist/` 并发布到 prima.oxygenai.top。
`docs/` 是历史遗留的仓库内构建产物，当前工作流不使用它。

`server/download-gate.mjs` 同时提供下载状态与公测预约 API。HK 上的
`prima-download-gate.service` 使用 OxygenAccount OAuth/PKCE 会话，将每个账号的预约
去重写入 `/var/lib/prima-reservation/reservations.sqlite`。预约窗口由
`PRIMA_RESERVATION_OPEN_AT` 与 `PRIMA_RESERVATION_CLOSE_AT` 指定（默认
`2026-12-14T00:00:00+08:00` 至 `2027-01-01T00:00:00+08:00`）。
服务端测试使用 `npm run test:gate`。

`/changelog/` 展示 Prima 软件的版本历史，并通过 `/changelog/api/releases` 读取
OxygenAI 发布的 `prima-software-releases/v1` 软件版本记录。该发布源只包含
Prima 客户端本身，不读取博客、研究或 Prima Service 组件目录。

## 约定

- 文案双语：数据层用 `Localized`（`{ zh, en }`）对象，组件里用 `useI18n().pick({ zh, en })`；
  跨页固定文案进 `src/i18n.tsx` 的 dictionary。
- 定价档位数据在 `src/data/pricing.ts`，定价总览、套餐详情和对照表共用；同族多档合并成一张卡，卡内切换。
- 模型清单数据在 `src/data/models.ts`，厂商为源、图标只声明一次；`public/vendors/` 放厂商图标。
- 页面主标题用 `SplitTitle`（`lead` 引导行 + `stress` 重音行）做两拍断行，不要在文案里塞 `<br />`。
- 颜色、圆角、字体一律走 `src/site.css` 顶部的 token，不要写死色值。

## 第三方资源

`public/vendors/` 下的厂商图标取自 [`@lobehub/icons`](https://github.com/lobehub/lobe-icons)（MIT License），
部分为彩色版 `-color.svg`；替换或新增图标时请一并保留该来源说明。
