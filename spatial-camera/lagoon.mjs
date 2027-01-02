const ae=[`varying vec3 w;
uniform sampler2D glacier;
uniform float zone;
uniform vec3 sun;
uniform float seconds;
uniform vec3 rightDir,farDir;
uniform vec4 period;
uniform float bake;
const float PI=3.14159265;
uniform sampler2D lightField;
uniform float sunGain;
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
varying vec2 tex;
`,`float hash(vec2 p){
vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
p3+=dot(p3,p3.yzx+33.33);
return fract((p3.x+p3.y)*p3.z);
}
`,`float noise(vec2 p){
vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
`,`float breeze(){return seconds*(zone<.5?.0027:zone<1.5?.0053:-.0033);}
`,`vec3 panorama(float a,float v) {
float x=5.*a/(2.*PI)+.455+.047*sin(3.*a)+.019*sin(6.*a);
float ph=fract(x);
float side=smoothstep(.19,1.27,1.-cos(a));
float crease=.43*sin(a*3.0+1.3)+.29*sin(a*7.0)-.37*sin(a*2.0);
float k=.594-v;
float y=clamp(v+side*.255*crease*k*smoothstep(.0,.15,k),.006,.994);
vec2 uv=vec2(.112+.772*ph,y);
vec2 dx=vec2(.772*dFdx(x),dFdx(y)),dy=vec2(.772*dFdy(x),dFdy(y));
dx.x=clamp(dx.x,-.014,.014);dy.x=clamp(dy.x,-.014,.014);
vec3 base=textureGrad(glacier,uv,dx,dy).rgb;
if(ph<.144)base=mix(textureGrad(glacier,uv+vec2(.772,0.),dx,dy).rgb,base,smoothstep(0.,.144,ph));
float l=dot(base,vec3(.28,.56,.16));
float cool=(1.-smoothstep(.09,.5,ph))*smoothstep(.0,.12,ph);
base=mix(base,l*vec3(.79,.963,1.17),.78*cool);
vec3 ray=rightDir*sin(a)+farDir*cos(a);
float glow=exp(-4.5*length(ray-sun));
return mix(base,vec3(1.,.74,.54)*(.06+.96*l),.54*glow);
}
`,`vec3 grade(vec3 c,float sky,float h,float sunlit){
float l=dot(c,vec3(.25,.58,.17));
vec3 glow=vec3(1.,.59,.29)*sunlit;
vec3 warm=(.42+.58*c.r)*vec3(.98,.58,.4);
vec3 dawn=c*vec3(1.02,.886,.958)+warm*pow(l,3.)*.25+vec3(.19,.046,.06)*sky;
vec3 eve=c*vec3(.81,.51,.61)+l*l*vec3(.38,.178,.07)+vec3(.125,.055,.043)*sky;
vec3 night=c*vec3(.16,.29,.42)+pow(l,5.)*vec3(.165,.21,.25);
float upper=smoothstep(0.,.25,h);
dawn=mix(dawn,dawn*vec3(.64,.73,.94),upper*.53);
eve=mix(eve,vec3(.14,.115,.28)+c*.21,upper*.9);
night=mix(night,vec3(.013,.035,.114)+c*.045,sky*(.66+.32*upper));
return period.x*(dawn+.31*glow)+period.y*(c+.072*glow)+
period.z*(eve+.59*glow)+period.w*night;
}
`,`vec3 radiance(vec3 c, float glare){
return mix(c,pow(max(c,vec3(0.)),vec3(2.2))*1.36+glare*vec3(1.6,1.4,1.2),bake);
}
`,`float angle(vec3 d){return atan(dot(d,rightDir),dot(d,farDir));}
`,`vec3 solar(float d, float h){
float aureole=exp(-d*17.);
float disk=1.-smoothstep(.0055,.0083,d);
vec3 c=vec3(1.,.71,.476)*(.16*aureole+.28*exp(-d*63.));
c+=vec3(1.,.96,.88)*disk;
return c*(1.-period.w)*smoothstep(-.003,.024,h);
}
`,`vec3 glowSample(float az,float h,float lod){
return textureLod(lightField,vec2(az*.5+.5,h/.78),lod).rgb;
}
`,`vec2 lightSpace(vec3 p){
vec2 l=normalize(sun.xy);
vec2 g=p.xy-sun.xy*(p.z/max(.025,sun.z));
return vec2(dot(g,vec2(l.y,-l.x)),dot(g,l)*sunFlow.w)*sunFlow.x;
}
`,`vec2 projectCloud(vec2 eye,vec3 dir){
return eye+lightSpace(dir)*(1.08/(sunFlow.x*max(.59,.646+1.24*dir.z)));
}
`,`vec2 cloudUV(vec2 q){
return vec2(q.x+.23*q.y,q.y-.20*q.x)+cloudPath.xy;
}
`,`vec2 upperUV(vec2 q){
return vec2(.44*q.x-.26*q.y,1.19*q.y+.08*q.x)+cloudPath.zw;
}
`,`float gapFraction(float low,float high){
return smoothstep(.302,.711,1.-mix(low,high,cloudAir.x)+cloudAir.y);
}
`,`float gapAt(vec2 q){
return gapFraction(textureLod(cloudAtlas,cloudUV(q),0.).r,textureLod(cloudAtlas,upperUV(q),0.).b);
}
`,`vec3 skyStars(vec3 d,float scale,float threshold){
vec2 uv=d.xy/(1.+d.z)*scale;
vec2 cell=floor(uv);
vec2 delta=fract(uv)-.17-.66*vec2(hash(cell+18.42),hash(cell+36.23));
float r=hash(cell+31.538);
float a=smoothstep(threshold,1.,r);
float rad=dot(delta,delta);
vec3 tint=mix(vec3(.62,.8,1.),vec3(1.,.84,.62),hash(cell+.65));
return tint*a*(.84*exp(-rad*220.)+.12*exp(-rad*28.));
}
`,`vec3 distantShade(vec3 rgb,vec3 dir,float clearance){
vec2 q=lightSpace(cameraPosition);
float rise=smoothstep(-.23,.097,dir.z+.106*clearance);
float reach=mix(.079,.794,rise);
vec3 ray=vec3(dir.xy,max(-.029,dir.z*.74+.049*clearance));
float gap=gapAt(q+lightSpace(ray)*(reach/sunFlow.x));
float lum=dot(rgb,vec3(.24,.68,.08));
float weight=(1.-.63*smoothstep(.76,1.,lum))*(.67+.33*smoothstep(.04,.26,lum));
float gain=(gap-.579)*(.29+.12*cloudAir.z)*cloudAir.w*weight;
return rgb*(1.+gain*vec3(1.14,.90,.644)*sunInfo.x);
}
`,`vec3 exposureWind(vec3 dir,float clearance){
float tick=sunFlow.y*5.04+.054*sunFlow.z;
float v=sin(dot(dir,vec3(2.76,-3.3,2.95))+.52*sunFlow.z);
float at=tick+.117*v;
vec2 age=fract(vec2(at,at+.5)+.5)-.5;
float f=smoothstep(.07,.93,abs(2.*age.x));
float smear=(.073+.072*smoothstep(.02,.34,dir.z))*mix(.76,1.12,cloudAir.z);
float shield=smoothstep(.017,.105,clearance);
return vec3(age*smear*shield, f);
}
`,`vec3 skyAir(vec3 col,vec3 dir,float clearance){
if(bake>.5||sunInfo.x<.001)return col;
float d=length(dir-sun);
float mask=smoothstep(-.001,.036,clearance);
float visible=smoothstep(-.005,.007,clearance);
float fade=smoothstep(-.206,.052,clearance);
float luma=dot(col,vec3(.24,.68,.08));
float daylight=sunInfo.x;
vec2 side=normalize(vec2(sun.y,-sun.x));
vec2 around=vec2(dot(dir.xy,side),dir.z-sun.z);
float temperature=sunDay.w-.60;
float headroom=1.-mask*.985*smoothstep(.655,.952,luma);
if(0.>.5)col*=1.+temperature*vec3(.174,.012,-.168)*(.75+.36*mask)*daylight*headroom;
if(mask<.999)col=mix(distantShade(col,dir,clearance),col,mask);
if(clearance<=-.206)return col;
vec2 eye=lightSpace(cameraPosition);
float opening=gapAt(eye);
float windLevel=cloudAir.z;
vec3 warm=mix(vec3(1.,.88,.69),vec3(1.,.57,.276),sunDay.w*.56+period.z*.51);
float rim=exp2(-d*10.);
if(mask>.0001){
vec2 q=projectCloud(eye,dir);
vec4 low=textureLod(cloudAtlas,cloudUV(q),0.);
vec4 high=textureLod(cloudAtlas,upperUV(q),0.);
float gap=gapFraction(low.r,high.b);
float mass=clamp(1.-gap+1.29*(low.g-low.r),0.,1.);
vec2 threads=vec2(.43*q.x+.26*q.y,1.73*q.y+.28*q.x);
vec4 curl=textureLod(cloudAtlas,threads+cloudPath.zw+.018*low.ba,0.);
float lace=smoothstep(.274,.797,curl.g+.37*(curl.a-.5))*(.28+.72*high.b);
float front=skyDeck.x*(.54+.46*windLevel);
float silver=4.*mass*(1.-mass)*(.5+.78*low.a);
float body=(gap-.60)*(.16+.16*windLevel)*front;
vec3 air=col*(1.+body*vec3(1.04,.94,.82));
vec3 base=mix(vec3(.682,.742,.827),vec3(.245,.315,.405),windLevel);
base*=.79+.31*low.g+.32*high.b;
base+=warm*(.08+.42*rim)*silver;
float veil=mass*front*(.18+.145*windLevel);
air=mix(air,base,veil);
vec3 frost=mix(vec3(.85,.915,1.),warm,.27+.42*rim);
air=mix(air,frost,lace*(.255-.111*windLevel)*(.42+cloudAir.x)*(1.-.65*mass));
air+=vec3(.078,.083,.089)*silver*front*(.39+rim)*(1.-luma*.74);
float bright=.55+.45*smoothstep(.38,.978,luma);
float screen=(1.-gap)*(.43+.57*(1.-opening));
air*=1.-.231*bright*screen*min(1.,1.53*rim)*front;
air+=vec3(.037,.016,.002)*bright*screen*front*rim;
col=mix(col,air,mask*daylight);
}
if(d<.62){
float scatter=0.;
if(around.y<.015){
float spread=around.x/(.028+abs(around.y));
float az=atan(spread);
float apertureAt=gapAt(eye+vec2(.218*az,.041*az));
float plume=smoothstep(-.013,.078,-around.y)*(1.-smoothstep(.079,.46,d));
scatter=plume*(.029+.109*apertureAt*apertureAt)*(.25+.75*opening)*sunDay.z*fade*skyDeck.y;
}
float notch=smoothstep(.146,.944,opening)*(.59+.41*smoothstep(.24,.88,opening));
float mist=(.13*rim+.156*exp2(-d*37.))*(.18+.82*opening)*mask;
float shape=exp2(-d*81.)*visible;
float disk=(1.-smoothstep(.0041,.0084,d))*visible;
vec3 shaft=warm*(scatter+mist)+vec3(1.,.91,.78)*(.51*shape+(1.21-.23*windLevel)*disk)*notch*sunDay.z;
col+=shaft*daylight*sunInfo.y*(1.-min(.82,luma*.62))*(1.-smoothstep(.52,.62,d));
}
return col;
}
`,`void main(){
vec3 dir=normalize(w-cameraPosition);
float a=angle(dir),h=dir.z;
float flow=breeze()+(seconds-13.)*(skyDeck.z-1.)*(zone<.5?.0027:zone<1.5?.0053:-.0033)*sunInfo.x*(1.-bake);
float segment=fract(5.*tex.x/(2.*PI)+.455+.047*sin(3.*tex.x)+.019*sin(6.*tex.x));
float cut=.454-.067*smoothstep(.0,.24,segment)-.036*smoothstep(.49,.79,segment);
cut+=.024*smoothstep(.86,1.,segment);
float edge=min(segment,1.-segment);
cut=mix(.39,cut,smoothstep(.0,.13,edge));
float iceClearance=(cut-tex.y)*.475;
vec3 c=panorama(tex.x,tex.y);
if(bake<.5&&iceClearance>.012&&period.w<.9999){
vec3 drift=exposureWind(dir,iceClearance+.016);
vec2 crosswind=normalize(vec2(sun.y,-sun.x));
vec2 velocity=vec2(dot(vec2(dir.y,-dir.x),crosswind),dot(dir.xy,crosswind)*h/.475);
vec2 q=vec2(tex.x,tex.y);
vec2 p=q-velocity*drift.x*.76,j=q-velocity*drift.y*.76;
vec3 moving=mix(panorama(p.x,p.y),panorama(j.x,j.y),drift.z);
c=mix(c,moving,smoothstep(.012,.071,iceClearance)*(1.-period.w)*.84);
}
float rimAir=(1.-smoothstep(.0,.13,abs(h)))*(.12+.18*(1.-dot(dir,sun)));
c=mix(c,vec3(.64,.778,.88),rimAir);
c+=vec3(1.,.49,.21)*exp(-7.*distance(dir,sun))*.175*sunGain*(1.-period.w);
c-=vec3(.092)*smoothstep(.65,1.,c.r)*(1.-smoothstep(.14,.34,tex.y));
float sky=1.-smoothstep(.28,.42,tex.y);
c=mix(c,mix(c,vec3(.13,.41,.71),.7),smoothstep(.244,.48,h));
float d=distance(dir,sun);
c=grade(c,sky,h,exp(-d*5.5));
float right=dot(dir,rightDir),offshore=dot(dir,farDir);
vec2 wind=vec2(right+.43*offshore,offshore-.43*right);
wind.x-=flow*.91;wind.y-=flow*.11;
float cirrus=noise(wind*vec2(3.2,10.))+noise(wind*vec2(9.,25.))*.32;
float bank=h-.46-.19*right+.075*offshore+.125*(cirrus-.66);
float cloud=(1.-smoothstep(.014,.189,abs(bank)))*(.48+.55*cirrus);
float upper=smoothstep(.25,.91,h);
vec3 high=period.x*vec3(.16,.315,.555)+period.y*vec3(.105,.303,.559)
+period.z*vec3(.089,.105,.241)+period.w*vec3(.012,.026,.080);
vec3 vapour=period.x*vec3(.92,.63,.52)+period.y*vec3(.7,.86,.98)
+period.z*vec3(.96,.45,.35)+period.w*vec3(.018,.104,.133);
float remote=smoothstep(.14,1.21,1.-cos(a));
float layer=remote*smoothstep(.095,.2,h);
c=mix(c,high,upper*.92);
c=mix(c,mix(high,vapour,.22+.35*(1.-smoothstep(.08,.27,h))+.16*cirrus),layer*.48);
c=mix(c,vapour,clamp(cloud*.81*smoothstep(.212,.335,h),0.,.85));
vec3 light=vec3(0.);
if(period.w>.0001){
float skyEdge=smoothstep(.074,.133,h);
vec3 stars=skyStars(dir,178.,.94)+skyStars(dir,319.,.959)*.56;
vec3 clearSky=mix(vec3(.064,.108,.202),vec3(.009,.014,.052),smoothstep(.085,.46,h));
float wisps=noise(vec2(right*4.5+flow,offshore*3.9+h*13.));
clearSky+=vec3(.027,.028,.052)*(wisps-.35);
light=glowSample(a,h,.16);
vec3 spill=glowSample(a,.208,5.3);
float nebula=smoothstep(.31,.78,wisps)*.27;
vec3 above=clearSky+light*(.87-nebula)+stars*(1.-nebula)*smoothstep(.105,.159,h);
vec3 below=c*vec3(.85,1.,1.04)+spill*vec3(.21,.28,.22)*smoothstep(.036,.16,c.b);
c=mix(c,mix(below,above,skyEdge),period.w);
}
float rho=1.-smoothstep(.035,.32,d);
c=mix(c,c/(1.+max(c-.52,vec3(0.))*.72),rho*.95*(1.-bake));
if(bake>.5)c+=solar(d,h)*.08*sunGain;
else c=skyAir(c,dir,iceClearance);
if(bake>.5){
float horizon=exp(-abs(h-.094)*12.);
c*=.91+.47*horizon;
c+=period.w*vec3(.10,.24,.31)*horizon;
}
vec3 hdr=radiance(c,1.7*(1.-period.w)*exp(-d*21.));
if(bake>.5){
float snow=smoothstep(.29,.84,dot(c,vec3(.24,.67,.09)));
float rim=exp(-abs(bank)*36.)*smoothstep(.23,.39,h);
hdr*=.79+.91*snow;
hdr+=vapour*vapour*(.93*rim+.37*cloud)*smoothstep(.20,.34,h);
hdr+=period.w*vec3(.008,.018,.037);
}
gl_FragColor=vec4(hdr,1.);
}
`,`varying vec3 w;
uniform sampler2D glacier;
uniform float zone;
uniform vec3 sun;
uniform sampler2D shadowField;
uniform vec3 rightDir,farDir;
uniform vec4 period;
uniform float bake;
const float PI=3.14159265;
uniform sampler2D lightField;
uniform float sunGain;
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir;
uniform sampler2D cloudAtlas;
uniform vec4 terrain;
uniform sampler2D mirrorMap;uniform vec2 wetWindow;
uniform vec4 roadLights;
uniform vec3 streetHeads[2];
uniform vec2 pixels; uniform float distanceM;
`,`float sunlightBlocked(vec3 pos, bool ice){
vec2 pt=pos.xy-sun.xy*((pos.z+.008)/sun.z);
float extent=max(abs(pt.x),abs(pt.y));
if(extent>=29.95)return 0.;
vec2 uv=.5+pt/60.;
float blur=ice?clamp(.36+length(pos.xy)*.22,.6,3.25):.15;
float fade=1.-smoothstep(22.,29.95,extent);
vec2 z=textureLod(shadowField,uv,blur).rg;
if(ice)return fade*z.g*smoothstep(.001,.033,z.x*5.);
float offset=pos.z+.008;
float shade=smoothstep(.018,.077,5.*z.x-offset);
vec2 stride=vec2(.00128,0.);
shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv+stride,.3).x-offset);
shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv-stride,.3).x-offset);
shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv+stride.yx,.3).x-offset);
shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv-stride.yx,.3).x-offset);
return fade*.2*shade;
}
`,`float gapForLight(float key){
return clamp((key-sunDay.x)/max(.01,sunDay.y-sunDay.x),0.,1.);
}
`,`float keyThroughCloud(vec3 point){
if(bake>.5)return .814;
return mix(sunDay.x,sunDay.y,gapAt(lightSpace(point)));
}
`,`float wetImage(vec3 light,vec3 eye,vec2 p,vec2 grain,vec2 pixel,float width,float rough){
vec2 d=eye.xy-light.xy;
float len=max(.01,length(d));
vec2 axis=d/len;
vec2 dv=p-light.xy;
float focus=len*light.z/max(.04,eye.z+light.z);
float t=dot(dv,axis);
float visible=smoothstep(.015,.34,t)*(1.-smoothstep(len*.87,len,t));
float spread=width+(.013+.014*rough)*max(0.,t);
float x=dot(dv,vec2(-axis.y,axis.x));
float y=t-focus;
float size=clamp(.21+.334*focus,.27,2.95)*rough;
float dx=(x+grain.x*spread*.913*rough)/spread;
float dy=(y+grain.y*size*.72)/(size+.056);
float footprint=.25*length(pixel)/max(.05,spread);
float aa=1.+min(6.,footprint*footprint);
float core=1./(aa+.97*dx*dx+2.1*dy*dy);
float skirt=1./(aa+.21*dx*dx+.31*dy*dy);
return visible*(.68*core*core+.32*skirt*skirt)*(.67+.33*smoothstep(.32,2.,focus));
}
`,`float amberTap(vec2 uv,vec2 margin){
vec4 p=textureLod(mirrorMap,clamp(uv,margin,wetWindow-margin),0.);
return smoothstep(.091,.41,p.g)*smoothstep(.042,.34,p.r-p.b)*smoothstep(.014,.18,p.g-p.b)*p.a;
}
`,`vec3 roadReturn(vec3 w,vec3 land,vec2 wet,vec2 pixel,vec2 warp,vec2 rings,
vec2 uv,vec2 texels,float coverage,float crack,float facing){
float k=0.;
bool ice=k==0.,rain=k==8.,quay=k==9.;
float dip=roadLights.x,tail=roadLights.y;
float night=period.w,dusk=period.z/.64;
float dark=night+.76*dusk;
vec3 cool=vec3(.755,.88,1.);
vec3 ruby=vec3(1.,.061,.017);
vec3 gold=vec3(1.,.616,.28);
vec3 outLight=vec3(0.);
float bounce=clamp(.79+.61*wet.y+.31*warp.x,.48,1.15);
float height=clamp(roadLights.w,-.125,.18);
vec3 eye=cameraPosition;
eye.z+=.008;
vec2 p=w.xy;
if(dip>.001&&p.x>1.99&&p.x<11.6){
float x=p.x-1.954;
vec2 b=vec2((abs(p.y)-.762-.033*x)/(.18+.239*x),(.65+height-.171*x)/(.16+.118*x));
float light=exp2(-1.52*b.x*b.x-1.06*b.y*b.y)*smoothstep(.09,1.5,x)*(1.-smoothstep(4.,9.64,x));
outLight+=cool*dip*(.088+.049*night)*bounce*light;
}
float wetness=ice?1.-.29*crack:wet.x;
if(wetness<.035)return outLight;
float rough=ice?.66:rain?1.34:quay?1.26:k==1.?1.11:.99;
vec2 grain=warp*(ice?.395:.811)+rings*(rain?3.86:0.);
float glints=clamp(.97+wet.y*2.45+grain.x*.92+grain.y*.71,.13,1.56);
float sheen=ice?wetness*.638*mix(1.,glints,.58):
wetness*glints*(rain?1.46:quay?1.77:k==1.?1.82:1.43);
float gate=1.-smoothstep(.49,.998,facing);
float fade=smoothstep(.002,.016,facing);
float side=smoothstep(.77,.92,abs(p.y));
float clear=max(side,smoothstep(1.96,2.31,abs(p.x)));
vec3 reflected=vec3(0.);
if(clear>.001&&abs(p.x)<19.&&abs(p.y)<17.){
for(int j=0;j<2;j++){
float s=j==0?1.:-1.;
vec3 f=vec3(1.954,s*.762,.65+height);
vec3 b=vec3(-2.16,.606*s,.898+height);
vec2 a=normalize(eye.xy-f.xy+vec2(.00001));
float forward=smoothstep(-.126,.46,a.x+.29*s*a.y)*smoothstep(-.91,-.28,a.y*s);
vec2 r=normalize(eye.xy-b.xy+vec2(.00001));
float back=smoothstep(-.12,.52,-r.x+.43*s*r.y)*smoothstep(-.93,-.17,r.y*s);
if(forward>.001){
float white=wetImage(f,eye,p,grain,pixel,.107,rough);
float gain=dip*(.676+.211*night)+roadLights.z*.071;
reflected+=cool*forward*gain*white;
}
if(back>.001){
float red=wetImage(b,eye,p,grain,pixel,.169,rough);
reflected+=ruby*tail*back*(.191+.552*dark)*red;
}
}
vec2 bumper=vec2((p.x+2.42)*2.42,(abs(p.y)-.603)*2.8);
reflected+=ruby*(.026+.063*dark)*tail*exp2(-dot(bumper,bumper));
reflected*=clear;
}
if(rain||quay){
vec3 here=eye+(land-w);
float power=.048+.143*period.x+.83*dusk+.95*night;
if(rain){
for(int i=0;i<2;i++){
vec3 head=streetHeads[i];
vec2 d=land.xy-head.xy;
float lamp=wetImage(head,here,land.xy,grain,pixel,.156,1.21);
float pool=1./(1.+.23*dot(d,d));
reflected+=gold*lamp*power*.972*(1.-.88*coverage);
outLight+=gold*.171*power*pool*pool*bounce;
}
}
if(dark>.015){
vec2 stride=vec2(grain.x*.004,.014+.013*grain.y)*wetWindow;
vec2 f=1.5/texels;
float g=amberTap(uv+stride,f)+amberTap(uv-stride,f);
g+=.48*(amberTap(uv+2.27*stride,f)+amberTap(uv-2.27*stride,f));
reflected+=gold*dark*.103*g;
}
}
return outLight+reflected*sheen*gate*fade;
}
`,`void main(){
vec3 v=normalize(w-cameraPosition);
vec3 land=w+vec3(distanceM,0.,0.);vec2 pt=vec2(dot(land,rightDir),dot(land,farDir));
vec2 ripple=vec2(noise(pt*4.5),noise(pt*7.3))-.5;
float dist=length(cameraPosition-w);
float calm=1.-smoothstep(9.,28.,dist);
vec3 ref=reflect(v,vec3(0.,0.,1.));
float a=angle(ref);
float h=ref.z;
vec3 c,detail,farRay=vec3(0.),practical=vec3(0.);vec2 receiver=vec2(1.,0.);
c=panorama(a+.0015*ripple.x,min(.99,.588+1.34*h+ripple.y*.0016));
vec2 ice=vec2(.483+pt.x*.056,.932-pt.y*.026)+ripple*.001;
ice.y=.78+abs(fract(ice.y*2.4-.16)-.5)*.432;
detail=texture2D(glacier,ice).rgb;
c=mix(c,detail,smoothstep(.074,.30,h)*.81);
c=mix(c,vec3(.39,.58,.74),.13);
c*=1.-.07*smoothstep(.08,.29,h);
float d=distance(ref,sun);
c=grade(c,0.,0.,exp(-d*6.)*.72);
float lakeKey=keyThroughCloud(w);
float remoteWeight=smoothstep(.001,.028,h);
float shade=mix(.274,(1.-lakeKey)*1.34,remoteWeight)*sunInfo.x;
c*=1.-.092*sunInfo.x+vec3(.548,.471,.355)*(.282*sunInfo.x-shade)*(.64+.45*cloudAir.w);
if(period.w>.001){
vec3 sky=glowSample(a+.006*ripple.x,h+.011*ripple.y,1.9+calm*.5);
vec3 veil=glowSample(a,h,4.1);
c+=period.w*(sky*.44+veil*.19)*(.61+.46*detail.b);
}
float spec=distance(ref,sun+vec3(ripple*.042,0.));
c+=vec3(1.,.8,.58)*(1.-period.w)*(.33*exp(-spec*14.)+.38*exp(-spec*62.))*mix(sunGain,lakeKey,.77*remoteWeight);
if(bake<.5){
vec2 st=gl_FragCoord.xy/pixels;
vec2 footprint=fwidth(pt);
vec2 warp=ripple*(1.-smoothstep(vec2(.55),vec2(1.4),vec2(4.5,7.3)*max(footprint.x,footprint.y)));
vec2 lookup=vec2(1.-st.x,st.y)+warp*(.00065+.0014*(1.-calm));
vec4 puddles=vec4(0.);
vec2 texels=vec2(textureSize(mirrorMap,0));
if(wetWindow.x<.9999)lookup=clamp(lookup*wetWindow,1./texels,wetWindow-1./texels);
vec2 tap=mix(.29,.16,smoothstep(.84,1.,texels.x/pixels.x))/texels;
vec4 r=.25*(texture2D(mirrorMap,lookup+tap)+texture2D(mirrorMap,lookup-tap)
+texture2D(mirrorMap,lookup+vec2(tap.x,-tap.y))+texture2D(mirrorMap,lookup+vec2(-tap.x,tap.y)));
vec3 pigment=pow(clamp(r.rgb/max(.0039,r.a),0.,1.),vec3(.4545));
float crack=smoothstep(.22,.55,detail.r);
float fade=1.-smoothstep(.18,.43,h);
float coat=0.>0.?terrain.z*terrain.z*(.23+.69*fade)*(0.==8.?clamp(.61+.32*warp.x+.25*warp.y,.28,.84):1.):mix(.45,.86,fade)-crack*.195;
if(0.==2.)coat*=smoothstep(.012,.12,receiver.x);
c=mix(c,pigment,clamp(r.a*coat,0.,1.));
c+=crack*.025;
practical=roadReturn(w,land,receiver,footprint,warp,puddles.xy,lookup,texels,r.a,crack,h);
}
float shadow=sunlightBlocked(w,true);
float density=(zone<.5?.89:zone<1.5?.74:.91)*(1.-.29*smoothstep(3.,14.,length(w.xy)));
float penumbra=smoothstep(1.32,3.68,length(w.xy*vec2(.71,1.)));
float shadowKey=mix(mix(.69,.287,penumbra),.96,smoothstep(.04,.977,gapForLight(sunGain)));
c*=1.-shadow*vec3(.48,.38,.255)*density*(1.-.87*period.w)*mix(.47+.53*sunGain,shadowKey,sunInfo.x);
if(0.==0.&&h>.125&&h<.42){
vec2 skyPosition=projectCloud(lightSpace(cameraPosition),ref);
float air=(1.-gapAt(skyPosition))*smoothstep(.125,.208,h)*(1.-smoothstep(.26,.42,h));
c+=vec3(.096,.076,.058)*air*(1.-shadow)*(1.-period.w);
}
vec3 iceHDR=radiance(c+practical,0.);
if(bake>.5)iceHDR*=.38+.73*exp(-h*6.);
gl_FragColor=vec4(iceHDR,1.);
}
`,`varying vec3 w;
uniform vec3 sun;
uniform vec4 period;
uniform float bake;
const float PI=3.14159265;
uniform sampler2D lightField;
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
uniform sampler2D landmark,pano,hinterland;
uniform vec3 axisF,axisR,axisU,nodal;
uniform vec4 port,windowUV,reverseFrame,shoot,production;
uniform float roadGrade;
uniform float windEdge[33];
uniform float heroEdge[17],ringEdge[33];
uniform vec3 plateBearing;
varying vec2 tex;
`,`float islandAz(vec3 d){
return atan(dot(d.xy,vec2(axisF.y,-axisF.x)),dot(d.xy,axisF.xy));
}
`,`vec2 gateUV(vec3 ray){
float z=dot(ray,axisF);
vec2 original=shoot.xy+vec2(dot(ray,axisR),-2.40049*dot(ray,axisU))/(max(.028,z)*shoot.z);
vec2 at=original*windowUV.zw+windowUV.xy;
if(port.x==6.){
float dy=.054*smoothstep(.355,.544,at.y)+(.051-.048*at.x)*smoothstep(.628,.736,at.y);
at.y+=dy*(1.-smoothstep(.775,.994,at.y));
}
return at;
}
`,`float pictureMask(vec2 uv,float z){
vec2 side=min(uv,1.-uv);
if(port.x==6.&&uv.x<.1)side.x*=3.2;return smoothstep(.18,.38,z)*smoothstep(.001,.077,min(side.x,side.y));
}
`,`float hayEdge(vec2 p,vec4 q){
vec2 v=(p-q.xy)/q.zw; return dot(v,v);
}
`,`vec3 projectiveMap(vec2 uv){
vec3 photo=texture2D(pano,clamp(uv,.0004,.9996)).rgb;
if(port.x!=6.||uv.x>.206||uv.y<.52||uv.y>.708)return photo;
vec2 p=(uv*vec2(1536.,1024.)-vec2(0.,497.))*1.273256;
float m=min(min(hayEdge(p,vec4(124.,151.,97.,74.)),hayEdge(p,vec4(206.,185.,34.,34.))),
min(hayEdge(p,vec4(136.,208.,115.,39.)),hayEdge(p,vec4(271.,110.,53.,47.))));
m=min(m,min(hayEdge(p,vec4(316.,83.,24.,28.)),hayEdge(p,vec4(292.,144.,72.,33.))));
float t=1.-smoothstep(.973,1.65,m);
if(t<=.0)return photo;
vec2 q=vec2(594.-.891*p.x,556.+p.y*.426+.085*p.x+max(0.,139.-p.y)*.196);
vec2 ddx=dFdx(uv),ddy=dFdy(uv);
vec3 field=textureGrad(pano,q/vec2(1536.,1024.),ddx,ddy).rgb;
vec2 z=vec2(2241.+p.x*.62,607.+p.y*.579);
vec3 fresh=textureGrad(landmark,z/vec2(6144.,1024.),ddx*.474,ddy*.474).rgb;
float r=smoothstep(123.,225.,p.y);
return mix(photo,mix(fresh,field,.294+r*.628)*(1.251-.397*r),t);
}
`,`vec3 meadowRing(vec3 raw,vec2 uv,vec2 dx,vec2 dy){
if(port.x!=6.||uv.x<.40||uv.x>.445||uv.y<.615||uv.y>.756)return raw;
vec2 p=(uv*vec2(6144.,1024.)-vec2(2421.,588.))*1.047847;
float r=min(hayEdge(p,vec4(144.,113.,45.,34.)),hayEdge(p,vec4(156.,141.,59.,21.)));
r=min(r,min(hayEdge(p,vec4(207.,92.,26.,25.)),hayEdge(p,vec4(219.,79.,16.,17.))));
r=min(r,hayEdge(p,vec4(207.,110.,37.,16.)));
float t=1.-smoothstep(1.11,1.76,r);
if(t<=0.)return raw;
vec2 q=vec2(2149.+p.x,584.+p.y*.935);
return mix(raw,textureGrad(landmark,q/vec2(6144.,1024.),dx,dy).rgb,t);
}
`,`vec3 stock(vec3 c, vec3 ray, float z){
float lamp=dot(c,vec3(.253,.639,.108));
float toward=exp(-distance(ray,sun)*6.3);
float air=smoothstep(.012,.19,z);
float midnight=period.w;
vec3 daylight=c;
if(production.w>.5)daylight=mix(c,vec3(.918,.928,.95)*sqrt(max(.001,lamp)),.70);
float shadow=1.-.62*smoothstep(.5,.963,lamp);
vec3 tint=vec3(1.)+(period.x-production.x)*vec3(.138,-.061,-.190)
+(period.z-production.z)*vec3(.054,-.151,-.017);
vec3 evening=daylight*tint;
evening+=vec3(.135,.065,.017)*max(0.,period.x+period.z-production.x-production.z)*toward;
evening*=1.+.091*(period.y-production.y)*shadow;
vec3 cold=mix(c*vec3(.285,.41,.58),vec3(.045,.105,.197)*(1.+.23*c.b),air*.74);
cold+=vec3(.052,.045,.058)*lamp*lamp;
float fossil=smoothstep(.12,.514,c.r-c.b)*smoothstep(.38,.92,lamp);
cold=mix(cold,vec3(.083,.136,.215)*(.67+.41*lamp),fossil*.77);
if(port.x==8.||port.x==9.||port.x==7.){
float lit=smoothstep(.5,.85,c.r)*smoothstep(.027,.27,c.r-c.b);
float lampHeight=1.-smoothstep(-.025,.055,z);
float bulb=smoothstep(.07,.42,c.r-c.g);
cold=mix(cold,c,lit*lampHeight*(.09+.62*bulb));
}
vec3 result=mix(evening,production.w>.5?c:cold,midnight);
if(bake<.5&&midnight>.001&&z>.055){
float clear=smoothstep(.071,.25,z);
result+=midnight*clear*(skyStars(ray,208.,.967)*.55+glowSample(islandAz(ray),z,.61)*.33);
}
return result;
}
`,`float surveyParallax(vec3 ray){
return (.42-.27*smoothstep(17.,60.,shoot.w))*
(.11+.89*smoothstep(.056,.361,length(ray-plateBearing)));
}
`,`float skyClearance(float az,float lat,vec2 frame,float mark){
float turn=32.*fract(.5+az*.1591549431);
int i=min(31,int(turn));
float ring=mix(ringEdge[i],ringEdge[i+1],fract(turn));
float ringHeight=(.58-ring/128.)*1.046;
vec2 gate=(frame-windowUV.xy)/windowUV.zw;
float u=clamp(gate.x,0.,1.)*16.;
int j=min(int(u),15);
float contour=mix(heroEdge[j],heroEdge[j+1],u-float(j))/243.;
float delta=(contour-.473-(gate.y-.5)*.74059)*shoot.z*.5625;
return mix(lat-ringHeight,delta,mark*(1.-smoothstep(.49,.61,abs(gate.x-.5))));
}
`,`vec3 skyAir(vec3 col,vec3 dir,float clearance){
if(bake>.5||sunInfo.x<.001)return col;
float d=length(dir-sun);
float mask=smoothstep(-.001,.036,clearance);
float visible=smoothstep(-.005,.007,clearance);
float fade=smoothstep(-.206,.052,clearance);
float luma=dot(col,vec3(.24,.68,.08));
float daylight=sunInfo.x;
vec2 side=normalize(vec2(sun.y,-sun.x));
vec2 around=vec2(dot(dir.xy,side),dir.z-sun.z);
float temperature=sunDay.w-.60;
float headroom=1.-mask*.985*smoothstep(.655,.952,luma);
if(port.x>.5)col*=1.+temperature*vec3(.174,.012,-.168)*(.75+.36*mask)*daylight*headroom;
if(mask<.999)col=mix(distantShade(col,dir,clearance),col,mask);
if(clearance<=-.206)return col;
vec2 eye=lightSpace(cameraPosition);
float opening=gapAt(eye);
float windLevel=cloudAir.z;
vec3 warm=mix(vec3(1.,.88,.69),vec3(1.,.57,.276),sunDay.w*.56+period.z*.51);
float rim=exp2(-d*10.);
if(mask>.0001){
vec2 q=projectCloud(eye,dir);
vec4 low=textureLod(cloudAtlas,cloudUV(q),0.);
vec4 high=textureLod(cloudAtlas,upperUV(q),0.);
float gap=gapFraction(low.r,high.b);
float mass=clamp(1.-gap+1.29*(low.g-low.r),0.,1.);
vec2 threads=vec2(.43*q.x+.26*q.y,1.73*q.y+.28*q.x);
vec4 curl=textureLod(cloudAtlas,threads+cloudPath.zw+.018*low.ba,0.);
float lace=smoothstep(.274,.797,curl.g+.37*(curl.a-.5))*(.28+.72*high.b);
float front=skyDeck.x*(.54+.46*windLevel);
float silver=4.*mass*(1.-mass)*(.5+.78*low.a);
float body=(gap-.60)*(.16+.16*windLevel)*front;
vec3 air=col*(1.+body*vec3(1.04,.94,.82));
vec3 base=mix(vec3(.682,.742,.827),vec3(.245,.315,.405),windLevel);
base*=.79+.31*low.g+.32*high.b;
base+=warm*(.08+.42*rim)*silver;
float veil=mass*front*(.18+.145*windLevel);
air=mix(air,base,veil);
vec3 frost=mix(vec3(.85,.915,1.),warm,.27+.42*rim);
air=mix(air,frost,lace*(.255-.111*windLevel)*(.42+cloudAir.x)*(1.-.65*mass));
air+=vec3(.078,.083,.089)*silver*front*(.39+rim)*(1.-luma*.74);
float bright=.55+.45*smoothstep(.38,.978,luma);
float screen=(1.-gap)*(.43+.57*(1.-opening));
air*=1.-.231*bright*screen*min(1.,1.53*rim)*front;
air+=vec3(.037,.016,.002)*bright*screen*front*rim;
col=mix(col,air,mask*daylight);
}
if(d<.62){
float scatter=0.;
if(around.y<.015){
float spread=around.x/(.028+abs(around.y));
float az=atan(spread);
float apertureAt=gapAt(eye+vec2(.218*az,.041*az));
float plume=smoothstep(-.013,.078,-around.y)*(1.-smoothstep(.079,.46,d));
scatter=plume*(.029+.109*apertureAt*apertureAt)*(.25+.75*opening)*sunDay.z*fade*skyDeck.y;
}
float notch=smoothstep(.146,.944,opening)*(.59+.41*smoothstep(.24,.88,opening));
float mist=(.13*rim+.156*exp2(-d*37.))*(.18+.82*opening)*mask;
float shape=exp2(-d*81.)*visible;
float disk=(1.-smoothstep(.0041,.0084,d))*visible;
vec3 shaft=warm*(scatter+mist)+vec3(1.,.91,.78)*(.51*shape+(1.21-.23*windLevel)*disk)*notch*sunDay.z;
col+=shaft*daylight*sunInfo.y*(1.-min(.82,luma*.62))*(1.-smoothstep(.52,.62,d));
}
return col;
}
`,`float windGate(vec2 f){
float t=32.*clamp(f.x,0.,1.);
int i=min(31,int(t));
float contour=mix(windEdge[i],windEdge[i+1],t-float(i));
return (contour-f.y)*shoot.z/(2.40049*windowUV.w);
}
`,`float windRing(float az,float lat){
float v=32.*fract(.5+az*.1591549431);
int i=min(31,int(v));
float r=min(ringEdge[i],ringEdge[i+1]);
float cut=mix(min(r,ringEdge[(i+31)%32]),min(r,ringEdge[(i+2)%32]),fract(v));
return lat-(.58-cut/128.)*1.046;
}
`,`vec3 coastalHorizon(vec3 dir,float a){
vec3 shift=(cameraPosition-nodal)*surveyParallax(dir);
float depth=reverseFrame.w;
vec3 proj=dir;
if(bake<.5){
float ac=dot(shift,dir);
float tau=sqrt(max(1.,depth*depth-dot(shift,shift)+ac*ac))-ac;
proj=normalize(shift+dir*max(tau,.1));
}
float az=islandAz(proj);
float z=proj.z;
if(port.x==8.)az-=.549*smoothstep(1.44,2.94,abs(az));
if(abs(roadGrade)>.02){
vec2 viewAxis=-cameraPosition.xy/max(length(cameraPosition.xy),.01);
float arc=dot(viewAxis,proj.xy);
float rise=proj.x-viewAxis.x*arc;
float v=smoothstep(.015,.32,length(cameraPosition-nodal)/shoot.w);
v*=smoothstep(.08,.72,length(proj.xy))*smoothstep(.06,.7,arc);
float d=clamp(roadGrade,-.228,.228)*rise;
z=mix(z,(z+d)*inversesqrt(1.+2.*z*d+d*d),v);
}
float lat=asin(clamp(z,-1.,1.));
vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);
vec2 dx=dFdx(uv),dy=dFdy(uv);
dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
vec3 layer=meadowRing(textureGrad(landmark,uv,dx,dy).rgb,uv,dx,dy);
if(lat>.463){
vec2 disk=.5+.5*vec2(sin(az),cos(az))*(PI*.5-lat)/1.623;
layer=mix(layer,texture2D(hinterland,disk).rgb,smoothstep(.464,.591,lat));
}
vec2 frame=gateUV(proj);
float mark=pictureMask(frame,dot(proj,axisF));
float offAxis=length(cameraPosition-nodal)/shoot.w;
mark*=1.-smoothstep(.037,.30,offAxis)*(1.-smoothstep(.0,.17,z));
if(shoot.w>42.)mark*=1.-smoothstep(.009,.061,offAxis);
float clearance=skyClearance(az,lat,frame,mark);
vec3 stem=mix(layer,projectiveMap(frame),mark);
float sky=1.-smoothstep(.41,.534,lat);
float ringRise=windRing(az,lat);
float paperRise=windGate(frame);
float ringWind=(1.-mark)*smoothstep(.051,.154,ringRise);
float paperWind=mark*smoothstep(.007,.075,paperRise);
if((ringWind+paperWind)*sky>.0001&&bake<.5&&sunInfo.x>.001){
vec3 wind=exposureWind(dir,max(clearance,mix(ringRise,paperRise,mark)));
vec2 crosswind=normalize(vec2(sun.y,-sun.x));
float along=dot(vec2(dir.y,-dir.x),crosswind);
float horizontal=max(.36,length(dir.xy));
vec2 ringSpeed=vec2(.15915*along/horizontal,dot(dir.xy,crosswind)*.956*dir.z)/horizontal;
vec3 m1=textureGrad(landmark,uv-ringSpeed*wind.x,dx,dy).rgb;
vec3 m2=textureGrad(landmark,uv-ringSpeed*wind.y,dx,dy).rgb;
vec3 delta=(mix(m1,m2,wind.z)-layer)*ringWind;
if(paperWind>.0001){
vec3 velocity=vec3(crosswind,0.);
vec2 fc=gateUV(proj-velocity*wind.x);
vec2 sc=gateUV(proj-velocity*wind.y);
vec3 steady=projectiveMap(frame);
vec3 front=mix((projectiveMap(fc)-steady)*smoothstep(.002,.031,windGate(fc)),
(projectiveMap(sc)-steady)*smoothstep(.002,.031,windGate(sc)),wind.z);
float lockSun=1.-smoothstep(.023,.165,length(dir-sun));
float drift=1.-lockSun*smoothstep(.59,.85,dot(stem,vec3(.24,.68,.08)))*.86;
delta+=front*paperWind*drift;
}
stem+=delta*sky*.90*sunInfo.x;
}
return skyAir(stock(stem,dir,z),dir,clearance);
}
`,`vec3 district(vec3 dir,float a){
vec3 sky=vec3(0.);
sky=coastalHorizon(dir,a);
return sky;
}
`,`void main(){
vec3 dir=normalize(w-cameraPosition);
vec3 hill=district(dir,islandAz(dir));
vec3 hdr=radiance(hill,(port.x==11.?.26+1.72*period.z:1.4)*(1.-period.w)*exp(-distance(dir,sun)*23.));
if(bake>.5)hdr*=.84+.62*smoothstep(.29,.90,dot(hill,vec3(.24,.67,.09)));
gl_FragColor=vec4(hdr,1.);
}
`,`varying vec3 w;
uniform float zone;
uniform vec3 sun;
uniform sampler2D shadowField;
uniform vec3 rightDir,farDir;
uniform vec4 period;
uniform float bake;
const float PI=3.14159265;
uniform sampler2D lightField;
uniform float sunGain;
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
uniform sampler2D landmark,pano,basalt;
uniform vec3 axisF,axisR,axisU,nodal;
uniform vec4 port,terrain,windowUV,reverseFrame,shoot,production;
uniform float roadGrade;
uniform float windEdge[33];
uniform float heroEdge[17],ringEdge[33];
uniform vec3 plateBearing;
uniform vec4 lane;
uniform sampler2D roadBed,wildSide,rockFace;
uniform sampler2D mirrorMap;uniform vec2 wetWindow;
uniform vec4 roadLights;
uniform vec3 streetHeads[2];
uniform sampler2D stepShadow;
uniform vec4 stepArea,stepFeet,stepHeel;
uniform vec4 cityShower;
uniform vec3 canopy;
uniform vec2 pixels; uniform float distanceM;
`,`float shadeAt(vec3 point){
return (1.-keyThroughCloud(point))*sunInfo.x*1.34;
}
`,`vec3 coastalHorizon(vec3 dir,float a){
vec3 shift=(cameraPosition-nodal)*surveyParallax(dir);
float depth=reverseFrame.w;
vec3 proj=dir;
if(bake<.5){
float ac=dot(shift,dir);
float tau=sqrt(max(1.,depth*depth-dot(shift,shift)+ac*ac))-ac;
proj=normalize(shift+dir*max(tau,.1));
}
float az=islandAz(proj);
float z=proj.z;
if(port.x==8.)az-=.549*smoothstep(1.44,2.94,abs(az));
if(abs(roadGrade)>.02){
vec2 viewAxis=-cameraPosition.xy/max(length(cameraPosition.xy),.01);
float arc=dot(viewAxis,proj.xy);
float rise=proj.x-viewAxis.x*arc;
float v=smoothstep(.015,.32,length(cameraPosition-nodal)/shoot.w);
v*=smoothstep(.08,.72,length(proj.xy))*smoothstep(.06,.7,arc);
float d=clamp(roadGrade,-.228,.228)*rise;
z=mix(z,(z+d)*inversesqrt(1.+2.*z*d+d*d),v);
}
float lat=asin(clamp(z,-1.,1.));
vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);
vec2 dx=dFdx(uv),dy=dFdy(uv);
dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
vec3 layer=meadowRing(textureGrad(landmark,uv,dx,dy).rgb,uv,dx,dy);
vec2 frame=gateUV(proj);
float mark=pictureMask(frame,dot(proj,axisF));
float offAxis=length(cameraPosition-nodal)/shoot.w;
mark*=1.-smoothstep(.037,.30,offAxis)*(1.-smoothstep(.0,.17,z));
if(shoot.w>42.)mark*=1.-smoothstep(.009,.061,offAxis);
float clearance=skyClearance(az,lat,frame,mark);
vec3 stem=mix(layer,projectiveMap(frame),mark);
float sky=1.-smoothstep(.41,.534,lat);
float ringRise=windRing(az,lat);
float paperRise=windGate(frame);
float ringWind=(1.-mark)*smoothstep(.051,.154,ringRise);
float paperWind=mark*smoothstep(.007,.075,paperRise);
if((ringWind+paperWind)*sky>.0001&&bake<.5&&sunInfo.x>.001){
vec3 wind=exposureWind(dir,max(clearance,mix(ringRise,paperRise,mark)));
vec2 crosswind=normalize(vec2(sun.y,-sun.x));
float along=dot(vec2(dir.y,-dir.x),crosswind);
float horizontal=max(.36,length(dir.xy));
vec2 ringSpeed=vec2(.15915*along/horizontal,dot(dir.xy,crosswind)*.956*dir.z)/horizontal;
vec3 m1=textureGrad(landmark,uv-ringSpeed*wind.x,dx,dy).rgb;
vec3 m2=textureGrad(landmark,uv-ringSpeed*wind.y,dx,dy).rgb;
vec3 delta=(mix(m1,m2,wind.z)-layer)*ringWind;
if(paperWind>.0001){
vec3 velocity=vec3(crosswind,0.);
vec2 fc=gateUV(proj-velocity*wind.x);
vec2 sc=gateUV(proj-velocity*wind.y);
vec3 steady=projectiveMap(frame);
vec3 front=mix((projectiveMap(fc)-steady)*smoothstep(.002,.031,windGate(fc)),
(projectiveMap(sc)-steady)*smoothstep(.002,.031,windGate(sc)),wind.z);
float lockSun=1.-smoothstep(.023,.165,length(dir-sun));
float drift=1.-lockSun*smoothstep(.59,.85,dot(stem,vec3(.24,.68,.08)))*.86;
delta+=front*paperWind*drift;
}
stem+=delta*sky*.90*sunInfo.x;
}
return skyAir(stock(stem,dir,z),dir,clearance);
}
`,`vec2 cubicLane(float x,float p,float s,vec4 c){float t=clamp((x-p)*s,0.,1.);return vec2(c.x+t*(c.y+t*(c.z+t*c.w)),(c.y+t*(2.*c.z+3.*t*c.w))*s);}
`,`vec2 skogarLane(float x){vec2 arcValue=vec2(0.);if(x<10.0000000){if(x<-4.0000000){if(x<-17.0000000){arcValue=cubicLane(x,-34.0000000,0.0588235,vec4(-6.9200000,0.0000000,-0.6000000,0.4000000));}else{arcValue=cubicLane(x,-17.0000000,0.0769231,vec4(-7.1200000,0.0000000,0.4189427,-0.1189427));}}else{if(x<5.0000000){arcValue=cubicLane(x,-4.0000000,0.1111111,vec4(-6.8200000,0.3330396,1.1339207,-0.6269604));}else{arcValue=cubicLane(x,5.0000000,0.2000000,vec4(-5.9800000,0.4000000,0.2500000,-0.3000000));}}}else{if(x<23.0000000){if(x<15.0000000){arcValue=cubicLane(x,10.0000000,0.2000000,vec4(-5.6300000,0.0000000,-0.6179243,0.1979243));}else{arcValue=cubicLane(x,15.0000000,0.1250000,vec4(-6.0500000,-1.0273212,-3.1332057,1.9805269));}}else{if(x<31.0000000){arcValue=cubicLane(x,23.0000000,0.1250000,vec4(-8.2300000,-1.3521519,1.3983762,-1.0262243));}else{if(x<43.0000000){arcValue=cubicLane(x,31.0000000,0.0833333,vec4(-9.2100000,-2.4511086,-10.3842558,5.4653643));}else{arcValue=cubicLane(x,43.0000000,0.0625000,vec4(-16.5800000,-9.0980361,-7.2139279,7.8419639));}}}}return arcValue;}
`,`vec2 laneNode(float k,float x,float bend){vec2 arcValue=vec2(0.);if(k==5.){if(x<0.0000000){if(x<-29.4800000){if(x<-87.0000000){arcValue=cubicLane(x,-143.0000000,0.0178571,vec4(-22.0000000,0.0000000,45.7577176,-26.7577176));}else{if(x<-54.3100000){arcValue=cubicLane(x,-87.0000000,0.0305904,vec4(-3.0000000,6.5626823,-5.1827710,3.2800886));}else{arcValue=cubicLane(x,-54.3100000,0.0402739,vec4(1.6600000,4.5857693,10.3584614,-8.4342307));}}}else{if(x<-11.5500000){if(x<-20.2700000){arcValue=cubicLane(x,-29.4800000,0.1085776,vec4(8.1700000,0.0000000,-2.2677958,0.8277958));}else{arcValue=cubicLane(x,-20.2700000,0.1146789,vec4(6.7300000,-1.9430207,-2.8551988,1.4182195));}}else{if(x<-3.3600000){arcValue=cubicLane(x,-11.5500000,0.1221001,vec4(3.3500000,-3.1921838,-2.6287159,2.6108996));}else{arcValue=cubicLane(x,-3.3600000,0.2976190,vec4(0.1400000,-0.2530940,0.0861880,0.0269060));}}}}else{if(x<24.5000000){if(x<10.4100000){if(x<3.3900000){arcValue=cubicLane(x,0.0000000,0.2949853,vec4(0.0000000,0.0000000,1.6148440,-0.8748440));}else{arcValue=cubicLane(x,3.3900000,0.1424501,vec4(0.7400000,1.2531549,-0.9483625,0.7552076));}}else{if(x<17.7900000){arcValue=cubicLane(x,10.4100000,0.1355014,vec4(1.8000000,1.7052348,3.5799432,-1.6551780));}else{arcValue=cubicLane(x,17.7900000,0.1490313,vec4(5.4300000,3.5455596,0.7260025,-0.4415621));}}}else{if(x<55.0000000){if(x<34.7700000){arcValue=cubicLane(x,24.5000000,0.0973710,vec4(9.2600000,5.6215292,1.3025287,-1.5240579));}else{arcValue=cubicLane(x,34.7700000,0.0494315,vec4(14.6600000,7.1985174,-5.9858525,4.2273352));}}else{if(x<93.0000000){arcValue=cubicLane(x,55.0000000,0.0263158,vec4(20.1000000,14.8559109,41.5648560,-29.2207669));}else{arcValue=cubicLane(x,93.0000000,0.0147059,vec4(47.3000000,18.4733135,-2.7466269,-4.3266865));}}}}}else if(k==10.){if(x<10.1500000){if(x<-11.3800000){if(x<-39.7900000){if(x<-86.0000000){arcValue=cubicLane(x,-161.0000000,0.0133333,vec4(21.0000000,0.0000000,-75.0000000,50.0000000));}else{arcValue=cubicLane(x,-86.0000000,0.0216403,vec4(-4.0000000,0.0000000,14.2800000,-9.5200000));}}else{if(x<-20.6800000){arcValue=cubicLane(x,-39.7900000,0.0523286,vec4(0.7600000,0.0000000,-6.6000000,4.4000000));}else{arcValue=cubicLane(x,-20.6800000,0.1075269,vec4(-1.4400000,0.0000000,2.9381101,-1.7381101));}}}else{if(x<0.0000000){if(x<-3.8500000){arcValue=cubicLane(x,-11.3800000,0.1328021,vec4(-0.2400000,0.5359173,0.0381654,-0.2040827));}else{arcValue=cubicLane(x,-3.8500000,0.2597403,vec4(0.1300000,0.0000000,-0.2115388,0.0815388));}}else{if(x<4.3300000){arcValue=cubicLane(x,0.0000000,0.2309469,vec4(0.0000000,-0.2007109,-0.0393062,-0.0799828));}else{arcValue=cubicLane(x,4.3300000,0.1718213,vec4(-0.3200000,-0.6979591,-1.6177084,0.4656675));}}}}else{if(x<58.0000000){if(x<26.8600000){if(x<19.8200000){arcValue=cubicLane(x,10.1500000,0.1034126,vec4(-2.1700000,-4.2142150,-2.9377007,0.4519157));}else{arcValue=cubicLane(x,19.8200000,0.1420455,vec4(-8.8700000,-6.3584736,-6.0232206,3.2516942));}}else{if(x<43.1800000){arcValue=cubicLane(x,26.8600000,0.0612745,vec4(-18.0000000,-20.0518836,0.7733481,0.2285355));}else{arcValue=cubicLane(x,43.1800000,0.0674764,vec4(-37.0500000,-16.1817517,-2.0532480,3.0349997));}}}else{if(x<104.0000000){if(x<74.0000000){arcValue=cubicLane(x,58.0000000,0.0625000,vec4(-52.2500000,-12.0736827,-3.0263062,5.5499888));}else{arcValue=cubicLane(x,74.0000000,0.0333333,vec4(-61.8000000,-2.7681159,1.0362319,0.2318841));}}else{if(x<127.0000000){arcValue=cubicLane(x,104.0000000,0.0434783,vec4(-63.3000000,0.0000000,23.0835701,-11.7835701));}else{arcValue=cubicLane(x,127.0000000,0.0196078,vec4(-52.0000000,23.9842577,21.0314847,-22.0157423));}}}}}else {float d=1.+.065*abs(x);arcValue=vec2(bend*x*x/d,bend*x*(1.+d)/(d*d));}return arcValue;}
`,`float roadBand(float dist,float halfWidth,float stepSize){
float a=max(.001,stepSize*.5);
return clamp((halfWidth+a-abs(dist))/(2.*a),0.,min(1.,halfWidth/a));
}
`,`float plankShadow(vec2 p,vec2 a,vec2 halfSize,vec2 axis){
vec2 d=p-a;
vec2 local=abs(vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x))))-halfSize;
return exp(-2.73*length(max(vec2(0.),local)));
}
`,`vec3 foreland(vec3 wPos,vec3 ray,float a,vec2 pt,vec3 backing,vec2 warp,float travelOffset,out vec2 receiver){
float k=port.x;
bool street=k==8.||k==9.;
bool beach=k==1.;
float slope=-ray.z;
vec2 p=wPos.xy;
float r=length(p);
float x=p.x;
vec2 laneMark=laneNode(k,x,lane.y);
float y=(p.y-laneMark.x)*inversesqrt(1.+laneMark.y*laneMark.y);
float shoulder=abs(y)-lane.x;
float stepSize=fwidth(shoulder);
vec2 grid=p*.317;
vec3 rock=texture2D(basalt,grid).rgb;
vec3 dust=texture2D(basalt,mat2(.59,.81,-.81,.59)*grid*.337).rgb;
float weather=noise(p*.24+.32*dust.rb);
float grains=dot(rock,vec3(.22,.68,.10))-.44;
float patina=dot(dust,vec3(.24,.53,.23))-.43;
float fine=(noise(p*87.)-.5)*(1.-smoothstep(.009,.042,length(fwidth(p))));
float scuff=noise(vec2(x*.12,y*7.)+.17*dust.rg);
float rut=1.-smoothstep(.035,.32,abs(abs(y)-.826+(scuff-.5)*.05));
float wear=.29*grains+.17*patina+.082*(weather-.5)+fine*.134;
float sand=.22*grains+.25*patina+.117*(weather-.43)+fine*.15;
float cut=street?.008:.062;
float earth=smoothstep(-.13,.43,shoulder+cut*(3.*grains+2.*patina));
vec3 side=vec3(.338,.36,.276);
if(k==1.)side=vec3(.157,.155,.178);
if(k==2.)side=vec3(.33,.382,.197);
if(k==3.)side=vec3(.398,.342,.291);
if(k==4.)side=vec3(.415,.341,.222);
if(k==5.)side=vec3(.292,.329,.219);
if(k==6.)side=vec3(.365,.328,.195);
if(k==7.)side=vec3(.272,.337,.23);
if(k==10.)side=vec3(.17,.161,.157);
if(k==11.)side=vec3(.455,.332,.233);
vec3 stone=side;
if(lane.w>.1)stone=mix(vec3(.251,.238,.215),side,smoothstep(.21,.64,weather+patina*.92+grains*.28));
if(street){
vec2 uv=vec2(p.x*.73,y*.946);
uv.x+=floor(uv.y)*.5;
vec2 f=abs(fract(uv+.5)-.5),aa=max(fwidth(p)*.5,.001);
float joint=max(roadBand(f.x,.004,aa.x),roadBand(f.y,.004,aa.y));
stone=vec3(.386,.389,.383)+hash(floor(uv))*.051-joint*.13;
}
vec3 road=vec3(.231,.232,.251);
if(k==1.||k==10.)road=vec3(.163,.16,.179);
if(k==3.||k==11.)road=mix(road,side,.61);
road+=wear*.75+(scuff-.5)*.044-.031*rut;
vec2 flow=p+vec2(.064,.024)*dust.gr;
vec3 road0=texture2D(roadBed,flow*.267).rgb;
vec3 road1=texture2D(roadBed,mat2(.857,.515,-.515,.857)*flow*.63).rgb;
vec3 tarmac=mix(road0,road1,.276);
vec3 mineral=texture2D(rockFace,flow*.311).rgb;
vec3 exposed=vec3(0.);
vec2 turf=flow*.297;
vec3 blade=texture2D(wildSide,street?p*vec2(.3125,.356):turf).rgb;
vec3 b=texture2D(wildSide,mat2(.695,.719,-.719,.695)*turf*.63).rgb;
vec3 verge=street?blade:mix(blade,b,.26);
if(!street){
float fresh=smoothstep(.131,.613,weather+.75*patina+grains*.3);
if(lane.w>.1)stone=mix(mineral*.83,verge*(k==4.||k==6.?1.094:1.06),.27+.73*fresh);
else stone=mix(side,verge*.96,.784);
if(k==3.)stone=mix(stone,mineral*.91,.71);
stone+=.69*sand;
}else{
stone=k==8.?mix(.77*verge,stone*.73,.285):.69*verge;
if(k==9.)stone=mix(stone,.78*tarmac,.82);
}
road=mix(road,tarmac*(k==3.?.831:k==10.?.693:.87),.751);
road+=.043*(scuff-.5)+wear*.23-.014*rut;
if(k==10.){
stone*=vec3(.69,.718,.768)*(.816+weather*.29);
float grass=smoothstep(.518,.825,noise(.028*p+.34*patina+.41*dust.rg));
stone+=grass*vec3(.192,.193,.052)*smoothstep(2.9,8.,shoulder);
road=vec3(.305,.285,.272)+.82*wear-.042*rut+.044*(scuff-.39);
}
if(k==5.)stone*=vec3(.943,.937,.997)*(.774+.29*weather);
float paint=roadBand(shoulder+.19,.046,stepSize)*lane.z;
road=mix(road,vec3(.72,.71,.64)+.15*wear,paint*clamp(.76+grains*1.82+scuff*.28,0.,1.));
vec3 ground=mix(road,stone+sand*.24,earth);
float pathBank=0.;
if(k==2.){
vec2 trail=skogarLane(x);
float across=abs(p.y-trail.x)*inversesqrt(1.+trail.y*trail.y);
float rimNoise=.48*patina+.22*grains+.38*(weather-.5)+.085*(noise(p*1.93)-.5);
float tread=1.-smoothstep(.29,.78,across+rimNoise);
float edge=smoothstep(-32.,-23.,x)*(1.-smoothstep(32.,49.,x));
pathBank=edge*(1.-smoothstep(.76,2.36,across+rimNoise));
float gritLine=abs(across-.218)+.18*patina;
float worn=1.-smoothstep(.054,.28,gritLine);
vec3 soil=mix(tarmac*vec3(1.08,1.02,.996),vec3(.281,.254,.239),.51);
soil+=.74*sand+.32*patina+.037*(worn-.48)+.074*(noise(p*3.4)-.5);
soil+=.112*smoothstep(.13,.27,grains+patina*.45);
float wornEnd=1.-smoothstep(30.7,45.,x+2.6*(weather-.5));
ground=mix(ground,soil,tread*edge*wornEnd);
}
if(k==9.){
float edge=min(min(p.x+25.6,26.4-p.x),min(p.y+23.68,12.45-p.y));
float apron=1.-smoothstep(.12,1.64,edge);
float outside=smoothstep(.0,1.22,edge);
float hazard=(1.-smoothstep(.29,.46,abs(edge-.52)))*smoothstep(.2,.53,scuff+patina*.6);
ground=mix(ground,vec3(.434,.399,.343)*(.76+grains*.61+patina),apron*.46);
ground+=vec3(.141,.085,.01)*hazard*outside;
ground*=1.-.62*exp(-abs(edge)*3.);
float warning=roadBand(shoulder+.25,.074,stepSize)*(1.-smoothstep(7.1,13.,abs(x)));
ground=mix(ground,vec3(.856,.586,.182),warning*(.69+grains));
}
if(beach)ground=mix(ground,stone+wear*.69,.70);
vec3 up=vec3(ray.xy,-ray.z);
float d=distance(up,sun);
ground=stock(max(vec3(.012),ground),ray,0.);
if(lane.w>.1)ground*=1.+earth*(.21+.24*weather)*(.81+.24*patina);
else if(street)ground*=.76;
float movingShade=shadeAt(wPos-vec3(travelOffset,0.,0.));
float localKey=mix(sunGain,1.-movingShade/1.34,sunInfo.x);
ground*=.994+.063*noise(.31*p);
ground=mix(ground,backing,.065*smoothstep(5.,25.,r));
float pool=smoothstep(.11,.78,weather-.38*grains+.34*patina);
float wet=terrain.z*(.28+.36*pool+.30*(1.-smoothstep(.09,.26,slope))+.06*rut);
if(k==2.)wet*=1.-.89*earth;
float nick=.52*grains+.41*patina+.119*(pool-.4);
vec2 envUV=vec2(.5+a/(2.*PI),.58-clamp(up.z,.043,.352)/1.046);
envUV+=vec2(.012,.083)*nick+vec2(.001,.029)*warp;
vec3 reflected=textureLod(landmark,envUV,2.93+1.27*pool).rgb;
if(k==9.){
float docks=smoothstep(2.96,6.7,abs(p.y))*smoothstep(5.,11.,abs(p.x));
ground=mix(ground,.64*mineral+vec3(.031,.032,.036)+wear*.5,.41*docks);
wet*=1.-docks*(.84-.53*smoothstep(.42,.64,weather+.15*patina));
}
float slick=clamp(wet*(street?.69:.57)*(.69+.47*pool)*(1.+nick),0.,.842);
if(!street)slick*=1.-.915*earth;
ground=mix(ground,stock(reflected,up,up.z),slick);
ground+=wet*vec3(.94,.72,.55)*exp(-distance(up,sun+vec3(warp*.105,0.))*26.)*localKey*sunInfo.x;
if(street){
if(k==9.){
float foot=plankShadow(p,vec2(17.42,-10.24),vec2(6.63,2.745),vec2(.982,-.18886));
foot+=plankShadow(p,vec2(-17.95,-7.81),vec2(5.9,2.81),vec2(.892,-.452));
foot+=plankShadow(p,vec2(-16.72,-16.94),vec2(4.57,2.39),vec2(.892,-.452));
foot+=plankShadow(p,vec2(16.38,-19.24),vec2(5.16,2.94),vec2(.971,-.238));
ground*=1.-.64*min(1.,foot);
}
if(k==8.){
float corner=abs(p.y+5.915);
float limit=smoothstep(-14.1,-13.49,p.x)*(1.-smoothstep(1.15,1.68,p.x));
ground*=1.-.57*exp(-corner*2.)*limit;
float endWall=plankShadow(p,vec2(-6.37,-9.075),vec2(7.41,3.16),vec2(1.,0.));
float wall=exp(-abs(p.y+6.73)*2.)*(smoothstep(1.01,1.5,p.x)-smoothstep(10.5,10.98,p.x)+smoothstep(12.9,13.6,p.x));
float base=exp(-abs(p.y-5.85)*3.)*(1.-smoothstep(3.,3.2,p.x));
ground*=1.-.62*max(endWall,max(base,wall));
ground+=vec3(.188,.103,.034)*exp(-abs(p.y+5.83)*.76)*limit*pow(max(0.,cos((p.x+.9)*1.878)),3.);
}
}
float farShot=smoothstep(20.,60.,shoot.w);
vec3 loc=wPos-nodal;
vec3 key=normalize(loc);
vec2 uv=gateUV(loc);
float mark=pictureMask(uv,dot(key,axisF));
vec3 film=projectiveMap(uv);
float elevation=ray.z*cos(roadGrade)+ray.x*sin(roadGrade);
vec3 roadFilm=stock(film,ray,elevation);
float offAxis=length(cameraPosition-nodal)/shoot.w;
float follow=1.-smoothstep(.023,.26,offAxis);
float aerial=farShot*(1.-smoothstep(.23,1.23,offAxis));
float apron=smoothstep(.423,.631,uv.y);
float trust=mark*max(follow,aerial*apron);
if(k==8.)trust=0.;
float grassShelf=0.;
if(k==6.){
grassShelf=smoothstep(2.83,4.47,-p.y+grains*.813)*(1.-smoothstep(10.41,18.48,-p.y+.92*patina));
grassShelf*=1.-smoothstep(2.86,7.26,abs(p.x-4.28)+patina*.44);
trust*=1.-.727*grassShelf;
ground*=mix(vec3(1.),vec3(1.151,1.052,.932),grassShelf);
}
if(k==2.)trust*=1.-pathBank;
if(k==9.)trust*=smoothstep(.17,.42,uv.y);
float grit=clamp((offAxis-.01)*1.7,.056,.72);
roadFilm+=grit*(wear*.48+fine*.025);
float reach=street?26.:(k==3.?21.:17.);
reach+=farShot*min(59.,length(cameraPosition)*.63);
float place=1.-smoothstep(reach*.53,reach*1.75,r);
float bank=smoothstep(.069,.251,slope);
float rim=max(place,bank);
float stretch=(1.-smoothstep(.47,1.52,shoulder))*(1.-smoothstep(reach*.82,reach*3.45,r));
if(k==2.){
stretch*=1.-smoothstep(11.,21.,p.x);
rim*=1.-smoothstep(13.,23.,p.x);
}
if(k==5.)stretch*=smoothstep(.113,.255,slope);
if(k==10.)stretch*=smoothstep(.081,.238,slope);
if(!street&&!beach)rim=max(rim,stretch);
float falloff=mix(rim,trust,follow);
if(k==8.)falloff=rim;if(k==6.)falloff=max(falloff,.944*grassShelf);
if(k==9.)falloff=max(falloff,rim*(1.-smoothstep(.24,.78,follow)));
if(farShot>.02)falloff=max(falloff,trust);
falloff=max(falloff,1.-smoothstep(2.4,4.3,r));
if(uv.y>.942)falloff=max(falloff,rim*(1.-mark));
falloff=max(falloff,smoothstep(.208,.384,slope)*(1.-follow*mark));
if(k==5.){
float lowHorizon=(1.-smoothstep(.068,.172,slope))*smoothstep(22.,62.,r);
falloff*=1.-lowHorizon*(1.-follow);
}
ground=mix(ground,roadFilm,trust);
float skyScale=(.64+.45*cloudAir.w)*(.88+.16*cloudAir.z);
ground*=1.+vec3(.616,.529,.392)*(.287*sunInfo.x-movingShade)*skyScale;
float streak=distance(up.xy,sun.xy+warp*.036);
float glint=exp2(-36.*streak-10.*abs(up.z-sun.z));
ground+=vec3(1.,.694,.391)*wet*glint*localKey*localKey*sunInfo.x*(.16+.7*pool);
if(k==9.){
float edge=min(min(p.x+25.6,26.4-p.x),min(p.y+23.68,12.45-p.y));
float pier=smoothstep(-.12,.09,edge);
float apron=smoothstep(3.,8.,abs(p.x))*smoothstep(4.,7.,abs(p.y));
falloff=max(falloff,apron*.973)*pier;
}
falloff*=1.-smoothstep(reach*1.94,reach*3.68,r);
if(k==2.)falloff=max(falloff,pathBank);
float returnGain=smoothstep(.16,.73,terrain.z)*(.42*terrain.z+.58*wet);
if(!street)returnGain*=1.-(beach?.41:.968)*earth;
if(k==9.)returnGain*=smoothstep(-.12,.27,min(min(p.x+25.6,26.4-p.x),min(p.y+23.68,12.45-p.y)));
receiver=vec2(returnGain*(.82+.24*pool),nick+fine*.27+.053*(scuff-.5));
exposed=mix(backing,ground,falloff);
return exposed;
}
`,`vec3 roadReturn(vec3 w,vec3 land,vec2 wet,vec2 pixel,vec2 warp,vec2 rings,
vec2 uv,vec2 texels,float coverage,float crack,float facing){
float k=port.x;
bool ice=k==0.,rain=k==8.,quay=k==9.;
float dip=roadLights.x,tail=roadLights.y;
float night=period.w,dusk=period.z/.64;
float dark=night+.76*dusk;
vec3 cool=vec3(.755,.88,1.);
vec3 ruby=vec3(1.,.061,.017);
vec3 gold=vec3(1.,.616,.28);
vec3 outLight=vec3(0.);
float bounce=clamp(.79+.61*wet.y+.31*warp.x,.48,1.15);
float height=clamp(roadLights.w,-.125,.18);
vec3 eye=cameraPosition;
eye.z+=.008;
vec2 p=w.xy;
if(dip>.001&&p.x>1.99&&p.x<11.6){
float x=p.x-1.954;
vec2 b=vec2((abs(p.y)-.762-.033*x)/(.18+.239*x),(.65+height-.171*x)/(.16+.118*x));
float light=exp2(-1.52*b.x*b.x-1.06*b.y*b.y)*smoothstep(.09,1.5,x)*(1.-smoothstep(4.,9.64,x));
outLight+=cool*dip*(.088+.049*night)*bounce*light;
}
float wetness=ice?1.-.29*crack:wet.x;
if(wetness<.035)return outLight;
float rough=ice?.66:rain?1.34:quay?1.26:k==1.?1.11:.99;
vec2 grain=warp*(ice?.395:.811)+rings*(rain?3.86:0.);
float glints=clamp(.97+wet.y*2.45+grain.x*.92+grain.y*.71,.13,1.56);
float sheen=ice?wetness*.638*mix(1.,glints,.58):
wetness*glints*(rain?1.46:quay?1.77:k==1.?1.82:1.43);
float gate=1.-smoothstep(.49,.998,facing);
float fade=smoothstep(.002,.016,facing);
float side=smoothstep(.77,.92,abs(p.y));
float clear=max(side,smoothstep(1.96,2.31,abs(p.x)));
vec3 reflected=vec3(0.);
if(clear>.001&&abs(p.x)<19.&&abs(p.y)<17.){
for(int j=0;j<2;j++){
float s=j==0?1.:-1.;
vec3 f=vec3(1.954,s*.762,.65+height);
vec3 b=vec3(-2.16,.606*s,.898+height);
vec2 a=normalize(eye.xy-f.xy+vec2(.00001));
float forward=smoothstep(-.126,.46,a.x+.29*s*a.y)*smoothstep(-.91,-.28,a.y*s);
vec2 r=normalize(eye.xy-b.xy+vec2(.00001));
float back=smoothstep(-.12,.52,-r.x+.43*s*r.y)*smoothstep(-.93,-.17,r.y*s);
if(forward>.001){
float white=wetImage(f,eye,p,grain,pixel,.107,rough);
float gain=dip*(.676+.211*night)+roadLights.z*.071;
reflected+=cool*forward*gain*white;
}
if(back>.001){
float red=wetImage(b,eye,p,grain,pixel,.169,rough);
reflected+=ruby*tail*back*(.191+.552*dark)*red;
}
}
vec2 bumper=vec2((p.x+2.42)*2.42,(abs(p.y)-.603)*2.8);
reflected+=ruby*(.026+.063*dark)*tail*exp2(-dot(bumper,bumper));
reflected*=clear;
}
if(rain||quay){
vec3 here=eye+(land-w);
float power=.048+.143*period.x+.83*dusk+.95*night;
if(rain){
for(int i=0;i<2;i++){
vec3 head=streetHeads[i];
vec2 d=land.xy-head.xy;
float lamp=wetImage(head,here,land.xy,grain,pixel,.156,1.21);
float pool=1./(1.+.23*dot(d,d));
reflected+=gold*lamp*power*.972*(1.-.88*coverage);
outLight+=gold*.171*power*pool*pool*bounce;
}
}
if(dark>.015){
vec2 stride=vec2(grain.x*.004,.014+.013*grain.y)*wetWindow;
vec2 f=1.5/texels;
float g=amberTap(uv+stride,f)+amberTap(uv-stride,f);
g+=.48*(amberTap(uv+2.27*stride,f)+amberTap(uv-2.27*stride,f));
reflected+=gold*dark*.103*g;
}
}
return outLight+reflected*sheen*gate*fade;
}
`,`float contactAt(vec2 p,float lift){
vec2 d=vec2(cos(stepHeel.w),sin(stepHeel.w));
vec2 q=vec2(dot(p,d)*4.63,dot(p,vec2(-d.y,d.x))*8.63)/stepHeel.z;
return exp2(-2.22*dot(q,q))*(1.-.8*smoothstep(.0,.082,lift));
}
`,`vec2 characterShadow(vec2 w,vec2 land){
if(stepArea.w<.001)return vec2(0.);
vec2 pt=w-stepArea.xy;
vec2 l=normalize(sun.xy);
if(stepArea.w>1.01){
float size=stepArea.w;
vec2 uv=vec2(.5+dot(pt,vec2(l.y,-l.x))/size,(size*.5-dot(pt,l))/stepArea.z);
float shadow=0.,flockOcclusion=0.;
if(size<4.){
vec2 meadow=land;
vec2 dif=meadow-vec2(1.42,-9.39);
vec2 farUV=vec2(.5+dot(dif,vec2(l.y,-l.x))/14.7,(7.35-dot(dif,l))/(14.7+1.172/max(.035,sun.z)));
if(all(greaterThan(farUV,vec2(.006)))&&all(lessThan(farUV,vec2(.994)))){
shadow=textureLod(stepShadow,vec2(farUV.x,.6+farUV.y*.4),.91).r*.984;
vec2 da=meadow-vec2(5.14,-4.31),db=meadow-vec2(4.07,-12.05);
float r=min(dot(da,da),dot(db,db));
flockOcclusion=.574*exp2(-4.12*r)+.11*exp2(-1.59*r);
}
}
if(all(greaterThan(uv,vec2(.002)))&&all(lessThan(uv,vec2(.998)))){
if(size<4.)uv.y*=.6;
shadow=max(shadow,textureLod(stepShadow,uv,size>4.?1.17:1.25).r);
}else if(shadow+flockOcclusion<.0001)return vec2(0.);
vec2 a=w-stepFeet.xy,b=w-stepFeet.zw,c=w-stepHeel.xy,d=w-stepHeel.zw;
vec2 delta=(a+b+c+d)*.25;
float ao=flockOcclusion;
float bodySize=size>4.?1.:.534;
if(dot(delta,delta)<3.14*bodySize*bodySize){
vec2 axis=normalize((c+d)-(a+b));
vec2 q=vec2(dot(delta,axis),dot(delta,vec2(axis.y,-axis.x)))/bodySize;
float near=min(min(dot(a,a),dot(b,b)),min(dot(c,c),dot(d,d)))/(bodySize*bodySize);
ao=.82*exp2(-69.*near)+.31*exp2(-dot(q*q,vec2(1.94,5.41)));
}
return vec2(.96*shadow,min(1.04,ao+.153*shadow));
}
vec2 uv=vec2(.5+dot(pt,vec2(l.y,-l.x))/3.2,(1.6-dot(pt,l))/stepArea.z);
if(any(lessThan(uv,vec2(.0)))||any(greaterThan(uv,vec2(1.))))return vec2(0.);
float soft=clamp(.65+uv.y*1.67+length(cameraPosition.xy-w)*.013,.61,2.67);
float mask=textureLod(stepShadow,uv,soft).r;
mask*=smoothstep(.0,.041,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
if(port.x==2.)mask*=1.-smoothstep(.79,1.77,abs(land.y-skogarLane(land.x).x));
float pin=max(contactAt(land-stepFeet.xy,stepHeel.x),contactAt(land-stepFeet.zw,stepHeel.y));
vec2 nearGround=pt*vec2(1.74,2.93);
float ambient=.56*exp2(-2.1*dot(nearGround,nearGround));
return vec2(mask*.89,min(1.,pin+.77*ambient))*stepArea.w;
}
`,`vec3 showerHash(vec2 v){
vec3 p=fract(v.xyx*vec3(.11369,.13787,.10913));
p+=dot(p,p.yzx+19.19);
return fract((p.xxy+p.yzz)*p.zyx);
}
`,`vec4 roadDrop(vec2 grid,float w,float t,float seed){
vec3 randomV=showerHash(floor(grid)+seed);
float age=fract(t*(.63+.69*randomV.x)+randomV.y*2.+randomV.z);
vec2 local=fract(grid)-.5-(randomV.yz-.5)*.507;
float d=length(local);
float front=.236*sqrt(age);
float q=d-front;
float ww=min(.105,.009+.57*w);
float envelope=(1.-smoothstep(.018,.094,abs(q)))*(1.-smoothstep(.16,.76,age));
float crest=(1.-smoothstep(.001,ww,abs(q)))*min(1.,.024/ww);
float glint=(1.-smoothstep(.001,ww,abs(q+.034)))*min(1.,.013/ww);
float pit=(1.-smoothstep(.001,.028+w*.4,d))*min(1.,.024/ww)*(1.-smoothstep(.012,.111,age));
vec2 dir=local/max(.001,d);
vec2 gradient=dir*envelope*(crest-glint);
return vec4(gradient,envelope*(crest*(.74+.26*dir.y)+glint*.57),pit);
}
`,`vec4 stormSurface(vec2 p,vec2 w,float z,float viewDistance,float shift){
float s=1.-smoothstep(9.,28.,viewDistance);
float px=max(.0001,min(max(w.x,w.y),.13));
float dropMask=s*cityShower.x*smoothstep(.018,.177,z)*(1.-smoothstep(.026,.106,px));
if(dropMask<.003)return vec4(0.);
vec2 car=abs(p-vec2(shift,0.))*vec2(.44,1.174);
dropMask*=smoothstep(.966,1.123,max(car.x,car.y));
vec2 under=canopy.xy+vec2(shift,0.);
dropMask*=smoothstep(.342,.675,length(p-under));
vec2 slot=p*mat2(.832,-.554,.554,.832);
vec4 waves=roadDrop(slot*2.17,px*2.17,cityShower.y,17.);
waves.xy=waves.xy*mat2(.832,.554,-.554,.832);
if(cityShower.z>.5)waves+=roadDrop(p*3.43,px*3.43,1.22*cityShower.y,33.73)*.69;
return waves*dropMask;
}
`,`void main(){
vec3 v=normalize(w-cameraPosition);
vec3 land=w+vec3(distanceM,0.,0.);vec2 pt=vec2(dot(land,rightDir),dot(land,farDir));
vec2 ripple=vec2(noise(pt*4.5),noise(pt*7.3))-.5;
float dist=length(cameraPosition-w);
float calm=1.-smoothstep(9.,28.,dist);
vec3 ref=reflect(v,vec3(0.,0.,1.));
float a=angle(ref);
float h=ref.z;
vec3 c,detail,farRay=vec3(0.),practical=vec3(0.);vec2 receiver=vec2(1.,0.);
float az=islandAz(v);
farRay=district(v,az);
c=foreland(land,v,az,pt,farRay,ripple,distanceM,receiver);
detail=vec3(0.);
if(bake<.5){
vec2 st=gl_FragCoord.xy/pixels;
vec2 footprint=fwidth(pt);
vec2 warp=ripple*(1.-smoothstep(vec2(.55),vec2(1.4),vec2(4.5,7.3)*max(footprint.x,footprint.y)));
vec2 lookup=vec2(1.-st.x,st.y)+warp*(.00065+.0014*(1.-calm));
vec4 puddles=vec4(0.);
if(port.x==8.&&cityShower.x>.001){
puddles=stormSurface(land.xy,footprint,h,dist,distanceM);
vec2 trace=vec2(dot(puddles.xy,vec2(viewMatrix[0].x,viewMatrix[1].x)),dot(puddles.xy,vec2(viewMatrix[0].y,viewMatrix[1].y)));
lookup+=vec2(-.013,.029)*trace;
}
vec2 texels=vec2(textureSize(mirrorMap,0));
if(wetWindow.x<.9999)lookup=clamp(lookup*wetWindow,1./texels,wetWindow-1./texels);
vec2 tap=mix(.29,.16,smoothstep(.84,1.,texels.x/pixels.x))/texels;
vec4 r=.25*(texture2D(mirrorMap,lookup+tap)+texture2D(mirrorMap,lookup-tap)
+texture2D(mirrorMap,lookup+vec2(tap.x,-tap.y))+texture2D(mirrorMap,lookup+vec2(-tap.x,tap.y)));
vec3 pigment=pow(clamp(r.rgb/max(.0039,r.a),0.,1.),vec3(.4545));
float crack=smoothstep(.22,.55,detail.r);
float fade=1.-smoothstep(.18,.43,h);
float coat=true?terrain.z*terrain.z*(.23+.69*fade)*(port.x==8.?clamp(.61+.32*warp.x+.25*warp.y,.28,.84):1.):mix(.45,.86,fade)-crack*.195;
if(port.x==2.)coat*=smoothstep(.012,.12,receiver.x);
c=mix(c,pigment,clamp(r.a*coat,0.,1.));
c+=crack*.025;
if(port.x==8.&&cityShower.x>.001){
float points=mix(.172,.083,period.w)*puddles.z+.302*puddles.w;
c+=vec3(.785,.902,1.)*points-.058*abs(puddles.y);
}
practical=roadReturn(w,land,receiver,footprint,warp,puddles.xy,lookup,texels,r.a,crack,h);
}
float shadow=sunlightBlocked(w,true);
if(stepArea.w>.0&&bake<.5){
vec2 feet=characterShadow(w.xy,land.xy);
shadow=max(shadow,feet.x);
c*=1.-.54*feet.y;
}
float density=(zone<.5?.89:zone<1.5?.74:.91)*(1.-.29*smoothstep(3.,14.,length(w.xy)));
float penumbra=smoothstep(1.32,3.68,length(w.xy*vec2(.71,1.)));
float shadowKey=mix(mix(.69,.287,penumbra),.96,smoothstep(.04,.977,gapForLight(sunGain)));
c*=1.-shadow*vec3(.48,.38,.255)*density*(1.-.87*period.w)*mix(.47+.53*sunGain,shadowKey,sunInfo.x);
vec3 iceHDR=radiance(c+practical,0.);
if(true&&bake<.5)iceHDR=mix(iceHDR,farRay,smoothstep(280.,325.,length(w.xy)));
if(bake>.5)iceHDR*=.38+.73*exp(-h*6.);
gl_FragColor=vec4(iceHDR,1.);
}
`,`varying vec3 w;
uniform vec3 sun;
uniform float seconds;
uniform vec4 period;
uniform float bake;
const float PI=3.14159265;
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
uniform sampler2D landmark,pano,hinterland;
uniform vec3 axisF,axisR,axisU,nodal;
uniform vec4 windowUV,shoot;
uniform float windEdge[33];
uniform float heroEdge[17],ringEdge[33];
uniform sampler2D dayRing,duskRing,dayLens,duskLens;
uniform vec3 coldEye,coldF,coldR,coldU;
uniform vec4 coldGate,coldBox;
uniform vec4 ventWind;
varying vec2 tex;
`,`vec2 gateUV(vec3 ray){
float z=dot(ray,axisF);
vec2 original=shoot.xy+vec2(dot(ray,axisR),-2.40049*dot(ray,axisU))/(max(.028,z)*shoot.z);
vec2 at=original*windowUV.zw+windowUV.xy;
if(11.==6.){
float dy=.054*smoothstep(.355,.544,at.y)+(.051-.048*at.x)*smoothstep(.628,.736,at.y);
at.y+=dy*(1.-smoothstep(.775,.994,at.y));
}
return at;
}
`,`float pictureMask(vec2 uv,float z){
vec2 side=min(uv,1.-uv);
if(11.==6.&&uv.x<.1)side.x*=3.2;return smoothstep(.18,.38,z)*smoothstep(.001,.077,min(side.x,side.y));
}
`,`vec3 projectiveMap(vec2 uv){
vec3 photo=texture2D(pano,clamp(uv,.0004,.9996)).rgb;return photo;
}
`,`vec3 skyAir(vec3 col,vec3 dir,float clearance){
if(bake>.5||sunInfo.x<.001)return col;
float d=length(dir-sun);
float mask=smoothstep(-.001,.036,clearance);
float visible=smoothstep(-.005,.007,clearance);
float fade=smoothstep(-.206,.052,clearance);
float luma=dot(col,vec3(.24,.68,.08));
float daylight=sunInfo.x;
vec2 side=normalize(vec2(sun.y,-sun.x));
vec2 around=vec2(dot(dir.xy,side),dir.z-sun.z);
float temperature=sunDay.w-.60;
float headroom=1.-mask*.985*smoothstep(.655,.952,luma);
if(11.>.5)col*=1.+temperature*vec3(.174,.012,-.168)*(.75+.36*mask)*daylight*headroom;
if(mask<.999)col=mix(distantShade(col,dir,clearance),col,mask);
if(clearance<=-.206)return col;
vec2 eye=lightSpace(cameraPosition);
float opening=gapAt(eye);
float windLevel=cloudAir.z;
vec3 warm=mix(vec3(1.,.88,.69),vec3(1.,.57,.276),sunDay.w*.56+period.z*.51);
float rim=exp2(-d*10.);
if(mask>.0001){
vec2 q=projectCloud(eye,dir);
vec4 low=textureLod(cloudAtlas,cloudUV(q),0.);
vec4 high=textureLod(cloudAtlas,upperUV(q),0.);
float gap=gapFraction(low.r,high.b);
float mass=clamp(1.-gap+1.29*(low.g-low.r),0.,1.);
vec2 threads=vec2(.43*q.x+.26*q.y,1.73*q.y+.28*q.x);
vec4 curl=textureLod(cloudAtlas,threads+cloudPath.zw+.018*low.ba,0.);
float lace=smoothstep(.274,.797,curl.g+.37*(curl.a-.5))*(.28+.72*high.b);
float front=skyDeck.x*(.54+.46*windLevel);
float silver=4.*mass*(1.-mass)*(.5+.78*low.a);
float body=(gap-.60)*(.16+.16*windLevel)*front;
vec3 air=col*(1.+body*vec3(1.04,.94,.82));
vec3 base=mix(vec3(.682,.742,.827),vec3(.245,.315,.405),windLevel);
base*=.79+.31*low.g+.32*high.b;
base+=warm*(.08+.42*rim)*silver;
float veil=mass*front*(.18+.145*windLevel);
air=mix(air,base,veil);
vec3 frost=mix(vec3(.85,.915,1.),warm,.27+.42*rim);
air=mix(air,frost,lace*(.255-.111*windLevel)*(.42+cloudAir.x)*(1.-.65*mass));
air+=vec3(.078,.083,.089)*silver*front*(.39+rim)*(1.-luma*.74);
float bright=.55+.45*smoothstep(.38,.978,luma);
float screen=(1.-gap)*(.43+.57*(1.-opening));
air*=1.-.231*bright*screen*min(1.,1.53*rim)*front;
air+=vec3(.037,.016,.002)*bright*screen*front*rim;
col=mix(col,air,mask*daylight);
}
if(d<.62){
float scatter=0.;
if(around.y<.015){
float spread=around.x/(.028+abs(around.y));
float az=atan(spread);
float apertureAt=gapAt(eye+vec2(.218*az,.041*az));
float plume=smoothstep(-.013,.078,-around.y)*(1.-smoothstep(.079,.46,d));
scatter=plume*(.029+.109*apertureAt*apertureAt)*(.25+.75*opening)*sunDay.z*fade*skyDeck.y;
}
float notch=smoothstep(.146,.944,opening)*(.59+.41*smoothstep(.24,.88,opening));
float mist=(.13*rim+.156*exp2(-d*37.))*(.18+.82*opening)*mask;
float shape=exp2(-d*81.)*visible;
float disk=(1.-smoothstep(.0041,.0084,d))*visible;
vec3 shaft=warm*(scatter+mist)+vec3(1.,.91,.78)*(.51*shape+(1.21-.23*windLevel)*disk)*notch*sunDay.z;
col+=shaft*daylight*sunInfo.y*(1.-min(.82,luma*.62))*(1.-smoothstep(.52,.62,d));
}
return col;
}
`,`vec3 latitudeWeights(){
float amber=clamp(period.z/.64,0.,1.);
float blue=clamp((period.x-.13*amber-.045*(1.-period.w-amber))/.375+period.w,0.,1.);
return vec3(blue,max(0.,1.-blue-amber),amber);
}
`,`vec2 coolUV(vec3 w){
vec2 local=vec2(dot(w,coldR),-2.40049*dot(w,coldU))/(max(.028,dot(w,coldF))*coldGate.z);
return (coldGate.xy+local)*coldBox.zw+coldBox.xy;
}
`,`vec3 orientEye(vec3 dir,vec3 eye,float scale){
if(bake>.5)return dir;
vec3 offset=(cameraPosition-eye)*scale;
float ac=dot(offset,dir);
float dist=sqrt(max(1.,85.*85.-dot(offset,offset)+ac*ac))-ac;
return normalize(offset+dir*dist);
}
`,`vec3 arcTexture_dayRing(float az,float lat){
vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);
vec2 dx=dFdx(uv),dy=dFdy(uv);
dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
return textureGrad(dayRing,uv,dx,dy).rgb;
}
`,`vec3 arcTexture_duskRing(float az,float lat){
vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);
vec2 dx=dFdx(uv),dy=dFdy(uv);
dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
return textureGrad(duskRing,uv,dx,dy).rgb;
}
`,`vec3 arcTexture_landmark(float az,float lat){
vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);
vec2 dx=dFdx(uv),dy=dFdy(uv);
dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
return textureGrad(landmark,uv,dx,dy).rgb;
}
`,`vec2 skyPoint(float az,float lat){
return .5+.5*vec2(sin(az),cos(az))*(PI*.5-lat)/1.623;
}
`,`vec3 warmPicture_dayLens(vec2 uv){
return texture2D(dayLens,clamp(uv,.001,.999)*vec2(1.,8./17.)).rgb;
}
`,`vec3 warmPicture_duskLens(vec2 uv){
return texture2D(duskLens,clamp(uv,.001,.999)*vec2(1.,8./17.)).rgb;
}
`,`vec3 warmHorizon_dayRing(vec3 w){
float az=islandAz(w),lat=asin(clamp(w.z,-1.,1.));
vec3 col=arcTexture_dayRing(az,lat);
if(lat>.463){
vec2 skyUV=vec2(1./6.,.5)+skyPoint(az,lat)*vec2(2./3.,8./17.);
col=mix(col,texture2D(dayLens,skyUV).rgb,smoothstep(.464,.591,lat));
}
vec2 picture=gateUV(w);
float usePlate=pictureMask(picture,dot(w,axisF));
usePlate*=1.-smoothstep(.038,.26,distance(cameraPosition,nodal)/shoot.w)*(1.-smoothstep(.012,.19,w.z));
return mix(col,warmPicture_dayLens(picture),usePlate);
}
`,`vec3 warmHorizon_duskRing(vec3 w){
float az=islandAz(w),lat=asin(clamp(w.z,-1.,1.));
vec3 col=arcTexture_duskRing(az,lat);
if(lat>.463){
vec2 skyUV=vec2(1./6.,.5)+skyPoint(az,lat)*vec2(2./3.,8./17.);
col=mix(col,texture2D(duskLens,skyUV).rgb,smoothstep(.464,.591,lat));
}
vec2 picture=gateUV(w);
float usePlate=pictureMask(picture,dot(w,axisF));
usePlate*=1.-smoothstep(.038,.26,distance(cameraPosition,nodal)/shoot.w)*(1.-smoothstep(.012,.19,w.z));
return mix(col,warmPicture_duskLens(picture),usePlate);
}
`,`vec3 blueHour(vec3 col){
return mix(col,col*vec3(.54,.69,.83)+vec3(.005,.01,.03),period.w);
}
`,`float blueAz(vec3 w){
return atan(dot(w.xy,vec2(coldF.y,-coldF.x)),dot(w.xy,coldF.xy));
}
`,`vec3 polarDrape(float az,float alt){
float mask=smoothstep(-.61,-.156,az)*(1.-smoothstep(.19,.951,az))*smoothstep(.058,.157,alt);
if(mask<.002)return vec3(0.);
float q=seconds*.061;
float roll=sin(az*4.21+q*.57);
float n=noise(vec2(az*7.+q,1.7+q*.34));
float crest=.22-.145*az+.048*roll+.061*(n-.5);
float curl=alt-crest+.026*sin(10.7*az+2.4*alt+q);
float stria=noise(vec2((az-.32*alt+.018*roll)*132.+q*2.,q*.4));
float glow=exp(-abs(curl)*19.)*smoothstep(-.053,.012,curl);
float fringe=exp(-38.*abs(curl))*.28;
return vec3(.173,.66,.496)*mask*(.097+.145*period.w)*(.36+.83*stria)*(.49+.7*n)*(glow+fringe);
}
`,`vec3 coldVeil(vec3 col,vec3 raw,vec3 w,float az,float lat,vec2 film,float plate){
float turn=32.*fract(.5+az*.1591549431);
int i=min(31,int(turn));
float crest=(.58-mix(windEdge[i],windEdge[i+1],fract(turn))/128.)*1.046;
float clear=smoothstep(.019,.081,lat-mix(max(.018,crest),.018,plate));
if(clear<.0001)return col;
vec2 f=normalize(coldF.xy);
vec2 p=vec2(dot(raw.xy,vec2(f.y,-f.x)),dot(raw.xy,f));
vec2 q=p/(.72+1.42*max(0.,raw.z));
vec2 lowUV=vec2(.92*q.x+.11*q.y,1.56*q.y-.082*q.x)+cloudPath.xy;
vec2 highUV=vec2(.53*q.x-.19*q.y,2.09*q.y+.056*q.x)+cloudPath.zw;
vec4 over=textureLod(cloudAtlas,highUV,0.);
vec4 deck=textureLod(cloudAtlas,lowUV+.026*(over.ba-.5),0.);
vec4 edges=textureLod(cloudAtlas,vec2(1.21*q.x-.15*q.y,3.67*q.y+.069*q.x)+cloudPath.xy+.028*deck.rg,0.);
float body=smoothstep(.435,.764,.78*deck.g+.22*edges.g+.093*(deck.a-.5));
float silk=smoothstep(.47,.776,over.b+.45*(over.g-over.r)+.14*(over.a-.5));
float lit=smoothstep(.29,.72,.68*edges.g+.32*over.g);
vec2 gate=(film-coldBox.xy)/coldBox.zw;
float plume=plate*(1.-smoothstep(.024,.113,abs(gate.x-.33)))*(1.-smoothstep(.083,.22,w.z));
float rim=1.-smoothstep(.065,.29,w.z);
float depth=clear*(1.-.89*plume)*(.59+.41*rim);
float mass=ventWind.z*body;
float veil=ventWind.w*silk*(1.-.72*body);
vec3 night=vec3(.085,.147,.222)+lit*vec3(.084,.091,.098);
vec3 blue=vec3(.133,.205,.312)+lit*vec3(.155,.157,.158);
vec3 tint=mix(blue,night,period.w)+rim*vec3(.158,.105,.088)*(1.-.53*period.w);
col=mix(col,tint+vec3(.093,.105,.117),depth*veil*.48);
return mix(col,tint,depth*mass*.75);
}
`,`vec3 coldHorizon(vec3 raw){
vec3 w=orientEye(raw,coldEye,.36);
float az=blueAz(w),lat=asin(clamp(w.z,-1.,1.));
vec3 col=arcTexture_landmark(az,lat);
if(lat>.463)col=mix(col,texture2D(hinterland,skyPoint(az,lat)).rgb,smoothstep(.464,.591,lat));
vec2 picture=coolUV(w);
float usePlate=pictureMask(picture,dot(w,coldF));
usePlate*=1.-smoothstep(.037,.31,distance(cameraPosition,coldEye)/coldGate.w)*(1.-smoothstep(.0,.17,w.z));
col=blueHour(mix(col,projectiveMap(picture),usePlate));
if(bake<.5&&w.z>.037){
col+=polarDrape(az,w.z);
if(period.w>.03)col+=period.w*smoothstep(.072,.27,w.z)*skyStars(raw,208.,.971)*.65;
col=coldVeil(col,raw,w,az,lat,picture,usePlate);
}
return col;
}
`,`vec3 ventHorizon(vec3 dir){
vec3 coeff=latitudeWeights();
float skyLine=0.;
vec3 color=vec3(0.);
if(coeff.x>.0001)color=coldHorizon(dir)*coeff.x;
if(coeff.y+coeff.z>.0001){
vec3 w=orientEye(dir,nodal,.23);
vec2 picture=gateUV(w);
float mark=pictureMask(picture,dot(w,axisF));
mark*=1.-smoothstep(.038,.26,distance(cameraPosition,nodal)/shoot.w)*(1.-smoothstep(.012,.19,w.z));
float az=islandAz(w),lat=asin(clamp(w.z,-1.,1.));
skyLine=skyClearance(az,lat,picture,mark);
vec3 b=w;
float blend=0.;
if(skyLine>.011&&bake<.5){
vec2 gate=(picture-windowUV.xy)/windowUV.zw;
float x=gate.x+.25*(gate.y-.158);
float plume=1.-smoothstep(.117,.31,abs(az-.89*(lat-.20)));
float vent=mix(plume,smoothstep(.292,.383,x)*(1.-smoothstep(.714,.852,x)),mark);
float edge=mix(smoothstep(.035,.114,skyLine),smoothstep(.011,.057,skyLine)*smoothstep(.085,.132,w.z),mark);
float freeSky=edge*(1.-vent)*smoothstep(.022,.094,distance(w,sun));
vec3 wind=exposureWind(dir,skyLine+.055);
vec2 axis=normalize(vec2(sun.y,-sun.x));
vec2 tangent=vec2(w.y,-w.x)/max(.32,length(w.xy));
float radial=-.83*dot(axis,w.xy)*max(0.,w.z-.076);
vec3 flow=vec3(tangent*dot(tangent,axis),radial)*(freeSky*ventWind.y);
b=normalize(w-flow*wind.y);w=normalize(w-flow*wind.x);
blend=wind.z;
}
if(coeff.y>.0001){
vec3 g=warmHorizon_dayRing(w);
if(blend>.0)g=mix(g,warmHorizon_dayRing(b),blend);
color+=g*coeff.y;
}
if(coeff.z>.0001){
vec3 g=warmHorizon_duskRing(w);
if(blend>.0)g=mix(g,warmHorizon_duskRing(b),blend);
color+=g*coeff.z;
}
}
return skyAir(color,dir,skyLine);
}
`,`vec3 district(vec3 dir,float a){
vec3 sky=vec3(0.);
sky=ventHorizon(dir);
return sky;
}
`,`void main(){
vec3 dir=normalize(w-cameraPosition);
vec3 hill=district(dir,islandAz(dir));
vec3 hdr=radiance(hill,(11.==11.?.26+1.72*period.z:1.4)*(1.-period.w)*exp(-distance(dir,sun)*23.));
if(bake>.5)hdr*=.84+.62*smoothstep(.29,.90,dot(hill,vec3(.24,.67,.09)));
gl_FragColor=vec4(hdr,1.);
}
`,`varying vec3 w;
uniform float zone;
uniform vec3 sun;
uniform float seconds;
uniform sampler2D shadowField;
uniform vec3 rightDir,farDir;
uniform vec4 period;
uniform float bake;
const float PI=3.14159265;
uniform float sunGain;
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
uniform sampler2D landmark,pano,basalt;
uniform vec3 axisF,axisR,axisU,nodal;
uniform vec4 terrain,windowUV,shoot;
uniform float windEdge[33];
uniform float heroEdge[17],ringEdge[33];
uniform sampler2D dayRing,duskRing,dayLens,duskLens;
uniform vec3 coldEye,coldF,coldR,coldU;
uniform vec4 coldGate,coldBox;
uniform vec4 ventWind;
uniform sampler2D roadBed,rockFace;
uniform sampler2D mirrorMap;uniform vec2 wetWindow;
uniform vec4 roadLights;
uniform vec3 streetHeads[2];
uniform vec2 pixels; uniform float distanceM;
`,`vec3 coldHorizon(vec3 raw){
vec3 w=orientEye(raw,coldEye,.36);
float az=blueAz(w),lat=asin(clamp(w.z,-1.,1.));
vec3 col=arcTexture_landmark(az,lat);
vec2 picture=coolUV(w);
float usePlate=pictureMask(picture,dot(w,coldF));
usePlate*=1.-smoothstep(.037,.31,distance(cameraPosition,coldEye)/coldGate.w)*(1.-smoothstep(.0,.17,w.z));
col=blueHour(mix(col,projectiveMap(picture),usePlate));
if(bake<.5&&w.z>.037){
col+=polarDrape(az,w.z);
if(period.w>.03)col+=period.w*smoothstep(.072,.27,w.z)*skyStars(raw,208.,.971)*.65;
col=coldVeil(col,raw,w,az,lat,picture,usePlate);
}
return col;
}
`,`vec3 caldera(vec3 pos,vec3 ray,vec3 sky,vec3 ash,vec3 mud,float fleck,float film,float blocked){
vec3 weights=latitudeWeights();
vec3 eye=cameraPosition;
float r=length(pos.xy);
float slope=max(0.,-ray.z);
vec3 m=normalize(vec3(ray.xy,-ray.z)+vec3(.021,.014,.068)*fleck);
vec2 wetUV=vec2(.5+islandAz(m)/(2.*PI),.58-clamp(m.z,.028,.38)/1.046);
vec3 reflection=vec3(0.);
if(weights.y>.001)reflection+=weights.y*textureLod(dayRing,wetUV,3.42).rgb;
if(weights.z>.001)reflection+=weights.z*textureLod(duskRing,wetUV,3.06).rgb;
if(weights.x>.001){
wetUV.x=.5+blueAz(m)/(2.*PI);
reflection+=weights.x*blueHour(textureLod(landmark,wetUV,3.72).rgb);
}
float pools=smoothstep(.51,.74,film+.422*fleck);
vec3 rock=mix(ash*vec3(.685,.612,.594),mud*vec3(.876,.759,.634),.51+.235*fleck);
rock*=weights.x*vec3(.602,.709,.88)+weights.y*vec3(1.23,1.31,1.4)+weights.z*vec3(1.16,.97,.86);
vec3 earth=mix(rock+fleck*.131,reflection,.046+(.24+.38*(1.-smoothstep(.045,.24,slope)))*pools);
vec3 printed=vec3(0.);
float covered=0.,freeGround=0.;
if(weights.y+weights.z>.0001){
vec3 loc=pos-nodal;
vec2 uv=gateUV(loc);
float mark=pictureMask(uv,dot(normalize(loc),axisF));
float along=1.-smoothstep(.026,.42,distance(eye,nodal)/shoot.w);
float k=mark*along;
if(weights.y>.0001)printed+=k*weights.y*warmPicture_dayLens(uv);
if(weights.z>.0001)printed+=k*weights.z*warmPicture_duskLens(uv);
covered+=k*(1.-weights.x);
freeGround+=(1.-k)*(1.-weights.x);
}
if(weights.x>.0001){
vec3 loc=pos-coldEye;
vec2 uv=coolUV(loc);
float k=pictureMask(uv,dot(normalize(loc),coldF))*(1.-smoothstep(.025,.39,distance(eye,coldEye)/coldGate.w));
printed+=k*weights.x*blueHour(projectiveMap(uv));
covered+=k*weights.x;
freeGround+=(1.-k)*weights.x;
}
float apron=max(1.-smoothstep(5.2,24.,r),smoothstep(.054,.23,slope));
vec3 col=printed+freeGround*mix(sky,earth,apron);
col*=1.+(.247*sunInfo.x-blocked)*(.28+.13*weights.z)*max(.42,apron);
float contact=1.-smoothstep(3.5,15.,r);
float resolve=smoothstep(.028,.061,slope);
float groundWeight=max(contact,resolve)*(1.-smoothstep(70.,143.,r));
return mix(sky,col,groundWeight);
}
`,`vec3 foreland(vec3 wPos,vec3 ray,float a,vec2 pt,vec3 backing,vec2 warp,float travelOffset,out vec2 receiver){
float k=11.;
bool street=k==8.||k==9.;
bool beach=k==1.;
float slope=-ray.z;
vec2 p=wPos.xy;
float r=length(p);
float x=p.x;
vec2 grid=p*.317;
vec3 rock=texture2D(basalt,grid).rgb;
vec3 dust=texture2D(basalt,mat2(.59,.81,-.81,.59)*grid*.337).rgb;
float weather=noise(p*.24+.32*dust.rb);
float grains=dot(rock,vec3(.22,.68,.10))-.44;
float patina=dot(dust,vec3(.24,.53,.23))-.43;
vec2 flow=p+vec2(.064,.024)*dust.gr;
vec3 road0=texture2D(roadBed,flow*.267).rgb;
vec3 road1=texture2D(roadBed,mat2(.857,.515,-.515,.857)*flow*.63).rgb;
vec3 tarmac=mix(road0,road1,.276);
vec3 mineral=texture2D(rockFace,flow*.311).rgb;
vec3 exposed=vec3(0.);
receiver=vec2(.234*smoothstep(.51,.74,weather+.422*(grains+.58*patina)),grains+.58*patina);
exposed=caldera(wPos,ray,backing,tarmac,mineral,grains+.58*patina,weather,shadeAt(wPos-vec3(travelOffset,0.,0.)));
return exposed;
}
`,`vec3 roadReturn(vec3 w,vec3 land,vec2 wet,vec2 pixel,vec2 warp,vec2 rings,
vec2 uv,vec2 texels,float coverage,float crack,float facing){
float k=11.;
bool ice=k==0.,rain=k==8.,quay=k==9.;
float dip=roadLights.x,tail=roadLights.y;
float night=period.w,dusk=period.z/.64;
float dark=night+.76*dusk;
vec3 cool=vec3(.755,.88,1.);
vec3 ruby=vec3(1.,.061,.017);
vec3 gold=vec3(1.,.616,.28);
vec3 outLight=vec3(0.);
float bounce=clamp(.79+.61*wet.y+.31*warp.x,.48,1.15);
float height=clamp(roadLights.w,-.125,.18);
vec3 eye=cameraPosition;
eye.z+=.008;
vec2 p=w.xy;
if(dip>.001&&p.x>1.99&&p.x<11.6){
float x=p.x-1.954;
vec2 b=vec2((abs(p.y)-.762-.033*x)/(.18+.239*x),(.65+height-.171*x)/(.16+.118*x));
float light=exp2(-1.52*b.x*b.x-1.06*b.y*b.y)*smoothstep(.09,1.5,x)*(1.-smoothstep(4.,9.64,x));
outLight+=cool*dip*(.088+.049*night)*bounce*light;
}
float wetness=ice?1.-.29*crack:wet.x;
vec2 d=vec2(dot(p,vec2(-.862,.507)),dot(p,vec2(.507,.862)))-vec2(4.38,.06);
wetness+=.64*latitudeWeights().x*(1.-smoothstep(.63,1.22,length(d*vec2(.87,.34))+.52*warp.x+.36*warp.y));
if(wetness<.035)return outLight;
float rough=ice?.66:rain?1.34:quay?1.26:k==1.?1.11:.99;
vec2 grain=warp*(ice?.395:.811)+rings*(rain?3.86:0.);
float glints=clamp(.97+wet.y*2.45+grain.x*.92+grain.y*.71,.13,1.56);
float sheen=ice?wetness*.638*mix(1.,glints,.58):
wetness*glints*(rain?1.46:quay?1.77:k==1.?1.82:1.43);
float gate=1.-smoothstep(.49,.998,facing);
float fade=smoothstep(.002,.016,facing);
float side=smoothstep(.77,.92,abs(p.y));
float clear=max(side,smoothstep(1.96,2.31,abs(p.x)));
vec3 reflected=vec3(0.);
if(clear>.001&&abs(p.x)<19.&&abs(p.y)<17.){
for(int j=0;j<2;j++){
float s=j==0?1.:-1.;
vec3 f=vec3(1.954,s*.762,.65+height);
vec3 b=vec3(-2.16,.606*s,.898+height);
vec2 a=normalize(eye.xy-f.xy+vec2(.00001));
float forward=smoothstep(-.126,.46,a.x+.29*s*a.y)*smoothstep(-.91,-.28,a.y*s);
vec2 r=normalize(eye.xy-b.xy+vec2(.00001));
float back=smoothstep(-.12,.52,-r.x+.43*s*r.y)*smoothstep(-.93,-.17,r.y*s);
if(forward>.001){
float white=wetImage(f,eye,p,grain,pixel,.107,rough);
float gain=dip*(.676+.211*night)+roadLights.z*.071;
reflected+=cool*forward*gain*white;
}
if(back>.001){
float red=wetImage(b,eye,p,grain,pixel,.169,rough);
reflected+=ruby*tail*back*(.191+.552*dark)*red;
}
}
vec2 bumper=vec2((p.x+2.42)*2.42,(abs(p.y)-.603)*2.8);
reflected+=ruby*(.026+.063*dark)*tail*exp2(-dot(bumper,bumper));
reflected*=clear;
}
if(rain||quay){
vec3 here=eye+(land-w);
float power=.048+.143*period.x+.83*dusk+.95*night;
if(rain){
for(int i=0;i<2;i++){
vec3 head=streetHeads[i];
vec2 d=land.xy-head.xy;
float lamp=wetImage(head,here,land.xy,grain,pixel,.156,1.21);
float pool=1./(1.+.23*dot(d,d));
reflected+=gold*lamp*power*.972*(1.-.88*coverage);
outLight+=gold*.171*power*pool*pool*bounce;
}
}
if(dark>.015){
vec2 stride=vec2(grain.x*.004,.014+.013*grain.y)*wetWindow;
vec2 f=1.5/texels;
float g=amberTap(uv+stride,f)+amberTap(uv-stride,f);
g+=.48*(amberTap(uv+2.27*stride,f)+amberTap(uv-2.27*stride,f));
reflected+=gold*dark*.103*g;
}
}
return outLight+reflected*sheen*gate*fade;
}
`,`void main(){
vec3 v=normalize(w-cameraPosition);
vec3 land=w+vec3(distanceM,0.,0.);vec2 pt=vec2(dot(land,rightDir),dot(land,farDir));
vec2 ripple=vec2(noise(pt*4.5),noise(pt*7.3))-.5;
float dist=length(cameraPosition-w);
float calm=1.-smoothstep(9.,28.,dist);
vec3 ref=reflect(v,vec3(0.,0.,1.));
float a=angle(ref);
float h=ref.z;
vec3 c,detail,farRay=vec3(0.),practical=vec3(0.);vec2 receiver=vec2(1.,0.);
float az=islandAz(v);
farRay=district(v,az);
c=foreland(land,v,az,pt,farRay,ripple,distanceM,receiver);
detail=vec3(0.);
if(bake<.5){
vec2 st=gl_FragCoord.xy/pixels;
vec2 footprint=fwidth(pt);
vec2 warp=ripple*(1.-smoothstep(vec2(.55),vec2(1.4),vec2(4.5,7.3)*max(footprint.x,footprint.y)));
vec2 lookup=vec2(1.-st.x,st.y)+warp*(.00065+.0014*(1.-calm));
vec4 puddles=vec4(0.);
vec2 texels=vec2(textureSize(mirrorMap,0));
if(wetWindow.x<.9999)lookup=clamp(lookup*wetWindow,1./texels,wetWindow-1./texels);
vec2 tap=mix(.29,.16,smoothstep(.84,1.,texels.x/pixels.x))/texels;
vec4 r=.25*(texture2D(mirrorMap,lookup+tap)+texture2D(mirrorMap,lookup-tap)
+texture2D(mirrorMap,lookup+vec2(tap.x,-tap.y))+texture2D(mirrorMap,lookup+vec2(-tap.x,tap.y)));
vec3 pigment=pow(clamp(r.rgb/max(.0039,r.a),0.,1.),vec3(.4545));
float crack=smoothstep(.22,.55,detail.r);
float fade=1.-smoothstep(.18,.43,h);
float coat=11.>0.?terrain.z*terrain.z*(.23+.69*fade)*(11.==8.?clamp(.61+.32*warp.x+.25*warp.y,.28,.84):1.):mix(.45,.86,fade)-crack*.195;
if(11.==2.)coat*=smoothstep(.012,.12,receiver.x);
vec2 puddle=vec2(dot(w.xy,vec2(-.862,.507)),dot(w.xy,vec2(.507,.862)));
float outline=length((puddle-vec2(4.38,.06))*vec2(.87,.34));
float water=1.-smoothstep(.63,1.22,outline+.52*warp.x+.36*warp.y);
float damp=latitudeWeights().x;
coat=mix(coat,.045+(.386+.31*smoothstep(.2,.75,pigment.x-.7*pigment.z))*water*fade,damp);
c=mix(c,pigment,clamp(r.a*coat,0.,1.));
c+=crack*.025;
practical=roadReturn(w,land,receiver,footprint,warp,puddles.xy,lookup,texels,r.a,crack,h);
}
float shadow=sunlightBlocked(w,true);
float density=(zone<.5?.89:zone<1.5?.74:.91)*(1.-.29*smoothstep(3.,14.,length(w.xy)));
float penumbra=smoothstep(1.32,3.68,length(w.xy*vec2(.71,1.)));
float shadowKey=mix(mix(.69,.287,penumbra),.96,smoothstep(.04,.977,gapForLight(sunGain)));
c*=1.-shadow*vec3(.48,.38,.255)*density*(1.-.87*period.w)*mix(.47+.53*sunGain,shadowKey,sunInfo.x);
if(11.==0.&&h>.125&&h<.42){
vec2 skyPosition=projectCloud(lightSpace(cameraPosition),ref);
float air=(1.-gapAt(skyPosition))*smoothstep(.125,.208,h)*(1.-smoothstep(.26,.42,h));
c+=vec3(.096,.076,.058)*air*(1.-shadow)*(1.-period.w);
}
vec3 iceHDR=radiance(c+practical,0.);
if(11.>0.&&bake<.5)iceHDR=mix(iceHDR,farRay,smoothstep(280.,325.,length(w.xy)));
if(bake>.5)iceHDR*=.38+.73*exp(-h*6.);
gl_FragColor=vec4(iceHDR,1.);
}
`],ne=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[21,22,1,2,4,5,6,7,9,10,11,12,13,14,15,23,24,25,26,27,28],[29,1,6,9,10,11,12,13,14,15,16,30,31,32,33,34,35,36,37,38,17,18,39,40,41,42,43,44],[45,22,1,2,6,7,9,10,11,12,13,14,15,23,24,46,16,30,31,32,33,34,35,36,37,38,17,18,39,40,41,47,43,48,49,50,51,52,53,25,26,54,55,56,57,58,59,60],[61,1,2,6,10,11,12,13,14,15,16,30,62,63,64,38,17,18,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84],[85,22,1,2,6,7,10,11,12,13,14,15,23,24,46,16,30,62,63,64,38,17,18,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,86,82,87,83,88,25,26,89,90]];export function terrainSource(c,w){return ne[2*c+(w?1:0)].map(h=>ae[h]).join("")}import*as d from"./vendor.mjs?v=trailsB50cc88";const J=d.Vector3,K=Math.PI*2,H=.94,ce=d.MathUtils.clamp,ee=new J(-Math.sin(H),Math.cos(H),0),te=new J(-Math.cos(H),-Math.sin(H),0),Q=(c,w,h)=>new J().addScaledVector(ee,c).addScaledVector(te,w).setZ(h),$=`
 varying vec3 w;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   w=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`,oe=`
 varying vec3 w;
 uniform sampler2D glacier;
 uniform float zone,mirrorLand;
 uniform vec3 sun;
 uniform float seconds;
 uniform sampler2D shadowField;
 // Orthographic lookup down the true light vector. A centimetre-scale bias
 // separates terrain receivers from casters. The mip footprint grows down-sun.
 float sunlightBlocked(vec3 pos, bool ice){
    vec2 pt=pos.xy-sun.xy*((pos.z+.008)/sun.z);
    float extent=max(abs(pt.x),abs(pt.y));
    if(extent>=29.95)return 0.;
    vec2 uv=.5+pt/60.;
    float blur=ice?clamp(.36+length(pos.xy)*.22,.6,3.25):.15;
    float fade=1.-smoothstep(22.,29.95,extent);
    vec2 z=textureLod(shadowField,uv,blur).rg;
    if(ice)return fade*z.g*smoothstep(.001,.033,z.x*5.);
    float offset=pos.z+.008;
    float shade=smoothstep(.018,.077,5.*z.x-offset);
    vec2 stride=vec2(.00128,0.);
    shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv+stride,.3).x-offset);
    shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv-stride,.3).x-offset);
    shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv+stride.yx,.3).x-offset);
    shade+=smoothstep(.03,.095,5.*textureLod(shadowField,uv-stride.yx,.3).x-offset);
    return fade*.2*shade;
 }

 uniform vec3 rightDir,farDir;
 uniform vec4 period;
 uniform float bake;

 const float PI=3.14159265;
 float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
   vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
   return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
 }
 // Both sheets move in a common world-space wind. Use a wrapped world
 // direction for cloud coordinates so a full orbit has no atan seam.
 float breeze(){return seconds*(zone<.5?.0027:zone<1.5?.0053:-.0033);}
 float driftCloud(vec3 d){
    float t=breeze();
    vec2 dir=vec2(dot(d,rightDir),dot(d,farDir));
    vec2 a=vec2(dir.x-.31*dir.y,dir.y+.31*dir.x);
    float shear=sin(a.x*6.3-2.*t)*.012;
    vec2 p=vec2(a.x-t*1.9, d.z-.053*dir.x+.047*dir.y+.16*t+shear);
    p=p*vec2(8.8,104.);
    p.y+=1.95*noise(p*vec2(.61,.12))+.65*noise(p*vec2(1.6,.25));
    float fine=.55*noise(p)+.29*noise(2.11*p)+.16*noise(4.33*p);
    vec2 q=vec2(dir.x-.40*t+dir.y*.44,d.z+.041*dir.x+.032*dir.y-.082*t);
    q*=vec2(5.6,46.);
    float broad=.7*noise(q)+.30*noise(q*2.7);
    return smoothstep(.44,.76,fine)*smoothstep(.28,.73,broad)*.75+.42*smoothstep(.56,.84,broad);
 }
 // Project both sky and ice through the same azimuth function. Only the bay
 // in front of the car uses the whole photographic width. Elsewhere join
 // offset strips with a long overlap, always travelling in the same direction.
 vec3 panorama(float a,float v) {
    float x=5.*a/(2.*PI)+.455+.047*sin(3.*a)+.019*sin(6.*a);
    float ph=fract(x);
    float side=smoothstep(.19,1.27,1.-cos(a));
    float crease=.43*sin(a*3.0+1.3)+.29*sin(a*7.0)-.37*sin(a*2.0);
    float k=.594-v;
    float y=clamp(v+side*.255*crease*k*smoothstep(.0,.15,k),.006,.994);
    vec2 uv=vec2(.112+.772*ph,y);
    vec2 dx=vec2(.772*dFdx(x),dFdx(y)),dy=vec2(.772*dFdy(x),dFdy(y));
    dx.x=clamp(dx.x,-.014,.014);dy.x=clamp(dy.x,-.014,.014);
    vec3 base=textureGrad(glacier,uv,dx,dy).rgb;
    if(ph<.144)base=mix(textureGrad(glacier,uv+vec2(.772,0.),dx,dy).rgb,base,smoothstep(0.,.144,ph));
    float l=dot(base,vec3(.28,.56,.16));
    // The photograph has warm light at its left edge. Relight that region
    // from the single world-space sun instead of repeating a sunset.
    float cool=(1.-smoothstep(.09,.5,ph))*smoothstep(.0,.12,ph);
    base=mix(base,l*vec3(.79,.963,1.17),.78*cool);
    vec3 ray=rightDir*sin(a)+farDir*cos(a);
    float glow=exp(-4.5*length(ray-sun));
    return mix(base,vec3(1.,.74,.54)*(.06+.96*l),.54*glow);
 }
 // Palette weights are interpolated during a change of light.
 vec3 grade(vec3 c,float sky,float h,float sunlit){
   float l=dot(c,vec3(.25,.58,.17));
   vec3 glow=vec3(1.,.59,.29)*sunlit;
   vec3 warm=(.42+.58*c.r)*vec3(.98,.58,.4);
   vec3 dawn=c*vec3(1.02,.886,.958)+warm*pow(l,3.)*.25+vec3(.19,.046,.06)*sky;
   vec3 eve=c*vec3(.81,.51,.61)+l*l*vec3(.38,.178,.07)+vec3(.125,.055,.043)*sky;
   vec3 night=c*vec3(.16,.29,.42)+pow(l,5.)*vec3(.165,.21,.25);
   float upper=smoothstep(0.,.25,h);
   dawn=mix(dawn,dawn*vec3(.64,.73,.94),upper*.53);
   eve=mix(eve,vec3(.14,.115,.28)+c*.21,upper*.9);
   night=mix(night,vec3(.013,.035,.114)+c*.045,sky*(.66+.32*upper));
   return period.x*(dawn+.31*glow)+period.y*(c+.072*glow)+
          period.z*(eve+.59*glow)+period.w*night;
 }
 vec3 radiance(vec3 c, float glare){
   return mix(c,pow(max(c,vec3(0.)),vec3(2.2))*1.36+glare*vec3(1.6,1.4,1.2),bake);
 }
 float angle(vec3 d){return atan(dot(d,rightDir),dot(d,farDir));}
 // Camera-facing lobes are anchored to a single world-space sun vector.
 vec3 solar(float d, float h){
   float aureole=exp(-d*17.);
   float disk=1.-smoothstep(.0055,.0083,d);
   vec3 c=vec3(1.,.71,.476)*(.16*aureole+.28*exp(-d*63.));
   c+=vec3(1.,.96,.88)*disk;
   return c*(1.-period.w)*smoothstep(-.003,.024,h);
 }
 uniform sampler2D lightField;
 uniform float sunGain;
 vec3 glowSample(float az,float h,float lod){
   return textureLod(lightField,vec2(az*.5+.5,h/.78),lod).rgb;
 }
// A pair of advected, sheared cloud decks. In this light-space projection a
// point translated along the solar vector still has exactly the same key.
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
vec2 lightSpace(vec3 p){
   vec2 l=normalize(sun.xy);
   vec2 g=p.xy-sun.xy*(p.z/max(.025,sun.z));
   return vec2(dot(g,vec2(l.y,-l.x)),dot(g,l)*sunFlow.w)*sunFlow.x;
}
vec2 projectCloud(vec2 eye,vec3 dir){
   return eye+lightSpace(dir)*(1.08/(sunFlow.x*max(.59,.646+1.24*dir.z)));
}
vec2 cloudUV(vec2 q){
   return vec2(q.x+.23*q.y,q.y-.20*q.x)+cloudPath.xy;
}
vec2 upperUV(vec2 q){
   return vec2(.44*q.x-.26*q.y,1.19*q.y+.08*q.x)+cloudPath.zw;
}
float gapFraction(float low,float high){
   return smoothstep(.302,.711,1.-mix(low,high,cloudAir.x)+cloudAir.y);
}
float gapAt(vec2 q){
   return gapFraction(textureLod(cloudAtlas,cloudUV(q),0.).r,textureLod(cloudAtlas,upperUV(q),0.).b);
}
float gapForLight(float key){
   return clamp((key-sunDay.x)/max(.01,sunDay.y-sunDay.x),0.,1.);
}
float keyThroughCloud(vec3 point){
   if(bake>.5)return .814;
   return mix(sunDay.x,sunDay.y,gapAt(lightSpace(point)));
}
float shadeAt(vec3 point){
   return (1.-keyThroughCloud(point))*sunInfo.x*1.34;
}
vec3 cloudReturn(vec3 rgb,float direct,float lambert){
   // Preserve blue skylight in open shade. Daylight only: window, headlight
   // and night emission must remain independent of the cloud field.
   float d=(direct-.762)*sunInfo.x*(1.-bake)*(.57+.51*cloudAir.w);
   vec3 gain=vec3(.56,.415,.282)*(.57+.62*lambert);
   return rgb*(1.+gain*d);
}

 // A continuous, azimuth-independent star field with varied colour and size.
 vec3 skyStars(vec3 d,float scale,float threshold){
    vec2 uv=d.xy/(1.+d.z)*scale;
    vec2 cell=floor(uv);
    vec2 delta=fract(uv)-.17-.66*vec2(hash(cell+18.42),hash(cell+36.23));
    float r=hash(cell+31.538);
    float a=smoothstep(threshold,1.,r);
    float rad=dot(delta,delta);
    vec3 tint=mix(vec3(.62,.8,1.),vec3(1.,.84,.62),hash(cell+.65));
    return tint*a*(.84*exp(-rad*220.)+.12*exp(-rad*28.));
 }

`;export{Q as xyz,H as yaw0,ee as R,te as D};export function landscape(c){const w=new d.Scene;c.sunGain={value:1},c.lightField={value:null},c.zone={value:0},c.seconds={value:0},c.shadowField={value:null},c.mirrorLand={value:0};const h=384,B=32,I=[],C=[],s=[];for(let n=0;n<=B;n++){const F=n<25?-.052+n*.017:.373+(n-25)*(Math.PI/2-.373)/7;for(let A=0;A<=h;A++){const z=(A/h-.5)*K,e=404+22*Math.sin(4*z+.6)+11*Math.sin(9*z),a=Q(e*Math.cos(F)*Math.sin(z),e*Math.cos(F)*Math.cos(z),e*Math.sin(F));I.push(...a.toArray()),C.push(z,Math.max(.004,.603-F/.475));const t=n*(h+1)+A;A&&n&&s.push(t-h-2,t-h-1,t,t-h-2,t,t-1)}}const y=new d.BufferGeometry;y.setAttribute("position",new d.Float32BufferAttribute(I,3)),y.setAttribute("uv",new d.Float32BufferAttribute(C,2)),y.setIndex(s);const M=new d.Mesh(y,new d.ShaderMaterial({side:d.DoubleSide,uniforms:c,vertexShader:"varying vec2 tex;"+$.replace("w=p.xyz;","w=p.xyz;tex=uv;"),fragmentShader:terrainSource(0,!1)}));M.frustumCulled=!1,w.add(M);const g=new d.Mesh(new d.PlaneGeometry(1250,1250),new d.ShaderMaterial({uniforms:c,vertexShader:$,fragmentShader:terrainSource(0,!0)}));g.position.z=-.008,g.frustumCulled=!1,w.add(g);const x=ie(c);w.add(x);const k=x.geometry;let f;x.useTerrain=(n,F)=>{x.geometry=k,x.rotation.z=F,x.updateMatrixWorld(!0)};function G(n){c.zone.value=n}return{env:w,vista:M,plane:g,shore:x,site:G}}function re(c){const[w,h,B,I,C]=[[48,70,39,24,.78],[32,57,26,20,1.21],[20,74,13.1,29,1.42]][c],s=[],y=[],M=[],g=680,x=87,k=d.MathUtils.smoothstep,f=(e,a)=>{let t=Math.imul(e,19467331)^Math.imul(a,59349297);return t=Math.imul(t^t>>>13,1274126177),((t^t>>>16)>>>0)/2147483648-1},G=(e,a)=>{let t=Math.floor(e),l=Math.floor(a),r=e-t,o=a-l;return r*=r*(3-2*r),o*=o*(3-2*o),(1-o)*((1-r)*f(t,l)+r*f(t+1,l))+o*((1-r)*f(t,l+1)+r*f(t+1,l+1))},n=(e,a)=>G(e,a)+.53*G(1.74*e-.88*a,1.74*a+.88*e)+.236*G(2.7*e+2.8*a,2.7*a-2.8*e);for(let e=0;e<g;e++){const a=K*e/g,t=Math.sin(a),l=Math.cos(a),r=(t/w)**2+(l/h)**2,o=B*t/w**2+I*l/h**2,q=(B/w)**2+(I/h)**2-1;let S=(o+Math.sqrt(o*o-r*q))/r;S*=1+.031*n(t*7,l*9)+.013*n(t*26,l*22)+.004*n(t*89,l*69);const D=t>0?[.46,.32,.177][c]:[.198,.135,.146][c],P=k(1-l,1-Math.cos(D),1-Math.cos(D+.35)),p=C*(.76+.26*Math.cos(a*3-.87)+.12*Math.sin(a*6+.08));for(let i=0;i<=x;i++){const L=i/x,v=.034*i+186*L**3.17-.32,b=v+S*(1-k(v,5,176)),m=b*t,u=b*l,O=1-Math.exp(-Math.max(0,v)*1.2),V=(.053*n(.62*m,.58*u)+.026*n(m*2.26,u*2.4)+.012*n(m*6.3,u*6.2))*(1-.78*k(b,9,33)),j=(.048+.015*n(.126*m,.115*u))*Math.max(0,v),U=.48+.24*n(m*.08,u*.065),R=.11+.15*n(m*.026,u*.045),T=Math.max(.056,.122+.09*U+V)*O,_=j*(.78+.24*n(m*.079,u*.087))*(1-.97*k(v,12,65)),N=b*p*k(b,18,106)*(.018+.028*U+.035*R+.005*n(m*.21,u*.25)),Z=Math.max(0,b*.022*p*(.69+.53*n(m*.026,u*.025)))*k(b,112,185),W=Math.max(.018,N+Z)*k(v,3,36)*(.46+.54*k(1-l,.03,.56));let E=.15*Math.min(v,.18)+T+_*k(b,9,23)+W;if(E=E*(.29+.71*k(b,3,17))*P-.023+(i<12?.009*n(14*m,14*u):0),v<0&&(E=v*.28-.022),i<17&&(E+=.008*Math.sin(11*u+8*m)),s.push(...Q(m,u,E).toArray()),y.push(v),i){const X=e*(x+1)+i,Y=(e+1)%g*(x+1)+i;M.push(X-1,Y-1,X,Y-1,Y,X)}}}for(let e=0;e<g;e++){const a=e*(x+1),t=f(e,97);if(Math.hypot(s[a*3],s[a*3+1])>54||t<.15||s[(a+16)*3+2]<.04)continue;const l=Math.max(0,n(s[a*3]*.32,s[a*3+1]*.34));if(!(l<.24))for(let r=0;r<1+Math.floor(l*4);r++){const o=(a+5+Math.floor(5*(1+f(e,r+144))))*3,q=s[o]+.11*f(e,r+9),S=s[o+1]+.15*f(r+11,e),D=(.032+.124*(1+f(e,r+62))**2*.25)*l,P=y.length;for(let p=0;p<2;p++)for(let i=0;i<6;i++){const L=i*K/6+t+.14*p,v=(1.1-.41*p+.21*f(e+12,i))*D;s.push(q+v*Math.cos(L),S+.77*v*Math.sin(L),s[o+2]+D*(p?.15+.11*f(i,e+r):-.59)),y.push(-2)}s.push(q+.3*D*t,S,s[o+2]+.44*D),y.push(-2);for(let p=0;p<6;p++){const i=P+p,L=P+(p+1)%6;M.push(i,L,i+6,i+6,L,L+6,i+6,L+6,P+12)}}}const F=new d.IcosahedronGeometry(1,1),A=F.attributes.position;for(const[e,a,t,l]of[[-.53,26,1.18,4],[-.43,16,.47,3],[-.69,17,.66,3],[-.34,30,1.26,4],[-.288,25,.44,3],[-.95,24,1.22,9],[-1.38,26,.96,6],[-2.36,26,1.18,5],[2.95,29,1.42,7],[2.6,27,.89,7]]){const r=g+Math.round(e*g/K);for(let o=0;o<l;o++){const q=o%2?1:-1,S=Math.ceil(o*.5)*q,D=t*(o===0?1:(.68+.26*f(o,r))*(1-o*.047)),P=(r+3*S+g)%g,p=(P*(x+1)+a+Math.round(f(o,r+7)*5))*3,i=s[p],L=s[p+1],v=s[p+2],b=.42+e+.42*f(o,P),m=Math.cos(b),u=Math.sin(b),O=.44+.16*f(r+5,o);for(let V=0;V<A.count;V++){const j=A.getX(V),U=A.getY(V),R=A.getZ(V),T=.93+.16*f(Math.round(j*9),Math.round(U*7)+r),_=j*T+.21*R,N=U*.65*T,Z=(R>0?Math.min(.77,R+.1):R)*O+j*.052+.026*U,W=y.length;s.push(i+D*(_*m-N*u),L+D*(_*u+N*m),v+D*Z-.015),y.push(-3),V%3===2&&M.push(W-2,W-1,W)}}}F.dispose();const z=new d.BufferGeometry;return z.setAttribute("position",new d.Float32BufferAttribute(s,3)),z.setAttribute("inland",new d.Float32BufferAttribute(y,1)),z.setIndex(M),z.computeVertexNormals(),z}function ie(c){return new d.Mesh(re(0),new d.ShaderMaterial({uniforms:c,side:d.DoubleSide,vertexShader:"attribute float inland;varying vec3 n;varying float reach;"+$.replace("w=p.xyz;","w=p.xyz;n=normal;reach=inland;"),fragmentShader:oe+`
    varying vec3 n;varying float reach;uniform sampler2D basalt;
    void main(){
      if(w.z<-.007)discard;
      vec3 N=normalize(n);
      if(N.z<0.)N=-N;
      float r=length(w.xy),f=dot(N,sun);
      float inShade=sunlightBlocked(w,false);
      vec2 uv=w.xy+vec2(.31,.74)*w.z;
      vec3 tile=texture2D(basalt,uv*.152).rgb;
      vec3 rock=texture2D(basalt,mat2(.62,.78,-.78,.62)*uv*.052+.216).rgb;
      float grit=dot(tile,vec3(.26,.51,.23));
      float fold=noise(uv*.25)*.62+noise(uv*.061)*.38;
      float steep=1.-smoothstep(.7,.95,N.z);
      float pools=noise(uv*.42)*.45+.55*noise(uv*.13);
      float wet=1.-smoothstep(.06,.87,reach+tile.r*.24-.38*pools);
      float seams=smoothstep(.29,.68,.76*pools+.24*noise(uv*1.15)+.37*steep);
      float mineral=smoothstep(.12,.9,noise(uv*vec2(.031,.079)+grit*.32));
      float moss=(1.-steep)*(1.-smoothstep(8.,60.,r+18.*(mineral-.5)))*(1.-wet)*(.60+.40*seams);
      vec3 turf=mix(tile,rock,.35)*vec3(.91,.91,.78)+vec3(.026,.06,.072);
      turf=mix(turf,vec3(.33,.284,.185)*(.68+.85*grit),.33*mineral);
      vec3 cliff=(.32+.35*rock.g+.48*grit+.46*fold)*vec3(.231,.251,.277);
      cliff*=.78+.42*seams;
      vec3 ground=mix(cliff,turf,moss);
      ground=mix(ground,vec3(.149,.165,.174)*(.68+.81*grit),wet*.84);
      float snow=smoothstep(.076,.121,w.z/max(r,1.)+.023*fold-.047*steep+.025*grit+.017*noise(w.xy*.34)+.016*(seams-.39));
      ground=mix(ground,vec3(.72,.80,.86)*(.91+.11*grit),snow*smoothstep(36.,130.,r));
      vec3 c=ground*(vec3(.60,.68,.78)+(.91+.37*fold)*max(.0,f)*vec3(1.,.85,.61));
      c+=vec3(.23,.21,.057)*smoothstep(-.035,.30,f)*moss*(.4+.6*grit);
      float fissure=noise(uv*vec2(.74,.29))-.5;
      float steppe=noise(uv*.025+vec2(fissure*.09,.2));
      c*=.94+.25*fold+.22*fissure+.060*noise(uv*17.);
      c+=vec3(.068,.064,.041)*max(0.,steppe-.25)*moss;
      if(reach< -1.){
         float slate=noise(uv*7.8+vec2(w.z*1.8,.3))*.68+noise(uv*36.)*.32;
         float fleck=noise(uv*17.+w.z*22.);
         vec3 basaltColor=mix(vec3(.093,.111,.145),vec3(.36,.32,.275),slate);
         c=basaltColor*(.62+.33*fleck)+vec3(.57,.41,.22)*max(.0,f)*(.54+.39*slate);
         c+=vec3(.12,.16,.029)*smoothstep(.58,.82,slate)*max(.0,N.z);
         c+=vec3(.28,.25,.20)*pow(max(0.,dot(reflect(normalize(w-cameraPosition),N),sun)),14.);
      }
      c*=1.-inShade*vec3(.56,.49,.31);
      float lum=clamp(dot(normalize(w-cameraPosition),sun),0.,1.);
      float air=1.-exp(-max(0.,r-5.)*.0095);
      float drift=smoothstep(.0,.09,w.z/max(r,1.));
      float braid=noise(vec2(uv.x*.28+uv.y*.21,uv.y*.061+w.z*2.1));
      c*=.84+.23*braid+.12*seams;
      c=mix(c,vec3(.495,.584,.658),.16*mineral*air*(1.-drift));
      c=mix(c,vec3(.47,.602,.77)+vec3(.23,.069,-.024)*pow(lum,9.),air*.60);
      c+=vec3(.79,.41,.17)*pow(lum,35.)*(.059+.105*air);
      c+=vec3(.42,.55,.59)*(1.-smoothstep(.0,.028,w.z))*(.093+.24*grit);
      c=grade(c,0.,0.,max(0.,f)*.14*sunGain);
      float moving=shadeAt(w);
      c*=1.-.117*sunInfo.x+vec3(.619,.54,.377)*(.264*sunInfo.x-moving)*(.61+.52*cloudAir.w)-.017*period.w;
      if(period.w>.001){
        float az=angle(normalize(w+.01*sun));
        vec3 bounce=glowSample(az,.21,5.4);
        vec3 fill=glowSample(sin(az)*.24+.02,.205,5.7);
        c+=period.w*(bounce*.32+fill*.089)*(.54+.46*N.z)*(.58+.42*grit);
      }
      if(mirrorLand>.5)c=pow(c,vec3(2.2));
      gl_FragColor=vec4(radiance(c,0.),1.);
    }`}))}
