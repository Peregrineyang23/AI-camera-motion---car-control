import * as T from '../vendor.mjs?v=r13a'
import {V,group,tube,make,flat,soft,flare,curve,mix,seeded} from './shape.mjs'

// All of these coordinates are metres in the same ground plane as the wheels.
// Bank the deck along a curved approach; transfer its last point to the map.
export function plaza(root){
 const plaza=group(root,'Riverside · skate line')
 const path=new T.CatmullRomCurve3([
  [-6.1,2.6],[-4.2,.2],[-4.5,-1.3],[-4.0,-2.38],[-2.64,-2.8],
  [-1.45,-2.53],[-.18,-2.04],[1.16,-2.05],[2.35,-2.44],[4.45,-2.43],[5.4,-1.4],[4.27,.18],[4.2,1.91]
 ].map(([x,y])=>new V(x,y,.013)))
 const line=flat(0xd9ff77,.9,true),gel=flat(0x9cff22,.38,true)
 const strip=tube(plaza,line,path,.012,196),edge=tube(plaza,gel,path,.036,196)
 const halo=tube(plaza,flat(0x9aff26,.078,true),path,.093,196)
 const trace=[strip,edge,halo]
 const glow=soft(plaza,0,0,.016,1,1,.77,0x85fc24,true)
 const sprint=group(plaza,'Wheel flares')
 const rng=seeded(318),motifs=[]
 for(let i=0;i<15;i++){
  const o=flare(sprint,0,0,0,.024+rng()*.039,0xdefc8a,.72)
  motifs.push([o,rng(),rng()-.48,rng()])
 }
 const at=new V(),dir=new V()
 let yieldLane=0
 function update(f){
  const {t,pass,mode}=f
  const still=f.reduced||f.voicing?0:1
  plaza.visible=mode==='home'&&pass<.712
  const trick=f.moves?.atlas,j=trick?trick.age/trick.duration:0
  const w=trick?curve(.001,.16,j)*(1-curve(.779,1,j))*trick.stop:0
  const lineSlide=trick?.key==='practice'?.041*Math.sin(j*8.6-.72):trick?.key==='ollie'?.047*(2*j-1):0
  // Glide out of the foreground when Nova is working beside the car.
  const clear=mode==='home'&&!pass&&['nova','milo'].includes(f.work?.id)
  yieldLane=mix(yieldLane,clear?1:0,f.reduced?1:1-Math.exp(-f.dt*(clear?4.7:3.1)))
  const a=.431+still*.021*Math.sin(.48*t-.49)*(1-w)+lineSlide*w-yieldLane*.107
  const u=mix(a,.518,curve(.015,.39,pass))
  path.getPointAt(u,at);path.getTangentAt(u,dir)
  const angle=Math.atan2(dir.y,dir.x)
  const e=curve(.02,.38,pass)
  for(const sheet of trace){
   const count=sheet.geometry.index.count
   sheet.geometry.setDrawRange(0,Math.floor(count*(u+.011+curve(.18,.84,pass)*.32)/42)*42)
  }
  const parked=trick&&['inspect','draw','spill','scout','pose'].includes(trick.key)
  sprint.visible=!parked||w<.46
  glow.material.opacity=parked?.77-.66*w:.77
  glow.position.copy(at);glow.scale.set(1.7,.67,1);glow.rotation.z=angle
  sprint.position.copy(at);sprint.rotation.z=angle
  for(const [o,start,spread,v]of motifs){
   const r=(start+t*still*(.73+.2*v))%1
   o.position.set(-.28-.92*r,.44*spread*r*(1+.33*v),.018+.14*(1-r)*v)
   o.material.opacity=(1-r)*.9
  }
  const shift=still*Math.sin(t*.91)
  const milo=new V(2.269-.761*e,-1.88-.211*e,.003+.044*Math.sin(e*Math.PI*2)**2)
  const nova=new V(-.272,-1.247,.004)
  const muse=new V(-3.294,.56,.499)
  const l=at.clone();l.z=.001
  return {
   atlas:{loc:l,k:1.29,skate:true,bank:-.202-.207*shift-.052*Math.sin(e*3.14),yaw:.217+angle*.38+e*.213,boardTurn:angle*.62-.225-.28*e,
    reach:e,carve:(1-e)*(.48+.52*shift),travel:u*path.getLength(),gaze:.336+e*.031,activity:still,detail:true},
   milo:{loc:milo,k:1.13,yaw:-.26-.116*e,role:'carry',pin:curve(.158,.342,pass),reach:e,joy:.98*curve(.21,.31,pass)*(1-curve(.53,.67,pass)),
    gaze:-.32-.108*e,bank:.048+.033*shift+.138*e,detail:true},
   nova:{loc:nova,k:1.01,yaw:.22+.08*shift,gaze:f.focus==='milo'?.71:-.32,bank:-.025,detail:true},
   muse:{loc:muse,k:1.01,yaw:.67,gaze:.58,seat:true,bank:-.098+.044*shift,joy:.92*curve(.08,.76,Math.cos(t*1.12))}
  }
 }
 // Project the low carve onto the wet concrete underneath Atlas's fingers.
 const spark=group(plaza,'Finger light')
 const glint=flare(spark,0,0,.031,.331,0xdeff68,.89)
 soft(spark,0,0,.016,.58,.27,.89,0xb6ff38,true)
 for(let i=0;i<5;i++){
  const angle=i*2.4
  const tick=tube(spark,flat(0xdfff8c,.67,true),[[0,0,.017],[.055*Math.cos(angle),.055*Math.sin(angle),.067],[.114*Math.cos(angle),.114*Math.sin(angle),.031]],.004,5)
 }
 const hand=new V()
 function contact(f,actor,pose){
  spark.visible=!!(f.mode==='home'&&f.pass===0&&pose?.skate&&pose.carve>.66)
  if(!spark.visible)return
  const k=curve(.66,.944,pose.carve)
  actor.palm('Left',hand);plaza.worldToLocal(hand)
  spark.position.set(hand.x,hand.y,.006)
  spark.rotation.z=f.t*1.5;spark.scale.setScalar(.001+k*(.85+.15*Math.cos(14*f.t)))
  glint.material.opacity=.93*k
 }
 return {update,plaza,path,contact}
}
