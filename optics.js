// A thin strip follows the camera history in screen space, so its length
// is independent of the device's point-size limit. The same pass draws
// nearby grains with a soft circle of confusion.
function pharosOptics(gl,ctx,kinetic,wind,lantern,links,scan){
  const {sin,cos,min,max,sqrt,floor}=Math;
  const sat=x=>max(0,min(1,x));
  const fade=(a,b,v)=>{const u=sat((v-a)/(b-a));return u*u*(3-2*u)};
  const amber=[.758,.682,.578],ice=[.406,.509,.61],pearl=[.92,.876,.811],blue=[.641,.749,.831];
  const shades=new Map([amber,ice,pearl,blue].map(c=>[c,PharosShapes.shades(c)]));
  const tint=(c,seed)=>shades.get(c)[seed<.05?0:seed<.15?1:2];
  const css=new Map();
  if(!gl)for(const [base,row] of shades){
    // The legacy Canvas glow uses a different base from the WebGL pass.
    const palette=base[0]>base[2]?['255,174,43','255,185,78','255,192,102']
      :['43,175,255','78,194,255','102,205,255'];
    row.forEach((rgb,i)=>css.set(rgb,palette[i]));
  }
  const mesh=new Float32Array(85000*8),path=new Float32Array(kinetic.history.length/8*3);
  let count=0,program,buffer,W,H,scale,baseX,baseY,copy,header,work;
  function clearOfText(x,y){
    const dx=max(0,x-copy.right,copy.x-x),dy=max(0,y-copy.bottom,copy.y-y);
    const margin=fade(0,70*scale,max(dx,dy));
    return (.39+.61*margin)*(.34+.66*fade(0,60*scale,min(y-header,work-y)));
  }
  function restore(){program=buffer=null}
  function compile(){
    program=gl.createProgram();
    function shader(type,code){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,code);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec4 point;
      attribute vec4 light;
      uniform vec2 screen;
      varying vec2 uv;
      varying vec4 tint;
      void main(){
        gl_Position=vec4(point.xy/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
        tint=light;uv=point.zw;
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec2 uv;
      varying vec4 tint;
      void main(){
        float f;
        if(uv.y< -1.5){
          float u=abs(uv.x);
          f=.87*(1.-smoothstep(.018,.29,u))+.13*(1.-smoothstep(.0,1.,u));
        }else{
          float r=length(uv);
          float soft=.47*(1.-smoothstep(.13,.52,r))+.53*exp(-5.7*r*r);
          float sharp=.91*exp(-25.*r*r)+.09*exp(-4.2*r*r);
          f=mix(sharp,soft,step(0.,tint.a))*(1.-smoothstep(.75,1.,r));
        }
        gl_FragColor=vec4(tint.rgb,.34)*abs(tint.a)*f;
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    program.point=gl.getAttribLocation(program,'point');
    program.light=gl.getAttribLocation(program,'light');
    program.screen=gl.getUniformLocation(program,'screen');
    buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.byteLength,gl.DYNAMIC_DRAW);
  }
  function flush(){
    if(!count)return;
    if(!program)compile();
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.subarray(0,count));
    gl.uniform2f(program.screen,W,H);
    gl.enableVertexAttribArray(program.point);
    gl.vertexAttribPointer(program.point,4,gl.FLOAT,false,32,0);
    gl.enableVertexAttribArray(program.light);
    gl.vertexAttribPointer(program.light,4,gl.FLOAT,false,32,16);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,count/8);
  }
  function vertex(x,y,u,v,col,alpha){
    mesh[count++]=x;mesh[count++]=y;mesh[count++]=u;mesh[count++]=v;
    mesh[count++]=col[0];mesh[count++]=col[1];mesh[count++]=col[2];mesh[count++]=alpha;
  }
  // Repeated end vertices separate strips without a draw call per particle.
  function repeat(){
    mesh.copyWithin(count,count-8,count);count+=8;
  }
  function spot(x,y,r,col,a,soft){
    if(a<.005||x< -r||x>W+r||y< -r||y>H+r)return;
    a*=clearOfText(x,y);
    if(!gl){
      const c=css.get(col);
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+c+','+min(1,a)+')');
      g.addColorStop(soft?.33:.16,'rgba('+c+','+min(1,a*.58)+')');
      g.addColorStop(1,'rgba('+c+',0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);return;
    }
    if(count+48>mesh.length)return;
    const light=soft?a:-a;
    vertex(x-r,y-r,-1,-1,col,light);repeat();
    vertex(x+r,y-r,1,-1,col,light);
    vertex(x-r,y+r,-1,1,col,light);
    vertex(x+r,y+r,1,1,col,light);repeat();
  }
  function ribbon(n,width,col,alpha){
    if(!gl){
      for(let i=3;i<n;i+=3){
        ctx.beginPath();ctx.moveTo(path[i-3],path[i-2]);ctx.lineTo(path[i],path[i+1]);
        ctx.globalAlpha=alpha*path[i-1];ctx.lineWidth=width*.32;
        ctx.strokeStyle=col[2]>col[0]?'#b1c3cf':'#e1d6c0';ctx.stroke();
      }
      ctx.globalAlpha=1;return;
    }
    if(count+(2*n/3+2)*8>mesh.length)return;
    for(let i=0;i<n;i+=3){
      const a=max(0,i-3),b=min(n-3,i+3);
      const dx=path[b]-path[a],dy=path[b+1]-path[a+1];
      const w=width*(.54+.46*path[i+2])/max(.001,sqrt(dx*dx+dy*dy));
      const x=path[i],y=path[i+1],light=alpha*path[i+2];
      vertex(x-dy*w,y+dx*w,-1,-2,col,light);
      if(!i)repeat();
      vertex(x+dy*w,y-dx*w,1,-2,col,light);
    }
    repeat();
  }
  const parallax=(distance,d)=>min(1.36,max(0,(distance/d-1)*.41));
  function trace(x,y,z,seed,col,power,air=false){
    const gain=kinetic.strength;
    if(gain<=.002||power<.004)return;
    const h=kinetic.history;
    // Follow the true arc, including sudden changes of direction. A length
    // budget keeps the fastest spray from crossing the entire viewport.
    const limit=min(W*.57,scale*(air?510:388))*(.6+.4*seed);
    let n=0,total=0,inside=false;
    for(let i=0;i<h.length;i+=8){
      const depth=x*h[i]+z*h[i+1];
      const d=h[i+6]+y*h[i+2]-depth*h[i+3];
      if(d<55)break;
      const k=1350*h[i+7]/d;
      const shift=air?parallax(h[i+6],d):0;
      let px=h[i+4]+(x*h[i+1]-z*h[i])*k+(h[i+4]-baseX)*shift;
      let py=h[i+5]+(y*h[i+3]+depth*h[i+2])*k+(h[i+5]-baseY)*shift;
      if(!i&&(px< -limit||px>W+limit||py< -limit||py>H+limit))return;
      if(n){
        const dx=px-path[n-3],dy=py-path[n-2],length=sqrt(dx*dx+dy*dy);
        if(length<.22)continue;
        if(total+length>limit){
          const f=(limit-total)/length;
          px=path[n-3]+f*dx;py=path[n-2]+f*dy;total=limit;
        }else total+=length;
      }
      if(px>=-5&&px<=W+5&&py>=-5&&py<=H+5)inside=true;
      path[n++]=px;path[n++]=py;path[n++]=total;
      if(total>=limit)break;
    }
    if(n<6||total<4||!inside)return;
    const strength=power*gain*fade(4,47*scale,total);
    if(strength<.007)return;
    // Round corners introduced by uneven pointer events while keeping the tip exact.
    let prevX=path[0],prevY=path[1];
    for(let i=3;i<n-3;i+=3){
      const px=path[i],py=path[i+1];
      path[i]=px*.5+(prevX+path[i+3])*.25;
      path[i+1]=py*.5+(prevY+path[i+4])*.25;
      prevX=px;prevY=py;
    }
    // Hold a readable core through the middle, then taper the last third.
    for(let i=2;i<n;i+=3){
      const u=path[i]/total;
      path[i]=(1-.43*u)*(1-fade(.53,1,u))*clearOfText(path[i-2],path[i-1]);
    }
    ribbon(n,(air?5.5:3.65)*(.72+.66*seed)*scale,col,strength);
    spot(path[0],path[1],(air?8:5)*scale,col,strength*1.38,false);
  }
  function sparks(p,cloud,sea,end,t,mobile){
    const num=mobile?155:275;
    for(let i=0;i<num;i++){
      const j=floor(i*(cloud.length/12)/num)*12;
      const a=links.point(cloud,j),x=a[0],y=a[1]-p.aim,z=a[2],kind=cloud[j+3];
      const depth=x*p.s+z*p.c;
      if(kind===9&&scan.visible(cloud.joints[j/12],x,a[1],z)<.24)continue;
      if(kind===1&&depth<0)continue;
      if(kind>4&&((cloud[j+8]*p.s+cloud[j+10]*p.c)*p.flat-cloud[j+9]*p.up)<-.05)continue;
      const grain=cloud[j+11];
      const col=tint(cloud[j+4]>cloud[j+6]?(grain>.45?amber:pearl):ice,grain*73.19%1);
      trace(x,y,z,grain,col,(kind===5?.16:.24)*(.5+grain));
    }
    const count=mobile?235:405;
    for(let i=0;i<count;i++){
      const j=floor(i*end/count)*8,x=sea[j],z=sea[j+2],grain=sea[j+6];
      const depth=x*p.s+z*p.c;
      if(depth< -150-p.up*950||depth>p.distance*.86)continue;
      const y=Tide.wave(x,z,t,0)-p.aim;
      const col=tint(sea[j+4]>.65?amber:grain>.68?blue:ice,grain*83.73%1);
      trace(x,y,z,grain,col,.22+.28*grain);
    }
  }
  // Two periodic volumes anchored in world space. Wrap only outside the
  // visible radius, so an orbit, pan or dolly sweeps through the same grains.
  let seed=2917;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function volume(span,n){
    const grains=new Float32Array(n*5);
    for(let i=0;i<grains.length;i+=5){
      grains[i]=rand()*span;grains[i+1]=rand()*span;grains[i+2]=rand()*span;
      grains[i+3]=rand();grains[i+4]=rand();
    }
    return {grains,span};
  }
  const mist=volume(2260,2710),near=volume(1160,980);
  const wrap=(v,span)=>v-span*floor(v/span+.5);
  function dust(p,t,{grains,span},close,visibility){
    const camX=p.distance*p.flat*p.s,camY=-p.distance*p.up,camZ=p.distance*p.flat*p.c;
    const far=span*.49,far2=far*far;
    for(let i=0;i<grains.length;i+=5){
      const seed=grains[i+3],grain=grains[i+4];
      const x0=wrap(grains[i]-camX,span),y0=wrap(grains[i+1]-camY,span),z0=wrap(grains[i+2]-camZ,span);
      const rr=x0*x0+y0*y0+z0*z0;
      if(rr>far2||y0*p.up-(x0*p.s+z0*p.c)*p.flat<52)continue;
      const air=wind.sample(.2+grain*.64,.14+seed*.67,.63+grain*.6,seed);
      const phase=seed*87+t*(.37+.24*grain);
      const x=x0+camX+sin(phase)*13+air.x*.134;
      const y=y0+camY+cos(phase*1.17)*18+air.y*.15;
      const z=z0+camZ+sin(phase*.8)*21+air.z*.12;
      const depth=x*p.s+z*p.c;
      const d=p.distance+y*p.up-depth*p.flat;
      if(d<75||d>p.distance||d>far)continue;
      const shift=parallax(p.distance,d),k=1350*p.unit/d;
      const sx=p.cx+(x*p.c-z*p.s)*k+(p.cx-baseX)*shift;
      const sy=p.cy+(y*p.flat+depth*p.up)*k+(p.cy-baseY)*shift;
      const pad=kinetic.strength>0?520*scale:45;
      if(sx< -pad||sx>W+pad||sy< -pad||sy>H+pad)continue;
      const edge=(1-fade(.65,1,rr/far2))*(1-fade(.76,1,d/far));
      const focus=fade(78,205,d)*(1-fade(.72,1,d/p.distance));
      const zone=close?1:fade(300,510,d);
      const pulse=.76+.24*sin(phase*2.34+grain*15);
      const energy=visibility*focus*zone*edge*pulse;
      if(energy<.005)continue;
      const col=tint(seed>.62?amber:seed>.48?pearl:grain>.58?blue:ice,grains[i]*.417%1);
      const radius=scale*min(36,(close?5400:3530)/d)*(.53+.92*grain);
      const lit=lantern.illumination(x,y+p.aim,z);
      const intensity=energy*(.55+.45*grain);
      if(lit>.01)spot(sx,sy,radius*1.3,pearl,intensity*lit*.87,true);
      if(kinetic.strength>0)trace(x,y,z,grain,col,intensity*(close?.5:.8),true);
      const blur=close?1:1-fade(410,685,d);
      spot(sx,sy,radius,col,intensity*.96*(1-blur),false);
      spot(sx,sy,radius,col,intensity*.5*blur,true);
      spot(sx,sy,radius*2.1,col,intensity*.094*blur,true);
    }
  }
  // Pick emitters on the camera-facing boundary. The indices refer to
  // actual 3D samples, so turning the model never moves a released fleck
  // onto a neighbouring ear, wheel or rooftop.
  const bins=192,edgeIndex=new Int32Array(4*bins);
  const extremes=new Float32Array(4*bins),sources=new Int32Array(4*bins);
  const flurry=Array.from({length:2130},()=>({
    site:rand(),delay:rand(),life:1.95+1.73*rand(),weight:rand(),swirl:rand(),glint:rand(),
    anchor:-1,last:1,nx:0,ny:0,x:0,y:0,z:0
  }));
  let emitter,heading=0,tilt=0,range=0,available=0,sampledAt=0;
  function outline(p,cloud,id,t){
    if(cloud===emitter&&Math.abs(p.az-heading)<.135&&Math.abs(p.up-tilt)<.10&&
      Math.abs(p.distance-range)<range*.08&&((id!==3&&id!==5&&id!==4)||t-sampledAt<.32))return;
    sampledAt=t;
    if(cloud!==emitter)for(const flake of flurry)flake.anchor=-1;
    heading=p.az;tilt=p.up;range=p.distance;emitter=cloud;
    extremes.fill(-Infinity);edgeIndex.fill(-1);available=0;
    function keep(slot,value,i){
      if(value>extremes[slot]){extremes[slot]=value;edgeIndex[slot]=i}
    }
    // Scan pairs of opposing sides. Ignore fill, facial features and the
    // skyline's reflections. The lighthouse has its own rail emitters.
    for(let i=0;i<cloud.length;i+=36){
      if(!cloud.surface[i/12]||(id===5&&cloud[i+3]!==8)||(id===2&&(cloud[i+1]>350||cloud.joints[i/12])))continue;
      const a=links.point(cloud,i),x=a[0],y=a[1]-p.aim,z=a[2];
      if(id===4&&scan.visible(cloud.joints[i/12],x,a[1],z)<.24)continue;
      const depth=x*p.s+z*p.c,k=range/max(80,range+y*p.up-depth*p.flat);
      const u=k*(x*p.c-z*p.s),v=k*(y*p.flat+depth*p.up);
      const col=floor(bins*.5+u*.228),row=floor(bins*.5+v*.278);
      if(row>=0&&row<bins){keep(row,-u,i);keep(row+bins,u,i)}
      if(col>=0&&col<bins){keep(col+2*bins,-v,i);keep(col+3*bins,v,i)}
    }
    for(let j=0;j<edgeIndex.length;j++)if(edgeIndex[j]>=0)sources[available++]=j;
  }
  function windRim(p,t,cloud,id,shot){
    const alpha=shot?1-fade(0,.119,shot.p)+fade(.854,.996,shot.p):1;
    if(id===0||alpha<.004)return;
    outline(p,cloud,id,t);
    if(!available)return;
    const n=gl?(W<=700?1160:flurry.length):440;
    const offset=shot&&Tide.atStation(shot,shot.p>.5);
    for(let i=0;i<n;i++){
      const f=flurry[i],clock=t/f.life+f.delay,age=clock-floor(clock);
      if(f.anchor<0||age<f.last){
        const q=f.site+floor(clock)*.61803399;
        const slot=sources[floor(available*(q-floor(q)))];
        f.anchor=edgeIndex[slot];
        // Capture the animated surface once. Loose grains no longer follow
        // a retreating arm or a wheel once they are carried away.
        const a=links.point(cloud,f.anchor);
        f.x=a[0];f.y=a[1];f.z=a[2];
        f.nx=slot<bins?-1:slot<2*bins?1:0;
        f.ny=slot<2*bins?0:slot<3*bins?-1:1;
      }
      f.last=age;
      const j=f.anchor;
      let x=f.x,y=f.y-p.aim,z=f.z;
      if(offset){
        const X=x*offset.c+z*offset.s;
        z=z*offset.c-x*offset.s+offset.z;x=X+offset.x;y+=offset.y;
      }
      const depth=x*p.s+z*p.c,d=p.distance+y*p.up-depth*p.flat;
      if(d<88)continue;
      const k=1350*p.unit/d,X=x*p.c-z*p.s-p.eyeX,Y=y*p.flat+depth*p.up-p.eyeY;
      const u=X*p.cr-Y*p.sr,v=Y*p.cr+X*p.sr;
      const air=wind.sample((p.cx+k*u)/W,(p.cy+k*v)/H,age*f.life,f.swirl);
      const w=f.weight,phase=f.swirl*6.283+age*4.1+.82*t;
      const push=age*(6+43*w),eddy=age*(8+19*f.glint);
      const lift=age*(17+34*age),carry=.35+.76*w;
      const dx=push*f.nx+carry*air.x+eddy*sin(phase);
      const dy=push*f.ny+carry*air.y-lift+eddy*cos(phase+.44);
      const dz=carry*air.z+age*23*sin(phase*.64);
      const zoom=1350*p.unit/max(80,d-dz);
      const sx=p.cx+(u+dx)*zoom,sy=p.cy+(v+dy)*zoom;
      if(sx<0||sx>W||sy<header-8||sy>work+10)continue;
      const distance=dx*f.nx+dy*f.ny;
      const flutter=.5+.5*cos(t*(1.38+w*2.56)+f.delay*113);
      const glint=flutter**4*f.glint;
      const open=fade(-14,19,distance);
      const life=fade(0,.14,age)*(1-fade(.46,1,age));
      const seen=id===4?scan.visible(cloud.joints[j/12],f.x,f.y,f.z):1;
      const intensity=seen*life*alpha*open*(.33+.46*w+.66*glint);
      if(intensity<.015)continue;
      const warm=cloud[j+4]>cloud[j+6];
      const col=tint(f.swirl<.21?pearl:f.swirl<(warm?.44:.23)?amber:w>.65?ice:blue,f.delay);
      const radius=(2.5+2.4*glint+1.03*w)*max(.61,min(1.62,sqrt(zoom)));
      spot(sx,sy,radius,col,intensity,false);
      if(glint>.32)spot(sx,sy,radius*1.9,col,intensity*.13,true);
    }
  }
  function draw(p,cam,t,stage,cloud,sea,end,id,shot){
    W=stage.W;H=stage.H;scale=max(.64,min(1.32,min(W,H)/780));
    copy=stage.copy;header=stage.header;work=stage.work;
    baseX=p.cx-cam.dx;baseY=p.cy-cam.dy;count=0;
    if(!gl){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1}
    if(kinetic.strength>0)sparks(p,cloud,sea,end,t,W<=700);
    windRim(p,t,cloud,id,shot);
    const visibility=1-.79*(shot?.wide||0);
    dust(p,t,mist,false,visibility);dust(p,t,near,true,visibility);
    if(gl)flush();else ctx.restore();
  }
  return {draw,restore};
}
