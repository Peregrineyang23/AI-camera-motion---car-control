// One continuous wind field for the lettering, the sculpture and the surf.
// Positions are normalized on the viewport so a front crosses all three layers.
function pharosWind(random=Math.random){
  const {min,max,sin,cos,hypot}=Math;
  const fronts=new Float32Array(16),pulses=new Float32Array(16);
  let elapsed=0,next=-6.7,slot=0,sign=random()<.5?-1:1;
  function tick(dt){
    elapsed+=dt;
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
  }
  function send(gl,p){
    gl.uniform4fv(p.fronts,fronts);
    gl.uniform4fv(p.pulses,pulses);
  }
  // Integrating the pulse between release and now preserves momentum through
  // a direction change. The derivative drives the small glints on fast grains.
  const glsl=`
    uniform vec4 fronts[4];
    uniform vec4 pulses[4];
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
  return {glsl,fragment,link,send,tick,sample};
}
