// Variant A holds the original edit. B carries more lateral speed with a shallow
// bank, C allows room above the skyline and eases past the side of the car.
// Interpolate the real camera poses, never the pixels of the movie.
import * as T from '../vendor.mjs?v=r13a'
import {motion, mix, smooth} from './motion.mjs'
import {direct} from './director.mjs'

// The final rise is sampled in both renderers, including the interval where
// the exterior gives way to the cabin cutaway. Same target, lens and horizon.
export function crane(seconds,aspect=16/9){
  const u=smooth(19.73,21.69,seconds)
  const up=smooth(19.72,20.96,seconds)
  const pan=smooth(19.75,20.67,seconds)
  const angle=Math.PI/180
  return {
    yaw:(178*u+7.1*(seconds-21.07)*u)*angle,
    pitch:(-3.9+79.3*up)*angle,
    r:5.82-.62*u+.91*Math.sin(up*Math.PI),x:mix(1.33,-.225,smooth(19.75,20.49,seconds)),y:0,
    z:mix(.675,.727,up),cx:.031*u,cy:.032*up,bank:0,
    span:Math.tan((25+7*pan)*angle/2)*Math.max(1,16/9/aspect)
  }
}

export function createRig(times,tracks,hull){
  const cam=new T.PerspectiveCamera(32,16/9,.012,1400)
  const keys=[]
  for(const cut of times){
    for(let i=cut.start;i<cut.end;i++){
      const s=motion(+cut.id,(i+.5-cut.start)/cut.frames,i+.5)
      direct(cam,s,cut,i+.5,tracks,hull)
      keys.push({...s,rotation:cam.quaternion.clone(),pos:cam.position.clone()})
    }
  }
  return function aim(cam,cut,f,v,view){
    const id=+cut.id, chained=id>=44
    const start=chained?463:cut.start,end=chained?513:cut.end
    const t=(f-start)/(end-start)
    const fly=[5,15,19,31,35,38,39,41,44,45].includes(id)
    const warp=fly?Math.sin(2*Math.PI*t)*[0,-.038,.027][v]:0
    const frame=Math.max(start,Math.min(end-1,f-.5+warp*(end-start)))
    const j=Math.floor(frame),alpha=frame-j,a=keys[j],b=keys[Math.min(j+1,end-1)]
    const s={...a,t:t+warp}
    cam.position.lerpVectors(a.pos,b.pos,alpha)
    cam.quaternion.slerpQuaternions(a.rotation,b.rotation,alpha)
    const arc=Math.sin(Math.PI*t)
    const open=[4,9,20,35,38,44,45].includes(id)
    let x=mix(a.px,b.px,alpha),y=mix(a.py,b.py,alpha)
    let fov=mix(a.f,b.f,alpha)
    if(v===1){
      if(fly || id===20)cam.rotateZ((id===31?.098:.055)*arc*(id===15||id===20?1:-1))
      if(open){fov*=1-.06*arc;x-=.022*arc}
      s.speed*=1.18
      s.smoke*=.72
      s.light*=.94
      s.sun=[s.sun[0],s.sun[1],.41]
    }else if(v===2){
      if(open){fov*=1+.105*arc;y+=(id===38?-.042:.056)*arc}
      if(id===20||id===38||id===35){
        // Track the tail lamp while the crane rises. A fixed tilt clips the
        // bumper on the close-up as distance changes by more than 4:1.
        const distance=id===38?Math.abs(cam.position.x+2.18):Math.hypot(cam.position.x,cam.position.y)
        cam.position.z+=.48*arc;cam.rotateX(-Math.atan2(.48*arc,distance))
      }
      s.speed*=.87
      s.smoke*=.81
      s.light*=.81
      s.sun=[s.sun[0],s.sun[1],.104]
    }else{
      if(open && id!==4 && id!==9)s.sun=[s.sun[0],s.sun[1],.205]
    }
    if(id===20){
      // Retain the rolling beauty shot while the road slides under the tyres.
      cam.position.x+=([.68,1.82,1.39][v])*(.5-t)
      cam.rotateY(-([.68,1.82,1.39][v])*(.5-t)/11.1)
      s.speed=[4.6,12,5.9][v]
    }
    // One uninterrupted approach across 04/05. The chase rig initially loses
    // ground to the car, then tracks it before the near-side fly-by.
    const rush=v===0 && (id===4||id===5)
    if(rush){
      const sec=f/25
      const opening=smooth(0,1.28,sec),side=smooth(.72,2.28,sec)
      const sweep=Math.max(0,sec-1.914)
      const px=4.83+7.92*Math.max(0,1-sec/1.24)**1.87-.25*side-16*sweep*sweep-23*sweep**3
      const py=-.064+.24*opening+1.24*side
      const pz=.52-.24*smooth(.05,.91,sec)+.245*side
      cam.position.set(px,py,pz)
      cam.up.set(0,0,1)
      const approach=Math.atan2(py,Math.max(.89,px-1.91))
      const bearing=approach*(1-smooth(1.965,2.27,sec))
      cam.lookAt(px-Math.cos(bearing),py-Math.sin(bearing),pz+(.66-pz)/Math.max(2.78,px-1.91))
      x=.50+.164*side+.20*smooth(1.92,2.28,sec)
      y=.531-.013*opening+.007*side
      fov=26.5+2.7*opening+2.3*side
      s.sky=5;s.sun=[-.85,-.326,.208];s.light=1.045
      s.smoke=0;s.glass=0;s.speed=14+3.9*sec
    }
    // Keep horizontal coverage on the taller landscape displays.
    fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,16/9/cam.aspect))*180/Math.PI
    if(v===0 && chained && f/25>19.73){
      const t=f/25,q=crane(t,cam.aspect),k=smooth(19.73,20.13,t)
      const prev=cam.quaternion.clone(),eye=cam.position.clone()
      const reach=q.r*Math.cos(q.pitch)
      cam.position.set(reach*Math.cos(q.yaw),reach*Math.sin(q.yaw),.8+q.r*Math.sin(q.pitch))
      cam.up.set(0,0,1);cam.lookAt(q.x,q.y,q.z)
      cam.position.lerp(eye,1-k);cam.quaternion.slerp(prev,1-k)
      fov=mix(fov,Math.atan(q.span)*360/Math.PI,k)
      x=mix(x,.5+q.cx,k);y=mix(y,.5+q.cy,k)
      s.smoke*=1-k;s.bank*=1-k
    }
    if(view){
      const k=1-view.focus
      // Open the framing before orbiting away from a close-up. At k=0
      // the stored camera transform (including bank and off-axis shift) wins.
      const {x:cx,y:cy,z:cz}=cam.position
      const pitch=Math.atan2(cz-.7,Math.hypot(cx,cy))
      const r0=Math.hypot(cx,cy,cz-.7)
      const radius=mix(r0,Math.min(7.4,Math.max(4.85,r0)),k)*view.r
      const range=Math.max(radius,Math.min(r0,3.15))
      const yaw=Math.atan2(cy,cx)+view.yaw*smooth(0,.67,k)
      const angle=Math.min(1.47,Math.max(-Math.asin(Math.min(1,.61/range)),pitch+view.pitch*k))
      cam.position.set(Math.cos(yaw)*Math.cos(angle)*range,Math.sin(yaw)*Math.cos(angle)*range,.7+Math.sin(angle)*range)
      const original=cam.quaternion.clone()
      cam.up.set(0,0,1);cam.lookAt(0,0,.7)
      cam.quaternion.slerp(original,1-k)
      fov=mix(fov,33,k);x=mix(x,.5,k)+view.cx;y=mix(y,.5,k)+view.cy
      s.smoke*=1-.65*k
    }
    s.a=cam.position.toArray()
    cam.fov=fov
    cam.updateMatrixWorld(true);cam.updateProjectionMatrix()
    cam.projectionMatrix.elements[8]=1-2*x
    cam.projectionMatrix.elements[9]=2*y-1
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    s.clock=rush?f/25:(id===30?20-(f-start):f-start)/25
    s.travel=s.clock*s.speed
    return s
  }
}
