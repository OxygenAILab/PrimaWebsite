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
- [ ] Deploy the static site and Nginx configuration.
- [ ] Submit all sitemap URLs through IndexNow.
- [ ] Verify live raw HTML, status codes and rendered behavior.

## Verification

- `npm run lint`: passed.
- `npm run build`: passed; 14 HTML entries prerendered.
- `npm run test:gate`: 9/9 passed.
