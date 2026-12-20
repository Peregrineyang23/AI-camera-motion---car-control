// Real-time lake / studio move. Camera distances are in the Model 3's Z-up frame.
// Lens exposure samples the trajectory at fixed offsets, even when the frame rate changes.
export function passage({T,renderer:r,scene,cam}){
 const mix=(a,b,f)=>a+(b-a)*f,cl=t=>Math.min(1,Math.max(0,t))
 const ss=t=>t*t*(3-2*t),smooth=(t,a,b)=>ss(cl((t-a)/(b-a)))
 const samplePoint=new T.Vector3(),size=new T.Vector2(),aim=new T.Vector3()
 const v4=()=>new T.Vector4()
 let phase,saved,W,H,lakeLength,heroLength,effect
 let firstYaw,firstTilt,firstRange,firstOffsetX,firstOffsetY
 const designYaw=Math.atan2(9.98,7.29)
 function lens(eye,at,fov,x=.5,y=.5){
   aim.fromArray(at)
   cam.position.fromArray(eye)
   cam.up.set(0,0,1);cam.lookAt(aim)
   cam.fov=fov
   cam.setViewOffset(W,H,W*(.5-x),H*(.5-y),W,H)
   cam.updateMatrixWorld()
 }
 function focus(pt){
   samplePoint.fromArray(pt).project(cam)
   return [(1+samplePoint.x)*W*.5,(1-samplePoint.y)*H*.5]
 }
 function start(out,style,daylight){
   if(saved)stop()
   saved=cam.clone()
   phase=daylight
   Object.assign(clock,{out,style,f:0,energy:0,flash:0,focusBlur:0})
   r.getDrawingBufferSize(size)
   W=Math.max(1,size.x);H=Math.max(1,size.y)
   const {x,y,z}=saved.position
   const delta=Math.atan2(y,x)-designYaw
   firstYaw=Math.atan2(Math.sin(delta),Math.cos(delta))
   firstRange=Math.hypot(x,y,z-.77)
   firstTilt=Math.atan2(z-.77,Math.hypot(x,y))
   firstOffsetX=.5-saved.view.offsetX/saved.view.width
   firstOffsetY=.5-saved.view.offsetY/saved.view.height
   lens([7.29,9.98,1.736],[0,0,.77],27.07,.50,.539)
   lakeLength=span()
   lens([4.07,-9.42,1.53],[0,0,.745],30.2,.693,.532)
   heroLength=span()
   cam.copy(saved)
 }
const deg=Math.PI/180,fullTurn=2*Math.PI
const lakeAngle=designYaw,studioAngle=fullTurn+Math.atan2(-9.42,4.07)
const lakeRange=Math.hypot(7.29,9.98,.966),studioRange=Math.hypot(4.07,9.42,.785)
const clock={}
// Position the actual three-dimensional anchor at (u,v) by shifting the optical centre.
function register(point,x,y){
 const [a,b]=focus(point)
 cam.view.offsetX+=a-x*W;cam.view.offsetY+=b-y*H
 cam.updateProjectionMatrix()
}

function pose(k,peak){
 const yaw=mix(lakeAngle,studioAngle,k),a=yaw/deg
 const rise=smooth(a,90,174)*(1-smooth(a,186,270))
 const D=mix(lakeRange,studioRange,k)-(peak===8?6.45*rise:0),h=mix(.77,.745,k)
 const alpha=mix(mix(Math.asin(.966/lakeRange),Math.asin(.785/studioRange),k),peak*deg,rise)
 const dz=.3361-h,sz=Math.sin(alpha)
 // Project a longitudinal line at axle height for this exact perspective.
 const heading=Math.atan2((D*sz-dz)*Math.cos(yaw),-(D-sz*dz)*Math.sin(yaw))
 return {yaw,D,alpha,h,heading:heading<1?heading+fullTurn:heading}
}
const first=pose(0,0).heading,last=pose(1,0).heading
function orbit(progress,mode){
 // Slow the eye near the rear where the projected direction changes fastest.
 // A pure azimuth ramp whips the nose past the lens in a handful of frames.
 const ramp=.155,x=progress<.5?progress:1-progress
 const arc=(x<ramp?.5*x*x/ramp:x-ramp*.5)/(1-ramp)
 const u=progress<.5?arc:1-arc,peak=mode?72:8
 let lo=0,hi=1
 for(let j=0;j<22;j++){
    const k=.5*(lo+hi),m=pose(k,peak)
    const phase=mix(k,(m.heading-first)/(last-first),mode?.28:.48)
    if(phase<u)lo=k;else hi=k
 }
 return pose(u===0||u===1?u:.5*(lo+hi),peak)
}
// Project the two bumpers to preserve the apparent length despite the crane.
function span(){
 const a=focus([-2.318,0,.57]),b=focus([2.355,0,.57])
 return Math.hypot(a[0]-b[0],a[1]-b[1])/H
}
function place(out,f){
 const p=cl(f/66)
 let {yaw,D,alpha,h}=orbit(out?1-p:p,+out)
 // Ease out of the actual orbit angle, distance and pitch chosen by the visitor.
 const lock=out?smooth(f,46,66):1-smooth(f,0,20)
 yaw+=lock*firstYaw
 D+=lock*(firstRange-lakeRange)
 alpha+=lock*(firstTilt-Math.asin(.966/lakeRange))
 const radius=D*Math.cos(alpha),z=D*Math.sin(alpha)
 const eye=[radius*Math.cos(yaw),radius*Math.sin(yaw),h+z]
 const weight=smooth(f,0,23)*(1-smooth(f,42,66))
 let anchor,x,y
 if(out){
   // The rise, the top shot and the landing have a single measured image scale.
   lens(eye,[0,0,h],32)
   const length=mix(heroLength,lakeLength,ss(p))+.051*weight
   const fov=2*Math.atan(Math.tan(16*deg)*span()/length)/deg
   cam.fov=fov;cam.updateProjectionMatrix()
   anchor=[-.043*weight,0,h-.046*weight]
   x=.50+.193*(1-smooth(f,0,21))
   y=mix(.532,.539,ss(p))-.034*weight
 }else{
   const behind=2.13*Math.cos(yaw)*Math.cos(alpha)
   const midDistance=D+behind
   const detail=2*Math.atan(.72/midDistance)/deg
   const side=2*Math.atan(1.72/D)/deg
   const close=smooth(f,13,25)*(1-smooth(f,42,54))
   const drive=smooth(f,0,17)*(1-smooth(f,49,66))
   const fov=mix(mix(f<34?27.07:30.2,side,drive),detail,close)
   lens(eye,[0,0,h],fov)
   anchor=[-1.68*weight,0,mix(h,.72,weight)]
   x=.50+.117*Math.sin(yaw)*weight+.193*smooth(f,49,66)
   y=mix(.539,.532,ss(p))-.037*weight
 }
 const night=smooth(phase,2,3)
 // A user can leave the lake camera looking straight down the axles.
 // In that view the projected bumper span is too small to drive the lens.
 const opening=night*(out?smooth(f,50,66):1-smooth(f,0,16))
 const designFov=out&&lock>0?Math.max(24,Math.min(39,cam.fov)):cam.fov
 cam.fov=mix(designFov+opening*6.25,saved.fov,lock)
 cam.updateProjectionMatrix()
 register(anchor,x+lock*(firstOffsetX-.5),y+opening*.102+lock*(firstOffsetY-.539-.102*night))
}
function sample(t){
 if(!saved)throw new Error("Start camera passage before sampling")
 const {out}=clock
 const p=cl(t/2.2),f=66*p,b=18,hit=out?32:34,c=out?47:48
 const studio=(f>=hit-1e-6)!==out
 const heat=out?1-smooth(f,hit-10,hit+8):smooth(f,hit-8,hit+10)
 const fill=smooth(f,1,b+3)*(1-smooth(f,c-2,64))
 const spanIn=21,spanOut=20
 const bloom=smooth(f,hit-spanIn,hit+1)*(1-smooth(f,hit+1,hit+spanOut))
 const energy=smooth(f,6,hit-5)*(1-smooth(f,hit+6,61))
 const flash=Math.exp(-(((f-hit)/5.6)**2))
 const focusBlur=bloom*(.78+.22*flash)
 const burst=energy*(.44+.92*bloom+flash*.47)
 place(out,f)
 Object.assign(clock,{f,flash,energy,focusBlur,studio})
 const L=fullTurn*.336,ramp=L*(2*p**3-p**4)
 const d=out?2*L*p-ramp-L:ramp
 return {studio,heat,energy,d,aim,pulse:burst,light:studio?(out?-.38:.44)*fill:0}
}
function render(){
 r.render(scene,cam)
 if(!saved||(!clock.studio&&clock.energy<=.0001))return
 r.getDrawingBufferSize(size)
 if(size.x!==W||size.y!==H||!W||!H)return
 effect??=optics()
 effect.expose()
}
function stop(){
 if(saved)cam.copy(saved)
 saved=null
 effect?.release();effect=null
}
return {start,sample,render,stop}
function optics(){
// One colour resolve. The untouched main buffer remains the source for sharp
// detail. Only the lens image and its low-pass pyramid use smaller targets.
const filmCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
const cleanFrame=new T.FramebufferTexture(W,H)
cleanFrame.minFilter=cleanFrame.magFilter=T.LinearFilter
const filmTex=(mips=false)=>new T.WebGLRenderTarget(Math.ceil(W/2),Math.ceil(H/2),{
 depthBuffer:false,generateMipmaps:mips,minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter})
const gate=filmTex(true),soft=filmTex()
const reduced=W*H>1550000||(navigator.hardwareConcurrency||8)<=4
const knobs={raw:{value:cleanFrame},image:{value:gate.texture},aura:{value:soft.texture},
 tone:{value:v4()},params:{value:v4()},lampsXY:{value:v4()},center:{value:v4()},view:{value:v4()}}
const fsHead=`
 varying vec2 st;
 uniform vec4 tone,params,lampsXY,center,view;
 uniform sampler2D raw,image,aura;
 vec3 studioBg(float y){
    y=1.-y;
    vec3 a=vec3(18.,21.,35.), b=vec3(57.,53.,68.), c=vec3(114.,104.,117.);
    vec3 d=vec3(65.,62.,83.),e=vec3(11.,21.,40.);
    return (y<.46?mix(a,b,y/.46):y<.58?mix(b,c,(y-.46)/.12):y<.72?mix(c,d,(y-.58)/.14):mix(d,e,(y-.72)/.28))/255.;
 }
 vec3 getRaw(vec2 uv) {
   vec4 c=texture2D(raw,uv);
   return c.rgb+(1.-c.a)*studioBg(uv.y);
 }
 float g2(vec2 d,vec2 span) { vec2 u=d/span; return exp(-dot(u,u)); }
 float body(vec2 p){
   vec2 a=(center.zw-center.xy)*vec2(view.x,1.);
   vec2 d=normalize(a);
   vec2 uv=vec2(dot(p,vec2(d.y,-d.x)),dot(p,d));
   uv=mix(p/vec2(.53,.234),uv/vec2(.156,.35),params.w);
   return exp(-dot(uv*uv,uv*uv)*.8);
 }
 float hash12(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
`
function layer(src){
 const s=new T.Scene()
 const m=new T.ShaderMaterial({uniforms:knobs,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:fsHead+src})
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),m);mesh.frustumCulled=false;s.add(mesh)
 return s
}
const baseLayer=layer(`
 void main(){
   vec3 src=getRaw(st);
   float shake=params.z;
   float amber=tone.x,trail=tone.y,polar=tone.z;
   // Bring reflected light and paint into the same exposure around the cut.
   float Y=dot(src,vec3(.25,.65,.10));
   vec3 c=mix(src,vec3(Y)*mix(vec3(.84,.94,1.1),vec3(1.08,.91,.72),amber),shake*.48);
   vec2 d=(st-center.xy)*vec2(view.x,1.);
   float fog=1.-body(d);
   vec3 air=amber*vec3(1.,.66,.41)+trail*vec3(.25,.29,.45)+polar*vec3(.26,.52,.98);
   c*=1.-shake*.47*(1.-fog);
   c=mix(c,air*(.35+.63*st.y),shake*(.085+.74*fog));
   gl_FragColor=vec4(c,1.);
 }`)
