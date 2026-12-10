#!/usr/bin/env node
// Imports the static pages of the design canvas ("Stackroost Website") into
// this site. Rerun whenever the design changes:
//
//   npm run content -- /path/to/canvas/project
//
// The folder holds the canvas's artboards (Main.dc.html, Features.dc.html, …),
// e.g. as saved by the artifact tools. Writes, for Home and Features:
//   src/content/<page>.html   the page body (header/footer are React components)
//   src/content/<page>.css    the page's own stylesheet, scoped to `.page-<page>`
//
// The artboards are plain static markup; anything dynamic (template holes,
// runtime components) or an unknown image fails the import loudly instead of
// shipping a half-rendered page.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = process.argv[2];
if (!SOURCE) throw new Error('usage: npm run content -- /path/to/canvas/project');
const ROOT = new URL('..', import.meta.url).pathname;

const PAGES = [
  { file: 'Main.dc.html', name: 'home' },
  { file: 'Features.dc.html', name: 'features' },
];
const ROUTES = { 'Main.dc.html': '/', 'Features.dc.html': '/features', 'Pricing.dc.html': '/pricing', 'Account.dc.html': '/account', 'SignIn.dc.html': '/login' };
/** Canvas uploads → this site's copies in /public. */
const IMAGES = {
  '853ebf752b7fc5ecc403df71690f8f6f': '/mark.svg',
  '33a234698113652d2f80af9a82bc3a90': '/app-icon.svg',
  '8325548cb2e06d3a95b82dc5ec474f03': '/signin-rider.jpg',
};
/** Rules the site already defines globally (src/styles/global.css). */
const GLOBAL_SELECTORS = new Set(['body', 'a', 'a:hover', '.glass', '.mono', '.hide-sm']);

const between = (s, open, close) => {
  const a = s.indexOf(open);
  const b = s.lastIndexOf(close);
  if (a < 0 || b < a) throw new Error(`missing ${open}…${close}`);
  return s.slice(a + open.length, b);
};

/** Splits CSS into top-level blocks: `{ prelude, body }` (one level of @media nesting). */
function blocks(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let depth = 1;
    let j = open + 1;
    while (depth > 0 && j < css.length) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    out.push({ prelude: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1).trim() });
    i = j;
  }
  return out;
}

/** Prefixes every selector with `scope`, dropping ones the site defines globally. */
function scopeRules(css, scope) {
  return blocks(css)
    .map(({ prelude, body }) => {
      if (prelude.startsWith('@media')) {
        const inner = scopeRules(body, scope);
        return inner ? `${prelude} {\n${inner}\n}` : '';
      }
      const selectors = prelude
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !GLOBAL_SELECTORS.has(s) && !s.startsWith('.navlinks'));
      return selectors.length ? `${selectors.map((s) => `${scope} ${s}`).join(',\n')} {\n  ${body}\n}` : '';
    })
    .filter(Boolean)
    .join('\n');
}

function convert(file, name) {
  const source = readFileSync(join(SOURCE, file), 'utf8');
  let body = between(source, '<x-dc>', '</x-dc>');

  const helmet = between(body, '<helmet>', '</helmet>');
  const css = [...helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  body = body.replace(/<helmet>[\s\S]*?<\/helmet>/, '');

  body = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<header[\s\S]*?<\/header>/, '')
    .replace(/<footer[\s\S]*?<\/footer>/, '')
    .trim();
  // The artboard's root wrapper paints the page background: the site's <Canvas> does that.
  body = body.replace(/^<div style="min-height: 100vh;[^"]*">/, '').replace(/<\/div>\s*$/, '');

  body = body.replace(/href="([A-Za-z]+\.dc\.html)(#[^"]*)?"/g, (_m, f, hash = '') => {
    if (!(f in ROUTES)) throw new Error(`${file}: link to unknown artboard ${f}`);
    return `href="${ROUTES[f]}${hash}"`;
  });
  body = body.replace(/\/_blob\/([a-f0-9]+)/g, (_m, id) => {
    if (!IMAGES[id]) throw new Error(`${file}: unknown image /_blob/${id}; add it to IMAGES and /public`);
    return IMAGES[id];
  });
  for (const dynamic of ['{{', '<sc-', '<dc-import', '/_blob/']) {
    if (body.includes(dynamic)) throw new Error(`${file}: contains ${dynamic}; this page is not static`);
  }

  const scoped = scopeRules(css, `.page-${name}`);
  writeFileSync(join(ROOT, `src/content/${name}.html`), body.trim() + '\n');
  writeFileSync(join(ROOT, `src/content/${name}.css`), `/* Generated from ${file} by scripts/import-design.mjs: do not edit. */\n${scoped}\n`);
  console.log(`src/content/${name}.html  ${String(body.length)} chars · ${name}.css ${String(scoped.length)} chars`);
}

for (const { file, name } of PAGES) convert(file, name);
