import { useEffect } from 'react';

/**
 * Keeps the screen awake while `active` is true using the Screen Wake Lock API.
 * Re-acquires the lock when the tab becomes visible again (the browser releases
 * it automatically when the tab is hidden). Silently does nothing if the API is
 * unavailable (e.g. insecure context or unsupported browser).
 */
export default function useWakeLock(active) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock = null;
    let released = false;

    async function acquire() {
      try {
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { if (!released) lock = null; });
      } catch (_) { /* user agent refused or not supported */ }
    }
    function release() {
      released = true;
      if (lock && lock.released === false) { try { lock.release(); } catch (_) {} }
      lock = null;
    }
    function onVisibility() {
      if (document.visibilityState === 'visible' && !released) acquire();
    }

    acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      release();
    };
  }, [active]);
}