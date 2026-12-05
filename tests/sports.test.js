const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SPORT_PHOTOS } = require('../lib/projects.js');

test('sports gallery has the four photos', () => assert.equal(SPORT_PHOTOS.length, 4));

test('every sports photo file exists in public/sports', () => {
  for (const p of SPORT_PHOTOS) {
    assert.match(p.src, /^public\/sports\/[\w-]+\.jpg$/);
    assert.ok(fs.existsSync(path.join(__dirname, '..', p.src)), p.src);
  }
});

test('every sports photo has a label, a result title, alt text and a caption', () => {
  for (const p of SPORT_PHOTOS) {
    for (const k of ['label', 'title', 'alt', 'caption']) assert.ok(p[k] && p[k].trim(), `${p.src} ${k}`);
  }
});
