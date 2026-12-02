import assert from 'node:assert/strict';
import test from 'node:test';
import { zipBlobs } from '../src/components/photo/imageService.js';

async function entriesFor(names) {
  const files = names.map((name, i) => ({ name, blob: new Blob([`photo-${i}`]) }));
  const buf = Buffer.from(await (await zipBlobs(files)).arrayBuffer());
  const eocd = buf.length - 22;
  assert.equal(buf.readUInt32LE(eocd), 0x06054b50);
  assert.equal(buf.readUInt16LE(eocd + 10), names.length);
  let central = buf.readUInt32LE(eocd + 16);
  return names.map((_, i) => {
    assert.equal(buf.readUInt32LE(central), 0x02014b50);
    assert.ok(buf.readUInt16LE(central + 8) & 0x0800);
    const local = buf.readUInt32LE(central + 42);
    assert.equal(buf.readUInt32LE(local), 0x04034b50);
    assert.ok(buf.readUInt16LE(local + 6) & 0x0800);
    const nameLen = buf.readUInt16LE(central + 28);
    const name = buf.toString('utf8', central + 46, central + 46 + nameLen);
    assert.equal(buf.readUInt16LE(local + 26), nameLen);
    assert.equal(buf.toString('utf8', local + 30, local + 30 + nameLen), name);
    assert.equal(buf.toString('utf8', local + 30 + nameLen, local + 30 + nameLen + buf.readUInt32LE(local + 18)), `photo-${i}`);
    central += 46 + nameLen;
    return name;
  });
}

test('preserves both default exports from two different same-stem photos', async () => {
  assert.deepEqual(await entriesFor(['樣品-yiys.jpg', '樣品-yiys.jpg']), ['樣品-yiys.jpg', '樣品-yiys-2.jpg']);
});

test('preserves explicit suffixes in custom names that omit the sequence', async () => {
  assert.deepEqual(await entriesFor(['樣品.jpg', '樣品.jpg', '樣品-2.jpg', '樣品.jpg']),
    ['樣品.jpg', '樣品-3.jpg', '樣品-2.jpg', '樣品-4.jpg']);
});

test('keeps entries distinct on case-insensitive and normalization-insensitive extraction', async () => {
  assert.deepEqual(await entriesFor(['Café.JPG', 'Cafe\u0301.jpg', 'Café-2.jpg', '封面.png']),
    ['Café.JPG', 'Cafe\u0301-3.jpg', 'Café-2.jpg', '封面.png']);
});
