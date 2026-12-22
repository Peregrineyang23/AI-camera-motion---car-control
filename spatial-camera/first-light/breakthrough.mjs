import * as T from '../vendor.mjs?v=r13a'

// A bank of mist across the road, centred 7.51 m in front of the bumper.
// Sample only the part of the bank between the lens and the depth buffer.
// The hood clears the bank first. Its wake pushes the suspended material
// sideways around both fenders, while air over the hood rolls up the screen.
export const bank=`
uniform vec3 eyeAt;
float field(vec3 p){
 float z=floor(p.z), f=fract(p.z);
 vec2 st=p.xy+vec2(37.,53.)*z;
 return mix(noise2(st),noise2(st+vec2(37.,53.)),f*f*(3.-2.*f));
}
vec3 crossBank(vec3 c,vec2 xy,out float opacity){
 vec4 wp=worldFromClip*vec4(xy*2.-1.,texture2D(depthTex,xy).x*2.-1.,1.);
 vec3 dst=wp.xyz/wp.w;
 vec3 delta=dst-eyeAt;
 float bankX=9.74-track;
 float inv=1./(abs(delta.x)<.00001?.00001:delta.x);
 float a=(bankX-2.21-eyeAt.x)*inv,b=(bankX+2.21-eyeAt.x)*inv;
 float enter=clamp(min(a,b),0.,1.),leave=clamp(max(a,b),0.,1.);
 vec3 total=vec3(0.);
 float transmission=1.;
 if(leave>enter){
   float ds=length(delta)*(leave-enter)/9.;
   vec3 ray=normalize(delta);
   float back=pow(max(0.,dot(ray,sun)),11.);
   for(int i=0;i<9;i++){
     float t=(float(i)+.5)/9.;
     vec3 p=eyeAt+mix(enter,leave,t)*delta;
     vec3 v=vec3(p.y,p.z-.55,p.x-bankX);
     float impact=1.-smoothstep(1.50,3.22,p.x);
     float curl=impact*(.85+.26*cos(4.*v.x+2.9*v.y));
     vec3 q=v;
     q.x-=sign(v.x)*min(abs(v.x),curl*1.09);
     q.y-=curl*(.19+.65*exp(-v.x*v.x*2.4));
     q.xy+=.14*sin(vec2(2.7,4.8)*q.yx+q.z*2.6+clock*2.1);
     q.z+=clock*.63;
     float w=field(q*1.5+vec3(7.,19.,36.));
     float n=.54*w+.29*field(q*3.6+w*1.75)+.17*field(q*9.2+w);
     float boundary=1.-smoothstep(.37,2.05,abs(v.z)+.94*(.52-n));
     float nose=length(vec2(v.x*.91,v.y*1.46));
     float clear=1.-smoothstep(.78,1.39,nose+(.53-n)*.97);
     float density=boundary*(1.-impact*clear)*(.14+1.86*smoothstep(.23,.76,n));
     float spill=exp(-abs(nose-1.12)*4.)*impact;
     density+=.68*boundary*spill;
     float sunlit=smoothstep(.24,.82,n+.156*v.y-.061*v.x);
     vec3 rgb=mix(vec3(.094,.116,.158),vec3(.96,.821,.627),sunlit);
     rgb+=back*vec3(.174,.135,.081)+spill*vec3(.34,.22,.122);
     float ahead=max(0.,p.x-2.045);
     float shaft=length(vec2(abs(p.y)-.695,p.z-.635+.023*ahead))/(.107+.157*ahead);
     rgb+=vec3(.94,1.,1.06)*exp(-shaft*shaft*1.25-.204*ahead)*smoothstep(1.92,2.25,p.x);
     float scatter=1.-exp(-density*ds*1.95);
     total+=transmission*scatter*rgb;
     transmission*=1.-scatter;
   }
 }
 opacity=1.-transmission;
 return c*transmission+total;
}
`

// Separate instanced sheets of vorticity for the receding wake, the two
// fender jets and the thinner layer of spray close to the road. All instances
// are deterministic in clip time so scrub and reverse seek give the same pose.
export function addWake(scene,U,random){
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
 geometry.instanceCount=156
 for(const name of ['seed','jitter'])geometry.setAttribute(name,new T.InstancedBufferAttribute(Float32Array.from({length:geometry.instanceCount*4},random),4))
 const wake=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms:U,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 seed,jitter;
   uniform float clock,travel;
   varying vec2 uvw;
   varying vec4 drift;
   varying vec3 light;
   void main(){
     float side=jitter.y<.5?-1.:1.;
     float delay=.377+.154*seed.x;
     float age=max(0.,clock-delay);
     float push=1.-exp(-age*5.7);
     float phase=seed.w*6.283+age*4.;
     float width=.24+.49*seed.z+push*(.85+1.74*jitter.x);
     float alpha=smoothstep(0.,.065,age)*(1.-smoothstep(.41,1.38,age));
     vec3 center;
     center.x=2.42-age*(4.8+3.*jitter.w)+.22*cos(phase);
     center.y=side*(.58+seed.y*.54+push*(.77+1.68*jitter.z)+.24*sin(phase));
     center.z=.14+seed.z*.42+push*push*(.2+1.57*jitter.x)+.185*cos(phase);
     if(seed.x<.25){
       center.x=9.74-travel-1.2*seed.y;
       center.y=side*(.5+jitter.z*4.9);
       center.z=-.45+3.*jitter.x+age*.7;
       width=3.24+seed.z*3.4;
       alpha=.92*(1.-smoothstep(.79,2.25,clock));
     }else if(seed.x>.77){
       center.y=side*(.74+1.1*seed.y*push);
       center.z=.095+.11*seed.z+age*.28;
       center.x=1.48-age*(8.+seed.y*2.4);
       width*=.67;alpha*=1.21;
     }
     vec4 eye=viewMatrix*vec4(center,1.);
     eye.xy+=position.xy*width*vec2(1.+age*.13,seed.x>.77?.4:1.);
     gl_Position=projectionMatrix*eye;
     uvw=uv*2.-1.;
     drift=vec4(seed.w*189.,side*age,alpha*(.37+.356*jitter.w)*smoothstep(.4,2.,-eye.z),side);
     light=vec3(.74+.23*jitter.x,.65+.18*jitter.x,.56+.16*jitter.x);
   }`,
  fragmentShader:`
   uniform sampler2D grains;
   varying vec2 uvw;
   varying vec4 drift;
   varying vec3 light;
   float fbm(vec2 p){
     float n=0.,a=.52;
     for(int i=0;i<4;i++){
       n+=a*textureLod(grains,p/512.,0.).r;
       p=mat2(1.73,1.24,-1.24,1.73)*p+15.26;a*=.51;
     }
     return n;
   }
   void main(){
     float r=length(uvw);
     if(r>=1.||drift.z<.002)discard;
     float angle=drift.y*2.4+drift.w*(1.-r)*1.06;
     vec2 uv=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*uvw;
     float n=fbm(uv*2.85+drift.x);
     float d=fbm(uv*6.1+drift.x+1.21*n);
     float density=(1.-smoothstep(.14,1.,r))*smoothstep(.21,.82,.46*n+.54*d);
     vec3 col=light*(.34+.70*n+.25*uvw.y)+vec3(.16,.135,.105)*d;
     gl_FragColor=vec4(col,density*drift.z);
   }`
 }))
 wake.renderOrder=32;wake.frustumCulled=false;scene.add(wake)
 return wake
}
