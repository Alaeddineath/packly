/* Packly app: the page, built on PacklyCore (rules) and PacklyI18n (text). */
(function () {
  'use strict';

  var C = window.PacklyCore;
  var I = window.PacklyI18n;
  var DATA_KEY = 'packly.data';
  var PREFS_KEY = 'packly.prefs';

  var CAT_ICON = { docs: '🪪', clothes: '👕', toiletries: '🧴', health: '💊', tech: '🔌', beach: '🏖️', outdoor: '🥾', snow: '❄️', work: '💼', faith: '🕋', baby: '🍼', misc: '🎒', leave: '🏠' };
  var CLIMATE_ICON = { hot: '☀️', mild: '⛅', cold: '❄️' };
  var TRANSPORT_ICON = { plane: '✈️', train: '🚆', bus: '🚌', car: '🚗' };
  var ACTIVITY_ICON = { beach: '🏖️', hiking: '🥾', camping: '⛺', business: '💼', formal: '🎉', gym: '🏃', snow: '🎿', umrah: '🕋', baby: '🍼' };
  var BAG_SVG = {
    hand: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    main: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="6" width="14" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 6V3h4v3M9 10v7M15 10v7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    wear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3l-5 4 3 4 2-1v11h8V10l2 1 3-4-5-4a4 4 0 0 1-8 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
  };
  var ICON = {
    back: '<svg class="flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    repack: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg class="chev flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
  };

  /* ---------- State ---------- */

  function loadJson(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }

  var data = C.sanitize(loadJson(DATA_KEY, null));
  var prefs = Object.assign({ lang: guessLang(), theme: 'system', filter: 'all', group: 'cat', collapsed: [] }, loadJson(PREFS_KEY, {}));
  if (!I.LANGS[prefs.lang]) prefs.lang = 'en';
  if (!Array.isArray(prefs.collapsed)) prefs.collapsed = [];
  var printing = false; // while printing, show every item with every group open

  function guessLang() {
    var l = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return I.LANGS[l] ? l : 'en';
  }

  function save() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); }
    catch (e) { toast(t('storageFull')); }
  }
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }

  /* ---------- Text and formatting ---------- */

  function t(key, params) { return I.t(prefs.lang, key, params); }
  function locale() { return I.LANGS[prefs.lang].locale; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function fmtNum(v, digits) { return new Intl.NumberFormat(locale(), { maximumFractionDigits: digits || 0, minimumFractionDigits: digits || 0 }).format(v); }
  function fmtKg(g) { return fmtNum(g / 1000, 1) + '\u00a0' + t('kg'); }
  function fmtDay(iso, withYear) {
    var n = C.dayNumber(iso);
    if (isNaN(n)) return '';
    var opts = { day: 'numeric', month: 'short', timeZone: 'UTC' };
    if (withYear) opts.year = 'numeric';
    return new Date(n * 86400000).toLocaleDateString(locale(), opts);
  }
  function fmtRange(trip) {
    var sameYear = (trip.start || '').slice(0, 4) === (trip.end || '').slice(0, 4);
    var thisYear = (trip.start || '').slice(0, 4) === C.todayIso().slice(0, 4);
    if (!trip.end || trip.end === trip.start) return fmtDay(trip.start, !thisYear);
    return fmtDay(trip.start, !sameYear) + ' – ' + fmtDay(trip.end, !thisYear || !sameYear);
  }
  function tripName(trip) { return trip.name || trip.dest || t('untitled'); }
  function nightsLabel(trip) { var n = C.nights(trip); return n ? t('nightsN', { n: n }) : t('dayTrip'); }
  function timingLabel(trip) {
    var today = C.todayIso();
    var tm = C.timing(trip, today);
    if (tm.phase === 'before') return tm.n === 1 ? t('tomorrow') : t('inDays', { n: tm.n });
    if (tm.phase === 'during') {
      if (today === trip.start) return t('leavingToday');
      return tm.n === 0 ? t('lastDay') : t('daysLeft', { n: tm.n });
    }
    if (tm.phase === 'after') return t('daysAgo', { n: tm.n });
    return '';
  }

  /* ---------- Toast ---------- */

  var toastTimer;
  function toast(msg, actionLabel, action) {
    var el = $('#toast'), btn = $('#toast-action');
    $('#toast-text').textContent = msg;
    btn.hidden = !action;
    btn.textContent = actionLabel || '';
    btn.onclick = action ? function () { el.hidden = true; action(); } : null;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, action ? 6000 : 2600);
  }

  function $(s, root) { return (root || document).querySelector(s); }
  function $$(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }

  /* ---------- Language and theme ---------- */

  function applyLang() {
    var L = I.LANGS[prefs.lang];
    document.documentElement.lang = prefs.lang;
    document.documentElement.dir = L.dir;
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-title]').forEach(function (el) { el.title = t(el.dataset.i18nTitle); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    var sel = $('#lang');
    sel.innerHTML = Object.keys(I.LANGS).map(function (k) {
      return '<option value="' + k + '"' + (k === prefs.lang ? ' selected' : '') + '>' + esc(I.LANGS[k].name) + '</option>';
    }).join('');
    var cats = C.CATEGORIES.map(function (c) { return '<option value="' + c + '">' + esc(t('cat_' + c)) + '</option>'; }).join('');
    $('#mine-cat').innerHTML = cats;
    buildTripChoices();
    buildThemeChoices();
  }

  function applyTheme() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') document.documentElement.dataset.theme = prefs.theme;
    else delete document.documentElement.dataset.theme;
    var dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#121817' : '#1f7a6c';
  }

  function buildThemeChoices() {
    $('#theme-choices').innerHTML = ['system', 'light', 'dark'].map(function (k) {
      return '<button type="button" data-theme-choice="' + k + '" aria-pressed="' + (prefs.theme === k) + '">' + esc(t('theme_' + k)) + '</button>';
    }).join('');
  }

  /* ---------- Routing ---------- */

  function currentTripId() {
    var m = /^#\/trip\/(.+)$/.exec(location.hash);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function findTrip(id) { return data.trips.filter(function (x) { return x.id === id; })[0] || null; }
  function replaceTrip(next) { data.trips = data.trips.map(function (x) { return x.id === next.id ? next : x; }); }

  function render() {
    var id = currentTripId();
    var trip = id ? findTrip(id) : null;
    if (id && !trip) { location.replace('#/'); return; }
    $('#view-trips').hidden = !!trip;
    $('#view-trip').hidden = !trip;
    if (trip) renderTrip(trip); else renderTrips();
  }

  // Keep focus on the same control across a re-render.
  function withFocus(fn) {
    var a = document.activeElement;
    var key = a && a.dataset ? a.dataset.focus : null;
    fn();
    if (key) {
      var el = document.querySelector('[data-focus="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]');
      if (el) el.focus({ preventScroll: true });
    }
  }

  /* ---------- Trips list ---------- */

  function renderTrips() {
    var view = $('#view-trips');
    var today = C.todayIso();
    var sorted = C.sortTrips(data.trips, today);
    var coming = sorted.filter(function (x) { return C.timing(x, today).phase !== 'after'; });
    var past = sorted.filter(function (x) { return C.timing(x, today).phase === 'after'; });
    var html = '<div class="view-head"><h1>' + esc(t('yourTrips')) + '</h1>' +
      '<button class="btn primary" type="button" data-act="new-trip">' + ICON.plus + '<span>' + esc(t('newTrip')) + '</span></button></div>';
    if (!data.trips.length) {
      html += '<div class="empty">' + suitcaseArt() + '<h2>' + esc(t('emptyTitle')) + '</h2><p>' + esc(t('emptyHint')) + '</p>' +
        '<button class="btn primary" type="button" data-act="new-trip">' + ICON.plus + '<span>' + esc(t('newTrip')) + '</span></button></div>';
    } else {
      if (coming.length) html += (past.length ? '<h2 class="section-title">' + esc(t('comingUp')) + '</h2>' : '') + '<div class="trip-grid">' + coming.map(tripCard).join('') + '</div>';
      if (past.length) html += '<h2 class="section-title">' + esc(t('pastTrips')) + '</h2><div class="trip-grid">' + past.map(tripCard).join('') + '</div>';
    }
    view.innerHTML = html;
  }

  function tripCard(trip) {
    var p = C.progress(trip.items);
    var tm = C.timing(trip, C.todayIso());
    var label = timingLabel(trip);
    var soon = tm.phase === 'during' || (tm.phase === 'before' && tm.n <= 7);
    return '<button class="trip-card' + (tm.phase === 'after' ? ' past' : '') + '" type="button" data-act="open-trip" data-id="' + esc(trip.id) + '" aria-label="' + esc(t('tripCard', { name: tripName(trip) })) + '">' +
      '<div><h3>' + esc(tripName(trip)) + '</h3>' + (trip.dest && trip.name ? '<div class="dest">' + esc(trip.dest) + '</div>' : '') + '</div>' +
      '<div class="trip-meta"><span class="pill">' + esc(fmtRange(trip)) + '</span><span class="pill">' + esc(nightsLabel(trip)) + '</span>' +
      (label ? '<span class="pill' + (soon ? ' hot' : '') + '">' + esc(label) + '</span>' : '') + '</div>' +
      '<div class="bar" role="presentation"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="card-foot"><span>' + esc(t('packedShort', { d: fmtNum(p.done), t: fmtNum(p.total) })) + '</span>' +
      '<span aria-hidden="true">' + (CLIMATE_ICON[trip.climate] || '') + ' ' + (TRANSPORT_ICON[trip.transport] || '') + '</span></div></button>';
  }

  function suitcaseArt() {
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="currentColor" opacity=".1"/>' +
      '<rect x="30" y="40" width="60" height="50" rx="10" fill="currentColor"/><path d="M47 40v-8a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v8" fill="none" stroke="currentColor" stroke-width="6"/>' +
      '<path d="M44 52v26M76 52v26" stroke="var(--surface)" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="42" cy="94" r="4" fill="currentColor"/><circle cx="78" cy="94" r="4" fill="currentColor"/>' +
      '<path d="M88 30l4-8 4 8 8 4-8 4-4 8-4-8-8-4z" fill="#e9a23b"/></svg>';
  }

  /* ---------- One trip ---------- */

  function renderTrip(trip) {
    var view = $('#view-trip');
    var p = C.progress(trip.items);
    var w = C.bagWeights(trip.items);
    var limits = data.limits;
    var label = timingLabel(trip);
    var html = '<div class="trip-top"><div class="trip-title">' +
      '<a class="back" href="#/">' + ICON.back + esc(t('allTrips')) + '</a>' +
      '<h1>' + esc(tripName(trip)) + '</h1>' +
      '<p>' + esc([trip.name && trip.dest ? trip.dest : '', fmtRange(trip), nightsLabel(trip), label].filter(Boolean).join(' · ')) + '</p></div>' +
      '<div class="trip-actions">' +
      actionBtn('edit', ICON.edit, t('edit')) + actionBtn('share', ICON.share, t('share')) + actionBtn('print', ICON.print, t('print')) +
      actionBtn('duplicate', ICON.copy, t('duplicate')) + actionBtn('repack', ICON.repack, t('repack'), t('repackHint')) +
      '</div></div>';

    html += '<div class="summary"><div class="panel progress-big"><div class="ring" style="--p:' + p.pct + '" role="img" aria-label="' + esc(t('packedOf', { d: p.done, t: p.total })) + '"><span>' + fmtNum(p.pct) + '%</span></div><div>' +
      '<p class="big">' + esc(t('packedOf', { d: fmtNum(p.done), t: fmtNum(p.total) })) + '</p>' +
      (p.total && p.done === p.total ? '<p class="done-msg">' + esc(t('allPacked')) + '</p>' : '<p class="hint">' + esc(chipsSummary(trip)) + '</p>') +
      '</div></div>' +
      '<div class="panel"><h2>' + esc(t('weightTitle')) + '</h2><div class="weights">' + weightRow('hand', w.hand, limits.hand) + weightRow('main', w.main, limits.main) +
      (w.wear ? '<p class="hint">' + esc(t('wearingNote', { w: fmtKg(w.wear) })) + '</p>' : '') +
      '<p class="hint">' + esc(t('weightHint')) + '</p></div></div></div>';

    html += '<form class="add-form" id="add-form"><label class="sr" for="add-name">' + esc(t('addItem')) + '</label>' +
      '<input id="add-name" maxlength="80" autocomplete="off" placeholder="' + esc(t('addItemPh')) + '">' +
      '<select id="add-cat" aria-label="' + esc(t('category')) + '">' + C.CATEGORIES.map(function (c) {
        return '<option value="' + c + '"' + (c === (prefs.lastCat || 'misc') ? ' selected' : '') + '>' + esc(t('cat_' + c)) + '</option>';
      }).join('') + '</select><button class="btn primary" type="submit">' + ICON.plus + '<span class="sr">' + esc(t('add')) + '</span></button></form>';

    html += '<div class="toolbar"><div class="segmented" role="group" aria-label="' + esc(t('show')) + '">' +
      ['all', 'todo', 'done'].map(function (f) { return '<button type="button" data-act="filter" data-v="' + f + '" data-focus="filter-' + f + '" aria-pressed="' + (prefs.filter === f) + '">' + esc(t('f_' + f)) + '</button>'; }).join('') +
      '</div><div class="segmented" role="group" aria-label="' + esc(t('groupBy')) + '">' +
      ['cat', 'bag'].map(function (g) { return '<button type="button" data-act="group" data-v="' + g + '" data-focus="group-' + g + '" aria-pressed="' + (prefs.group === g) + '">' + esc(t('g_' + g)) + '</button>'; }).join('') +
      '</div></div>';

    var groups = C.groupItems(trip.items, prefs.group);
    html += '<div class="groups">' + groups.map(function (g) { return groupCard(g, trip); }).join('') + '</div>';
    if (trip.removed && trip.removed.length) {
      html += '<div class="restore"><button class="btn ghost small" type="button" data-act="restore" data-focus="restore">' + esc(t('restoreN', { n: trip.removed.length })) + '</button></div>';
    }
    withFocus(function () { view.innerHTML = html; });
  }

  function actionBtn(act, icon, label, title) {
    return '<button class="btn small" type="button" data-act="' + act + '" data-focus="act-' + act + '" title="' + esc(title || label) + '" aria-label="' + esc(label) + '">' + icon + '<span class="lbl">' + esc(label) + '</span></button>';
  }

  function chipsSummary(trip) {
    var bits = [t('climate_' + trip.climate) + (trip.rain ? ', ' + t('rain').toLowerCase() : ''), t('tr_' + trip.transport)];
    if (trip.abroad) bits.push(t('abroad'));
    (trip.activities || []).forEach(function (a) { bits.push(t('act_' + a)); });
    return bits.join(' · ');
  }

  function weightRow(bag, g, limitKg) {
    var limit = limitKg * 1000;
    var over = g > limit;
    var pct = Math.min(100, Math.round(g / limit * 100));
    return '<div class="weight-row' + (over ? ' over' : '') + '"><div class="label"><span>' + esc(t('bag_' + bag)) + '</span><b>' +
      esc(over ? t('overBy', { w: fmtKg(g - limit) }) : t('weightOf', { w: fmtKg(g), l: fmtNum(limitKg, limitKg % 1 ? 1 : 0) + '\u00a0' + t('kg') })) +
      '</b></div><div class="bar' + (over ? ' over' : '') + '"><i style="width:' + pct + '%"></i></div></div>';
  }

  function groupLabel(g) {
    if (prefs.group === 'bag') return g.key ? t('bag_' + g.key) : t('cat_leave');
    return t('cat_' + g.key);
  }
  function groupIcon(g) {
    if (prefs.group === 'bag') return g.key ? BAG_SVG[g.key] : CAT_ICON.leave;
    return CAT_ICON[g.key] || '';
  }

  function groupCard(g, trip) {
    var key = prefs.group + ':' + g.key;
    var done = g.items.filter(function (i) { return i.packed; }).length;
    var filter = printing ? 'all' : prefs.filter;
    var shown = g.items.filter(function (i) { return filter === 'all' || (filter === 'todo' ? !i.packed : i.packed); });
    var open = printing || prefs.collapsed.indexOf(key) === -1;
    var isLeave = prefs.group === 'cat' ? g.key === 'leave' : !g.key;
    var body = shown.length
      ? '<ul class="items">' + shown.map(function (i) { return itemRow(i, trip); }).join('') + '</ul>'
      : '<p class="group-empty">' + esc(prefs.filter === 'todo' && done === g.items.length ? t('allDoneHere') : t('nothingHere')) + '</p>';
    return '<details class="group-card' + (done === g.items.length ? ' complete' : '') + (isLeave ? ' leave' : '') + '" data-group="' + esc(key) + '"' + (open ? ' open' : '') + '>' +
      '<summary data-focus="sum-' + esc(key) + '"><span class="group-icon" aria-hidden="true">' + groupIcon(g) + '</span><span>' + esc(groupLabel(g)) + '</span>' +
      '<span class="count">' + esc(t('groupCount', { d: fmtNum(done), t: fmtNum(g.items.length) })) + '</span>' + ICON.chev + '</summary>' + body + '</details>';
  }

  function itemRow(item) {
    var name = C.itemName(item, prefs.lang);
    var leave = item.cat === 'leave';
    var id = esc(item.id);
    var html = '<li class="item' + (item.packed ? ' packed' : '') + '" data-id="' + id + '">' +
      '<span class="check"><input type="checkbox" data-act="toggle" data-focus="t-' + id + '" ' + (item.packed ? 'checked ' : '') +
      'aria-label="' + esc(t(leave ? 'doneItem' : 'packItem', { name: name })) + '">' + ICON.tick + '</span>' +
      '<span class="item-name" data-act="toggle-name">' + esc(name) +
      (item.stale ? '<span class="tag stale">' + esc(t('staleTag')) + '</span>' : '') +
      (item.mine ? '<span class="tag">' + esc(t('mineTag')) + '</span>' : '') + '</span>';
    if (!leave) {
      html += '<span class="qty"><button type="button" data-act="qty" data-d="-1" data-focus="m-' + id + '" aria-label="' + esc(t('fewer') + ': ' + name) + '"' + (item.qty <= 1 ? ' disabled' : '') + '>−</button>' +
        '<output aria-live="polite">' + fmtNum(item.qty) + '</output>' +
        '<button type="button" data-act="qty" data-d="1" data-focus="p-' + id + '" aria-label="' + esc(t('more') + ': ' + name) + '">+</button></span>' +
        '<button type="button" class="bag-btn" data-act="bag" data-focus="b-' + id + '" title="' + esc(t('moveBag', { bag: t('bag_' + item.bag) })) + '" aria-label="' + esc(name + '. ' + t('moveBag', { bag: t('bag_' + item.bag) })) + '">' +
        BAG_SVG[item.bag] + '<span class="lbl">' + esc(t('bag_' + item.bag)) + '</span></button>';
    }
    html += '<button type="button" class="del-btn" data-act="del" data-focus="d-' + id + '" aria-label="' + esc(t('removeItem', { name: name })) + '">' + ICON.x + '</button></li>';
    return html;
  }

  /* ---------- Changing a trip ---------- */

  function editTrip(fn, opts) {
    var trip = findTrip(currentTripId());
    if (!trip) return null;
    var before = JSON.parse(JSON.stringify(trip));
    var next = fn(JSON.parse(JSON.stringify(trip)));
    if (!next) return null;
    replaceTrip(next);
    save();
    if (!opts || !opts.silent) render();
    return before;
  }

  function undoTo(before) {
    return function () {
      if (findTrip(before.id)) replaceTrip(before); else data.trips.push(before);
      save();
      render();
    };
  }

  function onTripClick(e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.dataset.act === 'toggle') return;
    var act = el.dataset.act;
    var row = el.closest('.item');
    var itemId = row ? row.dataset.id : null;

    if (act === 'toggle-name') {
      var box = row.querySelector('input[type="checkbox"]');
      box.checked = !box.checked;
      setPacked(itemId, box.checked);
    } else if (act === 'qty') {
      var d = +el.dataset.d;
      editTrip(function (trip) {
        trip.items.forEach(function (i) { if (i.id === itemId) { i.qty = Math.max(1, Math.min(999, i.qty + d)); i.qtySet = true; } });
        return trip;
      });
    } else if (act === 'bag') {
      editTrip(function (trip) {
        trip.items.forEach(function (i) { if (i.id === itemId) i.bag = C.BAGS[(C.BAGS.indexOf(i.bag) + 1) % C.BAGS.length]; });
        return trip;
      });
    } else if (act === 'del') {
      var trip0 = findTrip(currentTripId());
      var item = trip0.items.filter(function (i) { return i.id === itemId; })[0];
      var name = C.itemName(item, prefs.lang);
      // Move focus to a neighbour before the row disappears.
      var next = row.nextElementSibling || row.previousElementSibling;
      if (next) { var f = next.querySelector('[data-act="del"]'); if (f) f.focus(); }
      var before = editTrip(function (trip) { return C.removeItem(trip, itemId); });
      toast(t('itemRemoved', { name: name }), t('undo'), undoTo(before));
    } else if (act === 'filter') {
      prefs.filter = el.dataset.v; savePrefs(); render();
    } else if (act === 'group') {
      prefs.group = el.dataset.v; savePrefs(); render();
    } else if (act === 'restore') {
      editTrip(function (trip) { return C.restoreRemoved(trip); });
      toast(t('restored'));
    } else if (act === 'edit') {
      openTripDialog(findTrip(currentTripId()));
    } else if (act === 'share') {
      shareTrip(findTrip(currentTripId()));
    } else if (act === 'print') {
      printTrip();
    } else if (act === 'duplicate') {
      var src = findTrip(currentTripId());
      var copy = JSON.parse(JSON.stringify(src));
      copy.id = C.uid();
      copy.created = Date.now();
      copy.name = t('copyOf', { name: tripName(src) });
      copy.items.forEach(function (i) { i.id = C.uid(); i.packed = false; delete i.stale; });
      data.trips.push(copy);
      save();
      location.hash = '#/trip/' + encodeURIComponent(copy.id);
      toast(t('duplicated'));
    } else if (act === 'repack') {
      if (!confirm(t('repackConfirm'))) return;
      var b = editTrip(function (trip) { trip.items.forEach(function (i) { i.packed = false; }); return trip; });
      toast(t('repacked'), t('undo'), undoTo(b));
    }
  }

  function printTrip() {
    beforePrint();
    window.print();
    afterPrint();
  }
  function beforePrint() { if (!printing && currentTripId()) { printing = true; render(); } }
  function afterPrint() { if (printing) { printing = false; render(); } }

  function setPacked(itemId, packed) {
    var wasDone = C.progress(findTrip(currentTripId()).items);
    editTrip(function (trip) {
      trip.items.forEach(function (i) { if (i.id === itemId) i.packed = packed; });
      return trip;
    });
    var now = C.progress(findTrip(currentTripId()).items);
    if (packed && now.total && now.done === now.total && wasDone.done < now.total) {
      celebrate();
      if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    }
  }

  function celebrate() {
    var ring = $('#view-trip .ring');
    if (!ring || !ring.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ring.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
  }

  function onTripChange(e) {
    var el = e.target;
    if (el.dataset.act === 'toggle') setPacked(el.closest('.item').dataset.id, el.checked);
    else if (el.id === 'add-cat') { prefs.lastCat = el.value; savePrefs(); }
  }

  function onTripSubmit(e) {
    if (e.target.id !== 'add-form') return;
    e.preventDefault();
    var input = $('#add-name');
    var name = input.value.trim();
    if (!name) { input.focus(); return; }
    var cat = $('#add-cat').value;
    prefs.lastCat = cat; savePrefs();
    editTrip(function (trip) {
      trip.items.push(C.customItem(name, cat, { bag: cat === 'docs' || cat === 'tech' || cat === 'health' ? 'hand' : 'main' }));
      return trip;
    });
    var again = $('#add-name');
    if (again) { again.value = ''; again.focus(); }
  }

  function onGroupToggle(e) {
    var d = e.target;
    if (!d.matches || !d.matches('details[data-group]')) return;
    var key = d.dataset.group;
    var i = prefs.collapsed.indexOf(key);
    if (d.open && i !== -1) prefs.collapsed.splice(i, 1);
    if (!d.open && i === -1) prefs.collapsed.push(key);
    savePrefs();
  }

  function shareTrip(trip) {
    var labels = {};
    C.CATEGORIES.forEach(function (c) { labels[c] = t('cat_' + c); });
    var text = C.toText(trip, prefs.lang, labels);
    if (navigator.share) {
      navigator.share({ title: tripName(trip), text: text }).catch(function () {});
      return;
    }
    copyText(text).then(function () { toast(t('copied')); });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  /* ---------- Trip dialog ---------- */

  var editingId = null;

  function buildTripChoices() {
    $('#climate-choices').innerHTML = C.CLIMATES.map(function (c) {
      return '<label><input type="radio" name="climate" value="' + c + '"><span aria-hidden="true">' + CLIMATE_ICON[c] + '</span>' + esc(t('climate_' + c)) + '</label>';
    }).join('');
    $('#transport-choices').innerHTML = C.TRANSPORTS.map(function (c) {
      return '<label><input type="radio" name="transport" value="' + c + '"><span aria-hidden="true">' + TRANSPORT_ICON[c] + '</span>' + esc(t('tr_' + c)) + '</label>';
    }).join('');
    $('#activity-choices').innerHTML = C.ACTIVITIES.map(function (a) {
      return '<label class="chip"><input type="checkbox" name="activity" value="' + a + '"><span aria-hidden="true">' + ACTIVITY_ICON[a] + '</span>' + esc(t('act_' + a)) + '</label>';
    }).join('');
  }

  // Named form fields, read through elements so names like "name" never clash.
  function fld(name) { return $('#trip-form').elements.namedItem(name); }

  function readTripForm() {
    var f = $('#trip-form');
    return {
      name: fld('name').value.trim(), dest: fld('dest').value.trim(),
      start: fld('start').value, end: fld('end').value || fld('start').value,
      people: +fld('people').value || 1,
      climate: (f.querySelector('input[name="climate"]:checked') || {}).value,
      rain: fld('rain').checked,
      transport: (f.querySelector('input[name="transport"]:checked') || {}).value,
      abroad: fld('abroad').checked, laundry: fld('laundry').checked,
      activities: $$('input[name="activity"]:checked', f).map(function (x) { return x.value; })
    };
  }

  function updatePreview() {
    var fields = readTripForm();
    var bad = C.dayNumber(fields.end) < C.dayNumber(fields.start);
    var err = $('#date-error');
    err.hidden = !bad;
    err.textContent = bad ? t('endBeforeStart') : '';
    var n = C.suggest(fields).filter(function (s) { return C.catalogItem(s.ref).cat !== 'leave'; }).length + data.mine.length;
    $('#trip-preview').textContent = bad || !fields.start ? '' : t('previewN', { n: n });
  }

  function openTripDialog(trip) {
    var f = $('#trip-form');
    editingId = trip ? trip.id : null;
    var start = C.addDays(C.todayIso(), 7);
    var v = trip || { name: '', dest: '', start: start, end: C.addDays(start, 4), people: 1, climate: 'mild', transport: 'plane', activities: [] };
    fld('name').value = v.name || '';
    fld('dest').value = v.dest || '';
    fld('start').value = v.start || '';
    fld('end').value = v.end || '';
    fld('people').value = v.people || 1;
    fld('rain').checked = !!v.rain;
    fld('abroad').checked = !!v.abroad;
    fld('laundry').checked = !!v.laundry;
    $$('input[name="climate"]', f).forEach(function (x) { x.checked = x.value === v.climate; });
    $$('input[name="transport"]', f).forEach(function (x) { x.checked = x.value === v.transport; });
    $$('input[name="activity"]', f).forEach(function (x) { x.checked = (v.activities || []).indexOf(x.value) !== -1; });
    $('#trip-dialog-title').textContent = trip ? t('editTrip') : t('newTrip');
    $('#trip-submit').textContent = trip ? t('saveChanges') : t('createList');
    $('#delete-trip').hidden = !trip;
    updatePreview();
    $('#trip-dialog').showModal();
    (trip ? fld('start') : fld('dest')).focus();
  }

  function onTripFormSubmit(e) {
    e.preventDefault();
    var f = $('#trip-form');
    var fields = readTripForm();
    if (!fields.start) { fld('start').focus(); return; }
    if (C.dayNumber(fields.end) < C.dayNumber(fields.start)) { updatePreview(); fld('end').focus(); return; }
    if (editingId) {
      var trip = findTrip(editingId);
      replaceTrip(C.updateTrip(trip, fields));
      save();
      $('#trip-dialog').close();
      render();
      toast(t('listUpdated'));
    } else {
      var created = C.createTrip(fields, data.mine);
      data.trips.push(created);
      save();
      $('#trip-dialog').close();
      location.hash = '#/trip/' + encodeURIComponent(created.id);
    }
  }

  function deleteTrip() {
    var trip = findTrip(editingId);
    if (!trip) return;
    data.trips = data.trips.filter(function (x) { return x.id !== trip.id; });
    save();
    $('#trip-dialog').close();
    location.hash = '#/';
    render();
    toast(t('tripDeleted', { name: tripName(trip) }), t('undo'), function () {
      data.trips.push(trip); save(); location.hash = '#/trip/' + encodeURIComponent(trip.id);
    });
  }

  /* ---------- Settings ---------- */

  function renderMine() {
    var list = $('#mine-list');
    $('#mine-current-wrap').hidden = !currentTripId();
    if (!data.mine.length) { list.innerHTML = '<li class="none">' + esc(t('alwaysEmpty')) + '</li>'; return; }
    list.innerHTML = data.mine.map(function (m, i) {
      return '<li>' + esc(m.name) + ' <small>' + esc(t('cat_' + m.cat)) + '</small><button type="button" data-mine-del="' + i + '" aria-label="' + esc(t('removeItem', { name: m.name })) + '">×</button></li>';
    }).join('');
  }

  function openSettings() {
    $('#limit-hand').value = data.limits.hand;
    $('#limit-main').value = data.limits.main;
    buildThemeChoices();
    renderMine();
    $('#settings-dialog').showModal();
  }

  function onMineSubmit(e) {
    e.preventDefault();
    var input = $('#mine-name');
    var name = input.value.trim();
    if (!name) return;
    var cat = $('#mine-cat').value;
    var bag = cat === 'docs' || cat === 'tech' || cat === 'health' ? 'hand' : 'main';
    if (!data.mine.some(function (m) { return m.name.toLowerCase() === name.toLowerCase(); })) {
      data.mine.push({ name: name, cat: cat, qty: 1, bag: bag, g: 0 });
    }
    if (currentTripId() && $('#mine-current').checked) {
      editTrip(function (trip) { trip.items.push(C.customItem(name, cat, { bag: bag, mine: true })); return trip; });
    }
    save();
    input.value = '';
    renderMine();
    input.focus();
  }

  function exportData() {
    var blob = new Blob([JSON.stringify(Object.assign({ app: 'packly', exported: new Date().toISOString() }, data), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'packly-backup-' + C.todayIso() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function importData(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var parsed;
      try { parsed = JSON.parse(reader.result); } catch (e) { parsed = null; }
      if (!parsed || !Array.isArray(parsed.trips)) { toast(t('importFailed')); return; }
      var incoming = C.sanitize(parsed);
      data = C.mergeBackup(data, incoming);
      save();
      render();
      renderMine();
      toast(t('importedN', { n: incoming.trips.length }));
    };
    reader.readAsText(file);
  }

  /* ---------- Wiring ---------- */

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'select' || tag === 'textarea' || e.target.isContentEditable;
    if (typing || document.querySelector('dialog[open]')) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openTripDialog(null); }
    else if (e.key === '/') {
      var add = $('#add-name');
      if (add && !$('#view-trip').hidden) { e.preventDefault(); add.focus(); }
    }
  }

  function init() {
    applyTheme();
    applyLang();

    $('#lang').addEventListener('change', function (e) { prefs.lang = e.target.value; savePrefs(); applyLang(); render(); });
    $('#theme-btn').addEventListener('click', function () {
      var dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
      prefs.theme = dark ? 'light' : 'dark';
      savePrefs(); applyTheme(); buildThemeChoices();
    });
    $('#settings-btn').addEventListener('click', openSettings);

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="new-trip"]')) { openTripDialog(null); return; }
      var card = e.target.closest('[data-act="open-trip"]');
      if (card) { location.hash = '#/trip/' + encodeURIComponent(card.dataset.id); return; }
      var close = e.target.closest('[data-close]');
      if (close) close.closest('dialog').close();
      var themeBtn = e.target.closest('[data-theme-choice]');
      if (themeBtn) { prefs.theme = themeBtn.dataset.themeChoice; savePrefs(); applyTheme(); buildThemeChoices(); }
      var mineDel = e.target.closest('[data-mine-del]');
      if (mineDel) { data.mine.splice(+mineDel.dataset.mineDel, 1); save(); renderMine(); }
    });
    // Close a dialog by clicking its backdrop.
    $$('dialog').forEach(function (d) {
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });

    var tripView = $('#view-trip');
    tripView.addEventListener('click', onTripClick);
    tripView.addEventListener('change', onTripChange);
    tripView.addEventListener('submit', onTripSubmit);
    tripView.addEventListener('toggle', onGroupToggle, true);

    var form = $('#trip-form');
    form.addEventListener('submit', onTripFormSubmit);
    form.addEventListener('input', updatePreview);
    form.addEventListener('change', updatePreview);
    $('#delete-trip').addEventListener('click', deleteTrip);

    $('#mine-form').addEventListener('submit', onMineSubmit);
    ['hand', 'main'].forEach(function (k) {
      $('#limit-' + k).addEventListener('change', function (e) {
        var v = parseFloat(String(e.target.value).replace(',', '.'));
        if (v > 0 && v < 100) { data.limits[k] = v; save(); render(); }
        else e.target.value = data.limits[k];
      });
    });
    $('#export-btn').addEventListener('click', exportData);
    $('#import-file').addEventListener('change', function (e) { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ''; });
    $('#erase-btn').addEventListener('click', function () {
      if (!confirm(t('eraseConfirm'))) return;
      data = C.emptyState(); save();
      $('#settings-dialog').close();
      location.hash = '#/';
      render();
      toast(t('erased'));
    });

    window.addEventListener('hashchange', function () { render(); $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0); });
    window.addEventListener('storage', function (e) { if (e.key === DATA_KEY) { data = C.sanitize(loadJson(DATA_KEY, null)); render(); } });
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);

    render();

    // Work offline: cache the app once it has loaded.
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        if (hadController) return;
        var w = reg.installing || reg.waiting;
        if (w) w.addEventListener('statechange', function () { if (w.state === 'activated') toast(t('offlineReady')); });
      }).catch(function () {});
    }
  }

  init();
})();
