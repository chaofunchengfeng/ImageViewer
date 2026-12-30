import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync('extension/' + path));
test('both locales have the same nonempty strings', () => {
  const en = read('_locales/en/messages.json');
  const zh = read('_locales/zh_CN/messages.json');
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort());
  for (const key in en) assert.ok(en[key].message.trim() && zh[key].message.trim());
  assert.equal(zh.name.message, '图片查看器');
  assert.equal(en.name.message, 'ImageViewer');
});
