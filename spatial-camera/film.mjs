import * as T from './vendor.mjs';
import {makeWorld} from './locations.mjs?v=journey1';
import {soundtrack,length} from './score.mjs?v=journey1';

const chapters=[
 [
  "晨光启程",
  "FIRST LIGHT",
  "清晨，第一束光掠过车身。",
  "从出发到回家，电能去了哪里？"
 ],
 [
  "舒适模式",
  "CITY / COMFORT",
  "驶入城区，切换到舒适模式。",
  "频繁起步时，动力来得更柔和。"
 ],
 [
  "运动模式",
  "TUNNEL / SPORT",
  "光影交错，切换到运动模式。",
  "同样的踏板动作，动力响应更快。"
 ],
 [
  "节能模式",
  "COAST / ECO",
  "沿着海岸，保持匀速。",
  "节能模式让加速更温和，减少能耗。"
 ],
 [
  "能量回收",
  "ENERGY RECOVERY",
  "松开加速踏板，电机开始发电。",
  "回收强度越高，减速感越明显。"
 ],
 [
  "即插即充",
  "PLUG IN",
  "抵达车位，接上左后方的充电口。",
  "选择即插即充，电能随即流入电池。"
 ],
 [
  "充电上限",
  "BATTERY / LIMIT",
  "透过车身，看底盘里的电池。",
  "电量达到设定的上限，充电就会停止。"
 ],
 [
  "预约充电",
  "SCHEDULE",
  "想晚一点开始？选择预约充电。",
  "这里设定的是开始时间，并非充满的时间。"
 ],
 [
  "整装待发",
  "NEXT JOURNEY",
  "何时开始，充到多少，都由你决定。",
  "下一程，准备出发。"
 ]
];
const {PI,sin,cos,min,max}=Math,V=T.Vector3,rad=PI/180;
const mix=(a,b,u)=>a+(b-a)*u;
function smooth(a,b,t){const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
// Time, bearing, elevation, radius, vertical lens angle, subject, screen offset, bank.
// Shots join on action. Hard cuts change camera side without traversing the cabin.
const cuts=[
 [0,   [20,0,11.4,24,0,0,.67,.09,0], [55,3,7.25,27,.06,0,.65,.06,0]],
 [5,   [76,4,7.25,26,.14,.35,.74,.04,-1],[112,4,7.64,25,-.18,.35,.69,0,0]],
 [8,   [143,9,8.3,26,0,0,.68,-.035,0],[110,3,7.2,26,0,0,.64,0,0]],
 [12,  [48,10,7.4,28,0,0,.6,.035,0],[12,4,6.44,29,.24,0,.58,.016,0]],
 [16,  [51,0,4.45,21,1.47,.78,.42,.045,-3],[79,1,4.12,24,1.22,.73,.46,.04,-1]],
 [19,  [32,-2,6.45,27,.2,0,.58,.03,-3],[5,1,5.63,28,0,0,.65,0,0]],
 [21.7,[-129,2,6.55,26,-.22,0,.62,0,1],[-164,6,9.6,23,0,0,.7,-.08,0]],
 [24,  [124,34,15.7,27,0,0,.64,-.075,0],[78,8,9.6,26,0,0,.68,.02,0]],
 [28.6,[63,6,8.9,25,.4,0,.64,.055,0],[40,2,7.15,26,0,0,.64,.06,0]],
 [32,  [152,5,7.4,25,0,0,.72,-.03,0],[116,22,6.8,27,0,0,.6,.018,0]],
 [35.8,[107,28,6.8,28,0,0,.54,.04,0],[67,45,7.8,24,0,0,.46,.04,0]],
 [40,  [122,12,8.15,26,-.51,.26,.72,.036,0],[112,8,6.32,23,-1.04,.67,.78,.045,0]],
 [43.1,[116,7,4.94,22,-2.01,.91,.93,.045,0],[99,11,5.35,22,-1.91,.78,.79,.048,0]],
 [46.75,[115,17,6.65,29,-.6,.12,.67,.05,0],[82,49,7.25,27,0,0,.56,.056,0]],
 [52,  [77,56,7.6,25,0,0,.45,.06,0],[95,73,7.96,25,0,0,.42,.055,0]],
 [56,  [116,39,7.7,27,-.19,0,.6,.063,0],[153,10,7.39,26,-.31,0,.7,.055,0]],
 [61,  [113,4,7.7,27,-.38,.15,.66,.024,0],[94,5,8.36,27,-.32,.1,.63,.025,0]],
 [64,  [55,7,7.52,26,.07,0,.68,.052,0],[22,2,8.8,24,0,0,.66,0,0]]
];
function cameraAt(cam,t,w,h){
 const i=cuts.findLastIndex(c=>c[0]<=t);
 const [start,a,b]=cuts[i],end=cuts[i+1]?.[0]??length;
 let u=(t-start)/(end-start);u=.58*u+.42*u*u*(3-2*u);
 const [az,pitch,r,fov,x,y,z,dx,bank]=a.map((v,i)=>mix(v,b[i],u));
 const k=rad*az,el=rad*pitch,aspect=w/h;
 cam.position.set(cos(k)*cos(el)*r,sin(k)*cos(el)*r,.8+r*sin(el));
 cam.up.set(0,0,1);cam.lookAt(x,y,z);cam.rotateZ(bank*rad);
 cam.fov=2*Math.atan(Math.tan(fov*rad/2)*max(1,1.67/aspect))/rad;
 cam.setViewOffset(w,h,-w*dx*min(1,aspect/1.5),h*.032,w,h);
 cam.updateMatrixWorld();
 return i;
}
function hardware(scene){
 const pack=new T.Group(),station=new T.Group();
 scene.add(pack,station);
 const basic=color=>new T.MeshBasicMaterial({color});
 const metal=new T.MeshStandardMaterial({color:0x334353,metalness:.74,roughness:.27});
 const dark=new T.MeshStandardMaterial({color:0x0b1927,metalness:.42,roughness:.35});
 const neon=basic(0x72fff3),amber=basic(0xffce6f);
 const unit=new T.BoxGeometry();
 function add(parent,g,m,x=0,y=0,z=0){
   const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;
 }
 function rect(parent,m,x,y,z,a,b,c){
   const o=add(parent,unit,m,x,y,z);o.scale.set(a,b,c);return o;
 }
 rect(pack,metal,.04,0,.258,2.59,1.49,.157);
 rect(pack,dark,.04,0,.339,2.5,1.41,.025);
 for(const sign of [-1,1]){
   rect(pack,neon,.04,.718*sign,.362,2.54,.017,.014);
   rect(pack,neon,.04+1.26*sign,0,.362,.016,1.43,.014);
   rect(pack,metal,.04,.768*sign,.292,2.61,.051,.14);
 }
 const tile=new T.ShaderMaterial({
   vertexShader:`varying vec3 tint;varying vec2 xy;
   void main(){xy=uv;tint=instanceColor*(.35+.65*normal.z);
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 tint;varying vec2 xy;
   void main(){
     vec2 v=abs(xy-.5);float b=max(v.x,v.y);
     float rib=.28+.24*pow(cos(50.26*xy.y),4.);
     float inset=.13+.55*smoothstep(.31,.45,b);
     vec3 c=tint*(inset+rib);
     c=mix(c,vec3(.42,.68,.75),.55*smoothstep(.47,.49,b));
     c+=tint*.76*(1.-smoothstep(.035,.056,abs(v.x-.33)));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`
 });
 const cells=new T.InstancedMesh(unit,tile,100);
 const caps=new T.InstancedMesh(unit,metal,200);
 const grid=new T.Matrix4();
 for(let i=0;i<100;i++){
   const x=-1.14+Math.floor(i/5)*.124,y=(i%5-2)*.271;
   cells.setMatrixAt(i,grid.makeScale(.107,.244,.073).setPosition(x,y,.386));
   for(let j=0;j<2;j++)caps.setMatrixAt(i*2+j,grid.makeScale(.061,.009,.006).setPosition(x,y+(j-.5)*.185,.424));
 }
 pack.add(cells,caps);
 const marker=rect(pack,amber,0,0,.438,.02,1.49,.019);
 const port=new V(-2.05,.91,.926),source=new V(-3.26,1.55,1.08);
 rect(station,metal,-3.37,1.55,.768,.27,.44,1.536);
 rect(station,dark,-3.214,1.55,.79,.049,.414,1.36);
 rect(station,neon,-3.27,1.77,.84,.038,.02,1.28);
 rect(station,neon,-3.183,1.55,1.34,.013,.277,.031);
 const wire=new T.CatmullRomCurve3([source,new V(-2.93,1.68,.74),new V(-2.57,1.66,.25),new V(-2.23,1.49,.37),new V(-2.07,1.31,.884),port]);
 add(station,new T.CylinderGeometry(.081,.062,.29,32),metal,-2.05,1.051,.926);
 add(station,new T.CylinderGeometry(.075,.084,.105,32),dark,-2.05,1.188,.926);
 add(station,new T.CylinderGeometry(.055,.071,.093,32),metal,-2.05,1.269,.926);
 for(const y of [.953,1.163]){
   const ring=add(station,new T.TorusGeometry(y<1?.098:.067,.012,8,44),neon,-2.05,y,.926);ring.rotation.x=PI/2;
 }
 const flow={time:{value:0},power:{value:0}};
 function energy(parent,curve,thick){
   add(parent,new T.TubeGeometry(curve,92,thick,18,false),new T.ShaderMaterial({
     uniforms:flow,vertexShader:`varying vec2 along;varying float edge;
     void main(){along=uv;vec4 v=modelViewMatrix*vec4(position,1.);
       edge=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));
       gl_Position=projectionMatrix*v;}`,
     fragmentShader:`uniform float time,power;varying vec2 along;varying float edge;
     void main(){
       float pulse=pow(.5+.5*cos(along.x*18.85-time*8.),6.);
       float trace=smoothstep(.78,.97,cos(along.y*25.13));
       vec3 col=vec3(.012,.021,.034)*(.42+pow(1.-edge,2.)*5.);
       col+=power*vec3(.04,.91,.79)*(.02+.26*trace+pulse*(.18+.82*trace));
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`
   }));
 }
 energy(station,wire,.038);
 const wireIn=new T.Group();pack.add(wireIn);
 energy(wireIn,new T.CatmullRomCurve3([port,new V(-1.9,.63,.65),new V(-1.75,.11,.34),new V(-1.21,0,.34)]),.022);
 const regen=new T.Group();pack.add(regen);
 for(const s of [-1,1]){
   energy(regen,new T.CatmullRomCurve3([new V(1.48,s*.79,.35),new V(1.52,s*.44,.43),new V(1.3,s*.24,.39)]),.028);
   const stripe=add(regen,new T.TorusGeometry(.339,.012,9,52),neon,1.48,.927*s,.345);stripe.rotation.x=PI/2;
 }
 const cyan=new T.Color(0x12efc6),empty=new T.Color(0x1d4353),color=new T.Color();
 const beacon=new T.PointLight(0x37fff8,1.9,2);beacon.position.set(-2.15,1.26,1.06);station.add(beacon);
 return (t,limit,fade)=>{
   const charge=68+(limit-68)*smooth(49,54.85,t);
   station.visible=t>=40&&t<64;pack.visible=fade>.015;regen.visible=t<40;
   wireIn.visible=!regen.visible;
   flow.time.value=t;
   flow.power.value=t<40?1:smooth(43.75,44.5,t)*(1-smooth(54.4,54.85,t));
   beacon.intensity=.25+flow.power.value*(1.36+.24*sin(t*8));
   if(pack.visible){
     const soc=t<40?64+smooth(33,39,t)*4:charge;
     for(let i=0;i<100;i++){
       const on=smooth(i-.5,i+.5,soc);
       color.copy(empty).lerp(cyan,on).multiplyScalar(.86+.14*sin(3.8*t-i*.26));
       cells.setColorAt(i,color);
     }
     cells.instanceColor.needsUpdate=true;
     marker.visible=t>=46;marker.position.x=-1.202+2.48*limit/100;
     pack.scale.z=.88+.12*fade;
   }
   return Math.floor(charge);
 };
}
function production({renderer,model,environment,wheels,arch,groundShadow}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.055,480);
 scene.environment=environment;
 const world=makeWorld(scene),battery=hardware(scene);
 const car=model.clone(true);scene.add(car);car.updateMatrixWorld(true);
 const parts=[],rollers=[],clones=new Map();
 const wheelArches=new Set(arch.map(o=>o.m.geometry));
 const shell=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{strength:{value:0},cut:{value:0}},
   vertexShader:`varying vec3 normalV,viewV;varying float height;
    void main(){normalV=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);
      viewV=-p.xyz;height=(modelMatrix*vec4(position,1.)).z;
      gl_Position=projectionMatrix*p;}`,
   fragmentShader:`uniform float strength,cut;varying vec3 normalV,viewV;varying float height;
    void main(){
      float edge=pow(1.-clamp(dot(normalize(normalV),normalize(viewV)),0.,1.),2.6);
      float scan=exp(-abs(height-cut)*59.);
      gl_FragColor=vec4(mix(vec3(.20,.58,.92),vec3(.67,1.,1.),edge+scan),
        strength*(.047+.78*edge+.35*scan));
      #include <colorspace_fragment>
    }`
 });
 const body=car.getObjectByName('body');
 const xray=[];
 function mat(m){
   if(!clones.has(m)){
     const copy=m.clone();
     if(m.name==='Head_Lamp'){copy.emissiveIntensity=3;copy.color.setScalar(.75)}
     if(m.name==='Tail_Lamp')copy.emissiveIntensity=1.65;
     clones.set(m,copy);
   }
   return clones.get(m);
 }
 for(const o of [...body.children]){
   if(!o.isMesh)continue;
   o.material=Array.isArray(o.material)?o.material.map(mat):mat(o.material);
   const materials=[o.material].flat();
   if(materials.some(m=>m.isMeshPhysicalMaterial)||materials.length===2||materials.some(m=>m.name==='Geoextwindow0021Mtl')){
     materials.forEach(world.reflect);
     const ghost=o.clone();ghost.material=shell;ghost.renderOrder=12;body.add(ghost);xray.push(ghost);
   }
   if(!materials.some(m=>/Head_Lamp|Tail_Lamp/.test(m.name)))parts.push(o);
 }
 const solids=[...new Set(parts.flatMap(o=>[o.material].flat()))].map(m=>({m,alpha:m.opacity,transparent:m.transparent,write:m.depthWrite}));
 for(const [key,c] of Object.entries(wheels)){
   const group=car.getObjectByName('wheel_'+key),hub=new T.Group();
   hub.position.copy(c);scene.add(hub);hub.updateMatrixWorld(true);
   for(const o of [...group.children]){
     if(wheelArches.has(o.geometry)){parts.push(o);continue}
     hub.attach(o);
   }
   rollers.push(hub);
   groundShadow(scene,c.x,c.y,1.08,.57,.94);
   groundShadow(scene,c.x,c.y,.6,.38,.99);
 }
 groundShadow(scene,0,0,6.45,2.88,.95,4);groundShadow(scene,0,0,5.4,2.32,.88,5);
 const c=document.createElement('canvas');c.width=c.height=128;
 const cx=c.getContext('2d'),grad=cx.createRadialGradient(64,64,0,64,64,64);
 for(const [r,a] of [[0,1],[.09,.94],[.18,.5],[.35,.18],[.68,.035],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
 cx.fillStyle=grad;cx.fillRect(0,0,128,128);
 const sprite=new T.CanvasTexture(c),lights=[];
 for(const side of [-1,1])for(const front of [true,false]){
   const lamp=new T.Sprite(new T.SpriteMaterial({map:sprite,color:front?0xc6efff:0xff3015,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   lamp.position.set(front?2.1:-2.28,side*(front?.748:.71),front?.636:.875);
   lamp.scale.set(front?1.34:.98,.38,1);scene.add(lamp);lights.push({lamp,front,side});
 }
 const base=body.position.z;
 const flare=new T.Sprite(new T.SpriteMaterial({map:sprite,color:0xff9c52,opacity:.52,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
 flare.scale.set(48,48,1);flare.renderOrder=20;scene.add(flare);
 const carPaint=[...clones.values()].find(m=>m.isMeshPhysicalMaterial);
 function frame(time,state,w,h){
   const t=min(length,max(0,time)),id=min(8,Math.floor(t/8));
   const shot=cameraAt(cam,t,w,h);
   const travel=[t*11,t*9,t*23+.45*(t-16)**2,t*16,16*(t-32)-.85*(t-32)**2,0,0,0,0][id];
   const reveal=smooth(33,35.5,t)*(1-smooth(38.5,40,t))+smooth(46.8,49.7,t)*(1-smooth(56.05,58.4,t));
   for(const {m,alpha,transparent,write} of solids){
     const blend=transparent||reveal>0;
     if(m.transparent!==blend){m.transparent=blend;m.needsUpdate=true}
     m.depthWrite=!reveal&&write;m.opacity=alpha*(1-reveal)**2;
   }
   for(const part of parts)part.visible=reveal<.995;
   for(const ghost of xray)ghost.visible=reveal>0;
   shell.uniforms.strength.value=reveal;shell.uniforms.cut.value=1.48*(1-reveal);
   for(const hub of rollers)hub.rotation.y=travel/.345;
   body.position.z=base+(id<5?.004*sin(travel*1.24):0);
   if(carPaint)carPaint.color.set(state.paint);
   for(const {lamp,front,side} of lights){
     const v=cam.position.clone().sub(lamp.position).normalize();
     lamp.material.opacity=(id===2||id===4?.92:.42)*smooth(.05,.64,v.x*(front?1:-1)+v.y*side*.41)*smooth(-.4,-.04,v.y*side);
   }
   flare.visible=id===0;
   flare.position.copy(cam.position).addScaledVector(new V(-.754,-.657,.137),90);
   world(t,id,travel,cam);
   const soc=battery(t,state.limit,reveal);
   renderer.render(scene,cam);
   return {id,shot,soc,reveal,eye:cam.position.toArray()};
 }
 return frame;
}
const symbols={
 back:'M20 12H4m7-7-7 7 7 7',sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 quiet:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',pause:'M8 5v14M16 5v14',
 play:'M6 4v16l13-8z',prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7L5 19z'
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="'+(id==='pause'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round" d="'+symbols[id]+'"/></svg>';
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
export function createFilm(engine){
 const root=document.createElement('section');
 root.id='screening';root.hidden=true;root.setAttribute('aria-label','自动讲解 · 循光而行');
 root.innerHTML=`
  <div class="film-matte"></div><div class="film-dip"></div>
  <div class="film-label"><div class="film-tag"></div><h2></h2><div class="film-readout"></div></div>
  <button class="film-back">${icon('back')}返回车控</button>
  <div class="film-words"></div>
  <div class="film-controls">
   <button class="film-prev" aria-label="上一章">${icon('prev')}</button>
   <button class="film-run" aria-label="暂停">${icon('pause')}</button>
   <button class="film-next" aria-label="下一章">${icon('next')}</button>
   <span class="film-clock"></span>
   <input class="film-range" aria-label="讲解进度" type="range" min="0" max="72" step="0.1" value="0">
   <span>1:12</span><button class="film-mute" aria-label="静音">${icon('sound')}</button>
  </div>`;
 document.body.append(root);
 const el=name=>root.querySelector('.film-'+name),range=el('range');
 const canvas=engine.renderer.domElement,host=canvas.parentNode,app=document.getElementById('app');
 let frame,ctx,pcm,fetching,live=false,active=false,muted=false,mixBus,position=0,epoch=0;
 let last=-1,width=0,height=0,state,filmFrame,session=0,full=false,scrubbing=false,resume=false,hideTimer;
 const controls=el('controls');
 function wake(){
   clearTimeout(hideTimer);root.classList.remove('quiet');
   if(live)hideTimer=setTimeout(()=>{if(live&&!scrubbing)root.classList.add('quiet')},3200);
 }
 root.addEventListener('pointermove',wake);
 root.addEventListener('pointerdown',wake);
 root.addEventListener('focusin',wake);
 function load(){
   if(!ctx)return Promise.resolve(null);
   if(!fetching)fetching=fetch('./guide.mp3?v=journey1').then(r=>{if(!r.ok)throw Error('Voice asset');return r.arrayBuffer()})
     .then(data=>ctx.decodeAudioData(data)).then(b=>pcm=b).catch(()=>{fetching=null;return null});
   return fetching;
 }
 function show(t){
   if(!active||!frame)return;
   const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
   if(w!==width||h!==height){
     width=w;height=h;engine.renderer.setSize(w,h,false);
   }
   filmFrame=frame(t,state,w,h);
   const {id,shot,soc}=filmFrame,local=t-id*8,line=chapters[id];
   root.dataset.chapter=id;
   if(last!==id){
     el('tag').textContent=String(id+1).padStart(2,'0')+'  /  09     '+line[1];
     root.querySelector('h2').textContent=line[0];last=id;
     el('prev').disabled=id===0;el('next').disabled=id===8;
   }
   const hour=String(state.hour).padStart(2,'0')+':00';
   const detail=[
     '循光而行  ·  纯电之旅','平顺起步','灵敏响应','温和输出',
     '动能 → 电能','左后充电口  ·  连接示意',
     (soc===state.limit?'已达上限  '+soc+'%  ·  充电停止':'电量 '+soc+'%   /   上限 '+state.limit+'%'),'预约启动  '+hour,''
   ][id];
   el('readout').textContent=detail;
   el('words').textContent=local<4?line[2]:line[3];
   el('words').style.opacity=String(smooth(.22,.5,local%4)*(1-smooth(3.76,4,local%4)));
   if(!scrubbing)range.value=String(t);
   range.style.setProperty('--played',t/length*100+'%');
   el('clock').textContent=stamp(t);
   const change=[0,8,16,24,32,40,64,72];
   const dip=(change.includes(id*8)?1-smooth(0,id?.28:.83,local):0)+
     (change.includes(id*8+8)?smooth(7.76,8,local):0);
   el('dip').style.opacity=String(min(1,max(dip,smooth(71,72,t))));
   root.dataset.shot=shot;
 }
 function current(){return live?min(length,mixBus?mixBus.time():position+(performance.now()-epoch)/1000):position}
 function runButton(){
   wake();
   el('run').innerHTML=icon(live?'pause':'play');
   el('run').setAttribute('aria-label',live?'暂停':'继续');
 }
 function stop(){
   position=current();live=false;mixBus?.stop();mixBus=null;runButton();
 }
 function play(){
   if(!active||live||!frame)return;
   if(position>=length)position=0;
   ctx?.resume().catch(()=>{});
   if(ctx?.state==='running')mixBus=soundtrack(ctx,pcm,position,muted);
   epoch=performance.now();live=true;runButton();
 }
 function seek(t){
   if(!active||!frame)return;
   const was=live;stop();position=min(length-.01,max(0,t));show(position);if(was)play();
 }
 function close(){
   if(!active)return;
   active=false;session++;stop();scrubbing=false;resume=false;last=-1;controls.inert=false;
   if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
   full=false;host.prepend(canvas);root.hidden=true;app.inert=false;document.body.classList.remove('in-film');
   engine.restore();document.getElementById('tour').focus({preventScroll:true});
 }
 async function open(options){
   if(active)return;
   const ticket=++session;active=true;state=options;position=width=height=0;
   app.inert=true;root.hidden=false;controls.inert=true;root.prepend(canvas);document.body.classList.add('in-film');
   el('dip').style.opacity=1;el('words').textContent='';el('tag').textContent='PHAROS   /   MODEL 3';
   root.querySelector('h2').textContent='循光而行';el('readout').textContent='正在准备讲解…';el('clock').textContent='0:00';
   el('back').focus({preventScroll:true});
   try{
     try{ctx??=new AudioContext()}catch{}
     const sound=ctx?.resume().catch(()=>{});
     const voice=load();
     if(root.requestFullscreen&&!document.fullscreenElement)root.requestFullscreen().catch(()=>{});
     frame??=production(engine);
     show(0);
     await Promise.race([Promise.all([sound,voice]),new Promise(resolve=>setTimeout(resolve,7000))]);
     if(ticket!==session)return;
     controls.inert=false;
     if(!pcm||ctx?.state!=='running')root.dataset.silent='true';else delete root.dataset.silent;
     if(!document.hidden)play();else runButton();
     if(!pcm)voice.then(b=>{
       if(b&&ticket===session&&ctx?.state==='running'){delete root.dataset.silent;seek(current())}
     });
   }catch(err){console.error(err);close()}
 }
 function tick(){
   if(!active)return;
   if(live){
     const t=current();
     if(t>=length){close();return}
     show(t);
   }else if(root.clientWidth!==width||height!==root.clientHeight)show(position);
 }
 function toggle(){if(live)stop();else play()}
 el('back').onclick=close;el('run').onclick=toggle;
 el('prev').onclick=()=>seek(Math.max(0,last-1)*8);
 el('next').onclick=()=>seek(Math.min(8,last+1)*8);
 el('mute').onclick=()=>{
   muted=!muted;mixBus?.mute(muted);
   el('mute').innerHTML=icon(muted?'quiet':'sound');
   el('mute').setAttribute('aria-label',muted?'打开声音':'静音');
 };
 range.onpointerdown=()=>{scrubbing=true;resume=live;stop()};
 range.oninput=()=>seek(+range.value);
 function done(){if(scrubbing){scrubbing=false;if(resume)play()}}
 range.onchange=range.onpointercancel=range.onlostpointercapture=done;
 document.addEventListener('keydown',e=>{
   if(!active)return;
   wake();
   if(e.key==='Escape')close();
   else if(controls.inert)return;
   else if(e.code==='Space'&&e.target!==range)toggle();
   else if(e.key==='ArrowLeft'&&e.target!==range)seek(current()-5);
   else if(e.key==='ArrowRight'&&e.target!==range)seek(current()+5);
   else return;
   e.preventDefault();e.stopImmediatePropagation();
 },true);
 document.addEventListener('fullscreenchange',()=>{
   if(document.fullscreenElement===root)full=true;
   else if(active&&full)close();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&live)stop()});
 window.addEventListener('pagehide',close);
 return {open,close,tick,seek,toggle,get active(){return active},
   info:()=>({active,playing:live,muted,voice:!!pcm,time:current(),...filmFrame})};
}
