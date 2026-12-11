import type { NextConfig } from 'next';

/**
 * Static export: every page is client-rendered against the API, so the site is
 * plain files served by Cloudflare (wrangler.jsonc) — no Next.js server.
 * NEXT_PUBLIC_* values are baked in at build time, so staging and production
 * are separate builds (.github/workflows/deploy.yml).
 */
const nextConfig: NextConfig = {
  output: 'export',
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  reactStrictMode: true,
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
