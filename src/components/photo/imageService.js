export const formatBytes = (bytes = 0) => bytes >= 1073741824 ? `${(bytes / 1073741824).toFixed(2)} GB` : bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${Math.max(0, bytes / 1024).toFixed(bytes < 10240 ? 0 : 1)} KB`;
export const formatName = mime => ({'image/jpeg':'JPG','image/png':'PNG','image/webp':'WebP','image/avif':'AVIF','image/heic':'HEIC','image/heif':'HEIF'})[mime] || mime?.split('/').pop()?.toUpperCase() || '未知';

async function openImage(file) {
  if (window.createImageBitmap) {
    try { const bitmap = await window.createImageBitmap(file); return { image: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() }; } catch (_) { /* Try browser image decoding. */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url; await image.decode();
    return { image, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (_) { URL.revokeObjectURL(url); throw new Error('無法讀取這張照片的格式，請先在裝置上轉成 JPG 或 PNG。'); }
}
export async function inspectFile(file) {
  const opened = await openImage(file);
  try { return { width: opened.width, height: opened.height }; } finally { opened.close(); }
}
const encode = (canvas, mime, quality) => new Promise(resolve => canvas.toBlob(resolve, mime, quality));
export async function availableFormats() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const formats = ['image/jpeg','image/png','image/webp','image/avif','image/heic'];
  const supported = [];
  for (const mime of formats) { const blob = await encode(canvas, mime, .8); if (blob?.type === mime) supported.push(mime); }
  return supported;
}
function dimensions(w, h, maxWidth, maxHeight, scale) {
  const safetyScale = Math.min(1, Math.sqrt(24000000 / (w * h)));
  const factor = Math.min(1, maxWidth ? maxWidth / w : 1, maxHeight ? maxHeight / h : 1, safetyScale) * scale;
  return [Math.max(1, Math.round(w * factor)), Math.max(1, Math.round(h * factor))];
}
export async function processPhoto(file, settings, formats) {
  const opened = await openImage(file);
  try {
    const { width, height } = opened;
    if (settings.mode === 'lossless' || (settings.mode === 'target' && file.size <= settings.targetBytes && !settings.maxWidth && !settings.maxHeight && settings.format === 'auto')) {
      return { blob: file, width, height, mime: file.type, original: true, note: settings.mode === 'lossless' ? '原檔完整複製；系統無法保證重新編碼後位元完全相同，因此未更動影像或 Metadata。' : '原檔已小於目標容量，保留原檔。' };
    }
    const canUse = mime => formats.includes(mime);
    const candidates = settings.format === 'auto' ? (file.type === 'image/png' ? ['image/webp','image/png'] : ['image/webp','image/jpeg']).filter(canUse) : [settings.format].filter(canUse);
    if (!candidates.length) throw new Error('這台裝置不支援輸出所選格式，請改選 JPG 或 PNG。');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: settings.format === 'image/png' || settings.format === 'image/webp' || settings.format === 'image/avif' || settings.format === 'auto' });
    if (!ctx) throw new Error('無法啟動本機影像處理。');
    const target = settings.mode === 'target' ? settings.targetBytes : null;
    let smallest = null;
    for (const scale of target ? [1,.88,.76,.64,.52,.4,.3,.22,.15,.1] : [1]) {
      const [w,h] = dimensions(width,height,settings.maxWidth,settings.maxHeight,scale);
      canvas.width = w; canvas.height = h;
      let winner = null;
      for (const mime of candidates) {
        ctx.clearRect(0,0,w,h);
        if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,w,h); }
        ctx.drawImage(opened.image,0,0,w,h);
        let best = null;
        if (target && mime !== 'image/png') {
          let low = .35, high = .96;
          for (let i = 0; i < 7; i++) {
            const quality = (low + high) / 2;
            const blob = await encode(canvas,mime,quality);
            if (!blob || blob.type !== mime) throw new Error('圖片編碼失敗，請選擇其他格式。');
            if (!smallest || blob.size < smallest.blob.size) smallest = { blob, width:w, height:h, mime };
            if (blob.size <= target) { best = { blob, width:w, height:h, mime, quality }; low = quality; } else high = quality;
          }
        } else {
          const quality = settings.quality === 'highest' ? .94 : settings.quality === 'small' ? .68 : .84;
          const blob = await encode(canvas,mime,quality);
          if (!blob || blob.type !== mime) throw new Error('圖片編碼失敗，請選擇其他格式。');
          if (!smallest || blob.size < smallest.blob.size) smallest = { blob, width:w, height:h, mime };
          if (!target || blob.size <= target) best = { blob, width:w, height:h, mime, quality };
        }
        if (best && (!winner || best.quality > winner.quality || (best.quality === winner.quality && best.blob.size < winner.blob.size))) winner = best;
      }
      if (winner) {
        if (settings.format === 'auto' && !target && !settings.maxWidth && !settings.maxHeight && winner.blob.size >= file.size) return { blob:file, width, height, mime:file.type, original:true, note:'重新編碼沒有縮小檔案，因此保留原檔。' };
        return { ...winner, original:false, note: w !== width || h !== height ? '已調整尺寸；重新編碼會移除原有 Metadata（包含 GPS）。' : '重新編碼會移除原有 Metadata（包含 GPS）。' };
      }
    }
    if (!smallest) throw new Error('無法產生輸出檔案。');
    return { ...smallest, original:false, note:'未達指定容量；這是目前能產生的最小結果。重新編碼已移除 Metadata（包含 GPS）。', missedTarget:true };
  } finally { opened.close(); }
}
export function outputName(file, mime, original) {
  if (original) return file.name.replace(/(\.[^.]+)?$/, '-yiys$1');
  const extension = ({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif','image/heic':'heic'})[mime] || 'jpg';
  return file.name.replace(/\.[^.]+$/, '') + '-yiys.' + extension;
}
const extOf = mime => ({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif','image/heic':'heic'})[mime] || 'jpg';
export const extensionForMime = extOf;
// 編碼結果必須與明選格式一致：平台靜默回退編碼或回傳 null 時直接報錯，
// 避免存出名實不符的檔案（與 processPhoto 的驗證規則相同）。
export function assertEncodedBlob(blob, mime) {
  if (!blob) throw new Error('圖片編碼失敗，請再試一次。');
  if (blob.type !== mime) throw new Error('這台裝置無法輸出所選格式，請改選 JPG 或 PNG。');
  return blob;
}
function patternDate(fmt) {
  const d = new Date();
  const p = n => String(n).padStart(2,'0');
  return fmt === 'YYYY-MM-DD' ? `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}` : `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`;
}
export const defaultRenamePattern = { enabled:false, prefix:'', addDate:true, dateFormat:'YYYYMMDD', keepOriginal:false, addSequence:true, sequenceStart:1, sequencePad:3, suffix:'', separator:'_' };
export function buildCustomName(pattern, index, file, mime, original) {
  const ext = original ? (file.name.match(/\.[^.]+$/)?.[0] || '.' + extOf(mime)) : '.' + extOf(mime);
  const base = file.name.replace(/\.[^.]+$/, '');
  const parts = [];
  if (pattern.prefix?.trim()) parts.push(pattern.prefix.trim());
  if (pattern.addDate) parts.push(patternDate(pattern.dateFormat));
  if (pattern.keepOriginal) parts.push(base);
  if (pattern.addSequence) parts.push(String(index + (Number(pattern.sequenceStart) || 1)).padStart(Number(pattern.sequencePad) || 3, '0'));
  if (pattern.suffix?.trim()) parts.push(pattern.suffix.trim());
  const stem = parts.length ? parts.join(pattern.separator || '_') : base;
  return stem + ext;
}
// 在 iPhone / iPad App 中網頁下載可能無效：優先用系統分享面板（儲存到照片、檔案、AirDrop）
export async function downloadBlob(blob, name) {
  const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e?.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = name; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function crc32(bytes) {
  if (!crc32.table) {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[i] = c; }
    crc32.table = table;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crc32.table[(crc ^ bytes[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}
// Preserve the first spelling of each filename and reserve existing suffixes.
function uniqueZipNames(files) {
  const key = name => name.normalize('NFC').toLowerCase();
  const reserved = new Set(files.map(({ name }) => key(name)));
  const used = new Set();
  const nextSuffix = new Map();
  return files.map(({ name }) => {
    const original = key(name);
    if (!used.has(original)) {
      used.add(original);
      return name;
    }
    const dot = name.lastIndexOf('.');
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    let suffix = nextSuffix.get(original) || 2;
    let candidate;
    do {
      candidate = `${stem}-${suffix++}${ext}`;
    } while (reserved.has(key(candidate)) || used.has(key(candidate)));
    nextSuffix.set(original, suffix);
    used.add(key(candidate));
    return candidate;
  });
}

export async function zipBlobs(files) {
  const names = uniqueZipNames(files);
  const utf8 = 0x0800; // ZIP general-purpose bit 11: UTF-8 entry names.
  const chunks = [];
  const central = [];
  let offset = 0;
  const enc = new TextEncoder();
  for (const [index, { blob }] of files.entries()) {
    const data = new Uint8Array(await blob.arrayBuffer());
    const nameBytes = enc.encode(names[index]);
    const crc = crc32(data);
    const size = data.length;
    const local = new Uint8Array(30 + nameBytes.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, utf8, true);
    dv.setUint16(8, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, size, true);
    dv.setUint32(22, size, true);
    dv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    chunks.push(local, data);
    const cen = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, utf8, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    cen.set(nameBytes, 46);
    central.push(cen);
    offset += local.length + data.length;
  }
  const centralLen = central.reduce((n, c) => n + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralLen, true);
  ev.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, eocd], { type: 'application/zip' });
}