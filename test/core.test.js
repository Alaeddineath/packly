'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const base = { start: '2027-07-01', end: '2027-07-05', climate: 'mild', transport: 'plane', people: 1, activities: [] };
const qtyOf = (list, ref) => (list.find((i) => i.ref === ref) || {}).qty || 0;

test('dates: nights, days and invalid input', () => {
  assert.equal(C.nights(base), 4);
  assert.equal(C.days(base), 5);
  assert.equal(C.nights({ start: '2027-07-01', end: '2027-07-01' }), 0);
  assert.equal(C.nights({ start: '2027-07-05', end: '2027-07-01' }), 0, 'end before start is a day trip');
  assert.equal(C.nights({ start: '2028-02-28', end: '2028-03-01' }), 2, 'leap year');
  assert.ok(isNaN(C.dayNumber('2027-02-30')));
  assert.ok(isNaN(C.dayNumber('soon')));
  assert.equal(C.addDays('2027-12-31', 1), '2028-01-01');
});

test('timing says whether a trip is coming, happening or over', () => {
  assert.deepEqual(C.timing(base, '2027-06-28'), { phase: 'before', n: 3 });
  assert.deepEqual(C.timing(base, '2027-07-01'), { phase: 'during', n: 4 });
  assert.deepEqual(C.timing(base, '2027-07-05'), { phase: 'during', n: 0 });
  assert.deepEqual(C.timing(base, '2027-07-09'), { phase: 'after', n: 4 });
  assert.equal(C.timing({}, '2027-07-09').phase, 'none');
});

test('clothes scale with the length of the trip, and laundry caps them', () => {
  assert.equal(qtyOf(C.suggest(base), 'underwear'), 6, 'five days plus a spare');
  const month = { ...base, end: '2027-07-31' };
  assert.equal(qtyOf(C.suggest(month), 'underwear'), 11, 'capped at ten days plus a spare');
  assert.equal(qtyOf(C.suggest({ ...month, laundry: true }), 'underwear'), 6, 'laundry: five days plus a spare');
});

test('a day trip skips the overnight things', () => {
  const day = { ...base, end: base.start, transport: 'car' };
  const s = C.suggest(day);
  assert.equal(qtyOf(s, 'toothbrush'), 0);
  assert.equal(qtyOf(s, 'sleepwear'), 0);
  assert.equal(qtyOf(s, 'underwear'), 1, 'no spare on a day trip');
  assert.equal(qtyOf(s, 'licence'), 1);
  assert.equal(qtyOf(s, 'tickets'), 0);
});

test('weather, transport and going abroad change the list', () => {
  const hot = C.suggest({ ...base, climate: 'hot' });
  assert.ok(qtyOf(hot, 'shorts') > 0 && qtyOf(hot, 'sunscreen') > 0 && qtyOf(hot, 'sun_hat') > 0);
  assert.equal(qtyOf(hot, 'coat'), 0);
  const cold = C.suggest({ ...base, climate: 'cold' });
  assert.equal(qtyOf(cold, 'coat'), 1);
  assert.equal(qtyOf(cold, 'gloves'), 1);
  assert.equal(qtyOf(cold, 'shorts'), 0);
  assert.equal(qtyOf(C.suggest({ ...base, rain: true }), 'umbrella'), 1);
  const abroad = C.suggest({ ...base, abroad: true });
  for (const ref of ['passport', 'adapter', 'travel_insurance', 'leave_bank']) assert.equal(qtyOf(abroad, ref), 1, ref);
  assert.equal(qtyOf(C.suggest(base), 'passport'), 0);
  assert.equal(qtyOf(C.suggest(base), 'liquids_bag'), 1);
  assert.equal(qtyOf(C.suggest({ ...base, transport: 'train' }), 'liquids_bag'), 0);
});

