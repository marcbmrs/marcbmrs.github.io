const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

test('Orçamento local em quatro larguras', async t => {
  const browser = await chromium.launch({channel:'chrome'});
  t.after(() => browser.close());
  for (const width of [320,390,900,1440]) {
    const page = await browser.newPage({viewport:{width,height:850}, reducedMotion:'reduce'});
    page.setDefaultTimeout(3000);
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.isVisible('.intro'),false);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.images[0].naturalWidth > 0));
    if (process.env.PREVIEW_DIR) await page.screenshot({path:path.join(process.env.PREVIEW_DIR,width+'.png'),fullPage:true});
    await page.click('form button');
    assert.equal(await page.isVisible('dialog'),false);
    if (width < 500) await page.click('fieldset label:last-child span');
    for (const [name,value] of Object.entries({origem:'Centro',destino:'Viamão',carga:'Sofá & TV'})) {
      await page.fill('[name='+name+']',value);
    }
    await page.click('form button');
    const link = new URL(await page.getAttribute('dialog a','href'));
    assert.equal(link.origin,'https://wa.me');
    assert.match(link.pathname,/^[/]55519\d{8}$/);
    assert.equal(link.searchParams.get('text'),await page.innerText('#texto'));
    assert.ok(link.searchParams.get('text').includes(width < 500 ? 'Mudança' : 'Pequeno frete'));
    assert.match(link.searchParams.get('text'),/Centro\nEntrega: Viamão\nItens: Sofá & TV/);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('form button').evaluate(el => el === document.activeElement));
    await page.close();
  }
});

test('Abertura termina sozinha e não se repete na mesma aba', async t => {
  const browser = await chromium.launch({channel:'chrome'});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  assert.ok(await page.isVisible('.intro'));
  await page.waitForSelector('.intro',{state:'hidden',timeout:3500});
  await page.reload();
  assert.equal(await page.isVisible('.intro'),false);
});
