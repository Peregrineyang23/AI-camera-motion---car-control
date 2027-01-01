import * as T from './vendor.mjs?v=r13a';

// Model space in metres. The front of the car points along +X. Each path
// has a continuous ribbon and independently seeded packets of light.
const vertexShader=`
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
}`;
const fragmentShader=`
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
}`;

function trails(mode,low){
  const positions=[],paths=[],indices=[];
  let seed=7119+mode;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function strip(lane,side,layer,spark){
    let offset=positions.length/3;
    const n=spark?1:mode===1?56:94,rand=rnd();
    for(let i=0;i<=n;i++){
      for(const y of [-1,1]){
        positions.push(spark?2*i-1:i/n,y,spark?1:0);
        paths.push(lane,side,rand,layer);
      }
      if(i)indices.push(offset-2,offset-1,offset,offset,offset-1,offset+1);
      offset+=2;
    }
  }
  for(const side of [-1,1]){
    const rows=[[9,12],[13,12],[6,6,5]][mode];
    for(let layer=0;layer<rows.length;layer++){
      const count=rows[layer];
      for(let i=0;i<count;i++)strip((i+rnd()*.22)/count,side,layer,false);
      const dots=(low?.48:1)*[230,114,138][mode];
      for(let i=0;i<dots;i++)strip(rnd(),side,layer,true);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('course',new T.Float32BufferAttribute(paths,4));
  g.setIndex(indices);
  const material=new T.ShaderMaterial({
    vertexShader,fragmentShader,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,
    uniforms:{mode:{value:mode},seconds:{value:0},travel:{value:0},gain:{value:0},recovery:{value:.5},beat:{value:0},recirculation:{value:0},growth:{value:1},swirl:{value:1}}
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(g,material);
  mesh.name=['Comfort swells','Sport light trails','Regeneration streams'][mode];
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=-4;
  return mesh;
}

// The moving accent keeps its own clock through the match cut. It sits on
// the actual wheel lip or DRL, so its apparent size follows the camera.
function createMatchLight(scene){
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{clock:{value:0},spin:{value:0},mode:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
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
      }`
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(new T.PlaneGeometry(.92,.92),material);
  mesh.name='Match light';mesh.visible=false;mesh.renderOrder=9;scene.add(mesh);
  return (mode,trip,clock,spin,before)=>{
    mesh.visible=!!trip?.montage&&mode!==2&&clock>-.33&&clock<.42;
    if(!mesh.visible)return;
    const point=before?trip.subject:trip.nextSubject;
    mesh.position.copy(point);
    if(mode===0){
      mesh.rotation.set(0,0,0);mesh.rotateZ(-.95*Math.sign(point.y));mesh.rotateX(Math.PI*.5);
    }else{
      mesh.position.y=.914*Math.sign(point.y); // Just clear of the machined alloy face.
      mesh.rotation.set(Math.PI*.5,0,0);
    }
    material.uniforms.clock.value=clock;
    material.uniforms.spin.value=spin;
    material.uniforms.mode.value=mode;
  };
}

// A dynamic two-sided strip map. It uses the same vertices, time, lane
// seeds, colours and growth fronts as the visible trails. Only the ribbons
// are drawn to the probe, never the car or the studio environment.
function createTrailProbe(model,ribbons,low){
  const tex=new T.WebGLRenderTarget(low?384:768,low?288:576,{
    depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  });
  tex.texture.name='Drive lights · port and starboard';
  const uniforms={trailLight:{value:tex.texture},trailPower:{value:0}};
  const scene=new T.Scene();
  const images=ribbons.map(src=>[false,true].map(ceiling=>{
    const material=new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:src.material.uniforms,defines:ceiling?{PROBE:1,CEILING:1}:{PROBE:1},
      transparent:true,side:T.DoubleSide,depthTest:false,depthWrite:false,
      blending:T.AdditiveBlending,toneMapped:false
    });
    material.forceSinglePass=true;
    const mesh=new T.Mesh(src.geometry,material);
    mesh.frustumCulled=false;scene.add(mesh);
    return mesh;
  }));
  applyTrailProbe(model,uniforms);
  let last='';
  function update(renderer,cam,stamp){
    if(!ribbons.some(o=>o.visible)){uniforms.trailPower.value=0;return}
    uniforms.trailPower.value=1;
    if(stamp===last)return;
    last=stamp;
    for(let i=0;i<images.length;i++)for(const m of images[i])m.visible=ribbons[i].visible;
    const target=renderer.getRenderTarget();
    try{renderer.setRenderTarget(tex);renderer.render(scene,cam)}
    finally{renderer.setRenderTarget(target)}
  }
  return {update,prime(renderer,cam){
    const parked=renderer.getRenderTarget();
    try{renderer.setRenderTarget(tex);renderer.compile(scene,cam)}
    finally{renderer.setRenderTarget(parked)}
  },disable(){uniforms.trailPower.value=0;last=''},uniforms};
}

// The unmodified scene is valid at both ends. Sample the two live views only
// during the short overlap. Canvas colours are already premultiplied sRGB.
function createLens(low){
  const screen=new T.Scene(),pixels=new T.Vector2(),point=new T.Vector3();
  const u={frame:{value:null},other:{value:null},mixing:{value:0},hub:{value:new T.Vector2()},
    power:{value:0},widthRatio:{value:1},clock:{value:0},isWheel:{value:false}};
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,uniforms:u,
    vertexShader:`varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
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
      }`,
    defines:{SAMPLES:low?9:17}
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  screen.children[0].frustumCulled=false;
  function grab(renderer,slot){
    const {x:w,y:h}=pixels;
    if(!slot.value||slot.value.image.width!==w||slot.value.image.height!==h){
      slot.value?.dispose();
      const t=slot.value=new T.FramebufferTexture(w,h);
      t.minFilter=t.magFilter=T.LinearFilter;
    }
    renderer.copyFramebufferToTexture(slot.value);
  }
  return (renderer,cam,trip,time,current,draw,shot)=>{
    const wheel=trip.kind==='wheel';
    const clock=time-trip.duration*trip.edit;
    const f=1-T.MathUtils.smoothstep(Math.abs(clock),0,wheel?.535:(clock<0?.463:.598));
    if(f<=0){draw(current);return}
    renderer.getDrawingBufferSize(pixels);
    u.mixing.value=0;
    if(shot){
      draw(shot.departing?shot.after:shot.before);
      grab(renderer,u.other);
      u.mixing.value=shot.departing?shot.mix:1-shot.mix;
    }
    draw(current);
    grab(renderer,u.frame);
    const anchor=clock<0?trip.subject:trip.nextSubject;
    point.copy(anchor).project(cam);
    u.hub.value.set((point.x+1)*.5,(point.y+1)*.5);
    u.widthRatio.value=pixels.x/pixels.y;
    u.isWheel.value=wheel;u.clock.value=clock;u.power.value=f;
    renderer.render(screen,cam);
  };
}

export function createDriveEffects(scene,model,wheels,arch){
  // One set of wheel pivots for the controls and the real-time tour. Keep
  // brake calipers and body-mounted splash shields in their original frames.
  const fixed=new Set(arch.map(item=>item.m));
  const rollers=Object.entries(wheels).map(([id,center])=>{
    const src=model.getObjectByName('wheel_'+id),hub=new T.Group();
    hub.name='Rolling '+id;hub.position.copy(center);
    scene.add(hub);hub.updateMatrixWorld(true);
    for(const part of [...src.children]){
      if(!fixed.has(part)&&part.material?.name!=='Caliper')hub.attach(part);
    }
    return hub;
  });
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const low=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=2;
  const ribbons=[0,1,2].map(i=>trails(i,low));
  scene.add(...ribbons);
  const matchLight=createMatchLight(scene),lens=createLens(low),probe=createTrailProbe(model,ribbons,low);
  let stamp=0;
  function render(renderer,cam,current,trip,now,from,draw){
    const time=(now-from)/1000;
    const active=trip?.montage&&!reduce.matches;
    const clock=active?time-trip.edit*trip.duration:Infinity;
    const strength=T.MathUtils.smoothstep(current.r,3.38,5.64);
    for(let i=0;i<3;i++){
      const gain=weights[i]*strength,u=ribbons[i].material.uniforms;
      ribbons[i].visible=gain>.001;
      u.gain.value=gain;
      u.growth.value=active&&mode===2?current.growth??1:1;
      u.swirl.value=Math.sign(current.turn||1);
    }
    probe.update(renderer,cam,stamp+':'+strength);
    function take(q){
      const anchor=overlap?q===current?overlap.departing:q===overlap.before:clock<0;
      matchLight(mode,trip,clock,travel/.336,anchor);
      draw(q);
    }
    const overlap=active?trip.overlap(time):null;
    if(active&&trip.kind)lens(renderer,cam,trip,time,current,take,overlap);
    else take(current);
  }
  const weights=[0,0,0],start=weights.slice();
  let mode=-1,regen=1,creep=false,change=false,transition=1,started=0,paused=false;
  let seconds=0,travel=0,velocity=0,previous=0,request=true,pulse=0,recirculation=0;
  const roll=value=>{for(const hub of rollers)hub.rotation.y=value};
  function set(next,reg,slow){
    regen=reg;creep=slow;
    if(next!==mode){
      change=mode>=0&&next>=0;
      for(let i=0;i<3;i++)start[i]=weights[i];
      transition=0;mode=next;started=performance.now();
    }
    request=true;
  }
  function route(id,ctrl,a,b,velocity,aspect,busy,lift){
    const direct=!change||busy||reduce.matches||id!==['drive','sport','eco'][mode];
    change=false;
    return direct?ctrl.route(a,b,velocity):ctrl.montage(id,a,b,velocity,aspect,lift);
  }
  function tick(now,trip,from){
    if(paused||document.hidden){previous=0;return false}
    if(!request&&(mode<0&&transition===1||reduce.matches))return false;
    if(!request&&!trip?.montage&&!pulse&&now-previous<1000/(low?24:36)-1)return false;
    const dt=previous?T.MathUtils.clamp((now-previous)/1000,0,.085):0;
    previous=now;request=false;
    transition=reduce.matches?1:T.MathUtils.clamp((now-started)/(mode<0?360:740),0,1);
    const stage=trip?.montage&&!reduce.matches?(now-from)/1000/trip.duration:1;
    const ease=trip?.montage?T.MathUtils.smoothstep(stage,.065,mode===2?.64:.51):transition*transition*(3-2*transition);
    const target=mode<0||reduce.matches?0:[.72,2.18,1.05][mode]*(creep?.5:1);
    velocity+=(target-velocity)*(1-Math.exp(-dt*5.8));
    if(!reduce.matches){
      seconds+=dt;travel+=dt*velocity;recirculation+=dt*(.128+.066*regen);
    }
    const clock=trip?.montage&&!reduce.matches?(now-from)/1000-trip.edit*trip.duration:Infinity;
    pulse=Math.abs(clock)<.55?Math.exp(-Math.abs(clock)*7):0;
    stamp++;
    for(let i=0;i<3;i++){
      weights[i]=T.MathUtils.lerp(start[i],+(mode===i),ease);
      const u=ribbons[i].material.uniforms;
      u.seconds.value=seconds;u.travel.value=travel;
      u.recovery.value=regen*.5;u.beat.value=pulse;u.recirculation.value=recirculation;
    }
    if(mode<0&&transition===1||reduce.matches)velocity=travel=0;
    roll(travel/.336);
    return true;
  }
  function suspend(){
    paused=true;probe.disable();roll(0);
    matchLight(-1,null,0);
    for(const mesh of ribbons)mesh.visible=false;
  }
  function resume(){paused=false;previous=0;request=true;travel=velocity=0}
  reduce.addEventListener('change',()=>{request=true;previous=0});
  return {primeTrails:probe.prime,rollers,set,route,tick,suspend,resume,render,get active(){return mode>=0},get reduced(){return reduce.matches},info:()=>({mode,reflections:probe.uniforms.trailPower.value,growth:ribbons[2].material.uniforms.growth.value,weights:weights.slice(),paused,velocity,travel,seconds,pulse,regen,visible:ribbons.map(o=>o.visible),angles:rollers.map(o=>o.rotation.y)})};
}

export function applyTrailProbe(model,uniforms){
  const lightField=`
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
  `;
  const seen=new Set();
  model.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of [o.material].flat()){
      const paint=m.isMeshPhysicalMaterial&&m.clearcoat>.1;
      const pane=['SideGlass','Windshield','RoofGlass','RearGlass','MirrorGlass','Cover','RedCover','Optic'].includes(m.name);
      if(seen.has(m)||!(paint||pane))continue;
      seen.add(m);
      const compile=m.onBeforeCompile,cache=m.customProgramCacheKey;
      m.customProgramCacheKey=()=>cache.call(m)+'-drive-probe';
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        const hook='vec3 excess=max(outgoingLight-.56';
        if(!shader.fragmentShader.includes(hook))throw Error('Missing reflection response '+m.name);
        Object.assign(shader.uniforms,uniforms);
        const response=paint
          ?'(.147+.229*fresnel)*finish10.z*env10*mix(.18,1.,diffuseAO)'
          :'(.216+.27*fresnel)*pane10.x/max(.45,diffuseColor.a)';
        shader.fragmentShader=lightField+shader.fragmentShader.replace(hook,`
          if(trailPower>0.){
            vec3 trail=trailAt(vVehicle,R,${paint?'finish10.w':'pane10.y'}+aa9);
            outgoingLight+=trail*(${response})*studioEV*trailPower;
          }
          `+hook);
      };
      m.needsUpdate=true;
    }
  });
}
