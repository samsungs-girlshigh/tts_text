/* VoiceReader (선택) — index.html 옆에 두면 인터넷 없이도 앱이 열립니다.
   - 인터넷이 되면 항상 서버의 최신 index.html 을 받습니다 (브라우저 캐시도 건너뜀).
   - 인터넷이 안 될 때만 기기에 저장해 둔 화면을 씁니다.
   - 이 파일이 바뀌면 예전에 저장된 화면을 지우고, 열려 있는 창을 새로 고칩니다.
   index.html 을 고친 뒤에는 아래 이름의 날짜를 바꿔 주세요. */
const CACHE = 'voicereader-2026-12-31b';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.add(new Request('./index.html', { cache: 'no-store' })))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const hadOld = keys.some(k => k !== CACHE);
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
    // 예전에 저장된(잘못된) 화면을 보고 있던 창은 최신 화면으로 다시 엶
    if (hadOld) {
      const wins = await self.clients.matchAll({ type: 'window' });
      wins.forEach(w => { try { w.navigate(w.url); } catch (err) {} });
    }
  })());
});

self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-store', credentials: 'same-origin' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
        return res;
      })
      .catch(() => caches.match('./index.html'))
  );
});
