// Shared by the interactive controls and the narrated close-up.
// Millimetres in the local frame of ChargingInset, +Z points out of the car.
const handpieces=new WeakMap();
function handpiece(T,panel){
 // Share geometry and the lettering texture. Only the film fades materials.
 if(handpieces.has(panel)){
  const first=handpieces.get(panel),plug=first.plug.clone();
  for(const mesh of plug.children)mesh.material=mesh.material.clone();
  return {plug,boot:first.boot.clone(),tangent:first.tangent};
 }
 const {profile,pins,cy}=panel.userData.mate;
 const plug=new T.Group();
 plug.name='FastChargeHandle';plug.scale.setScalar(.001);plug.quaternion.copy(panel.quaternion);
 const V=T.Vector3,TAU=2*Math.PI;
 const material=(name,color,metalness,roughness,envMapIntensity=1)=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity});
  m.name=name;return m;
 };
 function part(name,m){
  const verts=[],uv=[],idx=[];
  function band(rows){
   let base;
   for(let i=0;i<rows.length;i++){
    const points=rows[i],n=points.length,start=verts.length/3;
    for(let j=0;j<n;j++){
     const p=points[j];verts.push(p.x,p.y,p.z);
     if(i){
      const k=(j+1)%n;
      idx.push(base+j,base+k,start+j,start+j,base+k,start+k);
     }
    }
    base=start;
   }
  }
  function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);
   g.computeVertexNormals();
   const mesh=new T.Mesh(g,m);mesh.name=name;plug.add(mesh);
   return mesh;
  }
  return {band,verts,idx,uv,finish};
 }
 const grip=part('HandleShell',material('Satin black moulding',0x131419,.08,.385,.48));
 const soft=part('HandleSeal',material('Soft touch rubber',0x0c0d11,.02,.52,.35));
 const metal=part('Ferrule',material('Brushed silver',0x8b8d92,.78,.37,.74));
 const recess=part('ContactSleeves',material('Terminal liner',0x15161b,.07,.37,.74));
 // One keyed nose. Its five bores are concentric with the inlet pins.
 // Leave the contact ends open until the blind sockets, even when undocked.
 const nose=(r,z)=>profile.map(([x,y])=>new V(r*x,cy+r*(y-cy),z));
 const circle=(x,y,r,z,n=16)=>Array.from({length:n},(_,j)=>new V(x+r*Math.cos(TAU*j/n),y+r*Math.sin(TAU*j/n),z));
 const face=nose(.934,-25.6);
 const holes=pins.map(([x,y,r])=>circle(x,y,r,-25.6));
 function front(part,edge,holes=[]){
  const outline=[edge,...holes].map(row=>row.map(p=>new T.Vector2(p.x,p.y)));
  const first=part.verts.length/3;
  for(const row of [edge,...holes])for(const p of row)part.verts.push(p.x,p.y,p.z);
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline[0],outline.slice(1)))part.idx.push(first+a,first+c,first+b);
 }
 front(recess,face,holes);
 for(let i=0;i<pins.length;i++){
  const [x,y,r,p]=pins[i],end=circle(x,y,p+.65,-6.3);
  soft.band([end,circle(x,y,p+.65,-22),circle(x,y,r*.80,-25.2),holes[i]]);
  front(soft,end);
  metal.band([circle(x,y,p+.52,-11.7,12),circle(x,y,p+.52,-20.8,12),circle(x,y,p+.8,-21.2,12)]);
 }
 recess.band([face,nose(.978,-24.7),nose(1,-23),nose(1,-7),nose(1,-5.3)]);
 soft.band([nose(1,-5.3),nose(1.04,-5),nose(1.068,-4.35),nose(1.081,-3.27),nose(1.081,-1.76),nose(1.06,-1.1)]);
 // Arc length along the handpiece. The handle has a shallow crown, an almost
 // straight reach, then a distinct downturned heel at the cable end.
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const angle=s=>.44*ease(s/93)+1.045*ease((s-109)/87);
 const centers=[new V(0,cy,-1.14)];
 for(let s=0;s<264;s++){
   const a=angle(s+.5);
   centers.push(centers[s].clone().add(new V(0,-Math.sin(a),Math.cos(a))));
 }
 function frame(s){
  const k=Math.floor(s),a=angle(s);
  return {p:centers[k].clone().lerp(centers[k+1],s-k),up:new V(0,Math.cos(a),Math.sin(a)),axis:new V(0,-Math.sin(a),Math.cos(a))};
 }
 const point=(f,x,h)=>f.p.clone().addScaledVector(f.up,h).setX(x);
 const dims=s=>{
  const swell=ease(s/38),waist=ease((s-28)/116),heel=ease((s-137)/38);
  return [24.1+1.85*swell-3.55*waist-1.2*heel,21.9+1.99*swell-2.1*waist-1.0*heel,.125*(1-swell)];
 };
 function round(s,rx,ry=rx,distort=0,n=48){
  const f=frame(s);
  return Array.from({length:n},(_,i)=>{
   const a=i*TAU/n,y=Math.sin(a);
   return point(f,rx*Math.cos(a)*(1+distort*y),ry*y);
  });
 }
 const skin=[nose(1.06,-1.14)];
 for(const s of [3,9,15,21,27,33,38,46,55,65,76,88,102,115,125,133,140,146,151,156,161,165,168,170]){
   skin.push(round(s,...dims(s)));
 }
 skin.push(round(171,21.09,20.56),round(171.6,20.54,20.08),round(171.7,19.5));
 grip.band(skin);
 // Sleeve ends sit just inside the adjacent part. Different radial counts
 // should never leave a sliver of background at the two material joints.
 soft.band([round(171.7,19.5),round(173.05,19.5)]);
 const ferrule=[[172.7,19.22],[172.78,20.21],[173.34,20.71],[178,20.52],[185,19.22],
                [191,17.8],[193.5,17.5],[194,16.74],[194,15.08]];
 metal.band(ferrule.map(([s,r])=>round(s,r,r,0,32)));
 const relief=[[193.65,15.5],[195.5,16],[197.8,15.8]];
 for(let j=0;j<3;j++){
  const s=198+5*j,r=15.8-.52*j;
  relief.push([s+.45,r-.28],[s+1.05,r-1.24],[s+2.43,r-1.24],[s+3.05,r-.62],[s+3.68,r-.52]);
 }
 relief.push([216,13.67],[217,13.53],[217.6,13],[217.6,12.26]);
 soft.band(relief.map(([s,r])=>round(s,r,r,0,24)));
 grip.finish();recess.finish();soft.finish();metal.finish();
 // A separate flush metal insert with rolled edges. UVs follow millimetres,
 // keeping the switch round and the five letters evenly spaced around the bend.
 const c=document.createElement('canvas');c.width=384;c.height=1536;
 const g=c.getContext('2d');
 const satin=g.createLinearGradient(0,0,c.width,0);
 for(const [x,color] of [[0,'#8a8d97'],[.27,'#a3a6ae'],[.62,'#959ba4'],[1,'#858891']])satin.addColorStop(x,color);
 g.fillStyle=satin;g.fillRect(0,0,c.width,c.height);
 g.scale(10,10);g.translate(19.2,0);
 g.strokeStyle='#5c616b';g.lineWidth=.34;g.beginPath();g.arc(0,15.3,3.9,0,TAU);g.stroke();
 g.fillStyle='#858b94';g.fill();
 g.fillStyle='#555962';g.beginPath();g.arc(0,15.3,.83,0,TAU);g.fill();
 g.translate(0,67);g.rotate(Math.PI*.5);
 const letters=[
  'M0 0H6L5.4 1H3.56V7L3 8L2.44 7V1H.6Z',
  'M0 0H6L5.4 1H.6ZM0 3.4H6L5.4 4.4H.6ZM0 6.8H6L5.4 7.8H.6Z',
  'M6 0H0V4.4H4.9V6.8H.4L0 7.8H6V3.4H1.1V1H5.55Z',
  'M0 0H1.1V6.8H6L5.4 7.8H0Z',
  'M0 0H6L5.42 1H.58ZM0 3.4H6V7.8H4.9V4.4H1.1V7.8H0Z'
 ];
 g.fillStyle='#464954';
 letters.forEach((p,j)=>{g.save();g.translate((j-2)*10.3-3,-4);g.fill(new Path2D(p));g.restore()});
 const label=new T.CanvasTexture(c);label.colorSpace=T.SRGBColorSpace;label.anisotropy=4;
 const top=part('HandleInlay',material('Etched silver inlay',0xffffff,.48,.45,.56));
 const slices=36,cols=14;
 for(let i=0;i<=slices;i++){
  const s=83-74*Math.cos(i*Math.PI/slices),f=frame(s),[rx,ry,d]=dims(s);
  for(let j=0;j<=cols;j++){
   const a=-Math.cos(Math.PI*j/cols);
   const limit=clamp((Math.abs(s-83)-63)/11);
   const x=a*(11.25+3.17*Math.sin(Math.PI*(s-9)/148))*Math.sqrt(1-.946*limit*limit);
   const edge=Math.min(i,j,slices-i,cols-j);
   let sin=1;
   for(let t=0;t<4;t++)sin=Math.sqrt(1-(x/(rx*(1+d*sin)))**2);
   const y=ry*sin+(edge===0?-.3:edge===1?.34:.54);
   const p=point(f,x,y);
   top.verts.push(p.x,p.y,p.z);
   top.uv.push(.5+x/38.4,1-(s-7)/153.6);
   const v=i*(cols+1)+j;
   if(j<cols&&i<slices)top.idx.push(v,v+cols+1,v+1,v+1,v+cols+1,v+cols+2);
  }
 }
 top.finish().material.map=label;
 const end=frame(216.7);
 const first={plug,boot:end.p.multiplyScalar(.001).applyQuaternion(plug.quaternion),tangent:end.axis.applyQuaternion(plug.quaternion)};
 handpieces.set(panel,first);
 return first;
}

