// Run after npm run build. No test traffic is sent to production.
import { strict as assert } from 'node:assert';
import puppeteer from 'puppeteer';
import { preview } from 'vite';

const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 4188 } });
const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
let browser;
try {
  browser = await puppeteer.launch({headless: true});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const open = async path => {
    await page.goto(origin + path, {waitUntil:'domcontentloaded'});
    await page.waitForFunction(p => document.querySelector('main') &&
      new URL(document.querySelector('link[rel=canonical]').href).pathname === p, {timeout: 12000}, path);
    await page.waitForSelector('#root main h1');
    await new Promise(resolve => setTimeout(resolve, 650));
    const overflow = await page.evaluate(() => {
      if (document.documentElement.scrollWidth <= innerWidth) return [];
      return Array.from(document.querySelectorAll('body *')).filter(el => el.getBoundingClientRect().right > innerWidth)
        .map(el => [el.tagName, Math.round(el.getBoundingClientRect().right), el.className?.toString().slice(0,60), el.textContent.slice(0,35)]).slice(-8);
    });
    assert.deepEqual(overflow, [], path + ' overflows ' + JSON.stringify(overflow));
  };
  await page.setViewport({width: 320, height: 700});
  await open('/es/guides/10-most-decisive-battles-in-history');
  await page.setViewport({width: 375, height: 750});
  await page.waitForSelector('tbody tr');
  const clickQuizButton = async () => {
    const button = await page.waitForSelector('#play button:enabled');
    await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.locator('#play button:enabled').click();
  };
  for (const [path, rounds] of [['/guides/greatest-military-commanders-of-all-time',5], ['/quizzes/guess-the-year',5], ['/guides/women-in-military-history',3]]) {
    await open(path);
    await page.click('#play button');
    await page.waitForSelector('#play [role=status]');
    if (process.argv.includes('--screenshots') && path.includes('greatest-military')) {
      await page.evaluate(() => document.querySelector('#play').scrollIntoView());
      await new Promise(resolve => setTimeout(resolve, 650));
      await page.screenshot({ path: 'node_modules/.tmp/quiz-check.png' });
    }
    await page.click('#play [aria-label="Enlarge battle image"]');
    await page.waitForSelector('[aria-label="Zoom in"]');
    await page.click('[aria-label="Zoom in"]');
    await page.keyboard.press('Escape');
    await page.waitForSelector('[role=dialog]', {hidden:true});
    await page.waitForFunction(() => document.body.style.overflow !== 'hidden');
    for (let i=0; i<rounds; i++) {
      await page.waitForFunction(() => document.querySelectorAll('#play button:enabled').length === 3);
      await clickQuizButton();
      await page.waitForSelector('#play button:disabled');
      await clickQuizButton();
    }
    await page.waitForFunction(() => document.querySelector('#play h2')?.textContent.includes('You scored'));
    assert.equal(await page.$$eval('#play li', items => items.length), rounds);
    await page.click('#play button');
    await page.waitForSelector('#play [role=status]');
    console.log('PASS quiz, zoom, results and retry', path);
  }
  await open('/teachers');
  await page.setViewport({width: 1180, height: 820});
  if (process.argv.includes('--screenshots')) await page.screenshot({ path: 'node_modules/.tmp/teachers-check.png' });
  await page.select('#topic', 'ww2-quiz');
  await page.waitForSelector('a[href="/quizzes/ww2-quiz"]');
  await page.emulateMediaType('print');
  const print = await page.evaluate(() => document.body.innerText);
  assert.match(print, /Teacher answer key/);
  assert.doesNotMatch(print, /Homework and discussion/);
  const pdf = await page.pdf({format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});
  console.log('PASS worksheet, pages',Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page\b/g)?.length);
  await page.emulateMediaType('screen');
  await open('/battles/1-battle-of-waterloo');
  await page.click('a[href="/?mode=map&battle=1"]');
  await page.waitForFunction(() => location.pathname === '/' && document.querySelector('main')?.innerText.includes('Waterloo'), {timeout:10000});
  console.log('PASS start Waterloo map round');
  await open('/fr');
  await page.click('main a[href="/fr/modes/map"]');
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Carte');
  console.log('PASS language routes');
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.httpServer.close();
}
