import type { Page, Route } from '@playwright/test';

/** Mock of the Stackroost API (response shapes from stackroost-backend docs/INTEGRATION.md). */
export const API = 'http://api.test';

export const CATALOGUE = {
  plans: [
    {
      key: 'pro',
      name: 'Pro',
      description: 'Your local stack and your Mac.',
      rank: 1,
      modules: [
        'homebrew',
        'ports',
        'docker',
        'projects',
        'doctor',
        'maclean',
        'claude',
        'toolbox',
      ],
      features: [],
      prices: [
        { priceId: 'pri_pro_m', interval: 'month', amountMinor: 900, currency: 'USD' },
        { priceId: 'pri_pro_y', interval: 'year', amountMinor: 9000, currency: 'USD' },
      ],
    },
    {
      key: 'max',
      name: 'Max',
      description: 'Every module, servers and cloud included.',
      rank: 2,
      modules: [
        'homebrew',
        'ports',
        'docker',
        'projects',
        'doctor',
        'maclean',
        'claude',
        'toolbox',
        'remote',
        'backups',
        'databases',
        'kafka',
        'cloud',
        'domains',
        'network',
        'devices',
        'releases',
        'secrets',
      ],
      features: [],
      prices: [
        { priceId: 'pri_max_m', interval: 'month', amountMinor: 1900, currency: 'USD' },
        { priceId: 'pri_max_y', interval: 'year', amountMinor: 19000, currency: 'USD' },
      ],
    },
  ],
  checkout: { environment: 'sandbox', clientToken: 'test_token' },
  license: { maxDevices: 3 },
};

export const ME = {
  account: {
    id: 'acc_1',
    email: 'dev@example.com',
    name: 'Arpit Patidar',
    avatarUrl: null,
    role: 'user',
  },
};

export const SUBSCRIBED = {
  email: 'dev@example.com',
  plan: { key: 'pro', name: 'Pro', modules: CATALOGUE.plans[0]?.modules ?? [], features: [] },
  subscription: {
    id: 'sub_1',
    status: 'active',
    priceId: 'pri_pro_m',
    currentPeriodEndsAt: '2027-01-10T00:00:00.000Z',
    scheduledChange: null,
    pendingPlanChange: null,
    paymentFailing: false,
  },
  license: {
    keyPreview: 'SRST-••••-••••-7Q2K',
    status: 'active',
    maxDevices: 3,
    devices: [
      {
        id: 'dev_1',
        name: 'Arpit’s MacBook Pro',
        appVersion: '0.9.2',
        lastSeenAt: new Date().toISOString(),
      },
      {
        id: 'dev_2',
        name: 'Studio iMac',
        appVersion: '0.9.1',
        lastSeenAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
      },
    ],
  },
};

export const INVOICES = {
  invoices: [
    {
      id: 'txn_02',
      billedAt: '2026-12-10T00:00:00.000Z',
      description: 'Stackroost Pro · monthly',
      amount: '900',
      currency: 'USD',
      status: 'paid',
    },
    {
      id: 'txn_01',
      billedAt: '2026-11-10T00:00:00.000Z',
      description: 'Stackroost Pro · monthly',
      amount: '900',
      currency: 'USD',
      status: 'paid',
    },
  ],
  card: { brand: 'visa', last4: '4242' },
};

export const ADMIN_ME = { account: { ...ME.account, id: 'acc_admin', email: 'admin@example.com', role: 'admin' } };

export const NO_PLAN = { email: 'dev@example.com', plan: null, subscription: null, license: null };

export const ok = (route: Route, data: unknown, status = 200, meta?: unknown) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    headers: {
      'access-control-allow-origin': 'http://localhost:3100',
      'access-control-allow-credentials': 'true',
    },
    body: JSON.stringify(meta === undefined ? { success: true, data } : { success: true, data, meta }),
  });

export const fail = (route: Route, status: number, code: string, message: string) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    headers: {
      'access-control-allow-origin': 'http://localhost:3100',
      'access-control-allow-credentials': 'true',
    },
    body: JSON.stringify({ success: false, error: { code, message } }),
  });

export interface MockOptions {
  signedIn?: boolean;
  /** `GET /v1/auth/me` when signed in (default ME, a plain user). */
  me?: unknown;
  account?: unknown;
  /** Extra handlers, matched first: `${METHOD} ${path}` → handler. */
  handlers?: Record<string, (route: Route) => Promise<void>>;
}

/** Records every API call (`METHOD path`) so tests can assert what the page sent. */
export async function mockApi(page: Page, opts: MockOptions = {}): Promise<string[]> {
  const calls: string[] = [];
  // Paddle.js is a third party: never load it in tests.
  await page.route('https://cdn.paddle.com/**', (r) => r.abort());
  await page.route(`${API}/**`, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': 'http://localhost:3100',
          'access-control-allow-credentials': 'true',
          'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE',
          'access-control-allow-headers': 'content-type',
        },
      });
    }
    const path = new URL(req.url()).pathname;
    const key = `${req.method()} ${path}`;
    calls.push(key);
    const custom = opts.handlers?.[key];
    if (custom) return custom(route);
    if (key === 'GET /v1/plans') return ok(route, CATALOGUE);
    if (key === 'GET /v1/auth/me')
      return opts.signedIn ? ok(route, opts.me ?? ME) : fail(route, 401, 'UNAUTHENTICATED', 'Sign in first.');
    if (key === 'GET /v1/account') return ok(route, opts.account ?? SUBSCRIBED);
    if (key === 'GET /v1/billing/invoices')
      return ok(route, opts.account === NO_PLAN ? { invoices: [], card: null } : INVOICES);
    return fail(route, 404, 'NOT_FOUND', `unmocked ${key}`);
  });
  return calls;
}
