// The browser's text rasterizer supplies the glyph boundaries, never a textured quad.
// Each speck has a 3D home, a contour normal, and a stable flight phase.
function particleWord(gl,ctx,button,requestFrame,reduced){
  const TAU=Math.PI*2;
  let program,vertexBuffer,points,box,font,gap,started=-1,amount=0,seed=71,hover=0;
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const inside=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function measure(){
    const style=getComputedStyle(button);
    const bounds=button.getBoundingClientRect(),frame=button.closest('.frame').getBoundingClientRect();
    box={x:bounds.left-frame.left+bounds.width/2,y:bounds.top-frame.top+bounds.height/2,w:bounds.width,h:bounds.height};
    font=parseFloat(style.fontSize);
    gap=inside(font/127,.63,1.48);
    const scale=3,pad=4;
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil((bounds.width+pad*2)*scale);
    canvas.height=Math.ceil((bounds.height+pad*2)*scale);
    const mask=canvas.getContext('2d',{willReadFrequently:true});
    mask.scale(scale,scale);
    mask.font=style.fontWeight+' '+font+'px '+style.fontFamily;
    const metric=mask.measureText('PHAROS');
    const baseline=pad+box.h/2+(metric.actualBoundingBoxAscent-metric.actualBoundingBoxDescent)/2;
    const range=document.createRange();
    for(let i=0;i<button.textContent.length;i++){
      range.setStart(button.firstChild,i);range.setEnd(button.firstChild,i+1);
      mask.fillText(button.textContent[i],range.getBoundingClientRect().left-bounds.left+pad,baseline);
    }
    const {width:w,height:h}=canvas,pixels=mask.getImageData(0,0,w,h).data;
    const covered=(x,y)=>pixels[(Math.floor(y*scale)*w+Math.floor(x*scale))*4+3]>110;
    seed=412;
    const face=[],rim=[],free=[];
    function point(array,x,y,z,layer,angle){
      array.push(x-box.w/2-pad,y-box.h/2-pad,z,layer,random(),random(),random(),angle);
    }
    const thick=font*.124;
    for(let j=pad;j<box.h+pad;j+=gap)for(let i=pad;i<box.w+pad;i+=gap){
      const x=i+gap*random(),y=j+gap*random();
      if(!covered(x,y))continue;
      const e=gap*1.21;
      const dx=Number(covered(x-e,y))-Number(covered(x+e,y));
      const dy=Number(covered(x,y-e))-Number(covered(x,y+e));
      const a=Math.atan2(dy,dx);
      point(face,x,y,random()*.75,0,a);
      if(dx||dy){
        for(let z=gap*.8;z<thick;z+=gap*1.13)
          point(rim,x+(random()-.5)*gap,y+(random()-.5)*gap,-z,1,a);
        point(face,x,y,.84,2,a);
        if(random()<.68)point(free,x,y,.5,3,a+(random()-.5)*1.24);
      }
    }
    points=new Float32Array(rim.concat(face,free));
    if(!points.length)return;
    if(gl){
      if(!program)compile();
      gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
    }
    button.closest('h1').classList.add('sculpted');
  }
  function compile(){
    program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      precision highp float;
      attribute vec4 home;
      attribute vec4 seed;
      uniform vec4 screen;
      uniform vec4 word;
      uniform vec4 motion;
      varying vec4 tint;
      void main(){
        float unit=word.z,spacing=word.w,t=motion.x;
        float a=seed.w;
        vec3 p=home.xyz;
        float side=step(.5,home.w)*(1.-step(1.5,home.w));
        float edge=step(1.5,home.w);
        float q=seed.x,r=seed.y,k=seed.z;
        float shimmer=.5+.5*sin(t*(1.28+q*2.)+r*73.);
        float gleam=pow(.5+.5*cos((p.x+p.y*.48)/unit*1.86-t*1.3),14.);
        float intensity=.84+.30*shimmer+.34*gleam+.12*motion.w;
        vec3 ivory=mix(vec3(1.,.77,.40),vec3(1.,.98,.89),.58+.41*r);
        vec3 col=mix(ivory,mix(vec3(.43,.19,.045),vec3(1.,.74,.37),r),side);
        float size=spacing*(1.2+.88*k+gleam*.35);
        float alpha=.79+.21*r;
        if(side>.5){intensity*=.51+.41*q;size*=.82;}
        if(edge>.5){col=vec3(1.,.84,.52);size*=.88;intensity*=1.22;}
        if(home.w>2.5){
          float age=fract(t*(.14+.29*k)+r);
          float travel=age*(.05+.41*q*q)*unit;
          p.xy+=vec2(cos(a),sin(a))*travel+vec2(sin(8.*age+q*5.)*.066,-.24)*age*unit;
          p.z+=unit*age*(k-.35);
          size=(.81+1.74*q*q)*min(1.,spacing);
          alpha*=smoothstep(.0,.09,age)*(1.-smoothstep(.14,1.,age));
          col=mix(vec3(1.,.82,.46),vec3(.5,.85,1.),step(.76,r));
        }
        if(motion.y>0.){
          // A short outward impulse, free drift, then a double spiral tightening in depth.
          float f=clamp((motion.y-.115*q)/.885,0.,1.);
          float blast=1.-pow(1.-clamp(f/.31,0.,1.),3.);
          float drift=smoothstep(.1,.56,f);
          float returning=smoothstep(.645,1.,f);
          float loose=blast*(1.-returning);
          float direction=k*6.28318;
          float distance=unit*(.11+.92*r+.55*q+.35*drift);
          vec3 blown=vec3(p.xy*1.13,p.z)+vec3(cos(direction),sin(direction),sin(r*39.))*distance;
          blown.xy+=unit*vec2(.22*sin(k*16.+drift*4.),-.39)*drift;
          float spin=smoothstep(.30,.95,motion.y);
          float phase=9.8*q+3.14159*step(.5,r)-9.6*spin+(k-.5)*.31;
          float radius=(.033+1.96*q+.075*(r-.5))*unit;
          vec3 vortex=vec3(radius*cos(phase),radius*sin(phase)*.71,
                      radius*sin(phase)*.45+(r-.5)*.29*unit);
          float tail=8.*spin;
          vec3 swirl=vec3(cos(tail+direction),sin(tail+direction),sin(tail*1.3+a))*(.061+.24*returning)*unit;
          vec3 dest=mix(blown,vortex+swirl,smoothstep(.286,.51,f));
          p=mix(p,dest,loose);
          float twirl=returning*(1.-returning)*2.6;
          p.xy=mat2(cos(twirl),sin(twirl),-sin(twirl),cos(twirl))*p.xy;
          float haze=smoothstep(.04,.66,loose);
          size=mix(size,(.9+2.03*pow(k,4.))*min(1.,spacing),haze);
          alpha*=1.-haze*(.41+.4*r);
          col=mix(col,mix(vec3(.31,.76,1.),vec3(1.,.72,.32),step(.29,k)),haze);
          intensity+=.37*haze;
        }
        // A shallow yaw reveals the extruded sides without disturbing the baseline.
        float angle=.255+.07*screen.w,down=.28+.08*motion.z;
        vec3 local=p;
        p.x=cos(angle)*local.x+sin(angle)*local.z;
        p.y=cos(down)*local.y-sin(down)*local.z;
        p.z=local.z*cos(down)*cos(angle)-local.x*sin(angle)+local.y*sin(down);
        float depth=1./max(.45,1.-p.z/(unit*18.));
        vec2 uv=(word.xy+vec2(1.032*p.x,1.034*p.y)*depth)/screen.xy;
        gl_Position=vec4(uv.x*2.-1.,1.-2.*uv.y,0.,1.);
        gl_PointSize=max(1.,size*screen.z*depth);
        tint=vec4(col*intensity,alpha);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec4 tint;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float a=tint.a*(1.-smoothstep(.063,.25,dot(p,p)));
        gl_FragColor=vec4(tint.rgb*a,a*.82);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    program.home=gl.getAttribLocation(program,'home');program.seed=gl.getAttribLocation(program,'seed');
    for(const k of ['screen','word','motion'])program[k]=gl.getUniformLocation(program,k);
    vertexBuffer=gl.createBuffer();
  }
  function fallback(t){
    ctx.save();ctx.translate(box.x,box.y);
    for(let i=0;i<points.length;i+=8){
      const side=points[i+3]===1,rand=points[i+4],k=points[i+5],q=points[i+6];
      const f=inside((amount-.115*rand)/.885,0,1);
      const fly=Math.sin(f*Math.PI);
      const angle=TAU*q+Math.max(0,f-.39)*11;
      const distance=fly*font*(.22+1.23*k);
      const age=points[i+3]===3?(t*.31+k)%1:0;
      const vortex=inside((f-.28)*4.8,0,1)*inside((1-f)*3.2,0,1);
      const spin=9.8*rand+Math.PI*Number(k>.5)-8.6*amount;
      const px=points[i]+points[i+2]*.25+distance*Math.cos(angle)+age*Math.cos(points[i+7])*font*.32;
      const py=points[i+1]-points[i+2]*.28+distance*Math.sin(angle)-age*font*.25;
      const x=px*(1-vortex)+vortex*Math.cos(spin)*rand*1.96*font;
      const y=py*(1-vortex)+vortex*Math.sin(spin)*rand*1.18*font;
      ctx.globalAlpha=(.71+.24*Math.sin(t*2+rand*6))*(1-fly*.58)*(1-age);
      ctx.fillStyle=side?'#d7964b':k>.41?'#fff6d5':'#f9ca86';
      ctx.fillRect(x,y,gap*1.22,gap*1.22);
    }
    ctx.restore();
  }
  function draw(W,H,D,t,mx,my){
    if(!points?.length)return;
    if(!gl){fallback(t);return}
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
    for(const [key,offset] of [['home',0],['seed',16]]){
      gl.enableVertexAttribArray(program[key]);gl.vertexAttribPointer(program[key],4,gl.FLOAT,false,32,offset);
    }
    gl.uniform4f(program.screen,W,H,D,mx);
    gl.uniform4f(program.word,box.x,box.y,font,gap);
    gl.uniform4f(program.motion,t,amount,my,hover);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS,0,points.length/8);
    gl.blendFunc(gl.ONE,gl.ONE);
  }
  button.onpointerenter=()=>{hover=1;requestFrame()};
  button.onpointerleave=()=>{hover=0;requestFrame()};
  let press;
  button.onpointerdown=e=>{press=[e.clientX,e.clientY]};
  button.onclick=e=>{
    if(started>=0||e.detail&&press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>6)return;
    started=performance.now();button.dataset.state='burst';requestFrame();
  };
  function tick(now){
    if(started<0)return false;
    const age=(now-started)/(reduced.matches?480:3130);
    if(age>=1){
      amount=0;started=-1;button.dataset.state='ready';return false;
    }
    amount=reduced.matches?Math.sin(age*Math.PI)*.009:inside(age,0,1);
    if(age>.45)button.dataset.state='spiral';
    return true;
  }
  return {measure,draw,tick,restore(){program=null}};
}
