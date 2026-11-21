import React from 'react';
import { Image } from '@/components/ui/image';
import { X, ImagePlus } from 'lucide-react';
import { formatBytes, formatName } from './imageService';
export default function PhotoList({ items, onRemove, onAdd, busy }) {
  return <div className="space-y-3">
    <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">已選照片 <span className="text-emerald-700">{items.length}</span></h2><p className="text-sm text-zinc-500">總容量 {formatBytes(items.reduce((n,i)=>n+i.file.size,0))}</p></div><button type="button" onClick={onAdd} disabled={busy} className="flex items-center gap-1.5 rounded-full bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-medium shadow-sm disabled:opacity-50"><ImagePlus size={17}/> 加入</button></div>
    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">{items.map(item => <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-white dark:bg-zinc-900 p-2.5 shadow-sm"><Image src={item.url} alt={item.file.name} className="h-14 w-14 shrink-0 rounded-xl object-cover"/><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{item.file.name}</p><p className="mt-0.5 text-xs text-zinc-500">{item.width ? `${item.width} × ${item.height}` : item.error || '分析中…'} · {formatName(item.file.type)} · {formatBytes(item.file.size)}</p></div><button type="button" disabled={busy} onClick={() => onRemove(item.id)} aria-label={`移除 ${item.file.name}`} className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 disabled:opacity-40"><X size={17}/></button></div>)}</div>
  </div>;
}