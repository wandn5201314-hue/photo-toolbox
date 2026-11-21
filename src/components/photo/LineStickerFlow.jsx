import React, { useEffect, useRef, useState } from 'react';
import { X, ImagePlus, Sticker, RotateCcw } from 'lucide-react';
import { availableFormats, processPhoto, formatBytes } from './imageService';
import Results from './Results';

const STICKER_TYPES = [
  { id: 'line-static', name: '靜態貼圖', size: '370×320', settings: { mode:'resize', targetKB:1024, maxWidth:370, maxHeight:320, quality:'auto', format:'image/png' } },
  { id: 'line-anim', name: '動態貼圖', size: '320×270', settings: { mode:'resize', targetKB:300, maxWidth:320, maxHeight:270, quality:'auto', format:'image/png' } },
  { id: 'line-big', name: '大貼圖', size: '396×660', settings: { mode:'resize', targetKB:1024, maxWidth:396, maxHeight:660, quality:'auto', format:'image/png' } },
  { id: 'line-full', name: '全螢幕貼圖', size: '480×480', settings: { mode:'resize', targetKB:1024, maxWidth:480, maxHeight:480, quality:'auto', format:'image/png' } },
  { id: 'line-cover', name: '貼圖主圖', size: '240×240', settings: { mode:'resize', targetKB:1024, maxWidth:240, maxHeight:240, quality:'auto', format:'image/png' } },
  { id: 'line-tab', name: 'Tab 圖示', size: '96×74', settings: { mode:'resize', targetKB:512, maxWidth:96, maxHeight:74, quality:'auto', format:'image/png' } },
];

export default function LineStickerFlow({ open, onClose }) {
  const [stage, setStage] = useState('pick');
  const [type, setType] = useState(null);
  const [items, setItems] = useState([]);
  const [results, setResults] = useState([]);
  const [shredded, setShredded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, name: '' });
  const [formats, setFormats] = useState(['image/jpeg', 'image/png']);
  const picker = useRef(null);
  const urls = useRef([]);
  useEffect(() => { availableFormats().then(setFormats); }, []);
  useEffect(() => () => { urls.current.forEach(URL.revokeObjectURL); }, []);
  useEffect(() => { if (open) { setStage('pick'); setType(null); setItems([]); setResults([]); setShredded(false); setBusy(false); } }, [open]);

  function chooseType(t) { setType(t); picker.current?.click(); }
  function onFiles(files) {
    const photos = Array.from(files || []).filter(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    if (!photos.length) return;
    const added = photos.map(file => { const url = URL.createObjectURL(file); urls.current.push(url); return { id: crypto.randomUUID(), file, url, width: 0, height: 0 }; });
    setItems(added);
    run(added, type.settings);
  }
  async function run(list, settings) {
    setStage('processing'); setBusy(true); setShredded(false); setResults([]); setProgress({ done: 0, total: list.length, name: list[0]?.file.name || '' });
    const completed = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i]; setProgress({ done: i, total: list.length, name: item.file.name });
      try {
        const output = await processPhoto(item.file, { ...settings, targetBytes: Number(settings.targetKB) * 1024, maxWidth: Number(settings.maxWidth) || 0, maxHeight: Number(settings.maxHeight) || 0 }, formats);
        output.url = URL.createObjectURL(output.blob); urls.current.push(output.url);
        completed.push({ ...item, output });
      } catch (e) { completed.push({ ...item, error: e.message || '這張照片目前無法處理。' }); }
      setResults([...completed]); setProgress({ done: i + 1, total: list.length, name: item.file.name });
      await new Promise(r => setTimeout(r, 0));
    }
    setBusy(false); setStage('done');
  }
  function shredOriginals() {
    items.forEach(item => { const idx = urls.current.indexOf(item.url); if (idx > -1) urls.current.splice(idx, 1); URL.revokeObjectURL(item.url); });
    setShredded(true);
  }
  function reset() { setStage('pick'); setType(null); setItems([]); setResults([]); setShredded(false); }
  const failures = results.filter(r => !r.output);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-[#F7F3EA] dark:bg-zinc-950 overflow-y-auto">
      <div className="mx-auto max-w-2xl md:max-w-4xl px-5 pt-[max(20px,env(safe-area-inset-top))] pb-24">
        <input ref={picker} type="file" accept="image/*,.heic,.heif" multiple className="hidden" onChange={e => { onFiles(e.target.files); e.target.value = ''; }} />
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white"><Sticker size={19} /></div>
            <span className="text-lg font-bold tracking-tight">LINE 貼圖一鍵輸出</span>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"><X size={20} /></button>
        </header>

        {stage === 'pick' && (
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">第一步 · 選擇貼圖類型</p>
              <p className="mt-1 text-sm text-zinc-500">選好後會直接打開相簿，選完照片自動轉成符合 LINE 規格的 PNG。</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {STICKER_TYPES.map(t => (
                <button type="button" key={t.id} onClick={() => chooseType(t)} className="min-h-[104px] rounded-[22px] bg-white p-4 text-left shadow-sm transition-transform active:scale-[.98] dark:bg-zinc-900">
                  <div className="mb-2 flex items-center justify-between"><Sticker size={18} className="text-emerald-800 dark:text-emerald-300" /><span className="text-xs font-medium text-zinc-400">{t.size}</span></div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="mt-1 text-xs text-zinc-500">PNG · {t.size}</p>
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-zinc-500">輸出為 PNG 並自動縮放至指定尺寸、移除 Metadata，可直接上傳 LINE Creators Market。原圖不會被覆蓋或刪除。</p>
          </div>
        )}

        {stage === 'processing' && (
          <div className="mt-8 space-y-5">
            <div className="rounded-[24px] bg-white p-5 dark:bg-zinc-900">
              <p className="text-sm font-semibold">正在轉成 {type?.name}（{type?.size} · PNG）</p>
              <div className="mt-4 flex justify-between text-sm"><span>處理 {progress.done} / {progress.total}</span><span>{Math.round(progress.total ? progress.done / progress.total * 100 : 0)}%</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full bg-emerald-700 transition-all" style={{ width: `${progress.total ? progress.done / progress.total * 100 : 0}%` }} /></div>
              <p className="mt-2 truncate text-xs text-zinc-500">{progress.name}</p>
            </div>
            {results.filter(r => r.output).map(r => (
              <div key={r.id} className="rounded-2xl bg-white p-4 dark:bg-zinc-900">
                <p className="truncate text-sm font-semibold">{r.file.name}</p>
                <p className="text-xs text-zinc-500">{formatBytes(r.file.size)} → {formatBytes(r.output.blob.size)} · {r.output.width}×{r.output.height}</p>
              </div>
            ))}
          </div>
        )}

        {stage === 'done' && (
          <div className="mt-6 space-y-5">
            {results.length > 0 && <Results results={results} failures={failures} onRetry={() => run(failures, type.settings)} onShred={shredOriginals} shredded={shredded} shredCount={shredded ? items.length : items.length} />}
            <button type="button" onClick={reset} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-semibold text-emerald-800 shadow-sm dark:bg-zinc-900 dark:text-emerald-300"><RotateCcw size={16} /> 再處理一批</button>
          </div>
        )}
      </div>
    </div>
  );
}