# Deployment

The site is a static export (`next build` → `out/`) served by Cloudflare as static assets
(`wrangler.jsonc`). There's no server: every page calls the Stackroost API from the browser.

| Branch | Site | API it calls |
| --- | --- | --- |
| `staging` | https://staging.stackroost.dev | https://api-staging.stackroost.dev |
| `main` | https://stackroost.dev (+ www) | https://api.stackroost.dev |

**Pipeline** (`.github/workflows/`): a pull request runs `ci.yml` (typecheck, build, Playwright on
WebKit desktop + phone, audit). A push to `staging`/`main` runs `deploy.yml`, which runs CI, builds
with that environment's `NEXT_PUBLIC_API_URL`, runs `wrangler deploy --env <env>`, then smoke-tests.
`NEXT_PUBLIC_*` values are compiled in, so each environment is its own build.

**Setup**
- Repository secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (same token as the backend; see
  stackroost-backend `docs/DEPLOYMENT.md`).
- GitHub environments `staging` and `production` (production: required reviewers, branch `main`).
  Optional environment variables: `NEXT_PUBLIC_DOWNLOAD_URL`, `NEXT_PUBLIC_APP_VERSION`,
  `NEXT_PUBLIC_COMPANY_NAME`, `NEXT_PUBLIC_SUPPORT_DAYS`, `NEXT_PUBLIC_DMG_SIZE_MB`,
  `NEXT_PUBLIC_SUPPORTED_MACS`. Unset or empty values use the defaults in `src/lib/config.ts`.

**Local:** `npm run dev` (Next dev server). `npm run build && npm start` serves the static
export through Wrangler, exactly as Cloudflare does.

Security headers and caching: `public/_headers`. `/admin` and `/account` are `noindex`.
