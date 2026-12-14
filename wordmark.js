// The browser's text rasterizer supplies the glyph boundaries, never a textured quad.
// Each speck has a 3D home, a contour normal, and a stable flight phase.
function particleWord(gl,ctx,button,requestFrame,reduced,wind){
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
      uniform float visible;
      varying vec4 tint;
      ${wind.glsl}
      varying float stretch;
      void main(){
        slant=vec2(0.,1.);stretch=1.;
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
          // Only detached contour grains follow the wind. Let the clicked
          // letter's existing scatter and recovery path take over smoothly.
          float life=2.06+1.31*k;
          float age=fract(t/life+r);
          vec4 air=breeze((word.xy+home.xy)/screen.xy,age*life,k,t);
          float ambient=1.-smoothstep(.0,.12,motion.y)*(1.-smoothstep(.84,1.,motion.y));
          float reach=ambient*unit*(.0037+.0039*q);
          p+=air.xyz*reach;
          p.xy+=vec2(cos(a),sin(a))*age*(.03+.19*q*q)*unit;
          p.y+=age*unit*(-.168+.067*sin(6.*age+q*4.));
          p.z+=unit*age*(k-.35)*.72;
          float rush=air.w*ambient;
          stretch=1.+rush*(.16+1.52*q*q*q);
          size=(.97+1.49*q*q+.36*rush)*min(1.,spacing);
          alpha*=smoothstep(.0,.12,age)*(1.-smoothstep(.32,1.,age));
          intensity*=1.+rush*.38;
          col=mix(vec3(1.,.82,.46),vec3(.5,.85,1.),step(.76,r));
        }
        if(motion.y>0.){
          // The moving frame belongs to each letter stroke. No shared attraction point.
          float f=clamp((motion.y-.095*q)/.905,0.,1.);
          float impulse=1.-pow(max(0.,1.-f/.33),3.);
          float returnStart=.31+.21*fract(q*13.73+r*.53);
          float recover=smoothstep(returnStart,.865+.135*r,f);
          float loose=impulse*(1.-recover);
          float turn=smoothstep(.16,.982,f);
          float angle=k*6.28318+turn*(4.75+2.36*q)+.24*sin(f*4.+9.*q);
          float radius=unit*(.12+1.09*sqrt(r)+.22*q);
          float flutter=sin(p.x/unit*2.15+f*5.1+p.y*.013);
          vec3 delta=vec3(cos(angle),sin(angle)*.73,sin(angle+.98+k*3.)*.71)*radius;
          // Rotate a little of the original offset as well, to carry neighbouring strokes together.
          float roll=turn*3.86;
          vec2 flow=vec2(p.x*.29,p.y*.63);
          delta.xy+=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*flow;
          delta.xy+=unit*vec2(.19*sin(f*6.+k*12.)+.23*flutter,-.19+.13*flutter);
          p+=loose*delta;
          float haze=smoothstep(.04,.66,loose);
          size=mix(size,(.97+1.81*pow(k,4.)+1.26*pow(q,21.))*min(1.,spacing),haze);
          alpha*=1.-haze*(.34+.36*r);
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
        gl_PointSize=max(1.,size*screen.z*depth*stretch);
        tint=vec4(col*intensity,alpha*visible);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec4 tint;
      ${wind.fragment}
      void main(){
        vec2 p=brush();
        float a=tint.a*(1.-smoothstep(.063,.25,dot(p,p)));
        gl_FragColor=vec4(tint.rgb*a,a*.82);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    program.home=gl.getAttribLocation(program,'home');program.seed=gl.getAttribLocation(program,'seed');
    for(const k of ['screen','word','motion','visible'])program[k]=gl.getUniformLocation(program,k);
    wind.link(gl,program);
    vertexBuffer=gl.createBuffer();
  }
  function fallback(t,visible,W,H){
    ctx.save();ctx.translate(box.x,box.y);
    for(let i=0;i<points.length;i+=8){
      const side=points[i+3]===1,rand=points[i+4],k=points[i+5],q=points[i+6];
      const f=inside((amount-.095*rand)/.905,0,1);
      const start=.31+.21*((rand*13.73+k*.53)%1);
      const recover=inside((f-start)/(.865+.135*k-start),0,1);
      const fly=(1-Math.max(0,1-f/.33)**3)*(1-recover*recover*(3-2*recover));
      const turn=inside((f-.16)/.822,0,1);
      const angle=TAU*q+turn*turn*(3-2*turn)*(4.75+2.36*rand);
      const distance=fly*font*(.12+1.09*Math.sqrt(k)+.22*rand);
      const life=2.06+1.31*q,age=points[i+3]===3?(t/life+k)%1:0;
      let x=points[i]+points[i+2]*.25+distance*Math.cos(angle)+age*Math.cos(points[i+7])*font*.19;
      let y=points[i+1]-points[i+2]*.28+distance*Math.sin(angle)*.73-age*font*.18;
      let gain=1;
      if(age){
        const air=wind.sample((box.x+points[i])/W,(box.y+points[i+1])/H,age*life,q);
        const reach=font*(.0037+.0039*rand)*(1-fly);
        x+=air.x*reach;y+=air.y*reach;
        gain=(1+air.speed*.54)*inside(age/.12,0,1);
      }
      ctx.globalAlpha=inside(visible*(.71+.24*Math.sin(t*2+rand*6))*(1-fly*.58)*(1-age)*gain,0,1);
      ctx.fillStyle=side?'#d7964b':k>.41?'#fff6d5':'#f9ca86';
      ctx.fillRect(x,y,gap*1.22,gap*1.22);
    }
    ctx.restore();
  }
  function draw(W,H,D,t,mx,my,visibility=1){
    const visible=started>=0?1:visibility;
    if(!visible)return;
    if(!points?.length)return;
    if(!gl){fallback(t,visible,W,H);return}
    gl.useProgram(program);wind.send(gl,program);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
    for(const [key,offset] of [['home',0],['seed',16]]){
      gl.enableVertexAttribArray(program[key]);gl.vertexAttribPointer(program[key],4,gl.FLOAT,false,32,offset);
    }
    gl.uniform4f(program.screen,W,H,D,mx);
    gl.uniform4f(program.word,box.x,box.y,font,gap);
    gl.uniform4f(program.motion,t,amount,my,hover);
    gl.uniform1f(program.visible,visible);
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
