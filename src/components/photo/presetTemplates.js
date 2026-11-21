// 內建快速預設集 — 常見壓縮情境的尺寸 / 格式 / 容量設定。
// LINE 貼圖尺寸依 LINE Creators Market 官方製作準則：
//   靜態貼圖 370×320、動態貼圖 320×270（≤300KB）、大貼圖 396×660、全螢幕貼圖 480×480、主圖 240×240、Tab 96×74（皆 PNG）。
export const presetTemplates = [
  { id: 'social', name: '社群媒體用', subtitle: 'IG / FB · 1080×1350', settings: { mode: 'smart', targetKB: 2048, maxWidth: 1080, maxHeight: 1350, quality: 'auto', format: 'auto' } },
  { id: 'client', name: '客戶傳送用', subtitle: '≤ 2 MB · 長邊 2048', settings: { mode: 'target', targetKB: 2048, maxWidth: 2048, maxHeight: '', quality: 'auto', format: 'auto' } },
  { id: 'web', name: '網頁用', subtitle: '寬 1600 · WebP', settings: { mode: 'smart', targetKB: 1024, maxWidth: 1600, maxHeight: '', quality: 'auto', format: 'image/webp' } },
  { id: 'line-static', name: 'LINE 靜態貼圖', subtitle: '370×320 · PNG', settings: { mode: 'resize', targetKB: 1024, maxWidth: 370, maxHeight: 320, quality: 'auto', format: 'image/png' } },
  { id: 'line-anim', name: 'LINE 動態貼圖', subtitle: '320×270 · ≤300KB', settings: { mode: 'resize', targetKB: 300, maxWidth: 320, maxHeight: 270, quality: 'auto', format: 'image/png' } },
  { id: 'line-big', name: 'LINE 大貼圖', subtitle: '396×660 · PNG', settings: { mode: 'resize', targetKB: 1024, maxWidth: 396, maxHeight: 660, quality: 'auto', format: 'image/png' } },
  { id: 'line-full', name: 'LINE 全螢幕貼圖', subtitle: '480×480 · PNG', settings: { mode: 'resize', targetKB: 1024, maxWidth: 480, maxHeight: 480, quality: 'auto', format: 'image/png' } },
  { id: 'line-cover', name: 'LINE 貼圖主圖', subtitle: '240×240 · PNG', settings: { mode: 'resize', targetKB: 1024, maxWidth: 240, maxHeight: 240, quality: 'auto', format: 'image/png' } },
  { id: 'line-tab', name: 'LINE Tab 圖示', subtitle: '96×74 · PNG', settings: { mode: 'resize', targetKB: 512, maxWidth: 96, maxHeight: 74, quality: 'auto', format: 'image/png' } },
];