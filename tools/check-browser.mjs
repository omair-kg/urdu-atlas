import assert from 'node:assert/strict';
// Install with: npm install --no-save playwright && npx playwright install chromium.
// Optional overrides for restricted test environments.
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ATLAS_URL || 'http://127.0.0.1:8765';
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
const errors = [];
async function open(viewport) {
  const page = await browser.newPage({viewport});
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(base, {waitUntil: 'networkidle'}); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150);
  page.to = (y) => page.locator('#year').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); }, y);
  page.year = async () => Number(await page.locator('#year-value').innerText());
  return page;
}
// Labels may not cover each other or leave the map.
const overlaps = (page) => page.evaluate(() => {
  const r = [...document.querySelectorAll('#blocks .plate')].map((n) => n.getBoundingClientRect()), m = document.getElementById('map').getBoundingClientRect(), bad = [];
  r.forEach((a, i) => { if (a.left < m.left - 1 || a.right > m.right + 1 || a.top < m.top - 1 || a.bottom > m.bottom + 1) bad.push('outside'); r.slice(i + 1).forEach((b) => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push('overlap'); }); });
  // A line from a dot to its label may not run through another dot.
  const k = m.width / document.getElementById('map').viewBox.baseVal.width, dots = [...document.querySelectorAll('#blocks .dot')].map((d) => [+d.getAttribute('cx'), +d.getAttribute('cy')]);
  for (const l of document.querySelectorAll('#blocks .leader')) { const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((a) => +l.getAttribute(a)); for (const [x, y] of dots) { if (Math.hypot(x - x1, y - y1) * k < 2) continue; const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2))); if (Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) * k < 7) bad.push('line through a dot'); } }
  return bad;
});
async function desktop() {
  const page = await open({width: 1440, height: 900});
  for (const f of ['16px Mukta', '600 16px Mukta', '22px Urdu']) assert.equal(await page.evaluate((v) => document.fonts.check(v), f), true, f);
  // One year apart, the page differs: this is what the ten fixed chapters could not do.
  await page.to(1781); assert.match(await page.locator('#now').innerText(), /Mirza Sauda dies/);
  assert(await page.locator('#now .entry', {hasText: 'Mirza Sauda dies'}).locator('.refs a').count(), 'life dates have source links');
  await page.to(1782); assert.match(await page.locator('#now').innerText(), /Mir Taqi Mir moves to Lucknow/);
  assert(await page.locator('#blocks [aria-label="Mir Taqi Mir, from Delhi"]').count());
  assert(await page.locator('#moves .move').count() > 0);
  // A year with no entry points to its neighbours.
  await page.to(1640); assert.match(await page.locator('#now').innerText(), /1635: Sab Ras/);
  await page.locator('#now button').first().click(); assert.equal(await page.year(), 1635);
  // Stepping goes between dated years.
  await page.to(1799); await page.locator('#next').click(); assert.equal(await page.year(), 1800);
  await page.locator('#previous').click(); assert.equal(await page.year(), 1797);
  // Choosing a person from the map, by keyboard, opens their entry with sources.
  await page.to(1860); await page.locator('#blocks [data-life=ghalib]').focus(); await page.keyboard.press('Enter');
  const row = page.locator('#alive li', {has: page.locator('[data-life=ghalib]')});
  assert.match(await row.innerText(), /Calcutta 1828/); assert(await row.locator('.refs a').count() >= 1);
  assert.match(await page.locator('#verse').innerText(), /You are not the only master of Rekhta/);
  assert.match(await page.locator('#verse figcaption').innerText(), /not its composition date/);
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.life), 'ghalib', 'map selection retains focus');
  await row.locator('button[data-life=ghalib]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.life), 'ghalib', 'closing biography retains list focus');
  await page.keyboard.press('Enter'); assert.equal(await row.locator('.life').count(), 1);
  await page.to(1870); assert.equal(await page.locator('#alive .life').count(), 0, 'selection ends when the person dies');
  // Choosing from the lifespans jumps to a year in that life.
  await page.locator('#lives [data-life=manto]').click(); assert.equal(await page.year(), 1947); assert.match(await page.locator('.life').innerText(), /Lahore 1948/);
  // Layers, zoom, dialogs, table.
  await page.locator('[data-layer=writers]').click(); assert.equal(await page.locator('#blocks [data-life]').count(), 0); await page.locator('[data-layer=writers]').click();
  const home = await page.locator('#map').getAttribute('viewBox');
  await page.locator('#zoom-in').click(); assert.notEqual(await page.locator('#map').getAttribute('viewBox'), home);
  await page.locator('#reset-view').click(); assert.equal(await page.locator('#map').getAttribute('viewBox'), home);
  await page.locator('#sources-open').click(); assert(await page.locator('#dialog-content a').count() > 60); await page.keyboard.press('Escape');
  assert.equal(await page.locator('#info-dialog').evaluate((e) => e.open), false);
  await page.locator('.table summary').click(); await page.locator('#table tbody tr').nth(150).waitFor({state: 'attached', timeout: 3000});
  // Dragging the strip reaches both ends and single years.
  await page.evaluate(() => scrollTo(0, 0));
  const s = await page.locator('#strip').boundingBox();
  await page.mouse.move(s.x + 300, s.y + 60); await page.mouse.down(); await page.mouse.move(s.x - 20, s.y + 60, {steps: 4}); assert.equal(await page.year(), 1000);
  await page.mouse.move(s.x + s.width + 20, s.y + 60, {steps: 4}); assert.equal(await page.year(), 2026); await page.mouse.up();
  // Play passes through years rather than jumping between chapters, and pauses.
  await page.to(1850); await page.evaluate(() => { window.seen = new Set(); new MutationObserver(() => window.seen.add(document.getElementById('year-value').textContent)).observe(document.getElementById('year-value'), {childList: true}); });
  await page.locator('#play').click(); await page.waitForTimeout(2200); await page.locator('#play').click();
  const seen = await page.evaluate(() => [...window.seen].map(Number)); assert(seen.length >= 4 && seen.every((y, i) => !i || y - seen[i - 1] <= 2), `played ${seen}`);
  const stopped = await page.year(); await page.waitForTimeout(500); assert.equal(await page.year(), stopped);
}
async function wordView() {
  const page = await open({width: 1440, height: 900});
  // A word in the side panel opens its meaning, origin and source.
  await page.to(1783); await page.locator('#verse [data-word=urdu]').click();
  assert.match(await page.locator('#verse .word-detail').innerText(), /Turkish/); assert.match(await page.locator('#verse .word-detail a').first().getAttribute('href'), /platts/);
  await page.locator('#verse [data-word=urdu]').click(); assert.equal(await page.locator('#verse .word-detail').innerText(), '', 'choosing it again closes it');
  // The same in the comparison, by keyboard: one tab stop for each verse, arrows between words.
  const vali = page.locator('#verse-vali'); assert.equal(await vali.locator('.word[tabindex="0"]').count(), 1);
  await vali.locator('.word').first().focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter');
  assert.match(await vali.locator('.word-detail').innerText(), /love, passion[\s\S]*Arabic[\s\S]*Siraj[\s\S]*Platts, p\. 761/);
  // Sorting puts every word in the column of its origin and back, keeping the open word.
  const order = () => vali.locator('.word').evaluateAll((n) => n.map((b) => b.dataset.word)), written = await order();
  await page.locator('[data-arrange=sorted]').click();
  const wrong = await page.evaluate(() => [...document.querySelectorAll('#verses .verse-words')].flatMap((v) => ['indic', 'persian', 'arabic', 'other'].flatMap((o, i) => [...v.children[i].children].filter((b) => !b.classList.contains(o) && !(o === 'other' && b.classList.contains('name'))))).length);
  assert.equal(wrong, 0); assert.notDeepEqual(await order(), written); assert.match(await vali.locator('.word-detail').innerText(), /love, passion/);
  await page.locator('[data-arrange=written]').click(); assert.deepEqual(await order(), written);
  // A poet's name goes to that verse's time on the map.
  await page.locator('#verse-naqsh .verse-who button').click(); assert.equal(await page.year(), 1816);
  assert.match(await page.locator('#verse-naqsh .alive-now').textContent(), /19 years old in 1816/);
  await page.to(1830); await page.locator('#alive button[data-life=ghalib]').click(); assert.match(await page.locator('#verse').innerText(), /robe of paper/);
  await page.close();
}
async function narrow() {
  const page = await open({width: 320, height: 700});
  await page.to(1620);
  assert.match(await page.locator('#alive-title').textContent(), /documented active/);
  await page.locator('.table summary').click();
  assert.match(await page.locator('#table tr', {hasText: 'Mulla Wajhi'}).innerText(), /Active 1609 to 1635/);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'expanded tables must not widen a narrow phone page');
  await page.locator('[data-arrange=sorted]').click(); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sorted words must not widen it either');
  await page.close();
}
async function everyYear(viewport, step) {
  const page = await open(viewport);
  for (let y = 1000; y <= 2026; y += step) { await page.to(y); const bad = await overlaps(page); assert.deepEqual(bad, [], `labels in ${y}`); assert((await page.locator('#now').innerText()).length > 20, String(y)); }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'page scrolls sideways');
}
try {
  await Promise.all([desktop(), everyYear({width: 1280, height: 800}, 3), everyYear({width: 390, height: 844}, 7), narrow(), wordView()]);
  assert.deepEqual(errors, []);
  console.log('PASS: year-by-year changes, stepping, selection, lifespans, layers, zoom, dialogs, table, dragging, playback, word origins and sorting; no label overlaps on desktop or phone; no browser errors.');
} finally { await browser.close(); }
