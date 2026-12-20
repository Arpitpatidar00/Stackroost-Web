import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  dmgFromAssetsHtml,
  dmgFromRelease,
  resolveLatestDmg,
  tagFromLocation,
} from './download.ts';

const DMG =
  'https://github.com/Arpitpatidar00/Stackroost/releases/download/v0.1.0/Stackroost_0.1.0_aarch64.dmg';

test('picks the .dmg among release assets', () => {
  const release = {
    assets: [
      { name: 'latest.json', browser_download_url: 'https://x/latest.json' },
      { name: 'Stackroost_0.1.0_aarch64.DMG', browser_download_url: DMG },
    ],
  };
  assert.equal(dmgFromRelease(release), DMG);
  assert.equal(dmgFromRelease({ assets: [] }), null);
  assert.equal(dmgFromRelease(null), null);
});

test('reads the tag from the /releases/latest redirect', () => {
  assert.equal(
    tagFromLocation('https://github.com/Arpitpatidar00/Stackroost/releases/tag/v0.2.0'),
    'v0.2.0',
  );
  assert.equal(tagFromLocation('https://github.com/Arpitpatidar00/Stackroost/releases'), null);
  assert.equal(tagFromLocation(null), null);
});

test('finds the .dmg link in the expanded assets page', () => {
  const html = `<a href="/Arpitpatidar00/Stackroost/releases/download/v0.1.0/app.tar.gz">x</a>
    <a href="/Arpitpatidar00/Stackroost/releases/download/v0.1.0/Stackroost_0.1.0_aarch64.dmg" rel="nofollow">`;
  assert.equal(dmgFromAssetsHtml(html), DMG);
  assert.equal(dmgFromAssetsHtml('<p>no assets</p>'), null);
});

test('uses the API when it answers', async () => {
  const fetcher = async () =>
    Response.json({ assets: [{ name: 'a.dmg', browser_download_url: DMG }] });
  assert.equal(await resolveLatestDmg(fetcher), DMG);
});

test('rate-limited API: falls back to the release pages', async () => {
  const fetcher = async (url: string) => {
    if (url.startsWith('https://api.github.com')) return new Response('', { status: 403 });
    if (url.endsWith('/releases/latest'))
      return new Response(null, {
        status: 302,
        headers: { location: 'https://github.com/Arpitpatidar00/Stackroost/releases/tag/v0.1.0' },
      });
    return new Response(
      '<a href="/Arpitpatidar00/Stackroost/releases/download/v0.1.0/Stackroost_0.1.0_aarch64.dmg">',
    );
  };
  assert.equal(await resolveLatestDmg(fetcher), DMG);
});

test('GitHub unreachable: null, so the route sends the releases page', async () => {
  const fetcher = async () => {
    throw new Error('offline');
  };
  assert.equal(await resolveLatestDmg(fetcher), null);
});
