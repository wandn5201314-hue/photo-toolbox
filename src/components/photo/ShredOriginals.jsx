import React, { useState } from 'react';
import { Trash2, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function ShredOriginals({ onShred, shredded, count }) {
  const [confirming, setConfirming] = useState(false);

  if (shredded) {
    return (
      <div className="rounded-[24px] bg-zinc-900 p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-800"><ShieldCheck size={20}/></div>
          <div>
            <p className="text-sm font-semibold">原圖已從本機粉碎</p>
            <p className="mt-0.5 text-xs text-zinc-400">{count} 張原始照片的暫存與記憶體已清除</p>
          </div>
        </div>
      </div>
    );
  }

  if (confirming) {
    return (
      <div className="rounded-[24px] bg-rose-50 p-5 dark:bg-rose-950/40">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-rose-700"/>
          <div className="flex-1">
            <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">確認粉碎原圖？</p>
            <p className="mt-1 text-xs leading-relaxed text-rose-800 dark:text-rose-300">將從 App 記憶體與暫存中清除 {count} 張原始照片（含 Metadata、GPS），此動作無法復原。輸出的壓縮檔不受影響，仍可下載。</p>
            <p className="mt-2 text-xs text-rose-700/80 dark:text-rose-400/80">註：App 不會直接刪除相簿中的原始檔案，需由你自行至相簿刪除。</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setConfirming(false)} className="flex-1 rounded-xl bg-white py-3 text-sm font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">取消</button>
              <button type="button" onClick={onShred} className="flex flex-[1.5] items-center justify-center gap-2 rounded-xl bg-rose-700 py-3 text-sm font-semibold text-white"><Trash2 size={16}/> 確認粉碎</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setConfirming(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-medium text-rose-700 shadow-sm dark:bg-zinc-900 dark:text-rose-400">
      <Trash2 size={17}/> 一鍵粉碎原圖
    </button>
  );
}