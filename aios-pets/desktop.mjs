import {createDock} from './dock.mjs?v=dock3';
const $=s=>document.getElementById(s);
const icons={
 drive:'<circle cx="12" cy="12" r="9"/><path d="m13 14 4-7m-8 12 1-5h4l1 5M4 11l6 2m10-2-6 2"/>',
 charge:'<path d="M9.2 5.7H4.5q-2.3 0-2.3 2.3v8q0 2.3 2.3 2.3h3.7m7.2 0h2.7q2.3 0 2.3-2.3V8q0-2.3-2.3-2.3h-1.7M22.7 10v4"/><path fill="currentColor" stroke="none" d="m14.5 2.5-7.8 11h4.7l-1.6 8L17 10.4h-4.5Z"/>',
 sound:'<path stroke-width="1.7" d="M2 10.4v3.2M5.3 7v10M8.7 4v16M12 8v8M15.3 2.8v18.4M18.7 6v12M22 10v4"/>',
 light:'<path d="M10.4 5.3C18.3 5.6 22 9.5 22 13.4q0 4.7-6.3 4.7H10a1.8 1.8 0 0 1-1.8-1.6q-.5-4.9.5-9.9a1.7 1.7 0 0 1 1.7-1.3ZM2.1 8.4 6 7.2m-4.4 5.7 4-1.2m-3.7 5.7 3.8-1.2"/><path opacity=".65" d="M11.3 14.8h4.2q2.1 0 3.1-1.4"/>',
 windows:'<path fill="currentColor" fill-opacity=".25" stroke="none" d="M2.1 17v-3L13 7l-4.7 11.4-6.2.5zM16 7h5v10h-6Z"/><path d="M2.1 17.8v-3.1c0-1 .2-1.5 1-2.2C8 8.2 10.2 6 17 6h4.3c.4 0 .6.3.6.7v10.6L2.1 19ZM14.4 6.3 13 18"/>',
 assist:'<path d="m2 20.2 4.7-16m15.3 16-4.7-16"/><path fill="currentColor" stroke="none" d="M12 4.1 17.8 19 12 16.3 6.2 19Z"/>',
 wheel:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.1"/>'+Array.from({length:5},(_,i)=>'<path fill="currentColor" stroke="none" transform="rotate('+i*72+' 12 12)" d="M11.3 10 8.4 3.7l3.7-1 1 7.7Z"/>').join(''),
 ride:'<path d="M7 3h10M7 21h10M8 6l8 2-8 2 8 2-8 2 8 2-8 2"/>',
 reset:'<path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>',
 noon:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4"/>',
 auto:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 night:'<path d="M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>',
 dusk:'<path d="M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 2v5M9.8 5l2.2 2L14 5M3 8l1 1m16 0 1-1"/>',
 dawn:'<path d="M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 2v5M9.8 4l2.2-2 2 2M3 8l1 1m16 0 1-1"/>',
 up:'<path d="m6 15 6-6 6 6"/>',
 apps:Array.from({length:9},(_,i)=>'<rect stroke="none" fill="currentColor" width="4" height="4" rx="1" x="'+(3+i%3*7)+'" y="'+(3+Math.floor(i/3)*7)+'"/>').join('')
};
const svg=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
const looks=['jade','violet','polar'];
const names={sky:['Sky style','天空风格'],jade:['Jade','翡翠弧'],violet:['Violet','紫幕'],polar:['Polar','极地流光'],dawn:['Dawn','清晨'],noon:['Noon','正午'],dusk:['Dusk','傍晚'],night:['Night','夜晚'],auto:['Auto','自动'],drive:['Driving','驾驶体验'],assist:['Driver assist','自动驾驶'],charge:['Charging','充电管理'],sound:['Audio','音场设置'],light:['Lights','车辆灯光'],ride:['Suspension','车身悬架'],wheel:['Tyres','轮胎状态'],windows:['Windows','车窗升降'],home:['Back to desktop','返回桌面'],apps:['All apps','全部应用'],car:['Controls','车辆控制'],reset:['Reset view','视角回正'],time:['Time of day','环境时段']};
const title=id=>names[id][window.pharosLanguage.code==='en'?0:1];
const phases=['auto','dawn','noon','dusk','night'],pages=['drive','ride','assist','sound','light','charge','windows','wheel'];
const pet=window.petOSMode;
const key=pet?'petos.riverside.time':'pharos.lagoon.time',lookKey='pharos.lagoon.look';
export function desktop({open,park,target}){
 const host=$('lake-overlay'),root=document.documentElement,home=$('lake-home');
 const on=()=>root.classList.contains('on-lake');
 let car,menu='',choice=pet?'dusk':'auto',look=0;
 try{const saved=localStorage.getItem(key);if(phases.includes(saved))choice=saved}catch{}
 try{const saved=Number(localStorage.getItem(lookKey));if(Number.isInteger(saved)&&looks[saved])look=saved}catch{}
 const en=()=>window.pharosLanguage.code==='en';
 const scenes={home:['Riverside','江岸夜滑'],charge:['Charge','充电'],music:['Music','音乐'],nav:['Maps','导航'],assist:['Driver assist','辅助驾驶']};
 const links={maps:'nav',spotify:'music'};
 function gotoScene(id){
   close();car?.lake.choose(id);
 }
 if(pet){
   const brand=document.querySelector('.ph-home');
   brand.href='#launcher';brand.title='PetOS · Riverside';
   brand.addEventListener('click',e=>{e.preventDefault();if(on())gotoScene('home');else switchView()});
 }
 const dock=createDock(host,svg,title,pages);
 function render(){
   home.title=title('home');home.setAttribute('aria-label',home.title);
   const phase=choice==='auto'?car?.lake.info().phase||'auto':choice;
   host.innerHTML=`<div class="lake-place"><div>ICELAND</div><h1>Jökulsárlón</h1><p>64°03′ N &nbsp; 16°11′ W</p></div>
     ${dock.bar(menu,phase)}
     ${menu==='apps'?dock.drawer():menu==='driver'||menu==='passenger'?dock.panel(menu):''}
     ${menu==='time'?`<div class="lake-popup lake-period">
       <div class="lake-swatches" role="group" aria-label="${title('sky')}">
         ${looks.map((id,i)=>`<button data-look="${i}" aria-pressed="${look===i}"><span>A${i+1}</span>${title(id)}</button>`).join('')}
       </div>
       <div class="lake-swatches lake-cuts" role="group" aria-label="Montage">
         ${(window.pharosLanguage.code==='en'?['Orbit','Lamp','Aerial']:['环绕','灯光','俯视']).map((name,i)=>`<button data-cut="${i}" aria-pressed="${i===(car?.lake.edit??0)}"><span>M${i+1}</span>${name}</button>`).join('')}
       </div>
       ${phases.map(id=>`<button data-phase="${id}" aria-pressed="${id===choice}">${svg(id)}${title(id)}</button>`).join('')}
       <button id="lake-reset">${svg('reset')}${title('reset')}</button>
     </div>`:''}`;
   if(pet){
     host.querySelector('.lake-place')?.remove();
     for(const button of host.querySelectorAll('.lake-swatches'))button.remove();
     for(const link of host.querySelectorAll('a[data-brand]')){
       const id=links[link.dataset.brand];
       if(!id)continue;
       const text=scenes[id][en()?0:1];
       link.title=text;link.setAttribute('aria-label',text);link.href='#launcher';link.removeAttribute('target');
     }
     const drawer=host.querySelector('.all-apps .dock-heading');
     if(drawer)drawer.insertAdjacentHTML('afterend','<nav class="pet-shortcuts">'+Object.keys(scenes).map(id=>'<button data-scene="'+id+'" aria-pressed="'+(car?.lake.info().mode===id)+'">'+scenes[id][en()?0:1]+'</button>').join('')+'</nav>');
     root.classList.toggle('pet-menu',!!menu);
   }
   dock.sync();
 }
 function close(focus=false){
   if(!menu)return;
   const id=menu;
   menu='';render();
   if(focus)host.querySelector('.lake-dock [data-menu="'+id+'"]')?.focus({preventScroll:true});
 }
 function go(page){
   close();
   root.classList.remove('on-lake');
   car?.lake.leave();
   open(page);
 }
 async function show(returning=false){
   if(!car||!on())return;
   try{
     car.lake.look(look);
     await car.lake.enter(choice,returning);
     if(on()){car.lake.phase(choice);render()}
   }catch(e){
     console.warn('Lagoon unavailable',e);
     if(on())go('drive');
   }
 }
 let busy=false,nextHash;
 async function switchView(page){
   if(busy)return;
   const returning=!page;
   const motion=!pet&&car&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
   const animate=motion&&(returning||car.lake.active);
   if(!animate)return returning?parkCar():go(page);
   busy=true;
   const app=$('app'),wasInert=app.inert;
   close();
   app.inert=true;
   root.classList.add('lake-travel');
   try{
     let endpoint;
     if(returning){
       // Keep rendering the live controls while a direct link warms up the lake.
       await car.lake.prepare();
       endpoint=car.lake.controlCamera();
       await parkCar(true);
       if(!on()||!car.lake.active)return;
     }
     root.classList.remove('on-lake');
     if(!returning)endpoint=car.lake.controlCamera(target(page),page==='drive');
     root.classList.add('lake-motion');
     let opened=false;
     await car.lake.travel(returning,endpoint,()=>{
       open(page,true);opened=true;
     });
     root.classList.remove('lake-motion');
     if(returning)root.classList.add('on-lake');
     else if(opened)car.lake.leave(true);
     else go(page);
   }catch(error){
     console.warn('Camera transition unavailable',error);
     root.classList.remove('lake-motion');
     if(returning)await parkCar();else go(page);
   }finally{
     root.classList.remove('lake-travel','lake-motion');
     app.inert=wasInert;busy=false;
     if(nextHash!==undefined){
       const hash=nextHash;nextHash=undefined;route(hash);
     }
   }
 }
 function parkCar(returning=false){
   park();
   if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search);
   root.classList.add('on-lake');return show(returning);
 }
 home.addEventListener('click',e=>{e.stopPropagation();switchView()});
 host.addEventListener('click',e=>{
   e.stopPropagation();
   const link=e.target.closest('a[data-brand]');
   if(pet&&link&&links[link.dataset.brand]){e.preventDefault();gotoScene(links[link.dataset.brand]);return}
   if(link){if(menu)setTimeout(()=>close(),0);return}
   const b=e.target.closest('button');if(!b)return;
   if(busy)return;
   if(pet&&b.id==='lake-car'){gotoScene('charge');return}
   if(pet&&b.dataset.scene){gotoScene(b.dataset.scene);return}
   if(dock.change(b))return;
   if(b.hasAttribute('data-dismiss')){close(true);return}
   if(b.dataset.app){switchView(b.dataset.app);return}
   if(b.id==='lake-reset'){car?.lake.home();close();return}
   if(b.hasAttribute('data-cut')){
     car?.lake.cut(Number(b.dataset.cut));
     for(const option of host.querySelectorAll('[data-cut]'))option.setAttribute('aria-pressed',option===b);
     return;
   }
   if(b.hasAttribute('data-look')){
     look=Number(b.dataset.look);
     try{localStorage.setItem(lookKey,look)}catch{}
     car?.lake.look(look);
     for(const option of host.querySelectorAll('[data-look]'))option.setAttribute('aria-pressed',option===b);
     return;
   }
   if(b.dataset.phase){
     choice=b.dataset.phase;try{localStorage.setItem(key,choice)}catch{}
     car?.lake.phase(choice);menu='';
   }else{
     const item=b.dataset.select||b.dataset.menu;
     if(!item)return;
     menu=menu===item&&!b.dataset.select?'':item;
   }
   render();
   if(e.detail===0){
     const el=menu?host.querySelector('.lake-popup button[aria-pressed=true],.lake-popup button:not([data-dismiss]),.lake-popup a'):
         host.querySelector('.lake-dock [data-menu="'+(b.dataset.menu||'time')+'"]');
     el?.focus({preventScroll:true});
   }
 });
 document.addEventListener('pointerdown',e=>{
   if(!menu||host.contains(e.target))return;
   if(pet&&e.target.closest('#viewport'))e.stopPropagation();
   close();
 },!!pet);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)});
 function route(p){
   if(busy){nextHash=p;return}
   if(!p||p==='launcher')parkCar();
   else if(pages.includes(p))go(p);
 }
 window.addEventListener('hashchange',()=>route(location.hash.slice(1)));
 new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['lang']});
 function sync(){
   if(!car?.lake.active||choice!=='auto'||document.hidden)return;
   const before=car.lake.info().phase;
   car.lake.phase('auto');
   if(car.lake.info().phase!==before)render();
 }
 setInterval(sync,30000);document.addEventListener('visibilitychange',sync);
 render();
 return {async connect(api){car=api;if(pet)car.lake.controls(switchView,id=>{choice=id;try{localStorage.setItem(key,id)}catch{}car.lake.phase(choice);render()});await show()}};
}
