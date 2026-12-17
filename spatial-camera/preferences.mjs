// The public demo only keeps preferences in this browser.
export function settingsClient(initial,apply){
  const key='pharos-spatial-r13';
  const current={...initial};
  let saved=false;
  function badge(){
    for(const el of document.querySelectorAll('[data-sync11]')){
      const text=saved?'已存于本浏览器':'仅本次浏览';
      if(el.textContent!==text)el.textContent=text;
      el.dataset.state='local';
      el.title='设置保存在当前浏览器，不会发送至服务器。';
    }
  }
  function valid(obj){
    return Object.fromEntries(Object.entries(obj).filter(([k,v])=>
      Object.hasOwn(initial,k)&&typeof v===typeof initial[k]&&
      (typeof v!=='string'||/^#[0-9a-f]{6}$/i.test(v))&&
      (typeof v!=='number'||(Number.isFinite(v)&&Math.abs(v)<16777216))));
  }
  function edit(patch){
    Object.assign(current,valid(patch));
    try{localStorage.setItem(key,JSON.stringify(current));saved=true}catch{saved=false}
    badge();
  }
  function start(){
    try{const raw=localStorage.getItem(key);if(raw){Object.assign(current,valid(JSON.parse(raw)));saved=true}}catch{}
    apply({...current});
    edit({});
  }
  return {start,edit,badge};
}
