// User storyboard skies are sampled as distant angular environment only.
// All foreground geometry, runway, keylight, moving glass and particles are rendered in 3D.
export const utils=`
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
`
export const vert=`
varying vec3 N,P;varying vec2 V;
void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;N=mat3(modelMatrix)*normal;V=uv;gl_Position=projectionMatrix*viewMatrix*p;}
`
export const finish=utils+`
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
`
export const land=utils+`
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
`
export const hangar=utils+`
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
`
