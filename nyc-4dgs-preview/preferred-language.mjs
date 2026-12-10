const supported = value => {
  if (/^zh(?:-|$)/i.test(value)) return 'zh';
  if (/^en(?:-|$)/i.test(value)) return 'en';
};
export function preferredLanguage() {
  const requested = supported(new URL(location.href).searchParams.get('lang'));
  if (requested) return requested;
  try { return supported(localStorage.getItem('pharos-preview-language')) || 'en'; }
  catch { return 'en'; }
}
