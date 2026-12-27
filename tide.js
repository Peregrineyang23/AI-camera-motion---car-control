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
    const shot={to,p,travel,wide,copy,mix:S(.14,.828),start:1-S(0,.362),flow,yaw,pitch,roll,zoom,
      mode,eyeX,eyeY,focal,a1,a2,a3,track,shift,
      arc:[sin(-heading),cos(heading),sin(angle-heading),cos(angle-heading)]};
    grow(shot);
    return shot;
  }

  function bind(gl,pr,shot){
    if(shot){
      gl.uniform3fv(pr.arc1,shot.a1);gl.uniform3fv(pr.arc2,shot.a2);gl.uniform3fv(pr.arc3,shot.a3);
      gl.uniform4fv(pr.localSpin,shot.arc);
      gl.uniform3fv(pr.stems,shot.stems);
      gl.uniform2fv(pr.limits,shot.limits);
      gl.uniform3fv(pr.petals,palette[shot.mode]);
      gl.uniform2f(pr.route,shot.travel,shot.flow);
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
  // A travelling volume of light. Each cubic spine is sampled once per
  // frame. The GPU particle field, the threads and Canvas use the same knots.
  const spans=16,stride=spans+3;
  // Reuse one buffer for the current frame and its draw calls.
  const stems=new Float32Array(stride*3*3),limits=new Float32Array(6);
  const lightRoutes=[
    // Heading, half-wave, phase, span, depth, opening, turn
    [ 3.37,166, .51,1670, 137, 142,-.94],
    [ -.15,125,1.49,1910, 118, 128, .58],
    [-1.15,173, .45,1390, 236, 135, .72],
    [ 2.88,121,2.43,1800, 154, 102,-.91],
    [ -.38,128, .92,1510, 166,  97, .81],
    [ 3.38,126, .22,1730, 196, 103,-.52]
  ];
  function grow(shot){
    const {p,travel,mode,zoom}=shot;
    const [angle,height,phase,length,relief,spread,turn]=lightRoutes[mode];
    const go=ease(.032,.842,p);
    const center=.76*go+.24*travel;
    const r=angle+turn*(p-.45),c=cos(r),s=sin(r);
    const sc=zoom**(-.77);
    // Allow the camera to overtake the foreground of the curve. Its full
    // rotation and off-axis lens are applied later by project().
    const a=shot.yaw*.80,b=(shot.pitch-.085)*.8;
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    const tail=.86*smoother(.411,.945,p)+.14*smoother(.238,.913,p);
    const end=ease(.018,.722,p);
    const sprout=.114*sin(PI*ease(.046,.37,p));
    const reach=1-.81*ease(.748,.92,p);
    const origin=atStation(shot,false),goal=atStation(shot,true);
    const root=1-ease(.056,.205,p),landing=ease(.631,.841,p);
    const tx=origin.x*root+goal.x*landing,ty=origin.y*root+goal.y*landing;
    const tz=origin.z*root+goal.z*landing;
    for(let lane=0;lane<3;lane++){
      const k=lane===0?0:lane===1?1:-1;
      const head=sat(end+sprout+.221*sin(PI*end)-lane*.044*(1-ease(.55,.79,p)));
      limits[2*lane]=min(head,tail);limits[2*lane+1]=head;
      for(let j=0;j<stride;j++){
        const v=(j-1)/spans,u=v-center;
        const f=v*7.16+phase+1.2*p,h=sin(PI*v);
        const open=spread*h;
        const along=u*length+height*.95*cos(f+.13)+k*open*.45*sin(f*1.62);
        const across=height*sin(f+.02)+height*.32*cos(1.81*f+.91)+k*open*(.42+.78*cos(1.04*f-2.55*p+.26*k));
        const depth=-u*728+relief*cos(.93*f+.3)+k*open*.88;
        const x=(c*along-s*across)*sc*reach;
        const y=((s*along+c*across)*.86-17*sin(PI*p))*sc*reach;
        const z=depth*sc*reach;
        const Z=z*cb+y*sb;
        const i=(stride*lane+j)*3;
        stems[i]=x*ca+Z*sa+tx;
        stems[i+1]=155+y*cb-z*sb+ty;
        stems[i+2]=Z*ca-x*sa+tz;
      }
    }
    shot.stems=stems;shot.limits=limits;shot.phase=phase;
  }
  function rail(shot,v,lane,offset=0){
    const x=sat(v)*spans,i=min(spans-1,Math.floor(x)),u=x-i;
    const a=(lane*stride+i)*3,b=a+3,c=a+6,d=a+9;
    const knots=shot.stems;
    const A=u*(u*(1-.5*u)-.5),B=1+u*u*(1.5*u-2.5);
    const C=u*(.5+u*(2-1.5*u)),D=u*u*(.5*u-.5);
    const read=k=>A*knots[a+k]+B*knots[b+k]+C*knots[c+k]+D*knots[d+k];
    return [read(0)+offset*.3,read(1)+offset,read(2)-offset*.52];
  }
  const palette=[
    [0x45c6e8,0xbd83de,0xe9b48c],[0x57cee5,0x858fe1,0xd5a1bd],
    [0x61b9ed,0xb587db,0xf2c48d],[0x7cbfe4,0xe097ba,0xdeb48c],
    [0xb283ef,0x65c9e0,0xe693c9],[0x65ccde,0xe1ba89,0x9891ed]
  ].map(row=>new Float32Array(row.flatMap(n=>[n>>16,n>>8&255,n&255].map(x=>x/255))));

  const waveGL=`
  // 3 lanes, each with 16 spans plus its 3 control points.
  uniform vec3 stems[57];
  uniform vec2 limits[3];
  uniform vec3 petals[3];
  vec3 stemAt(int lane,float v){
    float x=clamp(v,0.,1.)*16.;
    int j=int(min(15.,floor(x)));
    float u=x-float(j);
    int i=19*lane+j;
    vec3 a=stems[i],b=stems[i+1],c=stems[i+2],d=stems[i+3];
    return b+.5*u*(c-a+u*(2.*a-5.*b+4.*c-d+u*(3.*(b-c)+d-a)));
  }
  uniform float aim,immersion;
  uniform vec3 arc1,arc2,arc3;
  uniform vec2 bank,truck;
  uniform vec2 route;
  uniform vec4 localSpin;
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
        int lane=int(min(2.,floor(seed*3.)));
        float latent=fract(grain*17.1+seed*53.9);
        vec2 interval=limits[lane];
        float g=seed*3.-float(lane);
        float width=interval.y-interval.x;
        float v=interval.x+g*width;
        vec3 rail=stemAt(lane,v);
        float haloDust=pow(1.-latent,4.);
        float curl=grain*31.416+sin(v*10.+progress*3.)+progress*3.1;
        float tip=smoothstep(.69,1.,g);
        float slack=.6+.4*cos(v*16.-progress*5.+float(lane));
        float radius=(5.+grain*(9.+17.*slack)+haloDust*(47.+90.*route.y))*(1.-.47*tip);
        rail+=vec3(cos(curl),sin(curl),.79*cos(curl*1.7))*radius;
        rail+=drift.xyz*(.016+.11*haloDust);
        float wake=sin(loose*3.141593);
        p=mix(p,rail,loose)+drift.xyz*wake*.131;
        inFlight=smoothstep(.0,.49,loose);
        float gleam=pow(fract(grain*227.73),23.);
        float front=smoothstep(.19,.56,width)*(.48+.52*sin(g*2.66));
        vec3 hue=mix(petals[lane],vec3(.78,.89,1.),.16+.38*gleam);
        col=mix(col,hue,inFlight);
        power=(.033+.13*haloDust+.34*gleam)*(.76+.32*sin(78.*seed+9.*progress));
        power*=mix(.23,1.,front)*(1.-.197*float(lane))*(1.-.51*tip);
        sz=mix(sz,.88+.5*grain+1.31*gleam,inFlight);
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
    const {p,travel,arc}=shot;
    const level=sat((356-endHeight)/420);
    const loose=ease(.012+.112*grain,.151+.16*grain,p)*(1-ease(.586+.10*level+.068*seed,.824+.10*level+.074*grain,p));
    const k=p>.5?2:0,center=arcPoint(shot,(k?1:0)-travel);
    const lane=min(2,Math.floor(seed*3));
    const lo=shot.limits[2*lane],hi=shot.limits[2*lane+1];
    const pt=rail(shot,mix(lo,hi,seed*3-lane),lane,sin(37*grain+3*p)*21);
    out.x=mix(center[0]+x*arc[k+1]+z*arc[k],pt[0]+jitter*.16,loose);
    out.y=mix(center[1]+y,pt[1]+sin(grain*127)*38,loose);
    out.z=mix(center[2]-x*arc[k]+z*arc[k+1],pt[2],loose);
    out.size=mix(sz,1.24,loose);
    out.alpha=1-loose*.925;
  }
  return {routes,palette,next,modeFor,frame,bind,rail,atStation,wave,move,waveGL,dropGL,waterGL};
})();

// Project real 3D filaments alongside the grains. A strip has a fine spine,
// a much broader translucent sheath and textured dots at different depths.
function pharosStreams(gl,ctx,project){
  const {max,min,abs,sin,cos,hypot,exp,PI}=Math;
  const smooth=(a,b,u)=>{const r=min(1,max(0,(u-a)/(b-a)));return r*r*(3-2*r)};
  const a=new Float32Array(51000*9);
  let program,buffer,count=0,screen,band;
  let seed=15003;
  const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const grains=Array.from({length:1170},()=>[rng(),rng(),rng(),rng(),rng()]);
  const lights=Tide.palette.map(row=>{
    const hues=[0,3,6].map(i=>Array.from(row.slice(i,i+3)));
    return {hues,cores:hues.map(rgb=>rgb.map(v=>.43+.57*v))};
  });
  let hues,cores;
  function inkFor(mode){({hues,cores}=lights[mode])}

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
            float light=exp(-35.*v*v);
            k=.137*k+.18*exp(-13.*v*v)+.71*light;
            rgb=mix(rgb,vec3(.87,.965,1.),light*.18);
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
  // Colour and opacity evolve together, from a cool, muted stem to a
  // coloured edge and a very small pale bud. Avoid uniform white cores.
  const silver=[.87,.94,1];
  function tone(lane,x){
    const chroma=.33+.67*smooth(.03,.74,x),pearl=.41*smooth(.88,1,x);
    const c=hues[lane],grey=c[0]*.28+c[1]*.55+c[2]*.17;
    return c.map((v,k)=>(grey+(v-grey)*chroma)*(1-pearl)+silver[k]*pearl);
  }
  function strip(points,radius,power,lane,style=1){
    if(power<.001)return;
    const col=style===2?cores[lane]:hues[lane];
    if(!gl){
      // Draw a continuous path for each short gradient stop. Round end
      // caps per sample would stack into bright disks at the tight bends.
      ctx.lineCap='butt';ctx.lineJoin='round';
      const step=radius>8?10:5;
      for(let i=0;i<points.length-1;i+=step){
        const end=min(i+step,points.length-1),p=points[(i+end)>>1];
        if(p.d<=54||p.a<.015)continue;
        ctx.strokeStyle='rgb('+(p.col||col).map(v=>Math.round(v*255)).join(',')+')';
        ctx.lineWidth=max(.68,radius*p.width*(style?.31:.72));
        ctx.globalAlpha=min(1,power*p.a*(style?.9:radius>8?.39:.62));
        ctx.beginPath();
        for(let j=i;j<=end;j++){
          const q=points[j];if(q.d<=54)continue;
          if(j===i||points[j-1].d<=54)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);
        }
        ctx.stroke();
      }
      return;
    }
    let x0=0,y0=0,x1=0,y1=0,last=0,tint=col;
    if(count+points.length*54>a.length)flush();
    for(let i=0;i<points.length;i++){
      const pt=points[i],prev=points[i-1]||pt,next=points[i+1]||pt;
      const dx=next.x-prev.x,dy=next.y-prev.y;
      const thickness=max(.67,radius*pt.width);
      const k=thickness/max(.001,hypot(dx,dy));
      const a0=pt.x-dy*k,b0=pt.y+dx*k,a1=pt.x+dy*k,b1=pt.y-dx*k;
      const light=power*pt.a*min(1,radius*pt.width/.67),ink=pt.col||col;
      if(i&&pt.d>54&&prev.d>54&&(last>.002||light>.002)&&
        !(min(pt.x,prev.x)>band.W+210||max(pt.x,prev.x)<-210||min(pt.y,prev.y)>band.H+210||max(pt.y,prev.y)<-210)){
        vertex(x0,y0,-1,0,tint,last,style);
        vertex(x1,y1,1,0,tint,last,style);
        vertex(a0,b0,-1,0,ink,light,style);
        vertex(a0,b0,-1,0,ink,light,style);
        vertex(x1,y1,1,0,tint,last,style);
        vertex(a1,b1,1,0,ink,light,style);
      }
      x0=a0;y0=b0;x1=a1;y1=b1;last=light;tint=ink;
    }
  }
  function visibility(q,shot){
    const r=band.copy;
    const distance=max(0,r.x-q.x,q.x-r.right,r.y-q.y,q.y-r.bottom);
    const space=smooth(band.header-6,band.header+46,q.y)*(1-smooth(band.work-59,band.work+5,q.y));
    return smooth(118,385,q.d)*(1-smooth(2250,3200,q.d))*space*
      (1-(1-smooth(0,104,distance))*.96*shot.copy);
  }
  // Each shot has a different number of filaments and budding sites.
  const shoots=[
    [13,[.096,.345,.562,.754],[.176,.467],[.218,.665]],
    [11,[.148,.427,.744],[.241,.584],[.368]],
    [15,[.094,.248,.537,.747],[.203,.404,.678],[.551]],
    [ 9,[.132,.44,.713],[.249],[.528]],
    [13,[.165,.385,.627],[.213,.559],[.277,.653]],
    [11,[.095,.346,.583,.759],[.21,.615],[.396]]
  ];
  function fly(shot,time){
    const {p,mode}=shot;
    const energy=smooth(.038,.201,p)*(1-soften(.672,.852,p));
    if(energy<.001)return;
    const small=band.small,scale=min(1.38,max(.83,band.H/758));
    const [density,...branches]=shoots[mode];
    const vx=sin(shot.yaw)*cos(shot.pitch),vy=-sin(shot.pitch),vz=cos(shot.yaw)*cos(shot.pitch);
    // Tips open in sequence. Young shoots stay tangent to the stem at
    // their root, unfurl in depth, then shed a few cold flecks.
    for(let lane=0;lane<3;lane++){
      const a=shot.limits[2*lane],b=shot.limits[2*lane+1],width=b-a;
      if(width<.01)continue;
      const gain=energy*[1.19,.821,.525][lane]*smooth(.001,.19,width);
      const phase=shot.phase;
      const angle=phase*.52+lane*1.64;
      const stems=small?density-6:density;
      for(let j=0;j<stems;j++){
        const q=(j%2?-1:1)*j/(stems-1),pts=[];
        for(let i=0;i<=128;i++){
          const u=i/128,v=a+width*u*(1-.088*abs(q));
          const f=11*v+angle-2.1*p;
          const fan=sin(PI*u)**.85*q*(52+35*cos(f+q*.43));
          const [X,Y,Z]=Tide.rail(shot,v,lane);
          const pt=project(X+fan*cos(f*.73),Y+fan*sin(f*.83+q*.41),Z+fan*1.12);
          const light=(.5+.5*cos(12*v-7*p+angle+.5*q))**2;
          const bud=exp(-(((u-.93)*15)**2));
          const taper=smooth(.0,.275,u)*(1-smooth(.871,1,u));
          pt.width=scale*(.62+.36*light+.15*bud)*(.44+.63*taper);
          pt.a=visibility(pt,shot)*taper*(.19+.53*light+.3*u+.36*bud);
          pt.col=tone(lane,u);
          if(!j){
            const [r,s,t,z,w]=grains[i+lane*135];
            const puff=(3+51*r*r)*sin(PI*u)**.52;
            grain(pt.x+(s-.5)*puff,pt.y+(w-.5)*puff,(1.35+3.12*t**4)*scale,
              .07,.04,pt.col,gain*pt.a*(.37+.88*z),.05);
            if(t>.78)grain(pt.x+puff*(s-.5),pt.y+puff*(w-.5),5.9*scale,.03,.03,pt.col,gain*pt.a*.13,.14);
          }
          pts.push(pt);
        }
        if(!j){
          strip(pts,75,gain*.106,lane,0);strip(pts,22,gain*.157,lane,0);
          strip(pts,5.1,gain*.62,lane,1);strip(pts,1.64,gain*.29,lane,0);
        }else{
          strip(pts,1.31+.58*abs(q),gain*(.33-.16*abs(q)),lane,0);
          strip(pts,7+14*abs(q),gain*.041,lane,0);
        }
      }
      // Integrate a rotating tangent, starting on the live spine. As the
      // tip turns, its radius and its rate of growth both diminish.
      const origins=branches[lane];
      for(let j=0;j<origins.length;j++){
        const [r,s,t,h]=grains[620+lane*19+j];
        const base=origins[j]+.04*r;
        const side=(j+lane+mode)%2?1:-1;
        const unfurl=soften(base,base+.173+.07*s,b);
        const alpha=gain*unfurl*(1-smooth(base-.187,base+.012,a));
        if(alpha<.002)continue;
        let [x,y,z]=Tide.rail(shot,base,lane);
        const [x1,y1,z1]=Tide.rail(shot,base+.002,lane);
        const size=hypot(x1-x,y1-y,z1-z)||1;
        const tx=(x1-x)/size,ty=(y1-y)/size,tz=(z1-z)/size;
        const nx=vy*tz-vz*ty,ny=vz*tx-vx*tz,nz=vx*ty-vy*tx;
        const bend=side/max(.16,hypot(nx,ny,nz));
        const length=(138+145*r)*(lane?.74:1)*shot.zoom**(-.68);
        const sweep=2.14+2.16*s+.35*sin(time*.76+5*r);
        const pts=[],steps=48;
        for(let i=0;i<=steps;i++){
          const u=i/steps,w=(i-.5)*unfurl/steps;
          if(i){
            const angle=w*(.78+(sweep-.78)*w);
            const d=length*(1-.66*w*w)*unfurl/steps;
            const l=d*cos(angle),m=d*sin(angle)*bend,n=d*(h-.5)*sin(PI*w);
            x+=tx*l+nx*m+vx*n;y+=ty*l+ny*m+vy*n;z+=tz*l+nz*m+vz*n;
          }
          const pt=project(x,y,z);
          const tip=exp(-(((u-.935)*16)**2));
          pt.width=scale*(1.03-.59*u+.28*tip);
          pt.col=tone(lane,.27+.73*u);
          pt.a=visibility(pt,shot)*smooth(0,.17,u)*(1-smooth(.84,1,u))*(.59+.3*t+.38*tip);
          if(i%3===1){
            const [q,m,k]=grains[403+i+j*10];
            grain(pt.x+(q-.5)*17,pt.y+(m-.5)*17,1+k*1.7,.062,.034,pt.col,pt.a*alpha*k,.02);
          }
          pts.push(pt);
        }
        strip(pts,3.4,alpha*.66,lane,1);
        strip(pts,1.14,alpha*.38,lane,0);
        strip(pts,15,alpha*.15,lane,0);
        const tip=pts[steps-1],glint=visibility(tip,shot)*alpha;
        grain(tip.x,tip.y,2.67*scale,.05,.03,silver,glint*.85,0);
        grain(tip.x,tip.y,9*scale,.05,.03,tip.col,glint*.17,0);
      }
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
    const pts=[],copies=band.small?1:2;
    for(let j=0;j<copies;j++){
      pts.length=0;
      for(let i=0;i<=66;i++){
        const v=i/66,u=start+(1-start)*v;
        const lead=shot.limits[2*lane+1],trail=shot.limits[2*lane];
        const rail=Tide.rail(shot,trail+(lead-trail)*u,lane,j*13);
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
        strip(pts,31,a*.062,lane,0);
        strip(pts,9,a*.19,lane,1);
      }
      strip(pts,j?1.25:2.45,a*(j?.24:.44),lane,2);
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
      const paint=gain*(secondary?.32:.62);
      const tip=(phase-.66-.05*jitter-.018*secondary)/.231;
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
            const trail=shot.limits[2*lane];
            const u=trail+(shot.limits[2*lane+1]-trail)*(.53+.41*v+.06*wave);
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
        pt.a=safe*depth*alpha*smooth(v-.29,v+.02,tip+.18);
        pt.col=tone(lane,.4+.5*halo);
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
      strip(pts,14,paint*.11,lane,0);
      strip(pts,4.1,paint*.39,lane,1);
      strip(pts,1.32,paint*.49,lane,2);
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
