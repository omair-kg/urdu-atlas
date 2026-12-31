import assert from 'node:assert/strict';
// Install with: npm install --no-save playwright && npx playwright install chromium.
// Optional overrides for restricted test environments.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on('pageerror',err=>errors.push(err.message));
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
 page.on('response',resp=>{if(resp.status()>=400)errors.push(resp.status()+' '+resp.url())});
 const base=process.env.ATLAS_URL||'http://127.0.0.1:8765';
 await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('#chapter-title').innerText(),'Before it was Urdu');
 assert.equal(await page.locator('#nodes .map-node').count(),1);
 assert.equal(await page.locator('#year-value').innerText(),'1000');
 assert.equal(await page.evaluate(()=>document.fonts.check('29px Urdu')),true);
 // Scrub directly to a source-backed example of northward literary circulation.
 await page.locator('#year').evaluate(e=>{e.value=1700;e.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.equal(await page.locator('#chapter-title').innerText(),'The road back to Delhi');
 assert.equal(await page.locator('#journeys .route-node').count(),1);
 assert.equal(await page.locator('#nodes .map-node').count(),3);
 await page.locator('#nodes [aria-label^="Delhi"]').focus();
 await page.keyboard.press('Enter');assert.match(await page.locator('#details').innerText(),/Delhi poets responded/);
 await page.locator('#journeys .route-node').focus();await page.keyboard.press('Enter');
 assert.match(await page.locator('#details').innerText(),/Northward reception/);
 assert.equal(await page.locator('#details a').count(),1);
 await page.locator('[data-layer="routes"]').click();
 assert.equal(await page.locator('#journeys .route-node').count(),0);
 assert.match(await page.locator('#details').innerText(),/Choose a place/);
 await page.locator('[data-layer="routes"]').click();
 await page.locator('#zoom-in').click();assert.notEqual(await page.locator('#map').getAttribute('viewBox'),'0 0 1000 760');
 await page.locator('#reset-view').click();assert.equal(await page.locator('#map').getAttribute('viewBox'),'0 0 1000 760');
 await page.locator('#sources-open').click();assert.equal(await page.locator('#info-dialog').evaluate(e=>e.open),true);
 assert(await page.locator('#dialog-content a').count()>10);await page.keyboard.press('Escape');
 assert.equal(await page.locator('#info-dialog').evaluate(e=>e.open),false);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/atlas-desktop.png',fullPage:true});
 // Playback, navigation, last epoch, restart.
 await page.locator('#next').click();assert.equal(await page.locator('#year-value').innerText(),'1750');
 await page.locator('#play').click();await page.waitForTimeout(4400);assert.equal(await page.locator('#year-value').innerText(),'1800');
 await page.locator('#play').click();assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'false');
 for(let i=0;i<10;i++){
  await page.locator('[data-epoch="'+i+'"]').click();assert.equal(await page.locator('[aria-current=true]').count(),1);
  assert(await page.locator('#nodes .map-node').count()>0);
 }
 assert(await page.locator('#next').isDisabled());await page.locator('#first').click();assert.equal(await page.locator('#year-value').innerText(),'1000');
 // Mobile: scrollable chapter rail, no viewport overflow, real interaction.
 await page.setViewportSize({width:390,height:844});await page.reload({waitUntil:'networkidle'});
 await page.locator('[data-epoch="8"]').click();
 assert.match(await page.locator('#chapter-title').innerText(),/border divides/);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 assert.equal(await page.locator('#journeys .route-node').count(),2);
 await page.locator('#places button').filter({hasText:'Lahore'}).first().click();
 assert.match(await page.locator('#details').innerText(),/Jauhar-i Nisvan/);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/atlas-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: desktop/mobile timeline, layers, selection, zoom, source dialog, playback, all chapters, no browser errors.');
}finally{await browser.close()}
