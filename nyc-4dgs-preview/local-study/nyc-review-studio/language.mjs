import translations from './english.mjs';

import {preferredLanguage} from '../../preferred-language.mjs';
export let english = preferredLanguage() === 'en';
export const tr = value => english ? translations[value] ?? value : value;
const entries = [];
const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  const key = node.data.trim();
  if (translations[key]) entries.push({node, key, original:node.data});
}
const attributes = [];
for (const element of document.querySelectorAll('[aria-label],[title],[placeholder],[alt]')) {
  for (const attr of ['aria-label','title','placeholder','alt']) {
    const key = element.getAttribute(attr);
    if (translations[key]) attributes.push({element,attr,key});
  }
}
function apply() {
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  for(const link of document.querySelectorAll('a.brand, a.ph-home')){
    link.href = '../../../?lang=' + (english ? 'en' : 'zh');
  }
  document.title = tr('第五大道 · Pharos 场景实验室');
  for (const {node,key,original} of entries) if (node.isConnected) node.data = original.replace(key,tr(key));
  for (const {element,attr,key} of attributes) element.setAttribute(attr,tr(key));
  const button = document.getElementById('language');
  button.textContent = english ? '中文' : 'English';
  button.lang = english ? 'zh-CN' : 'en';
  button.setAttribute('aria-label',english ? '切换为中文' : 'Switch to English');
}
export function switchLanguage() {
  english = !english;
  const lang = english ? 'en' : 'zh';
  try {
    localStorage.setItem('pharos-preview-language',lang);
    localStorage.setItem('pharos-site-language',lang);
  } catch {}
  const url = new URL(location.href);
  url.searchParams.set('lang',lang);
  history.replaceState(null,'',url);
  apply();
}
apply();
document.documentElement.classList.remove('locale-pending');
