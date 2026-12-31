import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the installed image menu routes the selected URL to the top frame in the original tab', async () => {
  const listeners = {};
  const event = name => ({ addListener(fn) { listeners[name] = fn; } });
  const calls = [];
  let menu;
  globalThis.chrome = {
    runtime: { onInstalled:event('install'), onMessage:event('message'), getURL: path => path },
    i18n: { getMessage: () => 'View in ImageViewer' },
    contextMenus: { onClicked:event('click'), removeAll:async () => {}, create(item) { menu = item; } },
    action: { onClicked:event('action'), setBadgeBackgroundColor() {}, setBadgeText() {}, setTitle() {} },
    tabs: { onRemoved:event('remove'), sendMessage:async (...args) => { calls.push(args); return true; } },
    webNavigation: { onCommitted:event('navigation') }
  };
  try {
    await import('../extension/background/service-worker.js');
    await listeners.install();
    assert.deepEqual(menu.contexts, ['image']);
    const src = 'data:image/png;base64,AAAA';
    await listeners.click({menuItemId:'different', srcUrl:src}, {id:42});
    await listeners.click({menuItemId:menu.id, srcUrl:src, frameId:3}, {id:42});
    assert.deepEqual(calls, [[42, {type:'view', src}, {frameId:0}]]);
    let stored, target;
    globalThis.crypto ??= (await import('node:crypto')).webcrypto;
    chrome.storage = { session: { set: async item => { stored = item; } } };
    chrome.tabs.update = async (id, options) => { target = [id, options.url]; };
    const srcUrl = 'https://example.org/screenshot.png';
    for (const pageUrl of ['https://chromewebstore.google.com/detail/test',
      'https://microsoftedge.microsoft.com/addons/detail/test', 'https://example.org/restricted']) {
      chrome.tabs.sendMessage = async () => { throw Error('No receiver'); };
      target = null;
      await listeners.click({menuItemId:menu.id, srcUrl, pageUrl}, {id:42});
      assert.equal(stored['fallback:42'].url, srcUrl);
      assert.deepEqual(target, [42, 'viewer/viewer.html#fallback-' + stored['fallback:42'].token]);
    }
    chrome.tabs.sendMessage = async () => false;
    await listeners.click({menuItemId:menu.id, srcUrl:src}, {id:42});
    assert.equal(stored['fallback:42'].url, src);
    target = null;
    for (const url of ['file:///private.png','blob:https://example.org/id','data:text/html,test','chrome://settings']) {
      await listeners.click({menuItemId:menu.id, srcUrl:url}, {id:42});
      assert.equal(target, null);
    }
  } finally {
    delete globalThis.chrome;
  }
});
