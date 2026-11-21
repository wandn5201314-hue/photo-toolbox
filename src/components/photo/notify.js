// 瀏覽器/裝置通知輔助。處理完成時於本機提醒使用者回 App 下載。
// 桌機與 Android 瀏覽器可直接使用；iOS 需先將 App 加到主畫面才會收到通知。
export function notifySupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notifyPermission() {
  return notifySupported() ? Notification.permission : 'unsupported';
}

export async function ensureNotifyPermission() {
  if (!notifySupported()) return 'unsupported';
  if (Notification.permission === 'default') {
    try { await Notification.requestPermission(); } catch (_) { /* 忽略 */ }
  }
  return Notification.permission;
}

export function notifyReady(title, body) {
  if (!notifySupported() || Notification.permission !== 'granted') return;
  try {
    const n = new Notification(title, { body });
    setTimeout(() => n.close(), 10000);
    if (navigator.vibrate) navigator.vibrate(120);
  } catch (_) { /* 忽略 */ }
}