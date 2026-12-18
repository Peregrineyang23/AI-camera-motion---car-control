// One continuous wind field for the lettering, the sculpture and the surf.
// Positions are normalized on the viewport so a front crosses all three layers.
function pharosWind(random=Math.random){
  const {min,max,sin,cos,hypot}=Math;
  const fronts=new Float32Array(16),pulses=new Float32Array(16);
  // The fast pair steers fresh spray. Older grains carry momentum from the
  // slower pair, so tilting the phone never teleports an entire trail at once.
  const steerFlow=new Float32Array(4);
  let tx=0,ty=0;
  function steer(x,y){
    const scale=1/max(1,hypot(x,y));
    tx=x*scale;ty=y*scale;
  }
  let elapsed=0,next=-6.7,slot=0,sign=random()<.5?-1:1;
  function tick(dt){
    elapsed+=dt;
    const fast=1-Math.exp(-dt*8.6),slow=1-Math.exp(-dt*3.3);
    steerFlow[0]+=(tx-steerFlow[0])*fast;
    steerFlow[1]+=(ty-steerFlow[1])*fast;
    steerFlow[2]+=(steerFlow[0]-steerFlow[2])*slow;
    steerFlow[3]+=(steerFlow[1]-steerFlow[3])*slow;
    for(let j=3;j<16;j+=4)fronts[j]+=dt;
    while(elapsed>=next){
      const j=slot*4,gap=3.15+random()*1.55,duration=gap+1.65+1.13*random();
      // A front may veer or reverse. Its depth component produces parallax.
      if(random()<.43)sign=-sign;
      const heading=(random()-.5)*2.13;
      fronts[j]=sign*cos(heading);
      fronts[j+1]=-.39+.73*random();
      fronts[j+2]=.78*sin(heading);
      fronts[j+3]=elapsed-next;
      pulses[j]=1/duration;
      pulses[j+1]=1.24*(random()-.5); // asymmetry of the acceleration curve
      pulses[j+2]=102+random()**.84*257;
      pulses[j+3]=1.04+random()*1.14; // crossing time
      // Three more gaps cover the tail, crossing delay and longest particle life.
      slot=(slot+1)%4;
      next+=gap;
    }
  }
  tick(0);
  function link(gl,p){
    p.fronts=gl.getUniformLocation(p,'fronts[0]');
    p.pulses=gl.getUniformLocation(p,'pulses[0]');
    p.steerFlow=gl.getUniformLocation(p,'steerFlow');
  }
  function send(gl,p){
    gl.uniform4fv(p.fronts,fronts);
    gl.uniform4fv(p.pulses,pulses);
    gl.uniform4fv(p.steerFlow,steerFlow);
  }
  // Integrating the pulse between release and now preserves momentum through
  // a direction change. The derivative drives the small glints on fast grains.
  const glsl=`
    uniform vec4 fronts[4];
    uniform vec4 pulses[4];
    uniform vec4 steerFlow;
    varying vec2 slant;
    vec2 impulse(float u,float skew){
      u=clamp(u,0.,1.);
      float v=u+skew*u*(1.-u),m=v*(1.-v);
      return vec2(v*v*v*(10.+v*(-15.+6.*v)),30.*m*m*(1.+skew*(1.-2.*u)));
    }
    vec4 breeze(vec2 uv,float age,float grain,float time){
      vec2 a=clamp(uv-.5,vec2(-.64),vec2(.64));
      vec3 path=vec3(0.),velocity=vec3(0.);
      for(int i=0;i<4;i++){
        vec4 f=fronts[i],p=pulses[i];
        float delay=clamp(.5+dot(a,f.xy)+a.y*f.z*.34,0.,1.)*p.w;
        float u=(f.w-delay)*p.x;
        vec2 now=impulse(u,p.y);
        path+=f.xyz*p.z*(now.x-impulse(u-age*p.x,p.y).x);
        velocity+=f.xyz*p.z*p.x*now.y;
      }
      // Screen y also feeds the depth of the surf, whose wave height is fixed.
      vec2 pull=mix(steerFlow.xy,steerFlow.zw,min(.88,age*.72));
      path=path*(1.-.82*length(pull))+vec3(pull,pull.y*.64)*(145.*min(1.9,age));
      velocity=velocity*(1.-.82*length(steerFlow.xy))+vec3(steerFlow.xy,steerFlow.y*.64)*145.;
      // A pair of different size eddies bends adjacent paths together.
      float bend=.18*sin(a.y*15.+a.x*5.+time*1.28+path.x*.016)+
                 .089*sin(a.x*21.-a.y*31.-time*1.9+grain*.9);
      path.y+=path.x*bend;
      velocity.y+=velocity.x*bend;
      slant=normalize(velocity.xy+vec2(.001,0.));
      return vec4(path,clamp(length(velocity)/110.,0.,1.65));
    }
  `;
  // Share the same fronts with the Canvas fallback, without per-particle storage.
  const sat=v=>min(1,max(0,v));
  const curve=v=>v*v*v*(10+v*(-15+6*v));
  const out={};
  function sample(u,v,age,grain){
    const a=max(-.64,min(.64,u-.5)),b=max(-.64,min(.64,v-.5));
    let x=0,y=0,z=0,vx=0,vy=0,vz=0;
    for(let j=0;j<16;j+=4){
      const dx=fronts[j],dy=fronts[j+1],dz=fronts[j+2];
      const inv=pulses[j],skew=pulses[j+1],power=pulses[j+2];
      const delay=sat(.5+a*dx+b*dy+b*dz*.34)*pulses[j+3];
      const t=(fronts[j+3]-delay)*inv;
      if(t<=0||t-age*inv>=1)continue;
      const p=sat(t),q=sat(t-age*inv),w=p+skew*p*(1-p);
      const integral=power*(curve(w)-curve(q+skew*q*(1-q)));
      const speed=power*inv*30*(w*(1-w))**2*(1+skew*(1-2*p));
      x+=dx*integral;y+=dy*integral;z+=dz*integral;
      vx+=dx*speed;vy+=dy*speed;vz+=dz*speed;
    }
    const w=min(.88,age*.72);
    const px=steerFlow[0]*(1-w)+steerFlow[2]*w,py=steerFlow[1]*(1-w)+steerFlow[3]*w;
    const carry=1-.82*hypot(px,py),drift=145*min(1.9,age);
    x=x*carry+px*drift;y=y*carry+py*drift;z=z*carry+py*.64*drift;
    const strength=1-.82*hypot(steerFlow[0],steerFlow[1]);
    vx=vx*strength+145*steerFlow[0];vy=vy*strength+145*steerFlow[1];vz=vz*strength+145*.64*steerFlow[1];
    const bend=.18*sin(b*15+a*5+elapsed*1.28+x*.016)+.089*sin(a*21-b*31-elapsed*1.9+grain*.9);
    out.x=x;out.y=y+x*bend;out.z=z;out.speed=min(1.65,hypot(vx,vy+vx*bend,vz)/110);
    return out;
  }
  const fragment=`
    varying vec2 slant;
    varying float stretch;
    vec2 brush(){
      vec2 p=gl_PointCoord-.5;
      if(stretch>1.001){
        p=vec2(dot(p,vec2(slant.y,-slant.x))*stretch,dot(p,slant));
      }
      return p;
    }
  `;
  return {glsl,fragment,link,send,tick,sample,steer};
}

