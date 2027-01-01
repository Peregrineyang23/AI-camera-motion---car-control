import * as T from '../vendor.mjs?v=r13a'
import {V,fromCar,group,sign,soft,tube,flat,clamp,mix,curve} from './shape.mjs'

const seats=['nova','muse','atlas','milo']
const homeX={milo:2.269,nova:-.272,muse:-3.294}
const scanTimes=[1.12,2.14,3.22,4.36]
export function blocking(root){
 const scan=group(root,'Four tire pressure sensors')
 const anchors=[[1.44,.824],[1.44,-.824],[-1.43,-.824],[-1.43,.824]].map(([x,y],i)=>{
  const contact=fromCar(x,y,.032)
  const n=Math.sign(y),m=Math.sign(x)
  const p=group(scan,'Wheel '+(i+1),...contact.toArray())
  const lamp=soft(p,0,0,.01,1.04,1.04,.72,0xcabbff,true)
  const ring=sign(p,flat(0xd7ccff,.91,true),0,0,.016,.414,.016)
  const halo=sign(p,flat(0xada1ff,.54,true),0,0,.012,.46,.008)
  const base=fromCar(x,y+n*.159,.362),top=fromCar(x+(i===2?.595:m*.402),n*1.69,.551)
  const pole=tube(scan,flat(0xe1dfff,.96),[base,base.clone().lerp(top,.57),top],.008,6)
  return {p,lamp,ring,pole,halo,top,i}
 })
 const place=new V(),loc=new V(),guide=new V()
 scan.visible=false
 function stage(poses,view,f){
  const {work,talk,dt,pass,mode,reduced,moves}=f
  const on=mode==='home'&&!pass
  scan.visible=on&&work?.job==='tires'
  if(!on)return
  for(const id of seats){
   const p=poses[id]
   if(!p)continue
   if(talk){
    const peer=talk.id===id?talk.to:talk.id
    const b=poses[peer]
    if(b&&peer!==id){
     const dx=b.loc.x-p.loc.x,dy=b.loc.y-p.loc.y
     const target=Math.atan2(dx,-dy)-p.yaw
     const q=Math.atan2(Math.sin(target),Math.cos(target))
     p.watch=clamp(q,-1.28,1.28)*(talk.id===id?.77:.89)
     if(talk.story==='landing'&&id==='nova')p.watch=-.91
    }
    if(id==='muse')p.joy*=.14
   }
   const act=moves?.[id]
   if(act){
    const u=act.age/act.duration
    const w=curve(0,.149,u)*(1-curve(.785,1,u))*act.stop
    p.detail=true
    if(id==='atlas'){
     p.bank*=1-w*.95;p.carve*=1-w
     if(act.key==='practice')p.yaw+=w*.362*Math.sin(u*8.4)
     if(act.key==='spill')p.loc.x-=.313*w*curve(.13,.282,u)
     if(['inspect','spill','draw','pose'].includes(act.key)){
      p.yaw=mix(p.yaw,.108,w)
      p.boardTurn*=1-w
     }
    }
    if(id==='muse'){p.joy*=1-w;p.yaw-=.196*w}
    if(id==='nova'&&act.key==='gauge'){
     const walk=curve(.029,.271,u)*(1-curve(.752,.99,u))*act.stop
     const near=fromCar(.998,-1.286,.004)
     p.loc.lerp(near,walk)
     const walking=Math.sin(Math.PI*walk)
     p.step=walking*Math.sin(28*u)
     p.loc.z+=.028*Math.abs(p.step)
     p.yaw+=1.438*walk+.294*walking
     p.gaze=.295+.111*walk
    }
   }
  }
  if(!work)return
  // Deliberate close-ups are for the selected task only. Unprompted chat stays on the wide.
  const lead=poses[work.id],tight=work.job==='tricks'
  if(!lead)return
  const portrait=f.aspect<1
  const boot=work.age
  const seek=(reduced?1:curve(0,.51,boot))*(1-curve(0,1,work.wide))
  const z=work.id==='muse'?1.036:.607
  const space=portrait?0:work.job==='food'?.925:tight?work.id==='nova'?.43:work.id==='atlas'?1.012:.53:.882
  const camera=work.id==='atlas'?5.89:work.id==='muse'?4.16:4.58
  const radius=(tight?camera:camera+1.17)*(portrait?.701:1)
  // Stabilize framing while the board travels and let the performer cross the frame.
  const x=homeX[work.id]??-1.411
  const y=work.id==='muse'?.56:work.id==='nova'?-1.247:work.id==='atlas'?-2.367:-1.88
  const pad=portrait?.027:(tight?work.id==='atlas'?-.094:.009:0)
  loc.set(x-space,y,z-(portrait?.332:.128)-pad)
  guide.set(x-space+(work.id==='muse'?.352:work.id==='nova'?-.42:0),y-radius,z+.47)
  if(scan.visible){
   loc.copy(fromCar(-.1,-.301,.166))
   guide.copy(fromCar(.621,-4.778,6.841))
   if(portrait){guide.multiplyScalar(.663);loc.copy(fromCar(0,-.44,0))}
   if(boot>=4.79&&boot<6.3&&!reduced)lead.watch=0
  }
  view.center.lerp(loc,seek)
  view.point.lerp(guide,seek)
 }
 function labels(f){
  if(!scan.visible)return
  const elapsed=f.work.age
  f.tires=anchors.map(({p,lamp,pole,ring,halo,top,i})=>{
   const reached=elapsed>=scanTimes[i],on=elapsed>scanTimes[i]-.3
   p.visible=on;pole.visible=reached
   const fade=f.reduced?1:curve(scanTimes[i]-.29,scanTimes[i]+.062,elapsed)
   const swell=f.reduced?0:Math.max(0,1-(elapsed-scanTimes[i])/.72)
   p.scale.setScalar(Math.max(.02,fade))
   halo.scale.setScalar(1+.47*swell)
   lamp.material.opacity=.49+.32*swell
   halo.material.opacity=.49-.22*swell
   scan.localToWorld(place.copy(top))
   return {...f.project(place),on:reached}
  })
 }
 return {stage,labels}
}
