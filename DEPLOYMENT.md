# Deployment

The site is a static export (`next build` → `out/`) served by Cloudflare Workers static assets,
on the free plan (`wrangler.jsonc`). One small Worker (`worker/index.ts`) runs only for `/api/*`.
It hands those requests to the API Worker of the same environment over a service binding. Pages
call the API at `<site>/api`, so the browser sees one origin and the session cookie stays
first-party. On `*.workers.dev` every subdomain is a separate site, so this is required.

| Branch    | Site                                        | `/api` goes to Worker      |
| --------- | ------------------------------------------- | -------------------------- |
| `staging` | `https://stackroost-web-staging.<sub>.workers.dev` | `stackroost-api-staging` |
| `main`    | `https://stackroost-web.<sub>.workers.dev`         | `stackroost-api`         |

**Pipeline** (`.github/workflows/`): a pull request runs `ci.yml` (typecheck, Worker unit tests,
build, Playwright on WebKit desktop + phone, audit). A push to `staging`/`main` runs `deploy.yml`,
which runs CI, builds with `NEXT_PUBLIC_API_URL=<site>/api`, runs `wrangler deploy --env <env>`,
then smoke-tests the pages and `/api/health/ready`. `NEXT_PUBLIC_*` values are compiled in, so each
environment is its own build. Deploy the backend first: the service binding needs its API Worker.

**Setup**

- Repository secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (same token as the backend; see
  stackroost-backend `docs/DEPLOYMENT.md`).
- GitHub environments `staging` and `production` (production: required reviewers, branch `main`).
  Optional environment variables: `NEXT_PUBLIC_DOWNLOAD_URL`, `NEXT_PUBLIC_APP_VERSION`,
  `NEXT_PUBLIC_COMPANY_NAME`, `NEXT_PUBLIC_SUPPORT_DAYS`, `NEXT_PUBLIC_DMG_SIZE_MB`,
  `NEXT_PUBLIC_SUPPORTED_MACS`. Unset or empty values use the defaults in `src/lib/config.ts`.
- With a domain on Cloudflare: add `routes` with `custom_domain: true` per environment (free) and
  update the site URLs here and in the backend.

**Local:** `npm run dev` (Next dev server). To run it the way Cloudflare does, start the API with
`npx wrangler dev` in stackroost-backend, then here run
`NEXT_PUBLIC_API_URL=http://localhost:3000/api npm run build && npm start`.

Security headers and caching: `public/_headers`. `/admin` and `/account` are `noindex`.
