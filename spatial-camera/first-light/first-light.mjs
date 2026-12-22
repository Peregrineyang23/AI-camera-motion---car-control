import * as T from '../vendor.mjs?v=r13a'
import {GLTFLoader} from '../vendor.mjs?v=r13a'
import {smooth} from './motion.mjs'
import {vert, finish, land, hangar, square, atmosphere} from './look.mjs'
import {kinetics,lip} from './kinetics.mjs'
let seed=1376
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
import {addWake} from './breakthrough.mjs'
import {createRig,crane} from './rig.mjs'
import data from './timing.mjs'
import {vehicleAssets} from '../assets.mjs?v=cloud1'
const U={enamel:{value:new T.Vector3(.059,.169,.267)},trim:{value:new T.Vector3()},balance:{value:new T.Vector2()}}
for(const name of 'skytex grains track clock sid u skyid axis level glass smoke sun roll sceneTex flare h1 h2 tail1 tail2 beam travel edition worldFromClip nextClip displacement depthTex'.split(' ')) U[name]={value:0}
const kinds={Paint_Color:1,Windshield:2,SideGlass:3,RearGlass:3,RoofGlass:3,MirrorGlass:3,Day_Running:4,Running_R:4,Tail_Lamp:5,Rim:6,Crest:7,Lettering:7,Badge:7,HubMark:7,Rotor:8,Insert:8,Tire1Mtl:9,Cover:10,Optic:10,RedCover:11,Caliper:12,Cabin:13,Seats:13,Dash:13,Head_Lamp:14,High_Beam:14,LampFin:15,Liner:16}
const {times,tracks,trims}=data
const capture=new URLSearchParams(location.search).has('export')

