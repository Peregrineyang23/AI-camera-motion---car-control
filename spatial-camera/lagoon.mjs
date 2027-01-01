import * as T from './vendor.mjs?v=r13a';

// The car uses a right handed, metre-scale Z-up frame. D points offshore, R
// runs along the beach. All close geometry and the reflection stay in that frame.
const V=T.Vector3, TAU=Math.PI*2, yaw0=.94, clamp=T.MathUtils.clamp;
const R=new V(-Math.sin(yaw0),Math.cos(yaw0),0),D=new V(-Math.cos(yaw0),-Math.sin(yaw0),0);
const xyz=(x,y,h)=>new V().addScaledVector(R,x).addScaledVector(D,y).setZ(h);
const baseVert=`
 varying vec3 w;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   w=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`;
const atmosphere=`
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

`;

const travelLight="// Iceland · rectified panorama with independent zenith & hero exposure.\nuniform sampler2D landmark,pano,hinterland,basalt;\nuniform vec3 axisF,axisR,axisU,nodal;\nuniform vec4 port,terrain,windowUV,panoFrame,reverseFrame,shoot,production;\nuniform float roadGrade;\nfloat islandAz(vec3 d){\n   return atan(dot(d.xy,vec2(axisF.y,-axisF.x)),dot(d.xy,axisF.xy));\n}\nfloat fieldBorder(float a){return 0.;}\nvec2 gateUV(vec3 ray){\n   float z=dot(ray,axisF);\n   vec2 original=shoot.xy+vec2(dot(ray,axisR),-2.40049*dot(ray,axisU))/(max(.028,z)*shoot.z);\n   return original*windowUV.zw+windowUV.xy;\n}\nfloat pictureMask(vec2 uv,float z){\n   vec2 side=min(uv,1.-uv);\n   return smoothstep(.18,.38,z)*smoothstep(.001,.077,min(side.x,side.y));\n}\nvec3 projectiveMap(vec2 uv){\n   return texture2D(pano,clamp(uv,.0004,.9996)).rgb;\n}\nvec3 stock(vec3 c, vec3 ray, float z){\n   float lamp=dot(c,vec3(.253,.639,.108));\n   float toward=exp(-distance(ray,sun)*6.3);\n   float air=smoothstep(.012,.19,z);\n   float midnight=period.w;\n   // At the recorded light keep the source exposure. During a time change\n   // interpolate the offset from that lighting, not two stacked film LUTs.\n   vec3 daylight=c;\n   if(production.w>.5)daylight=mix(c,vec3(.918,.928,.95)*sqrt(max(.001,lamp)),.70);\n   float shadow=1.-.62*smoothstep(.5,.963,lamp);\n   vec3 tint=vec3(1.)+(period.x-production.x)*vec3(.138,-.061,-.190)\n         +(period.z-production.z)*vec3(.054,-.151,-.017);\n   vec3 evening=daylight*tint;\n   evening+=vec3(.135,.065,.017)*max(0.,period.x+period.z-production.x-production.z)*toward;\n   evening*=1.+.091*(period.y-production.y)*shadow;\n   vec3 cold=mix(c*vec3(.285,.41,.58),vec3(.045,.105,.197)*(1.+.23*c.b),air*.74);\n   cold+=vec3(.052,.045,.058)*lamp*lamp;\n   float fossil=smoothstep(.12,.514,c.r-c.b)*smoothstep(.38,.92,lamp);\n   cold=mix(cold,vec3(.083,.136,.215)*(.67+.41*lamp),fossil*.77);\n   if(port.x==8.||port.x==9.||port.x==7.){\n      float lit=smoothstep(.5,.85,c.r)*smoothstep(.027,.27,c.r-c.b);\n      // Retain practical lights, not a second sunset above the roofs or\n      // its long streak across the wet road.\n      float lampHeight=1.-smoothstep(-.025,.055,z);\n      float bulb=smoothstep(.07,.42,c.r-c.g);\n      cold=mix(cold,c,lit*lampHeight*(.09+.62*bulb));\n   }\n   vec3 result=mix(evening,production.w>.5?c:cold,midnight);\n   if(bake<.5&&midnight>.001&&z>.055){\n      float clear=smoothstep(.071,.25,z);\n      result+=midnight*clear*(skyStars(ray,208.,.967)*.55+glowSample(islandAz(ray),z,.61)*.33);\n   }\n   return result;\n}\nuniform float heroEdge[17],ringEdge[33];\nuniform vec3 plateBearing;\nfloat surveyParallax(vec3 ray){\n   return (.42-.27*smoothstep(17.,60.,shoot.w))*\n      (.11+.89*smoothstep(.056,.361,length(ray-plateBearing)));\n}\n// Signed clearance above the distant skyline, in radians. The same matte\n// keeps the moving cloud layer off roofs and cuts the flare behind a ridge.\nfloat skyClearance(float az,float lat,vec2 frame,float mark){\n   float turn=32.*fract(.5+az*.1591549431);\n   int i=min(31,int(turn));\n   float ring=mix(ringEdge[i],ringEdge[i+1],fract(turn));\n   float ringHeight=(.58-ring/128.)*1.046;\n   vec2 gate=(frame-windowUV.xy)/windowUV.zw;\n   float u=clamp(gate.x,0.,1.)*16.;\n   int j=min(int(u),15);\n   float contour=mix(heroEdge[j],heroEdge[j+1],u-float(j))/243.;\n   float delta=(contour-.473-(gate.y-.5)*.74059)*shoot.z*.5625;\n   return mix(lat-ringHeight,delta,mark*(1.-smoothstep(.49,.61,abs(gate.x-.5))));\n}\n\n// Wind at two altitudes. The translation comes from a shared weather clock,\n// never from wall time or screen position. World-space light coordinates are\n// invariant along the sun vector, so a cloud in front of the disc darkens the\n// lens with exactly the same timing as its shadow at the viewer.\nvec3 distantShade(vec3 rgb,vec3 dir,float clearance){\n   vec2 q=lightSpace(cameraPosition);\n   float rise=smoothstep(-.23,.097,dir.z+.106*clearance);\n   float reach=mix(.079,.794,rise);\n   // Perspective compression past the terrain meshes, for hills on the plate.\n   vec3 ray=vec3(dir.xy,max(-.029,dir.z*.74+.049*clearance));\n   float gap=gapAt(q+lightSpace(ray)*(reach/sunFlow.x));\n   float lum=dot(rgb,vec3(.24,.68,.08));\n   float weight=(1.-.63*smoothstep(.76,1.,lum))*(.67+.33*smoothstep(.04,.26,lum));\n   float gain=(gap-.579)*(.29+.12*cloudAir.z)*cloudAir.w*weight;\n   return rgb*(1.+gain*vec3(1.14,.90,.644)*sunInfo.x);\n}\n// Advect the photographic edges along the same transverse wind. The two\n// footprints exchange at rest, with independently staggered turnover across\n// the dome. Their weights and first derivatives agree at each phase wrap.\nvec3 exposureWind(vec3 dir,float clearance){\n   float tick=sunFlow.y*5.04+.054*sunFlow.z;\n   float v=sin(dot(dir,vec3(2.76,-3.3,2.95))+.52*sunFlow.z);\n   float at=tick+.117*v;\n   vec2 age=fract(vec2(at,at+.5)+.5)-.5;\n   float f=smoothstep(.07,.93,abs(2.*age.x));\n   float smear=(.073+.072*smoothstep(.02,.34,dir.z))*mix(.76,1.12,cloudAir.z);\n   float shield=smoothstep(.017,.105,clearance);\n   return vec3(age*smear*shield, f);\n}\nvec3 skyAir(vec3 col,vec3 dir,float clearance){\n   if(bake>.5||sunInfo.x<.001)return col;\n   float d=length(dir-sun);\n   float mask=smoothstep(-.001,.036,clearance);\n   float visible=smoothstep(-.005,.007,clearance);\n   float fade=smoothstep(-.206,.052,clearance);\n   float luma=dot(col,vec3(.24,.68,.08));\n   float daylight=sunInfo.x;\n   vec2 side=normalize(vec2(sun.y,-sun.x));\n   vec2 around=vec2(dot(dir.xy,side),dir.z-sun.z);\n   float temperature=sunDay.w-.60;\n   // Keep the illuminant on a silver edge neutral. A uniform cool tint on a\n   // near-white sky would turn the brightest opening turquoise in shadow.\n   float headroom=1.-mask*.985*smoothstep(.655,.952,luma);\n   if(port.x>.5)col*=1.+temperature*vec3(.174,.012,-.168)*(.75+.36*mask)*daylight*headroom;\n   if(mask<.999)col=mix(distantShade(col,dir,clearance),col,mask);\n   #ifdef GROUND_PASS\n     // The last few degrees of Hverir still look through the plume.\n     // Carry the same scattered sunlight from the dome across the ground\n     // intersection, before fading it under the near terrain in caldera().\n     if(port.x!=11.||dir.z<=-.062)return col;\n   #endif\n   vec2 eye=lightSpace(cameraPosition);\n   float opening=gapAt(eye);\n   float windLevel=cloudAir.z;\n   vec3 warm=mix(vec3(1.,.88,.69),vec3(1.,.57,.276),sunDay.w*.56+period.z*.51);\n   float rim=exp2(-d*10.);\n   if(mask>.0001){\n      // Project to a finite curved deck, gently compressing at the horizon.\n      // The signed offset is exactly zero at the disc, including at low rise.\n      vec2 q=projectCloud(eye,dir);\n      vec4 low=textureLod(cloudAtlas,cloudUV(q),0.);\n      vec4 high=textureLod(cloudAtlas,upperUV(q),0.);\n      float gap=gapFraction(low.r,high.b);\n      float mass=clamp(1.-gap+1.29*(low.g-low.r),0.,1.);\n      vec2 threads=vec2(.43*q.x+.26*q.y,1.73*q.y+.28*q.x);\n      vec4 curl=textureLod(cloudAtlas,threads+cloudPath.zw+.018*low.ba,0.);\n      float lace=smoothstep(.274,.797,curl.g+.37*(curl.a-.5))*(.28+.72*high.b);\n      float front=skyDeck.x*(.54+.46*windLevel);\n      float silver=4.*mass*(1.-mass)*(.5+.78*low.a);\n      float body=(gap-.60)*(.16+.16*windLevel)*front;\n      vec3 air=col*(1.+body*vec3(1.04,.94,.82));\n      // Cooler bellies, gentle forward scattering on a thinner edge, fine\n      // high cirrus above. Preserve the long contours in the original plate.\n      vec3 base=mix(vec3(.682,.742,.827),vec3(.245,.315,.405),windLevel);\n      base*=.79+.31*low.g+.32*high.b;\n      base+=warm*(.08+.42*rim)*silver;\n      float veil=mass*front*(.18+.145*windLevel);\n      air=mix(air,base,veil);\n      vec3 frost=mix(vec3(.85,.915,1.),warm,.27+.42*rim);\n      air=mix(air,frost,lace*(.255-.111*windLevel)*(.42+cloudAir.x)*(1.-.65*mass));\n      air+=vec3(.078,.083,.089)*silver*front*(.39+rim)*(1.-luma*.74);\n      // A moving bank can also cover a bright patch baked into the sky.\n      float bright=.55+.45*smoothstep(.38,.978,luma);\n      float screen=(1.-gap)*(.43+.57*(1.-opening));\n      // Do not punch a cyan hollow through an already exposed white edge.\n      air*=1.-.231*bright*screen*min(1.,1.53*rim)*front;\n      air+=vec3(.037,.016,.002)*bright*screen*front*rim;\n      col=mix(col,air,mask*daylight);\n   }\n   // The broad fan follows apertures in the upwind deck. It has a softer,\n   // longer tail than the camera iris. No rotating stripes on the hillside.\n   if(d<.62){\n      float scatter=0.;\n      if(around.y<.015){\n         float spread=around.x/(.028+abs(around.y));\n         float az=atan(spread);\n         float apertureAt=gapAt(eye+vec2(.218*az,.041*az));\n         float plume=smoothstep(-.013,.078,-around.y)*(1.-smoothstep(.079,.46,d));\n         scatter=plume*(.029+.109*apertureAt*apertureAt)*(.25+.75*opening)*sunDay.z*fade*skyDeck.y;\n      }\n      float notch=smoothstep(.146,.944,opening)*(.59+.41*smoothstep(.24,.88,opening));\n      float mist=(.13*rim+.156*exp2(-d*37.))*(.18+.82*opening)*mask;\n      float shape=exp2(-d*81.)*visible;\n      float disk=(1.-smoothstep(.0041,.0084,d))*visible;\n      vec3 shaft=warm*(scatter+mist)+vec3(1.,.91,.78)*(.51*shape+(1.21-.23*windLevel)*disk)*notch*sunDay.z;\n      col+=shaft*daylight*sunInfo.y*(1.-min(.82,luma*.62))*(1.-smoothstep(.52,.62,d));\n   }\n   return col;\n}\n\n// Hverir. Three separate photographic surveys. The dusk and diffuse daylight\n// survey share a lens. The blue-hour C reverse has its own nodal position,\n// film gate and horizon. Ground samples remain attached to world XY.\nuniform sampler2D dayRing,duskRing,dayLens,duskLens;\nuniform vec3 coldEye,coldF,coldR,coldU;\nuniform vec4 coldGate,coldBox;\n\nvec3 latitudeWeights(){\n   float amber=clamp(period.z/.64,0.,1.);\n   float blue=clamp((period.x-.13*amber-.045*(1.-period.w-amber))/.375+period.w,0.,1.);\n   return vec3(blue,max(0.,1.-blue-amber),amber);\n}\nvec2 coolUV(vec3 w){\n   vec2 local=vec2(dot(w,coldR),-2.40049*dot(w,coldU))/(max(.028,dot(w,coldF))*coldGate.z);\n   return (coldGate.xy+local)*coldBox.zw+coldBox.xy;\n}\nvec3 orientEye(vec3 dir,vec3 eye,float scale){\n   if(bake>.5)return dir;\n   vec3 offset=(cameraPosition-eye)*scale;\n   float ac=dot(offset,dir);\n   float dist=sqrt(max(1.,85.*85.-dot(offset,offset)+ac*ac))-ac;\n   return normalize(offset+dir*dist);\n}\nvec3 arcTexture(sampler2D tex,float az,float lat){\n   vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);\n   vec2 dx=dFdx(uv),dy=dFdy(uv);\n   dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);\n   return textureGrad(tex,uv,dx,dy).rgb;\n}\nvec2 skyPoint(float az,float lat){\n   return .5+.5*vec2(sin(az),cos(az))*(PI*.5-lat)/1.623;\n}\nvec3 warmPicture(sampler2D atlas,vec2 uv){\n   return texture2D(atlas,clamp(uv,.001,.999)*vec2(1.,8./17.)).rgb;\n}\nvec3 warmHorizon(sampler2D band,sampler2D atlas,vec3 w){\n   float az=islandAz(w),lat=asin(clamp(w.z,-1.,1.));\n   vec3 col=arcTexture(band,az,lat);\n   if(lat>.463){\n      vec2 skyUV=vec2(1./6.,.5)+skyPoint(az,lat)*vec2(2./3.,8./17.);\n      col=mix(col,texture2D(atlas,skyUV).rgb,smoothstep(.464,.591,lat));\n   }\n   vec2 picture=gateUV(w);\n   float usePlate=pictureMask(picture,dot(w,axisF));\n   usePlate*=1.-smoothstep(.038,.26,distance(cameraPosition,nodal)/shoot.w)*(1.-smoothstep(.012,.19,w.z));\n   return mix(col,warmPicture(atlas,picture),usePlate);\n}\nvec3 blueHour(vec3 col){\n   // C is the last light before sunrise. At midnight the ash goes cooler\n   // and the last amber on the eastern horizon retreats.\n   return mix(col,col*vec3(.54,.69,.83)+vec3(.005,.01,.03),period.w);\n}\nfloat blueAz(vec3 w){\n   return atan(dot(w.xy,vec2(coldF.y,-coldF.x)),dot(w.xy,coldF.xy));\n}\nvec3 polarDrape(float az,float alt){\n   // A single, directional arc. No repetition over the remaining bearings.\n   float mask=smoothstep(-.61,-.156,az)*(1.-smoothstep(.19,.951,az))*smoothstep(.058,.157,alt);\n   if(mask<.002)return vec3(0.);\n   float q=seconds*.061;\n   float roll=sin(az*4.21+q*.57);\n   float n=noise(vec2(az*7.+q,1.7+q*.34));\n   float crest=.22-.145*az+.048*roll+.061*(n-.5);\n   float curl=alt-crest+.026*sin(10.7*az+2.4*alt+q);\n   float stria=noise(vec2((az-.32*alt+.018*roll)*132.+q*2.,q*.4));\n   float glow=exp(-abs(curl)*19.)*smoothstep(-.053,.012,curl);\n   float fringe=exp(-38.*abs(curl))*.28;\n   return vec3(.173,.66,.496)*mask*(.097+.145*period.w)*(.36+.83*stria)*(.49+.7*n)*(glow+fringe);\n}\nvec3 coldHorizon(vec3 raw){\n   vec3 w=orientEye(raw,coldEye,.36);\n   float az=blueAz(w),lat=asin(clamp(w.z,-1.,1.));\n   vec3 col=arcTexture(landmark,az,lat);\n   #ifndef GROUND_PASS\n   if(lat>.463)col=mix(col,texture2D(hinterland,skyPoint(az,lat)).rgb,smoothstep(.464,.591,lat));\n   #endif\n   vec2 picture=coolUV(w);\n   float usePlate=pictureMask(picture,dot(w,coldF));\n   usePlate*=1.-smoothstep(.037,.31,distance(cameraPosition,coldEye)/coldGate.w)*(1.-smoothstep(.0,.17,w.z));\n   col=blueHour(mix(col,projectiveMap(picture),usePlate));\n   if(bake<.5&&w.z>.049){\n     col+=polarDrape(az,w.z);\n     if(period.w>.03)col+=period.w*smoothstep(.072,.27,w.z)*skyStars(raw,208.,.971)*.65;\n   }\n   return col;\n}\nvec3 ventHorizon(vec3 dir){\n   vec3 coeff=latitudeWeights();\n   float skyLine=skyClearance(islandAz(dir),asin(clamp(dir.z,-1.,1.)),gateUV(dir),pictureMask(gateUV(dir),dot(dir,axisF)));\n   vec3 color=vec3(0.);\n   if(coeff.x>.0001)color=coldHorizon(dir)*coeff.x;\n   if(coeff.y+coeff.z>.0001){\n      vec3 w=orientEye(dir,nodal,.23);\n      vec3 b=w;\n      float blend=0.;\n      #ifndef GROUND_PASS\n      if(skyLine>.072&&bake<.5){\n         vec3 wind=exposureWind(dir,skyLine);\n         vec3 flow=vec3(normalize(vec2(sun.y,-sun.x)),0.)*smoothstep(.072,.208,skyLine)*.61;\n         b=normalize(w-flow*wind.y);w=normalize(w-flow*wind.x);\n         blend=wind.z;\n      }\n      #endif\n      if(coeff.y>.0001){\n         vec3 g=warmHorizon(dayRing,dayLens,w);\n         if(blend>.0)g=mix(g,warmHorizon(dayRing,dayLens,b),blend);\n         color+=g*coeff.y;\n      }\n      if(coeff.z>.0001){\n         vec3 g=warmHorizon(duskRing,duskLens,w);\n         if(blend>.0)g=mix(g,warmHorizon(duskRing,duskLens,b),blend);\n         color+=g*coeff.z;\n      }\n   }\n   return skyAir(color,dir,skyLine);\n}\nvec3 caldera(vec3 pos,vec3 ray,vec3 sky,vec3 ash,vec3 mud,float fleck,float film,float blocked){\n   vec3 weights=latitudeWeights();\n   vec3 eye=cameraPosition;\n   float r=length(pos.xy);\n   float slope=max(0.,-ray.z);\n   // Close up, blend rust-rich grit and wet charcoal below the angle of\n   // the pinhole. Preserve the actual mud pool only on its own near shore.\n   vec3 m=normalize(vec3(ray.xy,-ray.z)+vec3(.021,.014,.068)*fleck);\n   vec2 wetUV=vec2(.5+islandAz(m)/(2.*PI),.58-clamp(m.z,.028,.38)/1.046);\n   vec3 reflection=vec3(0.);\n   if(weights.y>.001)reflection+=weights.y*textureLod(dayRing,wetUV,3.42).rgb;\n   if(weights.z>.001)reflection+=weights.z*textureLod(duskRing,wetUV,3.06).rgb;\n   if(weights.x>.001){\n     wetUV.x=.5+blueAz(m)/(2.*PI);\n     reflection+=weights.x*blueHour(textureLod(landmark,wetUV,3.72).rgb);\n   }\n   float pools=smoothstep(.51,.74,film+.422*fleck);\n   vec3 rock=mix(ash*vec3(.685,.612,.594),mud*vec3(.876,.759,.634),.51+.235*fleck);\n   rock*=weights.x*vec3(.602,.709,.88)+weights.y*vec3(1.23,1.31,1.4)+weights.z*vec3(1.16,.97,.86);\n   vec3 earth=mix(rock+fleck*.131,reflection,.046+(.24+.38*(1.-smoothstep(.045,.24,slope)))*pools);\n   vec3 printed=vec3(0.);\n   float covered=0.,freeGround=0.;\n   if(weights.y+weights.z>.0001){\n     vec3 loc=pos-nodal;\n     vec2 uv=gateUV(loc);\n     float mark=pictureMask(uv,dot(normalize(loc),axisF));\n     float along=1.-smoothstep(.026,.42,distance(eye,nodal)/shoot.w);\n     float k=mark*along;\n     if(weights.y>.0001)printed+=k*weights.y*warmPicture(dayLens,uv);\n     if(weights.z>.0001)printed+=k*weights.z*warmPicture(duskLens,uv);\n     covered+=k*(1.-weights.x);\n     freeGround+=(1.-k)*(1.-weights.x);\n   }\n   if(weights.x>.0001){\n     vec3 loc=pos-coldEye;\n     vec2 uv=coolUV(loc);\n     float k=pictureMask(uv,dot(normalize(loc),coldF))*(1.-smoothstep(.025,.39,distance(eye,coldEye)/coldGate.w));\n     printed+=k*weights.x*blueHour(projectiveMap(uv));\n     covered+=k*weights.x;\n     freeGround+=(1.-k)*weights.x;\n   }\n   float apron=max(1.-smoothstep(5.2,24.,r),smoothstep(.054,.23,slope));\n   vec3 col=printed+freeGround*mix(sky,earth,apron);\n   col*=1.+(.247*sunInfo.x-blocked)*(.28+.13*weights.z)*max(.42,apron);\n   // A grazing ray intersects the ground hundreds of metres behind the\n   // vents. Re-projecting the steam onto that plane smears it sideways\n   // and gives the distant dome a second exposure. Use its very same\n   // colour (with cloud shade) before the two meshes meet. Keep physical\n   // ground at the wheels and the foreground pools at both survey heights.\n   float contact=1.-smoothstep(3.5,15.,r);\n   float resolve=smoothstep(.028,.061,slope);\n   float groundWeight=max(contact,resolve)*(1.-smoothstep(70.,143.,r));\n   return mix(sky,col,groundWeight);\n}\n\n#ifndef GROUND_PASS\nuniform float windEdge[33];\nfloat windGate(vec2 f){\n   float t=32.*clamp(f.x,0.,1.);\n   int i=min(31,int(t));\n   float contour=mix(windEdge[i],windEdge[i+1],t-float(i));\n   return (contour-f.y)*shoot.z/(2.40049*windowUV.w);\n}\n// The ring is a different projection. Extend protection of a crest by one\n// angular sample on either side, including across the azimuth seam.\nfloat windRing(float az,float lat){\n   float v=32.*fract(.5+az*.1591549431);\n   int i=min(31,int(v));\n   float r=min(ringEdge[i],ringEdge[i+1]);\n   float cut=mix(min(r,ringEdge[(i+31)%32]),min(r,ringEdge[(i+2)%32]),fract(v));\n   return lat-(.58-cut/128.)*1.046;\n}\n#endif\nvec3 coastalHorizon(vec3 dir,float a){\n   // Soft parallax on distant features. The foreground passes through world\n   // space separately. Lock the far sky when on a long aerial approach.\n   // Only the headland has appreciable parallax. The distant break in\n   // the sky must stay registered with the sun when we clear the roof.\n   vec3 shift=(cameraPosition-nodal)*surveyParallax(dir);\n   float depth=reverseFrame.w;\n   vec3 proj=dir;\n   if(bake<.5){\n     float ac=dot(shift,dir);\n     float tau=sqrt(max(1.,depth*depth-dot(shift,shift)+ac*ac))-ac;\n     proj=normalize(shift+dir*max(tau,.1));\n   }\n   float az=islandAz(proj);\n   float z=proj.z;\n   // Centre the upper street on the gap between houses on the reverse lens.\n   if(port.x==8.)az-=.549*smoothstep(1.44,2.94,abs(az));\n   // The lens banks with the road. An unbanked horizon used to tilt the fjord\n   // in the frame, while gravity kept the house plumb. Remove the lateral\n   // component of the grade from distant panoramas; keep the uphill look.\n   if(abs(roadGrade)>.02){\n     vec2 viewAxis=-cameraPosition.xy/max(length(cameraPosition.xy),.01);\n     float arc=dot(viewAxis,proj.xy);\n     float rise=proj.x-viewAxis.x*arc;\n     float v=smoothstep(.015,.32,length(cameraPosition-nodal)/shoot.w);\n     v*=smoothstep(.08,.72,length(proj.xy))*smoothstep(.06,.7,arc);\n     float d=clamp(roadGrade,-.228,.228)*rise;\n     z=mix(z,(z+d)*inversesqrt(1.+2.*z*d+d*d),v);\n   }\n   float lat=asin(clamp(z,-1.,1.));\n   vec2 uv=vec2(.5+az/(2.*PI),.58-lat/1.046);\n   vec2 dx=dFdx(uv),dy=dFdy(uv);\n   dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);\n   vec3 layer=textureGrad(landmark,uv,dx,dy).rgb;\n   #ifndef GROUND_PASS\n   if(lat>.463){\n     vec2 disk=.5+.5*vec2(sin(az),cos(az))*(PI*.5-lat)/1.623;\n     layer=mix(layer,texture2D(hinterland,disk).rgb,smoothstep(.464,.591,lat));\n   }\n   #endif\n   vec2 frame=gateUV(proj);\n   float mark=pictureMask(frame,dot(proj,axisF));\n   float offAxis=length(cameraPosition-nodal)/shoot.w;\n   mark*=1.-smoothstep(.037,.30,offAxis)*(1.-smoothstep(.0,.17,z));\n   if(shoot.w>42.)mark*=1.-smoothstep(.009,.061,offAxis);\n   float clearance=skyClearance(az,lat,frame,mark);\n   vec3 stem=mix(layer,projectiveMap(frame),mark);\n   #ifndef GROUND_PASS\n   float sky=1.-smoothstep(.41,.534,lat);\n   float ringRise=windRing(az,lat);\n   float paperRise=windGate(frame);\n   float ringWind=(1.-mark)*smoothstep(.051,.154,ringRise);\n   float paperWind=mark*smoothstep(.007,.075,paperRise);\n   if((ringWind+paperWind)*sky>.0001&&bake<.5&&sunInfo.x>.001){\n     vec3 wind=exposureWind(dir,max(clearance,mix(ringRise,paperRise,mark)));\n     vec2 crosswind=normalize(vec2(sun.y,-sun.x));\n     float along=dot(vec2(dir.y,-dir.x),crosswind);\n     float horizontal=max(.36,length(dir.xy));\n     vec2 ringSpeed=vec2(.15915*along/horizontal,dot(dir.xy,crosswind)*.956*dir.z)/horizontal;\n     vec3 m1=textureGrad(landmark,uv-ringSpeed*wind.x,dx,dy).rgb;\n     vec3 m2=textureGrad(landmark,uv-ringSpeed*wind.y,dx,dy).rgb;\n     vec3 delta=(mix(m1,m2,wind.z)-layer)*ringWind;\n     if(paperWind>.0001){\n       vec3 velocity=vec3(crosswind,0.);\n       vec2 fc=gateUV(proj-velocity*wind.x);\n       vec2 sc=gateUV(proj-velocity*wind.y);\n       vec3 steady=projectiveMap(frame);\n       vec3 front=mix((projectiveMap(fc)-steady)*smoothstep(.002,.031,windGate(fc)),\n                      (projectiveMap(sc)-steady)*smoothstep(.002,.031,windGate(sc)),wind.z);\n       float lockSun=1.-smoothstep(.023,.165,length(dir-sun));\n       float drift=1.-lockSun*smoothstep(.59,.85,dot(stem,vec3(.24,.68,.08)))*.86;\n       delta+=front*paperWind*drift;\n     }\n     stem+=delta*sky*.90*sunInfo.x;\n   }\n   #endif\n   return skyAir(stock(stem,dir,z),dir,clearance);\n}\nvec3 district(vec3 dir,float a){\n   vec3 sky=vec3(0.);\n   if(port.x==11.)sky=ventHorizon(dir);\n   else sky=coastalHorizon(dir,a);\n   return sky;\n}\n\n\nvec2 cubicLane(float x,float p,float s,vec4 c){float t=clamp((x-p)*s,0.,1.);return vec2(c.x+t*(c.y+t*(c.z+t*c.w)),(c.y+t*(2.*c.z+3.*t*c.w))*s);}vec2 skogarLane(float x){vec2 arcValue=vec2(0.);if(x<10.0000000){if(x<-4.0000000){if(x<-17.0000000){arcValue=cubicLane(x,-34.0000000,0.0588235,vec4(-6.9200000,0.0000000,-0.6000000,0.4000000));}else{arcValue=cubicLane(x,-17.0000000,0.0769231,vec4(-7.1200000,0.0000000,0.4189427,-0.1189427));}}else{if(x<5.0000000){arcValue=cubicLane(x,-4.0000000,0.1111111,vec4(-6.8200000,0.3330396,1.1339207,-0.6269604));}else{arcValue=cubicLane(x,5.0000000,0.2000000,vec4(-5.9800000,0.4000000,0.2500000,-0.3000000));}}}else{if(x<23.0000000){if(x<15.0000000){arcValue=cubicLane(x,10.0000000,0.2000000,vec4(-5.6300000,0.0000000,-0.6179243,0.1979243));}else{arcValue=cubicLane(x,15.0000000,0.1250000,vec4(-6.0500000,-1.0273212,-3.1332057,1.9805269));}}else{if(x<31.0000000){arcValue=cubicLane(x,23.0000000,0.1250000,vec4(-8.2300000,-1.3521519,1.3983762,-1.0262243));}else{if(x<43.0000000){arcValue=cubicLane(x,31.0000000,0.0833333,vec4(-9.2100000,-2.4511086,-10.3842558,5.4653643));}else{arcValue=cubicLane(x,43.0000000,0.0625000,vec4(-16.5800000,-9.0980361,-7.2139279,7.8419639));}}}}return arcValue;}\nvec2 laneNode(float k,float x,float bend){vec2 arcValue=vec2(0.);if(k==5.){if(x<0.0000000){if(x<-29.4800000){if(x<-87.0000000){arcValue=cubicLane(x,-143.0000000,0.0178571,vec4(-22.0000000,0.0000000,45.7577176,-26.7577176));}else{if(x<-54.3100000){arcValue=cubicLane(x,-87.0000000,0.0305904,vec4(-3.0000000,6.5626823,-5.1827710,3.2800886));}else{arcValue=cubicLane(x,-54.3100000,0.0402739,vec4(1.6600000,4.5857693,10.3584614,-8.4342307));}}}else{if(x<-11.5500000){if(x<-20.2700000){arcValue=cubicLane(x,-29.4800000,0.1085776,vec4(8.1700000,0.0000000,-2.2677958,0.8277958));}else{arcValue=cubicLane(x,-20.2700000,0.1146789,vec4(6.7300000,-1.9430207,-2.8551988,1.4182195));}}else{if(x<-3.3600000){arcValue=cubicLane(x,-11.5500000,0.1221001,vec4(3.3500000,-3.1921838,-2.6287159,2.6108996));}else{arcValue=cubicLane(x,-3.3600000,0.2976190,vec4(0.1400000,-0.2530940,0.0861880,0.0269060));}}}}else{if(x<24.5000000){if(x<10.4100000){if(x<3.3900000){arcValue=cubicLane(x,0.0000000,0.2949853,vec4(0.0000000,0.0000000,1.6148440,-0.8748440));}else{arcValue=cubicLane(x,3.3900000,0.1424501,vec4(0.7400000,1.2531549,-0.9483625,0.7552076));}}else{if(x<17.7900000){arcValue=cubicLane(x,10.4100000,0.1355014,vec4(1.8000000,1.7052348,3.5799432,-1.6551780));}else{arcValue=cubicLane(x,17.7900000,0.1490313,vec4(5.4300000,3.5455596,0.7260025,-0.4415621));}}}else{if(x<55.0000000){if(x<34.7700000){arcValue=cubicLane(x,24.5000000,0.0973710,vec4(9.2600000,5.6215292,1.3025287,-1.5240579));}else{arcValue=cubicLane(x,34.7700000,0.0494315,vec4(14.6600000,7.1985174,-5.9858525,4.2273352));}}else{if(x<93.0000000){arcValue=cubicLane(x,55.0000000,0.0263158,vec4(20.1000000,14.8559109,41.5648560,-29.2207669));}else{arcValue=cubicLane(x,93.0000000,0.0147059,vec4(47.3000000,18.4733135,-2.7466269,-4.3266865));}}}}}else if(k==10.){if(x<10.1500000){if(x<-11.3800000){if(x<-39.7900000){if(x<-86.0000000){arcValue=cubicLane(x,-161.0000000,0.0133333,vec4(21.0000000,0.0000000,-75.0000000,50.0000000));}else{arcValue=cubicLane(x,-86.0000000,0.0216403,vec4(-4.0000000,0.0000000,14.2800000,-9.5200000));}}else{if(x<-20.6800000){arcValue=cubicLane(x,-39.7900000,0.0523286,vec4(0.7600000,0.0000000,-6.6000000,4.4000000));}else{arcValue=cubicLane(x,-20.6800000,0.1075269,vec4(-1.4400000,0.0000000,2.9381101,-1.7381101));}}}else{if(x<0.0000000){if(x<-3.8500000){arcValue=cubicLane(x,-11.3800000,0.1328021,vec4(-0.2400000,0.5359173,0.0381654,-0.2040827));}else{arcValue=cubicLane(x,-3.8500000,0.2597403,vec4(0.1300000,0.0000000,-0.2115388,0.0815388));}}else{if(x<4.3300000){arcValue=cubicLane(x,0.0000000,0.2309469,vec4(0.0000000,-0.2007109,-0.0393062,-0.0799828));}else{arcValue=cubicLane(x,4.3300000,0.1718213,vec4(-0.3200000,-0.6979591,-1.6177084,0.4656675));}}}}else{if(x<58.0000000){if(x<26.8600000){if(x<19.8200000){arcValue=cubicLane(x,10.1500000,0.1034126,vec4(-2.1700000,-4.2142150,-2.9377007,0.4519157));}else{arcValue=cubicLane(x,19.8200000,0.1420455,vec4(-8.8700000,-6.3584736,-6.0232206,3.2516942));}}else{if(x<43.1800000){arcValue=cubicLane(x,26.8600000,0.0612745,vec4(-18.0000000,-20.0518836,0.7733481,0.2285355));}else{arcValue=cubicLane(x,43.1800000,0.0674764,vec4(-37.0500000,-16.1817517,-2.0532480,3.0349997));}}}else{if(x<104.0000000){if(x<74.0000000){arcValue=cubicLane(x,58.0000000,0.0625000,vec4(-52.2500000,-12.0736827,-3.0263062,5.5499888));}else{arcValue=cubicLane(x,74.0000000,0.0333333,vec4(-61.8000000,-2.7681159,1.0362319,0.2318841));}}else{if(x<127.0000000){arcValue=cubicLane(x,104.0000000,0.0434783,vec4(-63.3000000,0.0000000,23.0835701,-11.7835701));}else{arcValue=cubicLane(x,127.0000000,0.0196078,vec4(-52.0000000,23.9842577,21.0314847,-22.0157423));}}}}}else {float d=1.+.065*abs(x);arcValue=vec2(bend*x*x/d,bend*x*(1.+d)/(d*d));}return arcValue;}\n// Physical road dimensions in metres. Lane offset is shared with verge.js.\n// Integrate the narrow paint edge across its screen-space footprint at glancing angles.\nuniform vec4 lane;\nuniform sampler2D roadBed,wildSide,rockFace;\nfloat roadBand(float dist,float halfWidth,float stepSize){\n   float a=max(.001,stepSize*.5);\n   return clamp((halfWidth+a-abs(dist))/(2.*a),0.,min(1.,halfWidth/a));\n}\nfloat plankShadow(vec2 p,vec2 a,vec2 halfSize,vec2 axis){\n   vec2 d=p-a;\n   vec2 local=abs(vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x))))-halfSize;\n   return exp(-2.73*length(max(vec2(0.),local)));\n}\nvec3 foreland(vec3 wPos,vec3 ray,float a,vec2 pt,vec3 backing,vec2 warp,float travelOffset,out vec2 receiver){\n   float k=port.x;\n   bool street=k==8.||k==9.;\n   bool beach=k==1.;\n   float slope=-ray.z;\n   vec2 p=wPos.xy;\n   float r=length(p);\n   float x=p.x;\n   vec2 laneMark=laneNode(k,x,lane.y);\n   float y=(p.y-laneMark.x)*inversesqrt(1.+laneMark.y*laneMark.y);\n   float shoulder=abs(y)-lane.x;\n   float stepSize=fwidth(shoulder);\n   vec2 grid=p*.317;\n   vec3 rock=texture2D(basalt,grid).rgb;\n   vec3 dust=texture2D(basalt,mat2(.59,.81,-.81,.59)*grid*.337).rgb;\n   float weather=noise(p*.24+.32*dust.rb);\n   float grains=dot(rock,vec3(.22,.68,.10))-.44;\n   float patina=dot(dust,vec3(.24,.53,.23))-.43;\n   float fine=(noise(p*87.)-.5)*(1.-smoothstep(.009,.042,length(fwidth(p))));\n   float scuff=noise(vec2(x*.12,y*7.)+.17*dust.rg);\n   float rut=1.-smoothstep(.035,.32,abs(abs(y)-.826+(scuff-.5)*.05));\n   float wear=.29*grains+.17*patina+.082*(weather-.5)+fine*.134;\n   float sand=.22*grains+.25*patina+.117*(weather-.43)+fine*.15;\n   float cut=street?.008:.062;\n   float earth=smoothstep(-.13,.43,shoulder+cut*(3.*grains+2.*patina));\n   vec3 side=vec3(.338,.36,.276);\n   if(k==1.)side=vec3(.157,.155,.178);\n   if(k==2.)side=vec3(.33,.382,.197);\n   if(k==3.)side=vec3(.398,.342,.291);\n   if(k==4.)side=vec3(.415,.341,.222);\n   if(k==5.)side=vec3(.292,.329,.219);\n   if(k==6.)side=vec3(.365,.328,.195);\n   if(k==7.)side=vec3(.272,.337,.23);\n   if(k==10.)side=vec3(.17,.161,.157);\n   if(k==11.)side=vec3(.455,.332,.233);\n   vec3 stone=side;\n   if(lane.w>.1)stone=mix(vec3(.251,.238,.215),side,smoothstep(.21,.64,weather+patina*.92+grains*.28));\n   if(street){\n     vec2 uv=vec2(p.x*.73,y*.946);\n     uv.x+=floor(uv.y)*.5;\n     vec2 f=abs(fract(uv+.5)-.5),aa=max(fwidth(p)*.5,.001);\n     float joint=max(roadBand(f.x,.004,aa.x),roadBand(f.y,.004,aa.y));\n     stone=vec3(.386,.389,.383)+hash(floor(uv))*.051-joint*.13;\n   }\n   vec3 road=vec3(.231,.232,.251);\n   if(k==1.||k==10.)road=vec3(.163,.16,.179);\n   if(k==3.||k==11.)road=mix(road,side,.61);\n   road+=wear*.75+(scuff-.5)*.044-.031*rut;\n   // World-locked pavement at two scales. Do not project the skyline onto\n   // the street when departing from the reference camera.\n   vec2 flow=p+vec2(.064,.024)*dust.gr;\n   vec3 road0=texture2D(roadBed,flow*.267).rgb;\n   vec3 road1=texture2D(roadBed,mat2(.857,.515,-.515,.857)*flow*.63).rgb;\n   vec3 tarmac=mix(road0,road1,.276);\n   vec3 mineral=texture2D(rockFace,flow*.311).rgb;\n   // The vent field has its own light receiver and shore grade.\n   vec3 exposed=vec3(0.);\n   if(k==11.){\n   receiver=vec2(.234*smoothstep(.51,.74,weather+.422*(grains+.58*patina)),grains+.58*patina);\n   exposed=caldera(wPos,ray,backing,tarmac,mineral,grains+.58*patina,weather,shadeAt(wPos-vec3(travelOffset,0.,0.)));\n   }else{\n   vec2 turf=flow*.297;\n   vec3 blade=texture2D(wildSide,street?p*vec2(.3125,.356):turf).rgb;\n   vec3 b=texture2D(wildSide,mat2(.695,.719,-.719,.695)*turf*.63).rgb;\n   vec3 verge=street?blade:mix(blade,b,.26);\n   if(!street){\n     float fresh=smoothstep(.131,.613,weather+.75*patina+grains*.3);\n     if(lane.w>.1)stone=mix(mineral*.83,verge*(k==4.||k==6.?1.094:1.06),.27+.73*fresh);\n     else stone=mix(side,verge*.96,.784);\n     if(k==3.)stone=mix(stone,mineral*.91,.71);\n     stone+=.69*sand;\n   }else{\n     stone=k==8.?mix(.77*verge,stone*.73,.285):.69*verge;\n     if(k==9.)stone=mix(stone,.78*tarmac,.82);\n   }\n   road=mix(road,tarmac*(k==3.?.831:k==10.?.693:.87),.751);\n   road+=.043*(scuff-.5)+wear*.23-.014*rut;\n   if(k==10.){\n       // Lava cinders catch reflected light on the worn track, whereas\n       // the surrounding ash absorbs it, even in an oblique view.\n       stone*=vec3(.69,.718,.768)*(.816+weather*.29);\n       float grass=smoothstep(.518,.825,noise(.028*p+.34*patina+.41*dust.rg));\n       stone+=grass*vec3(.192,.193,.052)*smoothstep(2.9,8.,shoulder);\n       road=vec3(.305,.285,.272)+.82*wear-.042*rut+.044*(scuff-.39);\n   }\n   if(k==5.)stone*=vec3(.943,.937,.997)*(.774+.29*weather);\n   float paint=roadBand(shoulder+.19,.046,stepSize)*lane.z;\n   road=mix(road,vec3(.72,.71,.64)+.15*wear,paint*clamp(.76+grains*1.82+scuff*.28,0.,1.));\n   vec3 ground=mix(road,stone+sand*.24,earth);\n   // The plate is photographed from one lens. Its water mist must not\n   // replace solid ground when a hiker reaches the bend, even at that lens.\n   // This strip is fixed in the landscape, independent of the hiker's time.\n   float pathBank=0.;\n   if(k==2.){\n     vec2 trail=skogarLane(x);\n     float across=abs(p.y-trail.x)*inversesqrt(1.+trail.y*trail.y);\n     float rimNoise=.48*patina+.22*grains+.38*(weather-.5)+.085*(noise(p*1.93)-.5);\n     float tread=1.-smoothstep(.29,.78,across+rimNoise);\n     float edge=smoothstep(-32.,-23.,x)*(1.-smoothstep(32.,49.,x));\n     pathBank=edge*(1.-smoothstep(.76,2.36,across+rimNoise));\n     // Damp, compacted grit in the middle. Broken moss and stones at\n     // the edges pick up the same cloud cover as the hillside.\n     float gritLine=abs(across-.218)+.18*patina;\n     float worn=1.-smoothstep(.054,.28,gritLine);\n     vec3 soil=mix(tarmac*vec3(1.08,1.02,.996),vec3(.281,.254,.239),.51);\n     soil+=.74*sand+.32*patina+.037*(worn-.48)+.074*(noise(p*3.4)-.5);\n     soil+=.112*smoothstep(.13,.27,grains+patina*.45);\n     float wornEnd=1.-smoothstep(30.7,45.,x+2.6*(weather-.5));\n     ground=mix(ground,soil,tread*edge*wornEnd);\n   }\n   if(k==9.){\n     float edge=min(min(p.x+25.6,26.4-p.x),min(p.y+23.68,12.45-p.y));\n     float apron=1.-smoothstep(.12,1.64,edge);\n     float outside=smoothstep(.0,1.22,edge);\n     float hazard=(1.-smoothstep(.29,.46,abs(edge-.52)))*smoothstep(.2,.53,scuff+patina*.6);\n     ground=mix(ground,vec3(.434,.399,.343)*(.76+grains*.61+patina),apron*.46);\n     ground+=vec3(.141,.085,.01)*hazard*outside;\n     ground*=1.-.62*exp(-abs(edge)*3.);\n     float warning=roadBand(shoulder+.25,.074,stepSize)*(1.-smoothstep(7.1,13.,abs(x)));\n     ground=mix(ground,vec3(.856,.586,.182),warning*(.69+grains));\n   }\n   if(beach)ground=mix(ground,stone+wear*.69,.70);\n   vec3 up=vec3(ray.xy,-ray.z);\n   float d=distance(up,sun);\n   ground=stock(max(vec3(.012),ground),ray,0.);\n   if(lane.w>.1)ground*=1.+earth*(.21+.24*weather)*(.81+.24*patina);\n   else if(street)ground*=.76;\n   float movingShade=shadeAt(wPos-vec3(travelOffset,0.,0.));\n   float localKey=mix(sunGain,1.-movingShade/1.34,sunInfo.x);\n   ground*=.994+.063*noise(.31*p);\n   ground=mix(ground,backing,.065*smoothstep(5.,25.,r));\n   float pool=smoothstep(.11,.78,weather-.38*grains+.34*patina);\n   float wet=terrain.z*(.28+.36*pool+.30*(1.-smoothstep(.09,.26,slope))+.06*rut);\n   if(k==2.)wet*=1.-.89*earth;\n   float nick=.52*grains+.41*patina+.119*(pool-.4);\n   vec2 envUV=vec2(.5+a/(2.*PI),.58-clamp(up.z,.043,.352)/1.046);\n   envUV+=vec2(.012,.083)*nick+vec2(.001,.029)*warp;\n   vec3 reflected=textureLod(landmark,envUV,2.93+1.27*pool).rgb;\n   // Broken gravel by the warehouses turns the mirror into shallow puddles.\n   if(k==9.){\n     float docks=smoothstep(2.96,6.7,abs(p.y))*smoothstep(5.,11.,abs(p.x));\n     ground=mix(ground,.64*mineral+vec3(.031,.032,.036)+wear*.5,.41*docks);\n     wet*=1.-docks*(.84-.53*smoothstep(.42,.64,weather+.15*patina));\n   }\n   float slick=clamp(wet*(street?.69:.57)*(.69+.47*pool)*(1.+nick),0.,.842);\n   if(!street)slick*=1.-.915*earth;\n   ground=mix(ground,stock(reflected,up,up.z),slick);\n   ground+=wet*vec3(.94,.72,.55)*exp(-distance(up,sun+vec3(warp*.105,0.))*26.)*localKey*sunInfo.x;\n   if(street){\n      if(k==9.){\n         float foot=plankShadow(p,vec2(17.42,-10.24),vec2(6.63,2.745),vec2(.982,-.18886));\n         foot+=plankShadow(p,vec2(-17.95,-7.81),vec2(5.9,2.81),vec2(.892,-.452));\n         foot+=plankShadow(p,vec2(-16.72,-16.94),vec2(4.57,2.39),vec2(.892,-.452));\n         foot+=plankShadow(p,vec2(16.38,-19.24),vec2(5.16,2.94),vec2(.971,-.238));\n         ground*=1.-.64*min(1.,foot);\n      }\n      if(k==8.){\n        float corner=abs(p.y+5.915);\n        float limit=smoothstep(-14.1,-13.49,p.x)*(1.-smoothstep(1.15,1.68,p.x));\n        ground*=1.-.57*exp(-corner*2.)*limit;\n        float endWall=plankShadow(p,vec2(-6.37,-9.075),vec2(7.41,3.16),vec2(1.,0.));\n        float wall=exp(-abs(p.y+6.73)*2.)*(smoothstep(1.01,1.5,p.x)-smoothstep(10.5,10.98,p.x)+smoothstep(12.9,13.6,p.x));\n        float base=exp(-abs(p.y-5.85)*3.)*(1.-smoothstep(3.,3.2,p.x));\n        ground*=1.-.62*max(endWall,max(base,wall));\n        ground+=vec3(.188,.103,.034)*exp(-abs(p.y+5.83)*.76)*limit*pow(max(0.,cos((p.x+.9)*1.878)),3.);\n      }\n   }\n   float farShot=smoothstep(20.,60.,shoot.w);\n   vec3 loc=wPos-nodal;\n   vec3 key=normalize(loc);\n   vec2 uv=gateUV(loc);\n   float mark=pictureMask(uv,dot(key,axisF));\n   vec3 film=projectiveMap(uv);\n   float elevation=ray.z*cos(roadGrade)+ray.x*sin(roadGrade);\n   vec3 roadFilm=stock(film,ray,elevation);\n   float offAxis=length(cameraPosition-nodal)/shoot.w;\n   float follow=1.-smoothstep(.023,.26,offAxis);\n   // Retain the survey on the ground under the drone. Never project a\n   // distant cliff vertically down onto the surface as the camera dives.\n   float aerial=farShot*(1.-smoothstep(.23,1.23,offAxis));\n   float apron=smoothstep(.423,.631,uv.y);\n   float trust=mark*max(follow,aerial*apron);\n   // City/town near set, props and raised kerb require a real ground contact.\n   if(k==8.)trust=0.;\n   if(k==2.)trust*=1.-pathBank;\n   if(k==9.)trust*=smoothstep(.17,.42,uv.y);\n   float grit=clamp((offAxis-.01)*1.7,.056,.72);\n   roadFilm+=grit*(wear*.48+fine*.025);\n   // Only the aerial lens keeps the far road projected into the camera.\n   // Where no real surface is visible, keep the far slope in the sphere.\n   float reach=street?26.:(k==3.?21.:17.);\n   reach+=farShot*min(59.,length(cameraPosition)*.63);\n   float place=1.-smoothstep(reach*.53,reach*1.75,r);\n   float bank=smoothstep(.069,.251,slope);\n   float rim=max(place,bank);\n   float stretch=(1.-smoothstep(.47,1.52,shoulder))*(1.-smoothstep(reach*.82,reach*3.45,r));\n   if(k==2.){\n      // The access lane ends before the falls. Let grass, mist and the\n      // base of the cliff take over instead of running asphalt into water.\n      stretch*=1.-smoothstep(11.,21.,p.x);\n      rim*=1.-smoothstep(13.,23.,p.x);\n   }\n   if(k==5.)stretch*=smoothstep(.113,.255,slope);\n   if(k==10.)stretch*=smoothstep(.081,.238,slope);\n   if(!street&&!beach)rim=max(rim,stretch);\n   float falloff=mix(rim,trust,follow);\n   if(k==8.)falloff=rim;\n   if(k==9.)falloff=max(falloff,rim*(1.-smoothstep(.24,.78,follow)));\n   if(farShot>.02)falloff=max(falloff,trust);\n   falloff=max(falloff,1.-smoothstep(2.4,4.3,r));\n   if(uv.y>.942)falloff=max(falloff,rim*(1.-mark));\n   falloff=max(falloff,smoothstep(.208,.384,slope)*(1.-follow*mark));\n   if(k==5.){\n      float lowHorizon=(1.-smoothstep(.068,.172,slope))*smoothstep(22.,62.,r);\n      falloff*=1.-lowHorizon*(1.-follow);\n   }\n   ground=mix(ground,roadFilm,trust);\n   float skyScale=(.64+.45*cloudAir.w)*(.88+.16*cloudAir.z);\n   ground*=1.+vec3(.616,.529,.392)*(.287*sunInfo.x-movingShade)*skyScale;\n   float streak=distance(up.xy,sun.xy+warp*.036);\n   float glint=exp2(-36.*streak-10.*abs(up.z-sun.z));\n   ground+=vec3(1.,.694,.391)*wet*glint*localKey*localKey*sunInfo.x*(.16+.7*pool);\n   if(k==9.){\n      float edge=min(min(p.x+25.6,26.4-p.x),min(p.y+23.68,12.45-p.y));\n      float pier=smoothstep(-.12,.09,edge);\n      float apron=smoothstep(3.,8.,abs(p.x))*smoothstep(4.,7.,abs(p.y));\n      falloff=max(falloff,apron*.973)*pier;\n   }\n   // At the tangent of the road a pixel spans hundreds of metres. Let\n   // the distant plate take over before the projected shadow aliases.\n   falloff*=1.-smoothstep(reach*1.94,reach*3.68,r);\n   if(k==2.)falloff=max(falloff,pathBank);\n   float returnGain=smoothstep(.16,.73,terrain.z)*(.42*terrain.z+.58*wet);\n   if(!street)returnGain*=1.-(beach?.41:.968)*earth;\n   if(k==9.)returnGain*=smoothstep(-.12,.27,min(min(p.x+25.6,26.4-p.x),min(p.y+23.68,12.45-p.y)));\n   receiver=vec2(returnGain*(.82+.24*pool),nick+fine*.27+.053*(scuff-.5));\n   exposed=mix(backing,ground,falloff);\n   }\n   return exposed;\n}\n";
export {xyz,yaw0,R,D};
export function landscape(u){
 const env=new T.Scene();
 // Close the mountain backdrop outside all three moraine profiles.
 u.sunGain={value:1};u.lightField={value:null};u.zone={value:0};u.seconds={value:0};u.shadowField={value:null};u.mirrorLand={value:0};
 const cols=384,rows=32,p=[],uv=[],index=[];
 for(let j=0;j<=rows;j++){
    const h=j<25?-.052+j*.017:.373+(j-25)*(Math.PI/2-.373)/7;
    for(let i=0;i<=cols;i++){
       const a=(i/cols-.5)*TAU;
       const range=404+22*Math.sin(4*a+.6)+11*Math.sin(9*a);
       const pos=xyz(range*Math.cos(h)*Math.sin(a),range*Math.cos(h)*Math.cos(a),range*Math.sin(h));
       p.push(...pos.toArray());uv.push(a,Math.max(.004,.603-h/.475));
       const k=j*(cols+1)+i;
       if(i&&j)index.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
    }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);
 const vista=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,
   vertexShader:'varying vec2 tex;'+baseVert.replace('w=p.xyz;','w=p.xyz;tex=uv;'),
   fragmentShader:atmosphere+travelLight+`
    varying vec2 tex;
    void main(){
      vec3 dir=normalize(w-cameraPosition);
      if(port.x>0.){
        vec3 hill=district(dir,islandAz(dir));
        vec3 hdr=radiance(hill,(port.x==11.?.26+1.72*period.z:1.4)*(1.-period.w)*exp(-distance(dir,sun)*23.));
        if(bake>.5)hdr*=.84+.62*smoothstep(.29,.90,dot(hill,vec3(.24,.67,.09)));
        gl_FragColor=vec4(hdr,1.);return;
      }
      float a=angle(dir),h=dir.z;
      float flow=breeze()+(seconds-13.)*(skyDeck.z-1.)*(zone<.5?.0027:zone<1.5?.0053:-.0033)*sunInfo.x*(1.-bake);
      // Distance above the fixed snow line on the original Jökulsárlón strip.
      // Only the high wisps follow the wind. Leave the icebergs stationary.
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
      // Keep sky headroom for the solar disk in both the frame and the probe.
      c-=vec3(.092)*smoothstep(.65,1.,c.r)*(1.-smoothstep(.14,.34,tex.y));
      float sky=1.-smoothstep(.28,.42,tex.y);
      c=mix(c,mix(c,vec3(.13,.41,.71),.7),smoothstep(.244,.48,h));
      float d=distance(dir,sun);
      c=grade(c,sky,h,exp(-d*5.5));
      // Extend the sky beyond the photographed strip. This cloud field is
      // world-locked and shared by the view and the reflection capture.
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
         // Start at a clean, moonless gradient above the photographic ridge.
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
      // Shoulder roll-off reserves a slim white core inside the orange veil.
      float rho=1.-smoothstep(.035,.32,d);
      c=mix(c,c/(1.+max(c-.52,vec3(0.))*.72),rho*.95*(1.-bake));
      if(bake>.5)c+=solar(d,h)*.08*sunGain;
      else c=skyAir(c,dir,iceClearance);
      if(bake>.5){
        // Continuous luminance falloff from the ridge to the overhead sky.
        float horizon=exp(-abs(h-.094)*12.);
        c*=.91+.47*horizon;
        c+=period.w*vec3(.10,.24,.31)*horizon;
      }
      vec3 hdr=radiance(c,1.7*(1.-period.w)*exp(-d*21.));
      if(bake>.5){
        // Recover a linear sky/ice luminance range from the graded LDR
        // landscape. The warm edge and its penumbra follow the sun.
        float snow=smoothstep(.29,.84,dot(c,vec3(.24,.67,.09)));
        float rim=exp(-abs(bank)*36.)*smoothstep(.23,.39,h);
        hdr*=.79+.91*snow;
        hdr+=vapour*vapour*(.93*rim+.37*cloud)*smoothstep(.20,.34,h);
        hdr+=period.w*vec3(.008,.018,.037);
      }
      gl_FragColor=vec4(hdr,1.);
    }`
 }));
 vista.frustumCulled=false;env.add(vista);
 const plane=new T.Mesh(new T.PlaneGeometry(1250,1250),new T.ShaderMaterial({uniforms:u,vertexShader:baseVert,
   fragmentShader:atmosphere+`\n#define GROUND_PASS 1\n`+travelLight+`
    uniform sampler2D mirrorMap;uniform vec2 wetWindow;
// Receiver in local metres. w is relative to the car, land follows the
// travelling road. Camera and both lamp housings share the road's Z-up rig.
uniform vec4 roadLights; // dipped beam, rear, running lights, suspension
uniform vec3 streetHeads[2];

// Projection of the virtual light below the plane. Integrate a narrow core
// and an elongated lobe about the light-to-eye axis. The centre moves with
// elevation and parallax, never with screen UV or the day clock.
float wetImage(vec3 light,vec3 eye,vec2 p,vec2 grain,vec2 pixel,float width,float rough){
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
   // Rain breakup is narrow across the specular streak. World-locked
   // roughness stops it swimming under a moving camera.
   float dx=(x+grain.x*spread*.913*rough)/spread;
   float dy=(y+grain.y*size*.72)/(size+.056);
   float footprint=.25*length(pixel)/max(.05,spread);
   float aa=1.+min(6.,footprint*footprint);
   float core=1./(aa+.97*dx*dx+2.1*dy*dy);
   float skirt=1./(aa+.21*dx*dx+.31*dy*dy);
   return visible*(.68*core*core+.32*skirt*skirt)*(.67+.33*smoothstep(.32,2.,focus));
}

// Restrict amber bleed to illuminated windows and fittings captured by
// the existing planar reflection. Red paint, cool sky and dark wood fail
// this colour and luminance gate. Use the active wetWindow at reduced DPR.
float amberTap(vec2 uv,vec2 margin){
   vec4 p=textureLod(mirrorMap,clamp(uv,margin,wetWindow-margin),0.);
   return smoothstep(.091,.41,p.g)*smoothstep(.042,.34,p.r-p.b)*smoothstep(.014,.18,p.g-p.b)*p.a;
}
vec3 roadReturn(vec3 w,vec3 land,vec2 wet,vec2 pixel,vec2 warp,vec2 rings,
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
   // The diffuse dipped beam reaches even dry roads. Its footprint stays
   // under the true projectors, independent of the viewing direction.
   if(dip>.001&&p.x>1.99&&p.x<11.6){
      float x=p.x-1.954;
      vec2 b=vec2((abs(p.y)-.762-.033*x)/(.18+.239*x),(.65+height-.171*x)/(.16+.118*x));
      float light=exp2(-1.52*b.x*b.x-1.06*b.y*b.y)*smoothstep(.09,1.5,x)*(1.-smoothstep(4.,9.64,x));
      outLight+=cool*dip*(.088+.049*night)*bounce*light;
   }
   float wetness=ice?1.-.29*crack:wet.x;
   if(k==11.){
      vec2 d=vec2(dot(p,vec2(-.862,.507)),dot(p,vec2(.507,.862)))-vec2(4.38,.06);
      wetness+=.64*latitudeWeights().x*(1.-smoothstep(.63,1.22,length(d*vec2(.87,.34))+.52*warp.x+.36*warp.y));
   }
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
// The static environment map is independent of these moving silhouettes.
uniform sampler2D stepShadow;
uniform vec4 stepArea,stepFeet,stepHeel;
float contactAt(vec2 p,float lift){
   vec2 d=vec2(cos(stepHeel.w),sin(stepHeel.w));
   vec2 q=vec2(dot(p,d)*4.63,dot(p,vec2(-d.y,d.x))*8.63)/stepHeel.z;
   return exp2(-2.22*dot(q,q))*(1.-.8*smoothstep(.0,.082,lift));
}
vec2 characterShadow(vec2 w,vec2 land){
  if(stepArea.w<.001)return vec2(0.);
  vec2 pt=w-stepArea.xy;
  vec2 l=normalize(sun.xy);
  vec2 uv=vec2(.5+dot(pt,vec2(l.y,-l.x))/3.2,(1.6-dot(pt,l))/stepArea.z);
  if(any(lessThan(uv,vec2(.0)))||any(greaterThan(uv,vec2(1.))))return vec2(0.);
  float soft=clamp(.65+uv.y*1.67+length(cameraPosition.xy-w)*.013,.61,2.67);
  float mask=textureLod(stepShadow,uv,soft).r;
  mask*=smoothstep(.0,.041,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  // At the falls shadow tails should soften into the bank, never the spray.
  if(port.x==2.)mask*=1.-smoothstep(.79,1.77,abs(land.y-skogarLane(land.x).x));
  float pin=max(contactAt(land-stepFeet.xy,stepHeel.x),contactAt(land-stepFeet.zw,stepHeel.y));
  vec2 nearGround=pt*vec2(1.74,2.93);
  float ambient=.56*exp2(-2.1*dot(nearGround,nearGround));
  return vec2(mask*.89,min(1.,pin+.77*ambient))*stepArea.w;
}
// Rain strikes measured in street metres. Filter out the rings when they
// are narrower than one projected pixel, particularly at grazing angles.
uniform vec4 cityShower;
uniform vec3 canopy;
// Identical impact sequence in the rain vertex shader and pavement shader.
vec3 showerHash(vec2 v){
    vec3 p=fract(v.xyx*vec3(.11369,.13787,.10913));
    p+=dot(p,p.yzx+19.19);
    return fract((p.xxy+p.yzz)*p.zyx);
}

vec4 roadDrop(vec2 grid,float w,float t,float seed){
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
vec4 stormSurface(vec2 p,vec2 w,float z,float viewDistance,float shift){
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

    uniform vec2 pixels; uniform float distanceM;
    void main(){
      vec3 v=normalize(w-cameraPosition);
      vec3 land=w+vec3(distanceM,0.,0.);vec2 pt=vec2(dot(land,rightDir),dot(land,farDir));
      vec2 ripple=vec2(noise(pt*4.5),noise(pt*7.3))-.5;
      float dist=length(cameraPosition-w);
      float calm=1.-smoothstep(9.,28.,dist);
      vec3 ref=reflect(v,vec3(0.,0.,1.));
      float a=angle(ref);
      // The ice grain is fixed in world space. Distant reflections follow
      // the reflected ray and flatten as it approaches the horizon.
      float h=ref.z;
      vec3 c,detail,practical=vec3(0.);vec2 receiver=vec2(1.,0.);
      if(port.x>0.){
         float az=islandAz(v);
         c=foreland(land,v,az,pt,district(v,az),ripple,distanceM,receiver);
         detail=vec3(0.);
      }else{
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
      }
      if(bake<.5){
        vec2 st=gl_FragCoord.xy/pixels;
        // Flatten subpixel ripples at grazing angles to prevent shimmering in motion.
        vec2 footprint=fwidth(pt);
        vec2 warp=ripple*(1.-smoothstep(vec2(.55),vec2(1.4),vec2(4.5,7.3)*max(footprint.x,footprint.y)));
        vec2 lookup=vec2(1.-st.x,st.y)+warp*(.00065+.0014*(1.-calm));
        // Mirror texels are premultiplied. Integrate subpixel coverage while still
        // linear, before unpremultiplication and display transfer. Ice stays sharp.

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
        float coat=port.x>0.?terrain.z*terrain.z*(.23+.69*fade)*(port.x==8.?clamp(.61+.32*warp.x+.25*warp.y,.28,.84):1.):mix(.45,.86,fade)-crack*.195;

          // The Skógafoss pavement takes a mirror. The bank and footpath
          // share the rough transmission mask already used for lamp returns.
          if(port.x==2.)coat*=smoothstep(.012,.12,receiver.x);
          if(port.x==11.){
             vec2 puddle=vec2(dot(w.xy,vec2(-.862,.507)),dot(w.xy,vec2(.507,.862)));
             float outline=length((puddle-vec2(4.38,.06))*vec2(.87,.34));
             float water=1.-smoothstep(.63,1.22,outline+.52*warp.x+.36*warp.y);
             float damp=latitudeWeights().x;
             coat=mix(coat,.045+(.386+.31*smoothstep(.2,.75,pigment.x-.7*pigment.z))*water*fade,damp);
          }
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
      // Leave scattered blue skylight and preserve the reflected body in shadow.
      float density=(zone<.5?.89:zone<1.5?.74:.91)*(1.-.29*smoothstep(3.,14.,length(w.xy)));
      float penumbra=smoothstep(1.32,3.68,length(w.xy*vec2(.71,1.)));
      float shadowKey=mix(mix(.69,.287,penumbra),.96,smoothstep(.04,.977,gapForLight(sunGain)));
      c*=1.-shadow*vec3(.48,.38,.255)*density*(1.-.87*period.w)*mix(.47+.53*sunGain,shadowKey,sunInfo.x);
      if(port.x==0.&&h>.125&&h<.42){
         vec2 skyPosition=projectCloud(lightSpace(cameraPosition),ref);
         float air=(1.-gapAt(skyPosition))*smoothstep(.125,.208,h)*(1.-smoothstep(.26,.42,h));
         c+=vec3(.096,.076,.058)*air*(1.-shadow)*(1.-period.w);
      }
      vec3 iceHDR=radiance(c+practical,0.);
      if(bake>.5)iceHDR*=.38+.73*exp(-h*6.);
      gl_FragColor=vec4(iceHDR,1.);
    }`
 }));
 plane.position.z=-.008;plane.frustumCulled=false;env.add(plane);
 const shore=coast(u);env.add(shore);
 const glacial=shore.geometry;let flank;
 shore.useTerrain=(index,rotation)=>{
   shore.geometry=glacial;
   shore.rotation.z=rotation;
   shore.updateMatrixWorld(true);
 };
 // Keep all three light rigs registered to the same F1 inlet.
 function site(n){u.zone.value=n}
 return {env,vista,plane,shore,site};
}


