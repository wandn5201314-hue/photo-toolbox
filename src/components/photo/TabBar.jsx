import React from 'react';
import { House, Images, ChartNoAxesColumn, Settings2 } from 'lucide-react';
const tabs = [['home','首頁',House],['photos','照片',Images],['analysis','分析',ChartNoAxesColumn],['settings','設定',Settings2]];
export default function TabBar({ tab, onChange }) {
  return <nav aria-label="主要導覽" className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/70 bg-white/95 dark:bg-zinc-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"><div className="mx-auto flex max-w-2xl md:max-w-4xl">{tabs.map(([value,label,Icon])=><button type="button" key={value} onClick={()=>onChange(value)} className={`flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${tab===value?'text-emerald-800 dark:text-emerald-300':'text-zinc-400'}`}><Icon size={21} strokeWidth={tab===value?2.4:1.8}/>{label}</button>)}</div></nav>;
}