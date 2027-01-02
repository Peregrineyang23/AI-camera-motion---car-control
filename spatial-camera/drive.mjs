import*as e from"./vendor.mjs?v=trailsB50cc88";const $=`
attribute vec4 course; // lane, side, seed, layer
uniform float seconds, travel, gain, recovery, beat, recirculation, growth, swirl;
uniform int mode;
varying vec2 coord;
varying vec3 tint;
varying float opacity, speck;
const float tau=6.2831853;
vec3 path(float u,float lane,float side,float layer,float seed){
  float x=5.4-11.8*u;
  float y=1.045+1.45*lane*lane;
  float z=.018;
  if(mode==0){
    // Two rolling swells, with a higher secondary wave beyond the roofline.
    float swell=sin(1.12*x+seconds*.96+lane*1.32+side*.61);
    float wave=cos(.78*x+seconds*.67+side*1.89);
    y+=.21*swell+.14*wave;
    z+=.048+.05*swell+.05*lane*wave+.17*lane;
    if(layer>.5){
      y+=.57;
      z+=.48+.37*wave+.18*swell+.24*lane;
    }
    z=max(.012,z);
  }else if(mode==1){
    // Straight, tightly grouped track markings fan out behind the axle.
    float rear=smoothstep(.45,1.,u);
    y=1.24+1.42*lane*lane+rear*rear*(.49+lane*.62);
    if(layer>.5){
      y+=.3;
      z+=.074+lane*lane*1.17+rear*.17*(seed-.5);
    }else{
      z+=.009*seed;
    }
  }else{
    // The four wheel streams sweep out, turn in and converge below the sill.
    float axle=layer<.5?1.481:-1.391;
    float signX=sign(axle);
    float bend=sin(3.14159265*u);
    x=mix(axle,.06*signX,smoothstep(.23,1.,u))+signX*(.46+lane*.35)*bend*(1.-u);
    y=.79+(.65+lane*.67)*bend*bend+.045*u;
    z=.022+.056*bend*lane;
    // The camera's accumulated turn unfurls the four paths from their
    // contact patches. The travelling tips lead a fan of delayed filaments.
    if(layer<1.5){
      float wave=sin(3.14159265*growth);
      float turn=swirl*wave*(1.-.6*lane)*sin(3.14159265*u);
      vec2 arm=vec2(x-axle,side*(y-.79));
      arm=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*arm;
      x=axle+arm.x*(1.+.24*wave);
      y=.79+side*arm.y*(1.+.52*wave);
      z+=.23*wave*bend*(.5+lane);
    }
    if(layer>1.5){
      x=4.5-9.7*u;
      y=.8+lane*.52+.4*exp(-.47*x*x);
      z=.16+(.55+.72*lane)*exp(-.34*(x+.35)*(x+.35));
    }
  }
  return vec3(x,side*y,z);
}
void main(){
  float side=course.y,seed=course.z,layer=course.w,lane=course.x;
  speck=position.z;
  bool dotTrail=speck>.5;
  bool high=mode==2?layer>1.5:layer>.5;
  float back=1.-smoothstep(-.2,.74,side*normalize(cameraPosition).y);
  float flow=mode==0?seconds*.117:mode==1?travel*.45:recirculation;
  float phase=flow*(.86+seed*.27)+seed*17.;
  float u=dotTrail?fract(phase):position.x;
  vec3 p=path(u,lane,side,layer,seed);
  vec3 tangent=normalize(path(u+.001,lane,side,layer,seed)-p);
  vec3 perpendicular=normalize(cross(tangent,normalize(cameraPosition-p))+vec3(.0001));
  float magnitude=1.-smoothstep(.63,1.,abs(2.*u-1.));
  if(mode==2&&!high)magnitude=smoothstep(.0,.14,u)*(1.-smoothstep(.84,1.,u));
  if(mode==1&&high)magnitude*=smoothstep(.29,.79,u);
  float fade=high?back:1.;
  float pulse=pow(.5+.5*cos(tau*(u-flow+lane*.075)),9.);
  float core=.044+seed*.044;
  float strength=.32+.36*seed+.46*pulse;
  if(mode==0){
    tint=mix(vec3(.23,.59,1.),vec3(.55,.96,1.),lane);
    strength*=high?.65:.81;
    core*=1.42;
  }else if(mode==1){
    tint=mix(vec3(1.,.145,.062),vec3(1.,.56,.09),seed*seed);
    float strip=smoothstep(.27,.87,sin((u-phase)*tau*2.5));
    strength=(.16+.82*strip+.24*pulse)*(.82+seed*.43);
    core*=high?.72:1.22;
  }else{
    tint=mix(vec3(.015,.90,.71),vec3(.68,1.,.46),lane*.86+pulse*.1);
    strength*=high?.54:.67+.58*recovery;
  }
  coord=vec2(position.y,0.);
  if(dotTrail){
    float flicker=.5+.5*sin(seed*308.+seconds*2.3);
    float radius=(.012+.024*seed)*(.78+.44*flicker);
    float lengthM=mode==1?radius*(2.1+7.8*seed):mode==2?radius*1.95:radius;
    if(mode==0){
      p.y+=.27*sin(phase*6.+lane*64.);
      p.z+=.34*seed*seed+.08*flicker;
    }else if(mode==1){
      p.z+=(high?.21:.019)*seed*seed;
      p.y+=side*.16*sin(phase*13.);
    }else p.z+=.054*seed;
    p+=position.x*lengthM*tangent;
    coord.y=position.x;
    core=radius;
    strength=.52+.62*flicker;
    if(mode==2)strength*=.44+.82*recovery;
    if(seed>.8)tint=mix(tint,vec3(1.),.44);
  }
  #ifdef PROBE
    // Project onto the corresponding half of a cylindrical light map.
    vec2 source=vec2(p.x,atan(p.z-.76,max(.18,abs(p.y)-.54)));
    vec2 dir=normalize(vec2(tangent.x,.55*tangent.z+.21*side*tangent.y)+vec2(.00001));
    source+=vec2(-dir.y,dir.x)*position.y*core*(dotTrail?1.6:1.35);
    float level=side*.5+clamp((source.y+.25)*.386,-.474,.474);
    #ifdef CEILING
      vec2 crossline=normalize(vec2(-tangent.y,tangent.x)+vec2(.0001));
      vec2 overhead=p.xy+crossline*position.y*core*1.75;
      gl_Position=vec4(overhead.x/6.,.59+clamp(overhead.y/9.,-.4,.4),0.,1.);
    #else
      gl_Position=vec4(source.x/6.,level*.57-.43,0.,1.);
    #endif
    fade=1.;
  #else
    p+=perpendicular*position.y*core;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  #endif
  float lead=0.;
  if(mode==2&&growth<1.){
    float delay=.12*lane+.04*layer+.025*side;
    float edge=clamp((growth*1.52-delay-.044)*1.06,-.18,1.19);
    lead=exp(-abs(u-edge)*(dotTrail?10.:39.))*sin(3.14159265*growth);
    magnitude*=1.-smoothstep(edge-.08,edge+.056,u);
    strength+=lead*(dotTrail?2.9:2.);
    tint=mix(tint,vec3(.8,1.,.96),.72*lead);
  }
  opacity=gain*magnitude*fade*strength*(1.+.58*beat);
}`,Z=`
varying vec2 coord;
varying vec3 tint;
varying float opacity,speck;
void main(){
  float d=length(coord);
  float aa=max(.018,fwidth(coord.x));
  float line=1.-smoothstep(.018,.06+aa*.68,d);
  float core=mix(line,exp(-d*d*11.),speck);
  float bloom=mix(.38*exp(-d*4.1),.42*exp(-d*d*3.8),speck);
  vec3 rgb=mix(tint,vec3(1.),core*(.48+.22*speck));
  gl_FragColor=vec4(rgb,min(1.,opacity*(.83*core+bloom)));
}`;function te(x,m){const r=[],v=[],l=[];let o=7119+x;const n=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;function h(u,p,f,y){let b=r.length/3;const s=y?1:x===1?56:94,P=n();for(let z=0;z<=s;z++){for(const E of[-1,1])r.push(y?2*z-1:z/s,E,y?1:0),v.push(u,p,P,f);z&&l.push(b-2,b-1,b,b,b-1,b+1),b+=2}}for(const u of[-1,1]){const p=[[9,12],[13,12],[6,6,5]][x];for(let f=0;f<p.length;f++){const y=p[f];for(let s=0;s<y;s++)h((s+n()*.22)/y,u,f,!1);const b=(m?.48:1)*[230,114,138][x];for(let s=0;s<b;s++)h(n(),u,f,!0)}}const t=new e.BufferGeometry;t.setAttribute("position",new e.Float32BufferAttribute(r,3)),t.setAttribute("course",new e.Float32BufferAttribute(v,4)),t.setIndex(l);const i=new e.ShaderMaterial({vertexShader:$,fragmentShader:Z,transparent:!0,side:e.DoubleSide,depthWrite:!1,toneMapped:!1,uniforms:{mode:{value:x},seconds:{value:0},travel:{value:0},gain:{value:0},recovery:{value:.5},beat:{value:0},recirculation:{value:0},growth:{value:1},swirl:{value:1}}});i.forceSinglePass=!0;const d=new e.Mesh(t,i);return d.name=["Comfort swells","Sport light trails","Regeneration streams"][x],d.frustumCulled=!1,d.visible=!1,d.renderOrder=-4,d}function ae(x){const m=new e.ShaderMaterial({side:e.DoubleSide,transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{clock:{value:0},spin:{value:0},mode:{value:0}},vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec2 p;
      uniform float clock,spin;
      uniform int mode;
      void main(){
        float f=smoothstep(-.33,-.08,clock)*(1.-smoothstep(.08,.42,clock));
        vec3 tint=vec3(1.,.33,.055);
        float alpha;
        if(mode==0){
          vec2 q=p-vec2(.32*clock,.01*clock);
          float d=length(q);
          tint=vec3(.59,.87,1.);
          alpha=.46*exp(-18.*d)+.88*exp(-length(q*vec2(9.,254.)))+.84*exp(-90.*d);
        }else{
          float r=length(p);
          float theta=atan(p.y,p.x)+spin+1.16;
          float arc=pow(.5+.5*cos(theta),4.);
          float tail=pow(.5+.5*cos(theta-.72),2.);
          float dist=abs(r-.251);
          float rim=exp(-dist*190.);
          float halo=exp(-dist*35.);
          float tick=exp(-abs(r-.281)*205.)*smoothstep(.1,.64,cos(theta*48.));
          alpha=(rim+.46*halo)*(.13+arc+tail*.38)+tick*arc*.72;
        }
        gl_FragColor=vec4(mix(tint,vec3(1.),.6*min(1.,alpha)),f*min(1.,alpha));
      }`});m.forceSinglePass=!0;const r=new e.Mesh(new e.PlaneGeometry(.92,.92),m);return r.name="Match light",r.visible=!1,r.renderOrder=9,x.add(r),(v,l,o,n,h)=>{if(r.visible=!!l?.montage&&v!==2&&o>-.33&&o<.42,!r.visible)return;const t=h?l.subject:l.nextSubject;r.position.copy(t),v===0?(r.rotation.set(0,0,0),r.rotateZ(-.95*Math.sign(t.y)),r.rotateX(Math.PI*.5)):(r.position.y=.914*Math.sign(t.y),r.rotation.set(Math.PI*.5,0,0)),m.uniforms.clock.value=o,m.uniforms.spin.value=n,m.uniforms.mode.value=v}}function oe(x,m,r){const v=new e.WebGLRenderTarget(r?384:768,r?288:576,{depthBuffer:!1,generateMipmaps:!0,minFilter:e.LinearMipmapLinearFilter});v.texture.name="Drive lights · port and starboard";const l={trailLight:{value:v.texture},trailPower:{value:0}},o=new e.Scene,n=m.map(i=>[!1,!0].map(d=>{const u=new e.ShaderMaterial({vertexShader:$,fragmentShader:Z,uniforms:i.material.uniforms,defines:d?{PROBE:1,CEILING:1}:{PROBE:1},transparent:!0,side:e.DoubleSide,depthTest:!1,depthWrite:!1,blending:e.AdditiveBlending,toneMapped:!1});u.forceSinglePass=!0;const p=new e.Mesh(i.geometry,u);return p.frustumCulled=!1,o.add(p),p}));applyTrailProbe(x,l);let h="";function t(i,d,u){if(!m.some(f=>f.visible)){l.trailPower.value=0;return}if(l.trailPower.value=1,u===h)return;h=u;for(let f=0;f<n.length;f++)for(const y of n[f])y.visible=m[f].visible;const p=i.getRenderTarget();try{i.setRenderTarget(v),i.render(o,d)}finally{i.setRenderTarget(p)}}return{update:t,prime(i,d){const u=i.getRenderTarget();try{i.setRenderTarget(v),i.compile(o,d)}finally{i.setRenderTarget(u)}},disable(){l.trailPower.value=0,h=""},uniforms:l}}function ie(x){const m=new e.Scene,r=new e.Vector2,v=new e.Vector3,l={frame:{value:null},other:{value:null},mixing:{value:0},hub:{value:new e.Vector2},power:{value:0},widthRatio:{value:1},clock:{value:0},isWheel:{value:!1}},o=new e.ShaderMaterial({depthTest:!1,depthWrite:!1,blending:e.NoBlending,toneMapped:!1,uniforms:l,vertexShader:`varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
      varying vec2 p;
      uniform sampler2D frame,other;
      uniform vec2 hub;
      uniform float mixing,power,widthRatio,clock;
      uniform bool isWheel;
      vec4 expose(vec2 uv){
        vec4 c=texture2D(frame,uv);
        if(mixing>0.)c=mix(c,texture2D(other,uv),mixing);
        return c;
      }
      void main(){
        vec2 ratio=vec2(widthRatio,1.);
        vec2 v=(p-hub)*ratio;
        float r=length(v);
        vec4 color;
        if(isWheel){
          // Integrate a curved shutter about the projected axle. Keep the
          // hub legible and let the rim drag the edges of the picture.
          float drive=power*power;
          vec2 q=v/(1.+.87*drive);
          float sweep=drive*smoothstep(.012,.29,r)*.58;
          float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          color=vec4(0.);
          for(int i=0;i<SAMPLES;i++){
            float w=(float(i)+jitter)/float(SAMPLES)-.5;
            float a=w*sweep;
            vec2 p2=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
            color+=expose(hub+p2*(1.+w*.14*drive)/ratio)/float(SAMPLES);
          }
        }else{
          color=expose(p);
          // Blue-white veiling glare, a horizontal streak, iris ghost and
          // a warmer edge. The hot core follows the projected headlight.
          float radius=.066+.29*power*power;
          float d=r/radius;
          float ray=exp(-abs(v.y)*163.-abs(v.x)*3.8);
          float streak=exp(-abs(v.y)*495.-abs(v.x)*2.55);
          vec2 axis=(vec2(.5)-hub)*ratio;
          vec2 ghost=v-axis*(.73+.44*clock);
          float iris=exp(-abs(length(ghost)-.052)*128.);
          float aura=exp(-d*d*1.6);
          float ring=exp(-abs(d-.68)*12.);
          vec3 light=vec3(.74,.87,1.)*(.79*aura+.63*exp(-d*4.)+.27*exp(-d*.77));
          light+=vec3(.34,.69,1.)*(ray*.91+streak*.78+.12*iris);
          light+=vec3(1.,.57,.32)*(.069*ring+.16*exp(-d*1.92));
          light=1.-exp(-power*light*1.85);
          color.rgb+=light*(1.-color.rgb);
          color.a+=(1.-color.a)*max(max(light.r,light.g),light.b);
        }
        gl_FragColor=color;
      }`,defines:{SAMPLES:x?9:17}});m.add(new e.Mesh(new e.PlaneGeometry(2,2),o)),m.children[0].frustumCulled=!1;function n(h,t){const{x:i,y:d}=r;if(!t.value||t.value.image.width!==i||t.value.image.height!==d){t.value?.dispose();const u=t.value=new e.FramebufferTexture(i,d);u.minFilter=u.magFilter=e.LinearFilter}h.copyFramebufferToTexture(t.value)}return(h,t,i,d,u,p,f)=>{const y=i.kind==="wheel",b=d-i.duration*i.edit,s=1-e.MathUtils.smoothstep(Math.abs(b),0,y?.535:b<0?.463:.598);if(s<=0){p(u);return}h.getDrawingBufferSize(r),l.mixing.value=0,f&&(p(f.departing?f.after:f.before),n(h,l.other),l.mixing.value=f.departing?f.mix:1-f.mix),p(u),n(h,l.frame);const P=b<0?i.subject:i.nextSubject;v.copy(P).project(t),l.hub.value.set((v.x+1)*.5,(v.y+1)*.5),l.widthRatio.value=r.x/r.y,l.isWheel.value=y,l.clock.value=b,l.power.value=s,h.render(m,t)}}export function createDriveEffects(x,m,r,v){const l=new Set(v.map(a=>a.m)),o=Object.entries(r).map(([a,g])=>{const w=m.getObjectByName("wheel_"+a),c=new e.Group;c.name="Rolling "+a,c.position.copy(g),x.add(c),c.updateMatrixWorld(!0);for(const S of[...w.children])!l.has(S)&&S.material?.name!=="Caliper"&&c.attach(S);return c}),n=matchMedia("(prefers-reduced-motion: reduce)"),h=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=2,t=[0,1,2].map(a=>te(a,h));x.add(...t);const i=ae(x),d=ie(h),u=oe(m,t,h);let p=0;function f(a,g,w,c,S,A,G){const L=(S-A)/1e3,M=c?.montage&&!n.matches,T=M?L-c.edit*c.duration:1/0,X=e.MathUtils.smoothstep(w.r,3.38,5.64);for(let k=0;k<3;k++){const O=y[k]*X,U=t[k].material.uniforms;t[k].visible=O>.001,U.gain.value=O,U.growth.value=M&&s===2?w.growth??1:1,U.swirl.value=Math.sign(w.turn||1)}u.update(a,g,p+":"+X);function K(k){const O=I?k===w?I.departing:k===I.before:T<0;i(s,c,T,C/.336,O),G(k)}const I=M?c.overlap(L):null;M&&c.kind?d(a,g,c,L,w,K,I):K(w)}const y=[0,0,0],b=y.slice();let s=-1,P=1,z=!1,E=!1,R=1,V=0,W=!1,_=0,C=0,B=0,j=0,F=!0,D=0,q=0;const N=a=>{for(const g of o)g.rotation.y=a};function H(a,g,w){if(P=g,z=w,a!==s){E=s>=0&&a>=0;for(let c=0;c<3;c++)b[c]=y[c];R=0,s=a,V=performance.now()}F=!0}function J(a,g,w,c,S,A,G,L){const M=!E||G||n.matches||a!==["drive","sport","eco"][s];return E=!1,M?g.route(w,c,S):g.montage(a,w,c,S,A,L)}function Q(a,g,w){if(W||document.hidden)return j=0,!1;if(!F&&(s<0&&R===1||n.matches)||!F&&!g?.montage&&!D&&a-j<1e3/(h?24:36)-1)return!1;const c=j?e.MathUtils.clamp((a-j)/1e3,0,.085):0;j=a,F=!1,R=n.matches?1:e.MathUtils.clamp((a-V)/(s<0?360:740),0,1);const S=g?.montage&&!n.matches?(a-w)/1e3/g.duration:1,A=g?.montage?e.MathUtils.smoothstep(S,.065,s===2?.64:.51):R*R*(3-2*R),G=s<0||n.matches?0:[.72,2.18,1.05][s]*(z?.5:1);B+=(G-B)*(1-Math.exp(-c*5.8)),n.matches||(_+=c,C+=c*B,q+=c*(.128+.066*P));const L=g?.montage&&!n.matches?(a-w)/1e3-g.edit*g.duration:1/0;D=Math.abs(L)<.55?Math.exp(-Math.abs(L)*7):0,p++;for(let M=0;M<3;M++){y[M]=e.MathUtils.lerp(b[M],+(s===M),A);const T=t[M].material.uniforms;T.seconds.value=_,T.travel.value=C,T.recovery.value=P*.5,T.beat.value=D,T.recirculation.value=q}return(s<0&&R===1||n.matches)&&(B=C=0),N(C/.336),!0}function Y(){W=!0,u.disable(),N(0),i(-1,null,0);for(const a of t)a.visible=!1}function ee(){W=!1,j=0,F=!0,C=B=0}return n.addEventListener("change",()=>{F=!0,j=0}),{primeTrails:u.prime,rollers:o,set:H,route:J,tick:Q,suspend:Y,resume:ee,render:f,get active(){return s>=0},get reduced(){return n.matches},info:()=>({mode:s,reflections:u.uniforms.trailPower.value,growth:t[2].material.uniforms.growth.value,weights:y.slice(),paused:W,velocity:B,travel:C,seconds:_,pulse:D,regen:P,visible:t.map(a=>a.visible),angles:o.map(a=>a.rotation.y)})}}export function applyTrailProbe(x,m){const r=`
    uniform sampler2D trailLight;
    uniform float trailPower;
    vec3 trailAt(vec3 p,vec3 ray,float rough){
      // Sideways parallax of a finite strip, measured from the shoulder.
      float lateral=max(.20,abs(ray.y));
      float dist=clamp((1.97-sign(ray.y)*p.y)/lateral,.1,4.9);
      float x=p.x+ray.x*dist;
      float slope=atan(p.z-.76+ray.z*dist,1.43);
      float attenuation=smoothstep(.05,.31,lateral)*(1.-smoothstep(4.35,5.92,abs(x)));
      float band=ray.y<0.?.25:.75;
      // The bright floor bounces off the studio cyclorama, leaving a
      // weaker, more diffuse return in glazing angled towards the ceiling.
      float bounce=1.18-slope*1.97;
      float s=clamp(slope,-1.29,.79);
      float t=clamp(bounce,-1.29,.79);
      vec2 a=vec2(.5+x/12.,(band+(s+.25)*.193)*.57);
      vec2 b=vec2(.5+x/12.,(band+(t+.25)*.193)*.57);
      float blur=clamp(.16+rough*5.3,0.,3.7);
      vec3 direct=textureLod(trailLight,a,blur).rgb;
      vec3 reflected=textureLod(trailLight,b,blur+.68).rgb;
      vec3 scatter=textureLod(trailLight,a,3.9).rgb;
      vec3 spill=textureLod(trailLight,b,4.25).rgb;
      vec2 ceiling=p.xy+ray.xy*(3.42-p.z)/max(.18,ray.z);
      vec2 c=vec2(.5+ceiling.x/12.,.795+clamp(ceiling.y/18.,-.18,.18));
      float cover=(1.-smoothstep(2.85,3.22,abs(ceiling.y)))*(1.-smoothstep(4.6,5.94,abs(ceiling.x)));
      vec3 above=textureLod(trailLight,c,blur+.28).rgb+.4*textureLod(trailLight,c,blur+1.94).rgb;
      return attenuation*(direct+.28*scatter+smoothstep(.21,.68,slope)*(.48*reflected+.18*spill))
            +above*cover*smoothstep(.19,.75,ray.z)*.91;
    }
  `,v=new Set;x.traverse(l=>{if(l.isMesh)for(const o of[l.material].flat()){const n=o.isMeshPhysicalMaterial&&o.clearcoat>.1,h=["SideGlass","Windshield","RoofGlass","RearGlass","MirrorGlass","Cover","RedCover","Optic"].includes(o.name);if(v.has(o)||!(n||h))continue;v.add(o);const t=o.onBeforeCompile,i=o.customProgramCacheKey;o.customProgramCacheKey=()=>i.call(o)+"-drive-probe",o.onBeforeCompile=function(d,u){t.call(this,d,u);const p="vec3 excess=max(outgoingLight-.56";if(!d.fragmentShader.includes(p))throw Error("Missing reflection response "+o.name);Object.assign(d.uniforms,m);const f=n?"(.147+.229*fresnel)*finish10.z*env10*mix(.18,1.,diffuseAO)":"(.216+.27*fresnel)*pane10.x/max(.45,diffuseColor.a)";d.fragmentShader=r+d.fragmentShader.replace(p,`
          if(trailPower>0.){
            vec3 trail=trailAt(vVehicle,R,${n?"finish10.w":"pane10.y"}+aa9);
            outgoingLight+=trail*(${f})*studioEV*trailPower;
          }
          `+p)},o.needsUpdate=!0}})}
