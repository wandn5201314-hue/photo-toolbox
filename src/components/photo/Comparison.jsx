import React, { useRef, useState } from 'react';
import { Image } from '@/components/ui/image';
import { MoveHorizontal, Columns2, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { formatBytes } from './imageService';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export default function Comparison({ original, output, name, originalInfo, outputInfo }) {
  const [view, setView] = useState('slider'); // slider | side
  const [split, setSplit] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(null);

  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const onPointerDown = e => {
    if (zoom === 1) return;
    dragging.current = { id: e.pointerId, x: e.clientX - pan.x, y: e.clientY - pan.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = e => {
    if (!dragging.current || dragging.current.id !== e.pointerId) return;
    setPan({ x: e.clientX - dragging.current.x, y: e.clientY - dragging.current.y });
  };
  const onPointerUp = e => {
    if (dragging.current?.id === e.pointerId) dragging.current = null;
  };

  const transform = { transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` };
  const labelCls = 'pointer-events-none absolute bottom-2.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md';

  return (
    <div className="select-none">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
          {[['slider', MoveHorizontal, '滑動比較'], ['side', Columns2, '並排比較']].map(([v, Icon, t]) => (
            <button type="button" key={v} onClick={() => setView(v)} aria-pressed={view === v}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${view === v ? 'bg-emerald-800 text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}`}>
              <Icon size={14} /> {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setZoom(z => clamp(z / 1.5, 1, 8))} disabled={zoom <= 1} aria-label="縮小"
            className="rounded-lg bg-zinc-100 p-2 text-zinc-600 disabled:opacity-40 dark:bg-zinc-800 dark:text-zinc-300"><ZoomOut size={15} /></button>
          <span className="w-10 text-center text-xs font-medium tabular-nums text-zinc-500">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom(z => clamp(z * 1.5, 1, 8))} disabled={zoom >= 8} aria-label="放大"
            className="rounded-lg bg-zinc-100 p-2 text-zinc-600 disabled:opacity-40 dark:bg-zinc-800 dark:text-zinc-300"><ZoomIn size={15} /></button>
          {zoom !== 1 && <button type="button" onClick={resetView} aria-label="重設位置"
            className="rounded-lg bg-zinc-100 p-2 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"><Maximize2 size={15} /></button>}
        </div>
      </div>

      {view === 'slider' ? (
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800"
          style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
          <div className="absolute inset-0 overflow-hidden"><Image src={output} alt={`${name} 處理後`} className="h-full w-full object-contain" style={transform} /></div>
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
            <Image src={original} alt={`${name} 原始照片`} className="h-full w-full object-contain" style={transform} />
          </div>
          <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,.35)]" style={{ left: `${split}%` }}>
            <span className="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-zinc-700 shadow-md">
              <MoveHorizontal size={15} />
            </span>
          </div>
          <span className={`${labelCls} left-3 bg-black/55`}>原始{originalInfo ? ` · ${formatBytes(originalInfo.size)}` : ''}</span>
          <span className={`${labelCls} right-3 bg-emerald-700/80`}>輸出{outputInfo ? ` · ${formatBytes(outputInfo.size)}` : ''}</span>
          {zoom === 1 && <input aria-label="拖曳滑動條比較原圖與輸出" type="range" min="0" max="100" value={split}
            onChange={e => setSplit(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {[['原始', original, originalInfo], ['輸出', output, outputInfo]].map(([label, src, info]) => (
            <figure key={label} className="relative overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800"
              style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
              <Image src={src} alt={`${name} ${label}`} className="aspect-[3/4] w-full object-contain" style={transform} />
              <figcaption className={`${labelCls} left-2.5 ${label === '輸出' ? 'bg-emerald-700/80' : 'bg-black/55'}`}>
                {label}{info ? ` · ${formatBytes(info.size)}` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <p className="mt-2.5 text-center text-xs text-zinc-500">{zoom > 1 ? '拖曳圖片可平移查看細節' : view === 'slider' ? '拖曳中間把手，左右滑動比較畫質差異' : '並排檢視原始與輸出畫質'}</p>
    </div>
  );
}