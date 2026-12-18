const rules={"hvac":[true],"tempL":[21,16,30,0.5],"tempR":[23,16,30,0.5],"zonesLinked":[false],"fan":[4,1,7,1],"airDir":[0,0,2,1],"thermalL":[0,-3,3,1],"thermalR":[0,-3,3,1],"focusX":[0,-100,100,1],"focusY":[0,-100,100,1],"surround":[65,0,100,1],"assistMode":[2,0,2,1],"gap":[2,0,4,1],"setSpeed":[80,30,120,5],"ambientOn":[true],"hue13":["#46cfff"],"intensity":[75,0,100,1],"pulse":[false]};
export const preferences=Object.fromEntries(Object.entries(rules).map(([k,[v]])=>[k,v]));
export const view=s=>s.page==='light'&&s.light===2?'ambient':s.page;
const tones=['#46cfff','#5485ff','#af79ff','#ff729e','#ff9857','#ffe4ae','#5fefbe'];
const labels=['冰川蓝','深海蓝','紫藤','玫瑰','日落橙','暖白','薄荷绿'];
const q=id=>document.getElementById(id);
let test,ctx;
function audioMix(s){
 if(!test)return;
 for(const [i,bus] of test.buses.entries()){
   const pan=Math.max(-1,Math.min(1,s.focusX*.008+(i%2?1:-1)*s.surround*.005));
   bus.p.pan.setTargetAtTime(pan,ctx.currentTime,.09);
   bus.g.gain.setTargetAtTime(.032*(1+(i<2?-1:1)*s.focusY*.008),ctx.currentTime,.12);
 }
}
export function stopSound(){
 if(!test)return;
 clearTimeout(test.timer);const t=ctx.currentTime;
 for(const {o,g} of test.buses){g.gain.setTargetAtTime(.0001,t,.03);o.stop(t+.2)}
 test=null;
 if(q('listen'))q('listen').textContent='试听音场';
}
function audition(s){
 if(test){stopSound();return}
 ctx??=new AudioContext();ctx.resume();
 const t=ctx.currentTime;
 test={buses:[],timer:setTimeout(stopSound,12000)};
 for(const [i,f] of [220,329.63,440,554.37].entries()){
   const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner();
   const a=ctx.createGain();g.gain.value=.0001;a.gain.value=.001;
   o.connect(g).connect(a).connect(p).connect(ctx.destination);
   for(let j=0;j<6;j++){
     const at=t+j*2+i*.22;
     o.frequency.setValueAtTime(f*[1,1.12246,.8909,1,1.12246,1][j],at);
     a.gain.setValueAtTime(.001,at);a.gain.linearRampToValueAtTime(1,at+.15);
     a.gain.exponentialRampToValueAtTime(.001,at+1.73);
   }
   o.start(t);test.buses.push({o,g,p});
 }
 audioMix(s);q('listen').textContent='停止试听';
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound()});
const seats=['主驾','副驾','后排'];
const field=s=>s.focusX===0&&s.focusY===0?'全车均衡':s.focusY>32?'后排中心':s.focusX< -32?'主驾侧':s.focusX>32?'副驾侧':'自定义';
const fmt=(k,v,u)=>k.startsWith('temp')?v.toFixed(1)+'°':v+u;
export function panelTools(s,api){
 const {group,segment,toggle,setCaption,apply,car,redraw}=api;
 const rig=()=>car()?.mechanics??api.pendingRig;
 const range=(key,label,u='',type='range')=>{
   const [init,lo,hi,step]=rules[key]||[0,...({X:[-55,105],Z:[0,45],A:[-9,16],d:[0,100]}[key.at(-1)]),1];
   const value=s[key]??rig()?.info().goal[key]??init;
   return '<label class="range13" for="'+key+'"><span>'+label+'</span><output>'+fmt(key,value,u)+'</output><input type="'+type+'" id="'+key+'" data-range="'+key+'" data-unit="'+u+'" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'"></label>';
 };
 function caption(){
  switch(view(s)){
   case 'climate':setCaption('climate','Climate',s.hvac?s.tempL.toFixed(1)+'°  /  '+s.tempR.toFixed(1)+'°':'空调已关闭',s.hvac?['面部','脚部','风挡'][s.airDir]+'送风  ·  风量 '+s.fan+' 档':'');break;
   case 'seat':{
    const h=s.seatSide===0?s.thermalL:s.thermalR;
    setCaption('seat','Seat comfort',seats[s.seatSide]+'座椅',s.seatSide===2?'后排靠背 · 联动前排避让':h===0?'位置与靠背调节':(h>0?'加热':'通风')+'  ·  '+Math.abs(h)+' 档');break;
   }
   case 'sound':setCaption('sound','Spatial sound',field(s),'沉浸强度  '+s.surround+'%');break;
   case 'assist':setCaption('assist','Driver assistance',['辅助关闭','自适应巡航','车道居中'][s.assistMode],s.assistMode?s.setSpeed+' km/h  ·  跟车 '+(s.gap+1)+' 档  ·  模拟':'模拟场景');break;
   case 'ambient':setCaption('ambient','Ambient lighting',s.ambientOn?(labels[tones.indexOf(s.hue13)]||'自定义'):'氛围灯已关闭',s.ambientOn?(s.pulse?'呼吸':'常亮')+'  ·  亮度 '+s.intensity+'%':'');break;
  }
 }
 function render(){
  caption();
  switch(view(s)){
   case 'climate':return '<h2>空调</h2>'+toggle('hvac','空调电源')+
    group('',range('tempL','主驾温度')+range('tempR','副驾温度')+toggle('zonesLinked','温度同步'))+
    group('出风方向',segment('airDir',['面部','脚部','风挡'])+range('fan','风量',' 档'));
   case 'seat':{
    const side=s.seatSide,k=side===0?'driver':'passenger';
    const head='<h2>座椅</h2>'+segment('seatSide',seats);
    if(side===2)return head+group('后排靠背',range('fold','放倒比例','%')+
      '<div class="seg"><button data-seat="0">立起</button><button data-seat="100">全部放倒</button></div><small>放倒时前排座椅自动避让。</small>');
    const h=side===0?'thermalL':'thermalR',v=s[h];
    return head+group('温度调节','<div class="seg">'+['通风','关闭','加热'].map((n,i)=>'<button data-heat="'+(i-1)+'" aria-pressed="'+(Math.sign(v)===i-1)+'" class="'+(Math.sign(v)===i-1?'active':'')+'">'+n+'</button>').join('')+'</div>'+
     (!v?'':'<div class="seg levels">'+[1,2,3].map(n=>'<button data-level="'+n+'" class="'+(Math.abs(v)===n?'active':'')+'">'+n+' 档</button>').join('')+'</div>'))+
     group('',range(k+'X','前后位置',' mm')+range(k+'Z','坐垫高度',' mm')+range(k+'A','靠背角度','°'))+
     '<button data-seat="reset" class="secondary">恢复座椅位置</button>'+(rig()?.info().goal.fold>0?'<small>后排已放倒，前排正自动避让。<button data-seat="0">立起后排</button></small>':'');
   }
   case 'sound':return '<h2>音场设置</h2><div class="seg">'+['全车','主驾','后排'].map((n,i)=>'<button data-place="'+i+'">'+n+'</button>').join('')+'</div>'+
    '<div id="balance" role="group" tabindex="0" aria-label="拖动或用方向键调节音场中心"><span>前</span><i></i><i></i><i></i><i></i><b id="dot"></b><span>后</span></div>'+
    '<small>拖动光点调整声音中心</small>'+range('surround','沉浸强度','%')+'<button id="listen" class="secondary">'+(test?'停止试听':'试听音场')+'</button>';
   case 'assist':return '<h2>自动驾驶</h2>'+segment('assistMode',['关闭','巡航','居中'])+
     group('',range('setSpeed','巡航速度',' km/h')+'<h3>跟车距离</h3>'+segment('gap',['1','2','3','4','5'])+'<div class="limits"><small>近</small><small>远</small></div>')+
     group('模拟演示','<p class="notice13">'+['辅助已关闭，仅显示道路。','巡航模式显示前车和跟车距离。','居中模式同时高亮车道边界和跟车距离。'][s.assistMode]+'仅用于交互演示，不连接实车。驾驶员须持续观察路况。</p>');
   case 'ambient':return toggle('ambientOn','内饰氛围灯')+
     group('灯带颜色','<div class="chips13">'+tones.map((c,i)=>'<button data-tone="'+c+'" style="--tone:'+c+'" aria-label="'+labels[i]+'" aria-pressed="'+(s.hue13===c)+'"></button>').join('')+'</div>'+
     '<label class="studio-picker">自定义颜色<input type="color" id="hue13" value="'+s.hue13+'"></label>'+range('intensity','亮度','%'))+
     group('',toggle('pulse','呼吸效果','灯带亮度缓慢变化'));
  }
  return '';
 }
 function reflect(){
  if(q('dot')){
    q('dot').style.left=(50+.45*s.focusX)+'%';q('dot').style.top=(50+.45*s.focusY)+'%';
    for(const b of document.querySelectorAll('[data-place]')){
     const [x,y]=[[0,0],[-66,-48],[0,58]][+b.dataset.place];b.classList.toggle('active',s.focusX===x&&s.focusY===y)
    }
  }
  for(const el of document.querySelectorAll('[data-range]')){
    const k=el.dataset.range;
    el.value=s[k]??rig()?.info().goal[k]??0;
    el.previousElementSibling.textContent=fmt(k,+el.value,el.dataset.unit);
    el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%');
    if(k.startsWith('driver')||k.startsWith('passenger'))el.disabled=!!rig()?.info().goal.fold&&!k.endsWith('Z');
  }
 }
 function update(p,refresh=false){
   Object.assign(s,p);rig()?.save(p);apply();caption();audioMix(s);
   if(refresh)redraw();else reflect();
 }
 function pose(p,instant=false){
   rig()?.enter(p,instant);rig()?.save(p);car()?.redraw();reflect();
 }
 const panel=q('panel');
 panel.addEventListener('input',e=>{
   const el=e.target,k=el.dataset.range;
   if(el.id==='hue13')return update({hue13:el.value,ambientOn:true});
   if(!k)return;
   if(!(k in preferences))return pose({[k]:+el.value},true);
   const p={[k]:+el.value};
   if(k.startsWith('temp')&&s.zonesLinked)p.tempL=p.tempR=+el.value;
   update(p);
 });
 panel.addEventListener('change',e=>{if(e.target.id==='hue13')redraw()});
 panel.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset,k=s.seatSide===0?'thermalL':'thermalR';
   if(d.heat!=null)update({[k]:+d.heat*(Math.abs(s[k])||2)},true);
   if(d.level)update({[k]:+d.level*Math.sign(s[k])},true);
   if(d.tone)update({hue13:d.tone,ambientOn:true},true);
   if(d.seat!=null){
     const prefix=s.seatSide===0?'driver':'passenger';
     pose(d.seat==='reset'?{[prefix+'X']:0,[prefix+'Z']:0,[prefix+'A']:0}:{fold:+d.seat});redraw();
   }
   if(d.place!=null){
    const [focusX,focusY]=[[0,0],[-66,-48],[0,58]][+d.place];update({focusX,focusY});
   }
   if(b.id==='listen')audition(s);
 });
 const limit=n=>Math.round(Math.max(-100,Math.min(100,n)));
 function move(e){
   const pad=q('balance');if(!pad)return;
   const r=pad.getBoundingClientRect();
   update({focusX:limit(((e.clientX-r.x)/r.width-.5)*222.22),focusY:limit(((e.clientY-r.y)/r.height-.5)*222.22)});
 }
 panel.addEventListener('pointerdown',e=>{
   const pad=e.target.closest('#balance');if(!pad)return;
   pad.setPointerCapture(e.pointerId);move(e);
 });
 panel.addEventListener('pointermove',e=>{if(q('balance')?.hasPointerCapture(e.pointerId))move(e)});
 panel.addEventListener('keydown',e=>{
   if(e.target.id!=='balance')return;
   const dir={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
   if(dir){e.preventDefault();update({focusX:limit(s.focusX+dir[0]),focusY:limit(s.focusY+dir[1])})}
 });
 return {render,reflect,caption};
}