test('activities add their own kit', () => {
  const s = C.suggest({ ...base, activities: ['beach', 'camping', 'umrah', 'baby'] });
  for (const ref of ['swimsuit', 'tent', 'sleeping_bag', 'ihram', 'prayer_mat', 'nappies', 'stroller']) assert.ok(qtyOf(s, ref) > 0, ref);
  assert.equal(qtyOf(s, 'bookings'), 0, 'no hotel when camping');
  assert.equal(qtyOf(s, 'deodorant'), 0, 'scented products left out for umrah');
  assert.equal(qtyOf(s, 'nappies'), 30);
  const work = C.suggest({ ...base, activities: ['business'] });
  assert.ok(qtyOf(work, 'laptop') === 1 && qtyOf(work, 'work_shirts') === 3);
  assert.ok(qtyOf(work, 'tops') < qtyOf(C.suggest(base), 'tops'), 'work shirts replace some tops');
});

test('personal items scale with people, shared ones do not', () => {
  const two = C.suggest({ ...base, people: 2 });
  assert.equal(qtyOf(two, 'toothbrush'), 2);
  assert.equal(qtyOf(two, 'toothpaste'), 1);
  assert.equal(qtyOf(two, 'leave_windows'), 1);
  assert.equal(C.normalizeTrip({ people: 99 }).people, 12);
  assert.equal(C.normalizeTrip({ people: 'x' }).people, 1);
});

test('every catalogue item has names in all three languages and a valid category and bag', () => {
  const ids = new Set();
  for (const c of C.CATALOG) {
    assert.ok(!ids.has(c.id), 'duplicate ' + c.id);
    ids.add(c.id);
    assert.ok(C.CATEGORIES.includes(c.cat), c.id);
    assert.ok(c.cat === 'leave' ? c.bag === '' : C.BAGS.includes(c.bag), c.id);
    for (const l of ['en', 'fr', 'ar']) assert.ok(c.names[l] && c.names[l].trim(), c.id + ' ' + l);
  }
});

test('changing a trip keeps ticks, chosen quantities, own items and removals', () => {
  let trip = C.createTrip({ ...base, name: 'Lisbon' }, [{ name: 'Camera', cat: 'tech', g: 400 }]);
  const socks = trip.items.find((i) => i.ref === 'socks');
  socks.packed = true;
  const under = trip.items.find((i) => i.ref === 'underwear');
  under.qty = 3; under.qtySet = true;
  trip = C.removeItem(trip, trip.items.find((i) => i.ref === 'book').id);
  assert.ok(trip.removed.includes('book'));

  trip = C.updateTrip(trip, { end: '2027-07-10', climate: 'cold' });
  assert.equal(trip.items.find((i) => i.ref === 'socks').packed, true);
  assert.equal(trip.items.find((i) => i.ref === 'socks').qty, 11, 'untouched quantity follows the new length');
  assert.equal(trip.items.find((i) => i.ref === 'underwear').qty, 3, 'quantity set by hand is kept');
  assert.ok(!trip.items.some((i) => i.ref === 'book'), 'removed item stays removed');
  assert.ok(trip.items.some((i) => i.name === 'Camera' && i.mine), 'own item kept');
  assert.ok(trip.items.some((i) => i.ref === 'coat'), 'new weather adds a coat');
  assert.ok(!trip.items.some((i) => i.ref === 'light_jacket'), 'unpacked item that no longer fits goes');

  const back = C.restoreRemoved(trip);
  assert.ok(back.items.some((i) => i.ref === 'book'));
});

test('a packed item that no longer fits is kept and marked', () => {
  let trip = C.createTrip({ ...base, climate: 'hot' });
  trip.items.find((i) => i.ref === 'shorts').packed = true;
  trip = C.updateTrip(trip, { climate: 'cold' });
  const shorts = trip.items.find((i) => i.ref === 'shorts');
  assert.ok(shorts && shorts.stale && shorts.packed);
});

test('progress leaves out the before-you-leave list unless asked', () => {
  const items = [{ cat: 'clothes', packed: true }, { cat: 'docs', packed: false }, { cat: 'leave', packed: false }];
  assert.deepEqual(C.progress(items), { done: 1, total: 2, pct: 50 });
  assert.equal(C.progress(items, true).total, 3);
  assert.equal(C.progress([]).pct, 0);
});

