import {epochs, events, layers, movements, places, source, sources, MIN_YEAR, MAX_YEAR, clampYear, epochIndex, yearToX, xToYear, aliveIn, stayIn, bounds, project} from './history.mjs';
import {lives} from './lives.mjs';
import {origins, words, verses, verseFor, count} from './verses.mjs';
import {land, rivers} from './geo.mjs';

const $ = (id) => document.getElementById(id);
const make = (ns) => (tag, attrs = {}, ...children) => {
  const node = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  node.append(...children.filter((c) => c != null));
  return node;
};
const el = make(null), svg = make('http://www.w3.org/2000/svg');
const shortName = (l) => l.short ?? l.name;
const placeName = (id) => places[id].name;
const about = (flag) => (flag ? 'about ' : '');
const ADULT = 16; // younger people are listed beside the map but not drawn on it
const RECENT = 3; // years an event or a move stays on the map

let year = MIN_YEAR, selected = null, playing = null;
const hidden = new Set();
const lifeById = new Map(lives.map((l) => [l.id, l]));

// Everything that happens in a given year, including births, deaths and moves.
const dated = new Map();
const note = (y, entry) => { if (!dated.has(y)) dated.set(y, []); dated.get(y).push(entry); };
for (const e of events) note(e.y, e);
for (const l of lives) {
  if (!l.fl) note(l.b, {y: l.b, kind: 'life', life: l, title: `${l.name} is born`, text: `in ${placeName(l.stays[0][1])}${l.ba ? '. The year is approximate' : ''}.`});
  l.stays.slice(1).forEach(([y, to, c], i) => note(y, {y, kind: 'life', life: l, title: `${l.name} moves to ${placeName(to)}`, text: `from ${placeName(l.stays[i][1])}, aged ${about(l.ba)}${y - l.b}.${c ? ' The year is approximate.' : ''}`}));
  if (l.d !== null && !l.fl) note(l.d, {y: l.d, kind: 'life', life: l, title: `${l.name} dies`, text: `in ${placeName(stayIn(l, l.d)[1])}, aged ${about(l.ba || l.da)}${l.d - l.b}.`});
}
const datedYears = [...dated.keys()].sort((a, b) => a - b);

// ---- small shared pieces ----
function symbol(kind) {
  const s = svg('svg', {width: 12, height: 12, viewBox: '-6 -6 12 12', 'aria-hidden': 'true'});
  if (kind === 'works' || kind === 'work') s.append(svg('path', {d: 'M0 -6L6 0L0 6L-6 0Z', fill: layers.works.color}));
  else if (kind === 'events' || kind === 'event') s.append(svg('rect', {x: -4.5, y: -4.5, width: 9, height: 9, fill: layers.events.color}));
  else if (kind === 'moves') s.append(svg('path', {d: 'M-6 0H2M-1 -4L4 0L-1 4', fill: 'none', stroke: layers.moves.color, 'stroke-width': 2}));
  else s.append(svg('circle', {r: 4.5, fill: layers.writers.color}));
  return s;
}
const refLinks = (refs) => el('p', {class: 'refs'}, ...refs.map((r) => { const s = source(r); return el('a', {href: s.url, target: '_blank', rel: 'noopener noreferrer'}, s.author === 'Wikipedia' ? `Wikipedia: ${s.title}` : s.title); }));
const activate = (node, fn) => {
  node.addEventListener('click', fn);
  node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
};

// ---- timeline strip ----
const strip = $('strip');
let stripWidth = 0;
const TICKS = [1000, 1200, 1400, 1600, 1700, 1800, 1850, 1900, 1950, 2000];
function axis(target, width, y, top) {
  for (const t of TICKS) {
    const x = yearToX(t) * width;
    target.append(svg('line', {x1: x, x2: x, y1: top, y2: y - 12, class: 'axis'}), svg('text', {x: x + (t === 1000 ? 0 : 3), y, class: 'axis-label'}, String(t)));
  }
}
function drawStrip() {
  stripWidth = strip.clientWidth;
  strip.replaceChildren();
  epochs.forEach((e, i) => {
    const x = yearToX(e.start) * stripWidth, w = yearToX(e.end + 1) * stripWidth - x;
    strip.append(svg('rect', {x, y: 0, width: w, height: 60, class: 'era-bg', 'data-era': i, fill: 'transparent'}));
    if (i) strip.append(svg('line', {x1: x, x2: x, y1: 0, y2: 60, class: 'axis'}));
    const label = [e.name, e.short ?? e.name].find((t) => textWidth(t, 13, 600) + 8 < w);
    if (label) strip.append(svg('text', {x: x + 5, y: 15, class: 'era-label', 'data-era': i}, label));
  });
  let last = -99;
  for (const t of TICKS) { const x = yearToX(t) * stripWidth + 5; if (x - last < 36 || x > stripWidth - 28) continue; last = x; strip.append(svg('text', {x, y: 74, class: 'axis-label'}, String(t))); }
  for (const e of events) {
    const x = yearToX(e.y + .5) * stripWidth, tip = `${e.c ? 'c. ' : ''}${e.y}: ${e.title}`;
    strip.append(e.kind === 'work'
      ? svg('path', {d: `M${x} 26l5.5 5.5l-5.5 5.5l-5.5 -5.5Z`, class: 'mark-work', 'data-tip': tip, 'data-mark': e.y})
      : svg('rect', {x: x - 4.5, y: 43.5, width: 9, height: 9, class: 'mark-event', 'data-tip': tip, 'data-mark': e.y}));
  }
  strip.append(svg('line', {id: 'strip-cursor', y1: 0, y2: 64, class: 'cursor'}), svg('path', {id: 'strip-handle', d: 'M-6 78L0 64L6 78Z', class: 'handle'}));
}
function moveStripCursor() {
  const x = yearToX(year + .5) * stripWidth;
  $('strip-cursor').setAttribute('x1', x); $('strip-cursor').setAttribute('x2', x);
  $('strip-handle').setAttribute('transform', `translate(${x} 0)`);
  const era = String(epochIndex(year));
  for (const n of strip.querySelectorAll('.era-label')) n.classList.toggle('on', n.dataset.era === era);
  for (const n of strip.querySelectorAll('.era-bg')) n.classList.toggle('era-on', n.dataset.era === era);
}
const yearAt = (node, clientX) => { const r = node.getBoundingClientRect(); return clampYear(xToYear(Math.max(0, Math.min(.99999, (clientX - r.left) / r.width)))); };
let scrubbing = false;
strip.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  pause(); scrubbing = true; strip.setPointerCapture(e.pointerId);
  setYear(e.target.dataset.mark ?? yearAt(strip, e.clientX));
});
strip.addEventListener('pointermove', (e) => { if (scrubbing && e.movementX) setYear(yearAt(strip, e.clientX)); });
for (const type of ['pointerup', 'pointercancel']) strip.addEventListener(type, () => { scrubbing = false; });

