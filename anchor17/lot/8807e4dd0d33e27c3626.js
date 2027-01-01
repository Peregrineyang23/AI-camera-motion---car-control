// Multi-file launch for the hosted edition. The offline build has no network path.
(async function boot(manifest){
 const el=id=>document.getElementById(id);
 let cn=false;
 try{cn=localStorage.getItem('anchor17.language')==='zh'}catch{}
 document.documentElement.lang=cn?'zh-CN':'en';
 const label=(en,zh)=>cn?zh:en;
 if(cn)for(const el of document.querySelectorAll('#arrival [data-zh]')){
  el.dataset.original=el.textContent;el.textContent=el.dataset.zh
 }
 const track=el('progress').firstElementChild;
 const total=manifest.parts.reduce((n,p)=>n+p.size,0);
 let done=0;
 function progress(){
  if(failed)return;
  const pct=Math.min(99,Math.floor(100*done/total));
  window.assembly?.progress(Math.floor(pct*.93));
  track.style.animation='none';
  track.style.width=Math.max(2,pct)+'%';
  el('loading').textContent=label('Loading the lot','正在载入停车场')+'　'+pct+'%';
 }
 function getScript(){
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src=manifest.entry;s.async=true;s.onload=resolve;s.onerror=reject;
   document.head.append(s)
  })
 }
 async function fetchPart(p){
  const abort=new AbortController();
  let timer;
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>abort.abort(),40000)};
  reset();
  let cursor=0;
  try{
   const response=await fetch(p.url,{signal:abort.signal,cache:'force-cache'});
   if(!response.ok)throw Error('Download '+response.status);
   const raw=new Uint8Array(p.size);
   if(response.body?.getReader){
    const reader=response.body.getReader();
    for(;;){
     const {done:last,value}=await reader.read();
     if(last)break;
     reset();raw.set(value,cursor);cursor+=value.length;done+=value.length;progress()
    }
   }else{
    const buf=await response.arrayBuffer();
    raw.set(new Uint8Array(buf));cursor=buf.byteLength;done+=cursor;progress()
   }
   if(cursor!==p.size)throw Error('Incomplete');
   for(const [name,offset,length,zip] of p.files)window.PACK[name]={bytes:raw.subarray(offset,offset+length),zip};
  }catch(e){done-=cursor;progress();throw e}finally{clearTimeout(timer)}
 }
 let failed=false;
 try{
  if(!window.WebGL2RenderingContext){window.assembly?.stop();el('loading').textContent=label('Open in Chrome or Safari with WebGL 2 enabled.','请在开启 WebGL 2 的 Chrome 或 Safari 中打开。');el('progress').hidden=true;return}
  window.PACK=Object.create(null);
  progress();
  const queue=manifest.parts.slice();
  async function take(){
   while(queue.length&&!failed){
    const p=queue.shift();
    try{await fetchPart(p)}catch{if(!failed)await fetchPart(p)}
   }
  }
  await Promise.all(Array.from({length:4},take));
  track.style.width='100%';
  el('loading').textContent=label('Setting up the fleet','正在部署车阵');
  window.assembly?.progress(94,el('loading').textContent);
  await getScript();
 }catch{
  failed=true;window.assembly?.stop();
  el('progress').hidden=true;
  const retry=document.createElement('button');
  retry.className='primary';retry.style.marginTop='18px';
  retry.textContent=label('Retry','重试');retry.onclick=()=>location.reload();
  el('loading').textContent=label('Download interrupted. Check your connection.','资源下载中断，请检查网络。');
  el('load').firstElementChild.append(retry);
 }
})({"entry":"./lot/ed750d86bbde1e10230a.js","parts":[{"size":4601985,"files":[["city.hdr",0,4601985,1]],"url":"./lot/7fd31acd487baaa3aa1a.bin"},{"size":2596991,"files":[["car0.bin",0,2461509,1],["dash.webp",2461509,129702,0],["tire.webp",2591211,3802,0],["car2.json",2595013,311,1],["car5.json",2595324,310,1],["car3.json",2595634,308,1],["car6.json",2595942,305,1],["car4.json",2596247,300,1],["car0.json",2596547,230,1],["car1.json",2596777,214,1]],"url":"./lot/baa93447bfeeab54f14e.bin"},{"size":2584693,"files":[["car1.bin",0,2370307,1],["car2.lod.bin",2370307,214386,1]],"url":"./lot/917f02b8fc4e81d5b983.bin"},{"size":2597943,"files":[["road-n.jpg",0,1240122,0],["score.wav",1240122,1175178,0],["crown.bin",2415300,182643,1]],"url":"./lot/5dcab9ec0098d4e0705f.bin"},{"size":2576116,"files":[["car2.bin",0,993284,1],["car5.bin",993284,965882,1],["twigs.png",1959166,616950,0]],"url":"./lot/752c885958e44a2e1e36.bin"},{"size":2585620,"files":[["grass.jpg",0,955945,0],["car3.bin",955945,926066,1],["voiceGuide.mp3",1882011,493322,0],["car6.lod.bin",2375333,210287,1]],"url":"./lot/2667287aece6b4ef4f09.bin"},{"size":2592906,"files":[["car6.bin",0,921180,1],["car4.bin",921180,913416,1],["road.jpg",1834596,731707,0],["sfx.wav",2566303,26603,1]],"url":"./lot/7230c5e7d92e3f5a8d87.bin"},{"size":2587316,"files":[["bark.jpg",0,863246,0],["armory.glb",863246,485480,1],["salute.mp3",1348726,384813,0],["setback.mp3",1733539,360596,0],["car0.lod.bin",2094135,346821,1],["radiance.bin",2440956,146360,1]],"url":"./lot/2708b90f71ba25bcc5ae.bin"},{"size":2580809,"files":[["car1.lod.bin",0,337071,1],["branches.glb",337071,328647,1],["seatAO.webp",665718,265668,0],["cabin.webp",931386,258696,0],["park.wav",1190082,249145,0],["car5.lod.bin",1439227,203100,1],["car3.lod.bin",1642327,199129,1],["car4.lod.bin",1841456,198332,1],["cityfx.wav",2039788,181568,1],["voice17.mp3",2221356,167277,0],["seatN.webp",2388633,144796,0],["car2.ao.bin",2533429,47380,1]],"url":"./lot/fcd911be4c3a1639c478.bin"},{"size":2562505,"files":[["voice13.mp3",0,142893,0],["voice1.mp3",142893,142125,0],["voice16.mp3",285018,140781,0],["voice18.mp3",425799,129069,0],["voice34.mp3",554868,126381,0],["voice4.mp3",681249,119853,0],["voice31.mp3",801102,117357,0],["stance.bin",918459,115889,1],["voice2.mp3",1034348,112749,0],["voice35.mp3",1147097,111597,0],["car1.ao.bin",1258694,111494,1],["car0.ao.bin",1370188,110094,1],["voice5.mp3",1480282,110061,0],["voice32.mp3",1590343,107757,0],["voice14.mp3",1698100,105453,0],["voice3.mp3",1803553,101997,0],["guns.wav",1905550,97925,1],["rewind.wav",2003475,97731,0],["voice20.mp3",2101206,95661,0],["voice21.mp3",2196867,90477,0],["win.wav",2287344,84116,0],["trunk.glb",2371460,74816,1],["bursts.wav",2446276,70894,1],["car5.ao.bin",2517170,45335,1]],"url":"./lot/5273ca7fca627881b2c6.bin"},{"size":172902,"files":[["car4.ao.bin",0,44571,1],["car3.ao.bin",44571,44396,1],["car6.ao.bin",88967,42083,1],["theft.wav",131050,41852,0]],"url":"./lot/6653486d622de825ee8f.bin"}]});