test('bag weights add up each bag and skip the to-do list', () => {
  const items = [
    { ref: 'laptop', cat: 'tech', bag: 'hand', qty: 1 },
    { ref: 'socks', cat: 'clothes', bag: 'main', qty: 4 },
    { ref: 'coat', cat: 'clothes', bag: 'wear', qty: 1 },
    { name: 'Camera', cat: 'tech', bag: 'hand', qty: 1, g: 400 },
    { ref: 'leave_trash', cat: 'leave', bag: '', qty: 1 }
  ];
  assert.deepEqual(C.bagWeights(items), { hand: 1900, main: 200, wear: 1200 });
});

test('grouping follows a fixed order', () => {
  const items = [{ cat: 'tech', bag: 'hand' }, { cat: 'docs', bag: 'hand' }, { cat: 'leave', bag: '' }, { cat: 'clothes', bag: 'main' }];
  assert.deepEqual(C.groupItems(items, 'cat').map((g) => g.key), ['docs', 'clothes', 'tech', 'leave']);
  assert.deepEqual(C.groupItems(items, 'bag').map((g) => g.key), ['hand', 'main', '']);
});

test('shared text lists every item with a box', () => {
  const trip = { name: 'Oran', start: '2027-01-02', end: '2027-01-04', items: [
    { ref: 'passport', cat: 'docs', qty: 1, packed: true },
    { ref: 'socks', cat: 'clothes', qty: 3, packed: false }
  ] };
  const text = C.toText(trip, 'fr', { docs: 'Papiers', clothes: 'Vêtements' });
  assert.match(text, /^Oran\n2027-01-02 → 2027-01-04/);
  assert.match(text, /PAPIERS\n☑ Passeport/);
  assert.match(text, /☐ Paires de chaussettes × 3/);
});

test('sanitize cleans bad data and backups merge without duplicates', () => {
  const dirty = { trips: [null, { id: 'a', name: 'X', items: [{ id: '1', ref: 'nope' }, { id: '2', ref: 'socks', qty: -4, bag: 'roof' }, { id: '3', name: '  ' }], removed: ['socks', 'nope'] }], mine: [{ name: '' }, { name: ' Kindle ', cat: 'zzz' }], limits: { hand: 500, main: 20 } };
  const s = C.sanitize(dirty);
  assert.equal(s.trips.length, 1);
  assert.equal(s.trips[0].items.length, 1);
  assert.equal(s.trips[0].items[0].qty, 1);
  assert.equal(s.trips[0].items[0].bag, 'main');
  assert.deepEqual(s.trips[0].removed, ['socks']);
  assert.deepEqual(s.mine, [{ name: 'Kindle', cat: 'misc', qty: 1, bag: 'main', g: 0 }]);
  assert.deepEqual(s.limits, { hand: 7, main: 20 });
  assert.deepEqual(C.sanitize('junk'), C.emptyState());

  const merged = C.mergeBackup({ trips: [{ id: 'a', name: 'old' }, { id: 'b' }], mine: [{ name: 'Kindle' }] }, { trips: [{ id: 'a', name: 'new' }], mine: [{ name: 'kindle' }, { name: 'Camera' }] });
  assert.deepEqual(merged.trips.map((t) => t.id + t.name), ['b', 'anew']);
  assert.deepEqual(merged.mine.map((m) => m.name), ['Kindle', 'Camera']);
});

test('trips sort soonest first, past trips last and newest first', () => {
  const trips = [
    { id: 'past1', start: '2027-01-01', end: '2027-01-02' },
    { id: 'later', start: '2027-09-01', end: '2027-09-03' },
    { id: 'past2', start: '2027-03-01', end: '2027-03-02' },
    { id: 'soon', start: '2027-06-10', end: '2027-06-12' }
  ];
  assert.deepEqual(C.sortTrips(trips, '2027-06-01').map((t) => t.id), ['soon', 'later', 'past2', 'past1']);
});
