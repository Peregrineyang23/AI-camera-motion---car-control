// Only the names below can be sent. Never forward the document URL or its title.
(() => {
  'use strict';
  if (window.top !== window.self) return;
  const pages = new Map([
    ['/', 'home'], ['/anchor17/', 'anchor17'],
    ['/spatial-camera/', 'camera'], ['/spatial-camera/studio.html', 'camera-studio'],
    ['/nyc-4dgs-preview/local-study/nyc-review-studio/', 'nyc'],
    ['/realityview-live/', 'reality'], ['/realityview-live/fifth-avenue/', 'replay'],
    ['/aios-pets/', 'pets'], ['/aios-pets/studio.html', 'pets-studio']
  ]);
  const cards = new Map([
    ['anchor17', 'open-anchor17'], ['camera-project', 'open-camera'], ['nyc', 'open-nyc'],
    ['reality-project', 'open-replay'], ['pets-project', 'open-pets']
  ]);
  const page = pages.get(location.pathname.replace(/\/index\.html$/, '/'));
  if (!page) return;
  const key = 'sarart.analytics.v1';
  const lifetime = 90 * 86400000;
  let unavailable = false;
  let counted = false;
  const privateMode = () => navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => v === '1' || v === 'yes');

  function current() {
    try {
      const value = localStorage.getItem(key);
      if (!value || value === 'off') return null;
      const [id, expires, ...extra] = value.split('.');
      const remaining = Number(expires) - Date.now();
      if (!privateMode() && !extra.length && /^[a-f0-9]{16}$/.test(id) &&
          remaining > 0 && remaining <= lifetime) return id;
      localStorage.removeItem(key);
    } catch { unavailable = true; }
    return null;
  }

  function save(allow) {
    try {
      if (!allow || privateMode()) {
        localStorage.removeItem(key);
        localStorage.setItem(key, 'off');
      } else if (!current()) {
        const bytes = crypto.getRandomValues(new Uint8Array(8));
        const id = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
        localStorage.setItem(key, id + '.' + (Date.now() + lifetime));
      }
      unavailable = false;
    } catch { unavailable = true; }
  }

  const request = { mode:'same-origin', credentials:'omit', referrerPolicy:'no-referrer',
    cache:'no-store', redirect:'error', keepalive:true };
  let endpoint;
  async function send(action) {
    if (location.origin !== 'https://sarart.top' || privateMode()) return;
    const id = current();
    if (!id || unavailable) return;
    try {
      // A static fallback can still serve this page during a deployment.
      // Only a site that advertises the collector can receive the random ID.
      const nav = performance.getEntriesByType('navigation')[0];
      if (!nav?.serverTiming?.some(e => e.name === 'sarart' && e.description === 'visits1')) {
        endpoint ??= fetch('/visit', {...request, method:'HEAD'})
          .then(r => r.status === 204 && r.headers.get('X-Sarart-Visit') === '1');
        if (!(await endpoint)) return;
      }
      if (current() !== id || privateMode() || unavailable) return;
      await fetch('/visit', {...request, method:'POST',
        headers:{'X-Visit-Id': id, 'X-Visit-Action': action}});
    } catch { endpoint = undefined; }
  }

  function visit() {
    if (counted || document.visibilityState !== 'visible' || document.prerendering || !current()) return;
    counted = true;
    void send(page);
  }
  document.addEventListener('visibilitychange', visit);
  window.addEventListener('pageshow', e => {
    if (e.persisted) counted = false;
    visit();
  });
  visit();
  if (page !== 'home') return;

  const list = document.getElementById('work');
  function opened(event) {
    if (!event.isTrusted || event.defaultPrevented ||
        (event.type === 'auxclick' && event.button !== 1)) return;
    const action = cards.get(event.target.closest('a.project')?.id);
    if (action) void send(action);
  }
  list.addEventListener('click', opened);
  list.addEventListener('auxclick', opened);

  const open = document.getElementById('privacy');
  const dialog = document.getElementById('privacy-panel');
  const state = document.getElementById('privacy-state');
  const yes = document.getElementById('visit-on');
  const no = document.getElementById('visit-off');
  function update() {
    const on = !!current() && !unavailable;
    const label = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
    const mode = on ? label('On', '已开启') : label('Off', '未开启');
    open.textContent = label('Privacy & analytics', '隐私与统计') + ' · ' + mode;
    open.classList.toggle('opted-in', on);
    yes.disabled = privateMode() || unavailable;
    no.textContent = on ? label('Withdraw consent', '撤回同意') : label('Keep off', '保持关闭');
    state.textContent = privateMode()
      ? label('Your browser requests no tracking. Analytics are off.', '浏览器已发出拒绝追踪信号，统计已关闭。')
      : unavailable ? label('Browser storage is unavailable. Analytics are off.', '浏览器存储不可用，统计已关闭。')
      : label('Current choice · ', '当前选择 · ') + mode;
  }
  open.addEventListener('click', () => { update(); dialog.showModal(); });
  document.getElementById('visit-close').addEventListener('click', () => dialog.close());
  yes.addEventListener('click', () => {
    save(true); update();
    if (current() && !unavailable) { visit(); dialog.close(); }
  });
  no.addEventListener('click', () => { save(false); update(); dialog.close(); });
  window.addEventListener('storage', e => { if (!e.key || e.key === key) update(); });
  window.addEventListener('pageshow', update);
  new MutationObserver(update).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  open.hidden = false;
  update();
})();
