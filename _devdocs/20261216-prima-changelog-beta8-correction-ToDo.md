# Prima changelog Beta 8 source correction - 2026-12-16

## Scope

- [x] Reject OxygenAI blog RSS and Prima Service component releases as changelog sources.
- [x] Publish a dedicated `prima-software-releases/v1` feed from OxygenAI.
- [x] Read the feed through the same-origin `/changelog/api/releases` BFF.
- [x] Replace product aggregation with version, build, channel, date, and change records.
- [x] Migrate the client cache so old release groups cannot survive an update.
- [ ] Deploy the Oxygen feed and verify the public JSON response.
- [ ] Deploy the Prima BFF, environment, and static site.
- [ ] Verify only `v26.0 Beta 8`, build `1078`, and eight changes are visible.

## Local verification

- `npm run lint`: passed.
- `npm run test:gate`: 9/9 passed.
- `npm run build`: passed.
- Built assets: `main-D2S8FvRl.js`, `main-DJzTW26K.css`.
- Source JSON: `v26.0 Beta 8`, build `1078`, channel `BetaA / BetaB`, date `2026-12-14`, eight changes.
- Source JSON SHA-256: `85BE49334500B5C3F381ED010B9D5113B2EAABAAEB62DB3391D9D66DCEE393E3`.
