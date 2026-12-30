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
    action: { onClicked:event('action') },
    tabs: { onRemoved:event('remove'), sendMessage:async (...args) => calls.push(args) },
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
  } finally {
    delete globalThis.chrome;
  }
});
