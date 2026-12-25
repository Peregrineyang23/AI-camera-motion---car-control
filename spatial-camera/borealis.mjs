import * as T from './vendor.mjs?v=r13a'
import {R,D,xyz,landscape} from './lagoon.mjs?v=match2'
export function createWeather({renderer:r,scene,model,lighting,cam,lights,u}){
 const {value:period}=u.period,{value:sun}=u.sun,glacier=u.glacier.value,basalt=u.basalt.value
 const v=(...a)=>new T.Vector3(...a),v4=(...a)=>new T.Vector4(...a)
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 const clock={style:0,energy:0}
 let aspect=1

// A single local sector in the fixed world sky. The same prefiltered field
// supplies direct sky radiance, lake reflections and rough clearcoat highlights.
const polar=new T.WebGLRenderTarget(896,320,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const polarScene=new T.Scene(),polarCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const polarPass=new T.ShaderMaterial({
 uniforms:{time:{value:0},choice:{value:0}},
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 q;
 uniform float time,choice;
 float rnd(vec2 p) {
    vec3 a=fract(p.xyx*vec3(.11369,.1071,.1039));
    a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
 }
 float field(vec2 p){
    vec2 v=fract(p);v=v*v*(3.-2.*v);p=floor(p);
    return mix(mix(rnd(p),rnd(p+vec2(1,0)),v.x),mix(rnd(p+vec2(0,1)),rnd(p+1.),v.x),v.y);
 }
 float gauss(float a){return exp(-a*a);}
 vec3 stream(float x,float y,float layer){
    float t=time;
    float s=choice;
    float a1=1.-step(.5,s),a2=step(.5,s)-step(1.5,s),a3=step(1.5,s);
    float origin=dot(vec3(a1,a2,a3),vec3(-.137,.178,-.006));
    float lean=-.25*a1+.21*a2-.14*a3;
    // Reduce spacing toward a vanishing point above the camera.
    float along=(x-origin-lean*(y-.15))/(1.-.74*y);
    float signFlow=a2>.5?-1.:1.;
    float u=along+layer*.128-.042*sin(.24*t+.9*layer);
    float seed=layer*8.+s*18.;
    float slow=field(vec2(4.2*u+.12*t,seed+t*.095));
    float twist=field(vec2(10.*u+.18*t,seed+2.1+.14*t));
    float offset=(slow-.5)*.076+(twist-.5)*.028;
    float lobe=gauss((u-.12+.03*sin(.35*t))/.092);
    float base=.146+.034*layer+offset;
    if(s<.5) base+=.132*u+.046*gauss((u+.04)/.142)-.052*lobe;
    else if(s<1.5) base+=-.094*u+.032*gauss((u-.05)/.16)+.031*twist+.017*sin(21.*u+slow*6.+.26*t);
    else base+=.056*gauss((u+.18)/.13)-.042*lobe+.024+.033*sin(14.*u+.52*t+5.*slow);
    float major=gauss((u-.022)/(.365-.103*layer));
    float broken=.27+.73*smoothstep(.08,.67,field(vec2(8.*u+.16*t,2.+seed+.087*t)));
    float drift=u-signFlow*t*.022+layer*13.;
    float broad=field(vec2(drift*22.,.193*t+5.4));
    float fine=field(vec2((drift+.014*twist)*108.,t*.27));
    float grain=field(vec2((drift+.002*slow)*417.,t*.36));
    float fibres=(.38+.62*broad)*(.43+.56*fine+.26*grain);
    float z=y-base;
    float reach=(.051+.078*slow+.052*broad+.074*a2)*(.9+.19*grain);
    float fall=smoothstep(-.024,.012,z)*exp(-max(0.,z)/reach);
    float flux=(.58+.42*gauss((u-.19*sin(t*.42+layer))/.14));
    float hem=gauss((z-.01)/(.018+.008*twist));
    vec3 bottom=mix(vec3(.096,.99,.57),vec3(.25,.56,1.),a2);
    bottom=mix(bottom,vec3(.07,.94,.92),a3);
    vec3 top=mix(vec3(.19,.36,.71),vec3(.72,.21,.88),.68*a2+.6*a3);
    vec3 hue=mix(bottom,top,smoothstep(.034,.145,z+.064*layer+.04*(fine-.5)));
    vec3 colour=hue*(fall*1.62*fibres+hem*.26*(.4+fibres));
    colour+=bottom*.162*gauss(z/.078)+vec3(.32,.045,.14)*gauss((z+.003)/.011)*a2;
    return colour*major*flux*broken*(1.-.54*layer);
 }
 void main(){
    float x=(q.x-.5)*2.,h=q.y*.78;
    float gate=(1.-smoothstep(.56,.93,abs(x)))*smoothstep(.057,.145,h)*(1.-smoothstep(.43,.74,h));
    if(gate<=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    // Keep the curtain's hem above the ridge within the common daytime lens.
    // Shape the source once so glass, ice and the sky all see the same arc.
    float altitude=h+.58*max(0.,h-.063);
    vec3 c=stream(x,altitude,0.)+stream(x,altitude,1.);
    gl_FragColor=vec4((1.-exp(-1.63*c))*gate,1.);
 }`
})
polarScene.add(new T.Mesh(new T.PlaneGeometry(2,2),polarPass))
let lastTime=-1,lastLook=-1
function drawPolar(style,t){
 if(t===lastTime&&style===lastLook)return
 const last=r.getRenderTarget()
 polarPass.uniforms.time.value=t;polarPass.uniforms.choice.value=style
 r.setRenderTarget(polar);r.render(polarScene,polarCam);r.setRenderTarget(last)
 lastTime=t;lastLook=style
}

basalt.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
glacier.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
const {env,vista,plane,shore,site}=landscape(u)
const skys=[
 {name:'Dawn',hour:6.25,grade:[.42,.58,0,0],key:[-.322,1,.114],tint:0xffc78a,energy:2.84},
 {name:'Day',hour:12,grade:[.045,.955,0,0],key:[-.196,1,.245],tint:0xfff6e9,energy:2.85},
 {name:'Dusk',hour:19.75,grade:[.13,.23,.64,0],key:[.302,1,.125],tint:0xff9d64,energy:2.67},
 {name:'Night',hour:23.55,grade:[0,0,0,1],key:[.302,1,.125],tint:0x7ec5eb,energy:.22}
]
let phase=0
const mixGrade=v4(),source=v(),tint=new T.Color(),altTint=new T.Color(),weather=v4()
const saturate=x=>Math.max(0,Math.min(1,x))
// The same advected wave coordinates as cloudBank() in lagoon.mjs, evaluated at
// the car for the key light, lens gain and indirect exposure.
function cloudLight(style,t){
 const x=-[1.34,2.21,-1.71][style]*t+style*5.3,y=-.223*t
 const wave=.52*Math.sin(.236*x+.135*y+.29*Math.sin(.48*y))+.26*Math.cos(.442*y-.299*x+1.32)+.19*Math.sin(.56*x+.25*y+.4)+.11*Math.sin(.94*x+.803*y)
 const m=saturate((wave+.55)/1.11)
 return 1.-m*m*(3-2*m)*[.54,.70,.61][style]
}
function skyAt(style,p=phase,t=u.seconds.value){
 const i=Math.min(Math.floor(p),2),f=p-i,a=skys[i],b=skys[i+1]
 site(style)
 period.set(...a.grade).lerp(mixGrade.set(...b.grade),f)
 sun.copy(xyz(...a.key)).lerp(xyz(...b.key),f).normalize()
 tint.setHex(a.tint).lerp(altTint.setHex(b.tint),f)
 const tran=cloudLight(style,t)*(1-period.w)+.83*period.w
 weather.set(tran,period.w,[1.42,2.12,1.72][style],(1-f)*a.energy+f*b.energy)
 u.sunGain.value=tran
 if(period.w>.0001)drawPolar(style,t)
}
// Reuse one projected height field. Update it only when the sun has moved.
// Render the actual vehicle and rock meshes instead of blending offset shadows.
let sunProxy;
function sunCaster(){
 const proxy=new T.Scene(), eye=new T.Camera()
 const caster=new T.ShaderMaterial({
  uniforms:{key:{value:sun}},side:T.DoubleSide,
  vertexShader:`uniform vec3 key;varying float surface;
  void main(){
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;
    surface=p.z;
    vec2 ground=p.xy-key.xy*(p.z+.008)/key.z;
    gl_Position=vec4(ground/30.,.9-p.z*.265,1.);
  }`,
  fragmentShader:`varying float surface;
  void main(){
    if(surface<=-.007)discard;
    gl_FragColor=vec4(clamp((surface+.008)*.2,0.,1.),1.,0.,1.);
  }`
 })
 function include(mesh){
   if(!mesh.isMesh||!mesh.geometry.attributes.position)return
   const m=new T.Mesh(mesh.geometry,caster)
   m.matrixAutoUpdate=false;m.matrix.copy(mesh.matrixWorld);m.frustumCulled=false
   proxy.add(m)
 }
 sunProxy=proxy;
 scene.updateMatrixWorld(true)
 model.traverseVisible(include);shore.updateMatrixWorld(true);include(shore)

 const old=new T.Color(),saved=v(2,2,2)
 const map=new T.WebGLRenderTarget(1536,1536,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 u.shadowField.value=map.texture
 return ()=>{
   if(saved.distanceToSquared(sun)<.00000001)return
   saved.copy(sun)
   r.getClearColor(old);const alpha=r.getClearAlpha(),rt=r.getRenderTarget()
   r.setClearColor(0,0);r.setRenderTarget(map);r.clear();r.render(proxy,eye)
   r.setClearColor(old,alpha);r.setRenderTarget(rt)
 }
}
const updateSun=sunCaster()
u.lightField.value=polar.texture
const probes=[]
function environment(index){
 if(probes[index])return probes[index]
 u.bake.value=1
 try {
   skyAt(0,index,0);updateSun()
   return probes[index]=lighting.lagoon(env)
 } finally {u.bake.value=0}
}
function lightLake(style,d){
 const i=Math.floor(phase)
 const current=environment(i),next=(phase===i)?current:environment(i+1)
 skyAt(style);updateSun()
 scene.environment=current.texture
 lighting.lake(next,d)
 lighting.conditions(polar.texture,sun,tint,phase-i,weather)
 lighting.studio(1,1)
 const [key,rim,fill,sky]=lights
 key.position.copy(sun);key.color.copy(tint);key.intensity=weather.w*weather.x
 const night=period.w,glow=.55+.45*Math.sin(u.seconds.value*.44+style)
 rim.position.copy(xyz(-.46+style*.34,1.2,.58))
 rim.color.setHex(0xffeddc).lerp(altTint.setHex([0x60ffd0,0xa392ff,0x57dded][style]),night)
 rim.intensity=(1-night)*weather.x*.98+night*(.57+.62*glow)
 fill.position.copy(xyz(-.6,-.6,.47));fill.intensity=.52*(1-.80*night)*weather.x
 sky.color.set(0xa6caff);sky.intensity=.5*(1-.81*night)*(.6+.4*weather.x)
}

// A single optical pass, only while looking toward the light. No bloom buffer.
// Coordinates are in image heights, so the anamorphic streaks don't stretch
// differently between letterboxed and wide screens.
const sunlightSpot=v(),opticalCenter=v(),solarPath=new T.Mesh(new T.PlaneGeometry(2,2),
 new T.ShaderMaterial({uniforms:{pos:{value:v4()},dim:{value:v4()}},transparent:true,
   depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 uvLens;void main(){gl_Position=vec4(position.xy,0.,1.);uvLens=uv;}`,
   fragmentShader:`
    varying vec2 uvLens;
    uniform vec4 pos,dim;
    float spot(vec2 v,float radius){
      float d=length(v)/radius;
      return 1.-smoothstep(.45,1.,d)+.4*exp(-abs(d-.85)*13.);
    }
    float ray(vec2 p,float w,float l){
       float a=p.x/l;
       return exp(-abs(p.y)/(w*(1.+2.*abs(a)))-1.83*abs(a));
    }
    void main(){
      vec2 uv=uvLens*vec2(dim.x,1.);
      vec2 p=uv-pos.xy;
      vec2 V=normalize(vec2(dim.y,-.67));
      vec2 b=vec2(dot(p,V),dot(p,vec2(-V.y,V.x)));
      vec2 axis=vec2(.5*dim.x,.5)-pos.xy;
      vec2 g=p-axis*1.35;
      vec3 warm=mix(vec3(1.,.64,.30),vec3(1.,.43,.25),dim.z);
      float d=length(p);
      float flank=.62+.38*smoothstep(-.12,.15,b.x);
      float feather=ray(b,.033,.97)*.41+ray(b,.0095,.91)*.53+ray(b,.0018,.76)*.316;
      vec2 r=b+vec2(.0,.052*b.x+.024);
      float fans=ray(r,.005,.84)*.39+ray(b-vec2(.0,.088*b.x+.032),.005,.86)*.35;
      float crossbeam=ray(vec2(p.x,p.y+.032*p.x),.002,.21)*.29;
      float ghost=spot(g,.079)*.133+spot(p-axis*1.19,.025)*.22+spot(p-axis*.62,.036)*.105;
      float spread=smoothstep(.035,.24,d)*.95+.36;
      vec3 col=warm*((feather+fans)*flank*spread+crossbeam+.245*exp(-d*6.));
      col+=vec3(.42,.76,.96)*ghost+warm*.17*spot(p-axis*1.74,.058);
      col+=vec3(1.,.85,.59)*(.23*spot(p-axis*.83,.011)+.14*spot(p-axis*.73,.018));
      float ring=abs(length((p-axis*1.68)*vec2(1.,1.04))-.198);
      col+=vec3(.91,.42,.18)*.092*exp(-ring*77.);
      gl_FragColor=vec4(col,pos.z);
    }`}))
solarPath.frustumCulled=false;solarPath.renderOrder=365;solarPath.visible=false;scene.add(solarPath)
function aimFlare(lake){
 solarPath.visible=false
 if(!lake||clock.energy>.97)return
 sunlightSpot.copy(sun).multiplyScalar(400).add(cam.position).project(cam)
 if(sunlightSpot.z>1||sunlightSpot.z<0)return
 const {x,y}=sunlightSpot
 const angle=Math.max(Math.abs(x),Math.abs(y))
 // Ease off as the solar disk leaves the gate, including when the eye is raised.
 const edge=1-smooth(angle,.88,1.18)
 const cosToEye=cam.getWorldDirection(opticalCenter).dot(sun)
 const toward=smooth(cosToEye,.814,1)
 const facing=cam.position.dot(sun)
 opticalCenter.copy(cam.position).addScaledVector(sun,-facing)
 const clear=facing<0?smooth(opticalCenter.z,1.13,1.65):1
 const power=weather.x*(1.-period.w)*edge*toward*clear*(1-clock.energy)*[.49,.355,.51][clock.style]
 if(power<=.001)return
 const uniforms=solarPath.material.uniforms
 uniforms.pos.value.set(.5*(1+x)*aspect,.5*(1+y),power,0)
 uniforms.dim.value.set(aspect,phase>1.5?-1:1,period.z,0)
 solarPath.visible=true
}

// A stationary volume in the same R, D, Z frame as the inlet. One draw on
// the main camera only. Absolute time keeps scrubbing and live playback in sync.
const lakeAir=(()=>{
 const count=5760,points=new Float32Array(count*3),traits=new Float32Array(count*4)
 let seed=0xa2d5816b
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let i=0;i<count;i++){
   points[3*i]=(rand()-.5)*50
   points[3*i+1]=(rand()-.5)*50
   points[3*i+2]=.12+8.95*rand()**1.42
   for(let j=0;j<4;j++)traits[4*i+j]=rand()
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(points,3))
 geometry.setAttribute('grain',new T.BufferAttribute(traits,4))
 const material=new T.ShaderMaterial({
   transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
   uniforms:{
      across:{value:R},offshore:{value:D},lightDir:{value:sun},daylight:{value:period},
      // Absolute seconds, signed wind (m/s), visibility, drawing buffer height.
      breeze:{value:new T.Vector4(0,0,0,1)}
   },
   vertexShader:`
   attribute vec4 grain;
   uniform vec4 breeze,daylight;
   uniform vec3 across,offshore,lightDir;
   varying vec4 tint,shape;
   void main(){
     float t=breeze.x, speed=breeze.y, night=daylight.w;
     float calm=1.-smoothstep(.16,.31,abs(speed));
     float fine=1.-step(0.,speed);
     float a=6.2831853*grain.x;
     float mass=grain.z*grain.z;
     float freeAir=smoothstep(.0,3.4,position.z);
     // Integrate a steady shear and a gust analytically. Neighbouring motes
     // share a gust front but respond at slightly different rates and phases.
     float drift=speed*mix(.61,1.11,freeAir)*mix(.70,1.40,grain.y);
     float gust=.54*t+.32*position.y+.29*position.z-.33*mass;
     float gustB=1.09*t+.80*position.y-.41*position.z;
     float flutter=(.67+grain.w*.95)*t+a;
     float coupling=1.-.58*mass;
     vec3 p=position;
     p.x+=drift*(t+coupling*(.75*sin(gust)+.19*sin(gustB))+.09*sin(flutter));
     p.x=mod(p.x+25.,50.)-25.;
     float eddy=p.x*.43-.38*p.y+p.z*.92-t*(.66-.22*calm);
     float curl=1.14*p.y+.28*p.z+.83*t+.26*grain.y;
     p.y+=coupling*(.24*cos(eddy)+.12*sin(gust))+.049*sin(flutter*.81+a);
     p.z+=coupling*(.17*sin(eddy)+.085*sin(curl))+.036*cos(flutter);
     vec3 w=across*p.x+offshore*p.y+vec3(0.,0.,p.z);
     vec4 clip=projectionMatrix*viewMatrix*vec4(w,1.);
     gl_Position=clip;
     float z=max(clip.w,.15);
     // Overlapping ranges let the same mote change its apparent size and
     // sharpness as the lens moves. Thin the distant population by depth.
     float nearBand=1.-smoothstep(1.3,6.2,z);
     float farBand=smoothstep(10.,19.,z);
     float midBand=1.-nearBand-farBand;
     float phase=fract(grain.x+.31*grain.y+t/(8.7+grain.w*15.));
     float life=smoothstep(0.,.19,phase)*(1.-smoothstep(.73,1.,phase));
     life*=smoothstep(.73,1.75,z)*(1.-smoothstep(20.,29.,z));
     life*=1.-smoothstep(21.4,24.95,max(abs(p.x),abs(p.y)));
     life*=smoothstep(.06,.39,p.z);
     float selectSeed=fract(11.791*grain.y+3.228*grain.x);
     float cut=.25*midBand+.78*farBand;
     life*=smoothstep(cut-.1,cut+.04,selectSeed);
     vec4 car=projectionMatrix*viewMatrix*vec4(0.,0.,.79,1.);
     vec2 offset=clip.xy/z-car.xy/max(.1,car.w);
     offset*=vec2(.93,1.54)*clamp(car.w/12.,.52,1.38);
     life*=.06+.94*smoothstep(.34,.76,length(offset));
     float sunward=dot(normalize(w-cameraPosition),lightDir);
     float scattering=smoothstep(.28,.995,sunward);
     float glint=pow(max(.0,cos(flutter+.58*sin(eddy))),7.)*scattering;
     float radiance=.36+.58*grain.w*grain.w+.35*glint;
     float honey=clamp(scattering*.39+.11+daylight.x*.31+daylight.z*.37,0.,1.);
     vec3 tone=mix(vec3(.84,.939,1.),vec3(1.,.799,.486),honey);
     tone=mix(tone,vec3(1.,.984,.905),.47*grain.w+.37*glint);
     vec3 polar=mix(vec3(.46,.92,.89),vec3(.72,.73,1.),.26+.43*(1.-calm)+.17*fine);
     tone=mix(tone,polar,night);
     // Magnified soft circles near the lens, sharp motes around the focal
     // plane, and tiny haze-attenuated highlights against the far ridge.
     float apparent=(.015+.021*mass+.007*glint)*(1.-.14*fine);
     float diameter=.5*projectionMatrix[1][1]*breeze.w*apparent/z;
     diameter+=nearBand*(.009+.012*grain.w)*breeze.w;
     float pixels=clamp(diameter,2.25,breeze.w*.045);
     gl_PointSize=pixels;
     float coverage=min(1.,diameter/pixels);
     float alpha=radiance*(.63+.56*scattering)*(.94+.06*cos(a+t*.89));
     alpha*=.38*nearBand+midBand+.77*farBand;
     alpha*=1.-night*(.54+.27*farBand);
     tint=vec4(tone,life*breeze.z*coverage*alpha);
     // Orient the small highlight along the local wind in camera space.
     vec3 velocity=across*drift+offshore*(.11*sin(eddy))+vec3(0.,0.,.061*cos(curl));
     vec2 tangent=(mat3(viewMatrix)*velocity).xy*vec2(1.,-1.);
     tangent=length(tangent)<.001?vec2(1.,0.):normalize(tangent);
     shape=vec4(tangent,nearBand,1.+midBand*(.19+.47*grain.y));
   }`,
   fragmentShader:`
    varying vec4 tint,shape;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      q=mat2(shape.x,-shape.y,shape.y,shape.x)*q;
      q.y*=shape.w;
      float d=dot(q,q);
      float feather=exp(-d*mix(5.25,2.72,shape.z));
      feather+=.074*shape.z*exp(-abs(d-.45)*10.);
      gl_FragColor=vec4(tint.rgb,tint.a*feather*(1.-smoothstep(.54,1.,d)));
    }`
 })
 const layer=new T.Points(geometry,material)
 layer.visible=false;layer.frustumCulled=false;layer.renderOrder=56
 scene.add(layer)
 return layer
})()
function setAir(enabled,style,t){
 lakeAir.visible=enabled
 if(!enabled)return
 const speed=style===2?-.136:style===1?.317:.177
 lakeAir.material.uniforms.breeze.value.set(t,speed,1.-.96*(clock.energy||0),u.pixels.value.y)
}


 function hide(){
   solarPath.visible=lakeAir.visible=false
 }
 function illuminate(look,p,t,motion){
   clock.style=look;clock.energy=motion?.energy||0
   u.seconds.value=t;phase=p
   lightLake(look,motion?.d||0)
 }
 function air(){
   aspect=cam.aspect
   setAir(true,clock.style,u.seconds.value);aimFlare(true)
 }
 return {env,plane,vista,shore,air,illuminate,hide,offscreen:[polarScene,sunProxy,env],display:[env,lakeAir,solarPath]}
}
