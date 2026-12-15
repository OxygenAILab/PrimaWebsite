# Prima model catalog contract

Requested: 2026-12-15, Asia/Hong_Kong

The website model list is the product source of truth. Its data now lives in
`src/data/prima-model-catalog.json` and generates:

`public/prima-model-catalog.v1.json`

`src/data/models.ts` is a typed view over that catalog. The generator rejects:

- unknown plans, vendors, or modalities;
- duplicate model IDs, family keys, or runtime aliases;
- plan counts other than Free 6 / Spark 7 / Spark+ 7 / Prima 5;
- media policies that omit a public plan.

Commands:

```powershell
npm run catalog:sync
npm run catalog:check
npm run lint
npm run build
```

Public readback:

`https://primaai.top/prima-model-catalog.v1.json`

Verified revision: `2026-12-15.1`

Verified SHA-256:
`5ce1c0062d8568d013a8b9e20fce89653c721c2d9f4024fa39950e9c3c69bab8`

Version control:

- Branch: `codex/prima-model-catalog-r58-20261215`
- Commit: `dfa6d64709dec79681f9bba6b0a629875fa1e7c1`
- Remote: `OxygenAILab/PrimaWebsite`

