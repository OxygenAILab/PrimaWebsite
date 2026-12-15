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
- Prima Service returned 8 software products and 15 version records.
- Desktop and 390x844 mobile checks had no horizontal overflow.
- The top-level and mobile navigation both expose "更新日志".
- English mode updates the document title to `Changelog · Prima`.
- Manual sync completed without console errors or losing cached rows.

## Deployment

- Production commit: `d122319`.
- Live assets: `main-WhkEquRu.js`, `main-fC-x4Qdp.css`.
- Live asset hashes:
  `c35a4b047b5ac9df077ba5a89b79f1346feead03fad97fd7704cb194676b4c00` and
  `a24a68d41fcfd6e6be20c6f04ec2a7244dcbb1a7f2623936fc7d790c9f18f586`.
- Pre-deploy backup:
  `/opt/1panel/www/sites/prima.oxygenai.top/backups/index-before-20261215-prima-changelog-065436.tar.gz`.
- Backup SHA-256:
  `6baff842de421dd33b6a37a5c45fe725220abaa8bf01865d3da823728c232916`.
- Live desktop and 390x844 mobile checks loaded the software release catalog
  with no horizontal overflow.
- The verified old release directory and temporary upload archive were removed;
  the compressed production backup was retained.
