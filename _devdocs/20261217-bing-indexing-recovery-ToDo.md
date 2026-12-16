# Bing indexing recovery - 2026-12-17

## Observed baseline

- Bing `site:prima.oxygenai.top` and `Prima OxygenAI` returned no official result.
- The original page HTML exposed only an empty React root. Bing therefore could not extract the product copy without rendering JavaScript.
- Unknown paths returned `200 text/html` instead of a real 404.

## Changes

- [x] Render all sitemap pages at build time.
- [x] Add Organization, WebSite, SoftwareApplication and WebPage JSON-LD.
- [x] Declare the canonical sitemap in robots.txt.
- [x] Add the IndexNow key and submission script.
- [x] Add strict 404 handling to the production Nginx source.
- [x] Deploy the static site and Nginx configuration.
- [x] Submit all sitemap URLs through IndexNow.
- [x] Verify live raw HTML, status codes and rendered behavior.

## Verification

- `npm run lint`: passed.
- `npm run build`: passed; 14 HTML entries prerendered.
- `npm run test:gate`: 9/9 passed.
- IndexNow accepted all 14 sitemap URLs with HTTP 202.
- Live home, pricing and changelog pages expose static H1, paragraph copy and JSON-LD before hydration.
- Unknown paths return 404; the production Nginx test and reload passed.

## Deployment

- Prima commit: `25009b2`.
- Static backup SHA-256: `19787f96ffc1b33d25df81b5ad54c750cef50663ee30eb55cca9d21ccdc56b02`.

## Remaining external state

- Bing still returned no official results immediately after IndexNow submission; recrawl is asynchronous.
- The canonical OxygenAI-zone robots response may remain in Cloudflare's existing four-hour edge cache until TTL expiry. The origin and cache-busted response already include the sitemap.
