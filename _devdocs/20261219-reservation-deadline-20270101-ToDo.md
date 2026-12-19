# Prima 公测预约截止时间延长至 2027-01-01 00:00 ToDo

Date: 2026-12-19

## 背景

`/reservation/` 的预约窗口原来按「开放后 5 天」计算。2026-12-19 00:00 (UTC+8) 之后窗口已结束
（`/reservation/api/status` 返回 `open=false`、`close_at=2026-12-18T16:00:00Z`、`duration_days=5`、`count=2`）。
按用户要求，把截止时间改为 **2027-01-01 00:00 (UTC+8)**，并让前后端一致、页面上明确显示截止日期。

## 实施清单

- [x] 前端 config 增加预约截止时间与双语标签。
- [x] 预约页改用 config 截止时间，并在开放/结束状态展示截止日期。
- [x] gate 支持 `PRIMA_RESERVATION_CLOSE_AT`，移除「开放后 5 天」硬编码，`duration_days` 按窗口计算。
- [x] 更新 gate 测试、env 示例与 README；PWA 缓存版本升级。
- [x] 运行 `npm run lint`、`npm run test:gate`、`npm run build`。
- [x] 备份并部署静态站点到 HK，备份并更新 HK gate，重启服务。
- [x] 线上回读 `/reservation/api/status`、`/reservation/` 与 `/download/api/healthz`。
- [x] 记录发布结果并提交文档与源码改动。

## 改动明细

- `src/config.ts`：新增 `reservationCloseAt: "2027-01-01T00:00:00+08:00"` 与
  `reservationCloseLabel`（zh `2027 年 1 月 1 日 00:00` / en `1 January 2027, 00:00`）。
- `src/components/Reservation.tsx`：`CLOSE_AT = Date.parse(siteConfig.reservationCloseAt)`；
  日期行在开放时显示「截止至 2027 年 1 月 1 日 00:00 · UTC+8」，结束时显示「已于 … 结束」，
  未开放时仍显示开放时间；`<time dateTime>` 同步使用 `close_at` / `open_at`。
- `server/download-gate.mjs`：新增 `DEFAULT_RESERVATION_CLOSE_AT = "2027-01-01T00:00:00+08:00"` 与
  `PRIMA_RESERVATION_CLOSE_AT`（须晚于 `PRIMA_RESERVATION_OPEN_AT`）；`reservationCloseAt` 不再由
  `open + 5 天` 推出；`/reservation/api/status` 的 `duration_days` 改为按窗口差值计算（现为 18）。
- `server/download-gate.test.mjs`：新增 `configFromEnv` 默认值 / 覆盖 / 校验测试，并对
  `status.close_at` 与 `status.duration_days` 增加断言。
- `deploy/hk/prima-download-gate.env.example`、`README.md`：同步 `PRIMA_RESERVATION_CLOSE_AT` 与说明。
- `public/sw.js`：缓存版本 `prima-site-v20` → `prima-site-v21`。

## 验证

- `npm run lint`：通过。
- `npm run test:gate`：10/10 通过。
- `npm run build`：通过（预渲染 14 个入口，SEO 校验 14 条 sitemap 路由）。
- 构建产物：`assets/main-BUuBR9RR.js`、`assets/main-BO-fMAv0.css`；预渲染的 `/reservation/index.html`
  含「距离预约结束还有 … 截止至 2027 年 1 月 1 日 00:00 · UTC+8」。

## 线上部署

- 时间戳：`20261219T141514Z`。
- 静态站点：备份 `/opt/1panel/www/sites/prima.oxygenai.top/backups/index-before-reservation-deadline-20261219T141514Z.tar.gz`；
  旧目录保留在 `/opt/1panel/www/sites/prima.oxygenai.top/releases/index-before-reservation-deadline-20261219T141514Z`；
  新 `dist/` 解压到 `index/`（owner 1234:1234）。
- gate：备份 `/opt/prima-download-gate/backups/download-gate.mjs.bak-before-reservation-deadline-20261219T141514Z`、
  `reservation-store.mjs.bak-before-reservation-deadline-20261219T141514Z`、
  `prima-download-gate.env.bak-before-reservation-deadline-20261219T141514Z`；
  更新 `download-gate.mjs` 与 `reservation-store.mjs`；env 增加
  `PRIMA_RESERVATION_CLOSE_AT=2027-01-01T00:00:00+08:00`；重启 `prima-download-gate.service`（active）。
- 部署后回读：
  - `GET https://prima.oxygenai.top/reservation/api/status` → `open=true`、`open_at=2026-12-13T16:00:00.000Z`、
    `close_at=2026-12-31T16:00:00.000Z`、`duration_days=18`、`count=2`、`login_path=/reservation/api/auth/start`。
  - `GET https://prima.oxygenai.top/reservation/` → 引用 `assets/main-BUuBR9RR.js`，静态文本含
    「截止至 2027 年 1 月 1 日 00:00 · UTC+8」。
  - `GET https://prima.oxygenai.top/sw.js` → `CACHE_NAME = "prima-site-v21"`。
  - `GET https://prima.oxygenai.top/download/api/healthz` → `reservation_open=true`、`reservation_count=2`。