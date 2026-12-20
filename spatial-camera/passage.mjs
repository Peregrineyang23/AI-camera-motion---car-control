// Endpoint lenses come from the two real viewports. The effective focal
// length includes the crop made by setViewOffset in the control layout.
export function passage({T,renderer:r,scene,cam}){
 const mix=T.MathUtils.lerp,cl=x=>T.MathUtils.clamp(x,0,1)
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 const samplePoint=new T.Vector3(),size=new T.Vector2(),aim=new T.Vector3()
 const v4=()=>new T.Vector4()
 const clock={},tau=Math.PI*2
 let saved,W,H,effect,lake,control,arc,technique
 function focus(pt){
   samplePoint.fromArray(pt).project(cam)
   return [(1+samplePoint.x)*W*.5,(1-samplePoint.y)*H*.5]
 }
 function measure(camera){
   camera.updateMatrixWorld(true)
   const m=camera.projectionMatrix.elements
   const {x,y,z}=camera.position,axis=camera.getWorldDirection(new T.Vector3())
   const radius=Math.hypot(x,y,z-.8)
   const q=camera.position.clone().addScaledVector(axis,radius)
   // The camera can be released during a banked in-app move.
   const base=camera.clone();base.lookAt(q)
   const roll=base.quaternion.invert().multiply(camera.quaternion)
   return {source:camera.clone(),yaw:Math.atan2(y,x),pitch:Math.asin((z-.8)/radius),radius,
     q,bank:Math.atan2(2*roll.z*roll.w,1-2*roll.z*roll.z),slope:1/m[5],cx:.5-.5*m[8],cy:.5+.5*m[9]}
 }
 function start(out,style,endpoint,choice=0){
   if(saved)stop()
   saved=cam.clone()
   Object.assign(clock,{out,style,f:0,energy:0,flash:0,focusBlur:0})
   r.getDrawingBufferSize(size);W=Math.max(1,size.x);H=Math.max(1,size.y)
   lake=measure(saved);control=measure(endpoint)
   technique=choice
   const delta=control.yaw-lake.yaw
   arc=Math.atan2(Math.sin(delta),Math.cos(delta))
   // Let framing, not an extra revolution, distinguish two nearly aligned shots.
   clock.front=Math.cos(lake.yaw+arc*.5)>0
   buildTiming()
   cam.copy(saved)
 }
 // Estimate apparent motion in screen heights along the actual camera path.
 // Calculate this once per cut. No GPU readbacks, scene traversal or new renders.
 const N=80,travel=new Float64Array(N+1)
 const markers=[[0,0,.79],[0,0,1.42],[0,0,.22]]
 for(const side of [-1,1])for(const x of [-1,1]){
   markers.push([x*1.44,side*.83,.35],[x*2.07,side*.69,.79],[x*.8,side*.64,1.26])
 }
 const last=markers.map(()=>new T.Vector3())
 function buildTiming(){
   const aspect=W/H
   for(let i=0;i<=N;i++){
     compose(i/N)
     let peak=0,mean=0
     for(let j=0;j<markers.length;j++){
       const a=samplePoint.fromArray(markers[j]).project(cam),b=last[j]
       const distance=Math.hypot((a.x-b.x)*aspect,a.y-b.y)*.5
       // Points leaving the frame should fade out of the speed estimate.
       const edge=Math.min(Math.max(Math.abs(a.x),Math.abs(a.y)),Math.max(Math.abs(b.x),Math.abs(b.y)))
       const cost=distance*(1-smooth(edge,1,1.55))
       peak=Math.max(peak,cost);mean+=cost
       b.copy(a)
     }
     if(i)travel[i]=.002+peak*.68+mean/markers.length
   }
   // Frames near a head-on view can have very little parallax. Reserve
   // time for yaw as well, so the orbit never whips through those frames.
   for(let first=0;first<N;first+=N/2){
     const last=first+N/2
     for(let pass=0;pass<4;pass++){
       let total=0
       for(let i=first+1;i<=last;i++)total+=travel[i]
       const floor=total*1.32*Math.abs(arc)/Math.PI
       for(let i=first+1;i<=last;i++){
         const du=smooth(i/N,0,1)-smooth((i-1)/N,0,1)
         travel[i]=Math.max(travel[i],floor*du)
       }
     }
   }
   for(let i=1;i<=N;i++)travel[i]+=travel[i-1]
 }
 function paced(t){
   if(t<=0||t>=1)return t
   // Two Hermite segments keep the lamp insert on the scene change while
   // sharing the same speed at the join. A close-up gets more braking room.
   const a=travel[N/2],b=travel[N]-a,tangent=2*a*b/(a+b)
   const left=t<.5,raw=left?2*t:2*(1-t),span=left?a:b
   const x=raw<.15?raw*(1-(1-raw/.15)**2):raw
   const progress=x*x*((3-2*x)*span+(x-1)*tangent)
   const wanted=left?progress:travel[N]-progress
   let l=0,h=N
   while(h-l>1){
     const mid=(l+h)>>1
     if(travel[mid]<wanted)l=mid
     else h=mid
   }
   return (l+(wanted-travel[l])/(travel[h]-travel[l]))/N
 }
 function place(out,f){
   compose(paced(cl(out?1-f/66:f/66)))
 }
 function compose(t){
   if(t===0||t===1){
     const end=t===0?lake:control
     cam.copy(end.source);cam.updateMatrixWorld(true);aim.copy(end.q)
     return
   }
   const u=t*t*(3-2*t)
   const mid=Math.pow(Math.sin(t*Math.PI),2)
   const detail=technique===1,high=technique===2
   const yaw=lake.yaw+u*arc
   const hold=detail?smooth(t,.08,.466)*(1-smooth(t,.564,.924)):mid
   const sweep=smooth(Math.abs(arc),.28,Math.PI)
   const pitch=mix(mix(lake.pitch,control.pitch,u),high?1.318:detail?.10:.29+.07*sweep,hold)
   // Interpolate the projected size in log space. A 2× change takes the
   // same time at the wide and tight ends of a shot.
   const blend=(a,b,t)=>a*Math.pow(b/a,t)
   const radius=blend(blend(lake.radius,control.radius,u),high?10.6:detail?6.45:9.2,hold)
   const fit=detail?mix(.216,.166,smooth(Math.abs(Math.cos(yaw)),.39,.99)):high?.302:.235
   const span=blend(lake.radius*lake.slope,control.radius*control.slope,u)
   const wide=high?3.12:detail?1.38:2.56
   const target=Math.max(wide*H/W,fit*(high?10.6:detail?6.45:9.2)*(1+sweep*.09))
   const slope=blend(span,target,hold)/radius
   const xy=radius*Math.cos(pitch)
   cam.position.set(xy*Math.cos(yaw),xy*Math.sin(yaw),.8+radius*Math.sin(pitch))
   aim.lerpVectors(lake.q,control.q,u)
   const sign=Math.sin(lake.yaw+.5*arc)>=0?1:-1
   const match=detail?smooth(t,.14,.475)*(1-smooth(t,.54,.861)):mid
   samplePoint.set(detail?(clock.front?1.71:-1.64):0,detail?.43*sign:0,detail?(clock.front?.715:.89):.77)
   aim.lerp(samplePoint,match)
   cam.up.set(0,0,1);cam.lookAt(aim)
   cam.rotateZ(mix(lake.bank,control.bank,u))
   cam.near=saved.near;cam.far=saved.far;cam.fov=2*Math.atan(slope)*180/Math.PI
   const x=mix(mix(lake.cx,control.cx,u),.5,hold)
   const y=mix(mix(lake.cy,control.cy,u),.512,hold)
   cam.setViewOffset(W,H,W*(.5-x),H*(.5-y),W,H)
   cam.updateMatrixWorld(true)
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
 const focusBlur=bloom*(.78+.22*flash)*[.48,.84,.71][technique]
 const burst=energy*(.44+.92*bloom+flash*.47)
 place(out,f)
 Object.assign(clock,{f,flash,energy,focusBlur,studio})
 const L=tau*.336,ramp=L*(2*p**3-p**4)
 const d=out?2*L*p-ramp-L:ramp
 return {studio,heat,energy,d,aim,pulse:burst,front:clock.front,light:studio?(out?-.38:.44)*fill:0}
}
function render(){
 r.render(scene,cam)
 if(!saved||clock.energy<=.0001)return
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
 tone:{value:v4()},params:{value:v4()},lampsXY:{value:v4()},lampGain:{value:v4()},center:{value:v4()},view:{value:v4()}}
const fsHead=`
 varying vec2 st;
 uniform vec4 tone,params,lampsXY,lampGain,center,view;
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
 for(let e=0;e<2;e++)attrs.set([e*2-1,j/steps,i],(k+e)*3)
 if(j<steps)idx.push(k,k+1,k+2,k+1,k+3,k+2)
}
const geometry=new T.BufferGeometry()
geometry.setAttribute('position',new T.BufferAttribute(pt,3).setUsage(T.DynamicDrawUsage))
geometry.setAttribute('data',new T.BufferAttribute(attrs,3))
geometry.setIndex(idx)
const streaks=new T.Mesh(geometry,new T.ShaderMaterial({uniforms:knobs,depthTest:false,depthWrite:false,
 transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`attribute vec3 data;varying vec3 val;void main(){val=data;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform vec4 tone,params,lampGain; varying vec3 val;
 void main(){
  float i=mod(val.z,9.),t=val.y,q=val.x;
  float ramp=(1.-smoothstep(.06,.99,t))*smoothstep(.0,.046,t);
  float a=exp(-q*q*4.)*ramp*params.x;
  float h=step(1.5,i),b=step(5.5,i);
  vec3 light=mix(vec3(1.,.095,.009),vec3(1.,.56,.135),h);
  light=mix(light,vec3(.25,.66,1.),b*(tone.y+tone.z));
  float drive=(.16+tone.y*1.03+tone.z*.17)*(.46+params.y*.64);
  float gain=i<.5?.14:i<1.5?.74:.49;
  gl_FragColor=vec4(mix(light,vec3(.56,.78,1.),lampGain.z),a*drive*gain*(1.-.44*b)*(val.z<9.?lampGain.x:lampGain.y));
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
      const [x,y]=focus([(clock.front?2.02:-2.106)-fall,.684*side+offset*(.014+.045*t),(clock.front?.715:.902)+offset*(.006+.050*t)-fall*.113])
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
   return mix(flare,vec3(.57,.77,1.)*flare.r,lampGain.z)*e;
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
       float th=t*extent*(over>.5?-.72:.19)*view.w;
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
    vec3 light=lampGain.x*flare(a,spread)+lampGain.y*flare(c,spread);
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
   float near=max(lampGain.x*exp(-dot(d,d)*19.),lampGain.y*exp(-dot(e,e)*19.));
   float drive=clamp(.11*amt+amt*.22*smoothstep(.105,.7,length(q))+.37*amt*near+.54*b-.23*b*body(q),0.,.94);

   vec3 col=mix(src,rays,clamp(amt*1.42,0.,1.));
   col=mix(col,soft,drive);

   col+=vec3(1.,.5,.15)*near*peak*.074;
   col+=tone.x*amt*.023*(hash12(gl_FragCoord.xy+vec2(view.z,0.))-.5);
   vec4 rawPixel=texture2D(raw,st);
   gl_FragColor=mix(rawPixel,vec4(col,1.),smoothstep(.0,.84,amt));
 }`)
finish.add(streaks)
function expose(){
 const {style,out,energy,f,focusBlur,flash}=clock
 if(reduced)for(const q of [gate,soft])q.setSize(Math.ceil(W/4),Math.ceil(H/4))
 // Select the destination unit explicitly. A preceding pass may have left
 // another sampler active while unit zero still caches the frame texture.
 r.state.activeTexture(r.getContext().TEXTURE0)
 r.copyFramebufferToTexture(cleanFrame)
 const lx=clock.front?2.02:-2.106,lz=clock.front?.715:.902
 const a=focus([lx,.684,lz]),b=focus([lx,-.684,lz]),p=focus([0,0,.71])
 // Keep the clear area on the visible shoulder in the insert.
 if(technique===1){
   const shoulder=focus([lx*.67,1.4*smooth(cam.position.y,-2.5,2.5)-.7,.82])
   p[0]=mix(p[0],shoulder[0],focusBlur)
   p[1]=mix(p[1],shoulder[1],focusBlur)
 }
 const {x,y}=cam.position,len=Math.max(.001,Math.hypot(x,y))
 const visibility=smooth(x/len*(clock.front?1:-1),-.38,.04)
 knobs.lampGain.value.set(visibility*(1-smooth(-y/len,.42,.72)),visibility*(1-smooth(y/len,.42,.72)),+clock.front,0)
 knobs.lampsXY.value.set(a[0]/W,1-a[1]/H,b[0]/W,1-b[1]/H)
 const nose=focus([2.32,0,.63]);knobs.center.value.set(p[0]/W,1-p[1]/H,nose[0]/W,1-nose[1]/H)
 knobs.params.value.set(energy,focusBlur,flash*[.51,.61,.68][technique],+(technique===2))
 knobs.tone.value.set(...[[.32,.24,.44,0],[.99,.01,0,0],[.05,.15,.8,0]][technique])
 knobs.view.value.set(W/H,reduced?H/2:H,Math.floor(f),T.MathUtils.clamp(arc/.38,-1,1)*(out?-1:1))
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
