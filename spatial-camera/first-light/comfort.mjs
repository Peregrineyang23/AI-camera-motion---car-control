/*! Includes geometry utilities from three.js.
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/import{vehicleAssets as At}from"../assets.mjs?v=trailsB50cc88";import*as $ from"../vendor.mjs?v=trailsB50cc88";import*as Le from"../vendor.mjs?v=trailsB50cc88";function Tt(){let a=new Uint8Array(4194304),e=new Float32Array(1024*1024),d=397189,o=()=>(d^=d<<13,d^=d>>>17,d^=d<<5,(d>>>0)/4294967296),l=s=>s*s*s*(10+s*(6*s-15)),i=.46;for(let s=8;s<=1024;s*=2){let r=Float32Array.from({length:s*s},o),h=s-1;for(let t=0;t<1024;t++){let c=t*(s/1024),m=c|0,n=s*m,x=s*(m+1&h),v=l(c-m);for(let y=0;y<1024;y++){let u=y*(s/1024),w=u|0,b=w+1&h,M=l(u-w),T=r[n+w]+M*(r[n+b]-r[n+w]),p=r[x+w]+M*(r[x+b]-r[x+w]);e[t*1024+y]+=i*(T+(p-T)*v-.5)}}i*=.625}for(let s=0;s<1024*1024;s++){let r=e[s];a[s*4]=Math.min(255,Math.max(0,Math.round(128+r*295))),a[s*4+1]=Math.min(255,Math.max(0,Math.round(128+e[s+106133&1024*1024-1]*293))),a[s*4+2]=Math.min(255,Math.max(0,Math.round(128+e[s+430375&1024*1024-1]*285))),a[s*4+3]=255}let f=new Le.DataTexture(a,1024,1024,Le.RGBAFormat);return f.generateMipmaps=!0,f.minFilter=Le.LinearMipmapLinearFilter,f.magFilter=Le.LinearFilter,f.wrapS=f.wrapT=Le.RepeatWrapping,f.needsUpdate=!0,f}var it=`
uniform sampler2D weather;
vec2 cloudUV(vec2 point,float t){
   point-=vec2(-4.2,10.2)*(t-31.186667);
   return vec2(.186,.421)+mat2(.90,.43,-.43,.90)*point/vec2(2370.,1640.);
}
float cloudField(vec2 uv,float t,float level){
   vec3 density=textureLod(weather,uv,level).rgb;
   vec2 curl=density.gb-.5;
   vec2 pos=uv+curl*.031;
   vec3 billows=textureLod(weather,pos,level).rgb;
   float mist=textureLod(weather,pos*3.48+vec2(t*.0019,-t*.0008),level+.25).g;
   return .68*billows.r+.26*density.r+.06*mist;
}
float shadeCloud(vec3 point,float t,vec3 lightDir){
   vec2 projected=point.xy+lightDir.xy*(172.-point.z)/max(.16,lightDir.z);
   vec2 uv=cloudUV(projected,t);
   return smoothstep(.453,.614,cloudField(uv,t,3.15));
}
vec3 daylightThroughClouds(float cover){
   return mix(vec3(1.12,1.09,1.04),vec3(.26,.36,.568),cover);
}
vec3 driftingSky(vec3 hdr,vec3 eye,vec3 direction,float t,vec3 lightDir){
   if(direction.z<.008)return hdr;
   vec2 uv=cloudUV(eye.xy+direction.xy*(172.-eye.z)/max(direction.z,.008),t);
   float level=clamp(log2(.16/max(direction.z,.007)),0.,4.);
   float mass=cloudField(uv,t,level);
   float heart=cloudField(uv-lightDir.xy*.006,t,level+1.35);
   float cover=smoothstep(.502,.661,mass);
   float sunlit=smoothstep(-.054,.116,mass-heart);
   float facing=clamp(dot(direction,lightDir),0.,1.);
   vec3 sky=hdr*vec3(.76,.86,.98);
   vec3 vapour=mix(vec3(.288,.394,.563),vec3(1.78,1.70,1.58),sunlit);
   vapour+=vec3(.38,.336,.296)*(1.-smoothstep(.50,.657,mass))*(.64+.36*facing);
   vec3 scatter=mix(vec3(.728,.748,.786),mix(sky,vapour,.82*cover),.57+.43*smoothstep(.011,.126,direction.z));
   return mix(hdr,scatter,smoothstep(.008,.039,direction.z));
}`;import{GLTFLoader as St}from"../vendor.mjs?v=trailsB50cc88";import*as Ce from"../vendor.mjs?v=trailsB50cc88";var Fe=`
uniform sampler2D skytex,grains;
uniform float track,clock,sid,u,skyid,axis,level,glass,smoke;
uniform vec3 sun;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float cube(float x){return x*x*x;}
float noise2(vec2 p){return textureLod(grains,p/512.,0.).r;}
float fractal(vec2 st){
 float amp=.54;float v=0.;
 for(int i=0;i<5;i++){
   v+=amp*noise2(st);st=mat2(1.76,1.1,-1.1,1.76)*st+19.34;amp*=.49;
 }
 return v;
}
vec3 backdrop(vec3 v){
 float a=atan(v.y,v.x);float z=asin(clamp(v.z,-1.,1.));
 float x=.5+.493*sin(a*2.+.71);
 if(skyid==41.){
   vec2 uv=vec2(clamp(.5-.6*v.y,.003,.998),clamp(.536+1.01*z,.536,.995));
   vec3 c=textureLod(skytex,uv,.53).rgb;
   return c*vec3(.83,.85,.91);
 }
 float hmax=skyid==9.?.152:skyid==20.?.088:skyid==44.?.059:sid==10.?.19:.108;
 float path=skyid==9.?clamp(.30+1.29*sin(a+2.11),.06,.94):abs(v.y);
 float ridge=.015+hmax*(.19+.71*smoothstep(.01,.62,path));
 float p=sin(a+1.78)*8.1+cos(a)*1.8+3.34*sin(a-.36);
 float m=noise2(vec2(p,11.))*.48+noise2(vec2(p*3.1,8.))*.28+noise2(vec2(p*9.,4.))*.089+noise2(vec2(p*17.,1.))*.048;
 float peak=ridge*(.32+1.17*m);
 float valley=skyid==9.?0.:.032;
 float u1=clamp(.5+sin(a+.67)*.49,.005,.995);
 float fog=exp(-max(0.,z)*6.1);
 float d=max(0.,dot(sun,v));
 float angleZ=max(0.,z);
 vec3 c;
 if(skyid==9.){
    vec3 dusk=textureLod(skytex,vec2(.345-.276*sin(a+2.12),clamp(.58+1.02*z,.58,.996)),1.4).rgb;
    c=mix(vec3(.008,.026,.053),dusk,smoothstep(.02,.11,z));
    c+=vec3(.345,.138,.061)*exp(-abs(z-.073)*11.)*smoothstep(-.39,.32,-sin(a+2.052));
    return mix(vec3(.024,.053,.085),c*1.26+vec3(.04,.031,.01), smoothstep(peak-.002,peak+.002,z));
 }
 if(skyid==44.){
    vec3 inner=textureLod(skytex,vec2(clamp(.5-v.y*.93,.01,.99),clamp(.59+1.91*z,.59,.996)),.84).rgb;
    vec3 outer=textureLod(skytex,vec2(.21+.12*x,clamp(.50+2.36*z,.53,.996)),1.16).rgb;
    c=mix(outer,inner,.18)*vec3(.785,.96,.951);
    c+=vec3(.19,.175,.105)*pow(d,23.)+vec3(.22,.21,.144)*pow(d,331.);
 }else if(skyid==20.){
    vec2 uv=vec2(.28+.55*u1,clamp(.784+.68*z,.78,.999));
    c=textureLod(skytex,uv,1.).rgb*vec3(.786,1.,1.04)+vec3(.08,.147,.171);
    c=mix(c,vec3(.31,.56,.699),.66);
 }else{
    c=textureLod(skytex,vec2(x,clamp(.52+1.45*z,.52,.997)),1.03).rgb;
    c=c*vec3(.599,.943,.967)+vec3(.036,.042,.012);
    c+=vec3(1.,.775,.521)*(.183*pow(d,4.)+.27*pow(d,86.)+.265*pow(d,990.));
 }
 c=mix(c,vec3(.827,.793,.722),.51*fog);
 vec3 farHill=mix(vec3(.38,.428,.46),vec3(.899,.845,.77),pow(d,5.)*.55);
 float stratum=.56*m+.27*noise2(vec2(31.*p+z*206.,z*102.))+.17*noise2(vec2(122.*p,z*240.));
 vec3 nearHill=vec3(.178,.224,.243)+.238*(stratum-.39)+.059*m;
 float m2=.72*noise2(vec2(p*.94-4.,21.))+.18*noise2(vec2(p*2.92,103.));
 float crest=ridge*(.27+.80*m2);
 c=mix(farHill+.021*m,c,smoothstep(peak-.002,peak+.002,z));
 c=mix(nearHill,c,smoothstep(crest-.0015,crest+.0015,z));
 float air=.03+.42*pow(d,12.)+.28*exp(-abs(z)*31.);
 c=mix(c,vec3(.849,.826,.772),air);
 if(skyid==9.)c*=1.084;
 if(sid==5.)c=mix(c,vec3(.80,.78,.76),.477);
 if(sid==31.)c=mix(c,vec3(.848,.8,.738),.386);
 if(sid==43.||sid==38.||skyid==44.){
   vec2 coords=vec2(14.*sin(a+.35),z*25.);
   float clouds=fractal(coords+.65*fractal(coords*.68));
   float edge=smoothstep(.588,.754,clouds)*smoothstep(.046,.124,z);
   c=mix(c,vec3(.967,.929,.854),edge*.66);
 }
 if(skyid==44.)c=mix(c,vec3(.387,.683,.738),.24);
 if(sid==38.)c+=vec3(.05,.039,.027);

 return c;
}
vec3 reflection(vec3 p,vec3 r,float lod){
 vec3 haze=backdrop(normalize(r+vec3(.01,.01,.02)));
 vec3 env=mix(vec3(.101,.097,.096),haze,smoothstep(-.032,.052,r.z));
 float h=r.z;
 float cut=h-.12*r.x-.07*sin(.81*track*.09+r.y*4.);
 float band=exp(-abs(cut-.37)*9.);
 env+=vec3(.30,.369,.457)*band;
 env+=vec3(.297,.241,.20)*exp(-abs(cut+.36)*12.);
 float tint=max(0.,dot(sun,r));
 env+=vec3(1.,.796,.548)*(.28*pow(tint,11.)+1.47*pow(tint,75.));
 if(glass>0. && abs(r.y)>.02){
    vec3 q=p+abs((5.4-p.y)/r.y)*r;
    float m=q.x+track;
    float line=1.-smoothstep(.01,.065+lod*.032,abs(fract(m*.539)-.5));
    float body=smoothstep(-1.,.36,q.z)*(1.-smoothstep(5.94,6.11,q.z));
    env=mix(env,vec3(.33,.37,.36)+.33*env-.21*line,glass*body*.76);
 }
 return env;
}
`,X1=Fe+`
varying vec3 N,P;varying vec2 V;
uniform float kind;uniform sampler2D tread;
void main(){
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(P-cameraPosition);vec3 r=reflect(v,n);
 float f=cube(1.-max(0.,dot(-v,n)));float key=max(0.,dot(n,sun));float dn=max(0.,n.z);
 vec3 gold=vec3(1.,.786,.518);
 float tint=max(0.,dot(sun,r));
 float edge=pow(tint,386.);
 float k=kind,alpha=1.;
 vec3 E=reflection(P,r,0.);
 float facing=smoothstep(-.42,.78,dot(v,sun));
 float rim=facing*pow(max(0.,f),.7);
 vec3 c=vec3(.03);
 if(k==1.){
   float line=exp(-abs(r.z-.09-.124*r.x)*17.);
   float hair=exp(-abs(r.z-.22+.06*r.x)*42.);
   float edge2=exp(-abs(r.z+.34+r.x*.129)*11.);
   vec3 paint=vec3(.059,.169,.267)*(.58+.58*n.z+.46*key+.23*line);
   float metal=.46+.48*smoothstep(.05,.47,P.z);
   if(sid==36.){
     E+=vec3(.717,.773,.802)*exp(-abs(r.z-.29+.06*r.x)*21.);
     E+=vec3(.273,.361,.459)*smoothstep(.69,.99,r.z);
   }
   c=paint+.142*E+.45*E*f+(.072*line+.08*hair+.069*edge2)*vec3(.75,.93,1.);
   c+=vec3(.09,.122,.17)*exp(-abs(r.z-.81-.15*r.y)*9.);
   c+=gold*(.302*rim+.085*pow(key,4.)+.968*edge+.049*line*key);
   c*=metal; if(sid==20.||sid==36.||sid==35.)c+=vec3(.074,.083,.098)*smoothstep(-.32,.36,n.z);
   c*=1.-.29*smoothstep(.05,.81,-n.z);
   c+=.015*(noise2(P.xy*423.+P.z*421.)-.5);
 }else if(k==2.||k==3.){
   c=vec3(.017,.032,.055)+(.116+.109*dn+.45*f)*E+gold*(.85*edge+.13*rim);
   alpha=k==2.?.979:.988;
 }else if(k==4.)c=vec3(.989,.995,1.09)*(skyid==9.?3.1:1.05);
 else if(k==5.)c=(sid==41.?vec3(2.0,.118,.051):vec3(.865,.048,.026))+vec3(.23,.19,.13)*exp(-abs(P.z-.902)*88.);
 else if(k==6.||k==7.||k==8.){
   float floorAO=smoothstep(.0,.29,P.z);
   float rimAO= mix(.19,1.,smoothstep(.814,.891,abs(P.y)));
   vec3 alloy=E*vec3(.56,.541,.548)+.074+.39*gold*edge;
   alloy+=vec3(.46,.413,.349)*exp(-abs(r.z-.28+.11*r.x)*10.);
   alloy+=.29*exp(-abs(r.z+.22)*12.);
   alloy+=.12*key;
   c=k==7.?(.18+.92*E+.41*edge)*(.53+.47*dn):alloy*(.27+.73*floorAO)*rimAO*(k==6.?.83:.285);
   if((sid==10.||sid==11.||sid==16.||sid==30.||sid==20.)&&k==6.)c*=vec3(1.58,1.43,1.22);if((sid==11.||sid==30.)&&k==6.)c*=1.52;if(k!=7.)c*=1.-.55*smoothstep(.50,.678,P.z);
 }else if(k==9.){
   float rubber=texture2D(tread,V).g;
   c=(.033+.179*rubber+.055*key+.051*dn+.11*E*f)*(.58+.42*smoothstep(0.,.1,P.z));
   c*=1.-.63*smoothstep(.50,.67,P.z);
 }else if(k==10.){
   c=.07+.44*E+.3*edge;alpha=.215+.20*f;
 }else if(k==11.){
   c=vec3(.21,.009,.016)+.169*E+.258*edge;alpha=.24;
 }else if(k==12.)c=vec3(.61,.032,.031)*(.57+.6*key);
 else if(k==13.)c=vec3(.09,.104,.124)*(.31+.69*dn+.32*key);
 else if(k==14.)c=skyid==9.?vec3(3.12,2.99,2.72):((sid>=44.||sid==5.||sid==19.||sid==12.||sid==39.)?(.061+.58*E+vec3(1.,.961,.77)*(.105+.84*exp(-length(vec2(abs(P.y)-.706,P.z-.64))*42.))):(.085+.28*E+.24*edge));
 else if(k==15.)c=vec3(.075,.081,.09)*(.58+.28*dn+.31*key);
 else if(k==16.)c=vec3(.016,.018,.023)+.031*dn;
 else c=vec3(.02,.023,.032)+E*(.071+.21*f)+.049*dn+.026*key+.33*edge;
 if(k!=4.&&k!=5.&&k!=14.){
   c*=vec3(.934,.975,1.)*level;
   if(sid==4.||sid==12.||sid==31.)c*=vec3(.922,.855,.777);
   if(sid==38.)c*=.56+.50*smoothstep(.25,.61,u);
   if(sid==36.)c*=vec3(.917,.894,1.);
   if(sid==20.||sid==10.)c*=vec3(.861,.908,.927);
   if(sid==11.||sid==30.)c*=vec3(.658,.642,.571);
   if(sid==43.)c*=vec3(.99,.886,.817);
   if(sid==15.)c*=vec3(.784,.81,.896);
   if(sid>=44.)c*=vec3(.645,.82,1.)*(.94-.32*smoothstep(.4,.83,u));
   if(level<.2)c+=vec3(.037,.069,.129)*(.14+dn+rim+.34*f);
 }
 float d=length(P-cameraPosition);
 vec3 haze=level<.2?vec3(.08,.106,.138):vec3(.74,.699,.628);
 c=mix(c,haze,1.-exp(-max(0.,d-3.)*.004));
 gl_FragColor=vec4(c,alpha);
}
`,Z1=Fe+`
varying vec3 P,N;
void main(){
 vec3 D=normalize(P-cameraPosition);
 if(D.z>=-.00001||P.z>.1||length(P)>520.){gl_FragColor=vec4(backdrop(D),1.);return;}
 float dist=length(cameraPosition-P);
 vec2 p=P.xy+vec2(track,-axis);
 float rough=texture2D(grains,p*.217).r;
 float grit=texture2D(grains,p*1.14).g;
 float sand=texture2D(grains,p*.023).b;
 float lines=texture2D(grains,p*vec2(.006,.109)).r;
 float mottle=texture2D(grains,p*vec2(.0013,.007)).r;
 float dirt=.40*rough+.26*grit+.14*sand+.135*lines+.065*mottle-.5;
 float wet=sat(1.+D.z);
 float sheen=pow(max(0.,dot(reflect(D,vec3(0.,0.,1.)),sun)),12.);
 float lit=pow(max(0.,dot(reflect(D,vec3(0.,0.,1.)),sun)),76.);
 float color=.204+.34*dirt+.078*(lines-.5)+.139*(mottle-.5)+.09*(sand-.5);
 vec3 ground=vec3(.878,.915,.978)*color;
 if(sid==10.||sid==11.||sid==30.)ground*=vec3(1.62,1.31,.919)*(.67+.67*grit);
 float df=max(.0015,fwidth(P.y));
 float paint=(1.-smoothstep(.095-df,.095+df,abs(p.y)+.023*dirt))*(sid==44.||sid==45.||sid==15.||sid==38.?1.:0.);
 if(sid==39.||sid==19.)paint=1.-smoothstep(.047,.066,abs(p.y-1.64));
 ground+=paint*(.32+.63*dirt+.12*rough)*vec3(.92,.95,1.);
 ground+=vec3(1.,.826,.625)*(sid>=44.?.075*sheen:.134*sheen+.22*lit)*(.84+1.18*dirt);
 float reach=2.1/max(.10,sun.z);
 vec2 dir=-normalize(sun.xy);
 float f=clamp(dot(P.xy,dir),0.,reach*.67);
 vec2 sd=abs(P.xy-dir*f)-vec2(1.95,.795);
 float shadow=(1.-smoothstep(.072,.195+.06*f,length(max(sd,0.))+.021*rough))*(1.-smoothstep(reach*.49,reach*.82,f));
 if(sid==39.)ground+=.34*(1.-smoothstep(.123,.154,abs(p.y-2.1)));
 if(sid==38.)ground+=.293*(1.-smoothstep(.053,.068,abs(p.y+.181)));
 float touch=exp(-pow(length(P.xy/vec2(2.33,.92)),5.));
 vec2 wheel=vec2(abs(P.x-.0447)-1.4361,abs(P.y)-.8);
 float near=exp(-dot(wheel*vec2(.8,1.),wheel*vec2(.8,1.))*48.);
 if(sid==15.||sid>=44.||sid==35.){
   float len=dot(P.xy,dir);
   float width=abs(dot(P.xy,vec2(-dir.y,dir.x)));
   float pen=.04+.012*max(0.,len);
   float projection=(1.-smoothstep(.86-pen,.86+pen,width))*(1.-smoothstep(6.,8.,len))*smoothstep(-1.,.65,len);
   shadow=max(projection,shadow);
 }
 ground*=1.-(sid>=44.?.673:.784)*shadow;
 if(sid==10.||sid==11.||sid==30.||sid==31.||sid==20.){
   float bits=texture2D(grains,p*.348).g;
   ground*=.94+.85*bits+.65*dirt;
 }

 if(sid==11.||sid==30.)ground*=.482;
 if(sid==10.)ground*=vec3(1.,.894,.785);
 if(sid==20.)ground=mix(ground,vec3(.359,.332,.331)+vec3(.72*dirt),.8);
 if(sid==38.)ground*=1.18;ground*=(1.-.93*touch)*(1.-.97*near);
 vec3 farCol=vec3(.679,.672,.668);
 if(level<.2){
   ground=ground*vec3(.182,.262,.344);
   farCol=vec3(.075,.104,.127);
   ground+=vec3(.224,.009,.003)*exp(-abs(abs(P.y)-.58)*5.-abs(P.x+2.3)*1.15);
   ground+=vec3(.36,.352,.287)*smoothstep(2.3,4.7,P.x)*exp(-abs(P.y)*1.01-.14*abs(P.x-4.));
 }
 ground=mix(ground,farCol,1.-exp(-dist*.0034));
 ground=mix(ground,backdrop(D),smoothstep(83.,166.,dist));
 gl_FragColor=vec4(ground,1.);
}
`,H1=Fe+`
varying vec3 P;
void main(){
 float x=P.x+track;float z=P.z;
 if(sid==39.&&x> 6.1)discard;
 if(sid==19.&&z>4.9)discard;
 if((sid==38.||sid==15.)&&z>4.8)discard; if(sid==39.&&z>3.977)discard;float d=length(P-cameraPosition);
 vec3 D=normalize(P-cameraPosition);vec3 R=D*vec3(1.,-1.,1.);
 float bay=fract(x*.84);float pane=floor(x*.84);
 float line=smoothstep(.004,.036,abs(bay-.5));
 vec3 col=mix(vec3(.042,.108,.131),backdrop(R)*vec3(.50,.71,.72),.63);
 col+=.034*sin(pane*5.666);
 col+=vec3(.124,.098,.045)*exp(-abs(R.z-.102)*14.);
 col*=.35+.65*line;
 col*=.77+.23*smoothstep(.0,.014,abs(fract(z*.26)-.5));
 col*=.67+.33*smoothstep(.04,1.36,z);
 if(sid==19.)col*=1.+.26*smoothstep(.82,.90,u);
 if(sid==39.)col=col*1.25+vec3(.066,.055,.039);
 if(z>4.51||(sid==39.&&z>3.64))col=mix(col,vec3(.49,.51,.539),.83);
 if(z<.345)col=vec3(.417,.387,.234);
 gl_FragColor=vec4(col,1.);
}
`,Y1=Fe+`
varying vec2 q;
uniform sampler2D sceneTex;
uniform float weight,roll;
uniform vec3 flare,h1,h2,tail1,tail2;
uniform vec2 beam;
float disk(vec2 uv,float rad){return 1.-smoothstep(.7*rad,rad,length(uv));}
vec2 m(vec2 xy){return xy*vec2(1.77778,1.);}
float bulb(vec3 src,float scale){
 vec2 p=m(q-src.xy)/scale;float r=length(p);
 return src.z*(1.25*exp(-r*79.)+.346*exp(-r*21.)+.256*exp(-abs(p.y)*290.-abs(p.x)*11.));
}
float shaft(vec3 origin){
 vec2 d=m(q-origin.xy);
 float u=dot(d,beam);
 float lateral=abs(dot(d,vec2(-beam.y,beam.x)));
 float w=.009+.142*max(0.,u);
 return origin.z*exp(-sq(lateral/w))*smoothstep(-.018,.03,u)*exp(-.838*u);
}
void main(){
 vec2 uv=m(q-.5);
 vec3 c=texture2D(sceneTex,q).rgb;
 float s=sid;
 float veil=0.;
 float phase=clock*2.26;
 vec3 haze=vec3(.884,.837,.764);
 if(s==4.||s==31.||s==16.||s==35.||s==36.||s>=44.||s==38.){
  vec2 k=uv;
  if(s==4.) k=k/(1.+u*.78)-vec2(u*.39,.36*u);
  else if(s==16.)k+=vec2(u*.93,-u*.79);
  else if(s==31.)k+=vec2(u*1.7,u*.39);
  else k-=vec2(phase*.72,phase*.12);
  float fog=fractal(k*4.2+vec2(.5*phase,7.3));
  fog=.71*fog+.29*fractal(k*9.4+vec2(fog*1.8+.42*phase,-.9*phase));
  float edge=.0;
  if(s==4.){
    edge=1.14-1.84*smoothstep(.33,.92,u)-q.y*.44+.18*length(uv);
    haze=vec3(.792,.761,.706);
  }
  if(s==31.)edge=.105-.618*u-q.x*.864+.876*q.y;
  if(s==16.){
    edge=.544-1.21*abs(u-.282)-.58*q.y-.19*q.x;
    haze=vec3(.701,.72,.752);
  }
  if(s==35.)edge=.42-.51*(1.-q.x)-(u>.76?.971:2.84)*abs(u-.761);
  if(s==36.)edge=.35-3.4*abs(u-.819)-.24*q.x;
  if(s==38.)edge=-.34+u*.29+.09*abs(uv.x)-.30*q.y+.194*smoothstep(.851,1.,u)+.212*exp(-sq((u-.424)*5.));
  if(s>=44.)edge=.784-1.56*abs(q.x-.544+(u-.67)*8.80)-.568*q.y;
  veil=smoothstep(-.29,.44,edge+(fog-.49)*(s==35.||s==36.||s>=38.?.48:1.05));
  c=mix(c,haze*(.859+.265*fog),veil*(s==4.?.989:.847));
 }
 if(s==15.||s==5.||s==35.||s==19.||s==38.||s>=44.){
    float fog=fractal(vec2(3.*q.x-.63*phase,5.2*q.y));
    float h=s==38.?.431:s>=44.?.548:.59;
    float d=abs(q.y-h);
    float reach=s==15.?.57:s==19.?.18*(1.-smoothstep(.03,.45,u)):s==38.?u*u*.35:s>=44.?.29:.43;
    float a=exp(-d*5.)*(.131+fog*.87)*reach;
    if(s==15.)a*=.196+.46*exp(-sq((u-.64)*6.));
    c=mix(c,haze,a);
 }
 float fac=s==9.?1.23:s==41.?.874:.62;
 if(s==9.||s==41.){
  float f=s==9.?1.11:.246;
  float mist=fractal(vec2(uv.x*4.+phase,uv.y*12.-.33*phase));
  c+=vec3(.852,.853,.762)*f*(.19+.65*mist)*(shaft(h1)+shaft(h2));
 }
 float l=s==9.?.45:s>=44.?.192:s==19.?.24:s==5.?.365:.061;
 c+=vec3(.761,.873,1.)*l*(bulb(h1,fac)+bulb(h2,fac))*(1.-veil);
 c+=vec3(1.,.047,.011)*(s==41.?.896:.078)*(bulb(tail1,fac)+bulb(tail2,fac));
 vec2 center=m(flare.xy-.5);
 vec2 p=uv-center;
 float r=length(p);
 float f=flare.z;if(s>=44.)f*=.38;
 if(s==12.){center=vec2(-.71+u*.47,.285);p=uv-center;r=length(p);f=.97;}
 if(s==19.){center=vec2(-.53+1.6*u,.241);p=uv-center;r=length(p);f=.52*(1.-smoothstep(.21,.5,u));}
 if(s==20.){center=vec2(.32-.114*u,.033);p=uv-center;r=length(p);f=.27*exp(-sq((u-.53)*14.));}
 if(s==43.){center=vec2(.20+.4*u,.092+.051*u);p=uv-center;r=length(p);f=.24*exp(-sq((u-.55)*6.));}
 vec3 gold=vec3(1.,.761,.474);
 float gl=exp(-r*14.)*.45+exp(-r*4.2)*.186+exp(-r*2.3)*.096;
 float streak=exp(-abs(p.x)*7.-abs(p.y-.135*p.x)*170.);
 vec3 bloom=gold*(gl+.24*streak)+vec3(1.,.906,.729)*exp(-r*77.)*1.9;
 if(s>=44.)center.x+=.008;
 bloom+=vec3(.12,.238,.41)*disk(uv+center*.50,.063)*.44;
 bloom+=vec3(.087,.171,.268)*disk(uv+center*.77,.029)*.53;
 bloom+=vec3(.42,.191,.063)*disk(uv+center*.29,.107)*.148;
 c+=bloom*f;
 if(s==38.)c=mix(c,vec3(.613,.606,.549),.35*smoothstep(.81,1.,u));
 if(s==9.)c+=vec3(.327,.153,.084)*exp(-sq((q.y-.593)*9.))*smoothstep(.54,1.,q.x);
 if(s==11.||s==30.){
    c*=.75+.331*max(0.,.75-q.y);
    c+=max(vec3(0.),c-.214)*.90;
    if(s==11.){
      float dust=fractal(vec2(q.x*7.+phase*1.6,q.y*5.8+phase*.79));
      c=mix(c,vec3(.808,.67,.562),smoothstep(.57,.98,u)*(.17+.55*dust)*(1.-smoothstep(.18,.923,q.y)));
    }
 }
 if(s==15.)c*=.893-.069*(1.-smoothstep(.06,.32,u));
 if(s==19.)c*=1.+.296*smoothstep(.80,.96,u);
 if(s==44.||s==45.)c*=1.-.09*exp(-sq((u-.653)*8.));
 if(s==41.)c*=vec3(.863,.828,.785);
 if(s==15.)c+=vec3(.25,.208,.152)*exp(-sq((u-.688)*9.)-length(uv-vec2(.05,.297))*3.);
 if(s==20.)c*=vec3(.916,.977,1.018);
 if(s==35.||s==15.||s==44.||s==45.){
   float dustline=fractal(vec2(uv.x*6.+phase*.41,q.y*14.-.061*phase));
   float tu=s==15.?.612:s==35.?.52:.543;
   float band=exp(-sq((q.y-tu)*10.))*smoothstep(.312,.766,dustline);
   c=mix(c,vec3(.878,.819,.76),.611*band*smoothstep(.19,.49,abs(q.x-.5)));
 }
 if(s==4.)c*=vec3(.981,.988,1.04);
 if(s>=44.)c+=vec3(.083,.101,.137)*exp(-sq((q.x-.50)*7.))*smoothstep(.28,.83,u)*(1.-smoothstep(.08,.26,q.y));

 if(s>=44.)c+=vec3(.054,.116,.236)*disk(uv-vec2(-.028,.27-u*.55),.054)*.325;
 if(s==15.||s==19.)c+=vec3(.087,.156,.282)*disk(uv-vec2(-.425+u*.682,.107-u*.41),.061)*.31*(1.-smoothstep(.61,.78,u))*smoothstep(.08,.31,u);
 if(s==35.)c+=vec3(.262,.193,.104)*pow(q.x,2.)*smoothstep(.48,.99,u);
 if(s==16.)c=mix(c,vec3(.333,.385,.423),.173);
 if(s==31.||s==43.)c+=vec3(.103,.069,.036)*(1.-q.x);
 if(s==10.||s==11.||s==30.||s==20.||s==31.){
   float air=fractal(uv*vec2(11.,15.)+vec2(phase*1.73,phase*.5));
   float k=(s==20.?smoothstep(.17,.37,q.y)*(1.-smoothstep(.67,.89,q.y)):.98-smoothstep(.02,.32,q.y));
   c=mix(c,s==20.?vec3(.878,.924,.955):vec3(.69,.549,.415),smoothstep(.38,.735,air)*k*(s==20.?.145:s==30.?.208:.359));
 }
 if(s==31.||s==4.||s==10.||s==11.||s==30.||s==16.)c*=1.-.093*dot(uv,uv);
 c*=1.-.205*dot(uv,uv);
 c=mix(c,vec3(dot(c,vec3(.23,.68,.09))),.092);
 c+=vec3(-.002,.003,.008);
 gl_FragColor=vec4(clamp(c,0.,1.)*weight,weight);
}
`,Lt=Fe+`uniform float variant;
varying vec2 U;
varying float alpha,index;
void main(){
 vec2 st=U*2.-1.;
 float n=fractal(st*vec2(2.8,2.1)+vec2(.68*clock+index,index-clock*.5));
 float density=(1.-smoothstep(.02,1.0,length(st)+.59*(n-.49)))*(.132+1.61*n)*smoothstep(.22,.523,n);
 vec3 hue=level<.2?vec3(.23,.262,.30):mix(vec3(.624,.624,.642),vec3(1.,.947,.844),.23+.86*n);
 gl_FragColor=vec4(hue*(variant<.5?vec3(.718,.461,.286):variant<1.5?vec3(.49,.58,.705):vec3(.701,.352,.245)),density*alpha*.79);
}
`,Ct=`uniform float variant;
varying vec2 U;varying vec3 col;varying float opacity;
void main(){
 float a=1.-smoothstep(.53,.99,length(2.*U-1.));
 gl_FragColor=vec4(col*(variant<.5?vec3(.55,.32,.166):variant<1.5?vec3(.52,.65,.82):vec3(.52,.217,.13)),a*opacity*.71);
}
`;function Ft(a,e,d){let o=[];function l(i,f,s){let r=new Ce.InstancedBufferGeometry().copy(new Ce.PlaneGeometry(1,1));r.instanceCount=i;for(let t of["seed","randoms"])r.setAttribute(t,new Ce.InstancedBufferAttribute(Float32Array.from({length:i*4},d),4));let h=new Ce.Mesh(r,new Ce.ShaderMaterial({uniforms:e,transparent:!0,depthWrite:!1,fragmentShader:f,vertexShader:s}));h.frustumCulled=!1,h.renderOrder=o.length+25,a.add(h),o.push(h)}return l(86,Lt,`attribute vec4 seed,randoms;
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
 }`),l(6900,Ct,`attribute vec4 seed,randoms;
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
 }`),i=>{o[0].visible=i.smoke>0,o[1].visible=i.grit>0}}import*as jt from"../vendor.mjs?v=trailsB50cc88";var ae=(a,e,d)=>a+(e-a)*d;function ie(a,e,d){let o=Math.max(0,Math.min(1,(d-a)/(e-a)));return o*o*(3-2*o)}function Dt(a,e,d){let o,l,i=32,f=0,s=.5,r=.5,h=21,t=[-.75,-.64,.33],c=5,m=0,n=0,x=0,v=0,y=.9,u=(b,M)=>ie(b,M,e),w=(b,M)=>ae(b,M,e);if(a===4)o=[4.17-.36*e,-.13+.22*e,.55+.22*e],l=[2.03,.01,.78],i=27.5,r=.51,t=[-.79,-.26,.45],h=12,n=1,s=.51-.04*e;else if(a===5){let b=12.25-14.4*e;o=[b,1.65,.3],l=[b-7,1.8,.47],s=.585,r=.57,i=28,h=33,t=[-1,-.33,.25],n=.72}else if(a===9)o=[w(13,8),w(20,14),.79],l=[0,0,.66],i=37,s=w(.695,.63),r=.58,c=9,h=14,n=.47,y=.07;else if(a===10)o=[-1.09-.8*u(0,.31)-.24*e,1.97-.26*e,.185],l=[-1.39,.82,.34],i=36-8*u(0,.44),s=.69-.21*u(0,.34)-.23*e,r=w(.43,.21),t=[-.8,-.15,.64],h=1.06,x=1;else if(a===11){let b=-2.76-.15*e-3.3*u(.54,1.07);o=[b,1.64,.105],l=[b+1.12,.47,.255],i=27.5,s=.46,r=.58,h=1.4,t=[-.5,-1,.26],x=1,n=.3}else if(a===12)o=[3.32,.98,.72+.02*e],l=[2,.37,.67],i=21,t=[-.47,-.77,.23],h=19;else if(a===15)o=[-4.75-.68*e,3.1-5.2*u(.12,1),.38+.31*e],l=[-.5,0,.57],i=36,s=1.61-1.09*u(.115,.55)-.24*u(.46,.98),r=.52,h=27,t=[1,-.16,.21],y=.91,n=.45;else if(a===16)o=[-1.33,-2.06,.34],l=[-1.391,-.88,.335],s=w(.435,.344),r=.46,i=33,h=4.6,n=1;else if(a===19){let b=u(.735,1);o=[3.99-.37*e-7.7*b,-.56+2.11*u(.01,.5)-.29*u(.44,.68)+.41*b,.303+.07*Math.sin(e*5)],l=[o[0]-2.41,o[1]-(1.09*u(0,.65)+.71*b),.674],s=.6-.48*u(0,.48)+.208*u(.42,.69)-.75*b,r=.48,i=32,h=28,v=1,t=[-.92,-.53,.29]}else if(a===20)o=[1.01-2.3*e,11.1-.75*e,.58+.12*e],l=[0,0,.67],s=w(.49,.53),r=.593,i=22.4,h=4.9,n=1,c=20,t=[-.79,-.79,.48];else if(a===30)o=[-1.93+.22*e,1.65,.065],l=[-1.68,.86,.128],s=.394,r=.59,i=25,h=1.39,x=1,t=[-.25,-.9,.47];else if(a===31)o=[4.04+1.26*e,1-.85*e,.21],l=[1.54,0,.681],s=.535,r=.523,i=31,f=.787-.46*e,h=12,n=1,t=[-.39,.68,.71];else if(a===35){let b=u(.14,.92);o=[2.94+1.56*e,8.7-4.45*e,.58-.17*e],l=[0,0,.73],s=.53-.14*b,r=.555,i=31,t=[-1,-.21,.21],h=19,n=.86}else if(a===36)o=[1.16-.15*e,1.65,.85],l=[1.105,.89,.689],s=.59,r=.48,i=23,v=.55,h=14,n=.45;else if(a===38){let b=Math.max(0,(e-.57)/.43);o=[-4.45-.41*e-13.2*b*b,0,.2+.48*u(.47,1)],l=[-1.53,0,.709],r=.554+.056*e,i=30,h=28,t=[-.35,1,.45],c=20,n=.64,m=.46}else if(a===39)o=[5-6*e,7.1,.8],l=[0,0,.72],s=.64+.08*Math.sin(Math.PI*e)-.145*e,r=.565,i=28,h=36,v=1,t=[.42,-.9,.25];else if(a===41){let b=u(.19,.81);o=[-1.7-10.7*b,0,5.2-2.9*b],l=[o[0]+.03+(o[0]*-1+.25)*u(.26,.8),0,.18],r=.53+.12*b+1.12*(1-u(.02,.38)),i=34,h=26,c=41,n=.41,y=.053,t=[1,.14,.082]}else if(a===43)o=[-2.87-.27*e,-1.84+.52*e,1.03-.11*e],l=[-2.12,-.57,.975-.033*e],s=.7-.054*e,r=.589,i=27,h=23,t=[-.9,.3,.57],n=.47;else{let b=(d-463)/50,M=.094*Math.exp(2.107*b);o=[2.16+1.82/(2*Math.tan(.218166)*16/9*M),0,.622+.02*b],l=[1.33,0,.675],s=.5,r=.538,i=25,e=b,c=44,h=26,t=[-1,0,.125],n=.41}return{a:o,b:l,f:i,bank:f,px:s,py:r,sky:c,sun:t,smoke:n,glass:v,light:y,grit:x,speed:h,offset:m,t:e}}import*as lt from"../vendor.mjs?v=trailsB50cc88";function Gt(a,e,d,o,l,i){let f=+d.id,s=f>=44?l[44].concat(l[45]):l[d.id],r=o-.5-(f>=44?463:d.start),h=(g,R=r)=>{let I=Math.floor(R),E=s[Math.max(0,I)]?.[g],V=s[Math.min(s.length-1,I+1)]?.[g];return E==null?V:V==null?E:ae(E,V,R-I)},t=(g,R=r)=>.25*(h(g,R-1)??h(g,R))+.5*h(g,R)+.25*(h(g,R+1)??h(g,R)),c=(g,R)=>ie(g,R,r),m=(...g)=>{for(let R=2;R<g.length;R+=2)if(r<=g[R])return ae(g[R-1],g[R+1],Math.max(0,(r-g[R-2])/(g[R]-g[R-2])));return g.at(-1)},{a:n,b:x,px:v,py:y,bank:u,f:w}=e,b,M,T,p=(g,R,I)=>b={xyz:g,x:R,y:I},S=[2.033,.694,.632],z=[2.033,-.694,.632],P=[1.48,.894,.336],q=[-1.39,.894,.336];if(f===4)n=[4.29-.087*e.t,-.084+.135*e.t,.401+.05*e.t],x=[2.03,0,.64],w=25,v=.531-.015*e.t,y=.425-.005*e.t,e.smoke=.21;else if(f===5){let g=12.89-r*1.309-.22*Math.max(0,r-6)**2;if(n=[g,1.36,.48+.153*c(5,7)],x=[g-6,1.36,.48+.153*c(5,7)],w=31,e.smoke=.4,e.sun=[-.35,-1,.27],v=.835,y=.515,r<6.97){let R=Math.min(6,r);p(S,h("rx",R)+.046*c(1,6)-.266*Math.max(0,r-6),h("ly",R))}r>6.94&&(v=m(6.94,.884,7.4,.909,8,.991,9,.962,10,.72))}else if(f===9)M=t("w"),T=[t("x"),t("y")],e.smoke=.38;else if(f===10){let g=c(0,10);n=[-.005-.51*g-.18*e.t,1.388+.072*g,.129],x=[-1.39,.91,.336],w=24-3*g,v=m(0,.735,4,.63,9,.482,19,.437,30,.38,39,.292),y=m(0,.28,6,.18,12,.16,39,.17),p(q,t("rwx"),t("rwy")),w=21.6-2.37*g,e.speed=.44,e.smoke=.65,e.sun=[-.23,.72,.52]}else if(f===11||f===30){let g=f===30?19-r:r,R=ie(19,35,g),I=-2.68-.009*g-1.77*R;n=[I,1.62,.1],x=[I+1.17,.51,.266],w=22.9+4.1*R,v=.398+.158*R,y=.6-.08*R,f==30&&(v-=.085*c(18,32)),e.smoke=.094,e.speed=.9,e.sun=[-.52,.83,.31]}else if(f===12)p(S,t("rx"),t("ly")),w=20,e.light=.806;else if(f===15){let g=m(0,3.12,7,2.62,11,3.82,16,4.71,20,5.32,24,5.01,29,4.4),R=m(0,3.8,7,3.6,11,2.28,16,1.13,20,.1,24,-1.42,29,-2.36);if(n=[-g,R,.57],x=[-.86,0,.64],w=m(0,36,7,31,11,35,15,42,20,38.9,24,37,29,35.74),e.smoke=.39,e.offset=-.16,e.sun=[1,-.094,.205],r<15.4)p(P,r<5?1.24-.0708*r:t("fwx"),r<5?.456:t("fwy"));else{let I=(t("lx",Math.max(16,r))+t("rx",Math.max(16,r)))/2;p([-2.17,0,.911],I+.061*Math.max(0,16-r)-.046*c(21,29),t("ly",Math.max(16,r))-.008)}}else if(f===16)p(P,t("fwx"),t("fwy")),w=26.4,e.speed=1.35,n=[1.45,2.06,.34],x=[1.48,.88,.335];else if(f===19){e.sun=[-.51,-.88,.23],e.light=.881;let g=m(0,-.436,5,-.265,8,-.079,11,.16,16,.49,20,.688,25,.846,30,.994,32,1.14,34,1.34,36,1.47,39,1.63,41,1.69),R=m(0,2.003,5,1.72,9,1.66,13,1.59,17,1.46,22,1.62,28,1.82,32,1.59,36,1.39,41,1.5),I=1.968-m(0,0,29,0,31,.093,33,.242,34,.465,35,.995,36,1.88,37,2.878,38,3.311,39,4.1,40,5.09,41,6.1);if(n=[I+Math.cos(g)*R,Math.sin(g)*R,.335+.117*c(11,26)],x=[I,0,.51],w=33+8*c(30,36),r<32.77)p(S,t("rx",Math.min(r,32))-.395*Math.max(0,r-32)-.022*(1-c(6,9)),t("ly")+.027-.058*c(6,15));else if(r<34)p(P,m(33,.68,34,.5),m(33,.66,34,.67));else{let E=c(34,35),V=m(34,1.48,35,.96,36,.142,37,-.878,38,-1.316,39,-2.633,40,-3.396,41,-4.35);n=[V+.192*(1-E),1.754-.207*(1-E),.45],x=[V,0,.445],w=39+2*E,r<=36?p(P,m(34,.5,35,.06,36,-.683),m(34,.67,35,.72,36,.732)):(v=.5,y=.57)}}else if(f===20)n=[4.61-.19*c(0,7),10.1,.65],x=[0,0,.62],M=t("w"),T=[t("x"),t("y")-.004],e.speed=.019,e.light=1.26,e.sun=[-.24,.55,.77];else if(f===31)u+=.109,p(S,t("rx"),t("rly")),e.smoke=.42,e.sun=[-.57,-.82,.25];else if(f===35)n=[3.09+1.92*e.t,9.8-5.89*e.t,.388],x=[.1,0,.58],M=t("w")+.104*c(2,27),p(P,t("fwx"),t("fwy")),e.smoke=.48;else if(f===36)n=[.513-.085*e.t,1.346,.682],x=[1.093,.916,.688],p([1.093,.9,.687],.636,.519),w=14.2,e.light=.784,e.sun=[.41,.64,.82];else if(f===38){n=[-5.6-.013*r-14.2*c(28,53)**2,0,.277+.41*c(27,43)],x=[-1.59,0,.61],M=t("w");let g=c(30,36),R=t("ly",Math.min(37,r))+.006;p([-2.18,0,.887],t("x"),ae(R,t("y")-.017,g)),e.offset=-.29,e.smoke=.36,e.sun=[.56,1,.57]}else if(f===39)n=[7.2-6.39*e.t,5.61+2*e.t,.7],x=[0,0,.63],M=m(0,.648,1,.737,2,.76,3,.75,4,.72,6,.65),p(P,t("fwx"),t("fwy")),e.light=1.15;else if(f===41){e.smoke=.18,w=48;let g=m(0,1.53,3,1.5,5,1.223,7,.982,9,.746,10,.573,11,.468,12,.38,14,.263,16,.165,19,.1,21,.066),R=r<=9?m(0,2.04,5,2.06,7,1.903,9,1.63):1.296/(h("d")*1.5831),I=m(0,4.12,3,2.37,4,1.76,5,.89,6,-.084,7,-1,8,-1.89,9,-2.19);x=[I,0,.89],n=[I-R*Math.cos(g),.003+.051*c(4,9),R*Math.sin(g)+.89],r<8.93?p([2.26,0,.668],m(0,.336,3,.34,4,.327,5,.265,6,.224,7,.245,8,.357,9,.346),m(0,2,2,1.35,3,.886,4,.49,5,.293,6,.209,7,.175,8,.219,9,.25)):(v=(h("lx")+h("rx"))*.5,y=h("ly"))}else f===43?(n=[-2.145-.16*e.t,-1.992+.37*e.t,.946-.115*e.t],x=[-2.05,-.547,.993],w=19.8-4*e.t,p([-2.18,-.645,.892],t("lx")+.026,t("ly")),e.light=1.04):f>=44&&(M=t("w"),T=[t("x"),t("y")],e.smoke=.28,e.sun=[-1,0,.125],n[2]=.373);a.position.set(...n),a.up.set(0,0,1),a.lookAt(...x),a.rotateZ(u),a.updateMatrixWorld(!0);let j=new lt.Matrix4,Z=new lt.Vector3;function C(){a.fov=w,a.updateProjectionMatrix(),j.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse)}if(C(),M){let g=2,R=-2,I=2,E=-2;for(let X of i)Z.copy(X).applyMatrix4(j),g=Math.min(g,Z.x),R=Math.max(R,Z.x),E=Math.max(E,Z.y),I=Math.min(I,Z.y);let V=(R-g)/(2*M);T&&(v=T[0]-(R+g)*.25/V,y=T[1]+(E+I)*.25/V),w=2*Math.atan(Math.tan(w*Math.PI/360)*V)*180/Math.PI,C()}if(b&&(Z.set(...b.xyz).applyMatrix4(j),v=b.x-Z.x*.5,y=b.y+Z.y*.5),!Number.isFinite(v+y+w))throw Error("non-finite framing at "+o);a.projectionMatrix.elements[8]=1-2*v,a.projectionMatrix.elements[9]=2*y-1,a.projectionMatrixInverse.copy(a.projectionMatrix).invert(),Object.assign(e,{a:n,b:x,bank:u,px:v,py:y,f:w})}function It(a,e=16/9){let d=ie(19.73,21.69,a),o=ie(19.72,20.96,a),l=ie(19.75,20.67,a),i=Math.PI/180;return{yaw:(178*d+7.1*(a-21.07)*d)*i,pitch:(-3.9+79.3*o)*i,r:5.82-.62*d+.91*Math.sin(o*Math.PI),x:ae(1.33,-.225,ie(19.75,20.49,a)),y:0,z:ae(.675,.727,o),cx:.031*d,cy:.032*o,bank:0,span:Math.tan((25+7*l)*i/2)*Math.max(1,16/9/e)}}function Et(a,e,d){let o=new jt.PerspectiveCamera(32,1.7777777777777777,.012,1400),l=[];for(let i of a)for(let f=i.start;f<i.end;f++){let s=Dt(+i.id,(f+.5-i.start)/i.frames,f+.5);Gt(o,s,i,f+.5,e,d),l.push({...s,rotation:o.quaternion.clone(),pos:o.position.clone()})}return function(i,f,s,r,h){let t=+f.id,c=t>=44,m=c?463:f.start,n=c?513:f.end,x=(s-m)/(n-m),v=[5,15,19,31,35,38,39,41,44,45].includes(t),y=v?Math.sin(2*Math.PI*x)*[0,-.038,.027][r]:0,u=Math.max(m,Math.min(n-1,s-.5+y*(n-m))),w=Math.floor(u),b=u-w,M=l[w],T=l[Math.min(w+1,n-1)],p={...M,t:x+y};i.position.lerpVectors(M.pos,T.pos,b),i.quaternion.slerpQuaternions(M.rotation,T.rotation,b);let S=Math.sin(Math.PI*x),z=[4,9,20,35,38,44,45].includes(t),P=ae(M.px,T.px,b),q=ae(M.py,T.py,b),j=ae(M.f,T.f,b);if(r===1)(v||t===20)&&i.rotateZ((t===31?.098:.055)*S*(t===15||t===20?1:-1)),z&&(j*=1-.06*S,P-=.022*S),p.speed*=1.18,p.smoke*=.72,p.light*=.94,p.sun=[p.sun[0],p.sun[1],.41];else if(r===2){if(z&&(j*=1+.105*S,q+=(t===38?-.042:.056)*S),t===20||t===38||t===35){let C=t===38?Math.abs(i.position.x+2.18):Math.hypot(i.position.x,i.position.y);i.position.z+=.48*S,i.rotateX(-Math.atan2(.48*S,C))}p.speed*=.87,p.smoke*=.81,p.light*=.81,p.sun=[p.sun[0],p.sun[1],.104]}else z&&t!==4&&t!==9&&(p.sun=[p.sun[0],p.sun[1],.205]);t===20&&(i.position.x+=[.68,1.82,1.39][r]*(.5-x),i.rotateY(-[.68,1.82,1.39][r]*(.5-x)/11.1),p.speed=[2.32,12,5.9][r]);let Z=r===0&&(t===4||t===5);if(Z){let C=s/25,g=ie(0,1.28,C),R=ie(.72,2.28,C),I=Math.max(0,C-1.914),E=4.83+7.92*Math.max(0,1-C/1.24)**1.87-.25*R-16*I*I-23*I**3,V=-.064+.24*g+1.24*R,X=.52-.24*ie(.05,.91,C)+.245*R;i.position.set(E,V,X),i.up.set(0,0,1);let G=Math.atan2(V,Math.max(.89,E-1.91))*(1-ie(1.965,2.27,C));i.lookAt(E-Math.cos(G),V-Math.sin(G),X+(.66-X)/Math.max(2.78,E-1.91)),P=.5+.164*R+.2*ie(1.92,2.28,C),q=.531-.013*g+.007*R,j=26.5+2.7*g+2.3*R,p.sky=5,p.sun=[-.85,-.326,.208],p.light=1.045,p.smoke=0,p.glass=0,p.speed=14+3.9*C}if(j=2*Math.atan(Math.tan(j*Math.PI/360)*Math.max(1,16/9/i.aspect))*180/Math.PI,r===0&&c&&s/25>19.73){let C=s/25,g=It(C,i.aspect),R=ie(19.73,20.13,C),I=i.quaternion.clone(),E=i.position.clone(),V=g.r*Math.cos(g.pitch);i.position.set(V*Math.cos(g.yaw),V*Math.sin(g.yaw),.8+g.r*Math.sin(g.pitch)),i.up.set(0,0,1),i.lookAt(g.x,g.y,g.z),i.position.lerp(E,1-R),i.quaternion.slerp(I,1-R),j=ae(j,Math.atan(g.span)*360/Math.PI,R),P=ae(P,.5+g.cx,R),q=ae(q,.5+g.cy,R),p.smoke*=1-R,p.bank*=1-R}if(h){let C=1-h.focus,{x:g,y:R,z:I}=i.position,E=Math.atan2(I-.7,Math.hypot(g,R)),V=Math.hypot(g,R,I-.7),X=ae(V,Math.min(7.4,Math.max(4.85,V)),C)*h.r,G=Math.max(X,Math.min(V,3.15)),J=Math.atan2(R,g)+h.yaw*ie(0,.67,C),k=Math.min(1.47,Math.max(-Math.asin(Math.min(1,.61/G)),E+h.pitch*C));i.position.set(Math.cos(J)*Math.cos(k)*G,Math.sin(J)*Math.cos(k)*G,.7+Math.sin(k)*G);let A=i.quaternion.clone();i.up.set(0,0,1),i.lookAt(0,0,.7),i.quaternion.slerp(A,1-C),j=ae(j,33,C),P=ae(P,.5,C)+h.cx,q=ae(q,.5,C)+h.cy,p.smoke*=1-.65*C}return p.a=i.position.toArray(),i.fov=j,i.updateMatrixWorld(!0),i.updateProjectionMatrix(),i.projectionMatrix.elements[8]=1-2*P,i.projectionMatrix.elements[9]=2*q-1,i.projectionMatrixInverse.copy(i.projectionMatrix).invert(),p.clock=(Z?s:s-m)/25,p.travel=p.clock*p.speed,p}}import*as je from"../vendor.mjs?v=trailsB50cc88";var Vt=`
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
     float ahead=max(0.,p.x-2.012);
     float shaft=length(vec2(abs(p.y)-.645,p.z-.651+.023*ahead))/(.107+.157*ahead);
     rgb+=vec3(.94,1.,1.06)*exp(-shaft*shaft*1.25-.204*ahead)*smoothstep(1.92,2.25,p.x);
     float scatter=1.-exp(-density*ds*1.95);
     total+=transmission*scatter*rgb;
     transmission*=1.-scatter;
   }
 }
 opacity=1.-transmission;
 return c*transmission+total;
}
`;function Wt(a,e,d){let o=new je.InstancedBufferGeometry().copy(new je.PlaneGeometry);o.instanceCount=156;for(let i of["seed","jitter"])o.setAttribute(i,new je.InstancedBufferAttribute(Float32Array.from({length:o.instanceCount*4},d),4));let l=new je.Mesh(o,new je.ShaderMaterial({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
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
   }`,fragmentShader:`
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
   }`}));return l.renderOrder=32,l.frustumCulled=!1,a.add(l),l}var Ne=[[[74,0,3.2,"hub",[[0,-143,-1,1.3,.316,.779,.76],[1.6,-142,-1.1,1.26,.32,.78,.795],[3.2,-141,-1.25,1.19,.312,.79,.859]]],[40081,3.6,5.6,"car",[[0,-139,17.1,112,.445,.59,.029],[1.9,-140,14.5,122,.404,.636,.027],[3.6,-141,12.45,133,.385,.668,.026],[5.6,-142,10.1,145,.352,.707,.025]]],[40095,0,3.2,"car",[[0,-146,3.72,22.3,.416,.626,.123],[1,-152,4.9,20.7,.465,.661,.14],[2,-162,5.36,17,.525,.709,.149],[3.2,-174,5.02,14.7,.586,.71,.123]]],["tail",0,3.2,"car",[[0,-158,.7,8.74,.552,.654,.384],[1.55,-156,.33,8.98,.619,.622,.312],[3.2,-154,.1,9.32,.681,.59,.268]]]],[[50,2,3.2,"hub",[[0,-143,-.6,1.26,.605,.651,.924],[1.6,-139,-.7,1.215,.51,.645,.925],[3.2,-137,-.56,1.189,.426,.644,.921]]],[5017,0,4.4,"car",[[0,-86,5.2,18.3,.216,.582,.234],[1,-92,5.35,19,.293,.568,.212],[2,-95,5.1,21.5,.431,.557,.188],[3,-97,4.5,22.3,.593,.554,.168],[3.7,-94,4,23.1,.635,.56,.158],[4.4,-91,3.5,24.6,.629,.558,.152]]],[40083,0,4.4,"car",[[0,-67,10.7,26.3,.452,.77,.122],[1.5,-63,11.2,37.5,.47,.68,.091],[3,-61,11.4,54,.48,.568,.069],[4.4,-59,11.75,71,.485,.5,.051]]],["wide",0,3.2,"car",[[0,-151,10.4,48,.317,.697,.062],[1.6,-150,9.28,51.9,.391,.61,.055],[3.2,-149,8.18,57.5,.464,.561,.05]]]],[[63,.2,3.2,"lamp",[[0,118,7.5,1.95,.505,.751,.165],[1.6,113,6.4,1.92,.694,.793,.167],[3.2,107,5.8,1.83,.946,.836,.18]]],[40089,3,5.6,"car",[[0,177,8.5,39,.557,.588,.055],[1.5,176,9.5,36,.548,.573,.06],[3.5,175,9.65,33,.517,.57,.064],[5.6,171,10.22,30,.456,.59,.081]]],[52427,.48,3.2,"car",[[0,-169,1.97,13,.089,.527,.202],[.56,-171,1.6,17.5,.15,.506,.161],[1.28,-173,1.52,21.4,.23,.48,.123],[2.04,-174,1.5,26.9,.258,.452,.099],[2.58,-175,1.48,30,.265,.443,.09],[3.2,-177,1.47,34.2,.249,.427,.077]]],["flank",0,3.2,"shoulder",[[0,43,-4.6,3.57,.185,.29,.183],[1.6,46,-5,3.68,.28,.294,.166],[3.2,49,-5.37,3.85,.387,.303,.152]]]]];function _t(a,e,d){let o=Ne[e],l=0;for(;l<o.length-1&&a+1e-7>=o[l][2];)a-=o[l][2],l++;let[i,f,s,r,h]=o[l],[t,c,m,n,x,v,y=0]=d(a,h);return{i:l,src:i,at:f+a,anchor:r,az:t,pitch:c,dist:m,x:n,y:x,width:v,roll:y}}var Ve=Math.PI/180,Xt={hub:[-1.3914,-.905,.3361,.6722],lamp:[-2.075,.819,.873,.072],shoulder:[.728,.945,1.036,.214],car:[0,0,.715,1]};function st(a,e,d){let{az:o,pitch:l,dist:i,x:f,y:s,width:r,roll:h,anchor:t}=e,[c,m,n,x]=Xt[t],v=Ve*l,y=i*Math.cos(v),u=o*Ve;a.near=Math.max(.055,Math.min(8,i*.042)),a.position.set(c+y*Math.cos(u),m+y*Math.sin(u),n+i*Math.sin(v)),a.up.set(0,0,1),a.lookAt(c,m,n),a.rotateZ(h*Ve),a.updateMatrixWorld(!0);let w=1e6,b=-1e6,M=-1e6,T=1e6,p=a.matrixWorldInverse.elements;if(t==="car")for(let q of d){let j=-1/(q.x*p[2]+q.y*p[6]+q.z*p[10]+p[14]),Z=(q.x*p[0]+q.y*p[4]+q.z*p[8]+p[12])*j,C=(q.x*p[1]+q.y*p[5]+q.z*p[9]+p[13])*j;w=Math.min(w,Z),M=Math.max(M,Z),b=Math.max(b,C),T=Math.min(T,C)}else w=M=b=T=0;let S=Math.min(a.aspect,16/9),z=t==="car"?(M-w)/r/2/S:x/(2*r*i);a.fov=2*Math.atan(z)/Ve,a.updateProjectionMatrix();let P=a.projectionMatrix.elements;P[8]=1-2*f+(M+w)/2*P[0],P[9]=2*s-1+(b+T)/2*P[5],a.projectionMatrixInverse.copy(a.projectionMatrix).invert(),e.fov=a.fov}var Zt="C3-3 C2-2 C2-4 C2-3 C1-3 C1-4 C1-2 C3-4 C3-2".split(" "),Oe=0,We=Zt.map(a=>{let e=Number(a[1])-1,d=Number(a[3])-1,o=Ne[e].slice(0,d).reduce((f,s)=>f+s[2],0),l=Math.round(Ne[e][d][2]*25),i=Oe;return Oe+=l/2,{id:a,v:e,i:d,offset:o,start:i/25,end:Oe/25,frames:l}});function Ht(a,e){let d=Math.max(0,We.findLastIndex(i=>a+1e-7>=i.start)),o=We[d],l=_t(o.offset+Math.max(0,Math.min(a-o.start,o.end-o.start-1e-5))*2,o.v,e);return o.id==="C3-3"&&(l.x=.252+.052*(1-(1-Math.min(1,a/o.end))**2)),o.id==="C2-2"&&(l.y+=.056),{...l,i:d,clip:o.id}}var Yt=[[3.89,192,43,3.25,22,.194,.228,.911,.05,0,0],[4.6,192,44,3.52,22.3,.192,.18,.9,.023,.002,0],[5.57,192,46,4.42,24.5,.18,.091,.82,-.016,.006,0],[6.66,192,47,6.84,27.5,.24,.05,.76,-.115,.014,0],[8,192,47,12.6,30.8,.38,0,.7,-.246,.02,0]],Nt=`
varying vec3 slopeNormal;
uniform sampler2D castMap;
float canopyShade(vec2 p){
 vec3 mask=texture2D(castMap,(p*3.+vec2(-550.,385.))/vec2(2048.,1024.)).rgb;
 return edition<.5?mask.r:edition<1.5?mask.g:mask.b;
}
vec3 flowerland(vec2 p,float d,float range,float grit,float gravel,float tarnish,float drift){
   // Sinuous, unequal fields conform to the fold of the ridge. Tufts remain
   // under half a metre, the cloud and shadow shapes are hundreds of metres.
   float b=1.-step(.5,abs(edition-1.)),c=step(1.5,edition);
   float distanceFade=smoothstep(60.,240.,range);
   float valley=stone(.012*p+vec2(41.,21.));
   float bend=p.y+8.6*sin(.025*p.x+.012*p.y)+3.1*sin(.009*p.x-.05*p.y)+.9*roadP.z;
   float bed=bend+9.*valley;
   float brush=stone(vec2(.038*p.x,.29*bend));
   float gust=sin(.087*p.x+.27*bend+valley*7.+seconds*1.81);
   float blade=stone(vec2(.11*p.x,.98*bend+gust*.39+brush));
   float locks=stone(vec2(.63*p.x,2.28*bed+blade*.45));
   float silk=texture2D(roadGrains,p*vec2(.0021,.0082)+.002*brush).r;
   float grain=1.+(.24*(brush-.5)+.18*(blade-.5)+.27*(locks-.5)+.39*(silk-.5)+.68*grit+.064*gust)*(1.-.74*distanceFade);
   float direction=.054*p.y+.018*p.x+.69*sin(.021*p.x+.86)+.007*bed;
   float zone=.42+.18*sin(direction)+.21*cos(direction*.47)+.27*(valley-.35);
   vec3 lo=mix(vec3(.016,.107,.014),vec3(.011,.136,.031),c);
   vec3 hi=mix(vec3(.24,.436,.022),vec3(.24,.392,.016),c);
   vec3 lawn=mix(lo,hi,smoothstep(.14,.94,zone+.08*brush));
   // Deliberate, softly edged banks of buttercups; reserve the dark green
   // between them. Border thickness varies with the footprint of a pixel.
   float gate=.044*bed-.006*p.x+.62*sin(.012*p.x)+.12*valley;
   float parcel=sin(gate*1.6)+.29*sin(.014*p.x-.043*p.y);
   float gold=smoothstep(.68,.77,parcel+.052*brush+.047*blade);
   gold*=smoothstep(8.,24.,d);
   float swale=1.-smoothstep(.09,.16,abs(.11*bed+.52*sin(.028*p.x)-4.02));
   float ripples=sin(6.283*bed*.67+.02*p.x);
   float fine=1.-smoothstep(.06,.42,fwidth(bed));
   float fur=textureLod(roadGrains,vec2(p.x*.0032,.0201*bend+.00113*gust),clamp(log2(.18+3.7*length(fwidth(p))),0.,4.)).a;
   float sinuous=sin(bend*3.43+.018*p.x+valley*2.1);
   float silkLight=.58*(fur-.5)+.19*(brush-.5)+.16*(locks-.5);
   lawn*=1.+fine*(.056*ripples+.042*sinuous)+silkLight*(1.-.52*distanceFade);
   if(b>.5){
     lawn*=vec3(.81,.97,.98);
     lawn=mix(lawn,mix(vec3(.56,.392,.009),vec3(.96,.764,.019),.17+.74*valley),gold);
   }else if(c>.5){
     lawn=mix(lawn,vec3(.65,.53,.014),.73*gold*smoothstep(52.,85.,d));
   }else lawn+=vec3(.025,.023,.002)*swale*brush;
   float margin=1.-smoothstep(5.,21.,d);
   float pos=stone(p*vec2(.18,.43)+.84*blade);
   float bank=smoothstep(.44,.69,.56*pos+.37*brush+.21*valley)*margin;
   float pollen=textureLod(roadGrains,p*.014,clamp(log2(.01+3.*length(fwidth(p))),0.,4.)).g;
   float wild=clamp(.07*(silk-.5)+.43*smoothstep(.789,.97,pollen+.12*locks)+.034,.006,.51);
   vec3 petal=b>.5?mix(vec3(.56,.49,.95),vec3(1.21,.29,.035),smoothstep(.34,.66,pos)):c>.5?vec3(1.18,.54,.008):vec3(1.17,1.05,.72);
   lawn=mix(lawn,petal,bank*wild*smoothstep(9.,33.,range));
   vec3 n=normalize(slopeNormal);
   float sunlit=smoothstep(-.105,.394+.14*b,dot(n,sun)+.041*(locks-.5));
   float horizon=sin(.018*p.x-.045*p.y+.25*roadP.z+edition);
   float bounce=smoothstep(.025,.205,roadP.z/max(1.,d));
   float gleam=smoothstep(.36,.83,.55*bounce+.28*horizon+.41*valley);
   vec3 grass=lawn*grain*(.61+.41*sunlit+.17*gleam);
   grass+=vec3(.127,.116,.018)*gleam*sunlit*(1.-.67*b);
   grass*=mix(vec3(.23,.49,.71),vec3(1.15,1.07,.89),sunlit);
   grass=mix(grass,grass*vec3(1.24,1.04,.72)+vec3(.032,.017,.005),c*sunlit);
   float wooded=c*smoothstep(88.,153.,d+9.*valley+28.*brush);
   grass=mix(grass,vec3(.006,.068,.091)*(.36+.78*sunlit+.81*valley+.38*locks+.4*fur),wooded);
   return mix(vec3(.046,.074,.019)*(.68+.52*gravel),grass,smoothstep(.0,.61,d+.28*(locks-.5)));
}

`;function Ot(a,e,d){let o=2*Math.PI,l=(h,t,c)=>d.push(h,t,c);function i(h,t,c,m,n){return e(.073+t*Math.cos(h),t*Math.sin(h),c,m,n)}if(a===3){for(let h=0;h<30;h++){let t=h/30,c=h*2.39996,m=.077-.043*t,n=.641+.38*t,x=i(c,.004,n-.034,1,.48+t*.65);i(c-.67,m*.94,n-.009,1,.77+t*.49),i(c,m,n+.019,1,1.06+t*.63),i(c+.67,m*.94,n-.009,1,.94+t*.5),i(c,.01,n+.05,1,.91+t*.86),l(x,x+1,x+2),l(x,x+2,x+3),l(x+1,x+4,x+2),l(x+2,x+4,x+3)}return}let f=a===0?12:5,s=a===0?.098:.111,r=i(0,0,1.042,2,1.08);for(let h=0;h<f;h++){let t=o*h/f,c=3.45/f,m=(x,v,y,u)=>i(t+x*c,v*s,1+y+.49*v*s*Math.cos(t+x*c),1,u),n=i(t-c,.026,1.024,2,.75);i(t+c,.026,1.024,2,1.25),l(r,n,n+1),n=m(0,.084,.012,.45),a===0?(m(-1.2,.62,.02,.73),m(-.49,1,.013+.011*Math.sin(h),1.15),m(.53,1,.025,1.25),m(1.2,.62,.023,.91)):(m(-1.2,.73,.064,.74),m(-.76,1,.093,.96),m(.64,.96,.12,1.39),m(1.13,.68,.062,.87)),l(n,n+1,n+2),l(n,n+2,n+3),l(n,n+3,n+4)}}var Me=20.52+8/3,le=Me+8,_e=Math.PI/180,ce=(a,e,d)=>{let o=Math.max(0,Math.min(1,(d-a)/(e-a)));return o*o*(3-2*o)};function Xe(a,e){let d=e.length-1;if(a<=e[0][0])return e[0].slice(1);if(a>=e[d][0])return e[d].slice(1);let o=e.findLastIndex(t=>a>=t[0]),l=e[o],i=e[o+1],f=e[Math.max(o-1,0)],s=e[Math.min(d,o+2)],r=i[0]-l[0],h=(a-l[0])/r;return l.map((t,c)=>{let m=(i[c]-t)/r,n=(y,u)=>y*u>0?2*y*u/(y+u):0,x=o===0?m:n(m,(t-f[c])/(l[0]-f[0])),v=o===d-1?m:n(m,(s[c]-i[c])/(s[0]-i[0]));return t+(i[c]-t)*h*h*(3-2*h)+r*h*(1-h)*(x*(1-h)-v*h)}).slice(1)}var Se=[8,143,9,8.3,26,0,0,.68,-.035,.032,0],nt=[[19.98-Me,7,5,6.09,26,1.12,0,.68,0,0,0],[20.78-Me,51,37,7.4,33,.14,0,.72,0,.012,0]],ft=[...nt,[-1.2,134,66,6.94,34,-.14,0,.75,0,.02,0]],Ut=[[Se,[8.7,130,8,7.86,25,-.33,0,.66,-.01,.032,0],[10.16,97,3.2,7.5,25,-.17,0,.64,.035,.047,0],[12.02,76,1.35,7.6,25,.08,0,.685,.022,.04,0]],[Se,[8.68,130,18,9.57,30,.36,0,.55,-.045,.013,0],[10.19,119,41,18.78,37,1.28,.1,.4,-.091,-.021,-2],[12.02,126,48,29,39,2.3,.23,.34,-.128,-.018,0]],[Se,[8.88,151,6,7.77,24,-.26,0,.655,-.074,.023,0],[10.46,147,3.2,7.81,24,-.31,0,.65,-.085,.026,0],[12.02,133,2.9,9.32,25,-.26,0,.67,-.098,.011,0]]],ct=[[[...ft,[-.23,167,71,5.94,31,-.18,0,.84,0,.024,0],[.74,178,74,4.64,27,-.12,.024,.88,0,.022,0],[2.52,187,70,3.93,21.8,.014,.24,.994,.015,.012,-2],[3.6,191,64,3.71,20.8,.06,.259,1,.019,.006,-2.4],[4.55,185,57,3.87,24,.185,.143,.903,.01,0,-1.1],[5.55,172,47,4.07,26.2,.211,-.037,.849,0,0,0],[6.45,160,40,4.94,28,.082,-.016,.81,0,.01,0],[7.54,145,12,7.93,26.2,0,0,.686,-.032,.031,0],Se]],[[...ft,[-.32,164,61,5.64,28,-.18,0,.86,0,.02,0],[.35,177,57,4.8,26,-.12,.044,.94,0,.01,0],[.89,185,54,4.36,24,-.085,.098,.979,0,.01,0]],[[.89,207,45,3.19,15.6,-.134,.059,1.071,0,0,-4.5],[1.66,214,47,3.13,16.6,-.055,.185,1.078,0,0,-4.8],[2.7,217,53,3.04,15.8,.045,.373,1.08,0,0,-3.6],[3.89,202,59,3.14,17.8,.068,.374,1.05,0,0,-1]],[[3.89,192,43,3.25,22,.194,.228,.911,.05,0,-1],[4.6,181,40,3.48,21.7,.267,.156,.889,.012,.02,0],[5.57,159,39,3.92,24.4,.265,-.13,.88,0,.017,1.4],[6.45,149,36,4.77,26.7,.031,-.084,.824,0,.018,0],[7.55,143.8,11.7,7.97,26.1,.015,0,.689,-.031,.031,0],Se]],[[...nt,[-1.26,99,66,7.48,30,-.014,0,.81,0,0,0],[-.16,119,84,6.87,26,-.123,.027,.87,0,0,-4],[1.23,145,87,5.33,22,-.068,.051,.941,0,0,-3],[2.77,172,85,4.17,22,.007,.172,.991,0,.018,0],[3.61,180,83,4.5,24,.074,.087,.961,0,.022,0],[4.53,180,78,5.53,26,.003,0,.833,0,.03,0],[5.71,180,70,5.79,27,-.08,0,.813,0,.035,0],[6.53,174,53,5.84,27,-.18,.012,.78,0,.035,0],[7.62,145,11.5,8.07,26,-.017,0,.689,-.031,.032,0],Se]]];function dt(a,e,d){let o=e>=le-1e-6?Ht(e-le,Xe):null,l=e-Me,i=ct[1],f=Math.max(0,i.findLastIndex(j=>j[0][0]<=l)),s=Xe(l,l>8?Ut[1]:i[f]);if(l>=3.89&&(s=Xe(l,Yt)),e<21.12){let j=Xe(l,ct[0][0]),Z=ce(20.53,21.12,e);s=s.map((C,g)=>j[g]+Z*(C-j[g]))}let[r,h,t,c,m,n,x,v,y,u]=s,w=ce(7,7.89,l),b={yaw:r*_e,pitch:h*_e,r:t,x:m,y:n,z:x,cx:v*(1-w*(1-Math.min(1,d/1.5))),cy:y,span:Math.tan(c*.5*_e)*Math.max(1,(1.7-.03*w)/d),bank:u*_e},M=ce(.55,2.62,l),T=.620103802991+8*Math.PI*.3361,p=18.5+7.5/(1+le-20.26)**2-9*.3361/.336,S=Math.max(0,1+(Math.min(le,e)-le)*p/(2*T)),z=Math.min(le,e),P=Math.max(0,z-20.26),q=26*(z-18.52)-7.5*P*P/(1+P)-T*S*S+Math.max(e-le,0)*9*.3361/.336;return{v:1,t:e,r:l,q:b,edit:1,segment:o?10+o.i:f,action:o,blend:ce(19.98,20.27,e),cut:ce(-1.44,-.23,l)*(1-ce(6.29,7.5,l)),focus:M,w:ce(-.17,.52,l)*(1-ce(3.29,4.38,l)),strip:ce(3.76,6.15,l),dim:1-ce(6.54,7.61,l),x:l>=.89?q+1.6*18*.3361/.336+(e>=le?(e-le)*9*.3361/.336:T*(S*S-ce(-3.1,0,e-le))):q}}import*as De from"../vendor.mjs?v=trailsB50cc88";function $t(){let a=4096/(2*Math.PI),e=4095,d=new Float32Array(4096*384),o=new Float32Array(4096*384),l=new Uint8Array(4096*384*4),i=21311,f=()=>(i=i*16807%2147483647)/2147483647,s=m=>Math.max(0,Math.min(m,1));function r(m,n,x,v,y,u,w){for(let b=Math.max(0,Math.ceil(n-v));b<=Math.min(383,n+v);b++){let M=1-((b-n)/v)**2;if(M<=0)continue;let T=Math.sqrt(M)*x;for(let p=Math.ceil(m-T);p<=m+T;p++){let S=(p&e)+b*4096,z=Math.max(0,M-((p-m)/x)**2),P=u*Math.sqrt(z);d[S]=Math.max(d[S],(y+P)*Math.min(1,z*5)),o[S]+=P*z*w}}}function h(m,n,x,v){let y=m*a,u=n*a,w=a*x,b=a*v,M=Math.ceil(w/b*4)+6,T=f()*.77-.39;r(y,u+.13*b,w*.88,b*.2,0,b*.64,.65);for(let p=0;p<M;p++){let S=2*p/(M-1)-1+(f()-.5)/M,z=.19+.82*Math.exp(-((S-T)**2)*3.75),P=b*z*(.46+.56*f()),q=y+S*w*.89,j=u+P*.53,Z=Math.min(w*.49,(.24+.78*f())*P),C=P*.52,g=(f()-.35)*b*.6;r(q,j,Z,C,g,P*.66,1);for(let R=0;R<18;R++){let I=f()*Math.PI*1.31-.43,E=.42+.57*f(),V=q+Math.cos(I)*E*Z,X=j+Math.sin(I)*E*C,G=P*(.075+.23*f()),J=g+(1-E)*P*.78;r(V,X,G*1.18,G,J,G*1.32,.82);for(let k=0;k<7;k++){let A=f()*Math.PI*1.45-.7,D=G*(.19+.33*f());r(V+G*Math.cos(A)*1.05,X+G*Math.sin(A)*.91,D*1.35,D,J,D,.63)}}}}for(let m of[[-.29,.093,.194,.102],[-.52,.122,.063,.031],[.25,.077,.119,.05],[.68,.137,.236,.134],[1.07,.117,.076,.03],[1.34,.085,.125,.064],[1.95,.104,.247,.123],[2.25,.123,.09,.045],[2.68,.06,.189,.067],[3.19,.109,.339,.196],[3.55,.135,.12,.047],[3.81,.085,.13,.074],[4.36,.147,.222,.102],[4.83,.08,.208,.102],[5.35,.145,.294,.181],[5.56,.221,.084,.046]])h(...m);for(let m=0;m<46;m++)h(f()*6.283,.014+f()*.033,.026+.095*f(),.008+.031*f());function t(m,n,x,v){let y=0;for(let u=3;u<=81;u*=3){let w=d[(m+v*u&e)+4096*(n+(v?u+1>>1:u))]||0;y+=s(.56+.42*(x-w)/u)}return y/4}for(let m=0;m<o.length;m++){if(!o[m])continue;let n=m&e,x=m/4096|0,v=d[m],y=s(.18+v/180),u=1/(1+o[m]*.014);l[m*4]=Math.round(255*(1-Math.exp(-o[m]*.077)));for(let w=0;w<3;w++){let b=t(n,x,v,w-1)*.76+.13*y+.11*u;l[m*4+1+w]=Math.round(255*b)}}let c=new De.DataTexture(l,4096,384,De.RGBAFormat);return c.wrapS=De.RepeatWrapping,c.minFilter=De.LinearMipmapLinearFilter,c.magFilter=De.LinearFilter,c.generateMipmaps=!0,c.needsUpdate=!0,c}function Kt(){return{cumulusMap:{value:$t()}}}var ht=`
uniform sampler2D cumulusMap;
vec2 pastureWind(float time){
  return (time-35.)*vec2(-5.3,11.8);
}
vec2 meadowCloudUV(vec3 point,float time,vec3 lightDir,float style){
  vec2 at=point.xy+lightDir.xy*((285.-point.z)/max(.045,lightDir.z))-pastureWind(time);
  // Keep the exit back in sunlight. The warm pass crosses its densest
  // patch around the middle of the drive instead of under the first reveal.
  if(style>1.5)at+=vec2(-838.,158.);
  at.y+=style>1.5?50.:style>.5?-25.:0.;
  return at/vec2(2280.,1480.)+vec2(.17,.65)+vec2(.25,.08)*style;
}
float cloudCover(vec3 point,float time,vec3 lightDir,float style){
  vec2 uv=meadowCloudUV(point,time,lightDir,style);
  vec3 field=textureLod(weather,uv,3.4).rgb;
  float humidity=textureLod(weather,uv+(field.yz-.5)*.027,3.).r;
  return smoothstep(.31,.70,.31*field.r+.69*humidity+.042*style);
}
vec3 pastureSky(vec3 eye,vec3 direction,float time,vec3 sun,float style){
  float b=1.-step(.5,abs(style-1.)), c=step(1.5,style);
  float h=max(.0,direction.z), facing=max(0.,dot(direction,sun));
  vec3 horizon=mix(vec3(.627,.808,.94),vec3(1.15,.845,.516),c);
  vec3 mid=mix(vec3(.046,.247,.60),vec3(.046,.186,.544),b);
  mid=mix(mid,vec3(.065,.187,.335),c);
  vec3 blue=mix(mid,vec3(.019,.098,.226),smoothstep(.14,.82,h));
  vec3 sky=mix(blue,horizon,exp(-(16.-.6*c)*h));
  vec3 solar=mix(vec3(1.,.94,.83),vec3(1.,.68,.343),c);
  sky+=solar*(.032+.132*c)*pow(facing,9.);
  if(direction.z<=.001)return sky;
  // Project distant cirrus onto a high layer, with elongated wisps and
  // a slow wind shear. Its orientation is fixed to the world, not the lens.
  vec2 wind=pastureWind(time);
  vec2 upper=(direction.xy/(h+.053)+(eye.xy-wind*1.8)/5100.);
  upper=mat2(.79,.61,-.61,.79)*upper*vec2(.047,.204)+.14*style;
  vec3 current=textureLod(weather,upper,1.).rgb;
  float veil=textureLod(weather,upper+(current.gb-.5)*vec2(.106,.064),.59).g;
  float fibres=smoothstep(.43,.842,veil)*smoothstep(.28,.67,current.r);
  sky=mix(sky,mix(horizon,solar*1.16,.6),fibres*(.128+.132*b)*smoothstep(.064,.24,h));
  float coverage=0.;
  if(h<.61){
    // The cloud bank lies on a distant cylinder. Translate both eye and
    // wind in metres before computing the path through it for parallax.
    vec2 origin=(eye.xy-vec2(400.,0.)-wind)/3800.;
    vec2 dir=normalize(direction.xy);
    vec2 edge=normalize(dir+origin);
    float angle=atan(edge.y,edge.x)+2.8*b+3.73*c;
    float elev=h*(1.-dot(dir,origin))+(eye.z-1.)/3800.;
    elev/=.92+.176*b+.18*c;
    vec2 advect=vec2(angle*1.43239449,elev*1.36);
    vec3 swirl=textureLod(weather,advect,0.).rgb-.5;
    vec3 fine=textureLod(weather,advect*3.+vec2(time*.002,-time*.0017),0.).rgb-.5;
    vec2 wobble=(swirl.gb+.38*fine.rg)*vec2(.054,.039)*smoothstep(.012,.104,elev);
    vec2 uv=(vec2(angle,elev)+wobble)*vec2(.159154943,1.69765273);
    vec4 mass=textureLod(cumulusMap,uv,.71);
    float side=dot(sun.xy,vec2(-dir.y,dir.x));
    float key=mix(mass.b,mix(mass.g,mass.a,smoothstep(-.34,.34,side)),.63*abs(side));
    key+=.18*swirl.r+.129*fine.b;
    float scattering=.45+.55*smoothstep(.007,.141,h);
    coverage=mass.r*scattering*smoothstep(.005,.05,h);
    vec3 silver=mix(vec3(.291,.386,.584),vec3(.155,.211,.304),c);
    vec3 cream=mix(vec3(2.45,2.13,1.88),vec3(2.69,1.61,.82),c);
    vec3 vapour=mix(silver,cream,smoothstep(.36,1.01,key));
    vapour+=silver*(.29*swirl.r+.177*fine.b+.24*key);
    vapour+=solar*(1.-mass.r)*(.28+pow(facing,10.)*.89);
    sky=mix(sky,vapour,coverage);
  }
  // The translucent upper canopy and its ground shadows share a moving
  // world-space field. At grazing incidence use a wide filter footprint.
  float sunlight=1.;
  if(h>.078){
    vec2 uv=meadowCloudUV(eye,time,direction,style);
    float density=textureLod(weather,uv,3.8).r;
    float veilCover=smoothstep(.31,.70,density+.042*style)*smoothstep(.078,.36,h);
    sunlight-=.42*veilCover;
    sky=mix(sky,horizon,(.042+.029*c)*veilCover);
  }
  if(c>.5 && facing>.66){
    // Angular light shafts diverge from the sun through the drifting gaps.
    vec3 radial=direction-sun*facing;
    vec2 split=vec2(dot(radial.xy,vec2(-sun.y,sun.x)),radial.z);
    split*=inversesqrt(dot(split,split)+.00002);
    vec2 rayUV=meadowCloudUV(eye,time,sun,style)+split*.32;
    float shafts=smoothstep(.31,.73,textureLod(weather,rayUV,3.4).g);
    sky+=solar*(.012+.14*shafts)*smoothstep(.66,.98,facing)*(1.-.79*coverage);
  }
  float glow=.165*pow(facing,27.)+.71*pow(facing,188.)+2.55*pow(facing,2450.);
  sky+=sunlight*solar*(glow+9.*smoothstep(.99992,.99999,facing))*(1.-.88*coverage);
  return sky;
}`;import*as de from"../vendor.mjs?v=trailsB50cc88";var mt=Math.PI*2,Qt=`
attribute vec4 root;   // road x, y, height or diameter, orientation
attribute vec2 dye;    // local pigment, individual phase
attribute vec2 part;   // leaf, corolla, stamen, soft edge / light
uniform vec3 sun;
uniform float run,age,season,edition;
varying vec3 shade;
#ifdef AIR
varying float alpha;
#endif
mat2 rotor(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
  vec3 at=vec3(root.x-run,root.y,0.);
  float dist=0.;
  float size=root.z, a=root.w;
  float shore=abs(root.y-1.86)-4.13;
  if(root.y>0.&&age>12.58&&cameraPosition.x>1.9&&cameraPosition.y>3.)at.y-=4.04;
  vec3 v=position;
  // The wake arrives behind the bumper. It propagates from the road outwards.

  dist=length(at-cameraPosition);
  float left=-at.x-2.55-.69*max(0.,abs(root.y)-1.);
  float rise=smoothstep(.45,4.9,left);
  float wake=rise*(1.-smoothstep(5.,17.5,left));
  float side=sign(root.y);
  float phase=age*1.86+root.x*.42+root.y*.92;
  float swell=.57*sin(phase)+.26*sin(phase*1.72-root.y)+.17*sin(a+3.6*age);
  float backlit=max(0.,dot(-sun,(cameraPosition-at)/max(.02,dist)));
  float rim=backlit*backlit;rim*=rim;
  float light=part.y;
  float pigment=dye.x;
  #ifdef AIR
    // Alternate suspended petals with those lifted from the verge by the wake.
    // Scale the circle of confusion using lens distance, independent of shot ID.
    float lift=smoothstep(.23,.44,dye.y);
    float spin=a+age*(1.93+1.37*sin(3.*a))+.53*swell+rise*2.8;
    float curl=sin(.82*spin+a);
    at.x+=.62*swell-1.38*rise +.27*sin(.65*age+a);
    at.y+=.32*curl+.17*swell+side*wake*.71;
    at.z=.46+.22*swell+.14*curl+(.34+1.72*dye.y)*lift+.81*wake;
    at.z=max(.17,at.z);
    vec3 ray=at-cameraPosition;
    dist=length(ray);
    // Keep foreground bokeh clear of the car. A smooth projected ellipsoid
    // leaves the actual occlusion of distant petals to the depth buffer.
    vec3 view=(cameraPosition-vec3(.0,.0,.71))/vec3(2.49,1.07,.82);
    vec3 delta=ray/vec3(2.49,1.07,.82);
    float closest=max(1.,-dot(view,delta)/max(.0001,dot(delta,delta)));
    float safe=smoothstep(.91,1.26,length(view+delta*closest));
    float defocus=1.-smoothstep(1.93,5.02,dist);
    float air=season*mix(wake,lift,lift);
    float coverage=safe*air*smoothstep(.61,1.62,dist)*(1.-smoothstep(13.,22.,dist));
    if(coverage<.006){gl_Position=vec4(2.,2.,2.,1.);return;}
    // Cupped, scalloped perimeter with a separate translucent defocus skirt.
    float skirt=step(2.5,part.x);
    v.xy*=1.+(-.14+skirt*1.75)*defocus*defocus;
    v.xz=rotor(spin)*v.xz;
    v.yz=rotor(.59+1.35*curl)*v.yz;
    v.xy=rotor(.51*spin)*v.xy;
    alpha=coverage*(1.-skirt)*(.97-.45*defocus);
    light*=.79+.36*abs(cos(spin))+.19*rim;
    vec3 ivory=vec3(1.21,.94,.62);
    shade=mix(ivory,mix(vec3(1.34,.72,.60),vec3(1.23,.23,.27),dye.y),smoothstep(.08,.33,pigment))*light;
    shade=light*(edition<.5?mix(ivory,vec3(1.42,1.23,1.11),pigment):
         edition<1.5?mix(vec3(1.23,.26,.06),vec3(1.22,.83,.58),pigment):
         mix(vec3(1.4,.50,.035),vec3(1.4,.19,.01),pigment));
  #else
    // Submerge each stem beneath the salt swale. Distant turf is shaded
    // directly on the road mesh so the silhouette pass can fall off early.
    at.z=-.014-.116*smoothstep(.0,.7,shore)+.22*smoothstep(.3,36.,shore);
    size*=season*smoothstep(-.05,.54,shore)*smoothstep(.72,1.69,dist);
    #ifdef BLOSSOM
      size*=1.-smoothstep(22.,38.,dist);
    #else
      size*=1.-smoothstep(13.,24.,dist);
    #endif
    if(size<.012){gl_Position=vec4(2.,2.,2.,1.);return;}
    v.xy=rotor(a)*v.xy;
    float h=max(.0,v.z);
    vec2 bend=vec2(-.23+.17*swell,.064*sin(phase+a));
    bend+=vec2(-.18,.39*side)*wake*(1.-smoothstep(.3,8.,shore));
    v.xy+=bend*h*h;
    v.z-=.39*dot(bend,bend)*h*h;
    light*=.82+.12*swell+.16*dye.y+.10*cos(a)+.39*rim;
    vec3 green=mix(vec3(.012,.078,.018),vec3(.118,.344,.042),dye.y);
    green=mix(green,vec3(.388,.477,.069),smoothstep(.86,1.,dye.y)*.55);
    vec3 cream=mix(vec3(1.02,.55,.073),vec3(1.19,1.02,.73),smoothstep(.09,.25,pigment));
    vec3 pink=mix(vec3(1.23,.675,.653),vec3(1.04,.173,.236),smoothstep(.54,1.,pigment));
    vec3 bloom=mix(cream,pink,smoothstep(.38,.52,pigment));
    green*=edition<.5?vec3(.96,1.1,.97):edition<1.5?vec3(.95,1.06,.81):vec3(1.15,.99,.82);
    bloom=edition<.5?mix(vec3(1.19,.58,.044),vec3(1.49,1.38,1.22),smoothstep(.06,.23,pigment)):
     edition<1.5?mix(vec3(.075,.035,.36),vec3(.52,.44,1.13),.61*pigment+.37*smoothstep(.62,1.,h)):
     mix(vec3(1.15,.097,.001),vec3(1.59,.607,.01),pigment);
    if(edition>.5&&edition<1.5)bloom=pigment>.66?vec3(1.11,.065,.009):pigment>.4?vec3(1.12,.96,.66):bloom;
    if(edition>.5&&edition<1.5)bloom*=.78+.57*h;
    if(edition>1.5)bloom*=1.+.57*backlit;
    shade=(part.x<.5?green:(part.x<1.5?bloom:vec3(.91,.351,.016)))*light;
    shade=mix(shade,vec3(.48,.548,.619),.13*smoothstep(12.,37.,dist));
  #endif
  shade*=mix(vec3(1.),daylightThroughClouds(cloudCover(at+vec3(run,0.,0.),age+30.6,sun,edition)),season);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(at+size*v,1.);
}`,Jt=`
varying vec3 shade;
#ifdef AIR
varying float alpha;
#endif
void main(){
  #ifdef AIR
    gl_FragColor=vec4(shade,alpha);
  #else
    gl_FragColor=vec4(shade,1.);
  #endif
}`;function e1(a,e=0){let d=[],o=[],l=[];function i(s,r,h,t,c){return d.push(s,r,h),o.push(t,c),d.length/3-1}function f(s,r,h,t){let c=Math.cos(s),m=Math.sin(s),n=(v,y,u,w)=>i(c*v-m*y,m*v+c*y,u,0,w),x=n(0,-h,-.19,.14);n(0,h,-.19,.27),n(.31*t,-.63*h,r*.57,.76),n(.31*t,.54*h,r*.57,.93),n(t,0,r,1.41),l.push(x,x+1,x+2,x+2,x+1,x+3,x+2,x+3,x+4)}if(a==="grass")for(let s=0;s<5;s++)f(2.39*s,[.74,1,.55,.91,.65][s],.032+.005*(s%3),.18+.075*s);else if(a==="flower")f(0,1.017,.007,.073),f(1.8,.63,.029,.21),f(4.42,.47,.039,.33),Ot(e,i,l);else{i(0,0,-.075,1,.69);for(let s=0;s<2;s++)for(let r=0;r<14;r++){let h=r*mt/14,t=.52*Math.cos(h),c=.38*Math.sin(h)*(.9+.61*t),m=.43*Math.abs(c)+.16*t+.14*t*t-.075*Math.exp(-19*c*c)*Math.max(t,0);i(t,c,m,s?3:1,1.06+.31*t-.21*c);let n=r+1,x=(r+1)%14+1;s?l.push(n,n+14,x,x,n+14,x+14):l.push(0,n,x)}}return{points:new de.Float32BufferAttribute(d,3),parts:new de.Float32BufferAttribute(o,2),index:new de.Uint16BufferAttribute(l,1)}}function t1(a,e){let d=new de.Group;d.name="Comfort · salt meadow",d.visible=!1,a.add(d);let o={...e,weather:e.weather,edition:e.edition,sun:e.sun,season:{value:0},age:{value:0},run:{value:0}},l=[],i=16933,f=()=>(i=i*16807%2147483647)/2147483647;for(let s of["grass","flower0","flower1","flower2","petal"]){let r=s.replace(/[0-9]/,""),h=r==="petal",t=r==="flower",c=t?+s.at(-1):-1,m=e1(r,c),n=new de.ShaderMaterial({vertexShader:it+ht+Qt,fragmentShader:Jt,uniforms:o,side:de.DoubleSide,transparent:h,depthWrite:!h,forceSinglePass:!0,defines:h?{AIR:1}:t?{BLOSSOM:1}:{}});for(let x=144;x<672;x+=12){let v=[],y=[],u=(M,T,p,S)=>{v.push(M,T,p,f()*mt),y.push(S,f())};if(h)for(let M=0;M<53;M++){let T=f()>.5?1:-1;u(x+12*f(),T*(1.36+f()*4.82),.048+.092*f()**2,f())}else for(let M of[-1,1])for(let T=0;T<(t?42:428);T++){let p=x+12*f(),S=.39+(t?11:8)*f()**1.77,z=1.86+M*(4.13+S);if(Math.sin(p*.151+z*.88)+.62*Math.sin(z*2.3-p*.29)<-.49&&f()<(t?.79:.49))continue;let P=t?c===1?.37+.166*f():.35+.242*f():.185+.209*f(),q=f()*.73+.27*(.5+.5*Math.sin(.21*p-1.38*z)),j=t?c===1?6+f()*10:c===2?4+f()*7:4+f()*8:5+f()*4;for(let Z=0;Z<j;Z++){let C=Math.max(.08,S+(f()-.5)*(t?.93:1.34));u(p+(f()-.5)*(t?2.79:1.92),1.86+M*(4.13+C),P*(.72+.48*f()),.85*q+.15*f())}}let w=new de.InstancedBufferGeometry;w.setAttribute("position",m.points),w.setAttribute("part",m.parts),w.setIndex(m.index),w.setAttribute("root",new de.InstancedBufferAttribute(new Float32Array(v),4)),w.setAttribute("dye",new de.InstancedBufferAttribute(new Float32Array(y),2)),w.instanceCount=v.length/4;let b=new de.Mesh(w,n);b.name="Verge · "+r+" "+x,b.frustumCulled=!1,d.add(b),l.push({style:c,mesh:b,centre:x+6,radius:t?38:h?26:24})}}return s=>{let r=e.green?.value??de.MathUtils.smoothstep(s.t,30.6,33.5);if(d.visible=r>0,o.season.value=r,o.age.value=s.t-30.6,o.run.value=s.x,!d.visible)return;let h=e.eyeAt.value;for(let{mesh:t,centre:c,radius:m,style:n}of l){let x=Math.max(0,Math.abs(c-s.x-h.x)-8);t.visible=(n<0||n===e.edition.value)&&x*x+h.z*h.z<m*m}}}function a1(a,e,d,o,l){let i,f,s,r=0,h=0,t=0,c=1,m=a.times.concat([{id:"canopy",start:513,end:o*25},{id:"focus",start:o*25,end:(o+3.81)*25},{id:"light",start:(o+3.81)*25,end:l*25}],We.map(({id:y,start:u,end:w})=>({id:y,start:(l+u)*25,end:(l+w)*25})));async function n(){if(!f){let y=document.createElement("canvas");i=document.createElement("div"),i.id="first-light",i.style.cssText="position:fixed;inset:0;z-index:1;pointer-events:none;background:#020306;display:none;place-items:center",y.style.cssText="position:relative;display:block;inset:auto;transform:none",i.append(y),document.body.append(i),f=e(y).then(u=>s=u).catch(u=>{throw i.remove(),f=null,u})}await f}function x(y,u,w,b){let M=y.createBufferSource(),T=y.createGain();M.buffer=w,M.connect(T).connect(y.destination);let p=y.currentTime;T.gain.setValueAtTime(0,p),T.gain.linearRampToValueAtTime(b?0:1,p+.018),M.start(p,u),M.onended=()=>{M.disconnect(),T.disconnect()};let S=P=>T.gain.cancelAndHoldAtTime?T.gain.cancelAndHoldAtTime(P):T.gain.cancelScheduledValues(P),z=!1;return{time:()=>u+y.currentTime-p,mute(P){S(y.currentTime),T.gain.setTargetAtTime(P?0:1,y.currentTime,.01)},stop(){if(z)return;z=!0;let P=y.currentTime;S(P),T.gain.setTargetAtTime(0,P,.007),M.stop(P+.045)}}}function v(y,u,w,b){i.style.display!=="grid"&&(i.style.display="grid");let M=performance.now();if(y>=r&&y-r<.17&&M-h<1700){if(++t>=24){let P=(M-h)/t;c=P>40?Math.max(.52,c*.8):P<22?Math.min(1,c*1.12):c,h=M,t=0}}else h=M,t=0;r=y;let T=i.clientWidth/Math.max(1,i.clientHeight)||16/9,p=Math.min(1440,innerWidth*Math.min(devicePixelRatio,1.5)),S=w||Math.round(Math.max(512,p*c)/32)*32,z=Math.round(S/T);return{...s.render(y,2,S,z,0,b),version:u,width:S,height:z}}globalThis.firstLight={prepare:n,paint:y=>s.paint(y),show:v,hide(){i&&(i.style.display="none")},audio:x,anchor:y=>s.anchor(y),cuts:m,duration:l+We.at(-1).end}}import*as xe from"../vendor.mjs?v=trailsB50cc88";var Ue=`
${it}
${ht}
uniform float variant,track,seconds,green,edition;
uniform vec3 sun;
uniform sampler2D panorama,openLand;
vec3 daylightTint(){
 return variant<.5 ? vec3(1.,.673,.362) : variant<1.5? vec3(.97,.95,1.) : vec3(1.,.48,.274);
}
vec3 landscape(vec3 d){
 if(green>.999)return pastureSky(cameraPosition+vec3(track,0.,0.),d,seconds,sun,edition);
 float a=atan(d.x*sun.y-d.y*sun.x,dot(d.xy,sun.xy))/6.28318531;
 float h=asin(clamp(d.z,-1.,1.));
 float floorV=variant<.5?.222:variant<1.5?.232:.23;
 float y=floorV+h*.56;
 float motion=smoothstep(.215,.47,d.z);
 float spin=(variant<.5?.00284:variant<1.5?-.00034:.00037)+a+.00047*seconds*motion;
 float shift=variant<.5?.152:variant<1.5?-.155:.147;
 float azimuth=fract(.5+spin+shift*smoothstep(.103,.34,abs(a)))-.5;
 float x=.5+.959*azimuth;
 y+=.0022*motion*sin(2.7+seconds*.2+a*12.);
 vec3 plate=textureLod(panorama,vec2(x,clamp(y,.005,.986)),.04).rgb;
 if(abs(azimuth)>.48){
    vec3 other=textureLod(panorama,vec2(x-.959*sign(azimuth),clamp(y,.005,.986)),.06).rgb;
    float f=.5*smoothstep(.48,.5,abs(azimuth));
    vec3 lap=min(plate,other);
    plate=mix(mix(plate,other,f),lap,2.*f*(1.-smoothstep(floorV+.035,floorV+.24,y))*.73);
 }
 vec3 zenith=variant<.5?vec3(.022,.085,.139):variant<1.5?vec3(.016,.084,.194):vec3(.05,.065,.145);
 plate=mix(plate,zenith,smoothstep(.841,1.033,y));
 // Keep the full driving corridor open. The side mountains do not
 // participate in the sky, haze or reflections inside this azimuth.
 if(d.x>.43 && h<.61){
    float turn=atan(-d.y,d.x);
    float clear=1.-smoothstep(.59,1.05,abs(turn));
    float base=variant<.5?.6977:variant<1.5?.3692:.0413;
    float u0=.5+.444*turn+.00049*seconds*smoothstep(.04,.27,h);
    float v0=base+clamp(h*.462,-.019,.277);
    vec3 open=textureLod(openLand,vec2(u0,v0),0.).rgb;
    vec3 haze=variant<.5?vec3(.794,.382,.193):variant<1.5?vec3(.48,.62,.79):vec3(.67,.291,.244);
    open=mix(open,haze,.28*exp(-abs(h)*30.));
    plate=mix(plate,open,clear*(1.-smoothstep(.352,.587,h)));
 }
 // Widen the existing low horizon upon leaving the cutaway. Carry the
 // open sky into window reflections, without rotating with the camera.
 float release=smoothstep(27.45,30.86,seconds);
 if(release>.0 && h<.63){
   float u=.5-.451*d.y+.00049*seconds*smoothstep(.04,.27,h);
   vec3 plain=textureLod(openLand,vec2(u,.3692+clamp(h*.462,-.019,.277)),0.).rgb;
   plain=mix(plain,vec3(.48,.62,.79),.28*exp(-abs(h)*30.));
   plate=mix(plate,plain,release*(1.-smoothstep(.30,.61,h)));
 }
 float radiant=max(0.,dot(d,sun));
 // Cool cirrus over the neutral salt plain. Keep structure in bright skies.
 vec3 vault=mix(vec3(.731,.693,.68),vec3(.08,.249,.483),1.-exp(-max(h,0.)*6.05));
 float cloud=dot(plate,vec3(.3,.58,.12));
 vec3 cirrus=mix(vault,vec3(.866,.80,.755),.47*smoothstep(.35,.97,cloud)*smoothstep(.035,.27,h));
 plate=mix(plate,mix(cirrus,plate*vec3(.72,.69,.68),.40),green*.915);
 vec3 hdr=plate*(1.05+1.1*plate*plate);
 hdr+=daylightTint()*(.075*pow(radiant,11.)+.56*pow(radiant,305.)+3.3*pow(radiant,3040.)+8.*smoothstep(.99993,.999988,radiant));
 // Seen from above, rays below the horizon must converge to the same
 // neutral haze as the distant end of the road. Never show atlas edges.
 vec3 sky=mix(hdr,vec3(.726,.735,.797),green*(1.-smoothstep(.008,.044,h)));
 if(green>.0001)sky=mix(sky,driftingSky(sky,cameraPosition+vec3(track,0.,0.),d,seconds,sun),green);
 vec3 tinting=edition<.5?vec3(.88,1.,1.09):edition<1.5?vec3(.85,.94,1.1):vec3(1.11,.976,.85);
 sky*=mix(vec3(1.),tinting,green);
 sky+=green*exp(-h*h*82.)*(edition>1.5?vec3(.38,.177,.073):vec3(.019,.033,.04));
 if(green>.0001)sky=mix(sky,pastureSky(cameraPosition+vec3(track,0.,0.),d,seconds,sun,edition),green);
 return sky;
}
`;function o1(a,e){let d=new xe.Mesh(new xe.SphereGeometry(760,48,32),new xe.ShaderMaterial({side:xe.BackSide,depthWrite:!1,uniforms:e,vertexShader:"varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*dir,1.);gl_Position.z=gl_Position.w;}",fragmentShader:Ue+"varying vec3 dir; void main(){gl_FragColor=vec4(landscape(normalize(dir)),1.);}"}));d.frustumCulled=!1,d.renderOrder=85,a.add(d)}var xt=`
attribute vec2 bakedAccess;
varying vec2 accessV,uvV;
varying vec3 N,P;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 P=wp.xyz;N=mat3(modelMatrix)*normal;
 accessV=bakedAccess;uvV=uv;
 gl_Position=projectionMatrix*viewMatrix*wp;
}`,pt=Ue+`
uniform vec3 tint;
uniform float led,cut,inspect; uniform vec3 bodyColor;
uniform sampler2D tread;
varying vec2 accessV,uvV;
varying vec3 N,P;
float lob(float x,float w){return exp(-abs(x)*w);}
vec3 reflectionField(vec3 r){
 vec3 e=landscape(r);
 float up=smoothstep(-.104,.047,r.z);
 vec3 g=variant<.5?vec3(.205,.111,.052):variant<1.5?vec3(.148,.22,.304):vec3(.195,.075,.045);
 float dist=max(-.025-r.z,.028);
 vec2 ground=P.xy+P.z*r.xy/dist;
 float stripe=1.-smoothstep(.016,.115,min(abs(ground.y+1.783),abs(ground.y-5.503)));
 float rockshade=.91+.096*sin(ground.x*.47+track*.47)+.06*sin(ground.x*.19+track*.19);
 vec3 foot=mix(vec3(.032,.031,.033)+stripe*.22,g*rockshade,smoothstep(1.99,4.6,abs(ground.y)));
 foot*=mix(.25,1.,smoothstep(.93,2.26,length(ground.xy*vec2(.47,1.))));
 float grass=smoothstep(1.95,5.,abs(ground.y-1.86)-1.6);
 foot=mix(foot,vec3(.063,.209,.058)*rockshade,grass*green);
 e=mix(e,vec3(.057,.215,.067)*(.73+.35*rockshade),green*exp(-abs(r.z)*13.)*grass);
 float stripHeight=.025+.10*abs(r.y)+.024*sin(.018*track+r.x*6.-r.y);
 vec3 field=edition<.5?vec3(.13,.29,.021):edition<1.5?vec3(.25,.34,.035):vec3(.17,.255,.028);
 e=mix(e,field*rockshade,green*(1.-smoothstep(-.01,.04,r.z-stripHeight))*abs(r.y));
 return mix(foot,e,up);
}
void main(){
 const int k=PART;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 V=normalize(cameraPosition-P),r=reflect(-V,n);
 float ndv=clamp(dot(V,n),0.,1.),nv=1.-ndv;
 float fres=nv*nv*nv*nv*nv;
 float key=max(0.,dot(n,sun));
 float glint=clamp(dot(r,sun),.0,1.);
 vec3 keyColor=daylightTint(),E=reflectionField(r);
 float ao=.24+.76*smoothstep(.04,.985,accessV.x);
 vec3 tintSky=variant<.5?vec3(.61,.78,1.):variant<1.5?vec3(.54,.74,1.):vec3(.76,.65,1.);
 float horizon=r.z-.09-.095*r.x;
 float belt=lob(horizon,17.)+.35*lob(horizon-.033,70.);
 float low=lob(r.z+.29-.12*r.y,17.);
 float higher=lob(r.z-.55-.1*r.y,9.);
 float up=smoothstep(-.23,.94,n.z);
 float touch=smoothstep(.09,.52,P.z);
 float edge=pow(glint,225.)*(1.-.8*green);
 float fill=smoothstep(-.66,.64,dot(n,normalize(vec3(.18,.65,.76))));
 float alpha=1.;
 vec3 c=vec3(.015,.018,.021);
 bool pane=(k==2||k==3||k==18);
 #ifdef VEIL
    float beltZ=1.604-cut*(.688+.038*smoothstep(.62,.82,abs(P.y)));
    if(P.z<=beltZ||!gl_FrontFacing)discard;
    float rim=smoothstep(.29,.92,nv);
    float side=smoothstep(.52,.76,abs(P.y));
    float crown=.25+.75*smoothstep(.31,.99,cut);
    vec3 shade=mix(tintSky,tint,.14+.41*led);
    vec3 edgeRay=shade*(.19+.46*rim+.24*belt)+.19*min(E,vec3(1.6));
    float strength=crown*(.026+.053*side+.109*rim+.09*lob(P.z-beltZ,132.));
    if(abs(P.y)>.93||abs(n.z)<.083)strength*=.32;
    gl_FragColor=vec4(edgeRay,strength);
    return;
 #endif
 if(cut>.0001){
    float band=smoothstep(.62,.82,abs(P.y));
    float h=1.604-cut*(.688+.038*band);
    float cap=smoothstep(.002,.145,P.z-h);
    if(pane){
       float film=1.-smoothstep(.0,.78,cut);
       alpha*=max(film,.038+.079*smoothstep(.57,.732,abs(P.y))+.12*fres);
       if(alpha<.001)discard;
    }else if(P.z>h) discard;
 }
 if(k==1){
   vec3 enamel=bodyColor*mix(vec3(1.),vec3(.68,.8,1.3),green);
   vec3 shade=enamel*.19+vec3(0.,.00094,.00229);
   float skyKey=.055+.31*up+.13*fill+.17*max(0.,n.z)+.245*belt+.082*higher+.165*low;
   vec3 body=enamel*(vec3(skyKey)+keyColor*(key*.51+pow(key,4.)*.37));
   body+=enamel*(.089*dot(E,vec3(.299,.587,.114))+.16*pow(nv,2.));
   vec3 flake=mix(shade,body,clamp(1.03-.36*fres,0.,1.));
   vec3 clear=E*(.07+.54*fres)+keyColor*.28*edge;
   clear*=1.-.36*green;
   float thread=lob(horizon-.043,46.)*smoothstep(-.03,.3,abs(n.y)+abs(n.x));
   clear+=keyColor*(.048*belt+.024*low+.099*thread)+tintSky*.025*higher;
   clear+=pow(nv,3.)*(.09+.26*max(.0,dot(-V,sun)))*keyColor;
   float back=smoothstep(.32,.87,-n.x);
   flake*=1.-back*.52*(1.-smoothstep(.04,.46,r.z));
   float accent=lob(r.z+.102+.10*r.x,13.)*smoothstep(.62,.97,abs(n.y));
   clear+=green*vec3(.047,.081,.038)*(accent+.18*belt)*(.75+.23*sin(.61*track+P.x));
   float path=.913-.03*P.x-.019*P.x*P.x;
   float shoulder=exp(-abs(P.z-path)*186.);
   float sw=smoothstep(.67,.871,abs(P.y))*(1.-smoothstep(1.51,1.98,abs(P.x)));
   vec3 colour=mix(vec3(.09,.72,1.05),vec3(.84,1.,.43),smoothstep(-1.6,1.1,-P.x+seconds-32.5));
   float echo=.75+.25*exp(-abs(P.x+(seconds-32.)*1.3));
   float pass=smoothstep(30.34,31.22,seconds)*(1.-smoothstep(32.68,34.38,seconds));
   float reprise=smoothstep(44.63,45.19,seconds)*(1.-smoothstep(45.99,46.47,seconds));
   colour=mix(colour,mix(vec3(.085,1.08,1.61),vec3(.95,1.19,.52),smoothstep(-.74,1.,-P.x+seconds-45.55)),reprise);
   float glimmer=pass+1.55*reprise;
   clear+=colour*sw*glimmer*echo*(2.12*shoulder+.093*pow(shoulder,.093));
   clear+=green*sw*.049*vec3(.81,.45,.39)*lob(r.z-.08,11.);
   vec3 petal=edition<.5?vec3(.84,.94,.71):edition<1.5?vec3(.402,.283,1.06):vec3(1.,.47,.036);
   clear+=green*petal*lob(r.z+.102,12.)*sw*(.096+.056*sin(track*.623+P.x));
   float streak=lob(P.z-.315+.007*P.x,18.);
   clear+=green*streak*sw*vec3(.086,.046,.015)*(.93+.41*sin(2.*P.x+track));
   c=(flake+clear)*ao*(.36+.64*touch);
   c*=1.-cut*.49;
   c*=1.-green*(.248+.138*(1.-up));
   c+=green*bodyColor*ao*(.088+.158*fill)*(.63+.35*up)*(.32+.68*touch);
   c*=mix(vec3(1.),vec3(1.,.87,.92),green*.77);
   c+=green*vec3(1.,.71,.35)*pow(nv,4.)*.26*max(.0,dot(normalize(P-cameraPosition),sun));
 }else if(pane || k==19){
   float cover=k==2?.758:k==18?.94:.867;
   float fr=.16+.74*fres;
   float cloud=dot(E,vec3(.34,.51,.15));
   vec3 coat=vec3(.006,.013,.019)+E*(fr+.125+.09*up)*vec3(.82,.95,1.);
   coat+=keyColor*(.083*belt+.26*edge)+tintSky*.021*higher;
   coat+=smoothstep(.28,1.0,cloud)*tintSky*.06;
   coat+=green*(.054*vec3(.66,.81,1.)*belt+.12*E*cloud);
   float highCloud=clamp((cloud-.39)*2.,0.,1.);
   coat=mix(coat,coat*vec3(.26,.29,.32)+.53*pow(clamp(highCloud,0.,1.),2.)*min(E,vec3(1.18))*.35,green*(.65));
   c=mix(coat,vec3(.037,.064,.096)+E*.085,cut)*mix(1.,.03,inspect);
   alpha*=mix(cover,.985,smoothstep(.16,.91,1.-ndv));
   if(k==19){c=E*.4;alpha=1.;}
 }else if(k==4||k==14){
   float core=exp(-abs(abs(P.y)-.648)*38.);
   c=(k==4?vec3(3.,4.84,7.):vec3(.20,.4,.66)+core*vec3(2.2,3.35,4.3))*(1.-.82*cut);
 }else if(k==10||k==11){
   c=(k==10?vec3(.014,.029,.05):vec3(.027,.001,.004))+E*(.12+.37*fres)+belt*vec3(.036,.053,.064);
   alpha=k==10?.38+.42*fres:.24+.32*fres;
 }else if(k==5){
   c=vec3(4.5,.047,.013)*(.8+.36*lob(P.z-.909,63.))+E*.13;
 }else if(k==17||k==7){
   c=vec3(.32,.375,.429)+E*.54+keyColor*(.5*key+.2*belt)+.18*up;
   c*=.36+.64*smoothstep(.02,.82,n.z+.52*abs(n.x));
 }else if(k==6){
   float disc=smoothstep(.812,.91,abs(P.y));
   c=(.02+.48*E+.14*belt+.047*up+.68*edge+.08*low+.122*pow(nv,3.))*vec3(.92,.94,1.);
   c*=ao*(.05+.95*disc)*(.24+.76*touch)*(1.-green*.742);
 }else if(k==9){
   float tyre=texture2D(tread,uvV).g;
   c=vec3(.012,.014,.018)*(.43+.89*tyre+.42*up+key*1.39)+(.022*E+.028*pow(nv,4.))*(.17+.83*tyre);
   c*=ao*smoothstep(.006,.23,P.z);
 }else if(k==12)c=vec3(.21,.003,.005)*ao;
 else if(k==15||k==16||k==8)c=vec3(.006,.007,.009)*(.48+up)*ao;
 else c=(vec3(.008,.009,.012)+E*(.038+.14*fres)+.011*up+.019*belt)*ao;
 if(cut>.001){
    float height=1.604-cut*(.688+.038*smoothstep(.62,.82,abs(P.y)));
    float line=lob(P.z-height,255.);
    if(!pane)c+=line*cut*(vec3(.09,.116,.14)+tint*led*.27);
    c+=tint*led*.095*lob(abs(P.y)-.695,19.)*lob(P.z-.853,12.);
 }
 if(green>.0001 && (k==1||k==6||pane)){
    float cloud=cloudCover(P+vec3(track,0.,0.),seconds,sun,edition);
    c*=mix(vec3(1.),daylightThroughClouds(cloud),green*(pane?.17:.45));
 }
 gl_FragColor=vec4(max(c,vec3(.00015)),alpha);
}`,r1={Paint_Color:1,Windshield:2,SideGlass:3,RearGlass:3,RoofGlass:18,MirrorGlass:19,Day_Running:4,Running_R:4,Tail_Lamp:5,Rim:6,Crest:17,Lettering:7,Badge:7,HubMark:7,Rotor:8,Insert:6,Tire1Mtl:9,Cover:10,Optic:10,RedCover:11,Caliper:12,Head_Lamp:14,High_Beam:14,LampFin:15,Liner:16,Compartments:16,Diffuser:16};function i1(a,e){let d=new Map,o=new Set(["Cabin","Seats","Dash"]),l=[],i=new xe.ShaderMaterial({defines:{PART:1,VEIL:1},vertexShader:xt,fragmentShader:pt,uniforms:{...e,tread:e.grains},transparent:!0,depthWrite:!1,side:xe.FrontSide});a.traverse(s=>{if(!s.isMesh||s.userData.inside||o.has(s.material.name)||!s.geometry.attributes.bakedAccess)return;let r=s.material.name,h=r1[r]||0,t=[2,3,18].includes(h);if(!d.has(h)){let c=t||h===10||h===11,m=new xe.ShaderMaterial({defines:{PART:h},vertexShader:xt,fragmentShader:pt,uniforms:{...e,tread:{value:s.material.map||e.grains.value}},transparent:c,depthWrite:!c,side:t?xe.FrontSide:xe.DoubleSide,forceSinglePass:!0});m.name=r,d.set(h,m)}t&&(s.renderOrder=6),(h===1||r==="Window_Satin")&&l.push(s),s.material=d.get(h)});let f=l.map(s=>{let r=new xe.Mesh(s.geometry,i);return s.add(r),r.renderOrder=7,r});return s=>{for(let r of f)r.visible=s>.04}}var{sin:he,cos:be,abs:l1}=Math;function ve(a,e,d){let o=Math.min(1,Math.max(0,(d-a)/(e-a)));return o*o*(3-2*o)}function ze(a,e,d){let o=l1(e-1.86)-4.13,l=ve(-92,2,e),i=a-304+d*18,f=53+12*he(.026*i-.6)+7*he(.039*i),s=(6.5+3.5*be(.028*i-1.12)+1.67*he(.058*i+.42))*ve(6,f+5,o)*(1-.92*ve(f,f+49,o)),r=(11+6.9*be(.024*i+.019*e-1.4)+4.7*be(.013*i-.037*e+1.5))*ve(40,136,o),h=(15+8.8*he(.01*i-.019*e+.6)+7*be(.019*i+.024*e))*ve(130,290,o),t=(1.4*he(.027*i-.075*e)+1.8*be(.033*i+.061*e))*ve(11,68,o),c=.24+.76*ve(38,124,o);return(s*(1-.22*he(1.64*d))+r+h+t)*(e<0?c:1)*(.78+.22*l)+ve(1,2,d)*ve(77,260,o)*(28+8*he(.013*a+.02*e)+10*be(.032*a-.014*e)+1.07*be(.119*a+.081*e))}var s1=`
float hill(float x,float y,float e){
 float d=abs(y-1.86)-4.13;
 float k=smoothstep(-92.,2.,y);
 float u=x-304.+e*18.;
 float crest=53.+12.*sin(.026*u-.6)+7.*sin(.039*u);
 float slope=(6.5+3.5*cos(.028*u-1.12)+1.67*sin(.058*u+.42))*smoothstep(6.,crest+5.,d)*(1.-.92*smoothstep(crest,crest+49.,d));
 float roll=(11.+6.9*cos(.024*u+.019*y-1.4)+4.7*cos(.013*u-.037*y+1.5))*smoothstep(40.,136.,d);
 float farH=(15.+8.8*sin(.010*u-.019*y+.6)+7.*cos(.019*u+.024*y))*smoothstep(130.,290.,d);
 float curl=(1.4*sin(.027*u-.075*y)+1.8*cos(.033*u+.061*y))*smoothstep(11.,68.,d);
 float rightH=.24+.76*smoothstep(38.,124.,d);
 return (slope*(1.-.22*sin(1.64*e))+roll+farH+curl)*(y<0.?rightH:1.)*(.78+.22*k)+smoothstep(1.,2.,e)*smoothstep(77.,260.,d)*(28.+8.*sin(.013*x+.02*y)+10.*cos(.032*x-.014*y)+1.07*cos(.119*x+.081*y));
}`,$e=[[.9,.39],[2.1,.52],[.607,.218]],Ze=(a,e)=>a.map(([d,o,l],i)=>({x:d,y:o,h:l,kind:e,seed:1391+117*i})),Ke=Ze([[307,73,6.7],[350,70,7.3],[229,231,26],[424,204,25],[503,83,17],[536,162,25],[566,272,31],[697,357,36],[478,-134,22],[608,-145,25],[747,-103,18],[801,65,21]],"wind");function yt(a){if(a===0)return Ze([[336,67,9.2],[512,66,9.6],[645,-92,9.7]],"oak");if(a===1)return[];let e=[];for(let[d,o,l,i,f]of[[302,75,16,-.012,10.2],[444,63,10,.28,11.7],[535,67,16,-.12,12.9],[676,-47,9,-.17,10]])for(let s=0;s<l;s++){let r=s/(l-1);e.push([d+3.08*s+.53*be(s*1.7),o+i*3.08*s+he(3.35*r)*3+.82*he(s*2.4),f*(.85+.19*he(3.14159*r)+.056*he(s*2+d))])}return[...Ze(e,"poplar"),...Ze([[336,63,4.56],[560,55,5.34]],"house")]}import*as pe from"../vendor.mjs?v=trailsB50cc88";function n1(){let a=[-720,-520,-393,-302,-236,-184,-160,-138,-119,-102,-88,-76,-66,-57,-49,-42,-36,-31,-27,-23];for(let f=-80;f<=80;f++)f>-9&&f<23||Math.abs(f)>43&&f%2||a.push(f*.25);a.push(23,27,31,36,42,49,57,66,76,88,102,119,138,160,184,236,302,393,520,720);let e=[];for(let f=-192;f<=192;f++)e.push(.5*f);e.unshift(-720,-520,-384,-268,-207,-166,-135,-117,-105,-100,-98),e.push(98,100,105,117,135,166,207,268,384,520,720);for(let[f,s,r,h]of[[20,180,1.5,a],[180,390,3.5,a],[96,390,2,e]])for(let t=f;t<=s;t+=r)h.includes(t)||h.push(-t,t);for(let f of[e,a]){f.sort((s,r)=>s-r);for(let s=f.length-1;s>0;s--)f[s]===f[s-1]&&f.splice(s,1)}let d=e.length,o=[],l=[];for(let f=0;f<a.length;f++)for(let s=0;s<d;s++)if(o.push(e[s],a[f],-.002),s*f){let r=s+d*f;l.push(r-d-1,r-d,r,r-d-1,r,r-1)}let i=new pe.BufferGeometry;return i.setAttribute("position",new pe.Float32BufferAttribute(o,3)),i.setIndex(l),i}function f1(){let a=1069130004,e=new Uint8Array(512*512*4);for(let o=0;o<e.length;o++)a^=a<<13,a^=a>>>17,a^=a<<5,e[o]=a>>>24;let d=new pe.DataTexture(e,512,512,pe.RGBAFormat);return d.generateMipmaps=!0,d.wrapS=d.wrapT=pe.RepeatWrapping,d.minFilter=pe.LinearMipmapLinearFilter,d.magFilter=pe.LinearFilter,d.needsUpdate=!0,d}var c1=`
${s1+`
varying vec3 slopeNormal;`}
uniform float variant,track,edition,green;
uniform sampler2D roadGrains;
varying vec3 roadP;
float heightField(vec2 p){
  vec2 g=floor(p), a=fract(p);
  return textureLod(roadGrains,(g+.5+a*a*(3.-2.*a))/512.,0.).r;
}
void main(){
  vec3 p=position;
  float hop=fract(track*2.)*.5;
  p.x-=hop;
  vec2 q=vec2(position.x+floor(track*2.)*.5,p.y);
  slopeNormal=vec3(0.,0.,1.);
  float shore=max(0.,abs(p.y-1.86)-4.13);
  if(shore>0.){
    float salt=1.-step(.49,abs(variant-1.));
    float mesa=step(1.5,variant);
    vec2 w=q*vec2(.017,.035);
    float curl=heightField(w*.71+21.4);
    float sweep=heightField(w+vec2(.18*w.y,curl*1.73));
    float crest=heightField(q*vec2(.062,.094)+vec2(.041*p.y,curl*1.43));
    float ridge=heightField(q*.42);
    float grain=heightField(q*.94);
    float pebble=heightField(q*1.32+6.);
    float ridgeStart=smoothstep(.3,36.,shore);
    float mass=(.21+1.42*sweep*sweep)*(.36+crest*.81);
    mass+=mesa*(.74*smoothstep(.5,.61,sweep)+.52*ridge+.23*grain);
    p.z+=smoothstep(0.,.7,shore)*(-.143+.023*pebble+.05*ridge);
    p.z+=(1.-salt*.978)*(
      (.076*grain+.092*ridge)*smoothstep(.7,3.,shore)
      +smoothstep(1.,11.,shore)*(.57*crest-.19)
      +ridgeStart*(3.06*mass+.63*curl-.31));
    p.z+=salt*(.29*crest+.18*sweep)*ridgeStart;
    // The shoulder relief dies away with distance in the direction of travel.
    float corridor=smoothstep(15.,88.,p.x)*(1.-smoothstep(.18,.54,abs(p.y)/max(p.x,1.)));
    p.z=mix(p.z,-.002,.992*corridor);
    if(green>.0001){
     float z=hill(q.x,q.y,edition);
     p.z+=green*z;
     slopeNormal=vec3(hill(q.x-1.,q.y,edition)-hill(q.x+1.,q.y,edition),
                      hill(q.x,q.y-1.,edition)-hill(q.x,q.y+1.,edition),2.);
    }
  }
  roadP=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,d1=`
uniform sampler2D roadGrains;
uniform float roadCut;
varying vec3 roadP;
float stone(vec2 p){
  vec2 f=fract(p);
  return texture2D(roadGrains,(floor(p)+.5+f*f*(3.-2.*f))/512.).r;
}
float smear(vec2 p,vec2 a,vec2 b,vec2 h,float feather){
  vec2 v=(b-a)/h, q=(p-a)/h;
  float t=clamp(dot(v,q)/max(.00001,dot(v,v)),0.,1.);
  vec2 d=abs(q-v*t);
  d*=d;
  return 1.-smoothstep(.8-feather,1.16+feather,dot(d,d));
}
// Three height bands follow the undertray, shoulders and glasshouse.
// Penumbra increases with projection distance, not screen distance.
vec2 contact(vec2 p,vec3 l){
  vec2 castDir=-l.xy/max(.118,l.z);
  float soften=.09+length(castDir)*.023;
  float floorShadow=smear(p,castDir*.12,castDir*.41,vec2(2.26,.897),.13);
  float hood=smear(p,castDir*.34,castDir*.776-vec2(.08,0.),vec2(2.13,.91),soften);
  float cabin=smear(p,castDir*.73,castDir*1.382-vec2(.18,0.),vec2(1.29,.716),soften*1.58);
  float direct=max(floorShadow,max(hood,.965*cabin));
  vec2 ell=abs(p)/vec2(2.18,.90);
  ell*=ell;
  float ao=exp(-.79*dot(ell,ell));
  vec2 tire=vec2(abs(p.x-.0447)-1.4361,abs(p.y)-.795);
  float tyreShadow=exp(-dot(tire,tire*vec2(27.,31.)));
  vec2 close=tire/vec2(.124,.098);
  close*=close;
  return vec2(direct,(1.-.845*ao)*(1.-.92*tyreShadow)*(1.-.97*exp(-dot(close,close))));
}
float striping(float z,float halfWidth,float pixel){
  return (1.-smoothstep(halfWidth-pixel,halfWidth+pixel,abs(z)))*min(1.,halfWidth/pixel);
}
// The ground is rough. Project broad, soft masses of the car and its tail
// lamps into that roughness, without a second geometry pass or screen history.
float bounceLobe(vec3 p,vec3 ray,vec3 center,vec3 width){
  vec3 dir=ray/width, to=(center-p)/width;
  float t=max(0.,dot(dir,to)/dot(dir,dir));
  vec3 d=to-dir*t;
  return exp(-1.34*dot(d,d));
}
vec3 roadEcho(vec3 c,vec3 ray,float rough,float glaze,float spec){
  vec3 r=normalize(vec3(ray.xy,-ray.z));
  vec3 p=roadP+vec3(.06,.067,.0)*rough;
  float hull=bounceLobe(p,r,vec3(.0,.0,.52),vec3(2.23,.96,.46));
  float canopy=bounceLobe(p,r,vec3(-.29,.0,1.03),vec3(1.47,.91,.44));
  float reflectance=clamp(1.41*hull+canopy,.0,1.);
  float fill=(.31+.69*glaze)*(.38+.62*spec);
  c=mix(c,vec3(.076,.018,.024)*(.82+.17*rough),reflectance*fill);
  if(r.x>.05){
    float t=bounceLobe(p,r,vec3(-2.16,-.72,.844),vec3(.69,.138,.161))
           +bounceLobe(p,r,vec3(-2.16, .72,.844),vec3(.69,.138,.161));
    c+=vec3(.31,.018,.011)*smoothstep(.05,.76,r.x)*t*fill*(1.+.4*rough);
  }
  return c;
}
// Three scales of drainage. Warm vegetation follows the ribbons of damp
// ground, broken up by white evaporite pans. Sampling in metres holds the
// coloured patches in place across the low tracking and helicopter shots.
${Nt}
vec3 saltGardens(vec2 p,float d,float range,float grit,float gravel,float tarnish,float drift){
  float valley=stone(p*vec2(.0091,.0207)+18.);
  float creek=stone(p*vec2(.024,.061)+vec2(.024*p.y,1.62*valley));
  float braid=stone(p*vec2(.071,.172)+vec2(.032*p.y,.54*creek));
  float clay=stone(p*vec2(.21,.84)+vec2(.48*braid,.33*creek));
  float bed=p.y+12.*valley+4.2*creek+1.6*braid+.23*clay;
  float ridge=stone(vec2(p.x*.023+bed*.017,bed*.129));
  float tuft=stone(vec2(.063*p.x-.04*bed,.54*bed));
  float moss=stone(vec2(.227*p.x+.28*bed,1.37*bed+.6*tuft));
  float basin=.51*ridge+.21*tuft+.13*creek+.1*braid+.05*drift;
  float verge=1.-smoothstep(4.,17.,d);
  float fertility=basin+.195*verge-.087*smoothstep(16.,95.,d);
  float spread=smoothstep(.393,.561,fertility+.084*(clay-.5)+.099*(moss-.5));
  float tide=smoothstep(.40,.61,.41*braid+.27*clay+.32*valley);
  float saltLine=1.-smoothstep(.0,.038,abs(basin-.402));
  vec3 brine=mix(vec3(.164,.197,.244),vec3(.37,.343,.318),tide);
  brine=mix(brine,vec3(.73,.688,.646),saltLine*.37);
  brine*=.74+.36*clay+.19*gravel+.27*grit;
  float frost=stone(p*vec2(.37,1.97)+.68*moss);
  float fringe=1.-smoothstep(.095,.59,d+.17*(tarnish-.5));
  brine*=1.-.4*fringe;
  // A passing swell of wind catches the tips but leaves the plant roots fixed.
  float breeze=sin(.42*p.x+.92*p.y+1.86*(seconds-30.6));
  float streak=stone(p*vec2(1.4,3.94)+vec2(.87*p.y,.39*clay));
  float light=clamp(.12+.21*braid+.37*moss+.18*tarnish+.19*tuft+.07*breeze,.0,1.);
  vec3 blade=mix(vec3(.008,.078,.021),vec3(.092,.303,.046),light*light);
  blade+=vec3(.089,.124,.018)*smoothstep(.51,.85,.63*clay+.37*ridge);
  blade*=.45+.32*frost+.24*streak+.22*drift+.21*gravel+.66*grit;
  float stripe=stone(vec2(.048*p.x+.009*bed,.396*bed+.58*braid));
  float bank=stone(vec2(.108*p.x,bed*.29+2.7*creek));
  float rose=smoothstep(.392,.67,.58*bank+.42*creek);
  vec3 ivory=mix(vec3(1.17,.683,.149),vec3(1.34,1.09,.732),smoothstep(.22,.66,tuft));
  vec3 corolla=mix(ivory,mix(vec3(.94,.219,.246),vec3(1.42,.712,.63),moss),rose);
  float cluster=smoothstep(.407,.691,.39*stripe+.32*tuft+.17*clay+.12*moss);
  float pollen=stone(p*vec2(7.9,9.8)+3.7*frost);
  float coverage=smoothstep(.647,.854,pollen+.35*(streak-.5));
  float distant=smoothstep(22.,78.,range);
  float farFleck=texture2D(roadGrains,p*vec2(.008,.017)).r;
  float farFloret=texture2D(roadGrains,p*vec2(.018,.031)).r;
  float meadow=clamp(.5+.42*(farFleck-.5)+.67*(farFloret-.5)+.21*(streak-.5),.0,1.);
  float speckle=textureLod(roadGrains,vec2(.009,.015)*p,clamp(log2(max(.25,3.4*length(fwidth(p)))),0.,4.)).g;
  float shower=mix(.026+.96*coverage,.028+.85*smoothstep(.49,.89,meadow*.38+speckle*.62),distant);
  float ribbon=stone(vec2(.068*p.x,1.313*bed+.57*ridge));
  float dots=smoothstep(.42,.69,.32*ridge+.24*ribbon+.44*speckle);
  corolla=mix(corolla,vec3(1.15,.384,.458),.89*smoothstep(.39,.59,bank));
  cluster=clamp(cluster*1.33+.24*ribbon,0.,1.);
  blade*=.94+.58*(speckle-.5);
  blade+=vec3(.29,.138,.11)*dots*rose;
  blade*=.55+.78*meadow;
  blade=mix(blade,corolla,.9*cluster*shower*(.37+.63*smoothstep(.42,1.85,d)));
  float vein=texture2D(roadGrains,p*.003).a;
  float stipple=texture2D(roadGrains,p*.0141).g;
  float gritNear=(vein-.5)*.43+(stipple-.5)*.37;
  brine*=1.+distant*gritNear;
  blade*=1.+distant*gritNear*.64;
  return mix(brine,blade,smoothstep(.0,.91,spread+.34*gritNear)*(1.-.962*fringe));
}
void main(){
  vec3 eye=roadP-cameraPosition;
  float range=length(eye);
  vec3 ray=eye/range;
  vec3 l=normalize(sun);
  vec2 p=roadP.xy+vec2(track,0.);
  float dry=1.-step(.5,variant), wet=1.-step(.49,abs(variant-1.));
  vec3 daylight=vec3(.98,.61,.277)*dry+vec3(.70,.91,1.)*wet+vec3(1.,.355,.205)*(1.-dry-wet);
  vec3 landHue=vec3(.39,.155,.067)*dry+vec3(.51,.64,.74)*wet+vec3(.291,.087,.041)*(1.-dry-wet);
  vec3 coolFill=vec3(.056,.068,.098);
  float d=abs(p.y-1.86)-4.13;
  float px=clamp(fwidth(p.y)*.85,.003,.8);
  float df=clamp(fwidth(p.x)*.55,.004,2.);
  vec3 gN=normalize(cross(dFdx(roadP),dFdy(roadP)));
  if(gN.z<0.)gN=-gN;
  vec4 fleck=texture2D(roadGrains,p*vec2(.098,.274));
  vec4 bit=texture2D(roadGrains,p*vec2(.038,.098));
  vec4 gravel=texture2D(roadGrains,p*vec2(.007,.04));
  float tarnish=stone(p*vec2(.52,1.9));
  float drift=stone(p*vec2(.083,.411));
  float trace=stone(p*vec2(.16,13.1));
  float traction=stone(p*vec2(.31,38.6));
  float wash=stone(p*vec2(.028,.13)+3.);
  float medium=stone(p*vec2(.31,.66)+vec2(.13*p.y,0.));
  float slope=dot(gN,l);
  float bend=abs(p.y-1.86)-1.86;
  float tread=abs(bend+.086*(drift-.5))-.785;
  float polished=exp(-12.5*tread*tread);
  float orient=clamp(-ray.z,0.,1.);
  float fres=pow(1.-orient,3.);
  vec2 imperfection=(bit.yz-.5)*.052+(gravel.zw-.5)*.027;
  vec3 reflected=reflect(ray,normalize(vec3(imperfection,1.)));
  float specAngle=max(.0,dot(reflected,l));
  float sheen=pow(specAngle,16.);
  float glint=pow(specAngle,185.);
  vec2 occ=contact(roadP.xy,l);
  float aggregate=.52*(fleck.g-.5)+.31*(bit.b-.5)+.22*(gravel.y-.5);
  float wear=.92+.56*aggregate+.18*(trace-.5)+.13*(drift-.5)+.18*(tarnish-.5)-.155*polished;
  wear+=(traction-.5)*(.076+.18*polished);
  wear-=.19*exp(-abs((d+.943)+.113*(trace-.5))*14.);
  float joint=p.x*.033+.047*stone(p*vec2(.16,1.15))+.004*(gravel.r-.5);
  float crack=abs(fract(joint)-.49)*30.;
  wear*=1.-.36*striping(crack,.022,df)*smoothstep(.18,.65,drift);
  float stripeAA=px+.004;
  float chipped=(gravel.g-.5)*.034+.012*(trace-.5)+.027*(drift-.5);
  float marking=striping(d+.487+chipped,.062,stripeAA);
  float dash=abs(fract((p.x+1.3)*.078)-.5)*12.82;
  float divider=striping(p.y-1.86+chipped,.071,stripeAA)*striping(dash,1.83,df);
  float chipMask=smoothstep(.12,.62,.34*bit.z+.27*gravel.r+.18*trace+.21*tarnish);
  vec3 paint=(vec3(.39,.38,.348)*marking+mix(vec3(.59,.31,.088),vec3(.56,.61,.635),wet)*divider)*(.43+.57*chipMask);
  vec3 base=vec3(.055,.059,.065)*wear;
  float sideDust=smoothstep(-1.34,.12,d+(.423*trace+.86*drift+.17*gravel.r-.81));
  vec3 ground=mix(base+paint*(1.-.83*green),landHue*.46,sideDust*(.43+.45*tarnish));
  ground*=.54+.38*daylight;
  ground+=vec3(.028,.039,.056)*(.55+.67*drift)*fres;
  float damp=smoothstep(.27,.83,.52*drift+.28*wash+.28*tarnish);
  ground+=daylight*(.044+.041*polished+.041*drift)*(.69*sheen+1.68*glint)*(.59+.76*bit.b);
  if(wet>.5){
    vec3 wetRay=normalize(vec3(reflected.xy,max(.018,reflected.z)));
    vec3 reflectedWorld=min(landscape(wetRay),vec3(1.4,1.7,2.0));
    vec2 bounce=roadP.xy+ray.xy*.59/max(.05,-ray.z);
    float under=1.-smoothstep(.61,1.53,length(bounce/vec2(2.36,1.14)));
    float puddle=smoothstep(.182,.86,.44*damp+.42*wash+.14*drift);
    vec3 enamel=mix(reflectedWorld,vec3(.42,.49,.565),.39);
    float gloss=.24+.45*puddle+.22*polished+.09*(trace-.5);
    float reflection=(.034+.209*fres)*gloss*(1.-.77*under);
    vec3 dampRoad=mix(ground*vec3(.86,.826,.781),enamel,reflection);
    if(green>.001&&d<.1&&length(roadP.xy)<18.){
      float r=.78*(gravel.y-.5)+.58*(bit.z-.5)+.55*(tarnish-.5);
      dampRoad=roadEcho(dampRoad,ray,r,gloss,fres);
    }
    ground=mix(mix(ground,reflectedWorld,(.04+.422*fres)*(.26+.74*damp)*(1.-.86*under)),dampRoad,green);
  }
  // Cut banks retain a grainy apron next to the level shoulder.
  float edge=d+.16*(gravel.r-.5)+.074*(bit.r-.5)+.28*(trace-.5);
  float field=smoothstep(-.15,.14,edge);
  float run=sin(p.y*22.+.86*p.x+5.4*medium+2.3*drift);
  float rock=(.86+.25*aggregate+.28*(wash-.5)+.27*(medium-.5)+.13*(gravel.b-.5));
  rock+=dry*.034*run*(1.-smoothstep(7.,36.,range));
  float bank=clamp(.37+2.31*slope,.018,1.23);
  float stratum=stone(vec2(.22*p.x,.52*p.y+roadP.z*.16+drift*1.14));
  float gravelTray=1.-smoothstep(.36,2.04,d-.37*drift);
  float scree=smoothstep(.26,.82,.36*gravel.r+.21*bit.g+.16*trace+.27*medium);
  float chips=smoothstep(.55,.73,.54*gravel.a+.33*tarnish+.13*bit.g);
  float lowlight=clamp(.52+stratum*.47+drift*.44-.31*scree,.28,1.07);
  float shelf=clamp(.87+roadP.z*.86,.57,1.08);
  vec3 dirt=(landHue*(.18+.94*bank)*mix(daylight,vec3(1.),.62)+coolFill*(.24+.35*wet))*rock;
  dirt*=shelf*lowlight;
  dirt*=1.-gravelTray*(.14+.47*chips+.18*gravel.g);
  dirt+=vec3(.12,.098,.07)*gravelTray*smoothstep(.77,.96,gravel.y)*scree;
  if(wet>.5){
    float saline=clamp(.15+.53*stratum+.27*wash+.22*trace,.1,1.);
    dirt*=.51+.47*saline;
    dirt+=vec3(.13,.152,.15)*smoothstep(.48,.72,saline)*smoothstep(1.3,5.8,d);
  }
  dirt=mix(dirt,ground,.19*(1.-smoothstep(.08,.72,d)));
  if(green>.001 && d>-.3){
    vec3 pasture=flowerland(p,d,range,aggregate,gravel.g,tarnish,drift);
    dirt=mix(dirt,pasture,green*smoothstep(-.21,.20,d));
  }
  ground=mix(ground,dirt,field);
  vec3 shade=vec3(.164,.212,.294)+vec3(.058*wet);
  ground*=mix(vec3(1.),shade,occ.x)*occ.y;
  ground+=daylight*.012*exp(-abs(p.y)*.88)*smoothstep(2.4,4.7,roadP.x)*(1.-smoothstep(4.7,12.,roadP.x));
  if(green>.0001){
    float occlusion=cloudCover(vec3(p,roadP.z),seconds,sun,edition);

    float beam=1.-smoothstep(.245,.694,occlusion+.11*sin(.029*p.x+.047*p.y+seconds*.41));
    vec3 shadeTint=mix(vec3(.235,.378,.66),vec3(.24,.47,.73),step(1.5,edition));
    vec3 colorSun=mix(shadeTint,vec3(1.12,1.09,.98),.09+.91*beam);
    ground*=mix(vec3(1.),colorSun,green*(.61+.31*field));
    float treeMask=canopyShade(p);
    if(edition>1.5)treeMask*=.65+.28*stratum+.12*drift;
    ground*=mix(vec3(1.),vec3(.096,.245,.52),green*treeMask*(.6+.4*beam));

    ground+=green*occlusion*vec3(.001,.008,.009)*field;
    ground+=green*(1.-field)*vec3(.021,.032,.039)*(.47+.53*drift);
    float guide=smoothstep(48.09,49.08,seconds);
    float border=abs(abs(p.y)-1.85);
    ground+=vec3(.06,.72,1.38)*guide*(.19*exp(-border*3.)+.71*exp(-border*20.))*(1.-field);
  }
  // At aerial height the near strip must not be filled with sky haze.
  range=length(roadP.xy);
  if(range>13.){
    vec3 haze=min(landscape(normalize(vec3(ray.xy,0.006))),vec3(1.6));
    float desertAir=min(1.,.21*(1.-exp(-.012*max(0.,range-13.)))+.94*smoothstep(64.,173.,range));
    float pollenAir=.12*(1.-exp(-.0041*max(0.,range-13.)))+.91*smoothstep(325.,698.,range);
    pollenAir=(edition>1.5?.099:.164)*(1.-exp(-.0035*range))+.86*smoothstep(245.,607.,range);
    haze=mix(haze,edition>1.5?vec3(.59,.554,.477):vec3(.214,.351,.466),.76*(1.-smoothstep(300.,540.,range)));
    float air=mix(desertAir,min(1.,pollenAir),green);
    ground=mix(ground,haze,air);
  }
  gl_FragColor=vec4(max(vec3(0.),ground)*(1.-.388*roadCut),1.);
}`;function h1(a,e,d){let o={...e,roadGrains:{value:f1()},roadCut:{value:0}},l=new pe.Mesh(n1(),new pe.ShaderMaterial({uniforms:o,vertexShader:c1,fragmentShader:d+`
`+d1,side:pe.DoubleSide}));return l.name="Salt pan · flowers and damp asphalt",a.add(l),i=>{o.roadCut.value=i.cut||0}}import*as me from"../vendor.mjs?v=trailsB50cc88";import{RoundedBoxGeometry as m1}from"../vendor.mjs?v=trailsB50cc88";import{BufferAttribute as x1,BufferGeometry as p1}from"../vendor.mjs?v=trailsB50cc88";function y1(a,e=!1){let d=a[0].index!==null,o=new Set(Object.keys(a[0].attributes)),l=new Set(Object.keys(a[0].morphAttributes)),i={},f={},s=a[0].morphTargetsRelative,r=new p1,h=0;for(let t=0;t<a.length;++t){let c=a[t],m=0;if(d!==(c.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let n in c.attributes){if(!o.has(n))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+'. All geometries must have compatible attributes; make sure "'+n+'" attribute exists among all geometries, or in none of them.'),null;i[n]===void 0&&(i[n]=[]),i[n].push(c.attributes[n]),m++}if(m!==o.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". Make sure all geometries have the same number of attributes."),null;if(s!==c.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let n in c.morphAttributes){if(!l.has(n))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+".  .morphAttributes must be consistent throughout all geometries."),null;f[n]===void 0&&(f[n]=[]),f[n].push(c.morphAttributes[n])}if(e){let n;if(d)n=c.index.count;else if(c.attributes.position!==void 0)n=c.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+t+". The geometry must have either an index or a position attribute"),null;r.addGroup(h,n,t),h+=n}}if(d){let t=0,c=[];for(let m=0;m<a.length;++m){let n=a[m].index;for(let x=0;x<n.count;++x)c.push(n.getX(x)+t);t+=a[m].attributes.position.count}r.setIndex(c)}for(let t in i){let c=vt(i[t]);if(!c)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+t+" attribute."),null;r.setAttribute(t,c)}for(let t in f){let c=f[t][0].length;if(c===0)break;r.morphAttributes=r.morphAttributes||{},r.morphAttributes[t]=[];for(let m=0;m<c;++m){let n=[];for(let v=0;v<f[t].length;++v)n.push(f[t][v][m]);let x=vt(n);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+t+" morphAttribute."),null;r.morphAttributes[t].push(x)}}return r}function vt(a){let e,d,o,l=-1,i=0;for(let h=0;h<a.length;++h){let t=a[h];if(e===void 0&&(e=t.array.constructor),e!==t.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(d===void 0&&(d=t.itemSize),d!==t.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(o===void 0&&(o=t.normalized),o!==t.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(l===-1&&(l=t.gpuType),l!==t.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;i+=t.count*d}let f=new e(i),s=new x1(f,d,o),r=0;for(let h=0;h<a.length;++h){let t=a[h];if(t.isInterleavedBufferAttribute){let c=r/d;for(let m=0,n=t.count;m<n;m++)for(let x=0;x<d;x++){let v=t.getComponent(m,x);s.setComponent(m+c,x,v)}}else f.set(t.array,r);r+=t.count*d}return l!==void 0&&(s.gpuType=l),s}var v1=`
attribute vec2 bakedAccess;
varying vec3 P,N;
varying float ao;
void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal);
  ao=bakedAccess.x;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`,u1=`
varying vec3 P,N;
varying float ao;
uniform float cut,variant,track,led,kind,acoustic,aim,sweep;
uniform vec3 sun,tint;
uniform sampler2D nav;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float band(float x,float w){return exp(-sq(x/w));}
float hash(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float seam(float d,float width){
  float fw=max(fwidth(d),.0001);
  return (1.-smoothstep(.0,width+fw,abs(d)))*min(1.,2.2*width/fw);
}
void main(){
  vec3 p=P;
  float X=p.x,Y=abs(p.y),Z=p.z;
  // Remove only opaque lining above the door reveal. Keep headrests and
  // steering wheel intact. The actual glazing envelope lives on the main car.
  if(kind<2.5 && cut>.0001){
    float rail=mix(1.48,kind==1.?1.3:1.105,cut);
    if(Z>rail || X>mix(1.2,.97,cut) || X<mix(-1.95,-1.346,cut))discard;
    if(Y>mix(.78,.611,cut) && Z>mix(1.48,.891,cut))discard;
    if(Y>mix(.77,.726,cut)&&Z>mix(1.48,.638,cut))discard;
    if(Y>mix(.77,.654,cut)&&X>-.51&&X<-.07&&Z>mix(1.48,.760,cut))discard;
    if(kind<.5&&Y>mix(.78,.665,cut)&&X>.66&&Z>mix(1.48,.883,cut))discard;
  }
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  vec3 V=normalize(cameraPosition-P);
  float nv=max(0.,dot(n,V));
  vec3 R=reflect(-V,n);
  float f=pow(1.-nv,2.7);
  bool cream=variant>1.5,ice=variant>.5&&!cream;
  vec3 key=cream?vec3(1.,.60,.445):ice?vec3(.73,.88,1.):vec3(1.,.721,.443);
  vec3 bounce=ice?vec3(.63,.805,1.02):cream?vec3(.965,.82,.84):vec3(.811,.873,.93);
  vec3 base=ice?vec3(.029,.042,.06):vec3(.036,.037,.043);
  float grain=hash(floor(p*830.))-.5;
  float ambient=mix(.1,1.,smoothstep(.04,.97,ao));
  float metal=0.;
  bool driverArea=X<.342&&X>-.431&&abs(Y-.370)<.252&&Z>.391;
  bool rearArea=X<-.51&&Z>.43&&Y<.660;
  bool upholstery=(kind==1.&&X<.4&&Y<.667)||(kind==0.&&((driverArea&&Z<1.08&&X<.312)||rearArea));
  bool door=Y>.661;
  bool wheel=kind<2.5&&X>.32&&X<.518&&p.y>.187&&p.y<.552&&Z>.662&&Z<1.012;
  bool central=kind<2.5&&Y<.108&&X>-.27&&X<.58&&Z>.474&&Z<.701;
  float rimLight=1.;
  if(upholstery){
    float off=abs(Y-.371);
    float inner=off-(.138+.025*smoothstep(-.095,.34,X)-.027*smoothstep(.63,.93,Z));
    float panel=1.-smoothstep(-.003,.006,inner);
    if(rearArea)panel=kind==0.?1.:.02;
    if(Z>1.032)panel=.12;
    vec3 bolster=cream?vec3(.60,.463,.315):ice?vec3(.10,.128,.165):vec3(.079,.073,.066);
    vec3 inset=cream?vec3(.392,.291,.188):ice?vec3(.043,.064,.101):vec3(.042,.038,.037);
    base=mix(bolster,inset,panel);
    if(driverArea&&Z<1.007){
      float stitch=seam(inner-.011,.0015);
      float join=seam(inner-.004,.0026);
      float crossPanel=seam(X+.112,.0024)+seam(X-.186,.0022);
      base*=1.-.43*join-.22*panel*crossPanel*smoothstep(.25,.68,n.z);
      base+=stitch*(ice?vec3(.074,.117,.163):cream?vec3(.11,.054,.029):vec3(.101,.081,.055));
      float doubleSeam=(seam(inner-.017,.001)+seam(inner-.011,.0012))*(.69+.31*cos((X+Z)*468.));
      base+=doubleSeam*vec3(.16,.144,.124);
      base*=1.-.42*band(inner+.016,.025);
      base+=panel*.013*band(off,.088);
      ambient*=1.-.52*band(inner-.044,.042)*smoothstep(.543,.672,Z);
    }
    // Backrest and side bolster self occlusion rather than a uniformly white cushion.
    float cradle=.53+.47*smoothstep(-.17,.23,X);
    if(driverArea)ambient*=mix(cradle,1.,smoothstep(.54,.86,Z));
    rimLight=.91;
  }else if(wheel){
    base=kind==2.?vec3(.095,.113,.136):vec3(.017,.018,.02);
    metal=kind==2.?.6:.08;
    rimLight=.79;
  }else if(central){
    float rail=seam(Y-.099,.004);
    base=vec3(.027,.027,.033)+rail*.064;
    if(X<.008)base+=.019;
    if(X>.009&&X<.305)base=vec3(.016,.017,.019)+rail*.135;
    if(Z>.643&&X<.009)base+=seam(Y-.083,.0018)*.081;
    metal=.24+.54*rail;
  }else if(kind==3.){
    base=vec3(.012,.015,.02);
    rimLight=.34;
  }else if(kind==4.){
    base=cream?vec3(.205,.089,.069):ice?vec3(.069,.091,.127):vec3(.122,.061,.037);
    base*=.915+.085*sin(Z*895.+sin(Y*13.4+X*8.3)*2.);
    metal=.24;rimLight=.52;
  }else if(kind==5.){
    base=vec3(.163,.177,.197);metal=.92;
  }else if(kind==6.){
    base=vec3(.009,.011,.014);metal=.32;rimLight=.43;
  }else if(kind==7.){
    float seamLine=seam(Y-.742,.0035);
    base=vec3(.017,.021,.026)+seamLine*.032;
    if(X< -1.27){
      float deck=band(X+1.52,.076)*(1.-smoothstep(.37,.47,Y));
      base+=.004*deck*sin(Y*195.);
      base*=1.-.7*seam(X+1.653,.005);
    }
    metal=.11;rimLight=.65;
  }else if(door){
    base=mix(vec3(.019,.023,.028),vec3(.049,.051,.058),smoothstep(.49,.846,Z));
    if(kind==1.)base=cream?vec3(.25,.18,.137):base*1.42;
  }else{
    if(Z<.45)base*=.45;
    if(X>.568&&Z>.84)base*=.86;
    if(kind==2.)metal=.36;
  }
  // Tinted skylight and long, soft window reflections. Road travel brings
  // parallax to this reflection, not to the leather coordinates themselves.
  vec3 L=normalize(sun+vec3(.02,-.03,.18));
  float slope=dot(n,L);
  float incidence=max(0.,slope);
  float skylight=.39+.61*max(0.,n.z);
  float shadow=dot(p,vec3(.58,-.819,.235))-.21-.355*sin(.041*track);
  float bright=smoothstep(-.347,-.08,shadow)*(1.-smoothstep(.065,.163,shadow));
  float window=smoothstep(.342,.69,Z)*(.09+.91*bright);
  float side=band(abs(R.y)-.77,.168)*(.28+.72*smoothstep(.01,.56,R.z));
  float top=band(R.x*.67+R.y*.23+.18,.38)*smoothstep(.27,.96,R.z);
  float sunGlint=pow(max(0.,dot(L,R)),mix(10.,52.,metal));
  vec3 shade=bounce*(.157+.58*skylight)+key*(.37+.63*incidence)*(.095+1.43*window);
  float luminousSide=band(R.y*.85-R.z*.33-.51,.119)+.79*band(R.y+.611,.195);
  float hotEdge=band(R.x*.85+.412*R.z-.1,.149);
  vec3 spec=(.003+.061*f+.023*metal)*bounce*(.225+side+top*1.56)
           +key*(.155+.41*metal)*sunGlint*(.25+window)
           +key*(.069+.037*metal)*luminousSide*(.41+.56*window)
           +vec3(.062,.081,.104)*hotEdge*(.33+f+.45*metal);
  if(rearArea&&upholstery){
    float pad=abs(Y-.358);
    float ridge=1.-.33*band(pad-.152,.048);
    float centralHeight=smoothstep(.866,1.044,Z);
    ambient=mix(ridge*(.31+.51*smoothstep(-1.,-.5,X)),ambient,centralHeight);
    spec*=mix(.24,1.,centralHeight);
    shade=mix(.59*bounce+key*window*.47,shade,centralHeight);
  }
  vec3 c=ambient*(base*shade*(1.+grain*.068)+rimLight*spec);
  c*=.32+.68*smoothstep(.254,.713,Z);
  if(door)c*=.63;
  if(Z<.722 && !wheel && !upholstery && !central && kind<2.5)c*=.61;
  // Small cast shadows from the display and steering rim.
  if(!wheel && Z<.75){
    float sh=exp(-sq((X-.425)/.175)-sq((p.y-.361)/.162));
    c*=1.-.47*sh-.19*exp(-sq((X-.525)/.14)-sq(Y/.188));
  }
  if(kind==2.&&X>.519&&X<.587&&Z>.751&&Z<.972&&Y<.174){
    vec2 tc=vec2(.5-p.y/.335,(Z-.759)/.203);
    vec2 edge=min(tc,1.-tc);
    float live=smoothstep(.001,.021,min(edge.x,edge.y));
    vec3 display=texture2D(nav,clamp(tc,vec2(.0),vec2(1.))).rgb;
    c=mix(vec3(.007),display*1.38,live)+.022*top+.017*side;
  }
  // Keep the cabin in shade through the moving glazing, then open the
  // skylight gradually as the camera enters. The colour wash is bounced.
  c*=mix(.32,1.12,smoothstep(.04,.91,cut));
  vec2 d=P.xy-vec2(-.184+.202*aim,.368*aim);
  float pool=exp(-dot(d,d)*11.);
  vec3 wave=ice?vec3(.21,.751,1.):cream?vec3(1.,.112,.348):vec3(1.,.509,.147);
  c+=acoustic*pool*wave*(.047+.015*max(n.z,0.))*ambient;
  float proximity=min(length(vec2((Y-.704)*1.03,Z-.851)),length(vec2((X-.62),Z-.89))+.55*max(0.,Y-.6));
  float doorArc=clamp((X+1.04)/4.61,0.,.345);
  float arc=mix(p.y>0.?doorArc:1.-doorArc,.5-p.y*.23,smoothstep(.42,.6,X));
  float warm=1.-smoothstep(sweep-.03,sweep+.07,arc);
  float pulse=exp(-abs(sweep-arc)*28.)*(1.-smoothstep(.87,1.,sweep));
  c+=led*tint*(.22*exp(-proximity*16.)+.044*exp(-proximity*4.))*(.5+.5*ambient)*(kind==7.?.62:1.)*(warm+1.48*pulse);
  gl_FragColor=vec4(c,1.);
}
`;function g1(){let a=document.createElement("canvas");a.width=640,a.height=380;let e=a.getContext("2d");e.fillStyle="#222b37",e.fillRect(0,0,640,380),e.fillStyle="#2f3942",e.fillRect(215,0,425,380);function d(l,i,f){e.beginPath(),e.strokeStyle=i,e.lineWidth=f;for(let s=0;s<l.length;s+=2)e.lineTo(l[s],l[s+1]);e.stroke()}for(let l=-2;l<5;l++)d([212,48*l,358,41+48*l,523,158+48*l,648,192+48*l],"#47515d",3);for(let l=0;l<7;l++)d([230+80*l,0,340+80*l,130,135+80*l,380],"#424c59",4);d([438,363,492,238,433,135,517,0],"#69aad6",9),d([48,326,90,125],"#89939e",3),d([166,326,124,125],"#89939e",3),e.fillStyle="#c85052",e.beginPath(),e.roundRect(87,199,40,75,11),e.fill(),e.fillStyle="#101a22",e.fillRect(92,213,30,38),e.fillStyle="#11151b",e.fillRect(0,334,640,46);for(let l=0;l<9;l++)e.fillStyle=["#9caabc","#6f88a1","#86a5bc"][l%3],e.fillRect(85+l*57,350,18,13);let o=new me.CanvasTexture(a);return o.colorSpace=me.SRGBColorSpace,o.anisotropy=4,o}function w1(a,e,d){let o={cut:d.cut,sun:d.sun,variant:d.variant,tint:d.tint,track:d.track,led:d.led,sweep:d.sweep,nav:{value:g1()},acoustic:{value:0},aim:{value:0}},l=[];function i(c){return l[c]??=new me.ShaderMaterial({vertexShader:v1,fragmentShader:u1,uniforms:{...o,kind:{value:c}},side:me.DoubleSide,toneMapped:!1})}e.traverse(c=>{if(!c.isMesh)return;let m=c.material.name,n=["Cabin","Seats","Dash"].indexOf(m);n<0||(c.geometry.attributes.bakedAccess||c.geometry.setAttribute("bakedAccess",new me.Uint8BufferAttribute(new Uint8Array(c.geometry.attributes.position.count*2).fill(189),2,!0)),c.material=i(n),c.material.name=m,c.userData.inside=!0)});let f=new me.Group;f.name="Interior finish",a.add(f);let s=Array.from({length:8},()=>[]);function r(c,m,n,x,v,y){m.translate(n,x,v),m.deleteAttribute("uv"),m.setAttribute("bakedAccess",new me.Uint8BufferAttribute(new Uint8Array(m.attributes.position.count*2).fill(y),2,!0)),s[c].push(m.index?m.toNonIndexed():m)}function h(c,m,n,x,v,y,u,w,b=195){r(c,new m1(m,n,x,2,v),y,u,w,b)}h(3,2.18,1.47,.091,.042,-.235,0,.228,87),h(3,.175,1.421,.407,.049,.778,0,.487,112),h(3,.111,1.45,.554,.052,-1.26,0,.538,105);for(let c of[-1,1])h(3,2.03,.063,.565,.031,-.214,.736*c,.561,126),h(4,1.576,.021,.043,.01,-.288,.717*c,.817),h(5,.4,.004,.005,.002,-.021,.101*c,.61,161);h(4,.035,1.297,.061,.015,.671,0,.842),h(6,.115,.183,.012,.006,.116,0,.652,143);for(let c of[-.043,.043]){let m=new me.CylinderGeometry(.038,.038,.003,40).rotateX(Math.PI/2);r(3,m,.116,c,.659,63),r(5,new me.TorusGeometry(.038,.0019,6,44),.116,c,.661,133)}for(let c of[-1,1])h(7,2.075,.114,.064,.019,-.204,c*.766,.886,188),h(7,.163,.125,.069,.029,.821,c*.701,.883,186),h(7,.195,.139,.089,.034,-1.238,c*.678,.882,178);h(7,.139,1.44,.101,.038,.938,0,.862,170),h(7,.632,1.348,.088,.042,-1.58,0,.879,150),h(7,.152,1.182,.078,.037,-1.923,0,.846,126);let t;for(let c=3;c<=7;c++){let m=y1(s[c]),n=new me.Mesh(m,i(c));n.userData.inside=!0,c===7&&(t=n),f.add(n),s[c].forEach(x=>x.dispose())}return function(c){d.sweep.value=c.strip,o.acoustic.value=c.w||0,o.aim.value=c.focus||0,f.visible=c.cut>.001,t.position.z=-.34*(1-me.MathUtils.smoothstep(c.cut,.67,.99)),t.visible=c.cut>.67}}import*as ee from"../vendor.mjs?v=trailsB50cc88";var ut=ee.Vector3,b1=Math.PI*2,gt=a=>Math.min(1,Math.max(0,a));function k1(a,e,d){let o=gt((d-a)/(e-a));return o*o*(3-2*o)}var wt=`
uniform float style, cue, strength, lead, fade;
uniform vec3 center,energy,tint;
float sat(float x){return clamp(x,0.,1.);}
float bell(float x){return exp(-x*x);}
#ifdef SCREEN
float pulse(float x,float edge){
 float filterWidth=fwidth(x)*.62;
 float s=sqrt(edge*edge+filterWidth*filterWidth);
 return bell(x/max(s,.00001))*(edge/s);
}
#endif
float curtain(vec3 p) {
 return (1.-smoothstep(.54,.708,abs(p.y)))*
        (1.-smoothstep(.50,.67,abs(p.x+.086)));
}
`,M1=`
varying vec3 vPos;
void main(){
  vec3 p=vec3(position.xy+vec2(-.086,0.),center.z-.012);
  vec2 d=p.xy-center.xy;
  float radius=length(d);
  p.z-=radius*.217;
  p.z+=.018*sin(radius*35.-cue*4.7124)*smoothstep(.085,.21,radius);
  p.z+=.014*sin(14.*d.y+2.1*cue)*sin(14.*d.x-1.9*cue);
  vPos=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`,z1=`
varying vec3 vPos;
void main(){
 vec2 d=vPos.xy-center.xy;
 float radius=length(d);
 float edge=curtain(vPos)*(1.-smoothstep(.39,.76,radius));
 float a=strength*edge;
 if(a<.003)discard;
 float r=length(d*vec2(1.,.99));
 float az=atan(d.y,d.x+.0000001);
 float accent=.5+.5*cos(2.*az+.95*sin(cue*1.6)+r*3.7);
 float inner=smoothstep(.06,.095,r);
 float veil=bell((r-.073)*12.);
 float value=0.;
 float contrast=0.;
 if(style<.5){
   // An expanding crest has one sharp sun-facing lip, a dim back and a
   // broad caustic. The two angular lobes favour light from one direction.
   float skew=.009*sin(az*3.-1.5*cue+12.*r)+.006*sin(az*2.+cue);
   float phase=(r+skew*inner)*6.4-cue*.75;
   float x=abs(fract(phase)-.5);
   float q=fract(phase)-.5;
   float crest=pulse(x,.013);
   float shadow=pulse(q+.036,.044);
   float rim=pulse(q-.082,.006);
   value=(.57*crest+.13*shadow+.22*rim+.034*bell(q*3.6))*
      (.27+.87*accent)*inner;
   value+=.08*bell((r-.22)*7.)*(.36+.64*accent);
 }else if(style<1.5){
   // Nine filament pairs are phase-shifted by arc length. They converge
   // inside the lens and repeatedly expand out towards each door.
   float u=d.y-.14*d.x;
   float h=d.x+.14*d.y;
   float window=bell(1.86*u);
   float attack=.75+.25*sin(cue*4.71239-.71);
   float spread=(.039+.125*smoothstep(.015,.32,abs(u)))*attack;
   float carrier=u*14.+cue*2.36;
   float slope=.034*sin(u*7.-cue*1.83);
   for(int i=0;i<9;i++){
     float s=float(i)/4.-1.;
     float wave=sin(carrier+s*1.22)*.74+.26*cos(u*23.-cue*3.0+s);
     float y=h-slope-spread*(wave+.65*s);
     float lane=.20+.80*bell(1.02*s);
     value+=window*lane*(.57*pulse(y,.00156)+.036*bell(y*51.));
   }
   value=value*inner+.04*bell(h*5.)*window;
   float f=fract(r*4.38-cue*.75)-.5;
   value+=.13*pulse(f,.008)*inner*accent;
 }else{
   float depth=sin(az*2.+cue*.88+6.*r);
   float f=fract(r*4.4-cue*.47+.11*depth)-.5;
   float crest=pulse(f,.012);
   float body=bell((f+.04)*6.);
   value=(.37*crest+.088*body)*(.48+.64*accent)*inner;
   // Warm ivory seats need a rose-tinted shadow alongside the luminous lip.
   contrast=inner*(.24*bell((f+.09)*8.)+.19*body+.20*bell((r-.22)*2.45));
 }
 value+=veil*.14;
 gl_FragColor=vec4(energy*value*a,min(.86,contrast+veil*.24+min(.52,.82*value))*a);
}
`,q1=`
varying vec2 p; varying vec3 sight;
void main(){
  p=position.xy/.066;
  vec3 pos=center+vec3(position.xy,.009);
  sight=normalize(cameraPosition-pos);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}
`,R1=`
varying vec2 p; varying vec3 sight;
void main(){
 float r=length(p);
 vec2 h=normalize(vec2(-.68,.89)+sight.xy*.28);
 float dir=dot(p,h);
 float phase=.5+.5*sin(4.71239*cue-.38);
 float rim=bell((r-.93)*7.5);
 float g=pow(sat(dir+.10),3.);
 float lower=pow(sat(-dir+.14),2.);
 float r0=.67+.048*phase;
 vec2 shift=.28*h-.09*sight.xy;
 float caustic=bell(length((p+shift)*vec2(.93,1.23))*2.91);
 float glint=bell(length((p-h*.57)*vec2(1.06,.87))*4.);
 float f=pulse(r-.99,.024);
 float core=pulse(r-r0,.033);
 float disk=1.-smoothstep(.91,1.02,r);
 float body=.043+.17*rim+.34*caustic+.46*glint+.64*lower*rim;
 float radiance=core*(.18+.69*g+.41*lower)+f*(.56+g+.28*lower);
 float glow=bell((r-1.)*2.4);
 vec3 glass=mix(vec3(.007,.013,.020),energy*.22,.13);
 vec3 rgb=(glass+energy*body)*disk+energy*(radiance+glow*.15);
 rgb+=vec3(.63,.72,.81)*glint*.61*disk;
 float alpha=.902*disk+.11*glow;
 gl_FragColor=vec4(rgb*strength,min(1.,alpha)*strength);
}
`,B1=`
varying float power;
void main(){
 float layer=position.z;
 float cycle=fract((position.y+.5+cue*.47)/3.);
 float r=cycle*3./4.4;
 float theta=position.x+cue*.24+.66*cycle;
 // Solve the same two-lobe wavefront used by the surface, so the fine
 // highlights float just above the ridge rather than filling the seats.
 float lobe=sin(2.*theta+.88*cue+6.*r);
 lobe=sin(2.*theta+.88*cue+6.*(r-.025*lobe));
 r-=.025*lobe;
 vec2 b=r*vec2(cos(theta),sin(theta));
 float height=-.217*r+.018*sin(r*35.-cue*4.7124)*smoothstep(.085,.21,r);
 height+=.014*sin(14.*b.y+2.1*cue)*sin(14.*b.x-1.9*cue);
 vec3 pos=center+vec3(b,height+layer*.016);
 power=(.23+.19*layer)*curtain(pos)*smoothstep(.074,.17,r)*(1.-smoothstep(.31,.65,r));
 power*=.72+.28*sin(18.63*position.x+cue*3.1);
 vec4 mv=modelViewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((1.41+layer*.67)*projectionMatrix[1][1]/(-mv.z),1.,3.2);
}
`,P1=`
varying float power;
void main(){
 vec2 p=2.*gl_PointCoord-1.;
 float a=power*strength*exp(-dot(p,p)*3.92);
 gl_FragColor=vec4(energy*a*1.28,a*.92);
}
`;function A1(){let a=[[[-1.04,.623,.89],[-.91,.673,.859],[-.66,.689,.845],[-.432,.7,.867]],[[-.426,.701,.867],[-.23,.711,.855],[.06,.709,.847],[.27,.699,.855],[.46,.688,.871]],[[.46,.688,.871],[.594,.625,.88],[.623,.26,.889],[.623,0,.89],[.623,-.26,.889],[.594,-.625,.88],[.46,-.688,.871]]],e=h=>h.map(([t,c,m])=>[t,-c,m]).reverse();a.push(e(a[1]),e(a[0]));let d=[],o=[],l=[],i=[],f=0,s=null;for(let h of a){let t=new ee.CatmullRomCurve3(h.map(([m,n,x])=>new ut(m*.995,n*.976,x+.005))),c=Math.ceil(t.getLength()/.016);for(let m=0;m<=c;m++){let n=t.getPointAt(m/c),x=t.getTangentAt(m/c);f+=s?s.distanceTo(n):0,s=n;let v=d.length/3;for(let y of[-1,1])d.push(...n.toArray()),o.push(...x.toArray()),l.push(f,y);m&&i.push(v-2,v-1,v,v-1,v+1,v)}}for(let h=0;h<l.length;h+=2)l[h]/=f;let r=new ee.BufferGeometry;return r.setAttribute("position",new ee.Float32BufferAttribute(d,3)),r.setAttribute("direction",new ee.Float32BufferAttribute(o,3)),r.setAttribute("uv",new ee.Float32BufferAttribute(l,2)),r.setIndex(i),r}var T1=`
attribute vec3 direction;
varying vec2 path;
void main(){
 vec3 side=normalize(cross(direction,cameraPosition-position));
 vec3 p=position+.068*uv.y*side;
 path=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`,S1=`
varying vec2 path;
void main(){
 float dist=lead-path.x;
 float reach=smoothstep(-.018,.007,dist)*fade;
 float bloom=bell(dist*27.)*(1.-smoothstep(.91,1.,lead));
 float line=pulse(path.y,.051);
 float spill=.35*bell(path.y*5.)+.094*bell(path.y*1.93);
 vec3 rgb=tint*(spill+line*2.94)+vec3(.84,.75,.71)*(.22*line);
 gl_FragColor=vec4(rgb*(1.+bloom*.81)*reach,reach*(.57*line+spill*.43));
}
`;function L1(a,e){let d={style:{value:0},cue:{value:0},strength:{value:0},lead:{value:0},fade:{value:0},center:{value:new ut},energy:{value:new ee.Color},tint:e.tint},o=new ee.Group;o.name="Focus and surround",a.add(o);function l(x,v,y,u,w=!1){let b=new ee.ShaderMaterial({uniforms:d,vertexShader:wt+v,fragmentShader:`#define SCREEN
`+wt+y,depthTest:!0,depthWrite:!1,transparent:!0,side:ee.DoubleSide,forceSinglePass:!0,blending:ee.CustomBlending,blendSrc:ee.OneFactor,blendDst:ee.OneMinusSrcAlphaFactor,blendEquation:ee.AddEquation,toneMapped:!1}),M=w?new ee.Points(x,b):new ee.Mesh(x,b);return M.renderOrder=u,M.frustumCulled=!1,o.add(M),M}let i=l(new ee.PlaneGeometry(1.42,1.43,52,52),M1,z1,31),f=l(new ee.PlaneGeometry(.318,.318),q1,R1,33),s=l(A1(),T1,S1,30),r=new ee.BufferGeometry,h=[],t=428,c=()=>((t=Math.imul(t,1664525)+1013904223|0)>>>0)/4294967296;for(let x=0;x<3900;x++)h.push(c()*b1,(c()-.5)*.09+Math.floor(c()*3),c()*2-1);r.setAttribute("position",new ee.Float32BufferAttribute(h,3));let m=l(r,B1,P1,32,!0),n=[[1.66,.704,.244],[.18,1.14,1.62],[1.43,.195,.494]];return function(x){let v=gt(x.w),y=x.v;d.style.value=y,d.cue.value=x.r,d.strength.value=v,d.center.value.set(-.184+.202*x.focus,.368*x.focus,1.077+.035*x.focus),d.energy.value.fromArray(n[y]),d.lead.value=x.strip,d.fade.value=x.dim*k1(0,.042,x.strip),s.visible=d.fade.value>.001,f.visible=i.visible=v>.001,m.visible=y===2&&i.visible,o.visible=s.visible||f.visible}}import*as qe from"../vendor.mjs?v=trailsB50cc88";function C1(a,e){let d=711,o=()=>(d=d*16807%2147483647)/2147483647,l=[],i=[];for(let t=0;t<62;t++){let c=o();l.push(1.2+8.8*o(),-1.9+o()*5.8,.57+1.7*o(),.055+.09*c),i.push(o(),o(),o(),o())}let f=new qe.InstancedBufferGeometry,s=new qe.PlaneGeometry(1,1);f.index=s.index,f.setAttribute("position",s.getAttribute("position")),f.instanceCount=i.length/4,f.setAttribute("place",new qe.InstancedBufferAttribute(new Float32Array(l),4)),f.setAttribute("phase",new qe.InstancedBufferAttribute(new Float32Array(i),4));let r=new qe.ShaderMaterial({transparent:!0,depthWrite:!1,side:qe.DoubleSide,forceSinglePass:!0,uniforms:{seconds:e.seconds,viewCode:e.edition},vertexShader:`
 attribute vec4 place,phase;
 uniform float seconds,viewCode;
 varying vec2 local;
 varying vec4 shade;
 varying float bokeh;
 void main(){
   float s=seconds-43.1866667;
   float wave=phase.y*6.283+1.9*s;
   vec3 p=place.xyz;
   float nearTail=1.-step(.5,viewCode);
   float gust=sin(wave);
   p.x=-p.x+(.95-s)*(2.9+1.7*phase.z)+.21*gust;
   p.y+=sin(phase.z*9.+s*2.76)*.34-1.22+1.04*phase.x;
   p.z+=.28*sin(wave)+.24*cos(s*2.42+phase.w*6.28);
   if(nearTail<.5){p.x+=6.2; p.y+=3.49; p.z*=.77;}
   if(viewCode>.5 && viewCode<1.5){
      // A handful of flowers crossing the lateral dolly at three depths.
      float u=seconds-34.38666667;
      float t0=phase.y*4.5;
      vec3 world=place.xyz;
      float depth=2.+phase.z*8.;
      vec3 direction=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
      p=cameraPosition-direction*depth;
      p.x+=-depth*.87*(u-t0)+.11*sin(3.*u+wave);
      p.z+=depth*(.23*phase.x-.24)+.18*sin(wave);
      p.z=max(.38,p.z);
   }
   vec4 c=viewMatrix*vec4(p,1.);
   float depth=-c.z;
   float roll=wave+sin(s*1.57+4.*phase.w);
   float bend=sin(2.87*s+phase.x*6.283);
   float opacity=smoothstep(.34,1.19,depth)*(1.-smoothstep(7.,11.,depth));
   opacity*=smoothstep(-.25,.6,s)*smoothstep(.0,1.04,-p.x-1.85+6.*(1.-nearTail));
   if(viewCode>.5 && viewCode<1.5){
     opacity=smoothstep(.1,.28,phase.w)*(1.-smoothstep(.32,.53,phase.w))*.72;
   }
   float blur=1.-smoothstep(.48,3.,depth);
   if(viewCode>.5 && viewCode<1.5) blur=1.-smoothstep(1.,10.,depth);
   bokeh=.044+blur*.52;
   local=position.xy*3.;
   vec2 q=local*vec2(1.,.31+.56*abs(bend));
   q=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q;
   c.xy+=q*(.85+.96*blur)*place.w*.72;
   gl_Position=projectionMatrix*c;
   vec2 screen=abs(gl_Position.xy/max(.0001,gl_Position.w)-vec2(.19,-.27));
   float safe=smoothstep(.82,1.31,length(screen/vec2(.385,.43)));
   shade=vec4(mix(vec3(1.38,.236,.361),vec3(1.35,.768,.628),phase.w)*(.74+.26*abs(bend)),opacity*(.98-.41*blur)*safe);
 }`,fragmentShader:`
 varying vec2 local;varying vec4 shade;varying float bokeh;
 void main(){
   vec2 q=local;
   q.y*=1.08-.39*q.x;
   q.x+=.12*exp(-q.y*q.y*74.)*smoothstep(.1,.7,q.x);
   float d=length(q);
   float mask=1.-smoothstep(.52-bokeh,.63+bokeh,d);
   gl_FragColor=vec4(shade.rgb*(.97+.24*local.x+.19*abs(local.y)),shade.a*mask);
 }`}),h=new qe.Mesh(f,r);return h.frustumCulled=!1,h.renderOrder=55,a.add(h),t=>{h.visible=!!t.action&&["tail","flank",5017].includes(t.action.src)}}import*as bt from"../vendor.mjs?v=trailsB50cc88";function F1(){let a=document.createElement("canvas");a.width=2048,a.height=1024;let e=a.getContext("2d");e.fillStyle="black",e.fillRect(0,0,2048,1024),e.setTransform(3,0,0,3,-550,385),e.globalCompositeOperation="lighten";for(let[o,[l,i]]of $e.entries()){let f=["#ed0000","#00e000","#0000ef"][o],[s,r]=[-Math.cos(l),-Math.sin(l)],h=Math.tan(i),t=(c,m,n,x,v,y=.53)=>{e.save(),e.translate(c,m),e.rotate(l),e.scale(Math.max(x,.18),Math.max(n,.18));let u=e.createRadialGradient(0,0,y,0,0,1.07);u.addColorStop(0,f),u.addColorStop(1,"black"),e.globalAlpha=v,e.fillStyle=u,e.fillRect(-1.1,-1.1,2.2,2.2),e.restore()};for(let{x:c,y:m,h:n,kind:x,seed:v}of o===1?Ke:yt(o)){let y=ze(c,m,o),u=x==="oak",w=x==="house",b=x==="wind";t(c,m,n*(w?.88:u?.27:.093),n*(w?.9:u?.29:.094),.86);for(let M=0;M<166;M+=.42){let T=c+s*M,p=m+r*M,S=(ze(T,p,o)-y+M*h)/n;if(S<-.11||S>1)continue;let z=u?.045:b?.021:.019,P=w?.64:b?z:Math.max(z,(u?.51:.156)*Math.sqrt(Math.max(0,1-((S-.717)/.284)**2)));if(x==="poplar"){let q=Math.min(1,M/(4.6*n)),j=S>.43,Z=Math.sin(v+M*.67)+.53*Math.sin(2.47*M-v),C=.21*Z+.25*Math.cos(v*1.3+M*.23),g=.015*M+.013*n,R=n*P*(.91+.13*Z+.11*Math.cos(v));j&&t(T,p,1.62*R+g,1.12*R+g,.24*(1-.5*q),.06),t(T-r*C,p+s*C,R+g,Math.max(.54,R*.79),j?(.64+.093*Z+.09*Math.sin(v))*(1-.36*q):.39*(1-.73*q),.14);continue}t(T,p,n*P*(.94+.071*Math.cos(v+M*2.32)),Math.max(.53,n*P*.6),b?.44:.84)}}}let d=new bt.CanvasTexture(a);return d.flipY=!1,d.minFilter=bt.LinearMipmapLinearFilter,{castMap:{value:d}}}import*as te from"../vendor.mjs?v=trailsB50cc88";var Re=(a,e,d)=>new te.Vector3(a,e,d),oa=Re(0,0,1),Be=Math.PI*2;function Qe(a){let e=Math.imul(Math.floor(a*65537),2654435761)>>>0||1;return()=>(e=Math.imul(1664525,e)+1013904223>>>0)/4294967296}function j1(){let a=Qe(782),e=document.createElement("canvas");e.width=e.height=128;let d=e.getContext("2d");for(let l=0;l<9;l++){let i=l*2.4,f=64+31*Math.cos(i)*a(),s=64+36*Math.sin(i)*a();for(let r=0;r<27;r++){let h=Be*a(),t=Math.sqrt(a())*26,c=Math.floor(85+a()*168);d.fillStyle="rgb("+c+","+c+","+c+")",d.beginPath(),d.ellipse(f+t*Math.cos(h),s+t*Math.sin(h),2+a()*2.5,3+a()*4,i+a()*2,0,Be),d.fill()}}let o=new te.CanvasTexture(e);return o.premultiplyAlpha=!0,o}function kt(a,e,d){let o=new te.Group,l=[],i=[],f=[],s=[],r=[],h=[],t=a===2;function c(p,S,z,P){let q=S.clone().sub(p).cross(z.clone().sub(p)).normalize();for(let j of[p,S,z])l.push(j.x,j.y,j.z),i.push(...P,q.x,q.y,q.z)}function m(p,S,z,P,q){c(p,S,z,q),c(z,P,p,q)}function n(p,S,z,P,q=4){let j=S.clone().sub(p).normalize(),Z=Re(0,1,0).cross(j).normalize(),C=j.clone().cross(Z),g=t?[.059,.047,.029]:[.048,.032,.018],R=p.clone().addScaledVector(Z,z),I=S.clone().addScaledVector(Z,P);for(let E=1;E<=q;E++){let V=Be*E/q,X=Z.clone().multiplyScalar(Math.cos(V)).addScaledVector(C,Math.sin(V)),G=p.clone().addScaledVector(X,z),J=S.clone().addScaledVector(X,P);m(R,G,J,I,g),R=G,I=J}}function x({x:p,y:S,h:z,seed:P}){let q=Qe(P),j=ze(p,S,a),Z=(t?.172:.559)*(.8+.37*q()),C=(q()-.5)*(t?.066:.14),g=(E,V,X)=>Re(p+z*(Math.cos(E)*V+C*X),S+z*Math.sin(E)*V,j+z*X),R=.79+.36*q();function I(E,V){let X=t?6:8;for(let G=0;G<X;G++){let J=q()*Be,k=q()*2-1,A=Math.sqrt(1-k*k),D=Re(A*Math.cos(J),A*Math.sin(J),k),W=E.clone().addScaledVector(D,z*(t?.045:.096)*q()),O=(W.z-j)/z,H=D.multiplyScalar(.56).add(Re(.44*Math.cos(V),.44*Math.sin(V),1.7*(O-.61))).normalize(),_=z*(t?.104:.137)*(.56+.65*q()),L=q()*Be,B=Math.sin(L)*_,F=Math.cos(L)*_,U=(.72+.56*q())*R,N=f.length/3;for(let[Q,K]of[[-1,-1],[1,-1],[1,1],[-1,1]])f.push(W.x,W.y,W.z),r.push(.5*(F*Q-B*K),.5*(B*Q+F*K),(Q+1)*.5,(K+1)*.5),s.push(H.x,H.y,O,U);h.push(N,N+1,N+2,N,N+2,N+3)}}if(t){let E=g(0,0,-.09);for(let X=0;X<7;X++){let G=g(q()*Be,.003,(X+1)*.133);n(E,G,z*(.011-.00145*X),z*(.00955-.00145*X),6),E=G}let V=.125+.123*q();for(let X=0;X<29;X++){let G=X/29,J=2.4*X+q()*.64,k=V+G*(.853-V),A=Z*(.55+.52*q())*Math.sqrt(1-G*G)*(.63+.37*Math.min(1,G*4)),D=g(J,A*.51,k+.09);n(g(J,0,k),D,z*.0034,z*.0018);for(let W=-1;W<=1;W++){let O=J+.52*W,H=g(O,A*(.72+.33*q()),k+.115+.08*q()*(1-G));n(D,H,z*.0018,z*6e-4,3),(G>.2||q()<.27+G*2)&&I(H,O),W===0&&G>.31&&I(D,O)}}}else{let E=g(0,.012,.202),V=g(2,.014,.106),X=g(2,.028,.358);n(g(0,0,-.078),V,.051*z,.033*z,9),n(V,E,.033*z,.03*z,9),n(E,X,.025*z,.015*z,7);for(let G=0;G<5;G++)n(g(2*G,.072,-.028),V,.015*z,.021*z);for(let G=0;G<11;G++){let J=2.4*G+q()*.32,k=G/11,A=Z*(.79+.25*q())*Math.sqrt(1-k*k),D=.393+k*.45+.052*q(),W=E.clone().lerp(X,k*.96),O=g(J+.34*q(),.33*A,.245+(D-.245)*(.29+.29*q())),H=g(J+.14,.61*A,D-.06),_=O.clone().lerp(H,.41).add(g(J+.62,.027,-.017).sub(Re(p,S,j)));n(W,O,.015*z,.011*z,5),n(O,_,.011*z,.008*z),n(_,H,.008*z,.006*z);for(let L=-2;L<=2;L++){let B=J+.246*L,F=A*(.61+.53*q()),U=g(B,F*.86,D+q()*.082),N=_.clone().lerp(H,q()),Q=N.clone().lerp(U,.43);Q.z+=z*(q()-.5)*.095,n(N,Q,.0052*z,.0032*z,3),n(Q,U,.0032*z,.0022*z,3);for(let K=-1;K<=1;K++){let se=g(B+K*.125,F*(.9+.21*q()),D+.052+.105*q());n(U,se,.0023*z,9e-4*z,3),I(se,B)}}}}}function v({x:p,y:S,h:z}){let P=ze(p,S,a),q=-.52,j=Math.cos(q),Z=Math.sin(q),C=(A,D,W)=>Re(p+z*(j*A-Z*D),S+z*(Z*A+j*D),P+z*W),g=[.51,.593,.658],R=[1.19,1.014,.774],I=[.09,.163,.246],E=[.009,.018,.033],V=[.156,.165,.16],X=Qe(p+S),G=[1.33,1.24,.98];function J(A,D,W){let O=i.length,H=[-.52,-.18,-.06,.023,.082,.159,.32,.48,.555,.61];for(let _=0;_<12;_++){let L=(_/6-1)*D,B=L+D/6;for(let F=1;F<H.length;F++){let U=H[F-1],N=H[F];m(A(L,U),A(L,N),A(B,N),A(B,U),W)}}for(let _=O;_<i.length;_+=6){let L=_/2,B=l[L],F=l[L+1],U=l[L+2],N=(U-ze(B,F,a))/z,Q=Math.exp(-Math.max(0,N)*(.8+.26*Math.sin(B*5+F*8))*15),K=D<.5?1:1-.62*Math.max(0,((U-P)/z-.472)/.138)**2;i[_]*=(1-Q*.72)*K,i[_+1]*=(1-Q*.821)*K,i[_+2]*=(1-Q*.927)*K}}function k(A,D,W,O,H,_,L){let B=(F,U,N)=>C(A+F*W,D+U*O,N);for(let F of[-1,1])m(B(-F,F,H),B(-F,F,_),B(F,F,_),B(F,F,H),L),m(B(F,F,H),B(F,F,_),B(F,-F,_),B(F,-F,H),L);m(B(-1,-1,_),B(1,-1,_),B(1,1,_),B(-1,1,_),L)}k(.166,.314,.056,.064,.796,1.125,[.61,.48,.34]),k(.166,.314,.073,.08,1.085,1.133,E),k(0,0,.019,.795,1.002,1.032,I);for(let A of[-1,1]){let D=(L,B)=>C(A*L,.71*A,B),W=(L,B)=>C(-.47*A,L*A,B),O=(L,B,F,U,N,Q)=>m(L(B,U),L(B,N),L(F,N),L(F,U),Q);J(D,.47,g),c(D(.47,.61),D(-.47,.61),D(0,1),g),J(W,.71,R);let H=(L,B,F,U,N)=>{let Q=K=>(se,ge)=>L?C(A*se,A*(.71+K),ge):C(-A*(.47+K),se*A,ge);if(O(Q(.006),B-F-.024,B+F+.024,U-.023,N+.023,V),O(Q(.013),B-F,B+F,U,N,E),U>0){O(Q(.022),B-.011,B+.011,U,N,G);let K=U+(N-U)*.62;O(Q(.021),B-F,B+F,K-.01,K+.01,G),O(Q(.025),B-F-.036,B+F+.036,U-.025,U+.003,G)}else O(Q(.018),B-F+.016,B+F-.016,U,.291,[.088,.074,.056]),O(Q(.02),B-F,B+F,.285,.305,V),k(0,A*.768,.16,.07,.405,.438,I)};H(!0,0,.088,.61,.81),H(!0,0,.115,-.3,.39);for(let L of[-.4,.03,.46])H(!1,L,.089,.2,.443);let _=A*.532;m(C(_,-A*.78,.571),C(_,A*.78,.571),C(0,A*.78,1.018),C(0,-A*.78,1.018),I),m(C(_,-.78,.571),C(_,.78,.571),C(_,.78,.52),C(_,-.78,.52),E);for(let L of[-.78,.78])m(C(_,L,.571),C(0,L,1.018),C(0,L,.97),C(_,L,.52),E);for(let L of[-.39,.42,.64]){let B=C(L,A*(Math.abs(L)>.5?.42:.79),0),F=z*(.094+.082*X());for(let U=0;U<22;U++){let N=X()*Be,Q=F*(.64+.53*X()),K=f.length/3,se=B.x+F*(X()-.5)*1.55,ge=B.y+F*(X()-.5),ke=X(),Ge=ze(se,ge,a)+F*ke*.92;for(let[Pe,Ae]of[[-1,-1],[1,-1],[1,1],[-1,1]])f.push(se,ge,Ge),r.push((Math.cos(N)*Pe-Math.sin(N)*Ae)*Q*.5,(Math.sin(N)*Pe+Math.cos(N)*Ae)*Q*.5,(Pe+1)*.5,(Ae+1)*.5),s.push(Math.cos(N)*.39,Math.sin(N)*.39,.19+ke*.444,.38+ke*.31);h.push(K,K+1,K+2,K,K+2,K+3)}}}}for(let p of yt(a))p.kind==="house"?v(p):x(p);let y=new te.BufferGeometry,u=new te.BufferGeometry;y.setAttribute("position",new te.Float32BufferAttribute(l,3));let w=new te.InterleavedBuffer(new Float32Array(i),6);y.setAttribute("diffuseTone",new te.InterleavedBufferAttribute(w,3,0)),y.setAttribute("normal",new te.InterleavedBufferAttribute(w,3,3)),u.setAttribute("position",new te.Float32BufferAttribute(f,3)),u.setAttribute("corner",new te.Float32BufferAttribute(r,4)),u.setAttribute("leafLight",new te.Float32BufferAttribute(s,4)),u.setIndex(h);let b={seconds:e.seconds,sun:e.sun,green:e.green,leafMap:{value:d}},M=`
   varying vec3 tint;
   uniform vec3 sun;
   vec3 haze(vec3 col,float d){
     return mix(col,vec3(.42,.56,.71),.64*(1.-exp(-.00134*max(d-26.,0.))));
   }`,T=`
   uniform float green;
   varying vec3 tint;
   void fadeIn(){
     if(green<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))>green)discard;
   }`;return o.add(new te.Mesh(y,new te.ShaderMaterial({side:te.DoubleSide,uniforms:b,vertexShader:M+`
     attribute vec3 diffuseTone;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       vec3 ambient=vec3(.32,.45,.60)*(.74+.36*abs(normal.z));
       vec3 direct=vec3(1.05,.875,.58)*max(dot(normal,sun),0.);
       tint=haze(diffuseTone*(ambient+direct),length(p.xyz));
       gl_Position=projectionMatrix*p;
     }`,fragmentShader:T+"void main(){fadeIn();gl_FragColor=vec4(tint,1.);}"}))),o.add(new te.Mesh(u,new te.ShaderMaterial({uniforms:b,alphaToCoverage:!0,vertexShader:M+`
     uniform float seconds;
     attribute vec4 leafLight,corner;
     varying vec2 st;
     void main(){
       vec3 w=position;
       float z=leafLight.z;
       float wind=sin(w.x*.66+w.y*.23+seconds*1.45)+.36*sin(w.z*2.45+seconds*3.9+w.y);
       w.xy+=vec2(.053,.022)*wind*z*z;
       vec4 p=modelViewMatrix*vec4(w,1.);
       p.xy+=corner.xy;
       st=corner.zw;
       vec3 axis=normalize(vec3(leafLight.xy,2.7*(z-.65)));
       float key=dot(axis,sun);
       float transmission=max(0.,dot(normalize((modelMatrix*vec4(w,1.)).xyz-cameraPosition),sun));
       float height=smoothstep(.33,.995,z);
       float light=clamp(.12+.65*height+.34*key+.16*transmission,0.,1.);
       vec3 dim=${t?"vec3(.036,.074,.012)":"vec3(.006,.044,.024)"};
       vec3 mid=${t?"vec3(.29,.315,.012)":"vec3(.043,.132,.016)"};
       vec3 bright=${t?"vec3(1.17,.92,.055)":"vec3(.28,.451,.052)"};
       vec3 col=mix(dim,mid,smoothstep(.16,.66,light));
       col=mix(col,bright,smoothstep(.53,1.,light));
       tint=haze(col*leafLight.w*(1.+.18*transmission),length(p.xyz));
       gl_Position=projectionMatrix*p;
     }`,fragmentShader:T+`
     varying vec2 st;
     uniform sampler2D leafMap;
     void main(){
       vec4 spray=texture2D(leafMap,st);
       if(spray.a<.225)discard;
       fadeIn();
       gl_FragColor=vec4(tint*(.36+.95*spray.r/spray.a),smoothstep(.225,.62,spray.a));
     }`}))),o}function D1(a,e){let d=j1(),o=[kt(0,e,d),null,kt(2,e,d)];for(let l of o)l&&(l.visible=!1,a.add(l));return()=>{for(let l of[0,2]){let i=o[l];i.visible=e.green.value>.001&&e.edition.value===l,i.visible&&(i.position.x=-e.track.value)}}}import*as fe from"../vendor.mjs?v=trailsB50cc88";var Je=2*Math.PI,Mt=-.054;function G1(){let a=[],e=[],d=[],o=[];function l(n,x,v,y=0,u=1){let w=a.length/3;for(let b=0;b<=n;b++)for(let M=0;M<x;M++){let T=M*Je/x,p=v(b,T),S=v(b,T+.001).sub(v(b,T-.001)),z=v(Math.min(b+1,n),T).sub(v(Math.max(b-1,0),T)),P=S.cross(z).normalize();if(a.push(p.x,p.y,p.z),e.push(P.x,P.y,P.z),d.push(y,u),b===n)continue;let q=w+b*x+M,j=w+b*x+(M+1)%x;o.push(q,j,q+x,j,j+x,q+x)}}function i(n,x){l(n.length-1,16,(v,y)=>{let[u,w]=n[v];return new fe.Vector3(Math.cos(y)*w,Math.sin(y)*w,u)},0,x)}i([[-.11,.029],[.04,.028],[.955,.0155],[.991,.0155]],.94),i([[.942,.0164],[.956,.0164]],.55);let f=[[-.038,.015],[-.035,.022],[-.025,.026],[.042,.025],[.063,.021],[.067,.017],[.068,.001]];function s(n){return Math.sign(n)*Math.pow(Math.abs(n),.55)}l(f.length-1,16,(n,x)=>{let[v,y]=f[n];return new fe.Vector3(y*.85*s(Math.cos(x)),v,1-y*s(Math.sin(x)))});let r=[[-.083,4e-4],[-.08,.01],[-.072,.017],[-.062,.021],[Mt,.022],[-.042,.021],[-.038,.018]];l(r.length-1,16,(n,x)=>{let[v,y]=r[n];return new fe.Vector3(Math.cos(x)*y,v,1-Math.sin(x)*y)},1);let h=[[.013,.018,.018,.56,0,0],[.044,.019,.017,.52,0,0],[.073,.026,.014,.43,.002,8e-4],[.108,.043,.011,.35,.007,.002],[.152,.048,.009,.26,.009,.003],[.223,.039,.007,.19,.007,.004],[.301,.031,.006,.135,.006,.006],[.39,.023,.004,.086,.006,.009],[.495,.014,.003,.052,.01,.017],[.533,.008,.0018,.032,.014,.022],[.54,.0018,5e-4,.032,.017,.024]];for(let n=0;n<3;n++){let x=n*Je/3,v=Math.cos(x),y=Math.sin(x);l(h.length-1,10,(u,w)=>{let[b,M,T,p,S,z]=h[u],P=.63*M*Math.cos(w),q=.5*T*Math.sin(w)*(1-.58*Math.cos(w)),j=P*Math.cos(p)-q*Math.sin(p)+S;return new fe.Vector3(j*v-b*y,Mt-z+q*Math.cos(p)+P*Math.sin(p),1+j*y+b*v)},1)}let t=new fe.InstancedBufferGeometry;t.setIndex(o),t.setAttribute("position",new fe.Float32BufferAttribute(a,3)),t.setAttribute("normal",new fe.Float32BufferAttribute(e,3)),t.setAttribute("drive",new fe.Float32BufferAttribute(d,2));let c=[],m=[];for(let{x:n,y:x,h:v,seed:y}of Ke){c.push(n,x,ze(n,x,1),v);let u=-.56+.065*Math.sin(y*.21);m.push(Math.cos(u),Math.sin(u),Je*Math.sin(y*2.4),.87+.074*Math.cos(y))}return t.instanceCount=Ke.length,t.setAttribute("site",new fe.InstancedBufferAttribute(new Float32Array(c),4)),t.setAttribute("rotor",new fe.InstancedBufferAttribute(new Float32Array(m),4)),t}function I1(a,e){let d=new fe.ShaderMaterial({uniforms:{seconds:e.seconds,green:e.green,sun:e.sun},vertexShader:`
     attribute vec2 drive;
     attribute vec4 site,rotor;
     uniform float seconds;
     uniform vec3 sun;
     varying vec3 tint;
     void main(){
       vec3 p=position,n=normal;
       float phase=drive.x*(rotor.z-seconds*rotor.w);
       float cs=cos(phase),sn=sin(phase);
       mat2 spin=mat2(cs,sn,-sn,cs);
       mat2 yaw=mat2(rotor.x,rotor.y,-rotor.y,rotor.x);
       p.xz=spin*(p.xz-vec2(0.,1.))+vec2(0.,1.);
       n.xz=spin*n.xz;
       p.xy=yaw*p.xy;
       n.xy=yaw*n.xy;
       vec4 world=modelMatrix*vec4(site.xyz+p*site.w,1.);
       vec3 eye=cameraPosition-world.xyz;
       float d=length(eye);
       float ambient=.75+.23*n.z;
       float diffuse=max(dot(n,sun),0.);
       float shine=pow(max(dot(n,normalize(sun+normalize(eye))),0.),22.);
       float base=mix(.72,1.,smoothstep(.02,.35,p.z));
       tint=drive.y*base*(ambient*vec3(.603,.654,.699)+vec3(1.24,1.07,.82)*diffuse+shine*.35);
       tint=mix(tint,vec3(.47,.583,.77),1.-exp(-.00235*max(0.,d-50.)));
       gl_Position=projectionMatrix*viewMatrix*world;
     }`,fragmentShader:`
     varying vec3 tint;
     uniform float green;
     void main(){
       if(green<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))>green)discard;
       gl_FragColor=vec4(tint,1.);
     }`}),o=new fe.Mesh(G1(),d);return o.frustumCulled=!1,o.visible=!1,a.add(o),()=>{o.visible=e.green.value>.001&&e.edition.value===1,o.visible&&(o.position.x=-e.track.value)}}var zt=await At(),ye={times:[{id:"04",start:0,end:48,frames:48},{id:"05",start:48,end:59,frames:11},{id:"09",start:59,end:73,frames:14},{id:"10",start:73,end:113,frames:40},{id:"11",start:113,end:145,frames:32},{id:"12",start:145,end:147,frames:2},{id:"15",start:147,end:177,frames:30},{id:"16",start:177,end:192,frames:15},{id:"19",start:192,end:234,frames:42},{id:"20",start:234,end:288,frames:54},{id:"30",start:288,end:320,frames:32},{id:"31",start:320,end:333,frames:13},{id:"35",start:333,end:364,frames:31},{id:"36",start:364,end:377,frames:13},{id:"38",start:377,end:422,frames:45},{id:"39",start:422,end:429,frames:7},{id:"41",start:429,end:451,frames:22},{id:"43",start:451,end:463,frames:12},{id:"44",start:463,end:497,frames:34},{id:"45",start:497,end:513,frames:16}],tracks:{10:[{f:0,rwx:.7,rwy:.0833,rimRight:.8156,rimBottom:.6944,q:"medium"},{f:1,rwx:.6625,rwy:.0944,rimRight:.7937,rimBottom:.7,q:"medium"},{f:2,rwx:.625,rwy:.1056,rimRight:.7781,rimBottom:.7111,q:"medium"},{f:3,rwx:.5844,rwy:.1111,rimRight:.7594,rimBottom:.7333,q:"medium"},{f:4,rwx:.5437,rwy:.1222,rimRight:.7188,rimBottom:.7722,q:"medium"},{f:5,rwx:.5094,rwy:.1278,rimRight:.7031,rimBottom:.8111,q:"medium"},{f:6,rwx:.5,rwy:.1333,rimRight:.6937,rimBottom:.8167,q:"medium"},{f:7,rwx:.4875,rwy:.1333,rimRight:.6844,rimBottom:.8278,q:"medium"},{f:8,rwx:.4781,rwy:.1333,rimRight:.675,rimBottom:.8333,q:"medium"},{f:9,rwx:.4688,rwy:.1333,rimRight:.6656,rimBottom:.8389,q:"medium"},{f:10,rwx:.4594,rwy:.1333,rimRight:.6563,rimBottom:.8444,q:"medium"},{f:11,rwx:.4531,rwy:.1278,rimRight:.65,rimBottom:.8444,q:"medium"},{f:12,rwx:.4469,rwy:.1278,rimRight:.6469,rimBottom:.85,q:"medium"},{f:13,rwx:.4406,rwy:.1278,rimRight:.6438,rimBottom:.8556,q:"medium"},{f:14,rwx:.4344,rwy:.1278,rimRight:.6438,rimBottom:.8611,q:"medium"},{f:15,rwx:.4313,rwy:.1222,rimRight:.6406,rimBottom:.8667,q:"medium"},{f:16,rwx:.425,rwy:.1222,rimRight:.6375,rimBottom:.8722,q:"medium"},{f:17,rwx:.4188,rwy:.1222,rimRight:.6344,rimBottom:.8722,q:"medium"},{f:18,rwx:.4156,rwy:.1222,rimRight:.6312,rimBottom:.8778,q:"medium"},{f:19,rwx:.4094,rwy:.1167,rimRight:.6281,rimBottom:.8778,q:"medium"},{f:20,rwx:.4063,rwy:.1111,rimRight:.625,rimBottom:.8833,q:"medium"},{f:21,rwx:.4,rwy:.1111,rimRight:.6219,rimBottom:.8889,q:"medium"},{f:22,rwx:.3937,rwy:.1111,rimRight:.6188,rimBottom:.8889,q:"medium"},{f:23,rwx:.3875,rwy:.1056,rimRight:.6156,rimBottom:.8944,q:"medium"},{f:24,rwx:.3812,rwy:.1056,rimRight:.6125,rimBottom:.8944,q:"medium"},{f:25,rwx:.375,rwy:.1056,rimRight:.6094,rimBottom:.9,q:"medium"},{f:26,rwx:.3688,rwy:.1056,rimRight:.6062,rimBottom:.9,q:"medium"},{f:27,rwx:.3625,rwy:.1,rimRight:.6031,rimBottom:.9056,q:"medium"},{f:28,rwx:.3563,rwy:.1,rimRight:.6,rimBottom:.9056,q:"medium"},{f:29,rwx:.35,rwy:.1,rimRight:.6,rimBottom:.9056,q:"medium"},{f:30,rwx:.3438,rwy:.1,rimRight:.5969,rimBottom:.9111,q:"medium"},{f:31,rwx:.3375,rwy:.1,rimRight:.5969,rimBottom:.9111,q:"medium"},{f:32,rwx:.3312,rwy:.1,rimRight:.5938,rimBottom:.9111,q:"medium"},{f:33,rwx:.325,rwy:.0944,rimRight:.5906,rimBottom:.9111,q:"medium"},{f:34,rwx:.3187,rwy:.0944,rimRight:.5875,rimBottom:.9167,q:"medium"},{f:35,rwx:.3125,rwy:.0944,rimRight:.5844,rimBottom:.9167,q:"medium"},{f:36,rwx:.3063,rwy:.0889,rimRight:.5813,rimBottom:.9167,q:"medium"},{f:37,rwx:.3,rwy:.0889,rimRight:.5781,rimBottom:.9167,q:"medium"},{f:38,rwx:.2938,rwy:.0889,rimRight:.575,rimBottom:.9167,q:"medium"},{f:39,rwx:.2875,rwy:.0889,rimRight:.5719,rimBottom:.9167,q:"medium"}],11:[{f:0,rimRight:.1625,rimBottom:.8667,q:"high"},{f:1,rimRight:.1594,rimBottom:.8667,q:"high"},{f:2,rimRight:.1594,rimBottom:.8667,q:"high"},{f:3,rimRight:.1563,rimBottom:.8667,q:"high"},{f:4,rimRight:.1563,rimBottom:.8667,q:"high"},{f:5,rimRight:.1531,rimBottom:.8611,q:"high"},{f:6,rimRight:.15,rimBottom:.8611,q:"high"},{f:7,rimRight:.1469,rimBottom:.8611,q:"high"},{f:8,rimRight:.1437,rimBottom:.8611,q:"high"},{f:9,rimRight:.1437,rimBottom:.8611,q:"high"},{f:10,rimRight:.1406,rimBottom:.8611,q:"high"},{f:11,rimRight:.1375,rimBottom:.85,q:"high"},{f:12,rimRight:.1375,rimBottom:.85,q:"high"},{f:13,rimRight:.1344,rimBottom:.85,q:"high"},{f:14,rimRight:.1313,rimBottom:.85,q:"high"},{f:15,rimRight:.1281,rimBottom:.85,q:"high"},{f:16,rimRight:.125,rimBottom:.8444,q:"high"},{f:17,rimRight:.125,rimBottom:.8444,q:"high"},{f:18,rimRight:.1219,rimBottom:.8444,q:"high"},{f:19,rimRight:.1187,rimBottom:.8389,q:"medium"},{f:20,rimRight:.1062,rimBottom:.8278,q:"medium"},{f:21,rimRight:.0844,rimBottom:.85,q:"medium"},{f:22,badge:.9219,by:.2667,q:"medium"},{f:23,badge:.8281,by:.2833,q:"medium"},{f:24,badge:.7562,by:.3056,q:"medium"},{f:25,badge:.6875,by:.3389,q:"high"},{f:26,badge:.6188,by:.35,q:"high"},{f:27,badge:.5563,by:.3778,q:"high"},{f:28,badge:.4813,by:.4,q:"high"},{f:29,badge:.4281,by:.4111,q:"high"},{f:30,badge:.3812,by:.4333,q:"high"},{f:31,badge:.3281,by:.4444,q:"high"}],12:[{f:0,badge:.0969,by:.7111,rx:.8063,ly:.4889,q:"high"},{f:1,badge:.1094,by:.7,rx:.8125,ly:.4833,q:"high"}],15:[{f:0},{f:1},{f:2},{f:3,x:.9844,y:.4306,w:.0313,h:.2611,clip:"R"},{f:4,x:.9531,y:.4194,w:.0938,h:.3278,clip:"R"},{f:5,x:.9109,y:.3806,w:.1781,h:.3833,fwx:.8875,fwy:.45,clip:"R"},{f:6,x:.8922,y:.3611,w:.2156,h:.3778,fwx:.8406,fwy:.45,clip:"R"},{f:7,x:.8703,y:.3333,w:.2594,h:.4556,fwx:.7844,fwy:.4389,clip:"R"},{f:8,x:.85,y:.3194,w:.3,h:.5278,fwx:.7406,fwy:.4333,clip:"R"},{f:9,x:.8359,y:.325,w:.3281,h:.5833,fwx:.7063,fwy:.4333,clip:"R"},{f:10,x:.8063,y:.3472,w:.3875,h:.6278,fwx:.6563,fwy:.4278,rwx:.9313,rwy:.4778,clip:"R"},{f:11,x:.7953,y:.35,w:.4094,h:.6111,fwx:.6281,fwy:.4222,rwx:.825,rwy:.4778,clip:"R"},{f:12,x:.7781,y:.3611,w:.4437,h:.5778,fwx:.5906,fwy:.4222,rwx:.7625,rwy:.4778,clip:"R"},{f:13,x:.7672,y:.375,w:.4656,h:.5722,fwx:.5625,fwy:.4222,rwx:.6875,rwy:.4778,clip:"R"},{f:14,x:.75,y:.3722,w:.5,h:.5444,fwx:.5313,fwy:.4278,rwx:.6219,rwy:.4778,clip:"R"},{f:15,x:.7312,y:.3722,w:.5375,h:.5111,fwx:.4906,fwy:.4278,rwx:.5375,rwy:.4778,clip:"R"},{f:16,x:.6969,y:.375,w:.5188,h:.4833,lx:.5781,rx:.8594,ly:.2667,d:.2813},{f:17,x:.6563,y:.3861,w:.475,h:.4611,lx:.5437,rx:.7937,ly:.2833,d:.25},{f:18,x:.6062,y:.3917,w:.4375,h:.4278,lx:.4938,rx:.7562,ly:.2889,d:.2625},{f:19,x:.5516,y:.4,w:.4344,h:.4222,lx:.4094,rx:.6969,ly:.2944,d:.2875},{f:20,x:.4734,y:.3972,w:.4406,h:.4278,lx:.3281,rx:.6094,ly:.3,d:.2813},{f:21,x:.425,y:.3944,w:.4437,h:.4333,lx:.2781,rx:.5406,ly:.3,d:.2625},{f:22,x:.3828,y:.3806,w:.4406,h:.4611,lx:.2375,rx:.5031,ly:.3056,d:.2656},{f:23,x:.3609,y:.3778,w:.4656,h:.4667,lx:.2094,rx:.4688,ly:.3,d:.2594},{f:24,x:.3406,y:.375,w:.4938,h:.4722,lx:.1844,rx:.4531,ly:.2944,d:.2687,fwx:.5844,fwy:.4167,rwx:.5062,rwy:.4778},{f:25,x:.3156,y:.375,w:.5375,h:.4722,lx:.1406,rx:.4063,ly:.2944,d:.2656,fwx:.5844,fwy:.4167,rwx:.4813,rwy:.4722},{f:26,x:.3125,y:.3778,w:.5625,h:.4667,lx:.1219,rx:.3719,ly:.2889,d:.25,fwx:.5875,fwy:.4167,rwx:.4594,rwy:.4722},{f:27,x:.3125,y:.3778,w:.5813,h:.4667,lx:.1062,rx:.3563,ly:.2833,d:.25,fwx:.5938,fwy:.4167,rwx:.4469,rwy:.4722},{f:28,x:.3125,y:.3806,w:.6,h:.4722,lx:.1,rx:.3344,ly:.2889,d:.2344,fwx:.6062,fwy:.4167,rwx:.4344,rwy:.4722},{f:29,x:.3156,y:.3806,w:.6188,h:.4722,lx:.0875,rx:.3281,ly:.2833,d:.2406,fwx:.6125,fwy:.4167,rwx:.425,rwy:.4722}],16:[{f:0,fwx:.4156,fwy:.4833,rimRight:.6656,rimBottom:.9278,q:"high",fog:1},{f:1,fwx:.4063,fwy:.4833,rimRight:.6563,rimBottom:.9278,q:"medium",fog:1},{f:2,fwx:.3969,fwy:.4722,rimRight:.6469,rimBottom:.9167,q:"medium",fog:2},{f:3,fwx:.3875,fwy:.4778,rimRight:.6375,rimBottom:.9222,q:"medium",fog:2},{f:4,fwx:.3781,fwy:.4667,rimRight:.6281,rimBottom:.9111,q:"low",fog:2},{f:5,fwx:.3719,fwy:.4556,rimRight:.6219,rimBottom:.9,q:"medium",fog:2},{f:6,fwx:.3656,fwy:.4611,rimRight:.6156,rimBottom:.9056,q:"medium",fog:2},{f:7,fwx:.3563,fwy:.4667,rimRight:.6062,rimBottom:.9111,q:"medium",fog:2},{f:8,fwx:.35,fwy:.4722,rimRight:.6,rimBottom:.9167,q:"high",fog:1},{f:9,fwx:.3438,fwy:.4833,rimRight:.5938,rimBottom:.9278,q:"high",fog:1},{f:10,fwx:.3375,fwy:.4944,rimRight:.5875,rimBottom:.9389,q:"high",fog:1},{f:11,fwx:.3375,fwy:.5,rimRight:.5875,rimBottom:.9444,q:"high",fog:0},{f:12,fwx:.3375,fwy:.5056,rimRight:.5875,rimBottom:.95,q:"high",fog:0},{f:13,fwx:.3375,fwy:.5056,rimRight:.5875,rimBottom:.95,q:"high",fog:0},{f:14,fwx:.3375,fwy:.5111,rimRight:.5875,rimBottom:.9556,q:"high",fog:0}],19:[{f:0,x:.5,y:.3472,w:.8688,h:.6944,lx:.2437,rx:.8875,ly:.2778,d:.6438,badge:.6813,by:.4222,clip:"T"},{f:1,x:.5047,y:.3361,w:.8781,h:.6722,lx:.2406,rx:.8969,ly:.2722,d:.6563,badge:.6687,by:.4056,clip:"T"},{f:2,x:.5062,y:.3278,w:.8875,h:.6556,lx:.2188,rx:.9031,ly:.2556,d:.6844,badge:.6563,by:.3889,clip:"T"},{f:3,x:.5031,y:.3278,w:.9,h:.6556,lx:.1844,rx:.9031,ly:.25,d:.7188,badge:.6438,by:.3833,clip:"T"},{f:4,x:.4906,y:.3333,w:.9313,h:.6667,lx:.1437,rx:.9094,ly:.25,d:.7656,badge:.6125,by:.3667,clip:"T"},{f:5,x:.4828,y:.3528,w:.9656,h:.7056,lx:.1062,rx:.9031,ly:.2389,d:.7969,badge:.5687,by:.3889,clip:"LT"},{f:6,x:.4828,y:.3667,w:.9656,h:.7333,lx:.0656,rx:.9,ly:.2444,d:.8344,badge:.5437,by:.3944,clip:"LT"},{f:7,x:.4813,y:.375,w:.9625,h:.75,lx:.0313,rx:.8969,ly:.2556,d:.8656,badge:.5031,by:.4,clip:"LT"},{f:8,x:.4781,y:.375,w:.9563,h:.75,rx:.8812,ly:.2389,badge:.4625,by:.4167,clip:"LT"},{f:9,x:.475,y:.3778,w:.95,h:.7556,rx:.8594,ly:.2333,badge:.4125,by:.4111,clip:"LT"},{f:10,x:.4625,y:.3833,w:.925,h:.7667,rx:.8187,ly:.2222,badge:.3063,by:.3889,clip:"LT"},{f:11,x:.4516,y:.3917,w:.9031,h:.7833,rx:.7937,ly:.2167,badge:.2687,by:.3833,clip:"LT"},{f:12,x:.4484,y:.4028,w:.8969,h:.8056,rx:.7438,ly:.2056,badge:.2062,by:.3778,clip:"LT"},{f:13,x:.4375,y:.4028,w:.875,h:.8056,rx:.7125,ly:.1944,badge:.1625,by:.3778,clip:"LT"},{f:14,x:.4328,y:.4,w:.8656,h:.8,rx:.6875,ly:.1778,badge:.1375,by:.3611,clip:"LT"},{f:15,x:.4344,y:.4,w:.8688,h:.8,rx:.6312,ly:.1611,badge:.0844,by:.3333,clip:"LT"},{f:16,x:.4531,y:.4,w:.9063,h:.8,rx:.6062,ly:.1556,badge:.075,by:.3111,fwx:.8281,fwy:.4333,clip:"LT"},{f:17,x:.4781,y:.4,w:.9563,h:.8,rx:.6031,ly:.15,badge:.075,by:.3056,fwx:.8438,fwy:.4333,clip:"LT"},{f:18,x:.5,y:.4,w:1,h:.8,rx:.5938,ly:.15,badge:.0875,by:.3056,fwx:.8531,fwy:.4389,clip:"LRT"},{f:19,x:.5,y:.4,w:1,h:.8,rx:.5906,ly:.1556,badge:.1031,by:.3056,fwx:.8562,fwy:.4389,clip:"LRT"},{f:20,x:.5,y:.4,w:1,h:.8,rx:.6062,ly:.1667,badge:.1531,by:.3167,fwx:.8688,fwy:.4444,clip:"LRT"},{f:21,x:.5,y:.4,w:1,h:.8,rx:.6156,ly:.1667,badge:.1781,by:.3222,fwx:.875,fwy:.45,clip:"LRT"},{f:22,x:.5359,y:.4,w:.9281,h:.8,rx:.6469,ly:.1667,badge:.2188,by:.3222,fwx:.9313,fwy:.4556,clip:"RT"},{f:23,x:.5547,y:.4,w:.8906,h:.8,rx:.6719,ly:.1722,badge:.2531,by:.3278,fwx:.9625,fwy:.4556,clip:"RT"},{f:24,x:.575,y:.4,w:.85,h:.8,rx:.7031,ly:.1667,badge:.275,by:.3111,fwx:.9781,fwy:.4556,clip:"RT"},{f:25,x:.6125,y:.4,w:.775,h:.8,rx:.7625,ly:.1722,badge:.3438,by:.3167,clip:"RT"},{f:26,x:.625,y:.4,w:.75,h:.8,rx:.7813,ly:.1778,badge:.3625,by:.3222,clip:"RT"},{f:27,x:.6344,y:.4,w:.7312,h:.8,rx:.7813,ly:.1889,badge:.375,by:.3333,clip:"RT"},{f:28,x:.6344,y:.4,w:.7312,h:.8,rx:.7719,ly:.2,badge:.3812,by:.3389,clip:"RT"},{f:29,x:.6297,y:.4,w:.7406,h:.8,rx:.7688,ly:.2167,badge:.3625,by:.3611,clip:"RT"},{f:30,x:.6109,y:.4028,w:.7781,h:.8056,rx:.6937,ly:.2333,badge:.3219,by:.3722,clip:"RT"},{f:31,x:.5813,y:.425,w:.8375,h:.85,rx:.6188,ly:.2389,badge:.2344,by:.3778,fwx:.9594,fwy:.5667,clip:"RT"},{f:32,x:.5281,y:.4444,w:.9437,h:.8889,rx:.5156,ly:.2389,badge:.1094,by:.3722,fwx:.8719,fwy:.5667,clip:"RT"},{f:33,x:.5,y:.4944,w:1,h:.9889,rx:.2469,ly:.2278,fwx:.6813,fwy:.6556,clip:"LRT"},{f:34,x:.5,y:.5,w:1,h:1,fwx:.5031,fwy:.6722,clip:"LRTB"},{f:35,x:.5,y:.5,w:1,h:1,fwx:.0625,fwy:.7222,clip:"LRTB"},{f:36,x:.5,y:.4583,w:1,h:.9167,clip:"LRT"},{f:37,x:.5,y:.5,w:1,h:1,rwx:.9313,rwy:.7444,clip:"LRTB"},{f:38,x:.4719,y:.5,w:.9437,h:1,rwx:.5625,rwy:.75,clip:"LTB"},{f:39,x:.1891,y:.3778,w:.3781,h:.7556,clip:"LT"},{f:40},{f:41}],20:[{f:0,x:.4969,y:.5778,w:.6687,h:.3556,lx:.2687,ly:.55,fwx:.3688,fwy:.6444,rwx:.7531,rwy:.6444},{f:1,x:.4953,y:.5778,w:.6719,h:.3556,lx:.2656,ly:.5444,fwx:.3656,fwy:.6389,rwx:.7531,rwy:.6444},{f:2,x:.4953,y:.5722,w:.6719,h:.3556,lx:.2656,ly:.5444,fwx:.3656,fwy:.6389,rwx:.75,rwy:.6389},{f:3,x:.4906,y:.5722,w:.675,h:.3556,lx:.2625,ly:.5389,fwx:.3625,fwy:.6333,rwx:.7469,rwy:.6389},{f:4,x:.4875,y:.5694,w:.675,h:.35,lx:.2562,ly:.5333,fwx:.3563,fwy:.6278,rwx:.7438,rwy:.6333},{f:5,x:.4828,y:.5667,w:.6781,h:.3444,lx:.25,ly:.5333,fwx:.35,fwy:.6278,rwx:.7406,rwy:.6278},{f:6,x:.4813,y:.5639,w:.6813,h:.35,lx:.2469,ly:.5333,fwx:.3469,fwy:.6278,rwx:.7406,rwy:.6278},{f:7,x:.4813,y:.5639,w:.6813,h:.35,lx:.2469,ly:.5333,fwx:.3469,fwy:.6278,rwx:.7406,rwy:.6278},{f:8,x:.4813,y:.5667,w:.6813,h:.3556,lx:.2469,ly:.5333,fwx:.3469,fwy:.6278,rwx:.7406,rwy:.6333},{f:9,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:10,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:11,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:12,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:13,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:14,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:15,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:16,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:17,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:18,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:19,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:20,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:21,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:22,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:23,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:24,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:25,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:26,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:27,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:28,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:29,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:30,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:31,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:32,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:33,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:34,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:35,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:36,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:37,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:38,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:39,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:40,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:41,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:42,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:43,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:44,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:45,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:46,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:47,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:48,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:49,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:50,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:51,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:52,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:53,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389}],30:[{f:0,rimRight:.0938,rimBottom:.8389,q:"medium"},{f:1,rimRight:.1,rimBottom:.8389,q:"medium"},{f:2,rimRight:.1094,rimBottom:.8444,q:"medium"},{f:3,rimRight:.1125,rimBottom:.8444,q:"medium"},{f:4,rimRight:.1156,rimBottom:.8444,q:"medium"},{f:5,rimRight:.1187,rimBottom:.8444,q:"high"},{f:6,rimRight:.1187,rimBottom:.85,q:"high"},{f:7,rimRight:.1219,rimBottom:.85,q:"high"},{f:8,rimRight:.1281,rimBottom:.85,q:"high"},{f:9,rimRight:.1313,rimBottom:.85,q:"high"},{f:10,rimRight:.1313,rimBottom:.85,q:"high"},{f:11,rimRight:.1344,rimBottom:.85,q:"high"},{f:12,rimRight:.1406,rimBottom:.85,q:"high"},{f:13,rimRight:.1406,rimBottom:.85,q:"high"},{f:14,rimRight:.1469,rimBottom:.85,q:"high"},{f:15,rimRight:.1437,rimBottom:.85,q:"high"},{f:16,rimRight:.1406,rimBottom:.8611,q:"high"},{f:17,rimRight:.1469,rimBottom:.8667,q:"high"},{f:18,rimRight:.15,rimBottom:.8667,q:"high"},{f:19,rimRight:.1531,rimBottom:.8667,q:"high"},{f:20,rimRight:.1531,rimBottom:.8667,q:"high"},{f:21,rimRight:.1531,rimBottom:.8667,q:"high"},{f:22,rimRight:.1563,rimBottom:.8667,q:"high"},{f:23,rimRight:.1594,rimBottom:.8667,q:"high"},{f:24,rimRight:.1625,rimBottom:.8667,q:"high"},{f:25,rimRight:.1625,rimBottom:.8667,q:"high"},{f:26,rimRight:.1656,rimBottom:.8667,q:"high"},{f:27,rimRight:.1688,rimBottom:.8667,q:"high"},{f:28,rimRight:.1719,rimBottom:.8722,q:"high"},{f:29,rimRight:.175,rimBottom:.8722,q:"high"},{f:30,rimRight:.1781,rimBottom:.8722,q:"high"},{f:31,rimRight:.175,rimBottom:.8722,q:"high"}],31:[{f:0,badge:.4656,by:.4389,rx:.6906,ly:.3639,fog:1,q:"medium",rly:.6889,lx:.3563,lly:.0389,roll:47.6,d:.3344},{f:1,badge:.4625,by:.4444,rx:.6875,ly:.3528,fog:1,q:"medium",rly:.6556,lx:.3469,lly:.05,roll:45,d:.3406},{f:2,badge:.4594,by:.45,rx:.6844,ly:.3472,fog:1,q:"medium",rly:.6389,lx:.3406,lly:.0556,roll:43.7,d:.3438},{f:3,badge:.4562,by:.4556,rx:.6781,ly:.3444,fog:1,q:"medium",rly:.6222,lx:.3281,lly:.0667,roll:41.8,d:.35},{f:4,badge:.4562,by:.4556,rx:.6781,ly:.3417,fog:2,q:"medium",rly:.6,lx:.3219,lly:.0833,roll:39.2,d:.3563},{f:5,badge:.4562,by:.4611,rx:.675,ly:.35,fog:2,q:"low",rly:.5944,lx:.3187,lly:.1056,roll:37.7,d:.3563},{f:6,badge:.4562,by:.4611,rx:.6719,ly:.5778,fog:2,q:"low",rly:.5778},{f:7,badge:.4562,by:.4667,rx:.6687,ly:.5667,fog:2,q:"low",rly:.5667},{f:8,badge:.4562,by:.4722,rx:.6687,ly:.5611,fog:2,q:"low",rly:.5611},{f:9,badge:.4562,by:.4778,rx:.6625,ly:.5389,fog:2,q:"medium",rly:.5389},{f:10,badge:.4562,by:.4778,rx:.6687,ly:.5444,fog:1,q:"medium",rly:.5444},{f:11,badge:.4531,by:.4889,rx:.6687,ly:.375,fog:1,q:"high",rly:.5389,lx:.2875,lly:.2111,roll:25.8,d:.3812},{f:12,badge:.4531,by:.4944,rx:.6687,ly:.3833,fog:0,q:"high",rly:.5389,lx:.2813,lly:.2278,roll:24.3,d:.3875}],35:[{f:0,x:.5219,y:.4694,w:.4625,h:.2722,lx:.3531,ly:.4556,fwx:.4469,fwy:.5222},{f:1,x:.5203,y:.4639,w:.4656,h:.2722,lx:.3531,ly:.45,fwx:.45,fwy:.5222},{f:2,x:.5188,y:.4583,w:.4688,h:.2722,lx:.3563,ly:.45,fwx:.4531,fwy:.5167},{f:3,x:.5219,y:.4556,w:.4813,h:.2778,lx:.3563,ly:.4444,fwx:.4594,fwy:.5167},{f:4,x:.5281,y:.4528,w:.4875,h:.2833,lx:.3594,ly:.4389,fwx:.4688,fwy:.5167},{f:5,x:.5297,y:.45,w:.4969,h:.2889,lx:.3656,ly:.4389,fwx:.4719,fwy:.5167},{f:6,x:.5313,y:.45,w:.5125,h:.3,lx:.3688,ly:.4333,fwx:.475,fwy:.5167},{f:7,x:.5281,y:.45,w:.5313,h:.3,lx:.3656,ly:.4333,fwx:.4781,fwy:.5167},{f:8,x:.525,y:.4528,w:.5437,h:.3167,lx:.3625,ly:.4333,fwx:.4781,fwy:.5222},{f:9,x:.5203,y:.45,w:.5531,h:.3222,lx:.3625,ly:.4333,fwx:.4813,fwy:.5222},{f:10,x:.5172,y:.4528,w:.5656,h:.3278,lx:.3625,ly:.4333,fwx:.4844,fwy:.5222},{f:11,x:.5172,y:.4556,w:.5844,h:.3444,lx:.3625,ly:.4333,fwx:.4875,fwy:.5278},{f:12,x:.5203,y:.4583,w:.5969,h:.35,lx:.3625,ly:.4333,fwx:.4969,fwy:.5278},{f:13,x:.5266,y:.4611,w:.6031,h:.3667,lx:.3719,ly:.4333,fwx:.5094,fwy:.5333},{f:14,x:.5297,y:.4611,w:.6156,h:.3778,lx:.375,ly:.4278,fwx:.5219,fwy:.5333},{f:15,x:.5266,y:.4611,w:.6219,h:.3889,lx:.3781,ly:.4278,fwx:.5281,fwy:.5333},{f:16,x:.5219,y:.4611,w:.6312,h:.4,lx:.3781,ly:.4278,fwx:.5313,fwy:.5333},{f:17,x:.5234,y:.4583,w:.6406,h:.4167,lx:.3844,ly:.4222,fwx:.5437,fwy:.5333},{f:18,x:.5266,y:.4444,w:.6531,h:.4222,lx:.3906,ly:.4167,fwx:.5531,fwy:.5278},{f:19,x:.5219,y:.4389,w:.6625,h:.4333,lx:.3937,ly:.4111,fwx:.5563,fwy:.5278},{f:20,x:.5109,y:.4389,w:.6781,h:.4444,lx:.3937,ly:.4056,fwx:.55,fwy:.5278},{f:21,x:.5,y:.4389,w:.6875,h:.4556,lx:.3906,ly:.4056,fwx:.5469,fwy:.5333},{f:22,x:.4859,y:.4417,w:.6906,h:.4611,lx:.3844,ly:.4056,fwx:.5375,fwy:.5389},{f:23,x:.4625,y:.4472,w:.7,h:.4722,lx:.3781,ly:.4056,fwx:.5281,fwy:.5389},{f:24,x:.4437,y:.4444,w:.7125,h:.4778,lx:.3625,ly:.4056,fwx:.5219,fwy:.5389},{f:25,x:.425,y:.4444,w:.725,h:.4889,lx:.3438,ly:.4,fwx:.5094,fwy:.5444},{f:26,x:.4141,y:.4472,w:.7406,h:.4944,lx:.3344,ly:.3944,fwx:.4938,fwy:.5444},{f:27,x:.3969,y:.4444,w:.7562,h:.5,lx:.3281,ly:.3889,fwx:.4844,fwy:.55},{f:28,x:.3859,y:.4444,w:.7719,h:.5111,lx:.3094,ly:.3889,fwx:.4781,fwy:.55,clip:"L"},{f:29,x:.3844,y:.4472,w:.7688,h:.5167,lx:.3031,ly:.3889,fwx:.4781,fwy:.55,clip:"L"},{f:30,x:.3844,y:.4417,w:.7688,h:.5278,lx:.2969,ly:.3833,fwx:.4906,fwy:.55,clip:"L"}],36:[{f:0,badge:.675,by:.5222,badgeW:.4281,q:"high",fog:0},{f:1,badge:.675,by:.5333,badgeW:.4281,q:"high",fog:0},{f:2,badge:.675,by:.5222,badgeW:.4281,q:"high",fog:0},{f:3,badge:.6781,by:.5278,badgeW:.4281,q:"high",fog:0},{f:4,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:5,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:6,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:7,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:8,badge:.6781,by:.5333,badgeW:.4281,q:"high",fog:0},{f:9,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:1},{f:10,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:2},{f:11,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:1},{f:12,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:1}],38:[{f:0,x:.4781,y:.6028,w:.85,h:.7944,lx:.1875,rx:.7781,ly:.4333,d:.5906,clip:"B"},{f:1,x:.4766,y:.6028,w:.8469,h:.7944,lx:.1844,rx:.7719,ly:.4278,d:.5875,clip:"B"},{f:2,x:.4797,y:.6028,w:.8406,h:.7944,lx:.1906,rx:.7688,ly:.4278,d:.5781,clip:"B"},{f:3,x:.4813,y:.6,w:.8375,h:.8,lx:.1938,rx:.7719,ly:.4056,d:.5781,clip:"B"},{f:4,x:.4859,y:.5972,w:.8344,h:.8056,lx:.2031,rx:.7719,ly:.4,d:.5687,clip:"B"},{f:5,x:.4875,y:.5972,w:.8313,h:.8056,lx:.2062,rx:.7719,ly:.4,d:.5656,clip:"B"},{f:6,x:.4906,y:.6028,w:.825,h:.7944,lx:.2125,rx:.7688,ly:.4,d:.5563,clip:"B"},{f:7,x:.4938,y:.6083,w:.8187,h:.7833,lx:.2156,rx:.7719,ly:.4111,d:.5563,clip:"B"},{f:8,x:.4969,y:.6111,w:.8125,h:.7778,lx:.2188,rx:.7719,ly:.4167,d:.5531,clip:"B"},{f:9,x:.4984,y:.6194,w:.8094,h:.7611,lx:.225,rx:.7781,ly:.4278,d:.5531,clip:"B"},{f:10,x:.5,y:.625,w:.8063,h:.75,lx:.2281,rx:.7781,ly:.4444,d:.55,clip:"B"},{f:11,x:.5016,y:.6278,w:.8031,h:.7444,lx:.2313,rx:.7813,ly:.4444,d:.55,clip:"B"},{f:12,x:.5,y:.6278,w:.8,h:.7444,lx:.2313,rx:.7781,ly:.45,d:.5469,clip:"B"},{f:13,x:.5,y:.6306,w:.7937,h:.7389,lx:.2344,rx:.7781,ly:.4556,d:.5437,clip:"B"},{f:14,x:.5016,y:.6306,w:.7906,h:.7389,lx:.2406,rx:.7781,ly:.4611,d:.5375,clip:"B"},{f:15,x:.5016,y:.6333,w:.7906,h:.7333,lx:.2406,rx:.7781,ly:.4722,d:.5375,clip:"B"},{f:16,x:.4984,y:.6389,w:.7844,h:.7222,lx:.2406,rx:.7781,ly:.4889,d:.5375,clip:"B"},{f:17,x:.4969,y:.6417,w:.775,h:.7167,lx:.2469,rx:.7781,ly:.5056,d:.5313,clip:"B"},{f:18,x:.4953,y:.6444,w:.7719,h:.7111,lx:.2469,rx:.7781,ly:.5056,d:.5313,clip:"B"},{f:19,x:.4938,y:.6389,w:.7688,h:.7222,lx:.2469,rx:.7781,ly:.4944,d:.5313,clip:"B"},{f:20,x:.4922,y:.6361,w:.7656,h:.7278,lx:.2437,rx:.7688,ly:.4889,d:.525,clip:"B"},{f:21,x:.4891,y:.6306,w:.7656,h:.7389,lx:.2437,rx:.7625,ly:.4833,d:.5188,clip:"B"},{f:22,x:.4859,y:.6222,w:.7594,h:.7556,lx:.2406,rx:.7562,ly:.4778,d:.5156,clip:"B"},{f:23,x:.4828,y:.6194,w:.7531,h:.7611,lx:.2406,rx:.7531,ly:.4667,d:.5125,clip:"B"},{f:24,x:.4766,y:.6111,w:.7531,h:.7778,lx:.2344,rx:.7438,ly:.4611,d:.5094,clip:"B"},{f:25,x:.4734,y:.6083,w:.7469,h:.7833,lx:.2281,rx:.7375,ly:.4611,d:.5094,clip:"B"},{f:26,x:.4625,y:.6,w:.7438,h:.8,lx:.2219,rx:.7281,ly:.45,d:.5062,clip:"B"},{f:27,x:.4547,y:.5778,w:.7281,h:.8444,lx:.2094,rx:.7063,ly:.4111,d:.4969,clip:"B"},{f:28,x:.4516,y:.6083,w:.7156,h:.7833,lx:.2125,rx:.7,ly:.4778,d:.4875,clip:"B"},{f:29,x:.4609,y:.6361,w:.6844,h:.7278,lx:.2313,rx:.6937,ly:.5111,d:.4625,clip:"B"},{f:30,x:.4797,y:.6611,w:.6469,h:.6778,lx:.2625,rx:.6781,ly:.5333,d:.4156,clip:"B"},{f:31,x:.4828,y:.6333,w:.5656,h:.6,lx:.3063,rx:.6625,ly:.5222,d:.3563},{f:32,x:.4969,y:.6111,w:.5,h:.5444,lx:.3438,rx:.6625,ly:.5,d:.3187},{f:33,x:.5047,y:.6167,w:.4281,h:.4667,lx:.3625,rx:.6563,ly:.5111,d:.2938},{f:34,x:.5125,y:.6111,w:.3812,h:.4,lx:.3937,rx:.6344,ly:.5556,d:.2406},{f:35,x:.5141,y:.6222,w:.3344,h:.3667,lx:.4063,rx:.6188,ly:.5778,d:.2125},{f:36,x:.5172,y:.6389,w:.2906,h:.3222,lx:.4219,rx:.6031,ly:.5833,d:.1812},{f:37,x:.5203,y:.6444,w:.2469,h:.2889,lx:.4406,rx:.6,ly:.5889,d:.1594},{f:38,x:.5141,y:.6528,w:.2219,h:.25,lx:.4406,rx:.5875,ly:.6111,d:.1469},{f:39,x:.5078,y:.6611,w:.1969,h:.2111,lx:.4406,rx:.575,ly:.6278,d:.1344},{f:40,x:.5062,y:.6667,w:.175,h:.1889},{f:41,x:.4984,y:.6694,w:.1531,h:.1722},{f:42,x:.4984,y:.675,w:.1344,h:.15},{f:43,x:.4984,y:.6833,w:.1219,h:.1333},{f:44,x:.5,y:.6917,w:.1125,h:.1167}],39:[{f:0,x:.6375,y:.4528,w:.6312,h:.4833,lx:.5125,ly:.4111,fwx:.6563,fwy:.5333,rwx:.9187,rwy:.4889},{f:1,x:.6781,y:.45,w:.6438,h:.4778,lx:.5,ly:.4111,fwx:.6438,fwy:.5333,clip:"R"},{f:2,x:.6656,y:.4667,w:.6687,h:.4444,lx:.4406,ly:.4444,fwx:.5687,fwy:.55,rwx:.9844,rwy:.5444,clip:"R"},{f:3,x:.65,y:.4667,w:.7,h:.4,lx:.3969,ly:.45,fwx:.5125,fwy:.55,rwx:.9406,rwy:.5556,clip:"R"},{f:4,x:.625,y:.475,w:.7188,h:.3833,lx:.3563,ly:.4556,fwx:.4625,fwy:.5556,rwx:.8938,rwy:.5611},{f:5,x:.5766,y:.5167,w:.7094,h:.3667,lx:.3,ly:.5,fwx:.4094,fwy:.6,rwx:.8406,rwy:.6},{f:6,x:.5188,y:.5333,w:.65,h:.3333,lx:.2656,ly:.5222,fwx:.3594,fwy:.6111,rwx:.75,rwy:.6111}],41:[{f:0},{f:1},{f:2},{f:3,x:.3563,y:.9056,w:.6563,h:.1889,clip:"B"},{f:4,x:.3594,y:.7417,w:.7188,h:.5167,clip:"LB"},{f:5,x:.3641,y:.65,w:.7281,h:.7,clip:"LB"},{f:6,x:.3359,y:.6139,w:.6719,h:.7722,clip:"LB"},{f:7,x:.3156,y:.5944,w:.6312,h:.8111,clip:"LB"},{f:8,x:.3891,y:.5972,w:.6281,h:.8056,clip:"B"},{f:9,x:.3484,y:.6,w:.5656,h:.8,lx:.0878,rx:.5922,ly:.9539,d:.5044,clip:"B"},{f:10,x:.3891,y:.6,w:.4406,h:.8,lx:.2237,rx:.5431,ly:.6878,d:.3194,clip:"B"},{f:11,x:.4141,y:.5194,w:.3906,h:.6389,lx:.2734,rx:.5441,ly:.5806,d:.2706},{f:12,x:.4469,y:.4528,w:.3312,h:.4611,lx:.3266,rx:.5481,ly:.4994,d:.2216},{f:13,x:.4547,y:.45,w:.2906,h:.4,lx:.3522,rx:.5484,ly:.4817,d:.1962},{f:14,x:.4625,y:.4722,w:.2687,h:.3222,lx:.365,rx:.545,ly:.4983,d:.18},{f:15,x:.4688,y:.4889,w:.2313,h:.2778,lx:.3903,rx:.5469,ly:.5033,d:.1566},{f:16,x:.475,y:.5083,w:.2188,h:.2389,lx:.4041,rx:.5447,ly:.515,d:.1406},{f:17,x:.4797,y:.5139,w:.1969,h:.2056,lx:.4125,rx:.5456,ly:.5161,d:.1331},{f:18,x:.4828,y:.5167,w:.1906,h:.1889,lx:.4209,rx:.5391,ly:.5194,d:.1181},{f:19,x:.4844,y:.5083,w:.175,h:.1833,lx:.4256,rx:.5397,ly:.505,d:.1141},{f:20,x:.4844,y:.4861,w:.1688,h:.1722,lx:.4259,rx:.5347,ly:.4756,d:.1087},{f:21,x:.4844,y:.475,w:.1625,h:.1611,lx:.4256,rx:.5334,ly:.4656,d:.1078}],43:[{f:0,wingX:.3906,wingY:.5056,badge:.3594,by:.6056,lx:.325,ly:.8056,q:"medium"},{f:1,wingX:.3875,wingY:.4778,badge:.3656,by:.5944,lx:.3469,ly:.7889,q:"medium"},{f:2,wingX:.3812,wingY:.4556,badge:.3688,by:.5889,lx:.3625,ly:.7833,q:"medium"},{f:3,wingX:.3812,wingY:.4389,badge:.3781,by:.5833,lx:.3781,ly:.7778,q:"medium"},{f:4,wingX:.3781,wingY:.4222,badge:.3875,by:.5778,lx:.3937,ly:.7722,q:"medium"},{f:5,wingX:.375,wingY:.4056,badge:.3937,by:.5778,lx:.4063,ly:.7667,q:"medium"},{f:6,wingX:.3719,wingY:.3889,badge:.4031,by:.5722,lx:.4156,ly:.7611,q:"medium"},{f:7,wingX:.3656,wingY:.3722,badge:.4063,by:.5667,lx:.4281,ly:.7556,q:"medium"},{f:8,wingX:.3594,wingY:.35,badge:.4156,by:.55,lx:.4469,ly:.7444,q:"medium"},{f:9,wingX:.3531,wingY:.3278,badge:.4219,by:.5389,lx:.4594,ly:.7333,q:"medium"},{f:10,wingX:.3469,wingY:.3056,badge:.4281,by:.5278,lx:.475,ly:.7222,q:"medium"},{f:11,wingX:.3406,wingY:.2833,badge:.4375,by:.5222,lx:.4875,ly:.7167,q:"medium"}],44:[{f:0,x:.5094,y:.4528,w:.0906,h:.1056,lx:.4719,rx:.5453,ly:.4244,d:.0734},{f:1,x:.5094,y:.4528,w:.0938,h:.1056,lx:.4684,rx:.5469,ly:.4222,d:.0784},{f:2,x:.5062,y:.4528,w:.0969,h:.1056,lx:.4662,rx:.5441,ly:.4256,d:.0778},{f:3,x:.5062,y:.4528,w:.1031,h:.1056,lx:.4631,rx:.5469,ly:.4244,d:.0838},{f:4,x:.5031,y:.4528,w:.1062,h:.1056,lx:.4588,rx:.5463,ly:.4233,d:.0875},{f:5,x:.5031,y:.4556,w:.1125,h:.1111,lx:.4566,rx:.5487,ly:.425,d:.0922},{f:6,x:.5031,y:.4528,w:.1156,h:.1167,lx:.4569,rx:.5487,ly:.4256,d:.0919},{f:7,x:.5031,y:.4556,w:.1187,h:.1222,lx:.4566,rx:.55,ly:.4267,d:.0934},{f:8,x:.5062,y:.4583,w:.1219,h:.1278,lx:.4566,rx:.555,ly:.4256,d:.0984},{f:9,x:.5094,y:.4611,w:.1281,h:.1333,lx:.4544,rx:.5603,ly:.425,d:.1059},{f:10,x:.5094,y:.4583,w:.1344,h:.1389,lx:.4519,rx:.5641,ly:.4267,d:.1122},{f:11,x:.5094,y:.4611,w:.1406,h:.1444,lx:.4525,rx:.5666,ly:.4289,d:.1141},{f:12,x:.5125,y:.4611,w:.1469,h:.1556,lx:.4516,rx:.5725,ly:.4267,d:.1209},{f:13,x:.5125,y:.4611,w:.1531,h:.1667,lx:.4509,rx:.5741,ly:.4294,d:.1231},{f:14,x:.5188,y:.4611,w:.1594,h:.1778,lx:.4506,rx:.5834,ly:.4278,d:.1328},{f:15,x:.5188,y:.4583,w:.1688,h:.1833,lx:.4484,rx:.5869,ly:.425,d:.1384},{f:16,x:.5188,y:.4583,w:.1781,h:.1944,lx:.4456,rx:.5912,ly:.42,d:.1456},{f:17,x:.5188,y:.4556,w:.1844,h:.2,lx:.4453,rx:.5944,ly:.4211,d:.1491},{f:18,x:.5219,y:.4556,w:.1938,h:.2111,lx:.4431,rx:.6,ly:.4244,d:.1569},{f:19,x:.5219,y:.4556,w:.2031,h:.2222,lx:.4366,rx:.6088,ly:.4333,d:.1722},{f:20,x:.5188,y:.4583,w:.2125,h:.2389,lx:.4325,rx:.6081,ly:.4422,d:.1756},{f:21,x:.5156,y:.4583,w:.2219,h:.2389,lx:.4266,rx:.6116,ly:.4433,d:.185},{f:22,x:.5125,y:.4583,w:.2313,h:.25,lx:.4172,rx:.6122,ly:.4456,d:.195},{f:23,x:.5094,y:.4611,w:.25,h:.2667,lx:.4078,rx:.6138,ly:.4439,d:.2059},{f:24,x:.5062,y:.4583,w:.2625,h:.2722,lx:.4012,rx:.6169,ly:.4456,d:.2156},{f:25,x:.5062,y:.4583,w:.275,h:.2833,lx:.395,rx:.6225,ly:.4422,d:.2275},{f:26,x:.5062,y:.4583,w:.2875,h:.2944,lx:.3897,rx:.6306,ly:.4456,d:.2409},{f:27,x:.5094,y:.4583,w:.3063,h:.3056,lx:.3825,rx:.6388,ly:.44,d:.2562},{f:28,x:.5094,y:.4556,w:.3219,h:.3222,lx:.3794,rx:.6469,ly:.4356,d:.2675},{f:29,x:.5094,y:.4583,w:.3406,h:.3278,lx:.3737,rx:.6559,ly:.4422,d:.2822},{f:30,x:.5156,y:.4583,w:.3625,h:.35,lx:.3656,rx:.6638,ly:.4411,d:.2981},{f:31,x:.5125,y:.4583,w:.375,h:.3722,lx:.3616,rx:.6744,ly:.445,d:.3128},{f:32,x:.5094,y:.4611,w:.3875,h:.3778,lx:.3544,rx:.6791,ly:.44,d:.3247},{f:33,x:.5062,y:.4583,w:.4,h:.3944,lx:.3463,ly:.4378}],45:[{f:0,x:.5156,y:.4583,w:.4281,h:.4056,lx:.3366,rx:.7013,ly:.4394,d:.3647},{f:1,x:.5156,y:.4583,w:.4625,h:.4278,lx:.3294,rx:.7128,ly:.4317,d:.3834},{f:2,x:.5125,y:.4611,w:.4813,h:.4444,lx:.3169,rx:.7219,ly:.4278,d:.405},{f:3,x:.5156,y:.4639,w:.5,h:.4722,lx:.3087,rx:.7303,ly:.4322,d:.4216},{f:4,x:.5156,y:.4639,w:.525,h:.4944,lx:.2959,rx:.7394,ly:.4244,d:.4434},{f:5,x:.5156,y:.4611,w:.5469,h:.5,lx:.2847,rx:.7488,ly:.4256,d:.4641},{f:6,x:.5125,y:.4667,w:.5687,h:.5222,lx:.2687,rx:.7534,ly:.4289,d:.4847},{f:7,x:.5031,y:.4667,w:.5906,h:.5222,lx:.2544,rx:.7566,ly:.4239,d:.5022},{f:8,x:.5031,y:.4667,w:.6062,h:.5333,lx:.2422,rx:.7634,ly:.4278,d:.5212},{f:9,x:.4969,y:.475,w:.6344,h:.55,lx:.2244,rx:.7678,ly:.425,d:.5434},{f:10,x:.4906,y:.4778,w:.6563,h:.5667,lx:.2094,rx:.7706,ly:.4244,d:.5613},{f:11,x:.4875,y:.4833,w:.675,h:.5889,lx:.1969,rx:.7769,ly:.4294,d:.58},{f:12,x:.4875,y:.4861,w:.6875,h:.6056,lx:.1916,rx:.7819,ly:.4278,d:.5903},{f:13,x:.4875,y:.4889,w:.7094,h:.6111,lx:.1812,rx:.7872,ly:.4378,d:.6059},{f:14,x:.475,y:.4944,w:.725,h:.6222,lx:.1644,rx:.7872,ly:.4422,d:.6228},{f:15,x:.475,y:.4944,w:.7438,h:.6333,lx:.1566,rx:.7913,ly:.4411,d:.6347}],"04":[{f:0,q:"low",fog:3},{f:1,q:"low",fog:3},{f:2,q:"low",fog:3},{f:3,q:"low",fog:3},{f:4,q:"low",fog:3},{f:5,q:"low",fog:3},{f:6,q:"low",fog:3},{f:7,q:"low",fog:3},{f:8,q:"low",fog:3},{f:9,q:"low",fog:3},{f:10,q:"low",fog:3},{f:11,q:"low",fog:3},{f:12,q:"low",fog:3},{f:13,q:"low",fog:3},{f:14,q:"low",fog:3},{f:15,q:"low",fog:3},{f:16,q:"low",fog:3},{f:17,q:"low",fog:3},{f:18,q:"low",fog:3},{f:19,q:"low",fog:3},{f:20,q:"low",fog:3},{f:21,q:"low",fog:3},{f:22,q:"low",fog:3},{f:23,q:"low",fog:3,badge:.5469,by:.5944},{f:24,q:"low",fog:3,badge:.5469,by:.5944},{f:25,q:"low",fog:2,badge:.5469,by:.5944},{f:26,q:"low",fog:2,badge:.5437,by:.5944},{f:27,q:"medium",fog:2,badge:.5437,by:.5944},{f:28,q:"medium",fog:2,badge:.5437,by:.5944},{f:29,q:"medium",fog:2,badge:.5406,by:.6},{f:30,q:"medium",fog:2,badge:.5406,by:.6},{f:31,q:"medium",fog:1,badge:.5406,by:.6,lx:.1094,rx:.9406,ly:.4333,d:.8313},{f:32,q:"medium",fog:1,badge:.5375,by:.6,lx:.1094,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8313},{f:33,q:"medium",fog:1,badge:.5375,by:.6,lx:.1094,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8313},{f:34,q:"high",fog:1,badge:.5344,by:.6056,lx:.1094,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8313},{f:35,q:"high",fog:1,badge:.5344,by:.6056,lx:.1,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8406},{f:36,q:"high",fog:1,badge:.5344,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:37,q:"high",fog:1,badge:.5313,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:38,q:"high",fog:0,badge:.5313,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:39,q:"high",fog:0,badge:.5313,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:40,q:"high",fog:0,badge:.5281,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:41,q:"high",fog:0,badge:.5281,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:42,q:"high",fog:0,badge:.5281,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:43,q:"high",fog:0,badge:.525,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:44,q:"high",fog:0,badge:.525,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:45,q:"high",fog:0,badge:.525,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:46,q:"high",fog:0,badge:.5219,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:47,q:"high",fog:0,badge:.5219,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344}],"05":[{f:0,x:.7109,y:.55,w:.1781,h:.1889,lx:.6406,rx:.7625,ly:.55,d:.1219},{f:1,x:.7031,y:.5472,w:.1938,h:.2167,lx:.6281,rx:.7562,ly:.5444,d:.1281},{f:2,x:.6891,y:.5472,w:.2406,h:.2389,lx:.5906,rx:.7469,ly:.5389,d:.1563},{f:3,x:.6766,y:.5472,w:.2906,h:.2833,lx:.55,rx:.7469,ly:.5278,d:.1969},{f:4,x:.6531,y:.5472,w:.3563,h:.3389,lx:.4969,rx:.7312,ly:.5278,d:.2344},{f:5,x:.6203,y:.5472,w:.4656,h:.4167,lx:.4188,rx:.7188,ly:.5222,d:.3},{f:6,x:.5469,y:.5639,w:.6875,h:.5833,lx:.2562,rx:.65,ly:.5167,d:.3937},{f:7,x:.4547,y:.5861,w:.9094,h:.8278,rx:.4219,ly:.5,clip:"LB"},{f:8,x:.4281,y:.5,w:.8562,h:1,clip:"LTB"},{f:9,x:.2359,y:.5,w:.4719,h:1,clip:"LTB"},{f:10}],"09":[{f:0,x:.6547,y:.5194,w:.1469,h:.1389,lx:.5906,ly:.5111},{f:1,x:.6547,y:.5194,w:.1531,h:.1389,lx:.5906,ly:.5111},{f:2,x:.6531,y:.5194,w:.1563,h:.1389,lx:.5906,ly:.5111},{f:3,x:.6531,y:.5222,w:.1625,h:.1444,lx:.5906,ly:.5111},{f:4,x:.6531,y:.5222,w:.1688,h:.1444,lx:.5875,ly:.5111},{f:5,x:.6531,y:.5222,w:.175,h:.1444,lx:.5844,ly:.5111},{f:6,x:.65,y:.5222,w:.1812,h:.1444,lx:.5813,ly:.5111},{f:7,x:.6469,y:.5222,w:.1875,h:.1444,lx:.575,ly:.5111},{f:8,x:.6438,y:.525,w:.1938,h:.15,lx:.5719,ly:.5111},{f:9,x:.6406,y:.5222,w:.2,h:.1556,lx:.5656,ly:.5111},{f:10,x:.6359,y:.5222,w:.2031,h:.1556,lx:.5594,ly:.5111},{f:11,x:.6312,y:.5194,w:.2125,h:.1611,lx:.55,ly:.5111},{f:12,x:.6266,y:.5167,w:.2219,h:.1667,lx:.5437,ly:.5111},{f:13,x:.6219,y:.5139,w:.2313,h:.1722,lx:.5344,ly:.5111}]},shutter:`
uniform sampler2D depthTex;
uniform mat4 worldFromClip, nextClip;
uniform float displacement;

 vec3 tapColor(vec2 xy,float refZ,vec3 base){
    float z1=texture2D(depthTex,xy).x;
    float valid=1.-smoothstep(.00020,.00057,max(0.,refZ-z1));
    return mix(base,texture2D(sceneTex,xy).rgb,valid);
 }
 vec3 exposed(vec2 xy){
  float z=texture2D(depthTex,xy).x;
  vec4 W=worldFromClip*vec4(2.*xy-1.,2.*z-1.,1.);
  vec3 p=W.xyz/W.w;
  vec3 prev=p;
  if(p.z<.004|| (abs(p.y-1.86)>4.13 && p.z<110.) ||abs(p.y)>7. && abs(p.y)<16. && p.z<6.){
    prev.x-=displacement;
  }else if(p.z<.69 && abs(p.y)>.758 && abs(p.y)<.937){
    vec2 k=p.xz-vec2(p.x>0.?1.4808:-1.3914,.3361);
    float d=length(k);
    if(d<.335){
      float turn=displacement/.3361;
      prev.xz+=turn*vec2(k.y,-k.x);
    }
  }
  // Shorter shutter at the nose during the final approach. Feather the
  // transition in world space so the trim stays attached in a free orbit.
  vec4 b=nextClip*vec4(prev,1.);
  vec2 v=clamp((b.xy/max(.0001,b.w)+1.)*.5-xy,vec2(-.116),vec2(.116));
  if(p.x>2.06 && abs(p.y)<.18)
    v*=mix(sid>=44.?.12:.48,1.,smoothstep(.054,.13,length(p-vec3(2.195,0.,.64))));
  if(p.z>.09&&abs(p.y)<1.07&&abs(p.x)<2.41)v*=p.z<.69&&abs(p.y)>.758?1.48:.73;
 v*=mix(1.,.16,smoothstep(28.5,31.,seconds))+.9*smoothstep(31.1,31.18,seconds); v*=1.-.71*smoothstep(19.,68.,b.w); vec3 c=texture2D(sceneTex,xy).rgb;
  if(dot(v,v)<.0000007)return c;
  // Keep long streaks on the passing mirror and rim free of repeated edges.
  if(dot(v,v)>.00044){
    vec3 blur=c;
    for(int i=1;i<=12;i++){
      vec2 tap=v*(float(i)/27.);
      blur+=tapColor(xy+tap,z,c)+tapColor(xy-tap,z,c);
    }
    return blur*.04;
  }
  vec3 sum=c*2.;
  for(int i=1;i<=4;i++){
    vec2 dv=v*(float(i)*.111);
    sum+=tapColor(xy+dv,z,c)+tapColor(xy-dv,z,c);
  }
  return sum*.1;
}
`,lens:`
uniform vec4 beamLens;
float glint(vec2 d,vec2 axis,float falloff,float width){
  float along=abs(dot(d,axis)),across=abs(dot(d,vec2(axis.y,-axis.x)));
  return exp(-along*falloff-across/(width+.013*along));
}
vec3 headlight(vec3 src,vec2 lens,float veil){
  if(lens.x<.001 || src.z<.001)return vec3(0.);
  vec2 res=vec2(textureSize(sceneTex,0));
  vec2 d=(q-src.xy)*vec2(res.x/res.y,1.)/lens.y;
  float rho=length(d);
  if(rho>.83)return vec3(0.);
  float px=1./(res.y*lens.y);
  float w=max(.00135,.75*px);
  float mist=clamp(veil,0.,1.);
  float direct=lens.x*(1.-.97*mist);
  float iris=glint(d,vec2(.5547,.83205),22.,w)
             +glint(d,vec2(-.5547,.83205),22.,w);
  float streak=glint(d,vec2(1.,0.),9.4,w*1.14);
  float core=exp(-rho*84.);
  float haze=.42*exp(-rho*26.)+.155*exp(-rho*8.);
  vec3 blue=vec3(.38,.649,1.);
  vec3 white=vec3(.88,.955,1.);
  vec3 optics=white*(1.21*core+.42*iris)+blue*(.75*streak+.16*iris);
  return direct*optics + blue*haze*lens.x*(1.-.78*mist);
}
`,horizon:new URL("./horizon.webp",import.meta.url).href,skies:[new URL("./sky.webp",import.meta.url).href],audio:null},et=18,ue=(a,e,d)=>{let o=Math.min(1,Math.max(0,(d-a)/(e-a)));return o*o*(3-2*o)},E1=a=>Uint8Array.fromBase64?Uint8Array.fromBase64(a):Uint8Array.from(atob(a),e=>e.charCodeAt(0)),tt=1119;function at(){return tt=tt*16807%2147483647,tt/2147483647}async function V1(a){let e=new $.WebGLRenderer({canvas:a,antialias:!1,powerPreference:"high-performance",preserveDrawingBuffer:location.search.includes("capture")}),d=new $.Scene,o=new $.PerspectiveCamera(32,16/9,.012,1400),l=o.clone(),i=e.getContext(),f=new $.WebGLRenderTarget(1280,720,{type:e.extensions.has("EXT_color_buffer_float")?$.HalfFloatType:$.UnsignedByteType,samples:Math.min(4,e.capabilities.maxSamples),depthTexture:new $.DepthTexture(1280,720)}),s=new $.DataTexture(Uint8Array.from({length:512*512*4},()=>at()*256),512,512);s.generateMipmaps=!0,s.wrapS=s.wrapT=$.RepeatWrapping,s.minFilter=$.LinearMipmapLinearFilter,s.magFilter=$.LinearFilter,s.needsUpdate=!0;let r={weather:{value:Tt()},bodyColor:{value:new $.Vector3(.36,.004,.009)},sweep:{value:0},green:{value:0},edition:{value:0}};for(let k of"variant track seconds cut led inspect clock sid u smoke travel displacement skyid level glass axis".split(" "))r[k]={value:0};for(let[k,A]of Object.entries({grains:s,tint:new $.Color,sun:new $.Vector3,panorama:null,sceneTex:f.texture,depthTex:f.depthTexture,eyeAt:o.position,worldFromClip:new $.Matrix4,nextClip:new $.Matrix4,beamLens:new $.Vector4,h1:new $.Vector3,h2:new $.Vector3,flare:new $.Vector3}))r[k]={value:A};Object.assign(r,Kt(),F1());let h=new $.Scene,t=new $.OrthographicCamera(-1,1,1,-1,0,1);h.add(new $.Mesh(new $.PlaneGeometry(2,2),new $.ShaderMaterial({depthWrite:!1,depthTest:!1,uniforms:r,vertexShader:`
 varying vec2 q;
 void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 q;uniform sampler2D sceneTex,grains;
 uniform vec3 h1,h2,flare,sun;
 uniform float track,clock,sid,variant,cut,seconds,edition;
 float noise2(vec2 p){return textureLod(grains,p/512.,0.).r;}
 ${ye.shutter}
 ${ye.lens}
 ${Vt}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){
   vec3 col=exposed(q);
   float wet=smoothstep(30.65,31.22,seconds);
   if(wet>.0){
      // Lens focus stays on the vehicle. Foreground stems have a soft circle of confusion.
      float z=texture2D(depthTex,q).x;
      vec4 v=worldFromClip*vec4(q*2.-1.,z*2.-1.,1.);
      vec3 p=v.xyz/v.w;
      float R=distance(eyeAt,vec3(0,0,.64)), D=distance(eyeAt,p);
      float blur=clamp((R-D)/max(.01,D)*.006,0.,.017)*smoothstep(2.4,4.,R)*(1.-smoothstep(10.,21.,R))*smoothstep(1.28,2.1,abs(p.y));
      if(blur>.00035){
        vec2 ar=vec2(1./max(1.,float(textureSize(sceneTex,0).x)/float(textureSize(sceneTex,0).y)),1.);
        float twist=noise2(gl_FragCoord.xy)*6.283;
        vec3 coc=col;
        for(int j=0;j<20;j++){
          float phi=twist+2.39996*float(j);
          coc+=texture2D(sceneTex,q+ar*blur*sqrt((float(j)+.5)/20.)*vec2(cos(phi),sin(phi))).rgb;
        }
        col=mix(col,coc/21.,smoothstep(.00035,.0017,blur));
      }
      col*=mix(vec3(1.),vec3(.945,.894,.864),wet);
      col*=mix(1.,.91,(1.-smoothstep(80.,350.,length(p.xy)))*smoothstep(41.,120.,R));
      float aerial=smoothstep(15.,47.,R);
      float hero=(1.-smoothstep(2.45,2.62,abs(p.x)))*(1.-smoothstep(1.,1.17,abs(p.y)))*smoothstep(.11,.39,p.z);
      col*=1.+aerial*hero*.78;
   }
   float veil=0.;
   if(sid==4.&&clock<1.26)col=crossBank(col,q,veil);
   vec2 aspect=vec2(float(textureSize(sceneTex,0).x)/float(textureSize(sceneTex,0).y),1.);
   vec2 delta=(q-flare.xy)*aspect;
   float a=length(delta);
   vec3 gold=variant<.5?vec3(1.,.601,.26):variant<1.5?vec3(.71,.90,1.):vec3(1.,.371,.22);
   if(edition>1.5)gold=vec3(1.,.63,.28);
   if(flare.z>0.){
      vec2 axis=(.5-flare.xy)*aspect;
      float wash=.041*exp(-a*3.9)+.109*exp(-a*8.);
      wash+=.037*exp(-abs(delta.y+.28*delta.x)*56.-abs(delta.x)*4.);
      wash+=.006*exp(-abs(length(delta-1.8*axis)-.063)*125.);
      col+=flare.z*gold*wash;
   }
   if(edition>1.5&&flare.z>.001&&wet>.01){
      // A shallow sun peeks through the leaves. Sample only the unobstructed
      // sky along the projected shaft; never brighten a fully occluded source.
      float visible=0.;
      for(int i=0;i<14;i++){
         vec2 u=mix(q,flare.xy,(.86+.01*float(i)));
         float z=texture2D(depthTex,clamp(u,vec2(.002),vec2(.998))).r;
         visible+=step(.999997,z);
      }
      col+=wet*gold*flare.z*visible*(.006*exp(-a*2.1)+.019*exp(-a*8.));
   }
   col+=.86*(headlight(h1,beamLens.xy,veil)+headlight(h2,beamLens.zw,veil));
   vec2 uv=(q-.5)*vec2(1.,.86);
   col*=1.-mix(.62,.39,wet)*dot(uv,uv);
   float lum=dot(col,vec3(.2126,.7152,.0722));
   vec3 c=aces(max(col,vec3(0.))*.95);
   c=mix(c,vec3(aces(vec3(lum*.91)).r),.056);
   c=mix(c*12.92,1.055*pow(max(c,vec3(.000001)),vec3(.4166667))-.055,step(.0031308,c));
   c=mix(c,vec3(.012,.011,.017)+.978*c,wet);c+=.005*(texture2D(grains,gl_FragCoord.xy/512.).r-.5);
   gl_FragColor=vec4(c,1.);
 }`})));let[c,m,...n]=await Promise.all([new St().parseAsync(zt.model,""),...[ye.horizon,...ye.skies].map(k=>new $.TextureLoader().loadAsync(k))]);m.colorSpace=$.SRGBColorSpace,r.openLand={value:m};for(let k of n)k.colorSpace=$.SRGBColorSpace,k.wrapS=$.RepeatWrapping,k.anisotropy=4;let x=c.scene,v=[],y=zt.occlusion;d.add(x),d.updateMatrixWorld(!0);let u=0;if(x.traverse(k=>{if(!k.isMesh)return;let A=k.geometry.attributes.position,D=A.count*2;k.geometry.setAttribute("bakedAccess",new $.BufferAttribute(y.subarray(u,u+D),2,!0)),u+=D;for(let W=0;W<A.count;W+=23)v.push(new $.Vector3().fromBufferAttribute(A,W).applyMatrix4(k.matrixWorld))}),u!==382222)throw Error("AO layout mismatch "+u);let w=[];for(let k of["fl","fr","rl","rr"]){let A=x.getObjectByName("wheel_"+k),D=new $.Group;D.position.set(k[0]=="f"?1.4808:-1.3914,k[1]=="l"?.79465:-.79465,.3361),x.add(D);let W=[];A.traverse(O=>{O.isMesh&&["Rim","HubMark","Insert","Rotor","Tire1Mtl"].includes(O.material.name)&&W.push(O)}),W.forEach(O=>D.attach(O)),w.push(D)}let b=w1(d,x,r),M=i1(x,r);o1(d,r);let T=h1(d,r,Ue),p=L1(d,r),S=Ft(d,r,at),z=Wt(d,r,at),P=C1(d,r),q=D1(d,r),j=I1(d,r),Z=t1(d,r),C=Et(ye.times,ye.tracks,v);function g(k,A,D){k.near=.012;let W=dt(D,A,k.aspect),O=Math.min(512.99999,Math.max(0,A*25)),H=ye.times.find(B=>O<B.end),_=C(k,H,O,0),L=W.blend;if(L>0){let B=W.q,F=k.quaternion.clone(),U=k.position.clone(),N=B.r*Math.cos(B.pitch);k.position.set(N*Math.cos(B.yaw),N*Math.sin(B.yaw),.8+B.r*Math.sin(B.pitch)),k.up.set(0,0,1),k.lookAt(B.x,B.y,B.z),k.rotateZ(B.bank),k.position.lerp(U,1-L),k.quaternion.slerp(F,1-L);let Q=k.projectionMatrix.elements[8],K=k.projectionMatrix.elements[9],se=Math.atan(B.span)*360/Math.PI;k.fov+=(se-k.fov)*L,k.updateMatrixWorld(!0),k.updateProjectionMatrix(),k.projectionMatrix.elements[8]=Q*(1-L)-2*B.cx*L,k.projectionMatrix.elements[9]=K*(1-L)+2*B.cy*L,k.projectionMatrixInverse.copy(k.projectionMatrix).invert()}return W.action&&st(k,W.action,v),A>20.5&&(_.grit=0),A>=18.52&&(_.travel=W.x,_.clock=A-18.52,_.smoke*=1-ue(19.98,21.27,A)),{d:W,st:_,time:H}}function R(k,A){let{x:D,y:W,z:O}=k.position,H=k.projectionMatrix.elements;return{angle:A.x/.3361,pose:{yaw:Math.atan2(W,D),pitch:Math.atan2(O-.8,Math.hypot(D,W)),r:Math.hypot(D,W,O-.8),x:0,y:0,z:.715,bank:0,span:1/H[5],cx:-H[8]/2,cy:H[9]/2}}}let I=o.clone();function E(k){I.aspect=k;let A=dt(2,le+et,k);return st(I,A.action,v),R(I,A)}let V=0,X=0;function G(k,A=0,D=1280,W=Math.round(D*9/16),O=0,H=null,_=1){(V!==D||X!==W)&&(V=D,X=W,e.setSize(D,W,!1),f.setSize(D,W),o.aspect=l.aspect=D/W);let{d:L,st:B,time:F}=g(o,k,A),U=1,N=+F.id<6,Q=+F.id>=44||k+.014<F.end/25?.014:-.014,K=g(l,k+Q,A);if(K.d.segment!==L.segment&&(K=g(l,k-Q,A)),H)for(let Y of[o,l]){if(Y.up.set(0,0,1),H.focus!=null){let oe=1-H.focus,ne=Y.quaternion.clone(),{x:re,y:we,z:Ie}=Y.position,He=Math.atan2(Ie-.7,Math.hypot(re,we)),Te=Math.hypot(re,we,Ie-.7),Ee=Math.max((Te+(Math.max(4.85,Math.min(7.4,Te))-Te)*oe)*H.r,Math.min(Te,3.15)),rt=Math.atan2(we,re)+H.yaw*ue(0,.67,oe),Ye=Math.max(-Math.asin(Math.min(1,.61/Ee)),Math.min(1.47,He+H.pitch*oe)),Bt=Y.projectionMatrix.elements[8],Pt=Y.projectionMatrix.elements[9];Y.position.set(Math.cos(rt)*Math.cos(Ye)*Ee,Math.sin(rt)*Math.cos(Ye)*Ee,.7+Math.sin(Ye)*Ee),Y.lookAt(0,0,.7),Y.quaternion.slerp(ne,1-oe),Y.fov+=(33-Y.fov)*oe,Y.updateMatrixWorld(!0),Y.updateProjectionMatrix(),Y.projectionMatrix.elements[8]=Bt*(1-oe)-2*H.cx,Y.projectionMatrix.elements[9]=Pt*(1-oe)+2*H.cy,Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert();continue}else if(H.forward)Y.position.set(2.51,0,1.21),Y.lookAt(64,0,2.22),Y.fov=39;else{let{yaw:oe,pitch:ne,r:re}=H;Y.position.set(re*Math.cos(ne)*Math.cos(oe),re*Math.cos(ne)*Math.sin(oe),.74+re*Math.sin(ne)),Y.lookAt(0,0,.72),Y.fov=Math.atan(Math.tan(.248)*Math.max(1,1.75/Y.aspect))*360/Math.PI}Y.updateMatrixWorld(!0),Y.updateProjectionMatrix()}r.worldFromClip.value.multiplyMatrices(o.matrixWorld,o.projectionMatrixInverse),r.nextClip.value.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse),r.displacement.value=(K.st.travel-B.travel)*_,r.tint.value.set([16756053,6675455,12355327][U]);let se=Math.PI-.188,ge=ue(25.15,27.05,k),ke=.13716+ge*($e[A][1]-.13716),Ge=se+ge*($e[A][0]-se),Pe=r.sun.value.set(Math.cos(Ge)*Math.cos(ke),Math.sin(Ge)*Math.cos(ke),Math.sin(ke)),Ae={track:B.travel,travel:B.travel,variant:U,seconds:k,panorama:n[0],green:ue(29.92,31.18,k),edition:A,cut:L.cut,led:ue(.01,.45,L.strip)*L.dim,inspect:O,sid:N?4:+F.id,clock:B.clock,u:N?k/2.36:B.t,smoke:B.smoke*(U===1?.33:.73),level:B.light,skyid:B.sky,glass:0,axis:B.offset};for(let Y in Ae)r[Y].value=Ae[Y];function ot(Y,oe,ne){let re=Y.applyMatrix4(o.matrixWorldInverse),we=-re.z;return re.applyMatrix4(o.projectionMatrix),ne.set(re.x*.5+.5,re.y*.5+.5,we>0?oe:0),we}let qt=Pe.dot(o.getWorldDirection(new $.Vector3));ot(Pe.clone().multiplyScalar(100).add(o.position),ue(.79,.965,qt)*(1-L.cut),r.flare.value);for(let Y of[1,-1]){let oe=new $.Vector3(2.012,Y*.645,.651),ne=o.position.clone().sub(oe).normalize(),re=Y>0?r.h1.value:r.h2.value,we=ot(oe,ue(1.72,2.47,o.position.x),re),Ie=ne.x*.997+Y*ne.y*.065-ne.z*.033,He=ue(.29,.88,ne.x+.33*Y*ne.y)*(.27+.73*ue(.815,.998,Ie)),Te=Math.min(2.1,Math.max(.24,Math.sqrt(.041*o.projectionMatrix.elements[5]/Math.max(.06,we)/.048)));r.beamLens.value.setComponent(Y>0?0:2,He),r.beamLens.value.setComponent(Y>0?1:3,Te)}for(let Y of w)Y.rotation.y=B.travel/.3361;q(),j(),P(L),Z&&Z(L),z.visible=N,S(B),b(L),p(L),T(L),M(L.cut),e.setRenderTarget(f),e.render(d,o),e.setRenderTarget(null),e.render(h,t);let Rt=k<20.52?F.id:k<Me?"canopy":k<Me+3.81?"focus":k<le?"light":"meadow";return{t:k,variant:U,edit:A,id:L.action?L.action.clip:Rt,frame:Math.floor(k*25),travel:B.travel,cut:L.cut,eye:o.position.toArray(),angle:w[0].rotation.y,rig:L.action??L.q,join:k>=le+et-1?R(o,L):null}}function J(k){!/^#[0-9a-f]{6}$/i.test(k)||k.toLowerCase()==="#bd1028"?r.bodyColor.value.set(.36,.004,.009):r.bodyColor.value.fromArray(new $.Color(k).toArray().map((A,D)=>.002+A*[.71,.78,.66][D]))}for(let k of[25.4,28.57,35.4,44.8,3.1,.02])G(k,2,800,450);if(i.isContextLost())throw Error("WebGL context lost");return{render:G,paint:J,anchor:E,length:et,music:ye.audio,times:ye.times}}a1(ye,V1,E1,Me,le);
