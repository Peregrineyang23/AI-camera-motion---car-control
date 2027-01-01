// The public demo only keeps preferences in this browser.
export function settingsClient(initial,apply){
  const river=window.petOSMode||new URLSearchParams(location.search).get('petos')==='1';
  const key=river?'petos-riverside-r13':'pharos-spatial-r13';
  if(river)initial={...initial,paintHex:'#b2bcc6',limit:80};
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
    if(!obj||typeof obj!=='object')return {};
    return Object.fromEntries(Object.entries(obj).filter(([k,v])=>
      Object.hasOwn(initial,k)&&typeof v===typeof initial[k]&&
      (typeof v!=='string'||/^#[0-9a-f]{6}$/i.test(v))&&
      (typeof v!=='number'||(Number.isFinite(v)&&Math.abs(v)<16777216))));
  }
  function read(){
    try{return valid(JSON.parse(localStorage.getItem(key)))}catch{return {}}
  }
  // Only paint is shared live. Never replay the other tab's camera, vehicle
  // controls or inspector poses while the user is operating this view.
  function syncPaint(){
    const {paintHex}=read();
    if(!paintHex||paintHex===current.paintHex)return;
    current.paintHex=paintHex;
    apply({paintHex});
  }
  function edit(patch){
    const delta=valid(patch);
    Object.assign(current,delta);
    try{
      // A tab returning from the back-forward cache may still have an old
      // snapshot. A change to the windows must not restore its paint color.
      const next={...current,...read(),...delta};
      localStorage.setItem(key,JSON.stringify(next));saved=true;
      if(next.paintHex!==current.paintHex)syncPaint();
    }catch{saved=false}
    badge();
  }
  function start(){
    Object.assign(current,read());
    apply({...current});
    edit({});
    window.addEventListener('storage',e=>{if(e.key===key)syncPaint()});
    window.addEventListener('pageshow',syncPaint);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPaint()});
  }
  return {start,edit,badge};
}
