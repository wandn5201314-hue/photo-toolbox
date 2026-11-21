// 在 iPhone / iPad App（Capacitor）裡，把網頁的「分享檔案」接到 iOS 原生分享面板。
// 這樣程式其他地方照常呼叫 navigator.share 就能存到照片、檔案、AirDrop 或列印。
// 在一般瀏覽器裡不會有任何影響。
const cap = typeof window !== 'undefined' ? window.Capacitor : undefined;

if (cap?.isNativePlatform?.()) {
  const { Filesystem, Share } = cap.Plugins || {};
  if (Filesystem && Share) {
    const toBase64 = (blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    navigator.canShare = (data) => Boolean(data?.files?.length || data?.url || data?.text);
    navigator.share = async (data = {}) => {
      const files = [];
      for (const file of data.files || []) {
        const { uri } = await Filesystem.writeFile({
          path: `share/${Date.now()}-${file.name}`,
          data: await toBase64(file),
          directory: 'CACHE',
          recursive: true,
        });
        files.push(uri);
      }
      try {
        await Share.share({ title: data.title, text: data.text, url: data.url, files: files.length ? files : undefined });
      } catch (e) {
        if (/cancel/i.test(e?.message || '')) {
          const err = new Error('Share canceled');
          err.name = 'AbortError';
          throw err;
        }
        throw e;
      }
    };
  }
}
