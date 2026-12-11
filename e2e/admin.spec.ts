import { expect, test, type Page, type Route } from '@playwright/test';
import { ADMIN_ME, fail, mockApi, ok } from './mockApi';

const pageMeta = (total: number) => ({ page: 1, limit: 20, total, pages: 1 });

const CONTRACT = {
  modules: ['homebrew', 'ports', 'doctor', 'maclean', 'remote'],
  features: ['maclean.deep_scan', 'maclean.clean', 'remote.terminal'],
};

const PLANS = [
  {
    id: 'plan_pro',
    key: 'pro',
    name: 'Pro',
    description: 'Your local stack.',
    rank: 1,
    modules: ['homebrew', 'ports'],
    features: [],
    isActive: true,
    paddleProductId: 'pro_1',
    prices: [
      {
        id: 'price_1',
        planId: 'plan_pro',
        paddlePriceId: 'pri_pro_m',
        interval: 'month',
        amountMinor: 900,
        currency: 'USD',
        isActive: true,
      },
    ],
  },
];

const SUBS = [
  {
    id: 'sub_01',
    status: 'active',
    priceId: 'pri_pro_m',
    currentPeriodEndsAt: '2027-01-10T00:00:00.000Z',
    scheduledChange: null,
    pendingPriceId: null,
    customerId: 'ctm_1',
    account: { id: 'acc_1', email: 'dev@example.com' },
    updatedAt: '2026-12-10T00:00:00.000Z',
  },
];

const ACCOUNT_DETAIL = {
  account: {
    id: 'acc_1',
    email: 'dev@example.com',
    name: 'Dev',
    role: 'user',
    lastLoginAt: '2026-12-10T10:00:00.000Z',
    createdAt: '2026-11-01T00:00:00.000Z',
  },
  plan: { key: 'pro', name: 'Pro', modules: ['homebrew', 'ports'], features: [] },
  subscription: {
    id: 'sub_01',
    status: 'active',
    priceId: 'pri_pro_m',
    currentPeriodEndsAt: '2027-01-10T00:00:00.000Z',
    scheduledChange: null,
    pendingPlanChange: null,
    paymentFailing: false,
  },
  license: {
    keyPreview: 'SR-7K2Q…X9PD',
    status: 'active',
    maxDevices: 3,
    devices: [{ id: 'd1', name: 'MacBook Pro', appVersion: '0.2.0', lastSeenAt: new Date().toISOString() }],
  },
};

type Handler = (route: Route) => Promise<void>;

/** Signed in as an admin, with the admin API mocked; `extra` handlers win. Records request bodies. */
async function asAdmin(page: Page, extra: Record<string, Handler> = {}) {
  const bodies: Record<string, unknown> = {};
  const record = (key: string, h: Handler): Handler => async (route) => {
    bodies[key] = route.request().postDataJSON();
    return h(route);
  };
  const handlers: Record<string, Handler> = {
    'GET /v1/admin/catalogue': (r) => ok(r, CONTRACT),
    'GET /v1/admin/stats': (r) =>
      ok(r, {
        accounts: 42,
        subscriptionsByPlan: { pro: { active: 7, past_due: 1 }, max: { active: 3 } },
        mrrMinor: { USD: 12_000 },
      }),
    'GET /v1/admin/plans': (r) => ok(r, PLANS),
    'GET /v1/admin/coupons': (r) => ok(r, [], 200, pageMeta(0)),
    'GET /v1/admin/subscriptions': (r) => ok(r, SUBS, 200, pageMeta(1)),
    'GET /v1/admin/accounts/acc_1': (r) => ok(r, ACCOUNT_DETAIL),
    'GET /v1/admin/app-versions/macos': (r) => ok(r, null),
    'GET /v1/admin/audit-log': (r) =>
      ok(
        r,
        [
          {
            id: 'a1',
            actorId: 'acc_admin',
            action: 'coupon.create',
            targetType: 'coupon',
            targetId: 'c1',
            metadata: { code: 'WELCOME' },
            ip: '127.0.0.1',
            createdAt: '2026-12-10T10:00:00.000Z',
          },
        ],
        200,
        pageMeta(1)
      ),
  };
  for (const [key, h] of Object.entries(extra)) handlers[key] = record(key, h);
  const calls = await mockApi(page, { signedIn: true, me: ADMIN_ME, handlers });
  return { calls, bodies };
}

