import * as T from './vendor.mjs';
import {createFilm} from './film.mjs?v=orbit1';
import { GLTFLoader } from './vendor.mjs';
import { MeshoptDecoder } from './vendor.mjs';
import { director,initial,setCamera,eye,wheelKeys,clamp } from './director.mjs';
const V=T.Vector3,box=o=>new T.Box3().setFromObject(o,true),center=o=>box(o).getCenter(new V());
function studio(){
  const w=512,h=256,data=new Float32Array(w*h*4);
  const smooth=(x,c,s)=>Math.exp(-Math.pow((x-c)/s,4));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=(x/w-.5)*Math.PI*2,t=y/h;
    let l=.21+.31*smooth(t,.29,.17)+1.03*smooth(t,.83,.22);
    l+=3.6*smooth(t,.68,.062)*(smooth(a,-1.1,1.05)+smooth(a,1.54,1.07));
    l+=2.8*smooth(t,.57,.014)*(.15+smooth(a,.2,1.1)+smooth(a,-2.5,.52));
    l+=2.3*smooth(t,.79,.02)*smooth(a,-1.22,1.6)+4.1*smooth(a,2.6,.095)*smooth(t,.66,.16);
    l+=2.0*smooth(t,.536,.095)*smooth(a,-1.84,.065);
    data.set([l*.92,l*.968,l*1.05,1],4*(x+y*w));
  }
  const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
  tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;return tex;
}
function groundShadow(scene,x,y,w,h,alpha,shape=2){
  const size=128,c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),image=g.createImageData(size,size);
  for(let i=0;i<size*size;i++){
    const u=(i%size-64)/64,v=(Math.floor(i/size)-64)/64;
    const fade=clamp((.99-Math.max(Math.abs(u),Math.abs(v)))*5,0,1);
    image.data.set([12,24,42,255*alpha*fade*Math.exp(-3.8*(Math.abs(u)**shape+Math.abs(v)**shape))],i*4);
  }
  g.putImageData(image,0,0);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
  mesh.position.set(x,y,.001);scene.add(mesh);return mesh;
}
export async function initScene(el,data,onProgress){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.05,80);
  scene.environment=studio();scene.environmentIntensity=.79;
  const light=(x,y,z,p,c)=>{
    const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
  };
  light(3,4,8,1.12,0xfffaff);light(-3,-6,4,1.3,0xcddfff);light(6,-3,2,.41,0xeafaff);
  scene.add(new T.HemisphereLight(0xf3f8ff,0x7e8a9f,.42));
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model=(await loader.loadAsync(data)).scene;
  scene.add(model);const bounds=box(model),mid=bounds.getCenter(new V());
  model.position.set(-mid.x,-mid.y,-bounds.min.z);model.updateMatrixWorld(true);
  const paint=new T.MeshPhysicalMaterial({color:0x517ab2,metalness:.69,roughness:.245,clearcoat:.57,clearcoatRoughness:.22,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const glass=new T.MeshStandardMaterial({color:0x1d2d3c,metalness:.79,roughness:.165,envMapIntensity:.5});
  const lamps={},wheels={},carBox=box(model),body=model.getObjectByName('body'),rest=body.position.z,arch=[];
  // The original glass primitive includes both headlights and passenger windows.
  // Split the forward triangles so the lamp emission is visible through its lens.
  const lens=glass.clone();lens.transparent=true;lens.opacity=.29;lens.depthWrite=false;
  model.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material,n=m.name;
    if(n==='Paint_Color')o.material=paint;
    else if(n==='Geodoorr2sub31Mtl'){
      const geo=o.geometry,ids=geo.index.array,base=[],cover=[];
      for(let j=0;j<ids.length;j+=3){
        const p=new V().fromBufferAttribute(geo.attributes.position,ids[j]).applyMatrix4(o.matrixWorld);
        (p.x>1.45?cover:base).push(ids[j],ids[j+1],ids[j+2]);
      }
      geo.setIndex(base.concat(cover));geo.clearGroups();
      geo.addGroup(0,base.length,0);geo.addGroup(base.length,cover.length,1);o.material=[glass,lens];
    }
    else if(m.transparent)o.material=glass;
    else if(n==='Tire1Mtl'){m.color.setScalar(.175);m.roughness=.88;m.metalness=0}
    else if(n==='Georimblurlfsub021Mtl'){m.color.setScalar(.54);m.roughness=.26;m.metalness=.86}
    else if(/cockpit|intsub|Georimblurlfsub01|Geohoodsub00021|Geodoorl2sub11/i.test(n)){
      m.map=null;m.color.setScalar(.017);m.roughness=.36;m.metalness=.25;m.emissive.set(0);
    }
    if(n==='Head_Lamp'||n==='Tail_Lamp'){lamps[n]=m;m.emissive.set(n==='Head_Lamp'?0xedfaff:0xff1607);m.metalness=.1;m.roughness=.2}
  });
  for(const id of wheelKeys){
    const group=model.getObjectByName('wheel_'+id),rubber=group.children.find(o=>o.material?.name==='Tire1Mtl');
    const v=wheels[id]=center(rubber);
    const rad=box(rubber).getSize(new V()).x/2;
    for(const m of group.children){
      const b=box(m);
      if(b.max.z>v.z+rad+.022||b.min.x<v.x-rad-.03||b.max.x>v.x+rad+.03)
        arch.push({m,z:m.position.z,scale:group.scale.z});
    }
    groundShadow(scene,v.x,v.y,.98,.52,.91);
    groundShadow(scene,v.x,v.y,.49,.42,.96,3);
  }
  groundShadow(scene,-.12,-.21,8.22,3.76,.32);
  const contact=groundShadow(scene,0,0,6.25,2.72,.70,4);
  groundShadow(scene,0,0,5.07,2.07,.72,5);
  // Metre-scale floor markings continue under the glass. The camera can see the same
  // ground from every angle, including the portion to the left of the control panel.
  const floor=new T.Mesh(new T.PlaneGeometry(95,95),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{hue:{value:new T.Color(0xf9fdff)},strength:{value:1}},
    vertexShader:`varying vec2 xy;
    void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;uniform vec3 hue;uniform float strength;
    float line(float d,float w){float a=fwidth(d);return 1.-smoothstep(w,w+max(.002,a),abs(d));}
    void main(){
      float r=length(xy*vec2(.76,1.));
      float ring=.38*line(r-2.66,.009)+.22*line(r-2.77,.005)+.12*line(r-4.1,.015);
      float wash=.16*(1.-smoothstep(1.2,3.95,r));
      gl_FragColor=vec4(hue,strength*(ring+wash));
      #include <colorspace_fragment>
    }`
  }));
  floor.renderOrder=-10;scene.add(floor);
  const ctrl=director(carBox,wheels);
  let current={...initial},dest='drive',trip=null,from=0,dirty=true,first=true,zoomed=false;
  let savedStyle={},height=0,startHeight=0,toHeight=0,changeTime=0,lastPath;
  el.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','可拖动的三维车辆');
  const stats={minDistance:Infinity,frames:0,interrupted:0};
  function style(s){
    if(s.mm!==savedStyle.mm){startHeight=height;toHeight=s.mm/1000;changeTime=performance.now()}
    paint.color.set(s.paint);
    lamps.Head_Lamp.emissiveIntensity=s.front?3:0;
    lamps.Head_Lamp.color.setScalar(s.front?.65:.016);
    lamps.Tail_Lamp.emissiveIntensity=s.rear?.94:.09;
    savedStyle={...s};dirty=true;
  }
  const menus=document.getElementById('menus'),dock=document.querySelector('footer');
  let cinema=false,offset=0,shifting=null;
  function composition(left){
    const w=el.clientWidth,h=el.clientHeight;
    const bottom=el.clientWidth<830?h*.88:dock.offsetTop-10,top=h*.207;
    const safeW=w-left,safeH=Math.min(h*.654,bottom-top);
    cam.setViewOffset(safeW,safeH,-left,-top,w,h);
  }
  function edge(){return cinema||el.clientWidth<830?0:menus.offsetLeft+menus.offsetWidth}
  function wide(on){
    cinema=on;const goal=edge();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){offset=goal;composition(goal);dirty=true;return}
    shifting={start:performance.now(),left:offset,goal};
    // Enlarging the clear area shouldn't push a selected detail behind the menu.
    if(!zoomed)motion(dest);
  }
  function motion(id,instant=false){
    const now=performance.now(),v=trip?trip.speed((now-from)/1000/trip.duration):{};
    if(trip)stats.interrupted++;
    dest=id;zoomed=false;
    const end=ctrl.plan(id,current,(el.clientWidth-edge())/cam.view.fullHeight);
    lastPath=ctrl.route(current,end,v);
    if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){
      current=end;trip=null;
    }else{trip=lastPath;from=now}
    dirty=true;return lastPath;
  }
  function resize(){
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);offset=edge();shifting=null;composition(offset);
    motion(dest,first);first=false;
  }
  // Keep the live camera, projection, suspension and any interrupted control motion.
  const film=createFilm({renderer,model,cam,scene,floor,wheels,arch,lamps,
    capture(){
      pointers.clear();
      return {pose:{...current},view:{...cam.view},start:performance.now()};
    },
    restore({view,start}){
      const elapsed=performance.now()-start;
      from+=elapsed;changeTime+=elapsed;
      if(shifting)shifting.start+=elapsed;
      cam.view={...view};cam.aspect=view.fullWidth/view.fullHeight;
      renderer.setSize(el.clientWidth,el.clientHeight,false);
      setCamera(cam,current);
      if(el.clientWidth!==view.width||el.clientHeight!==view.height)resize();
      dirty=true;
    }
  });
  resize();const observe=new ResizeObserver(()=>{if(film.active)return;const size=renderer.getSize(new T.Vector2());if(el.clientWidth!==size.x||el.clientHeight!==size.y||(!shifting&&edge()!==offset))resize()});
  observe.observe(el);observe.observe(menus);
  const pointers=new Map();let pinch=0;
  function manual(){
    trip=null;zoomed=true;dirty=true;
  }
  const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  el.onpointerdown=e=>{
    if(film.active||e.target!==renderer.domElement)return;
    el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2)pinch=dist();
  };
  el.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;
    manual();const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(pointers.size===2){
      const d=dist();current.r*=pinch/Math.max(3,d);pinch=d;
    }else{
      current.yaw-=dx*.006;current.pitch+=dy*.005;
      // Recenter gradually when orbiting away from a detail.
      const s=Math.exp(-Math.hypot(dx,dy)*.011);
      current.x*=s;current.y*=s;current.z=.8+(current.z-.8)*s;
    }
    current=ctrl.guard(current);
  };
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>pointers.delete(e.pointerId);
  el.addEventListener('wheel',e=>{e.preventDefault();manual();current.r*=Math.exp(clamp(e.deltaY,-150,150)*.0014);current=ctrl.guard(current)},{passive:false});
  function project(pt){
    const v=pt.clone().project(cam);return {x:(1+v.x)*.5*el.clientWidth,y:(1-v.y)*.5*el.clientHeight};
  }
  function draw(now){
    if(film.active){
      film.tick();
      // Restoring the drawing buffer clears it. Paint the controls in this
      // very frame when the return orbit finishes, including after a resize.
      if(film.active){requestAnimationFrame(draw);return}
    }
    if(shifting){
      const t=clamp((now-shifting.start)/480,0,1);
      offset=shifting.left+(shifting.goal-shifting.left)*t*t*(3-2*t);
      composition(offset);dirty=true;if(t===1)shifting=null;
    }
    if(trip){
      const u=(now-from)/1000/trip.duration;current=trip.sample(u);if(u>=1)trip=null;dirty=true;
    }
    if(height!==toHeight){
      const u=clamp((now-changeTime)/680,0,1);
      height=u>=1?toHeight:startHeight+(toHeight-startHeight)*u*u*(3-2*u);
      body.position.z=rest+height;
      for(const {m,z,scale} of arch)m.position.z=z+height/scale;
      contact.material.opacity=1-height*2.4;dirty=true;
    }
    if(dirty){
      // Keep wide shots clear of the toolbar while leaving room for captions in close-ups.
      cam.view.offsetY=-el.clientHeight*(.207-.028*clamp((current.r-5.7)/1.7,0,1));
      setCamera(cam,current);renderer.render(scene,cam);dirty=false;
      stats.minDistance=Math.min(stats.minDistance,ctrl.envelope.distanceToPoint(cam.position));stats.frames++;
      onProgress({project,zones:ctrl.zones,wheels,current,mm:height*1000,dest,moving:!!trip||!!shifting,manual:zoomed,stats,offset});
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return {style,motion,wide,film,ctrl,stats,carBox,wheels,archCount:arch.length,info:()=>({current,dest,manual:zoomed,moving:!!trip||!!shifting,mm:height*1000,aspect:cam.aspect,offset,film:{...cam.view},stats})};
}