let view,run,loading,scoreLoad
async function loadScene(){
 let w=960,h=540
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,w/h,.012,1400)
 const renderer=new T.WebGLRenderer({powerPreference:"high-performance",antialias:false,preserveDrawingBuffer:capture})
 const canvas=renderer.domElement
 view=document.createElement('div');view.id='first-light'
 view.style.cssText='position:fixed;inset:0;z-index:1;pointer-events:none;background:#020306;display:none;place-items:center'
 canvas.style.cssText='position:relative;display:block;width:min(100vw,177.77778vh);height:min(56.25vw,100vh);inset:auto;transform:none'
 view.append(canvas);document.body.append(view)
 renderer.setSize(w,h,false);renderer.autoClear=false
 const gl=renderer.getContext()
 const grain=new T.DataTexture(Uint8Array.from({length:512*512*4},()=>rnd()*256),512,512)
 grain.generateMipmaps=true;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 U.grains.value=grain
 const skies={}
 await Promise.all([5,9,20,41,44].map(async k=>skies[k]=await new T.TextureLoader().loadAsync(new URL('./sky-'+k+'.jpg',import.meta.url).href)))
 const model=(await new GLTFLoader().parseAsync((await vehicleAssets()).model,'')).scene
 scene.add(model);scene.updateMatrixWorld(true)
 const hull=[]
 model.traverse(m=>{
    if(!m.isMesh)return
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i+=23)hull.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))
 })
 const wheels=[]
 for(const tag of ['fl','fr','rl','rr']){
   const wh=model.getObjectByName('wheel_'+tag)
   const pivot=new T.Group();pivot.position.set(tag[0]=='f'?1.4808:-1.3914,tag[1]=='l'?.79465:-.79465,.3361);scene.add(pivot)
   const parts=[]
   wh.traverse(o=>{if(o.isMesh&&['Rim','HubMark','Insert','Rotor','Tire1Mtl'].includes(o.material.name))parts.push(o)})
   if(parts.length===0)throw Error('missing rotating mesh '+tag)
   parts.forEach(o=>pivot.attach(o));wheels.push(pivot)
 }
 const materials=new Map()
 function metal(k,map){
   const transparent=[2,3,10,11].includes(k)
   return new T.ShaderMaterial({uniforms:{...U,kind:{value:k},tread:{value:map||grain}},vertexShader:vert,fragmentShader:finish,side:T.DoubleSide,transparent,forceSinglePass:true,depthWrite:!transparent||k===2||k===3})
 }
 scene.traverse(o=>{
    if(!o.isMesh)return
    const old=o.material,name=old.name
    if(!materials.has(name))materials.set(name,metal(kinds[name]||0,old.map))
    o.material=materials.get(name)
 })
 const aim=createRig(times,tracks,hull),future=cam.clone()
 lip(scene,metal(0))
 function geometry(geo,fragmentShader,side=T.DoubleSide){
   const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader,side}))
   scene.add(m);return m
 }
 geometry(new T.PlaneGeometry(1800,1800),land).position.z=-.001
 geometry(new T.SphereGeometry(600,44,32),land,T.BackSide)
 const panels=geometry(new T.PlaneGeometry(300,12),hangar)
 panels.rotation.x=Math.PI/2;panels.position.set(0,-10,5.99)
 const updateEffects=kinetics(scene,U,rnd)
 U.eyeAt={value:cam.position}
 const wake=addWake(scene,U,rnd)
 const samples=capture||navigator.hardwareConcurrency>=8?4:2
 const main=new T.WebGLRenderTarget(w,h,{samples,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(w,h)})
 U.sceneTex.value=main.texture;U.depthTex.value=main.depthTexture
 U.worldFromClip.value=new T.Matrix4();U.nextClip.value=new T.Matrix4()
 const optical=new T.ShaderMaterial({uniforms:U,vertexShader:square,fragmentShader:atmosphere,blending:T.NoBlending,depthTest:false,depthWrite:false})
 const flat=new T.OrthographicCamera(-1,1,1,-1,.1,10)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),optical);quad.frustumCulled=false
 function proj(x,y,z,strength=1){
   const v=new T.Vector3(x,y,z).applyMatrix4(cam.matrixWorldInverse)
   if(v.z>=-.06||!strength)return new T.Vector3(5,5,0)
   v.applyMatrix4(cam.projectionMatrix);return new T.Vector3(v.x*.5+.5,v.y*.5+.5,strength)
 }
 function draw(seconds,version,free){
   const v=0
   const f=Math.min(512.999999,Math.max(0,seconds*25))
   const time=times.find(c=>f<c.end),id=+time.id,i=Math.floor(f)
   const st=aim(cam,time,f,v,free),clock=st.clock,track=st.travel
   const shutter=[.37,.465,.54][v]*(id===41?.7:1)
   const end=id>=44?513:time.end
   const step=(f+shutter<end)?shutter:-shutter
   const next=aim(future,time,f+step,v,free)
   U.worldFromClip.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
   U.nextClip.value.multiplyMatrices(future.projectionMatrix,future.matrixWorldInverse)
   if(free)U.nextClip.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   U.displacement.value=free?0:next.travel-track
   U.edition.value=v
   const rush=v===0&&id<=5
   const [y,e,c,warm,hue]=trims[rush?25:i]
   U.trim.value.set(y,e,c);U.balance.value.set(warm,hue)
   const sun=new T.Vector3(...st.sun).normalize()
   const flare=proj(...sun.clone().multiplyScalar(100).add(cam.position).toArray())
   flare.z*=st.light*(1-smooth(.5,.8,Math.max(Math.abs(flare.x-.5),Math.abs(flare.y-.5))))*([9,41,38].includes(id)?0:id>=44?1-smooth(.56,.78,st.t):.42)
   const front=smooth(1.72,2.47,st.a[0]),rear=1-smooth(-2.48,-1.89,st.a[0])
   const values={skytex:skies[st.sky],track,clock,sid:rush?4:id,u:rush?clock/2.36:st.t,skyid:st.sky,axis:st.offset,level:st.light,glass:st.glass,smoke:st.smoke,sun,roll:st.bank,flare,
     h1:proj(2.045,.69,.635,front),h2:proj(2.045,-.69,.635,front),tail1:proj(-2.19,.648,.882,rear),tail2:proj(-2.19,-.648,.882,rear),
     beam:id==41?new T.Vector2(0,1):new T.Vector2(-1,-.025),travel:track}
   for(const key in values)U[key].value=values[key]
   for(const pivot of wheels)pivot.rotation.y=track/.3361
   panels.visible=st.glass>=1||id==38||id==15
   panels.position.y=id==38?-15:id==15?15:-8.4
   panels.position.x=id==15?-132:id==38?-130:id==39?0:-137
   wake.visible=v===0&&id<=5
   updateEffects(st)
   renderer.setRenderTarget(main);renderer.clear();renderer.render(scene,cam)
   renderer.setRenderTarget(null);renderer.render(quad,flat)
   return {id:time.id,frame:i,width:w,height:h,version,eye:st.a,travel:track}
 }

 let last=0,stamp=0,count=0,scale=1
 function resize(t,exportWidth){
   // Count a continuous run only. Do not reduce resolution on a paused seek.
   const now=performance.now()
   if(t>=last && t-last<.17 && now-stamp<1700){
     if(++count>=24){
       const avg=(now-stamp)/count
       scale=avg>40?Math.max(.5,scale*.8):avg<22?Math.min(1,scale*1.12):scale
       stamp=now;count=0
     }
   }else{stamp=now;count=0}
   last=t
   const limit=Math.min(innerWidth,innerHeight*16/9)*Math.min(devicePixelRatio,1.5)
   const target=exportWidth||Math.round(Math.max(480,Math.min(1280,limit)*scale)/32)*32
   const inTour=view.parentNode!==document.body
   const aspect=inTour?view.clientWidth/Math.max(1,view.clientHeight):16/9
   if(target===w&&aspect===cam.aspect)return
   w=target;h=Math.round(w/aspect)
   future.aspect=cam.aspect=aspect
   renderer.setSize(w,h,false);main.setSize(w,h)
 }
 run=(t,v,width,free)=>{resize(t,width);return draw(t,v,free)}
 // Compile before starting the audio clock, including the brief glass and grit passes.
 for(const t of [3.1,8.3,.02])draw(t,'A')
 // Don't block the UI while the driver drains the first set of draws.
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(fence){
   gl.flush()
   try{
     const limit=performance.now()+7000
     while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<limit)
       await new Promise(done=>setTimeout(done,12))
   }finally{gl.deleteSync(fence)}
 }
 if(gl.isContextLost())throw Error('First Light WebGL context lost')
}
const audio={}
async function scores(ctx){
 const response=await fetch(new URL('./dawn.m4a',import.meta.url))
 if(!response.ok)throw Error('Opening music '+response.status)
 audio.A=await ctx.decodeAudioData(await response.arrayBuffer())
}
function play(ctx,t,v,muted){
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=audio[v];source.connect(gain).connect(ctx.destination)
 const start=ctx.currentTime
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(muted?0:1,start+.018)
 source.start(start,t)
 source.onended=()=>{source.disconnect();gain.disconnect()}
 let done=false
 return {
    time:()=>t+ctx.currentTime-start,
    mute(value){gain.gain.setTargetAtTime(value?0:1,ctx.currentTime,.01)},
    stop(){if(done)return;done=true
      const at=ctx.currentTime
      gain.gain.cancelScheduledValues(at);gain.gain.setTargetAtTime(0,at,.007)
      source.stop(at+.045)
    }
 }
}
export const firstLight={
  prepare(ctx){
    loading??=loadScene().catch(error=>{
      view?.remove()
      loading=null
      throw error
    })
    if(ctx)scoreLoad??=scores(ctx).catch(error=>{scoreLoad=null;throw error})
    return Promise.all([loading,scoreLoad])
  },
  paint(hex){
    if(!/^#[a-f0-9]{6}$/i.test(hex)||hex.toLowerCase()==='#305a98'){
      U.enamel.value.set(.059,.169,.267);return
    }
    const linear=new T.Color(hex)
    // Keep the controlled paint chroma under the dust and grazing sky fill.
    const rgb=linear.toArray()
    const range=Math.max(...rgb)-Math.min(...rgb)
    U.enamel.value.fromArray(rgb.map(ch=>.006+(.54+.185*range)*ch**.62))
  },
  crane,audio:play,
  show(t,v='A',width,free){
    if(view.style.display!=='grid')view.style.display='grid'
    return run(t,v,width,free)
  },
  hide(){if(view)view.style.display='none'},
  get durations(){return Object.values(audio).map(b=>b.duration)},
  cuts:times,duration:20.52
}
