import{limits as L}from"./graphics.mjs?v=gl26bb120ffb08";import*as i from"./vendor.mjs?v=trailsB50cc88";function D(a){const c=new TextDecoder().decode(a.subarray(0,256));let e=c.indexOf("-Y "),l=c.indexOf(`
`,e);const[,d,,s]=c.slice(e,l).split(" ").map(Number);if(s!==512||d!==256)throw Error("Unexpected studio dimensions");e=l+1;const p=()=>a[e++],v=new Uint16Array(s*d*4),r=new Uint8Array(s*4);for(let n=0;n<d;n++){if(p()!==2||p()!==2||p()*256+p()!==s)throw Error("Bad RGBE scanline");for(let u=0;u<4;u++){let m=u*s;for(;m<(u+1)*s;){const b=p();if(!b)throw Error("Truncated studio");if(b>128)r.fill(p(),m,m+b-128),m+=b-128;else for(let w=0;w<b;w++)r[m++]=p()}}for(let u=0;u<s;u++){const m=2**(r[s*3+u]-136),b=(n*s+u)*4;for(let w=0;w<3;w++)v[b+w]=i.DataUtils.toHalfFloat(r[w*s+u]*m);v[b+3]=15360}}const h=new i.DataTexture(v,s,d,i.RGBAFormat,i.HalfFloatType);h.wrapS=i.RepeatWrapping,h.minFilter=h.magFilter=i.LinearFilter,h.needsUpdate=!0;const g=new i.Scene,t=new i.ShaderMaterial({side:i.BackSide,toneMapped:!1,uniforms:{lat:{value:h}},vertexShader:"varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D lat;varying vec3 direction;
    void main(){vec3 d=normalize(direction);vec2 uv=vec2(.5+atan(d.y,d.x)*.159154943,.5-asin(clamp(d.z,-1.,1.))*.318309886);
    gl_FragColor=texture2D(lat,uv);}`});return g.userData.radiance=h,g.add(new i.Mesh(new i.SphereGeometry(32,48,24),t)),g}const S=`
 varying vec2 vAccess;varying vec3 vVehicle;
 uniform sampler2D bodyHeight;
 uniform float rideDelta;
 float ambientAccess,overhead;
 float covered(vec2 uv,float z){
   return smoothstep(.045,.155,texture2D(bodyHeight,uv).r*1.5-z);
 }
 void readAccess(){
   vec2 uv=vVehicle.xy*vec2(.2,.4)+.5;
   float z=vVehicle.z-rideDelta;
   vec2 r=vec2(.2,.4)*.017;
   float roof=covered(uv,z)*.32;
   roof+=.17*(covered(uv+r,z)+covered(uv-r,z)+covered(uv+vec2(r.x,-r.y),z)+covered(uv+vec2(-r.x,r.y),z));
   // High door panels see a broad softbox around the mirrors. There the
   // traced cone is more reliable than a single orthographic blocker.
   roof*=1.-smoothstep(.49,.81,z);
   ambientAccess=smoothstep(.0,1.,vAccess.x);
   overhead=mix(.065,1.,sqrt(max(.0,vAccess.y)))*(1.-.965*roof);
   ambientAccess*=1.-.36*roof;
 }
`,C=`
 uniform sampler2D roadHDR;
 uniform float blendHDR,sceneKind,travel;
   uniform vec4 lakeWeather; uniform float landExposure; uniform vec4 ventGrade;
   uniform vec3 lakeSun,keyTint;
   uniform sampler2D skyEmission;
   vec3 curtainLight(vec3 r,float level){
     float a=atan(dot(r.xy,vec2(-.8075581,.5897880)),dot(r.xy,vec2(-.5897880,-.8075581)));
     return textureLod(skyEmission,vec2(.5+.5*a,abs(r.z)*1.28205),level).rgb;
   }
   vec3 trimLight(vec3 n,vec3 v,float cosine,float elevation){
     float away=smoothstep(.16,.93,-dot(v,lakeSun));
     float crest=smoothstep(-.29,.54,dot(n,lakeSun)+max(n.z,0.)*.53);
     float grazing=pow(1.-cosine,3.3);
     float line=(grazing*.71+.38*pow(1.-cosine,12.))*smoothstep(.24,.93,elevation);
     return keyTint*line*crest*away*lakeWeather.z*lakeWeather.x*(1.-lakeWeather.y)*(1.-.781*ventGrade.x-.24*ventGrade.z);
   }
 uniform sampler2D studioSharp;uniform vec3 roomTint;uniform float studioAngle;
 // Three's CubeUV atlas. The adjacent roughness levels share the same
 // major axis, sign and face UV. Compute both atlas addresses together.
 vec4 probeUV(vec3 d,vec2 levels){
   vec3 a=abs(d);
   bool X=a.x>a.z&&a.x>a.y;
   bool Z=!X&&a.z>a.y;
   float major=X?d.x:(Z?d.z:d.y);
   float row=major>0.?0.:1.;
   float column=X?0.:(Z?2.:1.);
   float signAxis=1.-2.*row;
   vec2 face=X?vec2(signAxis*d.z,d.y):(Z?vec2(-signAxis*d.x,d.y):vec2(-d.x,-signAxis*d.z));
   face=.5*(face/max(abs(major),1.e-20)+1.);
   vec2 size=exp2(max(levels,vec2(cubeUV_minMipLevel)));
   vec2 filterTile=max(vec2(cubeUV_minMipLevel)-levels,vec2(0.));
   vec4 uv=face.xyxy*(size.xxyy-2.)+1.;
   uv.xz+=column*size+filterTile*(3.*cubeUV_minTileSize);
   uv.yw+=row*size+4.*(exp2(CUBEUV_MAX_MIP)-size);
   return uv*vec2(CUBEUV_TEXEL_WIDTH,CUBEUV_TEXEL_HEIGHT).xyxy;
 }
 vec3 probeRGB(sampler2D source,vec4 uv,float f){
   vec3 lo=textureLod(source,uv.xy,0.).rgb;
   if(f==0.)return lo;
   return mix(lo,textureLod(source,uv.zw,0.).rgb,f);
 }
 vec4 radianceBlend(vec3 r,float roughness,float mixAmount){
   bool lake=sceneKind==6.;
   float blend=lake?blendHDR:mixAmount;
   if(!lake){
     float cA=cos(studioAngle),sA=sin(studioAngle);
     r.xy=mat2(cA,sA,-sA,cA)*r.xy;
   }
   float mip=clamp(roughnessToMip(roughness),cubeUV_m0,CUBEUV_MAX_MIP);
   vec2 levels=floor(mip)+vec2(0.,1.);
   float f=fract(mip);
   vec4 uv=probeUV(r,levels);
   vec3 c=vec3(0.);
   if(blend<1.){
     c=probeRGB(envMap,uv,f);
     if(!lake){
       if(roughness<.182){
         vec2 st=vec2(.5+atan(r.y,r.x)*.159154943,.5-asin(clamp(r.z,-1.,1.))*.318309886);
         c=mix(texture2D(studioSharp,st).rgb,c,smoothstep(.037,.182,roughness));
       }
       c*=roomTint;
     }
   }
   if(blend>0.){
     // Both moving reflections sample adjacent cells of one repeating
     // environment. Only the bridge also keeps its stationary sky.
     bool street=sceneKind==1.||sceneKind==2.||sceneKind==4.;
     bool coast=sceneKind==0.||sceneKind==3.;
     bool moving=street||coast;
     vec4 first=uv,second=uv;
     float offset=0.,rail=0.;
     if(moving){
       float period=coast?6.:(sceneKind==2.?8.:78.);
       float distanceM=coast?4.3/max(.3,abs(r.y)):(sceneKind==2.?6.5:16.)/max(.33,length(r.yz));
       vec3 hit=r*distanceM+vVehicle-vec3(0.,0.,.95);
       float w=fract(travel/period);
       first=probeUV(normalize(hit+vec3(period*w,0.,0.)),levels);
       second=probeUV(normalize(hit+vec3(period*(w-1.),0.,0.)),levels);
       offset=coast?smoothstep(.08,.92,w):smoothstep(.04,.96,w);
       rail=(1.-smoothstep(.48,1.25,abs(hit.z+.38)))*smoothstep(.22,.54,abs(r.y));
     }
     vec3 local=probeRGB(roadHDR,first,f);
     if(moving)local=mix(local,probeRGB(roadHDR,second,f),offset);
     if(coast)local=mix(probeRGB(roadHDR,uv,f),local,rail*.78);
     c=mix(c,local,blend);
   }
   if(lake){
     c*=mix(.59,1.04,lakeWeather.x);
     if(lakeWeather.y>.001){
       vec3 skyGlow=curtainLight(r,1.8+4.3*roughness);
       c+=skyGlow*skyGlow*lakeWeather.y*(.86-.52*roughness)*mix(.32,1.,smoothstep(-.22,.1,r.z));
     }
   }
   c*=mix(1.,overhead,smoothstep(-.04,.44,r.z));
   return vec4(c,1.);
 }
 vec4 radianceAt(vec3 r,float roughness){return radianceBlend(r,roughness,blendHDR);
 }
`;function A(a,c){const e=["Windshield","RearGlass","SideGlass","RoofGlass","MirrorGlass","Cover","RedCover","Optic"].includes(a.name);a.onBeforeCompile=l=>{Object.assign(l.uniforms,c),l.vertexShader=`attribute vec2 bakedAccess; varying vec2 vAccess; varying vec3 vVehicle;
`+l.vertexShader.replace("#include <project_vertex>",`
     vAccess=bakedAccess;vVehicle=(modelMatrix*vec4(transformed,1.)).xyz;
     #include <project_vertex>
   `);const d=i.ShaderChunk.envmap_physical_pars_fragment.replace("textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 )","radianceAt(worldNormal,1.)").replace("textureCubeUV( envMap, envMapRotation * reflectVec, roughness )","radianceAt(reflectVec,roughness)"),s=i.ShaderChunk.lights_fragment_begin.replaceAll("RE_Direct( directLight,",`
     directLight.color*=mix(.44+.56*overhead,overhead,smoothstep(.04,.55,inverseTransformDirection(directLight.direction,viewMatrix).z));
     RE_Direct( directLight,`),p=e&&!a.userData.showOld?S.replace(/void readAccess\(\)[\s\S]*$/,`void readAccess(){ambientAccess=.97;overhead=.985;}
`):S;l.fragmentShader=p+l.fragmentShader.replace("#include <envmap_physical_pars_fragment>",C+d).replace("#include <lights_fragment_begin>",`readAccess();
`+s).replace("#include <aomap_fragment>",`
       #include <aomap_fragment>
       float openSky=ambientAccess*(.6+.4*overhead);
       float cavity=.065+.935*openSky;
       reflectedLight.indirectDiffuse*=.16+.84*ambientAccess;
       reflectedLight.directDiffuse*=.35+.65*ambientAccess;
       reflectedLight.indirectSpecular*=cavity;
       reflectedLight.directSpecular*=cavity*.21;
       #ifdef USE_CLEARCOAT
         clearcoatSpecularIndirect*=cavity;
         clearcoatSpecularDirect*=cavity*.17;
       #endif
     `).replace("#include <opaque_fragment>",`
       // Soft highlight shoulder without changing the UI or lamp emission.
       vec3 excess=max(outgoingLight-.62,vec3(0.));
       outgoingLight=min(outgoingLight,vec3(.62))+.38*(1.-exp(-excess/.38));
       #include <opaque_fragment>
     `)},a.customProgramCacheKey=()=>e&&!a.userData.showOld?"pharos-glazing-2":"pharos-hdr-visibility-1",a.needsUpdate=!0}function V(a){if(!L.safe&&(a.extensions.has("EXT_color_buffer_float")||a.extensions.has("EXT_color_buffer_half_float")))return new i.PMREMGenerator(a);class c extends i.PMREMGenerator{_allocateTargets(){const l=super._allocateTargets();return l.texture.type=this._pingPongRenderTarget.texture.type=i.UnsignedByteType,l}}return document.documentElement.dataset.probe="rgba8",new c(a)}export function lightVehicle(a,c,e,l,d,s=null){if(l.length!==191111*2+1024*512)throw Error("Unexpected occlusion data");const v=new i.DataTexture(l.subarray(191111*2),1024,512,i.RedFormat);v.minFilter=v.magFilter=i.LinearFilter,v.needsUpdate=!0;const r=V(a),h=D(d.hdr),g=r.fromScene(h,0,.1,60,{size:256});g.texture.name="Pharos Arc Studio · RGBE",h.children[0].geometry.dispose(),h.children[0].material.dispose(),c.environment=g.texture,c.environmentIntensity=.88;const t={discHDR:{value:_()},wheelHousing:{value:F(d.wheels)},wheelAtlasEnabled:{value:1},tint10:{value:new i.Color},finish10:{value:new i.Vector4},pane10:{value:new i.Vector4},depth10:{value:new i.Vector3},lens10:{value:new i.Vector4},env10:{value:1},studioSharp:{value:h.userData.radiance},roomTint:{value:new i.Color(1,1,1)},cabTone:{value:0},privacyPane:{value:1},wheelResponse:{value:new i.Vector2(0,.88)},studioEV:{value:.72},paneDensity:{value:1},zebra:{value:new i.Vector4(0,8,0,0)},stripeContrast:{value:1},studioAngle:{value:0},partA:{value:new i.Vector3},partB:{value:new i.Vector3},bodyHeight:{value:v},roadHDR:{value:g.texture},sightColor:{value:null},sightDepth:{value:null},sightOrigin:{value:Array.from({length:3},()=>new i.Vector4)},sightFrame:{value:Array.from({length:3},()=>new i.Vector4)},sightWeight:{value:new i.Vector4(0,0,0,0)},rainFilm:{value:new i.Vector2},landExposure:{value:0},ventGrade:{value:new i.Vector4(0,0,0,0)},lakeWeather:{value:new i.Vector4},lakeSun:{value:new i.Vector3},keyTint:{value:new i.Color},skyEmission:{value:null},blendHDR:{value:0},sceneKind:{value:0},travel:{value:0},rideDelta:{value:0}};let n=0;const u=new Set;let m;if(e.traverse(o=>{o.material?.name==="Crest"&&(m=o.material)}),e.traverse(o=>{if(!o.isMesh)return;const f=o.geometry,x=n+2*f.attributes.position.count;f.setAttribute("bakedAccess",new i.BufferAttribute(l.subarray(n,x),2,!0)),["Seats","Cabin","Dash","Compartments"].includes(o.material.name)&&T(f,s,null,n,f.attributes.position.count,l),n=x;for(const y of[o.material].flat())!u.has(y)&&y.isMeshStandardMaterial&&(u.add(y),y.name==="Lettering"&&m&&(y.color.copy(m.color),y.metalness=m.metalness,y.roughness=m.roughness,y.envMapIntensity=m.envMapIntensity),finishSurface(y,t))}),n!==191111*2)throw Error("Visibility bake needs the original mesh order");const b=new Map,w=["Dawn HDR","City HDR","Tunnel HDR","Coast HDR","Night HDR","Charging HDR"],R=new i.Vector3(0,0,.95);return{incident(o,f,x,y,k){t.sightColor.value=o,t.sightDepth.value=f,t.sightOrigin.value=x,t.sightFrame.value=y,t.sightWeight.value=k},rainFrame:(o,f)=>t.rainFilm.value.set(o,f),rainShelter:t.bodyHeight,prepare(o,f){for(let x=0;x<6;x++)this.set(o,f,x,0,0);this.reset()},tune(o){t.tint10.value.setHex(o.tint),t.finish10.value.set(o.metal,o.rough,o.coat,o.gloss),t.env10.value=o.env,t.pane10.value.set(o.pane,o.blur,o.wind,0),t.depth10.value.set(o.sides,o.roof,o.back),t.lens10.value.set(o.lamp,o.tail,o.haze,o.smoke)},inlet:(o,f,x)=>M(o,t,f,x),trim:(o,f)=>{t.cabTone.value=o,t.privacyPane.value=f},backdrop:o=>{t.roomTint.value.set(16777215).lerp(new i.Color(o),.14)},archMask:o=>t.wheelAtlasEnabled.value=+o,alloy:(o,f)=>t.wheelResponse.value.set(o,f),studio:(o,f)=>{t.studioEV.value=o,t.paneDensity.value=f},stripes:(o,f,x,y,k=1)=>{t.zebra.value.set(+o,f,x,y),t.stripeContrast.value=k},sweep:o=>t.studioAngle.value=o,openings:o=>{t.partA.value.fromArray(o),t.partB.value.fromArray(o,3)},ride:o=>t.rideDelta.value=o,conditions(o,f,x,y,k,z=0,W=null){t.landExposure.value=z,W?t.ventGrade.value.copy(W):t.ventGrade.value.set(0,0,0,0),t.skyEmission.value=o,t.lakeSun.value.copy(f),t.keyTint.value.copy(x),t.blendHDR.value=y,t.lakeWeather.value.copy(k)},lagoon(o){return r.fromScene(o,0,.055,820,{size:256,position:new i.Vector3(0,0,1)})},lake(o,f){t.roadHDR.value=o.texture,t.sceneKind.value=6,t.travel.value=f},reset:()=>{t.blendHDR.value=0,t.roadHDR.value=g.texture,t.sceneKind.value=-1,t.travel.value=0},set(o,f,x,y,k){const z=Math.min(x,5);if(!b.has(z)){f(0,x,0,{position:R}),f.capture(!0);let W;try{W=r.fromScene(o,0,.055,440,{size:256,position:R})}finally{f.capture(!1)}W.texture.name=w[z],b.set(z,W)}t.roadHDR.value=b.get(z).texture,t.blendHDR.value=y,t.sceneKind.value=z,t.travel.value=k},info:()=>({room:g.texture.name,hdr:t.roadHDR.value.name,blend:t.blendHDR.value,cabin:t.cabTone.value,privacy:t.privacyPane.value,style:t.wheelResponse.value.x,weight:t.wheelResponse.value.y,travel:t.travel.value,kind:t.sceneKind.value,vertices:n/2,ride:t.rideDelta.value,probes:b.size,halfFloat:g.texture.type===i.HalfFloatType})}}function P(a,c){a.envMapIntensity=a.name==="Dash"?.21:.12,a.onBeforeCompile=e=>{e.uniforms.partA=c.partA,e.uniforms.partB=c.partB,e.vertexShader=`attribute vec4 accessA,accessB;uniform vec3 partA,partB;varying float localAccess;
`+e.vertexShader.replace("#include <begin_vertex>",`
   #include <begin_vertex>
   float rest=accessA.x;
   float moving=rest+dot(accessA.yzw-vec3(rest),partA)+dot(accessB.xyz-vec3(rest),partB);
   vec3 sharedOpen=min(partA,partB);
   localAccess=clamp(mix(moving,accessB.w,min(sharedOpen.x,min(sharedOpen.y,sharedOpen.z))),.0,1.);
  `),e.fragmentShader=`varying float localAccess;
`+e.fragmentShader.replace("#include <map_fragment>",`
    #include <map_fragment>
    // Preserve white leather and screen markings while keeping the carpet and door pockets black.
    float albedo=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    diffuseColor.rgb*=mix(.29,1.,smoothstep(.042,.31,albedo));
  `).replace("#include <aomap_fragment>",`
    #include <aomap_fragment>
    float sky=smoothstep(.025,.82,localAccess);
    float localAO=1.;
    #ifdef USE_AOMAP
      localAO=texture2D(aoMap,vAoMapUv).r;
    #endif
    reflectedLight.directDiffuse*=mix(.25,1.,sky)*mix(.31,1.,localAO);
    reflectedLight.indirectDiffuse*=mix(.32,1.,sky);
    reflectedLight.directSpecular*=mix(.035,.31,sky)*localAO;
    reflectedLight.indirectSpecular*=mix(.1,.63,sky);
  `)},a.customProgramCacheKey=()=>"pharos-open-3",a.needsUpdate=!0}function E(a,c){if(["Seats","Cabin","Dash","Compartments"].includes(a.name)){P(a,c);return}A(a,c);const l=a.name==="Window_Satin",d=a.name==="Rim",s=a.name==="Insert",p=a.isMeshPhysicalMaterial&&a.clearcoat>.1;if(!l&&!d&&!s&&!p)return;const v=a.onBeforeCompile;l&&(a.envMapIntensity=.29),(d||s)&&(a.envMapIntensity=d?1.09:.89),a.onBeforeCompile=r=>{if(v(r),p)r.fragmentShader=r.fragmentShader.replace("ambientAccess=smoothstep",`
     roof*=1.-smoothstep(2.13,2.28,abs(vVehicle.x))*smoothstep(.19,.29,z);
     ambientAccess=smoothstep`);else if(l&&a.userData.originalAO)return;l?r.fragmentShader=r.fragmentShader.replace(/void readAccess\(\)\s*\{[^}]*\}/,"void readAccess(){ambientAccess=.935;overhead=.965;}"):r.fragmentShader=r.fragmentShader.replace("readAccess();",`
     readAccess();
     float outsideFace=smoothstep(.806,.89,abs(vVehicle.y));
     // Outboard faces see the bright side of the studio, even under a fender.
     ambientAccess=mix(ambientAccess,max(ambientAccess,.85),outsideFace*.9);
     overhead=mix(overhead,max(overhead,.94),outsideFace*.87);
   `)},a.customProgramCacheKey=()=>l&&a.userData.originalAO?"satin-compare-3":l?"satin-black-3":p?"clearcoat-3":"diecast-3",a.needsUpdate=!0}function T(a,c,e,l,d,s){const p=s.subarray(l,l+d*2);if(c){const v=new i.InterleavedBuffer(c.subarray(4*l,4*l+d*8),8);a.setAttribute("accessA",new i.InterleavedBufferAttribute(v,4,0,!0)),a.setAttribute("accessB",new i.InterleavedBufferAttribute(v,4,4,!0))}else{const v=new Uint8Array(d*4);for(let h=0;h<d;h++)v.fill(Math.round(.74*p[h*2]+.26*p[h*2+1]),4*h,4*h+4);const r=new i.BufferAttribute(v,4,!0);a.setAttribute("accessA",r),a.setAttribute("accessB",r)}}function _(){const c=new Uint16Array(16384),e=(r,h)=>Math.exp(-((r/h)**2)),l=(r,h,g)=>.028+(1.75*g(h+.27*r-.34,.29)+7.6*g(h+.31*r-.19,.073)+2.35*g(h-.21*r+.45,.098))*g(r,.64)+5.4*g(r-.86,.32)*g(h-.08*r-.195,.067);for(let r=0;r<128;r++)for(let h=0;h<128;h++)c[r*128+h]=i.DataUtils.toHalfFloat(l((h+.5)/128*2-1,(r+.5)/128*2-1,e));const d=new i.DataTexture(c,128,128,i.RedFormat,i.HalfFloatType);d.name="Black alloy · linear HDR",d.magFilter=i.LinearFilter,d.minFilter=i.LinearMipmapLinearFilter,d.generateMipmaps=!1;let s=c;const{fromHalfFloat:p,toHalfFloat:v}=i.DataUtils;for(let r=128;r>=1&&(d.mipmaps.push({data:s,width:r,height:r}),r!==1);r>>=1){const h=new Uint16Array(r*r/4);let g=0;for(let t=0;t<r;t+=2)for(let n=0;n<r;n+=2){const u=t*r+n;h[g++]=v((p(s[u])+p(s[u+1])+p(s[u+r])+p(s[u+r+1]))*.25)}s=h}return d.needsUpdate=!0,d}function F(a){if(a.length!==3584*36*4)throw Error("Wrong wheel visibility atlas");const c=new i.DataTexture(a,128,1008,i.RGBAFormat);return c.name="Wheel housing visibility · linear RGBA",c.wrapS=i.RepeatWrapping,c.magFilter=c.minFilter=i.LinearFilter,c.generateMipmaps=!1,c.needsUpdate=!0,c}export function finishSurface(a,c){E(a,c);const e=a.name,l=a.isMeshPhysicalMaterial;if(e==="Seats"||e==="Cabin"||e==="Dash"){const t=a.onBeforeCompile;a.customProgramCacheKey=()=>"pharos-leather-r9-"+e,a.onBeforeCompile=n=>{t(n),n.uniforms.cabTone=c.cabTone,e==="Dash"&&(n.vertexShader=`varying float doorY;
`+n.vertexShader.replace("#include <project_vertex>",`doorY=abs((modelMatrix*vec4(transformed,1.)).y);
#include <project_vertex>`),n.fragmentShader=`varying float doorY;
`+n.fragmentShader),n.fragmentShader=`uniform float cabTone;
`+n.fragmentShader.replace("#include <map_fragment>",`
     #include <map_fragment>
     // The same leather atlas supplies stitching, highlights and AO in both trims.
     float leatherY=dot(diffuseColor.rgb,vec3(.23,.69,.08));
     float leatherMask=smoothstep(.06,.203,leatherY)${e==="Dash"?"*smoothstep(.58,.655,doorY)":""};
     vec3 blackLeather=vec3(.039,.044,.051)*pow(max(leatherY,.001),.75);
     diffuseColor.rgb=mix(diffuseColor.rgb,blackLeather,leatherMask*cabTone);
    `)};return}if(e==="Trim"){const t=a.onBeforeCompile;a.customProgramCacheKey=()=>"pharos-r10-socket",a.onBeforeCompile=n=>{t(n),n.vertexShader=`attribute float pin10; varying float contact10; varying vec3 guardP;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
contact10=pin10;guardP=position;`),n.fragmentShader=`varying vec3 guardP; varying float contact10;
`+n.fragmentShader.replace("// Soft highlight shoulder",`
      if(contact10>.1)discard;
      // Object coordinates on the original rigid shell track suspension and
      // framing. Keep the socket hardware, window trim and painted chin intact.
      float lowGuard=1.-smoothstep(.174,.21,guardP.z);
      vec3 guardN=inverseTransformDirection(normal,viewMatrix);
      float bounceFloor=.045+.045*smoothstep(-.9,.35,guardN.z);
      outgoingLight*=mix(1.,bounceFloor,lowGuard);
      float inlet=smoothstep(2.11,2.14,guardP.x)*(1.-smoothstep(.575,.60,abs(guardP.y)))
                 *smoothstep(.185,.209,guardP.z)*(1.-smoothstep(.287,.31,guardP.z));
      // An internal lip sees the duct above it, even when the sky probe contains
      // a low sun. Limit reflected energy smoothly, retaining slat relief.
      float escape=smoothstep(2.181,2.26,guardP.x)*smoothstep(.1,.84,guardN.x);
      float energy=dot(outgoingLight,vec3(.21,.72,.07));
      float limit=mix(.0028,.010,escape);
      vec3 baffle=outgoingLight*(.14+.28*escape)/(1.+energy*(.14+.28*escape)/limit);
      float ledge=smoothstep(2.205,2.255,guardP.x)*(.38+.62*max(0.,guardN.z));
      baffle+=vec3(.0034,.004,.0047)*(.21+ledge)*(.6+.4*ambientAccess);
      outgoingLight=mix(outgoingLight,baffle,inlet);
      // Soft highlight shoulder`)};return}const d=["Windshield","SideGlass","RearGlass","RoofGlass"].includes(e),s=["RedCover","Tail_Lamp","Cover","Optic","LampShell","LampFin","GuideEdge","High_Beam","Head_Lamp"].includes(e),p=["Rim","Insert","HubMark","Rotor","Tire1Mtl","Caliper"].includes(e),v=["Crest","Lettering"].includes(e),r=["Liner","Diffuser","TailBed"].includes(e);if(!(e==="MirrorGlass"||d||l||s||p||v||r))return;e==="Cover"&&(a.userData.guide={value:new i.Vector2});const h=a.onBeforeCompile,g=a.customProgramCacheKey;a.customProgramCacheKey=()=>g.call(a)+"-r12-"+(v?"silver21":l?"base":e),a.onBeforeCompile=t=>{if(h(t),!t.fragmentShader.includes("radianceAt("))throw Error("Missing reflection path "+e);(d||s||p||v)&&(t.vertexShader=`varying vec3 opticP;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
opticP=position;`),t.fragmentShader=`varying vec3 opticP;
`+t.fragmentShader),e==="SideGlass"&&(t.vertexShader=`attribute float belt10; varying float reveal10;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
reveal10=belt10;`),t.fragmentShader=`varying float reveal10;
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
if(reveal10<0.)discard;`)),e==="Diffuser"&&(t.fragmentShader=t.fragmentShader.replace(/float roof=covered[\s\S]*?roof\*=1\.-smoothstep\(\.49,\.81,z\);/,"float roof=0.;")),e==="Cover"&&(t.uniforms.guide=a.userData.guide,t.fragmentShader=`uniform vec2 guide;
   float traceGuide(vec3 p, vec3 ray,vec3 a,vec3 b){
     vec3 ortho=cross(a-p,ray);
     vec3 span=cross(b-a,ray);
     vec3 v=ortho+span*clamp(-dot(ortho,span)/max(1.e-8,dot(span,span)),0.,1.);
     return dot(v,v);
   }
   `+t.fragmentShader);let n=`
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     vec3 V=normalize(cameraPosition-vVehicle);
     vec3 R=reflect(-V,N);
     float nv=clamp(abs(dot(N,V)),.0,1.);
     float fresnel=pow(1.-nv,4.);
     float diffuseAO=smoothstep(.01,.91,ambientAccess);
     float height01=clamp(vVehicle.z/1.48,.0,1.);
     vec3 parallaxR=normalize(R+(vVehicle-vec3(0.,0.,.88))*vec3(.065,.07,.18));
     if(sceneKind==6.){
       vec3 groundRay=R*max(.08,vVehicle.z+.008)+vec3(vVehicle.xy,-1.008)*max(0.,-R.z);
       groundRay.z=-max(.001,-R.z)*1.008;
       parallaxR=normalize(mix(R,normalize(groundRay),.74*smoothstep(.025,.42,-R.z)));
     }
     float aa9=min(.219,length(fwidth(R))*.42);
  `;if(l)t.fragmentShader=`uniform vec4 zebra;uniform float stripeContrast;
`+t.fragmentShader,n+=`
     // A pigmented metallic layer and neutral clearcoat lit exclusively by the IBL.
     vec3 env=radianceAt(parallaxR,max(.025,finish10.w*.56)+aa9).rgb*env10;
     vec3 cleanEnv=env;float nearCover=0.;
     if(sceneKind==6.)env=roadsideReturn(env,vVehicle,R,aa9,0.,nearCover);
     vec3 soft=radianceAt(parallaxR,min(.97,finish10.y*1.235+aa9)).rgb*env10;
     vec3 skyLight9=radianceAt(N,.92).rgb;
     vec3 body=diffuseColor.rgb;
     float lum=dot(body,vec3(.25,.65,.10));
     float eye=dot(env,vec3(.265,.645,.09));
     float low=dot(soft,vec3(.21,.72,.07));
     float sky=dot(skyLight9,vec3(.25,.65,.10));
     float brightPaint=smoothstep(.16,.78,lum);
     float occlusion9=mix(.21,1.,diffuseAO)*(.61+.39*overhead);
     vec3 pigment=body*mix(vec3(1.),vec3(1.23,.41,.61),smoothstep(.03,.39,body.r-max(body.g,body.b)));
     float metalWeight=finish10.x;
     float baseEdge=dot(radianceAt(parallaxR,.32*finish10.y+aa9).rgb,vec3(.265,.645,.09))*env10;
     vec3 base=pigment*((.033+.148*sky)*(1.54-metalWeight)+.112*low+.4037*metalWeight*baseEdge/(1.+.13*baseEdge));
     vec3 coat=(finish10.z/.76)*(env*(.012+.043*fresnel+.037*smoothstep(2.2,8.7,eye))+soft*(.0018+.013*fresnel));
     vec3 reflected=(base+coat)*occlusion9*studioEV;
     reflected=mix(reflected,body*((.27+.37*sky)*(1.27-.5*metalWeight)+(.02+.1*metalWeight)*low)*occlusion9*studioEV+coat*.53*studioEV,brightPaint);
     outgoingLight=mix(reflected,outgoingLight-reflectedLight.directSpecular+(env10-1.)*reflectedLight.indirectSpecular,blendHDR);
     if(sceneKind==6.){
       // Ice bounce on the camera side. Use the horizontal axis so the car
       // and its planar reflection share one fill, even at steep camera angles.
       vec2 axis=cameraPosition.xy/max(.01,length(cameraPosition.xy));
       float backlit=smoothstep(-.72,.94,-dot(axis,lakeSun.xy));
       float wrap=smoothstep(-.42,.88,dot(N.xy,axis)+.53*N.z);
       float shade=1.-smoothstep(.04,.86,dot(N,lakeSun));
       float night=lakeWeather.y;
       float fill=(.39+.61*backlit)*(.59+.41*shade)*(.72+.28*lakeWeather.x);
       fill=mix(fill,.32,night)*(.28+.72*wrap)*smoothstep(-.68,.02,N.z);

       // A broad sky ribbon and a tighter highlight at the horizon.
       // Both travel over the surface with its reflection vector.
       float across=dot(parallaxR.xy,lakeSun.xy);
       float band=parallaxR.z-.51+.11*across;
       float ribbon=exp2(-band*band/(.011+.066*finish10.y+aa9*aa9));
       float crest=exp2(-band*band/(.00042+.004*finish10.w+aa9*aa9));
       float edge=parallaxR.z-.15+.09*across;
       float bounce=exp2(-edge*edge/(.002+.032*finish10.w+aa9*aa9));
       float waist=smoothstep(.05,.89,height01);
       float diffuseFill=(.185+.28*waist+.42*ribbon+.27*bounce)*fill;
       vec3 broad=body*(.235*skyLight9+.072*soft+vec3(.004,.006,.011));
       broad+=pigment*diffuseFill*(1.-.43*brightPaint);
       vec3 flake=mix(vec3(.026),pigment*.32,metalWeight)*soft;
       // Compress the broad sky reflection on upward-facing panels without
       // suppressing the thin grazing highlight at the edge of the bonnet.
       float skylight=smoothstep(.67,.96,N.z)*(1.-smoothstep(.46,.92,fresnel));
       float fClear=(.038+.33*fresnel)*(1.-.5*skylight*(1.-night));
       vec3 clearLake=env*fClear*(finish10.z/.76);
       vec3 strip=mix(vec3(1.,.91,.86),vec3(.26,.85,1.6),night);
       float sweep=(.025*ribbon+.157*crest+.084*bounce)*(.54-.38*across)*(1.+.66*night);
       clearLake+=strip*fill*sweep*(finish10.z/.76)*env10;
       vec3 enamel=broad+(flake+clearLake)/(1.+.21*eye);
       enamel+=strip*fill*.009*env10*finish10.z*(.4+.6*waist);
       outgoingLight=enamel*occlusion9+.73*reflectedLight.directDiffuse;
       if(landExposure>0.){
         float glancing=pow(1.-nv,3.6);
         float core=.18+.82*smoothstep(-.16,.69,parallaxR.z);
         float wrapSky=smoothstep(-.26,.96,N.z+.30*dot(lakeSun,N));
         vec3 litPaint=pigment*(.32*skyLight9+.093*soft+(.082+.201*waist)*fill*(.5+.5*wrapSky));
         litPaint+=body*(.009+.037*wrapSky+.11*baseEdge/(1.+.31*baseEdge));
         vec3 resin=env*(.039+.52*glancing+.019*core)*(finish10.z/.76);
         resin+=soft*(.004+.021*glancing);
         float hem=exp2(-pow(abs(parallaxR.z-.036)*8.7,2.));
         vec3 glint=keyTint*(.025*crest+.022*hem+.012*bounce)*fill;
         vec3 deltaSun=parallaxR-lakeSun;
         float glintEnergy=smoothstep(.51,1.,lakeWeather.x)*(1.-night)*(1.-ventGrade.x);
         float lobeSun=exp2(-dot(deltaSun,deltaSun)/(.0039+.24*aa9*aa9));
         glint+=keyTint*(.072+.084*glancing)*glintEnergy*lobeSun;
         vec3 varnish=resin/(1.+.21*eye)+glint;
         outgoingLight=occlusion9*((litPaint+flake*.46)*landExposure+varnish*mix(.68,1.,landExposure));
         outgoingLight+=reflectedLight.directDiffuse*(.12+.15*landExposure);
         // Light the pigment from the same ice-side bounce as Jökulsárlón.
         // Local sky reflections remain visible. Protect white paint and
         // upward-facing panels from a second wash of sky or sunset colour.
         vec3 iceSide=occlusion9*enamel+.73*reflectedLight.directDiffuse;
         float incident=dot(iceSide,vec3(.2126,.7152,.0722));
         float room=1.-smoothstep(.097,.485,incident);
         float shoulder=.35+.65*smoothstep(.07,.59,height01);
         float preserve=1.-.33*brightPaint-.17*skylight;
         float energy=(.23+.43*room)*preserve;
         float mixFill=clamp(energy+.052*night,.08,.76);
         vec3 lifted=mix(outgoingLight,iceSide,mixFill);
         // Very small sky return on the deep shadow under the boot lid.
         lifted+=body*occlusion9*(.052+.054*shade)*wrap*(1.-.55*night)*
                 (1.-.74*brightPaint)*room*(1.-.62*shoulder)*smoothstep(-.53,-.06,N.z);
         outgoingLight=mix(lifted,outgoingLight,.56*ventGrade.y);
         // A dark object occludes a little sky. Keep the colour return
         // on top of the base pigment, attenuated by shade and roughness.
         if(nearCover>.001){
           float blockage=(1.-smoothstep(.018,.32,dot(env,vec3(.2126,.7152,.0722))))*.18;
           outgoingLight*=1.-blockage*nearCover;
           outgoingLight+=max(vec3(0.),env-cleanEnv)*(.049+.084*glancing)*occlusion9*(1.-.48*brightPaint);
         }
         // Preserve the user's pigment. One long reflection of the warm
         // horizon on the side, and a narrow cool grazing edge in the clear.
         // Its position is a reflected angle, independent of the screen.
         float heat=dot(ventGrade,vec4(.96,.18,1.,.56));
         if(heat>.001){
           float facing=dot(parallaxR.xy,lakeSun.xy);
           float angular=clamp(abs(N.y)*1.5,.0,1.);
           float fall=1.-smoothstep(.75,1.16,abs(vVehicle.x)*.45);
           float rimHeight=parallaxR.z-.047-.051*facing;
           float rollWidth=.00043+.224*aa9*aa9+.0013*finish10.w;
           float thread=exp2(-rimHeight*rimHeight/rollWidth);
           float shoulderLine=exp2(-pow(abs(parallaxR.z-.337+.094*facing),2.)/(.0043+aa9*aa9));
           vec3 amber=mix(vec3(1.,.493,.263),vec3(1.,.358,.131),ventGrade.z);
           vec3 glassLine=mix(amber,vec3(.233,.582,1.),ventGrade.w);
           float upper=smoothstep(.027,.221,height01)*(1.-smoothstep(.64,.81,height01));
           float indirect=(.033+.268*angular+.052*facing)*(.173+.827*upper)*(.22+.78*fall);
           float dusting=clamp(.57+.31*facing+.27*across,.17,1.);
           vec3 pulse=glassLine*thread*indirect*(.51+.49*fall);
           pulse+=glassLine*shoulderLine*(.017+.026*angular)*dusting;
           pulse+=glassLine*pow(1.-nv,3.1)*(.076+.096*max(0.,N.z))*smoothstep(-.4,.61,facing);
           vec3 quiet=outgoingLight*(.59+.216*wrapSky)+pigment*(.089+.077*waist)*wrapSky;
           quiet*=mix(vec3(1.09,.773,.967),vec3(.827,.524,.753),ventGrade.x);
           // Keep the lower door in shade and return the sky along the shoulder.
           float bevel=smoothstep(.238,.55,height01);
           quiet+=ventGrade.x*(vec3(.0008,.001,.0024)+bevel*vec3(.011,.009,.018))*(.28+.72*angular)*(.27+.73*fall);
           pulse*=mix(vec3(.982,.82,.717),vec3(.97,.807,.954),ventGrade.x);
           float skyHem=exp(-abs(parallaxR.z-.122-.033*facing)*13.2)*smoothstep(-.38,.48,N.y);
           quiet+=ventGrade.x*vec3(.112,.053,.048)*skyHem*upper*fall*angular;
           outgoingLight=mix(outgoingLight,quiet+occlusion9*pulse,heat);
         }
       }
       outgoingLight+=occlusion9*trimLight(N,V,nv,vVehicle.z);
       if(lakeWeather.y>.001){
         vec3 bounced=curtainLight(N,5.)*.35+textureLod(skyEmission,vec2(.48+.13*N.x,.265),5.8).rgb*.65;
         outgoingLight+=lakeWeather.y*bounced*vec3(.084,.125,.142)*(.08+.34*N.z*N.z+.52*fresnel)*occlusion9;
       }
     }
     if(zebra.x>.5){
       vec2 uv=vec2(dot(R.xy,vec2(.70710678,.70710678)),R.z);
       float t=dot(uv,vec2(sin(zebra.z),cos(zebra.z)))*zebra.y+zebra.w;
       float a=max(.0002,fwidth(t));
       float d=abs(fract(t)-.5);
       float line=1.-smoothstep(.25-a*.53,.25+a*.53,d);
       line=mix(line,.5,smoothstep(.36,1.04,a));
       vec3 stripes=mix(vec3(.003,.006,.011),vec3(.98,.99,1.),line);
       outgoingLight=mix(outgoingLight,stripes,stripeContrast);
     }
   `;else if(e==="MirrorGlass")n+=`
    vec3 mirror=radianceAt(parallaxR,.032+aa9).rgb;
    outgoingLight=(vec3(.003,.006,.009)+vec3(.59,.65,.69)*mirror/(1.+.44*dot(mirror,vec3(.24,.67,.09))))*studioEV;
   `;else if(d)n+=`
    // All the panes see the same direction, diffusion and ceiling as the paint.
    vec3 energy=radianceAt(parallaxR,pane10.y+aa9).rgb;
    float nearCover=0.;if(sceneKind==6.)energy=roadsideReturn(energy,vVehicle,R,aa9,1.,nearCover);
    float intensity=dot(energy,vec3(.255,.67,.075));
    vec3 film=energy/(1.+.133*intensity);
    float grazing=pow(1.-nv,2.);
    float strength=(.066+.133*grazing)*pane10.x;
    if(sceneKind==6.){
      // Laminated glass over a tinted cabin. Preserve the reflected ridge
      // independently of the privacy setting and retain colour in the sky.
      film=energy/(1.+.36*intensity);
      strength=(.205+.46*grazing)*pane10.x;
      if(landExposure>0.)strength=(.155+.48*grazing)*pane10.x;
      if(ventGrade.x+ventGrade.z+ventGrade.w>.0){
        vec3 slate=vec3(.47,.78,1.16);
        float skyWeight=smoothstep(.08,.84,parallaxR.z);
        film=mix(film,film*slate+vec3(.041,.082,.136)*max(.22,skyWeight),.76*ventGrade.x+.28*ventGrade.z+.49*ventGrade.w);
      }
    }
    vec3 ink=tint10;
    float alpha=${e==="Windshield"?"pane10.z":e==="SideGlass"?"mix(.54,.913,privacyPane)*depth10.x":e==="RoofGlass"?"mix(.79,.973,privacyPane)*depth10.y":"mix(.63,.855,privacyPane)*depth10.z"};
    diffuseColor.a=clamp((alpha+(1.-alpha)*grazing)*paneDensity,.04,.999);
    // Alpha compositing changes transmission, not the energy of the specular lobe.
    vec3 reflected=film*strength*${e==="Windshield"?".79":"1."}/max(.27,diffuseColor.a);
    outgoingLight=(ink+reflected)*studioEV;
    if(sceneKind==6.){
       outgoingLight+=.73*trimLight(N,V,nv,vVehicle.z);
       vec3 gap=R-lakeSun;
       float sunSpot=exp2(-dot(gap,gap)*286.);
       outgoingLight+=keyTint*sunSpot*smoothstep(.52,.99,lakeWeather.x)*(.147+.062*grazing)*(1.-lakeWeather.y)*(1.-ventGrade.x);
       if(lakeWeather.y>.001){
         vec3 diffuseSky=textureLod(skyEmission,vec2(.49+.15*R.x,.27),5.4).rgb;
         outgoingLight+=lakeWeather.y*(.15*curtainLight(R,2.35)+diffuseSky*.066*(.33+.67*grazing));
       }
    }
    // Ceramic band along the upper windshield and the two roof glass joints.
    ${e==="SideGlass"?"":`
    float seam=.2255-.158*opticP.y*opticP.y;
    float joint=abs(opticP.x+.58);
    float border=${e==="Windshield"?"min(opticP.x-seam,1.247-.272*opticP.y*opticP.y-opticP.x)":e==="RoofGlass"?"min(seam-opticP.x,joint)":"joint"};
    float frit=1.-smoothstep(${e==="Windshield"?".043,.074":".022,.034"},border);
     ${e==="RearGlass"||e==="RoofGlass"?`float rail=1.-smoothstep(.115,.13,joint);
    frit=max(frit,rail);
    frit=max(frit,smoothstep(.507,.558,abs(opticP.y))); `:""}
    ${e==="Windshield"||e==="RoofGlass"?`float bandRail=.6173+.080*opticP.x+.039*opticP.x*opticP.x;
    frit=max(frit,smoothstep(bandRail-.046,bandRail-.025,abs(opticP.y)));`:""}
    diffuseColor.a=mix(diffuseColor.a,.999,frit);
    outgoingLight=mix(outgoingLight,.0017+outgoingLight*.977,frit);
    `}

   `;else if(p){const m=e==="Rim"||e==="Insert";m&&(t.fragmentShader=`uniform sampler2D discHDR;
`+t.fragmentShader),t.vertexShader=`varying vec2 archRadial;
`+t.vertexShader.replace("#include <begin_vertex>",`
     #include <begin_vertex>
     vec2 turn12=position.xz-vec2(position.x>0.?1.4808:-1.3914,.3361);
     archRadial=(mat3(modelMatrix)*vec3(turn12.x,0.,turn12.y)).xz;
   `),t.fragmentShader=`uniform vec2 wheelResponse;uniform sampler2D wheelHousing;uniform float wheelAtlasEnabled;varying vec2 archRadial;
`+t.fragmentShader,n+=`
// World-space angular lookup stays on the arch as the wheel turns.
    // Axial position and radius stay in the original pre-rotation mesh frame.
    vec2 axle=vec2(opticP.x>0.?1.4808:-1.3914,.3361);
    vec2 uvW=opticP.xz-axle;
    float radius=length(uvW);
    vec2 radial=uvW/max(.0001,radius);
    float sideW=sign(opticP.y);
    float yW=abs(opticP.y);
    float wheelIndex=(opticP.x<0.?2.:0.)+step(sideW,0.);
    float angleW=atan(archRadial.y,archRadial.x+.0000001)*.1591549431;
    float travelW=clamp(rideDelta* (rideDelta<0.?50.:25.)+1.,0.,2.);
    float sliceW=min(1.,floor(travelW));
    float ringW=${e==="Tire1Mtl"?"1.":e==="Caliper"||e==="Rotor"||e==="HubMark"?"2.":"0."};
    float tileW=wheelIndex*9.+ringW*3.+sliceW;
    vec2 stW=vec2(angleW,(tileW*28.+.5+27.*clamp((yW-.68)/.23,0.,1.))/1008.);
    vec4 accessW=mix(texture2D(wheelHousing,stW),texture2D(wheelHousing,stW+vec2(0.,1./36.)),travelW-sliceW);

    float inboardW=1.-smoothstep(-.46,.02,sideW*V.y);
    float outerW=smoothstep(.857,.898,yW);
    float groundW=smoothstep(.002,.106,archRadial.y+.3361);
    float silverStyle=step(.5,wheelResponse.x);
    float worldKey=sceneKind==6.?wheelResponse.y:blendHDR*wheelResponse.y;
    float deepW=1.-smoothstep(.774,.895,yW);
    float sleeveW=(1.-smoothstep(.839,.896,yW))*smoothstep(.195,.237,radius);
    float recessedW=${e==="Tire1Mtl"?"deepW":e==="Rim"?"max(sleeveW,.54*(1.-smoothstep(.829,.878,yW)))":e==="Rotor"||e==="Caliper"?"1.":e==="Insert"?"1.-outerW":"0."};
    float shelteredW=clamp(max(recessedW,inboardW),0.,1.);
    float shadeW=.36+.64*diffuseAO;
    float tiltW=.5+.5*N.z;
    float evW=studioEV*(1.+worldKey*.27);
    float edge=pow(1.-nv,3.2);
    float widthW=${e==="Rim"?".069+.048*silverStyle":e==="HubMark"?".155":e==="Rotor"?".412":e==="Tire1Mtl"?".238":e==="Insert"?".213":".29"};
    float sideRay=sideW*R.y;
    float sideLightW=mix(accessW.b,accessW.g,smoothstep(-.52,.64,sideRay));
    float skyRayW=mix(sideLightW,accessW.r,smoothstep(.04,.91,R.z));
    float roomW=clamp(.18+1.6*accessW.a,0.,1.);
    float transmissionW=mix(.36*roomW,skyRayW,smoothstep(-.58,.02,R.z));
    // A ray escaping the barrel must pass through the outer aperture. Reject
    // lateral and inward HDR reflections but retain broad bounce from the road.
    vec2 exitW=archRadial+R.xz*(max(0.,.896-yW)/max(.055,sideRay));
    float apertureW=smoothstep(.0,.34,sideRay)*(1.-smoothstep(.184,.262,length(exitW)));
    float atlasWeight=wheelAtlasEnabled;
    float maskW=max(shelteredW,.18*(1.-outerW))*atlasWeight;
    float backW=inboardW*atlasWeight;
    float boreW=sleeveW*atlasWeight;
    overhead=mix(overhead,min(overhead,.07+.93*accessW.r),maskW);
    float diffuseW=mix(1.,.3+.7*roomW,maskW);
    ambientAccess*=diffuseW;
    float glossW=mix(1.,.10+.90*transmissionW,maskW);
    float contactW=mix(1.,.29+.71*groundW,atlasWeight);
    float blurW=${e==="Tire1Mtl"?".215":e==="Rim"?".335":".105"};
    vec3 spec=radianceBlend(parallaxR,min(.96,${m?"mix(max(.208,widthW),widthW,silverStyle)":"widthW"}+blurW*maskW+aa9),worldKey).rgb;
    float spread=dot(spec,vec3(.24,.68,.08));
    vec3 steel=spec/(1.+.33*spread);
    ${m?`
    // Keep the backdrop colour and its moving highlights, low-pass the smaller
    // details. The studio strip uses the unwarped world ray, never mesh UVs.
    float discWeight=0.;
    vec3 discSpec=vec3(0.);
    if(silverStyle<.5){
      float ca=cos(studioAngle),sa=sin(studioAngle);
      vec2 dir=vec2(ca*R.x-sa*R.y,R.z);
      // The cap sits behind the spokes but in front of the barrel. Give it
      // a broader satin reflection to avoid tiny reflected patches at the roots.
      float cap=(1.-smoothstep(.054,.099,radius))*smoothstep(.822,.845,yW);
      float lod=clamp(log2(max(1.,aa9*122.)),3.45*cap,6.);
      float panel=textureLod(discHDR,.5+.5*dir,lod).r;
      float frontDisc=smoothstep(.05,.64,sideW*N.y);
      // Wheel axis stays fixed while the spokes rotate. Flag the broad faces
      // progressively at grazing angles without muting the narrow bevels.
      float broad=smoothstep(.943,.998,sideW*N.y);
      float graze=1.-smoothstep(.36,.986,abs(V.y));
      panel*=1.-.88*broad*graze;
      float escapeDisc=smoothstep(-.13,.35,sideRay);
      float exposedDisc=max(outerW,cap)*(1.-max(backW,boreW));
      discWeight=exposedDisc*(.52+.48*frontDisc);
      float power=1.;
      if(sceneKind==6.)power=mix(.69,1.,lakeWeather.x)*mix(1.,.23,lakeWeather.y);
      vec3 tint=clamp((spec+.055)/(spread+.055),vec3(.62),vec3(1.42));
      float share=0.32*wheelResponse.y;
      float flux=panel*power*(.17+.83*escapeDisc)*(.42+.58*skyRayW);
      vec3 softbox=flux*mix(vec3(1.),tint,.78*wheelResponse.y);
      discSpec=mix(softbox,spec/(1.+.28*spread),share);
      discSpec=mix(discSpec,.12*power+.23*discSpec,cap);
    }`:""}
    ${e==="Tire1Mtl"?`
     // Keep the source sidewall lettering and normal map. Tread blocks use
     // a wider, lower-energy reflection with a soft return at the contact patch.
     vec3 skyLight9=radianceBlend(N,.88,worldKey).rgb;
     vec3 rubber=diffuseColor.rgb*clamp(.72+14.*diffuseColor.g,.8,1.57);
     float shoulderW=(1.-smoothstep(.815,.903,yW))*atlasWeight;
     vec3 tread=rubber*(.106+.37*skyLight9)*diffuseW*mix(1.,.81,shoulderW);
     vec3 gloss=spec*(.031+.094*edge)/(1.+.19*spread);
     gloss*=mix(glossW,.36,.53*shoulderW)*mix(1.,.46,shoulderW);
     vec3 scatterW=rubber*(.057+.077*roomW)*shoulderW;
     outgoingLight=(tread+gloss+scatterW)*evW*shadeW*contactW*mix(1.,.68,backW);
    `:e==="Caliper"?`
     vec3 enamel=vec3(.74,.006,.009)*(.42+.44*tiltW+.22*spread);
     float shankW=smoothstep(.125,.14,radius)*(1.-smoothstep(.171,.19,radius));
     float boltW=1.-smoothstep(.0051,.0065,length(abs(uvW)-vec2(.1418,.065)));
     enamel*=.51+.48*shankW;
     enamel=mix(enamel,vec3(.037,.032,.03)+steel*.16,boltW);
     outgoingLight=(enamel*diffuseW+steel*(.034+.27*edge)*glossW)*evW*(.45+.55*diffuseAO)*mix(1.,.76,maskW);
    `:e==="Rotor"?`
     float sweep=abs(dot(radial,normalize(V.xz+vec2(.00001))));
     float grooves=.90+.10*cos(radius*3520.)*(1.-smoothstep(.0005,.0017,fwidth(radius)));
     float brake=smoothstep(.107,.111,radius);
     outgoingLight=(vec3(.008,.008,.009)*diffuseW+steel*.021*glossW)*(.54+.76*sweep)*mix(.29,1.,brake)*grooves*evW*(.56+.44*diffuseAO);
    `:e==="Insert"?`
     outgoingLight=(vec3(.003,.0036,.0046)*diffuseW+steel*(.023+.18*edge+.055*silverStyle)*glossW)*shadeW*evW;
     vec3 enamelDisc=vec3(.003,.0036,.0046)*diffuseW+discSpec*(.024+.05*edge)*glossW;
     outgoingLight=mix(outgoingLight,enamelDisc*shadeW*evW,discWeight*.83);
    `:e==="HubMark"?`
     outgoingLight=(.037+steel*(.18+.26*edge))*evW;
    `:`
     vec3 F0=mix(vec3(.091,.094,.103),vec3(.49,.53,.58),silverStyle);
     vec3 conductor=mix(F0,vec3(.94),edge);
     vec3 bounce=mix(vec3(.003,.0034,.004),vec3(.053,.056,.061),silverStyle);
     vec3 face=(bounce+conductor*spec/(1.+.085*spread))*evW*shadeW;
     if(sceneKind==6.){
       // Keep the dark bore and the baked arch mask. Only the exposed
       // machining on a spoke sees a crisp glacier reflection.
       float exposed=outerW*(1.-maskW)*(.52+.48*skyRayW);
       float polish=mix(1.,2.18,exposed*(1.-.62*silverStyle)*wheelResponse.y);
       face=(bounce+conductor*spec*polish/(1.+.32*spread))*evW*shadeW;
     }
     vec3 polished=(bounce+discSpec*(F0+mix(.056,.24,1.-smoothstep(.92,.994,sideW*N.y))*edge))*evW*shadeW;
     face=mix(face,polished,discWeight);
     // The dark inner barrel is a separate finish on the same indexed mesh.
     vec3 inner=(vec3(.0058,.0062,.0073)*diffuseW+steel*(.006+.021*apertureW)*glossW)*evW*shadeW;
     float wellW=max(boreW,backW);
     outgoingLight=mix(face,inner,wellW);
     ambientAccess*=1.-.76*wellW;
    `}
    ${e!=="Rim"&&e!=="Tire1Mtl"?"outgoingLight=mix(outgoingLight,vec3(.0038,.004,.0045)*evW*(.61+.39*diffuseW),backW);":""}

   `}else e==="Liner"?n+=`
     // A rough felt lining gets broad sky bounce. No polished clearcoat in the wheel well.
     vec3 bounce=radianceAt(N,.91).rgb;
     float sideLight=.5+.5*N.z;
     float air=.14+.69*diffuseAO+.17*overhead;
     vec3 felt=vec3(.0078,.0087,.0102)*(.48+.43*sideLight)+bounce*.0035;
     outgoingLight=(felt+vec3(.0018)*fresnel)*air*studioEV;
   `:e==="Diffuser"||e==="TailBed"?n+=`
     // Satin injection moulding and the smooth black bezel behind a separate smoke lens.
     vec3 bank=radianceAt(parallaxR,${e==="TailBed"?".255":".424"}).rgb;
     bank/=1.+.31*dot(bank,vec3(.23,.68,.09));
     float turnUp=.5+.5*N.z;
     float air=.22+.57*diffuseAO+.21*overhead;
     ${e==="TailBed"?`
       vec3 bezel=vec3(.010,.0095,.012)*(.68+.48*turnUp);
       outgoingLight=(bezel+bank*(.008+.068*fresnel))*air*studioEV;
     `:`
       vec3 pp=vec3(.012,.014,.017)*(.46+.96*turnUp);
       outgoingLight=(pp+bank*(.008+.059*fresnel))*air*studioEV;
       float underside=(1.-smoothstep(.235,.32,vVehicle.z-rideDelta))*smoothstep(.18,.77,-N.z);
       outgoingLight*=mix(1.,.037,underside);
       if(sceneKind==6.&&landExposure>0.){
         float lip=smoothstep(.17,.61,abs(N.z))*(1.-underside);
         float edgeSheen=.35*lip+.33*fresnel;
         outgoingLight*=mix(.418,.293,lakeWeather.y)+.266*edgeSheen;
       }
     `}
   `:e==="RedCover"||e==="Tail_Lamp"?n+=`
     vec3 h=radianceAt(parallaxR,${e==="RedCover"?"lens10.z+aa9":".246"}).rgb;
     float lum=dot(h,vec3(.21,.72,.07));
     vec3 clean=h/(1.+.28*lum);
     float stepEdge=pow(1.-nv,2.7);
     float line=opticP.z*1160.+abs(opticP.y)*54.;
     float grooves=cos(line)*(1.-smoothstep(1.4,3.1,fwidth(line)));
     ${e==="RedCover"?`
      float grazing=.012+.21*stepEdge;
      vec3 coat=h/(1.+.133*lum)*(.051+.147*stepEdge)*lens10.y;
      vec3 resin=vec3(.125,.0029,.0061)*(.28+.54*(.5+.5*N.z)+.042*grooves);
      diffuseColor.a=clamp((.211+grazing+.019*lum)*lens10.w,.08,.68);
      outgoingLight=(resin+coat/max(.22,diffuseColor.a))*studioEV;
     `:`
      vec3 prism=vec3(.244,.002,.005)*(.52+.42*(.5+.5*N.z)+.069*grooves);
      outgoingLight=(prism+clean*(.019+.15*stepEdge))*studioEV+totalEmissiveRadiance*vec3(2.73,.64,.55)*(1.+.106*grooves);
     `}
   `:v?n+=`// R13. Shared brushed silver, measured in the face of each stamped mark.
    // The hood T is 80 mm wide, the two trunk rows 397 and 161 mm. Orient
    // the reflection card into each local frame before the common polish.
    vec3 cardRay=parallaxR;
    vec2 face=vec2(opticP.y/.04,(opticP.x-1.096)/.04);
    float plateHeight=.89;
    bool rear=opticP.x<0.;
    if(rear){
       // The compact body uses the original GLB frame. The parts-ready
       // geometry in the inspector is relative to the R13 trunk hinge
       // (-1.668, 0, 1.121). Restore its stamped Z before fitting the face.
       // Neither mount changes Y, so spacing identifies the row even open.
       float stampZ=opticP.z+(opticP.z<0.?1.121:0.);
       bool lower=opticP.y<-.266;
       float u=lower?(opticP.y+.41228)/.0807:(opticP.y+.00104)/.19832;
       float v=lower?(stampZ-.6942+.0012*u)/.0046:(stampZ-.90551)/.00903;
       // The decklid is bowed laterally. The lower letters also wrap
       // around the corner. Separate the fitted carrier from the little
       // bevels, which should keep their own glints and dark edges.
       vec2 yz=lower?vec2(.586*opticP.y,.169):vec2(.628*opticP.y,.259+.038*u*u);
       plateHeight=yz.y;
       vec3 plate=vec3(-sqrt(max(.01,1.-dot(yz,yz))),yz);
       vec3 onAxis=reflect(vec3(1.,0.,0.),plate);
       vec3 delta=R-onAxis;
       float bevel=1.-smoothstep(.51,.956,dot(N,plate));
       cardRay=vec3(-.16+.46*delta.z,.108-.139*delta.y,.998+.070*delta.z);
       cardRay=mix(cardRay,vec3(-parallaxR.x,-parallaxR.y,parallaxR.z),bevel);
       face=vec2(-.355*u+.265*v,27.475+.73*v);
    }
    vec3 curve=vec3(.065*face.y,.155*face.x,-.032*face.y);
    vec3 polished=normalize(cardRay+curve);
    vec3 probeRay=rear?normalize(parallaxR+vec3(0.,-curve.y,-.032*(face.y-27.475))):polished;
    vec3 faceEnv=radianceAt(probeRay,.208).rgb;
    vec3 ingot=faceEnv*faceEnv/(.78+faceEnv);
    float edge=pow(1.-nv,3.);
    vec3 alloy=vec3(.008,.009,.013)+vec3(.72,.76,.83)*ingot*(.415+.42*edge);
    alloy+=vec3(.012,.015,.02)*(.5+.5*N.z);
    alloy+=vec3(.26,.29,.34)*pow(max(0.,N.z),3.)*.27;
    alloy+=vec3(.02,.023,.028);
    float crown=dot(polished,normalize(vec3(.25,.82,.516)));
    float glint=exp(-pow(abs((crown-.427)*10.4),2.));
    // A vertical mounting sees a narrower slice of the sky. Let the
    // reflected radiance colour the key, without painting a white decal.
    float grazing=1.-smoothstep(.13,.86,plateHeight);
    float daylight=dot(faceEnv,vec3(.21,.72,.07));
    glint*=mix(1.,(.44+.46*smoothstep(.018,.74,daylight))*(1.-.65*(sceneKind==6.?lakeWeather.y:0.)),grazing);
    alloy=alloy*.49+vec3(1.33,1.42,1.58)*glint;
    outgoingLight=alloy*studioEV;
`:s&&(e==="Cover"||e==="Optic"?n+=`
    // Fresnel, PMREM and directional HDR follow the same camera ray as glazing.
    vec3 h=radianceAt(parallaxR,lens10.z+${e==="Cover"?"0.":".094"}+aa9).rgb;
    float intensity=dot(h,vec3(.255,.67,.075));
    vec3 clearFilm=h/(1.+.133*intensity);
    float stretch=pow(1.-nv,2.);
    float spec10=(.086+.172*stretch)*lens10.x*${e==="Cover"?"1.":".275"};
    diffuseColor.a=clamp((diffuseColor.a*(.93+stretch)+.028*intensity)*lens10.w,.075,.68);
    vec3 hue=mix(vec3(.80,.93,1.06),vec3(1.,.98,1.),nv);
    outgoingLight=(vec3(.004,.008,.016)+hue*clearFilm*spec10/max(.218,diffuseColor.a))*studioEV;
    ${e==="Cover"?`
    float side=sign(opticP.y);
    vec3 mir=vec3(1.,side,1.);
    vec3 sampleP=opticP*mir;
    vec3 ray=V*mir;
    float glow=side>0.?guide.x:guide.y;
    if(abs(glow)>.001){
     // Short segments fit the real swept light pipe, in the rest pose of the lamp.
     vec3 pts[10]=vec3[10](vec3(2.178,.483,.606),vec3(2.139,.55,.612),vec3(2.066,.667,.6205),vec3(2.047,.701,.614),vec3(1.992,.758,.622),vec3(1.96,.782,.627),vec3(1.925,.802,.634),vec3(1.893,.816,.643),vec3(1.87,.82,.655),vec3(1.779,.83,.700));
     float rr=1.;
     for(int j=0;j<9;j++)rr=min(rr,traceGuide(sampleP,ray,pts[j],pts[j+1]));
     float scatter=abs(glow)*(.365*exp(-rr*12300.)+.077*exp(-rr*1610.));
     vec3 tint=glow>0.?vec3(.64,.83,1.):vec3(1.,.37,.033);
     float alpha=diffuseColor.a;
     diffuseColor.a+=scatter*(1.-alpha);
     outgoingLight=mix(outgoingLight,tint,scatter/diffuseColor.a);
    }`:""}
   `:e==="Head_Lamp"||e==="High_Beam"?n+=`
    vec3 h=radianceAt(parallaxR,.18).rgb;
    vec2 p=vec2(abs(opticP.y),opticP.z);
    // Separate projector cells and their dark baffles beneath the cover.
    float along=${e==="Head_Lamp"?"(p.x-.766)*23.5":"(p.x-.623)*20.8"};
    float v=(p.y-${e==="Head_Lamp"?".663":".652"}-(p.x-${e==="Head_Lamp"?".766":".623"})*.16)/.022;
    vec2 circle=vec2((fract(along+.5)-.5)*2.48,v);
    float r=length(circle);
    float ring=exp(-abs(r-.82)*11.);
    float cell=1.-smoothstep(.58,1.05,r);
    float lamp=clamp(totalEmissiveRadiance.g,0.,1.);
    vec3 projector=vec3(.009,.014,.023)+vec3(.017,.026,.038)*cell+.045*h*(.1+.23*ring+.58*cell);
    projector+=vec3(.029,.039,.056)*ring;
    vec2 aperture=circle+vec2(.24,-.43);
    float arc=exp(-abs(r-.75)*21.)*max(0.,circle.y)*.24;
    float glint=exp(-dot(aperture,aperture*vec2(7.,32.)));
    projector+=vec3(.68,.83,1.)*(arc+.64*glint)*(.33+h*.37);
    projector*=.44+.56*smoothstep(-.7,.48,circle.y);
    outgoingLight=projector*studioEV+totalEmissiveRadiance*(.012+.82*cell+.115*ring)*mix(.62,1.,lamp);
   `:n+=`
    vec3 h=radianceAt(parallaxR,.23).rgb;
    outgoingLight=(vec3(.003,.004,.008)+h*${e==="LampShell"?".0025":e==="GuideEdge"?".013":".011"}+fresnel*h*.008)*studioEV;
   `);if(l||d){t.fragmentShader=`// Water lives in the vehicle frame. An offset seed on every cell keeps the
// fine beads still as the eye passes. The larger beads move down the panes.
uniform vec2 rainFilm;
vec3 beadKey(vec2 q){
  vec3 a=fract(q.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.xxy+a.yzz)*a.zyx);
}
vec4 beadAt(vec2 p,float size,float px,float seed,float t,float splash){
  vec2 local=p/size;
  vec2 cell=floor(local);
  vec3 key=beadKey(cell+seed);
  // Thin out individual drops inside drier patches. Coarser bands run
  // downhill with the local pane, independent of the view direction.
  vec2 group=cell*size*vec2(7.7,4.3);
  vec3 wet=beadKey(floor(group)+seed*.57);
  float keep=smoothstep(.035,.40,fract(key.x*6.7+key.y*14.)+.52*(wet.z-.5));
  vec2 v=fract(local)-.5-(key.xy-.5)*.593;
  float life=fract(t*(.54+.83*key.y)+key.x*1.7+key.z*.35);
  float on=1.-splash*(1.-smoothstep(.012,.066,life)+smoothstep(.61,1.,life));
  float r=(.041+.144*key.z*key.z)*(.61+.39*on)*(.71+.33*wet.z);
  float aa=clamp(px/size*.58,.005,.295);
  v.y*=1.-.127*key.y;
  float d=length(v);
  float m=(1.-smoothstep(max(.0,r-aa),r+aa,d))*min(1.,r/(aa+.001))*on;
  return vec4(v/max(d,r),m*keep,key.y);
}
vec4 glassRun(vec2 p,float px,float t){
  float col=floor(p.x*10.3);
  vec3 q=beadKey(vec2(col,2.476));
  float drift=.087*sin(p.y*18.+q.y*117.)+.067*sin(p.y*62.+q.z*52.);
  float x=fract(p.x*10.3)-.5-(q.x-.5)*.7-.19*drift;
  float clock=t*(.32+.69*q.z)+q.y*17.;
  float head=p.y+.226*clock+.028*sin(5.72*clock)+.023*sin(3.11*clock);
  float y=(fract(head*2.37)-.305)*4.35;
  float r=.028+.033*q.y;
  float soft=clamp(px*7.5,.003,.11);
  float d=length(vec2(x,y*.68));
  float ball=(1.-smoothstep(max(.0,r-soft),r+soft,d))*min(1.,r/(soft+.003));
  float tail=(1.-smoothstep(.001,.017+.53*soft,abs(x)))*smoothstep(.0,.097,y)*(1.-smoothstep(.072,1.46+.56*q.z,y));
  return vec4(vec2(x,y*.67)/max(d,r),(.72*tail+ball)*smoothstep(.19,.62,q.z),q.x);
}
vec3 wetFinish(vec3 color,vec3 view,vec3 north,vec3 point,vec2 st,float pane,float vertical,float light,float t){
   vec2 stepSize=fwidth(st);
   float px=max(.00021,.5*(stepSize.x+stepSize.y));
   float face=abs(dot(north,view));
   float top=smoothstep(.25,.92,north.z);
   float openSky=smoothstep(-.23,.36,north.z+.24);
   float see=rainFilm.x*openSky*smoothstep(.09,.53,face)*(1.-smoothstep(.0022,.0107,px));
   float settled=smoothstep(.08,.7,point.z);
   see*=mix((.66-.29*smoothstep(.002,.007,px))*(.73+.27*settled+.16*top),1.,pane);
   if(see<.006)return color;
   vec2 wind=.0039*sin(st.yx*vec2(36.1,43.7)+st.xy*vec2(13.4,8.3));
   vec4 bead=beadAt(st+wind,.034+pane*.009,px,21.53,t,.21+top*.76);
   vec4 fine=beadAt(mat2(.79,.613,-.613,.79)*st,.0153,px,3.89,t,.17);
   fine.z*=.88*(1.-smoothstep(.0021,.0056,px));
   if(fine.z>bead.z)bead=fine;
   if(pane>.5&&vertical>.5){
      vec4 track=glassRun(st,px,t);
      if(track.z>bead.z)bead=track;
   }
   // Shaded upper rim, bright lower caustic and small sky return. The
   // highlights change with the eye but do not move across the paint.
   vec2 dir=vec2(sin(dot(view.xy,vec2(1.62,1.29))+.72)*.56,.86);
   vec2 spark=bead.xy-.57*dir;
   float sparkle=exp2(-23.*dot(spark,spark));
   float rim=dot(bead.xy,bead.xy);
   float meniscus=smoothstep(.37,1.01,rim);
   float kick=smoothstep(.31,.91,-dot(dir,bead.xy));
   float spec=(.012+sparkle*.68+kick*(.036+.063*meniscus)+.016*meniscus)*
              (.65+.65*bead.w)*(.37+.63*light)*(.77+.35*pane);
   vec3 tint=mix(vec3(.79,.875,1.),vec3(1.,.723,.44),smoothstep(-.31,.87,dot(view.xy,vec2(-.76,.55)))*.41);
   vec3 drop=color*(.57+.21*rim+.56*kick)+spec*tint;
   return mix(color,drop,clamp(see*bead.z*.92,0.,1.));
}
// The long facade, the return wall and the live person have individual
// projection planes. Reproject the actual reflected ray through their
// orthographic depth, in vehicle space. Beyond the atlas, retain the IBL.
uniform sampler2D sightColor,sightDepth;
uniform vec4 sightOrigin[3],sightFrame[3],sightWeight;

vec4 nearReturn(vec3 p,vec3 ray,float aa,vec4 o,vec4 f,vec4 tile,float actor,float pane,float mixIn,out float hitAt){
    hitAt=1e4;
    float forward=dot(ray.xy,f.xy);
    if(forward<.065||mixIn<.0001)return vec4(0.);
    vec3 q=p-o.xyz;
    float along=-dot(q.xy,f.xy);
    if(along<-.03)return vec4(0.);
    float dist=along/forward;
    vec2 crossAxis=vec2(f.y,-f.x);
    vec2 speed=vec2(dot(ray.xy,crossAxis),ray.z)*f.zw;
    vec2 foot=vec2(dot(q.xy,crossAxis),q.z)*f.zw;
    vec2 uv=.5+foot+dist*speed;
    if(any(greaterThan(abs(uv-.5),vec2(.496))))return vec4(0.);
    // Nearest-depth correction only where the estimate actually strikes
    // the object. Cap the lateral shift at grazing incidence.
    float d=textureLod(sightDepth,tile.xy+tile.zw*uv,0.).r;
    float bias=(d*2.-1.)*o.w;
    float amp=step(.0001,1.-d)*smoothstep(.067,.35,forward);
    vec2 warp=speed*clamp(bias/forward,-.71,1.14);
    // The moving tile is already aimed along the reflected sightline.
    // Limit the residual correction to a few texels so a hand or an
    // umbrella edge cannot open a hole over the face behind it.
    float width=mix(.066,.018,actor);
    warp*=mix(1.,.24,actor);
    warp*=width*inversesqrt(width*width+dot(warp,warp));
    float pixels=float(textureSize(sightColor,0).y)*.5;
    float spread=mix(.016,.0072,pane)+min(.076,aa)*.86;
    float blur=clamp(log2(max(1.,dist*spread*pixels*f.w)),.93*actor,mix(3.7,4.1,actor));
    // Keep the entire trilinear footprint on its own tile. The inactive
    // actor tile can still hold pixels from another stop. In particular
    // on the 256px atlas a fixed base-level inset lets those pixels leak.
    vec2 margin=.51*exp2(ceil(blur))/(2.*pixels*tile.zw);
    vec2 resolved=clamp(uv+warp*amp,margin,1.-margin);
    vec4 hit=textureLod(sightColor,tile.xy+tile.zw*resolved,blur);
    // At disocclusions the frontal layer is more reliable than an
    // unrelated texel. Alpha is coverage, not additive light.
    if(amp>.0&&hit.a<.86){
       vec4 edge=textureLod(sightColor,tile.xy+tile.zw*clamp(uv,margin,1.-margin),blur);
       hit=mix(hit,edge,(.73+.21*actor)*(1.-hit.a));
    }
    vec3 surface=hit.rgb/max(.015,hit.a);
    float limit=smoothstep(.071,.268,forward)*(1.-smoothstep(.437,.498,max(abs(uv.x-.5),abs(uv.y-.5))));
    float opacity=hit.a*mixIn*limit*smoothstep(.01,.19,dist);
    hitAt=dist+amp*clamp(bias/forward,-.9*dist,12.);
    vec3 incident=pow(max(vec3(0.),surface),vec3(2.12))*mix(1.81,2.18,actor);
    return vec4(incident,opacity);
}
vec3 roadsideReturn(vec3 base,vec3 p,vec3 r,float aa,float pane,out float cover){
   cover=0.;
   if(sightWeight.w<.5)return base;
   float nearD,sideD,endD;
   vec4 a=nearReturn(p,r,aa,sightOrigin[0],sightFrame[0],vec4(0.,0.,.5,.5),1.,pane,sightWeight.x,nearD);
   vec4 b=nearReturn(p,r,aa,sightOrigin[1],sightFrame[1],vec4(0.,.5,1.,.5),0.,pane,sightWeight.y,sideD);
   vec4 c=nearReturn(p,r,aa,sightOrigin[2],sightFrame[2],vec4(.5,0.,.5,.5),0.,pane,sightWeight.z,endD);
   // The end and the long wall meet in projected depth. The farther
   // tile remains visible through holes and out-of-focus coverage.
   float sideFirst=smoothstep(-.22,.22,endD-sideD);
   float side=b.a*(1.-c.a*(1.-sideFirst));
   float end=c.a*(1.-b.a*sideFirst);
   float loss=(side+end)*(.84+.115*pane);
   vec3 wall=b.rgb*side+c.rgb*end;
   vec3 film=base*(1.-loss)+wall*(.84+.115*pane);
   a.a*=1.-b.a*smoothstep(.02,.09,nearD-sideD);
   a.a*=1.-c.a*smoothstep(.02,.09,nearD-endD);
   cover=max(loss*.64,a.a);
   film=mix(film,a.rgb,a.a*(.925+.065*pane));
   if(sightWeight.w>1.5)return 5.*vec3(a.a,b.a,c.a);
   return film;
}
`+t.fragmentShader;const m=d&&e!=="RoofGlass";n+=`
if(sceneKind==6.&&rainFilm.x>.001)outgoingLight=wetFinish(outgoingLight,V,N,vVehicle,`+(e==="SideGlass"?"vec2(vVehicle.x,vVehicle.z)":e==="Windshield"?"vec2(vVehicle.y,.47*vVehicle.z-.887*vVehicle.x)":e==="RearGlass"?"vec2(vVehicle.y,.486*vVehicle.z+.874*vVehicle.x)":e==="RoofGlass"?"vVehicle.xy":"(abs(N.z)>.53?vVehicle.xy:abs(N.y)>.63?vVehicle.xz:vVehicle.yz)")+","+(d?"1.":"0.")+","+(m?"1.":"0.")+`,1.-lakeWeather.y,rainFilm.y);
`}const u=`
    vec3 excess=max(outgoingLight-.56,vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.56))+.44*(1.-exp(-excess/.51));
  `;t.fragmentShader=`uniform vec4 finish10,pane10,lens10;uniform vec3 depth10,tint10;uniform float env10,studioEV,paneDensity,privacyPane;
`+t.fragmentShader.replace(/\/\/ Soft highlight shoulder[\s\S]*?#include <opaque_fragment>/,n+(l?"if(zebra.x<.5){"+u+"}":u)+`
#include <opaque_fragment>`)}}function M(a,c,e,l){A(a,c);const d=a.onBeforeCompile;a.customProgramCacheKey=()=>"pharos-car-inlet-r11",a.onBeforeCompile=s=>{d(s),s.uniforms.portFinish=e,s.uniforms.portState=l,s.vertexShader=`attribute vec2 inletFinish;varying vec2 pFinish;varying vec3 pLocal;
`+s.vertexShader.replaceAll("bakedAccess","inletAccess").replace("#include <begin_vertex>",`#include <begin_vertex>
pFinish=inletFinish;pLocal=position;`),s.fragmentShader=`varying vec2 pFinish;varying vec3 pLocal;uniform vec4 portFinish;uniform vec2 portState;uniform float studioEV;
`+s.fragmentShader.replace("// Soft highlight shoulder",`
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 eye11=normalize(cameraPosition-vVehicle);
    float grazing11=pow(1.-abs(clamp(dot(eye11,n),-1.,1.)),3.);
    float section=floor(pFinish.x+.5);
    float width=section<.5?portFinish.y:section<1.5?.52:section<2.5?.34:.195;
    vec3 spec11=radianceAt(reflect(-eye11,n),width).rgb;
    spec11/=1.+.23*dot(spec11,vec3(.2,.72,.08));
    vec3 key11=radianceAt(n,.89).rgb;
    float archShade=.52+.48*smoothstep(-.85,.82,portState.x*1.35-pLocal.y*.012-.285);
    float pocket=1.-.34*smoothstep(-.72,.53,(pLocal.y-20.)*.024);
    float insetAO=smoothstep(0.,1.,length((pLocal.xy-vec2(-2.,2.))*vec2(.014,.011)));
    float shade11=(.83+.17*n.z)*pFinish.y*archShade*studioEV;
    vec3 surface11=vec3(.025,.025,.026);
    if(section<.5){
      vec2 pixel=pLocal.xy;
      float grain=fract(sin(dot(floor(pixel*10.),vec2(91.17,17.81)))*18712.623)-.5;
      float contact11=exp(-length((pixel-vec2(-90.,34.))*vec2(.055,.115)));
      surface11=(vec3(.094,.092,.093)+.032*key11)*portFinish.x*(1.+.064*grain)*(1.-.68*contact11)*pocket*(1.-.32*insetAO)*(1.-.29*smoothstep(37.,69.,pixel.y))+spec11*(.019+grazing11*.06);
    }else if(section<1.5){
      surface11=vec3(.009,.009,.012)+spec11*(.045+.082*grazing11);
    }else if(section<2.5){
      surface11=vec3(.078,.074,.074)+.023*key11+spec11*(.054+.143*grazing11)*portFinish.z;
    }else if(section<3.5){
      surface11=(.15+spec11*.89)*vec3(.93,.88,.8);
    }else if(section>4.5)surface11=vec3(.003,.003,.004);
    outgoingLight=surface11*shade11;
    if(abs(section-4.)<.5)outgoingLight=portFinish.w*mix(vec3(.045,.59,.98),vec3(.048,.88,.39),portState.y);
    // Soft highlight shoulder`)}}
