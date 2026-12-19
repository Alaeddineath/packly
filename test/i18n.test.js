'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../i18n.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
    }
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'nightsN', { n: 1 }), '1 night');
  assert.equal(I.t('en', 'nightsN', { n: 3 }), '3 nights');
  assert.equal(I.t('fr', 'inDays', { n: 0 }), 'dans 0 jour');
  assert.equal(I.t('ar', 'nightsN', { n: 2 }), 'ليلتان');
  assert.equal(I.t('ar', 'nightsN', { n: 5 }), '5 ليالٍ');
  assert.equal(I.t('ar', 'nightsN', { n: 11 }), '11 ليلة');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'newTrip'), 'New trip');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('en', 'weightOf', { w: '3 kg', l: '7 kg' }), '3 kg of 7 kg');
});

test('every string the page asks for exists', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const C = require('../core.js');
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of html.matchAll(/data-i18n(?:-title|-aria|-ph)?="(\w+)"/g)) used.add(m[1]);
  C.CATEGORIES.forEach((c) => used.add('cat_' + c));
  C.CLIMATES.forEach((c) => used.add('climate_' + c));
  C.TRANSPORTS.forEach((c) => used.add('tr_' + c));
  C.ACTIVITIES.forEach((a) => used.add('act_' + a));
  C.BAGS.forEach((b) => used.add('bag_' + b));
  ['all', 'todo', 'done'].forEach((f) => used.add('f_' + f));
  ['cat', 'bag'].forEach((g) => used.add('g_' + g));
  ['system', 'light', 'dark'].forEach((k) => used.add('theme_' + k));
  const missing = [...used].filter((k) => !(k in en));
  assert.deepEqual(missing, []);
});
