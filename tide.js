// Six stations in one continuous world. +Y points down and each station faces
// the local tangent of the circuit. Distances are in the lighthouse's units.
const Tide=(()=>{
  const {sin,cos,min,max,PI,atan2,hypot}=Math;
  const sat=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
  function ease(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
  function smoother(a,b,x){const u=sat((x-a)/(b-a));return u*u*u*(10+u*(-15+6*u))}
  // Route order follows the portfolio, irrespective of the order in which
  // the geometry buffers were built. Each departure has a different shot.
  // form, altitude, milliseconds, two lateral and two vertical control offsets
  const itinerary=[
    [0,    0,3170, -360,  740, -980,  330],
    [3, -480,4050,  420,-1190,   90,  820],
    [1,  150,2780,-1060, -480, -430, -390],
    [2,-1040,3590,  270,-1320,  610, 1220],
    [4,  220,2850, -660,  580, -650, -730],
    [5, -190,3090,-1140,  210,-1040,  410]
  ];
  const routes=[],order=itinerary.map(v=>v[0]);
  const next=id=>order[(order.indexOf(id)+1)%order.length];
  const angle=Math.PI/3,radius=4330;
  function station(a,h){return [radius*cos(a),h,-radius*sin(a)]}
  for(let i=0;i<6;i++){
    const [id,h,duration,b1,b2,y1,y2]=itinerary[i];
    const A=(i-1)*angle,B=i*angle,m=(A+B)*.5;
    const a=station(A,itinerary[(i+5)%6][1]),d=station(B,h);
    const b=[a[0]-1590*sin(A)+b1*cos(m),a[1]+y1,a[2]-1590*cos(A)-b1*sin(m)];
    const c=[d[0]+1660*sin(B)+b2*cos(m),d[1]+y2,d[2]+1660*cos(B)-b2*sin(m)];
    const v=a.map((n,k)=>3*(b[k]-n)),w=a.map((n,k)=>3*(c[k]-2*b[k]+n));
    const z=a.map((n,k)=>d[k]-3*c[k]+3*b[k]-n);
    routes[id]={A,v,w,z,duration};
  }
  // From the lighthouse, enter the dive, track sideways, rise, follow
  // the street, drift towards the plush, then pull out over the sea.
  const cuts=[5,1,2,0,3,4];
  const modeFor=to=>cuts[to];
  const motion=[
    // time lead, lens, lateral truck, pedestal, swing, tilt, roll, peak dolly
    [.084,1.10,  91, -45, .05, .031, .205,2.54], // push through separated lanes
    [-.06,.96,  334,  98,-.99,-.07,-.085,1.31], // track a billowing fabric
    [.035,1.04,-136, 232, .45, .38, .175,2.01], // lift under a cascade
    [-.04,1.02, 206,-142,-.31, .34,-.127,2.31], // crane down to traffic
    [.023,.93, -284, -52, .74, .12, .145,1.49], // rock from drift to drift
    [-.06,.93, -130,-127,-.42, .17,-.102,1.86]  // pull away over the swell
  ];
  function frame(p,to){
    const {A,v,w,z}=routes[to],mode=modeFor(to);
    const [lead,lens,truck,lift,side,crane,bank,push]=motion[mode];
    const S=(a,b)=>smoother(a,b,p);
    const pulse=(a,b,c,d)=>S(a,b)-S(c,d);
    const bend=p+lead*sin(PI*p);
    const travel=smoother(.048,.912,bend),heading=travel*angle,az=A+heading;
    // B(t+u) - B(t) of the actual path in the current station's coordinates.
    const turn=([x,y,z])=>[x*cos(az)-z*sin(az),y,x*sin(az)+z*cos(az)];
    const a1=turn(v.map((n,k)=>n+travel*(2*w[k]+3*travel*z[k])));
    const a2=turn(w.map((n,k)=>n+3*travel*z[k])),a3=turn(z);
    const wide=pulse(.024,.285,.62,.955),chase=pulse(.056,.317,.571,.911);
    const tangent=atan2(-a1[0],-a1[2]),slope=atan2(a1[1],hypot(a1[0],a1[2]));
    const pan=pulse(.08,.26,.23,.51),reveal=pulse(.46,.685,.62,.95);
    const rollIn=pulse(.058,.31,.306,.634),rollOut=pulse(.30,.64,.56,.937);
    const yaw=chase*tangent*(mode===4?.49:1)+side*wide+[-.06,-.41,.4,.24,.278,-.46][mode]*pan+
      [.204,.57,-.65,-.39,-.477,.54][mode]*reveal;
    const pitch=.085+chase*(slope-.085)+crane*wide+
      [.034,.2,-.56,.28,-.22,-.226][mode]*pan+[.027,-.185,.16,-.31,.22,.14][mode]*reveal;
    const roll=bank*(rollIn-.81*rollOut);
    const swing=mode===1||mode===4;
    const rush=swing?pulse(.165,.527,.492,.9):pulse(.048,.362,.54,.922);
    const recoil=pulse(.025,.17,.136,.435),pull=pulse(.49,.716,.62,.97);
    const zoom=1+(push-1)*rush+(swing?-.286:.119)*recoil-(mode===5?.45:.18)*pull;
    const flow=pulse(.103,.347,.62,.893),copy=1-S(.05,.21)+S(.789,.971);
    const eyeX=truck*(rollIn-.8*rollOut),eyeY=lift*(pan-.88*reveal);
    const focal=1+(lens-1)*wide+(swing?.091:-.064)*rush;
    const track=.458+wide*[.012,.057,.021,.043,.022,.053][mode]*sin(p*5.7+mode);
    const shift=(swing?.097:.046)*wide*sin(p*2*PI-1.1)*Math.sign(side);
    return {to,p,travel,wide,copy,mix:S(.14,.828),start:1-S(0,.362),flow,yaw,pitch,roll,zoom,
      mode,eyeX,eyeY,focal,a1,a2,a3,heading,spread:1,track,shift,
      arc:[sin(-heading),cos(heading),sin(angle-heading),cos(angle-heading)]};
  }

  function bind(gl,pr,shot){
    if(shot){
      gl.uniform3fv(pr.arc1,shot.a1);gl.uniform3fv(pr.arc2,shot.a2);gl.uniform3fv(pr.arc3,shot.a3);
      gl.uniform4fv(pr.localSpin,shot.arc);
      gl.uniform4f(pr.route,shot.travel,shot.flow,shot.spread,shot.mode);
    }
    gl.uniform2f(pr.truck,shot?.eyeX||0,shot?.eyeY||0);
    gl.uniform2f(pr.bank,cos(shot?.roll||0),sin(shot?.roll||0));
  }
  function arcPoint(shot,u){
    return [0,1,2].map(i=>u*(shot.a1[i]+u*(shot.a2[i]+u*shot.a3[i])));
  }
  function atStation(shot,incoming){
    const q=incoming?2:0;
    const [x,y,z]=arcPoint(shot,(incoming?1:0)-shot.travel);
    return {x,y,z,c:shot.arc[q+1],s:shot.arc[q]};
  }
  // The line renderer, floating grains and Canvas fallback share these guides.
  function rail(shot,u,lane,f=0){
    const xyz=arcPoint(shot,u);
    const v=shot.travel+u,p=shot.p,k=lane-1,m=shot.mode;
    let x,y,z=0;
    if(m===0){
      const a=6.45*v+lane*2.094+2.1*p+f*.006;
      const r=102+33*sin(10*v+lane*3)+f*1.62;
      x=r*cos(a)+31*sin(11*v);y=.79*r*sin(a)+26*cos(7*v);
    }else if(m===1){
      const a=12*v-2.4*p+.45*k;
      x=73*sin(8*v)+k*34+f*cos(a*.74);
      y=74*sin(a)+32*cos(a*1.78-lane*.54)+f*(1.65*sin(a*.64)+.23);
      z=f*.52;
    }else if(m===2){
      const a=7.3*v+1.3*k-2.2*p;
      x=73*sin(a+.22)+32*k+f*(1.65*cos(v*5)+.56);
      y=126*cos(8*v+1.13*k)-36*sin(a*2)+f*.54;
      z=-f*.7;
    }else if(m===3){
      x=88*k+67*sin(v*6.45)+f*.86;
      y=59*cos(v*9.74)-33+1.3*f*sin(v*4.6)+k*16;
    }else if(m===4){
      const a=v*13.73-1.9*p+lane*1.66;
      x=98*cos(a*.77)+22*sin(26*v)+1.36*f*sin(a);
      y=42*sin(a)+26*cos(a*.54)+k*48+1.93*f*cos(a*.63);
      z=39*cos(a);
    }else{
      const a=v*6.28+1.28*k-p;
      x=65*cos(a)+k*44+f*2.4;
      y=91*sin(8*v+.52*k)+f*.82*cos(v*7)+17*cos(2.32*a);
    }
    xyz[0]+=x;xyz[1]+=155+y;xyz[2]+=z;
    return xyz;
  }

  const waveGL=`
  uniform float aim,immersion;
  uniform vec3 arc1,arc2,arc3;
  uniform vec2 bank,truck;
  uniform vec4 route,localSpin;
  varying float stretch;
  vec3 arcAt(float u){return u*(arc1+u*(arc2+u*arc3));}
  vec3 twist(vec3 p,vec2 sc){
    return vec3(p.x*sc.y+p.z*sc.x,p.y,-p.x*sc.x+p.z*sc.y);
  }
  vec4 surf(vec2 p){
    float x=p.x,z=p.y,r=length(p),t=origin.w;
    float phase=x*.0077-z*.009+t*.48;
    float ridge=sin(phase)+.65*sin(phase*1.87-z*.004+t*.23)+.33*cos(phase*3.47+t*.65);
    float rip=sin(.034*x+z*.044-t*.8)+.6*sin(.064*x-.038*z+t*1.3);
    float swell=smoothstep(90.,730.,r);
    float foam=smoothstep(.15,1.,-.65*ridge+.22*rip);
    float y=362.+(ridge*.87+rip*.15)*(4.+swell*52.)-swell*(23.+25.*sin(.008*x+.35*t));
    return vec4(y,foam,0.,swell);
  }
  `;
  const dropGL=`
    float inFlight=0.,power=1.;
    if(subject && progress>0.){
      float grain=info.w,seed=drift.w;
      float depart=smoothstep(.012+.112*grain,.151+.16*grain,progress);
      float level=clamp((356.-finishPos.y)/420.,0.,1.);
      float arrive=smoothstep(.586+.10*level+.068*seed,.824+.10*level+.074*grain,progress);
      if(finishPos.w==8.)arrive=smoothstep(.603+.084*level+.05*seed,.808+.077*level+.041*grain,progress);
      if(finishPos.w>=11.)arrive=smoothstep(.61+.063*level+.04*seed,.838+.035*level+.012*grain,progress);
      float travel=route.x;
      bool homeward=progress>.50;
      vec2 spin=homeward?localSpin.zw:localSpin.xy;
      if(homeward){
        p=finishPos.xyz;kind=finishPos.w;norm=finishInfo;
        col=finishColor.rgb;sz=finishColor.w;
      }
      vec3 center=vec3(0.,155.,0.);
      p=center+twist(p-center,spin)+arcAt((homeward?1.:0.)-travel);
      norm.xyz=twist(norm.xyz,spin);
      loose=depart*(1.-arrive);
      if(loose>0.){
        float lane=floor(seed*2.999);
        float latent=fract(grain*17.1+seed*53.9);
        float longitudinal=fract(3.0*seed)-.5;
        float u=longitudinal*(.22+.43*route.y)+(.064-.178*travel);
        u=clamp(u,-travel-.025,1.025-travel);
        float v=travel+u, k=lane-1., m=route.w;
        vec3 rail=arcAt(u)+center;
        vec3 tintA;
        float radiusScale, intensity, dotSize;
        if(m==0.){
          float a=6.45*v+lane*2.094+2.1*progress;
          float r=102.+33.*sin(10.*v+lane*3.);
          rail.x+=r*cos(a)+31.*sin(11.*v);
          rail.y+=.79*r*sin(a)+26.*cos(7.*v);
          tintA=lane<.5?vec3(.14,.59,1.):lane<1.5?vec3(1.,.64,.25):vec3(.27,.32,1.);
          radiusScale=1.08;intensity=.91;dotSize=1.;
        }else if(m==1.){
          float a=12.*v-2.4*progress+.45*k;
          rail.x+=73.*sin(8.*v)+k*34.;
          rail.y+=74.*sin(a)+32.*cos(a*1.78-lane*.54);
          tintA=lane<.5?vec3(.37,.97,1.):lane<1.5?vec3(.17,.53,1.):vec3(.72,.48,1.);
          radiusScale=.76;intensity=.62;dotSize=.87;
        }else if(m==2.){
          float a=7.3*v+1.3*k-2.2*progress;
          rail.x+=73.*sin(a+.22)+32.*k;
          rail.y+=126.*cos(8.*v+1.13*k)-36.*sin(a*2.);
          tintA=lane<.5?vec3(1.,.72,.26):lane<1.5?vec3(.22,.63,1.):vec3(1.,.53,.28);
          radiusScale=1.35;intensity=.91;dotSize=1.16;
        }else if(m==3.){
          rail.x+=88.*k+67.*sin(v*6.45);rail.y+=59.*cos(v*9.74)-33.+k*16.;
          tintA=lane<.5?vec3(.09,.69,.99):lane<1.5?vec3(1.,.37,.21):vec3(1.,.74,.24);
          radiusScale=.46;intensity=.54;dotSize=.76;
        }else if(m==4.){
          float a=v*13.73-1.9*progress+lane*1.66;
          rail.x+=98.*cos(a*.77)+22.*sin(26.*v);
          rail.y+=42.*sin(a)+26.*cos(a*.54)+k*48.;
          rail.z+=39.*cos(a);
          tintA=lane<.5?vec3(1.,.38,.25):lane<1.5?vec3(1.,.73,.29):vec3(.35,.58,1.);
          radiusScale=1.61;intensity=.77;dotSize=1.24;
        }else{
          float a=v*6.28+1.28*k-progress;
          rail.x+=65.*cos(a)+k*44.;rail.y+=91.*sin(8.*v+.52*k)+17.*cos(2.32*a);
          tintA=lane<.5?vec3(.14,.59,.96):lane<1.5?vec3(.31,.86,.91):vec3(1.,.74,.38);
          radiusScale=.9;intensity=.68;dotSize=.94;
        }
        float swirl=grain*31.416+(m==4.?-5.:9.)*progress+5.*u;
        float fringe=pow(1.-latent,4.);
        float radius=(3.+14.*grain+fringe*(62.+112.*route.y))*radiusScale;
        rail+=vec3(cos(swirl),sin(swirl),.69*cos(swirl*1.7))*radius;
        rail+=drift.xyz*(.012+.12*fringe);
        if(m==2.)rail.y+=sin(grain*56.-9.*progress)*(16.+104.*fringe);
        if(m==1.)rail.y+=.79*drift.y*sin(v*7.68+5.*progress)*.18;
        float wake=sin(loose*3.141593);
        p=mix(p,rail,loose)+drift.xyz*wake*.139;

        inFlight=smoothstep(.0,.58,loose);
        col=mix(col,mix(tintA,vec3(.8,.93,1.),.38*pow(grain,5.)),inFlight);
        float sparkle=pow(fract(grain*227.73),18.);
        power=intensity*(.125+.21*fringe+.37*sparkle)*(.94+.26*sin(78.*seed+9.*progress));
        sz=mix(sz,dotSize*(.84+.62*grain+1.35*sparkle),inFlight);
      }
    }
  `;
  const waterGL=`
      vec4 level=surf(p.xz);
      float foam=level.y;
      float spray=pow(color.b,16.)*(.2+.8*foam);
      p.y=level.x-level.w*spray*68.;
      float gold=step(.956-.56*exp(-abs(x)/(46.+.27*r)),color.r+.11*foam);
      col=mix(mix(vec3(.14,.51,.74),vec3(.38,.85,1.),foam),vec3(1.,.64,.23),gold);
      alpha=(.19+1.64*color.g+.31*foam)*(.27+.73*color.r)*(.64+foam*.91+spray*.54);
      float horizon=170.+1800.*smoothstep(.07,.79,sp);
      alpha*=smoothstep(-horizon,15.,z)*(1.-smoothstep(1570.,2230.,r));
      alpha*=(1.-immersion)*mix(.41,1.,tower);
      sz+=pow(color.r,14.)*1.37;
  `;
  function wave(x,z,t){
    const s=ease(90,730,hypot(x,z)),q=x*.0077-z*.009+t*.48;
    return 362+(sin(q)+.65*sin(q*1.87-z*.004+t*.23)+.33*cos(q*3.47+t*.65))*(4+s*52)-s*(23+25*sin(.008*x+.35*t));
  }
  function move(shot,x,y,z,endHeight,jitter,grain,seed,sz,out){
    const {p,travel,flow,arc}=shot;
    const level=sat((356-endHeight)/420);
    const loose=ease(.012+.112*grain,.151+.16*grain,p)*(1-ease(.586+.10*level+.068*seed,.824+.10*level+.074*grain,p));
    const k=p>.5?2:0,center=arcPoint(shot,(k?1:0)-travel);
    const u=max(-travel-.025,min(1.025-travel,(seed*3%1-.5)*(.22+.43*flow)+.064-.178*travel));
    const pt=rail(shot,u,Math.floor(seed*2.999),sin(37*grain+9*p)*42);
    out.x=mix(center[0]+x*arc[k+1]+z*arc[k],pt[0]+jitter*.16,loose);
    out.y=mix(center[1]+y,pt[1]+sin(grain*127)*38,loose);
    out.z=mix(center[2]-x*arc[k]+z*arc[k+1],pt[2],loose);
    out.size=mix(sz,1.24,loose);
    out.alpha=1-loose*.73;
  }
  return {routes,next,modeFor,frame,bind,rail,atStation,wave,move,waveGL,dropGL,waterGL};
})();

// Project real 3D filaments alongside the grains. A strip has a hot spine,
// a much broader translucent sheath and textured dots at different depths.
function pharosStreams(gl,ctx,project){
  const {max,min,abs,sin,cos,hypot,sqrt,exp,PI}=Math;
  const smooth=(a,b,u)=>{const r=min(1,max(0,(u-a)/(b-a)));return r*r*(3-2*r)};
  const a=new Float32Array(51000*9);
  let program,buffer,count=0,screen,band;
  let seed=15003;
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const grains=Array.from({length:1170},()=>[rng(),rng(),rng(),rng(),rng()]);
  // Keep the shaft, loose sparks and filaments in the same light.
  const lights=[
    [0x2496ff,0xffa443,0x4552ff],
    [0x5bf8ff,0x2b89ff,0xb97bff],
    [0xffb845,0x38a1ff,0xff8747],
    [0x17b0fc,0xff5e36,0xffbd3d],
    [0xff613f,0xffba4a,0x5994ff],
    [0x2496f4,0x50dce8,0xffbd61]
  ].map(colors=>{
    const hues=colors.map(n=>[n>>16,n>>8&255,n&255].map(v=>v/255));
    return {hues,cores:hues.map(rgb=>rgb.map(v=>.49+.51*v)),
      hex:colors.map(n=>'#'+n.toString(16).padStart(6,'0'))};
  });
  let hues,cores,hex;
  function inkFor(mode){({hues,cores,hex}=lights[mode])}

  function restore(){program=buffer=null}
  function init(){
    program=gl.createProgram();
    function attach(type,source){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec4 point,ink;
      attribute float mode;
      uniform vec2 screen;
      varying vec4 col;
      varying vec3 uv;
      void main(){
        gl_Position=vec4(point.xy/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
        uv=vec3(point.zw,mode);col=ink;
      }`);
    attach(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec4 col;
      varying vec3 uv;
      void main(){
        vec3 rgb=col.rgb;
        float k;
        if(uv.z<-.5){
          float r=length(uv.xy);
          float blur=clamp(-uv.z-1.,0.,1.);
          k=mix(exp(-6.*r*r),.66+.44*smoothstep(.36,.83,r),blur)*(1.-smoothstep(.43,1.,r));
          rgb+=vec3(.16,.13,.1)*exp(-6.*r*r);
        }else{
          float v=abs(uv.x);
          k=exp(-5.*v*v);
          if(uv.z>.1){
            float light=exp(-124.*v*v);
            k=.24*k+.27*exp(-24.*v*v)+light;
            rgb=mix(rgb,vec3(.87,.965,1.),light*.59);
          }
        }
        gl_FragColor=vec4(rgb,.1)*k*col.a;
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    for(const key of ['point','ink','mode'])program[key]=gl.getAttribLocation(program,key);
    screen=gl.getUniformLocation(program,'screen');
    buffer=gl.createBuffer();
  }
  function vertex(x,y,u,v,col,gain,mode){
    a[count++]=x;a[count++]=y;a[count++]=u;a[count++]=v;
    a[count++]=col[0];a[count++]=col[1];a[count++]=col[2];a[count++]=gain;a[count++]=mode;
  }
  function flush(){
    if(!count)return;
    if(!program)init();
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,count),gl.DYNAMIC_DRAW);
    for(const [key,n,off] of [['point',4,0],['ink',4,16],['mode',1,32]]){
      const loc=program[key];gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,n,gl.FLOAT,false,36,off);
    }
    gl.uniform2f(screen,band.W,band.H);
    gl.drawArrays(gl.TRIANGLES,0,count/9);
    count=0;
  }
  // A circle of confusion, elongated along the direction of travel.
  function grain(x,y,r,tx,ty,col,alpha,blur){
    if(alpha<.004||x<-120||x>band.W+120||y<-120||y>band.H+120)return;
    if(!gl){
      ctx.fillStyle='rgb('+col.map(v=>Math.floor(v*255)).join(',')+')';ctx.globalAlpha=min(1,alpha);
      ctx.beginPath();ctx.arc(x,y,r*.6,0,2*PI);ctx.fill();return;
    }
    if(count+54>a.length)flush();
    const n=hypot(tx,ty)||1,ox=-ty*r/n,oy=tx*r/n;
    const bx=tx*(1+r/n),by=ty*(1+r/n),m=-1-blur;
    vertex(x-bx-ox,y-by-oy,-1,-1,col,alpha,m);
    vertex(x-bx+ox,y-by+oy,-1,1,col,alpha,m);
    vertex(x+bx+ox,y+by+oy,1,1,col,alpha,m);
    vertex(x+bx+ox,y+by+oy,1,1,col,alpha,m);
    vertex(x+bx-ox,y+by-oy,1,-1,col,alpha,m);
    vertex(x-bx-ox,y-by-oy,-1,-1,col,alpha,m);
  }
  // Offsets use the projected tangent at each vertex, giving hairlines
  // continuous joins through the bends even when close to the lens.
  function strip(points,radius,power,lane,style=1){
    if(!gl){
      ctx.lineWidth=max(.8,radius*.15);ctx.strokeStyle=hex[lane];
      ctx.globalAlpha=min(1,power*.77);ctx.beginPath();
      for(const p of points){if(p.d>90&&p.a>.06)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)}
      ctx.stroke();return;
    }
    const col=style===2?cores[lane]:hues[lane];
    let x0=0,y0=0,x1=0,y1=0,last=0;
    if(count+points.length*54>a.length)flush();
    for(let i=0;i<points.length;i++){
      const pt=points[i],prev=points[i-1]||pt,next=points[i+1]||pt;
      const dx=next.x-prev.x,dy=next.y-prev.y;
      const thickness=radius*pt.width;
      const k=thickness/max(.001,hypot(dx,dy));
      const a0=pt.x-dy*k,b0=pt.y+dx*k,a1=pt.x+dy*k,b1=pt.y-dx*k;
      const light=power*pt.a;
      if(i&&pt.d>54&&prev.d>54&&(last>.002||light>.002)&&
        !(min(pt.x,prev.x)>band.W+210||max(pt.x,prev.x)<-210||min(pt.y,prev.y)>band.H+210||max(pt.y,prev.y)<-210)){
        vertex(x0,y0,-1,0,col,last,style);
        vertex(x1,y1,1,0,col,last,style);
        vertex(a0,b0,-1,0,col,light,style);
        vertex(a0,b0,-1,0,col,light,style);
        vertex(x1,y1,1,0,col,last,style);
        vertex(a1,b1,1,0,col,light,style);
      }
      x0=a0;y0=b0;x1=a1;y1=b1;last=light;
    }
  }
  // Strands per lane, bloom, grain count, depth, streak, drift and phase.
  const currents=[
    [12,1.05,1170,148,3.38, .93,22],
    [19, .58, 722,104, .49, .39,11],
    [ 9, .89, 986,197,1.04,-.52,17],
    [ 6, .71, 637, 54,3.32,1.32,34],
    [14, .64, 912,157, .34,-.35,10],
    [11, .84, 790,122,1.26, .75,15]
  ];
  function fly(shot,time){
    const {travel,p,mode}=shot;
    const energy=smooth(.047,.233,p)*(1-smooth(.622,.805,p));
    if(energy<.003)return;
    const [lines,glow,dots,spread,streak,rate,hz]=currents[mode];
    const start=max(-.56,-travel-.06),end=min(.68,1.018-travel);
    const step=(end-start)/138,veil=mode===1||mode===4;
    for(let lane=0;lane<3;lane++){
      const gain=energy*glow*[1,.87,.77][lane];
      for(let j=0;j<lines;j++){
        const pts=[];
        const fine=j===0?0:(j%2?-1:1)*(2.25+j**1.34*(veil?1.42:1.64));
        for(let i=0;i<=138;i++){
          const u=start+i*step,world=travel+u;
          const xyz=Tide.rail(shot,u,lane,fine*(.86+.32*sin(12*world+j*3.23+time*.47)));
          const pt=project(...xyz),d=pt.d;
          const width=min(3.3,max(.33,pt.scale**.76));
          const bright=.59+.41*cos(hz*world-9*p+lane*2+j*.66);
          const taper=smooth(0,21,i)*(1-smooth(110,138,i))*smooth(68,320,d)*(1-smooth(1800,3280,d));
          pt.a=taper*(.49+bright*.68)*(1-.45*smooth(2,6,pt.scale));
          if(mode===3&&j>0)pt.a*=smooth(-.51,.1,sin(76*world-24*p+j+lane));
          if(mode===2&&j>4)pt.a*=.22+bright;
          pt.width=width*(.68+.41*bright);
          pts.push(pt);
        }
        if(j===0){
          strip(pts,145,gain*.125,lane,0);
          strip(pts,52,gain*.235,lane,0);
          strip(pts,veil?14:22,gain*.63,lane,1);
          strip(pts,2.7,gain*.48,lane,2);
        }else{
          strip(pts,j===2?5:1.31+(j%3)*.42,gain*(j>6?.204:.37),lane,0);
          if(veil||j<5)strip(pts,12+j*1.26,gain*(veil?.084:.055),lane,0);
        }
      }
    }
    // The camera passes long pinstripes, hanging gold rain or drifting dust.
    const limit=band.small?Math.ceil(dots*.65):dots;
    for(let i=0;i<limit;i++){
      const [seed,v,q,r,w]=grains[i],lane=i%3;
      const u=(1+seed+rate*travel)%1-.36;
      if(u<start||u>end)continue;
      const radius=10+q*q*spread;
      const fine=(v-.5)*radius*2;
      const xyz=Tide.rail(shot,u,lane,fine),behind=Tide.rail(shot,u-.002,lane,fine);
      const x=sin(i*1.83+(veil?p*1.7:0))*radius;
      const y=cos(i*.39+(mode===2?p*5:0))*radius;
      xyz[0]+=x;xyz[1]+=y;
      const at=project(...xyz);
      if(at.d<60||at.d>2100)continue;
      const speed=1-smooth(115,923,at.d);
      const tail=project(behind[0]+x,behind[1]+y,behind[2]);
      const dx=tail.x-at.x,dy=tail.y-at.y+(mode===2?9*r:0);
      const focus=1-smooth(128,667,at.d);
      const length=(.18+1.3*speed*r)*streak*min(2.8,30/max(1,hypot(dx,dy)));
      const size=(.98+(veil?4.79:2.89)*r**4)*min(4,sqrt(at.scale))*(1+1.57*focus);
      const intensity=energy*smooth(70,205,at.d)*(1-smooth(1260,2100,at.d))*smooth(start,start+.05,u)*(1-smooth(end-.079,end,u));
      grain(at.x,at.y,size,dx*length,dy*length,cores[lane],intensity*(.16+.72*w)*(1-.59*focus),focus*.48);
      if(mode===0&&r>.72){
        // Out-of-focus streaks widen at the sides of the passing lens.
        grain(at.x,at.y,size*4.3,dx*length*1.35,dy*length*1.35,
          hues[lane],intensity*(.035+.152*speed),focus*.32);
      }
      if(mode===2&&q>.72){
        // Narrow vertical dashes break away from the rising column.
        grain(at.x,at.y,1+2.18*r,.11,4+21*q*q,cores[lane],intensity*.43*(.5+w),0);
      }
      if(mode===4&&w>.44){
        grain(at.x,at.y,(2.4+13*v**4)*min(2.9,sqrt(at.scale)),.05,.02,
          hues[lane],intensity*(.15+.2*r),.62);
      }
      if(r>.72)grain(at.x,at.y,size*3.1,dx*length,dy*length,hues[lane],intensity*.11,0);
    }
  }

  // Trace occupied cells from the arrival view. Cells hold ACTUAL POINT
  // indices, so a contour follows the sculpture when the lens turns. Keep
  // only the current destination, including across the flight/idle boundary.
  let subject,strokes;
  function silhouette(id,cloud,view){
    const N=192,area=N*N,marks=new Int32Array(area),detail=new Int32Array(area);
    const depths=new Float32Array(area).fill(Infinity);
    const cs=cos(view.yaw),sn=sin(view.yaw),cp=cos(view.pitch),sp=sin(view.pitch);
    const step=[2.76,3.68,5.26,2.79,5.41,2.54][id];
    const f=1350,grid=f/step;
    for(let i=0;i<cloud.length;i+=12){
      const kind=cloud[i+3];
      if(id===0?kind!==1:!cloud.surface[i/12]||kind===10)continue;
      const x=cloud[i],y=cloud[i+1]-155,z=cloud[i+2];
      if((id===2&&y>188)||(id===4&&y>46))continue;
      const depth=x*sn+z*cs,d=f+y*sp-depth*cp;
      const a=Math.floor(N/2+(x*cs-z*sn)*grid/d);
      const b=Math.floor(N/2+(y*cp+depth*sp)*grid/d);
      if(a<3||b<3||a>=N-3||b>=N-3)continue;
      const j=a+b*N;
      if(d>=depths[j])continue;
      depths[j]=d;marks[j]=i+1;
      // Balconies / glass / bridge / forward armour / cars / printed face.
      const accent=id===0?abs(y+140)<19||abs(y+28)<5||abs(y-60)<5:
        id===1?cloud.surface[i/12]===2:
        id===2?z+x*.44>146&&y>32:
        id===3?depth>63:
        id===4?y<19:kind>=11;
      detail[j]=accent?i+1:0;
    }
    const paths=[];
    function trace(source,secondary){
      // Seal sub-pixel holes, then walk the directed boundary of the union.
      const filled=source.slice(),gaps=[-1,1,-N,N,-N-1,-N+1,N-1,N+1];
      for(let j=2*N;j<area-2*N;j++)if(!source[j]){
        for(let a=0;a<8;a++)if(source[j+gaps[a]]){filled[j]=source[j+gaps[a]];break}
      }
      const edges=new Map();
      function segment(from,to,i){edges.set(from,{to,i,next:edges.get(from)})}
      for(let j=N;j<area-N;j++){
        const i=filled[j]-1;if(i<0)continue;
        if(!filled[j-N])segment(j,j+1,i);
        if(!filled[j+1])segment(j+1,j+N+1,i);
        if(!filled[j+N])segment(j+N+1,j+N,i);
        if(!filled[j-1])segment(j+N,j,i);
      }
      const loops=[];
      while(edges.size){
        const start=edges.keys().next().value;
        let j=start;
        const ring=[];
        do{
          const e=edges.get(j);if(!e)break;
          if(e.next)edges.set(j,e.next);else edges.delete(j);
          if(e.i!==ring[ring.length-1])ring.push(e.i);
          j=e.to;
        }while(j!==start);
        if(ring.length>=(secondary?22:31))loops.push(ring);
      }
      loops.sort((a,b)=>b.length-a.length);
      for(const ring of loops.slice(0,secondary?4:5)){
        const n=ring.length,radius=min(5,Math.floor(n/9));
        const curve=ring.map((_,i)=>{
          let x=0,y=0,z=0;
          for(let j=-radius;j<=radius;j++){
            const k=ring[(i+j+n)%n],wt=(radius+1-abs(j))/(radius+1)**2;
            x+=wt*cloud[k];y+=wt*cloud[k+1];z+=wt*cloud[k+2];
          }
          return [x,y,z];
        });
        const pieces=max(1,Math.round(n/73));
        for(let k=0;k<pieces;k++){
          const start=Math.floor(k*n/pieces),stop=Math.floor((k+1)*n/pieces);
          const path=curve.slice(start,stop);
          path.push(curve[stop%n]);
          if((k+secondary)%2)path.reverse();
          paths.push({path,secondary});
        }
      }
    }
    trace(marks,0);trace(detail,1);
    return paths;
  }

  // The selected fan of filaments fades with a quintic ease-out.
  const fadeTime=1.58;
  const soften=(a,b,x)=>{
    const k=min(1,max(0,(x-a)/(b-a)));
    return k*k*k*(10+k*(-15+6*k));
  };
  // Hand the light from the travel lanes to a few leading points on the
  // silhouette. Each moving tail is reeled in along its own curved route.
  function handoff(shot,anchor,lane,seed,power){
    const {p}=shot;
    const a=smooth(.637,.753,p)*(1-soften(.792,.95,p))*power;
    if(a<.003)return;
    const start=soften(.704+.046*seed,.939+.024*seed,p);
    const [x,y,z]=anchor;
    const pts=[],copies=band.small?2:3;
    for(let j=0;j<copies;j++){
      pts.length=0;
      for(let i=0;i<=66;i++){
        const v=i/66,u=start+(1-start)*v;
        const rail=Tide.rail(shot,-.268+.271*u,lane,j*(j===1?9:-12));
        const join=soften(.106,1.07,u),bend=sin(PI*u)**2;
        const pt=project(rail[0]+(x-rail[0])*join+68*(seed-.5)*bend,
          rail[1]+(y-rail[1])*join+((lane-1)*93+39*j-19)*bend,
          rail[2]+(z-rail[2])*join-106*bend);
        const dust=.65+.42*cos(10*u-16*p+seed*4);
        const focus=smooth(94,382,pt.d)*(1-smooth(1900,3120,pt.d));
        const b=band.copy,margin=max(0,b.x-pt.x,pt.x-b.right,b.y-pt.y,pt.y-b.bottom);
        pt.a=focus*(1-(1-smooth(0,96,margin))*.97*shot.copy)*dust*
          smooth(0,.29,v)*(1-smooth(.8,1,v));
        pt.width=min(2.5,max(.43,pt.scale**.71))*(1-.45*v);
        pts.push(pt);
        if(!j&&i&&pt.a>.03){
          const [r,c,w]=grains[lane*93+i];
          const radius=(2+27*r)*(1-join);
          const prev=pts[i-1];
          grain(pt.x+radius*cos(c*6.28),pt.y+radius*sin(c*6.28),
            (1+4.1*r**3)*pt.width,(pt.x-prev.x)*.24+.02,(pt.y-prev.y)*.24,
            cores[lane],pt.a*a*w,.14);
        }
      }
      if(!j){
        strip(pts,63,a*.21,lane,0);
        strip(pts,18,a*.54,lane,1);
      }
      strip(pts,j?2.3:3.4,a*(j?.45:.89),lane,2);
    }
  }

  function settle(id,shot,age){
    const progress=shot?.p??1,phase=progress+age*.22;
    const offset=shot&&Tide.atStation(shot,true);
    const gain=smooth(.605,.774,progress)*(1-soften(.02,fadeTime,age));
    if(gain<.001)return;
    const {copy}=band;
    for(let k=0;k<strokes.length;k++){
      const {path,secondary}=strokes[k],last=path.length-1;
      const [jitter,wave,bias]=grains[k%grains.length];
      const lane=id===5?(secondary?1:k%2):k%3;
      const paint=gain*(secondary?.63:1);
      const tip=(phase-.694-.075*jitter-.021*secondary)/.236;
      const pts=[];
      for(let i=0;i<=last;i++){
        const v=i/last;
        let [x,y,z]=path[i];
        const level=min(1,max(0,(356-y)/420));
        const start=.598+.077*level+.039*jitter;
        const end=.783+.098*level+.057*jitter;
        const gather=soften(start,end+.040*v,progress);
        if(offset){
          const X=x*offset.c+z*offset.s,Z=z*offset.c-x*offset.s;
          x=X+offset.x;y+=offset.y;z=Z+offset.z;
          if(gather<1){
            // Take the local rail and open out onto the matching point.
            // The sinusoidal displacement and its velocity vanish at both ends.
            const u=-(.11+.123*wave)*(1-v)+.018*v;
            const p=Tide.rail(shot,u,lane,(bias-.5)*38);
            const bend=sin(PI*gather)**2;
            x=p[0]+(x-p[0])*gather+67*(wave-.5)*bend;
            y=p[1]+(y-p[1])*gather+86*(bias-.5)*bend;
            z=p[2]+(z-p[2])*gather-36*bend;
          }
        }
        if(i===0&&shot&&!secondary&&k<6)
          handoff(shot,[x,y,z],lane,wave,k<3?1:.57);
        const pt=project(x,y,z),d=pt.d;
        const margin=max(0,copy.x-pt.x,pt.x-copy.right,copy.y-pt.y,pt.y-copy.bottom);
        const safe=1-(1-smooth(0,88,margin))*.91*(shot?.copy??1);
        const depth=smooth(74,385,d)*(1-smooth(1870,3170,d));
        const halo=exp(-((v-tip+.041)**2)/.019);
        const pulse=.5+.5*sin(v*8+11*wave-13*phase);
        const alpha=(.35+.65*smooth(0,.21,v)*(1-smooth(.74,1,v)))*
          (.29+.71*gather)*(.64+.36*pulse+.48*halo);
        const width=.84+.31*pulse+.46*halo;
        pt.width=min(2,max(.53,pt.scale**.67))*width;
        pt.a=safe*depth*alpha;
        pts.push(pt);
        if(!i||pt.a*paint<.016)continue;
        const prev=pts[i-1],dx=pt.x-prev.x,dy=pt.y-prev.y;
        const [a,b,r,s]=grains[(k*103+i)%grains.length];
        const dist=(1-gather)*(4+54*r)+gather*(1+7*s);
        const x1=pt.x+dist*cos(a*6.28),y1=pt.y+dist*sin(a*6.28);
        const power=pt.a*paint;
        if(r>.41)grain(x1,y1,(.91+2.46*r**3)*pt.width,.45*dx+.02,.45*dy,
          cores[lane],power*.62*(.48+b),0);
        if(halo>.47&&i%3===0)grain(pt.x,pt.y,7*pt.width,.4*dx+.01,.4*dy,
          cores[lane],power*halo*.48,0);
      }
      strip(pts,22,paint*.22,lane,0);
      strip(pts,7,paint*.58,lane,1);
      strip(pts,1.83,paint*.69,lane,2);
    }
  }
  function draw(stage,shot,form,clock,age,cloud,view){
    if(!shot&&age>=fadeTime)return;
    band=stage;count=0;
    const id=shot?.to??form;
    inkFor(shot?.mode??Tide.modeFor(id));
    if((!shot||shot.p>.55)&&subject!==cloud){
      strokes=silhouette(id,cloud,view);
      subject=cloud;
    }
    if(!gl){ctx.save();ctx.globalCompositeOperation='lighter'}
    if(shot)fly(shot,clock);
    if(!shot||shot.p>.605)settle(id,shot,shot?0:age);
    if(gl)flush();else ctx.restore();
  }
  return {draw,restore,fadeTime};
}
