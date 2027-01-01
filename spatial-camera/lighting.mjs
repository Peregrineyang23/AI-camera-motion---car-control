import * as T from './vendor.mjs?v=r13a';


// Z-up photographic cyclorama. Radiance is linear and deliberately exceeds
// display white. The cards exist only in the HDR probe, never in the viewport.
function cyclorama(bytes){
 let raw='';
 for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
 let i=raw.indexOf('-Y '),end=raw.indexOf('\n',i);
 const [,height,,width]=raw.slice(i,end).split(' ').map(Number);
 if(width!==2048||height!==1024)throw Error('Unexpected studio dimensions');
 i=end+1;const next=()=>raw.charCodeAt(i++);
 const rgba=new Uint16Array(width*height*4),line=new Uint8Array(width*4);
 for(let y=0;y<height;y++){
   if(next()!==2||next()!==2||next()*256+next()!==width)throw Error('Bad RGBE scanline');
   for(let c=0;c<4;c++){
    let x=c*width;
    while(x<(c+1)*width){
     const n=next();
     if(!n)throw Error('Truncated studio');
     if(n>128){line.fill(next(),x,x+n-128);x+=n-128}
     else for(let k=0;k<n;k++)line[x++]=next()
    }
   }
   for(let x=0;x<width;x++){
    const mul=2**(line[width*3+x]-136),o=(y*width+x)*4;
    for(let c=0;c<3;c++)rgba[o+c]=T.DataUtils.toHalfFloat(line[c*width+x]*mul);
    rgba[o+3]=15360;
   }
 }
 const lat=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.HalfFloatType);
 lat.wrapS=T.RepeatWrapping;lat.minFilter=lat.magFilter=T.LinearFilter;lat.needsUpdate=true;
 const scene=new T.Scene(),mat=new T.ShaderMaterial({
   side:T.BackSide,toneMapped:false,uniforms:{lat:{value:lat}},
   vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D lat;varying vec3 direction;
    void main(){vec3 d=normalize(direction);vec2 uv=vec2(.5+atan(d.y,d.x)*.159154943,.5-asin(clamp(d.z,-1.,1.))*.318309886);
    gl_FragColor=texture2D(lat,uv);}`
 });
 scene.userData.radiance=lat;
 scene.add(new T.Mesh(new T.SphereGeometry(32,48,24),mat));return scene;
}

// The vertex bake is in GLTF primitive order. Rotating parts keep their local
// AO and look up the stationary body occluder in vehicle space instead.
const occlusion=`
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
`;
const imageLight=`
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
`;
function shade(material,uniforms){
 const glassPass=['Windshield','RearGlass','SideGlass','RoofGlass','MirrorGlass','Cover','RedCover','Optic'].includes(material.name);
 material.onBeforeCompile=program=>{
   Object.assign(program.uniforms,uniforms);
   program.vertexShader='attribute vec2 bakedAccess; varying vec2 vAccess; varying vec3 vVehicle;\n'+program.vertexShader.replace('#include <project_vertex>',`
     vAccess=bakedAccess;vVehicle=(modelMatrix*vec4(transformed,1.)).xyz;
     #include <project_vertex>
   `);
   const ibl=T.ShaderChunk.envmap_physical_pars_fragment
     .replace('textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 )','radianceAt(worldNormal,1.)')
     .replace('textureCubeUV( envMap, envMapRotation * reflectVec, roughness )','radianceAt(reflectVec,roughness)');
   const lamps=T.ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight,',`
     directLight.color*=mix(.44+.56*overhead,overhead,smoothstep(.04,.55,inverseTransformDirection(directLight.direction,viewMatrix).z));
     RE_Direct( directLight,`);
   const access=glassPass&&!material.userData.showOld? occlusion.replace(/void readAccess\(\)[\s\S]*$/, 'void readAccess(){ambientAccess=.97;overhead=.985;}\n'):occlusion;
   program.fragmentShader=access+program.fragmentShader
     .replace('#include <envmap_physical_pars_fragment>',imageLight+ibl)
     .replace('#include <lights_fragment_begin>','readAccess();\n'+lamps)
     .replace('#include <aomap_fragment>',`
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
     `).replace('#include <opaque_fragment>',`
       // Soft highlight shoulder without changing the UI or lamp emission.
       vec3 excess=max(outgoingLight-.62,vec3(0.));
       outgoingLight=min(outgoingLight,vec3(.62))+.38*(1.-exp(-excess/.38));
       #include <opaque_fragment>
     `);
 };
 material.customProgramCacheKey=()=>glassPass&&!material.userData.showOld?'pharos-glazing-2':'pharos-hdr-visibility-1';
 material.needsUpdate=true;
}
export function lightVehicle(renderer,scene,model,bytes,assets,opened=null){
 const count=191111;
 if(bytes.length!==count*2+1024*512)throw Error('Unexpected occlusion data');
 const height=new T.DataTexture(bytes.subarray(count*2),1024,512,T.RedFormat);
 height.minFilter=height.magFilter=T.LinearFilter;height.needsUpdate=true;
 const pmrem=new T.PMREMGenerator(renderer);
 const room=cyclorama(assets.hdr);
 const studio=pmrem.fromScene(room,0,.1,60,{size:256});
 studio.texture.name='Pharos Arc Studio · RGBE';
 room.children[0].geometry.dispose();room.children[0].material.dispose();
 scene.environment=studio.texture;scene.environmentIntensity=.88;
 const uniforms={discHDR:{value:alloyProbe()},wheelHousing:{value:wheelAtlas12(assets.wheels)},wheelAtlasEnabled:{value:1},tint10:{value:new T.Color()},finish10:{value:new T.Vector4()},pane10:{value:new T.Vector4()},depth10:{value:new T.Vector3()},lens10:{value:new T.Vector4()},env10:{value:1},studioSharp:{value:room.userData.radiance},roomTint:{value:new T.Color(1,1,1)},cabTone:{value:0},privacyPane:{value:1},wheelResponse:{value:new T.Vector2(0,.88)},studioEV:{value:.72},paneDensity:{value:1},zebra:{value:new T.Vector4(0,8,0,0)},stripeContrast:{value:1},studioAngle:{value:0},partA:{value:new T.Vector3()},partB:{value:new T.Vector3()},bodyHeight:{value:height},roadHDR:{value:studio.texture},
   sightColor:{value:null},sightDepth:{value:null},
    sightOrigin:{value:Array.from({length:3},()=>new T.Vector4())},sightFrame:{value:Array.from({length:3},()=>new T.Vector4())},
    sightWeight:{value:new T.Vector4(0,0,0,0)},rainFilm:{value:new T.Vector2()},landExposure:{value:0},ventGrade:{value:new T.Vector4(0,0,0,0)},lakeWeather:{value:new T.Vector4()},lakeSun:{value:new T.Vector3()},keyTint:{value:new T.Color()},
   skyEmission:{value:null},blendHDR:{value:0},sceneKind:{value:0},travel:{value:0},rideDelta:{value:0}};
 let cursor=0;
 const mats=new Set();
 let hoodFinish;
 model.traverse(o=>{if(o.material?.name==='Crest')hoodFinish=o.material});
 model.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,end=cursor+2*g.attributes.position.count;
   g.setAttribute('bakedAccess',new T.BufferAttribute(bytes.subarray(cursor,end),2,true));
   if(['Seats','Cabin','Dash','Compartments'].includes(o.material.name))addSamples(g,opened,null,cursor,g.attributes.position.count,bytes);
   cursor=end;
   for(const m of [o.material].flat())if(!mats.has(m)&&m.isMeshStandardMaterial){
     mats.add(m);
     if(m.name==='Lettering'&&hoodFinish){
       m.color.copy(hoodFinish.color);
       m.metalness=hoodFinish.metalness;m.roughness=hoodFinish.roughness;
       m.envMapIntensity=hoodFinish.envMapIntensity;
     }
     finishSurface(m,uniforms);
   }
 });
 if(cursor!==count*2)throw Error('Visibility bake needs the original mesh order');
 const probes=new Map(),names=['Dawn HDR','City HDR','Tunnel HDR','Coast HDR','Night HDR','Charging HDR'];
 const origin=new T.Vector3(0,0,.95);
 return {
   incident(color,depth,origin,frame,weight){
     uniforms.sightColor.value=color;uniforms.sightDepth.value=depth;
     uniforms.sightOrigin.value=origin;uniforms.sightFrame.value=frame;uniforms.sightWeight.value=weight;
   },
   rainFrame:(amount,t)=>uniforms.rainFilm.value.set(amount,t),rainShelter:uniforms.bodyHeight,
   prepare(exterior,world){for(let i=0;i<6;i++)this.set(exterior,world,i,0,0);this.reset()},
   tune(v){
    uniforms.tint10.value.setHex(v.tint);uniforms.finish10.value.set(v.metal,v.rough,v.coat,v.gloss);uniforms.env10.value=v.env;
    uniforms.pane10.value.set(v.pane,v.blur,v.wind,0);uniforms.depth10.value.set(v.sides,v.roof,v.back);
    uniforms.lens10.value.set(v.lamp,v.tail,v.haze,v.smoke);
   },
   inlet:(material,tone,status)=>finishInlet(material,uniforms,tone,status),
   trim:(cabin,privacy)=>{uniforms.cabTone.value=cabin;uniforms.privacyPane.value=privacy},
   backdrop:color=>{uniforms.roomTint.value.set(0xffffff).lerp(new T.Color(color),.14)},
   archMask:on=>uniforms.wheelAtlasEnabled.value=+on,
   alloy:(style,mix)=>uniforms.wheelResponse.value.set(style,mix),
   studio:(ev,density)=>{uniforms.studioEV.value=ev;uniforms.paneDensity.value=density},
   stripes:(enabled,freq,dir,phase,contrast=1)=>{uniforms.zebra.value.set(+enabled,freq,dir,phase);uniforms.stripeContrast.value=contrast},
   sweep:a=>uniforms.studioAngle.value=a,openings:q=>{uniforms.partA.value.fromArray(q);uniforms.partB.value.fromArray(q,3)},
   ride:z=>uniforms.rideDelta.value=z,
   conditions(tex,direction,tint,blend,weather,exposure=0,vent=null){uniforms.landExposure.value=exposure;if(vent)uniforms.ventGrade.value.copy(vent);else uniforms.ventGrade.value.set(0,0,0,0);
    uniforms.skyEmission.value=tex;uniforms.lakeSun.value.copy(direction)
    uniforms.keyTint.value.copy(tint);uniforms.blendHDR.value=blend
    uniforms.lakeWeather.value.copy(weather)
   },
   lagoon(env){
     return pmrem.fromScene(env,0,.055,820,{size:256,position:new T.Vector3(0,0,1)})
   },
   lake(probe,d){
     uniforms.roadHDR.value=probe.texture;uniforms.sceneKind.value=6;uniforms.travel.value=d
   },
   reset:()=>{uniforms.blendHDR.value=0;uniforms.roadHDR.value=studio.texture;uniforms.sceneKind.value=-1;uniforms.travel.value=0},
   set(exterior,world,id,amount,distance){
     const key=Math.min(id,5);
     if(!probes.has(key)){
       // Capture only the environment. No vehicle, overlays, or helper meshes.
       world(0,id,0,{position:origin});
       world.capture(true);
       let probe;
       try{probe=pmrem.fromScene(exterior,0,.055,440,{size:256,position:origin})}
       finally{world.capture(false)}
       probe.texture.name=names[key];probes.set(key,probe);
     }
     uniforms.roadHDR.value=probes.get(key).texture;
     uniforms.blendHDR.value=amount;uniforms.sceneKind.value=key;uniforms.travel.value=distance;
   },
   info:()=>({room:studio.texture.name,hdr:uniforms.roadHDR.value.name,blend:uniforms.blendHDR.value,
     cabin:uniforms.cabTone.value,privacy:uniforms.privacyPane.value,style:uniforms.wheelResponse.value.x,weight:uniforms.wheelResponse.value.y,travel:uniforms.travel.value,kind:uniforms.sceneKind.value,vertices:cursor/2,ride:uniforms.rideDelta.value,probes:probes.size,halfFloat:studio.texture.type===T.HalfFloatType})
 };
}

// Dynamic cavity occlusion. Access samples are in the original mesh traversal order.
function openingLight(m,weights){
 m.envMapIntensity=m.name==='Dash'?.21:.12;
 m.onBeforeCompile=s=>{
  s.uniforms.partA=weights.partA;s.uniforms.partB=weights.partB;
  s.vertexShader='attribute vec4 accessA,accessB;uniform vec3 partA,partB;varying float localAccess;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float rest=accessA.x;
   float moving=rest+dot(accessA.yzw-vec3(rest),partA)+dot(accessB.xyz-vec3(rest),partB);
   vec3 sharedOpen=min(partA,partB);
   localAccess=clamp(mix(moving,accessB.w,min(sharedOpen.x,min(sharedOpen.y,sharedOpen.z))),.0,1.);
  `);
  s.fragmentShader='varying float localAccess;\n'+s.fragmentShader
  .replace('#include <map_fragment>',`
    #include <map_fragment>
    // Preserve white leather and screen markings while keeping the carpet and door pockets black.
    float albedo=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    diffuseColor.rgb*=mix(.29,1.,smoothstep(.042,.31,albedo));
  `)
  .replace('#include <aomap_fragment>',`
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
  `);
 };
 m.customProgramCacheKey=()=>'pharos-open-3';m.needsUpdate=true;
}
function materialResponse(m,uniforms){
 const inner=['Seats','Cabin','Dash','Compartments'].includes(m.name);
 if(inner){openingLight(m,uniforms);return}
 shade(m,uniforms);
 const trim=m.name==='Window_Satin',alloy=m.name==='Rim',cover=m.name==='Insert';
 const paint=m.isMeshPhysicalMaterial&&m.clearcoat>.1;
 if(!trim&&!alloy&&!cover&&!paint)return;
 const compile=m.onBeforeCompile;
 if(trim)m.envMapIntensity=.29;
 if(alloy||cover)m.envMapIntensity=alloy?1.09:.89;
 m.onBeforeCompile=s=>{
  compile(s);
  if(paint){
   s.fragmentShader=s.fragmentShader.replace('ambientAccess=smoothstep',`
     roof*=1.-smoothstep(2.13,2.28,abs(vVehicle.x))*smoothstep(.19,.29,z);
     ambientAccess=smoothstep`);
  }else if(trim&&m.userData.originalAO)return; if(trim){
   s.fragmentShader=s.fragmentShader.replace(/void readAccess\(\)\s*\{[^}]*\}/,'void readAccess(){ambientAccess=.935;overhead=.965;}');
  }else{
   s.fragmentShader=s.fragmentShader.replace('readAccess();',`
     readAccess();
     float outsideFace=smoothstep(.806,.89,abs(vVehicle.y));
     // Outboard faces see the bright side of the studio, even under a fender.
     ambientAccess=mix(ambientAccess,max(ambientAccess,.85),outsideFace*.9);
     overhead=mix(overhead,max(overhead,.94),outsideFace*.87);
   `);
  }
 };
 m.customProgramCacheKey=()=>trim&&m.userData.originalAO?'satin-compare-3':trim?'satin-black-3':paint?'clearcoat-3':'diecast-3';
 m.needsUpdate=true;
}
function addSamples(g,a,b,offset,vertices,visibility){
 const values=visibility.subarray(offset,offset+vertices*2);
 if(a){
   const stride=new T.InterleavedBuffer(a.subarray(4*offset,4*offset+vertices*8),8);
   g.setAttribute('accessA',new T.InterleavedBufferAttribute(stride,4,0,true));
   g.setAttribute('accessB',new T.InterleavedBufferAttribute(stride,4,4,true));
 }else{
   const res=new Uint8Array(vertices*4);
   for(let i=0;i<vertices;i++)res.fill(Math.round(.74*values[i*2]+.26*values[i*2+1]),4*i,4*i+4);
   const packed=new T.BufferAttribute(res,4,true);
   g.setAttribute('accessA',packed);g.setAttribute('accessB',packed);
 }
}

