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
*/
import{vehicleAssets}from"../assets.mjs?v=cloud1";import*as T16 from"../vendor.mjs?v=r13a";import*as T from"../vendor.mjs?v=r13a";function weatherMap(){let data2=new Uint8Array(4194304),values=new Float32Array(1024*1024),s=397189,rng=()=>(s^=s<<13,s^=s>>>17,s^=s<<5,(s>>>0)/4294967296),fade=t=>t*t*t*(10+t*(6*t-15)),amp=.46;for(let k=8;k<=1024;k*=2){let samples=Float32Array.from({length:k*k},rng),mask=k-1;for(let y=0;y<1024;y++){let v=y*(k/1024),r=v|0,j=k*r,l=k*(r+1&mask),fy=fade(v-r);for(let x=0;x<1024;x++){let u=x*(k/1024),a=u|0,b=a+1&mask,fx=fade(u-a),bottom=samples[j+a]+fx*(samples[j+b]-samples[j+a]),top=samples[l+a]+fx*(samples[l+b]-samples[l+a]);values[y*1024+x]+=amp*(bottom+(top-bottom)*fy-.5)}}amp*=.625}for(let i=0;i<1024*1024;i++){let v=values[i];data2[i*4]=Math.min(255,Math.max(0,Math.round(128+v*295))),data2[i*4+1]=Math.min(255,Math.max(0,Math.round(128+values[i+106133&1024*1024-1]*293))),data2[i*4+2]=Math.min(255,Math.max(0,Math.round(128+values[i+430375&1024*1024-1]*285))),data2[i*4+3]=255}let map=new T.DataTexture(data2,1024,1024,T.RGBAFormat);return map.generateMipmaps=!0,map.minFilter=T.LinearMipmapLinearFilter,map.magFilter=T.LinearFilter,map.wrapS=map.wrapT=T.RepeatWrapping,map.needsUpdate=!0,map}var weatherGLSL=`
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
}`;import{GLTFLoader}from"../vendor.mjs?v=r13a";import*as T2 from"../vendor.mjs?v=r13a";var utils=`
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
`;var finish=utils+`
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
`,land=utils+`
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
`,hangar=utils+`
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
`;var atmosphere=utils+`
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
`;var clouds=utils+`uniform float variant;
varying vec2 U;
varying float alpha,index;
void main(){
 vec2 st=U*2.-1.;
 float n=fractal(st*vec2(2.8,2.1)+vec2(.68*clock+index,index-clock*.5));
 float density=(1.-smoothstep(.02,1.0,length(st)+.59*(n-.49)))*(.132+1.61*n)*smoothstep(.22,.523,n);
 vec3 hue=level<.2?vec3(.23,.262,.30):mix(vec3(.624,.624,.642),vec3(1.,.947,.844),.23+.86*n);
 gl_FragColor=vec4(hue*(variant<.5?vec3(.718,.461,.286):variant<1.5?vec3(.49,.58,.705):vec3(.701,.352,.245)),density*alpha*.79);
}
`,dust=`uniform float variant;
varying vec2 U;varying vec3 col;varying float opacity;
void main(){
 float a=1.-smoothstep(.53,.99,length(2.*U-1.));
 gl_FragColor=vec4(col*(variant<.5?vec3(.55,.32,.166):variant<1.5?vec3(.52,.65,.82):vec3(.52,.217,.13)),a*opacity*.71);
}
`;function kinetics(scene,U,rnd){let effects=[];function spawn(count,fragmentShader2,vertexShader3){let geo=new T2.InstancedBufferGeometry().copy(new T2.PlaneGeometry(1,1));geo.instanceCount=count;for(let tag of["seed","randoms"])geo.setAttribute(tag,new T2.InstancedBufferAttribute(Float32Array.from({length:count*4},rnd),4));let obj=new T2.Mesh(geo,new T2.ShaderMaterial({uniforms:U,transparent:!0,depthWrite:!1,fragmentShader:fragmentShader2,vertexShader:vertexShader3}));obj.frustumCulled=!1,obj.renderOrder=effects.length+25,scene.add(obj),effects.push(obj)}return spawn(86,clouds,`attribute vec4 seed,randoms;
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
 }`),spawn(6900,dust,`attribute vec4 seed,randoms;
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
 }`),st=>{effects[0].visible=st.smoke>0,effects[1].visible=st.grit>0}}import*as T4 from"../vendor.mjs?v=r13a";var mix=(a,b,u)=>a+(b-a)*u;function smooth(lo,hi,x){let u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u)}function motion(id,t,frame){let a,b,f=32,bank2=0,px=.5,py=.5,speed=21,sun=[-.75,-.64,.33],sky=5,offset=0,smoke=0,grit=0,glass=0,light=.9,s=(i,j)=>smooth(i,j,t),m=(x,y)=>mix(x,y,t);if(id===4)a=[4.17-.36*t,-.13+.22*t,.55+.22*t],b=[2.03,.01,.78],f=27.5,py=.51,sun=[-.79,-.26,.45],speed=12,smoke=1,px=.51-.04*t;else if(id===5){let x=12.25-14.4*t;a=[x,1.65,.3],b=[x-7,1.8,.47],px=.585,py=.57,f=28,speed=33,sun=[-1,-.33,.25],smoke=.72}else if(id===9)a=[m(13,8),m(20,14),.79],b=[0,0,.66],f=37,px=m(.695,.63),py=.58,sky=9,speed=14,smoke=.47,light=.07;else if(id===10)a=[-1.09-.8*s(0,.31)-.24*t,1.97-.26*t,.185],b=[-1.39,.82,.34],f=36-8*s(0,.44),px=.69-.21*s(0,.34)-.23*t,py=m(.43,.21),sun=[-.8,-.15,.64],speed=1.06,grit=1;else if(id===11){let x=-2.76-.15*t-3.3*s(.54,1.07);a=[x,1.64,.105],b=[x+1.12,.47,.255],f=27.5,px=.46,py=.58,speed=1.4,sun=[-.5,-1,.26],grit=1,smoke=.3}else if(id===12)a=[3.32,.98,.72+.02*t],b=[2,.37,.67],f=21,sun=[-.47,-.77,.23],speed=19;else if(id===15)a=[-4.75-.68*t,3.1-5.2*s(.12,1),.38+.31*t],b=[-.5,0,.57],f=36,px=1.61-1.09*s(.115,.55)-.24*s(.46,.98),py=.52,speed=27,sun=[1,-.16,.21],light=.91,smoke=.45;else if(id===16)a=[-1.33,-2.06,.34],b=[-1.391,-.88,.335],px=m(.435,.344),py=.46,f=33,speed=4.6,smoke=1;else if(id===19){let swipe=s(.735,1);a=[3.99-.37*t-7.7*swipe,-.56+2.11*s(.01,.5)-.29*s(.44,.68)+.41*swipe,.303+.07*Math.sin(t*5)],b=[a[0]-2.41,a[1]-(1.09*s(0,.65)+.71*swipe),.674],px=.6-.48*s(0,.48)+.208*s(.42,.69)-.75*swipe,py=.48,f=32,speed=28,glass=1,sun=[-.92,-.53,.29]}else if(id===20)a=[1.01-2.3*t,11.1-.75*t,.58+.12*t],b=[0,0,.67],px=m(.49,.53),py=.593,f=22.4,speed=4.9,smoke=1,sky=20,sun=[-.79,-.79,.48];else if(id===30)a=[-1.93+.22*t,1.65,.065],b=[-1.68,.86,.128],px=.394,py=.59,f=25,speed=1.39,grit=1,sun=[-.25,-.9,.47];else if(id===31)a=[4.04+1.26*t,1-.85*t,.21],b=[1.54,0,.681],px=.535,py=.523,f=31,bank2=.787-.46*t,speed=12,smoke=1,sun=[-.39,.68,.71];else if(id===35){let q=s(.14,.92);a=[2.94+1.56*t,8.7-4.45*t,.58-.17*t],b=[0,0,.73],px=.53-.14*q,py=.555,f=31,sun=[-1,-.21,.21],speed=19,smoke=.86}else if(id===36)a=[1.16-.15*t,1.65,.85],b=[1.105,.89,.689],px=.59,py=.48,f=23,glass=.55,speed=14,smoke=.45;else if(id===38){let z=Math.max(0,(t-.57)/.43);a=[-4.45-.41*t-13.2*z*z,0,.2+.48*s(.47,1)],b=[-1.53,0,.709],py=.554+.056*t,f=30,speed=28,sun=[-.35,1,.45],sky=20,smoke=.64,offset=.46}else if(id===39)a=[5-6*t,7.1,.8],b=[0,0,.72],px=.64+.08*Math.sin(Math.PI*t)-.145*t,py=.565,f=28,speed=36,glass=1,sun=[.42,-.9,.25];else if(id===41){let k=s(.19,.81);a=[-1.7-10.7*k,0,5.2-2.9*k],b=[a[0]+.03+(a[0]*-1+.25)*s(.26,.8),0,.18],py=.53+.12*k+1.12*(1-s(.02,.38)),f=34,speed=26,sky=41,smoke=.41,light=.053,sun=[1,.14,.082]}else if(id===43)a=[-2.87-.27*t,-1.84+.52*t,1.03-.11*t],b=[-2.12,-.57,.975-.033*t],px=.7-.054*t,py=.589,f=27,speed=23,sun=[-.9,.3,.57],smoke=.47;else{let u=(frame-463)/50,width=.094*Math.exp(2.107*u);a=[2.16+1.82/(2*Math.tan(.218166)*16/9*width),0,.622+.02*u],b=[1.33,0,.675],px=.5,py=.538,f=25,t=u,sky=44,speed=26,sun=[-1,0,.125],smoke=.41}return{a,b,f,bank:bank2,px,py,sky,sun,smoke,glass,light,grit,speed,offset,t}}import*as T3 from"../vendor.mjs?v=r13a";function direct(cam,st,time,f,tracks,hull){let id=+time.id,rows=id>=44?tracks[44].concat(tracks[45]):tracks[time.id],j=f-.5-(id>=44?463:time.start),tag=(k,x=j)=>{let i=Math.floor(x),a2=rows[Math.max(0,i)]?.[k],b2=rows[Math.min(rows.length-1,i+1)]?.[k];return a2==null?b2:b2==null?a2:mix(a2,b2,x-i)},val=(k,x=j)=>.25*(tag(k,x-1)??tag(k,x))+.5*tag(k,x)+.25*(tag(k,x+1)??tag(k,x)),s=(a2,b2)=>smooth(a2,b2,j),curve=(...keys)=>{for(let i=2;i<keys.length;i+=2)if(j<=keys[i])return mix(keys[i-1],keys[i+1],Math.max(0,(j-keys[i-2])/(keys[i]-keys[i-2])));return keys.at(-1)},{a,b,px,py,bank:bank2,f:fov}=st,pin,fit,center,eye=(xyz,x,y)=>pin={xyz,x,y},fl=[2.033,.694,.632],fr=[2.033,-.694,.632],fw=[1.48,.894,.336],rw=[-1.39,.894,.336];if(id===4)a=[4.29-.087*st.t,-.084+.135*st.t,.401+.05*st.t],b=[2.03,0,.64],fov=25,px=.531-.015*st.t,py=.425-.005*st.t,st.smoke=.21;else if(id===5){let x=12.89-j*1.309-.22*Math.max(0,j-6)**2;if(a=[x,1.36,.48+.153*s(5,7)],b=[x-6,1.36,.48+.153*s(5,7)],fov=31,st.smoke=.4,st.sun=[-.35,-1,.27],px=.835,py=.515,j<6.97){let z=Math.min(6,j);eye(fl,tag("rx",z)+.046*s(1,6)-.266*Math.max(0,j-6),tag("ly",z))}j>6.94&&(px=curve(6.94,.884,7.4,.909,8,.991,9,.962,10,.72))}else if(id===9)fit=val("w"),center=[val("x"),val("y")],st.smoke=.38;else if(id===10){let z=s(0,10);a=[-.005-.51*z-.18*st.t,1.388+.072*z,.129],b=[-1.39,.91,.336],fov=24-3*z,px=curve(0,.735,4,.63,9,.482,19,.437,30,.38,39,.292),py=curve(0,.28,6,.18,12,.16,39,.17),eye(rw,val("rwx"),val("rwy")),fov=21.6-2.37*z,st.speed=.44,st.smoke=.65,st.sun=[-.23,.72,.52]}else if(id===11||id===30){let k=id===30?19-j:j,end2=smooth(19,35,k),x=-2.68-.009*k-1.77*end2;a=[x,1.62,.1],b=[x+1.17,.51,.266],fov=22.9+4.1*end2,px=.398+.158*end2,py=.6-.08*end2,id==30&&(px-=.085*s(18,32)),st.smoke=.094,st.speed=.9,st.sun=[-.52,.83,.31]}else if(id===12)eye(fl,val("rx"),val("ly")),fov=20,st.light=.806;else if(id===15){let d=curve(0,3.12,7,2.62,11,3.82,16,4.71,20,5.32,24,5.01,29,4.4),y=curve(0,3.8,7,3.6,11,2.28,16,1.13,20,.1,24,-1.42,29,-2.36);if(a=[-d,y,.57],b=[-.86,0,.64],fov=curve(0,36,7,31,11,35,15,42,20,38.9,24,37,29,35.74),st.smoke=.39,st.offset=-.16,st.sun=[1,-.094,.205],j<15.4)eye(fw,j<5?1.24-.0708*j:val("fwx"),j<5?.456:val("fwy"));else{let x=(val("lx",Math.max(16,j))+val("rx",Math.max(16,j)))/2;eye([-2.17,0,.911],x+.061*Math.max(0,16-j)-.046*s(21,29),val("ly",Math.max(16,j))-.008)}}else if(id===16)eye(fw,val("fwx"),val("fwy")),fov=26.4,st.speed=1.35,a=[1.45,2.06,.34],b=[1.48,.88,.335];else if(id===19){st.sun=[-.51,-.88,.23],st.light=.881;let angle=curve(0,-.436,5,-.265,8,-.079,11,.16,16,.49,20,.688,25,.846,30,.994,32,1.14,34,1.34,36,1.47,39,1.63,41,1.69),dist=curve(0,2.003,5,1.72,9,1.66,13,1.59,17,1.46,22,1.62,28,1.82,32,1.59,36,1.39,41,1.5),x=1.968-curve(0,0,29,0,31,.093,33,.242,34,.465,35,.995,36,1.88,37,2.878,38,3.311,39,4.1,40,5.09,41,6.1);if(a=[x+Math.cos(angle)*dist,Math.sin(angle)*dist,.335+.117*s(11,26)],b=[x,0,.51],fov=33+8*s(30,36),j<32.77)eye(fl,val("rx",Math.min(j,32))-.395*Math.max(0,j-32)-.022*(1-s(6,9)),val("ly")+.027-.058*s(6,15));else if(j<34)eye(fw,curve(33,.68,34,.5),curve(33,.66,34,.67));else{let k=s(34,35),q=curve(34,1.48,35,.96,36,.142,37,-.878,38,-1.316,39,-2.633,40,-3.396,41,-4.35);a=[q+.192*(1-k),1.754-.207*(1-k),.45],b=[q,0,.445],fov=39+2*k,j<=36?eye(fw,curve(34,.5,35,.06,36,-.683),curve(34,.67,35,.72,36,.732)):(px=.5,py=.57)}}else if(id===20)a=[4.61-.19*s(0,7),10.1,.65],b=[0,0,.62],fit=val("w"),center=[val("x"),val("y")-.004],st.speed=.019,st.light=1.26,st.sun=[-.24,.55,.77];else if(id===31)bank2+=.109,eye(fl,val("rx"),val("rly")),st.smoke=.42,st.sun=[-.57,-.82,.25];else if(id===35)a=[3.09+1.92*st.t,9.8-5.89*st.t,.388],b=[.1,0,.58],fit=val("w")+.104*s(2,27),eye(fw,val("fwx"),val("fwy")),st.smoke=.48;else if(id===36)a=[.513-.085*st.t,1.346,.682],b=[1.093,.916,.688],eye([1.093,.9,.687],.636,.519),fov=14.2,st.light=.784,st.sun=[.41,.64,.82];else if(id===38){a=[-5.6-.013*j-14.2*s(28,53)**2,0,.277+.41*s(27,43)],b=[-1.59,0,.61],fit=val("w");let z=s(30,36),y=val("ly",Math.min(37,j))+.006;eye([-2.18,0,.887],val("x"),mix(y,val("y")-.017,z)),st.offset=-.29,st.smoke=.36,st.sun=[.56,1,.57]}else if(id===39)a=[7.2-6.39*st.t,5.61+2*st.t,.7],b=[0,0,.63],fit=curve(0,.648,1,.737,2,.76,3,.75,4,.72,6,.65),eye(fw,val("fwx"),val("fwy")),st.light=1.15;else if(id===41){st.smoke=.18,fov=48;let elev=curve(0,1.53,3,1.5,5,1.223,7,.982,9,.746,10,.573,11,.468,12,.38,14,.263,16,.165,19,.1,21,.066),d=j<=9?curve(0,2.04,5,2.06,7,1.903,9,1.63):1.296/(tag("d")*1.5831),base=curve(0,4.12,3,2.37,4,1.76,5,.89,6,-.084,7,-1,8,-1.89,9,-2.19);b=[base,0,.89],a=[base-d*Math.cos(elev),.003+.051*s(4,9),d*Math.sin(elev)+.89],j<8.93?eye([2.26,0,.668],curve(0,.336,3,.34,4,.327,5,.265,6,.224,7,.245,8,.357,9,.346),curve(0,2,2,1.35,3,.886,4,.49,5,.293,6,.209,7,.175,8,.219,9,.25)):(px=(tag("lx")+tag("rx"))*.5,py=tag("ly"))}else id===43?(a=[-2.145-.16*st.t,-1.992+.37*st.t,.946-.115*st.t],b=[-2.05,-.547,.993],fov=19.8-4*st.t,eye([-2.18,-.645,.892],val("lx")+.026,val("ly")),st.light=1.04):id>=44&&(fit=val("w"),center=[val("x"),val("y")],st.smoke=.28,st.sun=[-1,0,.125],a[2]=.373);cam.position.set(...a),cam.up.set(0,0,1),cam.lookAt(...b),cam.rotateZ(bank2),cam.updateMatrixWorld(!0);let vp=new T3.Matrix4,v=new T3.Vector3;function project(){cam.fov=fov,cam.updateProjectionMatrix(),vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)}if(project(),fit){let l=2,r=-2,t=2,d=-2;for(let pt of hull)v.copy(pt).applyMatrix4(vp),l=Math.min(l,v.x),r=Math.max(r,v.x),d=Math.max(d,v.y),t=Math.min(t,v.y);let zoom=(r-l)/(2*fit);center&&(px=center[0]-(r+l)*.25/zoom,py=center[1]+(d+t)*.25/zoom),fov=2*Math.atan(Math.tan(fov*Math.PI/360)*zoom)*180/Math.PI,project()}if(pin&&(v.set(...pin.xyz).applyMatrix4(vp),px=pin.x-v.x*.5,py=pin.y+v.y*.5),!Number.isFinite(px+py+fov))throw Error("non-finite framing at "+f);cam.projectionMatrix.elements[8]=1-2*px,cam.projectionMatrix.elements[9]=2*py-1,cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(),Object.assign(st,{a,b,bank:bank2,px,py,f:fov})}function crane(seconds,aspect=16/9){let u=smooth(19.73,21.69,seconds),up2=smooth(19.72,20.96,seconds),pan=smooth(19.75,20.67,seconds),angle=Math.PI/180;return{yaw:(178*u+7.1*(seconds-21.07)*u)*angle,pitch:(-3.9+79.3*up2)*angle,r:5.82-.62*u+.91*Math.sin(up2*Math.PI),x:mix(1.33,-.225,smooth(19.75,20.49,seconds)),y:0,z:mix(.675,.727,up2),cx:.031*u,cy:.032*up2,bank:0,span:Math.tan((25+7*pan)*angle/2)*Math.max(1,16/9/aspect)}}function createRig(times,tracks,hull){let cam=new T4.PerspectiveCamera(32,1.7777777777777777,.012,1400),keys=[];for(let cut of times)for(let i=cut.start;i<cut.end;i++){let s=motion(+cut.id,(i+.5-cut.start)/cut.frames,i+.5);direct(cam,s,cut,i+.5,tracks,hull),keys.push({...s,rotation:cam.quaternion.clone(),pos:cam.position.clone()})}return function(cam2,cut,f,v,view){let id=+cut.id,chained=id>=44,start=chained?463:cut.start,end2=chained?513:cut.end,t=(f-start)/(end2-start),fly=[5,15,19,31,35,38,39,41,44,45].includes(id),warp=fly?Math.sin(2*Math.PI*t)*[0,-.038,.027][v]:0,frame=Math.max(start,Math.min(end2-1,f-.5+warp*(end2-start))),j=Math.floor(frame),alpha=frame-j,a=keys[j],b=keys[Math.min(j+1,end2-1)],s={...a,t:t+warp};cam2.position.lerpVectors(a.pos,b.pos,alpha),cam2.quaternion.slerpQuaternions(a.rotation,b.rotation,alpha);let arc=Math.sin(Math.PI*t),open=[4,9,20,35,38,44,45].includes(id),x=mix(a.px,b.px,alpha),y=mix(a.py,b.py,alpha),fov=mix(a.f,b.f,alpha);if(v===1)(fly||id===20)&&cam2.rotateZ((id===31?.098:.055)*arc*(id===15||id===20?1:-1)),open&&(fov*=1-.06*arc,x-=.022*arc),s.speed*=1.18,s.smoke*=.72,s.light*=.94,s.sun=[s.sun[0],s.sun[1],.41];else if(v===2){if(open&&(fov*=1+.105*arc,y+=(id===38?-.042:.056)*arc),id===20||id===38||id===35){let distance=id===38?Math.abs(cam2.position.x+2.18):Math.hypot(cam2.position.x,cam2.position.y);cam2.position.z+=.48*arc,cam2.rotateX(-Math.atan2(.48*arc,distance))}s.speed*=.87,s.smoke*=.81,s.light*=.81,s.sun=[s.sun[0],s.sun[1],.104]}else open&&id!==4&&id!==9&&(s.sun=[s.sun[0],s.sun[1],.205]);id===20&&(cam2.position.x+=[.68,1.82,1.39][v]*(.5-t),cam2.rotateY(-[.68,1.82,1.39][v]*(.5-t)/11.1),s.speed=[2.32,12,5.9][v]);let rush=v===0&&(id===4||id===5);if(rush){let sec=f/25,opening=smooth(0,1.28,sec),side=smooth(.72,2.28,sec),sweep=Math.max(0,sec-1.914),px=4.83+7.92*Math.max(0,1-sec/1.24)**1.87-.25*side-16*sweep*sweep-23*sweep**3,py=-.064+.24*opening+1.24*side,pz=.52-.24*smooth(.05,.91,sec)+.245*side;cam2.position.set(px,py,pz),cam2.up.set(0,0,1);let bearing=Math.atan2(py,Math.max(.89,px-1.91))*(1-smooth(1.965,2.27,sec));cam2.lookAt(px-Math.cos(bearing),py-Math.sin(bearing),pz+(.66-pz)/Math.max(2.78,px-1.91)),x=.5+.164*side+.2*smooth(1.92,2.28,sec),y=.531-.013*opening+.007*side,fov=26.5+2.7*opening+2.3*side,s.sky=5,s.sun=[-.85,-.326,.208],s.light=1.045,s.smoke=0,s.glass=0,s.speed=14+3.9*sec}if(fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,16/9/cam2.aspect))*180/Math.PI,v===0&&chained&&f/25>19.73){let t2=f/25,q=crane(t2,cam2.aspect),k=smooth(19.73,20.13,t2),prev=cam2.quaternion.clone(),eye=cam2.position.clone(),reach=q.r*Math.cos(q.pitch);cam2.position.set(reach*Math.cos(q.yaw),reach*Math.sin(q.yaw),.8+q.r*Math.sin(q.pitch)),cam2.up.set(0,0,1),cam2.lookAt(q.x,q.y,q.z),cam2.position.lerp(eye,1-k),cam2.quaternion.slerp(prev,1-k),fov=mix(fov,Math.atan(q.span)*360/Math.PI,k),x=mix(x,.5+q.cx,k),y=mix(y,.5+q.cy,k),s.smoke*=1-k,s.bank*=1-k}if(view){let k=1-view.focus,{x:cx,y:cy,z:cz}=cam2.position,pitch=Math.atan2(cz-.7,Math.hypot(cx,cy)),r0=Math.hypot(cx,cy,cz-.7),radius=mix(r0,Math.min(7.4,Math.max(4.85,r0)),k)*view.r,range=Math.max(radius,Math.min(r0,3.15)),yaw=Math.atan2(cy,cx)+view.yaw*smooth(0,.67,k),angle=Math.min(1.47,Math.max(-Math.asin(Math.min(1,.61/range)),pitch+view.pitch*k));cam2.position.set(Math.cos(yaw)*Math.cos(angle)*range,Math.sin(yaw)*Math.cos(angle)*range,.7+Math.sin(angle)*range);let original=cam2.quaternion.clone();cam2.up.set(0,0,1),cam2.lookAt(0,0,.7),cam2.quaternion.slerp(original,1-k),fov=mix(fov,33,k),x=mix(x,.5,k)+view.cx,y=mix(y,.5,k)+view.cy,s.smoke*=1-.65*k}return s.a=cam2.position.toArray(),cam2.fov=fov,cam2.updateMatrixWorld(!0),cam2.updateProjectionMatrix(),cam2.projectionMatrix.elements[8]=1-2*x,cam2.projectionMatrix.elements[9]=2*y-1,cam2.projectionMatrixInverse.copy(cam2.projectionMatrix).invert(),s.clock=(rush?f:f-start)/25,s.travel=s.clock*s.speed,s}}import*as T5 from"../vendor.mjs?v=r13a";var bank=`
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
`;function addWake(scene,U,random2){let geometry=new T5.InstancedBufferGeometry().copy(new T5.PlaneGeometry);geometry.instanceCount=156;for(let name of["seed","jitter"])geometry.setAttribute(name,new T5.InstancedBufferAttribute(Float32Array.from({length:geometry.instanceCount*4},random2),4));let wake=new T5.Mesh(geometry,new T5.ShaderMaterial({uniforms:U,transparent:!0,depthWrite:!1,vertexShader:`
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
   }`}));return wake.renderOrder=32,wake.frustumCulled=!1,scene.add(wake),wake}var sequence=[[[74,0,3.2,"hub",[[0,-143,-1,1.3,.316,.779,.76],[1.6,-142,-1.1,1.26,.32,.78,.795],[3.2,-141,-1.25,1.19,.312,.79,.859]]],[40081,3.6,5.6,"car",[[0,-139,17.1,112,.445,.59,.029],[1.9,-140,14.5,122,.404,.636,.027],[3.6,-141,12.45,133,.385,.668,.026],[5.6,-142,10.1,145,.352,.707,.025]]],[40095,0,3.2,"car",[[0,-146,3.72,22.3,.416,.626,.123],[1,-152,4.9,20.7,.465,.661,.14],[2,-162,5.36,17,.525,.709,.149],[3.2,-174,5.02,14.7,.586,.71,.123]]],["tail",0,3.2,"car",[[0,-158,.7,8.74,.552,.654,.384],[1.55,-156,.33,8.98,.619,.622,.312],[3.2,-154,.1,9.32,.681,.59,.268]]]],[[50,2,3.2,"hub",[[0,-143,-.6,1.26,.605,.651,.924],[1.6,-139,-.7,1.215,.51,.645,.925],[3.2,-137,-.56,1.189,.426,.644,.921]]],[5017,0,4.4,"car",[[0,-86,5.2,18.3,.216,.582,.234],[1,-92,5.35,19,.293,.568,.212],[2,-95,5.1,21.5,.431,.557,.188],[3,-97,4.5,22.3,.593,.554,.168],[3.7,-94,4,23.1,.635,.56,.158],[4.4,-91,3.5,24.6,.629,.558,.152]]],[40083,0,4.4,"car",[[0,-67,10.7,26.3,.452,.77,.122],[1.5,-63,11.2,37.5,.47,.68,.091],[3,-61,11.4,54,.48,.568,.069],[4.4,-59,11.75,71,.485,.5,.051]]],["wide",0,3.2,"car",[[0,-151,10.4,48,.317,.697,.062],[1.6,-150,9.28,51.9,.391,.61,.055],[3.2,-149,8.18,57.5,.464,.561,.05]]]],[[63,.2,3.2,"lamp",[[0,118,7.5,1.95,.505,.751,.165],[1.6,113,6.4,1.92,.694,.793,.167],[3.2,107,5.8,1.83,.946,.836,.18]]],[40089,3,5.6,"car",[[0,177,8.5,39,.557,.588,.055],[1.5,176,9.5,36,.548,.573,.06],[3.5,175,9.65,33,.517,.57,.064],[5.6,171,10.22,30,.456,.59,.081]]],[52427,.48,3.2,"car",[[0,-169,1.97,13,.089,.527,.202],[.56,-171,1.6,17.5,.15,.506,.161],[1.28,-173,1.52,21.4,.23,.48,.123],[2.04,-174,1.5,26.9,.258,.452,.099],[2.58,-175,1.48,30,.265,.443,.09],[3.2,-177,1.47,34.2,.249,.427,.077]]],["flank",0,3.2,"shoulder",[[0,43,-4.6,3.57,.185,.29,.183],[1.6,46,-5,3.68,.28,.294,.166],[3.2,49,-5.37,3.85,.387,.303,.152]]]]];function solve(t,edit,sample2){let rows=sequence[edit],i=0;for(;i<rows.length-1&&t+1e-7>=rows[i][2];)t-=rows[i][2],i++;let[src,start,dur,anchor,keys]=rows[i],[az,pitch,dist,x,y,width,roll=0]=sample2(t,keys);return{i,src,at:start+t,anchor,az,pitch,dist,x,y,width,roll}}var DEG=Math.PI/180,parts={hub:[-1.3914,-.905,.3361,.6722],lamp:[-2.075,.819,.873,.072],shoulder:[.728,.945,1.036,.214],car:[0,0,.715,1]};function lock(c,frame,hull){let{az,pitch,dist,x,y,width,roll,anchor}=frame,[a,b,z,H]=parts[anchor],elev=DEG*pitch,r=dist*Math.cos(elev),phi=az*DEG;c.near=Math.max(.055,Math.min(8,dist*.042)),c.position.set(a+r*Math.cos(phi),b+r*Math.sin(phi),z+dist*Math.sin(elev)),c.up.set(0,0,1),c.lookAt(a,b,z),c.rotateZ(roll*DEG),c.updateMatrixWorld(!0);let left=1e6,top=-1e6,right=-1e6,bottom=1e6,m=c.matrixWorldInverse.elements;if(anchor==="car")for(let p of hull){let inv=-1/(p.x*m[2]+p.y*m[6]+p.z*m[10]+m[14]),u=(p.x*m[0]+p.y*m[4]+p.z*m[8]+m[12])*inv,v=(p.x*m[1]+p.y*m[5]+p.z*m[9]+m[13])*inv;left=Math.min(left,u),right=Math.max(right,u),top=Math.max(top,v),bottom=Math.min(bottom,v)}else left=right=top=bottom=0;let aspect=Math.min(c.aspect,16/9),span=anchor==="car"?(right-left)/width/2/aspect:H/(2*width*dist);c.fov=2*Math.atan(span)/DEG,c.updateProjectionMatrix();let proj=c.projectionMatrix.elements;proj[8]=1-2*x+(right+left)/2*proj[0],proj[9]=2*y-1+(top+bottom)/2*proj[5],c.projectionMatrixInverse.copy(c.projectionMatrix).invert(),frame.fov=c.fov}var order="C3-3 C2-2 C2-4 C2-3 C1-3 C1-4 C1-2 C3-4 C3-2".split(" "),tick=0,timeline=order.map(id=>{let v=Number(id[1])-1,i=Number(id[3])-1,offset=sequence[v].slice(0,i).reduce((s,c)=>s+c[2],0),frames=Math.round(sequence[v][i][2]*25),start=tick;return tick+=frames/2,{id,v,i,offset,start:start/25,end:tick/25,frames}});function cutAt(s,sample2){let i=Math.max(0,timeline.findLastIndex(c=>s+1e-7>=c.start)),row=timeline[i],a=solve(row.offset+Math.max(0,Math.min(s-row.start,row.end-row.start-1e-5))*2,row.v,sample2);return row.id==="C3-3"&&(a.x=.252+.052*(1-(1-Math.min(1,s/row.end))**2)),row.id==="C2-2"&&(a.y+=.056),{...a,i,clip:row.id}}var approach=[[3.89,192,43,3.25,22,.194,.228,.911,.05,0,0],[4.6,192,44,3.52,22.3,.192,.18,.9,.023,.002,0],[5.57,192,46,4.42,24.5,.18,.091,.82,-.016,.006,0],[6.66,192,47,6.84,27.5,.24,.05,.76,-.115,.014,0],[8,192,47,12.6,30.8,.38,0,.7,-.246,.02,0]],turf=`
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

`;function florets(style,P,I){let tau3=2*Math.PI,tri=(a,b,c)=>I.push(a,b,c);function pos(a,r,z,part,l){return P(.073+r*Math.cos(a),r*Math.sin(a),z,part,l)}if(style===3){for(let n=0;n<30;n++){let h=n/30,a=n*2.39996,r=.077-.043*h,z=.641+.38*h,k=pos(a,.004,z-.034,1,.48+h*.65);pos(a-.67,r*.94,z-.009,1,.77+h*.49),pos(a,r,z+.019,1,1.06+h*.63),pos(a+.67,r*.94,z-.009,1,.94+h*.5),pos(a,.01,z+.05,1,.91+h*.86),tri(k,k+1,k+2),tri(k,k+2,k+3),tri(k+1,k+4,k+2),tri(k+2,k+4,k+3)}return}let count=style===0?12:5,R=style===0?.098:.111,root=pos(0,0,1.042,2,1.08);for(let n=0;n<count;n++){let a=tau3*n/count,b=3.45/count,petal=(o,r,h,l)=>pos(a+o*b,r*R,1+h+.49*r*R*Math.cos(a+o*b),1,l),k=pos(a-b,.026,1.024,2,.75);pos(a+b,.026,1.024,2,1.25),tri(root,k,k+1),k=petal(0,.084,.012,.45),style===0?(petal(-1.2,.62,.02,.73),petal(-.49,1,.013+.011*Math.sin(n),1.15),petal(.53,1,.025,1.25),petal(1.2,.62,.023,.91)):(petal(-1.2,.73,.064,.74),petal(-.76,1,.093,.96),petal(.64,.96,.12,1.39),petal(1.13,.68,.062,.87)),tri(k,k+1,k+2),tri(k,k+2,k+3),tri(k,k+3,k+4)}}var gate=20.52+8/3,end=gate+8,rad=Math.PI/180,ease=(a,b,x)=>{let f=Math.max(0,Math.min(1,(x-a)/(b-a)));return f*f*(3-2*f)};function sample(t,rows){let end2=rows.length-1;if(t<=rows[0][0])return rows[0].slice(1);if(t>=rows[end2][0])return rows[end2].slice(1);let i=rows.findLastIndex(k=>t>=k[0]),a=rows[i],b=rows[i+1],p=rows[Math.max(i-1,0)],n=rows[Math.min(end2,i+2)],dt=b[0]-a[0],u=(t-a[0])/dt;return a.map((v,j)=>{let dx=(b[j]-v)/dt,tangent=(s,d)=>s*d>0?2*s*d/(s+d):0,l=i===0?dx:tangent(dx,(v-p[j])/(a[0]-p[0])),r=i===end2-1?dx:tangent(dx,(n[j]-b[j])/(n[0]-b[0]));return v+(b[j]-v)*u*u*(3-2*u)+dt*u*(1-u)*(l*(1-u)-r*u)}).slice(1)}var release=[8,143,9,8.3,26,0,0,.68,-.035,.032,0],head=[[19.98-gate,7,5,6.09,26,1.12,0,.68,0,0,0],[20.78-gate,51,37,7.4,33,.14,0,.72,0,.012,0]],lift=[...head,[-1.2,134,66,6.94,34,-.14,0,.75,0,.02,0]],coda=[[release,[8.7,130,8,7.86,25,-.33,0,.66,-.01,.032,0],[10.16,97,3.2,7.5,25,-.17,0,.64,.035,.047,0],[12.02,76,1.35,7.6,25,.08,0,.685,.022,.04,0]],[release,[8.68,130,18,9.57,30,.36,0,.55,-.045,.013,0],[10.19,119,41,18.78,37,1.28,.1,.4,-.091,-.021,-2],[12.02,126,48,29,39,2.3,.23,.34,-.128,-.018,0]],[release,[8.88,151,6,7.77,24,-.26,0,.655,-.074,.023,0],[10.46,147,3.2,7.81,24,-.31,0,.65,-.085,.026,0],[12.02,133,2.9,9.32,25,-.26,0,.67,-.098,.011,0]]],runs=[[[...lift,[-.23,167,71,5.94,31,-.18,0,.84,0,.024,0],[.74,178,74,4.64,27,-.12,.024,.88,0,.022,0],[2.52,187,70,3.93,21.8,.014,.24,.994,.015,.012,-2],[3.6,191,64,3.71,20.8,.06,.259,1,.019,.006,-2.4],[4.55,185,57,3.87,24,.185,.143,.903,.01,0,-1.1],[5.55,172,47,4.07,26.2,.211,-.037,.849,0,0,0],[6.45,160,40,4.94,28,.082,-.016,.81,0,.01,0],[7.54,145,12,7.93,26.2,0,0,.686,-.032,.031,0],release]],[[...lift,[-.32,164,61,5.64,28,-.18,0,.86,0,.02,0],[.35,177,57,4.8,26,-.12,.044,.94,0,.01,0],[.89,185,54,4.36,24,-.085,.098,.979,0,.01,0]],[[.89,207,45,3.19,15.6,-.134,.059,1.071,0,0,-4.5],[1.66,214,47,3.13,16.6,-.055,.185,1.078,0,0,-4.8],[2.7,217,53,3.04,15.8,.045,.373,1.08,0,0,-3.6],[3.89,202,59,3.14,17.8,.068,.374,1.05,0,0,-1]],[[3.89,192,43,3.25,22,.194,.228,.911,.05,0,-1],[4.6,181,40,3.48,21.7,.267,.156,.889,.012,.02,0],[5.57,159,39,3.92,24.4,.265,-.13,.88,0,.017,1.4],[6.45,149,36,4.77,26.7,.031,-.084,.824,0,.018,0],[7.55,143.8,11.7,7.97,26.1,.015,0,.689,-.031,.031,0],release]],[[...head,[-1.26,99,66,7.48,30,-.014,0,.81,0,0,0],[-.16,119,84,6.87,26,-.123,.027,.87,0,0,-4],[1.23,145,87,5.33,22,-.068,.051,.941,0,0,-3],[2.77,172,85,4.17,22,.007,.172,.991,0,.018,0],[3.61,180,83,4.5,24,.074,.087,.961,0,.022,0],[4.53,180,78,5.53,26,.003,0,.833,0,.03,0],[5.71,180,70,5.79,27,-.08,0,.813,0,.035,0],[6.53,174,53,5.84,27,-.18,.012,.78,0,.035,0],[7.62,145,11.5,8.07,26,-.017,0,.689,-.031,.032,0],release]]];function plan(v,t,aspect){let action=t>=end-1e-6?cutAt(t-end,sample):null,r=t-gate,segments=runs[1],segment=Math.max(0,segments.findLastIndex(a=>a[0][0]<=r)),q0=sample(r,r>8?coda[1]:segments[segment]);if(r>=3.89&&(q0=sample(r,approach)),t<21.12){let common2=sample(r,runs[0][0]),k=ease(20.53,21.12,t);q0=q0.map((x2,i)=>common2[i]+k*(x2-common2[i]))}let[az,pitch,R,f,x,y,z,cx,cy,roll]=q0,exit=ease(7,7.89,r),q={yaw:az*rad,pitch:pitch*rad,r:R,x,y,z,cx:cx*(1-exit*(1-Math.min(1,aspect/1.5))),cy,span:Math.tan(f*.5*rad)*Math.max(1,(1.7-.03*exit)/aspect),bank:roll*rad},focus=ease(.55,2.62,r),shift=.620103802991+8*Math.PI*.3361,dv=18.5+7.5/(1+end-20.26)**2-9*.3361/.336,u=Math.max(0,1+(Math.min(end,t)-end)*dv/(2*shift)),dist=Math.min(end,t),accel=Math.max(0,dist-20.26),travel=26*(dist-18.52)-7.5*accel*accel/(1+accel)-shift*u*u+Math.max(t-end,0)*9*.3361/.336;return{v:1,t,r,q,edit:1,segment:action?10+action.i:segment,action,blend:ease(19.98,20.27,t),cut:ease(-1.44,-.23,r)*(1-ease(6.29,7.5,r)),focus,w:ease(-.17,.52,r)*(1-ease(3.29,4.38,r)),strip:ease(3.76,6.15,r),dim:1-ease(6.54,7.61,r),x:r>=.89?travel+1.6*18*.3361/.336+(t>=end?(t-end)*9*.3361/.336:shift*(u*u-ease(-3.1,0,t-end))):travel}}import*as T6 from"../vendor.mjs?v=r13a";function cumulus(){let scale=4096/(2*Math.PI),mask=4095,front=new Float32Array(4096*384),depth=new Float32Array(4096*384),rgba=new Uint8Array(4096*384*4),seed2=21311,rnd=()=>(seed2=seed2*16807%2147483647)/2147483647,clip=v=>Math.max(0,Math.min(v,1));function puff(x,y,rx,ry,z,r,weight){for(let j=Math.max(0,Math.ceil(y-ry));j<=Math.min(383,y+ry);j++){let b=1-((j-y)/ry)**2;if(b<=0)continue;let span=Math.sqrt(b)*rx;for(let i=Math.ceil(x-span);i<=x+span;i++){let k=(i&mask)+j*4096,q=Math.max(0,b-((i-x)/rx)**2),d=r*Math.sqrt(q);front[k]=Math.max(front[k],(z+d)*Math.min(1,q*5)),depth[k]+=d*q*weight}}}function bank2(az,base,radius,height){let X=az*scale,Y=base*scale,W=scale*radius,H=scale*height,count=Math.ceil(W/H*4)+6,peak=rnd()*.77-.39;puff(X,Y+.13*H,W*.88,H*.2,0,H*.64,.65);for(let i=0;i<count;i++){let t=2*i/(count-1)-1+(rnd()-.5)/count,plume=.19+.82*Math.exp(-((t-peak)**2)*3.75),a=H*plume*(.46+.56*rnd()),x=X+t*W*.89,y=Y+a*.53,rx=Math.min(W*.49,(.24+.78*rnd())*a),ry=a*.52,z=(rnd()-.35)*H*.6;puff(x,y,rx,ry,z,a*.66,1);for(let j=0;j<18;j++){let angle=rnd()*Math.PI*1.31-.43,reach=.42+.57*rnd(),cx=x+Math.cos(angle)*reach*rx,cy=y+Math.sin(angle)*reach*ry,r=a*(.075+.23*rnd()),cz=z+(1-reach)*a*.78;puff(cx,cy,r*1.18,r,cz,r*1.32,.82);for(let k=0;k<7;k++){let phi=rnd()*Math.PI*1.45-.7,l=r*(.19+.33*rnd());puff(cx+r*Math.cos(phi)*1.05,cy+r*Math.sin(phi)*.91,l*1.35,l,cz,l,.63)}}}}for(let form of[[-.29,.093,.194,.102],[-.52,.122,.063,.031],[.25,.077,.119,.05],[.68,.137,.236,.134],[1.07,.117,.076,.03],[1.34,.085,.125,.064],[1.95,.104,.247,.123],[2.25,.123,.09,.045],[2.68,.06,.189,.067],[3.19,.109,.339,.196],[3.55,.135,.12,.047],[3.81,.085,.13,.074],[4.36,.147,.222,.102],[4.83,.08,.208,.102],[5.35,.145,.294,.181],[5.56,.221,.084,.046]])bank2(...form);for(let j=0;j<46;j++)bank2(rnd()*6.283,.014+rnd()*.033,.026+.095*rnd(),.008+.031*rnd());function lighting(x,y,d,side){let sum=0;for(let n=3;n<=81;n*=3){let other=front[(x+side*n&mask)+4096*(y+(side?n+1>>1:n))]||0;sum+=clip(.56+.42*(d-other)/n)}return sum/4}for(let i=0;i<depth.length;i++){if(!depth[i])continue;let x=i&mask,y=i/4096|0,d=front[i],bounce=clip(.18+d/180),falloff=1/(1+depth[i]*.014);rgba[i*4]=Math.round(255*(1-Math.exp(-depth[i]*.077)));for(let j=0;j<3;j++){let soft=lighting(x,y,d,j-1)*.76+.13*bounce+.11*falloff;rgba[i*4+1+j]=Math.round(255*soft)}}let tex=new T6.DataTexture(rgba,4096,384,T6.RGBAFormat);return tex.wrapS=T6.RepeatWrapping,tex.minFilter=T6.LinearMipmapLinearFilter,tex.magFilter=T6.LinearFilter,tex.generateMipmaps=!0,tex.needsUpdate=!0,tex}function skyUniforms(){return{cumulusMap:{value:cumulus()}}}var prairieSky=`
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
}`;import*as T7 from"../vendor.mjs?v=r13a";var TAU=Math.PI*2,vertex=`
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
}`,fragment=`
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
}`;function specimen(kind2,style=0){let points=[],parts2=[],index=[];function point(x,y,z,p,c){return points.push(x,y,z),parts2.push(p,c),points.length/3-1}function shoot(a,h,w,b){let c=Math.cos(a),s=Math.sin(a),P=(x,y,z,l)=>point(c*x-s*y,s*x+c*y,z,0,l),i=P(0,-w,-.19,.14);P(0,w,-.19,.27),P(.31*b,-.63*w,h*.57,.76),P(.31*b,.54*w,h*.57,.93),P(b,0,h,1.41),index.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4)}if(kind2==="grass")for(let i=0;i<5;i++)shoot(2.39*i,[.74,1,.55,.91,.65][i],.032+.005*(i%3),.18+.075*i);else if(kind2==="flower")shoot(0,1.017,.007,.073),shoot(1.8,.63,.029,.21),shoot(4.42,.47,.039,.33),florets(style,point,index);else{point(0,0,-.075,1,.69);for(let ring=0;ring<2;ring++)for(let j=0;j<14;j++){let a=j*TAU/14,x=.52*Math.cos(a),y=.38*Math.sin(a)*(.9+.61*x),z=.43*Math.abs(y)+.16*x+.14*x*x-.075*Math.exp(-19*y*y)*Math.max(x,0);point(x,y,z,ring?3:1,1.06+.31*x-.21*y);let k=j+1,l=(j+1)%14+1;ring?index.push(k,k+14,l,l,k+14,l+14):index.push(0,k,l)}}return{points:new T7.Float32BufferAttribute(points,3),parts:new T7.Float32BufferAttribute(parts2,2),index:new T7.Uint16BufferAttribute(index,1)}}function makeMeadow(scene,U){let group=new T7.Group;group.name="Comfort \xB7 salt meadow",group.visible=!1,scene.add(group);let uniforms={...U,weather:U.weather,edition:U.edition,sun:U.sun,season:{value:0},age:{value:0},run:{value:0}},chunks=[],seed2=16933,rand=()=>(seed2=seed2*16807%2147483647)/2147483647;for(let name of["grass","flower0","flower1","flower2","petal"]){let kind2=name.replace(/[0-9]/,""),air=kind2==="petal",flower=kind2==="flower",style=flower?+name.at(-1):-1,form=specimen(kind2,style),material=new T7.ShaderMaterial({vertexShader:weatherGLSL+prairieSky+vertex,fragmentShader:fragment,uniforms,side:T7.DoubleSide,transparent:air,depthWrite:!air,forceSinglePass:!0,defines:air?{AIR:1}:flower?{BLOSSOM:1}:{}});for(let base=144;base<672;base+=12){let roots=[],dyes=[],plant=(x,y,h,c)=>{roots.push(x,y,h,rand()*TAU),dyes.push(c,rand())};if(air)for(let j=0;j<53;j++){let side=rand()>.5?1:-1;plant(base+12*rand(),side*(1.36+rand()*4.82),.048+.092*rand()**2,rand())}else for(let side of[-1,1])for(let j=0;j<(flower?42:428);j++){let x=base+12*rand(),s=.39+(flower?11:8)*rand()**1.77,y=1.86+side*(4.13+s);if(Math.sin(x*.151+y*.88)+.62*Math.sin(y*2.3-x*.29)<-.49&&rand()<(flower?.79:.49))continue;let h=flower?style===1?.37+.166*rand():.35+.242*rand():.185+.209*rand(),pigment=rand()*.73+.27*(.5+.5*Math.sin(.21*x-1.38*y)),count=flower?style===1?6+rand()*10:style===2?4+rand()*7:4+rand()*8:5+rand()*4;for(let k=0;k<count;k++){let d=Math.max(.08,s+(rand()-.5)*(flower?.93:1.34));plant(x+(rand()-.5)*(flower?2.79:1.92),1.86+side*(4.13+d),h*(.72+.48*rand()),.85*pigment+.15*rand())}}let g=new T7.InstancedBufferGeometry;g.setAttribute("position",form.points),g.setAttribute("part",form.parts),g.setIndex(form.index),g.setAttribute("root",new T7.InstancedBufferAttribute(new Float32Array(roots),4)),g.setAttribute("dye",new T7.InstancedBufferAttribute(new Float32Array(dyes),2)),g.instanceCount=roots.length/4;let mesh=new T7.Mesh(g,material);mesh.name="Verge \xB7 "+kind2+" "+base,mesh.frustumCulled=!1,group.add(mesh),chunks.push({style,mesh,centre:base+6,radius:flower?38:air?26:24})}}return d=>{let s=U.green?.value??T7.MathUtils.smoothstep(d.t,30.6,33.5);if(group.visible=s>0,uniforms.season.value=s,uniforms.age.value=d.t-30.6,uniforms.run.value=d.x,!group.visible)return;let eye=U.eyeAt.value;for(let{mesh,centre,radius,style}of chunks){let dx=Math.max(0,Math.abs(centre-d.x-eye.x)-8);mesh.visible=(style<0||style===U.edition.value)&&dx*dx+eye.z*eye.z<radius*radius}}}function installTour(data2,create2,bytes2,gate2,end2){let view,ready,engine,previous=0,stamp=0,count=0,scale=1,cuts=data2.times.concat([{id:"canopy",start:513,end:gate2*25},{id:"focus",start:gate2*25,end:(gate2+3.81)*25},{id:"light",start:(gate2+3.81)*25,end:end2*25}],timeline.map(({id,start,end:until})=>({id,start:(end2+start)*25,end:(end2+until)*25})));async function prepare(){if(!ready){let canvas=document.createElement("canvas");view=document.createElement("div"),view.id="first-light",view.style.cssText="position:fixed;inset:0;z-index:1;pointer-events:none;background:#020306;display:none;place-items:center",canvas.style.cssText="position:relative;display:block;inset:auto;transform:none",view.append(canvas),document.body.append(view),ready=create2(canvas).then(r=>engine=r).catch(error=>{throw view.remove(),ready=null,error})}await ready}function audio(ctx,t,track,muted){let source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=track,source.connect(gain).connect(ctx.destination);let start=ctx.currentTime;gain.gain.setValueAtTime(0,start),gain.gain.linearRampToValueAtTime(muted?0:1,start+.018),source.start(start,t),source.onended=()=>{source.disconnect(),gain.disconnect()};let hold=at=>gain.gain.cancelAndHoldAtTime?gain.gain.cancelAndHoldAtTime(at):gain.gain.cancelScheduledValues(at),done=!1;return{time:()=>t+ctx.currentTime-start,mute(value){hold(ctx.currentTime),gain.gain.setTargetAtTime(value?0:1,ctx.currentTime,.01)},stop(){if(done)return;done=!0;let at=ctx.currentTime;hold(at),gain.gain.setTargetAtTime(0,at,.007),source.stop(at+.045)}}}function show(t,v,exportWidth,free){view.style.display!=="grid"&&(view.style.display="grid");let now=performance.now();if(t>=previous&&t-previous<.17&&now-stamp<1700){if(++count>=24){let interval=(now-stamp)/count;scale=interval>40?Math.max(.52,scale*.8):interval<22?Math.min(1,scale*1.12):scale,stamp=now,count=0}}else stamp=now,count=0;previous=t;let aspect=view.clientWidth/Math.max(1,view.clientHeight)||16/9,limit=Math.min(1440,innerWidth*Math.min(devicePixelRatio,1.5)),w=exportWidth||Math.round(Math.max(512,limit*scale)/32)*32,h=Math.round(w/aspect);return{...engine.render(t,2,w,h,0,free),version:v,width:w,height:h}}globalThis.firstLight={prepare,paint:hex=>engine.paint(hex),show,hide(){view&&(view.style.display="none")},audio,anchor:aspect=>engine.anchor(aspect),cuts,duration:end2+timeline.at(-1).end}}import*as T8 from"../vendor.mjs?v=r13a";var skyGLSL=`
${weatherGLSL}
${prairieSky}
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
`;function mountSky(scene,U){let sky=new T8.Mesh(new T8.SphereGeometry(760,48,32),new T8.ShaderMaterial({side:T8.BackSide,depthWrite:!1,uniforms:U,vertexShader:"varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*dir,1.);gl_Position.z=gl_Position.w;}",fragmentShader:skyGLSL+"varying vec3 dir; void main(){gl_FragColor=vec4(landscape(normalize(dir)),1.);}"}));sky.frustumCulled=!1,sky.renderOrder=85,scene.add(sky)}var vertexShader=`
attribute vec2 bakedAccess;
varying vec2 accessV,uvV;
varying vec3 N,P;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 P=wp.xyz;N=mat3(modelMatrix)*normal;
 accessV=bakedAccess;uvV=uv;
 gl_Position=projectionMatrix*viewMatrix*wp;
}`,fragmentShader=skyGLSL+`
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
}`,kind={Paint_Color:1,Windshield:2,SideGlass:3,RearGlass:3,RoofGlass:18,MirrorGlass:19,Day_Running:4,Running_R:4,Tail_Lamp:5,Rim:6,Crest:17,Lettering:7,Badge:7,HubMark:7,Rotor:8,Insert:6,Tire1Mtl:9,Cover:10,Optic:10,RedCover:11,Caliper:12,Head_Lamp:14,High_Beam:14,LampFin:15,Liner:16,Compartments:16,Diffuser:16};function bindCar(model,U){let all=new Map,skip=new Set(["Cabin","Seats","Dash"]),layers=[],veil=new T8.ShaderMaterial({defines:{PART:1,VEIL:1},vertexShader,fragmentShader,uniforms:{...U,tread:U.grains},transparent:!0,depthWrite:!1,side:T8.FrontSide});model.traverse(o=>{if(!o.isMesh||o.userData.inside||skip.has(o.material.name)||!o.geometry.attributes.bakedAccess)return;let name=o.material.name,k=kind[name]||0,glass=[2,3,18].includes(k);if(!all.has(k)){let transparent=glass||k===10||k===11,mat=new T8.ShaderMaterial({defines:{PART:k},vertexShader,fragmentShader,uniforms:{...U,tread:{value:o.material.map||U.grains.value}},transparent,depthWrite:!transparent,side:glass?T8.FrontSide:T8.DoubleSide,forceSinglePass:!0});mat.name=name,all.set(k,mat)}glass&&(o.renderOrder=6),(k===1||name==="Window_Satin")&&layers.push(o),o.material=all.get(k)});let ghosts=layers.map(o=>{let g=new T8.Mesh(o.geometry,veil);return o.add(g),g.renderOrder=7,g});return cut=>{for(let g of ghosts)g.visible=cut>.04}}var{sin,cos,abs}=Math;function smoothstep(a,b,x){let v=Math.min(1,Math.max(0,(x-a)/(b-a)));return v*v*(3-2*v)}function hill(x,y,e){let d=abs(y-1.86)-4.13,k=smoothstep(-92,2,y),u=x-304+e*18,crest=53+12*sin(.026*u-.6)+7*sin(.039*u),slope=(6.5+3.5*cos(.028*u-1.12)+1.67*sin(.058*u+.42))*smoothstep(6,crest+5,d)*(1-.92*smoothstep(crest,crest+49,d)),roll=(11+6.9*cos(.024*u+.019*y-1.4)+4.7*cos(.013*u-.037*y+1.5))*smoothstep(40,136,d),far=(15+8.8*sin(.01*u-.019*y+.6)+7*cos(.019*u+.024*y))*smoothstep(130,290,d),curl=(1.4*sin(.027*u-.075*y)+1.8*cos(.033*u+.061*y))*smoothstep(11,68,d),right=.24+.76*smoothstep(38,124,d);return(slope*(1-.22*sin(1.64*e))+roll+far+curl)*(y<0?right:1)*(.78+.22*k)+smoothstep(1,2,e)*smoothstep(77,260,d)*(28+8*sin(.013*x+.02*y)+10*cos(.032*x-.014*y)+1.07*cos(.119*x+.081*y))}var hillGLSL=`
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
}`,lightRig=[[.9,.39],[2.1,.52],[.607,.218]],plots=(points,kind2)=>points.map(([x,y,h],j)=>({x,y,h,kind:kind2,seed:1391+117*j})),windSites=plots([[307,73,6.7],[350,70,7.3],[229,231,26],[424,204,25],[503,83,17],[536,162,25],[566,272,31],[697,357,36],[478,-134,22],[608,-145,25],[747,-103,18],[801,65,21]],"wind");function treeSites(style){if(style===0)return plots([[336,67,9.2],[512,66,9.6],[645,-92,9.7]],"oak");if(style===1)return[];let groups=[];for(let[x,y,n,s,ht]of[[302,75,16,-.012,10.2],[444,63,10,.28,11.7],[535,67,16,-.12,12.9],[676,-47,9,-.17,10]])for(let j=0;j<n;j++){let f=j/(n-1);groups.push([x+3.08*j+.53*cos(j*1.7),y+s*3.08*j+sin(3.35*f)*3+.82*sin(j*2.4),ht*(.85+.19*sin(3.14159*f)+.056*sin(j*2+x))])}return[...plots(groups,"poplar"),...plots([[336,63,4.56],[560,55,5.34]],"house")]}import*as T9 from"../vendor.mjs?v=r13a";function carriageway(){let ys=[-720,-520,-393,-302,-236,-184,-160,-138,-119,-102,-88,-76,-66,-57,-49,-42,-36,-31,-27,-23];for(let i=-80;i<=80;i++)i>-9&&i<23||Math.abs(i)>43&&i%2||ys.push(i*.25);ys.push(23,27,31,36,42,49,57,66,76,88,102,119,138,160,184,236,302,393,520,720);let xs=[];for(let i=-192;i<=192;i++)xs.push(.5*i);xs.unshift(-720,-520,-384,-268,-207,-166,-135,-117,-105,-100,-98),xs.push(98,100,105,117,135,166,207,268,384,520,720);for(let[a,b,interval,table]of[[20,180,1.5,ys],[180,390,3.5,ys],[96,390,2,xs]])for(let j=a;j<=b;j+=interval)table.includes(j)||table.push(-j,j);for(let axis of[xs,ys]){axis.sort((a,b)=>a-b);for(let k=axis.length-1;k>0;k--)axis[k]===axis[k-1]&&axis.splice(k,1)}let n=xs.length,position=[],index=[];for(let j=0;j<ys.length;j++)for(let i=0;i<n;i++)if(position.push(xs[i],ys[j],-.002),i*j){let k=i+n*j;index.push(k-n-1,k-n,k,k-n-1,k,k-1)}let g=new T9.BufferGeometry;return g.setAttribute("position",new T9.Float32BufferAttribute(position,3)),g.setIndex(index),g}function asphalt(){let seed2=1069130004,data2=new Uint8Array(512*512*4);for(let i=0;i<data2.length;i++)seed2^=seed2<<13,seed2^=seed2>>>17,seed2^=seed2<<5,data2[i]=seed2>>>24;let tx=new T9.DataTexture(data2,512,512,T9.RGBAFormat);return tx.generateMipmaps=!0,tx.wrapS=tx.wrapT=T9.RepeatWrapping,tx.minFilter=T9.LinearMipmapLinearFilter,tx.magFilter=T9.LinearFilter,tx.needsUpdate=!0,tx}var vertexShader2=`
${hillGLSL+`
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
}`,pavement=`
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
${turf}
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
}`;function makeRoad(scene,U,skyGLSL2){let uniforms={...U,roadGrains:{value:asphalt()},roadCut:{value:0}},road=new T9.Mesh(carriageway(),new T9.ShaderMaterial({uniforms,vertexShader:vertexShader2,fragmentShader:skyGLSL2+`
`+pavement,side:T9.DoubleSide}));return road.name="Salt pan \xB7 flowers and damp asphalt",scene.add(road),d=>{uniforms.roadCut.value=d.cut||0}}import*as T10 from"../vendor.mjs?v=r13a";import{RoundedBoxGeometry}from"../vendor.mjs?v=r13a";import{BufferAttribute,BufferGeometry as BufferGeometry3,Float32BufferAttribute as Float32BufferAttribute4,InstancedBufferAttribute as InstancedBufferAttribute4,InterleavedBuffer,InterleavedBufferAttribute,TriangleFanDrawMode,TriangleStripDrawMode,TrianglesDrawMode,Vector3 as Vector32}from"../vendor.mjs?v=r13a";function mergeGeometries(geometries,useGroups=!1){let isIndexed=geometries[0].index!==null,attributesUsed=new Set(Object.keys(geometries[0].attributes)),morphAttributesUsed=new Set(Object.keys(geometries[0].morphAttributes)),attributes={},morphAttributes={},morphTargetsRelative=geometries[0].morphTargetsRelative,mergedGeometry=new BufferGeometry3,offset=0;for(let i=0;i<geometries.length;++i){let geometry=geometries[i],attributesCount=0;if(isIndexed!==(geometry.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let name in geometry.attributes){if(!attributesUsed.has(name))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+'. All geometries must have compatible attributes; make sure "'+name+'" attribute exists among all geometries, or in none of them.'),null;attributes[name]===void 0&&(attributes[name]=[]),attributes[name].push(geometry.attributes[name]),attributesCount++}if(attributesCount!==attributesUsed.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". Make sure all geometries have the same number of attributes."),null;if(morphTargetsRelative!==geometry.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let name in geometry.morphAttributes){if(!morphAttributesUsed.has(name))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+".  .morphAttributes must be consistent throughout all geometries."),null;morphAttributes[name]===void 0&&(morphAttributes[name]=[]),morphAttributes[name].push(geometry.morphAttributes[name])}if(useGroups){let count;if(isIndexed)count=geometry.index.count;else if(geometry.attributes.position!==void 0)count=geometry.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". The geometry must have either an index or a position attribute"),null;mergedGeometry.addGroup(offset,count,i),offset+=count}}if(isIndexed){let indexOffset=0,mergedIndex=[];for(let i=0;i<geometries.length;++i){let index=geometries[i].index;for(let j=0;j<index.count;++j)mergedIndex.push(index.getX(j)+indexOffset);indexOffset+=geometries[i].attributes.position.count}mergedGeometry.setIndex(mergedIndex)}for(let name in attributes){let mergedAttribute=mergeAttributes(attributes[name]);if(!mergedAttribute)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+name+" attribute."),null;mergedGeometry.setAttribute(name,mergedAttribute)}for(let name in morphAttributes){let numMorphTargets=morphAttributes[name][0].length;if(numMorphTargets===0)break;mergedGeometry.morphAttributes=mergedGeometry.morphAttributes||{},mergedGeometry.morphAttributes[name]=[];for(let i=0;i<numMorphTargets;++i){let morphAttributesToMerge=[];for(let j=0;j<morphAttributes[name].length;++j)morphAttributesToMerge.push(morphAttributes[name][j][i]);let mergedMorphAttribute=mergeAttributes(morphAttributesToMerge);if(!mergedMorphAttribute)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+name+" morphAttribute."),null;mergedGeometry.morphAttributes[name].push(mergedMorphAttribute)}}return mergedGeometry}function mergeAttributes(attributes){let TypedArray,itemSize,normalized,gpuType=-1,arrayLength=0;for(let i=0;i<attributes.length;++i){let attribute=attributes[i];if(TypedArray===void 0&&(TypedArray=attribute.array.constructor),TypedArray!==attribute.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(itemSize===void 0&&(itemSize=attribute.itemSize),itemSize!==attribute.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(normalized===void 0&&(normalized=attribute.normalized),normalized!==attribute.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(gpuType===-1&&(gpuType=attribute.gpuType),gpuType!==attribute.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;arrayLength+=attribute.count*itemSize}let array=new TypedArray(arrayLength),result=new BufferAttribute(array,itemSize,normalized),offset=0;for(let i=0;i<attributes.length;++i){let attribute=attributes[i];if(attribute.isInterleavedBufferAttribute){let tupleOffset=offset/itemSize;for(let j=0,l=attribute.count;j<l;j++)for(let c=0;c<itemSize;c++){let value=attribute.getComponent(j,c);result.setComponent(j+tupleOffset,c,value)}}else array.set(attribute.array,offset);offset+=attribute.count*itemSize}return gpuType!==void 0&&(result.gpuType=gpuType),result}var vert=`
attribute vec2 bakedAccess;
varying vec3 P,N;
varying float ao;
void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal);
  ao=bakedAccess.x;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`,frag=`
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
`;function displayTexture(){let canvas=document.createElement("canvas");canvas.width=640,canvas.height=380;let g=canvas.getContext("2d");g.fillStyle="#222b37",g.fillRect(0,0,640,380),g.fillStyle="#2f3942",g.fillRect(215,0,425,380);function line(points,tint,width){g.beginPath(),g.strokeStyle=tint,g.lineWidth=width;for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.stroke()}for(let j=-2;j<5;j++)line([212,48*j,358,41+48*j,523,158+48*j,648,192+48*j],"#47515d",3);for(let j=0;j<7;j++)line([230+80*j,0,340+80*j,130,135+80*j,380],"#424c59",4);line([438,363,492,238,433,135,517,0],"#69aad6",9),line([48,326,90,125],"#89939e",3),line([166,326,124,125],"#89939e",3),g.fillStyle="#c85052",g.beginPath(),g.roundRect(87,199,40,75,11),g.fill(),g.fillStyle="#101a22",g.fillRect(92,213,30,38),g.fillStyle="#11151b",g.fillRect(0,334,640,46);for(let j=0;j<9;j++)g.fillStyle=["#9caabc","#6f88a1","#86a5bc"][j%3],g.fillRect(85+j*57,350,18,13);let tex=new T10.CanvasTexture(canvas);return tex.colorSpace=T10.SRGBColorSpace,tex.anisotropy=4,tex}function makeInside(scene,model,U){let uniforms={cut:U.cut,sun:U.sun,variant:U.variant,tint:U.tint,track:U.track,led:U.led,sweep:U.sweep,nav:{value:displayTexture()},acoustic:{value:0},aim:{value:0}},materials=[];function surface(k){return materials[k]??=new T10.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{...uniforms,kind:{value:k}},side:T10.DoubleSide,toneMapped:!1})}model.traverse(o=>{if(!o.isMesh)return;let n=o.material.name,k=["Cabin","Seats","Dash"].indexOf(n);k<0||(o.geometry.attributes.bakedAccess||o.geometry.setAttribute("bakedAccess",new T10.Uint8BufferAttribute(new Uint8Array(o.geometry.attributes.position.count*2).fill(189),2,!0)),o.material=surface(k),o.material.name=n,o.userData.inside=!0)});let additional=new T10.Group;additional.name="Interior finish",scene.add(additional);let pieces=Array.from({length:8},()=>[]);function put(k,geo,x,y,z,ao){geo.translate(x,y,z),geo.deleteAttribute("uv"),geo.setAttribute("bakedAccess",new T10.Uint8BufferAttribute(new Uint8Array(geo.attributes.position.count*2).fill(ao),2,!0)),pieces[k].push(geo.index?geo.toNonIndexed():geo)}function box(k,w,d,h,r,x,y,z,ao=195){put(k,new RoundedBoxGeometry(w,d,h,2,r),x,y,z,ao)}box(3,2.18,1.47,.091,.042,-.235,0,.228,87),box(3,.175,1.421,.407,.049,.778,0,.487,112),box(3,.111,1.45,.554,.052,-1.26,0,.538,105);for(let s of[-1,1])box(3,2.03,.063,.565,.031,-.214,.736*s,.561,126),box(4,1.576,.021,.043,.01,-.288,.717*s,.817),box(5,.4,.004,.005,.002,-.021,.101*s,.61,161);box(4,.035,1.297,.061,.015,.671,0,.842),box(6,.115,.183,.012,.006,.116,0,.652,143);for(let y of[-.043,.043]){let bottom=new T10.CylinderGeometry(.038,.038,.003,40).rotateX(Math.PI/2);put(3,bottom,.116,y,.659,63),put(5,new T10.TorusGeometry(.038,.0019,6,44),.116,y,.661,133)}for(let s of[-1,1])box(7,2.075,.114,.064,.019,-.204,s*.766,.886,188),box(7,.163,.125,.069,.029,.821,s*.701,.883,186),box(7,.195,.139,.089,.034,-1.238,s*.678,.882,178);box(7,.139,1.44,.101,.038,.938,0,.862,170),box(7,.632,1.348,.088,.042,-1.58,0,.879,150),box(7,.152,1.182,.078,.037,-1.923,0,.846,126);let caps;for(let k=3;k<=7;k++){let combined=mergeGeometries(pieces[k]),object=new T10.Mesh(combined,surface(k));object.userData.inside=!0,k===7&&(caps=object),additional.add(object),pieces[k].forEach(g=>g.dispose())}return function(d){U.sweep.value=d.strip,uniforms.acoustic.value=d.w||0,uniforms.aim.value=d.focus||0,additional.visible=d.cut>.001,caps.position.z=-.34*(1-T10.MathUtils.smoothstep(d.cut,.67,.99)),caps.visible=d.cut>.67}}import*as T11 from"../vendor.mjs?v=r13a";var V=T11.Vector3,TAU2=Math.PI*2,clamp=t=>Math.min(1,Math.max(0,t));function smooth2(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}var common=`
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
`,waveVert=`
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
`,waveFrag=`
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
`,lensVert=`
varying vec2 p; varying vec3 sight;
void main(){
  p=position.xy/.066;
  vec3 pos=center+vec3(position.xy,.009);
  sight=normalize(cameraPosition-pos);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}
