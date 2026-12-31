import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const ext = path.resolve(process.env.IMAGEVIEWER_DIR || 'extension');
const english = process.argv.includes('--en');
const context = await chromium.launchPersistentContext('', {
  headless: true, channel: 'chromium', viewport: { width: 1280, height: 800 },
  args: ['--lang=' + (english ? 'en-US' : 'zh-CN'), '--disable-extensions-except=' + ext, '--load-extension=' + ext]
});

try {
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const base = new URL('/', worker.url()).href;
  if (ext === path.resolve('extension')) {
    assert.equal(new URL(base).hostname, 'odjlmhfelhkmicanbifammbdhdimhkam');
  }
  console.log('Testing', await worker.evaluate(() => chrome.i18n.getMessage('name')));
  assert.ok(await worker.evaluate(async () => {
    await chrome.contextMenus.update('view-image', { enabled: true });
    return chrome.contextMenus.onClicked.hasListeners();
  }));
  console.log('Native image menu and click listener registered');
  const page = context.pages()[0];
  const cdp = await context.newCDPSession(page);
  const errors = [];
  await cdp.send('Runtime.enable');
  cdp.on('Runtime.exceptionThrown', ({ exceptionDetails }) =>
    errors.push(exceptionDetails.exception?.description || exceptionDetails.text));
  const local = name => pathToFileURL(path.resolve('tests/fixtures', name)).href;
  const pause = ms => page.waitForTimeout(ms);
  const key = value => page.keyboard.press(value);

  // Read the rendered, closed shadow tree through the browser's test protocol.
  async function find(cls) {
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    function visit(node) {
      const a = node.attributes || [];
      const attrs = Object.fromEntries(Array.from({length:a.length / 2}, (_,i) => [a[2*i],a[2*i+1]]));
      if (attrs.class?.split(' ').includes(cls)) return { ...attrs, text: node.children?.[0]?.nodeValue, node };
      for (const child of [...node.shadowRoots || [], ...node.children || []]) {
        const matched = visit(child);
        if (matched) return matched;
      }
    }
    return visit(root);
  }
  async function until(cls, predicate = Boolean) {
    for (let i=0; i<60; i++) {
      const found = await find(cls);
      if (predicate(found)) return found;
      await pause(70);
    }
    throw Error('Timed out waiting for ' + cls + ' on ' + page.url().slice(0,90) + ' ' + errors);
  }
  const ready = () => until('size', item => item?.text?.includes('×'));
  const capture = async name => {
    if (process.argv.includes('--screenshots')) {
      await page.screenshot({ path: 'assets/screenshots/' + name + (english ? '-en' : '') + '.png' });
    }
  };
  const drag = async (x,y,u,v) => {
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(u,v,{steps:5});
    await page.mouse.up();
    await pause(70);
  };
  function transformString(surface) {
    return surface.node.children[0].attributes.join(' ');
  }
  const png = readFileSync('extension/icons/icon128.png');
  const url = 'https://imageviewer.test/raw?id=5';
  let requests = 0;
  await page.route(url, route => {
    requests++;
    return route.fulfill({contentType:'image/png', body:png, headers:{ 'Cache-Control':'no-store' }});
  });
  await page.goto(url);
  await ready();
  assert.equal(page.url(),url);
  const info = await find('info');
  assert.equal(info.node.children.length, 1);
  assert.equal((await find('size')).text, '128 × 128');
  assert.equal((await find('actual')).text,'100%');
  await page.mouse.dblclick(640,400);
  await until('actual', v => v?.text === '625%');
  await pause(220);
  await page.mouse.dblclick(640,400);
  await until('actual', v => v?.text === '100%');
  await page.mouse.wheel(0,-100);
  await until('actual', v => v?.text === '110%');
  await drag(640,400,740,470);
  assert.match(transformString(await find('surface')), /100px, 70px/);
  await key('h');
  await key('v');
  await until('horizontal', v => v?.['aria-pressed'] === 'true');
  await until('vertical', v => v?.['aria-pressed'] === 'true');
  await key('r');
  await key('Enter');
  await page.waitForFunction(() => !!document.fullscreenElement, null, {timeout:3000});
  await key('Enter');
  await page.waitForFunction(() => !document.fullscreenElement, null, {timeout:3000});
  assert.equal(requests,1);
  console.log('HTTP image document, zoom, pan, flips, full screen OK');

  await page.goto(local('alpine.png'));
  await ready();
  await capture('viewer');
  await key('?');
  await until('help-panel', v => v && v.hidden === undefined);
  await capture('shortcuts');
  await key('Escape');
  await page.goto(local('long.svg'));
  await ready();
  await until('map', v => v && v.hidden === undefined);
  await pause(180);
  await capture('minimap');
  await page.mouse.click(1215,700);
  await until('frame', v => v?.style && !v.style.includes('top: 0%'));
  await key('Home');
  await until('frame', v => v?.style.includes('top: 0%'));
  await drag(1215,535,1215,630);
  await until('frame', v => v?.style && !v.style.includes('top: 0%'));
  await key(']');
  await until('map-inner', v => v?.style.includes('width: 180px'));
  await key('m');
  await until('map', v => v?.hidden === '');
  console.log('Local PNG, SVG, keyboard help, minimap click, drag and rotation OK');

  await page.goto(local('index.html'));
  await page.evaluate(() => {
    document.querySelector('input').focus();
    scrollTo(0,150);
  });
  const previous = await page.evaluate(() => scrollY);
  const src = await page.locator('img').last().getAttribute('src');
  // Trigger the same message that the native context menu sends to the top frame.
  await worker.evaluate(async src => {
    const [tab] = await chrome.tabs.query({ active:true, currentWindow:true });
    const handled = await chrome.tabs.sendMessage(tab.id, {type:'view',src}, {frameId:0});
    if (handled !== true) throw Error('Missing in-page viewer acknowledgement');
  }, src);
  await ready();
  await page.mouse.wheel(0,-100);
  await until('actual', v => v?.text === '110%');
  await key('Escape');
  await until('stage', v => !v);
  assert.equal(await page.evaluate(() => scrollY),previous);
  assert.equal(await page.evaluate(() => document.activeElement.localName),'input');
  console.log('In-page viewer, focus and scroll restoration OK');

  const data = 'data:image/png;base64,' + png.toString('base64');
  await page.goto(data).catch(e => { if (!String(e).includes('ERR_ABORTED')) throw e; });
  await page.waitForURL(base + 'viewer/viewer.html#*', {timeout:5000});
  await ready();
  await page.reload();
  await ready();
  await page.goBack();
  await pause(250);
  assert.ok(!page.url().startsWith(base));
  console.log('Data URL, reload and Back OK');

  const svgData = 'data:image/svg+xml,' + encodeURIComponent(readFileSync('assets/logo.svg', 'utf8'));
  await page.goto(svgData).catch(e => { if (!String(e).includes('ERR_ABORTED')) throw e; });
  await page.waitForURL(base + 'viewer/viewer.html#*', {timeout:5000});
  await ready();
  await page.goto(base + 'options/index.html');
  await page.waitForSelector('select[name=toolbar] option',{state:'attached'});
  await page.selectOption('select[name=toolbar]','always');
  await page.locator('input[name=minimap]').uncheck();
  await pause(150);
  assert.equal(await worker.evaluate(async () => (await chrome.storage.local.get('toolbar')).toolbar),'always');
  await page.reload();
  await page.waitForSelector('select[name=toolbar] option',{state:'attached'});
  assert.equal(await page.locator('input[name=minimap]').isChecked(),false);
  await page.locator('[data-t=restore]').click();
  await pause(150);
  await page.reload();
  await page.waitForSelector('select[name=toolbar] option',{state:'attached'});
  assert.deepEqual(await page.locator('nav a, dialog a').evaluateAll(links => links.map(a => a.href)),
    ['https://github.com/chaofunchengfeng/ImageViewer', 'https://github.com/chaofunchengfeng/ImageViewer/issues']);
  const version = page.locator('#version');
  const about = page.locator('nav #about');
  assert.ok(await version.isHidden());
  await capture('settings');
  await about.click();
  assert.ok(await page.locator('dialog a[data-t=issues]').isVisible());
  assert.ok(await version.isVisible());
  assert.equal(await version.textContent(), 'v' + JSON.parse(readFileSync(path.join(ext, 'manifest.json'), 'utf8')).version);
  await key('Escape');
  assert.ok(await version.isHidden());
  await about.click();
  await page.locator('dialog button').click();
  assert.ok(await version.isHidden());
  assert.equal(await page.locator('input[name=minimap]').isChecked(),true);
  assert.deepEqual(errors,[]);
  console.log('Settings persistence and reset OK');
} finally {
  await context.close();
}
