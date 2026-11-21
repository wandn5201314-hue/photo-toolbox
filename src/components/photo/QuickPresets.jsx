import React from 'react';
import { Zap } from 'lucide-react';
import { presetTemplates } from './presetTemplates';

export default function QuickPresets({ onApply }) {
  return (
    <section className="rounded-[24px] bg-white dark:bg-zinc-900 p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-base font-semibold"><Zap size={18} className="text-emerald-800 dark:text-emerald-300" /> 快速預設集</h2>
      <p className="mt-1 text-xs text-zinc-500">一鍵套用常見情境的尺寸與格式。</p>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {presetTemplates.map(t => (
          <button key={t.id} type="button" onClick={() => onApply(t.settings)} className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 p-3 text-left transition-transform active:scale-[.98]">
            <span className="block text-sm font-medium">{t.name}</span>
            <span className="mt-0.5 block text-[11px] text-zinc-500">{t.subtitle}</span>
          </button>
        ))}
      </div>
    </section>
  );
}