// Long exposure follows a fixed history of the real camera, independent of
// frame rate. Pair each light with a narrow hot core and a broad diffused rim.
const trailCount=18,steps=20,pt=new Float32Array(trailCount*(steps+1)*2*3)
const attrs=new Float32Array(pt.length),idx=[]
for(let i=0;i<trailCount;i++)for(let j=0;j<=steps;j++){
 const k=2*(i*(steps+1)+j)
 for(let e=0;e<2;e++)attrs.set([e*2-1,j/steps,i%9],(k+e)*3)
 if(j<steps)idx.push(k,k+1,k+2,k+1,k+3,k+2)
}
const geometry=new T.BufferGeometry()
geometry.setAttribute('position',new T.BufferAttribute(pt,3).setUsage(T.DynamicDrawUsage))
geometry.setAttribute('data',new T.BufferAttribute(attrs,3))
geometry.setIndex(idx)
const streaks=new T.Mesh(geometry,new T.ShaderMaterial({uniforms:knobs,depthTest:false,depthWrite:false,
 transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`attribute vec3 data;varying vec3 val;void main(){val=data;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform vec4 tone,params; varying vec3 val;
 void main(){
  float i=val.z,t=val.y,q=val.x;
  float ramp=(1.-smoothstep(.06,.99,t))*smoothstep(.0,.046,t);
  float a=exp(-q*q*4.)*ramp*params.x;
  float h=step(1.5,i),b=step(5.5,i);
  vec3 light=mix(vec3(1.,.095,.009),vec3(1.,.56,.135),h);
  light=mix(light,vec3(.25,.66,1.),b*(tone.y+tone.z));
  float drive=(.16+tone.y*1.03+tone.z*.17)*(.46+params.y*.64);
  float gain=i<.5?.14:i<1.5?.74:.49;
  gl_FragColor=vec4(light,a*drive*gain*(1.-.44*b));
 }`}))