`,lensFrag=`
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
`,dustVert=`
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
`,dustFrag=`
varying float power;
void main(){
 vec2 p=2.*gl_PointCoord-1.;
 float a=power*strength*exp(-dot(p,p)*3.92);
 gl_FragColor=vec4(energy*a*1.28,a*.92);
}
`;function trace(){let curves=[[[-1.04,.623,.89],[-.91,.673,.859],[-.66,.689,.845],[-.432,.7,.867]],[[-.426,.701,.867],[-.23,.711,.855],[.06,.709,.847],[.27,.699,.855],[.46,.688,.871]],[[.46,.688,.871],[.594,.625,.88],[.623,.26,.889],[.623,0,.89],[.623,-.26,.889],[.594,-.625,.88],[.46,-.688,.871]]],mirror=pts=>pts.map(([x,y,z])=>[x,-y,z]).reverse();curves.push(mirror(curves[1]),mirror(curves[0]));let xyz=[],dirs=[],uv=[],idx=[],cumulative=0,previous=null;for(let pts of curves){let path=new T11.CatmullRomCurve3(pts.map(([x,y,z])=>new V(x*.995,y*.976,z+.005))),count=Math.ceil(path.getLength()/.016);for(let i=0;i<=count;i++){let p=path.getPointAt(i/count),dir=path.getTangentAt(i/count);cumulative+=previous?previous.distanceTo(p):0,previous=p;let j=xyz.length/3;for(let side of[-1,1])xyz.push(...p.toArray()),dirs.push(...dir.toArray()),uv.push(cumulative,side);i&&idx.push(j-2,j-1,j,j-1,j+1,j)}}for(let i=0;i<uv.length;i+=2)uv[i]/=cumulative;let g=new T11.BufferGeometry;return g.setAttribute("position",new T11.Float32BufferAttribute(xyz,3)),g.setAttribute("direction",new T11.Float32BufferAttribute(dirs,3)),g.setAttribute("uv",new T11.Float32BufferAttribute(uv,2)),g.setIndex(idx),g}var stripVert=`
attribute vec3 direction;
varying vec2 path;
void main(){
 vec3 side=normalize(cross(direction,cameraPosition-position));
 vec3 p=position+.068*uv.y*side;
 path=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`,stripFrag=`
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
`;function makeSound(scene,U){let u={style:{value:0},cue:{value:0},strength:{value:0},lead:{value:0},fade:{value:0},center:{value:new V},energy:{value:new T11.Color},tint:U.tint},stage=new T11.Group;stage.name="Focus and surround",scene.add(stage);function show(geometry,vs,fs,order2,isPoints=!1){let mat=new T11.ShaderMaterial({uniforms:u,vertexShader:common+vs,fragmentShader:`#define SCREEN
`+common+fs,depthTest:!0,depthWrite:!1,transparent:!0,side:T11.DoubleSide,forceSinglePass:!0,blending:T11.CustomBlending,blendSrc:T11.OneFactor,blendDst:T11.OneMinusSrcAlphaFactor,blendEquation:T11.AddEquation,toneMapped:!1}),obj=isPoints?new T11.Points(geometry,mat):new T11.Mesh(geometry,mat);return obj.renderOrder=order2,obj.frustumCulled=!1,stage.add(obj),obj}let wave=show(new T11.PlaneGeometry(1.42,1.43,52,52),waveVert,waveFrag,31),lens=show(new T11.PlaneGeometry(.318,.318),lensVert,lensFrag,33),path=show(trace(),stripVert,stripFrag,30),points=new T11.BufferGeometry,seeds=[],state=428,rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;for(let i=0;i<3900;i++)seeds.push(rand()*TAU2,(rand()-.5)*.09+Math.floor(rand()*3),rand()*2-1);points.setAttribute("position",new T11.Float32BufferAttribute(seeds,3));let dust2=show(points,dustVert,dustFrag,32,!0),hues=[[1.66,.704,.244],[.18,1.14,1.62],[1.43,.195,.494]];return function(d){let w=clamp(d.w),v=d.v;u.style.value=v,u.cue.value=d.r,u.strength.value=w,u.center.value.set(-.184+.202*d.focus,.368*d.focus,1.077+.035*d.focus),u.energy.value.fromArray(hues[v]),u.lead.value=d.strip,u.fade.value=d.dim*smooth2(0,.042,d.strip),path.visible=u.fade.value>.001,lens.visible=wave.visible=w>.001,dust2.visible=v===2&&wave.visible,stage.visible=path.visible||lens.visible}}import*as T12 from"../vendor.mjs?v=r13a";function drift(scene,U){let seed2=711,next=()=>(seed2=seed2*16807%2147483647)/2147483647,data2=[],phase=[];for(let j=0;j<62;j++){let a=next();data2.push(1.2+8.8*next(),-1.9+next()*5.8,.57+1.7*next(),.055+.09*a),phase.push(next(),next(),next(),next())}let g=new T12.InstancedBufferGeometry,disk=new T12.PlaneGeometry(1,1);g.index=disk.index,g.setAttribute("position",disk.getAttribute("position")),g.instanceCount=phase.length/4,g.setAttribute("place",new T12.InstancedBufferAttribute(new Float32Array(data2),4)),g.setAttribute("phase",new T12.InstancedBufferAttribute(new Float32Array(phase),4));let m=new T12.ShaderMaterial({transparent:!0,depthWrite:!1,side:T12.DoubleSide,forceSinglePass:!0,uniforms:{seconds:U.seconds,viewCode:U.edition},vertexShader:`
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
 }`}),mesh=new T12.Mesh(g,m);return mesh.frustumCulled=!1,mesh.renderOrder=55,scene.add(mesh),d=>{mesh.visible=!!d.action&&["tail","flank",5017].includes(d.action.src)}}import*as T13 from"../vendor.mjs?v=r13a";function makeShadows(){let paper=document.createElement("canvas");paper.width=2048,paper.height=1024;let ctx=paper.getContext("2d");ctx.fillStyle="black",ctx.fillRect(0,0,2048,1024),ctx.setTransform(3,0,0,3,-550,385),ctx.globalCompositeOperation="lighten";for(let[style,[az,alt]]of lightRig.entries()){let tint=["#ed0000","#00e000","#0000ef"][style],[dx,dy]=[-Math.cos(az),-Math.sin(az)],sun=Math.tan(alt),dot=(x,y,r,len,a,core=.53)=>{ctx.save(),ctx.translate(x,y),ctx.rotate(az),ctx.scale(Math.max(len,.18),Math.max(r,.18));let brush=ctx.createRadialGradient(0,0,core,0,0,1.07);brush.addColorStop(0,tint),brush.addColorStop(1,"black"),ctx.globalAlpha=a,ctx.fillStyle=brush,ctx.fillRect(-1.1,-1.1,2.2,2.2),ctx.restore()};for(let{x,y,h,kind:kind2,seed:seed2}of style===1?windSites:treeSites(style)){let base=hill(x,y,style),oak=kind2==="oak",house=kind2==="house",wind=kind2==="wind";dot(x,y,h*(house?.88:oak?.27:.093),h*(house?.9:oak?.29:.094),.86);for(let s=0;s<166;s+=.42){let X=x+dx*s,Y=y+dy*s,t=(hill(X,Y,style)-base+s*sun)/h;if(t<-.11||t>1)continue;let body=oak?.045:wind?.021:.019,size=house?.64:wind?body:Math.max(body,(oak?.51:.156)*Math.sqrt(Math.max(0,1-((t-.717)/.284)**2)));if(kind2==="poplar"){let f=Math.min(1,s/(4.6*h)),leaf=t>.43,noise=Math.sin(seed2+s*.67)+.53*Math.sin(2.47*s-seed2),off=.21*noise+.25*Math.cos(seed2*1.3+s*.23),blur=.015*s+.013*h,radius=h*size*(.91+.13*noise+.11*Math.cos(seed2));leaf&&dot(X,Y,1.62*radius+blur,1.12*radius+blur,.24*(1-.5*f),.06),dot(X-dy*off,Y+dx*off,radius+blur,Math.max(.54,radius*.79),leaf?(.64+.093*noise+.09*Math.sin(seed2))*(1-.36*f):.39*(1-.73*f),.14);continue}dot(X,Y,h*size*(.94+.071*Math.cos(seed2+s*2.32)),Math.max(.53,h*size*.6),wind?.44:.84)}}}let tex=new T13.CanvasTexture(paper);return tex.flipY=!1,tex.minFilter=T13.LinearMipmapLinearFilter,{castMap:{value:tex}}}import*as T14 from"../vendor.mjs?v=r13a";var V2=(x,y,z)=>new T14.Vector3(x,y,z),up=V2(0,0,1),tau=Math.PI*2;function stream(seed2){let state=Math.imul(Math.floor(seed2*65537),2654435761)>>>0||1;return()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296}function sprayMap(){let r=stream(782),canvas=document.createElement("canvas");canvas.width=canvas.height=128;let c=canvas.getContext("2d");for(let j=0;j<9;j++){let theta=j*2.4,a=64+31*Math.cos(theta)*r(),b=64+36*Math.sin(theta)*r();for(let i=0;i<27;i++){let angle=tau*r(),radius=Math.sqrt(r())*26,light=Math.floor(85+r()*168);c.fillStyle="rgb("+light+","+light+","+light+")",c.beginPath(),c.ellipse(a+radius*Math.cos(angle),b+radius*Math.sin(angle),2+r()*2.5,3+r()*4,theta+r()*2,0,tau),c.fill()}}let map=new T14.CanvasTexture(canvas);return map.premultiplyAlpha=!0,map}function buildStand(style,U,map){let group=new T14.Group,wood=[],bark=[],leaves=[],leafLight=[],corner=[],indices=[],golden=style===2;function tri(a,b,c,color){let n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(let v of[a,b,c])wood.push(v.x,v.y,v.z),bark.push(...color,n.x,n.y,n.z)}function quad(a,b,c,d,col){tri(a,b,c,col),tri(c,d,a,col)}function limb(a,b,ra,rb,sides=4){let axis=b.clone().sub(a).normalize(),ex=V2(0,1,0).cross(axis).normalize(),ey=axis.clone().cross(ex),col=golden?[.059,.047,.029]:[.048,.032,.018],p=a.clone().addScaledVector(ex,ra),q=b.clone().addScaledVector(ex,rb);for(let j=1;j<=sides;j++){let ang=tau*j/sides,dir=ex.clone().multiplyScalar(Math.cos(ang)).addScaledVector(ey,Math.sin(ang)),u=a.clone().addScaledVector(dir,ra),v=b.clone().addScaledVector(dir,rb);quad(p,u,v,q,col),p=u,q=v}}function tree({x,y,h,seed:seed2}){let r=stream(seed2),base=hill(x,y,style),radius=(golden?.172:.559)*(.8+.37*r()),lean=(r()-.5)*(golden?.066:.14),pt=(ang,dist,z)=>V2(x+h*(Math.cos(ang)*dist+lean*z),y+h*Math.sin(ang)*dist,base+h*z),crownTint=.79+.36*r();function bud(tip,angle){let density=golden?6:8;for(let j=0;j<density;j++){let phi=r()*tau,tilt=r()*2-1,rad2=Math.sqrt(1-tilt*tilt),d=V2(rad2*Math.cos(phi),rad2*Math.sin(phi),tilt),center=tip.clone().addScaledVector(d,h*(golden?.045:.096)*r()),z=(center.z-base)/h,face=d.multiplyScalar(.56).add(V2(.44*Math.cos(angle),.44*Math.sin(angle),1.7*(z-.61))).normalize(),size=h*(golden?.104:.137)*(.56+.65*r()),rot=r()*tau,s=Math.sin(rot)*size,c=Math.cos(rot)*size,tint=(.72+.56*r())*crownTint,k=leaves.length/3;for(let[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])leaves.push(center.x,center.y,center.z),corner.push(.5*(c*a-s*b),.5*(s*a+c*b),(a+1)*.5,(b+1)*.5),leafLight.push(face.x,face.y,z,tint);indices.push(k,k+1,k+2,k,k+2,k+3)}}if(golden){let p=pt(0,0,-.09);for(let j=0;j<7;j++){let q=pt(r()*tau,.003,(j+1)*.133);limb(p,q,h*(.011-.00145*j),h*(.00955-.00145*j),6),p=q}let lowest=.125+.123*r();for(let j=0;j<29;j++){let t=j/29,angle=2.4*j+r()*.64,z=lowest+t*(.853-lowest),spread=radius*(.55+.52*r())*Math.sqrt(1-t*t)*(.63+.37*Math.min(1,t*4)),node=pt(angle,spread*.51,z+.09);limb(pt(angle,0,z),node,h*.0034,h*.0018);for(let k=-1;k<=1;k++){let a=angle+.52*k,tip=pt(a,spread*(.72+.33*r()),z+.115+.08*r()*(1-t));limb(node,tip,h*.0018,h*6e-4,3),(t>.2||r()<.27+t*2)&&bud(tip,a),k===0&&t>.31&&bud(node,a)}}}else{let fork=pt(0,.012,.202),bend=pt(2,.014,.106),heart=pt(2,.028,.358);limb(pt(0,0,-.078),bend,.051*h,.033*h,9),limb(bend,fork,.033*h,.03*h,9),limb(fork,heart,.025*h,.015*h,7);for(let i=0;i<5;i++)limb(pt(2*i,.072,-.028),bend,.015*h,.021*h);for(let j=0;j<11;j++){let angle=2.4*j+r()*.32,t=j/11,spread=radius*(.79+.25*r())*Math.sqrt(1-t*t),z=.393+t*.45+.052*r(),source=fork.clone().lerp(heart,t*.96),a=pt(angle+.34*r(),.33*spread,.245+(z-.245)*(.29+.29*r())),b=pt(angle+.14,.61*spread,z-.06),elbow=a.clone().lerp(b,.41).add(pt(angle+.62,.027,-.017).sub(V2(x,y,base)));limb(source,a,.015*h,.011*h,5),limb(a,elbow,.011*h,.008*h),limb(elbow,b,.008*h,.006*h);for(let k=-2;k<=2;k++){let phi=angle+.246*k,reach=spread*(.61+.53*r()),mid=pt(phi,reach*.86,z+r()*.082),joint=elbow.clone().lerp(b,r()),split=joint.clone().lerp(mid,.43);split.z+=h*(r()-.5)*.095,limb(joint,split,.0052*h,.0032*h,3),limb(split,mid,.0032*h,.0022*h,3);for(let m=-1;m<=1;m++){let tip=pt(phi+m*.125,reach*(.9+.21*r()),z+.052+.105*r());limb(mid,tip,.0023*h,9e-4*h,3),bud(tip,phi)}}}}}function cottage({x,y,h}){let z=hill(x,y,style),yaw=-.52,c=Math.cos(yaw),s=Math.sin(yaw),at=(a,b,f)=>V2(x+h*(c*a-s*b),y+h*(s*a+c*b),z+h*f),milk=[.51,.593,.658],lime=[1.19,1.014,.774],slate=[.09,.163,.246],iron=[.009,.018,.033],frame=[.156,.165,.16],r=stream(x+y),porcelain=[1.33,1.24,.98];function plaster(p,half,hue){let start=bark.length,levels=[-.52,-.18,-.06,.023,.082,.159,.32,.48,.555,.61];for(let j=0;j<12;j++){let l=(j/6-1)*half,b=l+half/6;for(let i=1;i<levels.length;i++){let u=levels[i-1],v=levels[i];quad(p(l,u),p(l,v),p(b,v),p(b,u),hue)}}for(let i=start;i<bark.length;i+=6){let pos=i/2,wx=wood[pos],wy=wood[pos+1],wz=wood[pos+2],level=(wz-hill(wx,wy,style))/h,damp=Math.exp(-Math.max(0,level)*(.8+.26*Math.sin(wx*5+wy*8))*15),eave=half<.5?1:1-.62*Math.max(0,((wz-z)/h-.472)/.138)**2;bark[i]*=(1-damp*.72)*eave,bark[i+1]*=(1-damp*.821)*eave,bark[i+2]*=(1-damp*.927)*eave}}function box(a,b,w,d,lo,hi,col){let p=(u,v,t)=>at(a+u*w,b+v*d,t);for(let q of[-1,1])quad(p(-q,q,lo),p(-q,q,hi),p(q,q,hi),p(q,q,lo),col),quad(p(q,q,lo),p(q,q,hi),p(q,-q,hi),p(q,-q,lo),col);quad(p(-1,-1,hi),p(1,-1,hi),p(1,1,hi),p(-1,1,hi),col)}box(.166,.314,.056,.064,.796,1.125,[.61,.48,.34]),box(.166,.314,.073,.08,1.085,1.133,iron),box(0,0,.019,.795,1.002,1.032,slate);for(let side of[-1,1]){let front=(a,b)=>at(side*a,.71*side,b),wall=(a,b)=>at(-.47*side,a*side,b),panel=(p,l,r2,bt,tp,col)=>quad(p(l,bt),p(l,tp),p(r2,tp),p(r2,bt),col);plaster(front,.47,milk),tri(front(.47,.61),front(-.47,.61),front(0,1),milk),plaster(wall,.71,lime);let rect=(isFront,center,width,bottom,top)=>{let inset=offset=>(a,b)=>isFront?at(side*a,side*(.71+offset),b):at(-side*(.47+offset),a*side,b);if(panel(inset(.006),center-width-.024,center+width+.024,bottom-.023,top+.023,frame),panel(inset(.013),center-width,center+width,bottom,top,iron),bottom>0){panel(inset(.022),center-.011,center+.011,bottom,top,porcelain);let rail=bottom+(top-bottom)*.62;panel(inset(.021),center-width,center+width,rail-.01,rail+.01,porcelain),panel(inset(.025),center-width-.036,center+width+.036,bottom-.025,bottom+.003,porcelain)}else panel(inset(.018),center-width+.016,center+width-.016,bottom,.291,[.088,.074,.056]),panel(inset(.02),center-width,center+width,.285,.305,frame),box(0,side*.768,.16,.07,.405,.438,slate)};rect(!0,0,.088,.61,.81),rect(!0,0,.115,-.3,.39);for(let a of[-.4,.03,.46])rect(!1,a,.089,.2,.443);let e=side*.532;quad(at(e,-side*.78,.571),at(e,side*.78,.571),at(0,side*.78,1.018),at(0,-side*.78,1.018),slate),quad(at(e,-.78,.571),at(e,.78,.571),at(e,.78,.52),at(e,-.78,.52),iron);for(let b of[-.78,.78])quad(at(e,b,.571),at(0,b,1.018),at(0,b,.97),at(e,b,.52),iron);for(let a of[-.39,.42,.64]){let center=at(a,side*(Math.abs(a)>.5?.42:.79),0),radius=h*(.094+.082*r());for(let j=0;j<22;j++){let phi=r()*tau,sz=radius*(.64+.53*r()),k=leaves.length/3,wx=center.x+radius*(r()-.5)*1.55,wy=center.y+radius*(r()-.5),t=r(),wz=hill(wx,wy,style)+radius*t*.92;for(let[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])leaves.push(wx,wy,wz),corner.push((Math.cos(phi)*u-Math.sin(phi)*v)*sz*.5,(Math.sin(phi)*u+Math.cos(phi)*v)*sz*.5,(u+1)*.5,(v+1)*.5),leafLight.push(Math.cos(phi)*.39,Math.sin(phi)*.39,.19+t*.444,.38+t*.31);indices.push(k,k+1,k+2,k,k+2,k+3)}}}}for(let site of treeSites(style))site.kind==="house"?cottage(site):tree(site);let solid=new T14.BufferGeometry,canopy=new T14.BufferGeometry;solid.setAttribute("position",new T14.Float32BufferAttribute(wood,3));let details=new T14.InterleavedBuffer(new Float32Array(bark),6);solid.setAttribute("diffuseTone",new T14.InterleavedBufferAttribute(details,3,0)),solid.setAttribute("normal",new T14.InterleavedBufferAttribute(details,3,3)),canopy.setAttribute("position",new T14.Float32BufferAttribute(leaves,3)),canopy.setAttribute("corner",new T14.Float32BufferAttribute(corner,4)),canopy.setAttribute("leafLight",new T14.Float32BufferAttribute(leafLight,4)),canopy.setIndex(indices);let uniforms={seconds:U.seconds,sun:U.sun,green:U.green,leafMap:{value:map}},common2=`
   varying vec3 tint;
   uniform vec3 sun;
   vec3 haze(vec3 col,float d){
     return mix(col,vec3(.42,.56,.71),.64*(1.-exp(-.00134*max(d-26.,0.))));
   }`,fade=`
   uniform float green;
   varying vec3 tint;
   void fadeIn(){
     if(green<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))>green)discard;
   }`;return group.add(new T14.Mesh(solid,new T14.ShaderMaterial({side:T14.DoubleSide,uniforms,vertexShader:common2+`
     attribute vec3 diffuseTone;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       vec3 ambient=vec3(.32,.45,.60)*(.74+.36*abs(normal.z));
       vec3 direct=vec3(1.05,.875,.58)*max(dot(normal,sun),0.);
       tint=haze(diffuseTone*(ambient+direct),length(p.xyz));
       gl_Position=projectionMatrix*p;
     }`,fragmentShader:fade+"void main(){fadeIn();gl_FragColor=vec4(tint,1.);}"}))),group.add(new T14.Mesh(canopy,new T14.ShaderMaterial({uniforms,alphaToCoverage:!0,vertexShader:common2+`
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
       vec3 dim=${golden?"vec3(.036,.074,.012)":"vec3(.006,.044,.024)"};
       vec3 mid=${golden?"vec3(.29,.315,.012)":"vec3(.043,.132,.016)"};
       vec3 bright=${golden?"vec3(1.17,.92,.055)":"vec3(.28,.451,.052)"};
       vec3 col=mix(dim,mid,smoothstep(.16,.66,light));
       col=mix(col,bright,smoothstep(.53,1.,light));
       tint=haze(col*leafLight.w*(1.+.18*transmission),length(p.xyz));
       gl_Position=projectionMatrix*p;
     }`,fragmentShader:fade+`
     varying vec2 st;
     uniform sampler2D leafMap;
     void main(){
       vec4 spray=texture2D(leafMap,st);
       if(spray.a<.225)discard;
       fadeIn();
       gl_FragColor=vec4(tint*(.36+.95*spray.r/spray.a),smoothstep(.225,.62,spray.a));
     }`}))),group}function makeTrees(scene,U){let map=sprayMap(),stands=[buildStand(0,U,map),null,buildStand(2,U,map)];for(let stand of stands)stand&&(stand.visible=!1,scene.add(stand));return()=>{for(let style of[0,2]){let stand=stands[style];stand.visible=U.green.value>.001&&U.edition.value===style,stand.visible&&(stand.position.x=-U.track.value)}}}import*as T15 from"../vendor.mjs?v=r13a";var tau2=2*Math.PI,shaft=-.054;function turbineGeometry(){let vertices=[],normals=[],drive=[],indices=[];function skin(steps,rings,origin,turning=0,tone=1){let first=vertices.length/3;for(let i=0;i<=steps;i++)for(let j=0;j<rings;j++){let u=j*tau2/rings,v=origin(i,u),d=origin(i,u+.001).sub(origin(i,u-.001)),t=origin(Math.min(i+1,steps),u).sub(origin(Math.max(i-1,0),u)),n=d.cross(t).normalize();if(vertices.push(v.x,v.y,v.z),normals.push(n.x,n.y,n.z),drive.push(turning,tone),i===steps)continue;let a=first+i*rings+j,b=first+i*rings+(j+1)%rings;indices.push(a,b,a+rings,b,b+rings,a+rings)}}function tower(profile,tone){skin(profile.length-1,16,(i,a)=>{let[z,r]=profile[i];return new T15.Vector3(Math.cos(a)*r,Math.sin(a)*r,z)},0,tone)}tower([[-.11,.029],[.04,.028],[.955,.0155],[.991,.0155]],.94),tower([[.942,.0164],[.956,.0164]],.55);let hull=[[-.038,.015],[-.035,.022],[-.025,.026],[.042,.025],[.063,.021],[.067,.017],[.068,.001]];function bevel(x){return Math.sign(x)*Math.pow(Math.abs(x),.55)}skin(hull.length-1,16,(i,a)=>{let[y,size]=hull[i];return new T15.Vector3(size*.85*bevel(Math.cos(a)),y,1-size*bevel(Math.sin(a)))});let spinner=[[-.083,4e-4],[-.08,.01],[-.072,.017],[-.062,.021],[shaft,.022],[-.042,.021],[-.038,.018]];skin(spinner.length-1,16,(i,a)=>{let[y,r]=spinner[i];return new T15.Vector3(Math.cos(a)*r,y,1-Math.sin(a)*r)},1);let foil=[[.013,.018,.018,.56,0,0],[.044,.019,.017,.52,0,0],[.073,.026,.014,.43,.002,8e-4],[.108,.043,.011,.35,.007,.002],[.152,.048,.009,.26,.009,.003],[.223,.039,.007,.19,.007,.004],[.301,.031,.006,.135,.006,.006],[.39,.023,.004,.086,.006,.009],[.495,.014,.003,.052,.01,.017],[.533,.008,.0018,.032,.014,.022],[.54,.0018,5e-4,.032,.017,.024]];for(let k=0;k<3;k++){let theta=k*tau2/3,c=Math.cos(theta),s=Math.sin(theta);skin(foil.length-1,10,(i,a)=>{let[r,w,h,t,offset,bend]=foil[i],u=.63*w*Math.cos(a),v=.5*h*Math.sin(a)*(1-.58*Math.cos(a)),x=u*Math.cos(t)-v*Math.sin(t)+offset;return new T15.Vector3(x*c-r*s,shaft-bend+v*Math.cos(t)+u*Math.sin(t),1+x*s+r*c)},1)}let geo=new T15.InstancedBufferGeometry;geo.setIndex(indices),geo.setAttribute("position",new T15.Float32BufferAttribute(vertices,3)),geo.setAttribute("normal",new T15.Float32BufferAttribute(normals,3)),geo.setAttribute("drive",new T15.Float32BufferAttribute(drive,2));let sites=[],rotors=[];for(let{x,y,h,seed:seed2}of windSites){sites.push(x,y,hill(x,y,1),h);let yaw=-.56+.065*Math.sin(seed2*.21);rotors.push(Math.cos(yaw),Math.sin(yaw),tau2*Math.sin(seed2*2.4),.87+.074*Math.cos(seed2))}return geo.instanceCount=windSites.length,geo.setAttribute("site",new T15.InstancedBufferAttribute(new Float32Array(sites),4)),geo.setAttribute("rotor",new T15.InstancedBufferAttribute(new Float32Array(rotors),4)),geo}function makeTurbines(scene,U){let material=new T15.ShaderMaterial({uniforms:{seconds:U.seconds,green:U.green,sun:U.sun},vertexShader:`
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
     }`}),towers=new T15.Mesh(turbineGeometry(),material);return towers.frustumCulled=!1,towers.visible=!1,scene.add(towers),()=>{towers.visible=U.green.value>.001&&U.edition.value===1,towers.visible&&(towers.position.x=-U.track.value)}}var shared=await vehicleAssets(),data={times:[{id:"04",start:0,end:48,frames:48},{id:"05",start:48,end:59,frames:11},{id:"09",start:59,end:73,frames:14},{id:"10",start:73,end:113,frames:40},{id:"11",start:113,end:145,frames:32},{id:"12",start:145,end:147,frames:2},{id:"15",start:147,end:177,frames:30},{id:"16",start:177,end:192,frames:15},{id:"19",start:192,end:234,frames:42},{id:"20",start:234,end:288,frames:54},{id:"30",start:288,end:320,frames:32},{id:"31",start:320,end:333,frames:13},{id:"35",start:333,end:364,frames:31},{id:"36",start:364,end:377,frames:13},{id:"38",start:377,end:422,frames:45},{id:"39",start:422,end:429,frames:7},{id:"41",start:429,end:451,frames:22},{id:"43",start:451,end:463,frames:12},{id:"44",start:463,end:497,frames:34},{id:"45",start:497,end:513,frames:16}],tracks:{10:[{f:0,rwx:.7,rwy:.0833,rimRight:.8156,rimBottom:.6944,q:"medium"},{f:1,rwx:.6625,rwy:.0944,rimRight:.7937,rimBottom:.7,q:"medium"},{f:2,rwx:.625,rwy:.1056,rimRight:.7781,rimBottom:.7111,q:"medium"},{f:3,rwx:.5844,rwy:.1111,rimRight:.7594,rimBottom:.7333,q:"medium"},{f:4,rwx:.5437,rwy:.1222,rimRight:.7188,rimBottom:.7722,q:"medium"},{f:5,rwx:.5094,rwy:.1278,rimRight:.7031,rimBottom:.8111,q:"medium"},{f:6,rwx:.5,rwy:.1333,rimRight:.6937,rimBottom:.8167,q:"medium"},{f:7,rwx:.4875,rwy:.1333,rimRight:.6844,rimBottom:.8278,q:"medium"},{f:8,rwx:.4781,rwy:.1333,rimRight:.675,rimBottom:.8333,q:"medium"},{f:9,rwx:.4688,rwy:.1333,rimRight:.6656,rimBottom:.8389,q:"medium"},{f:10,rwx:.4594,rwy:.1333,rimRight:.6563,rimBottom:.8444,q:"medium"},{f:11,rwx:.4531,rwy:.1278,rimRight:.65,rimBottom:.8444,q:"medium"},{f:12,rwx:.4469,rwy:.1278,rimRight:.6469,rimBottom:.85,q:"medium"},{f:13,rwx:.4406,rwy:.1278,rimRight:.6438,rimBottom:.8556,q:"medium"},{f:14,rwx:.4344,rwy:.1278,rimRight:.6438,rimBottom:.8611,q:"medium"},{f:15,rwx:.4313,rwy:.1222,rimRight:.6406,rimBottom:.8667,q:"medium"},{f:16,rwx:.425,rwy:.1222,rimRight:.6375,rimBottom:.8722,q:"medium"},{f:17,rwx:.4188,rwy:.1222,rimRight:.6344,rimBottom:.8722,q:"medium"},{f:18,rwx:.4156,rwy:.1222,rimRight:.6312,rimBottom:.8778,q:"medium"},{f:19,rwx:.4094,rwy:.1167,rimRight:.6281,rimBottom:.8778,q:"medium"},{f:20,rwx:.4063,rwy:.1111,rimRight:.625,rimBottom:.8833,q:"medium"},{f:21,rwx:.4,rwy:.1111,rimRight:.6219,rimBottom:.8889,q:"medium"},{f:22,rwx:.3937,rwy:.1111,rimRight:.6188,rimBottom:.8889,q:"medium"},{f:23,rwx:.3875,rwy:.1056,rimRight:.6156,rimBottom:.8944,q:"medium"},{f:24,rwx:.3812,rwy:.1056,rimRight:.6125,rimBottom:.8944,q:"medium"},{f:25,rwx:.375,rwy:.1056,rimRight:.6094,rimBottom:.9,q:"medium"},{f:26,rwx:.3688,rwy:.1056,rimRight:.6062,rimBottom:.9,q:"medium"},{f:27,rwx:.3625,rwy:.1,rimRight:.6031,rimBottom:.9056,q:"medium"},{f:28,rwx:.3563,rwy:.1,rimRight:.6,rimBottom:.9056,q:"medium"},{f:29,rwx:.35,rwy:.1,rimRight:.6,rimBottom:.9056,q:"medium"},{f:30,rwx:.3438,rwy:.1,rimRight:.5969,rimBottom:.9111,q:"medium"},{f:31,rwx:.3375,rwy:.1,rimRight:.5969,rimBottom:.9111,q:"medium"},{f:32,rwx:.3312,rwy:.1,rimRight:.5938,rimBottom:.9111,q:"medium"},{f:33,rwx:.325,rwy:.0944,rimRight:.5906,rimBottom:.9111,q:"medium"},{f:34,rwx:.3187,rwy:.0944,rimRight:.5875,rimBottom:.9167,q:"medium"},{f:35,rwx:.3125,rwy:.0944,rimRight:.5844,rimBottom:.9167,q:"medium"},{f:36,rwx:.3063,rwy:.0889,rimRight:.5813,rimBottom:.9167,q:"medium"},{f:37,rwx:.3,rwy:.0889,rimRight:.5781,rimBottom:.9167,q:"medium"},{f:38,rwx:.2938,rwy:.0889,rimRight:.575,rimBottom:.9167,q:"medium"},{f:39,rwx:.2875,rwy:.0889,rimRight:.5719,rimBottom:.9167,q:"medium"}],11:[{f:0,rimRight:.1625,rimBottom:.8667,q:"high"},{f:1,rimRight:.1594,rimBottom:.8667,q:"high"},{f:2,rimRight:.1594,rimBottom:.8667,q:"high"},{f:3,rimRight:.1563,rimBottom:.8667,q:"high"},{f:4,rimRight:.1563,rimBottom:.8667,q:"high"},{f:5,rimRight:.1531,rimBottom:.8611,q:"high"},{f:6,rimRight:.15,rimBottom:.8611,q:"high"},{f:7,rimRight:.1469,rimBottom:.8611,q:"high"},{f:8,rimRight:.1437,rimBottom:.8611,q:"high"},{f:9,rimRight:.1437,rimBottom:.8611,q:"high"},{f:10,rimRight:.1406,rimBottom:.8611,q:"high"},{f:11,rimRight:.1375,rimBottom:.85,q:"high"},{f:12,rimRight:.1375,rimBottom:.85,q:"high"},{f:13,rimRight:.1344,rimBottom:.85,q:"high"},{f:14,rimRight:.1313,rimBottom:.85,q:"high"},{f:15,rimRight:.1281,rimBottom:.85,q:"high"},{f:16,rimRight:.125,rimBottom:.8444,q:"high"},{f:17,rimRight:.125,rimBottom:.8444,q:"high"},{f:18,rimRight:.1219,rimBottom:.8444,q:"high"},{f:19,rimRight:.1187,rimBottom:.8389,q:"medium"},{f:20,rimRight:.1062,rimBottom:.8278,q:"medium"},{f:21,rimRight:.0844,rimBottom:.85,q:"medium"},{f:22,badge:.9219,by:.2667,q:"medium"},{f:23,badge:.8281,by:.2833,q:"medium"},{f:24,badge:.7562,by:.3056,q:"medium"},{f:25,badge:.6875,by:.3389,q:"high"},{f:26,badge:.6188,by:.35,q:"high"},{f:27,badge:.5563,by:.3778,q:"high"},{f:28,badge:.4813,by:.4,q:"high"},{f:29,badge:.4281,by:.4111,q:"high"},{f:30,badge:.3812,by:.4333,q:"high"},{f:31,badge:.3281,by:.4444,q:"high"}],12:[{f:0,badge:.0969,by:.7111,rx:.8063,ly:.4889,q:"high"},{f:1,badge:.1094,by:.7,rx:.8125,ly:.4833,q:"high"}],15:[{f:0},{f:1},{f:2},{f:3,x:.9844,y:.4306,w:.0313,h:.2611,clip:"R"},{f:4,x:.9531,y:.4194,w:.0938,h:.3278,clip:"R"},{f:5,x:.9109,y:.3806,w:.1781,h:.3833,fwx:.8875,fwy:.45,clip:"R"},{f:6,x:.8922,y:.3611,w:.2156,h:.3778,fwx:.8406,fwy:.45,clip:"R"},{f:7,x:.8703,y:.3333,w:.2594,h:.4556,fwx:.7844,fwy:.4389,clip:"R"},{f:8,x:.85,y:.3194,w:.3,h:.5278,fwx:.7406,fwy:.4333,clip:"R"},{f:9,x:.8359,y:.325,w:.3281,h:.5833,fwx:.7063,fwy:.4333,clip:"R"},{f:10,x:.8063,y:.3472,w:.3875,h:.6278,fwx:.6563,fwy:.4278,rwx:.9313,rwy:.4778,clip:"R"},{f:11,x:.7953,y:.35,w:.4094,h:.6111,fwx:.6281,fwy:.4222,rwx:.825,rwy:.4778,clip:"R"},{f:12,x:.7781,y:.3611,w:.4437,h:.5778,fwx:.5906,fwy:.4222,rwx:.7625,rwy:.4778,clip:"R"},{f:13,x:.7672,y:.375,w:.4656,h:.5722,fwx:.5625,fwy:.4222,rwx:.6875,rwy:.4778,clip:"R"},{f:14,x:.75,y:.3722,w:.5,h:.5444,fwx:.5313,fwy:.4278,rwx:.6219,rwy:.4778,clip:"R"},{f:15,x:.7312,y:.3722,w:.5375,h:.5111,fwx:.4906,fwy:.4278,rwx:.5375,rwy:.4778,clip:"R"},{f:16,x:.6969,y:.375,w:.5188,h:.4833,lx:.5781,rx:.8594,ly:.2667,d:.2813},{f:17,x:.6563,y:.3861,w:.475,h:.4611,lx:.5437,rx:.7937,ly:.2833,d:.25},{f:18,x:.6062,y:.3917,w:.4375,h:.4278,lx:.4938,rx:.7562,ly:.2889,d:.2625},{f:19,x:.5516,y:.4,w:.4344,h:.4222,lx:.4094,rx:.6969,ly:.2944,d:.2875},{f:20,x:.4734,y:.3972,w:.4406,h:.4278,lx:.3281,rx:.6094,ly:.3,d:.2813},{f:21,x:.425,y:.3944,w:.4437,h:.4333,lx:.2781,rx:.5406,ly:.3,d:.2625},{f:22,x:.3828,y:.3806,w:.4406,h:.4611,lx:.2375,rx:.5031,ly:.3056,d:.2656},{f:23,x:.3609,y:.3778,w:.4656,h:.4667,lx:.2094,rx:.4688,ly:.3,d:.2594},{f:24,x:.3406,y:.375,w:.4938,h:.4722,lx:.1844,rx:.4531,ly:.2944,d:.2687,fwx:.5844,fwy:.4167,rwx:.5062,rwy:.4778},{f:25,x:.3156,y:.375,w:.5375,h:.4722,lx:.1406,rx:.4063,ly:.2944,d:.2656,fwx:.5844,fwy:.4167,rwx:.4813,rwy:.4722},{f:26,x:.3125,y:.3778,w:.5625,h:.4667,lx:.1219,rx:.3719,ly:.2889,d:.25,fwx:.5875,fwy:.4167,rwx:.4594,rwy:.4722},{f:27,x:.3125,y:.3778,w:.5813,h:.4667,lx:.1062,rx:.3563,ly:.2833,d:.25,fwx:.5938,fwy:.4167,rwx:.4469,rwy:.4722},{f:28,x:.3125,y:.3806,w:.6,h:.4722,lx:.1,rx:.3344,ly:.2889,d:.2344,fwx:.6062,fwy:.4167,rwx:.4344,rwy:.4722},{f:29,x:.3156,y:.3806,w:.6188,h:.4722,lx:.0875,rx:.3281,ly:.2833,d:.2406,fwx:.6125,fwy:.4167,rwx:.425,rwy:.4722}],16:[{f:0,fwx:.4156,fwy:.4833,rimRight:.6656,rimBottom:.9278,q:"high",fog:1},{f:1,fwx:.4063,fwy:.4833,rimRight:.6563,rimBottom:.9278,q:"medium",fog:1},{f:2,fwx:.3969,fwy:.4722,rimRight:.6469,rimBottom:.9167,q:"medium",fog:2},{f:3,fwx:.3875,fwy:.4778,rimRight:.6375,rimBottom:.9222,q:"medium",fog:2},{f:4,fwx:.3781,fwy:.4667,rimRight:.6281,rimBottom:.9111,q:"low",fog:2},{f:5,fwx:.3719,fwy:.4556,rimRight:.6219,rimBottom:.9,q:"medium",fog:2},{f:6,fwx:.3656,fwy:.4611,rimRight:.6156,rimBottom:.9056,q:"medium",fog:2},{f:7,fwx:.3563,fwy:.4667,rimRight:.6062,rimBottom:.9111,q:"medium",fog:2},{f:8,fwx:.35,fwy:.4722,rimRight:.6,rimBottom:.9167,q:"high",fog:1},{f:9,fwx:.3438,fwy:.4833,rimRight:.5938,rimBottom:.9278,q:"high",fog:1},{f:10,fwx:.3375,fwy:.4944,rimRight:.5875,rimBottom:.9389,q:"high",fog:1},{f:11,fwx:.3375,fwy:.5,rimRight:.5875,rimBottom:.9444,q:"high",fog:0},{f:12,fwx:.3375,fwy:.5056,rimRight:.5875,rimBottom:.95,q:"high",fog:0},{f:13,fwx:.3375,fwy:.5056,rimRight:.5875,rimBottom:.95,q:"high",fog:0},{f:14,fwx:.3375,fwy:.5111,rimRight:.5875,rimBottom:.9556,q:"high",fog:0}],19:[{f:0,x:.5,y:.3472,w:.8688,h:.6944,lx:.2437,rx:.8875,ly:.2778,d:.6438,badge:.6813,by:.4222,clip:"T"},{f:1,x:.5047,y:.3361,w:.8781,h:.6722,lx:.2406,rx:.8969,ly:.2722,d:.6563,badge:.6687,by:.4056,clip:"T"},{f:2,x:.5062,y:.3278,w:.8875,h:.6556,lx:.2188,rx:.9031,ly:.2556,d:.6844,badge:.6563,by:.3889,clip:"T"},{f:3,x:.5031,y:.3278,w:.9,h:.6556,lx:.1844,rx:.9031,ly:.25,d:.7188,badge:.6438,by:.3833,clip:"T"},{f:4,x:.4906,y:.3333,w:.9313,h:.6667,lx:.1437,rx:.9094,ly:.25,d:.7656,badge:.6125,by:.3667,clip:"T"},{f:5,x:.4828,y:.3528,w:.9656,h:.7056,lx:.1062,rx:.9031,ly:.2389,d:.7969,badge:.5687,by:.3889,clip:"LT"},{f:6,x:.4828,y:.3667,w:.9656,h:.7333,lx:.0656,rx:.9,ly:.2444,d:.8344,badge:.5437,by:.3944,clip:"LT"},{f:7,x:.4813,y:.375,w:.9625,h:.75,lx:.0313,rx:.8969,ly:.2556,d:.8656,badge:.5031,by:.4,clip:"LT"},{f:8,x:.4781,y:.375,w:.9563,h:.75,rx:.8812,ly:.2389,badge:.4625,by:.4167,clip:"LT"},{f:9,x:.475,y:.3778,w:.95,h:.7556,rx:.8594,ly:.2333,badge:.4125,by:.4111,clip:"LT"},{f:10,x:.4625,y:.3833,w:.925,h:.7667,rx:.8187,ly:.2222,badge:.3063,by:.3889,clip:"LT"},{f:11,x:.4516,y:.3917,w:.9031,h:.7833,rx:.7937,ly:.2167,badge:.2687,by:.3833,clip:"LT"},{f:12,x:.4484,y:.4028,w:.8969,h:.8056,rx:.7438,ly:.2056,badge:.2062,by:.3778,clip:"LT"},{f:13,x:.4375,y:.4028,w:.875,h:.8056,rx:.7125,ly:.1944,badge:.1625,by:.3778,clip:"LT"},{f:14,x:.4328,y:.4,w:.8656,h:.8,rx:.6875,ly:.1778,badge:.1375,by:.3611,clip:"LT"},{f:15,x:.4344,y:.4,w:.8688,h:.8,rx:.6312,ly:.1611,badge:.0844,by:.3333,clip:"LT"},{f:16,x:.4531,y:.4,w:.9063,h:.8,rx:.6062,ly:.1556,badge:.075,by:.3111,fwx:.8281,fwy:.4333,clip:"LT"},{f:17,x:.4781,y:.4,w:.9563,h:.8,rx:.6031,ly:.15,badge:.075,by:.3056,fwx:.8438,fwy:.4333,clip:"LT"},{f:18,x:.5,y:.4,w:1,h:.8,rx:.5938,ly:.15,badge:.0875,by:.3056,fwx:.8531,fwy:.4389,clip:"LRT"},{f:19,x:.5,y:.4,w:1,h:.8,rx:.5906,ly:.1556,badge:.1031,by:.3056,fwx:.8562,fwy:.4389,clip:"LRT"},{f:20,x:.5,y:.4,w:1,h:.8,rx:.6062,ly:.1667,badge:.1531,by:.3167,fwx:.8688,fwy:.4444,clip:"LRT"},{f:21,x:.5,y:.4,w:1,h:.8,rx:.6156,ly:.1667,badge:.1781,by:.3222,fwx:.875,fwy:.45,clip:"LRT"},{f:22,x:.5359,y:.4,w:.9281,h:.8,rx:.6469,ly:.1667,badge:.2188,by:.3222,fwx:.9313,fwy:.4556,clip:"RT"},{f:23,x:.5547,y:.4,w:.8906,h:.8,rx:.6719,ly:.1722,badge:.2531,by:.3278,fwx:.9625,fwy:.4556,clip:"RT"},{f:24,x:.575,y:.4,w:.85,h:.8,rx:.7031,ly:.1667,badge:.275,by:.3111,fwx:.9781,fwy:.4556,clip:"RT"},{f:25,x:.6125,y:.4,w:.775,h:.8,rx:.7625,ly:.1722,badge:.3438,by:.3167,clip:"RT"},{f:26,x:.625,y:.4,w:.75,h:.8,rx:.7813,ly:.1778,badge:.3625,by:.3222,clip:"RT"},{f:27,x:.6344,y:.4,w:.7312,h:.8,rx:.7813,ly:.1889,badge:.375,by:.3333,clip:"RT"},{f:28,x:.6344,y:.4,w:.7312,h:.8,rx:.7719,ly:.2,badge:.3812,by:.3389,clip:"RT"},{f:29,x:.6297,y:.4,w:.7406,h:.8,rx:.7688,ly:.2167,badge:.3625,by:.3611,clip:"RT"},{f:30,x:.6109,y:.4028,w:.7781,h:.8056,rx:.6937,ly:.2333,badge:.3219,by:.3722,clip:"RT"},{f:31,x:.5813,y:.425,w:.8375,h:.85,rx:.6188,ly:.2389,badge:.2344,by:.3778,fwx:.9594,fwy:.5667,clip:"RT"},{f:32,x:.5281,y:.4444,w:.9437,h:.8889,rx:.5156,ly:.2389,badge:.1094,by:.3722,fwx:.8719,fwy:.5667,clip:"RT"},{f:33,x:.5,y:.4944,w:1,h:.9889,rx:.2469,ly:.2278,fwx:.6813,fwy:.6556,clip:"LRT"},{f:34,x:.5,y:.5,w:1,h:1,fwx:.5031,fwy:.6722,clip:"LRTB"},{f:35,x:.5,y:.5,w:1,h:1,fwx:.0625,fwy:.7222,clip:"LRTB"},{f:36,x:.5,y:.4583,w:1,h:.9167,clip:"LRT"},{f:37,x:.5,y:.5,w:1,h:1,rwx:.9313,rwy:.7444,clip:"LRTB"},{f:38,x:.4719,y:.5,w:.9437,h:1,rwx:.5625,rwy:.75,clip:"LTB"},{f:39,x:.1891,y:.3778,w:.3781,h:.7556,clip:"LT"},{f:40},{f:41}],20:[{f:0,x:.4969,y:.5778,w:.6687,h:.3556,lx:.2687,ly:.55,fwx:.3688,fwy:.6444,rwx:.7531,rwy:.6444},{f:1,x:.4953,y:.5778,w:.6719,h:.3556,lx:.2656,ly:.5444,fwx:.3656,fwy:.6389,rwx:.7531,rwy:.6444},{f:2,x:.4953,y:.5722,w:.6719,h:.3556,lx:.2656,ly:.5444,fwx:.3656,fwy:.6389,rwx:.75,rwy:.6389},{f:3,x:.4906,y:.5722,w:.675,h:.3556,lx:.2625,ly:.5389,fwx:.3625,fwy:.6333,rwx:.7469,rwy:.6389},{f:4,x:.4875,y:.5694,w:.675,h:.35,lx:.2562,ly:.5333,fwx:.3563,fwy:.6278,rwx:.7438,rwy:.6333},{f:5,x:.4828,y:.5667,w:.6781,h:.3444,lx:.25,ly:.5333,fwx:.35,fwy:.6278,rwx:.7406,rwy:.6278},{f:6,x:.4813,y:.5639,w:.6813,h:.35,lx:.2469,ly:.5333,fwx:.3469,fwy:.6278,rwx:.7406,rwy:.6278},{f:7,x:.4813,y:.5639,w:.6813,h:.35,lx:.2469,ly:.5333,fwx:.3469,fwy:.6278,rwx:.7406,rwy:.6278},{f:8,x:.4813,y:.5667,w:.6813,h:.3556,lx:.2469,ly:.5333,fwx:.3469,fwy:.6278,rwx:.7406,rwy:.6333},{f:9,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:10,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:11,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:12,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:13,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:14,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:15,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:16,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:17,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:18,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:19,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:20,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:21,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:22,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:23,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:24,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:25,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:26,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:27,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:28,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:29,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:30,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:31,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:32,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:33,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:34,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:35,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:36,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:37,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:38,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:39,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:40,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:41,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:42,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:43,x:.4844,y:.5667,w:.6813,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:44,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:45,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:46,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:47,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:48,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:49,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:50,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:51,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:52,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389},{f:53,x:.4828,y:.5667,w:.6844,h:.3556,lx:.25,ly:.5389,fwx:.35,fwy:.6333,rwx:.7438,rwy:.6389}],30:[{f:0,rimRight:.0938,rimBottom:.8389,q:"medium"},{f:1,rimRight:.1,rimBottom:.8389,q:"medium"},{f:2,rimRight:.1094,rimBottom:.8444,q:"medium"},{f:3,rimRight:.1125,rimBottom:.8444,q:"medium"},{f:4,rimRight:.1156,rimBottom:.8444,q:"medium"},{f:5,rimRight:.1187,rimBottom:.8444,q:"high"},{f:6,rimRight:.1187,rimBottom:.85,q:"high"},{f:7,rimRight:.1219,rimBottom:.85,q:"high"},{f:8,rimRight:.1281,rimBottom:.85,q:"high"},{f:9,rimRight:.1313,rimBottom:.85,q:"high"},{f:10,rimRight:.1313,rimBottom:.85,q:"high"},{f:11,rimRight:.1344,rimBottom:.85,q:"high"},{f:12,rimRight:.1406,rimBottom:.85,q:"high"},{f:13,rimRight:.1406,rimBottom:.85,q:"high"},{f:14,rimRight:.1469,rimBottom:.85,q:"high"},{f:15,rimRight:.1437,rimBottom:.85,q:"high"},{f:16,rimRight:.1406,rimBottom:.8611,q:"high"},{f:17,rimRight:.1469,rimBottom:.8667,q:"high"},{f:18,rimRight:.15,rimBottom:.8667,q:"high"},{f:19,rimRight:.1531,rimBottom:.8667,q:"high"},{f:20,rimRight:.1531,rimBottom:.8667,q:"high"},{f:21,rimRight:.1531,rimBottom:.8667,q:"high"},{f:22,rimRight:.1563,rimBottom:.8667,q:"high"},{f:23,rimRight:.1594,rimBottom:.8667,q:"high"},{f:24,rimRight:.1625,rimBottom:.8667,q:"high"},{f:25,rimRight:.1625,rimBottom:.8667,q:"high"},{f:26,rimRight:.1656,rimBottom:.8667,q:"high"},{f:27,rimRight:.1688,rimBottom:.8667,q:"high"},{f:28,rimRight:.1719,rimBottom:.8722,q:"high"},{f:29,rimRight:.175,rimBottom:.8722,q:"high"},{f:30,rimRight:.1781,rimBottom:.8722,q:"high"},{f:31,rimRight:.175,rimBottom:.8722,q:"high"}],31:[{f:0,badge:.4656,by:.4389,rx:.6906,ly:.3639,fog:1,q:"medium",rly:.6889,lx:.3563,lly:.0389,roll:47.6,d:.3344},{f:1,badge:.4625,by:.4444,rx:.6875,ly:.3528,fog:1,q:"medium",rly:.6556,lx:.3469,lly:.05,roll:45,d:.3406},{f:2,badge:.4594,by:.45,rx:.6844,ly:.3472,fog:1,q:"medium",rly:.6389,lx:.3406,lly:.0556,roll:43.7,d:.3438},{f:3,badge:.4562,by:.4556,rx:.6781,ly:.3444,fog:1,q:"medium",rly:.6222,lx:.3281,lly:.0667,roll:41.8,d:.35},{f:4,badge:.4562,by:.4556,rx:.6781,ly:.3417,fog:2,q:"medium",rly:.6,lx:.3219,lly:.0833,roll:39.2,d:.3563},{f:5,badge:.4562,by:.4611,rx:.675,ly:.35,fog:2,q:"low",rly:.5944,lx:.3187,lly:.1056,roll:37.7,d:.3563},{f:6,badge:.4562,by:.4611,rx:.6719,ly:.5778,fog:2,q:"low",rly:.5778},{f:7,badge:.4562,by:.4667,rx:.6687,ly:.5667,fog:2,q:"low",rly:.5667},{f:8,badge:.4562,by:.4722,rx:.6687,ly:.5611,fog:2,q:"low",rly:.5611},{f:9,badge:.4562,by:.4778,rx:.6625,ly:.5389,fog:2,q:"medium",rly:.5389},{f:10,badge:.4562,by:.4778,rx:.6687,ly:.5444,fog:1,q:"medium",rly:.5444},{f:11,badge:.4531,by:.4889,rx:.6687,ly:.375,fog:1,q:"high",rly:.5389,lx:.2875,lly:.2111,roll:25.8,d:.3812},{f:12,badge:.4531,by:.4944,rx:.6687,ly:.3833,fog:0,q:"high",rly:.5389,lx:.2813,lly:.2278,roll:24.3,d:.3875}],35:[{f:0,x:.5219,y:.4694,w:.4625,h:.2722,lx:.3531,ly:.4556,fwx:.4469,fwy:.5222},{f:1,x:.5203,y:.4639,w:.4656,h:.2722,lx:.3531,ly:.45,fwx:.45,fwy:.5222},{f:2,x:.5188,y:.4583,w:.4688,h:.2722,lx:.3563,ly:.45,fwx:.4531,fwy:.5167},{f:3,x:.5219,y:.4556,w:.4813,h:.2778,lx:.3563,ly:.4444,fwx:.4594,fwy:.5167},{f:4,x:.5281,y:.4528,w:.4875,h:.2833,lx:.3594,ly:.4389,fwx:.4688,fwy:.5167},{f:5,x:.5297,y:.45,w:.4969,h:.2889,lx:.3656,ly:.4389,fwx:.4719,fwy:.5167},{f:6,x:.5313,y:.45,w:.5125,h:.3,lx:.3688,ly:.4333,fwx:.475,fwy:.5167},{f:7,x:.5281,y:.45,w:.5313,h:.3,lx:.3656,ly:.4333,fwx:.4781,fwy:.5167},{f:8,x:.525,y:.4528,w:.5437,h:.3167,lx:.3625,ly:.4333,fwx:.4781,fwy:.5222},{f:9,x:.5203,y:.45,w:.5531,h:.3222,lx:.3625,ly:.4333,fwx:.4813,fwy:.5222},{f:10,x:.5172,y:.4528,w:.5656,h:.3278,lx:.3625,ly:.4333,fwx:.4844,fwy:.5222},{f:11,x:.5172,y:.4556,w:.5844,h:.3444,lx:.3625,ly:.4333,fwx:.4875,fwy:.5278},{f:12,x:.5203,y:.4583,w:.5969,h:.35,lx:.3625,ly:.4333,fwx:.4969,fwy:.5278},{f:13,x:.5266,y:.4611,w:.6031,h:.3667,lx:.3719,ly:.4333,fwx:.5094,fwy:.5333},{f:14,x:.5297,y:.4611,w:.6156,h:.3778,lx:.375,ly:.4278,fwx:.5219,fwy:.5333},{f:15,x:.5266,y:.4611,w:.6219,h:.3889,lx:.3781,ly:.4278,fwx:.5281,fwy:.5333},{f:16,x:.5219,y:.4611,w:.6312,h:.4,lx:.3781,ly:.4278,fwx:.5313,fwy:.5333},{f:17,x:.5234,y:.4583,w:.6406,h:.4167,lx:.3844,ly:.4222,fwx:.5437,fwy:.5333},{f:18,x:.5266,y:.4444,w:.6531,h:.4222,lx:.3906,ly:.4167,fwx:.5531,fwy:.5278},{f:19,x:.5219,y:.4389,w:.6625,h:.4333,lx:.3937,ly:.4111,fwx:.5563,fwy:.5278},{f:20,x:.5109,y:.4389,w:.6781,h:.4444,lx:.3937,ly:.4056,fwx:.55,fwy:.5278},{f:21,x:.5,y:.4389,w:.6875,h:.4556,lx:.3906,ly:.4056,fwx:.5469,fwy:.5333},{f:22,x:.4859,y:.4417,w:.6906,h:.4611,lx:.3844,ly:.4056,fwx:.5375,fwy:.5389},{f:23,x:.4625,y:.4472,w:.7,h:.4722,lx:.3781,ly:.4056,fwx:.5281,fwy:.5389},{f:24,x:.4437,y:.4444,w:.7125,h:.4778,lx:.3625,ly:.4056,fwx:.5219,fwy:.5389},{f:25,x:.425,y:.4444,w:.725,h:.4889,lx:.3438,ly:.4,fwx:.5094,fwy:.5444},{f:26,x:.4141,y:.4472,w:.7406,h:.4944,lx:.3344,ly:.3944,fwx:.4938,fwy:.5444},{f:27,x:.3969,y:.4444,w:.7562,h:.5,lx:.3281,ly:.3889,fwx:.4844,fwy:.55},{f:28,x:.3859,y:.4444,w:.7719,h:.5111,lx:.3094,ly:.3889,fwx:.4781,fwy:.55,clip:"L"},{f:29,x:.3844,y:.4472,w:.7688,h:.5167,lx:.3031,ly:.3889,fwx:.4781,fwy:.55,clip:"L"},{f:30,x:.3844,y:.4417,w:.7688,h:.5278,lx:.2969,ly:.3833,fwx:.4906,fwy:.55,clip:"L"}],36:[{f:0,badge:.675,by:.5222,badgeW:.4281,q:"high",fog:0},{f:1,badge:.675,by:.5333,badgeW:.4281,q:"high",fog:0},{f:2,badge:.675,by:.5222,badgeW:.4281,q:"high",fog:0},{f:3,badge:.6781,by:.5278,badgeW:.4281,q:"high",fog:0},{f:4,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:5,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:6,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:7,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:0},{f:8,badge:.6781,by:.5333,badgeW:.4281,q:"high",fog:0},{f:9,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:1},{f:10,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:2},{f:11,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:1},{f:12,badge:.675,by:.5278,badgeW:.4281,q:"high",fog:1}],38:[{f:0,x:.4781,y:.6028,w:.85,h:.7944,lx:.1875,rx:.7781,ly:.4333,d:.5906,clip:"B"},{f:1,x:.4766,y:.6028,w:.8469,h:.7944,lx:.1844,rx:.7719,ly:.4278,d:.5875,clip:"B"},{f:2,x:.4797,y:.6028,w:.8406,h:.7944,lx:.1906,rx:.7688,ly:.4278,d:.5781,clip:"B"},{f:3,x:.4813,y:.6,w:.8375,h:.8,lx:.1938,rx:.7719,ly:.4056,d:.5781,clip:"B"},{f:4,x:.4859,y:.5972,w:.8344,h:.8056,lx:.2031,rx:.7719,ly:.4,d:.5687,clip:"B"},{f:5,x:.4875,y:.5972,w:.8313,h:.8056,lx:.2062,rx:.7719,ly:.4,d:.5656,clip:"B"},{f:6,x:.4906,y:.6028,w:.825,h:.7944,lx:.2125,rx:.7688,ly:.4,d:.5563,clip:"B"},{f:7,x:.4938,y:.6083,w:.8187,h:.7833,lx:.2156,rx:.7719,ly:.4111,d:.5563,clip:"B"},{f:8,x:.4969,y:.6111,w:.8125,h:.7778,lx:.2188,rx:.7719,ly:.4167,d:.5531,clip:"B"},{f:9,x:.4984,y:.6194,w:.8094,h:.7611,lx:.225,rx:.7781,ly:.4278,d:.5531,clip:"B"},{f:10,x:.5,y:.625,w:.8063,h:.75,lx:.2281,rx:.7781,ly:.4444,d:.55,clip:"B"},{f:11,x:.5016,y:.6278,w:.8031,h:.7444,lx:.2313,rx:.7813,ly:.4444,d:.55,clip:"B"},{f:12,x:.5,y:.6278,w:.8,h:.7444,lx:.2313,rx:.7781,ly:.45,d:.5469,clip:"B"},{f:13,x:.5,y:.6306,w:.7937,h:.7389,lx:.2344,rx:.7781,ly:.4556,d:.5437,clip:"B"},{f:14,x:.5016,y:.6306,w:.7906,h:.7389,lx:.2406,rx:.7781,ly:.4611,d:.5375,clip:"B"},{f:15,x:.5016,y:.6333,w:.7906,h:.7333,lx:.2406,rx:.7781,ly:.4722,d:.5375,clip:"B"},{f:16,x:.4984,y:.6389,w:.7844,h:.7222,lx:.2406,rx:.7781,ly:.4889,d:.5375,clip:"B"},{f:17,x:.4969,y:.6417,w:.775,h:.7167,lx:.2469,rx:.7781,ly:.5056,d:.5313,clip:"B"},{f:18,x:.4953,y:.6444,w:.7719,h:.7111,lx:.2469,rx:.7781,ly:.5056,d:.5313,clip:"B"},{f:19,x:.4938,y:.6389,w:.7688,h:.7222,lx:.2469,rx:.7781,ly:.4944,d:.5313,clip:"B"},{f:20,x:.4922,y:.6361,w:.7656,h:.7278,lx:.2437,rx:.7688,ly:.4889,d:.525,clip:"B"},{f:21,x:.4891,y:.6306,w:.7656,h:.7389,lx:.2437,rx:.7625,ly:.4833,d:.5188,clip:"B"},{f:22,x:.4859,y:.6222,w:.7594,h:.7556,lx:.2406,rx:.7562,ly:.4778,d:.5156,clip:"B"},{f:23,x:.4828,y:.6194,w:.7531,h:.7611,lx:.2406,rx:.7531,ly:.4667,d:.5125,clip:"B"},{f:24,x:.4766,y:.6111,w:.7531,h:.7778,lx:.2344,rx:.7438,ly:.4611,d:.5094,clip:"B"},{f:25,x:.4734,y:.6083,w:.7469,h:.7833,lx:.2281,rx:.7375,ly:.4611,d:.5094,clip:"B"},{f:26,x:.4625,y:.6,w:.7438,h:.8,lx:.2219,rx:.7281,ly:.45,d:.5062,clip:"B"},{f:27,x:.4547,y:.5778,w:.7281,h:.8444,lx:.2094,rx:.7063,ly:.4111,d:.4969,clip:"B"},{f:28,x:.4516,y:.6083,w:.7156,h:.7833,lx:.2125,rx:.7,ly:.4778,d:.4875,clip:"B"},{f:29,x:.4609,y:.6361,w:.6844,h:.7278,lx:.2313,rx:.6937,ly:.5111,d:.4625,clip:"B"},{f:30,x:.4797,y:.6611,w:.6469,h:.6778,lx:.2625,rx:.6781,ly:.5333,d:.4156,clip:"B"},{f:31,x:.4828,y:.6333,w:.5656,h:.6,lx:.3063,rx:.6625,ly:.5222,d:.3563},{f:32,x:.4969,y:.6111,w:.5,h:.5444,lx:.3438,rx:.6625,ly:.5,d:.3187},{f:33,x:.5047,y:.6167,w:.4281,h:.4667,lx:.3625,rx:.6563,ly:.5111,d:.2938},{f:34,x:.5125,y:.6111,w:.3812,h:.4,lx:.3937,rx:.6344,ly:.5556,d:.2406},{f:35,x:.5141,y:.6222,w:.3344,h:.3667,lx:.4063,rx:.6188,ly:.5778,d:.2125},{f:36,x:.5172,y:.6389,w:.2906,h:.3222,lx:.4219,rx:.6031,ly:.5833,d:.1812},{f:37,x:.5203,y:.6444,w:.2469,h:.2889,lx:.4406,rx:.6,ly:.5889,d:.1594},{f:38,x:.5141,y:.6528,w:.2219,h:.25,lx:.4406,rx:.5875,ly:.6111,d:.1469},{f:39,x:.5078,y:.6611,w:.1969,h:.2111,lx:.4406,rx:.575,ly:.6278,d:.1344},{f:40,x:.5062,y:.6667,w:.175,h:.1889},{f:41,x:.4984,y:.6694,w:.1531,h:.1722},{f:42,x:.4984,y:.675,w:.1344,h:.15},{f:43,x:.4984,y:.6833,w:.1219,h:.1333},{f:44,x:.5,y:.6917,w:.1125,h:.1167}],39:[{f:0,x:.6375,y:.4528,w:.6312,h:.4833,lx:.5125,ly:.4111,fwx:.6563,fwy:.5333,rwx:.9187,rwy:.4889},{f:1,x:.6781,y:.45,w:.6438,h:.4778,lx:.5,ly:.4111,fwx:.6438,fwy:.5333,clip:"R"},{f:2,x:.6656,y:.4667,w:.6687,h:.4444,lx:.4406,ly:.4444,fwx:.5687,fwy:.55,rwx:.9844,rwy:.5444,clip:"R"},{f:3,x:.65,y:.4667,w:.7,h:.4,lx:.3969,ly:.45,fwx:.5125,fwy:.55,rwx:.9406,rwy:.5556,clip:"R"},{f:4,x:.625,y:.475,w:.7188,h:.3833,lx:.3563,ly:.4556,fwx:.4625,fwy:.5556,rwx:.8938,rwy:.5611},{f:5,x:.5766,y:.5167,w:.7094,h:.3667,lx:.3,ly:.5,fwx:.4094,fwy:.6,rwx:.8406,rwy:.6},{f:6,x:.5188,y:.5333,w:.65,h:.3333,lx:.2656,ly:.5222,fwx:.3594,fwy:.6111,rwx:.75,rwy:.6111}],41:[{f:0},{f:1},{f:2},{f:3,x:.3563,y:.9056,w:.6563,h:.1889,clip:"B"},{f:4,x:.3594,y:.7417,w:.7188,h:.5167,clip:"LB"},{f:5,x:.3641,y:.65,w:.7281,h:.7,clip:"LB"},{f:6,x:.3359,y:.6139,w:.6719,h:.7722,clip:"LB"},{f:7,x:.3156,y:.5944,w:.6312,h:.8111,clip:"LB"},{f:8,x:.3891,y:.5972,w:.6281,h:.8056,clip:"B"},{f:9,x:.3484,y:.6,w:.5656,h:.8,lx:.0878,rx:.5922,ly:.9539,d:.5044,clip:"B"},{f:10,x:.3891,y:.6,w:.4406,h:.8,lx:.2237,rx:.5431,ly:.6878,d:.3194,clip:"B"},{f:11,x:.4141,y:.5194,w:.3906,h:.6389,lx:.2734,rx:.5441,ly:.5806,d:.2706},{f:12,x:.4469,y:.4528,w:.3312,h:.4611,lx:.3266,rx:.5481,ly:.4994,d:.2216},{f:13,x:.4547,y:.45,w:.2906,h:.4,lx:.3522,rx:.5484,ly:.4817,d:.1962},{f:14,x:.4625,y:.4722,w:.2687,h:.3222,lx:.365,rx:.545,ly:.4983,d:.18},{f:15,x:.4688,y:.4889,w:.2313,h:.2778,lx:.3903,rx:.5469,ly:.5033,d:.1566},{f:16,x:.475,y:.5083,w:.2188,h:.2389,lx:.4041,rx:.5447,ly:.515,d:.1406},{f:17,x:.4797,y:.5139,w:.1969,h:.2056,lx:.4125,rx:.5456,ly:.5161,d:.1331},{f:18,x:.4828,y:.5167,w:.1906,h:.1889,lx:.4209,rx:.5391,ly:.5194,d:.1181},{f:19,x:.4844,y:.5083,w:.175,h:.1833,lx:.4256,rx:.5397,ly:.505,d:.1141},{f:20,x:.4844,y:.4861,w:.1688,h:.1722,lx:.4259,rx:.5347,ly:.4756,d:.1087},{f:21,x:.4844,y:.475,w:.1625,h:.1611,lx:.4256,rx:.5334,ly:.4656,d:.1078}],43:[{f:0,wingX:.3906,wingY:.5056,badge:.3594,by:.6056,lx:.325,ly:.8056,q:"medium"},{f:1,wingX:.3875,wingY:.4778,badge:.3656,by:.5944,lx:.3469,ly:.7889,q:"medium"},{f:2,wingX:.3812,wingY:.4556,badge:.3688,by:.5889,lx:.3625,ly:.7833,q:"medium"},{f:3,wingX:.3812,wingY:.4389,badge:.3781,by:.5833,lx:.3781,ly:.7778,q:"medium"},{f:4,wingX:.3781,wingY:.4222,badge:.3875,by:.5778,lx:.3937,ly:.7722,q:"medium"},{f:5,wingX:.375,wingY:.4056,badge:.3937,by:.5778,lx:.4063,ly:.7667,q:"medium"},{f:6,wingX:.3719,wingY:.3889,badge:.4031,by:.5722,lx:.4156,ly:.7611,q:"medium"},{f:7,wingX:.3656,wingY:.3722,badge:.4063,by:.5667,lx:.4281,ly:.7556,q:"medium"},{f:8,wingX:.3594,wingY:.35,badge:.4156,by:.55,lx:.4469,ly:.7444,q:"medium"},{f:9,wingX:.3531,wingY:.3278,badge:.4219,by:.5389,lx:.4594,ly:.7333,q:"medium"},{f:10,wingX:.3469,wingY:.3056,badge:.4281,by:.5278,lx:.475,ly:.7222,q:"medium"},{f:11,wingX:.3406,wingY:.2833,badge:.4375,by:.5222,lx:.4875,ly:.7167,q:"medium"}],44:[{f:0,x:.5094,y:.4528,w:.0906,h:.1056,lx:.4719,rx:.5453,ly:.4244,d:.0734},{f:1,x:.5094,y:.4528,w:.0938,h:.1056,lx:.4684,rx:.5469,ly:.4222,d:.0784},{f:2,x:.5062,y:.4528,w:.0969,h:.1056,lx:.4662,rx:.5441,ly:.4256,d:.0778},{f:3,x:.5062,y:.4528,w:.1031,h:.1056,lx:.4631,rx:.5469,ly:.4244,d:.0838},{f:4,x:.5031,y:.4528,w:.1062,h:.1056,lx:.4588,rx:.5463,ly:.4233,d:.0875},{f:5,x:.5031,y:.4556,w:.1125,h:.1111,lx:.4566,rx:.5487,ly:.425,d:.0922},{f:6,x:.5031,y:.4528,w:.1156,h:.1167,lx:.4569,rx:.5487,ly:.4256,d:.0919},{f:7,x:.5031,y:.4556,w:.1187,h:.1222,lx:.4566,rx:.55,ly:.4267,d:.0934},{f:8,x:.5062,y:.4583,w:.1219,h:.1278,lx:.4566,rx:.555,ly:.4256,d:.0984},{f:9,x:.5094,y:.4611,w:.1281,h:.1333,lx:.4544,rx:.5603,ly:.425,d:.1059},{f:10,x:.5094,y:.4583,w:.1344,h:.1389,lx:.4519,rx:.5641,ly:.4267,d:.1122},{f:11,x:.5094,y:.4611,w:.1406,h:.1444,lx:.4525,rx:.5666,ly:.4289,d:.1141},{f:12,x:.5125,y:.4611,w:.1469,h:.1556,lx:.4516,rx:.5725,ly:.4267,d:.1209},{f:13,x:.5125,y:.4611,w:.1531,h:.1667,lx:.4509,rx:.5741,ly:.4294,d:.1231},{f:14,x:.5188,y:.4611,w:.1594,h:.1778,lx:.4506,rx:.5834,ly:.4278,d:.1328},{f:15,x:.5188,y:.4583,w:.1688,h:.1833,lx:.4484,rx:.5869,ly:.425,d:.1384},{f:16,x:.5188,y:.4583,w:.1781,h:.1944,lx:.4456,rx:.5912,ly:.42,d:.1456},{f:17,x:.5188,y:.4556,w:.1844,h:.2,lx:.4453,rx:.5944,ly:.4211,d:.1491},{f:18,x:.5219,y:.4556,w:.1938,h:.2111,lx:.4431,rx:.6,ly:.4244,d:.1569},{f:19,x:.5219,y:.4556,w:.2031,h:.2222,lx:.4366,rx:.6088,ly:.4333,d:.1722},{f:20,x:.5188,y:.4583,w:.2125,h:.2389,lx:.4325,rx:.6081,ly:.4422,d:.1756},{f:21,x:.5156,y:.4583,w:.2219,h:.2389,lx:.4266,rx:.6116,ly:.4433,d:.185},{f:22,x:.5125,y:.4583,w:.2313,h:.25,lx:.4172,rx:.6122,ly:.4456,d:.195},{f:23,x:.5094,y:.4611,w:.25,h:.2667,lx:.4078,rx:.6138,ly:.4439,d:.2059},{f:24,x:.5062,y:.4583,w:.2625,h:.2722,lx:.4012,rx:.6169,ly:.4456,d:.2156},{f:25,x:.5062,y:.4583,w:.275,h:.2833,lx:.395,rx:.6225,ly:.4422,d:.2275},{f:26,x:.5062,y:.4583,w:.2875,h:.2944,lx:.3897,rx:.6306,ly:.4456,d:.2409},{f:27,x:.5094,y:.4583,w:.3063,h:.3056,lx:.3825,rx:.6388,ly:.44,d:.2562},{f:28,x:.5094,y:.4556,w:.3219,h:.3222,lx:.3794,rx:.6469,ly:.4356,d:.2675},{f:29,x:.5094,y:.4583,w:.3406,h:.3278,lx:.3737,rx:.6559,ly:.4422,d:.2822},{f:30,x:.5156,y:.4583,w:.3625,h:.35,lx:.3656,rx:.6638,ly:.4411,d:.2981},{f:31,x:.5125,y:.4583,w:.375,h:.3722,lx:.3616,rx:.6744,ly:.445,d:.3128},{f:32,x:.5094,y:.4611,w:.3875,h:.3778,lx:.3544,rx:.6791,ly:.44,d:.3247},{f:33,x:.5062,y:.4583,w:.4,h:.3944,lx:.3463,ly:.4378}],45:[{f:0,x:.5156,y:.4583,w:.4281,h:.4056,lx:.3366,rx:.7013,ly:.4394,d:.3647},{f:1,x:.5156,y:.4583,w:.4625,h:.4278,lx:.3294,rx:.7128,ly:.4317,d:.3834},{f:2,x:.5125,y:.4611,w:.4813,h:.4444,lx:.3169,rx:.7219,ly:.4278,d:.405},{f:3,x:.5156,y:.4639,w:.5,h:.4722,lx:.3087,rx:.7303,ly:.4322,d:.4216},{f:4,x:.5156,y:.4639,w:.525,h:.4944,lx:.2959,rx:.7394,ly:.4244,d:.4434},{f:5,x:.5156,y:.4611,w:.5469,h:.5,lx:.2847,rx:.7488,ly:.4256,d:.4641},{f:6,x:.5125,y:.4667,w:.5687,h:.5222,lx:.2687,rx:.7534,ly:.4289,d:.4847},{f:7,x:.5031,y:.4667,w:.5906,h:.5222,lx:.2544,rx:.7566,ly:.4239,d:.5022},{f:8,x:.5031,y:.4667,w:.6062,h:.5333,lx:.2422,rx:.7634,ly:.4278,d:.5212},{f:9,x:.4969,y:.475,w:.6344,h:.55,lx:.2244,rx:.7678,ly:.425,d:.5434},{f:10,x:.4906,y:.4778,w:.6563,h:.5667,lx:.2094,rx:.7706,ly:.4244,d:.5613},{f:11,x:.4875,y:.4833,w:.675,h:.5889,lx:.1969,rx:.7769,ly:.4294,d:.58},{f:12,x:.4875,y:.4861,w:.6875,h:.6056,lx:.1916,rx:.7819,ly:.4278,d:.5903},{f:13,x:.4875,y:.4889,w:.7094,h:.6111,lx:.1812,rx:.7872,ly:.4378,d:.6059},{f:14,x:.475,y:.4944,w:.725,h:.6222,lx:.1644,rx:.7872,ly:.4422,d:.6228},{f:15,x:.475,y:.4944,w:.7438,h:.6333,lx:.1566,rx:.7913,ly:.4411,d:.6347}],"04":[{f:0,q:"low",fog:3},{f:1,q:"low",fog:3},{f:2,q:"low",fog:3},{f:3,q:"low",fog:3},{f:4,q:"low",fog:3},{f:5,q:"low",fog:3},{f:6,q:"low",fog:3},{f:7,q:"low",fog:3},{f:8,q:"low",fog:3},{f:9,q:"low",fog:3},{f:10,q:"low",fog:3},{f:11,q:"low",fog:3},{f:12,q:"low",fog:3},{f:13,q:"low",fog:3},{f:14,q:"low",fog:3},{f:15,q:"low",fog:3},{f:16,q:"low",fog:3},{f:17,q:"low",fog:3},{f:18,q:"low",fog:3},{f:19,q:"low",fog:3},{f:20,q:"low",fog:3},{f:21,q:"low",fog:3},{f:22,q:"low",fog:3},{f:23,q:"low",fog:3,badge:.5469,by:.5944},{f:24,q:"low",fog:3,badge:.5469,by:.5944},{f:25,q:"low",fog:2,badge:.5469,by:.5944},{f:26,q:"low",fog:2,badge:.5437,by:.5944},{f:27,q:"medium",fog:2,badge:.5437,by:.5944},{f:28,q:"medium",fog:2,badge:.5437,by:.5944},{f:29,q:"medium",fog:2,badge:.5406,by:.6},{f:30,q:"medium",fog:2,badge:.5406,by:.6},{f:31,q:"medium",fog:1,badge:.5406,by:.6,lx:.1094,rx:.9406,ly:.4333,d:.8313},{f:32,q:"medium",fog:1,badge:.5375,by:.6,lx:.1094,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8313},{f:33,q:"medium",fog:1,badge:.5375,by:.6,lx:.1094,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8313},{f:34,q:"high",fog:1,badge:.5344,by:.6056,lx:.1094,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8313},{f:35,q:"high",fog:1,badge:.5344,by:.6056,lx:.1,rx:.9406,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8406},{f:36,q:"high",fog:1,badge:.5344,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:37,q:"high",fog:1,badge:.5313,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:38,q:"high",fog:0,badge:.5313,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:39,q:"high",fog:0,badge:.5313,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:40,q:"high",fog:0,badge:.5281,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:41,q:"high",fog:0,badge:.5281,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:42,q:"high",fog:0,badge:.5281,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:43,q:"high",fog:0,badge:.525,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:44,q:"high",fog:0,badge:.525,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:45,q:"high",fog:0,badge:.525,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:46,q:"high",fog:0,badge:.5219,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344},{f:47,q:"high",fog:0,badge:.5219,by:.6056,lx:.1,rx:.9344,ly:.4333,x:.5,y:.5389,w:1,h:.9222,clip:"LRB",d:.8344}],"05":[{f:0,x:.7109,y:.55,w:.1781,h:.1889,lx:.6406,rx:.7625,ly:.55,d:.1219},{f:1,x:.7031,y:.5472,w:.1938,h:.2167,lx:.6281,rx:.7562,ly:.5444,d:.1281},{f:2,x:.6891,y:.5472,w:.2406,h:.2389,lx:.5906,rx:.7469,ly:.5389,d:.1563},{f:3,x:.6766,y:.5472,w:.2906,h:.2833,lx:.55,rx:.7469,ly:.5278,d:.1969},{f:4,x:.6531,y:.5472,w:.3563,h:.3389,lx:.4969,rx:.7312,ly:.5278,d:.2344},{f:5,x:.6203,y:.5472,w:.4656,h:.4167,lx:.4188,rx:.7188,ly:.5222,d:.3},{f:6,x:.5469,y:.5639,w:.6875,h:.5833,lx:.2562,rx:.65,ly:.5167,d:.3937},{f:7,x:.4547,y:.5861,w:.9094,h:.8278,rx:.4219,ly:.5,clip:"LB"},{f:8,x:.4281,y:.5,w:.8562,h:1,clip:"LTB"},{f:9,x:.2359,y:.5,w:.4719,h:1,clip:"LTB"},{f:10}],"09":[{f:0,x:.6547,y:.5194,w:.1469,h:.1389,lx:.5906,ly:.5111},{f:1,x:.6547,y:.5194,w:.1531,h:.1389,lx:.5906,ly:.5111},{f:2,x:.6531,y:.5194,w:.1563,h:.1389,lx:.5906,ly:.5111},{f:3,x:.6531,y:.5222,w:.1625,h:.1444,lx:.5906,ly:.5111},{f:4,x:.6531,y:.5222,w:.1688,h:.1444,lx:.5875,ly:.5111},{f:5,x:.6531,y:.5222,w:.175,h:.1444,lx:.5844,ly:.5111},{f:6,x:.65,y:.5222,w:.1812,h:.1444,lx:.5813,ly:.5111},{f:7,x:.6469,y:.5222,w:.1875,h:.1444,lx:.575,ly:.5111},{f:8,x:.6438,y:.525,w:.1938,h:.15,lx:.5719,ly:.5111},{f:9,x:.6406,y:.5222,w:.2,h:.1556,lx:.5656,ly:.5111},{f:10,x:.6359,y:.5222,w:.2031,h:.1556,lx:.5594,ly:.5111},{f:11,x:.6312,y:.5194,w:.2125,h:.1611,lx:.55,ly:.5111},{f:12,x:.6266,y:.5167,w:.2219,h:.1667,lx:.5437,ly:.5111},{f:13,x:.6219,y:.5139,w:.2313,h:.1722,lx:.5344,ly:.5111}]},shutter:`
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
`,horizon:new URL("./horizon.webp",import.meta.url).href,skies:[new URL("./sky.webp",import.meta.url).href],audio:null},length=18,smooth3=(a,b,x)=>{let f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)},bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0)),seed=1119;function random(){return seed=seed*16807%2147483647,seed/2147483647}async function create(canvas){let renderer=new T16.WebGLRenderer({canvas,antialias:!1,powerPreference:"high-performance",preserveDrawingBuffer:location.search.includes("capture")}),scene=new T16.Scene,cam=new T16.PerspectiveCamera(32,16/9,.012,1400),future=cam.clone(),gl=renderer.getContext(),RT=new T16.WebGLRenderTarget(1280,720,{type:renderer.extensions.has("EXT_color_buffer_float")?T16.HalfFloatType:T16.UnsignedByteType,samples:Math.min(4,renderer.capabilities.maxSamples),depthTexture:new T16.DepthTexture(1280,720)}),grains=new T16.DataTexture(Uint8Array.from({length:512*512*4},()=>random()*256),512,512);grains.generateMipmaps=!0,grains.wrapS=grains.wrapT=T16.RepeatWrapping,grains.minFilter=T16.LinearMipmapLinearFilter,grains.magFilter=T16.LinearFilter,grains.needsUpdate=!0;let U={weather:{value:weatherMap()},bodyColor:{value:new T16.Vector3(.36,.004,.009)},sweep:{value:0},green:{value:0},edition:{value:0}};for(let k of"variant track seconds cut led inspect clock sid u smoke travel displacement skyid level glass axis".split(" "))U[k]={value:0};for(let[k,value]of Object.entries({grains,tint:new T16.Color,sun:new T16.Vector3,panorama:null,sceneTex:RT.texture,depthTex:RT.depthTexture,eyeAt:cam.position,worldFromClip:new T16.Matrix4,nextClip:new T16.Matrix4,beamLens:new T16.Vector4,h1:new T16.Vector3,h2:new T16.Vector3,flare:new T16.Vector3}))U[k]={value};Object.assign(U,skyUniforms(),makeShadows());let post=new T16.Scene,flat=new T16.OrthographicCamera(-1,1,1,-1,0,1);post.add(new T16.Mesh(new T16.PlaneGeometry(2,2),new T16.ShaderMaterial({depthWrite:!1,depthTest:!1,uniforms:U,vertexShader:`
 varying vec2 q;
 void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 q;uniform sampler2D sceneTex,grains;
 uniform vec3 h1,h2,flare,sun;
 uniform float track,clock,sid,variant,cut,seconds,edition;
 float noise2(vec2 p){return textureLod(grains,p/512.,0.).r;}
 ${data.shutter}
 ${data.lens}
 ${bank}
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
 }`})));let[gltf,forward,...skies]=await Promise.all([new GLTFLoader().parseAsync(shared.model,""),...[data.horizon,...data.skies].map(url=>new T16.TextureLoader().loadAsync(url))]);forward.colorSpace=T16.SRGBColorSpace,U.openLand={value:forward};for(let tex of skies)tex.colorSpace=T16.SRGBColorSpace,tex.wrapS=T16.RepeatWrapping,tex.anisotropy=4;let model=gltf.scene,hull=[],ao=shared.occlusion;scene.add(model),scene.updateMatrixWorld(!0);let offset=0;if(model.traverse(m=>{if(!m.isMesh)return;let p=m.geometry.attributes.position,n=p.count*2;m.geometry.setAttribute("bakedAccess",new T16.BufferAttribute(ao.subarray(offset,offset+n),2,!0)),offset+=n;for(let i=0;i<p.count;i+=23)hull.push(new T16.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld))}),offset!==382222)throw Error("AO layout mismatch "+offset);let wheels=[];for(let tag of["fl","fr","rl","rr"]){let wh=model.getObjectByName("wheel_"+tag),pivot=new T16.Group;pivot.position.set(tag[0]=="f"?1.4808:-1.3914,tag[1]=="l"?.79465:-.79465,.3361),model.add(pivot);let parts2=[];wh.traverse(o=>{o.isMesh&&["Rim","HubMark","Insert","Rotor","Tire1Mtl"].includes(o.material.name)&&parts2.push(o)}),parts2.forEach(o=>pivot.attach(o)),wheels.push(pivot)}let inside=makeInside(scene,model,U),shell=bindCar(model,U);mountSky(scene,U);let road=makeRoad(scene,U,skyGLSL),acoustics=makeSound(scene,U),updateEffects=kinetics(scene,U,random),wake=addWake(scene,U,random),driftUpdate=drift(scene,U),trees=makeTrees(scene,U),towers=makeTurbines(scene,U),meadow=makeMeadow(scene,U),aim=createRig(data.times,data.tracks,hull);function pose(camera,t,edit){camera.near=.012;let d=plan(edit,t,camera.aspect),f=Math.min(512.99999,Math.max(0,t*25)),time=data.times.find(c=>f<c.end),st=aim(camera,time,f,0),k=d.blend;if(k>0){let q=d.q,old=camera.quaternion.clone(),eye=camera.position.clone(),h=q.r*Math.cos(q.pitch);camera.position.set(h*Math.cos(q.yaw),h*Math.sin(q.yaw),.8+q.r*Math.sin(q.pitch)),camera.up.set(0,0,1),camera.lookAt(q.x,q.y,q.z),camera.rotateZ(q.bank),camera.position.lerp(eye,1-k),camera.quaternion.slerp(old,1-k);let dx=camera.projectionMatrix.elements[8],dy=camera.projectionMatrix.elements[9],fov=Math.atan(q.span)*360/Math.PI;camera.fov+=(fov-camera.fov)*k,camera.updateMatrixWorld(!0),camera.updateProjectionMatrix(),camera.projectionMatrix.elements[8]=dx*(1-k)-2*q.cx*k,camera.projectionMatrix.elements[9]=dy*(1-k)+2*q.cy*k,camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}return d.action&&lock(camera,d.action,hull),t>20.5&&(st.grit=0),t>=18.52&&(st.travel=d.x,st.clock=t-18.52,st.smoke*=1-smooth3(19.98,21.27,t)),{d,st,time}}function handoff(c,d){let{x,y,z}=c.position,P=c.projectionMatrix.elements;return{angle:d.x/.3361,pose:{yaw:Math.atan2(y,x),pitch:Math.atan2(z-.8,Math.hypot(x,y)),r:Math.hypot(x,y,z-.8),x:0,y:0,z:.715,bank:0,span:1/P[5],cx:-P[8]/2,cy:P[9]/2}}}let endpoint=cam.clone();function anchor(aspect){endpoint.aspect=aspect;let d=plan(2,end+length,aspect);return lock(endpoint,d.action,hull),handoff(endpoint,d)}let width=0,height=0;function render(t,edit=0,w=1280,h=Math.round(w*9/16),inspect=0,guide=null,shutter=1){(width!==w||height!==h)&&(width=w,height=h,renderer.setSize(w,h,!1),RT.setSize(w,h),cam.aspect=future.aspect=w/h);let{d,st,time}=pose(cam,t,edit),variant=1,rush=+time.id<6,dt=+time.id>=44||t+.014<time.end/25?.014:-.014,nx=pose(future,t+dt,edit);if(nx.d.segment!==d.segment&&(nx=pose(future,t-dt,edit)),guide)for(let c of[cam,future]){if(c.up.set(0,0,1),guide.focus!=null){let k=1-guide.focus,old=c.quaternion.clone(),{x,y,z}=c.position,pitch=Math.atan2(z-.7,Math.hypot(x,y)),rr=Math.hypot(x,y,z-.7),R=Math.max((rr+(Math.max(4.85,Math.min(7.4,rr))-rr)*k)*guide.r,Math.min(rr,3.15)),yaw=Math.atan2(y,x)+guide.yaw*smooth3(0,.67,k),a=Math.max(-Math.asin(Math.min(1,.61/R)),Math.min(1.47,pitch+guide.pitch*k)),dx=c.projectionMatrix.elements[8],dy=c.projectionMatrix.elements[9];c.position.set(Math.cos(yaw)*Math.cos(a)*R,Math.sin(yaw)*Math.cos(a)*R,.7+Math.sin(a)*R),c.lookAt(0,0,.7),c.quaternion.slerp(old,1-k),c.fov+=(33-c.fov)*k,c.updateMatrixWorld(!0),c.updateProjectionMatrix(),c.projectionMatrix.elements[8]=dx*(1-k)-2*guide.cx,c.projectionMatrix.elements[9]=dy*(1-k)+2*guide.cy,c.projectionMatrixInverse.copy(c.projectionMatrix).invert();continue}else if(guide.forward)c.position.set(2.51,0,1.21),c.lookAt(64,0,2.22),c.fov=39;else{let{yaw,pitch,r}=guide;c.position.set(r*Math.cos(pitch)*Math.cos(yaw),r*Math.cos(pitch)*Math.sin(yaw),.74+r*Math.sin(pitch)),c.lookAt(0,0,.72),c.fov=Math.atan(Math.tan(.248)*Math.max(1,1.75/c.aspect))*360/Math.PI}c.updateMatrixWorld(!0),c.updateProjectionMatrix()}U.worldFromClip.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse),U.nextClip.value.multiplyMatrices(future.projectionMatrix,future.matrixWorldInverse),U.displacement.value=(nx.st.travel-st.travel)*shutter,U.tint.value.set([16756053,6675455,12355327][variant]);let dawn=Math.PI-.188,season=smooth3(25.15,27.05,t),altitude=.13716+season*(lightRig[edit][1]-.13716),az=dawn+season*(lightRig[edit][0]-dawn),sun=U.sun.value.set(Math.cos(az)*Math.cos(altitude),Math.sin(az)*Math.cos(altitude),Math.sin(altitude)),values={track:st.travel,travel:st.travel,variant,seconds:t,panorama:skies[0],green:smooth3(29.92,31.18,t),edition:edit,cut:d.cut,led:smooth3(.01,.45,d.strip)*d.dim,inspect,sid:rush?4:+time.id,clock:st.clock,u:rush?t/2.36:st.t,smoke:st.smoke*(variant===1?.33:.73),level:st.light,skyid:st.sky,glass:0,axis:st.offset};for(let k in values)U[k].value=values[k];function project(point,strength,out){let p=point.applyMatrix4(cam.matrixWorldInverse),depth=-p.z;return p.applyMatrix4(cam.projectionMatrix),out.set(p.x*.5+.5,p.y*.5+.5,depth>0?strength:0),depth}let facing=sun.dot(cam.getWorldDirection(new T16.Vector3));project(sun.clone().multiplyScalar(100).add(cam.position),smooth3(.79,.965,facing)*(1-d.cut),U.flare.value);for(let side of[1,-1]){let at=new T16.Vector3(2.012,side*.645,.651),view=cam.position.clone().sub(at).normalize(),source=side>0?U.h1.value:U.h2.value,z=project(at,smooth3(1.72,2.47,cam.position.x),source),on=view.x*.997+side*view.y*.065-view.z*.033,beam=smooth3(.29,.88,view.x+.33*side*view.y)*(.27+.73*smooth3(.815,.998,on)),scale=Math.min(2.1,Math.max(.24,Math.sqrt(.041*cam.projectionMatrix.elements[5]/Math.max(.06,z)/.048)));U.beamLens.value.setComponent(side>0?0:2,beam),U.beamLens.value.setComponent(side>0?1:3,scale)}for(let wheel of wheels)wheel.rotation.y=st.travel/.3361;trees(),towers(),driftUpdate(d),meadow&&meadow(d),wake.visible=rush,updateEffects(st),inside(d),acoustics(d),road(d),shell(d.cut),renderer.setRenderTarget(RT),renderer.render(scene,cam),renderer.setRenderTarget(null),renderer.render(post,flat);let id=t<20.52?time.id:t<gate?"canopy":t<gate+3.81?"focus":t<end?"light":"meadow";return{t,variant,edit,id:d.action?d.action.clip:id,frame:Math.floor(t*25),travel:st.travel,cut:d.cut,eye:cam.position.toArray(),angle:wheels[0].rotation.y,rig:d.action??d.q,join:t>=end+length-1?handoff(cam,d):null}}function paint(hex){!/^#[0-9a-f]{6}$/i.test(hex)||hex.toLowerCase()==="#bd1028"?U.bodyColor.value.set(.36,.004,.009):U.bodyColor.value.fromArray(new T16.Color(hex).toArray().map((x,i)=>.002+x*[.71,.78,.66][i]))}for(let t of[25.4,28.57,35.4,44.8,3.1,.02])render(t,2,800,450);if(gl.isContextLost())throw Error("WebGL context lost");return{render,paint,anchor,length,music:data.audio,times:data.times}}installTour(data,create,bytes,gate,end);
