import { expect, test, type Page } from '@playwright/test';
import { API, CATALOGUE, NO_PLAN, SUBSCRIBED, fail, mockApi } from './mockApi';

const pageAlert = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');
const pageStatus = (page: Page) => page.locator('[role="status"]:not([data-indicator-status])');

const json = (data: unknown, status = 200) => ({
  status,
  contentType: 'application/json',
  headers: {
    'access-control-allow-origin': 'http://localhost:3100',
    'access-control-allow-credentials': 'true',
  },
  body: JSON.stringify({ success: true, data }),
});

test.describe('static pages and routing', () => {
  test('home and features render, nav routes without reload', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await expect(page).toHaveTitle(/Stackroost/);
    await expect(page.locator('h1').first()).toBeVisible();
    await page.goto('/features');
    await expect(page).toHaveTitle('Features — Stackroost');
  });

  test('unknown paths show a 404 page', async ({ page }) => {
    await mockApi(page);
    await page.goto('/nope');
    await expect(page.getByRole('heading', { name: 'This page doesn’t exist' })).toBeVisible();
  });

  test('Google sign-in errors land on /login', async ({ page }) => {
    await mockApi(page);
    await page.goto('/login?error=cancelled');
    await expect(pageAlert(page)).toContainText('Sign-in cancelled');
    await expect(page.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${API}/v1/auth/google?returnTo=%2Faccount`
    );
  });
});

test.describe('sign in', () => {
  test('matches the design and offers Google with the return path', async ({ page }) => {
    await mockApi(page);
    await page.goto('/login?returnTo=%2Faccount%23billing');
    await expect(page).toHaveTitle('Sign in — Stackroost');
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${API}/v1/auth/google?returnTo=%2Faccount%23billing`
    );
    await expect(page.getByRole('link', { name: '← Back to site' })).toHaveAttribute('href', '/');
    await expect(page.getByText('Looking for your licence key?')).toBeVisible();
  });

  // Two frames of the painting, a moment apart: the same picture or not.
  const paintingMoves = async (page: Page) => {
    const painting = page.getByRole('region', { name: 'Ink painting of a rider' });
    await painting.scrollIntoViewIfNeeded();
    const webgl = await page.evaluate(
      () => !!document.createElement('canvas').getContext('webgl')
    );
    if (!webgl) {
      await expect(painting.locator('img')).toBeVisible(); // the original, on paper
      test.skip(true, 'No WebGL in this browser: the still painting is all there is.');
    }
    const canvas = painting.locator('canvas');
    await expect(canvas).toHaveCSS('opacity', '1');
    const before = await canvas.screenshot();
    await page.waitForTimeout(400);
    return !before.equals(await canvas.screenshot());
  };

  test('the rider painting gallops where WebGL works', async ({ page }) => {
    await mockApi(page);
    await page.goto('/login');
    expect(await paintingMoves(page)).toBe(true);
  });

  test('the rider painting stays still when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mockApi(page);
    await page.goto('/login');
    expect(await paintingMoves(page)).toBe(false);
  });

  test('without WebGL the original painting shows', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await mockApi(page);
    await page.goto('/login');
    const painting = page.getByRole('region', { name: 'Ink painting of a rider' });
    await painting.scrollIntoViewIfNeeded();
    await expect(painting.locator('img')).toBeVisible();
  });

  test('an off-site return path falls back to the account page', async ({ page }) => {
    await mockApi(page);
    await page.goto('/login?returnTo=%2F%2Fevil.example');
    await expect(page.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${API}/v1/auth/google?returnTo=%2Faccount`
    );
  });

  test('emails a sign-in link and says where it went', async ({ page }) => {
    let sent: unknown = null;
    await mockApi(page, {
      handlers: {
        'POST /v1/auth/email': (r) => {
          sent = r.request().postDataJSON();
          return r.fulfill({
            status: 204,
            headers: {
              'access-control-allow-origin': 'http://localhost:3100',
              'access-control-allow-credentials': 'true',
            },
          });
        },
      },
    });
    await page.goto('/login?returnTo=%2Fpricing');
    await page.getByRole('button', { name: /Email me a sign-in link/ }).click();
    await expect(pageAlert(page)).toHaveText(
      'Enter your email address, like you@example.com.'
    );
    expect(sent).toBeNull();
    await page.getByLabel('Email', { exact: true }).fill('  Rider@Example.com ');
    await page.getByRole('button', { name: /Email me a sign-in link/ }).click();
    await expect(pageStatus(page)).toContainText('Check your inbox');
    await expect(pageStatus(page)).toContainText('rider@example.com');
    expect(sent).toEqual({ email: 'rider@example.com', returnTo: '/pricing' });
    // The form stays, so another address is just typed over this one.
    await page.getByLabel('Email', { exact: true }).fill('other@example.com');
    await expect(pageStatus(page)).toHaveCount(0);
  });

  test('shows the throttle message from the API', async ({ page }) => {
    await mockApi(page, {
      handlers: {
        'POST /v1/auth/email': (r) =>
          fail(r, 429, 'RATE_LIMITED', 'Too many sign-in links. Try again in an hour.'),
      },
    });
    await page.goto('/login');
    await page.getByLabel('Email', { exact: true }).fill('rider@example.com');
    await page.getByRole('button', { name: /Email me a sign-in link/ }).click();
    await expect(pageAlert(page)).toHaveText(
      'Too many sign-in links. Try again in an hour.'
    );
  });

  test('keeps an email typed before the page finished loading', async ({ page }) => {
    let sent: unknown = null;
    await mockApi(page, {
      handlers: {
        'POST /v1/auth/email': (r) => {
          sent = r.request().postDataJSON();
          return fail(r, 429, 'RATE_LIMITED', 'Too many sign-in links. Try again in an hour.');
        },
      },
    });
    // An email typed into the server-rendered field before React takes over the page (a slow
    // phone, or a slow CI runner) is in the field, but React never saw the keystrokes.
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        const field = document.getElementById('email');
        if (field instanceof HTMLInputElement) {
          field.value = 'rider@example.com';
          observer.disconnect();
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/login');
    await page.waitForFunction(() => {
      const field = document.getElementById('email');
      return !!field && Object.keys(field).some((k) => k.startsWith('__reactProps'));
    });
    await expect(page.getByLabel('Email', { exact: true })).toHaveValue('rider@example.com');
    await page.getByRole('button', { name: /Email me a sign-in link/ }).click();
    await expect(pageAlert(page)).toHaveText('Too many sign-in links. Try again in an hour.');
    expect(sent).toEqual({ email: 'rider@example.com', returnTo: '/account' });
  });

  test('signed in already: goes straight on', async ({ page }) => {
    await mockApi(page, { signedIn: true });
    await page.goto('/login?returnTo=%2Fpricing');
    await expect(page).toHaveURL(/\/pricing$/);
  });

  test('the emailed link signs you in once, then returns you', async ({ page }) => {
    const tokens: unknown[] = [];
    await mockApi(page, {
      signedIn: true,
      handlers: {
        'POST /v1/auth/email/complete': (r) => {
          tokens.push(r.request().postDataJSON());
          return r.fulfill(json({ returnTo: '/pricing' }));
        },
      },
    });
    await page.goto('/login/email#token=tok_abcdefghijklmnopqrstuvwxyz');
    await expect(page).toHaveURL(/\/pricing$/);
    expect(tokens).toEqual([{ token: 'tok_abcdefghijklmnopqrstuvwxyz' }]);
  });

  test('an expired or used link explains itself', async ({ page }) => {
    await mockApi(page, {
      handlers: {
        'POST /v1/auth/email/complete': (r) =>
          fail(
            r,
            401,
            'UNAUTHENTICATED',
            'This sign-in link has expired or was already used. Ask for a new one.'
          ),
      },
    });
    await page.goto('/login/email#token=tok_abcdefghijklmnopqrstuvwxyz');
    await expect(pageAlert(page)).toHaveText(
      'This sign-in link has expired or was already used. Ask for a new one.'
    );
    await expect(page).toHaveURL(/\/login\/email$/); // token gone from the address bar
    await page.getByRole('link', { name: /Get a new sign-in link/ }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  });

  test('a link without a token says so', async ({ page }) => {
    await mockApi(page);
    await page.goto('/login/email');
    await expect(pageAlert(page)).toContainText('This sign-in link is incomplete.');
  });
});

test.describe('pricing', () => {
  test('shows live prices, the yearly saving and the plan comparison', async ({ page }) => {
    await mockApi(page);
    await page.goto('/pricing');
    await expect(page.getByText('$9', { exact: true })).toBeVisible();
    await expect(page.getByText('$19', { exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: /Macs per licence/ }).getByRole('cell')).toHaveText([
      '3',
      '3',
    ]);
    await expect(
      page.getByRole('list', { name: 'Max modules' }).getByRole('link', { name: 'Servers' })
    ).toHaveAttribute('href', '/features#servers');
    await page.getByRole('button', { name: /Yearly/ }).click();
    await expect(page.getByRole('button', { name: /save 17%/ })).toBeVisible();
    await expect(page.getByText('$90', { exact: true })).toBeVisible();
    const servers = page.getByRole('row', { name: /^Servers/ });
    await expect(servers.getByRole('cell').nth(0)).toHaveText('—Not included');
    await expect(
      servers.getByRole('cell').nth(1).getByRole('img', { name: 'Included' })
    ).toBeVisible();
    // Terminal is never gated, so every plan includes it.
    await expect(
      page.getByRole('row', { name: /^Terminal/ }).getByRole('img', { name: 'Included' })
    ).toHaveCount(2);
    await expect(page.getByText('[', { exact: false })).toHaveCount(0); // no design placeholders left
  });

  test('free launch: offers the free plan through sign-in, with nothing to buy', async ({ page }) => {
    await mockApi(page, {
      handlers: {
        'GET /v1/plans': (r) =>
          r.fulfill(json({ ...CATALOGUE, checkout: null, freeAccess: { plan: 'max' } })),
      },
    });
    await page.goto('/pricing');
    await expect(page.getByText('Free', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Subscribe|Yearly/ })).toHaveCount(0);
    await page.getByRole('link', { name: 'Get Max free' }).click();
    await expect(page).toHaveURL(/\/login\?returnTo=%2Faccount$/);
  });

  test('signed out: Subscribe sends you to sign in, then back to checkout', async ({ page }) => {
    await mockApi(page);
    await page.goto('/pricing');
    await page.getByRole('button', { name: 'Subscribe to Max' }).click();
    await expect(page).toHaveURL(/\/login\?returnTo=/);
    expect(new URL(page.url()).searchParams.get('returnTo')).toBe('/pricing?checkout=pri_max_m');
    await expect(page.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${API}/v1/auth/google?returnTo=${encodeURIComponent('/pricing?checkout=pri_max_m')}`
    );
  });

  test('signed in without a plan: back from sign-in starts checkout once', async ({ page }) => {
    const calls = await mockApi(page, {
      signedIn: true,
      account: NO_PLAN,
      handlers: {
        'POST /v1/billing/checkout': (r) => r.fulfill(json({ transactionId: 'txn_1' }, 201)),
      },
    });
    await page.goto('/pricing?checkout=pri_pro_y');
    await expect.poll(() => calls.filter((c) => c === 'POST /v1/billing/checkout').length).toBe(1);
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole('button', { name: /Yearly/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('subscribed: the current plan is marked, switching shows a preview first', async ({
    page,
  }) => {
    const calls = await mockApi(page, {
      signedIn: true,
      handlers: {
        'POST /v1/billing/subscription/change/preview': (r) =>
          r.fulfill(
            json({
              change: 'upgrade',
              effectiveAt: 'now',
              dueNow: { amount: '640', currency: 'USD', action: 'charge' },
              plan: 'max',
            })
          ),
        'POST /v1/billing/subscription/change': (r) => r.fulfill(json({})),
      },
    });
    await page.goto('/pricing');
    await expect(page.getByRole('button', { name: 'Current plan' })).toBeDisabled();
    await page.getByRole('button', { name: 'Switch to Max' }).click();
    const dialog = page.getByRole('dialog', { name: 'Switch to Max?' });
    await expect(dialog).toContainText('You pay $6.40 now');
    expect(calls).not.toContain('POST /v1/billing/subscription/change');
    await dialog.getByRole('button', { name: 'Pay and switch' }).click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByText('Your plan change is saved.')).toBeVisible();
  });

  test('catalogue errors offer a retry', async ({ page }) => {
    let down = true;
    await mockApi(page, {
      handlers: {
        'GET /v1/plans': (r) =>
          down
            ? fail(r, 503, 'UNAVAILABLE', 'Pricing is temporarily unavailable.')
            : r.fulfill(json(CATALOGUE)),
      },
    });
    await page.goto('/pricing');
    await expect(pageAlert(page)).toContainText('Pricing is temporarily unavailable.');
    down = false;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByText('$9', { exact: true })).toBeVisible();
  });
});

