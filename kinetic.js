// Single-pointer orbit and pan share one velocity filter. Distances are in
// CSS pixels until the input mapping below converts an orbit to radians.
function pharosKinetics(){
  const {min,max,exp,hypot,sin,cos,tanh}=Math;
  const frames=[],past=new Float32Array(16);
  const history=new Float32Array(37*8);
  let vx=0,vy=0,lastMove=0,pan=false,held=false,gain=0,cap=0,glide=null;
  function clear(){
    frames.length=0;lastMove=vx=vy=gain=0;held=false;glide=null;
  }
  function apply(to,isPan,x,y){
    if(isPan){to.dx+=x;to.dy+=y}
    else{to.yaw-=x*.008;to.pitch+=y*.006}
  }
  function snapshot(p,ms){
    return {ms,az:p.az,el:Math.asin(p.up),x:p.cx,y:p.cy,d:p.distance,k:p.unit};
  }
  function track(isPan,dx,dy,ms,pose,pressed){
    if(!held){
      clear();pan=isPan;held=true;
      frames.push(snapshot(pose,ms-16));
    }
    // An exponential filter over the last few input samples rejects a noisy
    // final event while remaining independent of mouse polling frequency.
    const dt=lastMove?max(.001,(ms-lastMove)*.001):max(.008,(ms-pressed)*.001);
    const weight=lastMove?1-exp(-dt/.046):1;
    if(dx*vx+dy*vy<0&&hypot(dx,dy)>1.5){vx*=.16;vy*=.16}
    vx+=(dx/min(dt,.065)-vx)*weight;
    vy+=(dy/min(dt,.065)-vy)*weight;
    lastMove=ms;
  }
  function release(ms,w,h,cam,target){
    if(!held)return;
    held=false;
    // A deliberate stop before lifting the pointer must not launch a glide.
    const recent=max(0,min(1,(116-(ms-lastMove))/80));
    const raw=hypot(vx,vy),speed=raw*recent*recent;
    if(!speed)return;
    // Measure before limiting travel so orbit and pan have the same timing.
    // From 80 to 1200 CSS px/s, interpolate from 0.5 to 2 seconds.
    const duration=500+1500*max(0,min(1,(speed-80)/(1200-80)));
    const from=pan?{dx:cam.dx,dy:cam.dy}:{yaw:cam.yaw,pitch:cam.pitch};
    glide={start:ms,duration,from,remaining:1};
    const limit=pan?min(1100,min(w,h)*1.26):610;
    const launch=.9*limit*tanh(speed/limit);
    // The easing curve starts with slope 3.5. The caller clamps the endpoint
    // once, so a short pan near an edge still eases all the way to the limit.
    const factor=launch*(duration/1000)/(3.5*raw);
    apply(target,pan,vx*factor,vy*factor);
  }
  function advance(ms){
    if(!glide)return null;
    const frame=glide;
    const u=max(0,min(1,(ms-frame.start)/frame.duration));
    // Evaluate from the displayed release pose at absolute frame time.
    // Both displacement and velocity reach zero at the chosen deadline.
    frame.remaining=(1-u)**2/(1+1.5*u);
    if(u===1)glide=null;
    return frame;
  }
  // Short exposures drive the tiny highlights. The longer history is sampled
  // at a fixed interval, independent of refresh rate, for the curved traces.
  function sample(ms,index,out=past){
    let i=0;
    while(i+1<frames.length-1&&frames[i+1].ms<ms)i++;
    const a=frames[i],b=frames[i+1]||a;
    const f=min(1,max(0,(ms-a.ms)/max(.001,b.ms-a.ms)));
    const lerp=k=>a[k]+(b[k]-a[k])*f;
    const az=lerp('az'),el=lerp('el');
    out[index]=sin(az);out[index+1]=cos(az);out[index+2]=sin(el);out[index+3]=cos(el);
    out[index+4]=lerp('x');out[index+5]=lerp('y');out[index+6]=lerp('d');out[index+7]=lerp('k');
  }
  function capture(p,ms,shortEdge){
    if(!frames.length)return false;
    frames.push(snapshot(p,ms));
    while(frames.length>2&&frames[1].ms<=ms-396)frames.shift();
    sample(ms-38,0);sample(ms-76,8);
    const angle=hypot(p.s-past[8],p.c-past[9],p.up-past[10],p.flat-past[11]);
    const shift=hypot(p.cx-past[12],p.cy-past[13])/shortEdge;
    const k=max(0,min(1,(angle+2.6*shift-.016)/.083));
    gain=k*k*(3-2*k);
    if(gain>0)for(let j=0;j<history.length;j+=8)sample(ms-j/8*11,j,history);
    if(!held&&!glide&&gain===0)clear();
    return gain>0;
  }
  function link(gl,p){
    p.past=gl.getUniformLocation(p,'past[0]');
    p.exposure=gl.getUniformLocation(p,'exposure');
    cap=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  }
  function send(gl,p){
    gl.uniform2f(p.exposure,gain,cap);
    if(gain)gl.uniform4fv(p.past,past);
  }
  const vertex=`
    uniform vec4 past[4];
    uniform vec2 exposure;
    varying vec4 tail;
    varying vec3 pen;
    vec2 previousPixel(vec3 point,vec4 angle,vec4 lens){
      vec2 turn=vec2(point.x*angle.y-point.z*angle.x,point.x*angle.x+point.z*angle.y);
      float d=max(65.,lens.z+point.y*angle.z-turn.y*angle.w);
      return lens.xy+vec2(turn.x,point.y*angle.w+turn.y*angle.z)*(1350.*lens.w/d);
    }
    void trace(vec3 point,vec2 head,float grain){
      vec2 back=previousPixel(point,past[2],past[3])-head;
      float span=length(back);
      float unit=clamp(min(view.x,view.y)/780.,.58,1.35);
      float speed=smoothstep(3.5,subject&&tower>.5 ? 18. : 31.,span/unit)*exposure.x;
      // Individual thresholds thin out the fast grains as the camera slows.
      float strength=speed*smoothstep(grain*.78,grain*.78+.22,speed);
      if(strength<.014)return;
      vec2 axis=back/span;
      vec2 middle=previousPixel(point,past[0],past[1])-head;
      float diameter=gl_PointSize;
      float cap=min(65.*unit*view.z,exposure.y-diameter);
      float extent=min(cap,span*view.z*(.44+.56*grain)*(.54+.46*speed));
      if(extent<1.)return;
      float fraction=extent/(span*view.z);
      float bow=dot(middle,vec2(-axis.y,axis.x))*view.z*fraction*fraction;
      pen=vec3(diameter,clamp(bow,-.16*extent,.16*extent),grain);
      tail=vec4(axis,extent,strength);
      gl_PointSize=diameter+extent;
      gl_Position.xy+=axis*extent*vec2(1.,-1.)/(view.z*view.xy);
    }
  `;
  const fragment=`
    varying vec4 tail;
    varying vec3 pen;
    vec4 streak(){
      vec2 p=(gl_PointCoord-.5)*(pen.x+tail.z)+.5*tail.xy*tail.z;
      float along=dot(p,tail.xy);
      float u=clamp(along/tail.z,0.,1.);
      float crossTrack=dot(p,vec2(-tail.y,tail.x))-4.*u*(1.-u)*pen.y;
      float width=clamp(.52*pen.x,.78,1.85)*(1.-.69*u);
      float stroke=1.-smoothstep(0.,width+.39,abs(crossTrack));
      float fade=(1.-u)*(1.-u)*smoothstep(-1.,.6,along);
      float tip=1.-smoothstep(0.,1.,length(p)/max(1.42,.74*pen.x));
      vec2 grain=p/pen.x;
      if(stretch>1.001)grain=vec2(dot(grain,vec2(slant.y,-slant.x))*stretch,dot(grain,slant));
      float body=1.-smoothstep(.015,.25,dot(grain,grain));
      // A few sparks separate from the leading point only on fast passes.
      vec2 offset=vec2(along-tail.z*(.46+.39*pen.z),crossTrack+2.4*sin(61.*pen.z));
      float spark=(1.-smoothstep(.2,1.46,length(offset)))*smoothstep(.65,.98,pen.z)
        *smoothstep(.52,.97,tail.w)*smoothstep(7.,19.,tail.z);
      float light=tail.w*(stroke*fade*.48+tip*.61)+spark;
      vec3 glow=mix(min(tint.rgb,vec3(1.)),vec3(.9,.96,1.),.19);
      return vec4(tint.rgb*body,body*.35)*tint.a+vec4(glow,.35)*light*min(tint.a,1.);
    }
  `;
  // Canvas uses the same two camera samples with a tapered path.
  function trail(ctx,x,y,z,q,seed,color,alpha){
    if(!gain||seed>=.052)return;
    function project(i){
      const depth=x*past[i]+z*past[i+1];
      const scale=1350*past[i+7]/max(65,past[i+6]+y*past[i+2]-depth*past[i+3]);
      return [past[i+4]+(x*past[i+1]-z*past[i])*scale-q.x,
        past[i+5]+(y*past[i+3]+depth*past[i+2])*scale-q.y];
    }
    const [tx,ty]=project(8),span=hypot(tx,ty);
    const speed=gain*min(1,max(0,(span-3)/27));
    const grain=seed/.052;
    if(speed<.04||speed<grain*.78)return;
    const [mx,my]=project(0);
    const fraction=min(58/span,.44+.56*grain)*(.54+.46*speed);
    ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.strokeStyle=color;
    for(let j=1;j<=6;j++){
      const u=fraction*j/6,k=4*u*(1-u);
      const px=q.x+tx*u+(mx-.5*tx)*k,py=q.y+ty*u+(my-.5*ty)*k;
      ctx.lineTo(px,py);
      ctx.lineWidth=1.44-j*.16;
      ctx.globalAlpha=min(1,alpha*speed*(1-j/7));
      ctx.stroke();ctx.beginPath();ctx.moveTo(px,py);
    }
  }
  return {apply,track,release,advance,clear,capture,link,send,vertex,fragment,trail,
    history,get strength(){return gain},get active(){return !!frames.length}};
}
