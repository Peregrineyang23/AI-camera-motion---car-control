import {desktop} from './desktop.mjs?v=dock3';
const engine=import('./scene.mjs?v=iceFast1');
import {panelTools,preferences,view,stopSound} from './panel.mjs?v=tour88';
const names={drive:'整车前侧',sport:'右向低机位',eco:'斜俯后侧',ride:'悬架侧面',charge:'左后充电口',front:'前灯与车头',rear:'车尾',fl:'左前轮',fr:'右前轮',rl:'左后轮',rr:'右后轮',roof:'全景车顶',left:'左侧车身',right:'右侧车身'};
const wheelKeys=['fl','fr','rl','rr'];
var icons=(()=>{var s=Object.defineProperty;var U=Object.getOwnPropertyDescriptor;var O=Object.getOwnPropertyNames;var H=Object.prototype.hasOwnProperty;var G=(r,a)=>{for(var o in a)s(r,o,{get:a[o],enumerable:!0})},V=(r,a,o,q)=>{if(a&&typeof a=="object"||typeof a=="function")for(let t of O(a))!H.call(r,t)&&t!==o&&s(r,t,{get:()=>a[t],enumerable:!(q=U(a,t))||q.enumerable});return r};var I=r=>V(s({},"__esModule",{value:!0}),r);var E={};G(E,{Armchair:()=>u,ArrowDownToLine:()=>d,ArrowUpDown:()=>p,ArrowUpFromLine:()=>m,AudioLines:()=>x,BatteryCharging:()=>i,Bluetooth:()=>n,CarFront:()=>c,Disc3:()=>C,Equal:()=>h,Flag:()=>g,Gauge:()=>S,Info:()=>w,Leaf:()=>A,Lightbulb:()=>P,Maximize2:()=>M,Minimize2:()=>k,MoveVertical:()=>B,Palette:()=>F,PanelsTopLeft:()=>f,Pause:()=>D,Play:()=>L,Rotate3d:()=>l,Route:()=>y,Signal:()=>b,Sun:()=>R,Wifi:()=>v,Zap:()=>T});/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var e={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var u=["svg",e,[["path",{d:"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"}],["path",{d:"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var d=["svg",e,[["path",{d:"M12 17V3"}],["path",{d:"m6 11 6 6 6-6"}],["path",{d:"M19 21H5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var p=["svg",e,[["path",{d:"m21 16-4 4-4-4"}],["path",{d:"M17 20V4"}],["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var m=["svg",e,[["path",{d:"m18 9-6-6-6 6"}],["path",{d:"M12 3v14"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var x=["svg",e,[["path",{d:"M2 10v3"}],["path",{d:"M6 6v11"}],["path",{d:"M10 3v18"}],["path",{d:"M14 8v7"}],["path",{d:"M18 5v13"}],["path",{d:"M22 10v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var i=["svg",e,[["path",{d:"M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1"}],["path",{d:"m11 7-3 5h4l-3 5"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var n=["svg",e,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var c=["svg",e,[["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var C=["svg",e,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M6 12c0-1.7.7-3.2 1.8-4.2"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M18 12c0 1.7-.7 3.2-1.8 4.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var h=["svg",e,[["line",{x1:"5",x2:"19",y1:"9",y2:"9"}],["line",{x1:"5",x2:"19",y1:"15",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var g=["svg",e,[["path",{d:"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"}],["line",{x1:"4",x2:"4",y1:"22",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var S=["svg",e,[["path",{d:"m12 14 4-4"}],["path",{d:"M3.34 19a10 10 0 1 1 17.32 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var w=["svg",e,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var A=["svg",e,[["path",{d:"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"}],["path",{d:"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var P=["svg",e,[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var M=["svg",e,[["polyline",{points:"15 3 21 3 21 9"}],["polyline",{points:"9 21 3 21 3 15"}],["line",{x1:"21",x2:"14",y1:"3",y2:"10"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var k=["svg",e,[["polyline",{points:"4 14 10 14 10 20"}],["polyline",{points:"20 10 14 10 14 4"}],["line",{x1:"14",x2:"21",y1:"10",y2:"3"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var B=["svg",e,[["path",{d:"M12 2v20"}],["path",{d:"m8 18 4 4 4-4"}],["path",{d:"m8 6 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var F=["svg",e,[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var f=["svg",e,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M9 21V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var D=["svg",e,[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var L=["svg",e,[["polygon",{points:"6 3 20 12 6 21 6 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var l=["svg",e,[["path",{d:"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2"}],["path",{d:"m15.194 13.707 3.814 1.86-1.86 3.814"}],["path",{d:"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var y=["svg",e,[["circle",{cx:"6",cy:"19",r:"3"}],["path",{d:"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"}],["circle",{cx:"18",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var b=["svg",e,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}],["path",{d:"M17 20V8"}],["path",{d:"M22 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var R=["svg",e,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var v=["svg",e,[["path",{d:"M12 20h.01"}],["path",{d:"M2 8.82a15 15 0 0 1 20 0"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var T=["svg",e,[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */return I(E);})();

const $=id=>document.getElementById(id);
function icon(id){
  const [tag,atts,list]=icons[id.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())];
  const attr=obj=>Object.entries(obj).map(([k,v])=>k+'="'+v+'"').join(' ');
  return '<svg aria-hidden="true" '+attr(atts)+'>'+list.map(([tag,a])=>'<'+tag+' '+attr(a)+'/>').join('')+'</svg>';
}
document.querySelectorAll('[data-i]').forEach(node=>node.outerHTML=icon(node.dataset.i));
const menus=[
  ['drive','Gauge','驾驶体验'],['ride','MoveVertical','车身悬架'],['assist','Route','自动驾驶'],
  ['sound','AudioLines','音场设置'],
  ['light','Lightbulb','车辆灯光'],['charge','BatteryCharging','充电管理'],
  ['windows','PanelsTopLeft','车窗升降'],['wheel','Disc3','轮胎状态']
];
const paints=['#305a98','#d3dbe5','#373e49','#bd1028','#d5bfa8'];
const modes=[['Armchair','舒适','平顺加速，轻松出行'],['Flag','运动','更快响应，更强动力'],['Leaf','节能','温和输出，优先续航']];
const heights=[['ArrowUpFromLine','高位','+ 40 mm'],['Equal','标准','0 mm'],['ArrowDownToLine','低位','− 20 mm']];
const mm=[40,0,-20],tires=['左前轮','右前轮','左后轮','右后轮'],pressure=[2.6,2.6,2.7,2.7];
const s={...preferences,page:'drive',mode:1,regen:1,creep:false,ride:1,damp:1,adapt:true,charge:0,limit:80,charging:false,started:false,light:0,lampMode:2,turn:0,fog:false,fx:true,front:true,rear:true,autoLight:true,wheel:0,paint:3,view:0,sideView:0,cabin:0,privacy:1,finish:0,stageTint:"#617995"};
let result,car,timer=0,step=0;
let batteryPercent=68;
const riverBattery={
 read:()=>({limit:s.limit,paused:!!(s.started&&!s.charging)}),
 report(percent,limit,connected,energized){
   batteryPercent=Math.floor(percent);
   if(s.limit!==limit){s.limit=limit;persist({limit})}
   if(!s.charge){s.started=true;s.charging=connected;s.power=energized}
   $('percent').textContent=batteryPercent+'%';
   $('battery').style.setProperty('--soc',batteryPercent+'%');
   $('battery').classList.toggle('charging',energized);
 }
};
s.stageTint=$('stage').style.getPropertyValue('--stage')||s.stageTint;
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
  $('status').textContent=s.page==='drive'?'模式预览':'驻车';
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
      (s.charge?group('预约时间','<label for="startHour">开始充电</label><select id="startHour">'+[20,21,22,23,0,1,2,3,4,5,6,7].map(h=>'<option value="'+h+'" '+(h===(s.hour??22)?'selected':'')+'>'+String(h).padStart(2,'0')+':00</option>').join('')+'</select>'):group('充电状态','<div class="chargeStats"><div class="row"><span>电池电量</span><b>'+batteryPercent+'%</b></div><div class="row"><span>充电功率</span><b>'+(s.charging&&s.power?(window.petOSMode?'DC · 41 kW':'DC · 72 kW'):'0 kW')+'</b></div></div>'))+
      '<button data-toggle="charging" class="primary">'+(s.charge?(s.charging?'取消预约':'确认预约'):(s.charging?'暂停充电':s.started?'继续充电':'开始充电'))+'</button><small>仅模拟充电，不连接车辆。</small>';
    setCaption('charge','Charging',s.charge?(s.charging?'已预约充电':'设置预约'):(s.charging?(s.power?'正在充电':'连接充电枪'):s.started?'充电已暂停':'准备充电'),(s.charge&&s.charging?String(s.hour??22).padStart(2,'0')+':00 开始  ·  ':'当前 '+batteryPercent+'%  ·  ')+'目标 '+s.limit+'%');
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
function target(page=s.page){
  return ({drive:['drive','sport','eco'][s.mode],light:['front','rear','ambient'][s.light],wheel:wheelKeys[s.wheel],paint:['drive','left','right','roof'][s.view],windows:s.sideView?'right':'left'})[page]||page;
}
function applySurface(){
     if(car?.lake.active&&!car.lake.inControls)return;
     car?.driving.set(s.page==='drive'?s.mode:-1,s.regen,s.creep);
     $('stage').style.setProperty('--stage',s.stageTint);car?.experience.set(view(s),s);
     car?.style({mm:mm[s.ride],stageTint:s.stageTint,az:s.az,mix:s.mix,exposure:s.exposure,density:s.density,finish:s.finish,cabin:s.cabin,privacy:s.privacy,paint:s.paintHex??paints[s.paint],front:s.lampMode>1,rear:s.rear,lampMode:s.lampMode,turn:s.turn,fog:s.fog,fx:s.fx,autoLight:s.autoLight});
   }
   function update(reframe=true,instant=false){
  const previous=result?.id;
  result={id:target()};drawPanel();
  if(!car)return;
  applySurface();
  if(reframe||previous!==result.id){
    $('fx').replaceChildren();car.motion(result.id,instant);
  }
}
function frame({project,zones,current,mm,dest,moving,manual,offset,montage}){
  $('stage').classList.toggle('montage',!!montage);
  const layer=$('fx');
  $('stage').classList.toggle('detail',manual||current.r<5.2);
  const hint=manual?'自由视角':moving?'自动构图中':'拖动环视 · 滚轮缩放';
  if(window.pharosLanguage.original($('hint'))!==hint)$('hint').textContent=hint;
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
function jump(page,instant=false){
  if($('menus').inert)expand(false);
  if(page!=='sound')stopSound();s.page=page;if(!location.protocol.startsWith('file'))history.replaceState(null,'','#'+page);$('panel').scrollTop=0;update(true,instant);$('nav').querySelector('.active')?.scrollIntoView({block:'nearest'});
}
$('nav').innerHTML=menus.map(([page,ico,name])=>'<button class="navitem" data-jump="'+page+'">'+icon(ico)+name+'</button>').join('');

$('app').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='model3'||b.id==='site-language')return;
  const d=b.dataset;
  if(b.id==='auto'){
    if(timer){halt();return}
    // Show all three camera transitions before the existing controls tour.
    const order=[1,0,2],start=s.page==='drive'?order.indexOf(s.mode):0;
    const modes=Array.from({length:3},(_,i)=>['drive','mode',order[(start+i+1)%3]]);
    if(s.page!=='drive')modes.unshift(['drive','mode',1]);
    const seq=[...modes,['ride','ride',0],['charge','charge',0],['sound','sideView',0],['light','light',2],['assist','sideView',0],['light','light',0],['drive','mode',2]];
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
    s[d.key]=Number(d.value);
    if(d.key==='light'&&location.protocol!=='file:')history.replaceState(null,'','#'+view(s));if(d.key==='paint')s.paintHex=null;if(d.key==='lampMode'){s.front=s.lampMode>1;s.light=0;}
    if(d.key==='charge'&&s.charging)s.charging=false;
    update(['sideView','mode','ride','light','lampMode','wheel','view','charge'].includes(d.key));
  }else if(d.toggle){
    s[d.toggle]=!s[d.toggle];
    if(d.toggle==='charging'&&!s.charge)s.started=true;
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
    $('subline').textContent=window.pharosLanguage.original($('subline')).replace(/目标 \d+%/,'目标 '+s.limit+'%');
  }
  if(e.target.id==='startHour'){s.hour=Number(e.target.value);s.charging=false;update(false)}
});
$('about').querySelector('button').onclick=()=>$('about').close();
function clock(){ $('time').textContent=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}) }
clock();setInterval(clock,15000);
const pending={};
const pendingRig={save:persist};
const tools=panelTools(s,{group,segment,toggle,setCaption,apply:applySurface,car:()=>car,redraw:drawPanel,pendingRig});
const entry=location.hash.slice(1);
if(entry==='paint'||menus.some(m=>m[0]===entry))s.page=entry;
else if(entry==='ambient'){s.page='light';s.light=2}
else if(entry&&entry!=='launcher'&&location.protocol!=='file:')history.replaceState(null,'','#drive');
drawPanel();
// Keep edits made while the vehicle transfer is in progress.
const vehiclePrefs=[...Object.keys(preferences),'mode','regen','creep','ride','damp','adapt','limit','charge','hour','autoLight'];
let initialSync=true;
function persist(patch){
  if(initialSync)Object.assign(pending,patch);
  else car.mechanics.save(patch);
}
for(const id of ['input','click'])document.addEventListener(id,e=>{
  const el=e.target;
  if(id==='input'){
   if(el.id==='limit'||el.id==='startHour')persist({[el.id==='limit'?'limit':'hour']:+el.value});
   if(el.id==='stageTint'||el.id==='paint10')persist({[el.id==='stageTint'?'stageTint':'paintHex']:el.value});
   return;
  }
  const d=el.closest('button')?.dataset;if(!d)return;
  const key=d.key||d.toggle;
  if(key==='paint')persist({paintHex:paints[s.paint]});
  else if([...vehiclePrefs,'cabin','privacy','finish','lampMode','turn','rear','fog','fx'].includes(key))persist({[key]:s[key]});
});
const desk=desktop({
  target,open(page,instant=false){halt();if($('menus').inert)expand(false);jump(page,instant)},
  park(){halt();stopSound();if($('menus').inert)expand(false);$('fx').replaceChildren()}
});
engine.then(({initScene})=>initScene($('viewport'),frame)).then(async api=>{
  car=api;
 await car.mechanics.connect(delta=>{
  if(initialSync)delta={...delta,...pending};
  if(!initialSync&&('charge' in delta||'hour' in delta))s.charging=false;
  for(const k of [...vehiclePrefs,'stageTint','finish','cabin','privacy','density','exposure','az','mix','lampMode','turn','rear','fog','fx'])if(k in delta)s[k]=delta[k];
  if('paintHex' in delta){
   const i=paints.indexOf(delta.paintHex);
   s.paintHex=i===-1?delta.paintHex:null;
   if(i>=0)s.paint=i;
   if(!initialSync){
     car.setPaint(delta.paintHex);
     if(Object.keys(delta).length===1){
       if(s.page==='paint')drawPanel();
       return;
     }
   }
  }
  if('lampMode' in delta)s.front=s.lampMode>1;
  if(!initialSync)tools.reflect();
  if(!initialSync){
   if([...vehiclePrefs,'stageTint','finish','cabin','privacy','lampMode','turn','rear','fog','fx','paintHex'].some(k=>k in delta))drawPanel();
   applySurface();
  }
 });
 if(window.petOSMode)car.lake.battery(riverBattery);
 initialSync=false;
 if(Object.keys(pending).length)car.mechanics.save(pending);
 if($('menus').inert)car.wide(true);
 update(true,s.page==='drive');$('tour').disabled=false;window.__spatial={car,state:()=>({...s,result})};
 await desk.connect(car);
 window.pharosPreview?.ready(car.lake);
}).catch(err=>{window.pharosPreview?.fail();$('loading').innerHTML='车辆未载入，请检查网络及 WebGL 2。 <a href="" onclick="location.reload();return false">重试</a>';console.error(err)});
