(() => {
'use strict';
const $=s=>document.querySelector(s);
const lang=$('#lang'),motion=$('#motion'),sky=$('#sky'),field=$('#points');
const still=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=still.matches,paused=reduced,english=true,syncTilt;
const language=value=>/^(zh|en)(-|$)/i.exec(value)?.[1].toLowerCase();
const requested=language(params.get('lang'));
for(const e of document.querySelectorAll('[data-zh]'))e.dataset.en=e.textContent;
function locale(en){
  english=en;
  document.documentElement.lang=en?'en':'zh-CN';
  for(const e of document.querySelectorAll('[data-en]'))e.textContent=e.dataset[en?'en':'zh'];
  $('#wordmark').setAttribute('aria-label',en?'PHAROS · Scatter and reform the letters':'PHAROS · 点击散开并螺旋重组');
  lang.textContent=en?'中文':'EN';
  lang.setAttribute('aria-label',en?'切换到中文':'Switch to English');
  $('#work').setAttribute('aria-label',en?'Selected works':'精选作品');
  $('#nyc').href='./nyc-4dgs-preview/?lang='+(en?'en':'zh');
  for(const card of document.querySelectorAll('.project:not(#nyc)')){
    const href=card.getAttribute('href');
    if(!href.startsWith('./'))continue;
    const url=new URL(href,location.href);
    url.searchParams.set('lang',en?'en':'zh');
    card.setAttribute('href',href.split(/[?#]/)[0]+url.search+url.hash);
  }
  $('#previous-work').setAttribute('aria-label',en?'Previous projects':'上一组作品');
  $('#next-work').setAttribute('aria-label',en?'Next projects':'下一组作品');
  motion.classList.toggle('paused',paused);
  motion.setAttribute('aria-label',paused?(en?'Play motion':'播放动效'):(en?'Pause motion':'暂停动效'));
  $('.art').setAttribute('aria-label',en?'3D particles':'三维粒子场景');

  motion.title=motion.getAttribute('aria-label');
  syncTilt?.();
}

let saved;
try{saved=language(localStorage.getItem('pharos-site-language'))||language(localStorage.getItem('pharos-preview-language'))}catch{}
locale((requested||saved||'en')==='en');
lang.onclick=()=>{
  locale(!english);resize();
  const choice=english?'en':'zh';
  try{
    localStorage.setItem('pharos-site-language',choice);
    localStorage.setItem('pharos-preview-language',choice);
  }catch{}
  {
    const page=new URL(location.href);page.searchParams.set('lang',choice);
    history.replaceState(history.state,'',page);
  }
};
const ctx=sky.getContext('2d',{alpha:false});
const gl=field.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:true,preserveDrawingBuffer:false});
const TAU=2*Math.PI,{sin,cos,exp,max,min,abs}=Math;
let seed=42;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const signed=()=>2*rand()-1;
let W,H,D,X,Y,L,base,compact,stored,program,buffer,data,waterEnd,towerEnd;
let t=0,mx=0,my=0,tx=0,ty=0,raf=0,last=0,hover=null,glint=0,glintX=.5;
let stage,manual=false;
const tripod=pharosDrift(),wind=pharosWind();
syncTilt=pharosTilt(wind,$('#tilt'),$('#tilt-note'),()=>paused,()=>english);
const bp=()=>{
  const el=$('.art');W=el.clientWidth;H=el.clientHeight;
  D=min(devicePixelRatio||1,1.7);compact=W<=700;
  const origin=$('.frame').getBoundingClientRect();
  const work=$('#work').getBoundingClientRect().top-origin.top;
  const title=$('.title').getBoundingClientRect();
  const header=$('header').getBoundingClientRect().bottom-origin.top;
  const small=compact&&!(innerHeight<=490&&W>=innerHeight);
  const gutter=max(10,min(W,H)*.022);
  const bottom=min(innerHeight,work)-gutter;
  const top=small?title.bottom-origin.top+gutter:header+gutter;
  const left=small?gutter:max(W*.44,title.right-origin.left+gutter);
  const right=W-gutter;
  base=small?work-H*.069:min(H*.665,work-H*.057);
  X=W*(small?.735:.725);
  L=max(1,min(base-H*(small?.245:.207),W*(small?.59:.382),H*.45));
  Y=base-L;
  const copy={x:title.left-origin.left,y:title.top-origin.top,
    right:title.right-origin.left,bottom:title.bottom-origin.top};
  stage={left,right,top,bottom:max(top+1,bottom),small,L,W,H,copy,header,work};
};
function layer(){
  const c=document.createElement('canvas');c.width=sky.width;c.height=sky.height;
  const g=c.getContext('2d');g.scale(D,D);return g
}
function glow(g,x,y,r,color,alpha=1,aspect=1){
  g.save();g.translate(x,y);g.scale(1,aspect);
  const stop=g.createRadialGradient(0,0,0,0,0,r);stop.addColorStop(0,color+alpha+')');stop.addColorStop(.29,color+(alpha*.38)+')');stop.addColorStop(.69,color+(alpha*.085)+')');stop.addColorStop(1,color+'0)');
  g.fillStyle=stop;g.fillRect(-r,-r,r*2,r*2);g.restore();
}
const cold='rgba(71,101,125,',amber='rgba(193,177,151,',ivory='rgba(250,238,215,';
function dot(g,x,y,size,color,alpha){
  g.globalAlpha=alpha;g.fillStyle=color;
  if(size<1.5)g.fillRect(x,y,size,size);
  else {g.beginPath();g.arc(x,y,size/2,0,TAU);g.fill()}
}
function night(){
  const g=layer();
  g.fillStyle='#070c12';g.fillRect(0,0,W,H);
  glow(g,X,Y+.45*L,W*.6,cold,.26,.62);
  glow(g,W*.12,base,W*.48,cold,.16,.49);
  glow(g,X,base,W*.42,cold,.38,.12);
  glow(g,X,Y,L*.67,amber,.14);
  // Star field with a faint diagonal band of dust.
  for(let i=0;i<W*H/475;i++){
    const x=rand()*W,y=rand()*base,k=rand()**5;
    dot(g,x,y,.48+k*1.3,rand()<.18?'#dcd1ba':'#b4c6d4',.09+rand()*.58);
    if(k>.89){g.globalAlpha=1;glow(g,x,y,5,cold,.32)}
  }
  for(let i=0;i<9100;i++){
    const x=rand()*W,y=Y-(x-X)*.44+L*(signed()+signed()+signed())*.24;
    dot(g,x,y,rand()*1.35,'#8ea1ae',rand()*.22);
  }
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
    g.globalAlpha=rand()*.013;g.fillStyle='#cbdae3';g.fillRect(x,y,2,2);
  }
  g.globalAlpha=1;
  // Broken orbital arcs and etched navigational ticks, centred on the lantern.
  for(const [r,a,b,opacity] of [[.58,-2.87,.6,.18],[.585,-2.62,-1.85,.46],[.76,-1.52,1.74,.16],[.98,3.5,5.27,.13]]){
    g.strokeStyle='rgba(177,191,204,'+opacity+')';g.lineWidth=.7;
    g.beginPath();g.arc(X,Y,L*r,a,b);g.stroke();
    for(let i=0;i<200;i++){
      const th=i/200*TAU-Math.PI;if(th<a||th>b)continue;
      const k=L*r;
      g.beginPath();g.moveTo(X+k*cos(th),Y+k*sin(th));g.lineTo(X+(k+(i%10?3:8))*cos(th),Y+(k+(i%10?3:8))*sin(th));g.stroke()
    }
  }
  for(const [u,v] of [[-.41,-.29],[.47,-.32],[-.83,.05],[.61,.36],[-1.95,-.03]]){
    const x=X+L*u,y=Y+L*v;
    glow(g,x,y,13,ivory,.25);glow(g,x,y,9,ivory,.6,.078);glow(g,x,y,1,ivory,.73,9);
  }
  return g.canvas;
}
// Camera coordinates use the lantern as the world origin, with +Y down.
// Projection and picking share the same pivot, rotation and focal length.
const art=$('.art'),lens=$('#lens'),marker=$('#marker');
const focal=1350,pivot=155,waterY=362,clamp=(v,a,b)=>max(a,min(b,v));
const home={yaw:0,pitch:.085,zoom:1,dx:0,dy:0};
const cam={...home},target={...home},kinetic=pharosKinetics();
let select=null,sceneDirty=true;
const pose={};
const streams=pharosStreams(gl,ctx,project);
const lantern=pharosLantern(ctx,lens,project);
const joints=pharosMotion(),scan=pharosSurvey();
const optics=pharosOptics(gl,ctx,kinetic,wind,lantern,joints,scan);
const letters=particleWord(gl,ctx,$('#wordmark'),()=>{sceneDirty=true;sync()},still,wind);
// Form IDs are stable so the original project deep links never change.
const shapes=['lighthouse','car','nyc','anchor17','reality','pets'];
const captions=[['灯塔','Model 3','纽约天际线','白昼锚点巡卫','第五大道回放','拉布布'],
  ['lighthouse','Model 3','New York skyline','Anchor17 Sentry','Fifth Avenue replay','LABUBU']];
const widgets=[null,'camera-project','nyc','anchor17','reality-project','pets-project'];
let form=0,flight=null,tapTimer=0,waiting=false,failed=false;
const idleMs=30000;
let touring=false,returnHome=false,returning=false,idleSince=0,landedAt=-Infinity,arrived=0,scanSkip=false;
let clouds=[],drift,sculptureBuffers=[],cityBuffer,burstBuffer;
// One growth field per destination. Resizing invalidates the cloud,
// including during the short contour fade after a landing.
let growing,buds,budBuffer,contextLost=false;
function prepareGrowth(){
  if(!flight&&t-landedAt>=streams.fadeTime)return;
  const id=flight?.to??form,target=clouds[id];
  if(target===growing)return;
  buds=Tide.nursery(id,target);
  growing=target;
  if(gl){
    if(budBuffer)gl.deleteBuffer(budBuffer);
    budBuffer=upload(buds);
  }
}
const models={1:{file:'sedan.bin',bytes:717000,build:PharosShapes.car},
  3:{file:'guardian.bin',bytes:594000,build:PharosShapes.guardian}};
// Both legacy files were the same size. Reject stale layouts before
// assigning samples to the joint uniforms. A failed load can be retried.
function validLayout(model,bytes){
  if(bytes.byteLength!==model.bytes)return false;
  const car=model===models[1],stride=car?10:9,tags=new Uint8Array(bytes);
  let seen=0;
  for(let i=stride-1;i<tags.length;i+=stride){
    const tag=tags[i],material=tag&15;
    if(car&&(material===5||material>11))return false;
    seen|=1<<(tag>>4);
  }
  return seen===(car?7:8191);
}
const lerp=(a,b,t)=>a+(b-a)*t;
function ramp(a,b,v){const x=clamp((v-a)/(b-a),0,1);return x*x*(3-2*x)}
function geometry(){
  const n=towerEnd-waterEnd;
  growing=null;
  clouds=[PharosShapes.tower(data,waterEnd,n),null,PharosShapes.city(n),null,null,PharosShapes.companion(n)];
  for(const [id,model] of Object.entries(models))if(model.data)clouds[id]=model.build(n,model.data);
  if(models[1].data)clouds[4]=PharosShapes.replay(n,models[1].data);
  drift=PharosShapes.burst(n);
  if(!gl)return;
  for(const v of [...sculptureBuffers,burstBuffer,cityBuffer])if(v)gl.deleteBuffer(v);
  cityBuffer=upload(clouds[2].walls);
  sculptureBuffers=clouds.map(upload);burstBuffer=upload(drift);
}
function upload(vertices){
  if(!vertices||!gl||contextLost)return null;
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,joints.pack(vertices),gl.STATIC_DRAW);return b;
}
function loadModel(id){
  const m=models[id];
  if(m.pending)return m.pending;
  m.pending=fetch('./'+m.file+'?v=motion-1').then(r=>{
    if(!r.ok)throw Error(m.file+' '+r.status);
    return r.arrayBuffer();
  }).then(bytes=>{
    if(!validLayout(m,bytes))throw Error(m.file+' incompatible');
    clouds[id]=m.build(towerEnd-waterEnd,bytes);
    m.data=bytes;
    sculptureBuffers[id]=upload(clouds[id]);
    if(id===1){
      clouds[4]=PharosShapes.replay(towerEnd-waterEnd,bytes);
      sculptureBuffers[4]=upload(clouds[4]);
    }
  }).catch(()=>{m.pending=null});
  return m.pending;
}
function weight(id){
  if(!flight)return Number(form===id);
  if(form===id)return 1-ramp(.016,.137,flight.p);
  if(flight.to!==id)return 0;
  return id===5?ramp(.767,.944,flight.p):ramp(.806,.971,flight.p);
}
function stageMix(){
  return flight?lerp(Number(form!==0),Number(flight.to!==0),flight.shot.mix):Number(form!==0);
}
function mark(id,prepare=false){
  const detail={id:widgets[id],prepare,instant:paused||reduced};
  art.dispatchEvent(new CustomEvent('pharos-arrival',{detail}));
}
function endTour(){
  const announce=touring||waiting;
  touring=returnHome=false;
  delete art.dataset.tour;
  clearTimeout(tapTimer);
  waiting=false;
  if(announce)labels();
}
async function transform(to=Tide.next(form)){
  if(flight||waiting)return;
  catchCamera();
  clearTimeout(tapTimer);select=null;lastTap=null;failed=false;
  if(!clouds[to]){
    // A slow fetch may outlive an Escape, a drag or a second request.
    const request={};
    waiting=request;labels();await loadModel(to===4?1:to);
    if(waiting!==request)return;
    waiting=false;
    if(!clouds[to]){endTour();failed=true;labels();return}
  }
  if(to&&!reduced){touring=true;art.dataset.tour='true'}
  const from={...cam,yaw:Math.atan2(sin(cam.yaw),cos(cam.yaw))};
  manual=returning=false;
  flight={to,p:0,elapsed:0,from,shot:Tide.frame(0,to,form),instant:reduced||paused};
  landedAt=-Infinity;
  Object.assign(cam,home);Object.assign(target,home);
  art.dataset.next=shapes[to];
  art.removeAttribute('data-hit');
  labels();change();
}
function advance(dt,now=performance.now()){
  if(!flight){
    // Use wall time while the page is visible. The animation delta is capped
    // on a slow device and must not make a 30-second pause last longer.
    if(!paused&&!waiting&&!pointers.size&&now-idleSince>=idleMs){
      idleSince=now;
      if(touring&&form&&!reduced)transform();
      else if(manual||select){returning=true;reset()}
    }
    return;
  }
  if(!paused)flight.elapsed+=dt;
  const prev=flight.p;
  flight.p=flight.instant||reduced?1:clamp(flight.elapsed/Tide.routes[flight.to].duration,0,1);
  flight.shot=Tide.frame(flight.p,flight.to,form);
  if(!flight.to&&prev<.5&&flight.p>=.5){
    // Reset while the camera is between subjects, before the tower is visible.
    tripod.reset();kinetic.clear();select=null;manual=false;
    Object.assign(cam,home);Object.assign(target,home);
  }
  const copy=flight.shot.copy;
  $('.title').style.opacity=copy;
  $('#wordmark').style.pointerEvents=copy>.8?'auto':'none';
  if(prev<.16&&flight.p>=.16)art.dispatchEvent(new Event('pharos-departure'));
  if(prev<.733&&flight.p>=.733)mark(flight.to,true);
  if(prev<.85&&flight.p>=.85)mark(flight.to);
  if(flight.p<1){if(!paused)sceneDirty=true;return}
  landedAt=flight.instant||reduced?-Infinity:t;
  if(flight.to===4)scanSkip=paused||reduced;
  arrived=t;form=flight.to;flight=null;delete art.dataset.next;art.dataset.form=shapes[form];
  idleSince=now;
  if(!form){
    endTour();reset();
    art.removeAttribute('data-hit');
    mark(0,true);mark(0);
  }else if(returnHome){
    returnHome=false;transform(0);
  }
  labels();
}
// The gesture clock also drives the last frames of the outgoing pose.
// Pausing freezes it, and each landing starts a new gesture.
function wink(){
  if(form!==5||reduced)return 0;
  const beat=(t-arrived)%10.6;
  return ramp(2.12,2.34,beat)*(1-ramp(2.69,2.98,beat));
}
const traffic=PharosShapes.traffic();
let lightBuffer;
// Both transient light fields use a single streaming buffer in world space.
function exposure(){
  if(form===4)return scan.lights();
  const p=flight?.p||0;
  const visibility=flight?.to===2?ramp(.845,.989,p):form===2?1-ramp(.006,.104,p):0;
  if(!visibility)return;
  return traffic(reduced?0:t,visibility);
}
function drawParticles(){
  const {attr}=program;
  function bind(b,stride,keys){
    gl.bindBuffer(gl.ARRAY_BUFFER,b);
    keys.forEach((key,i)=>{
      gl.enableVertexAttribArray(attr[key]);
      gl.vertexAttribPointer(attr[key],4,gl.FLOAT,false,stride,i*16);
    })
  }
  wind.send(gl,program);kinetic.send(gl,program);
  gl.uniform4fv(program.survey,scan.state);
  gl.uniform1f(program.tower,weight(0));
  gl.uniform4f(program.lamp,lantern.x,lantern.z,lantern.glare,lantern.core);
  gl.uniform1f(program.aim,pose.aim);
  gl.uniform1f(program.immersion,flight?.shot.wide||0);
  gl.uniform1f(program.progress,flight?.p||0);
  Tide.bind(gl,program,flight?.shot);
  gl.uniform1i(program.subject,0);
  for(const key of ['info','finishPos','finishColor','finishInfo','drift','bud'])gl.disableVertexAttribArray(attr[key]);
  bind(buffer,32,['pos','color']);
  if(!flight||flight.shot.wide<.999)gl.drawArrays(gl.POINTS,0,waterEnd);
  gl.drawArrays(gl.POINTS,towerEnd,data.length/8-towerEnd);
  // The skyline uses building geometry for occlusion. Draw its facades and
  // roofs into depth, then keep additive blending for their visible lights.
  const city=flight?.to===2?ramp(.628,.823,flight.p):weight(2);
  if(city>0){
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.colorMask(false,false,false,false);
    gl.disableVertexAttribArray(attr.color);
    bind(cityBuffer,16,['pos']);
    gl.drawArrays(gl.TRIANGLES,0,clouds[2].walls.length/4);
    gl.colorMask(true,true,true,true);
    gl.depthMask(false);
  }
  gl.uniform1f(program.city,city);
  gl.uniform1i(program.subject,1);
  gl.uniform4fv(program.links,joints.links);
  bind(sculptureBuffers[form],48,['pos','color','info']);
  bind(sculptureBuffers[flight?.to??form],48,['finishPos','finishColor','finishInfo']);
  bind(burstBuffer,16,['drift']);
  if(flight)bind(budBuffer,16,['bud']);
  // Depth-only splats occlude the solid parts of each foreground subject.
  // No opacity or depth write is applied to detached grains.
  const landing=flight?.to===1||flight?.to>=3?ramp(.621,.806,flight.p):0;
  const solid=max(weight(1),weight(3),weight(4),weight(5),landing);
  const [ex,ey]=clouds[5].eye;
  gl.uniform3f(program.wink,ex,ey,wink());
  gl.uniform1f(program.solid,solid);
  if(solid>.02){
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
    // Shared depth mask. No colour fill behind the light points.
    gl.colorMask(false,false,false,false);
    gl.uniform1i(program.occlusion,1);gl.drawArrays(gl.POINTS,0,towerEnd-waterEnd);
    gl.uniform1i(program.occlusion,0);gl.colorMask(true,true,true,true);
    gl.depthMask(false);
  }
  gl.drawArrays(gl.POINTS,0,towerEnd-waterEnd);
  if(city>0||form===4){
    const lights=exposure();
    if(lights?.length){
      gl.uniform1i(program.subject,0);
      for(const key of ['info','finishPos','finishColor','finishInfo','drift','bud'])gl.disableVertexAttribArray(attr[key]);
      bind(lightBuffer,32,['pos','color']);
      gl.bufferData(gl.ARRAY_BUFFER,lights,gl.STREAM_DRAW);
      gl.drawArrays(gl.POINTS,0,lights.length/8);
    }
  }
  if(city>0||solid>.02){gl.depthMask(true);gl.disable(gl.DEPTH_TEST)}
}
function surveyAge(){
  if(reduced)return 6;
  if(form!==4)return 0;
  return (scanSkip?5:0)+t-arrived;
}
function camera(){
  const {yaw,pitch,zoom,dx,dy}=cam;
  const shot=flight?.shot,wide=shot?.wide||0;
  const current=tripod.frame(form,clouds[form].hull,stage,focal,pivot);
  const next=flight?tripod.frame(flight.to,clouds[flight.to].hull,stage,focal,pivot):current;
  const blend=k=>lerp(current[k],next[k],shot?.mix||0);
  const start=shot?.start||0,first=flight?.from||home;
  const pan=blend('yaw')*(1-wide),tilt=(blend('pitch')-home.pitch)*(1-wide);
  const az=pan+yaw+start*first.yaw+(shot?.yaw||0);
  const el=clamp(tilt+pitch+start*(first.pitch-home.pitch)+(shot?.pitch??home.pitch)-home.pitch,flight?-.72:0,1.24);
  // Frame the observer first, then open up as it finds the adjacent lanes.
  const framing=shot?.to===4?ramp(.743,.97,shot.p):form===4?(shot?.start??1):0;
  const close=framing*(1-ramp(.29,3.28,surveyAge()));
  const dolly=clamp((zoom+start*(first.zoom-1))*(shot?.zoom||1)*(1+.40*close),.55,3.4);
  const unit=lerp(blend('unit'),min(H*.00103,W*(compact?.00142:.00078)),wide)*(shot?.focal||1);
  const center=lerp(blend('cx'),W*(.5+(shot?.shift||0)),wide);
  const line=lerp(blend('cy'),min(stage.work*.67,H*(shot?.track||.43)),wide);
  const roll=shot?.roll||0;
  // Translate the lens off axis. Compensate at the focus plane so that
  // nearby filaments track faster than the distant end of the curve.
  const eyeX=shot?.eyeX||0,eyeY=shot?.eyeY||0,follow=unit*dolly*.8;
  Object.assign(pose,{c:cos(az),s:sin(az),up:sin(el),flat:cos(el),cr:cos(roll),sr:sin(roll),
    unit,az,pan,tilt,aim:pivot,distance:focal/dolly,eyeX,eyeY,destination:next,
    cx:center+dx+first.dx*start+(eyeX*cos(roll)-eyeY*sin(roll))*follow,
    cy:line+dy+first.dy*start+(eyeY*cos(roll)+eyeX*sin(roll))*follow});
  // Catch the approaching tip in the clear area of the stage, then let
  // the tripod take over. Keep the vanishing point free of the copy.
  if(shot){
    const {p,mode,limits}=shot;
    const catchUp=ramp(.456,.657,p)*(1-ramp(.706,.92,p));
    if(catchUp>0){
      const u=lerp(limits[0],limits[1],.837+.162*ramp(.487,.693,p));
      const tip=project(...Tide.rail(shot,u,0));
      const X=W*(stage.small?.5:[.555,.435,.561,.486,.583,.554][mode]);
      const Y=lerp(stage.header,stage.work,[.43,.575,.631,.562,.578,.626][mode]);
      const influence=catchUp*ramp(125,479,tip.d);
      pose.cx+=W*.53*Math.tanh((X-tip.x)/(W*.53))*influence;
      pose.cy+=H*.74*Math.tanh((Y-tip.y)/(H*.74))*influence;
    }
  }
}
function project(x,y,z){
  const {c,s,up,flat,cx,cy,distance,unit,cr,sr}=pose;
  const across=x*c-z*s-pose.eyeX,depth=x*s+z*c,level=(y-pose.aim)*flat+depth*up-pose.eyeY;
  const d=distance+(y-pose.aim)*up-depth*flat;
  const scale=focal*unit/max(1,d);
  return {x:cx+(across*cr-level*sr)*scale,y:cy+(level*cr+across*sr)*scale,scale,d};
}
const profile=[[-59,0],[-49,2],[-47,7],[-42,9],[-39,12],[-32,18],[-26,24],[-23,24],[-21,29],[-19,28],[-17,20],[16,20],[18,27],[22,27],[24,33],[28,33],[31,27],[41,21],[47,21],[50,25],[53,25],[56,22],[129,25],[131,28],[135,28],[137,25],[212,30],[214,33],[219,33],[221,30],[299,38],[301,42],[307,42],[309,39],[342,44],[345,53],[351,53],[353,57],[365,61]];
function radius(y){
  for(let i=1;i<profile.length;i++){const [h,w]=profile[i],[a,b]=profile[i-1];if(y<=h)return b+(y-a)/(h-a)*(w-b)}
  return 60;
}
function particles(){
  seed=420;
  const points=[];
  // Records store XYZ, kind (ocean, wall, mist, rock, star), RGB and diameter.
  function add(x,y,z,kind,rgb,size,a=1){
    points.push(x,y,z,kind,rgb[0]*a,rgb[1]*a,rgb[2]*a,size);
  }
  const gold=[.86,.79,.68],ivory=[1,.946,.86],blue=[.51,.615,.69],white=[.85,.90,.93];
  // Circles of water particles, denser close to the island.
  for(let j=0;j<(compact?166:242);j++){
    const r=35+2200*(j/(compact?166:242))**1.26;
    const n=Math.ceil(TAU*r/((compact?6:3.6)+r*.0028));
    const offset=rand();
    for(let i=0;i<n;i++){
      const a=TAU*(i+offset+rand()*.86)/n;
      const dist=r+rand()*(j%6?3.2:.85);
      add(cos(a)*dist,waterY,sin(a)*dist,0,[rand(),j%6===0?1:.18,rand()],.95+rand()*1.3);
    }
  }
  waterEnd=points.length/8;
  // Fully turned profile, including windows around the back and balcony rails.
  for(let y=-58;y<=356;y+=1.06){
    const r=radius(y),rim=abs(radius(y-.98)-r)>.7||[24,28,41,52,131,135,218,303,346].some(n=>abs(n-y)<1.4);
    const windowY=[71,103,167,254,326].some(w=>abs(y-w)<7);
    const n=Math.ceil(TAU*r*.81);
    for(let i=0;i<n;i++){
      const a=TAU*(i+rand())/n;
      const window=windowY&&cos(4*(a-1.46))>cos(4*3.3/r);
      if(!rim&&!window&&y>52&&rand()>.78)continue;
      const lit=cos(7*a)*.13+.4+max(0,-cos(a))*.29;
      const warm=rim||y<36||cos(a)<-.83||rand()<.12;
      const col=warm?(i%3===1?gold:ivory):cos(a)<-.28?white:blue;
      if(window&&rand()<.46)continue;
      add((r+signed()*.48)*cos(a),y+signed()*.5,r*sin(a),1,window?gold:col,
        (window?2.05:.7+rand()*1.38)*(rim?1.22:1),window?1:(rim||y<36?.95:lit)*(.35+rand()*.81));
    }
  }
  for(const [h,r] of [[23,33],[130,29],[300,43]]){
    for(let i=0;i<480;i++){
      const a=TAU*i/480,x=r*cos(a),z=r*sin(a);
      add(x,h-10,z,1,ivory,1.25,.9);
      if(i%15===0)for(let n=0;n<11;n++)add(x,h-n,z,1,gold,1.46,.94);
    }
  }
  for(let i=0;i<12400;i++){
    const y=rand()*346,r=radius(y),a=y*.052+signed()**3*.68+rand()*.25;
    const spiral=i%3===0;
    const ang=spiral?a:rand()*TAU,dist=r+(spiral?13+rand()*47:rand()**3*64);
    add(dist*cos(ang),y+signed()*(spiral?6:10),dist*sin(ang),2,rand()>.35?gold:blue,
      .63+rand()**4*1.84,rand()*(spiral?.92:.37));
  }
  // An irregular elliptical outcrop, with a rocky silhouette from every azimuth.
  for(let i=0;i<(compact?15500:31500);i++){
    const a=rand()*TAU,r=rand()**.64,x=cos(a)*r*221,z=sin(a)*r*121;
    const y=371-45*exp(-3*r*r)+sin(x*.037+z*.016)*9+sin(x*.111+z*.047)*4+sin(x*.181-z*.13)*2+rand()**3*19;
    add(x,y,z,3,rand()<.36?gold:blue,.64+rand()*1.65,(.29+rand()*.62)*(1-r**2));
  }
  towerEnd=points.length/8;
  for(let j=0;j<(compact?470:1300);j++)add(rand(),rand(),rand(),4,rand()>.46?gold:blue,rand());
  data=new Float32Array(points);
  PharosShapes.accents(data,8,towerEnd*8+4);
}
function compile(){
  program=gl.createProgram();
  function shader(type,source){
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  const inks=PharosShapes.patina.map(c=>'vec3('+c.map(x=>x.toFixed(3))+')');
  shader(gl.VERTEX_SHADER,`
  precision highp float;
  attribute vec4 pos;
  attribute vec4 color;
  attribute vec4 info;
  attribute vec4 finishPos;
  attribute vec4 finishColor;
  attribute vec4 finishInfo;
  attribute vec4 drift,bud;
  uniform bool subject,occlusion;
  uniform float solid;
  uniform vec3 wink;
  uniform vec4 links[24];
  vec3 rotateLink(vec3 p,vec4 q){
    return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);
  }
  uniform float progress;
  uniform float tower;
  uniform vec4 lamp;
  uniform float city;
  uniform vec4 view; // width, height, device pixel ratio, world scale
  uniform vec4 origin; // screen center, distance, time
  uniform vec4 rot;
  uniform vec4 light;
  varying vec4 tint;
  varying float halo;
  ${kinetic.vertex}
  ${Tide.waveGL}
  ${wind.glsl}
  // These palettes are procedural. Their seeds belong to the particle,
  // never to the frame, the camera position or a passing wave.
  vec3 fleck(vec3 c,float seed){
    if(seed>=.15||abs(c.r-c.b)<=.12*max(c.r,c.b))return c;
    vec3 hue=c.r>c.b
      ? (seed<.05 ? ${inks[0]} : ${inks[1]})
      : (seed<.05 ? ${inks[2]} : ${inks[3]});
    vec3 luma=vec3(.213,.715,.072);
    return hue*(dot(c,luma)/dot(hue,luma));
  }
  // x is the advancing front, y the moving camera's local Z. z and w
  // are the retained map and the light of the current sweep.
  uniform vec4 survey;
  float rangeAt(vec3 p){
    p-=vec3(0.,135.,survey.y);
    return length(p*vec3(1.,.734846923,.916515139));
  }
  bool observer(float link){
    return (link>=1.&&link<=3.)||link==10.;
  }
  // Project the undisturbed source so the front crosses the same part of
  // the screen as the text. Rotate its displacement back into world space.
  vec4 airAt(vec3 point,float seconds,float grain){
    vec2 turn=vec2(point.x*rot.y-point.z*rot.x,point.x*rot.x+point.z*rot.y);
    float d=origin.z+(point.y-aim)*rot.z-turn.y*rot.w;
    vec2 xy=vec2(turn.x,(point.y-aim)*rot.w+turn.y*rot.z);
    vec2 uv=(origin.xy+xy*1350.*view.w/max(80.,d))/view.xy;
    vec4 air=breeze(uv,seconds,grain,origin.w);
    air.xz=vec2(air.x*rot.y+air.z*rot.x,air.z*rot.y-air.x*rot.x);
    return air;
  }
  void main(){
    slant=vec2(0.,1.);stretch=1.;tail=vec4(0.);pen=vec3(0.);halo=1.;
    float t=origin.w;
    vec3 p=pos.xyz;
    float sz=color.w,alpha=1.;
    vec3 col=color.rgb;
    float sw=rot.x,cw=rot.y,sp=rot.z,cp=rot.w;
    if(pos.w<-.5){
      // Project the road lamps and depth-only city in the same local frame.
      if(progress>0.){
        bool entering=progress>.49;
        p=twist(p,entering?localSpin.zw:localSpin.xy)+arcAt((entering?1.:0.)-route.x);
      }
      vec2 turn=vec2(p.x*cw-p.z*sw,p.x*sw+p.z*cw);
      float d=origin.z+(p.y-aim)*sp-turn.y*cp;
      vec2 xy=vec2(turn.x,(p.y-aim)*cp+turn.y*sp);
      xy-=truck;
      xy=vec2(xy.x*bank.x-xy.y*bank.y,xy.y*bank.x+xy.x*bank.y);
      vec2 clip=(origin.xy*d+1350.*view.w*xy)*2./view.xy-d;
      gl_Position=vec4(clip.x,-clip.y,d-100.,d);
      if(pos.w< -1.5){
        float scale=1350.*view.w/max(50.,d);
        halo=2.65;
        gl_PointSize=clamp(sz*view.z*scale,1.,12.*view.z)*halo;
        // Fade alpha along with radiance against the canvas underneath.
        float coverage=clamp(max(col.r,col.b),.001,1.);
        tint=vec4(col/coverage,coverage);
      }else tint=vec4(0.);
      return;
    }
    if(!subject && pos.w>3.5){
      float k=p.z;
      vec2 uv=fract(p.xy+vec2(t*(.002+k*.004)+.012*sin(p.y*11.+t*.4),-.009*t*k+.008*sin(11.*p.x+t*.57))+
        (light.zw+vec2(-sw*.18,sp*.13))*k);
      tint=vec4(col,(1.-immersion*.6)*(.25+.72*pow(.5+.5*sin(k*538.+t*1.2),3.))*k);
      gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
      gl_PointSize=(.85+sz*sz*1.9)*view.z;
      return;
    }
    float kind=pos.w,loose=0.;
    vec4 norm=info;
    norm.w=fract(norm.w);
    // Close the dotted ring into a crescent before moving the head.
    if(subject&&kind>=14.&&wink.z>0.&&progress<=.49){
      float u=(p.x-wink.x)/15.;
      float dy=(wink.y-6.+u*u*10.-p.y)*wink.z;
      p.y+=dy;
      p.z-=dy*norm.y/max(.35,norm.z);
      if(kind==15.)alpha*=1.-smoothstep(0.,.76,wink.z);
    }
    if(subject&&info.w>=1.&&progress<=.49){
      int joint=int(info.w),j=2*(joint-1);
      vec4 q=links[j],shift=links[j+1];
      p=rotateLink(p,q)+shift.xyz;
      norm.xyz=rotateLink(norm.xyz,q);
      alpha*=mix(shift.w,1.,smoothstep(.02,.20,progress));
    }
    // Fade the same end marks during assembly and at rest. Use street
    // coordinates before the camera carries them into the flight path.
    bool arriving=progress>.49;
    if(subject&&(arriving?finishPos.w:kind)==9.&&int(arriving?finishInfo.w:info.w)==12){
      float laneZ=arriving?finishPos.z:p.z;
      alpha*=smoothstep(-200.,-168.,laneZ)*(1.-smoothstep(211.,261.,laneZ));
    }
    // Read the street in world space before the next flight pulls it apart.
    // The Model 3 is the only part of this station drawn on arrival.
    float seen=1.,echo=0.,pavement=0.;
    if(subject&&(arriving?finishPos.w:kind)==9.){
      float link=floor(arriving?finishInfo.w:info.w);
      if(!observer(link)){
        if(arriving)seen=0.;
        else{
          float delta=survey.x-rangeAt(p)+(norm.w-.5)*14.;
          seen=mix(survey.z,1.,smoothstep(-4.,24.,delta));
          echo=survey.w*smoothstep(-8.,7.,delta)*(1.-smoothstep(7.,39.,delta));
          pavement=step(200.,p.y)*step(link,.5);
          p.y-=echo*(1.-seen)*(3.+18.*norm.w);
          p.xz+=echo*(1.-seen)*drift.xz*.017;
        }
      }
    }
    ${Tide.dropGL}
    bool doll=kind==8.||kind>=10.;
    if(subject && loose<.32){
      float alive=1.-smoothstep(.0,.31,loose);
      float seed=norm.w;
      float twinkle=.5+.5*sin(t*(1.42+drift.w*2.18)+seed*134.);
      // A replenishing stream of contour samples drifts outward and fades.
      float rim=1.-abs((norm.x*sw+norm.z*cw)*cp-norm.y*sp);
      bool escape=(kind==2. && seed<.29) ||
        (kind==1. && seed<.025) || (kind==3. && seed<.024) ||
        (kind==5. && (seed<.018 || (rim>.59&&seed<.074))) ||
        (kind==6. && (seed<.023 || (p.y<140.&&seed<.061)));
      if(escape){
        float life=2.04+1.35*drift.w;
        float age=fract(seed*47.3+t/life);
        vec4 air=airAt(p,age*life,drift.w);
        vec3 dir=normalize(vec3(p.x,(p.y-174.)*.36,p.z)+drift.xyz*.13+vec3(.001));
        float amount=age*alive;
        float arc=t*.74+drift.w*31.+age*5.;
        float feather=.46+.69*drift.w;
        p+=dir*amount*(16.+46.*drift.w)+amount*vec3(11.*sin(arc),-21.-29.*age,12.*cos(arc));
        p+=air.xyz*feather*alive;
        float rush=air.w*alive;
        alpha*=mix(1.,smoothstep(0.,.086,age)*(1.-smoothstep(.36,1.,age))*(.52+twinkle*.81),alive);
        vec3 dust=mix(vec3(.528,.624,.703),vec3(.818,.767,.691),step(.84,drift.w));
        col=mix(col,fleck(dust,fract(drift.w*119.21)),alive*.88);
        float fine=kind==2. ? .81 : 1.;
        sz=mix(sz,(.9+1.85*pow(twinkle,4.)+.24*rush)*fine,alive);
        stretch+=rush*(.19+1.62*pow(twinkle,5.));
      }else if(kind<2.5){
        // Sweep a spiral of light up the tower while motes peel away around the rails.
        float ray=pow(.5+.5*cos(p.y*.048+atan(p.z,p.x)*1.9+t*1.82),9.);
        col+=vec3(.26,.238,.20)*ray*alive;
        sz+=ray*.47*alive;
        if(kind>1.5){
          float angle=t*.37*(.4+drift.w)*alive;
          p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
          p.y+=sin(t*.78+seed*13.)*6.*alive;
        }
      }else if(kind==5.){
        // A narrow reflection travels along the hood, glazing and wheel rims.
        float phase=fract(t*.144);
        float shine=exp(-pow(abs(p.x+.47*p.y-.24*p.z+324.-phase*850.)/39.,2.));
        col+=vec3(.22,.216,.199)*shine*alive;
        sz+=(shine*.37+.14*twinkle)*alive;
      }else if(kind==6.){
        float lights=pow(.5+.5*cos(p.x*.13+p.y*.034+t*.71),5.);
        if(p.y<297.)col+=vec3(.238,.208,.174)*lights*alive;
      }
      alpha*=1.+(.4*twinkle-.18)*alive;
    }
    if(subject&&kind==10.){
      float alive=1.-smoothstep(.0,.43,loose),grain=norm.w;
      float u=fract(t*(.085+.095*grain)+grain*47.);
      float flow=smoothstep(-25.,78.,p.x);
      vec4 air=airAt(p,u*2.9,grain);
      p+=alive*air.xyz*(.25+.29*grain);
      float breeze=.63+.12*cos(.72*t+.023*p.y);
      p+=alive*vec3(u*(9.+46.*flow)*breeze,u*(21.*sin(.033*p.y+u*1.4)-24.),7.*cos(6.*u+p.z*.01));
      alpha*=mix(1.,smoothstep(.0,.2,u)*(1.-smoothstep(.64,1.,u)),alive);
    }
    float x=p.x*cw-p.z*sw,z=p.x*sw+p.z*cw;
    float r=length(p.xz);
    if(pos.w<.5){
      // Lift a sparse, replenishing layer of spray. Resample the waves after
      // advection, so even the fastest particles follow the moving surface.
      float airAge=0.,airPower=0.,carry=0.;
      if(color.b>.90&&immersion<1.){
        float life=1.43+1.12*fract(color.r*21.73);
        airAge=fract(color.b*61.+t/life);
        vec4 air=airAt(p,airAge*life,color.r);
        carry=1.-immersion;
        airPower=air.w*carry;
        p.xz+=air.xz*carry*(.48+.56*color.r);
        x=p.x*cw-p.z*sw;z=p.x*sw+p.z*cw;r=length(p.xz);
      }
      ${Tide.waterGL}
      if(carry>0.){
        float loft=sin(airAge*3.14159)*(.24+.76*foam);
        p.y-=loft*airPower*(13.+55.*color.r);
        alpha*=mix(1.,smoothstep(.0,.09,airAge)*(1.-smoothstep(.62,1.,airAge)),smoothstep(0.,.06,carry));
        alpha+=.76*loft*airPower;
        col=mix(col,mix(vec3(.59,.7,.77),vec3(.86,.81,.73),gold),.5*loft*airPower);
        sz+=.62*loft*airPower;
        stretch+=airPower*(.27+1.62*pow(color.r,4.));
      }
    }else if(kind>4.5){
      float facing=(norm.x*sw+norm.z*cw)*cp-norm.y*sp;
      bool shell=dot(norm.xyz,norm.xyz)>.1;
      if(doll&&shell){
        // The visible rim is tangent to the lens, including off-axis views.
        facing-=dot(norm.xyz,p-vec3(0.,aim,0.))/origin.z;
      }
      if(shell){
        alpha*=smoothstep(-.12,.08,facing);
        if(kind<5.5){
          float edge=pow(1.-clamp(facing,0.,1.),2.);
          alpha*=.84+edge*1.17;
          col+=vec3(.245,.25,.266)*edge;
        }
      }
      if(doll){
        float grain=norm.w;
        if(kind==10.)alpha*=1.14;
        else if(kind>=12.){
          float pulse=.5+.5*sin(grain*38.+t*1.63);
          alpha*=(kind==13.||kind==15.) ? .92+.32*pulse : .92+.24*pulse;
        }else{
          float rim=1.-smoothstep(.07,.481,facing);
          float wave=sin(.053*p.x+.031*p.y-.034*p.z-1.2*t);
          float glint=pow(.5+.5*cos(t*1.47+grain*223.+.02*p.x),8.);
          alpha*=kind==8.?(.45+2.85*rim+.96*glint+.145*wave):(1.2+1.9*rim);
          sz*=1.16+.32*glint+.13*wave;
        }
      }else if(kind>6.5){
        float edge=pow(1.-clamp(facing,0.,1.),2.);
        float sheen=exp(-pow(abs(p.y+.33*p.x-565.+fract(t*.154)*820.)/36.,2.));
        // One soft key shapes the moving plates. Keep the pin lights
        // readable by leaving unlit panels below the silver rim.
        float key=max(0.,dot(norm.xyz,vec3(-.48,-.68,.554)));
        float gain=kind==7. ? .69+.39*key : .62+.24*key;
        alpha*=.84+edge*1.08;
        col+=vec3(.109,.155,.19)*edge*(1.-inFlight);
        col*=mix(gain+.37*sheen,1.,inFlight);
      }else if(kind>5.5){
        alpha*=.76+.24*sin(t*1.17+norm.w*147.);
        alpha*=mix(.52,1.12,smoothstep(-210.,124.,z));
        col=mix(col*vec3(.676,.734,.78),col,smoothstep(-230.,70.,z));
      }
    }else if(kind<1.5){
      float side=z/max(r,.1);
      if(side<-.08)alpha=0.;
      alpha*=.93+pow(1.-max(0.,side),2.)*.64;
      if(p.y<55.){
        float lit=pow(min(1.,abs(dot(p.xz,lamp.xy))/max(r,.1)),5.);
        float glass=1.-smoothstep(14.,21.,abs(p.y));
        alpha*=mix(.46+.28*lit,.19+lit*.9,glass);
        col+=vec3(.45,.39,.31)*lit;
      }
    }else if(kind<2.5){
      if(z<0. && abs(x)<r*.48)alpha=0.;
      x+=sin(t*.53+p.y*.12)*1.5;
      p.y+=cos(t*.61+z*.042)*1.85;
    }else{
      alpha*=smoothstep(-115.,42.,z+sp*150.);
    }
    float y=p.y-aim;
    float d=origin.z+y*sp-z*cp;
    float scale=1350.*view.w/max(d,1.);
    vec2 plane=vec2(x,y*cp+z*sp)-truck;
    vec2 screen=origin.xy+vec2(plane.x*bank.x-plane.y*bank.y,plane.y*bank.x+plane.x*bank.y)*scale;
    vec2 uv=screen/view.xy;
    // Reject particles hidden by the tapered tower when looking down.
    if(tower>.5 && (kind<.5||kind>1.5)){
      float slope=(screen.y-origin.y)/(1350.*view.w);
      float level=aim+slope*origin.z/max(.01,cp-slope*sp);
      float core=level<44.?18.:18.+.062*level;
      if(z<0. && level> -25. && level<343. && abs(x)*origin.z<core*d)alpha=0.;
    }
    if(subject && loose>0.){
      alpha=mix(alpha,power,inFlight);
      alpha*=smoothstep(85.,340.,d);
    }
    if(petal>0.&&subject){
      float peak=petal*(.32+.68*pow(norm.w,4.));
      col+=vec3(.313,.355,.38)*peak;
      sz*=1.+.18*peak;
    }
    if(subject&&progress>0.&&progress<.4){
      // Narrow the residual surface as it folds into a smaller volume.
      float shed=smoothstep(.023,.171,progress)*(1.-inFlight);
      float dense=(kind>6.5||kind==5.) ? 1. : .72;
      if(kind==9.)shed=smoothstep(.018,.127,progress)*(1.-inFlight)*1.145;
      alpha*=1.-shed*dense*.826;
      sz*=1.-.279*shed;
    }
    if(subject&&progress>.49){
      float ink=smoothstep(.701,.976,progress);
      float settle=.21+.79*ink;
      alpha*=mix(settle,1.,inFlight);
      sz*=mix(.79+.21*ink,1.,inFlight);
    }
    if(subject&&kind==9.){
      float spark=echo*(.27+.82*pow(norm.w,3.))*(.7+.86*pavement);
      col=mix(col,vec3(.405,.645,.826),echo*(.46+.36*pavement));
      col+=vec3(.179,.332,.474)*spark;
      alpha*=mix(seen+.76*spark,1.,inFlight);
      if(arriving&&seen==0.)alpha*=1.-smoothstep(.596,.829,progress);
      sz*=1.+(.22+.15*pavement)*echo;
    }
    float hot=exp(-abs(uv.x-light.x)*12.)*light.y;
    if(pos.w<.5) {
      alpha*=smoothstep(95.,350.,d);
      if(lamp.z>.001){
        float flicker=.5+.5*sin(p.z*.19+t*2.7+color.r*31.);
        float stripe=exp(-abs(screen.x-origin.x)/((19.+54.*flicker)*view.w));
        float glint=stripe*flicker*(.41*lamp.z+.69*lamp.w);
        col+=vec3(.75,.68,.57)*glint;
        alpha*=1.+glint;
      }
      alpha*=mix(smoothstep(.54,.72,uv.y),1.,max(immersion,smoothstep(.42,.62,uv.x)));
    }
    // Dark dust should not punch black holes in the stars behind it.
    if(doll&&subject&&!occlusion&&inFlight<1.){
      float coverage=clamp(3.*max(col.r,max(col.g,col.b)),.001,1.);
      alpha*=coverage;
      col/=coverage;
    }
    tint=vec4(col+vec3(.315,.28,.222)*hot,alpha*(1.+.65*hot));
    // Ease the hidden-surface mask out as particles detach.
    float depthBias=4.+(1.-city)*690.;
    if(doll)depthBias=(kind==8.?9.:2.6)+(1.-smoothstep(.04,.49,solid))*590.;
    else if(kind>6.5)depthBias=7.+(1.-solid)*590.;
    if(kind==5.)depthBias=11.+(1.-solid)*590.;
    float depth=kind>4.5?1.-100./max(51.,d-depthBias):0.;
    if(occlusion){
      gl_Position=vec4(uv.x*2.-1.,1.-2.*uv.y,1.-100./max(51.,d),1.);
      float diameter=kind==5.?5.2:kind==8.?6.2:kind==11.?5.5:kind>=12.?1.6:4.2;
      gl_PointSize=clamp(diameter*scale*view.z,1.2,22.);
      if(loose>.025||kind<4.5||d<54.||dot(norm.xyz,norm.xyz)<.5||alpha<.012)gl_Position=vec4(-3.,-3.,0.,1.);
      if(doll)halo=-1.;
      tint=vec4(0.);
      return;
    }
    gl_Position=vec4(uv.x*2.-1.,1.-2.*uv.y,depth,1.);
    gl_PointSize=clamp(sz*stretch*view.z*pow(scale,.78),1.,15.*view.z);
    if(exposure.x>0.&&d>80.&&alpha>.035){
      float seed=subject?fract(norm.w*63.713+drift.w*39.9):fract(color.r*37.7+color.b*66.3);
      float density=subject ? (kind==5. ? .016 : .029) : .017;
      if(seed<density)trace(vec3(p.x,y,p.z),screen,seed/density);
    }
    // Widen only the soft skirt of each spark. The centre retains the
    // original projected diameter, even when the camera pushes in.
    if(subject&&tail.w==0.&&(kind>3.5||inFlight>.01)){
      halo=kind==5.?2.12:2.82;
      if(doll)halo=(kind==13.||kind==15.) ? 3.7 : kind==10.?3.2:kind==12.?2.4:2.85;
      if(doll&&norm.w>.989&&inFlight<.014&&dot(col,col)>.3){
        float crest=pow(.5+.5*cos(783.*norm.w+1.53*t+.04*p.y+.05*p.x),3.);
        halo=mix(halo,11.5,crest);
      }
      halo=mix(halo,2.38,inFlight);
      gl_PointSize=min(35.*view.z,gl_PointSize*halo);
    }
    if(d<20. || alpha<.009)gl_Position=vec4(-3.,-3.,0.,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 tint;
    varying float halo;
    ${wind.fragment}
    ${kinetic.fragment}
    void main(){
      if(halo<0.){
        vec2 p=gl_PointCoord-.5;
        if(dot(p,p)>.25)discard;
        gl_FragColor=tint;
        return;
      }
      if(tail.w>0.){gl_FragColor=streak();return;}
      vec2 p=brush();
      float r=dot(p,p);
      float a=1.-smoothstep(.015,.25,r*halo*halo);
      if(halo>1.)a=.83*a+.136*exp(-16.*r);
      if(halo>5.){
        vec2 uv=abs(p);
        float star=exp(-min(uv.x,uv.y)*115.)*(1.-smoothstep(.0,.42,max(uv.x,uv.y)));
        a+=star*smoothstep(6.,11.,halo)*.89;
      }
      a*=tint.a;
      gl_FragColor=vec4(tint.rgb*a,a*.35);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  lightBuffer=gl.createBuffer();
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  wind.link(gl,program);kinetic.link(gl,program);
  program.attr={};
  for(const key of ['pos','color','info','finishPos','finishColor','finishInfo','drift','bud'])program.attr[key]=gl.getAttribLocation(program,key);
  for(const key of ['stems','limits','petals','sources','links'])program[key]=gl.getUniformLocation(program,key+'[0]');
  for(const key of ['view','origin','rot','light','tower','lamp','city','subject','progress','aim','immersion','route','localSpin','arc1','arc2','arc3','bank','truck','occlusion','solid','wink','survey'])program[key]=gl.getUniformLocation(program,key);
}
// Canvas has no depth attachment. A coarse depth map hides the far contours
// (especially the ear bases and smile) when a visitor turns the companion.
let depthGrid=new Float32Array(0);
function companionDepth(points){
  const cell=max(1.6,pose.unit*2.5),stride=Math.ceil(W/cell)+2;
  const n=stride*(Math.ceil(H/cell)+2);
  if(depthGrid.length<n)depthGrid=new Float32Array(n);
  depthGrid.fill(Infinity,0,n);
  const index=q=>(1+Math.floor(q.y/cell))*stride+1+Math.floor(q.x/cell);
  for(let i=0;i<points.length;i+=12){
    if(points[i+3]===10||points[i+3]>=12||!(points[i+8]||points[i+9]||points[i+10]))continue;
    const q=project(points[i],points[i+1],points[i+2]);
    if(q.d<60||q.x<0||q.y<0||q.x>=W||q.y>=H)continue;
    const j=index(q);
    depthGrid[j]=min(depthGrid[j],q.d);
  }
  return q=>{
    const j=index(q);
    return min(depthGrid[j],depthGrid[j-1],depthGrid[j+1],depthGrid[j-stride],depthGrid[j+stride]);
  };
}
// In Canvas, sample the same hidden walls and deck as the WebGL pass.
// Linear interpolation in screen space applies to reciprocal depth.
function streetProject(points,i,offset){
  let x=points[i],y=points[i+1],z=points[i+2];
  if(offset){
    const X=x*offset.c+z*offset.s;
    z=z*offset.c-x*offset.s+offset.z;x=X+offset.x;y+=offset.y;
  }
  return project(x,y,z);
}
function streetDepth(walls,offset){
  const cell=max(1.45,pose.unit*1.86),stride=Math.ceil(W/cell),rows=Math.ceil(H/cell);
  const n=rows*stride;
  if(depthGrid.length<n)depthGrid=new Float32Array(n);
  depthGrid.fill(Infinity,0,n);
  function corner(i){
    const q=streetProject(walls,i,offset);
    q.x=q.x/cell-.5;q.y=q.y/cell-.5;
    return q;
  }
  for(let i=0;i<walls.length;i+=12){
    const a=corner(i),b=corner(i+4),c=corner(i+8);
    if(min(a.d,b.d,c.d)<50)continue;
    const x0=max(0,Math.ceil(min(a.x,b.x,c.x))),x1=min(stride-1,Math.floor(max(a.x,b.x,c.x)));
    const y0=max(0,Math.ceil(min(a.y,b.y,c.y))),y1=min(rows-1,Math.floor(max(a.y,b.y,c.y)));
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,det=bx*cy-by*cx;
    if(abs(det)<.001)continue;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((x-a.x)*cy-(y-a.y)*cx)/det,v=(bx*(y-a.y)-by*(x-a.x))/det;
      if(u<0||v<0||u+v>1)continue;
      const j=y*stride+x;
      depthGrid[j]=min(depthGrid[j],1/((1-u-v)/a.d+u/b.d+v/c.d));
    }
  }
  return q=>depthGrid[Math.floor(q.y/cell)*stride+Math.floor(q.x/cell)];
}
function accentCSS(points,i,base){
  const r=points[i+4],b=points[i+6],chroma=abs(r-b)/max(.0001,r,b);
  if(chroma<.4)return base;
  return r>b?(chroma>.66?'#ffb73b':'#ffd087'):(chroma>.66?'#34abff':'#88c9ff');
}
function drawCPU(){
  // The CPU path uses the same samples, cubic rails and timing.
  const response={};
  const closing=wink(),from=joints.canvas(closing),to=clouds[flight?.to??form],wet={};
  const dust=weight(5),pet=form===5?from:clouds[5],nearest=dust>.72?companionDepth(pet):null;
  const city=weight(2),offset=flight&&(city||form===4)&&Tide.atStation(flight.shot,flight.to===2);
  const skyline=city>.5?streetDepth(clouds[2].walls,offset):null;
  // Thin the broad fields for Canvas, retaining every eye, tooth and edge sample.
  for(let i=0;i<towerEnd;i+=i<waterEnd?min(8,waterEnd-i):nearest?1:flight?5:2){
    const main=i>=waterEnd,j=i-waterEnd,k=main?j*12:i*8;
    const src=main?from:data;
    if(main&&nearest&&pet[k+3]<12&&j%2===1)continue;
    let x=src[k],y=src[k+1],z=src[k+2],kind=src[k+3],sz=src[k+7],power=1;
    let warm=main?src[k+4]>src[k+6]:src[k+4]>.92;
    if(main){
      const arriving=flight&&flight.p>.49;
      if(arriving){x=to[k];y=to[k+1];z=to[k+2];kind=to[k+3];warm=to[k+4]>to[k+6];sz=to[k+7]}
      const joint=(arriving?to:clouds[form]).joints?.[j];
      if(joint&&!arriving)power*=joints.links[joint*8-1];
      if(kind===9){
        scan.read(joint,x,y,z,(arriving?to:src)[k+11],response);
        if(arriving&&!PharosShapes.ego(joint)){x=buds[4*j];y=buds[4*j+1];z=buds[4*j+2]}
      }
      if(kind===9&&joint===12)power*=ramp(-200,-168,z)*(1-ramp(211,261,z));
      if(kind===15&&closing>0&&!arriving)power*=1-ramp(0,.76,closing);
    }
    if(flight&&main){
      Tide.move(flight.shot,x,y,z,buds,j*4,drift[j*4],from[k+11],drift[j*4+3],sz,wet);
      x=wet.x;y=wet.y;z=wet.z;sz=wet.size;power=wet.alpha*lerp(power,1,wet.inFlight);
    }
    if(main&&kind===9){
      const {light,echo}=response;
      power*=lerp(light+.58*echo,1,flight?wet.inFlight:0);
      if(flight?.to===4&&light===0)power*=1-ramp(.596,.829,flight.p);
      if(power<.005)continue;
      y-=echo*(1-light)*(3+18*src[k+11]);
      sz*=1+.37*echo;
    }
    if(main&&kind===10&&dust>.72){
      const g=pet[k+11],age=(t*(.085+.095*g)+g*47)%1;
      const drift=ramp(-25,78,x),breeze=.85+.19*cos(.72*t+.023*y);
      const q=project(x,y,z),air=wind.sample(q.x/W,q.y/H,age*2.9,g);
      x+=age*(9+46*drift)*breeze*.72+(air.x*pose.c+air.z*pose.s)*(.25+.29*g);
      y+=air.y*(.25+.29*g);
      z+=(air.z*pose.c-air.x*pose.s)*(.25+.29*g);
      y+=age*(21*sin(.033*y+age*1.4)-24);
      z+=7*cos(6*age+z*.01);
      power*=ramp(0,.2,age)*(1-ramp(.64,1,age));
    }
    let lift=0;
    if(main&&!flight){
      const phase=src[k+11],speed=drift[j*4+3],spark=.5+.5*sin(phase*178+t*2.5);
      power*=.68+.45*spark;
      if(kind!==8&&kind<10&&phase<(kind===2?.29:.043)){
        const life=2.04+1.35*speed,age=(phase*47.3+t/life)%1;
        const anchor=project(x,y,z),air=wind.sample(anchor.x/W,anchor.y/H,age*life,speed);
        const feather=.46+.69*speed;
        x+=age*(x*.15+19*sin(phase*512+age*3))+(air.x*pose.c+air.z*pose.s)*feather;
        y+=air.y*feather-age*(21+29*age);
        z+=age*z*.2+(air.z*pose.c-air.x*pose.s)*feather;
        sz*=1+spark*.46+air.speed*.21;
        power*=ramp(0,.086,age)*(1-ramp(.36,1,age));
      }
    }else if(!main&&src[k+6]>.90){
      const grain=src[k+4],life=1.43+1.12*((grain*21.73)%1);
      const age=(src[k+6]*61+t/life)%1,anchor=project(x,y,z);
      const air=wind.sample(anchor.x/W,anchor.y/H,age*life,grain);
      const carry=1-(flight?.shot.wide||0);
      x+=(air.x*pose.c+air.z*pose.s)*carry*(.48+.56*grain);
      z+=(air.z*pose.c-air.x*pose.s)*carry*(.48+.56*grain);
      lift=carry*air.speed*sin(Math.PI*age)*(8+37*grain);
      power*=lerp(1,ramp(0,.09,age)*(1-ramp(.62,1,age)),ramp(0,.06,carry));
      sz+=lift*.018;
    }
    const depth=x*pose.s+z*pose.c;
    if(kind===1&&!flight&&depth<0||kind===0&&depth< -160-pose.up*1100-(flight?.shot.wide||0)*740)continue;
    if(kind===1&&!flight&&y<55){
      const lit=min(1,abs(x*lantern.x+z*lantern.z)/max(.1,Math.hypot(x,z)))**5;
      power*=lerp(.19+lit*.9,.46+.28*lit,ramp(14,21,abs(y)));
    }
    if(kind===0)y=Tide.wave(x,z,t,flight?.p||0)-lift;
    if((kind===5||kind>=7)&&!flight&&((src[k+8]*pose.s+src[k+10]*pose.c)*pose.flat-src[k+9]*pose.up)<-.1)continue;
    const q=project(x,y,z);
    if(q.d<60||q.x<0||q.y<0||q.x>=W||q.y>=H)continue;
    if(kind===6&&skyline&&q.d>skyline(q)+6+(1-city)*470)continue;
    if(!main)power*=1-(flight?.shot.wide||0);
    let hue=warm?'#dfd4bf':'#acbecb';
    if(main&&!flight&&(kind===5||kind===6||kind===7||kind===9)){
      const level=max(src[k+4],src[k+5],src[k+6]);
      power*=min(1.2,level);
      hue=warm?'#ede2cd':src[k+4]>.9*level?'#e3e8ea':'#a9becb';
    }
    if((kind===8||kind>=10)&&dust){
      const grain=pet[k+11];
      if(nearest&&max(pet[k+4],pet[k+5],pet[k+6])<.035)continue;
      if(nearest&&q.d>nearest(q)+(kind===8?13:7)+(1-dust)*380)continue;
      if(dust>.36){
        const facing=(pet[k+8]*pose.s+pet[k+10]*pose.c)*pose.flat-pet[k+9]*pose.up;
        const rim=1-ramp(.06,.48,facing);
        const factor=kind===8?1.09+1.72*rim:kind===11?1.24+1.81*rim:1.28;
        const ch=i=>clamp(Math.round(255*pet[k+i]*factor),0,255);
        hue='rgb('+ch(4)+','+ch(5)+','+ch(6)+')';
        if(kind===10)sz*=1.34;
        if(kind===8||kind===11)sz*=1.39+.31*grain;
        if(kind>=12)sz*=1.11;
      }
    }
    if(main&&!flight&&(kind<8||kind===9))hue=accentCSS(src,k,hue);
    if(kind===9&&response.echo>.28)hue='#b9d9ed';
    if(kinetic.active)kinetic.trail(ctx,x,y-pose.aim,z,q,main?src[k+11]:src[k+6],hue,power);
    dot(ctx,q.x,q.y,clamp(q.scale*sz,.75,6),hue,min(1,power*(kind===0?.43:.8)));
  }
  const lights=exposure();
  if(lights){
    for(let k=0;k<lights.length;k+=8){
      const q=streetProject(lights,k,offset);
      if(q.d<60||q.x<0||q.x>=W||q.y<0||q.y>=H||skyline&&q.d>skyline(q)+3)continue;
      const r=lights[k+4],b=lights[k+6];
      const hue=accentCSS(lights,k,r>b?'#f5d9ae':'#acd7ff');
      dot(ctx,q.x,q.y,clamp(q.scale*lights[k+7],.82,5),hue,min(1,max(r,b)));
    }
  }
  ctx.globalAlpha=1;
}
function draw(now=performance.now()){
  camera();prepareGrowth();
  joints.update(clouds[form],form,reduced?0:t-arrived);
  // Link 1 holds the Model 3 transform. Its seventh component is the travel in Z.
  if(form===4||flight?.to===4)scan.update(surveyAge(),form===4?joints.links[6]:0,flight?.p||0);
  if(kinetic.capture(pose,now,min(W,H)))sceneDirty=true;
  const {cx,cy,distance,c,s,flat,up,unit}=pose;
  const parX=(cam.dx+(flight?flight.from.dx*flight.shot.start:0))*.07-s*(16+35*(flight?.shot.wide||0))+mx*3;
  const parY=(cam.dy+(flight?flight.from.dy*flight.shot.start:0))*.075+(up-.085)*26+my*3-(flight?.shot.wide||0)*H*.065;
  ctx.setTransform(D,0,0,D,0,0);
  ctx.drawImage(stored,-W*.07+parX,-H*.09+parY,W*1.14,H*1.18);
  const dim=flight?.shot.wide||0;
  if(dim>0){ctx.fillStyle='rgba(0,1,8,'+(.87*dim)+')';ctx.fillRect(0,0,W,H)}
  ctx.globalCompositeOperation='lighter';
  const visibility=flight?.to===0?ramp(.902,1,flight.p):weight(0);
  lantern.update(t,pose,stage,visibility);
  if(visibility>0){
    lantern.beam(t);
    ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=visibility;ctx.beginPath();
    for(const side of [1,-1]){
      for(const [y,r] of side===1?profile:profile.slice().reverse()){
        const q=project(side*r*c,y,-side*r*s);ctx.lineTo(q.x,q.y);
      }
    }
    ctx.fillStyle='#09121be8';ctx.fill();ctx.restore();
    lantern.flare();
  }
  ctx.globalCompositeOperation='lighter';
  if(weight(1)>0){
    const k=weight(1),head=project(-133,222,196);
    glow(ctx,cx,cy+unit*84,unit*305,cold,.4*k,.35);
    glow(ctx,head.x,head.y,46*head.scale,ivory,k*.34);
    glow(ctx,head.x,head.y,110*head.scale,amber,k*.44,.045);
  }
  if(weight(2)>0){
    const tip=project(-32,-58,8);
    glow(ctx,tip.x,tip.y,26*tip.scale,amber,.73*weight(2));
    glow(ctx,cx,cy+unit*91,unit*292,amber,.18*weight(2),.49);
  }
  if(weight(3)>0){
    const eye=project(0,-19,29),core=project(0,64,56);
    glow(ctx,eye.x,eye.y,eye.scale*31,cold,.52*weight(3),.17);
    glow(ctx,core.x,core.y,core.scale*82,ivory,.105*weight(3),.53);
  }
  if(weight(4)>0){
    if(scan.state[3]>0){
      const origin=project(0,131.5,scan.state[1]);
      glow(ctx,origin.x,origin.y,18*origin.scale,cold,.69*scan.state[3]);
    }
    for(const x of [-189,189]){
      const visible=scan.visible(0,x,38,-195);
      const street=project(x,38,-195);
      glow(ctx,street.x,street.y,36*street.scale,amber,.48*visible*weight(4));
    }
  }
  if(weight(5)>0)glow(ctx,cx,cy+unit*35,unit*210,cold,.13*weight(5),.94);

  ctx.globalCompositeOperation='source-over';
  if(gl){
    gl.useProgram(program);
    gl.viewport(0,0,field.width,field.height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(program.view,W,H,D,unit);
    gl.uniform4f(program.origin,cx,cy,distance,t);
    gl.uniform4f(program.rot,s,c,up,flat);
    gl.uniform4f(program.light,glintX,glint,mx*.022+cam.dx/W*.13,my*.021+cam.dy/H*.12);
    drawParticles();
  }else drawCPU();
  if(!reduced)streams.draw(stage,flight?.shot,form,t,t-landedAt,clouds[flight?.to??form],pose.destination,buds);
  const outlineId=flight&&flight.p>.5?flight.to:form;
  optics.draw(pose,cam,t,stage,clouds[outlineId],data,waterEnd,outlineId,flight?.shot);
  letters.draw(W,H,D,t,mx,my,flight?.shot.copy??1);
  if(select){
    const q=project(...select.xyz);
    marker.hidden=q.d<60||q.x<12||q.x>W-12||q.y<15||q.y>H-15;
    marker.classList.toggle('flip',q.x>W-135);
    marker.style.transform='translate('+q.x+'px,'+q.y+'px)';
  }else marker.hidden=true;

}
function pick(x,y){
  if(form){
    // Test a subset of the projected point cloud, so hits follow rotation and pan.
    const pts=clouds[form];
    for(let i=0;i<pts.length;i+=12*23){
      const xyz=joints.point(pts,i);
      if(form===4&&scan.visible(pts.joints[i/12],xyz[0],xyz[1],xyz[2])<.12)continue;
      const q=project(xyz[0],xyz[1],xyz[2]);
      if(q.d>40&&abs(q.x-x)<max(18,q.scale*17)&&abs(q.y-y)<max(18,q.scale*17))
        return {id:shapes[form],xyz:[0,pivot,0]};
    }
    if(abs(x-pose.cx)<50*pose.unit&&abs(y-pose.cy)<60*pose.unit)return {id:shapes[form],xyz:[0,pivot,0]};
  }else{
  const lamp=project(0,0,0);
  if(Math.hypot(x-lamp.x,y-lamp.y)<max(23,lamp.scale*40))return {id:'lantern',xyz:[0,0,0]};
  for(let h=-50;h<340;h+=8){
    const q=project(0,h,0);
    if(abs(q.y-y)<max(9,q.scale*8)&&abs(q.x-x)<max(16,(radius(h)+7)*q.scale))return {id:'tower',xyz:[0,pivot,0]};
  }
  const foot=project(0,355,0);
  if(((x-foot.x)/(185*foot.scale))**2+((y-foot.y)/((42+82*pose.up)*foot.scale))**2<1)
    return {id:'rocks',xyz:[0,348,0]};
  }
  // Unproject the cursor ray onto the sea plane and convert back to world space.
  const {cx,cy,unit,distance,c,s,flat,up}=pose;
  const ny=(y-cy)/(unit*focal),dy=waterY-pivot;
  const z=(ny*(distance+dy*up)-dy*flat)/(up+ny*flat);
  const d=distance+dy*up-z*flat;
  const u=(x-cx)*d/(unit*focal);
  if(d>80&&z>-(180+up*1100)&&Math.hypot(u,z)<2050)
    return {id:'sea',xyz:[u*c+z*s,waterY,-u*s+z*c]};
  return null;
}
const names={anchor17:['巡卫','Sentry'],reality:['街道','Street'],pets:['拉布布','LABUBU'],car:['汽车','Car'],nyc:['纽约','New York'],lantern:['塔灯','Lantern'],tower:['灯塔','Lighthouse'],rocks:['礁石','Island'],sea:['海面','Ocean']};
function labels(){
  const name=captions[+english][form];
  let hint=english?'Click '+name+' or press Enter to transform. Drag to orbit, right-drag to pan, scroll to zoom.':'点击'+name+'或按回车变换造型。拖动旋转，右键平移，滚轮缩放。';
  if(!form&&!paused&&!reduced)hint=english?'Click the lighthouse or press Enter to tour all five projects. Drag to orbit.':'点击灯塔或按回车巡游五件作品。拖动旋转。';
  if(touring)hint=english?name+'. Click or press Enter to advance, or wait 30 seconds. Escape returns to the lighthouse.':name+'。点击造型或按回车提前换站，30 秒无操作后自动前进。按 Esc 返回灯塔。';
  if(select){
    marker.lastElementChild.textContent=names[select.id][+english];
    hint=english?'Double-click to focus':'双击聚焦';
  }
  if(flight)hint=english?'Forming '+captions[1][flight.to]:'正在汇聚成'+captions[0][flight.to];
  if(waiting)hint=english?'Loading sculpture':'正在载入粒子造型';
  if(failed)hint=english?'Click to retry loading the sculpture':'点击重试载入造型';
  $('#gesture').textContent=hint;
}
function catchCamera(){
  if(!kinetic.active)return;
  // A new press catches the scene where it was actually displayed.
  for(const key of ['yaw','pitch','dx','dy'])target[key]=cam[key];
  kinetic.clear();sceneDirty=true;sync();
}
function bounds(){
  target.pitch=clamp(target.pitch,-(pose.tilt||0),1.19-(pose.tilt||0));
  const center=lerp(X,stage.small?W*.501:X,stageMix());
  target.dx=clamp(target.dx,-center+W*.11,W*.92-center);
  target.dy=clamp(target.dy,-H*.42,H*.54);
}
function change(){
  bounds();sceneDirty=true;sync();
}
function reset(){
  kinetic.clear();manual=false;
  Object.assign(target,home);
  cam.yaw=Math.atan2(sin(cam.yaw),cos(cam.yaw));
  clearTimeout(tapTimer);lastTap=null;select=null;labels();change()
}
function zoomTo(zoom,x,y,point){
  inspect();catchCamera();manual=true;
  const next=clamp(zoom,.55,3.4);
  let factor=next/target.zoom;
  if(point){
    const [px,py,pz]=point.xyz;
    const az=target.yaw+pose.pan,el=target.pitch+pose.tilt;
    const depth=(px*sin(az)+pz*cos(az))*cos(el)-(py-pivot)*sin(el);
    if(depth<focal/next-140)factor=(focal/target.zoom-depth)/(focal/next-depth);
  }
  const ox=pose.cx-cam.dx,oy=pose.cy-cam.dy;
  target.dx+=(x-ox-target.dx)*(1-factor);
  target.dy+=(y-oy-target.dy)*(1-factor);
  target.zoom=next;change();
}
function zoomBy(k){
  const q=select?project(...select.xyz):{x:pose.cx,y:pose.cy};
  zoomTo(target.zoom*k,q.x,q.y,select);
}
function focus(point){
  inspect();
  if(!point){reset();return}
  const [x,y,z]=point.xyz;
  if(point.id==='sea'){
    // Bring the selected patch in front of the lens before moving closer.
    const bearing=Math.atan2(x,z)-pose.pan;
    target.yaw=cam.yaw+Math.atan2(sin(bearing-cam.yaw),cos(bearing-cam.yaw));
    target.pitch=.29-pose.tilt;
    target.zoom=clamp(660/(Math.hypot(x,z)+100),.55,1.55);
  }else{
    target.zoom=['tower',...shapes].includes(point.id)?1.43:2.1;
    if(point.id==='rocks')target.pitch=.5-pose.tilt;
  }
  const az=target.yaw+pose.pan,el=target.pitch+pose.tilt;
  const depth=x*sin(az)+z*cos(az);
  const d=focal/target.zoom+(y-pivot)*sin(el)-depth*cos(el);
  const k=focal*pose.unit/max(75,d);
  target.dx=-(x*cos(az)-z*sin(az))*k;
  target.dy=-((y-pivot)*cos(el)+depth*sin(el))*k;
  change();
}
function resize(){
  if(contextLost)return;
  catchCamera();
  const was=compact,oldW=W,oldH=H;bp();seed=3417;
  if(oldW)for(const v of (flight?[cam,target,flight.from]:[cam,target])){v.dx*=W/oldW;v.dy*=H/oldH}
  for(const canvas of [sky,field]){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
  stored=night();
  if(!data||was!==compact||gl&&!program){
    particles();
    if(gl){
      if(!program)compile();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    }
    geometry();
  }
  letters.measure();labels();change();draw();
}
// A preference change can be visible to the canvas before the media event.
// Only a new system value should override the user's pause/play choice.
function motionPreference(){
  const value=still.matches;
  if(reduced===value)return;
  if(form===4&&value)scanSkip=true;
  catchCamera();paused=reduced=value;if(reduced)endTour();sceneDirty=true;locale(english);labels();sync();
}
function run(now){
  raf=0;
  if(document.hidden||contextLost)return;
  motionPreference();
  if(!sceneDirty&&paused)return;
  if(!sceneDirty&&!flight&&t-landedAt>=streams.fadeTime&&now-last<32){sync();return}
  const dt=clamp((now-last)/1000,.005,.07);
  last=now;
  if(!paused){
    if(!manual&&!pointers.size&&!(flight?.to===0&&flight.p>=.5))tripod.advance(dt);
    wind.tick(dt);t+=dt;mx+=(tx-mx)*.077;my+=(ty-my)*.077;glint+=((hover?1:0)-glint)*.093;
  }
  sceneDirty=letters.tick(now);advance(dt*1000,now);
  const glide=kinetic.advance(now);
  if(glide?.remaining)sceneDirty=true;
  for(const k in target){
    if(glide&&k in glide.from){
      // Applying the usual follow lag here would extend the stop time.
      cam[k]=lerp(target[k],glide.from[k],glide.remaining);
      continue;
    }
    const diff=target[k]-cam[k];
    if(reduced||abs(diff)<(k==='dx'||k==='dy'?.16:.0008))cam[k]=target[k];
    else {cam[k]+=diff*(1-exp(-dt*(returning?5.2:kinetic.active?24:19)));sceneDirty=true}
  }
  draw(now);sync();
}
function sync(){if(!raf&&(!paused||sceneDirty)&&!document.hidden)raf=requestAnimationFrame(run)}
motion.onclick=()=>{catchCamera();paused=!paused;last=idleSince=performance.now();locale(english);labels();sync()};
still.addEventListener('change',motionPreference);
document.addEventListener('visibilitychange',()=>{if(document.hidden)catchCamera();else {last=idleSince=performance.now();sync()}});
window.addEventListener('blur',catchCamera);
window.addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1},{passive:true});
function positionGlint(){
  if(!hover)return;
  const card=hover.getBoundingClientRect();
  glintX=(card.left+card.width/2)/W;
}
document.querySelectorAll('.project').forEach(link=>{
  link.onpointerenter=link.onfocus=()=>{hover=link;positionGlint()};
  link.onpointerleave=link.onblur=()=>{if(hover===link)hover=null};
});
$('.entries').addEventListener('scroll',positionGlint,{passive:true});

const pointers=new Map();
let lastTap=null;
function coords(e){
  const box=art.getBoundingClientRect();
  return {x:e.clientX-box.left,y:e.clientY-box.top};
}
art.oncontextmenu=e=>e.preventDefault();
art.onpointerdown=e=>{
  if(e.button>2)return;
  catchCamera();clearTimeout(tapTimer);
  e.preventDefault();art.focus({preventScroll:true});art.setPointerCapture(e.pointerId);
  const p=coords(e);
  pointers.set(e.pointerId,{...p,start:p,pressed:performance.now(),pan:e.shiftKey||e.button!==0,drag:false,primary:e.button===0});
  if(pointers.size>1)for(const v of pointers.values())v.drag=true;
};
art.onpointermove=e=>{
  const {x,y}=coords(e),v=pointers.get(e.pointerId);
  if(!v&&!flight){art.toggleAttribute('data-hit',!!pick(x,y));return}
  if(!v)return;
  if(!v.drag&&Math.hypot(x-v.start.x,y-v.start.y)<4)return;
  inspect();manual=true;v.drag=true;art.setAttribute('data-drag','');
  const dx=x-v.x,dy=y-v.y;
  if(pointers.size===2){
    const other=Array.from(pointers.values()).find(p=>p!==v);
    const ratio=Math.hypot(x-other.x,y-other.y)/max(4,Math.hypot(v.x-other.x,v.y-other.y));
    zoomTo(target.zoom*ratio,(v.x+other.x)/2,(v.y+other.y)/2);
    target.dx+=dx/2;target.dy+=dy/2;
  }else if(pointers.size===1){
    if(!flight&&!reduced)kinetic.track(v.pan,dx,dy,performance.now(),pose,v.pressed);
    kinetic.apply(target,v.pan,dx,dy);
  }
  v.x=x;v.y=y;change();
};
function release(e){
  const v=pointers.get(e.pointerId);
  if(!v)return;
  pointers.delete(e.pointerId);
  if(!pointers.size)art.removeAttribute('data-drag');
  if(v.drag){
    lastTap=null;
    if(e.type==='pointerup'&&!pointers.size)kinetic.release(performance.now(),W,H,cam,target);
    else catchCamera();
    change();return;
  }
  if(e.type!=='pointerup'||!v.primary)return;
  const {x,y}=coords(e),time=performance.now();
  if(Math.hypot(x-v.start.x,y-v.start.y)>5)return;
  if(flight||waiting)return;
  select=pick(x,y);
  if(select)manual=true;
  if(lastTap&&time-lastTap.time<360&&Math.hypot(x-lastTap.x,y-lastTap.y)<16){
    focus(select);lastTap=null;
  }else{
    lastTap={x,y,time};
    if(!e.shiftKey&&['tower','lantern','rocks',...shapes].includes(select?.id)){
      select=null;
      tapTimer=setTimeout(transform,214);
    }
  }
  labels();change();
}
art.onlostpointercapture=art.onpointerup=art.onpointercancel=release;
art.addEventListener('wheel',e=>{
  if(e.ctrlKey&&!e.deltaY)return;
  e.preventDefault();
  const {x,y}=coords(e);
  zoomTo(target.zoom*exp(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1)*.00135,-.42,.42)),x,y,flight?null:pick(x,y));
},{passive:false});
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||document.getElementById('privacy-panel')?.open)return;
  if((e.key==='Enter'||e.key===' ')&&e.target===art)transform();
  else if(e.key==='Escape'||e.key==='Home'){
    endTour();
    if(flight)returnHome=flight.to!==0;
    else if(form)transform(0);
    else reset();
  }
  else if(e.key==='+'||e.key==='=')zoomBy(1.2);
  else if(e.key==='-')zoomBy(1/1.2);
  else if(e.key.startsWith('Arrow')){
    inspect();catchCamera();manual=true;
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
    if(e.shiftKey){target.dx+=dx*30;target.dy+=dy*30}
    else{target.yaw+=dx*.17;target.pitch+=dy*.1}
    change();
  }else return;
  e.preventDefault();
});
// Inspecting a sculpture postpones departure without dropping its itinerary.
function inspect(){
  clearTimeout(tapTimer);
  if(waiting){waiting=false;labels()}
}
function postpone(){
  returning=false;idleSince=performance.now();
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel','keydown'])
  window.addEventListener(type,postpone,{capture:true,passive:true});
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,90)});
field.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  contextLost=true;
});
field.addEventListener('webglcontextrestored',()=>{
  // The old handles belong to the lost context. Drop them together before
  // resize rebuilds the clouds and the growth field for the current flight.
  program=buffer=lightBuffer=cityBuffer=burstBuffer=budBuffer=null;
  sculptureBuffers=[];
  growing=buds=null;
  letters.restore();optics.restore();streams.restore();
  last=idleSince=performance.now();
  contextLost=false;
  resize();
});
$('#work').addEventListener('pointerdown',inspect);
art.dataset.form=shapes[form];resize();sync();loadModel(3);loadModel(1);
})();
