import * as T from './vendor.mjs?v=r13a';
import {fastLead} from './fast-charge.mjs?v=dc1';
import {makeWorld,worldLights} from './locations.mjs?v=comfortC1';
const length=88;

const chapters=[["晨光启程","FIRST LIGHT","清晨，第一束光掠过车身。","从出发到回家，电能去了哪里？"],["声与光","SOUND / LIGHT","把声音的中心移向驾驶席。","一束柔光，沿着座舱延伸。"],["舒适模式","MEADOW / COMFORT","切换至舒适模式。","每次起步都更平顺。"],["辅助驾驶","DRIVER ASSIST","蓝色线条标出当前车道。","选择跟车距离，驾驶时始终保持专注。"],["运动模式","TUNNEL / SPORT","光影交错，切换到运动模式。","同样的踏板动作，动力响应更快。"],["节能模式","COAST / ECO","沿着海岸，保持匀速。","节能模式让加速更温和，减少能耗。"],["能量回收","ENERGY RECOVERY","松开加速踏板，电机开始发电。","回收强度越高，减速感越明显。"],["即插即充","PLUG IN","抵达车位，接上左后方的充电口。","选择即插即充，电能随即流入电池。"],["充电上限","BATTERY / LIMIT","透过车身，看底盘里的电池。","电量达到设定的上限，充电就会停止。"],["预约充电","SCHEDULE","想晚一点开始？选择预约充电。","这里设定的是开始时间，并非充满的时间。"],["整装待发","NEXT JOURNEY","何时开始，充到多少，都由你决定。","下一程，准备出发。"]];
const {PI,sin,cos,min,max}=Math,V=T.Vector3,rad=PI/180;
const mix=(a,b,u)=>a+(b-a)*u;
function smooth(a,b,t){const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
// Time, bearing, elevation, radius, vertical lens angle, subject, screen offset, bank.
// Shots join on action. Hard cuts change camera side without traversing the cabin.
const cuts=[[0,[20,0,11.4,24,0,0,0.67,0.09,0],[55,3,7.25,27,0.06,0,0.65,0.06,0]],[5,[76,4,7.25,26,0.14,0.35,0.74,0.04,-1],[112,4,7.64,25,-0.18,0.35,0.69,0,0]],[8,[173,77,5.37,32,-0.22,0,0.7,0.025,0],[202,66,4.78,32,-0.24,0.05,0.77,0.047,0]],[12,[148,50,4.12,28,0.24,0,0.8,0.05,1],[185,43,4.25,27,0.19,0,0.8,0.025,0]],[16,[143,9,8.3,26,0,0,0.68,-0.035,0],[110,3,7.2,26,0,0,0.64,0,0]],[20,[48,10,7.4,28,0,0,0.6,0.035,0],[12,4,6.44,29,0.24,0,0.58,0.016,0]],[24,[157,43,13,36,3.1,0,0.25,0.022,0],[174,29,11.54,36,3.1,0,0.24,0.038,0]],[28,[125,39,14.1,37,2.23,0,0.32,0.028,-1],[152,33,13,37,3.1,0,0.24,0.062,0]],[32,[51,0,4.45,21,1.47,0.78,0.42,0.045,-3],[79,1,4.12,24,1.22,0.73,0.46,0.04,-1]],[35,[32,-2,6.45,27,0.2,0,0.58,0.03,-3],[5,1,5.63,28,0,0,0.65,0,0]],[37.7,[-129,2,6.55,26,-0.22,0,0.62,0,1],[-164,6,9.6,23,0,0,0.7,-0.08,0]],[40,[124,34,15.7,27,0,0,0.64,-0.075,0],[78,8,9.6,26,0,0,0.68,0.02,0]],[44.6,[63,6,8.9,25,0.4,0,0.64,0.055,0],[40,2,7.15,26,0,0,0.64,0.06,0]],[48,[152,5,7.4,25,0,0,0.72,-0.03,0],[116,22,6.8,27,0,0,0.6,0.018,0]],[51.8,[107,28,6.8,28,0,0,0.54,0.04,0],[67,45,7.8,24,0,0,0.46,0.04,0]],[56,[122,12,8.15,26,-0.51,0.26,0.72,0.036,0],[112,8,6.32,23,-1.04,0.67,0.78,0.045,0]],[57.48,[129,6,4.42,10.2,-1.943,0.787,0.914,0.032,0],[103,5,4.55,10.75,-1.949,0.85,0.884,0.028,0]],[60.55,[119,9,5.72,19,-1.906,0.803,0.851,0.05,0],[110,14,6.45,25,-0.906,0.434,0.801,0.051,0]],[62.75,[115,17,6.65,29,-0.6,0.12,0.67,0.05,0],[82,49,7.25,27,0,0,0.56,0.056,0]],[68,[77,56,7.6,25,0,0,0.45,0.06,0],[95,73,7.96,25,0,0,0.42,0.055,0]],[72,[116,39,7.7,27,-0.19,0,0.6,0.063,0],[153,10,7.39,26,-0.31,0,0.7,0.055,0]],[76.55,[119,6,4.38,11.1,-1.935,0.84,0.91,0.035,0],[127,7,4.96,14.8,-1.86,0.78,0.85,0.05,0]],[80,[55,7,7.52,26,0.07,0,0.68,0.052,0],[22,2,8.8,24,0,0,0.66,0,0]]];
// Store the vertical half-angle tangent and the centre of projection in
// normalized device coordinates. This includes the off-axis HMI composition.
function shotPose(t,w,h){
 const i=cuts.findLastIndex(c=>c[0]<=t);
 const [start,a,b]=cuts[i],end=cuts[i+1]?.[0]??length;
 let u=(t-start)/(end-start);u=.58*u+.42*u*u*(3-2*u);
 const [az,pitch,r,fov,x,y,z,dx,bank]=a.map((v,i)=>mix(v,b[i],u));
 return {shot:i,yaw:az*rad,pitch:pitch*rad,r,x,y,z,bank:bank*rad,
   span:Math.tan(fov*rad/2)*max(1,1.67*h/w),cx:dx*min(1,w/h/1.5),cy:.032};
}
function controlPose(home,viewport,w,h){
 const {pose,view}=home;
 const height=viewport.clientHeight;
 const centerX=(view.fullWidth/2-view.offsetX)*viewport.clientWidth/view.width;
 const centerY=(view.fullHeight/2-view.offsetY)*height/view.height;
 return {...pose,bank:pose.bank||0,span:Math.tan(pose.fov*rad/2)*view.height/view.fullHeight*h/height,
   cx:(viewport.offsetLeft+centerX)/w-.5,cy:(viewport.offsetTop+centerY)/h-.5};
}
const turn=(a,b)=>Math.atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw));
function bridge(a,b,u,arc=turn(a,b)){
 const s=smooth(0,1,u),lift=16*u*u*(1-u)*(1-u);
 const q={};
 for(const k of ['pitch','r','x','y','z','cx','cy','bank'])q[k]=mix(a[k],b[k],s);
 // Unframe a detail before orbiting. Return along the shorter arc, never
 // along a straight chord through the cabin. Lift above the roadside rails.
 const tight=min(a.r,b.r)<5.7;
 q.yaw=a.yaw+arc*smooth(tight&&a.r<b.r?.12:0,tight&&a.r>b.r?.88:1,u);
 const wide=lift*smooth(.24,1.65,Math.abs(arc));
 q.r+=wide*max(0,7.85-(a.r+b.r)*.5);
 q.pitch+=lift*.036+wide*.142;
 q.span=Math.exp(mix(Math.log(a.span),Math.log(b.span),s));
 return q;
}
function aim(cam,q,w,h){
 const {yaw,pitch,r,x,y,z,span,cx,cy,bank}=q;
 cam.position.set(cos(yaw)*cos(pitch)*r,sin(yaw)*cos(pitch)*r,.8+r*sin(pitch));
 cam.up.set(0,0,1);cam.lookAt(x,y,z);cam.rotateZ(bank);
 cam.fov=2*Math.atan(span)/rad;
 cam.setViewOffset(w,h,-w*cx,-h*cy,w,h);
 cam.updateMatrixWorld();
}
function hardware(scene,mechanics,car,beacon){
 const pack=new T.Group(),station=new T.Group();
 scene.add(pack,station);
 const basic=color=>new T.MeshBasicMaterial({color});
 const metal=new T.MeshStandardMaterial({color:0x334353,metalness:.74,roughness:.27});
 const dark=new T.MeshStandardMaterial({color:0x0b1927,metalness:.42,roughness:.35});
 const neon=basic(0x72fff3),amber=basic(0xffce6f);
 const unit=new T.BoxGeometry();
 function add(parent,g,m,x=0,y=0,z=0){
   const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;
 }
 function rect(parent,m,x,y,z,a,b,c){
   const o=add(parent,unit,m,x,y,z);o.scale.set(a,b,c);return o;
 }
 rect(pack,metal,.04,0,.258,2.59,1.49,.157);
 rect(pack,dark,.04,0,.339,2.5,1.41,.025);
 for(const sign of [-1,1]){
   rect(pack,neon,.04,.718*sign,.362,2.54,.017,.014);
   rect(pack,neon,.04+1.26*sign,0,.362,.016,1.43,.014);
   rect(pack,metal,.04,.768*sign,.292,2.61,.051,.14);
 }
 const tile=new T.ShaderMaterial({
   vertexShader:`varying vec3 tint;varying vec2 xy;
   void main(){xy=uv;tint=instanceColor*(.35+.65*normal.z);
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 tint;varying vec2 xy;
   void main(){
     vec2 v=abs(xy-.5);float b=max(v.x,v.y);
     float rib=.28+.24*pow(cos(50.26*xy.y),4.);
     float inset=.13+.55*smoothstep(.31,.45,b);
     vec3 c=tint*(inset+rib);
     c=mix(c,vec3(.42,.68,.75),.55*smoothstep(.47,.49,b));
     c+=tint*.76*(1.-smoothstep(.035,.056,abs(v.x-.33)));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`
 });
 const cells=new T.InstancedMesh(unit,tile,100);
 const caps=new T.InstancedMesh(unit,metal,200);
 const grid=new T.Matrix4();
 for(let i=0;i<100;i++){
   const x=-1.14+Math.floor(i/5)*.124,y=(i%5-2)*.271;
   cells.setMatrixAt(i,grid.makeScale(.107,.244,.073).setPosition(x,y,.386));
   for(let j=0;j<2;j++)caps.setMatrixAt(i*2+j,grid.makeScale(.061,.009,.006).setPosition(x,y+(j-.5)*.185,.424));
 }
 pack.add(cells,caps);
 const marker=rect(pack,amber,0,0,.438,.02,1.49,.019);
 rect(station,metal,-3.37,1.55,.768,.27,.44,1.536);
 rect(station,dark,-3.214,1.55,.79,.049,.414,1.36);
 rect(station,neon,-3.27,1.77,.84,.038,.02,1.28);
 rect(station,neon,-3.183,1.55,1.34,.013,.277,.031);
 const {lead,port,wire,gauge,align}=fastLead(T,station,car,true);
 const flow={coverage:{value:1},time:{value:0},power:{value:0}};
 function energy(parent,curve,thick){
   add(parent,new T.TubeGeometry(curve,92,thick,18,false),new T.ShaderMaterial({
     uniforms:flow,vertexShader:`varying vec2 along;varying float edge;
     void main(){along=uv;vec4 v=modelViewMatrix*vec4(position,1.);
       edge=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));
       gl_Position=projectionMatrix*v;}`,
     fragmentShader:`uniform float time,power,coverage;varying vec2 along;varying float edge;
     void main(){
       float pulse=pow(.5+.5*cos(along.x*18.85-time*8.),6.);
       float trace=smoothstep(.78,.97,cos(along.y*25.13));
       vec3 col=vec3(.012,.021,.034)*(.42+pow(1.-edge,2.)*5.);
       col+=power*vec3(.04,.91,.79)*(.02+.26*trace+pulse*(.18+.82*trace));
       gl_FragColor=vec4(col,coverage);
       #include <colorspace_fragment>
     }`
   }));
 }
 energy(lead,wire,gauge);
 const moveHandle=align(lead.children.at(-1));
 function dock(t,amount,bodyZ){
   // Seek and pause are deterministic. The same absolute time drives both the
   // geometry and the energy trace; disconnect before the lid starts to close.
   const raised=smooth(41.64,42.66,t)*(1-smooth(62.05,63.38,t));
   const seated=smooth(43.04,43.73,t)*(1-smooth(60.69,61.65,t));
   const present=t>=42.68&&t<62.03&&amount>.75;
   lead.visible=present;
   const returnMix=smooth(.55,.73,amount);
   const home=returnMix===1?0:mechanics.info().valuesUser;
   mechanics.movie(100*raised*returnMix+home*(1-returnMix),present?seated:0);
   if(!present)return;
   const lift=1-smooth(42.68,43.09,t)+smooth(61.60,62.03,t);
   moveHandle(seated,lift,bodyZ);
 }

 const wireIn=new T.Group();pack.add(wireIn);
 energy(wireIn,new T.CatmullRomCurve3([port,new V(-1.9,.63,.65),new V(-1.75,.11,.34),new V(-1.21,0,.34)]),.022);
 const regen=new T.Group();pack.add(regen);
 for(const s of [-1,1]){
   energy(regen,new T.CatmullRomCurve3([new V(1.48,s*.79,.35),new V(1.52,s*.44,.43),new V(1.3,s*.24,.39)]),.028);
   const stripe=add(regen,new T.TorusGeometry(.333,.012,9,52),neon,1.48,.916*s,.336);stripe.rotation.x=PI/2;
 }
 const cyan=new T.Color(0x12efc6),empty=new T.Color(0x1d4353),color=new T.Color();

 const stationMaterials=new Set();
 station.traverse(o=>{if(o.isMesh)stationMaterials.add(o.material)});
 return (t,limit,fade,amount,bodyZ)=>{dock(t,amount,bodyZ);
   const cover=smooth(.55,.98,amount);
   flow.coverage.value=cover;
   for(const m of stationMaterials){
     m.opacity=cover;
     if(m.transparent!==(cover<1)){m.transparent=cover<1;m.needsUpdate=true}
   }
   const charge=68+(limit-68)*smooth(49,54.85,t);
   station.visible=t>=40&&t<64&&cover>0;pack.visible=fade>.015;regen.visible=t<40;
   wireIn.visible=!regen.visible;
   flow.time.value=t;
   flow.power.value=t<40?1:smooth(43.75,44.5,t)*(1-smooth(54.4,54.85,t));
   beacon.intensity=+station.visible*cover*(.25+flow.power.value*(1.36+.24*sin(t*8)));
   if(pack.visible){
     const soc=t<40?64+smooth(33,39,t)*4:charge;
     for(let i=0;i<100;i++){
       const on=smooth(i-.5,i+.5,soc);
       color.copy(empty).lerp(cyan,on).multiplyScalar(.86+.14*sin(3.8*t-i*.26));
       cells.setColorAt(i,color);
     }
     cells.instanceColor.needsUpdate=true;
     marker.visible=t>=46;marker.position.x=-1.202+2.48*limit/100;
     pack.scale.z=.88+.12*fade;
   }
   return Math.floor(charge);
 };
}
// The landscape is a background pass behind the existing studio, using the
// same projection. Only this pass is feathered. Never fade or duplicate the car.
function landscape(renderer,cam,scene){
 const mask=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{amount:{value:0},origin:{value:new T.Vector2()}},
   transparent:true,depthWrite:false,depthTest:false,
   blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform float amount;uniform vec2 origin;varying vec2 v;
    void main(){
      float dist=length((v-origin)*vec2(.74,1.));
      float veil=smoothstep(-.68,.68,dist+.7-amount*2.74);
      gl_FragColor=vec4(0.,0.,0.,veil);
    }`
 }));
 mask.frustumCulled=false;
 return (amount,q)=>{
   renderer.render(scene,cam);
   renderer.autoClear=false;
   if(amount<1){
     mask.material.uniforms.amount.value=amount;
     mask.material.uniforms.origin.value.set(.5+q.cx,.53-q.cy);
     renderer.render(mask,cam);
   }
   renderer.clearDepth();
 };
}
function production({driving,experience,mechanics,optics,renderer,model:car,scene,cam,floor,lamps,wheels,arch,lighting:probes},lighting,beacon){
 const exterior=new T.Scene(),rig=new T.Group();
 exterior.environment=scene.environment;
 const world=makeWorld(exterior),background=landscape(renderer,cam,exterior);
 const studio=scene.children.filter(o=>o.isLight).map(l=>[l,l.intensity]);
 const battery=hardware(rig,mechanics,car,beacon);
 scene.add(rig);
 const parts=arch.map(o=>o.m),rollers=driving.rollers;
   probes.prepare(exterior,world);
   car.userData.wheelCheck=()=>({runningGear:rollers.map(h=>({angle:h.rotation.y,caliperRotates:h.children.some(o=>o.material?.name==='Caliper')})),stationary:Object.keys(wheels).map(id=>car.getObjectByName('wheel_'+id).children.find(o=>o.material?.name==='Caliper')?.rotation.y)});
 const shell=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{strength:{value:0},cut:{value:0}},
   vertexShader:`varying vec3 normalV,viewV;varying float height;
    void main(){normalV=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);
      viewV=-p.xyz;height=(modelMatrix*vec4(position,1.)).z;
      gl_Position=projectionMatrix*p;}`,
   fragmentShader:`uniform float strength,cut;varying vec3 normalV,viewV;varying float height;
    void main(){
      float edge=pow(1.-clamp(dot(normalize(normalV),normalize(viewV)),0.,1.),2.6);
      float scan=exp(-abs(height-cut)*59.);
      gl_FragColor=vec4(mix(vec3(.20,.58,.92),vec3(.67,1.,1.),edge+scan),
        strength*(.047+.78*edge+.35*scan));
      #include <colorspace_fragment>
    }`
 });
 const body=car.getObjectByName('body');
 const xray=[];
 for(const o of [...body.children]){
   if(!o.isMesh)continue;

   const materials=[o.material].flat();
   if(materials.some(m=>m.isMeshPhysicalMaterial)||materials.length===2||materials.some(m=>['Windshield','SideGlass','RearGlass','RoofGlass'].includes(m.name))){
     const ghost=o.clone();ghost.material=shell;ghost.renderOrder=12;body.add(ghost);xray.push(ghost);
   }
   if(!materials.some(m=>/Head_Lamp|Tail_Lamp/.test(m.name)))parts.push(o);
 }
 const c=document.createElement('canvas');c.width=c.height=128;
 const cx=c.getContext('2d'),grad=cx.createRadialGradient(64,64,0,64,64,64);
 for(const [r,a] of [[0,1],[.09,.94],[.18,.5],[.35,.18],[.68,.035],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
 cx.fillStyle=grad;cx.fillRect(0,0,128,128);
 const sprite=new T.CanvasTexture(c),lights=[];
 for(const side of [-1,1])for(const front of [true,false]){
   const lamp=new T.Sprite(new T.SpriteMaterial({map:sprite,color:front?0xc6efff:0xff3015,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   lamp.position.set(front?2.1:-2.28,side*(front?.748:.71),front?.636:.875);
   lamp.scale.set(front?1.34:.98,.38,1);rig.add(lamp);lights.push({lamp,front,side});
 }
 const flare=new T.Sprite(new T.SpriteMaterial({map:sprite,color:0xff9c52,opacity:.52,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
 flare.scale.set(48,48,1);flare.renderOrder=20;rig.add(flare);
 const homeIntensity=scene.environmentIntensity,far=cam.far;
 let base,head,tail,color;
 function start(){
   base=body.position.z;head=lamps.Head_Lamp.emissiveIntensity;
   tail=lamps.Tail_Lamp.emissiveIntensity;color=lamps.Head_Lamp.color.clone();
   rig.visible=true;cam.far=480;
 }
 function finish(){
   mechanics.release();rig.visible=false;cam.far=far;
   for(const [l,n] of studio)l.intensity=n;
   for(const l of lighting)l.intensity=0;
   beacon.intensity=0;
   scene.environmentIntensity=homeIntensity;scene.environmentRotation.set(0,0,0);
   probes.reset();floor.material.uniforms.strength.value=1;
   lamps.Head_Lamp.emissiveIntensity=head;lamps.Head_Lamp.color.copy(color);
   lamps.Tail_Lamp.emissiveIntensity=tail;body.position.z=base;
   for(const hub of rollers)hub.rotation.y=0;
   for(const part of parts)part.visible=!part.userData.closed;
   for(const ghost of xray)ghost.visible=false;
   opacity(0);renderer.autoClear=true;
 }
 // Keep the exact same material program and light counts through all camera cuts.
 // A continuous scan reveals the hologram and the cells without a transparent
 // permutation of every vehicle material at the first regenerative stop.
 function opacity(reveal){experience.scan(reveal)}
 function draw(clock,state,w,h,q,amount,extra){
   const chapter=min(chapters.length-1,Math.floor(clock/8));
   // Source locations retain their original lighting and charge cue times.
   const id=[0,0,1,1,2,3,4,5,6,7,8][chapter];
   const t=clock-(chapter<2?0:chapter<4?8:16);
   aim(cam,q,w,h);
   // Accelerate from rest. Roll a little farther while decelerating on return.
   const travel=[11*(t<1.6?t*t/3.2:t-.8),t*9,t*23+.45*(t-16)**2,t*16,16*(t-32)-.85*(t-32)**2,0,0,0,0][id]+extra;
   const reveal=(smooth(33,35.5,t)*(1-smooth(38.5,40,t))+smooth(46.8,49.7,t)*(1-smooth(56.05,58.4,t)))*smooth(.4,1,amount);
   opacity(reveal);
   for(const part of parts)part.visible=reveal<.995&&!part.userData.closed;
   for(const ghost of xray)ghost.visible=reveal>0;
   shell.uniforms.strength.value=reveal;shell.uniforms.cut.value=1.48*(1-reveal);
   const angle=travel/.336;
   for(const hub of rollers)hub.rotation.y=angle-Math.atan2(sin(angle),cos(angle))*(1-smooth(0,.35,amount));
   body.position.z=base+(id<5?.004*sin(travel*1.24)*amount:0);
   lamps.Head_Lamp.emissiveIntensity=mix(head,3,amount);
   lamps.Head_Lamp.color.copy(color).lerp(white,amount);
   lamps.Tail_Lamp.emissiveIntensity=mix(tail,1.65,amount);
   for(const {lamp,front,side} of lights){
     const v=cam.position.clone().sub(lamp.position).normalize();
     lamp.material.opacity=(chapter===1||front?0:amount)*(id===2||id===4?.92:.42)*smooth(.05,.64,v.x*(front?1:-1)+v.y*side*.41)*smooth(-.4,-.04,v.y*side);
   }
   flare.visible=chapter===0&&amount>0;flare.material.opacity=.52*amount;
   flare.position.copy(cam.position).addScaledVector(new V(-.754,-.657,.137),90);
   probes.set(exterior,world,id,amount,travel);
   world(t,id,travel,cam);
   scene.environmentIntensity=mix(homeIntensity,exterior.environmentIntensity,amount);
   for(const [l,n] of studio)l.intensity=n*(1-amount);
   lighting.forEach((light,i)=>{
     const source=world.lights[i];
     light.position.copy(source.position);light.color.copy(source.color);light.intensity=source.intensity*amount;
   });
   floor.material.uniforms.strength.value=1-smooth(.03,.55,amount);
   const soc=battery(t,state.limit,reveal,amount,body.position.z);
   try{
     experience.movie(clock,amount);
     optics.update(cam,t*1000,{mode:optics.config.auto?(id===2||id===4?3:2):optics.config.mode,tail:optics.config.auto||optics.config.tail,fog:!optics.config.auto&&optics.config.fog,turn:0,gain:id===2||id===4?.86:.47,factor:(1-reveal)*experience.lightGain()});
     background(amount,q);
     renderer.render(scene,cam);
   }finally{renderer.autoClear=true}
   return {id:chapter,location:id,soc,reveal,eye:cam.position.toArray(),pose:q,amount};
 }
 const white=new T.Color().setScalar(.75);
 return {start,finish,draw};
}
const symbols={
 pause:'M6 5h4v14H6z M14 5h4v14h-4z',
 play:'M7 4.8a.9.9 0 0 1 1.37-.77l11.2 7.2a.92.92 0 0 1 0 1.54l-11.2 7.2A.9.9 0 0 1 7 19.2z',
 back:'M20 12H4m7-7-7 7 7 7',sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 quiet:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6'

};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="'+symbols[id]+'"/></svg>';
export function createFilm(engine){
 // Three.js includes the number of lights of each type in its program key.
 // Register these once with zero intensity, outside the hideable movie rig,
 // so entering or leaving the tour reuses the vehicle's compiled materials.
 const lighting=worldLights(),beacon=new T.PointLight(0x37fff8,0,2);
 beacon.position.set(-2.15,1.26,1.06);
 const lamps=new T.Group();
 for(const light of lighting)light.intensity=0;
 lamps.add(...lighting,beacon);engine.scene.add(lamps);
 const {renderer}=engine,canvas=renderer.domElement,viewport=canvas.parentNode;
 const app=document.getElementById('app'),stage=document.getElementById('stage');
 const root=document.createElement('div');
 root.className='guidance';root.hidden=true;
 root.innerHTML=`
   <div class="film-label"><h2></h2><div class="film-readout"></div></div>
   <div class="film-words"></div>
   <div class="film-tools">
     <button type="button" class="film-playback"></button>
     <div class="film-tag"></div>
     <button class="film-mute" aria-label="静音">${icon('sound')}</button>
     <button class="film-back">${icon('back')}返回车控</button>
   </div>`;
 stage.append(root);
 const el=name=>root.querySelector('.film-'+name);
 const playback=el('playback');
 const ui=[...app.querySelectorAll('header,#menus,.toolbar,#caption,#fx')];
 let rig,ctx,pcm,fetching,live=false,active=false,muted=false,mixBus,position=0,epoch=0;
 let last=-1,width=0,height=0,state,filmFrame,home,entry,returning,session=0;
 const now=()=>performance.now()/1000;
 let light=globalThis.firstLight;
 const cut='C',city=24,offset=20.52+8/3+8+18-city;
 const coast=2.12;
 // The approaching scene travels at 9 m/s. Begin at the incoming 18 m/s,
 // easing onto the nearest integer wheel revolution before rejoining the rig.
 function extraTravel(s,angle){
   const wheel=2*Math.PI*.336,phase=angle*.336-144;
   const delta=phase-Math.round((phase+9*coast/2)/wheel)*wheel;
   const u=clamp(s/coast,0,1);
   return delta+9*coast*(u-u*u*u+.5*u*u*u*u)-(delta+9*coast/2)*u*u*u*(10-15*u+6*u*u);
 }
 let inOpening=false;
 const layer=()=>document.getElementById('first-light');
 // No score preroll. Keep the driver's own pose until the shaders are ready,
 // tuck away the menus, then take the shortest route into the low tracking rig.
 function enterFromStudio(ticket){
   size();
   const from=controlPose(home,viewport,width,height);
   const x=12.75,y=-.064,z=-.28,reach=Math.hypot(x,y);
   const target={yaw:Math.atan2(y,x),pitch:Math.atan2(z,reach),r:Math.hypot(reach,z),
     x:1.91,y:0,z:.66,cx:0,cy:.031,bank:0,span:Math.tan(13.25*rad)*max(1,16/9*height/width)};
   const duration=.52+.17*Math.abs(turn(from,target))+.08*(from.r<4);
   const sheet=layer();
   if(sheet.parentNode!==stage)stage.insertBefore(sheet,root);
   sheet.style.opacity='0';sheet.style.maskImage='none';
   light.paint(state.paint);
   light.show(0,cut);
   return new Promise((resolve,reject)=>{
     let previous,elapsed=0;
     function align(at){
       if(ticket!==session||returning){resolve();return}
       try{
         // A slow first shader compile must never consume the camera move.
         elapsed+=min(50,max(0,at-(previous??at)));
         previous=at;
         const u=min(1,elapsed/(1000*duration));
         size();
         draw(0,bridge(from,target,u),0,smooth(0,.78,u),0);
         sheet.style.opacity=String(smooth(1-.146/duration,1,u));
         if(u>=1)resolve();else requestAnimationFrame(align);
       }catch(e){reject(e)}
     }
     requestAnimationFrame(align);
   });
 }
 // The three cues follow the existing English performance. On request
 // they supply subtitles for the clean opening without reusing old lines.
 const introWords=[
   [1.30,4.61,'Before sunrise, two beams cut through the mist.','天还没亮，两束车灯划开薄雾。'],
   [8,9.96,'You feel the road through the wheel.','透过方向盘，能感觉到路面的起伏。'],
   [15,18.27,'It’s quiet enough to hear every note.','车里很静，每个音符都听得清。']
 ];
 function openingTitles(t,elapsed){
   const id=t>=6?2:+(t>=-2),local=t-(id===2?6:-2),line=chapters[id];
   const zh=document.documentElement.lang.startsWith('zh');
   if(last!==id){
     root.dataset.chapter=id;
     root.querySelector('h2').textContent=line[0];
     last=id;
   }
   if(!look&&el('tag').textContent!==line[1])el('tag').textContent=line[1];
   const fade=smooth(0,.44,local)*(id===2?1-smooth(16.98,17.45,local):1-smooth(7.72,8,local));
   el('label').style.opacity=String(fade);
   el('tag').style.opacity=String(look||!id?1:fade);
   root.style.setProperty('--road',String(smooth(-.42,.33,local)*(.48+.52*smooth(7.51,8,local))));
   const words=el('words');
   if(id===2){
     const first=local<7.5;
     const a=first?1.6:9.4,b=first?3.225:11.116;
     const phrase=zh?line[first?2:3]:(first?'Switch to Comfort mode.':'Every start feels smoother.');
     if(words.textContent!==phrase)words.textContent=phrase;
     words.style.opacity=String(smooth(a-.16,a+.05,local)*(1-smooth(b,b+.36,local)));
     const reading=zh?'平顺起步':'Smooth starts';
     if(el('readout').textContent!==reading)el('readout').textContent=reading;
   }else if(id){
     const readout=local<4?(zh?'全车均衡  →  主驾':'Cabin → Driver'):(zh?'内饰氛围灯  ·  冰蓝':'Ambient light · Ice blue');
     if(el('readout').textContent!==readout)el('readout').textContent=readout;
     const phrase=line[local<4?2:3];
     if((globalThis.pharosLanguage?.original(words)??words.textContent)!==phrase)words.textContent=phrase;
     words.style.opacity=String(smooth(.16,.48,local%4)*(1-smooth(3.76,4,local%4)));
   }else{
     const cue=(muted||root.hasAttribute('data-silent'))&&introWords.find(([a,b])=>elapsed>=a-.12&&elapsed<b+.23);
     const phrase=cue?cue[zh?3:2]:'';
     if(words.textContent!==phrase)words.textContent=phrase;
     words.style.opacity=String(cue?smooth(cue[0]-.12,cue[0]+.1,elapsed)*(1-smooth(cue[1],cue[1]+.23,elapsed)):0);
   }
   return id;
 }
 function endOpening(){
   if(joining?.intro)joining=null;
   light?.hide();if(layer()){layer().style.opacity='1';layer().style.maskImage='none'}
   inOpening=false;
   stage.classList.remove('first-light');
 }
 function showOpening(t){
   size();
   if(!inOpening){
     clearLook();
     moved=false;
     app.style.setProperty('--retract','1');
     light.paint(state.paint);
     stage.classList.add('first-light');
     last=-1;
     inOpening=true;
   }
   const elapsed=Math.max(0,t+offset);
   const pose={yaw:0,pitch:0,r:1,focus:1,cx:0,cy:0};
   let orbit=look?.view;
   if(joining?.intro){
     const k=smooth(0,joining.duration,t-joining.at);
     if(k>=1||elapsed>=joining.until)joining=null;
     else orbit=Object.fromEntries(Object.entries(pose).map(([key,zero])=>[key,mix(joining.from[key],zero,k)]));
   }
   const frame=light.show(elapsed,cut,undefined,orbit);
   // The lane markings arrive first. Keep both 3D chassis registered while
   // the new horizon replaces the meadow from the vanishing point outward.
   const u=clamp(1+(t-city)/.88,0,1);
   let mask='none';
   if(u>0){
     const s=t-city, landing=frame.join.angle-18*s/.336;
     rig.draw(t,state,width,height,frame.join.pose,1,extraTravel(0,landing)+9*s);
     const r=u*155, opacity=1-min(1,u*4.8);
     mask='radial-gradient(ellipse at '+(40-u*8)+'% 29%,rgba(0,0,0,'+opacity+') '+max(0,r-45)+'%,black '+(r+5)+'%)';
   }
   layer().style.maskImage=mask;
   layer().style.opacity='1';
   const id=openingTitles(t,elapsed);
   filmFrame={id,shot:frame.id,frame:frame.frame,eye:frame.eye,time:t,unfold:0,pose:orbit||pose,paint:state.paint};
 }
 const idleSeconds=10,contacts=new Map();
 const clamp=(v,lo,hi)=>max(lo,min(v,hi));
 let look=null,joining=null,launching=false,moved=false;
 function clearLook(){
   look=joining=null;
   for(const id of contacts.keys())if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
   contacts.clear();stage.classList.remove('dragging');
 }
 function activity(){
   if(look)look.deadline=now()+idleSeconds;
 }
 function inspect(){
   if(!look){
     const resume=live||launching;
     stop();
     const q=filmFrame.pose;
     const goal={yaw:q.yaw,pitch:q.pitch,r:q.r,cx:q.cx,cy:q.cy,focus:inOpening?q.focus:1};
     look={resume,origin:q,goal,view:{...goal},last:now(),changed:true};
     joining=null;
   }
   activity();look.changed=true;
   return look.goal;
 }
 function rejoin(){
   if(inOpening){
     const from={...look.view};
     from.yaw=Math.atan2(Math.sin(from.yaw),Math.cos(from.yaw));
     joining={intro:true,from,at:position,duration:.55+.12*Math.abs(from.yaw),
        until:(light.cuts.find(c=>c.id===filmFrame.shot)?.end??light.duration*25)/25};
     look=null;play();return;
   }
   const from=filmFrame.pose,origin=look.origin;
   const arc=turn(from,origin);
   joining={from,origin,arc,shot:filmFrame.shot,at:position,
     duration:.75+.24*Math.abs(arc)+.035*Math.abs(from.r-origin.r)};
   look=null;
   play();
 }
 function inspectFrame(){
   if(!contacts.size&&look.resume&&!document.hidden&&now()>=look.deadline){
     rejoin();show(position);return;
   }
   const {view,goal,origin}=look;
   const t=now(),factor=1-Math.exp(-min(.1,t-look.last)/.065);
   look.last=t;
   let changed=look.changed||width!==stage.clientWidth||height!==stage.clientHeight;
   look.changed=false;
   for(const k of Object.keys(view)){
     if(view[k]===goal[k])continue;
     changed=true;
     view[k]=Math.abs(goal[k]-view[k])<.0001?goal[k]:mix(view[k],goal[k],factor);
   }
   const status=contacts.size?'自由视角':look.resume?
     '自由视角 · '+max(1,Math.ceil(look.deadline-t))+' 秒后继续':'自由视角 · 已暂停';
   if(changed&&inOpening)showOpening(position);
   else if(changed){
     const aspect=max(1,1.67*height/width);
     size();
     const scale=max(1,1.67*height/width)/aspect;
     const q={...origin,...view,x:origin.x*view.focus,y:origin.y*view.focus,
       z:mix(.76,origin.z,view.focus),span:origin.span*scale};
     if(scale!==1)look.origin={...origin,span:q.span};
     const {amount,unfold,caption}=filmFrame;
     draw(position,q,amount,unfold,caption);
   }
   if(el('tag').textContent!==status)el('tag').textContent=status;
 }
 function changeView(dx,dy,pan,zoom=0){
   const q=inspect(),id=filmFrame.id;
   if(inOpening){
     const rate=3.6/max(480,min(width,height));
     if(pan){q.cx=clamp(q.cx+dx/width,-.28,.28);q.cy=clamp(q.cy+dy/height,-.28,.28)}
     else {q.yaw-=dx*rate;q.pitch=clamp(q.pitch+dy*rate,-1.3,1.4)}
     q.r=clamp(q.r*Math.exp(zoom),.68,1.9);
     q.focus*=Math.exp(-Math.hypot(dx*rate,dy*rate,zoom)*3.2);
     return;
   }
   const station=id>=7&&id<=9;
   if(pan){
     q.cx=clamp(q.cx+dx/width,-.35,.35);
     q.cy=clamp(q.cy+dy/height,-.35,.35);
   }else{
     const rate=3.6/max(480,min(width,height));
     q.yaw-=dx*rate;q.pitch+=dy*rate;
     // Ease off a wheel/port close-up as the user orbits to the far side.
     q.focus*=Math.exp(-Math.hypot(dx,dy)*rate*1.8);
   }
   const near=station?4.24:engine.minRadius;
   const far=id===4?7.05:id>=7?13.6:18;
   q.r=clamp(q.r*Math.exp(zoom),near,max(far,look.origin.r));
   const ceiling=id===4?Math.asin(min(1,5.55/q.r)):1.42;
   q.pitch=clamp(q.pitch,-Math.asin(.52/q.r),min(1.42,ceiling));
 }
 // Use the preload while the model downloads. A failed preload can be
 // reused as a failed response, so retries must bypass that entry.
 async function downloadVoice(){
   for(let n=0;n<3;n++){
     try{
       const r=await fetch('./guide.mp3?v=comfortC1'+(n?'&retry='+n:''),{priority:'high'});
       if(!r.ok)throw Error('Voice asset');
       const data=await r.arrayBuffer();
       if(data.byteLength>0)return data;
     }catch{}
     await new Promise(done=>setTimeout(done,500*(n+1)));
   }
   return null;
 }
 let prepared=Promise.resolve(null);
 function load(){
   if(!ctx)return Promise.resolve(null);
   if(!fetching)fetching=prepared.then(bytes=>bytes||downloadVoice())
     .then(data=>ctx.decodeAudioData(data)).then(b=>{if(Math.abs(b.duration-(length+offset))>.1)throw Error('Wrong tour mix');return pcm=b})
     .catch(()=>{fetching=null;prepared=Promise.resolve(null);return null});
   return fetching;
 }
 function size(){
   const w=stage.clientWidth,h=stage.clientHeight;
   if(w===width&&h===height)return;
   width=w;height=h;
   renderer.setSize(w,h,false);
   canvas.style.top=-viewport.offsetTop+'px';canvas.style.height=h+'px';
 }
 function draw(t,q,amount,unfold,caption,extra=0){
   const shot=shotPose(t,width,height).shot;
   if(joining){
     // Audio and time restart together at 10 s. Intercept the moving camera
     // along the shortest arc, or take the director's next cut if it comes first.
     const u=clamp((t-joining.at)/joining.duration,0,1);
     if(u>=1||joining.shot!==shot)joining=null;
     // Keep the initial side of the orbit when the moving shot passes 180°.
     else q=bridge(joining.from,q,u,joining.arc+turn(joining.origin,q));
   }
   const result=rig.draw(t,state,width,height,q,amount,extra);
   filmFrame={...result,time:t,shot,unfold,caption};
   // Menus and the original mobile viewport retract in step with the lens.
   app.style.setProperty('--retract',unfold);
   if(viewport.clientHeight!==height){
     const top=viewport.offsetTop*(1-unfold),bottom=(height-viewport.clientHeight-viewport.offsetTop)*(1-unfold);
     canvas.style.clipPath='inset('+top+'px 0 '+bottom+'px)';
   }else canvas.style.clipPath='';
   if(stage.classList.contains('detail')){
     const y=viewport.offsetTop,h=viewport.clientHeight;
     canvas.style.maskImage='linear-gradient(rgba(0,0,0,'+unfold+') '+y+'px,rgba(0,0,0,'+mix(1/15,1,unfold)+') '+(y+h*.09)+'px,#000 '+(y+h*.33)+'px)';
   }
   const {id,soc}=result,local=t-id*8,line=chapters[id];
   if(last!==id){
     root.dataset.chapter=id;
     root.querySelector('h2').textContent=line[0];
     last=id;
   }
   if(!look&&el('tag').textContent!==line[1])el('tag').textContent=line[1];
   el('readout').textContent=[
     '循光而行  ·  纯电之旅',local<4?'全车均衡  →  主驾':'内饰氛围灯   ·   紫藤','平顺起步',local<4?'车道居中  ·  模拟':'跟车距离   2 → 4 档  ·  模拟','灵敏响应','温和输出',
     '动能 → 电能','左后充电口  ·  连接示意',
     (soc===state.limit?'已达上限  '+soc+'%  ·  充电停止':'电量 '+soc+'%   /   上限 '+state.limit+'%'),
     '预约启动  '+String(state.hour).padStart(2,'0')+':00',''
   ][id];
   el('words').textContent=local<4?line[2]:line[3];
   el('words').style.opacity=String(smooth(.16,.48,local%4)*(1-smooth(3.76,4,local%4))*caption);
   const fade=caption*smooth(.1,.56,amount)*smooth(0,.44,local)*(1-smooth(7.72,8,local));
   el('label').style.opacity=String(fade);
   el('tag').style.opacity=look?'1':String(fade);
   root.style.setProperty('--road',amount);
 }
 function show(t){
   if(t<city){showOpening(t);return}
   if(inOpening)endOpening();
   size();
   if(t<city+coast){
     const start=light.anchor(width/height),s=t-city;
     draw(t,bridge(start.pose,shotPose(t,width,height),s/coast),1,1,1,extraTravel(s,start.angle));
     return;
   }
   const target=shotPose(t,width,height),origin=controlPose(home,viewport,width,height);
   const returnAt=length-2.45;
   const incoming=min(1,t/entry),outgoing=smooth(returnAt,length,t);
   if(t<entry){
     draw(t,bridge(origin,target,incoming),smooth(.1,.94,incoming),smooth(0,.38,incoming),smooth(.32,.49,incoming));
   }else if(t>returnAt){
     draw(t,bridge(target,origin,(t-returnAt)/(length-returnAt)),1-outgoing,1-smooth(length-.95,length,t),1-smooth(length-1.45,length-.88,t));
   }else draw(t,target,1,1,1);
 }

 let lastSample,advancedAt,stalledAt;
 function startTrack(at){
   lastSample=at;advancedAt=now();stalledAt=ctx?.currentTime;
   if(ctx?.state!=='running'||!pcm){root.dataset.silent='true';return}
   const bus=light.audio(ctx,max(0,at+offset),pcm,muted);
   mixBus={time:()=>bus.time()-offset,stop:bus.stop,mute:bus.mute};
   delete root.dataset.silent;
 }
 // If the output device is interrupted, stay on the last displayed frame's
 // time base. Rejoin once the device actually renders samples again.
 function current(){
   if(!live)return position;
   const clock=now();
   if(mixBus){
     const value=min(length,mixBus.time());
     if(value>lastSample){lastSample=value;advancedAt=clock}
     if(clock-advancedAt<.32)return lastSample;
     mixBus.stop();mixBus=null;position=lastSample;epoch=clock;
     stalledAt=ctx.currentTime;root.dataset.silent='true';
   }
   const t=min(length,position+clock-epoch);
   if(pcm&&ctx?.state==='running'&&ctx.currentTime>stalledAt+.015&&t<length)startTrack(t);
   return t;
 }
 function setPlaying(playing){
   live=playing;
   const label=playing?'暂停':'播放';
   playback.setAttribute('aria-label',label);
   playback.title=label;
   playback.innerHTML=icon(playing?'pause':'play');
   root.toggleAttribute('data-paused',!playing&&!returning);
 }
 function stop(){
   // Resume audio and animation at the exact frame still visible on screen.
   position=filmFrame?.time??current();
   mixBus?.stop();mixBus=null;
   setPlaying(false);
 }
 function play(){
   if(!active||live||returning||look)return;
   if(position>=length)position=-offset;
   ctx?.resume().catch(()=>{});
   startTrack(position);
   epoch=now();setPlaying(true);
 }
 function seek(t){
   if(!active||launching||returning)return;
   const was=live||look?.resume;clearLook();stop();position=min(length-.01,max(-offset,t));show(position);if(was)play();
 }
 function finish(){
   if(!active)return;
   clearLook();stop();active=false;preparing(false);session++;last=-1;returning=null;
   endOpening();rig?.finish();root.hidden=true;app.classList.remove('guiding');app.style.removeProperty('--retract');
   for(const node of ui)node.inert=home.inert.get(node);
   canvas.style.top=canvas.style.height=canvas.style.clipPath=canvas.style.maskImage='';
   engine.restore(home);document.getElementById('tour').focus({preventScroll:true});
 }
 function close(){
   if(!active||returning)return;
   if(launching){finish();return}
   // Capture the last displayed pose, even halfway through entry or X-ray.
   const from=filmFrame;
   clearLook();
   if(!from||from.unfold<.005){finish();return}
   const t=from.time,arc=Math.abs(turn(from.pose,home.pose));
   const speed=live?[11*min(1,t/1.6),11,9,9,23+.9*(t-32),16,16-1.7*(t-48),0,0,0,0][from.id]:0;
   const duration=(1.3+.34*arc)*Math.sqrt(from.unfold);
   returning={start:now(),duration,from,speed};
   position=t;setPlaying(false);playback.disabled=true;mixBus?.mute(true);
   const bus=mixBus;mixBus=null;if(bus)setTimeout(()=>bus.stop(),175);
 }
 // PMREM capture and the first pass through the vehicle shaders can still
 // be queued on the GPU after render() returns. Do not advance the narration
 // until those commands complete. Poll without blocking input or the UI.
 function waitForFirstFrame(ticket){
   const gl=renderer.getContext(),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(!sync)return Promise.resolve();
   gl.flush();
   const deadline=now()+7;
   return new Promise(resolve=>{
     function check(){
       if(ticket===session&&now()<deadline&&gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED){
         requestAnimationFrame(check);return;
       }
       gl.deleteSync(sync);resolve();
     }
     requestAnimationFrame(check);
   });
 }
 function preparing(busy){
   launching=busy;
   document.getElementById('tourText').textContent=busy?'准备场景…':'自动讲解';
   document.getElementById('tour').setAttribute('aria-busy',String(busy));
 }
 function open(options){
   if(active)return;
   const ticket=++session;
   home=engine.capture();home.inert=new Map(ui.map(node=>[node,node.inert]));
   active=true;preparing(true);state=options;position=-offset;width=height=0;filmFrame=null;
   playback.disabled=false;root.removeAttribute('data-paused');
   try{
     try{ctx??=new AudioContext()}catch{}
     const sound=ctx?.resume().catch(()=>{});
     const voice=load(),opening=import('./first-light/comfort.mjs?v=comfortC1').then(()=>{
       light=globalThis.firstLight;
       return light.prepare();
     });
     const first=!rig;
     rig??=production(engine,lighting,beacon);rig.start();
     entry=2.14+Math.abs(turn(home.pose,shotPose(0,1,1)))*.47;
     for(const node of ui)node.inert=true;
     app.classList.add('guiding');root.hidden=false;el('back').focus({preventScroll:true});
     if(first){
       // Exercise the open-port materials before the macro shot. The same
       // task restores the real starting pose before the canvas is presented.
       size();
       const box=renderer.getScissor(new T.Vector4()),scissor=renderer.getScissorTest();
       renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
       try{
         for(const at of [60,24.8])rig.draw(at,state,width,height,shotPose(at,width,height),1,0);
       }
       finally{renderer.setScissor(box);renderer.setScissorTest(scissor)}
     }
     size();
     draw(0,controlPose(home,viewport,width,height),0,0,0);
     const ready=Promise.all([sound,voice]);
     const audioReady=Promise.race([ready,new Promise(resolve=>setTimeout(resolve,7000))]);
     Promise.all([opening,audioReady,waitForFirstFrame(ticket)]).then(()=>ticket===session?enterFromStudio(ticket):undefined).then(()=>{
       if(ticket!==session||returning)return;
       show(position);
       preparing(false);
       if(!document.hidden)play();
       else stop();
       if(!pcm||ctx?.state!=='running'){
         root.dataset.silent='true';
         ready.then(()=>{
           if(ticket!==session||returning||!pcm||ctx?.state!=='running')return;
           if(live)current();else delete root.dataset.silent;
         });
       }else delete root.dataset.silent;
     }).catch(err=>{
       if(ticket!==session)return;
       console.error(err);finish();
     });
   }catch(err){console.error(err);finish()}
 }
 function tick(){
   if(!active||launching)return;
   if(returning){
     const {from,start,duration,speed}=returning;
     const u=min(1,(now()-start)/duration);
     if(u>=1){finish();return}
     size();
     const q=bridge(from.pose,controlPose(home,viewport,width,height),u);
     const extra=speed*duration*(1-(1-u)**4)/4;
     draw(from.time,q,from.amount*(1-smooth(.06,.91,u)),from.unfold*(1-smooth(.39,1,u)),from.caption*(1-smooth(0,.25,u)),extra);
   }else if(look){
     inspectFrame();
   }else if(live){
     const t=current();
     if(t>=length){finish();return}
     show(t);
   }else if(width!==stage.clientWidth||height!==stage.clientHeight)show(position);
 }
 function toggle(){
   if(!active||launching||returning||contacts.size)return;
   if(look)rejoin();
   else if(live)stop();
   else play();
 }
 playback.onclick=toggle;
 el('back').onclick=close;
 el('mute').onclick=()=>{
   activity();
   muted=!muted;mixBus?.mute(muted);
   if(inOpening&&!live)openingTitles(position,position+offset);
   el('mute').innerHTML=icon(muted?'quiet':'sound');
   el('mute').setAttribute('aria-label',muted?'打开声音':'静音');
 };
 root.addEventListener('click',e=>e.stopPropagation());
 const onScene=e=>active&&!launching&&!returning&&e.target===stage;
 const distance=([a,b])=>max(1,Math.hypot(a.x-b.x,a.y-b.y));
 stage.addEventListener('pointerdown',e=>{
   if(!onScene(e)||e.button>2||contacts.size>=2)return;
   if(!contacts.size)moved=false;
   stage.setPointerCapture(e.pointerId);
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey});
   if(contacts.size===2){moved=true;inspect()}
   activity();
 });
 stage.addEventListener('pointermove',e=>{
   if(!active||returning)return;
   const p=contacts.get(e.pointerId);
   if(!p){if(look&&(e.movementX||e.movementY))activity();return}
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(!moved&&Math.hypot(dx,dy)<4)return;
   moved=true;stage.classList.add('dragging');
   const pinch=contacts.size===2,before=pinch?distance([...contacts.values()]):0;
   p.x=e.clientX;p.y=e.clientY;
   if(pinch)changeView(dx/2,dy/2,true,Math.log(before/distance([...contacts.values()])));
   else changeView(dx,dy,p.pan||e.shiftKey);
 });
 function release(e){
   if(!contacts.delete(e.pointerId))return;
   if(!contacts.size)stage.classList.remove('dragging');
   activity();
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release);
 stage.addEventListener('wheel',e=>{
   if(!onScene(e))return;
   e.preventDefault();
   if(contacts.size)moved=true;
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
   changeView(0,0,false,clamp(delta,-220,220)*(e.ctrlKey?.009:.0016));
 },{passive:false});
 stage.addEventListener('contextmenu',e=>{if(onScene(e))e.preventDefault()});
 stage.addEventListener('click',e=>{if(onScene(e)&&!moved)toggle()});
 document.addEventListener('keydown',e=>{
   if(!active)return;
   if(e.key==='Escape')close();
   else if(e.code==='Space')toggle();
   else if(e.key==='ArrowLeft')seek(current()-5);
   else if(e.key==='ArrowRight')seek(current()+5);
   else return;
   e.preventDefault();e.stopImmediatePropagation();
 },true);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&active&&live)stop();
   if(!document.hidden)activity();
 });
 window.addEventListener('pagehide',finish);
 return {open,close,tick,seek:t=>seek(t-offset),toggle,get active(){return active},
   info:()=>({...filmFrame,wheels:engine.model.userData.wheelCheck?.(),active,playing:live,muted,voiceSeconds:pcm?.duration,voice:!!pcm,version:cut,duration:length+offset,inOpening,time:current()+offset,returning:!!returning,
     inspecting:!!look,rejoining:!!joining,idleRemaining:look?.resume&&!contacts.size?max(0,look.deadline-now()):null})};
}
