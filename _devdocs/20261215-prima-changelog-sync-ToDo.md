# Prima changelog navigation and Oxygen sync - 2026-12-15

## Scope

- [x] Add a top-level "更新日志 / Changelog" navigation entry and page.
- [x] Load the official OxygenAI release feed at runtime.
- [x] Refresh automatically every five minutes and when the page regains focus.
- [x] Keep a local fallback cache and expose loading, stale, and error states.
- [x] Add the Vite route, metadata, sitemap, service-worker precache, and footer link.
- [ ] Build, test desktop/mobile, verify live sync, and deploy.

## Verification

- `npm run lint`: passed.
- `npm run build`: passed.
- The RSS source returned eight current OxygenAI release entries.
- Desktop and 390x844 mobile checks had no horizontal overflow.
- The top-level and mobile navigation both expose "更新日志".
- English mode updates the document title to `Changelog · Prima`.
- Manual sync completed without console errors or losing cached rows.
