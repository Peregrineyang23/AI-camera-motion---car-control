import * as T from '../vendor.mjs?v=r13a'
import {clouds,dust} from './effects.mjs'
export function kinetics(scene,U,rnd){
 const effects=[]
 function spawn(count,fragmentShader,vertexShader){
   const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
   geo.instanceCount=count
   for(let tag of ['seed','randoms']){
     geo.setAttribute(tag,new T.InstancedBufferAttribute(Float32Array.from({length:count*4},rnd),4))
   }
   const obj=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fragmentShader,vertexShader}))
   obj.frustumCulled=false;obj.renderOrder=effects.length+25;scene.add(obj);effects.push(obj)
 }
 spawn(86,clouds,`attribute vec4 seed,randoms;
 uniform float sid,clock,travel,smoke,u;
 varying vec2 U;varying float alpha,index;
 void main(){
  float t=fract(randoms.x+clock*.421);float k=sid;float side=sign(randoms.z-.5);
  vec3 pos=vec3(-1.53-t*(5.+seed.x*7.),side*(.78+seed.y*t*3.),.18+t*(.65+seed.z*2.26));
  float w=(.55+t*3.86)*(.74+.74*seed.w);
  float d=sin(3.14159*t);
  if(k==16.){pos=vec3(1.45-t*1.57,1.04+t*.43,.053+t*.57+.42*u);w*=.47;d*=.214*(1.-smoothstep(.16,.87,u));}
  if(k==20.){
    pos.y=mix(-1.7,-4.4,seed.z);pos.x=4.99-11.*seed.x-2.*u;pos.z=.08+randoms.z*1.98;w=1.03+randoms.x*1.87;d*=.74;
    if(seed.w<.22){pos=vec3(-1.39-6.5*t,-.5+1.65*randoms.y,.05+t);w*=.68;}
    w*=.89;
  }
  if(k==11.||k==30.||k==10.){
    pos=vec3(-1.39-t*1.81,.754+.39*randoms.x,.02+seed.z*.124*t);w=.21+1.17*t;
    d*=k==10.?.671:.568;
  }
  if(k==9.||k==41.||k==15.||k>=44.||k==43.||k==38.){
    pos=vec3(-22.+41.*seed.z-4.*clock,side*(1.44+seed.x*5.),.17+seed.y*.58);
    w=2.4+4.*randoms.z;
    d*=.51;
    if(k==38.||k>=44.){pos.y+=sign(pos.y)*1.7;w*=.82;}
    if(k==38.)pos.x+=18.*u*u;
  }
  if(k==4.){pos.x+=3.3;w*=1.54;}
  if(k==31.){pos.y=-1.-2.*seed.y;pos.x+=3.;}
  float distanceToEye=length(cameraPosition-pos);
  alpha=smoke*d*(.24+seed.y*.54)*smoothstep(.26,1.07,distanceToEye);
  index=seed.x*350.;U=uv;
  vec4 eye=viewMatrix*vec4(pos,1.);
  eye.xy+=position.xy*vec2(w,w*(.55+.48*seed.x));
  gl_Position=projectionMatrix*eye;
 }`)
 spawn(6900,dust,`attribute vec4 seed,randoms;
 varying vec2 U;varying vec3 col;varying float opacity;
 uniform float clock,sid,u;
 void main(){
  float t=fract(seed.x+clock*.72);
  float v=t*(.63+randoms.x*.9);
  vec3 p=vec3(-1.44-(1.31+2.3*randoms.w)*v,.74+(.928*randoms.y-.29)*v,.013+4.*t*(1.-t)*(.014+.46*seed.z*seed.z));
  if(sid==30.||sid==11.)p.z*=.67;
  float size=(.00072+.0048*seed.w*seed.w+.012*pow(randoms.z,31.))*(sid==10.?1.24:.94);
  vec4 eye=viewMatrix*vec4(p,1.);
  float blur=1.-smoothstep(.01,.33,-eye.z);
  float spread=size+.027*blur;
  U=uv;
  opacity=sin(3.14159*t)*smoothstep(.06,.22,-eye.z)*(.872+.1*seed.y)*size/spread;
  col=mix(vec3(.13,.101,.086),sid==30.?vec3(.943,.931,.884):vec3(1.,.874,.657),seed.y*seed.y);
  eye.xy+=position.xy*spread*vec2(1.32,.94);
  gl_Position=projectionMatrix*eye;
 }`)
 return st=>{effects[0].visible=st.smoke>0;effects[1].visible=st.grit>0}
}
export function lip(parent,mat){
 const geometry=new T.BufferGeometry(),p=[],idx=[];
 const profile=[[.0,.0],[.06,.006],[.075,.011],[.083,.028],[.087,.043],[.066,.037],[.035,.023],[-.028,.009],[-.03,-.005]]
 for(let i=0;i<=64;i++){
   const y=(i/32-1)*.608,h=Math.abs(y)/.608
   const gain=Math.sqrt(1.006-h**8)
   for(let j=0;j<profile.length;j++){
     const [x,z]=profile[j];p.push(-2.11+.079*h*h-x*gain,y,1.058-.049*h*h-.009*h**6+z*gain)
     if(i){let a=i*profile.length+j,b=i*profile.length+(j+1)%profile.length;idx.push(a,b,a-profile.length,b,b-profile.length,a-profile.length)}
   }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.setIndex(idx);geometry.computeVertexNormals()
 parent.add(new T.Mesh(geometry,mat))
}
