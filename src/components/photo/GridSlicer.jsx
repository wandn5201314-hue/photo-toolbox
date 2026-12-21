import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Grid3x3, ImagePlus, Package, Share2, RotateCcw, Loader2 } from 'lucide-react';
import { downloadBlob, zipBlobs, assertEncodedBlob, extensionForMime } from './imageService';

// 九宮格／輪播切圖：全部在裝置上用 canvas 處理，照片不會上傳。
const LAYOUTS = [
  { id: '3x3', rows: 3, cols: 3, name: '九宮格', sub: 'IG 個人頁 3×3' },
  { id: '2x2', rows: 2, cols: 2, name: '四宮格', sub: '2×2' },
  { id: '1x3', rows: 1, cols: 3, name: '橫向三連', sub: 'IG 輪播全景' },
  { id: '1x2', rows: 1, cols: 2, name: '橫向二連', sub: '輪播雙張' },
  { id: '2x3', rows: 2, cols: 3, name: '六宮格', sub: '2×3' },
  { id: '3x1', rows: 3, cols: 1, name: '直向三段', sub: '長圖分段' },
];

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('無法讀取這張照片，請改用 JPG 或 PNG。')); };
    img.src = url;
  });
}

const toBlob = (canvas, mime, q) => new Promise((r) => canvas.toBlob(r, mime, q));

