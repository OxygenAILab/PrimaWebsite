# Prima 官网 Linux Preview 下载入口 ToDo

Date: 2026-12-19 HKT

## 背景

Beta 9 修复版已提供 Linux x64 Launcher（`26.1.0-alpha.8`）与 Linux x64 Core（`26.0-beta.9-PB20261217F`），
并已发布到 Service 文件目录与签名 Launcher catalog；官网下载页与 gate 仍只展示 Windows 入口。
本轮将 Linux 以 **Preview** 形式上架官网，Windows 保持默认主下载入口。

## 基线

- 线上源码分支：`origin/codex/prima-changelog-sync`（`e1668d6`），干净构建产物与线上
  `assets/main-v9Nrz724.js` / `assets/main-DJzTW26K.css` 一致。
- 工作分支：`codex/linux-preview-download-20261219`。
- 线上站点目录：`/opt/1panel/www/sites/prima.oxygenai.top/index`。
- 线上 gate：`/opt/prima-download-gate/download-gate.mjs`（当前 Windows 已为 alpha.8）。

## 实施清单

- [x] 下载页新增 Linux x64 Preview 区块：标题、说明、下载按钮、安装步骤与已知限制。
- [x] 下载页 Release 类型支持 `windows | linux`，回退条目同步到 alpha.8 Windows + Linux。
- [x] 下载 gate `RELEASES` 增加 Linux Launcher tar.gz 条目，保留 Windows alpha.8 条目。
- [x] 更新 gate 测试中的版本与条目断言。
- [x] 更新下载页 meta description，移除过期的 Alpha 5 文案。
- [x] 运行 `npm run lint`、`npm run test:gate`、`npm run build`。
- [x] 验证桌面 1440px 与移动 390px 页面布局、按钮与文案无溢出/控制台错误。
- [x] 备份并部署静态站点到 HK，备份并更新 HK gate，重启服务。
- [x] 线上回读 `/download/`、`/download/api/status`、`/download/api/files/linux` 与文件校验。
- [x] 记录发布结果并提交文档与源码改动。

## 实现与验证

- `Download.tsx`：Windows 保持主按钮；新增 Linux Preview 阶段，使用次级按钮，附三步安装说明与
  `--no-sandbox` 回退说明；支持中英文切换。
- `site.css`：沿用 12 列栅格和现有 token，Linux 文案占 1-6 列、安装说明卡片占 8-12 列；840px
  以下单列堆叠。
- `download/index.html`：更新 description / OG / Twitter 文案。
- `public/sw.js`：缓存版本由 `prima-site-v19` 升至 `prima-site-v20`。
- `server/download-gate.mjs`：Windows 条目更新为 alpha.8 b20261219；新增 Linux 条目
  `PrimaLauncher-26.1.0-alpha.8-linux-x64.tar.gz`，bytes `125657131`，SHA-256
  `7c74be0d5982636e987780d08244ede2c4754af542baa82bc50a8fa55acdedf1`。
- 测试：`npm run lint` 通过；`npm run test:gate` 9/9 通过；`npm run build` 通过（预渲染 14 个入口，
  SEO 校验 14 条 sitemap 路由通过）。
- 本地预览（1440×900 / 390×844，中英文）：`overflowX=0`，两个下载按钮分别指向
  `/download/api/files/windows` 与 `/download/api/files/linux`，无页面脚本错误。
- 构建产物：`main-DzMib0NI.js`、`main-BO-fMAv0.css`。

## 线上部署

- 时间戳：`20261219T131509Z`。
- 站点备份：`/opt/1panel/www/sites/prima.oxygenai.top/backups/index-before-linux-preview-20261219T131509Z.tar.gz`；
  旧目录保留在 `/opt/1panel/www/sites/prima.oxygenai.top/releases/index-before-linux-preview-20261219T131509Z`。
- gate 备份：`/opt/prima-download-gate/backups/download-gate.mjs.bak-before-linux-preview-20261219T131509Z`。
- 部署后回读：
  - `https://prima.oxygenai.top/download/` 返回新 `main-DzMib0NI.js` / `main-BO-fMAv0.css`，HTML 含
    「Linux Preview」「在 Linux 上使用 Prima。」「下载 Linux 版」。
  - `/download/api/status` 返回 `open=true`，Windows 与 Linux 两条均 `available=true`。
  - `/download/api/files/linux` 返回 200，`content-type: application/gzip`，`content-length: 125657131`，
    `content-disposition: attachment; filename="PrimaLauncher-26.1.0-alpha.8-linux-x64.tar.gz"`；
    `/download/api/files/windows` 返回 200，`content-length: 114258380`。
  - HK 文件 SHA-256 复核与 gate 配置一致；`prima-download-gate.service` 状态 `active`。
  - 线上 Playwright 1440px / 390px 检查无横向溢出、无页面脚本错误。