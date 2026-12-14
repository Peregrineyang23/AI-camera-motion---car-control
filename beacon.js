(() => {
'use strict';
const $=s=>document.querySelector(s);
const lang=$('#lang'),motion=$('#motion'),sky=$('#sky'),field=$('#points');
const still=matchMedia('(prefers-reduced-motion: reduce)');
let paused=still.matches, english=false;
for(const e of document.querySelectorAll('[data-en]')) e.dataset.zh=e.textContent;
function locale(en){
  english=en;
  document.documentElement.lang=en?'en':'zh-CN';
  for(const e of document.querySelectorAll('[data-en]'))e.textContent=e.dataset[en?'en':'zh'];
  lang.textContent=en?'中文':'EN';
  lang.setAttribute('aria-label',en?'切换到中文':'Switch to English');
  $('#work').setAttribute('aria-label',en?'Selected works':'精选作品');
  $('#nyc').href='./nyc-4dgs-preview/?lang='+(en?'en':'zh');
  motion.classList.toggle('paused',paused);
  motion.setAttribute('aria-label',paused?(en?'Play motion':'播放动效'):(en?'Pause motion':'暂停动效'));
  for(const b of document.querySelectorAll('[data-label]')){
    b.title=en?b.dataset.label:b.dataset.cn;b.setAttribute('aria-label',b.title);
  }
  $('.art').setAttribute('aria-label',en?'3D particles':'三维粒子场景');
  $('.orbitbar').setAttribute('aria-label',en?'Camera controls':'视角控制');
  motion.title=motion.getAttribute('aria-label');
}
for(const b of document.querySelectorAll('[data-label]')) b.dataset.cn=b.getAttribute('aria-label');
let requested=params.get('lang');
try{requested=requested||localStorage.getItem('pharos-site-language')}catch{}
locale(requested?requested==='en':!navigator.language.startsWith('zh'));
lang.onclick=()=>{locale(!english);labels();try{localStorage.setItem('pharos-site-language',english?'en':'zh')}catch{}};
const ctx=sky.getContext('2d',{alpha:false});
const gl=field.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:false});
const TAU=2*Math.PI,{sin,cos,exp,max,min,abs}=Math;
let seed=42;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const signed=()=>2*rand()-1;
let W,H,D,X,Y,L,base,compact,stored,program,buffer,data,waterEnd,towerEnd;
let t=0,mx=0,my=0,tx=0,ty=0,raf=0,last=0,hover=0,glint=0;
const bp=()=>{const el=$('.art');W=el.clientWidth;H=el.clientHeight;D=min(devicePixelRatio||1,1.7);compact=W<=700;
  const work=$('#work').getBoundingClientRect().top-$('.frame').getBoundingClientRect().top;
  base=compact?work-H*.069:min(H*.665,work-H*.057);
  X=W*(compact?.766:.73);
  L=min(base-H*(compact?.245:.207),W*(compact?.59:.382),H*.45);
  Y=base-L;
};
function layer(){
  const c=document.createElement('canvas');c.width=sky.width;c.height=sky.height;
  const g=c.getContext('2d');g.scale(D,D);return g
}
function glow(g,x,y,r,color,alpha=1,aspect=1){
  g.save();g.translate(x,y);g.scale(1,aspect);
  const stop=g.createRadialGradient(0,0,0,0,0,r);stop.addColorStop(0,color+alpha+')');stop.addColorStop(.29,color+(alpha*.38)+')');stop.addColorStop(.69,color+(alpha*.085)+')');stop.addColorStop(1,color+'0)');
  g.fillStyle=stop;g.fillRect(-r,-r,r*2,r*2);g.restore();
}
const cold='rgba(26,130,172,',amber='rgba(253,167,61,',ivory='rgba(255,237,180,';
function dot(g,x,y,size,color,alpha){
  g.globalAlpha=alpha;g.fillStyle=color;
  if(size<1.5)g.fillRect(x,y,size,size);
  else {g.beginPath();g.arc(x,y,size/2,0,TAU);g.fill()}
}
function night(){
  const g=layer();
  g.fillStyle='#030912';g.fillRect(0,0,W,H);
  glow(g,X,Y+.45*L,W*.6,cold,.26,.62);
  glow(g,W*.12,base,W*.48,cold,.16,.49);
  glow(g,X,base,W*.42,cold,.38,.12);
  glow(g,X,Y,L*.67,amber,.20);
  // Star field with a faint diagonal band of dust.
  for(let i=0;i<W*H/475;i++){
    const x=rand()*W,y=rand()*base,k=rand()**5;
    dot(g,x,y,.48+k*1.3,rand()<.18?'#f6d697':'#b5dff6',.09+rand()*.58);
    if(k>.89){g.globalAlpha=1;glow(g,x,y,5,cold,.32)}
  }
  for(let i=0;i<9100;i++){
    const x=rand()*W,y=Y-(x-X)*.44+L*(signed()+signed()+signed())*.24;
    dot(g,x,y,rand()*1.35,'#7bbbbf',rand()*.22);
  }
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
    g.globalAlpha=rand()*.013;g.fillStyle='#b1eeff';g.fillRect(x,y,2,2);
  }
  g.globalAlpha=1;
  // Broken orbital arcs and etched navigational ticks, centred on the lantern.
  for(const [r,a,b,opacity] of [[.58,-2.87,.6,.18],[.585,-2.62,-1.85,.46],[.76,-1.52,1.74,.16],[.98,3.5,5.27,.13]]){
    g.strokeStyle='rgba(174,213,228,'+opacity+')';g.lineWidth=.7;
    g.beginPath();g.arc(X,Y,L*r,a,b);g.stroke();
    for(let i=0;i<200;i++){
      const th=i/200*TAU-Math.PI;if(th<a||th>b)continue;
      const k=L*r;
      g.beginPath();g.moveTo(X+k*cos(th),Y+k*sin(th));g.lineTo(X+(k+(i%10?3:8))*cos(th),Y+(k+(i%10?3:8))*sin(th));g.stroke()
    }
  }
  for(const [u,v] of [[-.41,-.29],[.47,-.32],[-.83,.05],[.61,.36],[-1.95,-.03]]){
    const x=X+L*u,y=Y+L*v;
    glow(g,x,y,13,ivory,.25);glow(g,x,y,9,ivory,.6,.078);glow(g,x,y,1,ivory,.73,9);
  }
  return g.canvas;
}
// Camera coordinates use the lantern as the world origin, with +Y down.
// Projection and picking share the same pivot, rotation and focal length.
const art=$('.art'),lens=$('#lens'),marker=$('#marker');
const focal=1350,pivot=155,waterY=362,clamp=(v,a,b)=>max(a,min(b,v));
const home={yaw:0,pitch:.085,zoom:1,dx:0,dy:0};
const cam={...home},target={...home};
let select=null,pan=false,sceneDirty=true;
const pose={};
function camera(){
  const {yaw,pitch,zoom,dx,dy}=cam;
  const unit=L/360;
  Object.assign(pose,{c:cos(yaw),s:sin(yaw),up:sin(pitch),flat:cos(pitch),unit,
    distance:focal/zoom,cx:X+dx,cy:Y+pivot*unit+dy});
}
function project(x,y,z){
  const {c,s,up,flat,cx,cy,distance,unit}=pose;
  const across=x*c-z*s,depth=x*s+z*c;
  const d=distance+(y-pivot)*up-depth*flat;
  const scale=focal*unit/max(1,d);
  return {x:cx+across*scale,y:cy+((y-pivot)*flat+depth*up)*scale,scale,d};
}
const profile=[[-59,0],[-49,2],[-47,7],[-42,9],[-39,12],[-32,18],[-26,24],[-23,24],[-21,29],[-19,28],[-17,20],[16,20],[18,27],[22,27],[24,33],[28,33],[31,27],[41,21],[47,21],[50,25],[53,25],[56,22],[129,25],[131,28],[135,28],[137,25],[212,30],[214,33],[219,33],[221,30],[299,38],[301,42],[307,42],[309,39],[342,44],[345,53],[351,53],[353,57],[365,61]];
function radius(y){
  for(let i=1;i<profile.length;i++){const [h,w]=profile[i],[a,b]=profile[i-1];if(y<=h)return b+(y-a)/(h-a)*(w-b)}
  return 60;
}
function particles(){
  seed=420;
  const points=[];
  // Records store XYZ, kind (ocean, wall, mist, rock, star), RGB and diameter.
  function add(x,y,z,kind,rgb,size,a=1){
    points.push(x,y,z,kind,rgb[0]*a,rgb[1]*a,rgb[2]*a,size);
  }
  const gold=[1,.69,.32],ivory=[1,.91,.64],blue=[.26,.73,.95],white=[.84,.97,1];
  // Circles of water particles, denser close to the island.
  for(let j=0;j<(compact?166:242);j++){
    const r=35+2200*(j/(compact?166:242))**1.26;
    const n=Math.ceil(TAU*r/((compact?6:3.6)+r*.0028));
    const offset=rand();
    for(let i=0;i<n;i++){
      const a=TAU*(i+offset+rand()*.86)/n;
      const dist=r+rand()*(j%6?3.2:.85);
      add(cos(a)*dist,waterY,sin(a)*dist,0,[rand(),j%6===0?1:.18,rand()],.95+rand()*1.3);
    }
  }
  waterEnd=points.length/8;
  // Fully turned profile, including windows around the back and balcony rails.
  for(let y=-58;y<=356;y+=1.06){
    const r=radius(y),rim=abs(radius(y-.98)-r)>.7||[24,28,41,52,131,135,218,303,346].some(n=>abs(n-y)<1.4);
    const windowY=[71,103,167,254,326].some(w=>abs(y-w)<7);
    const n=Math.ceil(TAU*r*.81);
    for(let i=0;i<n;i++){
      const a=TAU*(i+rand())/n;
      const window=windowY&&cos(4*(a-1.46))>cos(4*3.3/r);
      if(!rim&&!window&&y>52&&rand()>.78)continue;
      const lit=cos(7*a)*.13+.4+max(0,-cos(a))*.29;
      const warm=rim||y<36||cos(a)<-.83||rand()<.12;
      const col=warm?(i%3===1?gold:ivory):cos(a)<-.28?white:blue;
      if(window&&rand()<.46)continue;
      add((r+signed()*.48)*cos(a),y+signed()*.5,r*sin(a),1,window?gold:col,
        (window?2.05:.7+rand()*1.38)*(rim?1.22:1),window?1:(rim||y<36?.95:lit)*(.35+rand()*.81));
    }
  }
  for(const [h,r] of [[23,33],[130,29],[300,43]]){
    for(let i=0;i<480;i++){
      const a=TAU*i/480,x=r*cos(a),z=r*sin(a);
      add(x,h-10,z,1,ivory,1.25,.9);
      if(i%15===0)for(let n=0;n<11;n++)add(x,h-n,z,1,gold,1.46,.94);
    }
  }
  for(let i=0;i<12400;i++){
    const y=rand()*346,r=radius(y),a=y*.052+signed()**3*.68+rand()*.25;
    const spiral=i%3===0;
    const ang=spiral?a:rand()*TAU,dist=r+(spiral?13+rand()*47:rand()**3*64);
    add(dist*cos(ang),y+signed()*(spiral?6:10),dist*sin(ang),2,rand()>.35?gold:blue,
      .63+rand()**4*1.84,rand()*(spiral?.92:.37));
  }
  // An irregular elliptical outcrop, with a rocky silhouette from every azimuth.
  for(let i=0;i<(compact?15500:31500);i++){
    const a=rand()*TAU,r=rand()**.64,x=cos(a)*r*221,z=sin(a)*r*121;
    const y=371-45*exp(-3*r*r)+sin(x*.037+z*.016)*9+sin(x*.111+z*.047)*4+sin(x*.181-z*.13)*2+rand()**3*19;
    add(x,y,z,3,rand()<.36?gold:blue,.64+rand()*1.65,(.29+rand()*.62)*(1-r**2));
  }
  towerEnd=points.length/8;
  for(let j=0;j<(compact?470:1300);j++)add(rand(),rand(),rand(),4,rand()>.46?gold:blue,rand());
  data=new Float32Array(points);
}
function compile(){
  program=gl.createProgram();
  function shader(type,source){
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,`
  precision highp float;
  attribute vec4 pos;
  attribute vec4 color;
  uniform vec4 view; // width, height, device pixel ratio, world scale
  uniform vec4 origin; // screen center, distance, time
  uniform vec4 rot;
  uniform vec4 light;
  varying vec4 tint;
  void main(){
    float t=origin.w;
    vec3 p=pos.xyz;
    float sz=color.w,alpha=1.;
    vec3 col=color.rgb;
    float sw=rot.x,cw=rot.y,sp=rot.z,cp=rot.w;
    if(pos.w>3.5){
      float k=p.z;
      vec2 uv=fract(p.xy+vec2(t*(.002+k*.004)+.012*sin(p.y*11.+t*.4),-.009*t*k+.008*sin(11.*p.x+t*.57))+
        (light.zw+vec2(-sw*.18,sp*.13))*k);
      tint=vec4(col,(.25+.72*pow(.5+.5*sin(k*538.+t*1.2),3.))*k);
      gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
      gl_PointSize=(.85+sz*sz*1.9)*view.z;
      return;
    }
    float x=p.x*cw-p.z*sw,z=p.x*sw+p.z*cw;
    float r=length(p.xz);
    if(pos.w<.5){
      float phase=p.x*.0077-p.z*.009+t*.48;
      float ridge=sin(phase)+.65*sin(phase*1.87-p.z*.004+t*.23)+.33*cos(phase*3.47+t*.65);
      float rip=sin(.034*p.x+p.z*.044-t*.8)+.6*sin(.064*p.x-.038*p.z+t*1.3);
      float swell=smoothstep(90.,730.,r);
      float foam=smoothstep(.15,1.,-.65*ridge+.22*rip);
      float spray=pow(color.b,16.)*(.2+.8*foam);
      p.y+=(ridge*.87+rip*.15)*(4.+swell*52.)-swell*(23.+25.*sin(.008*p.x+.35*t)+spray*68.);
      float gold=step(.956-.56*exp(-abs(x)/(46.+.27*r)),color.r+.11*foam);
      col=mix(mix(vec3(.14,.51,.74),vec3(.38,.85,1.),foam),vec3(1.,.64,.23),gold);
      alpha=(.19+1.64*color.g+.31*foam)*(.27+.73*color.r)*(.64+foam*.91+spray*.54);
      float horizon=170.+1800.*smoothstep(.07,.79,sp);
      alpha*=smoothstep(-horizon,15.,z)*(1.-smoothstep(1570.,2230.,r));
      sz+=pow(color.r,14.)*1.37;
    }else if(pos.w<1.5){
      float side=z/max(r,.1);
      if(side<-.08)alpha=0.;
      alpha*=.93+pow(1.-max(0.,side),2.)*.64;
    }else if(pos.w<2.5){
      if(z<0. && abs(x)<r*.48)alpha=0.;
      x+=sin(t*.53+p.y*.12)*1.5;
      p.y+=cos(t*.61+z*.042)*1.85;
    }else{
      alpha*=smoothstep(-115.,42.,z+sp*150.);
    }
    float y=p.y-155.;
    float d=origin.z+y*sp-z*cp;
    float scale=1350.*view.w/max(d,1.);
    vec2 screen=origin.xy+vec2(x,y*cp+z*sp)*scale;
    vec2 uv=screen/view.xy;
    // Reject particles hidden by the tapered tower when looking down.
    if(pos.w<.5||pos.w>1.5){
      float slope=(screen.y-origin.y)/(1350.*view.w);
      float level=155.+slope*origin.z/max(.01,cp-slope*sp);
      float core=level<44.?18.:18.+.062*level;
      if(z<0. && level> -25. && level<343. && abs(x)*origin.z<core*d)alpha=0.;
    }
    float hot=exp(-abs(uv.x-light.x)*12.)*light.y;
    if(pos.w<.5) {
      alpha*=smoothstep(95.,350.,d);
      alpha*=mix(smoothstep(.54,.72,uv.y),1.,smoothstep(.42,.62,uv.x));
    }
    tint=vec4(col+vec3(.48,.19,.025)*hot,alpha*(1.+.65*hot));
    gl_Position=vec4(uv.x*2.-1.,1.-2.*uv.y,0.,1.);
    gl_PointSize=clamp(sz*view.z*pow(scale,.78),1.,9.*view.z);
    if(d<20. || alpha<.009)gl_Position=vec4(-3.,-3.,0.,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 tint;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float a=(1.-smoothstep(.015,.25,dot(p,p)))*tint.a;
      gl_FragColor=vec4(tint.rgb*a,a*.35);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [key,offset] of [['pos',0],['color',16]]){
    const n=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,4,gl.FLOAT,false,32,offset);
  }
  for(const key of ['view','origin','rot','light'])program[key]=gl.getUniformLocation(program,key);
}
function drawCPU(){
  // Keep the same camera and picking model on browsers without WebGL.
  for(let i=0;i<towerEnd;i+=i<waterEnd?7:2){
    const k=i*8,x=data[k],z=data[k+2],kind=data[k+3];
    const depth=x*pose.s+z*pose.c;
    if(kind===1&&depth<0||kind===0&&depth< -160-pose.up*1100)continue;
    const y=data[k+1]+(kind===0?(sin(x*.0077-z*.009+t*.48)+.55*sin(x*.02+z*.05+t*.7))*39:0);
    const q=project(x,y,z);
    if(q.d<60||q.x<0||q.y<0||q.x>=W||q.y>=H)continue;
    const warm=kind===0?data[k+4]>.92:data[k+4]>data[k+6];
    dot(ctx,q.x,q.y,clamp(q.scale*data[k+7],.75,6),warm?'#ffd894':'#74d3f8',kind===0?.43:.8);
  }
  ctx.globalAlpha=1;
}
function draw(){
  camera();
  const p=project(0,0,0),ox=p.x,oy=p.y;
  const {cx,cy,distance,c,s,flat,up,unit}=pose;
  const parX=cam.dx*.07-s*16+mx*3,parY=cam.dy*.075+(up-.085)*26+my*3;
  ctx.setTransform(D,0,0,D,0,0);
  ctx.drawImage(stored,-W*.07+parX,-H*.09+parY,W*1.14,H*1.18);
  ctx.globalCompositeOperation='lighter';
  // Slow lighthouse sweep. The light narrows as the rotating lens faces the viewer.
  const phase=sin(t*.46+.21+cam.yaw),flare=.88+.08*cos(t*2.)+.19*glint;
  for(const dir of [-1,1]){
    const extent=max(20,dir===1?W-ox+10:ox*1.08);
    ctx.save();ctx.translate(ox,oy);ctx.rotate(dir===1?-.14+.17*phase+.1*my+.26*up:Math.PI+.095+.108*phase-.09*my-.21*up);
    for(let i=0;i<8;i++){
      const angle=(.022+i*.021)*(dir>0?1.28:.72);
      const length=extent*1.1;
      const grd=ctx.createLinearGradient(0,0,length,0),factor=(dir>0?.092:.042)*flare;
      grd.addColorStop(0,'rgba(255,191,85,'+factor+')');
      grd.addColorStop(.54,'rgba(255,191,90,'+factor*(dir>0?.64:.29)+')');
      grd.addColorStop(1,'rgba(244,195,107,'+factor*(dir>0?.23:0)+')');
      ctx.fillStyle=grd;ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(length,-length*angle);ctx.lineTo(length,length*angle);ctx.lineTo(0,2);ctx.fill();
    }
    for(let i=0;i<510;i++){
      const x=extent*((i*.6180339+t*.014)%1),y=x*.13*sin(i*13.472+sin(i)*2+t*.091);
      dot(ctx,x,y,.63+((i*.34)%1)*1.1,'#ffcf7f',(.09+.15*cos(i*311+t*.71)**2)*(1-x/extent)*(dir>0?1:.5));
    }
    ctx.restore();
  }
  ctx.globalCompositeOperation='source-over';
  ctx.beginPath();
  for(const side of [1,-1]){
    for(const [y,r] of side===1?profile:profile.slice().reverse()){
      const q=project(side*r*c,y,-side*r*s);
      ctx.lineTo(q.x,q.y);
    }
  }
  ctx.fillStyle='#04111de8';ctx.fill();
  ctx.globalCompositeOperation='lighter';
  glow(ctx,ox,oy,195*p.scale,amber,.31*flare);
  glow(ctx,ox,oy,78*p.scale,amber,.59*flare);
  glow(ctx,ox,oy,3*p.scale,ivory,.62,32);
  ctx.globalCompositeOperation='source-over';
  lens.style.transform='translate('+ox+'px,'+oy+'px)';
  lens.style.fontSize=360*p.scale+'px';
  lens.style.opacity=min(1,flare+.09);
  if(gl){
    gl.viewport(0,0,field.width,field.height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(program.view,W,H,D,unit);
    gl.uniform4f(program.origin,cx,cy,distance,t);
    gl.uniform4f(program.rot,s,c,up,flat);
    gl.uniform4f(program.light,hover===1?.27:.73,glint,mx*.022+cam.dx/W*.13,my*.021+cam.dy/H*.12);
    gl.drawArrays(gl.POINTS,0,data.length/8);
  }else drawCPU();
  if(select){
    const q=project(...select.xyz);
    marker.hidden=q.d<60||q.x<12||q.x>W-12||q.y<15||q.y>H-15;
    marker.classList.toggle('flip',q.x>W-135);
    marker.style.transform='translate('+q.x+'px,'+q.y+'px)';
  }else marker.hidden=true;
  const value=Math.round(cam.zoom*100)+'%';
  if($('#zoom').value!==value)$('#zoom').value=value;
}
function pick(x,y){
  const lamp=project(0,0,0);
  if(Math.hypot(x-lamp.x,y-lamp.y)<max(23,lamp.scale*40))return {id:'lantern',xyz:[0,0,0]};
  for(let h=-50;h<340;h+=8){
    const q=project(0,h,0);
    if(abs(q.y-y)<max(9,q.scale*8)&&abs(q.x-x)<max(16,(radius(h)+7)*q.scale))return {id:'tower',xyz:[0,pivot,0]};
  }
  const foot=project(0,355,0);
  if(((x-foot.x)/(185*foot.scale))**2+((y-foot.y)/((42+82*pose.up)*foot.scale))**2<1)
    return {id:'rocks',xyz:[0,348,0]};
  // Unproject the cursor ray onto the sea plane and convert back to world space.
  const {cx,cy,unit,distance,c,s,flat,up}=pose;
  const ny=(y-cy)/(unit*focal),dy=waterY-pivot;
  const z=(ny*(distance+dy*up)-dy*flat)/(up+ny*flat);
  const d=distance+dy*up-z*flat;
  const u=(x-cx)*d/(unit*focal);
  if(d>80&&z>-(180+up*1100)&&Math.hypot(u,z)<2050)
    return {id:'sea',xyz:[u*c+z*s,waterY,-u*s+z*c]};
  return null;
}
const names={lantern:['塔灯','Lantern'],tower:['灯塔','Lighthouse'],rocks:['礁石','Island'],sea:['海面','Ocean']};
function labels(){
  const touch=matchMedia('(pointer:coarse)').matches;
  let hint;
  if(select){
    const name=names[select.id][+english];
    marker.lastElementChild.textContent=name;
    hint=english?name+' selected · Double-click to focus':'已选'+name+' · 双击聚焦';
    if(touch)hint=english?name+' · Double-tap to focus':'已选'+name+' · 双击聚焦';
  }else if(touch)hint=english?'Tap to select · Pinch to zoom · Two fingers to pan':'轻点选择 · 双指缩放或平移';
  else if(compact)hint=english?'Click to select · Drag to '+(pan?'pan':'orbit'):'单击选择 · 拖动'+(pan?'平移':'旋转');
  else if(pan)hint=english?'Click to select · Drag to pan · Scroll to zoom':'单击选择 · 拖动平移 · 滚轮缩放';
  else hint=english?'Click to select · Drag to orbit · Right-drag to pan · Scroll to zoom':'单击选择 · 拖动旋转 · 右键平移 · 滚轮缩放';
  $('#gesture').textContent=hint;
  $('#orbit').setAttribute('aria-pressed',!pan);
  $('#pan').setAttribute('aria-pressed',pan);
  art.toggleAttribute('data-pan',pan);
}
function change(){
  target.pitch=clamp(target.pitch,0,1.19);
  target.dx=clamp(target.dx,-X+W*.11,W*.92-X);
  target.dy=clamp(target.dy,-H*.42,H*.54);
  $('#out').disabled=target.zoom<=.55;
  $('#in').disabled=target.zoom>=3.4;
  sceneDirty=true;sync();
}
function reset(){
  Object.assign(target,home);
  cam.yaw=Math.atan2(sin(cam.yaw),cos(cam.yaw));
  select=null;pan=false;labels();change()
}
function zoomTo(zoom,x,y,point){
  const next=clamp(zoom,.55,3.4);
  let factor=next/target.zoom;
  if(point){
    const [px,py,pz]=point.xyz;
    const depth=(px*sin(target.yaw)+pz*cos(target.yaw))*cos(target.pitch)-(py-pivot)*sin(target.pitch);
    if(depth<focal/next-140)factor=(focal/target.zoom-depth)/(focal/next-depth);
  }
  const ox=X,oy=Y+pivot*L/360;
  target.dx+=(x-ox-target.dx)*(1-factor);
  target.dy+=(y-oy-target.dy)*(1-factor);
  target.zoom=next;change();
}
function zoomBy(k){
  const q=select?project(...select.xyz):{x:pose.cx,y:pose.cy};
  zoomTo(target.zoom*k,q.x,q.y,select);
}
function focus(point){
  if(!point){reset();return}
  const [x,y,z]=point.xyz;
  if(point.id==='sea'){
    // Bring the selected patch in front of the lens before moving closer.
    const bearing=Math.atan2(x,z);
    target.yaw=cam.yaw+Math.atan2(sin(bearing-cam.yaw),cos(bearing-cam.yaw));
    target.pitch=.29;
    target.zoom=clamp(660/(Math.hypot(x,z)+100),.55,1.55);
  }else{
    target.zoom=point.id==='tower'?1.43:2.1;
    if(point.id==='rocks')target.pitch=.5;
  }
  const depth=x*sin(target.yaw)+z*cos(target.yaw);
  const d=focal/target.zoom+(y-pivot)*sin(target.pitch)-depth*cos(target.pitch);
  const k=focal*L/360/max(75,d);
  target.dx=-(x*cos(target.yaw)-z*sin(target.yaw))*k;
  target.dy=-((y-pivot)*cos(target.pitch)+depth*sin(target.pitch))*k;
  change();
}
function resize(){
  const was=compact,oldW=W,oldH=H;bp();seed=3417;
  if(oldW)for(const v of [cam,target]){v.dx*=W/oldW;v.dy*=H/oldH}
  for(const canvas of [sky,field]){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
  stored=night();
  if(!data||was!==compact||gl&&!program){
    particles();
    if(gl){
      if(!program)compile();
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    }
  }
  labels();change();draw();
}
function run(now){
  raf=0;
  if(document.hidden)return;
  if(!sceneDirty&&paused)return;
  if(!sceneDirty&&now-last<32){sync();return}
  const dt=clamp((now-last)/1000,.005,.07);
  last=now;
  if(!paused){
    t+=dt;mx+=(tx-mx)*.077;my+=(ty-my)*.077;glint+=((hover?1:0)-glint)*.093;
  }
  sceneDirty=false;
  for(const k in target){
    const diff=target[k]-cam[k];
    if(still.matches||abs(diff)<(k==='dx'||k==='dy'?.16:.0008))cam[k]=target[k];
    else {cam[k]+=diff*(1-exp(-dt*19));sceneDirty=true}
  }
  draw();sync();
}
function sync(){if(!raf&&(!paused||sceneDirty)&&!document.hidden)raf=requestAnimationFrame(run)}
motion.onclick=()=>{paused=!paused;locale(english);sync()};
still.addEventListener('change',()=>{paused=still.matches;locale(english);sync()});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1},{passive:true});
document.querySelectorAll('.project').forEach((link,i)=>{
  link.onpointerenter=link.onfocus=()=>hover=i+1;link.onpointerleave=link.onblur=()=>hover=0
});
$('#pan').onclick=()=>{pan=true;labels()};
$('#orbit').onclick=()=>{pan=false;labels()};
$('#in').onclick=()=>zoomBy(1.25);
$('#out').onclick=()=>zoomBy(.8);
$('#reset').onclick=reset;
const pointers=new Map();
let lastTap=null;
function coords(e){
  const box=art.getBoundingClientRect();
  return {x:e.clientX-box.left,y:e.clientY-box.top};
}
art.oncontextmenu=e=>e.preventDefault();
art.onpointerdown=e=>{
  if(e.button>2)return;
  e.preventDefault();art.focus({preventScroll:true});art.setPointerCapture(e.pointerId);
  const p=coords(e);
  pointers.set(e.pointerId,{...p,start:p,pan:pan||e.shiftKey||e.button!==0,drag:false,primary:e.button===0});
  if(pointers.size>1)for(const v of pointers.values())v.drag=true;
};
art.onpointermove=e=>{
  const {x,y}=coords(e),v=pointers.get(e.pointerId);
  if(!v){art.toggleAttribute('data-hit',!!pick(x,y));return}
  if(!v.drag&&Math.hypot(x-v.start.x,y-v.start.y)<4)return;
  v.drag=true;art.setAttribute('data-drag','');
  const dx=x-v.x,dy=y-v.y;
  if(pointers.size===2){
    const other=Array.from(pointers.values()).find(p=>p!==v);
    const ratio=Math.hypot(x-other.x,y-other.y)/max(4,Math.hypot(v.x-other.x,v.y-other.y));
    zoomTo(target.zoom*ratio,(v.x+other.x)/2,(v.y+other.y)/2);
    target.dx+=dx/2;target.dy+=dy/2;
  }else if(v.pan){
    target.dx+=dx;target.dy+=dy;
  }else{
    target.yaw-=dx*.008;target.pitch+=dy*.006;
  }
  v.x=x;v.y=y;change();
};
function release(e){
  const v=pointers.get(e.pointerId);
  if(!v)return;
  pointers.delete(e.pointerId);
  if(!pointers.size)art.removeAttribute('data-drag');
  if(e.type!=='pointerup'||v.drag||!v.primary)return;
  const {x,y}=coords(e),time=performance.now();
  if(Math.hypot(x-v.start.x,y-v.start.y)>5)return;
  select=pick(x,y);
  if(lastTap&&time-lastTap.time<360&&Math.hypot(x-lastTap.x,y-lastTap.y)<16){
    focus(select);lastTap=null;
  }else lastTap={x,y,time};
  labels();change();
}
art.onlostpointercapture=art.onpointerup=art.onpointercancel=release;
art.addEventListener('wheel',e=>{
  if(e.ctrlKey&&!e.deltaY)return;
  e.preventDefault();
  const {x,y}=coords(e);
  zoomTo(target.zoom*exp(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1)*.00135,-.42,.42)),x,y,pick(x,y));
},{passive:false});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'||e.key==='Home')reset();
  else if(e.key==='+'||e.key==='=')zoomBy(1.2);
  else if(e.key==='-')zoomBy(1/1.2);
  else if(e.key.startsWith('Arrow')){
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
    if(pan||e.shiftKey){target.dx+=dx*30;target.dy+=dy*30}
    else{target.yaw+=dx*.17;target.pitch+=dy*.1}
    change();
  }else return;
  e.preventDefault();
});
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,90)});
field.addEventListener('webglcontextlost',e=>e.preventDefault());
field.addEventListener('webglcontextrestored',()=>{program=null;resize()});
resize();sync();
})();
