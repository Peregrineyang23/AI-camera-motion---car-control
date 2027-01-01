import * as T from '../vendor.mjs?v=r13a'
import {V,up,alpha,clamp,group,box,sign,tube,rod,ball,cyl,flat,make,finish,soft,flare,seeded,batch,curve,mix} from './shape.mjs'
const rim=flat(0x7692bb),ice=flat(0x9eaabd),tail=flat(0xff5f50),glow=flat(0xffbf76),teal=flat(0x5bc7fc)
const steel=finish(0x414964,.35,.64),rubber=finish(0x101520,.78,.06)
const glass=finish(0x0a1526,.29,.55)
const bend=y=>{const a=Math.max(0,y-1);return a*a*.0055}
const slope=y=>-Math.atan(Math.max(0,y-1)*.011)
const roadHeight=.0
function ribbon(parent,mat,x,y0,y1,w,z,steps=110){
 const g=new T.BufferGeometry(),p=[],uv=[],tri=[]
 for(let i=0;i<=steps;i++){
  const y=mix(y0,y1,i/steps),a=slope(y)
  for(const s of [-1,1]){
   const u=x+s*w*.5
   p.push(bend(y)+u*Math.cos(a),y+u*Math.sin(a),z)
   uv.push((s+1)/2,y)
  }
  const n=i*2
  if(i<steps)tri.push(n,n+1,n+3,n,n+3,n+2)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals()
 return make(parent,g,mat)
}
function asphalt(){
 return new T.ShaderMaterial({
  uniforms:{travel:{value:0}},
  vertexShader:'varying vec2 surface; void main(){surface=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   uniform float travel; varying vec2 surface;
   float rnd(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){
    vec2 w=vec2((surface.x-.5)*14.45,surface.y+travel);
    float x=abs(w.x),y=surface.y;
    float m=.57*rnd(floor(w*29.))+.21*rnd(floor(w*9.))+.22*rnd(floor(w*2.1));
    float tyre=abs(fract((w.x+.096)/3.6+.5)-.5);
    float trace=(1.-smoothstep(.0,.106,abs(tyre-.214)));
    vec3 base=mix(vec3(.019,.029,.056),vec3(.063,.075,.111),m*.57+.29*trace);
    float marks=(1.-smoothstep(.044,.086,abs(fract(w.x/3.6)-.5)*3.6))*(1.-smoothstep(2.93,3.05,mod(w.y,9.6)));
    vec3 c=mix(base,vec3(.56,.62,.7),marks*.94);
    float g=exp(-abs(x-1.4)*2.45);
    c+=vec3(.002,.019,.042)*g;
    float outer=exp(-max(0.,5.65-x)*1.58);
    float streak=pow(.5+.5*cos((w.y+8.)*.2991993),5.);
    c+=outer*vec3(.235,.127,.063)*(.23+.86*streak);
    c+=vec3(.045,.032,.022)*streak*smoothstep(.0,5.5,x);
    c=mix(c,vec3(.169,.212,.352),smoothstep(30.,130.,y));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
}
function traffic(parent,bodyColor,suv=false){
 const o=group(parent,'Tracked vehicle')
 const body=finish(bodyColor,.28,.41)
 const H=suv?1.12:1
 function shell(mat,rows){
  const verts=[],idx=[]
  const rings=22
  for(const [j,[y,r,min,max]] of rows.entries()){
   for(let i=0;i<=rings;i++){
    const t=i/rings*Math.PI*2,c=Math.cos(t),s=Math.sin(t)
    verts.push(Math.sign(c)*Math.abs(c)**.61*r,y,H*(mix(min,max,.5+.5*Math.sign(s)*Math.abs(s)**.42)))
    if(i<rings&&j<rows.length-1){
     const p=verts.length/3-1
     idx.push(p,p+rings+1,p+1,p+1,p+rings+1,p+rings+2)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return make(o,geo,mat)
 }
 shell(body,[[-2.18,.01,.63,.66],[-2.169,.71,.313,.932],[-2.09,.869,.265,.99],[-1.75,.944,.23,.978],[-.29,.941,.21,.941],[1.41,.922,.23,.918],[1.92,.89,.292,.804],[2.123,.801,.311,.707],[2.15,.01,.42,.43]])
 shell(glass,[[-1.86,.67,.75,.93],[-1.42,.754,.81,1.137],[-.891,.786,.828,1.374],[-.302,.794,.83,1.438],[.392,.78,.845,1.372],[1.22,.789,.78,.938]])
 shell(body,[[-1.06,.623,1.306,1.317],[-.72,.707,1.34,1.437],[-.31,.703,1.407,1.466],[.199,.667,1.351,1.432],[.47,.61,1.342,1.352]])
 for(const s of [-1,1]){
  for(const y of [-1.326,1.342]){
   const wheel=cyl(o,rubber,s*.867,y,.327,.328,.216,22);wheel.rotation.set(0,0,Math.PI/2)
   const hub=cyl(o,steel,s*.982,y,.327,.205,.019,16);hub.rotation.set(0,0,Math.PI/2)
  }
  rod(o,steel,[s*.757,-1.474,.92*H],[s*.626,-.772,1.406*H],.049)
  rod(o,steel,[s*.786,.041,.93*H],[s*.705,.021,1.394*H],.037)
  box(o,tail,s*.613,-2.155,.826*H,.405,.074,.075,.031)
  box(o,tail,s*.789,-2.142,.752*H,.047,.038,.132)
  flare(o,s*.662,-2.21,.81*H,.54,0xff4628,.64)
  soft(o,s*.636,-2.545,.029,.617,1.926,.28,0xff3f28,true)
  ball(o,body,s*.984,.478,.98,.134,.089,.069)
 }
 box(o,steel,0,-2.178,.555*H,.51,.014,.146)
 box(o,tail,0,-2.132,.884*H,1.067,.045,.024)
 soft(o,0,0,.021,3.56,6.31,.94)
 return o
}
export function makeMotorway(root,vehicle){
 const world=group(root,'Night crossing · assistance preview')
 world.visible=false
 const mat=asphalt()
 ribbon(world,mat,0,-17,138,14.45,roadHeight)
 const lit=flat(0x43aeff,.235,true)
 const shoulderBase=flat(0x182235),rail=flat(0x485365),rimWire=flat(0xb1b6c7)
 ribbon(world,lit,0,-10,93,3.28,.006)
 for(const s of [-1,1]){
  ribbon(world,flat(0x299fee,.37,true),1.591*s,-11,97,.092,.013)
  ribbon(world,flat(0x5fc6ff,.84,true),1.591*s,-11,97,.026,.019)
  ribbon(world,ice,5.538*s,-13,110,.094,.006)
  ribbon(world,shoulderBase,s*6.84,-15,115,2.223,.014)
 }
 const shoulder=group(world,'Crash barriers')
 const sill=flat(0x2e3749)
 const post=flat(0x636c80),outer=flat(0x252e44),line=flat(0xffe0a5)
 const lampStations=[]
 for(const s of [-1,1]){
  for(let j=0;j<=72;j++){
   const y=j*1.75-10,x=5.91*s
   const g=group(shoulder,'Guard',bend(y),y,0)
   g.rotation.z=slope(y)
   box(g,sill,x,0,.135,.292,1.799,.27)
   box(g,outer,x,0,.477,.072,.079,.619)
   box(g,rail,x,0,.619,.136,1.832,.119)
   box(g,post,x,0,.85,.093,1.822,.043)
   box(g,rimWire,x,0,.873,.071,1.822,.011)
   box(g,rail,x+s*1.225,0,.162,.141,1.834,.316)
  }
  for(let i=0;i<6;i++){
   const pole=group(world,'Moving lamp')
   const x=6.258*s
   box(pole,post,x,0,1.906,.062,.082,3.704)
   box(pole,sill,x,0,.576,.128,.151,.914)
   box(pole,rimWire,x-s*.277,0,3.771,.612,.085,.066)
   box(pole,line,x-s*.483,0,3.725,.338,.146,.059)
   flare(pole,x-s*.496,0,3.69,1.196,0xffb762,.74)
   for(let j=0;j<5;j++)box(pole,glow,5.828*s,4.2*j-8.4,.621,.021,.146,.061)
   lampStations.push([pole,i])
  }
 }
 batch(shoulder)
 const other=traffic(world,0x717887,true),ahead=traffic(world,0xacafb3),last=traffic(world,0x9b9b9b,true)
 const lane=group(world,'Side vehicle · caution')
 const signal=flat(0xffb44a,.88,true)
 const shade=flat(0xfa8c31,.128,true)
 const permit=flat(0x86eaba,.68,true)
 const mark=(x,y,z,w,h,r)=>{
  const p=[]
  for(let i=0;i<4;i++){
   const a=(i-.5)*Math.PI/2
   for(let j=0;j<=5;j++){
    const u=(i-1+j/5)*Math.PI/2
    p.push([x+Math.sign(Math.cos(a))*(w*.5-r)+Math.cos(u)*r,y+Math.sign(Math.sin(a))*(h*.5-r)+Math.sin(u)*r,z])
   }
  }
  return p
 }
 tube(lane,signal,mark(0,0,.042,2.36,5.01,.383),.029,84,true)
 tube(lane,shade,mark(0,0,.033,2.6,5.24,.413),.133,84,true)
 const visibleZone=group(world,'Edge of lane · acoustic cue')
 const pulse=sign(visibleZone,signal,0,0,.062,.721,.027)
 const rimLight=soft(visibleZone,0,0,.043,2.21,2,.38,0xffbb4d,true)
 cyl(visibleZone,finish(0x1a273d,.39,.54),0,0,.036,.721,.075,48)
 const normal=sign(visibleZone,permit,0,0,.083,.712,.025)
 const guide=tube(visibleZone,signal,[[-.71,.28,.108],[-1.22,.78,.068],[-1.683,1.834,.064],[-1.75,2.45,.072]],.026,39)
 let alert=true,stopped=false,speed=56,t=0,separation=0,scenario='near'
 function enter(id){world.visible=id==='assist';if(world.visible){alert=true;stopped=false;t=separation=0;scenario='near'}}
 function set(o,u,s){
  const x=s*3.6
  o.position.set(bend(u)+x*Math.cos(slope(u)),u+x*Math.sin(slope(u)),.031);o.rotation.z=slope(u)
 }
 function act(k,v){
  if(k==='watch')scenario=scenario==='near'?'clear':'near'
  if(k==='freeze')stopped=!stopped
 }
 function frame(f){
  if(!world.visible)return
  if(!stopped&&!f.reduced)t+=f.dt
  const near=scenario==='near'
  separation=f.reduced?(near?0:1):clamp(separation+(near?-1:1)*f.dt/2.48,0,1)
  const delta=curve(0,1,separation)
  const travelled=t*speed/3.6
  mat.uniforms.travel.value=travelled
  for(const [pole,i] of lampStations){
   const y=((i*21-travelled)%126+126)%126-8
   pole.position.set(bend(y),y,0);pole.rotation.z=slope(y)
  }
  const y=mix(4.35+Math.sin(t*.588)*1.53,23.5+Math.sin(t*.39),delta)
  alert=y<10.71
  set(ahead,22+Math.sin(t*.51)*1.38,0)
  set(last,15.26+Math.sin(t*.63)*2.3,-1)
  set(other,y,1);set(lane,y,1);lane.visible=alert
  vehicle.rotation.z=alpha+Math.PI/2;vehicle.position.set(0,0,.033);vehicle.scale.setScalar(1)
  visibleZone.position.set(4.934,-.125,.047)
  pulse.visible=guide.visible=alert;normal.visible=!alert
  rimLight.material.color.set(alert?0xffb84f:0x6bcff4)
  signal.opacity=.771+.119*Math.sin(t*2.8)
  const loc=new V(4.947,-.117,.166)
  const actors={nova:{loc,k:1.54,yaw:mix(-.57,-.16,delta),gaze:mix(-.74,.03,delta),bank:.041*(1-delta),detail:true,activity:.21,ease:delta}}
  const point=new V(0,-10.558,4.04),center=new V(.028,4.1,.445)
  return {view:{point,center,fov:37.8},actors}
 }
 return {enter,frame,act,pick:picker=>world.visible&&picker.intersectObject(other,true).length>0,state:()=>({alert,stopped,speed,scenario,track:Math.round(other.position.y*10)/10})}
}
