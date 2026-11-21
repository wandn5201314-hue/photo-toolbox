import React, { useState } from 'react';
import { Bookmark, Plus, Trash2, Check } from 'lucide-react';
import { formatName } from './imageService';

const modeLabel = { smart: '智慧最佳化', target: '指定大小', resize: '修改尺寸', lossless: '無損' };

function describe(s) {
  const parts = [modeLabel[s.mode] || s.mode];
  if (s.mode === 'target') parts.push(Number(s.targetKB) >= 1024 ? `${Math.round(s.targetKB / 1024)} MB` : `${s.targetKB} KB`);
  if (s.maxWidth || s.maxHeight) parts.push(`${s.maxWidth || '–'}×${s.maxHeight || '–'} px`);
  if (s.format && s.format !== 'auto') parts.push(formatName(s.format));
  if (s.mode === 'smart' && s.quality && s.quality !== 'auto') parts.push(s.quality === 'highest' ? '最高畫質' : '小檔案');
  return parts.join(' · ');
}

export default function Presets({ presets, onSave, onApply, onDelete }) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');

  function submit() {
    const n = name.trim();
    if (!n) return;
    onSave(n);
    setName('');
    setNaming(false);
  }

  return (
    <section className="rounded-[24px] bg-white dark:bg-zinc-900 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold"><Bookmark size={18} className="text-emerald-800 dark:text-emerald-300" /> 常用設定</h2>
        <button type="button" onClick={() => setNaming(n => !n)} className="flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1.5 text-xs font-medium"><Plus size={14} /> 儲存目前</button>
      </div>
      {naming && (
        <div className="mt-3 flex gap-2">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="例如：社交媒體專用" className="flex-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500" autoFocus onKeyDown={e => { if (e.key === 'Enter') submit(); }} />
          <button type="button" onClick={submit} className="flex items-center gap-1 rounded-xl bg-emerald-800 px-3 py-2.5 text-sm font-semibold text-white"><Check size={15} /> 儲存</button>
        </div>
      )}
      {presets.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-zinc-500">還沒有儲存的設定。調整好處理方式後，點「儲存目前」即可建立常用設定，下次直接套用。</p>
      ) : (
        <div className="mt-3 space-y-2">
          {presets.map(p => (
            <div key={p.id} className="flex items-center gap-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-2.5">
              <button type="button" onClick={() => onApply(p.settings)} className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium">{p.name}</span>
                <span className="block truncate text-[11px] text-zinc-500">{describe(p.settings)}</span>
              </button>
              <button type="button" onClick={() => onDelete(p.id)} className="shrink-0 rounded-lg p-2 text-zinc-400 hover:text-rose-600" aria-label="刪除預設"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}