// ---- map ----
const map = $('map'), HOME = {x: 215, y: 40, w: 720, h: 640};
let view = {...HOME}, zoom = 1, size = {w: 1, h: 1};
for (const id of ['land', 'land-clip-path', 'coast']) $(id).setAttribute('d', land);
$('rivers').setAttribute('d', rivers);
const REGIONS = [['Punjab', 72.6, 31.1], ['Sindh', 68.9, 26.7], ['Gujarat', 71, 22.4], ['Awadh', 81.6, 27.6], ['Bengal', 88.2, 25.2], ['Deccan', 77.3, 18.7], ['Arabian Sea', 67.6, 18.3, 1], ['Bay of Bengal', 87.6, 16.6, 1]];
function fitView(cx = HOME.x + HOME.w / 2, cy = HOME.y + HOME.h / 2) {
  size = {w: map.clientWidth || 1, h: map.clientHeight || 1};
  const unit = Math.min(Math.max(HOME.w / size.w, HOME.h / size.h), bounds.width / size.w, bounds.height / size.h) / zoom;
  const w = unit * size.w, h = unit * size.h;
  view = {w, h, x: Math.max(0, Math.min(bounds.width - w, cx - w / 2)), y: Math.max(0, Math.min(bounds.height - h, cy - h / 2))};
  map.setAttribute('viewBox', [view.x, view.y, w, h].join(' '));
  map.classList.toggle('zoomed', zoom > 1);
  $('zoom-in').disabled = zoom >= 6; $('zoom-out').disabled = $('reset-view').disabled = zoom <= 1;
  const k = w / size.w;
  $('regions').replaceChildren(...REGIONS.map(([name, lon, lat, water]) => { const [x, y] = project([lon, lat]); return svg('text', {x, y, class: 'region' + (water ? ' water' : ''), 'font-size': 14 * k, 'data-x': x, 'data-y': y}, name); }));
}
function zoomBy(f) { const cx = view.x + view.w / 2, cy = view.y + view.h / 2; zoom = Math.max(1, Math.min(6, zoom * f)); zoom === 1 ? fitView() : fitView(cx, cy); drawMap(); }
$('zoom-in').addEventListener('click', () => zoomBy(1.6));
$('zoom-out').addEventListener('click', () => zoomBy(1 / 1.6));
$('reset-view').addEventListener('click', () => { zoom = 1; fitView(); drawMap(); });
let drag = null;
map.addEventListener('pointerdown', (e) => { if (zoom > 1 && !e.button && !e.target.closest('[role=button]')) { drag = {x: e.clientX, y: e.clientY, cx: view.x + view.w / 2, cy: view.y + view.h / 2}; map.setPointerCapture(e.pointerId); map.classList.add('dragging'); } });
map.addEventListener('pointermove', (e) => { if (!drag) return; const k = view.w / size.w; fitView(drag.cx - (e.clientX - drag.x) * k, drag.cy - (e.clientY - drag.y) * k); drawMap(); });
for (const type of ['pointerup', 'pointercancel']) map.addEventListener(type, () => { drag = null; map.classList.remove('dragging'); });

const pen = document.createElement('canvas').getContext('2d');
function textWidth(text, px, weight = 400, family = 'Mukta, "Helvetica Neue", Arial, sans-serif') { pen.font = `${weight} ${px}px ${family}`; return pen.measureText(text).width; }