// Enable from a tap only. Raw device readings stay in this page.
function pharosTilt(wind,button,note,paused,english){
  const Orientation=window.DeviceOrientationEvent;
  if(!Orientation||!window.isSecureContext||!(navigator.maxTouchPoints||matchMedia('(any-pointer: coarse)').matches))return;
  const rad=Math.PI/180;
  let enabled=false,pending=false,listening=false,neutral,watchdog,tipTimer,tip;
  const say=(en,zh)=>{
    clearTimeout(tipTimer);tip=[en,zh];note.textContent=tip[english()?0:1];
    tipTimer=setTimeout(()=>{tip=null;note.textContent=''},2450);
  };
  function read(e){
    if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
    const angle=screen.orientation?.angle??window.orientation??0;
    const b=e.beta*rad,g=e.gamma*rad,a=angle*rad;
    // Gravity in screen coordinates. Y points down. Ignore compass heading,
    // which can drift independently of the way the handset is being held.
    const dx=Math.sin(g)*Math.cos(b),dy=Math.sin(b);
    const x=dx*Math.cos(a)+dy*Math.sin(a),y=dy*Math.cos(a)-dx*Math.sin(a),z=Math.cos(b)*Math.cos(g);
    if(!neutral||angle!==neutral.angle){
      clearTimeout(watchdog);
      neutral={x,y,z,angle};wind.steer(0,0);
      say('Tilt to steer the wind','倾斜设备改变风向');
      return;
    }
    const ax=Math.atan2(x,Math.hypot(y,z))-Math.atan2(neutral.x,Math.hypot(neutral.y,neutral.z));
    const ay=Math.atan2(y*neutral.z-z*neutral.y,y*neutral.y+z*neutral.z);
    const r=Math.hypot(ax,ay);
    const gain=r<2.5*rad?0:Math.min(1,(r-2.5*rad)/(20*rad))/r;
    wind.steer(ax*gain,ay*gain);
  }
  function sync(){
    button.hidden=false;
    const on=enabled&&!paused()&&!document.hidden;
    button.setAttribute('aria-pressed',String(enabled));
    button.setAttribute('aria-busy',String(pending));
    button.title=english()?(enabled?'Turn off tilt wind':'Tilt to steer the wind'):(enabled?'关闭倾斜感应':'倾斜设备改变风向');
    button.setAttribute('aria-label',button.title);
    if(tip)note.textContent=tip[english()?0:1];
    if(listening===on)return;
    listening=on;
    clearTimeout(watchdog);
    neutral=null;wind.steer(0,0);
    if(on){
      window.addEventListener('deviceorientation',read);
      watchdog=setTimeout(()=>{
        enabled=false;sync();
        say('No motion data. Natural wind is on.','未收到姿态数据，已恢复自然风');
      },3000);
    }else window.removeEventListener('deviceorientation',read);
  }
  button.addEventListener('click',async()=>{
    if(pending)return;
    if(enabled){
      enabled=false;sync();say('Natural wind','自然风');return;
    }
    if(paused()){
      say('Resume motion first','请先恢复动效');return;
    }
    pending=true;sync();
    try{
      enabled=!Orientation.requestPermission||await Orientation.requestPermission()==='granted';
    }catch{enabled=false}
    pending=false;sync();
    if(!enabled)say('Motion access denied. Natural wind is on.','未获得感应权限，已保留自然风');
  });
  document.addEventListener('visibilitychange',sync);
  sync();
  return sync;
}
