import {initScene} from './scene.mjs?v=r13c';
import {panelTools,preferences,view,stopSound} from './panel.mjs?v=r13a';
import {names,wheelKeys} from './director.mjs?v=r13a';
import {CarFront,Sun,Bluetooth,Wifi,Signal,AudioLines,PanelsTopLeft,Route,Gauge,Zap,Info,ArrowUpDown,Rotate3d,Play,Palette,Disc3,Lightbulb,BatteryCharging,Leaf,Flag,Armchair,ArrowUpFromLine,ArrowDownToLine,Equal,Pause,Wind,MoveVertical,Maximize2,Minimize2} from './vendor.mjs?v=r13a';
const icons={CarFront,Sun,Bluetooth,Wifi,Signal,AudioLines,PanelsTopLeft,Route,Gauge,Zap,Info,ArrowUpDown,Rotate3d,Play,Palette,Disc3,Lightbulb,BatteryCharging,Leaf,Flag,Armchair,ArrowUpFromLine,ArrowDownToLine,Equal,Pause,Wind,MoveVertical,Maximize2,Minimize2};
const $=id=>document.getElementById(id);
function icon(id){
  const [tag,atts,list]=icons[id.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())];
  const attr=obj=>Object.entries(obj).map(([k,v])=>k+'="'+v+'"').join(' ');
  return '<svg aria-hidden="true" '+attr(atts)+'>'+list.map(([tag,a])=>'<'+tag+' '+attr(a)+'/>').join('')+'</svg>';
}
document.querySelectorAll('[data-i]').forEach(node=>node.outerHTML=icon(node.dataset.i));
const menus=[
  ['drive','Gauge','驾驶体验'],['ride','MoveVertical','车身悬架'],['assist','Route','自动驾驶'],
  ['climate','Wind','空调'],['seat','Armchair','座椅'],['sound','AudioLines','音场设置'],
  ['light','Lightbulb','车辆灯光'],['charge','BatteryCharging','充电管理'],
  ['windows','PanelsTopLeft','车窗升降'],['wheel','Disc3','轮胎状态'],['paint','Palette','车身外观']
];
const paints=['#305a98','#d3dbe5','#373e49','#bd1028','#d5bfa8'];
const modes=[['Armchair','舒适','平顺加速，轻松出行'],['Flag','运动','更快响应，更强动力'],['Leaf','节能','温和输出，优先续航']];
const heights=[['ArrowUpFromLine','高位','+ 40 mm'],['Equal','标准','0 mm'],['ArrowDownToLine','低位','− 20 mm']];
const mm=[40,0,-20],tires=['左前轮','右前轮','左后轮','右后轮'],pressure=[2.6,2.6,2.7,2.7];
const s={...preferences,page:'drive',seatSide:0,mode:1,regen:1,creep:false,ride:1,damp:1,adapt:true,charge:0,limit:80,charging:false,started:false,light:0,lampMode:2,turn:0,fog:false,fx:true,front:true,rear:true,autoLight:true,wheel:0,paint:3,view:0,sideView:0,cabin:0,privacy:1,finish:0,stageTint:"#617995"};
let result,car,timer=0,step=0;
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
  const y=p.scrollTop;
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
      (s.charge?group('预约时间','<label for="startHour">开始充电</label><select id="startHour">'+[20,21,22,23,0,1,2,3,4,5,6,7].map(h=>'<option value="'+h+'" '+(h===(s.hour??22)?'selected':'')+'>'+String(h).padStart(2,'0')+':00</option>').join('')+'</select>'):group('充电状态','<div class="chargeStats"><div class="row"><span>电池电量</span><b>68%</b></div><div class="row"><span>充电功率</span><b>'+(s.charging&&s.power?'7.2 kW':'0 kW')+'</b></div></div>'))+
      '<button data-toggle="charging" class="primary">'+(s.charge?(s.charging?'取消预约':'确认预约'):(s.charging?'暂停充电':s.started?'继续充电':'开始充电'))+'</button><small>仅模拟充电，不连接车辆。</small>';
    setCaption('charge','Charging',s.charge?(s.charging?'已预约充电':'设置预约'):(s.charging?(s.power?'正在充电':'连接充电枪'):s.started?'充电已暂停':'准备充电'),(s.charge&&s.charging?String(s.hour??22).padStart(2,'0')+':00 开始  ·  ':'当前 68%  ·  ')+'目标 '+s.limit+'%');
  }else if(s.page==='light'){
    const modes=['关闭','日行灯','近光','远光','宽光'];
    html='<h2>车辆灯光</h2>'+segment('light',['前灯','尾灯','氛围灯']);
    if(s.light===2)html+=tools.render();
    else{
     html+=group('前灯 · 宽光为雾天模拟',segment('lampMode',modes))+group('转向灯',segment('turn',['关闭','左转','右转','双闪']))+group('',toggle('rear','尾灯')+toggle('fog','后雾灯模拟')+toggle('fx','灯柱与光晕')+toggle('autoLight','自动灯光','讲解时随场景切换近光与远光'));
     setCaption('light','Lighting',s.light?'尾灯':modes[s.lampMode],s.turn?['','左转向','右转向','双闪'][s.turn]:s.light?(s.fog?'后雾灯':s.rear?'已点亮':'已关闭'):'前大灯');
    }
  }else if(s.page==='wheel'){
    html='<h2>轮胎状态</h2>'+options('wheel',tires.map((n,i)=>['Disc3',n,pressure[i].toFixed(1)+' bar']))+group('','<small>胎压为演示数据。切换车轮可观察跨车身运镜。</small>');
    setCaption('wheel','Tyre pressure',tires[s.wheel],pressure[s.wheel]+' bar');
   }else if(s.page==='windows'){
    html='<h2>车窗升降</h2>'+segment('sideView',['左侧','右侧'])+group('玻璃',segment('privacy',['标准','隐私']))+'<div id="tuning"></div>';
    setCaption('windows','Cabin','车窗升降','四窗独立调节');
   }else if(s.page==='paint'){
    const colors=['海湾蓝','珍珠白','石墨灰','绯红','香槟金'];
    html='<h2>车身外观</h2><h3>'+(s.paintHex?.toUpperCase()||colors[s.paint])+'</h3><div class="swatches">'+paints.map((c,i)=>'<button data-key="paint" data-value="'+i+'" aria-label="'+colors[i]+'" style="--p:'+c+'"'+checked(!s.paintHex&&i===s.paint)+'></button>').join('')+'</div>'+group('观察位置',segment('view',['前侧','左侧','右侧','车顶']))+group('内饰',segment('cabin',['黑白','全黑']))+group('玻璃',segment('privacy',['标准','隐私']))+group('轮毂',segment('finish',['亮黑金属','亮银']))+'<label class="studio-picker">棚景颜色<input id="stageTint" type="color" value="'+s.stageTint+'"></label>';
    setCaption('paint','Exterior',(s.paintHex?.toUpperCase()||colors[s.paint]),'车身颜色预览');
  }else{
    html=tools.render();
  }
  if(s.page==='paint')html+='<label class="studio-picker">自定义车漆<input id="paint10" type="color" value="'+(s.paintHex??paints[s.paint])+'"></label><div id="tuning"></div>';
    if(s.page==='charge')html=html.replace('</h2>','</h2><div id="tuning"></div>');
    if(s.page!=='wheel')html=html.replace('</h2>','<span class="sync11" data-sync11 role="status"></span></h2>');
    p.innerHTML=html;
    if(car){
     const rig=car.mechanics;
     rig.charge(!!s.charging&&!s.charge,on=>{s.power=on;drawPanel()});
     const keys=s.page==='charge'?['port']:s.page==='windows'?['windows']:['enamel','glass','lenses'];
     rig.mount($('tuning'),keys,car.redraw);
    }
  tools.reflect();p.scrollTop=y;
  for(const el of document.querySelectorAll('.navitem')){
    el.classList.toggle('active',el.dataset.jump===s.page);
    if(el.dataset.jump===s.page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  }
  $('battery').classList.toggle('charging',s.charging&&!s.charge);
}
function target(){
  return ({climate:['climate','footwell','defrost'][s.airDir],seat:['seat','seatRight','seatRear'][s.seatSide],drive:['drive','sport','eco'][s.mode],light:['front','rear','ambient'][s.light],wheel:wheelKeys[s.wheel],paint:['drive','left','right','roof'][s.view],windows:s.sideView?'right':'left'})[s.page]||s.page;
}
function applySurface(){
     $('stage').style.setProperty('--stage',s.stageTint);car?.experience.set(view(s),s);
     car?.style({mm:mm[s.ride],stageTint:s.stageTint,az:s.az,mix:s.mix,exposure:s.exposure,density:s.density,finish:s.finish,cabin:s.cabin,privacy:s.privacy,paint:s.paintHex??paints[s.paint],front:s.lampMode>1,rear:s.rear,lampMode:s.lampMode,turn:s.turn,fog:s.fog,fx:s.fx,autoLight:s.autoLight});
   }
   function update(reframe=true){
  const previous=result?.id;
  result={id:target()};drawPanel();
  if(!car)return;
  applySurface();
  if(reframe||previous!==result.id){
    $('fx').replaceChildren();car.motion(result.id);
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
  if(page!=='sound')stopSound();s.page=page;if(!location.protocol.startsWith('file'))history.replaceState(null,'','#'+page);$('panel').scrollTop=0;update();$('nav').querySelector('.active')?.scrollIntoView({block:'nearest'});
}
$('nav').innerHTML=menus.map(([page,ico,name])=>'<button class="navitem" data-jump="'+page+'">'+icon(ico)+name+'</button>').join('');

$('app').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(b.id==='auto'){
    if(timer){halt();return}
    const seq=[['drive','mode',1],['ride','ride',0],['charge','charge',0],['climate','airDir',0],['seat','seatSide',0],['sound','sideView',0],['light','light',2],['assist','sideView',0],['light','light',0],['drive','mode',2]];
    step=0;
    const next=()=>{if(step>=seq.length)return halt();const [page,key,v]=seq[step++];s[key]=v;s.charging=page==='charge';s.started=s.charging;jump(page)};
    next();timer=setInterval(next,3420);b.innerHTML=icon('Pause')+'停止';return;
  }
  halt();
  if(b.id==='tour'){
    stopSound();car?.film.open({limit:s.limit,hour:s.hour??22,paint:s.paintHex??paints[s.paint]});return;
  }
  if(b.id==='expand'){expand(!$('menus').inert);return}
  if(d.jump)jump(d.jump);
  else if(d.key){
    s[d.key]=Number(d.value);if(d.key==='light'&&location.protocol!=='file:')history.replaceState(null,'','#'+view(s));if(d.key==='paint')s.paintHex=null;if(d.key==='lampMode'){s.front=s.lampMode>1;s.light=0;}
    if(d.key==='charge'&&s.charging)s.charging=false;
    update(['sideView','mode','ride','light','lampMode','wheel','view','charge'].includes(d.key));
  }else if(d.toggle){
    s[d.toggle]=!s[d.toggle];if(d.toggle==='zonesLinked'&&s.zonesLinked){s.tempR=s.tempL;car?.mechanics.save({tempR:s.tempR})}if(d.toggle==='charging'&&!s.charge)s.started=true;
    if(['rear','fog'].includes(d.toggle))s.light=1;update(['rear','fog'].includes(d.toggle));
  }else if(b.id==='reset'){update()}
  else if(b.id==='info')$('about').showModal();
});
$('viewport').addEventListener('pointerdown',halt);
$('viewport').addEventListener('wheel',halt);
$('panel').addEventListener('input',e=>{if(e.target.id==='paint10'){
    s.paintHex=e.target.value;applySurface();
    $('headline').textContent=$('panel').querySelector('h3').textContent=s.paintHex.toUpperCase();
    $('panel').querySelectorAll('[data-key="paint"]').forEach(b=>b.setAttribute('aria-pressed','false'));return
   }if(e.target.id==='stageTint'){s.stageTint=e.target.value;applySurface();return}
  if(e.target.id==='limit'){
    s.limit=Number(e.target.value);$('limitValue').textContent=s.limit+'%';
    $('subline').textContent=$('subline').textContent.replace(/目标 \d+%/,'目标 '+s.limit+'%');
  }
  if(e.target.id==='startHour'){s.hour=Number(e.target.value);s.charging=false;update(false)}
});
$('about').querySelector('button').onclick=()=>$('about').close();
function clock(){ $('time').textContent=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}) }
clock();setInterval(clock,15000);
const tools=panelTools(s,{group,segment,toggle,setCaption,apply:applySurface,car:()=>car,redraw:drawPanel});
const entry=location.hash.slice(1);
if(menus.some(m=>m[0]===entry))s.page=entry;
if(entry==='ambient'){s.page='light';s.light=2}
drawPanel();
initScene($('viewport'),frame).then(async api=>{
  car=api;
 let initialSync=true;
 const vehiclePrefs=[...Object.keys(preferences),'mode','regen','creep','ride','damp','adapt','limit','charge','hour','autoLight'];
 await car.mechanics.connect(delta=>{
  if(!initialSync&&('charge' in delta||'hour' in delta))s.charging=false;
  for(const k of [...vehiclePrefs,'stageTint','finish','cabin','privacy','density','exposure','az','mix','lampMode','turn','rear','fog','fx'])if(k in delta)s[k]=delta[k];
  if('paintHex' in delta){
   const i=paints.indexOf(delta.paintHex);
   s.paintHex=i===-1?delta.paintHex:null;
   if(i>=0)s.paint=i;
  }
  if('lampMode' in delta)s.front=s.lampMode>1;
  if(!initialSync)tools.reflect();
  if(!initialSync){
   if([...vehiclePrefs,'stageTint','finish','cabin','privacy','lampMode','turn','rear','fog','fx','paintHex'].some(k=>k in delta))drawPanel();
   applySurface();
  }
 });
 initialSync=false;
 for(const id of ['input','click'])document.addEventListener(id,e=>{
  const el=e.target;
  if(id==='input'){
   if(el.id==='limit'||el.id==='startHour')car.mechanics.save({[el.id==='limit'?'limit':'hour']:+el.value});
   if(el.id==='stageTint'||el.id==='paint10')car.mechanics.save({[el.id==='stageTint'?'stageTint':'paintHex']:el.value});
   return;
  }
  const d=el.closest('button')?.dataset;if(!d)return;
  const key=d.key||d.toggle;
  if(key==='paint')car.mechanics.save({paintHex:paints[s.paint]});
  else if([...vehiclePrefs,'cabin','privacy','finish','lampMode','turn','rear','fog','fx'].includes(key))car.mechanics.save({[key]:s[key]});
 });

 $('loading').remove();$('tour').disabled=false;update();window.__spatial={car,state:()=>({...s,result})};
}).catch(err=>{$('loading').innerHTML='车辆未载入，请检查网络及 WebGL 2。 <a href="" onclick="location.reload();return false">重试</a>';console.error(err)});

