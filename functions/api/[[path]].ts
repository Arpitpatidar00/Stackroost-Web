/**
 * Production site on Cloudflare Pages (https://stackroost.dpdns.org): /api/* goes to the API Worker
 * over the project's `API` service binding, with the same pass-through as the website Worker
 * (worker/index.ts). Pages itself never run code.
 */
import worker from '../../worker/index';

type Env = Parameters<typeof worker.fetch>[1];

export const onRequest = ({ request, env }: { request: Request; env: Partial<Env> }) =>
  env.API
    ? worker.fetch(request, env as Env)
    : Response.json(
        { success: false, error: { code: 'UPSTREAM_FAILED', message: 'Stackroost is starting up. Please try again soon.' } },
        { status: 503 }
      );