// What to write beside each place this year.
function placeNotes() {
  const notes = new Map();
  const at = (id) => { if (!notes.has(id)) notes.set(id, {id, people: [], events: [], picked: false}); return notes.get(id); };
  if (!hidden.has('writers')) for (const l of lives) {
    if (!aliveIn(l, year) || (year - l.b < ADULT && !l.fl && l.id !== selected)) continue;
    const stay = stayIn(l, year); if (!places[stay[1]].point) continue;
    const i = l.stays.indexOf(stay), fresh = i > 0 && year - stay[0] < RECENT;
    at(stay[1]).people.push({life: l, fresh, text: shortName(l) + (fresh ? `, from ${placeName(l.stays[i - 1][1])}` : '')});
    if (l.id === selected) at(stay[1]).picked = true;
  }
  for (const e of events) if (e.y <= year && year - e.y < RECENT && places[e.place].point && !hidden.has(e.kind + 's')) at(e.place).events.push(e);
  for (const n of notes.values()) n.people.sort((a, b) => (b.life.id === selected) - (a.life.id === selected) || b.fresh - a.fresh || a.life.b - b.life.b);
  return [...notes.values()].sort((a, b) => b.picked - a.picked || b.events.length - a.events.length || b.people.length - a.people.length);
}
// The line from a dot to a label set away from it, as points a few pixels apart; empty when they touch.
function leader(X, Y, s, w, h) {
  const nx = Math.max(s.x, Math.min(X, s.x + w)), ny = Math.max(s.y, Math.min(Y, s.y + h)), len = Math.hypot(nx - X, ny - Y);
  return len <= 16 ? [] : Array.from({length: Math.ceil(len / 5) + 1}, (_, i, n = Math.ceil(len / 5)) => ({x: X + (nx - X) * i / n, y: Y + (ny - Y) * i / n}));
}
const within = (p, b, pad) => p.x > b.x - pad && p.x < b.x + b.w + pad && p.y > b.y - pad && p.y < b.y + b.h + pad;
const lastSpot = new Map(); // keeps labels from jumping between years
function layoutBlock(n, maxNames, taken, dots) {
  const title = placeName(n.id), urdu = places[n.id].urdu;
  const names = n.people.slice(0, n.people.length > maxNames ? maxNames - 1 : maxNames), rest = n.people.length - names.length;
  const lines = [...(maxNames < 0 ? [] : n.events).map((e) => ({event: e, text: (e.y === year ? '' : e.y + ' ') + e.title, indent: 14})), ...(maxNames > 0 ? names.map((p) => ({life: p.life, text: p.text, indent: 0})) : [])];
  if (rest && maxNames > 0) lines.push({text: names.length ? `and ${rest} more` : `${rest} writers`, indent: 0});
  const tw = textWidth(title, 14, 600), w = Math.max(tw + 8 + textWidth(urdu, 13, 400, 'Urdu'), ...lines.map((l) => l.indent + textWidth(l.text, 13))) + 10, h = 21 + lines.length * 16 + 3;
  const [px, py] = project(places[n.id].point), X = (px - view.x) / view.w * size.w, Y = (py - view.y) / view.h * size.h;
  const spots = [];
  for (const d of [9, 30, 60, 95, 135]) for (const [side, x] of [['r', X + d], ['l', X - d - w]]) for (const [v, y] of [['t', Y - 11], ['m', Y - h / 2], ['b', Y - h + 11], ['u', Y - h - d * .7], ['d', Y + d * .7]]) spots.push({key: side + v + d, x, y});
  const free = (s) => s.x > 4 && s.y > 4 && s.x + w < size.w - 4 && s.y + h < size.h - 4 && !(s.x + w > size.w - 56 && s.y < 126)
    && !taken.some((t) => s.x < t.x + t.w + 3 && t.x < s.x + w + 3 && s.y < t.y + t.h + 2 && t.y < s.y + h + 2)
    && !dots.some((p) => s.x < p.x + 7 && p.x - 7 < s.x + w && s.y < p.y + 7 && p.y - 7 < s.y + h)
    && !taken.some((t) => t.line.some((p) => within(p, {...s, w, h}, 1)))
    && leader(X, Y, s, w, h).every((p) => !taken.some((t) => within(p, t, 1) || t.line.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 4)) && !dots.some((d) => Math.hypot(d.x - X, d.y - Y) > 1 && Math.hypot(d.x - p.x, d.y - p.y) < 10));
  const spot = [...spots.filter((s) => s.key === lastSpot.get(n.id)), ...spots].find(free);
  return spot && {...spot, w, h, X, Y, title, urdu, tw, lines, line: leader(X, Y, spot, w, h)};
}
function arc(from, to, k, attrs) {
  const [x1, y1] = project(places[from].point), [x2, y2] = project(places[to].point), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const cut = Math.min(8 * k, len / 3), bend = dx >= 0 ? -.16 : .16, cx = (x1 + x2) / 2 - dy * bend, cy = (y1 + y2) / 2 + dx * bend, el2 = Math.hypot(x2 - cx, y2 - cy) || 1;
  return svg('path', {d: `M${x1} ${y1}Q${cx} ${cy} ${x2 - (x2 - cx) / el2 * cut} ${y2 - (y2 - cy) / el2 * cut}`, class: 'move', 'marker-end': 'url(#arrow)', ...attrs});
}
function drawMap() {
  const k = view.w / size.w, notes = placeNotes(), moves = $('moves'), blocks = $('blocks');
  moves.replaceChildren(); blocks.replaceChildren();
  const mapped = (...ids) => ids.every((id) => places[id].point);
  if (!hidden.has('moves')) {
    for (const m of movements) if (m.y <= year && year <= m.end) moves.append(arc(m.from, m.to, k, {class: 'move many', 'marker-end': null, 'data-tip': `${m.label}: ${placeName(m.from)} to ${placeName(m.to)}, from ${m.y}`}));
    for (const l of lives) {
      if (!aliveIn(l, year) && l.id !== selected) continue;
      l.stays.forEach(([y, to], i) => {
        if (!i || !mapped(l.stays[i - 1][1], to)) return;
        const age = year - y;
        if (l.id === selected || (age >= 0 && age < RECENT)) moves.append(arc(l.stays[i - 1][1], to, k, {opacity: l.id === selected ? (age < 0 ? .3 : 1) : 1 - age * .3, 'data-tip': `${shortName(l)}: ${placeName(l.stays[i - 1][1])} to ${placeName(to)}, ${y}`}));
      });
    }
  }
  const dots = notes.map((n) => { const [x, y] = project(places[n.id].point); return {x: (x - view.x) / view.w * size.w, y: (y - view.y) / view.h * size.h}; });
  const taken = [], small = size.w < 520;
  const X = (v) => view.x + v * k, Y = (v) => view.y + v * k;
  const under = svg('g'), over = svg('g');
  for (const n of notes) {
    const tries = small && zoom < 2 ? [n.picked ? 2 : 1, 0, -1] : [zoom > 2 ? 14 : 6, 4, 2, 0, -1];
    let b = null;
    for (const max of tries) if ((b = layoutBlock(n, max, taken, dots))) break;
    const [px, py] = project(places[n.id].point), kind = n.people.length ? '' : ' ' + n.events[0].kind;
    over.append(svg('circle', {cx: px, cy: py, r: (4 + Math.sqrt(n.people.length) * 1.3) * k, class: 'dot' + kind, 'data-tip': `${placeName(n.id)}: ${n.people.length ? n.people.map((p) => shortName(p.life)).join(', ') : n.events[0].title}`}));
    if (!b) { lastSpot.delete(n.id); continue; }
    taken.push(b); lastSpot.set(n.id, b.key);
    if (b.line.length) under.append(svg('line', {x1: X(b.X), y1: Y(b.Y), x2: X(b.line.at(-1).x), y2: Y(b.line.at(-1).y), class: 'leader'}));
    over.append(svg('rect', {x: X(b.x), y: Y(b.y), width: b.w * k, height: b.h * k, class: 'plate'}),
      svg('text', {x: X(b.x + 5), y: Y(b.y + 15), 'font-size': 14 * k, class: 'place', 'data-place': n.id}, b.title),
      svg('text', {x: X(b.x + 13 + b.tw), y: Y(b.y + 14), 'font-size': 13 * k, lang: 'ur'}, b.urdu));
    b.lines.forEach((line, i) => {
      const y = b.y + 33 + i * 16, text = svg('text', {x: X(b.x + 5 + line.indent), y: Y(y), 'font-size': 13 * k, class: line.event ? 'what' : 'who'}, line.text);
      if (!line.life && !line.event) { over.append(text); return; }
      const g = svg('g', {role: 'button', tabindex: 0, 'data-life': line.life?.id, 'data-year': line.event?.y, class: line.life?.id === selected ? 'picked' : null, 'aria-label': line.text}, text);
      if (line.event) g.append(line.event.kind === 'work'
        ? svg('path', {d: `M${X(b.x + 10)} ${Y(y - 9.5)}l${5 * k} ${5 * k}l${-5 * k} ${5 * k}l${-5 * k} ${-5 * k}Z`, fill: layers.works.color})
        : svg('rect', {x: X(b.x + 6), y: Y(y - 8.5), width: 8 * k, height: 8 * k, fill: layers.events.color}));
      activate(g, () => { pause(); line.life ? select(line.life.id, true) : setYear(line.event.y); });
      over.append(g);
    });
  }
  blocks.append(under, over);
  // Hide a region's name when a label would cover part of it.
  for (const r of $('regions').children) {
    const x = (r.dataset.x - view.x) / k, y = (r.dataset.y - view.y) / k, w = textWidth(r.textContent, 14) / 2 + 12;
    r.style.display = taken.some((t) => t.x < x + w && x - w < t.x + t.w && t.y < y + 5 && y - 15 < t.y + t.h) ? 'none' : '';
  }
}

