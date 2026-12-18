import * as T from './vendor.mjs?v=r13a';

// Model space in metres. The front of the car points along +X. Each path
// has a continuous ribbon and independently seeded packets of light.
const vertexShader=`
attribute vec4 course; // lane, side, seed, layer
uniform float seconds, travel, gain, recovery, beat, recirculation;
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
  p+=perpendicular*position.y*core;
  opacity=gain*magnitude*fade*strength*(1.+.58*beat);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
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
    uniforms:{mode:{value:mode},seconds:{value:0},travel:{value:0},gain:{value:0},recovery:{value:.5},beat:{value:0},recirculation:{value:0}}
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
    uniforms:{clock:{value:0},mode:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float clock;
      uniform int mode;
      void main(){
        float f=smoothstep(-.33,-.08,clock)*(1.-smoothstep(.08,.42,clock));
        vec3 tint=mode==1?vec3(1.,.33,.055):vec3(.13,1.,.69);
        float alpha;
        if(mode==0){
          vec2 q=p-vec2(.32*clock,.01*clock);
          float d=length(q);
          tint=vec3(.59,.87,1.);
          alpha=.46*exp(-18.*d)+.88*exp(-length(q*vec2(9.,254.)))+.84*exp(-90.*d);
        }else{
          float r=length(p);
          float spin=mode==1?6.2:3.2;
          float theta=atan(p.y,p.x)+clock*spin+1.16;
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
  return (mode,trip,clock)=>{
    mesh.visible=!!trip?.montage&&clock>-.33&&clock<.42;
    if(!mesh.visible)return;
    mesh.position.copy(trip.subject);
    if(mode===0){
      mesh.rotation.set(0,0,0);mesh.rotateZ(-.95);mesh.rotateX(Math.PI*.5);
    }else{
      mesh.position.y=.914; // Just clear of the machined alloy face.
      mesh.rotation.set(Math.PI*.5,0,0);
    }
    material.uniforms.clock.value=clock;
    material.uniforms.mode.value=mode;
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
  const matchLight=createMatchLight(scene);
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
  function route(id,ctrl,a,b,velocity,aspect,busy){
    const direct=!change||busy||reduce.matches||id!==['drive','sport','eco'][mode];
    change=false;
    return direct?ctrl.route(a,b,velocity):ctrl.montage(id,a,b,velocity,aspect);
  }
  function tick(now,distance,trip,from){
    if(paused||document.hidden){previous=0;return false}
    if(!request&&(mode<0&&transition===1||reduce.matches))return false;
    if(!request&&now-previous<1000/(low?24:36)-1)return false;
    const dt=previous?T.MathUtils.clamp((now-previous)/1000,0,.085):0;
    previous=now;request=false;
    transition=reduce.matches?1:T.MathUtils.clamp((now-started)/(mode<0?360:740),0,1);
    const ease=transition*transition*(3-2*transition);
    const target=mode<0||reduce.matches?0:[.72,2.18,1.05][mode]*(creep?.5:1);
    velocity+=(target-velocity)*(1-Math.exp(-dt*5.8));
    if(!reduce.matches){
      seconds+=dt;travel+=dt*velocity;recirculation+=dt*(.128+.066*regen);
    }
    const clock=trip?.montage&&!reduce.matches?(now-from)/1000-trip.edit*trip.duration:Infinity;
    pulse=Math.exp(-Math.abs(clock)*7);
    matchLight(mode,trip,clock);
    const strength=T.MathUtils.smoothstep(distance,3.3,5.85);
    for(let i=0;i<3;i++){
      weights[i]=T.MathUtils.lerp(start[i],+(mode===i),ease);
      const obj=ribbons[i],u=obj.material.uniforms;
      obj.visible=weights[i]*strength>.001;
      u.seconds.value=seconds;u.travel.value=travel;u.gain.value=weights[i]*strength;
      u.recovery.value=regen*.5;u.beat.value=pulse;u.recirculation.value=recirculation;
    }
    if(mode<0&&transition===1||reduce.matches)velocity=travel=0;
    roll(travel/.336);
    return true;
  }
  function suspend(){
    paused=true;roll(0);
    matchLight(-1,null,0);
    for(const mesh of ribbons)mesh.visible=false;
  }
  function resume(){paused=false;previous=0;request=true;travel=velocity=0}
  reduce.addEventListener('change',()=>{request=true;previous=0});
  return {rollers,set,route,tick,suspend,resume,info:()=>({mode,weights:weights.slice(),paused,velocity,travel,seconds,pulse,regen,visible:ribbons.map(o=>o.visible),angles:rollers.map(o=>o.rotation.y)})};
}
