import * as T from './vendor.mjs?v=r13a';
import {RoundedBoxGeometry} from './vendor.mjs?v=r13a';
import {makeRoad} from './guidance.mjs?v=r13a';
const V=T.Vector3;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const defaults=Object.freeze({hvac:true,tempL:21,tempR:23,fan:4,airDir:0,
 focusX:0,focusY:0,surround:65,assistMode:2,gap:2,setSpeed:80,hue13:'#46cfff',intensity:75,ambientOn:true,pulse:false});
const modes=['climate','sound','ambient','assist'];
const layers=['cut','air','audio','ambient','road'];
const ease=(a,b,x)=>smooth((x-a)/(b-a));
function weights(view){
 return [modes.slice(0,3).includes(view)?1:0,...modes.map(k=>+(k===view))];
}
// Surface projection onto the sloped central display. Only redraw when a
// setpoint changes; temperature and speed are the same inputs as the vents.
function dashDisplay(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=320;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 let last;
 function draw(s){
   const id=[s.tempL,s.tempR,s.fan,s.hvac].join('/');
   if(last===id)return;
   last=id;
   const bg=ctx.createLinearGradient(0,316,62,0);
   bg.addColorStop(0,'#0c1c2c');bg.addColorStop(.64,'#2c4054');bg.addColorStop(1,'#475b71');
   ctx.fillStyle=bg;ctx.fillRect(0,0,512,320);
   if(s.hvac){
     const left=s.tempL,right=s.tempR;
     for(const [v,x] of [[left,135],[right,377]]){
       ctx.textAlign='center';ctx.fillStyle='#effbff';ctx.font='500 65px "Segoe UI",sans-serif';
       ctx.fillText(v.toFixed(1)+'°',x,164);
       ctx.fillStyle=v>23?'#ffb87b':'#7cdaff';ctx.fillRect(x-70,191,140,5);
     }
     for(let k=0;k<7;k++){ctx.fillStyle=k<s.fan?'#e2f7ff':'#587389';ctx.fillRect(191+19*k,244,15,7)}
   }
   texture.needsUpdate=true;
 }
 draw(defaults);
 return {texture,draw};
}
function cabinMaterials(model,u){
 const seen=new Set();
 model.traverse(o=>{
   if(!o.isMesh||!o.geometry.attributes.bakedAccess)return;
   const m=o.material,n=m.name,seat=n==='Seats',inside=seat||n==='Cabin'||n==='Dash';
   if(seen.has(m))return;
   seen.add(m);
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>key+'-section13-'+n;
   m.onBeforeCompile=function(s,r){
     compile.call(this,s,r);
     Object.assign(s.uniforms,u);
     s.vertexShader='varying vec3 pos13;\n'+s.vertexShader.replace('#include <project_vertex>','pos13=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
     const section=`
       vec3 p13=pos13-vec3(0.,0.,ride13);
       ${['Rim','Rotor','Insert','Tire1Mtl','Caliper','HubMark'].includes(n)?'':'if(xray13>0.&&p13.z>1.48*(1.-xray13))discard;'}
       ${inside?'if(dashView13>.001 && p13.x < mix(-1.45,-.48,dashView13)) discard;':''}
       ${inside?`if(dashView13>.001){
         float envelope13=mix(-1.45,p13.z<.615?.356:.139,dashView13);
         if(p13.x<envelope13&&abs(p13.y)>.119&&abs(p13.y)<.621)discard;
       }`:''}
       ${seat?'if(dashView13>.5&&abs(p13.y)<.623)discard;':''}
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
       // Light scattered onto the dash and floor by each temperature zone.
       float warmth13=smoothstep(21.,27.,p13.y>0.?jet13.x:jet13.y);
       vec3 tint13=mix(vec3(.01,.34,.83),vec3(1.,.224,.037),warmth13);
       outgoingLight+=tint13*abs(jet13.x)*.008*exp(-length(vec3(p13.x-.48,abs(p13.y)-.38,p13.z-.85))*6.);
       if(dashView13>0.){
         vec3 wn13=inverseTransformDirection(normal,viewMatrix);
         float sky13=.5+.5*dot(wn13,normalize(vec3(-.46,.46,.91)));
         float sideLight13=pow(1.-clamp(normal.z,.0,1.),3.);
         float deck13=smoothstep(.38,.94,p13.z);
         vec3 frost13=mix(vec3(.097,.16,.228),vec3(.60,.746,.90),mix(sky13,deck13,.27));
         float ambient13=.24+.76*smoothstep(.04,.82,localAccess);
         float into13=smoothstep(-.5,.34,p13.x);
         frost13*=ambient13*(.28+.46*deck13)*(.056+.944*into13);
         frost13*=.6+.4*pow(clamp(dot(diffuseColor.rgb,vec3(.39,.44,.17))*3.,0.,1.),.4);
         frost13+=vec3(.22,.264,.29)*sideLight13*into13;
         // The panel leans outward by 58 mm over a 215 mm rise.
         vec2 uv13=vec2(.5-p13.y/.323,(p13.z-.756)/.207);
         if(abs(p13.x-.526-.272*(p13.z-.755))<.026&&abs(p13.y)<.172&&p13.z>.745&&p13.z<.98){
           vec2 uvEdge13=abs(uv13-.5);
           frost13=max(uvEdge13.x,uvEdge13.y)<.5?texture2D(panel13map,uv13).rgb:vec3(.029,.052,.083);
         }
         outgoingLight=mix(outgoingLight,frost13,dashView13);
       }
       vec2 side13=vec2(abs(p13.y),p13.x);
       float panel13=abs(side13.x-.703);
       float dash13=abs(p13.x-.597);
       float edge13=min(length(vec2(panel13*1.4,p13.z-.835)),length(vec2(dash13,p13.z-.875)));
       float pool13=length(vec3(1.2*(p13.x-.26),side13.x-.37,p13.z-.35));
       outgoingLight+=glow13*(.38*exp(-edge13*9.)+.22*exp(-pool13*4.5));
     `;
     const shade=inside?light:`
       if(cut13>0.) outgoingLight+=cut13*exp(-abs(p13.z-level13)*365.)*vec3(.22,.52,.66);
     `;
     const glass=n==='RearGlass'?`
       if(rear13>0.){
         float lane13=(p13.x+1.84)*17.;
         float heater13=1.-smoothstep(.012,.044+fwidth(lane13),abs(fract(lane13)-.5));
         float edge13=smoothstep(-1.81,-1.714,p13.x)*(1.-smoothstep(.475,.558,abs(p13.y)))*(1.-smoothstep(-1.067,-.96,p13.x));
         float pulse13=.5+.5*cos(abs(p13.y)*8.+time13*2.5);
         outgoingLight+=vec3(1.,.275,.045)*rear13*edge13*(.13+.72*heater13)*(.4+.6*pulse13);
       }
     `:'';
     s.fragmentShader=(inside?'uniform sampler2D panel13map;':'')+'varying vec3 pos13;uniform float xray13,cut13,ride13,dashView13,rear13,time13;uniform vec2 jet13;uniform vec3 glow13;\n'+
       s.fragmentShader.replace('#include <opaque_fragment>',section+shade+glass+'\n#include <opaque_fragment>');
   }
 });
}
function thread(parent,points,color,radius,segments=32){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),segments,radius,6,false);
 const m=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const o=new T.Mesh(g,m);o.renderOrder=9;parent.add(o);return o;
}
// Each vent is a set of curved, feathered stream sheets. Position and
// colour change continuously, independently of the elapsed wind distance.
// A light-transmitting buck behind the real cockpit. Curved reveals close
// the cut A-pillars and a continuous cove joins the footwell to the firewall.
function surround(parent,u){
 const batch=new T.Group();parent.add(batch);
 function sheet(name,cols,rows,point,shade){
   const g=new T.BufferGeometry(),pos=[],uv=[],ix=[];
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const x=i/cols,y=j/rows,k=pos.length/3;
     pos.push(...point(x,y));uv.push(x,y);
     if(i*j)ix.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
   const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`varying vec2 f; varying vec3 p; void main(){
      f=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`uniform float dashView13,feet13;uniform vec2 jet13;
    varying vec2 f;varying vec3 p;void main(){
      float a=smoothstep(.54,.995,dashView13);
      vec3 c=vec3(0.);
      ${shade}
      gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
    }`});
   const mesh=new T.Mesh(g,m);mesh.name=name;mesh.renderOrder=1;batch.add(mesh);
 }
 const glass=(x,y)=>[.88-.686*y-.112*x*x,(.702-.258*y)*x,.85+.52*y+.024*(1-x*x)];
 sheet('Sky reflection',40,18,(x,y)=>glass(x*2-1,y),`
    float h=f.y+.08*p.y;
    c=mix(vec3(.23,.41,.636),vec3(.052,.091,.153),smoothstep(.14,1.,h));
    c+=.064*exp(-pow(10.*abs(h-.32),2.));
    c*=.78+.22*smoothstep(0.,.25,1.-abs(f.x*2.-1.));
    a*=smoothstep(0.,.115,f.y)*(1.-smoothstep(.67,1.,f.y));
 `);
 for(const side of [-1,1]){
   sheet('Pillar',10,24,(x,y)=>{
     const [l,w,h]=glass(side,y);
     return [l-.046-.044*Math.sin(Math.PI*x),w+side*(x-.39)*(.088-.017*y),h-.006];
   },`
    float v=.19+.34*sin(f.x*3.14)+.19*cos(f.x*4.5);
    c=vec3(.65,.776,.92)*v*(.59+.41*f.y);
    a*=smoothstep(0.,.18,f.y)*(1.-smoothstep(.67,1.,f.y));
   `);
 }
 sheet('Footwell',10,28,(x,y)=>{
   const a=y*1.57;
   return [-.87+1.55*Math.sin(a),1.466*(x-.5),.235+.57*(1-Math.cos(a))**3];
 },`
    float y=abs(p.y);
    float w=exp(-pow(6.2*abs(y-.386),2.));
    vec3 tint=mix(vec3(.01,.42,1.),vec3(1.,.3,.055),smoothstep(20.,27.,p.y>0.?jet13.x:jet13.y));
    c=vec3(.105,.164,.241)*(.36+w*.64)*(.7+.3*sin(f.y*4.5))*(1.-.42*smoothstep(.6,.88,f.y));
    c+=tint*feet13*w*exp(-abs(p.x-.16)*4.)*.39;
    a*=smoothstep(0.,.18,f.y);
 `);
 // Fade the lower edge of the section into the stage, independently of
 // the projection offset used for the floating controls.
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:false,uniforms:u,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform float dashView13;varying vec2 v;
   void main(){
     float a=(1.-smoothstep(.15,.377,v.y))*smoothstep(.28,.95,dashView13);
     gl_FragColor=vec4(.047,.084,.141,a);
   }`
 }));
 veil.frustumCulled=false;veil.renderOrder=18;batch.add(veil);
 return batch;
}
function airflow(parent){
 const vents=[],steps=44;
 const cold=new T.Color(0x1496ff),neutral=new T.Color(0xa1e7ff),hot=new T.Color(0xff611a);
 for(const side of [1,-1])for(const lane of [-1,1]){
   const g=new T.BufferGeometry(),pos=[],idx=[];
   for(let layer=0;layer<3;layer++){
     const base=pos.length/3;
     for(let i=0;i<=steps;i++){
       for(const edge of [-1,1]){pos.push(i/steps,edge,layer-1)}
       if(i){const k=base+2*i;idx.push(k-2,k-1,k,k,k-1,k+1)}
     }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setIndex(idx);
   const u={side:{value:side},lane:{value:lane},travel:{value:0},strength:{value:0},spread:{value:0},down:{value:0},up:{value:0},fan:{value:0},tint:{value:cold.clone()}};
   const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
     vertexShader:`
      uniform float side,lane,travel,spread,up,down,fan;
      varying vec3 stream;
      void main(){
        float t=position.x,layer=position.z;
        float phase=side*2.3+lane*4.5+layer*2.9;
        float d=t*(.79+.205*fan);
        float bend=d*d*(2.-d);
        float width=.064+.05*t+.012*layer;
        float shift=mix(.103,.048,d)+spread*(.017+.128*sin(d*2.18));
        float y=side*(.377+lane*shift);
        float sweep=.009*sin(phase+travel*1.7-6.*t)*bend;
        vec3 p=vec3(.54-1.045*d,y,.877+.105*sin(3.32*d)-.062*bend);
        p=mix(p,vec3(.48-.42*d,side*(.36+.087*lane),.686-.33*(1.-pow(1.-d,3.))),down);
        p=mix(p,vec3(.703-.476*d,side*(.29+.131*lane)*(1.-.208*d),.936+.357*d+.027*sin(3.14*d)),up);
        p.y+=position.y*(width+up*.069)+sweep;
        p.z+=layer*(.009+.068*d)+sweep+0.012*sin(3.14*d);
        stream=vec3(t,position.y,phase);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
     fragmentShader:`
      uniform vec3 tint;
      uniform float travel,strength,fan;
      varying vec3 stream;
      void main(){
        float t=stream.x,y=stream.y,z=stream.z;
        float edge=1.-smoothstep(.36,1.,abs(y));
        float v=y+.053*sin(6.3*t-travel*2.7+z)*t+.017*sin(13.*t+z);
        float r=v*5.45+z;
        float laneId=floor(r);
        float seed=fract(sin(laneId*4.4+z)*437.58);
        float ray=abs(fract(r)-.5);
        float line=1.-smoothstep(.01,.064+fwidth(r)*.62,ray);
        float speed=.75+.48*seed;
        float trail=fract(t*4.18-travel*speed*1.88+seed*9.);
        float glint=smoothstep(.43,.925,trail)*(1.-smoothstep(.925,.997,trail));
        float wave=.5+.5*cos(10.*t-travel*6.28+v*1.2+z*.28);
        float k=edge*smoothstep(0.,.039,t)*(1.-smoothstep(.33,1.,t));
        float mist=.081+.045*wave+.031*pow(.5+.5*cos(13.*v+z),2.);
        float core=line*(.033+.715*glint)*(.48+seed*.58);
        gl_FragColor=vec4(mix(tint,vec3(1.),min(.68,1.23*core)),strength*k*(mist+core));
        #include <colorspace_fragment>
      }`});
   const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=10;parent.add(mesh);
   vents.push({mesh,u,side});
 }
 let distance=0;
 const hue=new T.Color(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 return (s,t,weight,state,dt,movie)=>{
   const [power,spread,down,up,rear,fan,left,right]=state;
   const k=power*smooth(weight)*(1-rear);
   if(movie)distance=t*(.35+fan*.89);
   else if(!reduced.matches)distance+=dt*(.35+fan*.89);
   for(const {u,side,mesh} of vents){
     mesh.visible=k>.001;
     if(!mesh.visible)continue;
     const temp=side>0?left:right;
     hue.copy(cold).lerp(neutral,smooth((temp-17)/6)).lerp(hot,smooth((temp-22)/5));
     u.tint.value.copy(hue);u.strength.value=k*(.285+.432*fan);
     u.fan.value=fan;u.travel.value=distance;
     u.down.value=down;u.up.value=up;u.spread.value=spread;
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
// The windscreen and the intact body occupy the same projection. Blend the
// two complete views in premultiplied display space, never a half-cut roof.
function makeDissolve(){
 const screen=new T.Scene(),pixels=new T.Vector2();
 const uniform={outside:{value:null},inside:{value:null},amount:{value:0}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,uniforms:uniform,
   vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 p;
     uniform sampler2D outside,inside;uniform float amount;
     void main(){
       float crest=.44*(1.-p.y);
       float f=smoothstep(crest,crest+.56,amount);
       gl_FragColor=mix(texture2D(outside,p),texture2D(inside,p),f);
     }`
 }));
 quad.frustumCulled=false;screen.add(quad);
 function grab(r,slot){
   const {x:w,y:h}=pixels;
   if(!slot.value||slot.value.image.width!==w||slot.value.image.height!==h){
     slot.value?.dispose();slot.value=new T.FramebufferTexture(w,h);
     slot.value.minFilter=slot.value.magFilter=T.LinearFilter;
   }
   r.copyFramebufferToTexture(slot.value);
 }
 return (r,cam,amount,draw)=>{
   r.getDrawingBufferSize(pixels);
   draw(0);grab(r,uniform.outside);
   draw(1);grab(r,uniform.inside);
   uniform.amount.value=amount;
   r.render(screen,cam);
 };
}

