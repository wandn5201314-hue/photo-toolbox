import React, { useEffect, useRef, useState } from 'react';
import { Camera, ChevronRight, ImagePlus, LockKeyhole, HardDriveDownload, WifiOff, Sticker, Grid3x3 } from 'lucide-react';
import PhotoList from '@/components/photo/PhotoList';
import OptionsPanel from '@/components/photo/OptionsPanel';
import Presets from '@/components/photo/Presets';
import QuickPresets from '@/components/photo/QuickPresets';
import Results from '@/components/photo/Results';
import TabBar from '@/components/photo/TabBar';
import HistoryPanel from '@/components/photo/HistoryPanel';
import SettingsPanel from '@/components/photo/SettingsPanel';
import GridSlicer from '@/components/photo/GridSlicer';
import LineStickerFlow from '@/components/photo/LineStickerFlow';
import { availableFormats, formatBytes, inspectFile, processPhoto } from '@/components/photo/imageService';
import useWakeLock from '@/hooks/useWakeLock';
import useOnlineStatus from '@/hooks/useOnlineStatus';
import { ensureNotifyPermission, notifyReady } from '@/components/photo/notify';
const initial = {mode:'smart',targetKB:2048,maxWidth:'',maxHeight:'',quality:'auto',format:'auto',notifyOnDone:false};
const readSaved = (key,fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
export default function Home() {
  const [tab,setTab] = useState('home');
  const [items,setItems] = useState([]);
  const [settings,setSettings] = useState(() => ({...initial,...readSaved('photoshrink-settings',{}),notifyOnDone:false}));
  const [history,setHistory] = useState(() => readSaved('photoshrink-history',[]));
  const [presets,setPresets] = useState(() => readSaved('photoshrink-presets',[]));
  const [theme,setTheme] = useState(() => readSaved('photoshrink-theme','system'));
  const [formats,setFormats] = useState(['image/jpeg','image/png']);
  const [results,setResults] = useState([]);
  const [shredded,setShredded] = useState(false);
  const [shreddedCount,setShreddedCount] = useState(0);
  const [busy,setBusy] = useState(false);
  const [progress,setProgress] = useState({done:0,total:0,name:''});
  const [formError,setFormError] = useState('');
  const [lineOpen,setLineOpen] = useState(false);
  const [gridOpen,setGridOpen] = useState(false);
  useWakeLock(busy);
  const online = useOnlineStatus();
  const picker = useRef(null), camera = useRef(null), urls = useRef([]);
  useEffect(() => { availableFormats().then(setFormats); }, []);
  useEffect(() => { localStorage.setItem('photoshrink-settings',JSON.stringify(settings)); },[settings]);
  useEffect(() => { localStorage.setItem('photoshrink-history',JSON.stringify(history)); },[history]);
  useEffect(() => { localStorage.setItem('photoshrink-presets',JSON.stringify(presets)); },[presets]);
  useEffect(() => { localStorage.setItem('photoshrink-theme',JSON.stringify(theme)); const dark=theme==='dark'||(theme==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.classList.toggle('dark',dark); return () => document.documentElement.classList.remove('dark'); },[theme]);
  useEffect(() => () => { urls.current.forEach(URL.revokeObjectURL); },[]);
  function addFiles(files) {
    const photos = Array.from(files || []).filter(f=>f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    const added = photos.map(file=>{ const url=URL.createObjectURL(file); urls.current.push(url); return {id:crypto.randomUUID(),file,url,width:0,height:0}; });
    setShredded(false); setItems(prev=>[...prev,...added]); setTab('photos'); setFormError(photos.length?'':'請選擇照片檔案。');
    (async()=>{ for(const item of added) { try { const info=await inspectFile(item.file); setItems(prev=>prev.map(p=>p.id===item.id?{...p,...info}:p)); } catch(e) { setItems(prev=>prev.map(p=>p.id===item.id?{...p,error:e.message}:p)); } } })();
  }
  function chooseMode(mode) { setSettings(s=>({...s,mode})); setTab('photos'); picker.current?.click(); }
  async function runBatch(list=items) {
    const targetKB=Number(settings.targetKB), maxWidth=Number(settings.maxWidth), maxHeight=Number(settings.maxHeight);
    if (!list.length) { setFormError('請先選擇照片。'); return; }
    if (settings.mode==='target'&&(!Number.isFinite(targetKB)||targetKB<1)) { setFormError('請輸入大於 0 KB 的目標容量。'); return; }
    if (settings.maxWidth && (!Number.isFinite(maxWidth)||maxWidth<1)) { setFormError('請輸入正確的最大寬度。'); return; }
    if (settings.maxHeight && (!Number.isFinite(maxHeight)||maxHeight<1)) { setFormError('請輸入正確的最大高度。'); return; }
    setFormError(''); setShredded(false); setBusy(true); setResults([]); setProgress({done:0,total:list.length,name:list[0].file.name});
    if (settings.notifyOnDone) ensureNotifyPermission();
    const completed = list === items ? [] : results.filter(r=>r.output);
    for(let i=0;i<list.length;i++) {
      const item=list[i]; setProgress({done:i,total:list.length,name:item.file.name});
      try {
        if(item.error) throw new Error(item.error);
        const output=await processPhoto(item.file,{...settings,targetBytes:targetKB*1024,maxWidth:maxWidth||0,maxHeight:maxHeight||0},formats);
        output.url=URL.createObjectURL(output.blob); urls.current.push(output.url);
        completed.push({...item,output});
      } catch(e) { completed.push({...item,error:e.message||'這張照片目前無法處理。'}); }
      setResults([...completed]); setProgress({done:i+1,total:list.length,name:item.file.name});
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    const successful=completed.filter(r=>r.output);
    if(successful.length) setHistory(prev=>[{id:crypto.randomUUID(),date:new Date().toISOString(),count:successful.length,before:successful.reduce((n,r)=>n+r.file.size,0),after:successful.reduce((n,r)=>n+r.output.blob.size,0),settings:{...settings}},...prev].slice(0,50));
    setBusy(false);
    if (settings.notifyOnDone) notifyReady('照片工具箱處理完成', `${successful.length} 張照片已完成，回來下載吧。`);
  }
  function shredOriginals() {
    const count = items.length;
    items.forEach(item => { const idx = urls.current.indexOf(item.url); if (idx > -1) urls.current.splice(idx, 1); URL.revokeObjectURL(item.url); });
    setItems([]); setShreddedCount(count); setShredded(true);
  }
  function applyPreset(settings) { setSettings(s => ({...initial, notifyOnDone: s.notifyOnDone, ...settings})); }
  function savePreset(name) { setPresets(prev => [{id:crypto.randomUUID(), name, settings:{...settings}}, ...prev].slice(0,50)); }
  function deletePreset(id) { setPresets(prev => prev.filter(p => p.id !== id)); }
  const failures=results.filter(r=>!r.output);
  const total=items.reduce((n,r)=>n+r.file.size,0);
  return <div className="min-h-screen bg-[#F7F3EA] text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100"><div className="mx-auto min-h-screen max-w-2xl md:max-w-4xl px-5 pb-28 pt-[max(28px,env(safe-area-inset-top))] sm:px-8">
    <input ref={picker} type="file" accept="image/*,.heic,.heif" multiple className="hidden" onChange={e=>{addFiles(e.target.files);e.target.value='';}}/>
    <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={e=>{addFiles(e.target.files);e.target.value='';}}/>
    {tab==='home' && <div className="space-y-8"><header className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-800 ring-1 ring-emerald-300/60"><span className="font-serif text-[15px] font-bold text-emerald-300">圖</span></div><div className="leading-tight"><span className="block font-serif text-lg font-bold tracking-tight">照片工具箱</span><span className="block text-[10px] tracking-[0.2em] text-emerald-700">有點意思 出品</span></div></div>{online ? <span className="flex items-center gap-1 text-xs font-medium text-emerald-800 dark:text-emerald-300"><LockKeyhole size={13}/> 本機處理</span> : <span className="flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400"><WifiOff size={13}/> 離線中 · 仍可處理</span>}</header><div className="pt-5"><p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">給照片更多空間</p><h1 className="mt-3 text-[38px] font-bold leading-[1.14] tracking-tight sm:text-5xl">照片容量太大？<br/>輕鬆縮小，<span className="text-emerald-800 dark:text-emerald-300">保留精彩。</span></h1><p className="mt-5 max-w-sm text-[15px] leading-7 text-zinc-500 dark:text-zinc-400">自動找到適合的大小與畫質。照片只在這台裝置上處理、不上傳，原圖始終保留。</p><button type="button" onClick={()=>picker.current?.click()} className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-800 py-4 text-base font-semibold text-emerald-100 shadow-lg shadow-emerald-900/20 transition-transform active:scale-[.98]"><ImagePlus size={21}/> 選擇照片</button><button type="button" onClick={()=>camera.current?.click()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-medium text-zinc-700 shadow-sm dark:bg-zinc-900 dark:text-zinc-200"><Camera size={18}/> 使用相機</button></div><section><h2 className="mb-3 text-lg font-semibold">你想怎麼處理？</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[['smart','智慧最佳化','自動平衡畫質與容量'],['target','指定檔案大小','符合上傳容量限制'],['resize','修改照片尺寸','依寬度等比縮放'],['lossless','真正無損','完整保留原始檔']].map(([mode,title,sub])=><button type="button" key={mode} onClick={()=>chooseMode(mode)} className="min-h-[112px] rounded-[22px] bg-white p-4 text-left shadow-sm transition-transform active:scale-[.98] dark:bg-zinc-900"><div className="mb-3 flex items-center justify-between"><HardDriveDownload size={20} className="text-emerald-800 dark:text-emerald-300"/><ChevronRight size={16} className="text-zinc-400"/></div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-zinc-500">{sub}</p></button>)}</div></section>
<section className="grid gap-3 md:grid-cols-2"><button type="button" onClick={()=>setGridOpen(true)} className="flex w-full items-center gap-3 rounded-[22px] bg-white p-5 text-left shadow-sm transition-transform active:scale-[.99] dark:bg-zinc-900"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-800 text-emerald-300"><Grid3x3 size={22}/></div><div className="flex-1"><p className="text-base font-semibold">九宮格切圖</p><p className="mt-1 text-xs text-zinc-500">一張照片切成 IG 九宮格或全景輪播</p></div><ChevronRight size={18} className="text-zinc-400"/></button><button type="button" onClick={()=>setLineOpen(true)} className="flex w-full items-center gap-3 rounded-[22px] bg-emerald-800 p-5 text-left text-white shadow-lg shadow-emerald-900/10 transition-transform active:scale-[.99]"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Sticker size={22}/></div><div className="flex-1"><p className="text-base font-semibold">LINE 貼圖一鍵輸出</p><p className="mt-1 text-xs text-emerald-100">選類型 → 選照片 → 自動轉成符合規格的 PNG</p></div><ChevronRight size={18} className="text-emerald-200"/></button></section>
<HistoryPanel history={history} onReuse={saved=>{setSettings({...initial,...saved});setTab('photos');picker.current?.click();}}/></div>}
    {tab==='photos' && <div className="space-y-5"><div><p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">工作區</p><h1 className="mt-1 text-3xl font-bold tracking-tight">照片處理</h1></div>{items.length?<PhotoList items={items} busy={busy} onAdd={()=>picker.current?.click()} onRemove={id=>{setItems(p=>p.filter(i=>i.id!==id));}}/>:<div className="rounded-[24px] bg-white p-7 text-center dark:bg-zinc-900"><ImagePlus size={32} className="mx-auto text-emerald-700"/><h2 className="mt-3 font-semibold">還沒選擇照片</h2><p className="mt-2 text-sm text-zinc-500">可一次選取多張照片，逐張在本機處理。</p><button type="button" onClick={()=>picker.current?.click()} className="mt-5 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white">選擇照片</button></div>}{items.length>0 && <><QuickPresets onApply={applyPreset}/><Presets presets={presets} onSave={savePreset} onApply={applyPreset} onDelete={deletePreset}/><OptionsPanel settings={settings} onChange={setSettings} formats={formats}/>{formError && <p role="alert" className="text-sm text-rose-700">{formError}</p>}<button type="button" disabled={busy} onClick={()=>runBatch()} className="w-full rounded-2xl bg-emerald-800 py-4 text-base font-semibold text-white disabled:opacity-60">{busy?'正在處理…':`開始處理 ${items.length} 張照片`}</button>{busy && <div role="status" className="rounded-2xl bg-white p-4 text-sm dark:bg-zinc-900"><div className="flex justify-between"><span>正在處理 {progress.done} / {progress.total}</span><span>{Math.round(progress.done/progress.total*100)}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100"><div className="h-full bg-emerald-700 transition-all" style={{width:`${progress.done/progress.total*100}%`}}/></div><p className="mt-2 truncate text-xs text-zinc-500">{progress.name}</p></div>}</>}{results.length>0 && !busy && <Results results={results} failures={failures} onRetry={()=>runBatch(failures)} onShred={shredOriginals} shredded={shredded} shredCount={shredded?shreddedCount:items.length}/>}</div>}
    {tab==='analysis' && <div className="space-y-5"><div><h1 className="text-3xl font-bold tracking-tight">空間分析</h1><p className="mt-2 text-sm leading-6 text-zinc-500">只分析你選取的照片；為了保護隱私，App 不會自行掃描整個相簿。</p></div>{items.length===0?<button type="button" onClick={()=>picker.current?.click()} className="w-full rounded-2xl bg-emerald-800 py-4 font-semibold text-white">選擇照片開始分析</button>:<><div className="grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white p-5 dark:bg-zinc-900"><p className="text-sm text-zinc-500">照片數量</p><p className="mt-2 text-3xl font-bold">{items.length}</p></div><div className="rounded-2xl bg-white p-5 dark:bg-zinc-900"><p className="text-sm text-zinc-500">總容量</p><p className="mt-2 text-3xl font-bold">{formatBytes(total)}</p></div><div className="rounded-2xl bg-white p-5 dark:bg-zinc-900"><p className="text-sm text-zinc-500">平均大小</p><p className="mt-2 text-2xl font-bold">{formatBytes(total/items.length)}</p></div><div className="rounded-2xl bg-white p-5 dark:bg-zinc-900"><p className="text-sm text-zinc-500">大於 5 MB / 10 MB</p><p className="mt-2 text-2xl font-bold">{items.filter(i=>i.file.size>5*1048576).length} / {items.filter(i=>i.file.size>10*1048576).length}</p></div></div><h2 className="font-semibold">最大照片</h2><div className="space-y-2">{[...items].sort((a,b)=>b.file.size-a.file.size).map(i=><div key={i.id} className="flex justify-between gap-3 rounded-xl bg-white p-4 text-sm dark:bg-zinc-900"><span className="truncate">{i.file.name}</span><span className="shrink-0 font-semibold">{formatBytes(i.file.size)}</span></div>)}</div><button type="button" onClick={()=>setTab('photos')} className="w-full rounded-2xl bg-emerald-800 py-4 font-semibold text-white">最佳化這些照片</button></>}</div>}
    {tab==='settings' && <SettingsPanel defaults={settings} onDefaults={setSettings} theme={theme} onTheme={setTheme}/>}
  </div><TabBar tab={tab} onChange={setTab}/><LineStickerFlow open={lineOpen} onClose={()=>setLineOpen(false)}/><GridSlicer open={gridOpen} onClose={()=>setGridOpen(false)}/></div>;
}