import * as T from '../vendor.mjs?v=r13a'
import {soundtrack} from '../score.mjs?v=tour88'
import {loadURL} from './shape.mjs'
import {tracks,trackLength,mixes} from './errands.mjs'
import {group,fromCar,alpha,curve,mix,make,box,flat,finish,rod,soft,tube,sign,flare,clamp} from './shape.mjs'
const HALF=Math.PI/2
const carYaw=HALF-alpha
const noOp=()=>{}
export function makeSession(ctx,root,vehicle,hud){
 const {experience,mechanics,model,bodyZ}=ctx
 const charger=group(root,'Charge court')
 const base=group(charger,'Charge court · Model 3')
 base.rotation.z=-alpha
 const stone=finish(0x282d3a,.55),steel=finish(0x454b5c,.39,.58)
 const rim=flat(0xcdebdf),hot=flat(0xc3ff78),dull=flat(0x576678)
 const pedestal=group(base,'Ground socket',-3.20,1.81,0)
 pedestal.scale.set(1,1,.119)
 const x=0,y=0
 box(pedestal,stone,x,y,.045,.55,.56,.09,.044)
 box(pedestal,steel,x,y,.87,.44,.38,1.67,.11)
 box(pedestal,finish(0x071123),x,y+.157,1.28,.38,.08,.64,.04)
 const cells=[]
 for(let i=0;i<8;i++)cells.push(box(pedestal,rim,x+.119-i*.033,y+.204,1.38,.021,.013,.115))
 box(pedestal,hot,x,y+.204,1.55,.21,.009,.009)
 box(pedestal,rim,x,y+.194,.464,.029,.012,.51)
 box(pedestal,steel,x,y,.121,.51,.48,.07,.033)
 const inlet=model.getObjectByName('ChargingInset')
 const lead=ctx.scene.getObjectByName('ControlCharger')?.getObjectByName('FastChargeLead')
 const cable=lead?.children.find(o=>o.geometry?.type==='TubeGeometry')
 const source=new T.Vector3(),socket=new T.Sphere(source,.157)
 const rimGlow=sign(base,flat(0xb6ff51,.89,true),0,0,0,.097,.0068)
 const spark=flare(base,0,0,0,.453,0xaaff4b,.42)
 const tracer=cable&&make(cable,cable.geometry,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{time:{value:0}},
  vertexShader:'varying float dist; void main(){dist=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.00155,1.);}',
  fragmentShader:'uniform float time; varying float dist; void main(){float k=fract(21.*dist-time*2.4);float s=smoothstep(.06,.20,k)*(1.-smoothstep(.25,.37,k));gl_FragColor=vec4(.64,1.,.18,.07+.84*s);}'
 }))
 if(tracer){tracer.visible=false;tracer.frustumCulled=false}
 const deckStage=group(base,'Inlet step',-.092,-.166,0)
 const low=soft(base,-3.21,1.81,.012,1.55,1.56,.61)
 const pool=soft(deckStage,-1.52,1.42,.012,1.41,1.12,.45)
 const light=soft(deckStage,-1.96,1.41,.024,1.8,.86,.32,0xb8ff5d,true)
 const deck=box(deckStage,finish(0x424858,.57),-1.57,1.468,.078,.74,.68,.156,.06)
 box(deckStage,rim,-1.57,1.8,.11,.51,.013,.011)
 const grille=[]
 for(let j=0;j<16;j++)grille.push(box(deckStage,steel,-1.91+.045*j,1.468,.156,.007,.555,.009))
 const booth=group(root,'Listening room · dash')
 booth.rotation.z=-alpha
 const tape=flat(0xff7e97,.93,true)
 const wave=group(booth,'Level meters')
 const spectrum=[]
 for(let i=0;i<108;i++){
  const u=i/107*2-1
  const o=box(wave,tape,1.083-u*u*.169,.584*u,.962-u*u*.032,.005,.005,.013)
  spectrum.push(o)
 }
 const rings=[]
 for(const s of [1,-1]){
  const glow=flare(booth,.6,s*.59,.917,.4,0xfb5187,.35)
  for(let i=0;i<3;i++){
   const arc=new T.Mesh(new T.TorusGeometry(1,.011,8,40,Math.PI*1.18),flat(0xffba99,.61,true))
   booth.add(arc)
   arc.rotation.set(Math.PI*.485,0,-.42);arc.rotation.y=HALF
   arc.position.set(.13,s*.668,1.06)
   rings.push([arc,i,s])
  }
 }
 const windowGlass=[]
 model.traverse(o=>{if(o.isMesh&&['Windshield','RearGlass'].includes(o.material?.name))windowGlass.push(o)})
 let music=null,ac,seek=0,playing=false,duck=false,solo=false
 let queue=['river'],trackIndex=0,mixTag='',player=null,loadError=false
 const track=()=>queue[trackIndex],duration=()=>trackLength(track())
 function recording(id,at){
  const a=player??=new Audio()
  const url=loadURL('voice/song-'+id+'.mp3')
  if(a.getAttribute('src')!==url)a.src=url
  a.currentTime=at
  a.volume=.77
  const clip={time:()=>a.ended?duration():a.currentTime,stop:()=>a.pause(),level:n=>{a.volume=.77*n}}
  a.play().catch(e=>{
   if(music===clip&&e.name!=='AbortError'){loadError=true;pause()}
  })
  return clip
 }
 function advance(wrap){
  if(trackIndex+1>=queue.length&&!wrap){pause();seek=duration();return}
  pause()
  trackIndex=(trackIndex+1)%queue.length;seek=0;play(0)
 }
 let connect=true,served=false,power=false,percent=68,limit=80,charging=false,entry='home',plug=0,cover=0
 let report='',softSong=false,poweredAt=null
 function sync(){
  const key=[Math.floor(percent),limit,connect,power].join(':')
  if(key===report)return
  report=key;ctx.battery?.report(percent,limit,connect,power)
 }
 function pause(){
  if(music){seek=clamp(music.time(),0,duration());music.stop();music=null}
  playing=false
 }
 function play(at=seek){
  if(entry!=='music')return
  pause()
  if(at>=duration()-.025){at=0}
  seek=clamp(at,0,duration())
  loadError=false
  if(track()==='river'){
   ac??=new AudioContext()
   ac.resume().catch(noOp)
   music=soundtrack(ac,null,seek,false)
  }else music=recording(track(),seek)
  playing=true;duck=null
 }
 function act(k,v){
  if(k==='queue'&&entry==='music'&&Object.hasOwn(mixes,v?.tag)&&v.tracks?.length===3&&v.tracks.every(key=>Object.hasOwn(tracks,key))){
   pause();queue=v.tracks.slice();mixTag=v.tag;trackIndex=0;seek=0;softSong=false;play(0)
  }
  if(k==='track-next'&&entry==='music'&&queue.length>1)advance(true)
  if(k==='pause')pause()
  if(k==='soft-song'||k==='sun-song'){
   softSong=k==='soft-song';duck=null
   if(!playing)play()
  }
  if(k==='play')play(v)
  if(k==='toggle'){
   if(playing)pause()
   else if(seek>=duration()-.03&&queue.length>1)advance(true)
   else play()
  }
  if(k==='seek'){if(playing)play(Number(v));else seek=Number(v)}
  if(k==='swing')solo=!solo
  if(k==='stop-charge'&&entry==='charge'){
   connect=false;power=false;mechanics.charge(false,noOp);mechanics.enter({lid:0})
  }
  if(k==='start-charge'&&entry==='charge'){
   if(percent>=100)return
   if(percent>=limit)limit=Math.min(100,limit+10)
   connect=true;served=false;mechanics.charge(true,noOp)
  }
  if(k==='limit'){
   limit=v===undefined?limit>=100?80:limit<80?80:limit<90?90:100:clamp(Math.round(Number(v)/5)*5,70,100)
   if(percent>=limit)act('stop-charge')
  }
  if(entry==='charge')sync()
 }
 function enter(id,quiet=false){
  if(entry==='music'&&id!=='music')pause()
  if(entry==='charge'&&id!=='charge'){
   mechanics.charge(false,noOp);mechanics.enter({lid:0})
  }
  for(const o of windowGlass)o.visible=id!=='music'
  ctx.lighting.trim(id==='music'?1:(ctx.getStyle().cabin??0),ctx.getStyle().privacy??1)
  experience.set('',{});experience.settle();experience.tick(performance.now())
  charger.visible=id==='charge';booth.visible=id==='music'
  if(tracer)tracer.visible=false
  poweredAt=null
  if(id==='charge'){
   const prefs=ctx.battery?.read()
   limit=clamp(prefs?.limit??limit,70,100)
   mechanics.release();connect=!prefs?.paused&&percent<limit;served=quiet;power=false;report=''
   mechanics.charge(connect,noOp)
  }else{
   connect=false;power=false;plug=cover=0;mechanics.movie(0,0)
  }
  entry=id
 }
 function frame(f){
  if(entry!=='charge'&&mechanics.info().moving){
   mechanics.tick(f.now);mechanics.movie(0,0)
  }
  if(entry==='charge'){
   mechanics.tick(f.now);mechanics.dock(bodyZ())
   const info=mechanics.info()
   power=info.energized&&connect;plug=info.plug;cover=info.values.lid
   if(power){
    percent=Math.min(limit,percent+f.dt*.078)
    if(!served){served=true;hud.say('nova-plug',{size:'small',life:3.44})}
    if(percent>=limit)act('stop-charge')
   }
   sync()
   for(let i=0;i<cells.length;i++)cells[i].material=i<percent*.08?hot:dull
   inlet.getWorldPosition(source)
   rimGlow.position.copy(base.worldToLocal(source.clone()))
   rimGlow.quaternion.copy(inlet.quaternion);rimGlow.translateZ(.012)
   spark.position.copy(rimGlow.position)
   rimGlow.visible=spark.visible=power
   spark.material.opacity=f.reduced?.26:.28+.147*Math.cos(f.t*3.817)
   if(tracer){tracer.visible=power;tracer.material.uniforms.time.value=f.reduced?0:f.t}
   light.visible=power
   light.material.opacity=.19+Math.sin(f.t*2.76)*.08
   const center=fromCar(-.962,1.105,f.aspect<1?.45:.59)
   const point=fromCar(-4.76,4.56,1.534)
   if(power)poweredAt??=f.t
   else poweredAt=null
   const elapsed=poweredAt===null?0:f.t-poweredAt
   const share=f.reduced?0:curve(.42,1.575,elapsed)
   const reach=curve(5,96,cover)*(.48+.52*curve(.16,.93,plug))*(1-.34*share)
   return {view:{center,point,fov:28.3},actors:{
    nova:{loc:fromCar(-1.666,1.264,.166),k:.968,yaw:Math.PI+.827-alpha+.246*reach-.244*share,bank:.011-.254*reach+.087*share,
     gaze:.12+.648*reach-.846*share,chargeReach:reach,share,joy:share*(1-curve(1.95,2.57,elapsed)),detail:true}
   }}
  }
  if(entry!=='music')return
  let time=music?.time()??seek
  if(playing&&time>=duration()-.005){advance(false);time=music?.time()??seek}
  const volume=(f.voice||f.listener) ? .18:softSong ? .43 : 1
  if(music&&duck!==volume){duck=volume;music.level(volume)}
  f.music=playing
  const beat=Math.PI*2*tracks[track()].bpm*time/60
  f.beat=beat
  f.energy=playing?Math.pow(.5+.5*Math.cos(beat),3):.02
  for(const [o,i,s]of rings){
   const u=(time*.61+i/3)%1
   o.scale.setScalar(.033+.148*u);o.material.opacity=playing?.77*Math.sin(Math.PI*u):0
   o.position.y=s*(.668-.096*u)
  }
  spectrum.forEach((o,i)=>{
   o.scale.z=.005+(playing?.037+.051*f.energy:0)*(.41+.38*Math.sin(beat*.62+i*.47)+.19*Math.sin(i*2.56+beat))
  })
  const center=fromCar(-.022,0,.994),point=fromCar(2.97,0,1.40)
  const people={
   muse:[.047,-.392,.546,.724,.167],
   nova:[.026,.399,.568,.717,-.141],
   atlas:[-.842,-.153,.539,.639,.08],
   milo:[-.837,.161,.545,.641,-.054]
  }
  if(solo){point.set(...fromCar(1.93,-.458,1.19).toArray());center.copy(fromCar(.019,-.291,.971))}
  const actors={}
  for(const [id,[x,y,z,k,rot]] of Object.entries(people)){
   const dist=Math.sign(y)
   actors[id]={loc:fromCar(x,y,z),k,yaw:carYaw+rot,seat:true,bank:.044*dist,gaze:-.19*dist,detail:true}
  }
  return {view:{center,point,fov:solo?22:21.65},actors}
 }
 function state(){return {entry,playing,length:duration(),trackId:track(),trackIndex,mixTag,queue:queue.slice(),loadError,position:music?.time()??seek,solo,softSong,connect,plug,power,percent,limit,cover}}
 return {enter,frame,act,state,pick:picker=>entry==='charge'&&picker.ray.intersectsSphere(socket)}
}