streaks.frustumCulled=false;streaks.renderOrder=10
const paths=Array.from({length:trailCount},()=>new Float32Array((steps+1)*2))
function exposePath(){
 const {out,f,style,energy}=clock
 const shutter=6.8*(.25+.75*energy)
 for(let j=0;j<=steps;j++){
    const t=j/steps,age=t*shutter
    place(out,Math.max(0,f-age))
    for(let i=0;i<trailCount;i++){
      const lane=i%9,side=i<9?1:-1,offset=lane<=1?0:(lane-5.35)
      // Spread the persistent image a little in the path left behind the car.
      const fall=age*(out?.027:.041)
      const [x,y]=focus([-2.106-fall,.684*side+offset*(.014+.045*t),.902+offset*(.006+.050*t)-fall*.113])
      paths[i][2*j]=x;paths[i][2*j+1]=y
    }
 }
 place(out,f)
 for(let i=0;i<trailCount;i++)for(let j=0;j<=steps;j++){
   const a=paths[i],k=2*j,s=Math.max(0,k-2),b=Math.min(2*steps,k+2)
   const dx=a[b]-a[s],dy=a[b+1]-a[s+1],lane=i%9
   const thickness=(lane===0?.061:lane===1?.008:.0034)*H*(out?.82:1)*(.5+.5*energy)*(1-.45*j/steps)
   const mag=thickness/Math.max(.01,Math.hypot(dx,dy))
   for(let e=0;e<2;e++){
      const n=(2*e-1)*mag
      pt.set([(a[k]+dy*n)/W*2-1,1-(a[k+1]-dx*n)/H*2,0],(i*(steps+1)*2+k+e)*3)
   }
 }
 geometry.attributes.position.needsUpdate=true
}
const bloomLayer=layer(`
 vec3 flare(vec2 p,float spread){
   vec2 d=p/spread;
   float gold=tone.x,lines=tone.y,ice=tone.z;
   float e=params.x,b=params.y,peak=params.z;
   vec3 core=vec3(1.,.24,.045)+peak*vec3(.0,.27,.13);
   vec3 red=vec3(1.,.078,.016),cyan=vec3(.145,.51,1.);
   float halo=g2(d,vec2(.162,.116));
   float wide=g2(d,vec2(.44,.305));
   float hot=g2(d,vec2(.069,.031));
   float streak=g2(d,vec2(.68,.004+ice*.002));
   float line=g2(d,vec2(.9,.025));
   float rays=g2(vec2(d.x,d.y-d.x*.42),vec2(.32,.006))+g2(vec2(d.x,d.y+d.x*.58),vec2(.22,.004));
   vec3 warm=mix(red,vec3(1.,.29,.043),gold);
   vec3 flare=wide*warm*(.06+.21*b+.05*gold)+halo*red*(.20+.59*b);
   flare+=hot*core*(.3+1.45*b+.44*peak);
   flare+=mix(core,cyan,ice)*((.065+.16*ice)*line+(.12+.4*ice)*streak+ice*.32*rays)*(.38+b);
   return flare*e;
 }
 void main(){
    float amt=params.x,b=params.y,peak=params.z,over=params.w;
    float amber=tone.x,lines=tone.y,polar=tone.z;
    vec2 rat=vec2(view.x,1.);
    vec2 q=(st-center.xy)*rat;
    float rad=length(q),k=smoothstep(.08,.63,rad);
    float focus=.003+.009*amt*k+b*(.014+.01*amber+.015*polar+.024*k);
    float mip=clamp(log2(max(1.,view.y*focus*.14)),0.,5.3);
    // A curved shutter around the projected roof centre or a pull along
    // the optical axis. The blur always opens behind the rotating image.
    float extent=(.19+.62*lines+.17*polar)*(.2*amt+.80*b);
    vec3 sum=vec3(0.);
    float wt=0.;
    float seed=hash12(gl_FragCoord.xy);
    for(int j=0;j<12;j++){
       float t=(float(j)+seed)/12.;
       float th=t*extent*(over>.5?-.72:.19);
       vec2 a=mat2(cos(th),sin(th),-sin(th),cos(th))*q;
       vec2 d=mix(q*(1.+.65*extent*t)+vec2(.061*t*extent,0.),a,over);
       float u=float(j)*2.4;
       vec2 jitter=vec2(cos(u),sin(u))*focus*sqrt(t);
       vec2 uv=center.xy+(d+jitter)/rat;
       vec3 c=textureLod(image,uv,mip).rgb;
       float w=(1.05-t*.76)*(1.+dot(c*c,vec3(.7,.58,.24)));
       sum+=c*w;wt+=w;
    }
    vec3 col=sum/wt;
    vec3 low=textureLod(image,st,4.8).rgb;
    col+=max(vec3(0.),low-.3)*(.28*amt+.36*b);
    vec2 a=(st-lampsXY.xy)*rat,c=(st-lampsXY.zw)*rat;
    float spread=mix(1.,.68,over)*(.73+.27*b);
    vec3 light=flare(a,spread)+flare(c,spread);
    float side=over>.5?1.:-1.;
    vec2 haze=q+vec2(.32*side,.05);
    float veil=g2(haze,vec2(.65,.54))*.6+g2(q-vec2(.38*side,.26),vec2(.42,.23));
    float shape=body(q);
    float veiling=(1.-shape*.81)*(.82+.18*sin(q.x*13.+q.y*9.+view.z*.112));
    vec3 mist=light;
    light=vec3(0.);
    light+=amber*vec3(1.,.56,.212)*veil*(.13*amt+.34*b+.16*peak);
    light+=polar*vec3(.44,.57,.81)*(veil*(.09*amt+.61*b)+.23*peak);
    light+=lines*vec3(.15,.22,.43)*g2(q-vec2(-.43,.23),vec2(.63,.38))*(.18*amt+.49*b);
    float source=g2(q-vec2(.25*side,.25),vec2(.405,.31));
    light+=vec3(.85,.95,1.)*polar*source*(peak*.57+b*.16);
    light=mist+light*veiling;
    // Soft aperture ghosts on the diagonal through each lamp and the lens.
    for(int i=0;i<4;i++){
      float j=float(i),s=.39+j*.42;
      vec2 pos=mix(a,c,float(i%2));
      vec2 uv=q+(q-pos)*s;
      float r=length(uv)/(.016+.039*j);
      float disc=(1.-smoothstep(.59,1.0,r))*(.72+.58*smoothstep(.42,.78,r));
      light+=disc*mix(vec3(.99,.49,.27),vec3(.42,.77,1.),polar)*(.016*amt+.071*b)*(.5+polar);
    }
    // Broad highlight rolloff and local contrast under the flare.
    col*=1.-min(.48,(.25*lines+.36*polar+.18*amber)*amt+.12*b);
    col=1.-(1.-min(col,.996))*exp(-light*1.5);
    col+=.012*amt*(seed-.5);
    gl_FragColor=vec4(col,1.);
 }`)