// ---- layer buttons ----
for (const [key, layer] of Object.entries(layers)) {
  const b = el('button', {'aria-pressed': 'true', 'data-layer': key}, symbol(key), layer.title);
  b.addEventListener('click', () => { hidden.has(key) ? hidden.delete(key) : hidden.add(key); b.setAttribute('aria-pressed', String(!hidden.has(key))); drawMap(); });
  $('legend').append(b);
}

// ---- side panel ----
function drawNow() {
  $('now-title').textContent = `In ${year}`;
  const entries = dated.get(year) ?? [], out = [];
  for (const e of entries) {
    const body = el('div', {}, el('p', {}, el('strong', {}, (e.c ? 'Around now: ' : '') + e.title + (e.life || /[?.”]$/.test(e.title) ? '' : '.')), ' ', e.text));
    if (e.refs || e.life?.refs) body.append(refLinks(e.refs ?? e.life.refs));
    out.push(el('div', {class: 'entry'}, symbol(e.kind), body));
  }
  if (!entries.length) {
    const before = datedYears.filter((y) => y < year).at(-1), after = datedYears.find((y) => y > year);
    const box = el('div', {class: 'near'}, 'Nothing here is dated to this year. The nearest dates:');
    for (const y of [before, after]) if (y) { const b = el('button', {}, `${y}: ${dated.get(y)[0].title}`); b.addEventListener('click', () => { pause(); setYear(y); }); box.append(b); }
    out.push(box);
  }
  $('now').replaceChildren(...out);
}
const poets = new Set(verses.map((v) => v.life));
const outside = (url, text) => el('a', {href: url, target: '_blank', rel: 'noopener noreferrer'}, text);
function drawVerse() {
  const ready = lives.filter((l) => poets.has(l.id) && aliveIn(l, year) && year - l.b >= 20);
  const chosen = ready.find((l) => l.id === selected) ?? ready.sort((a, b) => Math.abs(year - a.b - 36) - Math.abs(year - b.b - 36))[0];
  const box = $('verse'), v = chosen && verseFor(chosen.id, year);
  if (box.dataset.verse === (v?.id ?? '')) return;
  box.dataset.verse = v?.id ?? '';
  if (!v) { box.replaceChildren(); return; }
  const who = el('button', {class: 'link'}, chosen.name), all = el('a', {href: '#words'}, `Compare the words of all ${verses.length} verses`), detail = el('div', {class: 'word-detail', 'aria-live': 'polite'});
  who.addEventListener('click', () => { pause(); select(chosen.id, true); });
  const lines = v.lines.map((line) => el('span', {class: 'ur', lang: 'ur', dir: 'rtl'}, ...line.flatMap((t) => [wordButton(t), ' '])));
  const quote = el('blockquote', {}, ...lines, ...v.tr.map((t) => el('span', {class: 'tr', lang: 'ur-Latn'}, t)), ...v.en.map((t) => el('span', {class: 'en'}, t)));
  wireWords(quote, v, detail);
  box.replaceChildren(quote, detail, el('p', {class: 'key'}, ...originsIn(v).flatMap((o) => [el('span', {class: `swatch ${o}`}, originLabel(v, o)), ' ']), all),
    el('figcaption', {}, who, '. ', [v.when, v.note].filter(Boolean).join(' '), ' Illustrative verse; the selected year is not its composition date. ', verseSources(v)));
}
function lifeDetail(l) {
  const route = l.stays.map(([y, p, c]) => `${placeName(p)} ${c ? 'c. ' : ''}${y}`).join(', ');
  const span = l.fl ? `Known to be active ${l.b} to ${l.d}.` : `${l.ba ? 'c. ' : ''}${l.b} to ${l.d === null ? 'now' : (l.da ? 'c. ' : '') + l.d}.`;
  return el('div', {class: 'life'}, el('p', {}, l.bio), el('p', {}, `${span} ${route}.`), refLinks(l.refs));
}
function drawAlive() {
  const here = lives.filter((l) => aliveIn(l, year)).sort((a, b) => a.b - b.b);
  const adults = here.filter((l) => l.fl || year - l.b >= ADULT), young = here.filter((l) => !adults.includes(l));
  $('alive-title').textContent = here.length ? `Alive or documented active in ${year}: ${here.length}` : `No writer in the atlas was alive in ${year}`;
  $('alive').replaceChildren(...[...adults, ...young].map((l) => {
    const open = l.id === selected, where = placeName(stayIn(l, year)[1]);
    const b = el('button', {'aria-expanded': String(open), 'data-life': l.id}, el('span', {}, el('strong', {}, l.name), el('small', {}, l.fl ? where : `${l.ba ? 'about ' : ''}${year - l.b}, ${where}`)), el('span', {lang: 'ur', dir: 'rtl'}, l.urdu));
    b.addEventListener('click', () => { pause(); select(open ? null : l.id); });
    return el('li', {class: young.includes(l) ? 'young' : null}, b, open ? lifeDetail(l) : null);
  }));
}
function drawEra() {
  const e = epochs[epochIndex(year)];
  if ($('era-name').textContent === e.name) return;
  $('era-name').textContent = e.name; $('era-urdu').textContent = e.urdu; $('era-summary').textContent = e.summary;
  $('era-called').textContent = e.called ? `The language was called ${e.called}.` : '';
  $('era-refs').replaceChildren(refLinks(e.refs));
}

