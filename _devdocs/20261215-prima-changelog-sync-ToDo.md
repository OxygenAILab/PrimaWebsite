# Prima changelog navigation and Oxygen sync - 2026-12-15

## Scope

- [x] Add a top-level "更新日志 / Changelog" navigation entry and page.
- [x] Load the authoritative Prima Service software release catalog at runtime.
- [x] Refresh automatically every five minutes and when the page regains focus.
- [x] Keep a local fallback cache and expose loading, stale, and error states.
- [x] Add the Vite route, metadata, sitemap, service-worker precache, BFF proxy,
      and footer link.
- [x] Build, test desktop/mobile, verify live sync, and deploy.

## Verification

- `npm run lint`: passed.
- `npm run build`: passed.
- `npm run test:gate`: 9/9 passed.
- Prima Service returned 8 software products and 15 version records.
- Desktop and 390x844 mobile checks had no horizontal overflow.
- The top-level and mobile navigation both expose "更新日志".
- English mode updates the document title to `Changelog · Prima`.
- Manual sync completed without console errors or losing cached rows.

## Deployment

- Production commit: `cde2569`.
- Live assets: `main-BLHYSa51.js`, `main-NKN48ktu.css`.
- Live asset hashes:
  `133d47f39e4d5ae7b8baed06b5dafae96ac06428dea656944f50ce371ede6ce6` and
  `fbb3666a46c103ea8c0462418932498ff5c9106413a7147f9cd6739c9b3dee93`.
- Pre-deploy backup:
  `/opt/1panel/www/sites/prima.oxygenai.top/backups/index-before-20261215-prima-software-changelog-102556.tar.gz`.
- Backup SHA-256:
  `49a3552acbf790e3528107a8cae58b2382f3c8710e26c283d9c3915a0235b361`.
- BFF and Nginx backups:
  `/opt/prima-download-gate/download-gate.mjs.before-20261215-prima-software-changelog-102556`
  and
  `/opt/1panel/www/conf.d/prima.oxygenai.top.conf.before-20261215-prima-software-changelog-102556`.
- Live `/changelog/api/releases` returns 8 products and 15 versions; the BFF
  service is active and the OpenResty route was reloaded successfully.
- Live desktop and 390x844 mobile checks loaded the software release catalog
  with no horizontal overflow.
- The verified old release directory and temporary upload archive were removed;
  the compressed production backup was retained.
