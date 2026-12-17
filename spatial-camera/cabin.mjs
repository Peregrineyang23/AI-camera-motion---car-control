import * as T from './vendor.mjs?v=r13a';
import {RoundedBoxGeometry} from './vendor.mjs?v=r13a';
import {makeRoad} from './guidance.mjs?v=r13a';
const V=T.Vector3;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const defaults=Object.freeze({hvac:true,tempL:21,tempR:23,fan:4,airDir:0,thermalL:0,thermalR:0,
 focusX:0,focusY:0,surround:65,assistMode:2,gap:2,setSpeed:80,hue13:'#46cfff',intensity:75,ambientOn:true,pulse:false});
const modes=['climate','seat','sound','ambient','assist'];
const layers=['cut','air','seat','audio','ambient','road'];
const ease=(a,b,x)=>smooth((x-a)/(b-a));
function weights(view){
 return [modes.slice(0,4).includes(view)?1:0,...modes.map(k=>+(k===view))];
}
// A moving section plane removes the roof structure, without hiding the whole vehicle.
// Seat and trim heat maps are evaluated after skin/seat movement in vehicle metres.
function cabinMaterials(model,u){
 const seen=new Set();
 model.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.bakedAccess)return;
   const m=o.material,n=m.name,seat=n==='Seats',inside=seat||n==='Cabin'||n==='Dash';
   const heated=!!o.geometry.attributes.seatJoint13;
   if(seen.has(m))return;
   seen.add(m);
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>key+'-section13-'+n;
   m.onBeforeCompile=function(s,r){
     compile.call(this,s,r);
     Object.assign(s.uniforms,u);
     if(heated){
       s.vertexShader='attribute float seatJoint13;varying float joint13;\n'+s.vertexShader.replace('#include <project_vertex>','joint13=seatJoint13;\n#include <project_vertex>');
       s.fragmentShader='varying float joint13;\n'+s.fragmentShader;
     }
     s.vertexShader='varying vec3 pos13;\n'+s.vertexShader.replace('#include <project_vertex>','pos13=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
     const section=`
       vec3 p13=pos13-vec3(0.,0.,ride13);
       ${['Rim','Rotor','Insert','Tire1Mtl','Caliper','HubMark'].includes(n)?'':'if(xray13>0.&&p13.z>1.48*(1.-xray13))discard;'}
       float level13=mix(1.61,SECTION_LIMIT,cut13);
       if(cut13>.001&&p13.z>level13) discard;
       ${inside?'if(cut13>.58&&(p13.x< -1.32||p13.x>.843||abs(p13.y)>.765||p13.z<.23))discard; if(cut13>.58&&abs(p13.y)>.61&&p13.z>.914)discard;':''}
     `.replace('SECTION_LIMIT',seat?'1.52':inside?'1.128':'-.12');
     const light=`
       if(cut13>0.){
         // Bounced light lifts the dark leather while retaining the baked creases.
         float silk13=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
         float key13=pow(max(.0,dot(normal,normalize(vec3(-.48,.64,.59)))),3.);
         float shade13=.7+.3*smoothstep(.32,.88,p13.z);
         vec3 fabric13=vec3(.008,.013,.021)+diffuseColor.rgb*.51;
         outgoingLight+=cut13*shade13*(fabric13*(.47+.53*max(0.,normal.z))+
           vec3(.075,.101,.14)*silk13+key13*vec3(.045,.05,.06));
       }
       vec2 side13=vec2(abs(p13.y),p13.x);
       float panel13=abs(side13.x-.703);
       float dash13=abs(p13.x-.597);
       float edge13=min(length(vec2(panel13*1.4,p13.z-.835)),length(vec2(dash13,p13.z-.875)));
       float pool13=length(vec3(1.2*(p13.x-.26),side13.x-.37,p13.z-.35));
       outgoingLight+=glow13*(.38*exp(-edge13*9.)+.22*exp(-pool13*4.5));
     `;
     const heat=`
       float front13=step(.5,joint13)*(1.-step(4.5,joint13));
       float sel13=sideSeat13==2.?step(4.5,joint13):front13*(sideSeat13==0.?step(0.,p13.y):step(p13.y,0.));
       float val13=p13.y>0.?tempSeat13.x:tempSeat13.y;
       float inlay13=1.-smoothstep(.135,.239,abs(abs(p13.y)-.36));
       float stripes13=(.74+.26*cos(44.*(p13.z+p13.x)-time13*4.))*(1.-smoothstep(.91,1.05,p13.z))*smoothstep(.385,.485,p13.z);
       vec3 warmth13=val13>0.?vec3(1.,.143,.018):vec3(.021,.45,1.);
       outgoingLight+=seat13*(sel13*vec3(.018,.052,.091)+front13*inlay13*abs(val13)*warmth13*stripes13*.25);
     `;
     const shade=inside?light+(heated?heat:''):`
       if(cut13>0.) outgoingLight+=cut13*exp(-abs(p13.z-level13)*365.)*vec3(.22,.52,.66);
     `;
     s.fragmentShader='varying vec3 pos13;uniform float xray13,cut13,ride13,sideSeat13,time13,seat13;uniform vec2 tempSeat13;uniform vec3 glow13;\n'+
       s.fragmentShader.replace('#include <opaque_fragment>',section+shade+'\n#include <opaque_fragment>');
   }
 });
}
function thread(parent,points,color,radius,segments=32){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),segments,radius,6,false);
 const m=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const o=new T.Mesh(g,m);o.renderOrder=9;parent.add(o);return o;
}
function airflow(parent){
 const ducts=[];
 for(const side of [-1,1])for(let mode=0;mode<3;mode++){
   const group=new T.Group();parent.add(group);
   const u={clock13:{value:0},wind13:{value:0},airTint13:{value:new T.Color()}};
   const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 tex;void main(){tex=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 tex;uniform vec3 airTint13;uniform float clock13,wind13;
      void main(){
        float pulse=pow(.5+.5*cos(tex.x*12.56-clock13),5.);
        float k=smoothstep(.0,.075,tex.x)*(1.-smoothstep(.66,1.,tex.x));
        gl_FragColor=vec4(airTint13*(1.+.52*pulse),wind13*k*(.32+.59*pulse));
        #include <colorspace_fragment>
      }`});
   for(let j=-4;j<=4;j++){
     const y=side*.361+j*.027;
     const route=[
       [[.56,y,.856],[.408,y,.92],[.178,y+.007*j,.951+.004*j],[-.04,y+.018*j,1.008+.014*j]],
       [[.54,y,.735],[.39,y,.612],[.304,y+.012*j,.454],[.11,y+.016*j,.455]],
       [[.66,y,.914],[.655,y,.99],[.533,y+.015*j,1.102],[.285,y+.026*j,1.235]]
     ][mode];
     const curve=new T.CatmullRomCurve3(route.map(a=>new V(...a)));
     const mesh=new T.Mesh(new T.TubeGeometry(curve,25,j%2?.004:.0085,6,false),m);
     mesh.renderOrder=10;group.add(mesh);
   }
   ducts.push({group,mode,side,u});
 }
 return (s,time,weight)=>{
   for(const {group,mode,side,u} of ducts){
     group.visible=s.hvac&&weight>.001&&mode===s.airDir;
     if(!group.visible)continue;
     const temp=side>0?s.tempL:s.tempR;
     u.airTint13.value.set(temp>=24?0xff894e:0x46dfff).lerp(new T.Color(0xfffdf3),Math.max(0,1-Math.abs(temp-23.5)/4)*.7);
     u.wind13.value=weight*(.48+.073*s.fan);
     u.clock13.value=time*(3.4+1.12*s.fan);
   }
 };
}
function accent(parent){
 const curves=[[[.46,.688,.871],[.594,.625,.88],[.623,.26,.889],[.623,0,.89],[.623,-.26,.889],[.594,-.625,.88],[.46,-.688,.871]]];
 for(const s of [-1,1]){
   curves.push([[.46,s*.688,.871],[.27,s*.699,.855],[.06,s*.709,.847],[-.23,s*.711,.855],[-.409,s*.702,.868]],
               [[-.449,s*.699,.867],[-.66,s*.689,.845],[-.91,s*.673,.859],[-1.04,s*.623,.89]]);
 }
 const strips=curves.flatMap(c=>[.005,.011,.022,.041].map((r,i)=>({o:thread(parent,c,0x46cfff,r),a:[1,.24,.085,.034][i]})));
 return (t,color,k)=>{
   for(const {o,a} of strips){
     o.visible=k>.001;o.material.color.copy(color).multiplyScalar(a===1?2.1:1);
     o.material.opacity=k*a;
   }
 }
}
function acoustics(parent){
 const waves=[],dots=[];
 for(const x of [.41,-.34,-.946])for(const s of [-1,1]){
   const center=new V(x,s*.657,.897);
   const emitter=new T.Mesh(new T.SphereGeometry(.022,14,9),new T.MeshBasicMaterial({color:0xc5f5ff,transparent:true,depthWrite:false}));
   emitter.position.copy(center);parent.add(emitter);dots.push(emitter);
   for(let i=0;i<3;i++){
     const arc=new T.Mesh(new T.TorusGeometry(1,.009,6,38,1.05),new T.MeshBasicMaterial({color:0x63cbff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
     arc.renderOrder=10;arc.position.copy(center);parent.add(arc);waves.push({arc,center,i});
   }
 }
 const point=new T.Group();parent.add(point);
 for(const [r,w] of [[.136,.004],[.099,.002]]){
   const ring=new T.Mesh(new T.TorusGeometry(r,w,8,48),new T.MeshBasicMaterial({color:0x9be8ff,transparent:true,depthTest:false,depthWrite:false}));ring.renderOrder=14;point.add(ring)
 }
 const target=new T.Mesh(new T.SphereGeometry(.031,14,9),new T.MeshBasicMaterial({color:0xf4feff,transparent:true,depthTest:false,depthWrite:false}));target.renderOrder=15;point.add(target);
 return (s,time,w)=>{
   point.position.set(-.28-s.focusY*.006,-s.focusX*.0055,1.11);
   point.children.forEach(o=>o.material.opacity=w);
   for(const o of dots)o.material.opacity=w;
   for(const {arc,center,i} of waves){
     const aim=point.position.clone().sub(center),phase=(time*(.42+.003*s.surround)+i/3)%1;
     arc.rotation.z=Math.atan2(aim.y,aim.x)-.525;
     arc.position.z=center.z+.174*phase;
     arc.scale.setScalar(.05+Math.min(.71,aim.length()*.76)*phase);
     arc.material.opacity=(.36+.006*s.surround)*Math.sin(Math.PI*phase)*w;
   }
 }
}
export function experience(scene,model,mechanics){
 const u={xray13:{value:0},cut13:{value:0},seat13:{value:0},tempSeat13:{value:new T.Vector2()},sideSeat13:{value:0},ride13:{value:0},time13:{value:0},glow13:{value:new T.Color(0)}};
 cabinMaterials(model,u);
 const cabin=new T.Group();scene.add(cabin);
 const air=airflow(cabin),led=accent(cabin),audio=acoustics(cabin),road=makeRoad(scene,model);
 // Keep the true door surfaces and wheel arches visible as a translucent outline.
 const framing=new T.Group();cabin.add(framing);
 const backing=new T.MeshStandardMaterial({color:0x09101a,roughness:.94,envMapIntensity:.06});
 function insert(w,d,h,r,x,y,z){
   const piece=new T.Mesh(new RoundedBoxGeometry(w,d,h,2,r),backing);
   piece.position.set(x,y,z);framing.add(piece);
 }
 insert(2.19,1.485,.105,.046,-.229,0,.22);
 insert(.105,1.415,.566,.048,.728,0,.547);
 insert(.074,1.48,.553,.033,-1.246,0,.542);
 for(const side of [-1,1])insert(2.03,.046,.48,.02,-.216,.738*side,.535);
 const halo=new T.Group();scene.add(halo);
 const outline=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{section13:u.cut13},
   vertexShader:`varying vec3 edgeNormal;varying vec3 side13;varying vec3 wp;
    void main(){
      vec4 mv=modelViewMatrix*vec4(position,1.);
      edgeNormal=normalMatrix*normal;side13=-mv.xyz;wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`varying vec3 edgeNormal;varying vec3 side13;varying vec3 wp;uniform float section13;
    void main(){
      vec3 n=normalize(edgeNormal);
      float edge=pow(1.-clamp(dot(normalize(side13),n),0.,1.),2.1);
      float plane=1.-smoothstep(.82,1.07,wp.z);
      float f=.48+.52*max(0.,dot(n,normalize(vec3(.6,.63,.1))));
      float a=(.158*f+edge*.49+.055*n.y)*smoothstep(.1,.9,section13)*plane;
      gl_FragColor=vec4(mix(vec3(.055,.13,.27),vec3(.34,.66,.91),edge),a);
      #include <colorspace_fragment>
    }`
 });
 model.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material;
   if(!m.isMeshPhysicalMaterial&&!['Tire1Mtl','Rim','Cover','RedCover','MirrorGlass'].includes(m.name))return;
   const surface=new T.Mesh(o.geometry,outline);surface.renderOrder=3;
   surface.matrixAutoUpdate=false;surface.matrix.copy(o.matrixWorld);
   if(m.name!=='Tire1Mtl'&&m.name!=='Rim')surface.userData.lift=true;
   halo.add(surface);
 });
 const shadows=scene.children.filter(o=>o.isMesh&&o.material.isMeshBasicMaterial&&o.material.map&&o.geometry.type==='PlaneGeometry').map(o=>[o,o.material.opacity]);
 const body=model.getObjectByName('body'),base=body.position.z;
 let manual={...defaults},view='',start=0,from=weights(''),goal=weights(''),current=from.slice(),report={};
 const color=new T.Color();
 function apply(w,s,t){
   const [cut,flow,heat,sound,ambient,guide]=w;
   const lift=body.position.z-base;
   cabin.position.z=lift;cabin.visible=cut>.001;
   halo.visible=cut>.001;
   if(halo.visible)for(const o of halo.children){
     const mz=o.userData.lift?lift:0;
     if(o.userData.lastLift!==mz){o.userData.lastLift=mz;o.matrix.elements[14]=mz+model.position.z;o.matrixWorldNeedsUpdate=true}
   }
   for(const [obj,strength] of shadows)obj.material.opacity=strength*(1-.82*cut);
   const reveal=ease(.49,.94,cut);
   framing.visible=reveal>0;framing.scale.z=Math.max(.001,reveal);
   framing.position.z=.21*(1-reveal);
   u.cut13.value=cut;u.time13.value=t;u.ride13.value=lift;
   u.seat13.value=heat;u.sideSeat13.value=s.seatSide??0;
   u.tempSeat13.value.set(s.thermalL,s.thermalR);
   const amp=(s.ambientOn?s.intensity*.01:0)*(s.pulse?.70+.30*Math.sin(t*1.8):1);
   color.set(s.hue13);
   u.glow13.value.copy(color).multiplyScalar(amp*(.11+.15*cut+.74*ambient));
   led(t,color,amp*(.36+.39*cut+.25*ambient));
   air(s,t,flow);audio(s,t,sound);
   road(s,t,guide);
   report={cut,flow,heat,sound,ambient,guide,amp,hue:s.hue13,fan:s.fan,dir:s.airDir,hvac:s.hvac,left:s.tempL,right:s.tempR,
     focus:[s.focusX,s.focusY],seat:[s.thermalL,s.thermalR],gap:s.gap,assistMode:s.assistMode,speed:s.setSpeed,clock:t};
 }
 function set(mode,s){
   manual={...defaults,...s};
   if(mode!==view){from=current.slice();goal=weights(mode);view=mode;start=performance.now()}
 }
 function tick(now){
   const k=smooth((now-start)/900);
   current=goal.map((n,i)=>from[i]+(n-from[i])*k);
   apply(current,manual,now*.001);
   return k<1||current.some(x=>x>.001)||manual.pulse&&manual.ambientOn;
 }
 function movie(t,amount){
   // Scripted values never pass through the user preference writer.
   const airIn=ease(7.98,8.82,t)*(1-ease(14.97,15.96,t));
   const heat=ease(11.46,12.68,t)*(1-ease(15.2,16,t));
   const sound=ease(15.94,16.7,t)*(1-ease(19.65,20.55,t));
   const accent=ease(19.33,20.64,t)*(1-ease(23.16,24,t));
   const cut=ease(8,8.92,t)*(1-ease(23.12,24,t));
   const guide=ease(31.92,32.85,t)*(1-ease(39.2,40,t));
   const slide=ease(16.83,19.06,t);
   const cue={...defaults,tempL:19,tempR:26,fan:5,thermalL:heat*3,focusX:-67*slide,focusY:-45*slide,
     gap:1+2*ease(36.25,38.5,t),setSpeed:55,intensity:16+84*accent,hue13:'#ab77ff'};
   const w=[cut,airIn,heat,sound,accent,guide].map((v,i)=>current[i]*(1-amount)+v*amount);
   const s=amount<.5?manual:cue;
   apply(w,s,t);
 }
 return {set,tick,movie,scan:v=>{u.xray13.value=v},lightGain:()=>1-Math.max(report.cut||0,report.guide||0),info:()=>({...report,view})};
}
