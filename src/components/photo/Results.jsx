import React, { useState } from 'react';
import { Download, Share2, ChevronDown, ChevronUp, Package } from 'lucide-react';
import { Image } from '@/components/ui/image';
import Comparison from './Comparison';
import ShredOriginals from './ShredOriginals';
import { downloadBlob, formatBytes, formatName, outputName, buildCustomName, defaultRenamePattern, zipBlobs } from './imageService';
import BatchRename from './BatchRename';
export default function Results({ results, failures, onRetry, onShred, shredded, shredCount }) {
  const [detail,setDetail] = useState(null);
  const [pattern,setPattern] = useState(defaultRenamePattern);
  const success = results.filter(r=>r.output);
  const originalSize = success.reduce((n,r)=>n+r.file.size,0), newSize = success.reduce((n,r)=>n+r.output.blob.size,0);
  const nameFor = (r,i) => pattern.enabled ? buildCustomName(pattern, i, r.file, r.output.mime, r.output.original) : outputName(r.file, r.output.mime, r.output.original);
  async function downloadZip() {
    const files = success.map((r, i) => ({ name: nameFor(r, i), blob: r.output.blob }));
    const zip = await zipBlobs(files);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(zip, `照片工具箱_${success.length}張_${stamp}.zip`);
  }
  async function shareAll() {
    const files = success.map((r, i) => new File([r.output.blob], nameFor(r, i), { type: r.output.mime }));
    if (navigator.canShare?.({ files }) && files.length <= 50) {
      try { await navigator.share({ files, title: '照片工具箱' }); return; } catch (_) { /* user cancelled */ }
    }
    await downloadZip();
  }
  async function share(result, index) {
    const file = new File([result.output.blob],nameFor(result,index),{type:result.output.mime});
    if (navigator.canShare?.({files:[file]})) await navigator.share({files:[file]});
    else downloadBlob(result.output.blob,file.name);
  }
  return <section className="space-y-4"><div className="rounded-[24px] bg-emerald-900 p-5 text-white"><p className="text-sm text-emerald-100">處理完成 · {success.length} 張{failures.length ? ` · ${failures.length} 張失敗` : ''}</p><div className="mt-3 flex items-end gap-3"><strong className="text-4xl tracking-tight">{formatBytes(Math.max(0,originalSize-newSize))}</strong><span className="pb-1 text-sm text-emerald-100">節省 {originalSize ? Math.max(0,(1-newSize/originalSize)*100).toFixed(1) : 0}%</span></div><p className="mt-2 text-sm text-emerald-100">{formatBytes(originalSize)} → {formatBytes(newSize)}</p><button type="button" onClick={shareAll} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-semibold text-emerald-900 active:scale-[.98]"><Share2 size={16}/> 一鍵儲存全部（{success.length} 張）</button><button type="button" onClick={downloadZip} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-100 py-3 text-sm font-semibold text-emerald-900 active:scale-[.98]"><Package size={16}/> 下載為 ZIP</button></div>
    <BatchRename pattern={pattern} onChange={setPattern} previewNames={success.slice(0,3).map((r,i)=>nameFor(r,i))}/>
    {success.map((r,i)=><article key={r.id} className="rounded-[24px] bg-white dark:bg-zinc-900 p-4 shadow-sm"><div className="mb-1 flex items-center gap-3"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{r.file.name}</span><span className="text-xs text-zinc-500">{formatBytes(r.file.size)} → {formatBytes(r.output.blob.size)} · {r.output.width} × {r.output.height} · {formatName(r.output.mime)}</span></span></div><div className="mt-3">{shredded ? <div className="relative overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800"><Image src={r.output.url} alt={r.file.name} className="aspect-[4/3] w-full object-contain"/><span className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-zinc-900/70 px-2.5 py-1 text-[11px] font-medium text-white">原圖已粉碎</span><span className="pointer-events-none absolute bottom-2.5 right-3 rounded-full bg-emerald-700/80 px-2.5 py-1 text-[11px] font-medium text-white">輸出 · {formatBytes(r.output.blob.size)}</span></div> : <Comparison original={r.url} output={r.output.url} name={r.file.name} originalInfo={{size:r.file.size,width:r.width,height:r.height}} outputInfo={{size:r.output.blob.size,width:r.output.width,height:r.output.height}}/>}</div><button type="button" onClick={()=>setDetail(detail===r.id?null:r.id)} className="mt-3 flex items-center gap-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">{detail===r.id?<><ChevronUp size={14}/> 收起詳細資訊</>:<><ChevronDown size={14}/> 顯示詳細資訊</>}</button>{detail===r.id && <p className="mt-2 text-xs leading-relaxed text-zinc-500">{shredded ? '原始照片已從本機粉碎清除。' : <>原始 {r.width} × {r.height} · {formatBytes(r.file.size)}<br/>輸出 {r.output.width} × {r.output.height} · {formatBytes(r.output.blob.size)}<br/></>}{r.output.note}</p>}<div className="mt-4 flex gap-2"><button type="button" onClick={()=>downloadBlob(r.output.blob,nameFor(r,i))} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 py-3 text-sm font-semibold text-white"><Download size={16}/> 儲存檔案</button><button type="button" onClick={()=>share(r,i).catch(()=>{})} className="flex items-center justify-center gap-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm font-medium"><Share2 size={16}/> 分享</button></div></article>)}
    <ShredOriginals onShred={onShred} shredded={shredded} count={shredCount}/>
    {failures.length>0 && <div className="rounded-2xl bg-rose-50 p-4"><p className="font-medium text-rose-900">{failures.length} 張照片無法處理</p>{failures.map(r=><p key={r.id} className="mt-2 break-all text-xs text-rose-800">{r.file.name}：{r.error}</p>)}<button type="button" onClick={onRetry} className="mt-3 rounded-xl bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-medium text-rose-800">重試失敗照片</button></div>}
    <p className="text-center text-xs text-zinc-500">{shredded ? '原圖已從本機粉碎；輸出檔僅暫存於此頁，離開前請儲存。' : '輸出只暫存於此頁；離開前請儲存。原圖不會被覆蓋或刪除。'}</p>
  </section>;
}