export default function GridSlicer({ open, onClose }) {
  const [source, setSource] = useState(null); // { img, url, name }
  const [layout, setLayout] = useState(LAYOUTS[0]);
  const [square, setSquare] = useState(true);
  const [gap, setGap] = useState(0);
  const [format, setFormat] = useState('image/jpeg');
  const [tiles, setTiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const picker = useRef(null);
  const tileUrls = useRef([]);

  const clearTiles = () => { tileUrls.current.forEach(URL.revokeObjectURL); tileUrls.current = []; setTiles([]); };
  useEffect(() => { if (!open) { clearTiles(); if (source) URL.revokeObjectURL(source.url); setSource(null); setError(''); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  async function onFile(file) {
    if (!file) return;
    setError('');
    clearTiles();
    try {
      const { img, url } = await loadImage(file);
      if (source) URL.revokeObjectURL(source.url);
      setSource({ img, url, name: file.name.replace(/\.[^.]+$/, '') });
    } catch (e) { setError(e.message); }
  }

  // 依版型算出裁切區域（每格為正方形時，置中裁切原圖）
  const crop = useMemo(() => {
    if (!source) return null;
    const { naturalWidth: W, naturalHeight: H } = source.img;
    const { rows, cols } = layout;
    if (!square) return { x: 0, y: 0, w: W, h: H };
    const ratio = cols / rows;
    let w = W, h = W / ratio;
    if (h > H) { h = H; w = H * ratio; }
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }, [source, layout, square]);

  async function slice() {
    if (!source || !crop) return;
    setBusy(true); clearTiles();
    try {
      const { rows, cols } = layout;
      const cw = crop.w / cols, ch = crop.h / rows;
      const g = (gap / 100) * Math.min(cw, ch);
      const scale = Math.min(1, 2160 / Math.max(cw, ch)); // 每格最大 2160px
      const out = [];
      let n = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = crop.x + c * cw + g / 2, sy = crop.y + r * ch + g / 2;
          const sw = cw - g, sh = ch - g;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(sw * scale); canvas.height = Math.round(sh * scale);
          const ctx = canvas.getContext('2d');
          if (format === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(source.img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
          const blob = assertEncodedBlob(await toBlob(canvas, format, 0.92), format);
          const url = URL.createObjectURL(blob); tileUrls.current.push(url);
          const ext = extensionForMime(blob.type);
          out.push({ n, blob, url, name: `${source.name}_${String(n).padStart(2, '0')}.${ext}` });
          n++;
        }
      }
      setTiles(out);
    } catch (e) {
      setError(e.message || '切圖失敗，請再試一次。');
    } finally { setBusy(false); }
  }

  async function saveAll() {
    const files = tiles.map((t) => new File([t.blob], t.name, { type: t.blob.type }));
    if (navigator.canShare?.({ files })) {
      try { await navigator.share({ files }); return; } catch (error) { if (error.name === 'AbortError') return; }
    }
    downloadBlob(await zipBlobs(tiles.map((t) => ({ name: t.name, blob: t.blob }))), `${source.name}_${layout.id}.zip`);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#F7F3EA] dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl md:max-w-4xl px-5 pb-24 pt-[max(20px,env(safe-area-inset-top))]">
        <input ref={picker} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-emerald-300"><Grid3x3 size={19} /></div>
            <span className="font-serif text-lg font-bold">九宮格切圖</span>
          </div>
          <button type="button" onClick={onClose} aria-label="關閉" className="rounded-full p-2 text-zinc-500"><X size={20} /></button>
        </header>

        {!source ? (
          <div className="mt-8 rounded-[24px] bg-white p-8 text-center dark:bg-zinc-900">
            <Grid3x3 size={36} className="mx-auto text-emerald-700" />
            <h2 className="mt-3 font-semibold">把一張照片切成九宮格或輪播圖</h2>
            <p className="mt-2 text-sm text-zinc-500">適合 IG 個人頁拼圖、全景輪播。照片只在這台裝置上處理。</p>
            <button type="button" onClick={() => picker.current?.click()} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-emerald-100"><ImagePlus size={18} />選擇照片</button>
            {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-[1fr_320px]">
            <div>
              <div className="relative overflow-hidden rounded-[24px] bg-zinc-200 dark:bg-zinc-800">
                <img src={source.url} alt="原圖" className="w-full" />
                {crop && (
                  <div
                    className="pointer-events-none absolute border-2 border-emerald-300"
                    style={{
                      left: `${(crop.x / source.img.naturalWidth) * 100}%`, top: `${(crop.y / source.img.naturalHeight) * 100}%`,
                      width: `${(crop.w / source.img.naturalWidth) * 100}%`, height: `${(crop.h / source.img.naturalHeight) * 100}%`,
                      boxShadow: '0 0 0 9999px rgba(11,23,48,.45)',
                      backgroundImage: 'linear-gradient(to right, rgba(216,184,120,.9) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,184,120,.9) 1px, transparent 1px)',
                      backgroundSize: `${100 / layout.cols}% ${100 / layout.rows}%`,
                    }}
                  />
                )}
              </div>
              <button type="button" onClick={() => picker.current?.click()} className="mt-3 text-sm font-medium text-emerald-800 dark:text-emerald-300">換一張照片</button>
            </div>

            <div className="space-y-4">
              <section className="rounded-[24px] bg-white p-4 dark:bg-zinc-900">
                <p className="mb-2 text-sm font-semibold">版型</p>
                <div className="grid grid-cols-3 gap-2">
                  {LAYOUTS.map((l) => (
                    <button type="button" key={l.id} onClick={() => { setLayout(l); clearTiles(); }}
                      className={`rounded-xl px-2 py-2.5 text-left ${layout.id === l.id ? 'bg-emerald-800 text-emerald-100' : 'bg-zinc-100 dark:bg-zinc-800'}`}>
                      <p className="text-sm font-semibold">{l.name}</p>
                      <p className={`text-[10px] ${layout.id === l.id ? 'text-emerald-200' : 'text-zinc-500'}`}>{l.sub}</p>
                    </button>
                  ))}
                </div>
              </section>
              <section className="space-y-3 rounded-[24px] bg-white p-4 text-sm dark:bg-zinc-900">
                <label className="flex items-center justify-between"><span>每格裁成正方形</span><input type="checkbox" checked={square} onChange={(e) => { setSquare(e.target.checked); clearTiles(); }} className="h-5 w-5 accent-[#0B1730]" /></label>
                <label className="block">格線間距 {gap}%<input type="range" min="0" max="10" value={gap} onChange={(e) => { setGap(Number(e.target.value)); clearTiles(); }} className="mt-2 w-full accent-[#D8B878]" /></label>
                <div className="grid grid-cols-2 gap-2">
                  {[['image/jpeg', 'JPG（較小）'], ['image/png', 'PNG（無損）']].map(([v, t]) => (
                    <button type="button" key={v} onClick={() => { setFormat(v); clearTiles(); }} className={`rounded-xl py-2.5 ${format === v ? 'bg-emerald-800 text-emerald-100' : 'bg-zinc-100 dark:bg-zinc-800'}`}>{t}</button>
                  ))}
                </div>
              </section>
              <button type="button" onClick={slice} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-800 py-4 font-semibold text-emerald-100 disabled:opacity-60">
                {busy ? <Loader2 size={18} className="animate-spin" /> : <Grid3x3 size={18} />}{busy ? '切圖中…' : `切成 ${layout.rows * layout.cols} 張`}
              </button>
              {error && <p className="text-sm text-rose-700">{error}</p>}
            </div>
          </div>
        )}

        {tiles.length > 0 && (
          <section className="mt-6 space-y-4">
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${layout.cols}, minmax(0,1fr))` }}>
              {tiles.map((t) => (
                <button type="button" key={t.n} onClick={() => downloadBlob(t.blob, t.name)} className="relative overflow-hidden rounded-lg bg-zinc-200">
                  <img src={t.url} alt={`第 ${t.n} 張`} className="w-full" />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-zinc-900/70 px-2 py-0.5 text-[10px] font-semibold text-white">{t.n}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-500">IG 九宮格請從編號最大的一張開始發文，發完就會拼回原圖。點任一格可單獨儲存。</p>
            <div className="flex gap-2">
              <button type="button" onClick={saveAll} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 py-3.5 text-sm font-semibold text-emerald-100"><Share2 size={16} />儲存全部</button>
              <button type="button" onClick={async () => downloadBlob(await zipBlobs(tiles.map((t) => ({ name: t.name, blob: t.blob }))), `${source.name}_${layout.id}.zip`)} className="flex items-center gap-2 rounded-xl bg-zinc-100 px-4 py-3.5 text-sm font-medium dark:bg-zinc-800"><Package size={16} />ZIP</button>
              <button type="button" onClick={clearTiles} aria-label="重來" className="rounded-xl bg-zinc-100 px-4 dark:bg-zinc-800"><RotateCcw size={16} /></button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
