# ScentMatch · 寻香

Discover Your Signature Scent. This Chinese-language fragrance finder helps people turn familiar smells, past favorites and everyday settings into a short list to try.

![Home page](docs/desktop.webp)

Choose a seven-step quick quiz or a longer adaptive path. Browse 61 fragrance versions from nine brands. Review up to five matches, inspect trade-offs, save favorites, compare up to four fragrances and rerank using feedback. All quiz computation and storage are local to the browser.

## Run

Use Node.js 24. Run `npm ci`, then `npm run dev -- --port 3000`. Open http://localhost:3000/. Run `npm test` and `npm run build` to check logic and generate the static dist directory. With Python 3.10 or later, run `npm run validate` for the catalog and `python3 scripts/offline.py` after building to create a self-contained copy.

The project uses React, TypeScript, Vite, CSS and Lucide. Weighted content similarity combines numeric distances, cosine and weighted Jaccard, explicit constraints, penalties and diversity reranking. Scores reflect the current rules and available answers. Real-world satisfaction has yet to be measured.

## Publication and limits

No public demo has been deployed. With permission, select GitHub Actions as the Pages source, run Deploy Pages on main and confirm publication. The verification workflow alone does not deploy.

The [data notes](DATA_SOURCES.md) list brand pages and dated reference prices. Coverage favors Diptyque and Demeter. Fragrantica is available through external search only. Subjective attributes and generated mood images are illustrative. This service cannot screen for allergies. MIT covers original code and technical documentation. Separate rights apply to the supplied PRD, data, imagery and dependencies. See [the roadmap](ROADMAP.md) for next steps.
