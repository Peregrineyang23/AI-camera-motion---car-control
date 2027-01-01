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
 float cloudBank(vec2 world){
    float x=world.x-(zone<.5?1.34:zone<1.5?2.21:-1.71)*seconds+zone*5.3;
    float y=world.y-.223*seconds;
    float w=.52*sin(.236*x+.135*y+.29*sin(.48*y))+.26*cos(.442*y-.299*x+1.32)+.19*sin(.56*x+.25*y+.4)+.11*sin(.94*x+.803*y);
    return smoothstep(-.55,.56,w);
 }
 float shadeAt(vec3 point){
    vec2 q=point.xy-sun.xy*(point.z/sun.z);
    vec2 pt=vec2(dot(q,rightDir.xy),dot(q,farDir.xy));
    vec2 advect=pt-vec2((zone<.5?1.34:zone<1.5?2.21:-1.71)*seconds,.223*seconds);
    pt+=2.4*vec2(noise(advect*.092)-.5,noise(advect*.096+4.)-.5);
    float wide=cloudBank(pt*.48+vec2(1.1,-.8));
    float shade=cloudBank(pt+.75*(noise(pt*.114)-.5));
    return (.28*wide+.72*shade)*(1.-period.w);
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
   fragmentShader:atmosphere+`
    varying vec2 tex;
    void main(){
      vec3 dir=normalize(w-cameraPosition);
      float a=angle(dir),h=dir.z;
      float flow=breeze();
      float cirrusMask=1.-smoothstep(.238,.324,tex.y);
      float movement=sin(flow*5.)*.24;
      vec3 c=panorama(tex.x-cirrusMask*movement,tex.y-.085*cirrusMask*movement);
      float plume=driftCloud(dir)*smoothstep(.132,.179,h)*(1.-smoothstep(.27,.63,h));
      c=mix(c,vec3(1.,.973,.935),plume*(zone<.5?.38:zone<1.5?.55:.47));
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
      // Sky weather is anchored to the same horizontal plane as the shadows.
      float horizon=smoothstep(.091,.153,h);
      float penumbra=shadeAt(vec3(w.xy*.132,w.z*.012));
      vec3 top=cameraPosition+dir*(11.-cameraPosition.z)/max(.085,dir.z);
      float bankField=shadeAt(top);
      c*=1.-(1.-period.w)*(.124*(1.-sunGain)+.21*penumbra*(1.-smoothstep(.065,.105,h)));
      c=mix(c,vec3(.83,.884,.962)*(.81+.14*sunGain),.135*bankField*horizon);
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
      c+=solar(d,h)*(1.-.92*bake)*(1.-plume*.22)*sunGain;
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
   fragmentShader:atmosphere+`
    uniform sampler2D mirrorMap;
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
      vec3 c=panorama(a+.0015*ripple.x,min(.99,.588+1.34*h+ripple.y*.0016));
      vec2 ice=vec2(.483+pt.x*.056,.932-pt.y*.026)+ripple*.001;
      ice.y=.78+abs(fract(ice.y*2.4-.16)-.5)*.432;
      vec3 detail=texture2D(glacier,ice).rgb;
      c=mix(c,detail,smoothstep(.074,.30,h)*.81);
      c=mix(c,vec3(.39,.58,.74),.13);
      c*=1.-.07*smoothstep(.08,.29,h);
      float d=distance(ref,sun);
      c=grade(c,0.,0.,exp(-d*6.)*.72);
      float shade=mix(.4*(1.-period.w),shadeAt(w),smoothstep(.025,.10,h));
      c*=1.-shade*vec3(.36,.29,.205)-(1.-period.w)*.113*(1.-sunGain);
      if(period.w>.001){
        vec3 sky=glowSample(a+.006*ripple.x,h+.011*ripple.y,1.9+calm*.5);
        vec3 veil=glowSample(a,h,4.1);
        c+=period.w*(sky*.44+veil*.19)*(.61+.46*detail.b);
      }
      float spec=distance(ref,sun+vec3(ripple*.042,0.));
      c+=vec3(1.,.8,.58)*(1.-period.w)*(.33*exp(-spec*14.)+.38*exp(-spec*62.))*sunGain;
      if(bake<.5){
        vec2 st=gl_FragCoord.xy/pixels;
        // Flatten subpixel ripples at grazing angles to prevent shimmering in motion.
        vec2 footprint=fwidth(pt);
        vec2 warp=ripple*(1.-smoothstep(vec2(.55),vec2(1.4),vec2(4.5,7.3)*max(footprint.x,footprint.y)));
        vec2 lookup=vec2(1.-st.x,st.y)+warp*(.00065+.0014*(1.-calm));
        // Mirror texels are premultiplied. Integrate subpixel coverage while still
        // linear, before unpremultiplication and display transfer. Ice stays sharp.
        vec2 texels=vec2(textureSize(mirrorMap,0));
        vec2 tap=mix(.29,.16,smoothstep(.84,1.,texels.x/pixels.x))/texels;
        vec4 r=.25*(texture2D(mirrorMap,lookup+tap)+texture2D(mirrorMap,lookup-tap)
                   +texture2D(mirrorMap,lookup+vec2(tap.x,-tap.y))+texture2D(mirrorMap,lookup+vec2(-tap.x,tap.y)));
        vec3 pigment=pow(clamp(r.rgb/max(.0039,r.a),0.,1.),vec3(.4545));
        float crack=smoothstep(.22,.55,detail.r);
        float fade=1.-smoothstep(.18,.43,h);
        float coat=mix(.45,.86,fade)-crack*.195;
        c=mix(c,pigment,clamp(r.a*coat,0.,1.));
        c+=crack*.025;
        // Reflected lamps on the broken surface of the ice.
        vec2 b=vec2(w.x-2.05,abs(w.y)-.69);
        float light=exp(-abs(b.y)*3.3/max(.28,b.x*.45))*exp(-abs(b.x)*.85);
        c+=vec3(.45,.71,.94)*period.w*light*smoothstep(.04,.85,b.x);
      }
      float shadow=sunlightBlocked(w,true);
      // Leave scattered blue skylight and preserve the reflected body in shadow.
      float density=(zone<.5?.89:zone<1.5?.74:.91)*(1.-.29*smoothstep(3.,14.,length(w.xy)));
      c*=1.-shadow*vec3(.48,.38,.255)*density*(1.-.87*period.w)*(.47+.53*sunGain);
      if(h>.125&&h<.42){
         float air=driftCloud(ref)*smoothstep(.125,.208,h)*(1.-smoothstep(.26,.42,h));
         c+=vec3(.096,.076,.058)*air*(1.-shadow)*(1.-period.w);
      }
      vec3 iceHDR=radiance(c,0.);
      if(bake>.5)iceHDR*=.38+.73*exp(-h*6.);
      gl_FragColor=vec4(iceHDR,1.);
    }`
 }));
 plane.position.z=-.008;plane.frustumCulled=false;env.add(plane);
 const shore=coast(u);env.add(shore);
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
      c*=1.-vec3(.41,.352,.251)*moving-.10*(1.-sunGain);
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