export function experience(scene,model,mechanics){
 const display=dashDisplay();
 const u={panel13map:{value:display.texture},xray13:{value:0},cut13:{value:0},dashView13:{value:0},feet13:{value:0},rear13:{value:0},jet13:{value:new T.Vector2()},ride13:{value:0},time13:{value:0},glow13:{value:new T.Color(0)}};
 cabinMaterials(model,u);
 const cabin=new T.Group();scene.add(cabin);
 const stage=surround(cabin,u);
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
 let sectionTime=1080,changed=false;
 let manual={...defaults},view='',start=0,from=weights(''),goal=weights(''),current=from.slice(),report={};
 const color=new T.Color();
 const control=s=>[+s.hvac,+(s.airDir===3),+(s.airDir===1),+(s.airDir===2),+(s.airDir===4),s.fan/7,s.tempL,s.tempR];
 let last=0,state=control(defaults),rearTime=0,blend=0,selectLayer;
 const dissolve=makeDissolve();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function apply(w,s,t,movie=false){
   const [section,flow,sound,ambient,guide]=w;
   const dt=clamp(t-last);last=t;
   const target=control(s);
   if(movie)target[1]=ease(11.56,12.82,t);
   const f=movie||reduced.matches?1:1-Math.exp(-dt*6.1);
   for(let j=0;j<state.length;j++)state[j]+=(target[j]-state[j])*f;
   rearTime=f===1?target[4]:clamp(rearTime+(target[4]?1:-1)*dt/.69);
   state[4]=smooth(rearTime);
   const [power,spread,down,up,rear,fan,left,right]=state;
   const coverage=flow*(1-rear);
   const cut=clamp(section-rear*flow);
   // Preserve audio and ambient cutaways when crossing from another cabin tab.
   const outer=clamp((section-flow)/Math.max(.0001,1-coverage));
   const amp=(s.ambientOn?s.intensity*.01:0)*(s.pulse?.70+.30*Math.sin(t*1.8):1);
   color.set(s.hue13);
   blend=ease(.07,.93,coverage);
   let step=dt;
   function layer(front){
     const cut=front||outer;
     if(front>.01)display.draw(s);
     stage.visible=front>.54;u.feet13.value=down*power;
     u.dashView13.value=front;
     u.rear13.value=power*rear*flow;
     u.jet13.value.set(left,right).multiplyScalar(power*front);
     const lift=body.position.z-base;
     cabin.position.z=lift;cabin.visible=cut>.001;
     halo.visible=cut>.001&&front<.62;
     if(halo.visible)for(const o of halo.children){
       const mz=o.userData.lift?lift:0;
       if(o.userData.lastLift!==mz){o.userData.lastLift=mz;o.matrix.elements[14]=mz+model.position.z;o.matrixWorldNeedsUpdate=true}
     }
     for(const [obj,strength] of shadows)obj.material.opacity=strength*(1-.82*cut);
     const reveal=ease(.49,.94,cut);
     framing.visible=reveal>0;
     framing.children[2].visible=front<.52;
     framing.children[0].scale.x=1.-.36*front;
     framing.children[0].position.x=-.229+.181*front;
     for(const i of [3,4]){
       framing.children[i].scale.x=1.-.42*front;
       framing.children[i].position.x=-.216+.32*front;
     }
     backing.color.setRGB(.004+.002*front,.009+.004*front,.016+.009*front);
     framing.scale.z=Math.max(.001,reveal);
     framing.position.z=.21*(1-reveal);
     u.cut13.value=cut;u.time13.value=reduced.matches?0:t;u.ride13.value=lift;
     u.glow13.value.copy(color).multiplyScalar(amp*(.11+.15*cut+.74*ambient));
     led(t,color,amp*(.36+.39*cut+.25*ambient)*(1-front));
     air(s,t,front,state,step,movie);step=0;
     audio(s,t,front?0:sound);
   }
   selectLayer=blend>0&&blend<1?layer:null;
   if(!selectLayer)layer(blend);
   road(s,t,guide);
   report={cut,flow,spread,down,up,rear,power,sound,ambient,guide,amp,hue:s.hue13,fan:s.fan,dir:s.airDir,hvac:s.hvac,left:s.tempL,right:s.tempR,
     focus:[s.focusX,s.focusY],gap:s.gap,assistMode:s.assistMode,speed:s.setSpeed,clock:t};
 }
 function render(renderer,cam,background){
   function draw(front){
     if(selectLayer)selectLayer(front);
     if(background){renderer.autoClear=true;background(front)}
     renderer.render(scene,cam);
   }
   if(selectLayer)dissolve(renderer,cam,blend,draw);
   else draw(blend);
 }
 function set(mode,s){
   manual={...defaults,...s};
   if(mode!==view){
     from=current.slice();goal=weights(mode);view=mode;start=performance.now();
     changed=true;sectionTime=1080;
   }
 }
 // Let the exterior orbit clear the side of the car before the roof opens.
 // On exit restore the body early, including when a move is interrupted.
 function follow(duration,instant){
   if(!changed)return;
   changed=false;
   if(instant||reduced.matches){sectionTime=1;start-=10;return}
   if(view==='climate'&&from[0]<.01){
     sectionTime=Math.min(990,duration*690);
     start+=Math.max(0,duration*950-sectionTime);
   }else if(from[1]>.01&&goal[0]===0)sectionTime=Math.min(770,duration*640);
 }
 function tick(now){
   const k=reduced.matches?1:smooth((now-start)/sectionTime);
   current=goal.map((n,i)=>from[i]+(n-from[i])*k);
   apply(current,manual,now*.001);
   return k<1||current.some(x=>x>.001)||manual.pulse&&manual.ambientOn;
 }
 function movie(t,amount){
   // Scripted values never pass through the user preference writer.
   const airIn=+(t>=8&&t<16);
   const sound=ease(15.94,16.7,t)*(1-ease(19.65,20.55,t));
   const accent=ease(19.33,20.64,t)*(1-ease(23.16,24,t));
   const cut=+(t>=8)*(1-ease(23.12,24,t));
   const guide=ease(31.92,32.85,t)*(1-ease(39.2,40,t));
   const slide=ease(16.83,19.06,t);
   const cue={...defaults,tempL:19,tempR:26,fan:5,focusX:-67*slide,focusY:-45*slide,
     gap:1+2*ease(36.25,38.5,t),setSpeed:55,intensity:16+84*accent,hue13:'#ab77ff'};
   const w=[cut,airIn,sound,accent,guide].map((v,i)=>current[i]*(1-amount)+v*amount);
   const s=amount<.5?manual:cue;
   apply(w,s,t,true);
 }
 return {set,follow,tick,movie,render,scan:v=>{u.xray13.value=v},lightGain:()=>1-Math.max(report.cut||0,report.flow||0,report.guide||0),info:()=>({...report,view})};
}