const finish=layer(`
 void main(){
   float amt=params.x,b=params.y,peak=params.z;
   vec2 q=(st-center.xy)*vec2(view.x,1.);
   vec2 d=(st-lampsXY.xy)*vec2(view.x,1.),e=(st-lampsXY.zw)*vec2(view.x,1.);
   vec3 src=getRaw(st);
   vec3 rays=textureLod(image,st,1.86*b).rgb;
   vec3 soft=texture2D(aura,st).rgb;
   float near=exp(-min(dot(d,d),dot(e,e))*19.);
   float drive=clamp(.11*amt+amt*.22*smoothstep(.105,.7,length(q))+.37*amt*near+.54*b-.23*b*body(q),0.,.94);

   vec3 col=mix(src,rays,clamp(amt*1.42,0.,1.));
   col=mix(col,soft,drive);

   col+=vec3(1.,.5,.15)*near*peak*.074;
   col+=tone.x*amt*.023*(hash12(gl_FragCoord.xy+vec2(view.z,0.))-.5);
   gl_FragColor=vec4(col,1.);
 }`)
finish.add(streaks)
function expose(){
 const {style,out,energy,f,focusBlur,flash}=clock
 if(reduced)for(const q of [gate,soft])q.setSize(Math.ceil(W/4),Math.ceil(H/4))
 // Select the destination unit explicitly. A preceding pass may have left
 // another sampler active while unit zero still caches the frame texture.
 r.state.activeTexture(r.getContext().TEXTURE0)
 r.copyFramebufferToTexture(cleanFrame)
 const a=focus([-2.106,.684,.902]),b=focus([-2.106,-.684,.902]),p=focus([0,0,.71])
 knobs.lampsXY.value.set(a[0]/W,1-a[1]/H,b[0]/W,1-b[1]/H)
 const nose=focus([2.32,0,.63]);knobs.center.value.set(p[0]/W,1-p[1]/H,nose[0]/W,1-nose[1]/H)
 knobs.params.value.set(energy,focusBlur,flash,+out)
 knobs.tone.value.set(.99,.01,0,0)
 knobs.view.value.set(W/H,reduced?H/2:H,Math.floor(f),0)
 streaks.visible=energy>.035&&!reduced
 if(streaks.visible)exposePath()
 r.setRenderTarget(gate);r.render(baseLayer,filmCamera)
 r.setRenderTarget(soft);r.render(bloomLayer,filmCamera)
 r.setRenderTarget(null);r.render(finish,filmCamera)
}
function release(){
 cleanFrame.dispose();gate.dispose();soft.dispose()
 for(const pass of [baseLayer,bloomLayer,finish])for(const m of pass.children){
   m.geometry.dispose();m.material.dispose()
 }
}
return {expose,release}
}
}