// 128 angular samples by 28 points across the wheel width. For each
// wheel, each of three annuli has low, standard and raised suspension slices.
function alloyProbe(){
 const size=128, pixels=new Uint16Array(size*size)
 const soft=(offset,width)=>Math.exp(-((offset/width)**2))
 const radiance=(x,z,soft)=>{
 const strip=1.75*soft(z+.27*x-.34,.29)+7.6*soft(z+.31*x-.19,.073)+2.35*soft(z-.21*x+.45,.098)
 return .028+strip*soft(x,.64)+5.4*soft(x-.86,.32)*soft(z-.08*x-.195,.067)
}
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   pixels[j*size+i]=T.DataUtils.toHalfFloat(radiance((i+.5)/size*2-1,(j+.5)/size*2-1,soft))
 }
 const map=new T.DataTexture(pixels,size,size,T.RedFormat,T.HalfFloatType)
 map.name='Black alloy · linear HDR'
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 return map
}

function wheelAtlas12(raw){
 if(raw.length!==128*28*36*4)throw Error('Wrong wheel visibility atlas');
 const tex=new T.DataTexture(raw,128,28*36,T.RGBAFormat);
 tex.name='Wheel housing visibility · linear RGBA';
 tex.wrapS=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;
 tex.generateMipmaps=false;tex.needsUpdate=true;
 return tex;
}

