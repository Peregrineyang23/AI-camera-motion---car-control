import * as env from './surface.mjs'
import {bank} from './breakthrough.mjs'
import * as fx from './effects.mjs'

function change(src, token, next){
  if(!src.includes(token))throw Error('Missing scene hook '+token)
  return src.replace(token,()=>next)
}
export const {vert}=env
export const {square}=fx

// The colour of the sky and the specular lobes is evaluated from the same
// reflected world ray, including the light strips carried through the glass.
const decorate=`
vec3 backdrop(vec3 dir){
  vec3 c=sourceSky(dir);
  float sunward=max(0.,dot(dir,sun));
  float horizon=exp(-max(.0,dir.z)*6.5);
  if(edition==0.){
    vec3 buff=vec3(1.,.57,.21);
    c*=vec3(1.05,.99,.925);
    c+=buff*(.22*pow(sunward,9.)+.19*pow(sunward,122.));
    c+=vec3(.095,.038,.008)*horizon;
  }else if(edition==1.){
    c=pow(max(vec3(0.),c),vec3(1.22))*vec3(.61,.79,1.03);
    c+=vec3(.195,.31,.42)*pow(sunward,18.);
    c+=vec3(.103,.164,.206)*exp(-abs(dir.z-.061)*22.);
  }else{
    float l=dot(c,vec3(.24,.66,.1));
    float h=exp(-abs(dir.z-.087)*9.);
    vec3 after=vec3(.236,.135,.185)+vec3(.577,.247,.101)*pow(sunward,3.);
    c=c*vec3(.329,.486,.746)+vec3(.046,.011,.071);
    c+=after*h*smoothstep(.08,.73,l);
    c+=vec3(.136,.101,.31)*pow(sunward,28.);
  }
  return c;
}
vec3 running(vec3 p,vec3 r){
  float x=p.x+track;
  if(abs(r.y)<.001)return vec3(0.);
  float ray=max(0.,5.9-abs(p.y))/abs(r.y);
  float z=p.z+ray*r.z;
  float dash=smoothstep(.03,.19,abs(fract((x+ray*r.x)*.118)-.5));
  return dash*(vec3(.275,.82,1.)*exp(-abs(z-.68)*5.)+
               vec3(1.,.238,.062)*exp(-abs(z-.18)*14.));
}
`
function scene(code){
  let s=change(code,'vec3 backdrop(vec3 v){','uniform float edition; vec3 sourceSky(vec3 v){')
  s=change(s,'vec3 reflection(',decorate+'\nvec3 reflection(')
  return change(s,'return env;',`
    if(edition==0.)env+=vec3(.73,.392,.185)*exp(-abs(cut-.25)*22.);
    if(edition==1.)env+=running(p,r)+vec3(.032,.297,.45)*exp(-abs(cut-.52)*24.);
    if(edition==2.)env+=vec3(.624,.213,.401)*exp(-abs(cut-.209)*15.)+vec3(.085,.18,.48)*band;
    return env;`)
}
const vehicle=change(change(scene(env.finish),'uniform float kind;','uniform float kind; uniform vec3 enamel;'),
  'vec3 paint=vec3(.059,.169,.267)*','vec3 paint=enamel*')
export const finish=change(vehicle,'float d=length(P-cameraPosition);',`
 if(k==1.||k==2.||k==3.||k==6.){
    if(edition==0.)c+=vec3(1.,.555,.231)*(.18*rim+.082*pow(tint,7.));
    if(edition==1.)c=c*vec3(.835,1.,1.06)+.21*running(P,r);
    if(edition==2.)c=c*vec3(1.03,.93,1.12)+vec3(1.,.225,.34)*(.095*rim+.13*pow(tint,15.));
 }
 if(edition==2.&&k==5.)c+=vec3(.43,.015,.012);
 float d=length(P-cameraPosition);`)
export const hangar=change(scene(env.hangar),'gl_FragColor=vec4(col,1.);',`
 if(edition==1.)col+=vec3(.062,.42,.58)*(exp(-abs(z-1.45)*36.)+.38*exp(-abs(z-1.83)*21.));
 if(edition==2.)col*=vec3(1.,.64,.917);
 gl_FragColor=vec4(col,1.);`)
export const land=change(scene(env.land),'ground=mix(ground,farCol',`
 if(edition==0.){
   ground*=vec3(1.082,.972,.872);
   ground+=vec3(.129,.057,.014)*sheen*(1.-shadow)*(.82+dirt);
 }else if(edition==1.){
   ground*=vec3(.52,.701,.84);
   farCol*=vec3(.45,.61,.78);
   float edge=abs(abs(p.y)-5.9);
   float dash=smoothstep(.03,.19,abs(fract(p.x*.118)-.5));
   float strip=1.-smoothstep(.044,.057+df,edge);
   ground+=dash*(vec3(.29,1.13,1.64)*(strip+.35*exp(-edge*4.))+
      vec3(1.31,.152,.014)*exp(-abs(edge-.258)*45.));
 }else{
   vec3 ray=reflect(D,vec3(0.,0.,1.));
   float pool=smoothstep(.29,.67,mottle+.44*dirt);
   ground=ground*vec3(.42,.397,.81)+(.082+.36*pool)*backdrop(ray)*wet*(1.-touch)*(1.-shadow);
   ground+=vec3(.73,.023,.034)*exp(-abs(abs(P.y)-.61)*4.-abs(P.x+2.34)*.67)*(.45+.86*pool);
   ground+=vec3(.23,.307,.51)*smoothstep(2.,3.,P.x)*exp(-abs(abs(P.y)-.65)*3.-abs(P.x-2.3)*.67)*(.47+.72*pool);
   farCol=vec3(.322,.207,.412);
 }
 ground=mix(ground,farCol`)