// ---- the words of the verses ----
// Names an origin as a verse uses it: “Turkish” rather than “Turkish and European”.
const originLabel = (v, o) => o === 'other' ? [...new Set(v.tokens.filter((t) => t.word.from === o).map((t) => t.word.tongue))].join(' or ') : origins[o].name;
const originsIn = (v) => Object.keys(origins).filter((o) => o !== 'name' && count(v, o));
const verseSources = (v) => el('span', {class: 'refs'}, outside(v.url, `Text: ${v.text}`), ...(v.refs ?? []).map((r) => outside(source(r).url, source(r).author === 'Wikipedia' ? `Wikipedia: ${source(r).title}` : source(r).title)));
const originName = (w) => w.tongue ?? origins[w.from].name;
function wordButton(t, said = false) {
  const b = el('button', {class: `word ${t.word.from}`, 'data-word': t.key, 'aria-expanded': 'false', 'aria-label': `${t.said}: ${t.word.mean}. ${originName(t.word)}`}, el('span', {class: 'u', lang: 'ur', dir: 'rtl'}, t.urdu));
  if (said) b.append(el('span', {class: 's', lang: 'ur-Latn', dir: 'ltr'}, t.said.replace(/-$/, '')));
  b.token = t;
  return b;
}
function wordDetail(t, v) {
  const w = t.word, others = [...new Set(verses.filter((o) => o !== v && o.tokens.some((x) => x.key === t.key)))];
  const plain = (x) => x.toLowerCase().replaceAll('.', ''), form = plain(t.said) !== plain(w.tr) && w.from !== 'name' ? [', from ', el('i', {lang: 'ur-Latn'}, w.tr)] : [];
  const box = [el('p', {}, el('strong', {lang: 'ur-Latn'}, t.said), ...form, `: ${w.mean}.`),
    el('p', {}, el('span', {class: `swatch ${w.from}`}, originName(w)), w.root ? `. From ${w.root}.` : '.', w.note ? ` ${w.note}` : '')];
  if (others.length && w.from !== 'indic') box.push(el('p', {}, 'Also in: ', ...others.flatMap((o, i) => [i ? ', ' : '', jumpTo(o)]), '.'));
  box.push(el('p', {class: 'refs'}, ...w.cites.map((c) => outside(c.url, c.label))));
  return box;
}
const verseTitle = (v) => { const own = verses.filter((o) => o.life === v.life), l = lifeById.get(v.life); return shortName(l) + (own.length > 1 && v !== own.at(-1) && v.y ? `, ${v.y}` : ''); };
function jumpTo(v) {
  const b = el('button', {class: 'link'}, verseTitle(v));
  b.addEventListener('click', () => { const row = document.getElementById('verse-' + v.id); row.scrollIntoView({block: 'center', behavior: calm() ? 'auto' : 'smooth'}); row.querySelector('.word').focus({preventScroll: true}); });
  return b;
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// One word at a time is open in each verse. The arrow keys move between words, so a verse is a single tab stop.
function wireWords(holder, v, detail) {
  const all = () => [...holder.querySelectorAll('.word')];
  const rest = () => all().forEach((b, i) => { b.tabIndex = i ? -1 : 0; });
  rest();
  holder.addEventListener('click', (e) => {
    const b = e.target.closest('.word'); if (!b) return;
    pause();
    const open = b.getAttribute('aria-expanded') !== 'true';
    for (const x of all()) { x.setAttribute('aria-expanded', String(open && x === b)); x.tabIndex = x === b ? 0 : -1; }
    detail.replaceChildren(...(open ? wordDetail(b.token, v) : []));
  });
  holder.addEventListener('keydown', (e) => {
    const list = all(), i = list.indexOf(document.activeElement), rtl = !holder.classList.contains('sorted');
    const step = {ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1}[e.key];
    if (i < 0 || !step || !list[i + step]) return;
    e.preventDefault(); list[i].tabIndex = -1; list[i + step].tabIndex = 0; list[i + step].focus();
  });
}
let arranged = 'written';
const COLUMNS = ['indic', 'persian', 'arabic', 'other'];
function arrange(row) {
  const {tiles, holder} = row;
  holder.className = 'verse-words ' + arranged;
  if (arranged === 'written') holder.replaceChildren(...tiles.map((line) => el('div', {class: 'line', dir: 'rtl'}, ...line)));
  else holder.replaceChildren(...COLUMNS.map((o) => {
    const own = tiles.flat().filter((b) => b.token.word.from === o || (o === 'other' && b.token.word.from === 'name'));
    return el('div', {class: 'column'}, ...own);
  }));
}
const rows = verses.map((v) => {
  const l = lifeById.get(v.life), detail = el('div', {class: 'word-detail', 'aria-live': 'polite'}), holder = el('div', {class: 'verse-words'});
  const who = el('button', {class: 'link'}, l.name);
  who.addEventListener('click', () => { pause(); const y = v.y && v.y <= l.d ? v.y : Math.min(l.b + 42, l.d); selected = l.id; setYear(y); $('year-value').scrollIntoView({block: 'start', behavior: calm() ? 'auto' : 'smooth'}); });
  const names = count(v, 'name'), tally = originsIn(v).map((o) => `${count(v, o)} ${originLabel(v, o)}`).join(', ');
  const row = {v, holder, tiles: v.lines.map((line) => line.map((t) => wordButton(t, true)))};
  row.node = el('li', {id: 'verse-' + v.id, 'data-poet': v.life},
    el('div', {class: 'verse-who'}, el('strong', {}, who), el('span', {}, `${l.ba ? 'c. ' : ''}${l.b} to ${l.d}`), el('span', {}, tally + (names ? `, ${names} name${names > 1 ? 's' : ''}` : '')), row.alive = el('span', {class: 'alive-now'})),
    el('div', {class: 'verse-body'}, holder, detail, el('p', {class: 'en'}, v.en.join(' ')), el('p', {class: 'about'}, [v.when, v.note].filter(Boolean).join(' '), ' ', verseSources(v))));
  arrange(row); wireWords(holder, v, detail);
  return row;
});
function setArrangement(next) {
  if (next === arranged) return;
  const near = rows.filter((r) => { const b = r.node.getBoundingClientRect(); return b.bottom > -200 && b.top < innerHeight + 200; }), tiles = near.flatMap((r) => r.tiles.flat());
  const before = new Map(tiles.map((b) => [b, b.getBoundingClientRect()]));
  const anchor = near.find((r) => r.node.getBoundingClientRect().top >= 0)?.node, top = anchor?.getBoundingClientRect().top;
  arranged = next;
  rows.forEach(arrange);
  $('words').classList.toggle('sorted', next === 'sorted');
  for (const b of document.querySelectorAll('[data-arrange]')) b.setAttribute('aria-pressed', String(b.dataset.arrange === next));
  if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - top); // keep the reader at the same verse
  if (calm()) return;
  for (const b of tiles) { const a = before.get(b), z = b.getBoundingClientRect(); b.animate([{transform: `translate(${a.left - z.left}px, ${a.top - z.top}px)`}, {transform: 'none'}], {duration: 500, easing: 'cubic-bezier(.2,.7,.2,1)'}); }
}
for (const b of document.querySelectorAll('[data-arrange]')) b.addEventListener('click', () => setArrangement(b.dataset.arrange));
$('verses').append(...rows.map((r) => r.node));
{
  const all = verses.flatMap((v) => v.tokens), verbs = all.filter((t) => t.word.verb), borrowed = verbs.filter((t) => t.word.from !== 'indic');
  $('words-intro').append(`Urdu’s verbs are almost all Indic. Of the ${verbs.length} verb forms in these ${verses.length} pieces, ${borrowed.length === 1 ? 'one is not' : `${borrowed.length} are not`}: “${borrowed.map((t) => t.said).join('”, “')}”, in the line of Khusrau’s poem that is in Persian. Persian and Arabic mostly supply nouns and adjectives. Their share goes up and down from writer to writer, with no steady rise or fall over the centuries here. Ghalib wrote the most borrowed verse, and another that is mostly Indic. The nineteenth-century lexicographer Syed Ahmad Dehlvi traced about 75% of all Urdu words, and 99% of the verbs, to Sanskrit and Prakrit. `,
    el('span', {class: 'refs'}, outside(source('w:Urdu').url, 'Wikipedia: Urdu'), outside(source('platts').url, 'Platts’s dictionary'), outside(source('turner').url, 'Turner’s dictionary')));
  for (const o of COLUMNS) $('origins').append(el('span', {class: `swatch ${o}`, title: origins[o].about}, `${origins[o].name} `, el('b', {}, String(all.filter((t) => t.word.from === o).length))));
}
function markVerses() { for (const r of rows) { const l = lifeById.get(r.v.life); r.alive.textContent = aliveIn(l, year) ? `${l.ba ? 'About ' : ''}${year - l.b} years old in ${year}` : ''; } }

