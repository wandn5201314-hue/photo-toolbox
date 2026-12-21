import assert from 'node:assert/strict';
import test from 'node:test';
import { assertEncodedBlob, extensionForMime } from '../src/components/photo/imageService.js';

test('編碼回傳 null 時報錯，不產生檔案', () => {
  assert.throws(() => assertEncodedBlob(null, 'image/jpeg'), /編碼失敗/);
});

test('平台回退成其他格式時報錯，不存名實不符的檔案', () => {
  const fallback = { type: 'image/png' }; // 請求 JPEG、實際回 PNG 的典型回退
  assert.throws(() => assertEncodedBlob(fallback, 'image/jpeg'), /無法輸出所選格式/);
});

test('格式相符時原樣回傳 blob', () => {
  const blob = { type: 'image/png' };
  assert.equal(assertEncodedBlob(blob, 'image/png'), blob);
});

test('副檔名一律依實際 MIME 推導', () => {
  assert.equal(extensionForMime('image/jpeg'), 'jpg');
  assert.equal(extensionForMime('image/png'), 'png');
  assert.equal(extensionForMime('image/webp'), 'webp');
  assert.equal(extensionForMime('image/avif'), 'avif');
  assert.equal(extensionForMime('image/heic'), 'heic');
});
