import * as T from './vendor.mjs';

// Z-up photographic cyclorama. Radiance is linear and deliberately exceeds
// display white. The cards exist only in the HDR probe, never in the viewport.
function cyclorama(){
 const scene=new T.Scene();
 const room=new T.Mesh(new T.SphereGeometry(32,32,24),new T.ShaderMaterial({
   side:T.BackSide, toneMapped:false,
   vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 d;
     float panel(vec2 p,vec2 wh,float feather){
       vec2 edge=abs(p)-wh;
       return 1.-smoothstep(-feather,feather,max(edge.x,edge.y));
     }
     float boxLight(vec3 d,vec3 front,vec2 wh,float softness){
       front=normalize(front);
       vec3 across=normalize(cross(front,vec3(0,0,1)));
       vec3 up=cross(across,front);
       float h=dot(d,front);
       return step(.001,h)*panel(vec2(dot(d,across),dot(d,up))/max(.001,h),wh,softness);
     }
     void main(){
       vec3 v=normalize(d);
       float h=v.z;
       vec3 pearl=vec3(.94,.977,1.),blue=vec3(.59,.78,1.);
       vec3 radiance=mix(vec3(.032,.043,.067),vec3(.39,.46,.57),smoothstep(.04,.88,h));
       // A broad gradient from the white cyc falls to a black flag at the belt line.
       radiance+=pearl*.37*smoothstep(.16,.86,-h);
       radiance+=blue*.26*exp(-abs(h+.13)*15.);
       radiance+=pearl*1.45*exp(-abs(h-.19)*6.)*smoothstep(-.97,.44,v.y);
       radiance*=1.-.84*smoothstep(.01,.045,h)*(1.-smoothstep(.09,.13,h));
       // Asymmetric soft boxes with a narrow edge strip for the shoulder crease.
       radiance+=pearl*3.1*boxLight(v,vec3(.1,.84,.64),vec2(2.08,.18),.19);
       radiance+=pearl*3.9*boxLight(v,vec3(.11,.96,.40),vec2(1.96,.027),.024);
       radiance+=blue*5.7*boxLight(v,vec3(-.07,-.88,.45),vec2(2.75,.108),.039);
       radiance+=pearl*2.4*boxLight(v,vec3(.13,-.2,1.),vec2(.96,.37),.23);
       radiance+=blue*1.65*boxLight(v,vec3(1.,-.64,.16),vec2(.21,.76),.15);
       radiance+=pearl*4.2*boxLight(v,vec3(-1.,.1,.23),vec2(.12,.57),.045);
       radiance+=pearl*5.3*boxLight(v,vec3(.68,-.85,.35),vec2(.028,.72),.02);
       gl_FragColor=vec4(radiance,1.);
     }`
 }));
 scene.add(room);return scene;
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
 vec4 radianceAt(vec3 r,float roughness){
   vec4 c=vec4(0.);
   if(blendHDR<1.)c=textureCubeUV(envMap,r,roughness);
   if(blendHDR>0.){
     vec3 dir=r;
     // Follow motion across a repeating LED gantry or city facade.
     if(sceneKind==1.||sceneKind==2.||sceneKind==4.){
       float period=sceneKind==2.?8.:78.;
       float wall=sceneKind==2.?6.5:16.;
       float dist=wall/max(.33,length(dir.yz));
       vec3 hit=dir*dist+vVehicle-vec3(0.,0.,.95);
       float offset=fract(travel/period);
       vec3 a=normalize(hit+vec3(period*offset,0,0));
       vec3 b=normalize(hit+vec3(period*(offset-1.),0,0));
       vec4 nearColor=textureCubeUV(roadHDR,a,roughness);
       vec4 farColor=textureCubeUV(roadHDR,b,roughness);
       c=mix(c,mix(nearColor,farColor,smoothstep(.04,.96,offset)),blendHDR);
     }else c=mix(c,textureCubeUV(roadHDR,dir,roughness),blendHDR);
   }
   // Upper-hemisphere radiance cannot shine through the sheet metal.
   float fromAbove=smoothstep(-.04,.44,r.z);
   c.rgb*=mix(1.,overhead,fromAbove);
   return c;
 }
`;
function shade(material,uniforms){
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
   program.fragmentShader=occlusion+program.fragmentShader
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
 material.customProgramCacheKey=()=> 'pharos-hdr-visibility-1';
 material.needsUpdate=true;
}
export function lightVehicle(renderer,scene,model,bytes){
 const count=136023;
 if(bytes.length!==count*2+1024*512)throw Error('Unexpected occlusion data');
 const height=new T.DataTexture(bytes.subarray(count*2),1024,512,T.RedFormat);
 height.minFilter=height.magFilter=T.LinearFilter;height.needsUpdate=true;
 const pmrem=new T.PMREMGenerator(renderer);
 const room=cyclorama();
 const studio=pmrem.fromScene(room,0,.1,60,{size:256});
 studio.texture.name='Studio HDR';
 room.children[0].geometry.dispose();room.children[0].material.dispose();
 scene.environment=studio.texture;scene.environmentIntensity=.88;
 const uniforms={bodyHeight:{value:height},roadHDR:{value:studio.texture},
   blendHDR:{value:0},sceneKind:{value:0},travel:{value:0},rideDelta:{value:0}};
 let cursor=0;
 const mats=new Set();
 model.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,end=cursor+2*g.attributes.position.count;
   g.setAttribute('bakedAccess',new T.BufferAttribute(bytes.subarray(cursor,end),2,true));
   cursor=end;
   for(const m of [o.material].flat())if(!mats.has(m)&&m.isMeshStandardMaterial){
     mats.add(m);shade(m,uniforms);
   }
 });
 if(cursor!==count*2)throw Error('Visibility bake needs the original mesh order');
 const probes=new Map(),names=['Dawn HDR','City HDR','Tunnel HDR','Coast HDR','Night HDR','Charging HDR'];
 const origin=new T.Vector3(0,0,.95);
 return {
   ride:z=>uniforms.rideDelta.value=z,
   reset:()=>{uniforms.blendHDR.value=0},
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
     vertices:cursor/2,ride:uniforms.rideDelta.value,probes:probes.size,halfFloat:studio.texture.type===T.HalfFloatType})
 };
}
