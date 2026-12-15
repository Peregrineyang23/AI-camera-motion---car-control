import {initScene} from './scene.mjs?v=journey1';
import {train,names,wheelKeys} from './director.mjs';
import {CarFront,Sun,Bluetooth,Wifi,Signal,Sparkles,Gauge,Zap,Info,ArrowUpDown,Rotate3d,Play,Palette,Disc3,Lightbulb,BatteryCharging,Leaf,Flag,Armchair,ArrowUpFromLine,ArrowDownToLine,Equal,Pause,Wind,MoveVertical,ScanEye,Check,Maximize2,Minimize2} from './vendor.mjs';
const icons={CarFront,Sun,Bluetooth,Wifi,Signal,Sparkles,Gauge,Zap,Info,ArrowUpDown,Rotate3d,Play,Palette,Disc3,Lightbulb,BatteryCharging,Leaf,Flag,Armchair,ArrowUpFromLine,ArrowDownToLine,Equal,Pause,Wind,MoveVertical,ScanEye,Check,Maximize2,Minimize2};
const $=id=>document.getElementById(id);
function icon(id){
  const [tag,atts,list]=icons[id.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())];
  const attr=obj=>Object.entries(obj).map(([k,v])=>k+'="'+v+'"').join(' ');
  return '<svg aria-hidden="true" '+attr(atts)+'>'+list.map(([tag,a])=>'<'+tag+' '+attr(a)+'/>').join('')+'</svg>';
}
document.querySelectorAll('[data-i]').forEach(node=>node.outerHTML=icon(node.dataset.i));
const menus=[
  ['drive','Gauge','驾驶体验'],['ride','MoveVertical','车身悬架'],['charge','BatteryCharging','充电管理'],
  ['light','Lightbulb','车辆灯光'],['wheel','Disc3','轮胎状态'],['paint','Palette','车身外观']
];
const paints=['#305a98','#d3dbe5','#373e49','#922330','#d5bfa8'];
const modes=[['Armchair','舒适','平顺加速，轻松出行'],['Flag','运动','更快响应，更强动力'],['Leaf','节能','温和输出，优先续航']];
const heights=[['ArrowUpFromLine','高位','+ 40 mm'],['Equal','标准','0 mm'],['ArrowDownToLine','低位','− 20 mm']];
const mm=[40,0,-20],tires=['左前轮','右前轮','左后轮','右后轮'],pressure=[2.6,2.6,2.7,2.7];
const s={page:'drive',mode:1,regen:1,creep:false,ride:1,damp:1,adapt:true,charge:0,limit:80,charging:false,started:false,light:0,front:true,rear:true,autoLight:true,wheel:0,paint:0,view:0};
const storageKey='spatial-camera-labels-v1';
let examples=[];
try{examples=JSON.parse(localStorage.getItem(storageKey)||'[]').filter(x=>names[x.id]&&typeof x.text==='string')}catch{}
let predict=train(examples),query='查看右后轮胎压',result,car,timer=0,step=0,labMessage='';
const checked=b=>b?' class="active" aria-pressed="true"':' aria-pressed="false"';
function options(key,rows){
  return '<div class="stack">'+rows.map(([ico,name,desc],i)=>'<button class="option '+(i===s[key]?'active':'')+'" aria-pressed="'+(i===s[key])+'" data-key="'+key+'" data-value="'+i+'">'+icon(ico)+'<span><b>'+name+'</b><small>'+desc+'</small></span></button>').join('')+'</div>';
}
function segment(key,names){
  return '<div class="seg">'+names.map((name,i)=>'<button data-key="'+key+'" data-value="'+i+'"'+checked(i===s[key])+'>'+name+'</button>').join('')+'</div>';
}
const group=(title,content)=>'<div class="group">'+(title?'<h3>'+title+'</h3>':'')+content+'</div>';
const toggle=(key,title,sub='')=>'<button class="row '+(s[key]?'on':'')+'" data-toggle="'+key+'" role="switch" aria-checked="'+s[key]+'"><span><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="toggle"></span></button>';
function setCaption(mode,kicker,title,desc=''){
  $('app').dataset.mode=mode;$('kicker').textContent=kicker;$('headline').textContent=title;$('subline').textContent=desc;
}
function drawPanel(){
  const p=$('panel');
  p.classList.toggle('lab',s.page==='lab');
  let html='';
  if(s.page==='drive'){
    html='<h2>驾驶模式</h2>'+options('mode',modes)+group('能量回收',segment('regen',['低','标准','高']))+group('',toggle('creep','缓行模式','松开制动后低速前行'));
    setCaption(['drive','sport','eco'][s.mode],['Comfort','Sport','Eco'][s.mode],modes[s.mode][1]+'模式',['平稳的动力输出','灵敏的加速响应','更高效的能量使用'][s.mode]);
  }else if(s.page==='ride'){
    html='<h2>悬架高度</h2>'+options('ride',heights)+group('减振阻尼',segment('damp',['柔和','标准','硬朗']))+group('',toggle('adapt','自适应调节','根据路况调整悬架响应'));
    setCaption('ride','Suspension',heights[s.ride][1]+'悬架','相对标准车高  '+heights[s.ride][2]);
  }else if(s.page==='charge'){
    html='<h2>充电管理</h2>'+segment('charge',['即插即充','预约充电'])+
      group('','<label for="limit" class="row"><b>充电上限</b><b id="limitValue">'+s.limit+'%</b></label><input type="range" id="limit" min="70" max="100" step="5" value="'+s.limit+'"><div class="row"><small>70%</small><small>100%</small></div>')+
      (s.charge?group('预约时间','<label for="startHour">开始充电</label><select id="startHour">'+[20,21,22,23,0,1,2,3,4,5,6,7].map(h=>'<option value="'+h+'" '+(h===(s.hour??22)?'selected':'')+'>'+String(h).padStart(2,'0')+':00</option>').join('')+'</select>'):group('充电状态','<div class="labStats"><div class="row"><span>电池电量</span><b>68%</b></div><div class="row"><span>充电功率</span><b>'+(s.charging?'7.2 kW':'0 kW')+'</b></div></div>'))+
      '<button data-toggle="charging" class="primary">'+(s.charge?(s.charging?'取消预约':'确认预约'):(s.charging?'暂停充电':s.started?'继续充电':'开始充电'))+'</button><small>仅模拟充电，不连接车辆。</small>';
    setCaption('charge','Charging',s.charge?(s.charging?'已预约充电':'设置预约'):(s.charging?'正在充电':s.started?'充电已暂停':'准备充电'),(s.charge&&s.charging?String(s.hour??22).padStart(2,'0')+':00 开始  ·  ':'当前 68%  ·  ')+'目标 '+s.limit+'%');
  }else if(s.page==='light'){
    html='<h2>车辆灯光</h2>'+segment('light',['前大灯','尾灯'])+group('',toggle('front','前大灯'))+group('',toggle('rear','尾灯'))+group('',toggle('autoLight','自动灯光','随环境亮度自动调节'));
    setCaption('light','Lighting',s.light?'尾灯':'前大灯',s[s.light?'rear':'front']?'已点亮':'已关闭');
  }else if(s.page==='wheel'){
    html='<h2>轮胎状态</h2>'+options('wheel',tires.map((n,i)=>['Disc3',n,pressure[i].toFixed(1)+' bar']))+group('','<small>胎压为演示数据。切换车轮可观察跨车身运镜。</small>');
    setCaption('wheel','Tyre pressure',tires[s.wheel],pressure[s.wheel]+' bar');
  }else if(s.page==='paint'){
    const colors=['海湾蓝','珍珠白','石墨灰','绯红','香槟金'];
    html='<h2>车身外观</h2><h3>'+colors[s.paint]+'</h3><div class="swatches">'+paints.map((c,i)=>'<button data-key="paint" data-value="'+i+'" aria-label="'+colors[i]+'" style="--p:'+c+'"'+checked(i===s.paint)+'></button>').join('')+'</div>'+group('观察位置',segment('view',['前侧','左侧','右侧','车顶']));
    setCaption('paint','Exterior',colors[s.paint],'车身颜色预览');
  }else{
    html='<h2>运镜实验室</h2><form id="queryForm"><label for="prompt">输入车控设置名</label><input type="text" maxlength="60" id="prompt" required autocomplete="off"><button class="primary">'+icon('ScanEye')+'自动构图</button></form>'+
      group('本地识别','<div class="labStats" id="stats" aria-live="polite"></div>')+
      group('','<label for="region">纠正目标部位</label><select id="region">'+Object.entries(names).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select><button class="subbtn" id="teach">记住并预览</button><small id="notice"></small>');
  }
  p.innerHTML=html;
  if(s.page==='lab')$('prompt').value=query;
  for(const el of document.querySelectorAll('.navitem')){
    el.classList.toggle('active',el.dataset.jump===s.page);
    if(el.dataset.jump===s.page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  }
  $('battery').classList.toggle('charging',s.charging&&!s.charge);$('footMode').innerHTML=modes[s.mode][1]+'<span>驾驶模式</span>';
  $('footRide').innerHTML=heights[s.ride][1]+'<span>车身高度</span>';
  $('footCharge').innerHTML=(s.charge?(s.charging?'已预约':'未预约'):(s.charging?'充电中':s.started?'已暂停':'待充电'))+'<span>上限 '+s.limit+'%</span>';
}
function getQuery(){
  return {drive:['舒适驾驶','运动模式','节能模式'][s.mode],ride:'悬架调节',charge:s.charge?'预约充电':'充电口',light:s.light?'尾灯':'前灯',wheel:tires[s.wheel],paint:['车漆','左侧','右侧','车顶'][s.view],lab:query}[s.page];
}
function update(reframe=true){
  const previous=result?.id;
  result=predict(getQuery());drawPanel();
  if(!car)return;
  car.style({mm:mm[s.ride],paint:paints[s.paint],front:s.front,rear:s.rear});
  if(reframe||previous!==result.id){
    $('fx').replaceChildren();const path=car.motion(result.id);
    if(s.page==='lab'){
      setCaption('lab','Spatial camera',names[result.id],result.reject?'未识别，回到整车':result.learned?'已应用本地修正':'根据设置名称自动构图');
      $('region').value=result.id;
      $('stats').innerHTML=[['目标',result.reject?'整车回退':names[result.id]],['文本相似度',Math.round(result.similarity*100)+'%'],['环绕角度',Math.round(path.arc*180/Math.PI)+'°'],['计划时长',path.duration.toFixed(2)+' s'],['路径',path.widen>.05?'拉远后绕行':'球面过渡']].map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('');
      $('notice').textContent=labMessage||'仅在本机学习，不发送到云端。';
    }
  }
}
function frame({project,zones,current,mm,dest,moving,manual,offset}){
  const layer=$('fx');
  $('stage').classList.toggle('detail',manual||current.r<5.2);
  $('hint').textContent=manual?'自由视角':moving?'自动构图中':'拖动环视 · 滚轮缩放';
  if(moving||manual){layer.replaceChildren();return}
  if(dest==='charge'||wheelKeys.includes(dest)){
    const charge=dest==='charge',pos=zones[dest][0].clone();if(charge)pos.z+=mm/1000;
    const p=project(pos);
    const txt=charge?'左后充电口':names[dest]+' · '+pressure[wheelKeys.indexOf(dest)]+' bar';
    layer.innerHTML='<div class="point '+(charge?'':'tyre')+'" style="left:'+p.x+'px;top:'+p.y+'px"><span>'+txt+'</span></div>';
  }else if(dest==='ride'){
    const p=project(zones.fr[0].clone().set(2.45,1,0));
    layer.innerHTML='<div class="measure" style="left:'+Math.max(offset+(layer.clientWidth-offset)*.048,p.x-24)+'px;top:'+p.y+'px"><span>'+(mm>0?'+':'')+Math.round(mm)+' mm</span></div>';
  }else layer.replaceChildren();
}
function halt(){
  clearInterval(timer);timer=0;$('auto').innerHTML=icon('Play')+'演示';
}
function expand(on){
  $('app').classList.toggle('immersive',on);$('menus').inert=on;
  $('expand').innerHTML=icon(on?'Minimize2':'Maximize2');
  $('expand').setAttribute('aria-pressed',String(on));$('expand').setAttribute('aria-label',on?'展开菜单':'收起菜单');
  car?.wide(on);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menus').inert)expand(false)});
function jump(page){
  if($('menus').inert)expand(false);
  s.page=page;$('panel').scrollTop=0;labMessage='';update();
}
$('nav').innerHTML=menus.map(([page,ico,name])=>'<button class="navitem" data-jump="'+page+'">'+icon(ico)+name+'</button>').join('');
$('lab').dataset.jump='lab';
$('app').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(b.id==='auto'){
    if(timer){halt();return}
    const seq=[['drive','mode',1],['ride','ride',0],['charge','charge',0],['wheel','wheel',1],['wheel','wheel',2],['light','light',0],['drive','mode',2]];
    step=0;
    const next=()=>{if(step>=seq.length)return halt();const [page,key,v]=seq[step++];s[key]=v;s.charging=page==='charge';s.started=s.charging;jump(page)};
    next();timer=setInterval(next,3420);b.innerHTML=icon('Pause')+'停止';return;
  }
  halt();
  if(b.id==='tour'){
    if($('menus').inert)expand(false);
    car?.film.open({limit:s.limit,hour:s.hour??22,paint:paints[s.paint]});return;
  }
  if(b.id==='expand'){expand(!$('menus').inert);return}
  if(d.jump)jump(d.jump);
  else if(d.key){
    s[d.key]=Number(d.value);
    if(d.key==='charge'&&s.charging)s.charging=false;
    update(['mode','ride','light','wheel','view','charge'].includes(d.key));
  }else if(d.toggle){
    s[d.toggle]=!s[d.toggle];if(d.toggle==='charging'&&!s.charge)s.started=true;
    if(['front','rear'].includes(d.toggle))s.light=Number(d.toggle==='rear');update(false);
  }else if(b.id==='reset'){update()}
  else if(b.id==='info')$('about').showModal();
  else if(b.id==='teach'){
    query=$('prompt').value.trim();if(!query)return;
    const id=$('region').value;
    examples=examples.filter(o=>o.text!==query).concat({text:query,id}).slice(-250);
    predict=train(examples);labMessage='本地已记住 '+examples.length+' 条示例。';
    try{localStorage.setItem(storageKey,JSON.stringify(examples))}catch{labMessage='当前浏览器仅支持本次会话。'}
    update();
  }
});
$('viewport').addEventListener('pointerdown',halt);
$('viewport').addEventListener('wheel',halt);
$('panel').addEventListener('submit',e=>{
  e.preventDefault();const text=$('prompt').value.trim();if(!text)return;
  query=text;labMessage='';update();
});
$('panel').addEventListener('input',e=>{
  if(e.target.id==='limit'){
    s.limit=Number(e.target.value);$('limitValue').textContent=s.limit+'%';
    $('subline').textContent=$('subline').textContent.replace(/目标 \d+%/,'目标 '+s.limit+'%');
    $('footCharge').lastElementChild.textContent='上限 '+s.limit+'%';
  }
  if(e.target.id==='startHour'){s.hour=Number(e.target.value);s.charging=false;update(false)}
});
$('about').querySelector('button').onclick=()=>$('about').close();
function clock(){ $('time').textContent=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}) }
clock();setInterval(clock,15000);
$('landscape').innerHTML=`<svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="dune" x1="0" y1="0" x2=".22" y2="1"><stop stop-color="var(--cloud)" stop-opacity=".8"/><stop offset=".44" stop-color="var(--deep)" stop-opacity=".38"/><stop offset="1" stop-color="var(--cloud)" stop-opacity="0"/></linearGradient>
    <linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".87"/><stop offset=".85" stop-color="var(--cloud)" stop-opacity=".04"/></linearGradient>
    <linearGradient id="silk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--deep)" stop-opacity=".4"/><stop offset="1" stop-color="var(--tint)" stop-opacity="0"/></linearGradient>
  </defs>
  <path fill="url(#dune)" d="M0 155 Q180 140 405 312 T980 384 C1285 340 1480 242 1600 230 V572 H0Z"/>
  <path fill="url(#silk)" d="M0 444 C265 441 252 208 496 251 S924 546 1420 373 L1600 358 V556 H0Z"/>
  <path fill="url(#air)" d="M0 328 C405 588 942 443 1215 406 Q1450 377 1600 306 V608 H0Z"/>
  <path fill="url(#silk)" d="M0 499 Q342 311 703 415 T1600 348 V533 H0Z" opacity=".55"/>
  <path fill="url(#air)" d="M0 509 Q300 387 735 467 T1600 405 V659 H0Z"/>
  <path fill="url(#air)" d="M0 770 Q437 499 1220 503 Q364 547 0 880Z"/>
  <path fill="none" stroke="#ffffffa3" d="M0 665 Q369 523 940 510 M0 693 Q457 514 1178 505"/>
</svg>`;
$('streaks').innerHTML='<svg viewBox="0 0 1000 700" preserveAspectRatio="none"><defs><linearGradient id="ray"><stop stop-color="var(--deep)" stop-opacity=".01"/><stop offset=".6" stop-color="var(--deep)" stop-opacity=".15"/><stop offset="1" stop-color="var(--deep)" stop-opacity=".46"/></linearGradient></defs>'+Array.from({length:32},(_,i)=>{
  const y=197+(i*79%201),t=350+(i*11%85),w=[.9,1.6,2,5,.65][i%5];
  return '<path d="M 0 '+t+' Q 550 '+(t+30)+' 1060 '+y+'" fill="none" stroke="'+(i%3===0?'#ffffff82':'url(#ray)')+'" stroke-width="'+w+'" opacity="'+(.15+(i%6)*.13)+'"/>';
}).join('')+'</svg>';
drawPanel();
initScene($('viewport'),'./model3.glb',frame).then(api=>{
  car=api;$('loading').remove();$('tour').disabled=false;update();window.__spatial={car,predict:t=>predict(t),state:()=>({...s,result})};
}).catch(err=>{$('loading').textContent='车模加载失败，请用支持 WebGL 2 的浏览器重试。';console.error(err)});