// ---- lifespans ----
const chart = $('lives'), LANE = 18;
function drawLives() {
  const width = Math.max(900, chart.parentElement.clientWidth), lanes = [], bars = [];
  for (const l of [...lives].sort((a, b) => a.b - b.b)) {
    const x = yearToX(l.b) * width, w = Math.max(4, yearToX((l.d ?? MAX_YEAR) + 1) * width - x), tw = textWidth(shortName(l), 12.5), inside = tw + 10 < w;
    const end = inside ? x + w : x + w + tw + 8;
    let lane = lanes.findIndex((v) => v + 4 <= x); if (lane < 0) lane = lanes.push(0) - 1;
    lanes[lane] = end; bars.push({l, x, w, inside, lane});
  }
  const h = lanes.length * LANE + 26;
  chart.setAttribute('viewBox', `0 0 ${width} ${h}`); chart.style.height = h + 'px'; chart.style.width = width + 'px';
  chart.replaceChildren(); axis(chart, width, h - 4, 0);
  for (const {l, x, w, inside, lane} of bars) {
    const y = lane * LANE, span = l.fl ? `active ${l.b} to ${l.d}` : `${l.ba ? 'c. ' : ''}${l.b} to ${l.d ?? 'now'}`;
    const g = svg('g', {role: 'button', tabindex: 0, 'data-life': l.id, 'aria-label': `${l.name}, ${span}`, 'data-tip': `${l.name}, ${span}`},
      svg('rect', {x, y, width: w, height: 15, class: 'bar'}), svg('text', {x: inside ? x + 5 : x + w + 4, y: y + 12, class: 'bar-label' + (inside ? ' in' : '')}, shortName(l)));
    activate(g, () => { pause(); if (!aliveIn(l, year)) setYear(l.fl ? l.b : Math.min(l.b + 35, l.d ?? MAX_YEAR)); select(l.id, true); });
    chart.append(g);
  }
  chart.append(svg('line', {id: 'lives-cursor', y1: 0, y2: h - 16, class: 'cursor'}));
  chart.dataset.width = width;
}
chart.addEventListener('click', (e) => { if (!e.target.closest('[role=button]')) { pause(); setYear(yearAt(chart, e.clientX)); } });
function markLives() {
  const x = yearToX(year + .5) * chart.dataset.width;
  $('lives-cursor').setAttribute('x1', x); $('lives-cursor').setAttribute('x2', x);
  const box = chart.parentElement; if (box.scrollWidth > box.clientWidth) box.scrollLeft = x - box.clientWidth / 2;
  for (const g of chart.querySelectorAll('[data-life]')) { g.classList.toggle('on', aliveIn(lifeById.get(g.dataset.life), year)); g.classList.toggle('picked', g.dataset.life === selected); }
}

