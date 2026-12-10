const key = 'sarart-street-preview-opened';
const artwork = new URL('./street-scan.svg', import.meta.url);
let seen = false;
try { seen = localStorage.getItem(key) === '1'; } catch {}

export function showFirstVisitScan(container) {
  if (seen || container.querySelector('.first-visit-scan')) return;
  const scan = document.createElement('img');
  scan.className = 'first-visit-scan';
  scan.alt = '';
  scan.src = artwork.href;
  scan.width = 320;
  scan.height = 160;
  container.prepend(scan);
}

export function finishFirstVisit() {
  if (seen) return;
  seen = true;
  document.querySelectorAll('.first-visit-scan').forEach(scan => scan.remove());
  try { localStorage.setItem(key, '1'); } catch {}
}
