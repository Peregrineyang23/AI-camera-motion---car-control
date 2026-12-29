// Six stations in one continuous world. +Y points down and each station faces
// the local tangent of the circuit. Distances are in the lighthouse's units.
const Tide=(()=>{
  const {sin,cos,min,max,PI,atan2,hypot,sqrt}=Math;
  const sat=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
  function ease(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
  function smoother(a,b,x){const u=sat((x-a)/(b-a));return u*u*u*(10+u*(-15+6*u))}
  // Route order follows the portfolio, irrespective of the order in which
  // the geometry buffers were built. Each departure has a different shot.
  // form, altitude, milliseconds, two lateral and two vertical control offsets
  const itinerary=[
    [0,    0,5180, -360,  740, -980,  330],
    [3, -480,5920,  420,-1190,   90,  820],
    [1,  150,4980,-1060, -480, -430, -390],
    [2,-1040,5640,  270,-1320,  610, 1220],
    [4,  220,5120, -660,  580, -650, -730],
    [5, -190,5520,-1140,  210,-1040,  410]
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
    routes[id]={A,v,w,z,duration,from:order[(i+5)%6]};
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
  // Three sources on each sculpture, in the same local coordinates as
  // its point cloud. An early exit to the lighthouse uses the actual form.
  const sources=[
    [18,20,18, -23,132,12, 31,303,17],
    [-69,172,130, 164,134,-13, -146,208,190],
    [-36,-14,17, -127,178,37, 39,301,177],
    [-82,17,34, 47,53,40, 48,229,27],
    [-38,166,-55, 37,146,35, 9,182,98],
    [58,27,4, -104,166,49, 44,291,17]
  ].map(row=>new Float32Array(row));
  function frame(p,to,from=routes[to].from){
    const {A,v,w,z}=routes[to],mode=modeFor(to);
    const [lead,lens,truck,lift,side,crane,bank,push]=motion[mode];
    const S=(a,b)=>smoother(a,b,p);
    const pulse=(a,b,c,d)=>S(a,b)-S(c,d);
    const bend=p+lead*sin(PI*p);
    const travel=smoother(.05,.808,bend-.088*(1-S(.147,.51))),heading=travel*angle,az=A+heading;
    // B(t+u) - B(t) of the actual path in the current station's coordinates.
    const turn=([x,y,z])=>[x*cos(az)-z*sin(az),y,x*sin(az)+z*cos(az)];
    const a1=turn(v.map((n,k)=>n+travel*(2*w[k]+3*travel*z[k])));
    const a2=turn(w.map((n,k)=>n+3*travel*z[k])),a3=turn(z);
    const wide=pulse(.048,.306,.563,.909),chase=pulse(.106,.353,.539,.872);
    const tangent=atan2(-a1[0],-a1[2]),slope=atan2(a1[1],hypot(a1[0],a1[2]));
    const pan=pulse(.08,.26,.23,.51),reveal=pulse(.46,.685,.62,.95);
    const rollIn=pulse(.058,.31,.306,.634),rollOut=pulse(.30,.64,.56,.937);
    const yaw=chase*tangent*(mode===4?.49:1)+side*wide+[-.06,-.41,.4,.24,.278,-.46][mode]*pan+
      [.204,.57,-.65,-.39,-.477,.54][mode]*reveal;
    const pitch=.085+chase*(slope-.085)+crane*wide+
      [.034,.2,-.56,.28,-.22,-.226][mode]*pan+[.027,-.185,.16,-.31,.22,.14][mode]*reveal;
    const roll=bank*(rollIn-.81*rollOut);
    const swing=mode===1||mode===4;
    const rush=swing?pulse(.165,.527,.492,.9):pulse(.108,.402,.54,.922);
    const recoil=pulse(.025,.17,.136,.435),pull=pulse(.49,.716,.62,.97);
    const zoom=1+(push-1)*rush+(swing?-.286:.119)*recoil-(mode===5?.45:.18)*pull;
    const flow=pulse(.103,.347,.62,.893),copy=1-S(.043,.197)+S(.807,.977);
    const eyeX=truck*(rollIn-.8*rollOut),eyeY=lift*(pan-.88*reveal);
    const focal=1+(lens-1)*wide+(swing?.091:-.064)*rush;
    const track=.458+wide*[.012,.057,.021,.043,.022,.053][mode]*sin(p*5.7+mode);
    const shift=(swing?.097:.046)*wide*sin(p*2*PI-1.1)*Math.sign(side);
    const shot={sources:sources[from],to,p,travel,wide,copy,mix:S(.14,.817),start:1-S(0,.362),flow,yaw,pitch,roll,zoom,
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
      gl.uniform3fv(pr.sources,shot.sources);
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
    const tail=.86*smoother(.452,.973,p)+.14*smoother(.289,.951,p);
    const end=ease(.026,.763,p);
    const sprout=.088*sin(PI*ease(.046,.37,p));
    const reach=1-.81*ease(.716,.927,p);
    const origin=atStation(shot,false),goal=atStation(shot,true);
    const root=1-ease(.056,.205,p),landing=ease(.567,.79,p);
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
      // Land the leading part of each live spline at the first bud.
      // Translate the control polygon gradually, retaining the tangent
      // at the tip. This also steers the physical drops riding the curve.
      const arrive=smoother(.506+.012*lane,.669+.014*lane,p);
      if(arrive>0){
        const [x,y,z]=branches[shot.to][0][0];
        const tip=(lane*stride+spans+1)*3;
        const dx=goal.x+x*goal.c+z*goal.s-stems[tip];
        const dy=goal.y+y-stems[tip+1];
        const dz=goal.z+z*goal.c-x*goal.s-stems[tip+2];
        for(let j=1;j<stride;j++){
          const t=(j-1)/spans;
          const pull=arrive*smoother(.39,.99,t);
          const i=(lane*stride+j)*3;
          stems[i]+=dx*pull;stems[i+1]+=dy*pull;stems[i+2]+=dz*pull;
        }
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
  // Change the order of the same inks between flights.
  const silver=0xd6dce0,slate=0x879eaf,linen=0xc9bdab;
  const palette=[
    [silver,slate,linen],[slate,silver,linen],[silver,linen,slate],
    [linen,silver,slate],[slate,linen,silver],[linen,slate,silver]
  ].map(row=>new Float32Array(row.flatMap(n=>[n>>16,n>>8&255,n&255].map(x=>x/255))));

  const waveGL=`
  // 3 lanes, each with 16 spans plus its 3 control points.
  uniform vec3 stems[57];
  uniform vec2 limits[3];
  uniform vec3 petals[3],sources[3];
  vec3 stemAt(int lane,float v,out vec3 tangent){
    float x=clamp(v,0.,1.)*16.;
    int j=int(min(15.,floor(x)));
    float u=x-float(j);
    int i=19*lane+j;
    vec3 a=stems[i],b=stems[i+1],c=stems[i+2],d=stems[i+3];
    vec3 h=c-a,k=2.*a-5.*b+4.*c-d,l=3.*(b-c)+d-a;
    tangent=normalize(h+u*(2.*k+3.*u*l)+vec3(.00001));
    return b+.5*u*(h+u*(k+u*l));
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
    float inFlight=0.,power=1.,petal=0.;
    if(subject&&progress>0.){
      float seed=drift.w,grain=norm.w;
      float rank=bud.w;
      // The surface unthreads in an oblique wave. Neighbours lift
      // together, with small differences in their individual inertia.
      float release=.57*grain+.43*smoothstep(-176.,175.,pos.y-155.+pos.x*.54-pos.z*.39);
      float depart=smoothstep(.011+.133*release,.156+.194*release,progress);
      float touch=.64+.315*rank+.018*seed;
      float open=smoothstep(touch-.113,touch,progress);
      float collect=smoothstep(.493+.179*rank+.054*grain,touch-.021,progress);
      float travel=route.x;
      bool homeward=progress>.49;
      vec2 spin=homeward?localSpin.zw:localSpin.xy;
      if(homeward){
        p=finishPos.xyz;kind=finishPos.w;norm=finishInfo;norm.w=fract(norm.w);
        col=finishColor.rgb;sz=finishColor.w;
        // Keep street returns in the car's wake until the first exposure.
        if(kind==9.&&!observer(floor(finishInfo.w)))p=bud.xyz;
      }
      vec3 center=vec3(0.,155.,0.);
      vec3 station=arcAt((homeward?1.:0.)-travel);
      p=center+twist(p-center,spin)+station;
      norm.xyz=twist(norm.xyz,spin);
      loose=depart*(1.-open);
      float life=progress-touch;
      petal=smoothstep(-.050,.003,life)*(1.-smoothstep(.003,.055,life))*(1.-smoothstep(.972,1.,progress));
      if(loose>0.){
        int lane=int(min(2.,floor(seed*3.)));
        float ribbon=float(lane);
        float tuft=fract(grain*17.1+seed*53.9);
        float g=seed*3.-ribbon;
        vec2 interval=limits[lane];
        float width=interval.y-interval.x;
        // The trailing edge feeds the tip continuously. No point wraps at
        // the end of the curve or changes identity halfway through a flight.
        float ride=smoothstep(.013,.81,progress+.09*grain);
        g+=g*(1.-g)*(ride*1.71-.88);
        float v=interval.x+g*width;
        vec3 tangent;
        vec3 carrier=stemAt(lane,v,tangent);
        vec3 side=cross(vec3(rot.x*rot.w,-rot.z,rot.y*rot.w),tangent);
        side*=inversesqrt(max(.021,dot(side,side)));
        vec3 back=cross(tangent,side);
        float air=pow(1.-tuft,3.);
        float phase=progress*(1.+.23*grain);
        float spread=sin(3.141593*g);
        // Thin out the glow when the lens looks down a strand.
        float incidence=dot(tangent,vec3(rot.x*rot.w,-rot.z,rot.y*rot.w));
        float coverage=.24+.76*smoothstep(.036,.81,1.-incidence*incidence);
        float silk=.5+.5*sin(11.*v-5.1*progress+1.4*ribbon);
        float curl=.5+.5*sin(18.*v+3.5*ribbon-8.2*progress);
        float angle=grain*3.8+floor(grain*7.)*2.4+7.3*v-phase*11.5+1.47*curl;
        float radius=4.+grain*(7.+13.*silk)+air*(34.+87.*route.y)*(.36+.54*silk+.46*curl);
        vec3 orbit=side*cos(angle)+back*sin(angle);
        carrier+=orbit*radius*(.31+.69*spread);
        carrier+=drift.xyz*(.009+.047*air);
        float pulse=.5+.5*cos(8.*v-13.4*progress+1.62*ribbon);
        float flicker=pow(.5+.5*sin(46.*phase+52.*grain+13.*g),4.);
        float gem=pow(fract(grain*227.73),15.);
        float glint=gem*(.23+.89*flicker);
        if(homeward){
          // First gather into a moving branch. Only then uncurl onto the
          // final surface. Both rotations lose their speed at contact.
          vec3 fork=center+station+twist(bud.xyz-center,spin);
          vec3 stem=mix(fork,p,open);
          float arch=4.*collect*(1.-collect);
          float roll=angle+collect*3.15;
          vec3 turn=side*cos(roll)+back*sin(roll);
          vec3 pocket=turn*(10.+42.*tuft)+drift.xyz*.054;
          vec3 hand=mix(carrier,stem,collect);
          hand+=arch*(turn*(13.+37.*air)+tangent*(34.+58.*grain));
          hand+=collect*(1.-open)*pocket;
          p=hand;
        }else{
          vec3 node=center+station+twist(sources[lane]-center,spin);
          float unwind=sin(3.141593*depart);
          vec3 fan=orbit*(24.+67.*tuft)+drift.xyz*.084;
          p=mix(mix(p,node,.69*unwind),carrier,depart)+fan*unwind;
        }
        inFlight=smoothstep(.0,homeward ? .46 : .38,loose);
        float room=smoothstep(.075,.52,width);
        // Assign the tint before the white glint so it stays constant.
        vec3 ink=fleck(petals[lane],fract(seed*127.17));
        vec3 hue=mix(ink,vec3(.89,.929,.952),.13+.43*glint);
        col=mix(col,hue,inFlight);
        power=(.028+.093*air+.48*glint)*(.44+.38*pulse+.35*silk);
        power*=mix(.085,1.,room)*(.45+.55*spread)*(1.-.23*ribbon);
        power*=mix(.5,1.,smoothstep(.154,.297,progress))*coverage;
        if(!homeward)power+=(.022+.34*glint)*sin(3.141593*depart);
        // A cool wash leads the wave. A few warm sparks stay legible
        // as they swing off the trunk and curl onto a growing bud.
        float pollen=pow(fract(73.71*grain+4.3*seed),34.);
        float bead=pollen*(.46+.54*flicker)*collect;
        power=mix(power,(.014+.073*air+.261*glint)*(.5+.5*flicker),collect);
        power+=bead*.61;
        col=mix(col,vec3(.966,.911,.816),bead*.79);
        sz=mix(sz,.94+.57*grain+1.64*glint+1.92*bead,inFlight);
      }
    }
  `;
  const waterGL=`
      vec4 level=surf(p.xz);
      float foam=level.y;
      float spray=pow(color.b,16.)*(.2+.8*foam);
      p.y=level.x-level.w*spray*68.;
      float gold=step(.956-.56*exp(-abs(x)/(46.+.27*r)),color.r+.11*foam);
      col=mix(mix(vec3(.325,.428,.51),vec3(.614,.713,.792),foam),vec3(.846,.776,.66),gold);
      col=fleck(col,fract(color.b*83.73));
      alpha=(.19+1.64*color.g+.31*foam)*(.27+.73*color.r)*(.64+foam*.91+spray*.54);
      float horizon=170.+1800.*smoothstep(.07,.79,sp);
      alpha*=smoothstep(-horizon,15.,z)*(1.-smoothstep(1570.,2230.,r));
      alpha*=(1.-immersion)*mix(.41,1.,tower);
      sz+=pow(color.r,14.)*1.37;
  `;
  // A destination stores one upstream 3D point and a birth order per
  // sample. The same data drives the shader, the fallback and the tracers.
  // Branches in the local space of each sculpture. A knot is [x,y,z,time].
  // A pulse can travel quickly along a branch, then more slowly across its
  // neighbouring surfaces. At forks the earliest arrival wins.
  const branches=[
    // Lantern rises from the water.
    [[[0,353,10,0],[0,222,8,.22],[0,126,8,.41],[0,26,3,.62],[0,-54,0,.78]]],
    // Split at the front lamp into roof, shoulder and wheel arcs.
    [[[-147,207,189,0],[-74,176,132,.16],[43,120,69,.31],[167,123,-16,.47],[258,137,-92,.67]],
     [[-147,207,189,0],[-78,201,185,.17],[58,168,85,.36],[190,155,-9,.53]],
     [[-147,207,189,0],[-81,247,174,.21],[68,230,66,.43],[195,213,-12,.65]]],
    // Along the bridge deck, out through the streets, then up the spires.
    [[[-104,299,234,0],[36,300,173,.13],[194,303,104,.29]],
     [[-104,299,234,0],[-43,292,51,.18],[-32,150,8,.38],[-32,-54,8,.71]],
     [[-43,292,51,.18],[-137,221,-9,.33],[-137,21,-24,.67]],
     [[-43,292,51,.18],[94,251,-41,.32],[109,10,-43,.67]],
     [[-43,292,51,.18],[-5,259,-190,.38]]],
    // Pulse from the badge to the visor, shoulder caps, gauntlets and
    // planted boots. The near leg is one step ahead of its partner.
    [[[0,26,67,0],[0,-7,35,.16],[0,-37,49,.35]],
     [[0,26,67,0],[0,123,20,.24]],
     ...[-1,1].flatMap(s=>[
       [[0,26,67,0],[s*82,14,25,.21],[s*113,29,13,.32]],
       [[s*82,14,25,.21],[s*93,107,15,.42],[s*89,186,55,.62]],
       [[0,123,20,.24],[s*44,231,23-s*15,.46],[s*49,339,39-s*15,.77]]])],
    // The windscreen and both shoulders are the sole source of the scan.
    [[[0,136,-12,0],[0,149,-42,.14],[0,165,-90,.26],[0,180,-106,.38]],
     ...[-1,1].flatMap(s=>[
       [[0,136,-12,0],[s*33,135,13,.15],[s*34,144,93,.43],[s*33,176,122,.61]],
       [[0,136,-12,0],[s*39,161,-64,.28],[s*45,190,-64,.38],[s*44,185,79,.68]]])],
    // Start at the hem. Separate flows climb the two sides of the hood.
    [[[0,257,31,0],[0,205,38,.125],[-87,182,27,.29],[-123,132,37,.47]],
     [[0,205,38,.125],[87,213,28,.33]],
     ...[-1,1].flatMap(s=>[
       [[0,257,31,0],[s*41,339,15,.32]],
       [[0,205,38,.125],[s*81,136,17,.34],[s*69,64,13,.48],[s*47,24,0,.615],[s*43,-47,-3,.827]]])]
  ];
  const veins=branches.map(tree=>tree.flatMap(path=>path.slice(1).map(([x,y,z,t],j)=>{
    const [a,b,c,d]=path[j],u=x-a,v=y-b,w=z-c;
    return {a,b,c,d,u,v,w,dt:t-d,inv:1/(u*u+v*v+.48*w*w)};
  })));
  const speed=[.0037,.00188,.00225,.0036,.00209,.00385];
  function nursery(id,points){
    const plan=new Float32Array(points.length/3);
    const density=new Float32Array(65);
    let count=0;
    for(let i=0,j=0;i<points.length;i+=12,j+=4){
      const x=points[i],y=points[i+1],z=points[i+2],kind=points[i+3];
      const reserved=id===4&&!PharosShapes.ego(points.joints[i/12]);
      const haze=id===0 ? kind!==1&&kind!==3 : !points.surface[i/12]||kind===10;
      const tree=veins[id],pace=speed[id];
      let sx=0,sy=0,sz=0,rank=Infinity;
      for(let k=0;k<tree.length;k++){
        const s=tree[k];
        const a=x-s.a,b=y-s.b,c=z-s.c;
        const v=sat((a*s.u+b*s.v+.48*c*s.w)*s.inv);
        const X=a-s.u*v,Y=b-s.v*v,Z=c-s.w*v;
        const arrival=s.d+v*s.dt+pace*sqrt(X*X+Y*Y+.48*Z*Z);
        if(arrival>=rank)continue;
        const upstream=max(0,v-.17);
        sx=s.a+upstream*s.u;sy=s.b+upstream*s.v;sz=s.c+upstream*s.w;
        rank=arrival;
      }
      // Tiny neighbouring variations break up the edge of the advancing front.
      const grain=points[i+11];
      let g=rank+.026*sin(x*.048+y*.032)*cos(z*.043-y*.028);
      if(id===0&&kind===3)g=.049+.65*g;
      if(haze)g=.425+.537*g;
      // The face appears together after the hood. The smile and eye glints
      // should never float in front of the silhouette on the approach.
      if(id===5&&kind>=11)g=kind===11?.535+.16*g:.743+.071*g;
      plan[j]=sx;plan[j+1]=sy;plan[j+2]=sz;
      plan[j+3]=sat(g+.074*(grain-.5));
      if(!haze&&!reserved){
        density[1+min(63,Math.floor(plan[j+3]*64))]++;
        count++;
      }
    }
    // Meter dense features (armour, windows, the hood) over more time.
    for(let i=1;i<density.length;i++)density[i]+=density[i-1];
    for(let j=3;j<plan.length;j+=4){
      const x=plan[j]*64,k=min(63,Math.floor(x));
      const quantile=mix(density[k],density[k+1],x-k)/max(count,1);
      plan[j]=mix(plan[j],quantile,.485);
    }
    return plan;
  }
  function wave(x,z,t){
    const s=ease(90,730,hypot(x,z)),q=x*.0077-z*.009+t*.48;
    return 362+(sin(q)+.65*sin(q*1.87-z*.004+t*.23)+.33*cos(q*3.47+t*.65))*(4+s*52)-s*(23+25*sin(.008*x+.35*t));
  }
  function move(shot,x,y,z,plan,j,jitter,grain,seed,sz,out){
    const {p,travel,arc}=shot;
    const landing=p>.49,k=landing?2:0;
    const touch=.64+.315*plan[j+3]+.018*seed;
    const open=ease(touch-.113,touch,p);
    const collect=ease(.493+.179*plan[j+3]+.054*grain,touch-.021,p);
    const release=.57*grain+.43*ease(-176,175,y-155+x*.54-z*.39);
    const depart=ease(.011+.133*release,.156+.194*release,p);
    const loose=depart*(1-open),center=arcPoint(shot,(k?1:0)-travel);
    const lane=min(2,Math.floor(seed*3));
    const lo=shot.limits[2*lane],hi=shot.limits[2*lane+1];
    let g=seed*3-lane;
    g+=g*(1-g)*(ease(.013,.81,p+.09*grain)*1.71-.88);
    const v=mix(lo,hi,g),pt=rail(shot,v,lane);
    const angle=grain*23+v*7.3-p*11.5;
    const r=(3+31*grain*grain)*(.35+.65*sin(PI*g));
    const carry=landing?1-collect:depart;
    const spring=landing?1-open:0;
    const lift=sin(PI*carry);
    const stem=landing?plan:shot.sources,key=landing?j:3*lane;
    const link=landing?spring:.69*lift;
    const X=mix(x,stem[key],link),Y=mix(y,stem[key+1],link),Z=mix(z,stem[key+2],link);
    out.x=mix(center[0]+X*arc[k+1]+Z*arc[k],pt[0]+r*cos(angle),carry)+lift*jitter*.11;
    out.y=mix(center[1]+Y,pt[1]+r*sin(angle),carry)+lift*28*cos(angle);
    out.z=mix(center[2]-X*arc[k]+Z*arc[k+1],pt[2]+r*sin(angle*.81),carry);
    const glint=(.5+.5*sin(42*p+61*grain))**6;
    out.size=mix(sz,1.1+glint*.66,loose);
    out.inFlight=ease(0,.52,loose);
    out.alpha=mix(1,.023+.084*glint,out.inFlight);
    if(!landing)out.alpha*=1-.61*ease(.036,.171,p)*(1-loose);
    if(landing)out.alpha*=1-(1-loose)*.6*(1-ease(.669,.978,p));
  }
  return {routes,palette,nursery,next,modeFor,frame,bind,rail,atStation,wave,move,waveGL,dropGL,waterGL};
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
      (1-(1-smooth(0,104,distance))*.96*(shot?.copy??1));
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
  // Paired seeds travel in the moving frame of a strand. They lift off
  // the spline, orbit each other and touch at age zero. Their daughters
  // inherit the forward motion; opposite pairs unwind with drag.
  function encounters(shot,energy,scale){
    const {p,mode}=shot;
    const total=gl?(band.small?44:87):25;
    const vx=sin(shot.yaw)*cos(shot.pitch),vy=-sin(shot.pitch),vz=cos(shot.yaw)*cos(shot.pitch);
    const end=Tide.atStation(shot,true);
    for(let k=0;k<total;k++){
      const [a,b,c,d,e]=grains[735+k];
      const lane=k%5===1?1:k%5===3?2:0;
      const l=shot.limits[2*lane],width=shot.limits[2*lane+1]-l;
      if(width<.06)continue;
      const impact=.167+.525*(k+.84*a)/total;
      const age=(p-impact)/(p<impact?.103+.046*e:.119+.078*c);
      if(age<=-1||age>=1)continue;
      const featured=(k%4===1||e>.92);
      const center=.204+.582*b,angle=6.283*c+.47*mode;
      const at=l+width*(center+.146*age);
      const [x,y,z]=Tide.rail(shot,at,lane),axis=Tide.rail(shot,at+.002,lane);
      const tx=axis[0]-x,ty=axis[1]-y,tz=axis[2]-z;
      const f=1/max(.001,hypot(tx,ty,tz));
      let nx=vy*tz-vz*ty,ny=vz*tx-vx*tz,nz=vx*ty-vy*tx;
      const size=1/max(.05/f,hypot(nx,ny,nz));
      nx*=size;ny*=size;nz*=size;
      const bx=(ty*nz-tz*ny)*f,by=(tz*nx-tx*nz)*f,bz=(tx*ny-ty*nx)*f;
      const lift=65*(.56+.57*d)*(featured?1.32:.79)*shot.zoom**(-.54);
      const speed=(3.26+2.34*b);
      const strength=energy*smooth(.06,.264,width)*(1-.116*lane)*(featured?1.11:.48+.41*e);
      const descendants=d<.61?4:6;
      const parents=age<0;
      const active=parents?2:descendants;
      const light=tone(lane,.57+.41*b);
      // Let the pair leave the bright centre before the collision. The
      // offset is shared, with zero transverse velocity at the meeting.
      const drift=lift*soften(-1,-.025,age)*(.51+.56*a)*(k%2?1:-1);
      const X0=nx*drift,Y0=ny*drift,Z0=nz*drift;
      const spark=exp(-((age/.164)**2));
      const flare=project(x+X0,y+Y0,z+Z0);
      const flash=visibility(flare,shot)*strength*spark;
      if(flash>.006){
        grain(flare.x,flare.y,(featured?23:14)*scale,.06,.04,light,flash*.25,.14);
        grain(flare.x,flare.y,(featured?5.4:4)*scale,.04,.02,silver,flash,.02);
        if(gl&&featured)grain(flare.x,flare.y,.92*scale,11*scale,1.1,light,flash*.57,0);
      }
      const plant=impact>.51&&!parents&&strokes?.length;
      for(let j=0;j<active;j++){
        const [bias,phase,tint,glow]=grains[325+((k*11+(j>>1))%290)];
        const arm=angle+(j%2)*PI+(j>>1)*(2.399+.25*bias);
        const path=plant&&strokes[(k*7+j)%min(strokes.length,7)].path;
        const seed=plant&&path[Math.floor(bias*path.length*.54)];
        // A short wake samples the earlier orbit in the current moving
        // frame, so even a dropped frame cannot leave stray trails.
        const sample=t=>{
          const drag=1-exp(-2.83*t);
          const spin=parents?angle+PI*j+t*speed*.84:arm+drag*speed*(.71+.42*phase);
          const distance=parents?-sin(t*PI)*(.51+.39*d):drag*(.42+.52*bias);
          const along=parents?(j?1:-1)*t*.068:t*(tint-.5)*.122;
          const u=at+width*(along+.146*(t-age));
          const r=lift*distance;
          const n=r*cos(spin),m=r*sin(spin);
          const origin=Tide.rail(shot,u,lane);
          let X=origin[0]+X0+nx*n+bx*m;
          let Y=origin[1]+Y0+ny*n+by*m;
          let Z=origin[2]+Z0+nz*n+bz*m;
          if(plant){
            const join=soften(.069,1,t);
            const [sx,sy,sz]=seed;
            X+=join*(end.x+sx*end.c+sz*end.s-X);
            Y+=join*(end.y+sy-Y);
            Z+=join*(end.z+sz*end.c-sx*end.s-Z);
          }
          return project(X,Y,Z);
        };
        const pt=sample(age);
        const pulse=(.5+.5*cos(age*12.5+phase*5.87+2.7*j))**4;
        const life=parents?smooth(-1,-.64,age):1-soften(plant?.71:.36+.23*tint,1,age);
        const power=visibility(pt,shot)*strength*life*(parents?.83:.57+.38*glow);
        if(power<.004)continue;
        const hot=parents?.66+.44*pulse:.51+.57*pulse+.14*glow;
        const rad=(parents?3.13:1.85+.96*tint+.69*pulse)*scale*(featured?1.14:.91);
        const tintColor=j%2||glow>.71?light:silver;
        grain(pt.x,pt.y,rad,.07,.03,tintColor,power*hot*1.55,.025);
        if(power*hot>.094){
          grain(pt.x,pt.y,rad*3.2,.05,.01,light,power*hot*.24,.14);
          const n=gl&&featured?4:1;
          for(let m=1;m<=n;m++){
            const back=age-m*(parents?.031:.021);
            if(back<(parents?-1:0))break;
            const trail=sample(back);
            grain(trail.x,trail.y,rad*(.77-.093*m),.05,.02,tintColor,power*hot*(.68-.125*m),0);
          }
        }
      }
    }
  }
  function fly(shot,time){
    const {p,mode}=shot;
    const energy=smooth(.056,.211,p)*(1-soften(.628,.843,p));
    if(energy<.001)return;
    const small=band.small,scale=min(1.38,max(.83,band.H/758));
    encounters(shot,energy,scale);
    const [density,...branches]=shoots[mode];
    const vx=sin(shot.yaw)*cos(shot.pitch),vy=-sin(shot.pitch),vz=cos(shot.yaw)*cos(shot.pitch);
    // Tips open in sequence. Young shoots stay tangent to the stem at
    // their root, unfurl in depth, then shed a few cold flecks.
    for(let lane=0;lane<3;lane++){
      const a=shot.limits[2*lane],b=shot.limits[2*lane+1],width=b-a;
      if(width<.01)continue;
      const gain=energy*(.58+.42*soften(.147,.31,p))*[1.102,.762,.445][lane]*smooth(.019,.24,width);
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
        // Seen almost end-on, many samples would pile into one pixel.
        for(let i=1;i<pts.length;i++){
          const length=hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
          pts[i].a*=.26+.74*smooth(.68,4.4,length/scale);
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
  function silhouette(id,cloud,view,buds){
    const N=192,area=N*N,marks=new Int32Array(area),detail=new Int32Array(area);
    const depths=new Float32Array(area).fill(Infinity);
    const cs=cos(view.yaw),sn=sin(view.yaw),cp=cos(view.pitch),sp=sin(view.pitch);
    const step=[2.76,3.68,5.26,2.79,5.41,2.54][id];
    const f=1350,grid=f/step;
    for(let i=0;i<cloud.length;i+=12){
      const kind=cloud[i+3];
      if(id===4&&!PharosShapes.ego(cloud.joints[i/12]))continue;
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
        id===3?depth>49||cloud.surface[i/12]===2:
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
          let x=0,y=0,z=0,rank=0;
          for(let j=-radius;j<=radius;j++){
            const k=ring[(i+j+n)%n],wt=(radius+1-abs(j))/(radius+1)**2;
            x+=wt*cloud[k];y+=wt*cloud[k+1];z+=wt*cloud[k+2];
            rank+=wt*buds[k/3+3];
          }
          return [x,y,z,rank];
        });
        const pieces=max(1,Math.round(n/73));
        for(let k=0;k<pieces;k++){
          const start=Math.floor(k*n/pieces),stop=Math.floor((k+1)*n/pieces);
          const path=curve.slice(start,stop);
          path.push(curve[stop%n]);
          if(path[0][3]>path[path.length-1][3])path.reverse();
          paths.push({path,secondary});
        }
      }
    }
    trace(marks,0);trace(detail,1);
    return paths.sort((a,b)=>a.secondary-b.secondary||a.path[0][3]-b.path[0][3]);
  }

  // Fade any remaining edge light after the sculpture is in focus.
  const fadeTime=1.58;
  const soften=(a,b,x)=>{
    const k=min(1,max(0,(x-a)/(b-a)));
    return k*k*k*(10+k*(-15+6*k));
  };
  // The last tendrils grow out of the sampled rail and come to rest
  // on the first lit edge. Both ends retract at a different pace.
  function handoff(shot,x,y,z,lane,due,seed,power,leaving=false){
    const p=leaving ? .369-shot.p : shot.p;
    const head=soften(due-.189,due+.004,p),tail=soften(due-.082,due+.099,p);
    const light=power*smooth(.01,.43,head)*(1-smooth(.49,1,tail));
    if(light<.004)return;
    const l=shot.limits[lane*2],span=shot.limits[lane*2+1]-l;
    const knot=l+span*(leaving?.148+.42*seed:.574+.234*seed);
    const [X,Y,Z]=Tide.rail(shot,knot,lane);
    const [u,v,w]=Tide.rail(shot,knot+(leaving?-.023:.023),lane);
    const reach=hypot(x-X,y-Y,z-Z),length=min(165,reach*.385)/max(.01,hypot(u-X,v-Y,w-Z));
    const turn=(seed-.5)*min(211,reach*.75);
    const pts=[],steps=44;
    for(let i=0;i<=steps;i++){
      const t=i/steps,r=tail+(head-tail)*t;
      const s=r*r*(3-2*r),a=3*r*(1-r)**2*length,b=3*r*r*(1-r);
      const pt=project(X+(x-X)*s+(u-X)*a+turn*.53*b,
        Y+(y-Y)*s+(v-Y)*a+turn*b,Z+(z-Z)*s+(w-Z)*a-turn*.84*b);
      const flux=(.5+.5*cos(10*r-23*p+5*seed))**2;
      const swell=smooth(0,.26,t)*(1-smooth(.87,1,t));
      pt.a=visibility(pt,shot)*swell*(.39+.51*flux+.36*t);
      pt.col=tone(lane,.31+.63*t);
      pt.width=min(1.51,max(.57,pt.scale**.67))*(.71+.37*flux-.14*r);
      pts.push(pt);
      if(i&&light*pt.a>.014){
        const [d,e,g,c]=grains[482+lane*48+i];
        const phi=13*r+e*6.28-22*p;
        const radius=(2+34*d*d)*(1-r)*pt.width;
        const star=(.5+.5*sin(p*37+e*5.2))**3;
        grain(pt.x+radius*cos(phi),pt.y+radius*sin(phi),(.94+2.95*g*g)*pt.width,
          .07,.04,pt.col,light*pt.a*(.23+star*.86)*(.65+c),.04);
      }
    }
    strip(pts,18,light*.081,lane,0);
    strip(pts,5.1,light*.26,lane,1);
    strip(pts,1.37,light*.39,lane,2);
    const tip=pts[steps],flare=visibility(tip,shot)*light;
    grain(tip.x,tip.y,3.02*tip.width,.08,.04,silver,flare*.96,.02);
    grain(tip.x,tip.y,11*tip.width,.08,.04,tip.col,flare*.19,.06);
  }

  function liftOff(shot){
    const start=Tide.atStation(shot,false);
    for(let lane=0;lane<3;lane++){
      const i=lane*3,x=shot.sources[i],y=shot.sources[i+1],z=shot.sources[i+2];
      const X=x*start.c+z*start.s+start.x,Y=y+start.y,Z=z*start.c-x*start.s+start.z;
      handoff(shot,X,Y,Z,lane,.235-.021*lane,.19+.29*lane,1.07-.138*lane,true);
    }
  }

  function settle(id,shot,age){
    const progress=shot?.p??1;
    const phase=progress+age*1000/Tide.routes[id].duration;
    const offset=shot&&Tide.atStation(shot,true);
    const gain=1-soften(0,fadeTime,age);
    if(gain<.001)return;
    for(let k=0;k<strokes.length;k++){
      const {path,secondary}=strokes[k],last=path.length-1;
      const [jitter,wave,bias]=grains[k%grains.length];
      const lane=id===5?(secondary?1:k%2):k%3;
      const paint=gain*(secondary?.34:.635);
      const pts=[];
      for(let i=0;i<=last;i++){
        const v=i/last;
        let [x,y,z,rank]=path[i];
        const due=.637+.315*rank+.017*jitter+.017*v;
        const life=phase-due;
        if(offset){
          const X=x*offset.c+z*offset.s,Z=z*offset.c-x*offset.s;
          x=X+offset.x;y+=offset.y;z=Z+offset.z;
          if(i===0&&!secondary&&k<(band.small?4:6))
            handoff(shot,x,y,z,lane,due,wave,k<3?.94:.54);
          // Only the last part of the arc is visible as a drawing stroke.
          // Curl it in with the same tangent and clock as the surface grains.
          if(life<-.003&&life>-.122){
            const trail=shot.limits[2*lane];
            const u=trail+(shot.limits[2*lane+1]-trail)*(.72+.217*v+.056*wave);
            const r=Tide.rail(shot,u,lane,(bias-.5)*32);
            const open=soften(-.155,-.003,life),bend=sin(PI*open)**2;
            x=r[0]+(x-r[0])*open+43*(wave-.5)*bend;
            y=r[1]+(y-r[1])*open+65*(bias-.5)*bend;
            z=r[2]+(z-r[2])*open-31*bend;
          }
        }
        const pt=project(x,y,z);
        const halo=exp(-(((life+.01)/.037)**2));
        const pulse=.5+.5*sin(v*7.1+11*wave-13*phase);
        const start=smooth(-.079,-.006,life);
        const taper=.26+.74*smooth(0,.23,v)*(1-smooth(.79,1,v));
        const after=1-.61*soften(.012,.131,life);
        pt.width=min(1.72,max(.6,pt.scale**.64))*(.78+.26*pulse+.36*halo);
        pt.a=visibility(pt,shot)*taper*start*(after*(.55+.48*pulse)+.46*halo);
        pt.col=tone(lane,.29+.66*halo);
        pts.push(pt);
        const power=pt.a*paint;
        if(!i||power<.01)continue;
        const [a,b,r,s]=grains[(k*103+i)%grains.length];
        const phi=a*6.28+life*(7+12*b);
        const dist=(1-start)*(12+41*r)+1+6*s;
        const x1=pt.x+dist*cos(phi),y1=pt.y+dist*sin(phi);
        const blink=(.5+.5*cos(6.28*b+31*life))**3;
        if(r>.36)grain(x1,y1,(1.1+2.52*r**3)*pt.width,.08,.05,
          cores[lane],power*(.25+.74*blink+.34*halo),.05);
        if(halo>.19&&i%5===0)grain(pt.x,pt.y,7*pt.width,.09,.05,
          cores[lane],power*halo*.34,0);
      }
      strip(pts,13,paint*.105,lane,0);
      strip(pts,4.1,paint*.39,lane,1);
      strip(pts,1.32,paint*.46,lane,2);
    }
  }

  function draw(stage,shot,form,clock,age,cloud,view,buds){
    if(!shot&&age>=fadeTime)return;
    band=stage;count=0;
    const id=shot?.to??form;
    inkFor(shot?.mode??Tide.modeFor(id));
    if((!shot||shot.p>.475)&&subject!==cloud){
      strokes=silhouette(id,cloud,view,buds);
      subject=cloud;
    }
    if(!gl){ctx.save();ctx.globalCompositeOperation='lighter'}
    if(shot&&shot.p<.37)liftOff(shot);
    if(shot)fly(shot,clock);
    if(!shot||shot.p>.52)settle(id,shot,shot?0:age);
    if(gl)flush();else ctx.restore();
  }
  return {draw,restore,fadeTime};
}