// Use one transform for both animation paths. Only the free loop differs:
// it continues to a post in the film and off the floor in the controls.
export function fastLead(T,station,car,cinema=false){
 const panel=car.getObjectByName('ChargingInset');
 const {plug,boot,tangent}=handpiece(T,panel);
 const lead=new T.Group(),V=T.Vector3;
 lead.name='FastChargeLead';station.add(lead);lead.add(plug);
 const normal=new V(0,0,1).applyQuaternion(plug.quaternion);
 const port=panel.position.clone(),end=boot.clone().add(port);
 const wire=new T.CatmullRomCurve3([
   cinema?new V(-3.26,1.55,1.08):new V(-3.25,1.81,-.143),
   new V(-3.01,1.63,cinema?.61:.036),new V(-2.62,1.54,.128),
   new V(-2.23,1.41,.117),new V(-1.967,1.31,.225),new V(-1.92,1.195,.421),
   end.clone().addScaledVector(tangent,.175).add(new V(.023,.012,-.015)),
   end.clone().addScaledVector(tangent,.066),end
 ]);
 const gauge=.0125;
 let previous;
 function align(cable){
  const {position,uv}=cable.geometry.attributes;
  const base=position.array.slice(),shift=new V();
  cable.name='ChargeCable';cable.frustumCulled=false;
  return function dock(seated,lift,bodyZ){
   // Translate axially for the final approach, with clearance for the raised
   // lid. Wait for the nose to clear the port before dropping the handle.
   const away=1-seated;
   shift.copy(normal).multiplyScalar(.211*away);
   shift.x+=car.position.x-(cinema?.34:.84)*lift;
   shift.y+=car.position.y;
   shift.z+=bodyZ+car.position.z-.082*(Math.max(0,away-.2)/.8)**2-(cinema?.49:1.15)*lift;
   if(previous?.equals(shift))return;
   if(!previous)previous=new V();
   previous.copy(shift);plug.position.copy(port).add(shift);
   for(let i=0;i<position.count;i++){
    const k=3*i,t=T.MathUtils.smoothstep(uv.getX(i),cinema?.48:.32,.921);
    position.setXYZ(i,base[k]+t*shift.x,base[k+1]+t*shift.y,base[k+2]+t*shift.z);
   }
   position.needsUpdate=true;
  };
 }
 return {lead,port,wire,gauge,align};
}

export function installCharging(T,scene,car,mechanics){
 const station=new T.Group();
 const {lead,wire,gauge,align}=fastLead(T,station,car);
 const rubber=new T.MeshStandardMaterial({color:0x101115,metalness:.04,roughness:.52,envMapIntensity:.42});
 const cable=new T.Mesh(new T.TubeGeometry(wire,74,gauge,16,false),rubber);
 lead.add(cable);
 const move=align(cable);
 station.name='ControlCharger';scene.add(station);station.visible=false;
 station.update=(travel,height)=>{
   station.visible=travel>0;
   if(station.visible){
    const lift=1-T.MathUtils.smoothstep(travel,0,.55);
    move(T.MathUtils.smoothstep(travel,.39,1),lift*lift,height);
   }
 };
 mechanics.attach(station);
}
