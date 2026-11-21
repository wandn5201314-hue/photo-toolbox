import React from 'react';
import { Type, Calendar, Hash, FileText, Eye } from 'lucide-react';

const field = 'w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500';
const chip = (on) => on ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-500' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300';

export default function BatchRename({ pattern, onChange, previewNames }) {
  const set = (k, v) => onChange(p => ({ ...p, [k]: v }));
  const on = pattern.enabled;
  return (
    <section className="rounded-[24px] bg-white dark:bg-zinc-900 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold"><Type size={18} className="text-emerald-800 dark:text-emerald-300" /> 批次重新命名</h2>
        <button type="button" onClick={() => set('enabled', !on)} className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-emerald-700' : 'bg-zinc-300'}`} aria-pressed={on} aria-label="開啟批次重新命名">
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </div>
      {on && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-zinc-500">前綴
              <input value={pattern.prefix} onChange={e => set('prefix', e.target.value)} placeholder="例：旅行" className={`${field} mt-1.5`} />
            </label>
            <label className="text-xs font-medium text-zinc-500">後綴
              <input value={pattern.suffix} onChange={e => set('suffix', e.target.value)} placeholder="選填" className={`${field} mt-1.5`} />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => set('addDate', !pattern.addDate)} className={`rounded-lg px-3 py-2 text-xs font-medium ${chip(pattern.addDate)}`}><Calendar size={13} className="mr-1 inline" />日期</button>
            <button type="button" onClick={() => set('keepOriginal', !pattern.keepOriginal)} className={`rounded-lg px-3 py-2 text-xs font-medium ${chip(pattern.keepOriginal)}`}><FileText size={13} className="mr-1 inline" />保留原檔名</button>
            <button type="button" onClick={() => set('addSequence', !pattern.addSequence)} className={`rounded-lg px-3 py-2 text-xs font-medium ${chip(pattern.addSequence)}`}><Hash size={13} className="mr-1 inline" />流水號</button>
          </div>
          {pattern.addDate && (
            <label className="block text-xs font-medium text-zinc-500">日期格式
              <select value={pattern.dateFormat} onChange={e => set('dateFormat', e.target.value)} className={`${field} mt-1.5`}>
                <option value="YYYYMMDD">20260928</option>
                <option value="YYYY-MM-DD">2026-09-28</option>
              </select>
            </label>
          )}
          {pattern.addSequence && (
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-zinc-500">起始編號
                <input type="number" min="0" value={pattern.sequenceStart} onChange={e => set('sequenceStart', e.target.value)} className={`${field} mt-1.5`} />
              </label>
              <label className="text-xs font-medium text-zinc-500">位數
                <select value={pattern.sequencePad} onChange={e => set('sequencePad', Number(e.target.value))} className={`${field} mt-1.5`}>
                  <option value={2}>2 位</option>
                  <option value={3}>3 位</option>
                  <option value={4}>4 位</option>
                </select>
              </label>
            </div>
          )}
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-3">
            <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-zinc-500"><Eye size={13} /> 預覽檔名</p>
            <div className="space-y-1">{previewNames.map((n, i) => <p key={i} className="truncate font-mono text-xs text-zinc-700 dark:text-zinc-200">{n}</p>)}</div>
          </div>
        </div>
      )}
    </section>
  );
}