export function finishSurface(m,uniforms){
 materialResponse(m,uniforms);
 const n=m.name,paint=m.isMeshPhysicalMaterial;
 if(n==='Seats'||n==='Cabin'||n==='Dash'){
   const bake=m.onBeforeCompile;
   m.customProgramCacheKey=()=> 'pharos-leather-r9-'+n;
   m.onBeforeCompile=s=>{
    bake(s);
    s.uniforms.cabTone=uniforms.cabTone;
    // Only the speaker grilles of the shared dashboard atlas belong to the doors.
    if(n==='Dash'){
     s.vertexShader='varying float doorY;\n'+s.vertexShader.replace('#include <project_vertex>', 'doorY=abs((modelMatrix*vec4(transformed,1.)).y);\n#include <project_vertex>');
     s.fragmentShader='varying float doorY;\n'+s.fragmentShader;
    }
    s.fragmentShader='uniform float cabTone;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     // The same leather atlas supplies stitching, highlights and AO in both trims.
     float leatherY=dot(diffuseColor.rgb,vec3(.23,.69,.08));
     float leatherMask=smoothstep(.06,.203,leatherY)${n==='Dash'?'*smoothstep(.58,.655,doorY)':''};
     vec3 blackLeather=vec3(.039,.044,.051)*pow(max(leatherY,.001),.75);
     diffuseColor.rgb=mix(diffuseColor.rgb,blackLeather,leatherMask*cabTone);
    `);
   };
   return;
 }
 if(n==='Trim'){
   // Contact pins share one atlas material with black trim. Separate with a
   // vertex mask so the trim outside the port stays untouched.
   const bake=m.onBeforeCompile;
   m.customProgramCacheKey=()=> 'pharos-r10-socket';
   m.onBeforeCompile=s=>{
    bake(s);
    s.vertexShader='attribute float pin10; varying float contact10; varying vec3 guardP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncontact10=pin10;guardP=position;');
    s.fragmentShader='varying vec3 guardP; varying float contact10;\n'+s.fragmentShader.replace('// Soft highlight shoulder',`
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
      // Soft highlight shoulder`);
   };
   return;
 }
 const glass=['Windshield','SideGlass','RearGlass','RoofGlass'].includes(n);
 const lamp=['RedCover','Tail_Lamp','Cover','Optic','LampShell','LampFin','GuideEdge','High_Beam','Head_Lamp'].includes(n);
 const wheel=['Rim','Insert','HubMark','Rotor','Tire1Mtl','Caliper'].includes(n);
 const badge=['Crest','Lettering'].includes(n);
 const moulding=['Liner','Diffuser','TailBed'].includes(n);
 if(!(n==='MirrorGlass'||glass||paint||lamp||wheel||badge||moulding))return;
 if(n==='Cover')m.userData.guide={value:new T.Vector2()};
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.customProgramCacheKey=()=>key.call(m)+'-r12-'+(badge?'silver21':paint?'base':n);
 m.onBeforeCompile=s=>{
  compile(s);
  if(!s.fragmentShader.includes('radianceAt('))throw Error('Missing reflection path '+n);
  if(glass||lamp||wheel||badge){
    s.vertexShader='varying vec3 opticP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nopticP=position;');
    s.fragmentShader='varying vec3 opticP;\n'+s.fragmentShader;
  }
  if(n==='SideGlass'){
   s.vertexShader='attribute float belt10; varying float reveal10;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nreveal10=belt10;');
   s.fragmentShader='varying float reveal10;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(reveal10<0.)discard;');
  }
  // The apron is rigid. Its top light is traced on the mesh itself. The moving
  // wheel shadow lookup steps across the body's silhouette when sampled here.
  if(n==='Diffuser')s.fragmentShader=s.fragmentShader.replace(/float roof=covered[\s\S]*?roof\*=1\.-smoothstep\(\.49,\.81,z\);/,'float roof=0.;');
  if(n==='Cover'){
   s.uniforms.guide=m.userData.guide;
   s.fragmentShader=`uniform vec2 guide;
   float traceGuide(vec3 p, vec3 ray,vec3 a,vec3 b){
     vec3 ortho=cross(a-p,ray);
     vec3 span=cross(b-a,ray);
     vec3 v=ortho+span*clamp(-dot(ortho,span)/max(1.e-8,dot(span,span)),0.,1.);
     return dot(v,v);
   }
   `+s.fragmentShader;
  }
  let code=`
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
  `;
  if(paint){
   s.fragmentShader='uniform vec4 zebra;uniform float stripeContrast;\n'+s.fragmentShader;
   code+=`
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
   `;
  }else if(n==='MirrorGlass'){
   code+=`
    vec3 mirror=radianceAt(parallaxR,.032+aa9).rgb;
    outgoingLight=(vec3(.003,.006,.009)+vec3(.59,.65,.69)*mirror/(1.+.44*dot(mirror,vec3(.24,.67,.09))))*studioEV;
   `;
  }else if(glass){
   code+=`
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
    float alpha=${n==='Windshield'?'pane10.z':n==='SideGlass'?'mix(.54,.913,privacyPane)*depth10.x':n==='RoofGlass'?'mix(.79,.973,privacyPane)*depth10.y':'mix(.63,.855,privacyPane)*depth10.z'};
    diffuseColor.a=clamp((alpha+(1.-alpha)*grazing)*paneDensity,.04,.999);
    // Alpha compositing changes transmission, not the energy of the specular lobe.
    vec3 reflected=film*strength*${n==='Windshield'?'.79':'1.'}/max(.27,diffuseColor.a);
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
    ${n==='SideGlass'?'':`
    float seam=.2255-.158*opticP.y*opticP.y;
    float joint=abs(opticP.x+.58);
    float border=${n==='Windshield'?'min(opticP.x-seam,1.247-.272*opticP.y*opticP.y-opticP.x)':n==='RoofGlass'?'min(seam-opticP.x,joint)':'joint'};
    float frit=1.-smoothstep(${n==='Windshield'?'.043,.074':'.022,.034'},border);
     ${n==='RearGlass'||n==='RoofGlass'?`float rail=1.-smoothstep(.115,.13,joint);
    frit=max(frit,rail);
    frit=max(frit,smoothstep(.507,.558,abs(opticP.y))); `:''}
    ${n==='Windshield'||n==='RoofGlass'?`float bandRail=.6173+.080*opticP.x+.039*opticP.x*opticP.x;
    frit=max(frit,smoothstep(bandRail-.046,bandRail-.025,abs(opticP.y)));`:''}
    diffuseColor.a=mix(diffuseColor.a,.999,frit);
    outgoingLight=mix(outgoingLight,.0017+outgoingLight*.977,frit);
    `}

   `;
  }else if(wheel){
   const glossDisc=n==='Rim'||n==='Insert';
   if(glossDisc)s.fragmentShader='uniform sampler2D discHDR;\n'+s.fragmentShader;
   s.vertexShader='varying vec2 archRadial;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec2 turn12=position.xz-vec2(position.x>0.?1.4808:-1.3914,.3361);
     archRadial=(mat3(modelMatrix)*vec3(turn12.x,0.,turn12.y)).xz;
   `);
   s.fragmentShader='uniform vec2 wheelResponse;uniform sampler2D wheelHousing;uniform float wheelAtlasEnabled;varying vec2 archRadial;\n'+s.fragmentShader;
   code+=`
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
    float ringW=${n==='Tire1Mtl'?'1.':n==='Caliper'||n==='Rotor'||n==='HubMark'?'2.':'0.'};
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
    float recessedW=${n==='Tire1Mtl'?'deepW':n==='Rim'?'max(sleeveW,.54*(1.-smoothstep(.829,.878,yW)))':n==='Rotor'||n==='Caliper'?'1.':n==='Insert'?'1.-outerW':'0.'};
    float shelteredW=clamp(max(recessedW,inboardW),0.,1.);
    float shadeW=.36+.64*diffuseAO;
    float tiltW=.5+.5*N.z;
    float evW=studioEV*(1.+worldKey*.27);
    float edge=pow(1.-nv,3.2);
    float widthW=${n==='Rim'?'.069+.048*silverStyle':n==='HubMark'?'.155':n==='Rotor'?'.412':n==='Tire1Mtl'?'.238':n==='Insert'?'.213':'.29'};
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
    float blurW=${n==='Tire1Mtl'?'.215':n==='Rim'?'.335':'.105'};
    vec3 spec=radianceBlend(parallaxR,min(.96,${glossDisc?'mix(max(.208,widthW),widthW,silverStyle)':'widthW'}+blurW*maskW+aa9),worldKey).rgb;
    float spread=dot(spec,vec3(.24,.68,.08));
    vec3 steel=spec/(1.+.33*spread);
    ${glossDisc?`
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
    }`:''}
    ${n==='Tire1Mtl'?`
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
    `:n==='Caliper'?`
     vec3 enamel=vec3(.74,.006,.009)*(.42+.44*tiltW+.22*spread);
     float shankW=smoothstep(.125,.14,radius)*(1.-smoothstep(.171,.19,radius));
     float boltW=1.-smoothstep(.0051,.0065,length(abs(uvW)-vec2(.1418,.065)));
     enamel*=.51+.48*shankW;
     enamel=mix(enamel,vec3(.037,.032,.03)+steel*.16,boltW);
     outgoingLight=(enamel*diffuseW+steel*(.034+.27*edge)*glossW)*evW*(.45+.55*diffuseAO)*mix(1.,.76,maskW);
    `:n==='Rotor'?`
     float sweep=abs(dot(radial,normalize(V.xz+vec2(.00001))));
     float grooves=.90+.10*cos(radius*3520.)*(1.-smoothstep(.0005,.0017,fwidth(radius)));
     float brake=smoothstep(.107,.111,radius);
     outgoingLight=(vec3(.008,.008,.009)*diffuseW+steel*.021*glossW)*(.54+.76*sweep)*mix(.29,1.,brake)*grooves*evW*(.56+.44*diffuseAO);
    `:n==='Insert'?`
     outgoingLight=(vec3(.003,.0036,.0046)*diffuseW+steel*(.023+.18*edge+.055*silverStyle)*glossW)*shadeW*evW;
     vec3 enamelDisc=vec3(.003,.0036,.0046)*diffuseW+discSpec*(.024+.05*edge)*glossW;
     outgoingLight=mix(outgoingLight,enamelDisc*shadeW*evW,discWeight*.83);
    `:n==='HubMark'?`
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
    ${n!=='Rim'&&n!=='Tire1Mtl'?'outgoingLight=mix(outgoingLight,vec3(.0038,.004,.0045)*evW*(.61+.39*diffuseW),backW);':''}

   `;
  }else if(n==='Liner'){
   code+=`
     // A rough felt lining gets broad sky bounce. No polished clearcoat in the wheel well.
     vec3 bounce=radianceAt(N,.91).rgb;
     float sideLight=.5+.5*N.z;
     float air=.14+.69*diffuseAO+.17*overhead;
     vec3 felt=vec3(.0078,.0087,.0102)*(.48+.43*sideLight)+bounce*.0035;
     outgoingLight=(felt+vec3(.0018)*fresnel)*air*studioEV;
   `;
  }else if(n==='Diffuser'||n==='TailBed'){
   code+=`
     // Satin injection moulding and the smooth black bezel behind a separate smoke lens.
     vec3 bank=radianceAt(parallaxR,${n==='TailBed'?'.255':'.424'}).rgb;
     bank/=1.+.31*dot(bank,vec3(.23,.68,.09));
     float turnUp=.5+.5*N.z;
     float air=.22+.57*diffuseAO+.21*overhead;
     ${n==='TailBed'?`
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
   `;
  }else if(n==='RedCover'||n==='Tail_Lamp'){
   code+=`
     vec3 h=radianceAt(parallaxR,${n==='RedCover'?'lens10.z+aa9':'.246'}).rgb;
     float lum=dot(h,vec3(.21,.72,.07));
     vec3 clean=h/(1.+.28*lum);
     float stepEdge=pow(1.-nv,2.7);
     float line=opticP.z*1160.+abs(opticP.y)*54.;
     float grooves=cos(line)*(1.-smoothstep(1.4,3.1,fwidth(line)));
     ${n==='RedCover'?`
      float grazing=.012+.21*stepEdge;
      vec3 coat=h/(1.+.133*lum)*(.051+.147*stepEdge)*lens10.y;
      vec3 resin=vec3(.125,.0029,.0061)*(.28+.54*(.5+.5*N.z)+.042*grooves);
      diffuseColor.a=clamp((.211+grazing+.019*lum)*lens10.w,.08,.68);
      outgoingLight=(resin+coat/max(.22,diffuseColor.a))*studioEV;
     `:`
      vec3 prism=vec3(.244,.002,.005)*(.52+.42*(.5+.5*N.z)+.069*grooves);
      outgoingLight=(prism+clean*(.019+.15*stepEdge))*studioEV+totalEmissiveRadiance*vec3(2.73,.64,.55)*(1.+.106*grooves);
     `}
   `;
  }else if(badge){
   code+="// R13. Shared brushed silver, measured in the face of each stamped mark.\n    // The hood T is 80 mm wide, the two trunk rows 397 and 161 mm. Orient\n    // the reflection card into each local frame before the common polish.\n    vec3 cardRay=parallaxR;\n    vec2 face=vec2(opticP.y/.04,(opticP.x-1.096)/.04);\n    float plateHeight=.89;\n    bool rear=opticP.x<0.;\n    if(rear){\n       // The compact body uses the original GLB frame. The parts-ready\n       // geometry in the inspector is relative to the R13 trunk hinge\n       // (-1.668, 0, 1.121). Restore its stamped Z before fitting the face.\n       // Neither mount changes Y, so spacing identifies the row even open.\n       float stampZ=opticP.z+(opticP.z<0.?1.121:0.);\n       bool lower=opticP.y<-.266;\n       float u=lower?(opticP.y+.41228)/.0807:(opticP.y+.00104)/.19832;\n       float v=lower?(stampZ-.6942+.0012*u)/.0046:(stampZ-.90551)/.00903;\n       // The decklid is bowed laterally. The lower letters also wrap\n       // around the corner. Separate the fitted carrier from the little\n       // bevels, which should keep their own glints and dark edges.\n       vec2 yz=lower?vec2(.586*opticP.y,.169):vec2(.628*opticP.y,.259+.038*u*u);\n       plateHeight=yz.y;\n       vec3 plate=vec3(-sqrt(max(.01,1.-dot(yz,yz))),yz);\n       vec3 onAxis=reflect(vec3(1.,0.,0.),plate);\n       vec3 delta=R-onAxis;\n       float bevel=1.-smoothstep(.51,.956,dot(N,plate));\n       cardRay=vec3(-.16+.46*delta.z,.108-.139*delta.y,.998+.070*delta.z);\n       cardRay=mix(cardRay,vec3(-parallaxR.x,-parallaxR.y,parallaxR.z),bevel);\n       face=vec2(-.355*u+.265*v,27.475+.73*v);\n    }\n    vec3 curve=vec3(.065*face.y,.155*face.x,-.032*face.y);\n    vec3 polished=normalize(cardRay+curve);\n    vec3 probeRay=rear?normalize(parallaxR+vec3(0.,-curve.y,-.032*(face.y-27.475))):polished;\n    vec3 faceEnv=radianceAt(probeRay,.208).rgb;\n    vec3 ingot=faceEnv*faceEnv/(.78+faceEnv);\n    float edge=pow(1.-nv,3.);\n    vec3 alloy=vec3(.008,.009,.013)+vec3(.72,.76,.83)*ingot*(.415+.42*edge);\n    alloy+=vec3(.012,.015,.02)*(.5+.5*N.z);\n    alloy+=vec3(.26,.29,.34)*pow(max(0.,N.z),3.)*.27;\n    alloy+=vec3(.02,.023,.028);\n    float crown=dot(polished,normalize(vec3(.25,.82,.516)));\n    float glint=exp(-pow(abs((crown-.427)*10.4),2.));\n    // A vertical mounting sees a narrower slice of the sky. Let the\n    // reflected radiance colour the key, without painting a white decal.\n    float grazing=1.-smoothstep(.13,.86,plateHeight);\n    float daylight=dot(faceEnv,vec3(.21,.72,.07));\n    glint*=mix(1.,(.44+.46*smoothstep(.018,.74,daylight))*(1.-.65*(sceneKind==6.?lakeWeather.y:0.)),grazing);\n    alloy=alloy*.49+vec3(1.33,1.42,1.58)*glint;\n    outgoingLight=alloy*studioEV;\n";
  }else if(lamp){
   if(n==='Cover'||n==='Optic')code+=`
    // Fresnel, PMREM and directional HDR follow the same camera ray as glazing.
    vec3 h=radianceAt(parallaxR,lens10.z+${n==='Cover'?'0.':'.094'}+aa9).rgb;
    float intensity=dot(h,vec3(.255,.67,.075));
    vec3 clearFilm=h/(1.+.133*intensity);
    float stretch=pow(1.-nv,2.);
    float spec10=(.086+.172*stretch)*lens10.x*${n==='Cover'?'1.':'.275'};
    diffuseColor.a=clamp((diffuseColor.a*(.93+stretch)+.028*intensity)*lens10.w,.075,.68);
    vec3 hue=mix(vec3(.80,.93,1.06),vec3(1.,.98,1.),nv);
    outgoingLight=(vec3(.004,.008,.016)+hue*clearFilm*spec10/max(.218,diffuseColor.a))*studioEV;
    ${n==='Cover'?`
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
    }`:''}
   `;
   else if(n==='Head_Lamp'||n==='High_Beam')code+=`
    vec3 h=radianceAt(parallaxR,.18).rgb;
    vec2 p=vec2(abs(opticP.y),opticP.z);
    // Separate projector cells and their dark baffles beneath the cover.
    float along=${n==='Head_Lamp'?'(p.x-.766)*23.5':'(p.x-.623)*20.8'};
    float v=(p.y-${n==='Head_Lamp'?'.663':'.652'}-(p.x-${n==='Head_Lamp'?'.766':'.623'})*.16)/.022;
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
   `;
   else code+=`
    vec3 h=radianceAt(parallaxR,.23).rgb;
    outgoingLight=(vec3(.003,.004,.008)+h*${n==='LampShell'?'.0025':n==='GuideEdge'?'.013':'.011'}+fresnel*h*.008)*studioEV;
   `;
  }
  if(paint||glass){
     s.fragmentShader="// Water lives in the vehicle frame. An offset seed on every cell keeps the\n// fine beads still as the eye passes. The larger beads move down the panes.\nuniform vec2 rainFilm;\nvec3 beadKey(vec2 q){\n  vec3 a=fract(q.xyx*vec3(.1031,.1030,.0973));\n  a+=dot(a,a.yzx+33.33);\n  return fract((a.xxy+a.yzz)*a.zyx);\n}\nvec4 beadAt(vec2 p,float size,float px,float seed,float t,float splash){\n  vec2 local=p/size;\n  vec2 cell=floor(local);\n  vec3 key=beadKey(cell+seed);\n  // Thin out individual drops inside drier patches. Coarser bands run\n  // downhill with the local pane, independent of the view direction.\n  vec2 group=cell*size*vec2(7.7,4.3);\n  vec3 wet=beadKey(floor(group)+seed*.57);\n  float keep=smoothstep(.035,.40,fract(key.x*6.7+key.y*14.)+.52*(wet.z-.5));\n  vec2 v=fract(local)-.5-(key.xy-.5)*.593;\n  float life=fract(t*(.54+.83*key.y)+key.x*1.7+key.z*.35);\n  float on=1.-splash*(1.-smoothstep(.012,.066,life)+smoothstep(.61,1.,life));\n  float r=(.041+.144*key.z*key.z)*(.61+.39*on)*(.71+.33*wet.z);\n  float aa=clamp(px/size*.58,.005,.295);\n  v.y*=1.-.127*key.y;\n  float d=length(v);\n  float m=(1.-smoothstep(max(.0,r-aa),r+aa,d))*min(1.,r/(aa+.001))*on;\n  return vec4(v/max(d,r),m*keep,key.y);\n}\nvec4 glassRun(vec2 p,float px,float t){\n  float col=floor(p.x*10.3);\n  vec3 q=beadKey(vec2(col,2.476));\n  float drift=.087*sin(p.y*18.+q.y*117.)+.067*sin(p.y*62.+q.z*52.);\n  float x=fract(p.x*10.3)-.5-(q.x-.5)*.7-.19*drift;\n  float clock=t*(.32+.69*q.z)+q.y*17.;\n  float head=p.y+.226*clock+.028*sin(5.72*clock)+.023*sin(3.11*clock);\n  float y=(fract(head*2.37)-.305)*4.35;\n  float r=.028+.033*q.y;\n  float soft=clamp(px*7.5,.003,.11);\n  float d=length(vec2(x,y*.68));\n  float ball=(1.-smoothstep(max(.0,r-soft),r+soft,d))*min(1.,r/(soft+.003));\n  float tail=(1.-smoothstep(.001,.017+.53*soft,abs(x)))*smoothstep(.0,.097,y)*(1.-smoothstep(.072,1.46+.56*q.z,y));\n  return vec4(vec2(x,y*.67)/max(d,r),(.72*tail+ball)*smoothstep(.19,.62,q.z),q.x);\n}\nvec3 wetFinish(vec3 color,vec3 view,vec3 north,vec3 point,vec2 st,float pane,float vertical,float light,float t){\n   vec2 stepSize=fwidth(st);\n   float px=max(.00021,.5*(stepSize.x+stepSize.y));\n   float face=abs(dot(north,view));\n   float top=smoothstep(.25,.92,north.z);\n   float openSky=smoothstep(-.23,.36,north.z+.24);\n   float see=rainFilm.x*openSky*smoothstep(.09,.53,face)*(1.-smoothstep(.0022,.0107,px));\n   float settled=smoothstep(.08,.7,point.z);\n   see*=mix((.66-.29*smoothstep(.002,.007,px))*(.73+.27*settled+.16*top),1.,pane);\n   if(see<.006)return color;\n   vec2 wind=.0039*sin(st.yx*vec2(36.1,43.7)+st.xy*vec2(13.4,8.3));\n   vec4 bead=beadAt(st+wind,.034+pane*.009,px,21.53,t,.21+top*.76);\n   vec4 fine=beadAt(mat2(.79,.613,-.613,.79)*st,.0153,px,3.89,t,.17);\n   fine.z*=.88*(1.-smoothstep(.0021,.0056,px));\n   if(fine.z>bead.z)bead=fine;\n   if(pane>.5&&vertical>.5){\n      vec4 track=glassRun(st,px,t);\n      if(track.z>bead.z)bead=track;\n   }\n   // Shaded upper rim, bright lower caustic and small sky return. The\n   // highlights change with the eye but do not move across the paint.\n   vec2 dir=vec2(sin(dot(view.xy,vec2(1.62,1.29))+.72)*.56,.86);\n   vec2 spark=bead.xy-.57*dir;\n   float sparkle=exp2(-23.*dot(spark,spark));\n   float rim=dot(bead.xy,bead.xy);\n   float meniscus=smoothstep(.37,1.01,rim);\n   float kick=smoothstep(.31,.91,-dot(dir,bead.xy));\n   float spec=(.012+sparkle*.68+kick*(.036+.063*meniscus)+.016*meniscus)*\n              (.65+.65*bead.w)*(.37+.63*light)*(.77+.35*pane);\n   vec3 tint=mix(vec3(.79,.875,1.),vec3(1.,.723,.44),smoothstep(-.31,.87,dot(view.xy,vec2(-.76,.55)))*.41);\n   vec3 drop=color*(.57+.21*rim+.56*kick)+spec*tint;\n   return mix(color,drop,clamp(see*bead.z*.92,0.,1.));\n}\n// The long facade, the return wall and the live person have individual\n// projection planes. Reproject the actual reflected ray through their\n// orthographic depth, in vehicle space. Beyond the atlas, retain the IBL.\nuniform sampler2D sightColor,sightDepth;\nuniform vec4 sightOrigin[3],sightFrame[3],sightWeight;\n\nvec4 nearReturn(vec3 p,vec3 ray,float aa,vec4 o,vec4 f,vec4 tile,float actor,float pane,float mixIn,out float hitAt){\n    hitAt=1e4;\n    float forward=dot(ray.xy,f.xy);\n    if(forward<.065||mixIn<.0001)return vec4(0.);\n    vec3 q=p-o.xyz;\n    float along=-dot(q.xy,f.xy);\n    if(along<-.03)return vec4(0.);\n    float dist=along/forward;\n    vec2 crossAxis=vec2(f.y,-f.x);\n    vec2 speed=vec2(dot(ray.xy,crossAxis),ray.z)*f.zw;\n    vec2 foot=vec2(dot(q.xy,crossAxis),q.z)*f.zw;\n    vec2 uv=.5+foot+dist*speed;\n    if(any(greaterThan(abs(uv-.5),vec2(.496))))return vec4(0.);\n    // Nearest-depth correction only where the estimate actually strikes\n    // the object. Cap the lateral shift at grazing incidence.\n    float d=textureLod(sightDepth,tile.xy+tile.zw*uv,0.).r;\n    float bias=(d*2.-1.)*o.w;\n    float amp=step(.0001,1.-d)*smoothstep(.067,.35,forward);\n    vec2 warp=speed*clamp(bias/forward,-.71,1.14);\n    // The moving tile is already aimed along the reflected sightline.\n    // Limit the residual correction to a few texels so a hand or an\n    // umbrella edge cannot open a hole over the face behind it.\n    float width=mix(.066,.018,actor);\n    warp*=mix(1.,.24,actor);\n    warp*=width*inversesqrt(width*width+dot(warp,warp));\n    float pixels=float(textureSize(sightColor,0).y)*.5;\n    float spread=mix(.016,.0072,pane)+min(.076,aa)*.86;\n    float blur=clamp(log2(max(1.,dist*spread*pixels*f.w)),.93*actor,mix(3.7,4.1,actor));\n    // Keep the entire trilinear footprint on its own tile. The inactive\n    // actor tile can still hold pixels from another stop. In particular\n    // on the 256px atlas a fixed base-level inset lets those pixels leak.\n    vec2 margin=.51*exp2(ceil(blur))/(2.*pixels*tile.zw);\n    vec2 resolved=clamp(uv+warp*amp,margin,1.-margin);\n    vec4 hit=textureLod(sightColor,tile.xy+tile.zw*resolved,blur);\n    // At disocclusions the frontal layer is more reliable than an\n    // unrelated texel. Alpha is coverage, not additive light.\n    if(amp>.0&&hit.a<.86){\n       vec4 edge=textureLod(sightColor,tile.xy+tile.zw*clamp(uv,margin,1.-margin),blur);\n       hit=mix(hit,edge,(.73+.21*actor)*(1.-hit.a));\n    }\n    vec3 surface=hit.rgb/max(.015,hit.a);\n    float limit=smoothstep(.071,.268,forward)*(1.-smoothstep(.437,.498,max(abs(uv.x-.5),abs(uv.y-.5))));\n    float opacity=hit.a*mixIn*limit*smoothstep(.01,.19,dist);\n    hitAt=dist+amp*clamp(bias/forward,-.9*dist,12.);\n    vec3 incident=pow(max(vec3(0.),surface),vec3(2.12))*mix(1.81,2.18,actor);\n    return vec4(incident,opacity);\n}\nvec3 roadsideReturn(vec3 base,vec3 p,vec3 r,float aa,float pane,out float cover){\n   cover=0.;\n   if(sightWeight.w<.5)return base;\n   float nearD,sideD,endD;\n   vec4 a=nearReturn(p,r,aa,sightOrigin[0],sightFrame[0],vec4(0.,0.,.5,.5),1.,pane,sightWeight.x,nearD);\n   vec4 b=nearReturn(p,r,aa,sightOrigin[1],sightFrame[1],vec4(0.,.5,1.,.5),0.,pane,sightWeight.y,sideD);\n   vec4 c=nearReturn(p,r,aa,sightOrigin[2],sightFrame[2],vec4(.5,0.,.5,.5),0.,pane,sightWeight.z,endD);\n   // The end and the long wall meet in projected depth. The farther\n   // tile remains visible through holes and out-of-focus coverage.\n   float sideFirst=smoothstep(-.22,.22,endD-sideD);\n   float side=b.a*(1.-c.a*(1.-sideFirst));\n   float end=c.a*(1.-b.a*sideFirst);\n   float loss=(side+end)*(.84+.115*pane);\n   vec3 wall=b.rgb*side+c.rgb*end;\n   vec3 film=base*(1.-loss)+wall*(.84+.115*pane);\n   a.a*=1.-b.a*smoothstep(.02,.09,nearD-sideD);\n   a.a*=1.-c.a*smoothstep(.02,.09,nearD-endD);\n   cover=max(loss*.64,a.a);\n   film=mix(film,a.rgb,a.a*(.925+.065*pane));\n   if(sightWeight.w>1.5)return 5.*vec3(a.a,b.a,c.a);\n   return film;\n}\n"+s.fragmentShader;
     const glaze=glass&&n!=='RoofGlass';
     const st=n==='SideGlass'?'vec2(vVehicle.x,vVehicle.z)':n==='Windshield'?'vec2(vVehicle.y,.47*vVehicle.z-.887*vVehicle.x)':n==='RearGlass'?'vec2(vVehicle.y,.486*vVehicle.z+.874*vVehicle.x)':n==='RoofGlass'?'vVehicle.xy':'(abs(N.z)>.53?vVehicle.xy:abs(N.y)>.63?vVehicle.xz:vVehicle.yz)';
     code+='\nif(sceneKind==6.&&rainFilm.x>.001)outgoingLight=wetFinish(outgoingLight,V,N,vVehicle,'+st+','+(glass?'1.':'0.')+','+(glaze?'1.':'0.')+',1.-lakeWeather.y,rainFilm.y);\n';
   }
   const rolloff=`
    vec3 excess=max(outgoingLight-.56,vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.56))+.44*(1.-exp(-excess/.51));
  `;
  s.fragmentShader='uniform vec4 finish10,pane10,lens10;uniform vec3 depth10,tint10;uniform float env10,studioEV,paneDensity,privacyPane;\n'+s.fragmentShader
   .replace(/\/\/ Soft highlight shoulder[\s\S]*?#include <opaque_fragment>/,code+(paint?'if(zebra.x<.5){'+rolloff+'}':rolloff)+'\n#include <opaque_fragment>');
 };
}

function finishInlet(m,uniforms,tone,status){
 shade(m,uniforms);
 const ibl=m.onBeforeCompile;
 m.customProgramCacheKey=()=> 'pharos-car-inlet-r11';
 m.onBeforeCompile=program=>{
  ibl(program);
  program.uniforms.portFinish=tone;
  program.uniforms.portState=status;
  program.vertexShader='attribute vec2 inletFinish;varying vec2 pFinish;varying vec3 pLocal;\n'+program.vertexShader.replaceAll('bakedAccess','inletAccess').replace('#include <begin_vertex>','#include <begin_vertex>\npFinish=inletFinish;pLocal=position;');
  program.fragmentShader='varying vec2 pFinish;varying vec3 pLocal;uniform vec4 portFinish;uniform vec2 portState;uniform float studioEV;\n'+program.fragmentShader.replace('// Soft highlight shoulder',`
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
    // Soft highlight shoulder`);
 };
}
