import * as T from '../vendor.mjs?v=r13a'

export const {clamp,lerp}=T.MathUtils
export const V=T.Vector3
export const up=new V(0,0,1)
export const alpha=.431
export const curve=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
export const mix=(a,b,k)=>a+(b-a)*k
export const bell=(a,b,x)=>Math.exp(-Math.pow((x-a)/b,2))
export const fromCar=(x,y,z)=>new V(x,y,z).applyAxisAngle(up,-alpha)
export function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g
}
export function make(parent,geometry,material,x=0,y=0,z=0){
 const o=new T.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o
}
const cache=new Map()
export function finish(color,roughness=.61,metalness=.08){
 const key=color+' '+roughness+' '+metalness
 if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.39}))
 return cache.get(key)
}
export function flat(color,opacity=1,add=false){
 return new T.MeshBasicMaterial({color,opacity,transparent:opacity<1||add,depthWrite:opacity>=1&&!add,
  blending:add?T.AdditiveBlending:T.NormalBlending,toneMapped:false})
}
const brick=new T.BoxGeometry(1,1,1)
export function box(parent,mat,x,y,z,w,d,h,r=0){
 const o=make(parent,r?new T.RoundedBoxGeometry(w,d,h,2,r):brick,mat,x,y,z)
 if(!r)o.scale.set(w,d,h)
 return o
}
const circle=new T.SphereGeometry(1,22,16)
export function ball(parent,mat,x,y,z,w,d=w,h=w){
 const o=make(parent,circle,mat,x,y,z);o.scale.set(w,d,h);return o
}
export function cyl(parent,mat,x,y,z,r,h,n=24,rTop=r){
 const o=make(parent,new T.CylinderGeometry(rTop,r,h,n),mat,x,y,z);o.rotation.x=Math.PI/2;return o
}
export function rod(parent,mat,start,end,r,segments=8){
 const a=new V(...start),b=new V(...end),p=a.clone().lerp(b,.5)
 const o=make(parent,new T.CylinderGeometry(r,r,a.distanceTo(b),segments),mat,p.x,p.y,p.z)
 o.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize());return o
}
export function tube(parent,mat,points,rad,steps=48,closed=false){
 const c=points.isCurve||points.getPointAt?points:new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:new V(...p)),closed)
 return make(parent,new T.TubeGeometry(c,steps,rad,7,closed),mat)
}
export function sign(parent,mat,x,y,z,r,t=.015,n=48){
 return make(parent,new T.TorusGeometry(r,t,8,n),mat,x,y,z)
}
export function ink(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h
 paint(el.getContext('2d'),w,h)
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function label(parent,word,color,w,h){
 const t=ink(512,128,(g,W,H)=>{
  g.fillStyle=color;g.font='800 83px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(word,W/2,H*.55,W)
 })
 const p=make(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))
 p.rotation.x=Math.PI/2
 return p
}
let dot
function gradient(){
 return dot??=ink(128,128,g=>{
  const gr=g.createRadialGradient(64,64,0,64,64,64)
  for(const [s,a] of [[0,1],[.17,.88],[.48,.42],[.7,.15],[1,0]])gr.addColorStop(s,'rgba(255,255,255,'+a+')')
  g.fillStyle=gr;g.fillRect(0,0,128,128)
 })
}
export function soft(parent,x,y,z,w,d,alpha=.58,color=0x070914,shine=false){
 const m=flat(color,alpha,shine);m.map=gradient();m.depthWrite=false;m.transparent=true
 const o=make(parent,new T.PlaneGeometry(w,d),m,x,y,z)
 o.renderOrder=shine?2:1;return o
}
export function flare(parent,x,y,z,size,color=0xffbc6d,opacity=.45){
 const o=new T.Sprite(new T.SpriteMaterial({map:gradient(),color,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false,toneMapped:false}))
 o.scale.setScalar(size);o.position.set(x,y,z);parent.add(o);return o
}
export function seeded(s){
 return ()=>{s=Math.imul(1664525,s)+1013904223|0;return (s>>>0)/4294967296}
}
// Shared geometry for stationary objects, without affecting rigged limbs or contact props.
export function batch(root){
 const pivot=new T.Matrix4(),groups=new Map()
 root.updateWorldMatrix(true,true)
 pivot.copy(root.matrixWorld).invert()
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material.transparent||o.userData.dynamic)return
  const k=o.material.uuid+o.geometry.uuid
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(o)
 })
 for(const list of groups.values()){
  if(list.length<3)continue
  const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  const tmp=new T.Matrix4()
  list.forEach((o,i)=>{inst.setMatrixAt(i,tmp.multiplyMatrices(pivot,o.matrixWorld));o.removeFromParent()})
  inst.computeBoundingSphere();root.add(inst)
 }
}
export function loadURL(name){return globalThis.PetOSFiles?.[name]||'./riverside/'+name}
