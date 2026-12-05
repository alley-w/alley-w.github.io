// Link previews (LinkedIn, Slack, iMessage) read these tags from the page head.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const SITE = 'https://alley-w.github.io/';
const meta = (attr, name) => {
  const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));
  return m && m[1];
};

test('page has title, description, url and type preview tags', () => {
  for (const p of ['og:title', 'og:description', 'og:url', 'og:type']) assert.ok(meta('property', p), `${p} missing`);
  assert.strictEqual(meta('property', 'og:url'), SITE);
  assert.strictEqual(meta('name', 'twitter:card'), 'summary_large_image');
});

test('preview description is long enough for LinkedIn (100+ characters)', () => {
  const d = meta('property', 'og:description');
  assert.ok(d.length >= 100, `og:description is ${d.length} characters`);
});

test('preview image is an absolute link to a 1200x630 file in the repo', () => {
  const img = meta('property', 'og:image');
  assert.ok(img && img.startsWith(SITE), 'og:image must be an absolute URL on the site');
  const file = path.join(root, img.slice(SITE.length));
  assert.ok(fs.existsSync(file), `${file} does not exist`);
  assert.strictEqual(meta('property', 'og:image:width'), '1200');
  assert.strictEqual(meta('property', 'og:image:height'), '630');
  assert.ok(meta('property', 'og:image:alt'), 'og:image:alt missing');
});