// One short, cut-local shutter. Estimate screen velocity from depth, camera
// reprojection and the rolling wheels. Never sample a previous cut or framebuffer.
const shutter=`
uniform sampler2D depthTex;
uniform mat4 worldFromClip, nextClip;
uniform float displacement;
vec3 exposed(vec2 xy){
  float z=texture2D(depthTex,xy).x;
  vec4 W=worldFromClip*vec4(2.*xy-1.,2.*z-1.,1.);
  vec3 p=W.xyz/W.w;
  vec3 prev=p;
  if(p.z<.004||abs(p.y)>7. && abs(p.y)<16. && p.z<6.){
    prev.x-=displacement;
  }else if(p.z<.69 && abs(p.y)>.758 && abs(p.y)<.937){
    vec2 k=p.xz-vec2(p.x>0.?1.4808:-1.3914,.3361);
    float d=length(k);
    if(d<.335){
      float turn=displacement/.3361;
      prev.xz+=turn*vec2(k.y,-k.x);
    }
  }
  vec4 b=nextClip*vec4(prev,1.);
  vec2 v=clamp((b.xy/max(.0001,b.w)+1.)*.5-xy,vec2(-.116),vec2(.116));
  vec3 c=texture2D(sceneTex,xy).rgb;
  if(dot(v,v)<.0000007)return c;
  // Keep long streaks on the passing mirror and rim free of repeated edges.
  if(dot(v,v)>.00044){
    vec3 blur=c;
    for(int i=1;i<=12;i++){
      vec2 tap=v*(float(i)/27.);
      blur+=texture2D(sceneTex,xy+tap).rgb+texture2D(sceneTex,xy-tap).rgb;
    }
    return blur*.04;
  }
  vec3 sum=c*2.;
  for(int i=1;i<=4;i++){
    vec2 dv=v*(float(i)*.111);
    sum+=texture2D(sceneTex,xy+dv).rgb+texture2D(sceneTex,xy-dv).rgb;
  }
  return sum*.1;
}
`
let post=change(scene(fx.atmosphere),'uniform sampler2D sceneTex;','uniform sampler2D sceneTex;'+shutter+bank)
post=change(post,'vec3 c=texture2D(sceneTex,q).rgb;','vec3 c=exposed(q);')
post=change(post,'if(s==4.||s==31.',`
 if(edition==1.)haze=vec3(.464,.657,.768);
 if(edition==2.)haze=vec3(.611,.409,.653);
 if(edition==0. && s<=5.){
    c=crossBank(c,q,veil);
 }else if(s==4.||s==31.`)
post=change(post,'c=mix(c,haze*(.859+.265*fog),veil*(s==4.?.989:.847));',`
   if(edition==1.)haze=vec3(.506,.697,.828);
   if(edition==2.)haze=vec3(.511,.439,.605);
   c=mix(c,haze*(.859+.265*fog),veil*(s==4.?.823:.776));`)
post=change(post,'if(s==15.||s==5.||s==35.', 'if(s==15.||(s==5.&&edition!=0.)||s==35.')
post=change(post,'c+=bloom*f;',`
   if(edition==0. && s<=5.){
     float flash=.49*exp(-sq((clock-.46)*7.));
     float strength=.085+.19*veil+flash;
     float spread=.73+.81*veil+.35*flash;
     c+=vec3(.812,.923,1.)*strength*(bulb(h1,spread)+bulb(h2,spread));
   }else if(s==4.){
     float wake=smoothstep(.055,.286,u)*(1.-.79*smoothstep(.52,.92,u));
     vec3 lamp=edition==0.?vec3(1.,.908,.81):vec3(.647,.796,1.);
     c+=lamp*wake*.86*(bulb(h1,1.72)+bulb(h2,1.72));
   }
   if(edition==0.)c+=bloom*f*1.18;
   if(edition==1.)c+=bloom*vec3(.48,.94,1.68)*f
       +vec3(.089,.36,.7)*(1.-.81*veil)*(bulb(h1,1.46)+bulb(h2,1.46))*(1.-veil);
   if(edition==2.)c+=bloom*vec3(1.32,.59,1.12)*f
       +vec3(.91,.035,.023)*(bulb(tail1,1.6)+bulb(tail2,1.6))*(1.-veil);
`)
post=change(post,'uniform float weight,roll;','uniform float roll; uniform vec3 trim;uniform vec2 balance;')
const grade=fx.show.slice(fx.show.indexOf('float l=dot(c,')).replace(/\bl\b/g,'brightness')
export const atmosphere=change(post,'gl_FragColor=vec4(clamp(c,0.,1.)*weight,weight);\n}',`
 if(edition==0.)c=c*vec3(1.033,.99,.961)+vec3(.021,.006,.0);
 else if(edition==1.)c=c*vec3(.913,1.,1.065)-vec3(.013,.01,.008);
 else c=c*vec3(1.00,.969,1.051)+vec3(.014,.002,.028);
 // Preserve headroom in the haze and hot spots.
 c=min(c,vec3(.78))+.22*(1.-exp(-max(vec3(0.),c-.78)*4.54));
 c=max(vec3(0.),c);
`+grade)
