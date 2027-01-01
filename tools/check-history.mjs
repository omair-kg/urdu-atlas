import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {epochs, events, movements, places, sources, source, layers, MIN_YEAR, MAX_YEAR, epochIndex, yearToX, xToYear, aliveIn, stayIn, project, bounds} from '../history.mjs';
import {lives} from '../lives.mjs';
import {origins, words, verses, verseFor, count} from '../verses.mjs';

// Every year belongs to exactly one era, and the stretched axis runs both ways.
assert.equal(MIN_YEAR, 1000);
for (let y = MIN_YEAR; y <= MAX_YEAR; y++) {
  assert.equal(epochs.filter((e) => e.start <= y && y <= e.end).length, 1, `era for ${y}`);
  assert.equal(Math.floor(xToYear(yearToX(y)) + 1e-6), y);
  assert(yearToX(y + 1) > yearToX(y));
}
assert.equal(epochIndex(0), 0); assert.equal(epochIndex(3000), epochs.length - 1); assert.equal(epochIndex(NaN), 0);

const cited = (refs, what) => { assert(refs?.length, `${what} has no source`); for (const r of refs) { const s = source(r); assert(s, `${what}: unknown source ${r}`); assert(s.title && s.author); assert.equal(new URL(s.url).protocol, 'https:'); } };
for (const id of Object.keys(sources)) cited([id], id);
for (const e of epochs) { assert(e.name && e.urdu && e.summary); cited(e.refs, e.name); }
for (const e of events) {
  assert(e.y >= MIN_YEAR && e.y <= MAX_YEAR && Number.isInteger(e.y), e.title);
  assert(places[e.place], `${e.title}: unknown place ${e.place}`); assert(e.title && e.text); assert(layers[e.kind + 's']); cited(e.refs, e.title);
}
for (const m of movements) { assert(places[m.from].point && places[m.to].point && m.end > m.y); cited(m.refs, m.label); }

assert.equal(new Set(lives.map((l) => l.id)).size, lives.length);
for (const l of lives) {
  assert(l.name && l.urdu && l.bio, l.id); cited(l.refs, l.name);
  assert(l.d === null || l.d > l.b, l.name);
  assert.equal(l.stays[0][0], l.b, `${l.name}: the first place must start at birth`);
  l.stays.forEach(([y, place], i) => {
    assert(places[place], `${l.name}: unknown place ${place}`); assert(aliveIn(l, y), `${l.name} moves in ${y}, outside their life`);
    if (i) { assert(y > l.stays[i - 1][0], `${l.name}: moves out of order`); assert.notEqual(place, l.stays[i - 1][1], `${l.name}: moves to the same place`); }
  });
  for (let y = l.b; y <= (l.d ?? MAX_YEAR); y++) assert(stayIn(l, y));
}

// Every word of every verse is matched to a word with an origin and a source, and nothing is lost on the way.
const byId = new Map(lives.map((l) => [l.id, l]));
assert.equal(new Set(verses.map((v) => v.id)).size, verses.length);
for (const v of verses) {
  const poet = byId.get(v.life); assert(poet, v.id);
  assert(poet.d !== null && poet.d <= 1955, `${poet.name}: quote only verse that is out of copyright`);
  assert(v.ur.length === v.tr.length && v.ur.length === v.en.length && v.ur.length === v.lines.length); assert(new URL(v.url)); assert(v.text); if (v.refs) cited(v.refs, v.id);
  if (v.y) assert(aliveIn(poet, v.y), `${v.id}: written outside the poet’s life`);
  v.lines.forEach((line, i) => {
    assert.equal(line.map((t) => t.urdu).join(' '), v.ur[i], `${v.id}: Urdu words do not add up`);
    assert.equal(line.map((t) => t.said).join(' ').replaceAll('- ', '-'), v.tr[i], `${v.id}: transliterated words do not add up`);
    for (const t of line) assert(t.word, `${v.id}: no entry for ${t.said} (${t.key})`);
  });
}
for (const [id, w] of Object.entries(words)) {
  assert(verses.some((v) => v.tokens.some((t) => t.key === id)), `${id} is in no verse`);
  assert(origins[w.from] && w.urdu && w.tr && w.mean, id); assert(w.cites.length, `${id} has no source`);
  for (const c of w.cites) { assert(source(c.key), `${id}: unknown source ${c.key}`); assert.equal(new URL(c.url).protocol, 'https:'); }
  assert.equal(w.from === 'other', !!w.tongue, `${id}: name the language`);
}
assert.equal(verseFor('ghalib', 1830).id, 'naqsh'); assert.equal(verseFor('ghalib', 1860).id, 'ghalib'); assert.equal(verseFor('insha', 1800).id, 'insha');
// What the page says about the verses has to stay true of them.
const tokens = verses.flatMap((v) => v.tokens), share = (v) => 1 - count(v, 'indic') / (v.tokens.length - count(v, 'name'));
assert.deepEqual(tokens.filter((t) => t.word.verb && t.word.from !== 'indic').map((t) => t.said), ['makun']);
assert.equal([...verses].sort((a, b) => share(b) - share(a))[0].id, 'naqsh'); assert(share(verses.find((v) => v.id === 'ghalib')) < .3);

for (const p of Object.values(places)) if (p.point) { const [x, y] = project(p.point); assert(x > 0 && x < bounds.width && y > 0 && y < bounds.height, p.name); }

// The complaint this data answers: scrubbing must not pass through long stretches where nothing changes.
const dated = new Set([...events.map((e) => e.y), ...lives.flatMap((l) => [l.b, l.d, ...l.stays.map((s) => s[0])])]);
const longestQuiet = (from) => { let run = 0, max = 0; for (let y = from; y <= MAX_YEAR; y++) { run = dated.has(y) ? 0 : run + 1; max = Math.max(max, run); } return max; };
assert(longestQuiet(1700) <= 12, `quiet run after 1700: ${longestQuiet(1700)} years`);
assert(longestQuiet(1830) <= 6, `quiet run after 1830: ${longestQuiet(1830)} years`);
for (let y = 1565; y <= MAX_YEAR; y++) assert(lives.some((l) => aliveIn(l, y)), `nobody alive in ${y}`);

for (const f of ['mukta-400.woff2', 'mukta-600.woff2', 'urdu.woff2']) assert.equal(readFileSync(new URL('../assets/' + f, import.meta.url)).toString('latin1', 0, 4), 'wOF2', f);
console.log(`PASS: ${lives.length} writers and ${events.length} events, all cited, inside their lifetimes and on the map. ${tokens.length} words in ${verses.length} verses, each with an origin and a source. Longest stretch with no dated entry: ${longestQuiet(1700)} years after 1700, ${longestQuiet(1830)} after 1830.`);
