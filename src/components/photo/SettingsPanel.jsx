import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, FileText, Mail, ChevronRight } from 'lucide-react';
import { APP } from '@/config';

export default function SettingsPanel({ defaults, onDefaults, theme, onTheme }) {
  const navigate = useNavigate();
  const field = 'mt-2 w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-3 py-3 text-base outline-none focus:ring-2 focus:ring-emerald-500';
  const links = [
    [ShieldCheck, '隱私權政策', () => navigate('/privacy')],
    [FileText, '使用條款', () => navigate('/terms')],
    [Mail, APP.supportEmail ? '聯絡我們' : '客服信箱待確認', APP.supportEmail && (() => { window.location.href = `mailto:${APP.supportEmail}?subject=${encodeURIComponent(`${APP.name} 意見回饋`)}`; })],
  ];
  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-bold tracking-tight">設定</h1><p className="mt-1 text-sm text-zinc-500">偏好只儲存在這台裝置</p></div>
      <section className="space-y-4 rounded-[24px] bg-white p-5 dark:bg-zinc-900">
        <h2 className="font-semibold">預設處理方式</h2>
        <label className="block text-sm">畫質偏好<select value={defaults.quality} onChange={(e) => onDefaults((d) => ({ ...d, quality: e.target.value }))} className={field}><option value="auto">自動</option><option value="highest">最高畫質</option><option value="small">小檔案</option></select></label>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block text-sm">最大寬度（px）<input type="number" inputMode="numeric" min="1" placeholder="維持原始尺寸" value={defaults.maxWidth} onChange={(e) => onDefaults((d) => ({ ...d, maxWidth: e.target.value }))} className={field} /></label>
          <label className="block text-sm">最大高度（px）<input type="number" inputMode="numeric" min="1" placeholder="維持原始尺寸" value={defaults.maxHeight} onChange={(e) => onDefaults((d) => ({ ...d, maxHeight: e.target.value }))} className={field} /></label>
          <label className="block text-sm">預設目標大小（KB）<input type="number" inputMode="numeric" min="1" value={defaults.targetKB} onChange={(e) => onDefaults((d) => ({ ...d, targetKB: e.target.value }))} className={field} /></label>
        </div>
      </section>
      <section className="rounded-[24px] bg-white p-5 dark:bg-zinc-900">
        <h2 className="mb-3 font-semibold">外觀</h2>
        <div className="grid grid-cols-3 gap-2">{[['system', '跟隨系統'], ['light', '淺色'], ['dark', '深色']].map(([v, t]) => <button type="button" key={v} onClick={() => onTheme(v)} className={`rounded-xl py-3 text-sm ${theme === v ? 'bg-emerald-800 text-emerald-100' : 'bg-zinc-100 dark:bg-zinc-800'}`}>{t}</button>)}</div>
      </section>
      <section className="rounded-[24px] bg-white p-5 dark:bg-zinc-900">
        <h2 className="font-semibold">隱私與 Metadata</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">照片只在這台裝置上處理，不會上傳。重新編碼時不會複製原圖的 EXIF（含 GPS）。若結果顯示保留原檔，包含真正無損、原檔已達目標或重編碼未縮小等情形，原有位置與拍攝資訊也會保留。</p>
      </section>
      <section className="overflow-hidden rounded-[24px] bg-white dark:bg-zinc-900">
        {links.map(([Icon, label, fn]) => (
          <button type="button" key={label} disabled={!fn} onClick={fn || undefined} className="flex w-full items-center gap-3 border-b border-zinc-100 px-5 py-4 text-left last:border-0 dark:border-zinc-800">
            <Icon size={18} className="text-zinc-500" /><span className="flex-1 text-sm">{label}</span>{fn && <ChevronRight size={16} className="text-zinc-300" />}
          </button>
        ))}
      </section>
      <p className="text-center text-xs text-zinc-400">{APP.name} v{APP.version} · yiys.tw</p>
    </div>
  );
}
