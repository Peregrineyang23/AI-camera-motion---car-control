import * as T from './vendor.mjs?v=r13a';
import {createReflection,fitReflection} from './reflection.mjs?v=match2';
import {yaw0,R,D} from './lagoon.mjs?v=match2';
import {createWeather} from './borealis.mjs?v=iceFast1';
import {passage} from './passage.mjs?v=paint1';

const clamp=T.MathUtils.clamp;
const homePitch=.078,homeRadius=12.4;
const times=['dawn','noon','dusk','night'];
function nowPhase(){
 const h=new Date().getHours();
 return h<5||h>=21?'night':h<9?'dawn':h<17?'noon':'dusk';
}
const urls=[typeof GLACIER_URL==='undefined'?'./glacier.webp?v=ice1':GLACIER_URL,
            typeof BASALT_URL==='undefined'?'./basalt.webp?v=ice1':BASALT_URL];

export function createLake({wakeScene,renderer,scene,model,materials,el,paint,floor,driving,mechanics,experience,optics,lighting,style,getStyle,resize,controlCamera,controlPose,bodyZ}){
 const canvas=renderer.domElement,cam=new T.PerspectiveCamera(27,1,.065,1280),mirror=cam.clone();
 const period=new T.Vector4(),sun=new T.Vector3(),pixels=new T.Vector2();
 const u={rightDir:{value:R},farDir:{value:D},period:{value:period},sun:{value:sun},pixels:{value:pixels},
   distanceM:{value:0},bake:{value:0},mirrorMap:{value:null},glacier:{value:null},basalt:{value:null}};
 const low=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;
 const shadows=scene.children.filter(x=>x.isMesh&&x!==floor&&x.geometry.type==='PlaneGeometry');
 const lamps=scene.children.filter(x=>x.isLight);
 let view,loading,active=false,dirty=true,target,old,transition=0,frames=0;
 let auto=true,phase=nowPhase(),pitch=homePitch,yaw=yaw0,radius=homeRadius,velocity=0,last=0;
 let arrival=null;
 let look=0,from=0,light=0,time=13,timer=0,cut,journey=null;
 const points=new Map(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function invalidate(){dirty=true;wakeScene()}
 function select(key,instant=false){
   auto=key==='auto';
   const p=auto?nowPhase():key;
   if(!times.includes(p)||(!instant&&phase===p))return;
   phase=p;from=light;
   transition=instant||reduced.matches?0:performance.now();
   if(!transition)light=times.indexOf(p);
   dirty=true;wakeScene();
 }
 function setLook(index){
   if(![0,1,2].includes(index)||look===index)return;
   look=index;dirty=true;if(active)wakeScene();
 }
 // Build the terrain and its shaders without waiting for the two large images.
 // Keep the same texture objects in the uniforms until both images are ready.
 function prime(){
   if(!loading){
     const loader=new T.ImageLoader();
     loading=Promise.all(urls.map(url=>loader.loadAsync(url)));
     loading.catch(()=>{}); // enter() handles failure, including early errors.
   }
   if(!view){
     const glacier=u.glacier.value=new T.Texture(),basalt=u.basalt.value=new T.Texture();
     glacier.flipY=false;glacier.wrapS=T.MirroredRepeatWrapping;
     basalt.wrapS=basalt.wrapT=T.RepeatWrapping;
     view=createWeather({renderer,scene,model,lighting,cam,lights:lamps,u});
   }
   return view;
 }
 async function prepare(){
   prime();
   const pending=loading;
   try{
     const images=await pending;
     [u.glacier.value,u.basalt.value].forEach((texture,i)=>{
       if(texture.image!==images[i]){
         texture.image=images[i];texture.needsUpdate=true;
       }
     });
   }catch(e){
     if(loading===pending)loading=null;
     throw e;
   }
 }
 function fit(){
   const w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio,1.6,Math.sqrt((low?750000:1800000)/(w*h)));
   if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
   renderer.setSize(w,h,false);renderer.getDrawingBufferSize(pixels);
   fitReflection(target,pixels,low);
   dirty=true;wakeScene();
 }
 function compose(){
   const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
   // Time of day changes the light, never the framing of a parked or user-posed car.
   cam.fov=2*Math.atan(Math.max(5.97,7.7*h/w)/24.8)*180/Math.PI;
   cam.setViewOffset(w,h,0,h*(w<h?.016:-.039),w,h);
   const xy=radius*Math.cos(pitch);
   cam.position.set(xy*Math.cos(yaw),xy*Math.sin(yaw),.77+radius*Math.sin(pitch));
   cam.up.set(0,0,1);cam.lookAt(0,0,.77);cam.updateMatrixWorld();
 }
 const observer=new ResizeObserver(()=>{if(active&&view)fit()});
 document.addEventListener('visibilitychange',()=>{
   if(active&&!document.hidden){last=performance.now();dirty=true;wakeScene()}
 });
 reduced.addEventListener('change',()=>{if(active){dirty=true;wakeScene()}});
 function restoreLights(){
   scene.environment=old.env;
   lamps.forEach((l,i)=>{const [p,c,b]=old.lights[i];l.position.copy(p);l.color.copy(c);l.intensity=b});
 }
 function finish(){
   if(!journey)return;
   const done=journey.resolve;journey=null;
   cut.stop();view.env.visible=true;floor.visible=false;dirty=true;
   done();
 }
 let inControls=false;
 let edit=Math.max(0,['M1','M2','M3'].indexOf(new URLSearchParams(location.search).get('cut')));
 function useLake(){
   inControls=false;
   driving.suspend();experience.set('',{});experience.settle();experience.tick(performance.now());
   mechanics.movie(0,0);floor.visible=false;
 }
 // The point shader measures azimuth from +Y, in the opposite direction
 // to this camera. Unwrap once, then integrate a single orbit across the cut.
 function arrive(pose,draw,done){
   if(!active||journey||arrival||reduced.matches||points.size)return false;
   const delta=yaw0-(Math.PI/2-pose.yaw);
   let sweep=Math.atan2(Math.sin(delta),Math.cos(delta));
   const speed=-pose.rate;
   // A fast throw near the far side should continue across the wrap.
   if(Math.abs(sweep)>2.25&&Math.abs(speed)>.65&&speed*sweep<0)sweep-=Math.sign(sweep)*2*Math.PI;
   const duration=clamp(.63+.115*Math.abs(sweep),.70,1.09);
   const carry=Math.sign(sweep)*clamp(Math.sign(sweep)*speed*duration,0,2.6*Math.abs(sweep));
   arrival={sweep,carry,duration,pitch:pose.pitch,zoom:pose.zoom,elapsed:0,draw,done};
   velocity=0;last=performance.now();dirty=true;wakeScene();
   return true;
 }
 function releaseArrival(){
   if(!arrival)return;
   const {done}=arrival;arrival=null;done();dirty=true;wakeScene();
 }
 function advanceArrival(ms){
   const a=arrival;
   const dt=Math.min(ms,72)*.001;
   a.elapsed+=dt;
   const t=reduced.matches?1:Math.min(1,a.elapsed/a.duration);
   const s=1-t,match=T.MathUtils.smootherstep(t,0,.34);
   // Quartic ease with a short acceleration and a long braking distance.
   // Both speed and acceleration are zero at rest. No overshoot or rebound.
   yaw=yaw0-(a.sweep*(1+3*t)-a.carry*t)*s*s*s;
   // Resolve extreme user tilts sooner so the wheels clear the Dock during the reveal.
   const pitchEnd=.84-.30*T.MathUtils.smoothstep(Math.abs(a.pitch-homePitch),.15,1);
   pitch=homePitch+(a.pitch-homePitch)*(1-T.MathUtils.smootherstep(t,0,pitchEnd));
   const approach=clamp(1.58+1.6*(a.zoom-1),.65,2.25);
   radius=homeRadius-approach*(1-T.MathUtils.smootherstep(t,.1,1));
   compose();
   // Project into the final off-axis lens before revealing any solid pixels.
   // Recompute every frame in case the viewport changes during arrival.
   const m=cam.projectionMatrix.elements,blend=T.MathUtils.smootherstep(t,.34,.60);
   a.draw({dt,angle:Math.PI/2-yaw,pitch,match,radius,scale:m[5]/(2*radius),
     cx:(1-m[8])*.5,cy:(1+m[9])*.5,blend});
   if(t===1)releaseArrival();
   return blend>0;
 }
 function travel(out,endpoint,open){
   if(!active||!view||reduced.matches||journey)return Promise.resolve();
   releaseArrival();
   clearTimeout(timer);velocity=0;points.clear();
   // Leave from the visible lighting mix. Return to the selected time of day.
   transition=0;
   if(out){light=times.indexOf(phase);compose()}
   cut??=passage({T,renderer,scene,cam});
   cut.start(out,look,endpoint,edit);last=performance.now();
   return new Promise(resolve=>{journey={resolve,t:0,open};tick(last)});
 }
 // GPU submission is asynchronous. Keep particle controls live until
 // the first frame has actually finished, without draining the GPU queue.
 let presenting=false;
 async function firstPaint(){
   const gl=renderer.getContext(),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(!sync)return;
   presenting=true;
   try{
     gl.flush();
     const start=performance.now();
     while(active&&!document.hidden&&performance.now()-start<3500){
       await new Promise(resolve=>setTimeout(resolve,16));
       if(gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED)break;
     }
   }finally{
     presenting=false;gl.deleteSync(sync);
     if(active)wakeScene();
   }
 }
 function tick(now){
   if(presenting)return;
   clearTimeout(timer);
   if(!view||!active||document.hidden)return;
   const dt=Math.min(90,Math.max(0,now-last));last=now;
   if(!reduced.matches)time+=dt*.001;
   if(points.size===0&&velocity){
     yaw+=velocity*dt;velocity*=Math.exp(-dt/155);
     if(Math.abs(velocity)<.000012)velocity=0;
     dirty=true;
   }
   if(!dirty&&!transition&&!journey&&!arrival&&reduced.matches)return;
   dirty=false;
   if(transition){
     const t=clamp((now-transition)/990,0,1);
     light=T.MathUtils.lerp(from,times.indexOf(phase),t*t*(3-2*t));if(t>=1)transition=0;
   }
   if(arrival){
     // During the fast turn only points are visible. Skip the lake, air
     // and reflection passes until their first visible frame.
     if(!advanceArrival(dt)){wakeScene();return}
   }else if(journey){
     journey.t+=dt*.001;
     if(journey.t>2.2-1e-6)journey.t=2.2;
   }
   else compose();
   const motion=journey?cut.sample(journey.t):null;
   const studio=!!motion?.studio;
   view.env.visible=!studio;view.hide();
   u.distanceM.value=motion?.d||0;
   // Both environments share the same material. Only lighting changes at the cut.
   if(studio){
     if(!inControls){
       inControls=true;floor.visible=old.floor;
       restoreLights();lighting.reset();mechanics.release();driving.resume();
       journey.open();
     }
     mechanics.tick(now);mechanics.dock(bodyZ());experience.tick(now);
     driving.tick(now,null,now);
     optics.update(cam,now,{factor:experience.lightGain()});
     lighting.sweep((getStyle().az||0)*Math.PI/180+(motion.light||0));
   }else{
     if(inControls)useLake();
     view.illuminate(look,light,time,motion);
     lighting.sweep(0);
     optics.update(cam,now,{mode:1,turn:0,tail:true,fx:true,gain:.29,fog:false,factor:1});
   }
   if(motion?.pulse&&materials.Tail_Lamp&&!motion.front)materials.Tail_Lamp.emissiveIntensity*=1+motion.pulse*16;
   if(!studio){
     mirror.copy(cam);mirror.position.z=-cam.position.z-.016;mirror.up.set(0,0,-1);
     const aim=motion?.aim;
     if(aim)mirror.lookAt(aim.x,aim.y,-.016-aim.z);
     else mirror.lookAt(0,0,-.786);
     mirror.view.offsetX=-cam.view.offsetX;mirror.updateProjectionMatrix();
     view.plane.visible=view.vista.visible=false;u.mirrorLand.value=1;
     for(const shadow of shadows)shadow.visible=false;
     renderer.setRenderTarget(target);
     try{renderer.render(scene,mirror)}
     finally{
       renderer.setRenderTarget(null);u.mirrorLand.value=0;
       view.plane.visible=view.vista.visible=true;
       shadows.forEach((s,i)=>s.visible=old.shadows[i]);
     }
     view.air();
   }
   if(studio)driving.render(renderer,cam,controlPose(),null,now,now,()=>cut.render());
   else if(journey)cut.render();else renderer.render(scene,cam);
   frames++;
   if(journey&&(journey.t>=2.2||reduced.matches))finish();
   if(arrival||transition||journey||(!points.size&&velocity))wakeScene();
   else if(!reduced.matches)timer=setTimeout(wakeScene,low?52:32);
 }
 function home(){
   releaseArrival();yaw=yaw0;pitch=homePitch;radius=homeRadius;velocity=0;dirty=true;wakeScene();
 }
 let entering=0;
 async function enter(key,returning=false){
   const id=++entering;
   await prepare();
   if(id!==entering||active)return;
   window.pharosPreview?.advance(97,'正在绘制冰湖…');
   old={lights:lamps.map(l=>[l.position.clone(),l.color.clone(),l.intensity]),
     shadows:shadows.map(s=>s.visible),env:scene.environment,pixelRatio:renderer.getPixelRatio(),floor:floor.visible};
   active=true;
   try{
     select(key,true);
     inControls=returning;
     if(!returning)useLake();
     last=performance.now();
     if(!returning)lighting.sweep(0);scene.add(view.env);
     target=createReflection(renderer,low);
     u.mirrorMap.value=target.texture;
     observer.observe(el);fit();if(!returning){
       tick(performance.now());
       if(window.pharosPreview&&!document.hidden)await firstPaint();
     }
   }catch(e){leave();throw e}
 }
 function leave(preserve=false){
   entering++;wakeScene();if(!active)return;
   releaseArrival();finish();clearTimeout(timer);view.hide();active=false;points.clear();velocity=0;
   observer.disconnect();scene.remove(view.env);restoreLights();
   floor.visible=old.floor;lighting.reset();mechanics.release();if(!inControls)driving.resume();style(getStyle());
   inControls=false;
   u.mirrorMap.value=null;target.dispose();
   renderer.setPixelRatio(old.pixelRatio);resize(preserve);
 }
 const pinch=()=>{const [a,b]=points.values();return Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))};
 function zoom(r){radius=clamp(r,7.25,17.5);dirty=true;wakeScene()}
 function takeOver(){
   if(!arrival)return;
   releaseArrival();pitch=clamp(pitch,.014,.36);compose();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!active||journey)return;
   takeOver();
   e.stopPropagation();canvas.setPointerCapture(e.pointerId);
   points.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});velocity=0;
 });
 canvas.addEventListener('pointermove',e=>{
   const p=points.get(e.pointerId);if(!p)return;
   e.stopPropagation();
   const dist=points.size>1?pinch():0,dx=e.clientX-p.x,dy=e.clientY-p.y,ms=e.timeStamp-p.t;
   Object.assign(p,{x:e.clientX,y:e.clientY,t:e.timeStamp});
   if(dist){zoom(radius*dist/pinch());velocity=0;return}
   const delta=-dx*4.1/Math.min(1500,Math.max(el.clientWidth,540));
   yaw+=delta;pitch=clamp(pitch+dy*.00165,.014,.36);
   velocity=clamp(delta/Math.max(9,ms),-.004,.004);
   dirty=true;wakeScene();
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{
   const p=points.get(e.pointerId);
   if(!p)return;
   if(e.timeStamp-p.t>86||matchMedia('(prefers-reduced-motion:reduce)').matches)velocity=0;
   points.delete(e.pointerId);e.stopPropagation();wakeScene();
 });
 canvas.addEventListener('wheel',e=>{
   if(!active||journey)return;
   takeOver();
   e.preventDefault();e.stopPropagation();zoom(radius*Math.exp(clamp(e.deltaY,-180,180)*.00165));
 },{passive:false});
 canvas.addEventListener('dblclick',()=>{if(active)home()});
 return {enter,leave,home,tick,arrive,invalidate,look:setLook,travel,controlCamera,prime,prepare,phase:select,get active(){return active},get inControls(){return inControls},
   get edit(){return edit},cut:i=>{if(!journey&&[0,1,2].includes(i))edit=i},
   info:()=>({yaw,pitch,radius,phase,auto,look,frames,buffer:pixels.toArray(),active,paint:'#'+paint.color.getHexString(),
     fov:cam.fov,offsetY:cam.view?cam.view.offsetY/cam.view.fullHeight:0,projection:cam.projectionMatrix.toArray(),
     arrival:arrival?arrival.elapsed/arrival.duration:null})};
}
