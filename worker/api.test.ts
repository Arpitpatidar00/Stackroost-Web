import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apiRequestUrl, isApiPath, prefixCookiePath } from './api.ts';

test('only /api and below reach the API', () => {
  assert.equal(isApiPath('/api'), true);
  assert.equal(isApiPath('/api/v1/plans'), true);
  assert.equal(isApiPath('/apis'), false);
  assert.equal(isApiPath('/pricing'), false);
});

test('the /api prefix is removed, query kept', () => {
  const url = apiRequestUrl(new URL('https://site.example/api/v1/plans?page=2'));
  assert.equal(url.pathname, '/v1/plans');
  assert.equal(url.search, '?page=2');
  assert.equal(apiRequestUrl(new URL('https://site.example/api')).pathname, '/');
});

test('API cookie paths move under /api; the session cookie stays at /', () => {
  assert.equal(
    prefixCookiePath('sr_oauth=abc; Path=/v1/auth/google; HttpOnly; Secure; SameSite=Lax'),
    'sr_oauth=abc; Path=/api/v1/auth/google; HttpOnly; Secure; SameSite=Lax',
  );
  assert.equal(
    prefixCookiePath('__Host-sr_session=t; Path=/; Expires=Wed, 01 Jan 2027 00:00:00 GMT; HttpOnly'),
    '__Host-sr_session=t; Path=/; Expires=Wed, 01 Jan 2027 00:00:00 GMT; HttpOnly',
  );
  assert.equal(prefixCookiePath('a=b; HttpOnly'), 'a=b; HttpOnly');
});
