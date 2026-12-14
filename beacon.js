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
  motion.title=motion.getAttribute('aria-label');
}
let requested=params.get('lang');
try{requested=requested||localStorage.getItem('pharos-site-language')}catch{}
locale(requested?requested==='en':!navigator.language.startsWith('zh'));
lang.onclick=()=>{locale(!english);try{localStorage.setItem('pharos-site-language',english?'en':'zh')}catch{}};
const ctx=sky.getContext('2d',{alpha:false});
const gl=field.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,preserveDrawingBuffer:false});
const TAU=2*Math.PI,{sin,cos,pow,exp,random,max,min,abs}=Math;
let seed=42;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const signed=()=>2*rand()-1;
let W,H,D,X,Y,L,base,compact,stored,surface,water,count,program;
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
function tower(){
  const g=layer(),u=L/360;g.translate(X,Y);g.scale(u,u);
  // Elliptical section of each elevation. Back faces are hidden by the opaque core.
  const profile=[[-59,0],[-49,2],[-47,7],[-42,9],[-39,12],[-32,18],[-26,24],[-23,24],[-21,29],[-19,28],[-17,20],[16,20],[18,27],[22,27],[24,33],[28,33],[31,27],[41,21],[47,21],[50,25],[53,25],[56,22],[129,25],[131,28],[135,28],[137,25],[212,30],[214,33],[219,33],[221,30],[299,38],[301,42],[307,42],[309,39],[342,44],[345,53],[351,53],[353,57],[365,61]];
  function radius(y){
    for(let i=1;i<profile.length;i++){const [h,w]=profile[i], [a,b]=profile[i-1];if(y<=h)return b+(y-a)/(h-a)*(w-b)}return 60;
  }
  g.fillStyle='#071520';g.beginPath();for(const [h,w] of profile)g.lineTo(w,h);for(const [h,w] of profile.slice().reverse())g.lineTo(-w,h);g.fill();
  const lit=['#ffecbb','#ffe49a','#f6b867','#fff8d4'];
  for(let y=-59;y<361;y+=1.05){
    const r=radius(y),rim=abs(radius(y-.98)-r)>.7||[24,28,41,52,131,135,218,303,346].some(n=>abs(n-y)<1.4);
    for(let i=0;i<r*2.35;i++){
      const a=(i+rand()*.95)/(r*2.35)*Math.PI,n=sin(a),x=r*cos(a),h=y+r*n*.09;
      const shade=.18+.47*(1-n)+.26*max(0,-cos(a))+.16*cos(7*a);
      const speckle=rand(),warm=rim||y<36||cos(a)<-.83||rand()<.12;
      const windowY=[72,103,167,254,330].find(w=>abs(y-w)<7);
      if(windowY&&abs(x-r*.1)<3.4){
        if(rand()<.4)dot(g,x,h,1.5,'#ffd491',.8);continue;
      }
      if(n>.35&&!rim&&y>52&&speckle>.61)continue;
      const color=warm?lit[i%4]:cos(a)<-.28?'#f2faef':cos(a)>.5?'#80d0eb':'#619abc';
      dot(g,x+signed()*.52,h+signed()*.4,(.38+rand()*1.42)*(rim?1.2:1),color,min(1,(rim?.93:shade)*(.4+rand()*.9)));
    }
  }
  for(let j=0;j<3;j++){
    const h=[23,130,300][j],r=[33,29,43][j];
    for(let i=0;i<=320;i++){
      const a=i*Math.PI/320,x=r*cos(a),y=h+r*sin(a)*.09;
      dot(g,x,y-10,1.05,'#ffe8b9',.7);
      if(i%20===0)for(let n=0;n<11;n++)dot(g,x,y-n,1,'#ffe2ac',.72);
    }
  }
  // Loose particles peeling off the tower in a slow spiral.
  for(let i=0;i<7900;i++){
    const y=rand()*361,r=radius(y),a=y*.052+rand()*.27+signed()**3*.65;
    const wave=i%3===0;
    const x=wave?cos(a)*(r+15+rand()*42):(rand()<.5?-1:1)*(r+rand()**3*55);
    if(wave&&sin(a)<0&&abs(x)<r)continue;
    dot(g,x,y+signed()*(wave?6:10),.34+rand()**4*1.83,rand()>.38?'#ffd38a':'#9fd3df',rand()*(wave?.78:.38));
  }
  // Low headland.
  for(let i=0;i<19120;i++){
    const x=signed()*218,peak=372-43*exp(-((x/107)**2))+sin(x*.037)*8+sin(x*.111)*3+sin(x*.181)*2,depth=rand()**1.8;
    const y=peak+depth*54;
    dot(g,x,y,.46+rand()*1.35,rand()<.36?'#fbc57d':'#73c9dc',max(0,.82-depth)*(.75+rand()*.35)*(1-abs(x)/218));
  }
  g.globalAlpha=1;glow(g,0,0,53,amber,.67);
  for(let i=-17;i<=16;i+=8)for(let j=-16;j<=16;j+=1.1)dot(g,i,j,1.48,'#fff4bf',.9);
  return g.canvas
}
function waves(){
  if(!gl)return;
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s
  }
  program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
  precision highp float;
  attribute vec4 point;
  uniform vec4 view;
  uniform vec4 motion;
  uniform vec3 beacon;
  varying vec4 tint;
  void main(){
    float w=view.x,h=view.y,dpr=view.z,t=motion.x;
    float u=point.x,v=point.y,k=point.z,b=point.w;
    float x=u,y=v,sz=1.;vec3 col=vec3(.25,.66,.91);float a=.4;
    if(b<2.){
      float z=v*v;
      float phase=u*9.-v*8.+t*.48;
      float ridge=sin(phase)+.65*sin(phase*1.87-v*3.+t*.23)+.33*cos(phase*3.47+t*.65);
      float rip=sin(34.*u+v*31.-t*.8)+.6*sin(64.*u-v*20.+t*1.3);
      float swell=(.052+.097*pow(abs(u-beacon.x),1.3))*smoothstep(.0,.45,v);
      float wave=(ridge*.8+rip*.125)*swell - (.041+.038*sin(u*8.+.35*t))*smoothstep(.08,.54,v);
      x=u+motion.y*.009*v+.005*sin(phase*1.5);
      y=beacon.y+.013+.48*z+wave+.008*sin(u*11.+t*.46)+motion.z*.012*v;
      float r=abs((x-beacon.x)*w/h);
      float light=exp(-r*r/(.002+.074*z));
      float foam=smoothstep(.16,1.,-.65*ridge+.22*rip);
      float line=mod(floor(v*view.w+.01),6.)<.5?1.:.23;
      float gold=step(.967-light*.77,k+.11*foam);
      col=mix(mix(vec3(.14,.51,.74),vec3(.38,.85,1.),foam),vec3(1.,.64,.23),gold);
      a=(.28+.83*line+.35*foam)*(.24+.76*k)*(.45+.55*v);
      a*=.82+foam*1.18+light*.85;
      sz=.94+v*1.47+pow(k,14.)*1.83;
      if(b>.5){y-=pow(k,6.)*(.045+.078*foam);a*=1.18;sz*=1.04;}
    }else{
      x=fract(u+t*(.002+k*.004)+.012*sin(v*11.+t*.4)+motion.y*.022*k);
      y=fract(v-.009*t*k+.008*sin(11.*u+t*.57)+motion.z*.021*k);
      a=(.25+.72*pow(.5+.5*sin(k*538.+t*1.2),3.))*k;
      sz=.85+k*k*1.9;
      col=mix(vec3(.31,.72,.96),vec3(1.,.7,.3),step(.54,k));
    }
    if(b<2. && x<.56) a*=smoothstep(.46,.62,y);
    float hot=exp(-abs(x-motion.w)*12.)*beacon.z;
    tint=vec4(col+vec3(.48,.19,.025)*hot,a*(1.+.65*hot));
    gl_Position=vec4(x*2.-1.,1.-2.*y,0.,1.);
    gl_PointSize=max(1.,sz*dpr);
  }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec4 tint;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float falloff=1.-smoothstep(.015,.25,dot(p,p));
      float a=falloff*tint.a;
      gl_FragColor=vec4(tint.rgb*a,a*.35);
    }`));
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const data=[],R=compact?100:153,C=compact?290:610;
  for(let j=0;j<R;j++)for(let i=0;i<C;i++)
    data.push(1.08*(i+rand()*.9)/C-.04,(j+.14*rand())/R,rand(),0);
  for(let j=0;j<(compact?4900:12100);j++)data.push(rand(),rand(),rand(),1);
  for(let j=0;j<(compact?430:1130);j++)data.push(rand(),rand(),rand(),2);
  count=data.length/4;water=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,water);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  const n=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,4,gl.FLOAT,false,0,0);
  for(const k of ['motion','view','beacon'])program[k]=gl.getUniformLocation(program,k);
}
function draw(){
  const shift=mx*L*.018,rise=my*L*.012,ox=X+shift,oy=Y+rise;
  ctx.setTransform(D,0,0,D,0,0);
  ctx.drawImage(stored,0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  // Slow lighthouse sweep. The light narrows as the rotating lens faces the viewer.
  const phase=sin(t*.46+.21),flare=.88+.08*cos(t*2.)+.19*glint;
  for(const dir of [-1,1]){
    const extent=dir===1?W-X+10:X*1.08;
    ctx.save();ctx.translate(ox,oy);ctx.rotate(dir===1?-.14+.17*phase+.1*my:Math.PI+.095+.108*phase-.09*my);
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
  ctx.drawImage(surface,shift,rise,W,H);
  ctx.globalCompositeOperation='lighter';
  glow(ctx,ox,oy,L*.57,amber,.33*flare);
  glow(ctx,ox,oy,L*.21,amber,.84*flare);
  glow(ctx,ox,oy,L*.078,ivory,1.2*flare);
  glow(ctx,ox,oy,L*.45,ivory,.76,.009);
  glow(ctx,ox,oy,L*.006,ivory,.48,42);
  ctx.globalCompositeOperation='source-over';
  if(gl){
    gl.viewport(0,0,field.width,field.height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(program.view,W,H,D,compact?100:153);
    gl.uniform4f(program.motion,t,mx,my,hover===1?.27:.73);
    gl.uniform3f(program.beacon,ox/W,base/H,glint);
    gl.drawArrays(gl.POINTS,0,count);
  }else{
    for(let j=0;j<75;j++)for(let i=0;i<340;i++){
      const x=i/340,y=base+H*(j*j*.000074+.026*sin(x*14+j*.21+t*.45)+.016*sin(x*32-j*.12-t*.6));
      dot(ctx,x*W,y,1.4,j%5===0?'#f5c170':'#58bdd7',.28+.18*sin(i*31+j));
    }
    ctx.globalAlpha=1;
  }
}
function resize(){
  const was=compact;bp();seed=3417;
  for(const c of [sky,field]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  stored=night();surface=tower();
  if(gl&&(!program||was!==compact)){
    if(program){gl.deleteBuffer(water);gl.deleteProgram(program)}
    waves();
  }
  draw();
}
function run(now){
  if(paused||document.hidden){raf=0;return}
  raf=requestAnimationFrame(run);
  if(now-last<32)return;
  t+=min(.08,(now-last)/1000);last=now;
  mx+=(tx-mx)*.077;my+=(ty-my)*.077;glint+=((hover?1:0)-glint)*.093;draw();
}
function sync(){if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(run)}
motion.onclick=()=>{paused=!paused;locale(english);sync()};
still.addEventListener('change',()=>{paused=still.matches;locale(english);sync()});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1},{passive:true});
document.querySelectorAll('.project').forEach((link,i)=>{
  link.onpointerenter=link.onfocus=()=>hover=i+1;link.onpointerleave=link.onblur=()=>hover=0
});
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,90)});
field.addEventListener('webglcontextrestored',()=>{program=null;resize()});
resize();sync();
})();
