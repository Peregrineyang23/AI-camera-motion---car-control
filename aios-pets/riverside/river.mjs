import * as T from '../vendor.mjs?v=r13a'
import {V,alpha,up,group,mix,curve,clamp,fromCar} from './shape.mjs'
import {loadCast,roster} from './cast.mjs'
import {createBank} from './bank.mjs'
import {plaza} from './plaza.mjs'
import {makeHUD} from './hud.mjs'
import {makeScenes} from './scenes.mjs'
import {blocking} from './blocking.mjs'

const modes=['home','charge','music','nav','assist']
const mQuery=matchMedia('(prefers-reduced-motion:reduce)')
const phaseValues={dawn:[.04,.27,.78],noon:[0,1,0],dusk:[0,0,0],night:[1,0,0]}
function auto(){
 const hour=new Date().getHours()
 return hour<5||hour>=20?'night':hour<9?'dawn':hour<17?'noon':'dusk'
}
const defaults={home:'',charge:'nova',music:'muse',nav:'atlas',assist:'nova'}
const color=(v)=>new T.Color(v)
const easing=(a,b,k)=>mix(a,b,1-Math.exp(-k))
const xyz=(x,y,z)=>new V(x,y,z)
export function createRiver(ctx){
 const {wakeScene,renderer,scene,el,floor,driving,mechanics,experience,optics,lighting,style,getStyle,resize}=ctx
 const root=group(null,'PetOS · riverside metres')
 const mark=blocking(root)
 const vehicle=group(null,'PHAROS · Model 3 R13')
 root.rotation.z=alpha
 const canvas=renderer.domElement,cam=new T.PerspectiveCamera(30,16/9,.034,226)
 cam.up.copy(up)
 const q=new URLSearchParams(location.search)
 const initial=modes.includes(q.get('scene'))?q.get('scene'):'home'
 const lights=scene.children.filter(o=>o.isDirectionalLight||o.isHemisphereLight)
 const pointer={x:0,y:0}
 let setClock,active=false,prepared,old,bank,actors,skate,stages,callbacks,homeState=true
 let last=0,epoch=0,frames=0,w=0,h=0,lastResize=-12,aspect=16/9,force=true
 let idleCost=0,busy=0,lite=false,rate=1,resetView=true
 let tau=0,poseStart=0,serial=0,tap=-110,how='dusk',mode='home'
 let passStart=-1,pass=0,joined=false,transit=0,flight=0
 let state={blue:0,bright:0,rose:0,time:0},locked=false
 const drag={x:0,y:0,z:1},damped={...drag},pointers=new Map()
 const target=new V(),eye=new V(),aim=new V(),temp=new V()
 const dots={},actorsOnScreen={}
 const hud=makeHUD({
  scene:choose,select,home,controls:id=>callbacks?.(id),getMode:()=>mode,
  getInfo:info,action:(k,v)=>stages?.act(k,v),startPass,endPass,
  invalidate,view:()=>mode,phase:id=>setClock?.(id),interrupt:()=>{if(passStart>=0)endPass()}
 })
 function info(){
  return {phase:how,mode,frames,t:tau,w,h,lite,rate,active,pass,joined,focus:hud.focus,
   agents:actorsOnScreen,angle:damped.x,zoom:damped.z,mirror:bank?.mirrorSize,stage:stages?.state(),...hud.info()}
 }
 function prepare(){
  if(prepared)return prepared
  prepared=(async()=>{
   bank=createBank(root,renderer)
   skate=plaza(root)
   const cast=loadCast(root)
   stages=makeScenes(ctx,root,vehicle,hud)
   ;[actors]=await Promise.all([cast,bank.loaded])
  })()
  return prepared
 }
 function prime(){prepare().catch(()=>{});return null}
 function invalidate(){force=true;if(active)wakeScene()}
 function phase(id){
  how=id==='auto'?auto():phaseValues[id]?id:'dusk'
  invalidate()
 }
 function setPhase(dt,jump=false){
  const [blue,bright,rose]=phaseValues[how]
  const k=jump||mQuery.matches?1:1-Math.exp(-3.2*dt)
  const dark=mode==='assist'?1:mode==='nav'?.92:mode==='music'?.87:.92*curve(.415,.938,pass)
  state.blue=mix(state.blue,Math.max(blue,dark),k)
  state.bright=mix(state.bright,bright*(1-dark),k)
  state.rose=mix(state.rose,rose*(1-dark),k);state.time=tau
  const night=state.blue,day=state.bright
  if(lights.length>=4){
   lights[0].color.set(0xffc08c).lerp(color(0xbac6ff),night).lerp(color(0xffefd8),day)
   lights[0].intensity=2.03-.48*night
   lights[1].color.set(0xc3d7ff).lerp(color(0x9ec7ff),night)
   lights[1].intensity=1.18-.22*night
   lights[2].color.set(0xffc09a).lerp(color(0xff9c8a),night)
   lights[2].intensity=.69
   lights[3].intensity=.42+.14*day
  }
  scene.environmentIntensity=.81-.28*night+.13*day
 }
 function fit(){
  w=Math.max(1,el.clientWidth);h=Math.max(1,el.clientHeight)
  aspect=w/h
  rate=Math.min(devicePixelRatio,1.6,Math.sqrt((lite?994000:2310000)/(w*h)))
  renderer.setPixelRatio(rate);renderer.setSize(w,h,false)
  cam.aspect=aspect;bank?.reset();lastResize=tau;force=true
 }
 function home(){
  Object.assign(drag,{x:0,y:0,z:1});pointer.x=0;pointer.y=0
  if(mQuery.matches)Object.assign(damped,drag)
  invalidate()
 }
 function select(id,voice=true){
  if(!actors?.[id])return
  serial++;tap=tau
  hud.select(id,voice)
  invalidate()
 }
 function startPass(taste='bun'){
  if(mode!=='home')choose('home',true)
  stages.act('restaurant',taste);home();passStart=tau;pass=0;serial++;tap=tau;hud.handoff(taste.taste||taste)
 }
 function endPass(){passStart=-1;pass=0;hud.dismiss();home()}
 function choose(id,quiet=false){
  if(!active||!modes.includes(id))return
  if(!quiet){land();hud.enable()}
  const was=mode,fromPass=passStart>=0&&id==='nav'
  joined=false
  mode=id;passStart=-1;pass=0;poseStart=tau;serial++;tap=tau
  home()
  stages.enter(id,was,joined,quiet,fromPass)
  hud.show(id,defaults[id],quiet)
  if(!quiet&&id==='music')stages.act('play')
  force=true;bank.reset()
 }
 async function enter(key){
  await prepare()
  if(!document.documentElement.classList.contains('on-lake'))return
  phase(key)
  if(active){choose('home',true);return}
  old={floor:floor.visible,ratio:renderer.getPixelRatio(),env:scene.environmentIntensity,
   lights:lights.map(l=>[l.position.clone(),l.color.clone(),l.intensity])}
  driving.suspend();experience.set('',{});experience.settle();experience.tick(performance.now())
  mechanics.movie(0,0);floor.visible=false;lighting.sweep(0)
  const movable=scene.children.filter(o=>!o.isLight&&o!==floor)
  for(const o of movable)vehicle.add(o)
  scene.add(vehicle,root);active=true;resetView=true;locked=false
  if(lights.length>=4){
   lights[0].position.set(-2,5,3.6)
   lights[1].position.set(-3,-5,6)
   lights[2].position.set(5,-3,2.6)
  }
  hud.mount()
  choose(homeState?initial:'home',true);homeState=false
  setPhase(0,true);Object.assign(damped,drag)
  last=0;epoch=performance.now();fit();tick(epoch);invalidate()
 }
 function leave(){
  if(!active)return
  land();active=false;hud.hide();stages.leave();pointers.clear()
  scene.remove(vehicle,root)
  for(const child of [...vehicle.children])scene.add(child)
  lights.forEach((light,i)=>{
   const [pos,value,k]=old.lights[i]
   light.position.copy(pos);light.color.copy(value);light.intensity=k
  })
  floor.visible=old.floor;scene.environmentIntensity=old.env
  lighting.reset();mechanics.release();driving.resume();style(getStyle())
  renderer.setPixelRatio(old.ratio);resize(false);wakeScene()
 }
 function project(v){
  const p=temp.copy(v).project(cam)
  return {x:(p.x+1)*w*.5,y:(1-p.y)*h*.5,visible:Math.abs(p.z)<1&&Math.abs(p.x)<1.17&&Math.abs(p.y)<1.16}
 }
 function screenCast(){
  for(const id of roster){
   const actor=actors[id]
   if(!actor.root.visible){delete dots[id];delete actorsOnScreen[id];continue}
   const hit=project(actor.hit),top=project(actor.top)
   const foot=project(actor.root.getWorldPosition(temp))
   const height=Math.max(26,Math.abs(foot.y-top.y))
   const dot={x:hit.x,y:hit.y,top:top.y-.16*height,h:height,visible:hit.visible}
   dots[id]=dot;actorsOnScreen[id]={x:Math.round(hit.x),y:Math.round(hit.y),h:Math.round(height),visible:hit.visible}
  }
 }
 // Keep radius positive when crossing over the bonnet. Blending camera XYZ
 // directly can take the lens through the doors or the instrument panel.
 const offset=new V(),goal=new V(),orbitPoint=new V(),carCentre=new V(0,0,.77)
 const wrapped=a=>Math.atan2(Math.sin(a),Math.cos(a))
 let entry=null,lastBlend=0,offX=0,offY=0
 function arrive(pose,draw,done){
  if(!active||mQuery.matches||mode!=='home'||pointers.size||entry)return false
  entry={pose,draw,done,time:0}
  invalidate();return true
 }
 function land(){
  if(entry){const a=entry;entry=null;a.done()}
 }
 function frameCamera(f,view){
  const k=f.reduced?1:1-Math.exp(-f.dt*12)
  for(const key of ['x','y','z'])damped[key]=mix(damped[key],drag[key],k)
  const {center,point,fov=30}=view
  const z=resetView||f.reduced?1:1-Math.exp(-f.dt*(f.pass>0?9.3:mode==='music'?5.35:5.86))
  // An off-axis portrait keeps the performer looking at the listener even
  // with the voice controls on the right or under a narrow phone viewport.
  offX=mix(offX,view.shiftX||0,z);offY=mix(offY,view.shiftY||0,z)
  if(Math.abs(offX)+Math.abs(offY)>.0001)cam.setViewOffset(w,h,w*offX,h*offY,w,h)
  else if(cam.view?.enabled)cam.clearViewOffset()
  offset.copy(eye).sub(target)
  goal.copy(point).sub(center)
  const bear=Math.atan2(offset.y,offset.x),next=Math.atan2(goal.y,goal.x)
  const turn=bear+wrapped(next-bear)*z
  const pitch=mix(Math.atan2(offset.z,Math.hypot(offset.x,offset.y)),Math.atan2(goal.z,Math.hypot(goal.x,goal.y)),z)
  const radius=mix(offset.length(),goal.length(),z)
  target.lerp(center,z)
  eye.set(Math.cos(turn)*Math.cos(pitch),Math.sin(turn)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(radius).add(target)
  // The original dock makes its own compact breakpoints. Fit the 3D staging
  // separately, so the assist observer and the right-hand bag stay in frame.
  const frameWidth=aspect<1?1.831:1.673
  const baseFov=Math.min(114,2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,frameWidth/aspect))*180/Math.PI)
  cam.fov=mix(cam.fov,baseFov,z)
  const angle=clamp(pitch+damped.y,.046,1.493)
  const r=radius*damped.z,a=turn+damped.x
  cam.position.set(r*Math.cos(angle)*Math.cos(a),r*Math.cos(angle)*Math.sin(a),r*Math.sin(angle))
  cam.position.add(target).applyAxisAngle(up,alpha)
  aim.copy(target).applyAxisAngle(up,alpha)
  if(entry){
   const frame=entry,{pose}=entry
   frame.time+=f.dt
   const t=f.reduced?1:Math.min(1,frame.time/.96)
   const gliss=T.MathUtils.smootherstep(t,.0,.91)
   offset.copy(cam.position).sub(carCentre)
   const targetYaw=Math.atan2(offset.y,offset.x)
   const start=Math.PI/2-pose.yaw
   const az=start+wrapped(targetYaw-start)*gliss
   const el=mix(clamp(pose.pitch,.06,1.25),Math.atan2(offset.z,Math.hypot(offset.x,offset.y)),gliss)
   const radius=offset.length()-clamp(1.1+1.55*(pose.zoom-1),.35,2.13)*(1-gliss)
   cam.position.set(Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)).multiplyScalar(radius).add(carCentre)
   aim.lerp(carCentre,1-gliss)
   cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   orbitPoint.copy(carCentre).project(cam)
   lastBlend=T.MathUtils.smootherstep(t,.34,.79)
   frame.draw({dt:f.dt,angle:Math.PI/2-az,pitch:el,match:T.MathUtils.smootherstep(t,0,.346),radius,
    scale:cam.projectionMatrix.elements[5]/(2*radius),cx:(1+orbitPoint.x)*.5,cy:(1-orbitPoint.y)*.5,blend:lastBlend})
   if(t>=1)land()
  }else{
   cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  resetView=false
 }
 function render(now,dt){
  tau+=dt
  if(w!==el.clientWidth||h!==el.clientHeight)fit()
  const reduced=mQuery.matches
  if(passStart>=0){
   pass=clamp((tau-passStart)/(reduced?.65:4.65),0,1)
   if(pass===1)choose('nav')
  }
  setPhase(dt)
  const f={t:tau,dt,now,age:tau-poseStart,mode,joined,pass,lite,reduced,phase:how,serial,pointer,tapAge:tau-tap,
   ...hud.update(dt),project,aspect,music:false,energy:0}
  const poses=skate.update(f)
  let view={point:xyz(-.33,-9.05,1.89),center:xyz(-.33,0,.245),fov:30.4}
  if(pass>0){
   const close=curve(.02,.39,pass),out=curve(.533,.96,pass)
   view.point.lerp(xyz(.818,-6.02,1.217),close).lerp(xyz(.38,-5.5,8.1),out)
   view.center.lerp(xyz(.857,-2,.652),close).lerp(xyz(.42,-.25,.06),out)
  }
  f.grow=curve(.498,.978,pass)
  bank.world.visible=(mode==='home'&&f.grow<.542)||mode==='charge'
  bank.sky.visible=true
  bank.park.visible=mode==='home'&&f.grow<.27
  const shot=stages.frame(f,poses,view)
  if(shot)view=shot.view
  mark.stage(poses,view,f)
  if(f.voicing&&mode==='home'&&poses[f.voicing]){
   const side=w>=760&&h>=535,portrait=w<760&&h>=780
   const lead=poses[f.voicing]
   if(side||portrait){
    lead.yaw=.08;lead.gaze=.025;lead.bank*=.15;lead.carve=0;lead.detail=true
    if(lead.skate)lead.bank=.07
    const height=lead.k*(lead.seat?.83:1)
    const center=lead.loc.clone()
    center.z+=height*(lead.skate?.55:.509)
    const fill=side?Math.min(lead.seat?.535:.615,aspect*.46):clamp((1-592/h)*(lead.seat?.57:.635),.144,.309)
    const span=height/(2*Math.tan(14*Math.PI/180)*fill*Math.max(1,(aspect<1?1.831:1.673)/aspect))
    const point=center.clone().add(xyz(.085,-span,.081*span))
    view={center,point,fov:28,shiftX:side?(w<965?.266:.203):0,shiftY:portrait?255/h:0}
   }
  }
  frameCamera(f,view)
  mark.labels(f)
  const layout=shot?shot.actors:poses
  for(const id of roster){
   const p=layout[id]
   if(p)actors[id].update(p,f);else actors[id].hide()
  }
  skate.contact(f,actors.atlas,layout.atlas)
  stages.after(f,actors)
  screenCast()
  hud.track(dots,w,h,pass,f)
  optics.update(cam,now,{mode:1,turn:0,tail:true,fx:mode!=='nav'&&mode!=='music',gain:.27,fog:false,factor:1})
  bank.frame(cam,scene,state,force||!lite||frames%2===0)
  bank.light(lighting,state.blue>.52?'night':state.bright>.49?'day':'dusk')
  renderer.render(scene,cam)
  frames++;force=false
 }
 function tick(now){
  if(!active||document.hidden)return
  const elapsed=last?now-last:33
  if(elapsed<(lite?32:16)&&!force){wakeScene();return}
  const dt=Math.max(.001,Math.min(elapsed*.001,.088))
  if(frames>8&&tau-lastResize>1.1&&!document.getElementById('app').classList.contains('booting')){
   idleCost=easing(idleCost,elapsed,.085)
   if(idleCost>44&&elapsed<500)busy++;else busy=Math.max(0,busy-1)
   if(busy>=17&&!lite&&q.get('quality')!=='high'){lite=true;fit()}
  }
  last=now
  render(now,dt)
  wakeScene()
 }
 // Intersect the restaurant and Model 3 in their current camera and model transforms.
 const picker=new T.Raycaster(),localRay=new T.Ray(),inverse=new T.Matrix4()
 const panels=[
  new T.Box3(xyz(-2.29,-.906,.19),xyz(2.29,.906,.846)),
  new T.Box3(xyz(-1.53,-.788,.64),xyz(1.16,.788,1.388))
 ]
 function pointsToVehicle(){
  localRay.copy(picker.ray).applyMatrix4(inverse.copy(vehicle.matrixWorld).invert())
  return panels.some(b=>localRay.intersectsBox(b))
 }
 const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 let span=0
 function locate(x,y){
  let best=2.1,id=''
  for(const [key,p] of Object.entries(dots)){
   if(!p.visible)continue
   const d=((x-p.x)/Math.max(23,p.h*.345))**2+((y-p.y)/Math.max(26,p.h*.483))**2
   if(d<best){best=d;id=key}
  }
  return id
 }
 function gesture(e){
  if(!active)return
  e.stopPropagation()
  const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  pointer.x=clamp(2*x/w-1,-1,1);pointer.y=clamp(1-2*y/h,-1,1)
  const zoom=v=>drag.z=clamp(v,mode==='assist'?.88:mode==='music'?.775:.538,mode==='music'?1.24:1.38)
  if(e.type==='wheel'){e.preventDefault();zoom(drag.z*Math.exp(e.deltaY*.00084));invalidate();return}
  if(e.type==='pointerdown'){
   land()
   if(e.button!==0)return
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x,y,walk:0,start:performance.now()})
   if(pointers.size>=2){span=gap();for(const p of pointers.values())p.walk=88}
   return
  }
  const p=pointers.get(e.pointerId)
  if(!p){
   canvas.style.cursor=locate(x,y)?'pointer':'grab'
   return
  }
  if(e.type==='pointermove'){
   const dx=x-p.x,dy=y-p.y
   p.x=x;p.y=y;p.walk+=Math.hypot(dx,dy)
   if(pointers.size>=2){
    const distance=gap()
    if(distance>6&&span>6)zoom(drag.z*span/distance)
    span=distance
   }else if(p.walk>4){
    const limit=mode==='assist'?.147:mode==='music'?.456:mode==='nav'?1.21:Math.PI*3
    drag.x=clamp(drag.x-dx/w*4.5,-limit,limit)
    drag.y=clamp(drag.y+dy/h*1.6,mode==='assist'?-.085:mode==='music'?-.12:-.34,mode==='assist'?.15:mode==='music'?.18:.86)
   }
   invalidate();return
  }
  pointers.delete(e.pointerId)
  if(e.type!=='pointerup'||p.walk>8)return
  picker.setFromCamera(pointer,cam)
  if(mode==='charge'&&stages.tap(picker))return
  const id=locate(x,y)
  if(id){select(id);return}
  if(passStart>=0)return
  if((mode==='nav'||mode==='assist')&&stages.tap(picker))return
  if(mode==='home'&&pointsToVehicle()){choose('charge');return}
  hud.dismiss()
 }
 for(const type of ['wheel','pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,gesture,{passive:false})
 canvas.addEventListener('dblclick',()=>{if(active)home()})
 document.addEventListener('visibilitychange',()=>{
  if(!active)return
  if(document.hidden){hud.silence();stages.act('pause');pointers.clear()}
  else{last=0;invalidate()}
 })
 return {prime,prepare,enter,leave,tick,home,phase,choose,info,select,invalidate,
  battery(adapter){ctx.battery=adapter},controls(fn,clock){callbacks=fn;setClock=clock},arrive,look(){},cut(){},
  get active(){return active},get inControls(){return false},get edit(){return 0}}
}
