import * as T from '../vendor.mjs?v=r13a'
import {alpha,V,group,box,make,rod,tube,ball,flat,finish,seeded,batch,loadURL,soft,flare,ink,clamp,lerp} from './shape.mjs'

const skyVS='varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}'
const skyFS=/*glsl*/`
varying vec3 ray;
uniform sampler2D evening, night, day;
uniform float blue,bright,rose,studio;
void main(){
 vec3 v=normalize(ray);
 float yaw=atan(v.x,v.y);
 float x=.466+yaw*.973;
 float y=.337+asin(clamp(v.z,-1.,1.))*2.18;
 float waterDepth=clamp(-y*.88,0.,1.);
 vec2 uv=vec2(x,clamp(y,.001,.999));
 if(y<.0){
  // Reflect the river below the horizon without stretching its last scanline.
  uv.y=.003+.151*(.5-.5*cos(y*15.5));
  uv.x+=.009*waterDepth*sin(y*143.3+sin(x*39.));
 }
 vec3 c=mix(texture2D(evening,uv).rgb,texture2D(night,uv).rgb,blue);
 c=mix(c,texture2D(day,uv).rgb,bright);
 c=mix(c,vec3(.003,.008,.025),smoothstep(.003,.61,waterDepth)*.88);
 c=mix(c,c*vec3(1.2,.83,.92)+vec3(.065,.025,.045),rose);
 c=mix(c,mix(vec3(.026,.05,.116),vec3(.065,.41,.77),bright)*mix(1.,.36,blue),smoothstep(.95,1.64,y));
 float edge=1.-smoothstep(.67,1.,abs(yaw)/3.14);
 if(studio>0.){
  // Scale the solar streak into a specular light source in the bodywork probe.
  float solar=exp(-240.*pow(length(vec2((fract(x*.5)*2.-.532),y-.414)),2.));
  vec3 lobe=vec3(1.44,1.12,.94)*c*(1.3+1.1*bright);
  c=lobe+vec3(6.1,3.65,1.65)*solar*(1.-blue)*(1.-bright*.5);
  c+=vec3(.36,.45,.56)*smoothstep(.18,.88,v.z);
  c=mix(vec3(.056,.078,.13),c,smoothstep(-.33,.018,v.z));
 }
 gl_FragColor=vec4(c*(.87+.13*edge),1.);
 #include <colorspace_fragment>
}`
const asphaltVS='varying vec2 groundUV; void main(){groundUV=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const asphaltFS=/*glsl*/`
varying vec2 groundUV;
uniform sampler2D mirrorTex,grainMap;
uniform vec2 size;
uniform float wet, tide, blue, bright;
void main(){
 vec2 xy=groundUV, uv=gl_FragCoord.xy/size;
 vec3 g=texture2D(grainMap,xy*.28).rgb;
 vec3 grain=texture2D(grainMap,xy*.038+.032).rgb;
 float rain=smoothstep(.22,.61,grain.b+.27*g.r-.014);
 vec2 warp=vec2(g.r-.5,g.g-.5)*vec2(.007,.026)*(.26+.74*rain);
 vec2 p=vec2(1.-uv.x,uv.y)+warp;
 vec3 r=texture2D(mirrorTex,p).rgb*.52;
 r+=texture2D(mirrorTex,p+vec2(.0015,-.0042)).rgb*.24;
 r+=texture2D(mirrorTex,p+vec2(-.0015,.0042)).rgb*.24;
 float pebble=clamp(.75*g.r+.45*grain.g,.1,1.);
 vec2 seams=abs(fract(xy/vec2(2.7,2.7)+.53)-.5);
 float joint=smoothstep(.0005,.002,min(seams.x,seams.y));
 vec3 asphalt=mix(vec3(.022,.029,.043),vec3(.09,.123,.147),bright);
 vec3 base=asphalt*(.33+pebble)*(1.-.7*blue);
 float depth=1.-smoothstep(-3.,4.,xy.y);
 float amt=mix(.55,.24,depth);
 vec3 color=base+r*(.06+amt*(.24+1.16*rain)*wet)*(.34+pebble*1.15)*(.90-.32*bright);
 float fleck=smoothstep(.92,1.,g.r)*pow(max(0.,r.r),.85);
 color+=vec3(.43,.3,.2)*fleck;
 gl_FragColor=vec4(color*(.68+.32*joint),1.);
 #include <colorspace_fragment>
}`
function grit(){
 const w=512,tex=new Uint8Array(w*w*4),random=seeded(25303)
 function layer(side){
  const a=Float32Array.from({length:side*side},()=>random())
  const r=(x,y)=>a[(x%side)+(y%side)*side]
  return (x,y)=>{
   x*=side/w;y*=side/w
   const l=x|0,f=y|0,u=x-l,v=y-f
   return lerp(lerp(r(l,f),r(l+1,f),u),lerp(r(l,f+1),r(l+1,f+1),u),v)
  }
 }
 const d=layer(26),b=layer(70),s=layer(136),q=layer(7)
 for(let i=0;i<w*w;i++){
  let x=i%w,y=i/w|0
  tex[i*4]=random()*255
  tex[i*4+1]=255*(s(x,y)*.38+.43*random()+.19*b(x,y))
  tex[i*4+2]=255*(.34*q(x,y)+.33*d(x,y)+.22*b(x,y)+.11*s(x,y))
  tex[i*4+3]=255
 }
 const t=new T.DataTexture(tex,w,w)
 t.needsUpdate=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}

function skatePark(world){
 const park=group(world,'Boardwalk')
 const stone=finish(0x1f2e40,.52),metal=finish(0x354251,.27,.81),dark=finish(0x111d2c,.4,.3)
 const lemon=flat(0xdafe6b),ice=flat(0x8fdaf4)
 const lamps=flat(0xffdc9a),random=seeded(783)
 const rail=group(park,'Quay edge')
 box(rail,stone,0,7.42,-.045,31,.45,.26)
 box(rail,metal,0,7.17,.052,31,.022,.015)
 box(rail,lamps,0,7.15,.046,31,.011,.012)
 for(let x=-15;x<=15;x+=1.5){
  const z=.46
  box(rail,dark,x,7.35,z/2,.038,.058,z)
  box(rail,lamps,x,7.35,z+.011,.044,.069,.017)
  if(Math.abs(x)%3===0)flare(rail,x,7.3,z,.44,0xffb96f,.56)
 }
 box(rail,metal,0,7.35,.46,30,.05,.048)
 for(let h of [.19,.30])box(rail,dark,0,7.35,h,30,.01,.008)
 function ramp(x,y,w,d,h,dir,turn){
  const ramp=group(park,'Skate park · quarter pipe',x,y,0)
  ramp.rotation.z=turn
  const L=dir*w*.5
  const curve=[]
  for(let i=0;i<=24;i++){
   const a=i/24*Math.PI*.5
   curve.push([L*Math.cos(a),h*Math.sin(a)])
  }
  const path=new T.Shape()
  path.moveTo(0,0);path.lineTo(0,h)
  for(let [u,z] of curve)path.lineTo(L-u,h-z)
  path.closePath()
  const geo=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false})
  const slab=make(ramp,geo,stone,0,d*.5,0);slab.rotation.x=Math.PI/2
  box(ramp,dark,-dir*.36,0,h*.5,.73,d,h)
  for(const dy of [-d/2,d/2])tube(ramp,flat(0x71a4ce,.72),curve.map(([u,z])=>[L-u,dy,h-z+.008]),.015,28)
  for(let i=0;i<2;i++){
   const r=i?.032:.02
   rod(ramp,i?metal:lemon,[0,-d/2,h+.04*i],[0,d/2,h+.04*i],r)
  }
  for(const f of [.09,.12,.84])tube(ramp,f>.5?ice:lemon,curve.map(([u,z])=>[L-u,(f-.5)*d,h-z+.008]),.008,26)
  for(let j=0;j<3;j++){
   const p=group(ramp,'Painted chevron',-.205*dir,0,.21+.12*j)
   rod(p,ice,[0,-d*.5-.01,0],[-dir*.1,-d*.5-.01,.052],.011)
   rod(p,ice,[-dir*.1,-d*.5-.01,.052],[-dir*.2,-d*.5-.01,0],.011)
  }
  soft(ramp,dir*.15,0,.006,w+1.4,d+1)
  return ramp
 }
 ramp(-3.264,1.16,2.58,1.24,.69,1,.15)
 ramp(-5.18,3.06,2.9,3.95,1.21,1,-.47)
 ramp(4.97,3.55,3.1,4.5,.72,-1,.34)
 ramp(6.12,-5.5,3.7,4.2,.92,-1,-.4)
 for(const s of [-1,1]){
  box(park,metal,s*5.1,.06,.34,.052,2.8,.052)
  for(let side of [-1,1])box(park,metal,s*5.1,side*1.28,.172,.054,.054,.34)
  box(park,dark,s*6.4,.1,.23,1.2,13,.46)
  box(park,lemon,s*5.79,.1,.38,.014,12,.011)
  for(let i=0;i<6;i++){
   let x=s*(6.9+random()),y=i*2.1-4
   box(park,metal,x,y,1.16,.083,.091,2.33)
   let z=2.43+random()*.095
   box(park,lamps,x,y,z,.116,.126,.56)
   flare(park,x,y,z,1,0xffaf66,.6)
  }
 }
 // Large quiet forms behind the initial camera also give free orbit a sense of depth.
 for(let i=0;i<27;i++){
  const x=i-13, h=.7+2.3*random()
  box(park,dark,x,-16.4,-.04+h/2,.968,2.6,h)
  for(let j=1;j<h*3;j++){
   if(random()<.47)box(park,lamps,x,-15.085,j/3-.16,.68,.023,.078)
  }
 }
 batch(park)
 return park
}

export function createBank(root,renderer){
 const world=group(root,'Riverside · wet skate plaza')
 const evening=new T.Texture(),day=new T.Texture(),night=new T.Texture()
 const preload=new T.ImageLoader()
 function read(t,url){
  return preload.loadAsync(loadURL('world/'+url+'.png')).then(im=>{
   t.image=im;t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.magFilter=T.LinearFilter;t.needsUpdate=true
  })
 }
 const loaded=Promise.all([read(evening,'river'),read(day,'day'),read(night,'night')])
 const buffer=new T.WebGLRenderTarget(512,300,{depthBuffer:true,minFilter:T.LinearFilter})
 const size=new T.Vector2()
 const u={studio:{value:0},day:{value:day},evening:{value:evening},night:{value:night},bright:{value:0},blue:{value:0},rose:{value:0},
  mirrorTex:{value:buffer.texture},grainMap:{value:grit()},size:{value:size},wet:{value:1},tide:{value:0}}
 const sky=make(root,new T.SphereGeometry(100,48,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:skyVS,fragmentShader:skyFS}))
 sky.name='Distant bank · passive sky';sky.renderOrder=-20;sky.frustumCulled=false
 const paving=make(world,new T.PlaneGeometry(38,23),new T.ShaderMaterial({uniforms:u,vertexShader:asphaltVS,fragmentShader:asphaltFS}),0,-4.06,0)
 const park=skatePark(world)
 const mirror=new T.PerspectiveCamera(),v=new V(),pos=new V()
 const target=new T.Vector3()
 let seen=false
 const env=new T.Scene(),shell=sky.clone(),sun=new V(),tint=new T.Color(),weather=new T.Vector4(),maps={}
 shell.scale.setScalar(2.55);shell.rotation.z=alpha;env.add(shell)
 // PMREM integrates the actual riverside panorama. The original paint shader
 // combines this with its automotive soft boxes and uses its own clear coat.
 function light(lighting,key){
  const {blue,bright,rose}=u
  if(!maps[key]){
   const prev=[blue.value,bright.value,rose.value]
   u.studio.value=1;blue.value=key==='night'?1:0;bright.value=key==='day'?1:0;rose.value=0
   try{ maps[key]=lighting.lagoon(env);maps[key].texture.name='Riverside '+key }
   finally{u.studio.value=0;[blue.value,bright.value,rose.value]=prev}
  }
  sun.set(.07,1,.115+bright.value*.54).normalize().applyAxisAngle(new V(0,0,1),alpha)
  tint.set(0xffbe82).lerp(new T.Color(0xeef4ff),bright.value).lerp(new T.Color(0x8ebdff),blue.value)
  weather.set(.91-.23*blue.value,0,1.01,.8)
  lighting.lake(maps[key],0)
  lighting.conditions(night,sun,tint,.683,weather)
 }
 function frame(cam,scene,settings,updateMirror){
  const {blue,bright,rose,time}=settings
  u.blue.value=blue;u.bright.value=bright;u.rose.value=rose;u.tide.value=time
  renderer.getDrawingBufferSize(size)
  const water=world.visible&&updateMirror!==null
  if(water&&(!seen||updateMirror)){
   const w=Math.round(Math.min(800,size.x*.56)),h=Math.round(w*size.y/size.x)
   if(buffer.width!==w||buffer.height!==h)buffer.setSize(w,h)
   mirror.copy(cam)
   cam.getWorldDirection(v)
   mirror.position.z*=-1;mirror.up.set(0,0,-1)
   v.z*=-1;mirror.lookAt(target.copy(mirror.position).add(v))
   if(mirror.view){mirror.view.offsetX*=-1;mirror.updateProjectionMatrix()}
   sky.position.copy(root.worldToLocal(pos.copy(mirror.position)))
   mirror.updateMatrixWorld()
   paving.visible=false
   renderer.setRenderTarget(buffer)
   try{renderer.render(scene,mirror)}finally{renderer.setRenderTarget(null);paving.visible=true}
   seen=true
  }
  sky.position.copy(root.worldToLocal(pos.copy(cam.position)))
 }
 return {world,sky,park,loaded,frame,light,reset(){seen=false},get mirrorSize(){return [buffer.width,buffer.height]}}
}