// ---- state ----
function render() { moveStripCursor(); drawEra(); drawNow(); drawVerse(); drawAlive(); drawMap(); markLives(); markVerses(); }
function setYear(value) {
  year = clampYear(value);
  if (selected && !aliveIn(lifeById.get(selected), year)) selected = null;
  $('year').value = year; $('year-value').value = String(year); $('year').setAttribute('aria-valuetext', `${year}, ${epochs[epochIndex(year)].name}`);
  $('previous').disabled = year <= datedYears[0]; $('next').disabled = year >= datedYears.at(-1);
  render();
}
function select(id, reveal = false) {
  // The list and map replace their DOM on selection. Preserve keyboard focus.
  const active = document.activeElement;
  const focusedLife = active?.dataset.life;
  const fromMap = focusedLife && $('blocks').contains(active);
  const fromList = focusedLife && $('alive').contains(active);
  selected = id; drawVerse(); drawAlive(); drawMap(); markLives();
  if (fromMap || fromList) {
    const selector = `[data-life="${focusedLife}"]`;
    const next = (fromMap && $('blocks').querySelector(selector)) || $('alive').querySelector(selector);
    next?.focus({preventScroll: true});
  }
  if (reveal && id) {
    const row = $('alive').querySelector(`[data-life="${id}"]`), panel = $('panel');
    if (row && panel.scrollHeight > panel.clientHeight) panel.scrollTop += row.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8;
  }
}
// Play moves at a constant speed along the stretched axis, so crowded centuries get more time.
const PLAY_MS = 120000;
function pause() { if (playing) cancelAnimationFrame(playing); playing = null; $('play').textContent = 'Play'; $('play').setAttribute('aria-pressed', 'false'); $('now').setAttribute('aria-live', 'polite'); }
function play() {
  if (playing) { pause(); return; }
  if (year >= MAX_YEAR) setYear(MIN_YEAR);
  $('play').textContent = 'Pause'; $('play').setAttribute('aria-pressed', 'true'); $('now').setAttribute('aria-live', 'off');
  let x = yearToX(year), last = performance.now();
  const step = (now) => {
    x += Math.min(now - last, 250) / PLAY_MS; last = now;
    const y = clampYear(xToYear(Math.min(x, .99999)));
    if (y !== year) setYear(y);
    if (x >= 1) pause(); else playing = requestAnimationFrame(step);
  };
  playing = requestAnimationFrame(step);
}
$('play').addEventListener('click', play);
$('previous').addEventListener('click', () => { pause(); setYear(datedYears.filter((y) => y < year).at(-1) ?? year); });
$('next').addEventListener('click', () => { pause(); setYear(datedYears.find((y) => y > year) ?? year); });
$('year').addEventListener('input', (e) => { pause(); setYear(e.target.value); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---- tooltips, dialogs, table ----
const tip = $('tip');
document.addEventListener('pointermove', (e) => {
  const text = e.target.closest?.('[data-tip]')?.dataset.tip;
  tip.hidden = !text || e.pointerType === 'touch';
  if (tip.hidden) return;
  tip.textContent = text;
  const r = tip.getBoundingClientRect();
  tip.style.left = Math.min(innerWidth - r.width - 8, e.clientX + 12) + 'px'; tip.style.top = (e.clientY + 18 + r.height > innerHeight ? e.clientY - r.height - 10 : e.clientY + 18) + 'px';
});
const HELP = [
  ['The map', 'Dots show recorded writers, works and events, not the geographical extent of the language. A blank map means the atlas has no mapped records for the year, not that the language was absent. Names under a place are people aged 16 or over, or writers of unknown age with documented activity. An arrow is a recent move. Press + to zoom in and read more names.'],
  ['The timeline', 'Diamonds are books and papers, squares are events. The scale is stretched: 1000 to 1600 gets a sixth of the width because so little from then can be dated. Play gives the crowded years more time.'],
  ['Who is here', 'Seventy-nine writers, printers and teachers, out of thousands. Being left out means nothing. Women and writers outside Delhi, Lucknow, Lahore and the Deccan are under-represented, partly because the sources are.'],
  ['How sure the dates are', 'Dates marked “c.” or “about” are approximate. Many moves before 1850 are known only to within a few years. Mulla Wajhi and Nusrati are shown only for the years their work is dated, because their birth years are unknown or disputed.'],
  ['Where the language came from', 'Hindi and Urdu share their grammar and most everyday words. The popular story that Urdu was born in army camps rests on the word urdu, which could mean a camp. Shamsur Rahman Faruqi showed that in this case it meant the royal city of Delhi.'],
  ['Verse', 'The verse illustrates a writer in the selected year, not necessarily a work composed then. Only poets whose work is out of copyright are quoted. The translations were made for this atlas.'],
  ['Where the words come from', 'Each word is underlined by the origin of its main part, so be-khabarī, which has a Persian beginning and end, counts as Arabic. Pen names and the Persian linking -e (“of”) are not counted. Origins follow Platts’s dictionary of 1884, and where R. L. Turner’s dictionary of the 1960s covers a word, the older form is his. Where only Platts is cited, the derivation rests on him, and some of his have since been doubted. Words both sides inherited, such as na and do, count as Indic when Turner has them. The matching of words to dictionary entries was done for this atlas. These few verses are examples, not a sample of Urdu.'],
  ['The map itself', 'Natural Earth 1:50m coastline, rivers and relief. There are no borders on it, because no one set would be right for a thousand years. City names are the ones used for most of the period, so Bombay and Calcutta.']
];
function openDialog(kind) {
  $('dialog-title').textContent = kind === 'sources' ? 'Sources' : 'How to read this';
  if (kind === 'sources') {
    const used = new Set([...epochs, ...events, ...movements, ...lives, ...verses].flatMap((x) => x.refs ?? []).concat(Object.values(words).flatMap((w) => w.cites.map((c) => c.key)), 'w:Urdu').filter((r) => r.startsWith('w:')));
    const item = (s) => el('li', {}, el('a', {href: s.url, target: '_blank', rel: 'noopener noreferrer'}, s.title), s.author === 'Wikipedia' ? null : el('small', {}, ` ${s.author}`));
    $('dialog-content').replaceChildren(el('h3', {}, 'Scholarship and primary sources'), el('ul', {}, ...Object.values(sources).map(item)),
      el('h3', {}, 'Texts of the verses'), el('ul', {}, ...verses.map((v) => el('li', {}, outside(v.url, `${lifeById.get(v.life).name}: ${v.tr[0]}`), el('small', {}, ` ${v.text}`)))),
      el('h3', {}, 'Wikipedia articles used for dates and places'), el('ul', {}, ...[...used].sort().map((r) => item(source(r)))));
  } else $('dialog-content').replaceChildren(...HELP.flatMap(([h, t]) => [el('h3', {}, h), el('p', {}, t)]));
  $('info-dialog').showModal();
}
$('about-open').addEventListener('click', () => openDialog('about'));
$('sources-open').addEventListener('click', () => openDialog('sources'));
$('close-dialog').addEventListener('click', () => $('info-dialog').close());
const table = (caption, head, rows) => el('table', {}, el('caption', {}, caption), el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {scope: 'col'}, h)))), el('tbody', {}, ...rows.map((r) => el('tr', {}, ...r.map((c) => el('td', {}, c))))));
document.querySelector('.table').addEventListener('toggle', () => {
  if ($('table').childElementCount) return;
  $('table').append(table('Works and events', ['Year', 'What', 'Where', ''], [...events].sort((a, b) => a.y - b.y).map((e) => [`${e.c ? 'c. ' : ''}${e.y}`, e.title, placeName(e.place), e.text])),
    table('Writers', ['Name', 'Years', 'Lived in', ''], [...lives].sort((a, b) => a.b - b.b).map((l) => [l.name, l.fl ? `Active ${l.b} to ${l.d}` : `${l.ba ? 'c. ' : ''}${l.b} to ${l.d ?? 'now'}`, l.stays.map(([y, p, c]) => `${placeName(p)} ${c ? 'c. ' : ''}${y}`).join(', '), l.bio])),
    table('Words in the verses', ['Word', 'Urdu', 'Meaning', 'Origin', 'Source', 'Used by'], Object.entries(words).sort((a, b) => COLUMNS.indexOf(a[1].from) - COLUMNS.indexOf(b[1].from)).map(([k, w]) => [w.tr, el('span', {lang: 'ur', dir: 'rtl'}, w.urdu), w.mean, originName(w), w.cites.map((c) => c.label).join('; '), [...new Set(verses.filter((v) => v.tokens.some((t) => t.key === k)).map((v) => shortName(lifeById.get(v.life))))].join(', ')])));
});

// ---- start ----
function layout() { drawStrip(); fitView(zoom > 1 ? view.x + view.w / 2 : undefined, zoom > 1 ? view.y + view.h / 2 : undefined); drawLives(); setYear(year); }
let pending = null, seen = '';
new ResizeObserver(() => {
  const now = `${strip.clientWidth} ${map.clientWidth} ${map.clientHeight}`; // ignore the page merely getting longer
  if (now === seen) return;
  seen = now; cancelAnimationFrame(pending); pending = requestAnimationFrame(layout);
}).observe(document.querySelector('main'));
$('year').min = MIN_YEAR; $('year').max = MAX_YEAR;
year = 1783;
layout();
document.fonts.ready.then(layout);
