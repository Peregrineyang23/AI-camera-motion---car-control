// Two opposed horizontal beams share one rotating axis and one lens response.
function pharosLantern(ctx,lens,project){
  const {abs,sin,cos,exp,min,max,hypot,PI}=Math;
  const smooth=(a,b,x)=>{const q=min(1,max(0,(x-a)/(b-a)));return q*q*(3-2*q)};
  const period=18;
  let dx=0,dz=1,side=0,front=1,visibility=0,glare=0,core=0,close=0;
  let source,W,H,display,sweep;
  function update(time,pose,stage,weight){
    const theta=(time/period-.2)*2*PI;
    dx=sin(theta);dz=cos(theta);
    W=stage.W;H=stage.H;display=max(.58,min(1.48,min(W,H)/790));
    visibility=weight;
    if(!visibility){glare=core=0;lens.style.opacity=0;return}
    source=project(0,0,0);
    side=dx*pose.c-dz*pose.s;
    // Either end can point at the eye. Evaluate glare only once per pass.
    front=abs(dx*pose.s+dz*pose.c);
    // Resolve the eye relative to the rotating light. Panning changes the
    // projection centre, while orbiting and zooming change incidence.
    const radial=pose.distance*pose.flat;
    const eyeY=pose.aim-pose.distance*pose.up;
    // The projected speed of a sample along the beam is scale * sweep / d.
    sweep=hypot(side*source.d,front*eyeY);
    const range=hypot(radial,eyeY),miss=hypot(radial*side,eyeY);
    const forward=smooth(.3,.91,front);
    close=1-smooth(390,1330,range);
    glare=forward*exp(-.5*(miss/(37+.19*range))**2);
    core=forward*exp(-.5*(miss/(22+.067*range))**2);
    const edge=min(source.x,source.y,W-source.x,H-source.y);
    const inFrame=smooth(-min(H,W)*.2,0,edge);
    glare*=inFrame;core*=inFrame;close*=inFrame;
    lens.style.transform='translate('+source.x+'px,'+source.y+'px)';
    lens.style.fontSize=min(630*display,source.scale*(255+53*glare+102*core))+'px';
    lens.style.opacity=visibility*min(1,.24+.15*front+.14*close+.5*glare+.52*core);
  }
  // A soft scattering kernel is projected at increasing distances along the
  // optical axis. Perspective controls the width, length and foreshortening.
  function texture(stops,size=256){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const g=canvas.getContext('2d'),h=size/2,grad=g.createRadialGradient(h,h,0,h,h,h);
    for(const [r,c] of stops)grad.addColorStop(r,c);
    g.fillStyle=grad;g.fillRect(0,0,size,size);
    return canvas;
  }
  const haze=texture([[0,'#e9dfc9'],[.11,'#e4d7bded'],[.23,'#dccbadbe'],[.35,'#d5c09d87'],
    [.49,'#cfb6914a'],[.68,'#ceb49017'],[.83,'#c8ab8707'],[1,'#c2a17d00']]);
  const hot=texture([[0,'#fefefd'],[.09,'#f7f4e8ef'],[.24,'#ece4ce9b'],[.48,'#caae8a41'],
    [.78,'#c19e7b0c'],[1,'#ba946d00']]);
  const halo=texture([[0,'#dccbaf12'],[.52,'#ccb28908'],[.69,'#be997b0b'],[.764,'#a9725f1a'],
    [.792,'#cfb59535'],[.812,'#f1ecda36'],[.829,'#c5eae230'],[.85,'#88a6c21b'],[.88,'#7087b10c'],[1,'#7188b200']],768);
  const cool=texture([[0,'#94c0d031'],[.54,'#8ebacc28'],[.72,'#afdee138'],[.83,'#a4d5dc50'],[.91,'#6b95b618'],[1,'#7194b600']]);
  const gold=texture([[0,'#d4be9d40'],[.5,'#c5a58432'],[.76,'#b385694e'],[.85,'#d6c39a58'],[.92,'#cab18012'],[1,'#b4886500']]);
  function stamp(image,x,y,rx,ry,alpha){
    if(x+rx<0||y+ry<0||x-rx>W||y-ry>H||alpha<.002)return;
    ctx.globalAlpha=min(1,alpha*visibility);
    ctx.drawImage(image,x-rx,y-ry,rx*2,ry*2);
  }
  function shaft(direction,foreshorten,power){
    for(let z=16;z<2400;){
      const radius=9+.079*z;
      const p=project(direction*z*dx,0,direction*z*dz);
      if(p.d<45)break;
      const r=min(max(W,H)*.72,radius*2.85*p.scale);
      // Space slices by projected width. Face-on passes need fewer, brighter
      // samples to keep additive blending smooth in an 8-bit canvas.
      const spacing=min(6,max(1,p.d/max(1,sweep)));
      // The receding shaft packs more slices into the same angular width.
      const density=min(1,source.d/p.d);
      const glow=power*spacing*density*(.084/(1+z*.00072))*(1-smooth(1540,2400,z))*smooth(45,390,p.d);
      stamp(haze,p.x,p.y,r,r,glow);
      stamp(hot,p.x,p.y,r*.58,r*.58,glow*.44*foreshorten);
      z+=radius*.37*spacing;
    }
  }
  function beam(t){
    // Both shafts have equal output. Ease down the shared exposure as their
    // projections overlap, so the glass stays visible through the flare.
    const foreshorten=hypot(side,.1*front);
    const power=.81*(.07+.93*foreshorten);
    ctx.save();ctx.globalCompositeOperation='lighter';
    shaft(1,foreshorten,power);
    shaft(-1,foreshorten,power);
    // Illuminated aerosols are anchored in the air. As the cone passes, the
    // glints light up in sequence instead of orbiting with the lamp.
    ctx.fillStyle='#e4d7bd';
    for(let i=0;i<2900;i++){
      const a=i*2.39996323+.017*sin(t*.37+i*11);
      const ax=cos(a),az=sin(a),along=abs(ax*dx+az*dz);
      if(along<.958)continue;
      const z=32+1810*((i*.41421356)%1)**1.58;
      const width=10+z*.081;
      const height=((i*.712173)%1-.5)*width*3.5+7*sin(t*.74+i);
      const across=z*(ax*dz-az*dx);
      const brightness=exp(-.56*(across*across+height*height)/(width*width));
      const p=project(z*ax,height,z*az);
      if(p.d<95||p.x<0||p.x>W||p.y<0||p.y>H)continue;
      const size=min(3.2,max(.69,p.scale*(.78+1.15*((i*.835)%1))));
      ctx.globalAlpha=visibility*brightness*(.48+.25*sin(t*1.3+i*17))*smooth(95,320,p.d)*smooth(.958,.98,along);
      ctx.fillRect(p.x,p.y,size,size);
    }
    ctx.restore();
  }
  // Veiling glare is broad. The white streak and internal reflections peak
  // only for a direct hit. Lens ghosts lie on the line to the optical centre.
  function flare(){
    const {x,y,scale}=source;
    const k=max(.6*display,min(display*2.25,scale));
    const light=.59*glare+.41*core;
    const bloom=light+.17*close*(.6+.4*front)*(1-light);
    ctx.save();ctx.globalCompositeOperation='lighter';
    stamp(haze,x,y,164*k,164*k,.15+.06*front+.12*bloom);
    stamp(hot,x,y,57*k,57*k,.39+.1*front+.23*bloom);
    if(bloom>.002){
      const s=display*(1+.36*close);
      const radius=s*(116+51*bloom);
      stamp(haze,x,y,410*s,410*s,.245*bloom);
      stamp(halo,x,y,radius,radius,.75*bloom);
      stamp(halo,x,y,radius*.68,radius*.68,.29*bloom);
      stamp(haze,x,y,s*(288+232*core),s*5,.39*bloom);
      stamp(hot,x,y,540*s,1.8*s,.97*bloom);
      stamp(hot,x,y,3*s,91*s,.52*bloom);
      const vx=W*.5-x,vy=H*.5-y;
      const strength=bloom*smooth(20*s,142*s,hypot(vx,vy));
      for(const [image,u,size,opacity] of ghosts){
        const r=s*size*(.86+core*.2);
        stamp(image,x+vx*u,y+vy*u,r,r,opacity*strength);
      }
    }
    ctx.restore();
  }
  const ghosts=[
    [cool,-.48,51,.29],[gold,.34,6,.68],[hot,.34,9,.5],
    [gold,.46,19,.34],[cool,.62,11,.66],[cool,.88,4,.65],
    [gold,1.17,35,.38],[halo,1.35,58,.25],[cool,1.53,23,.44],
    [hot,1.65,7,.46],[gold,1.71,8,.38],[cool,1.98,93,.17]
  ];
  function illumination(x,y,z){
    if(!visibility)return 0;
    const along=abs(x*dx+z*dz);
    const across=x*dz-z*dx,width=10+.09*along;
    return visibility*exp(-.5*(across*across+y*y)/(width*width));
  }
  return {update,beam,flare,illumination,
    get x(){return dx},get z(){return dz},
    get glare(){return visibility*glare},get core(){return visibility*core}};
}
