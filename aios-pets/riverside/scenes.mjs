import {makeMotorway} from './motorway.mjs'
import {V,curve,mix,up,alpha} from './shape.mjs'
import {makeMap} from './map.mjs'
import {makeSession} from './session.mjs'
export function makeScenes(ctx,root,vehicle,hud){
 const session=makeSession(ctx,root,vehicle,hud)
 const city=makeMap(root,vehicle)
 const road=makeMotorway(root,vehicle)
 function enter(id,was,joined,quiet,fromPass){
  vehicle.position.set(0,0,0);vehicle.scale.setScalar(1);vehicle.rotation.set(0,0,0)
  session.enter(id,quiet);city.enter(id,joined,fromPass);road.enter(id)
 }
 const point=new V(),palm=new V()
 function frame(f,poses,view){
  const shot=session.frame(f)||city.frame(f)||road.frame(f)
  if(f.mode!=='home')return shot
  if(f.pass===0){
   vehicle.position.set(0,0,0);vehicle.scale.setScalar(1);vehicle.rotation.z=0
   return
  }
  // Keep the two principals, the Model 3 and the pin alive across the whole crane shot.
  // Move the actor origins with their contact planes. Only the secondary cast exits.
  const exit=1-curve(.091,.376,f.pass)
  for(const key of ['nova','muse']){
   const actor=poses[key]
   actor.k*=exit
   actor.loc.x-=(1-exit)*1.156
   if(exit<.016)delete poses[key]
  }
  if(!shot)return
  const k=f.grow
  const car=curve(.001,.428,k)
  // First get the four tyres down to street scale, then come toward the junction.
  // At this point the skater has already peeled away to the left bank.
  vehicle.position.multiplyScalar(curve(.618,.973,k));vehicle.rotation.z*=curve(.216,.824,k)
  vehicle.scale.setScalar(mix(1,.245,car))
  for(const key of ['milo','atlas']){
   const a=poses[key],b=shot.actors[key]
   if(key==='atlas'){
    a.loc.x=mix(a.loc.x,b.loc.x,curve(.018,.59,k))
    a.loc.y=mix(a.loc.y,b.loc.y,curve(.312,.91,k))
   }else{
    a.loc.x=mix(a.loc.x,b.loc.x,curve(.017,.676,k))
    a.loc.y=mix(a.loc.y,b.loc.y,curve(.044,.56,k))
   }
   for(const j of ['k','yaw','carve','bank','boardTurn','travel','reach','gaze','joy'])a[j]=mix(a[j]??0,b[j]??0,k)
   if(key==='milo'){
    a.loc.z=b.loc.z
    a.bagSize=Math.max(.001,1-curve(.061,.52,k))
    a.pin=1
   }else a.loc.z=b.loc.z
  }
  const lens=curve(.004,.856,k)
  view.point.lerp(shot.view.point,lens);view.center.lerp(shot.view.center,lens)
  view.fov=mix(view.fov,shot.view.fov,lens)
  return {actors:poses,view}
 }
 function after(f,actors){
  if(f.mode!=='home'||f.grow<=0)return
  const flight=curve(.629,.937,f.pass)
  const actor=actors.milo
  city.pin.getWorldPosition(point);actor.palm('Right',palm)
  point.lerpVectors(palm,point,flight)
  point.z+=Math.sin(Math.PI*flight)*.258
  actor.pin.position.copy(actor.root.worldToLocal(point))
  actor.pin.rotation.z=-actor.root.rotation.z*flight+.07*Math.sin(Math.PI*flight)
  actor.pin.scale.setScalar(mix(.492,city.pin.scale.x/actor.root.scale.x,flight))
 }
 function leave(){session.enter('home')}
 return {enter,leave,frame,after,act(k,v){session.act(k,v);city.act(k,v);road.act(k,v)},state(){return {...session.state(),...city.state(),...road.state()}},tap(picker){
  if(session.pick(picker)){hud.execute('charging');return true}
  if(road.pick(picker)){hud.execute('watch');return true}
  return city.tap(picker)
 }}
}