// A single continuous, closed shore. The innermost strip is below the ice.
// Width and centre describe an asymmetric glacial trough in metres.
function ground(variant) {
 const [rx,ry,cx,cy,rise]=[[48,70,39,24,.78],[32,57,26,20,1.21],[20,74,13.1,29,1.42]][variant];
 const p=[],b=[],index=[],sectors=680,rings=87;
 const smooth=T.MathUtils.smoothstep;
 const hash=(x,y)=>{
    let n=(Math.imul(x,19467331)^Math.imul(y,59349297));
    n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/2147483648-1;
 };
 const field=(x,y)=>{
    let a=Math.floor(x),b=Math.floor(y),s=x-a,t=y-b;
    s*=s*(3-2*s);t*=t*(3-2*t);
    return (1-t)*((1-s)*hash(a,b)+s*hash(a+1,b))+t*((1-s)*hash(a,b+1)+s*hash(a+1,b+1));
 };
 const hill=(x,z)=>field(x,z)+.53*field(1.74*x-.88*z,1.74*z+.88*x)+.236*field(2.7*x+2.8*z,2.7*z-2.8*x);
 for(let i=0;i<sectors;i++){
   const a=TAU*i/sectors;
   const X=Math.sin(a),Y=Math.cos(a);
   const A=(X/rx)**2+(Y/ry)**2,B=cx*X/rx**2+cy*Y/ry**2,C=(cx/rx)**2+(cy/ry)**2-1;
   let edge=(B+Math.sqrt(B*B-A*C))/A;
   edge*=1+.031*hill(X*7,Y*9)+.013*hill(X*26,Y*22)+.004*hill(X*89,Y*69);
   const bay=X>0?[.46,.32,.177][variant]:[.198,.135,.146][variant];
   const opening=smooth(1-Y,1-Math.cos(bay),1-Math.cos(bay+.35));
   const lift=rise*(.76+.26*Math.cos(a*3-.87)+.12*Math.sin(a*6.0+.08));
   for(let j=0;j<=rings;j++){
     const s=j/rings,d=.034*j+186*s**3.17-.32;
     const r=d+edge*(1-smooth(d,5,176)),x=r*X,y=r*Y;
     const wet=1-Math.exp(-Math.max(0,d)*1.2);
     // Rounded grass hummocks, folded basalt and receding mountain shelves.
     const bumps=(.053*hill(.62*x,.58*y)+.026*hill(x*2.26,y*2.4)+.012*hill(x*6.3,y*6.2))*(1-.78*smooth(r,9,33));
     const slope=(.048+.015*hill(.126*x,.115*y))*Math.max(0,d);
     const broad=.48+.24*hill(x*.08,y*.065);
     const swell=.11+.15*hill(x*.026,y*.045);
     const low=Math.max(.056,.122+.09*broad+bumps)*wet;
     const mid=slope*(.78+.24*hill(x*.079,y*.087))*(1-.97*smooth(d,12,65));
     const distant=r*lift*smooth(r,18,106)*(.018+.028*broad+.035*swell+.005*hill(x*.21,y*.25));
     const snow=Math.max(0,r*.022*lift*(.69+.53*hill(x*.026,y*.025)))*smooth(r,112,185);
     const mt=Math.max(.018,distant+snow)*smooth(d,3,36)*(.46+.54*smooth(1-Y,.03,.56));
     let h=.15*Math.min(d,.18)+low+mid*smooth(r,9,23)+mt;
     h=h*(.29+.71*smooth(r,3,17))*opening-.023+(j<12?.009*hill(14*x,14*y):0);
     if(d<0)h=d*.28-.022;
     if(j<17)h+=.008*Math.sin(11*y+8*x);
     p.push(...xyz(x,y,h).toArray());b.push(d);
     if(j){
       const n=i*(rings+1)+j,m=(i+1)%sectors*(rings+1)+j;
       index.push(n-1,m-1,n,m-1,m,n);
     }
   }
 }
 // Partially buried clusters of wet basalt. Keep them in the shore buffer so
 // the contact edges also appear in the mirror and need no extra draw call.
 for(let i=0;i<sectors;i++){
    const row=i*(rings+1),pick=hash(i,97);
    const radius=Math.hypot(p[row*3],p[row*3+1]);
    if(radius>54 || pick<.15 || p[(row+16)*3+2]<.04)continue;
    const spread=Math.max(0,hill(p[row*3]*.32,p[row*3+1]*.34));
    if(spread<.24)continue;
    for(let j=0;j<1+Math.floor(spread*4);j++){
       const k=(row+5+Math.floor(5*(1+hash(i,j+144))))*3;
       const x=p[k]+.11*hash(i,j+9),y=p[k+1]+.15*hash(j+11,i);
       const size=(.032+.124*(1+hash(i,j+62))**2*.25)*spread;
       const base=b.length;
       for(let ring=0;ring<2;ring++)for(let a=0;a<6;a++){
          const th=a*TAU/6+pick+.14*ring;
          const rad=(1.1-.41*ring+.21*hash(i+12,a))*size;
          p.push(x+rad*Math.cos(th),y+.77*rad*Math.sin(th),p[k+2]+size*(ring?.15+.11*hash(a,i+j):-.59));
          b.push(-2);
       }
       p.push(x+.3*size*pick,y,p[k+2]+.44*size);b.push(-2);
       for(let a=0;a<6;a++){
           const n=base+a,m=base+(a+1)%6;
           index.push(n,m,n+6,n+6,m,m+6,n+6,m+6,base+12);
       }
    }
 }
 // Low, weathered basalt outcrops. Seat each stone in the sampled bank,
 // including a submerged skirt. The same vertices are used for sun and mirror.
 const rockShape=new T.IcosahedronGeometry(1,1);
 const pts=rockShape.attributes.position;
 for(const [angle,ring,scale,count] of [[-.53,26,1.18,4],[-.43,16,.47,3],[-.69,17,.66,3],[-.34,30,1.26,4],[-.288,25,.44,3],[-.95,24,1.22,9],[-1.38,26,.96,6],[-2.36,26,1.18,5],[2.95,29,1.42,7],[2.6,27,.89,7]]){
   const key=sectors+Math.round(angle*sectors/TAU)
   for(let j=0;j<count;j++){
     const sign=j%2?1:-1,q=Math.ceil(j*.5)*sign
     const size=scale*(j===0?1:(.68+.26*hash(j,key))*(1-j*.047))
     const sector=(key+3*q+sectors)%sectors
     const k=(sector*(rings+1)+ring+Math.round(hash(j,key+7)*5))*3
     const x=p[k],y=p[k+1],z=p[k+2]
     const rot=.42+angle+.42*hash(j,sector),cs=Math.cos(rot),sn=Math.sin(rot)
     const squash=.44+.16*hash(key+5,j)
     for(let n=0;n<pts.count;n++){
       const ax=pts.getX(n),ay=pts.getY(n),az=pts.getZ(n)
       const jag=.93+.16*hash(Math.round(ax*9),Math.round(ay*7)+key)
       const X=ax*jag+.21*az,Y=ay*.65*jag
       const Z=(az>0?Math.min(.77,az+.10):az)*squash+ax*.052+.026*ay
       const vi=b.length
       p.push(x+size*(X*cs-Y*sn),y+size*(X*sn+Y*cs),z+size*Z-.015)
       b.push(-3)
       if(n%3===2)index.push(vi-2,vi-1,vi)
     }
   }
 }
 rockShape.dispose()
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('inland',new T.Float32BufferAttribute(b,1));
 geo.setIndex(index);geo.computeVertexNormals();
 return geo;
}
function coast(u){
 return new T.Mesh(ground(0),new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
  vertexShader:'attribute float inland;varying vec3 n;varying float reach;'+baseVert.replace('w=p.xyz;','w=p.xyz;n=normal;reach=inland;'),
  fragmentShader:atmosphere+`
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
    }`
 }));
}
