import {art,vehicle} from './dock-icons.mjs?v=dock3';

const apps=[
 ['maps','Google Maps','https://www.google.com/maps/'],
 ['youtube','YouTube','https://www.youtube.com/'],
 ['tiktok','TikTok','https://www.tiktok.com/'],
 ['discord','Discord','https://discord.com/app'],
 ['spotify','Spotify','https://open.spotify.com/'],
 ['gmail','Gmail','https://mail.google.com/']
];
const text=(en,cn)=>window.pharosLanguage.code==='en'?en:cn;
const key='pharos.lagoon.climate.v1';
const zoneName=z=>z==='driver'?text('Driver','主驾'):text('Passenger','副驾');
const ico=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const prev=ico('m14.5 6-6 6 6 6'),next=ico('m9.5 6 6 6-6 6');
const power=ico('M12 2v9 M6.7 5.1a9 9 0 1 0 10.6 0');
const dismiss=ico('m6 6 12 12M18 6 6 18');
const fan=`<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/>${[0,90,180,270].map(n=>`<path transform="rotate(${n} 12 12)" d="M10 9.1C9 4 11 1.4 14 1.4c2.7 0 4.1 1.5 3.3 3.2l-3 4.6Q12 7.6 10 9.1Z"/>`).join('')}</svg>`;
function link([id,name,url],showName){
 if(id==='maps')name=text(name,'Google 地图');
 const label=name+text(' · Open in browser',' · 在浏览器中打开');
 return `<a href="${url}" data-brand="${id}" target="_blank" rel="noopener noreferrer" title="${label}" aria-label="${label}"><span class="app-tile"><img src="${art[id]}" alt="" draggable="false"></span>${showName?name:''}</a>`;
}
const degrees=v=>v.toFixed(1)+'°';
const clampTemp=v=>Math.min(28,Math.max(16,Math.round(v*2)/2));
const closeButton=()=>`<button data-dismiss aria-label="${text('Close','关闭')}">${dismiss}</button>`;
const tile=(id,icon)=>`<span class="app-tile utility u-${id}">${icon}</span>`;