test.describe('admin access', () => {
  test('signed out: sends you to sign in, coming back to the admin', async ({ page }) => {
    await mockApi(page);
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
    expect(new URL(page.url()).searchParams.get('returnTo')).toBe('/admin');
  });

  test('a regular account is told it is not an admin, and no admin call is made', async ({ page }) => {
    const calls = await mockApi(page, { signedIn: true });
    await page.goto('/admin');
    await expect(page.getByText('Admins only')).toBeVisible();
    expect(calls.some((c) => c.includes('/v1/admin'))).toBe(false);
  });

  test('an old sign-in is asked to sign in again', async ({ page }) => {
    await mockApi(page, {
      signedIn: true,
      me: ADMIN_ME,
      handlers: {
        'GET /v1/admin/catalogue': (r) =>
          fail(r, 401, 'REAUTH_REQUIRED', 'Sign in again to continue with admin actions.'),
      },
    });
    await page.goto('/admin');
    await expect(page.getByText('Confirm it’s you')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in again' })).toHaveAttribute(
      'href',
      '/login?returnTo=%2Fadmin'
    );
  });
});

test.describe('admin console', () => {
  test('overview shows accounts, paying subscribers and MRR', async ({ page }) => {
    await asAdmin(page);
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await expect(page.getByText('42', { exact: true })).toBeVisible();
    await expect(page.getByText('11', { exact: true })).toBeVisible(); // 7 + 1 past due + 3
    await expect(page.getByText('$120')).toBeVisible();
  });

  test('a new plan is composed from the backend’s module and feature ids', async ({ page }) => {
    const { bodies } = await asAdmin(page, {
      'POST /v1/admin/plans': (r) => ok(r, { ...PLANS[0], id: 'plan_max', key: 'max' }, 201),
    });
    await page.goto('/admin#plans');
    await expect(page.getByText('pri_pro_m')).toBeVisible();
    await page.getByRole('button', { name: 'New plan' }).click();
    const form = page.getByRole('form', { name: 'New plan' });
    await form.getByLabel('Key').fill('max');
    await form.getByLabel('Name').fill('Max');
    await form.getByLabel('Rank').fill('2');
    await expect(form.getByRole('button', { name: 'Create plan' })).toBeDisabled(); // no modules yet
    await form.getByRole('button', { name: 'Select all' }).click();
    await form.getByLabel('remote.terminal').check();
    await form.getByRole('button', { name: 'Create plan' }).click();
    await expect(form).toBeHidden();
    expect(bodies['POST /v1/admin/plans']).toEqual({
      key: 'max',
      name: 'Max',
      description: '',
      rank: 2,
      modules: CONTRACT.modules,
      features: ['remote.terminal'],
    });
  });

  test('adding a price sends minor units', async ({ page }) => {
    const { bodies } = await asAdmin(page, {
      'POST /v1/admin/plans/plan_pro/prices': (r) => ok(r, {}, 201),
    });
    await page.goto('/admin#plans');
    await page.getByRole('button', { name: 'Add price' }).click();
    const form = page.getByRole('form', { name: 'New price' });
    await form.getByLabel('Interval').selectOption('year');
    await form.getByLabel('Amount').fill('89.99');
    await form.getByRole('button', { name: 'Create price' }).click();
    await expect(form).toBeHidden();
    expect(bodies['POST /v1/admin/plans/plan_pro/prices']).toEqual({
      interval: 'year',
      amountMinor: 8999,
      currency: 'USD',
      trialDays: null,
    });
  });

  test('a coupon limited to one plan', async ({ page }) => {
    const { bodies } = await asAdmin(page, {
      'POST /v1/admin/coupons': (r) => ok(r, {}, 201),
    });
    await page.goto('/admin#coupons');
    await page.getByRole('button', { name: 'New coupon' }).click();
    const form = page.getByRole('form', { name: 'New coupon' });
    await form.getByLabel('Code').fill('launch25');
    await form.getByLabel('Description').fill('Launch week');
    await form.getByLabel('Percent off (1–100)').fill('25');
    await form.getByLabel('Pro', { exact: true }).check();
    await form.getByRole('button', { name: 'Create coupon' }).click();
    await expect(form).toBeHidden();
    expect(bodies['POST /v1/admin/coupons']).toMatchObject({
      code: 'LAUNCH25',
      type: 'percentage',
      amount: 25,
      currency: null,
      recurring: false,
      planIds: ['plan_pro'],
    });
  });

  test('cancelling a subscription asks when, then goes to the API', async ({ page }) => {
    const { bodies } = await asAdmin(page, {
      'POST /v1/admin/subscriptions/sub_01/cancel': (r) => r.fulfill({ status: 204, headers: { 'access-control-allow-origin': 'http://localhost:3100', 'access-control-allow-credentials': 'true' } }),
    });
    await page.goto('/admin#subscriptions');
    await expect(page.getByText('Pro · monthly')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Cancel subscription' });
    await dialog.getByLabel(/Immediately/).check();
    await dialog.getByRole('button', { name: 'Cancel subscription' }).click();
    await expect(dialog).toBeHidden();
    expect(bodies['POST /v1/admin/subscriptions/sub_01/cancel']).toEqual({ effectiveFrom: 'immediately' });
    await expect(page.getByText(/Sent to Paddle: cancel sub_01/)).toBeVisible();
  });

  test('account detail: plan, licence and Macs; revoking the licence confirms first', async ({ page }) => {
    const { calls } = await asAdmin(page, {
      'POST /v1/admin/accounts/acc_1/license/revoke': (r) => ok(r, { status: 'revoked' }),
    });
    await page.goto('/admin#accounts/acc_1');
    await expect(page.getByRole('heading', { name: 'dev@example.com' })).toBeVisible();
    await expect(page.getByText('SR-7K2Q…X9PD')).toBeVisible();
    await expect(page.getByText('MacBook Pro')).toBeVisible();
    await page.getByRole('button', { name: 'Revoke licence' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Revoke licence' }).click();
    await expect(page.getByText(/Licence revoked/)).toBeVisible();
    expect(calls).toContain('POST /v1/admin/accounts/acc_1/license/revoke');
  });

  test('forcing an update needs the version typed, then PUTs the policy', async ({ page }) => {
    const { bodies } = await asAdmin(page, {
      'PUT /v1/admin/app-versions/macos': (r) =>
        ok(r, {
          platform: 'macos',
          minimumVersion: '1.4.0',
          latestVersion: '1.5.0',
          message: null,
          updatedById: 'acc_admin',
          updatedAt: new Date().toISOString(),
        }),
    });
    await page.goto('/admin#updates');
    await expect(page.getByText('No minimum: every build may run.')).toBeVisible();
    await page.getByLabel('Minimum version').fill('1.4.0');
    await page.getByLabel('Latest version').fill('1.3.0');
    await expect(page.getByText("The latest version can't be older than the minimum.")).toBeVisible();
    await page.getByLabel('Latest version').fill('1.5.0');
    await page.getByRole('button', { name: 'Save policy' }).click();
    const dialog = page.getByRole('dialog', { name: 'Require 1.4.0 or later?' });
    const confirm = dialog.getByRole('button', { name: 'Force the update' });
    await expect(confirm).toBeDisabled();
    await dialog.getByRole('textbox').fill('1.4.0');
    await confirm.click();
    await expect(dialog).toBeHidden();
    expect(bodies['PUT /v1/admin/app-versions/macos']).toEqual({
      minimumVersion: '1.4.0',
      latestVersion: '1.5.0',
      message: null,
    });
  });

  test('audit log lists actions, marking your own', async ({ page }) => {
    await asAdmin(page);
    await page.goto('/admin#audit');
    await expect(page.getByText('coupon.create')).toBeVisible();
    await expect(page.getByText(/^you/)).toBeVisible();
  });
});
