// A single uninterrupted shot. World Y grows downwards. All timings are fractions of the shot.
const Tide=(()=>{
  const duration=4780;
  const {sin,cos,exp,sqrt,min,max,abs,PI}=Math;
  const sat=x=>min(1,max(0,x));
  function ease(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
  function smoother(a,b,x){const u=sat((x-a)/(b-a));return u*u*u*(10+u*(-15+6*u))}
  function frame(p,to){
    const S=(a,b)=>smoother(a,b,p),E=(a,b)=>ease(a,b,p);
    // Changing the direction and lens slightly gives each reveal its own silhouette.
    const [orbit,dive,crane]=[[1.51,1.04,.25],[-1.39,1.11,.13],[1.09,.98,.31]][to];
    const wide=S(.018,.365)-S(.603,.985);
    const look=E(.092,.343)-E(.543,.83);
    const press=E(.19,.445)-E(.56,.845);
    const skim=E(.288,.502)-E(.515,.805);
    const emerge=E(.52,.732)-E(.73,.98);
    const recoil=E(.271,.335)-E(.335,.424);
    const yaw=orbit*(S(0,.515)-S(.436,1));
    const pitch=.085+.355*(E(.008,.229)-E(.204,.437))-.058*skim+crane*emerge;
    const zoom=1+.086*(E(0,.12)-E(.128,.29))+.81*dive*press+.12*skim-.067*recoil+.031*emerge;
    const copy=1-E(.045,.207)+E(.796,.976);
    return {wide,copy,zoom,yaw,pitch,aim:155+139*look+37*skim,track:.415+.035*skim,
      mix:S(.215,.705),start:1-S(.0,.315),splash:E(.206,.322)-E(.331,.507),
      lift:E(.524,.615)-E(.632,.837),impact:recoil};
  }
  // Analytic radial displacement follows the same circular fronts as the spray.
  function wave(x,z,time,p){
    const r=Math.hypot(x,z),s=ease(90,730,r),phase=x*.0077-z*.009+time*.48;
    const ridge=sin(phase)+.65*sin(phase*1.87-z*.004+time*.23)+.33*cos(phase*3.47+time*.65);
    const rip=sin(.034*x+z*.044-time*.8)+.6*sin(.064*x-.038*z+time*1.3);
    const base=362+(ridge*.87+rip*.15)*(4+s*52)-s*(23+25*sin(.008*x+.35*time));
    if(p<.19||p>.97)return base;
    const surface=r+3.2*sin(x*.047+z*.018+time);
    const u=surface-58-(p-.238)*1480,v=surface-22-(p-.532)*840;
    const primary=ease(.19,.268,p)*(1-ease(.34,.8,p));
    const lift=ease(.50,.565,p)*(1-ease(.62,.97,p));
    return base+primary*(-26*exp(-(u*u)/810)+13*exp(-((u+45)**2)/920)-9*exp(-((u+90)**2)/770))
      -lift*18*exp(-v*v/790);
  }
  // Canvas fallback follows the GPU's delayed release, ballistic splash and separate emergence.
  function move(p,t,x,y,z,dx,dz,seed,spread,size,out){
    const height=sat((362-y)/420);
    const rising=p>=.535;
    const bx=x*(rising?.28:.43)+dx*(rising?.195:.235);
    const bz=z*(rising?.28:.43)+dz*(rising?.195:.235);
    const start=rising?.535+.101*height+.075*spread:.041+.092*seed+.034*height;
    const end=rising?.81+.115*height+.07*seed:.207+.084*height+.074*spread;
    const v=sat((p-start)/(end-start));
    let alpha=1;
    if(!rising&&p>=end){
      const radius=Math.hypot(bx,bz)+.01,angle=Math.atan2(bz,bx);
      const crest=(.5+.5*sin(angle*11+sin(angle*5)*1.8))**4;
      const peak=(12+129*crest+30*spread)*(.37+.63*seed);
      const age=(p-end)/(.048+.118*sqrt(peak/166));
      if(age>=1||seed<.47)return false;
      const dist=age*(46+spread*147+crest*41);
      x=bx+bx/radius*dist;z=bz+bz/radius*dist;
      y=wave(x,z,t,p)-4*peak*age*(1-age);
      size=.95+.99*seed+2.05*spread**14;alpha=(.26+.69*spread)*(.51+.54*ease(.02,.55,age))*(1-ease(.58,1,age));
    }else if(rising){
      if(p<start)return false;
      const m=1-(1-v)**2.6;
      y=wave(bx,bz,t,p)*(1-m)+y*m-6*sin(PI*v)*seed;
      x=bx+(x-bx)*m+dx*.046*sin(PI*v);z=bz+(z-bz)*m+dz*.046*sin(PI*v);
      alpha=ease(0,.07,v)*(.48+.52*v);
    }else if(v>0){
      const m=v*v;
      y+=(wave(bx,bz,t,p)-y)*m-13*sin(PI*v)*spread;
      x+=(bx-x)*v+dx*.084*sin(PI*v);z+=(bz-z)*v+dz*.084*sin(PI*v);
      alpha=1-v*.57;
    }
    out.x=x;out.y=y;out.z=z;out.size=size;out.alpha=alpha;
    return true;
  }
  const waveGL=`
  uniform float aim;
  uniform float immersion;
  varying float stretch;
  float bell(float u,float width){return exp(-u*u/width);}
  // Return water level, whitecaps, illumination of the pressure front and swell.
  vec4 surf(vec2 point){
    float x=point.x,z=point.y,r=length(point),t=origin.w;
    float phase=x*.0077-z*.009+t*.48;
    float ridge=sin(phase)+.65*sin(phase*1.87-z*.004+t*.23)+.33*cos(phase*3.47+t*.65);
    float rip=sin(.034*x+z*.044-t*.8)+.6*sin(.064*x-.038*z+t*1.3);
    float swell=smoothstep(90.,730.,r);
    float foam=smoothstep(.15,1.,-.65*ridge+.22*rip);
    float y=362.+(ridge*.87+rip*.15)*(4.+swell*52.)-swell*(23.+25.*sin(.008*x+.35*t));
    float crest=0.;
    if(progress>.19 && progress<.97){
      float surface=r+3.2*sin(x*.047+z*.018+t);
      float u=surface-58.-(progress-.238)*1480.;
      float v=surface-22.-(progress-.532)*840.;
      float primary=smoothstep(.19,.268,progress)*(1.-smoothstep(.34,.8,progress));
      float lift=smoothstep(.50,.565,progress)*(1.-smoothstep(.62,.97,progress));
      y+=primary*(-26.*bell(u,810.)+13.*bell(u+45.,920.)-9.*bell(u+90.,770.))-18.*lift*bell(v,790.);
      crest=primary*(bell(u,400.)+.45*bell(u+90.,325.))+lift*bell(v,420.);
    }
    return vec4(y,foam,crest,swell);
  }
`;
  const dropGL=`
    float inFlight=0.,power=1.,sprayDrop=0.;
    if(subject && progress>0.){
      bool rising=progress>=.535;
      if(rising){
        p=finishPos.xyz;kind=finishPos.w;norm=finishInfo;
        col=finishColor.rgb;sz=finishColor.w;
      }
      float height=clamp((362.-p.y)/420.,0.,1.);
      float seed=norm.w,spread=drift.w;
      vec2 shore=p.xz*(rising?.28:.43)+drift.xz*(rising?.195:.235);
      float begin=rising?.535+.101*height+.075*spread:.041+.092*seed+.034*height;
      float end=rising?.81+.115*height+.07*seed:.207+.084*height+.074*spread;
      float u=clamp((progress-begin)/(end-begin),0.,1.);
      float arch=sin(3.141593*u);
      vec3 ice=vec3(.25,.78,1.),gold=vec3(1.,.68,.24);
      if(!rising && progress>=end){
        // The downward stream ends at the instantaneous wave height. The colliding
        // water breaks into jets, each with a separate ballistic return time.
        float radial=length(shore)+.01;
        float angle=atan(shore.y,shore.x);
        float crown=pow(.5+.5*sin(angle*11.+sin(angle*5.)*1.8),4.);
        float peak=(12.+129.*crown+30.*spread)*(.37+.63*seed);
        float age=(progress-end)/(.048+.118*sqrt(peak/166.));
        if(age>=1.||seed<.47){
          gl_Position=vec4(-3.,-3.,0.,1.);gl_PointSize=1.;tint=vec4(0.);return;
        }
        float range=age*(46.+spread*147.+crown*41.);
        vec2 outward=shore/radial;
        p.xz=shore+outward*range+vec2(outward.y,-outward.x)*(seed-.72)*range*.22;
        float takeoff=surf(shore).x;
        float landing=surf(p.xz).x;
        p.y=mix(takeoff,landing,age)-4.*peak*age*(1.-age);
        p.y=min(p.y,landing-1.);
        sprayDrop=1.;loose=1.;inFlight=1.;
        power=(.26+.69*spread)*(.51+.54*smoothstep(.02,.55,age))*(1.-smoothstep(.58,1.,age));
        col=mix(vec3(.14,.58,1.),vec3(.85,.98,1.),smoothstep(.52,.92,seed));
        if(seed>.936)col=gold;
        sz=.95+.99*seed+2.05*pow(spread,14.);
        stretch=1.+.85*abs(2.*age-1.);
      }else if(rising){
        if(progress<begin){gl_Position=vec4(-3.,-3.,0.,1.);gl_PointSize=1.;tint=vec4(0.);return;}
        // Advect the rising spray into its final silhouette. Stop with zero velocity.
        float ascend=1.-pow(1.-u,2.6);
        p.y=mix(surf(shore).x,p.y,ascend)-6.*arch*seed;
        p.xz=mix(shore,p.xz,ascend)+arch*(drift.xz*.046+vec2(shore.y,-shore.x)*.22);
        loose=1.-smoothstep(.16,1.,u);
        inFlight=smoothstep(.0,.42,loose);
        power=smoothstep(.0,.065,u)*(.061+.219*spread+.122*u);
        stretch=1.+3.65*height*pow(1.-u,1.8);
      }else if(u>0.){
        p.y=mix(p.y,surf(shore).x,u*u)-13.*arch*spread;
        p.xz=mix(p.xz,shore,u)+drift.xz*.084*arch;
        loose=smoothstep(0.,.81,u);inFlight=smoothstep(0.,.47,loose);
        power=(.21+.43*spread)*(1.-.79*smoothstep(.45,1.,u));
        stretch=1.+5.3*height*u*u;
      }
      if(sprayDrop<.5){
        vec3 spark=mix(ice,gold,step(rising?.45:.32,spread));
        col=mix(col,spark,loose);
        sz=mix(sz,.96+1.28*pow(seed,4.),loose);
      }
    }
`;
  const waterGL=`
      vec4 level=surf(p.xz);
      float foam=level.y,crest=level.z;
      float spray=pow(color.b,16.)*(.2+.8*foam);
      p.y=level.x-level.w*spray*68.-crest*spray*21.;
      float gold=step(.956-.56*exp(-abs(x)/(46.+.27*r)),color.r+.11*foam);
      col=mix(mix(vec3(.14,.51,.74),vec3(.38,.85,1.),foam),vec3(1.,.64,.23),gold);
      alpha=(.19+1.64*color.g+.31*foam)*(.27+.73*color.r)*(.64+foam*.91+spray*.54);
      float horizon=170.+1800.*smoothstep(.07,.79,sp)+immersion*740.;
      alpha*=smoothstep(-horizon,15.,z)*(1.-smoothstep(1570.,2230.,r));
      sz+=pow(color.r,14.)*1.37;
      if(immersion>0.){
        float caustic=exp(-abs(x)/(19.+.31*r))*immersion;
        float local=immersion*(1.-smoothstep(280.,700.,r));
        col=mix(col,vec3(.53,.91,1.),.68*crest);
        col+=vec3(.44,.28,.07)*caustic;
        alpha*=1.+1.9*crest+.41*local;
        alpha+=crest*(.3+.8*color.b);
        sz+=.85*crest+.33*local;
      }
`;
  return {duration,frame,wave,move,waveGL,dropGL,waterGL};
})();