// The launcher owns this simulated cabin state. The vehicle scene does not
// need to reload or change cameras when either passenger adjusts a setting.
export function createDock(host,svg,title,pages){
 let state={driver:21,passenger:22,sync:false,auto:true,ac:true,power:true,fan:3};
 try{
   const value=JSON.parse(localStorage.getItem(key));
   for(const k of Object.keys(state))if(typeof value?.[k]===typeof state[k]){
     if(typeof value[k]==='boolean')state[k]=value[k];
     else if(Number.isFinite(value[k]))state[k]=k==='fan'?Math.min(8,Math.max(1,Math.round(value[k]))):clampTemp(value[k]);
   }
   if(state.sync)state.passenger=state.driver;
 }catch{}
 const off=()=>text('Off','关闭');
 const display=z=>state.power?degrees(state[z]):off();
 function temp(z,v){
   state.power=true;state[z]=clampTemp(v);
   if(state.sync)state.driver=state.passenger=state[z];
 }
 function zone(z,menu){
   const value=display(z),name=zoneName(z);
   return `<div class="dock-zone" data-zone="${z}">
     <button class="zone-step" data-step="-1" aria-label="${name+text(' · Cooler','降温')}">${prev}</button>
     <button class="zone-temp" data-menu="${z}" aria-expanded="${menu===z}" aria-label="${name+' · '+value}" title="${name+text(' climate','空调')}">${value}</button>
     <button class="zone-step" data-step="1" aria-label="${name+text(' · Warmer','升温')}">${next}</button>
   </div>`;
 }
 function bar(menu,phase){
   const more=`<button id="lake-apps" data-menu="apps" title="${title('apps')}" aria-label="${title('apps')}" aria-expanded="${menu==='apps'}">${tile('apps',svg('apps'))}</button>`;
   return `<div class="lake-dock">
    <div class="dock-side">
     <button id="lake-car" data-app="drive" title="${title('car')}" aria-label="${title('car')}">${vehicle}</button>
     <span class="dock-rule"></span>${zone('driver',menu)}
    </div>
    <nav class="lake-launchers" aria-label="${title('apps')}">
      ${apps.slice(0,3).map(a=>link(a,false)).join('')}${more}${apps.slice(3).map(a=>link(a,false)).join('')}
    </nav>
    <div class="dock-side">
      ${zone('passenger',menu)}<span class="dock-rule"></span>
      <button id="lake-time" data-menu="time" title="${title('time')}" aria-label="${title('time')}" aria-expanded="${menu==='time'}">${svg(phase)}${svg('up')}</button>
    </div>
   </div>`;
 }
 function drawer(){
   const tool=(id,label,icon)=>`<button data-menu="${id}">${tile(id,icon)}${label}</button>`;
   return `<section class="lake-popup all-apps" aria-label="${title('apps')}">
     <div class="dock-heading"><strong>${title('apps')}</strong>${closeButton()}</div>
     <div class="dock-grid">
       ${apps.map(a=>link(a,true)).join('')}
       ${tool('driver',text('Climate','空调'),fan)}
       ${tool('time',text('Scene','场景'),svg('dawn'))}
     </div>
     <div class="dock-grid car-shortcuts">${pages.map(id=>`<button data-app="${id}">${tile(id,svg(id))}${title(id)}</button>`).join('')}</div>
   </section>`;
 }
 function panel(z){
   const name=zoneName(z);
   return `<section class="lake-popup zone-panel" data-zone="${z}" aria-label="${name}">
    <div class="dock-heading">
      <strong>${text('Climate','空调')}</strong>
      <div class="zone-tabs">${['driver','passenger'].map(id=>`<button data-select="${id}" aria-pressed="${id===z}">${zoneName(id)}</button>`).join('')}</div>
      ${closeButton()}
    </div>
    <div class="temp-control">
     <button data-step="-1" aria-label="${text('Cooler','降温')}">${ico('M5 12h14')}</button>
     <output class="temp-value" aria-live="polite"></output>
     <button data-step="1" aria-label="${text('Warmer','升温')}">${ico('M5 12h14M12 5v14')}</button>
    </div>
    <input class="temperature-scale" type="range" min="16" max="28" step=".5" aria-label="${name+text(' temperature (°C)','温度（°C）')}" value="${state[z]}">
    <div class="fan-control">${fan}<input type="range" min="1" max="8" step="1" class="fan-speed" aria-label="${text('Fan speed','风量')}" value="${state.fan}"><output></output></div>
    <div class="climate-switches">${[['power',power,text('Climate power','空调开关')],['auto',text('Auto','自动'),text('Automatic fan','自动风量')],['ac','A/C',text('Air conditioning','制冷')],['sync',text('Sync','同步'),text('Sync both zones','双区同步')]].map(([k,s,label])=>`<button data-toggle-air="${k}" aria-label="${label}" title="${label}">${s}</button>`).join('')}</div>
   </section>`;
 }
 function sync(){
   for(const box of host.querySelectorAll('.dock-zone')){
     const z=box.dataset.zone,b=box.querySelector('.zone-temp');
     b.textContent=display(z);b.setAttribute('aria-label',zoneName(z)+' · '+display(z));
   }
   for(const b of host.querySelectorAll('[data-step]')){
     const v=state[b.closest('[data-zone]').dataset.zone];
     b.disabled=state.power&&(b.dataset.step==='1'?v>=28:v<=16);
   }
   const p=host.querySelector('.zone-panel');if(!p)return;
   const z=p.dataset.zone;
   p.querySelector('.temp-value').textContent=state.power?degrees(state[z])+'C':off();
   p.querySelector('.temperature-scale').value=state[z];
   p.querySelector('.fan-speed').value=state.fan;
   p.querySelector('.fan-control output').textContent=!state.power?'–':state.auto?text('Auto','自动'):state.fan;
   for(const b of p.querySelectorAll('[data-toggle-air]')){
     const k=b.dataset.toggleAir;
     b.setAttribute('aria-pressed',state[k]&&(state.power||k==='sync'));
   }
 }
 function persist(){
   sync();
   try{localStorage.setItem(key,JSON.stringify(state))}catch{}
 }
 function change(b){
   const z=b.closest('[data-zone]')?.dataset.zone;
   if(!z)return false;
   if(b.hasAttribute('data-step'))temp(z,state[z]+Number(b.dataset.step)*.5);
   else if(b.hasAttribute('data-toggle-air')){
     const k=b.dataset.toggleAir;
     if(k==='auto'||k==='ac'){
       state[k]=!state.power||!state[k];state.power=true;
     }else state[k]=!state[k];
     if(k==='sync'&&state.sync)state.driver=state.passenger=state[z];
   }else return false;
   persist();return true;
 }
 host.addEventListener('input',e=>{
   const input=e.target,p=input.closest('.zone-panel');
   if(!p)return;
   if(input.matches('.temperature-scale'))temp(p.dataset.zone,input.valueAsNumber);
   else if(input.matches('.fan-speed')){state.fan=input.valueAsNumber;state.auto=false;state.power=true}
   else return;
   persist();
 });
 return {bar,drawer,panel,sync,change};
}