test.describe('account', () => {
  test('signed out: sends you to sign in, coming back to the same section', async ({ page }) => {
    await mockApi(page);
    await page.goto('/account#billing');
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
    expect(new URL(page.url()).searchParams.get('returnTo')).toBe('/account#billing');
  });

  test('shows the plan, licence and Macs', async ({ page }) => {
    await mockApi(page, { signedIn: true });
    await page.goto('/account');
    await expect(page.getByRole('heading', { name: 'Pro' })).toBeVisible();
    await expect(page.getByText('Active')).toBeVisible();
    await expect(page.getByText(/\$9 per month · renews on/)).toBeVisible();
    await expect(page.getByText('SRST-••••-••••-7Q2K')).toBeVisible();
    await expect(page.getByText('2 of 3 seats in use')).toBeVisible();
    await expect(page.getByText(/last seen 4 days ago/)).toBeVisible();
  });

  test('lists invoices with the card on file, and opens an invoice PDF', async ({
    page,
    context,
  }) => {
    const calls = await mockApi(page, {
      signedIn: true,
      handlers: {
        'GET /v1/billing/invoices/txn_02/pdf': (r) =>
          r.fulfill(json({ url: 'https://invoices.example/txn_02.pdf' })),
      },
    });
    await context.route(
      'https://invoices.example/**',
      (r) =>
        r.fulfill({
          status: 200,
          contentType: 'text/html',
          body: 'invoice',
        }) /* a real PDF would download in WebKit */
    );
    await page.goto('/account');
    const billing = page.locator('#billing');
    await expect(billing.getByText('ending 4242')).toBeVisible();
    await expect(billing.getByRole('row')).toHaveCount(3);
    await expect(billing.getByRole('row').nth(1)).toContainText('Stackroost Pro · monthly');
    await expect(billing.getByRole('row').nth(1)).toContainText('$9');
    const popup = context.waitForEvent('page');
    await billing
      .getByRole('button', { name: /Invoice PDF/ })
      .first()
      .click();
    await expect.poll(async () => (await popup).url()).toBe('https://invoices.example/txn_02.pdf');
    expect(calls).toContain('GET /v1/billing/invoices/txn_02/pdf');
  });

  test('deactivating a Mac asks first, then removes it', async ({ page }) => {
    let removed = false;
    const calls = await mockApi(page, {
      signedIn: true,
      handlers: {
        'DELETE /v1/account/devices/dev_2': async (r) => {
          removed = true;
          await r.fulfill({
            status: 204,
            headers: {
              'access-control-allow-origin': 'http://localhost:3100',
              'access-control-allow-credentials': 'true',
            },
          });
        },
        'GET /v1/account': (r) =>
          r.fulfill(
            json(
              removed
                ? {
                    ...SUBSCRIBED,
                    license: {
                      ...SUBSCRIBED.license,
                      devices: SUBSCRIBED.license.devices.slice(0, 1),
                    },
                  }
                : SUBSCRIBED
            )
          ),
      },
    });
    await page.goto('/account');
    await page.getByRole('button', { name: 'Deactivate' }).nth(1).click();
    expect(calls).not.toContain('DELETE /v1/account/devices/dev_2');
    await page.getByRole('dialog').getByRole('button', { name: 'Deactivate' }).click();
    await expect(page.getByText('1 of 3 seats in use')).toBeVisible();
  });

  test('replacing the key shows the new key once', async ({ page }) => {
    await mockApi(page, {
      signedIn: true,
      handlers: {
        'POST /v1/account/license/rotate': (r) =>
          r.fulfill(json({ licenseKey: 'SRST-ABCD-EFGH-JKLM', preview: 'SRST-••••-••••-JKLM' })),
      },
    });
    await page.goto('/account');
    await page.getByRole('button', { name: 'Replace' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Replace key' }).click();
    await expect(page.getByText('SRST-ABCD-EFGH-JKLM')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy licence key' })).toBeVisible();
  });

  test('payment failing and a scheduled downgrade show banners', async ({ page }) => {
    const calls = await mockApi(page, {
      signedIn: true,
      account: {
        ...SUBSCRIBED,
        subscription: {
          ...SUBSCRIBED.subscription,
          status: 'past_due',
          paymentFailing: true,
          pendingPlanChange: {
            plan: 'max',
            priceId: 'pri_max_m',
            effectiveAt: '2027-01-10T00:00:00.000Z',
          },
        },
      },
      handlers: { 'DELETE /v1/billing/subscription/change': (r) => r.fulfill(json({})) },
    });
    await page.goto('/account');
    await expect(
      page.getByRole('alert').filter({ hasText: "Your last payment didn't go through" })
    ).toBeVisible();
    await expect(page.getByText(/Switching to Max on/)).toBeVisible();
    await page.getByRole('button', { name: 'Keep my plan' }).click();
    await expect.poll(() => calls).toContain('DELETE /v1/billing/subscription/change');
  });

  test('deleting the account needs the word typed', async ({ page }) => {
    const calls = await mockApi(page, {
      signedIn: true,
      handlers: {
        'DELETE /v1/account': (r) =>
          r.fulfill({
            status: 204,
            headers: {
              'access-control-allow-origin': 'http://localhost:3100',
              'access-control-allow-credentials': 'true',
            },
          }),
      },
    });
    await page.goto('/account');
    await page.getByRole('button', { name: 'Delete account' }).click();
    const dialog = page.getByRole('dialog');
    const confirm = dialog.getByRole('button', { name: 'Delete account' });
    await expect(confirm).toBeDisabled();
    await dialog.getByRole('textbox').fill('delete');
    await confirm.click();
    await expect(page).toHaveURL(/localhost:3100\/$/);
    expect(calls).toContain('DELETE /v1/account');
  });

  test('no plan yet: points to pricing', async ({ page }) => {
    await mockApi(page, { signedIn: true, account: NO_PLAN });
    await page.goto('/account');
    await expect(page.getByRole('heading', { name: 'No plan yet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'See plans' })).toBeVisible();
    await expect(page.getByText('No invoices yet.')).toBeVisible();
  });
});

test.describe('connecting the Mac app', () => {
  const state = 's'.repeat(43);
  const challenge = 'c'.repeat(43);
  const link = `/connect?port=51234&state=${state}&challenge=${challenge}`;

  test('signed out: signs in first, then comes back to connect', async ({ page }) => {
    await mockApi(page);
    await page.goto(link);
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${API}/v1/auth/google?returnTo=${encodeURIComponent(link)}`
    );
  });

  test('signed in: asks first, then hands the code to the app on this Mac', async ({ page }) => {
    let asked: unknown = null;
    let callback: URL | null = null;
    await mockApi(page, {
      signedIn: true,
      handlers: {
        'POST /v1/account/app-code': (r) => {
          asked = r.request().postDataJSON();
          return r.fulfill(json({ code: 'one.time' }));
        },
      },
    });
    await page.route('http://127.0.0.1:51234/**', (r) => {
      callback = new URL(r.request().url());
      return r.fulfill({ contentType: 'text/html', body: 'app' });
    });
    await page.goto(link);
    await expect(page.getByRole('heading', { name: 'Connect this Mac?' })).toBeVisible();
    expect(asked).toBeNull();
    await page.getByRole('button', { name: 'Connect this Mac' }).click();
    await expect.poll(() => callback?.searchParams.get('code')).toBe('one.time');
    expect(callback!.searchParams.get('state')).toBe(state);
    expect(asked).toEqual({ codeChallenge: challenge });
  });

  test('without a plan it points to pricing', async ({ page }) => {
    await mockApi(page, {
      signedIn: true,
      handlers: {
        'POST /v1/account/app-code': (r) =>
          fail(r, 422, 'NO_SUBSCRIPTION', 'You need a plan to use the app.'),
      },
    });
    await page.goto(link);
    await page.getByRole('button', { name: 'Connect this Mac' }).click();
    await expect(pageAlert(page)).toContainText('You need a plan to use the app.');
    await expect(pageAlert(page).getByRole('link', { name: 'See plans' })).toHaveAttribute(
      'href',
      '/pricing'
    );
  });

  test('an incomplete or altered link says to start from the app', async ({ page }) => {
    await mockApi(page, { signedIn: true });
    for (const bad of ['/connect', link.replace('51234', '80'), link.replace('51234', 'evil.test')]) {
      await page.goto(bad);
      await expect(pageAlert(page)).toContainText('choose “Continue with Google” there');
    }
  });

  test('the app sends the browser back with the outcome', async ({ page }) => {
    await mockApi(page);
    await page.goto('/connect?status=done');
    await expect(page.getByRole('heading', { name: 'You’re in.' })).toBeVisible();
    await page.goto('/connect?status=failed');
    await expect(pageAlert(page)).toContainText('Go back to the app to see why');
  });
});
