// Model space in metres. +X front, +Y left, +Z up. Eye orbits about the centre.
import { Vector3 as V, PerspectiveCamera, Box3 } from './vendor.mjs?v=r13a';
const tau=Math.PI*2, rad=Math.PI/180;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const pivot=new V(0,0,.8);
export const eye=q=>new V(Math.cos(q.yaw)*Math.cos(q.pitch),Math.sin(q.yaw)*Math.cos(q.pitch),Math.sin(q.pitch)).multiplyScalar(q.r).add(pivot);
export const aim=q=>new V(q.x,q.y,q.z);
export const fields=['yaw','pitch','r','x','y','z','fov'];
export function setCamera(cam,q){
  cam.position.copy(eye(q));cam.up.set(0,0,1);cam.lookAt(aim(q));
  cam.fov=q.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
}
export const names={drive:'整车前侧',sport:'低位前侧',eco:'高位前侧',ride:'悬架侧面',charge:'左后充电口',front:'前灯与车头',rear:'车尾',fl:'左前轮',fr:'右前轮',rl:'左后轮',rr:'右后轮',roof:'全景车顶',left:'左侧车身',right:'右侧车身'};
export const wheelKeys=['fl','fr','rl','rr'];
export function landmarks(box,wheels){
  const half=box.getSize(new V()).multiplyScalar(.5);
  const front=new V(half.x*.88,0,.76),back=new V(-half.x*.88,0,.86);
  const charge=new V(-1.952,.765,.91);
  const zones={
    footwell:[new V(.17,0,.61),[-1,.1,2]],defrost:[new V(.25,0,.82),[0,1,1]],climate:[new V(-.19,0,.74),[1,.46,2]], seatRight:[new V(-.16,-.12,.66),[1,-1,1]], seatRear:[new V(-.57,0,.64),[1,0,2]],seat:[new V(-.16,.12,.66),[1,1,1]], sound:[new V(-.24,0,.74),[-1,0,10]], ambient:[new V(-.14,0,.65),[-1,.5,1.6]], assist:[new V(2.9,0,.28),[-1,.44,.68]],
    drive:[pivot, [1,1.16,.35]],sport:[pivot,[1,1.52,.16]],eco:[pivot,[1,1.32,.65]],
    ride:[new V(0,0,.65),[.04,1,.11]],charge:[charge,[-.92,1,.22]],
    front:[front,[1,.45,.26]],rear:[back,[-1,.47,.28]],
    roof:[new V(0,0,1.38),[.1,1,2.85]],left:[new V(.15,.77,.84),[.15,1,.23]],right:[new V(.15,-.77,.84),[.15,-1,.23]]
  };
  for(const id of wheelKeys){
    const pt=wheels[id].clone();pt.y=Math.sign(pt.y)*.94;
    zones[id]=[pt,[Math.sign(pt.x)*.23,Math.sign(pt.y),.19]];
  }
  return zones;
}
export const sampleBox=new Box3(new V(-2.37,-1.08,0),new V(2.37,1.08,1.58));
export const sampleWheels=Object.fromEntries(wheelKeys.map(id=>[id,new V(id[0]==='f'?1.46:-1.4,id[1]==='l'?.8:-.8,.35)]));
const corners=box=>Array.from({length:8},(_,i)=>new V(...['x','y','z'].map((k,j)=>box[i&(1<<j)?'max':'min'][k])));
export function director(box=sampleBox,wheels=sampleWheels){
  const zones=landmarks(box,wheels);
  const envelope=box.clone();envelope.max.z+=.09;
  const points=corners(envelope),radius=Math.max(...points.map(v=>v.distanceTo(pivot)))+.32;
  const camera=new PerspectiveCamera(30,1,.05,80);
  function guard(q){
    return {...q,r:clamp(q.r,radius,24),pitch:clamp(q.pitch,.025,1.38),fov:clamp(q.fov,16,54)};
  }
  function plan(id,start,aspect=1.7){
    const [focus,normal]=zones[id],n=new V(...normal).normalize();
    // The orbital guard applies to section views as well as exterior views.
    const special={footwell:[161,67,4.28,27],defrost:[78,43,4.4,30],climate:[25,56,4.65,30],seat:[48,41,4.54,32],seatRight:[-48,41,4.54,32],seatRear:[20,56,4.95,32],sound:[180,78,4.95,31],ambient:[153,51,4.79,32],assist:[153,31,11.8,38]}[id];
    if(special){
      const [heading,height,distance,lens]=special;
      const factor=Math.max(1,1.18/aspect);
      return guard({yaw:start.yaw+delta(start.yaw,heading*rad),pitch:height*rad,r:distance*factor,x:focus.x,y:focus.y,z:focus.z,fov:lens});
    }
    const full=['drive','eco','sport','ride','roof'].includes(id);
    const wheel=wheelKeys.includes(id),part=wheel||id==='charge';
    const range=wheel?1.46:id==='charge'?.68:1.95;
    const target=id==='charge'?focus.clone():full?focus:focus.clone().multiplyScalar(part?.79:.69);
    if(wheel)target.z=.59;
    const candidates=[];
    camera.aspect=aspect;
    for(const offset of [0,-9,9,-18,18]){
      for(const tilt of [0,5,-5]){
        const angle=Math.atan2(n.y,n.x)+offset*rad;
        let yaw=start.yaw+delta(start.yaw,angle);
        let pitch=clamp(Math.asin(n.z)+tilt*rad,.042,1.36);
        const q={yaw,pitch,r:radius,x:target.x,y:target.y,z:target.z,fov:full?25:id==="charge"?18:32};
        // Fit the vehicle or the selected landmark into the usable screen rectangle.
        const visible=full?points:[focus];
        let lo=radius,hi=24;
        for(let i=0;i<12;i++){
          q.r=(lo+hi)/2;setCamera(camera,q);
          const fits=visible.every(v=>{
            const v2=v.clone().project(camera);
            return Math.abs(v2.x)<.926&&Math.abs(v2.y)<.845&&v2.z<1;
          });
          const fills=full||eye(q).distanceTo(focus)*Math.tan(q.fov*rad/2)>=range/Math.min(aspect,1.6);
          if(fits&&fills)hi=q.r;else lo=q.r;
        }
        q.r=hi;setCamera(camera,q);
        const view=eye(q).sub(focus).normalize();
        const facing=full?1:clamp(view.dot(n),0,1);
        const projected=focus.clone().project(camera);
        const cost=(offset/18)**2+(tilt/10)**2+1.9*(1-facing)+.165*Math.abs(yaw-start.yaw)+.09*q.r+projected.lengthSq()*.12;
        candidates.push({q,cost});
      }
    }
    return guard(candidates.sort((a,b)=>a.cost-b.cost)[0].q);
  }
  // Orbit on a concentric spherical shell. Every eye position is outside the entire
  // inflated vehicle. A wide intermediate shot clears close-ups across opposite sides.
  function route(a,b,velocity={}){
    b={...b,yaw:a.yaw+delta(a.yaw,b.yaw)};
    const arc=Math.abs(b.yaw-a.yaw), travel=aim(a).distanceTo(aim(b));
    const duration=clamp(.44+.36*arc+.05*Math.abs(a.r-b.r)+.24*Math.abs(a.pitch-b.pitch)+.07*travel,.48,1.95);
    const widen=clamp((arc-.42)/1.65,0,1)*Math.max(0,8.45-(a.r+b.r)/2);
    function sample(u){
      const t=clamp(u,0,1),s=t*t*(3-2*t),bell=16*t*t*(1-t)*(1-t),q={};
      for(const k of fields){
        const inherited=(velocity[k]||0)*duration*t*(1-t)**3;
        q[k]=a[k]+(b[k]-a[k])*s+inherited;
      }
      q.r+=widen*bell;q.pitch+=bell*.105*Math.min(1,arc);
      return guard(q);
    }
    function speed(u){
      const h=.0001,l=sample(Math.max(0,u-h)),r=sample(Math.min(1,u+h));
      return Object.fromEntries(fields.map(k=>[k,(r[k]-l[k])/(duration*(u<h||u>1-h?h:2*h))]));
    }
    return {sample,speed,duration,arc,widen};
  }
  // Two live shots share one landmark, one projected scale and one framing
  // offset at the edit. Never interpolate camera positions across the cut.
  function montage(id,a,b,velocity={},aspect=1.7){
    const shot={
      drive:{subject:new V(2.05,.689,.628),angles:[24,51],rise:[.17,.077],span:2.04,time:2.35,edit:.46},
      sport:{subject:zones.fl[0].clone().setY(.874),angles:[48,103],rise:[.045,.031],span:1.47,time:1.94,edit:.41},
      eco:{subject:zones.rl[0].clone().setY(.874),angles:[89,126],rise:[.094,.66],span:1.96,time:2.26,edit:.43}
    }[id];
    if(!shot||Math.abs(delta(a.yaw,b.yaw))>1.28||a.pitch>1.08||a.r<5.2)return route(a,b,velocity);
    const {subject,angles,rise,span,time:duration,edit}=shot;
    const cut=angles.map((angle,i)=>{
      const yaw=a.yaw+delta(a.yaw,angle*rad);
      const q={yaw,pitch:rise[i],x:subject.x,y:subject.y,z:subject.z,r:5.43};
      const coverage=span*clamp(1.14/aspect,1,1.46);
      q.fov=2*Math.atan(coverage/(2*eye(q).distanceTo(subject)))/rad;
      return guard(q);
    });
    const [incoming,outgoing]=cut;
    const end={...b,yaw:outgoing.yaw+delta(outgoing.yaw,b.yaw)};
    function sample(u){
      const first=u<edit, start=first?a:outgoing,finish=first?incoming:end;
      const t=clamp(first?u/edit:(u-edit)/(1-edit),0,1),v=1-t;
      const smooth=t*t*(3-2*t),bell=16*t*t*v*v;
      const q={};
      for(const k of fields){
        const drift=first?clamp((velocity[k]||0)*duration*edit,-2.5,2.5)*t*v*v*v:0;
        q[k]=start[k]+(finish[k]-start[k])*smooth+drift;
      }
      // Carry the dolly through the edit before releasing into the wide view.
      const impulse=first?t*t*v*edit:-t*v*v*(1-edit);
      q.r+=impulse*(id==='sport'?2.9:1.35);
      if(id==='sport'){
        q.pitch-=bell*(first?.052:.039);
        q.fov+=bell*(first?3.2:6.8);
      }else if(id==='eco'){
        q.pitch+=bell*(first?.06:.212);
        q.yaw+=bell*(first?-.085:.12);
      }else{
        q.yaw-=bell*(first?.078:.115);
        q.pitch+=bell*(first?.042:.085);
      }
      return guard(q);
    }
    function speed(u){
      // One-sided derivative keeps an interruption from inheriting a whip
      // across the two sides of the match cut.
      const h=.0001,lo=clamp(u,0,1-h),sign=lo<edit&&lo+h>=edit?-1:1;
      const left=sample(lo),right=sample(lo+sign*h);
      return Object.fromEntries(fields.map(k=>[k,(right[k]-left[k])/(duration*sign*h)]));
    }
    return {sample,speed,duration,edit,montage:id,subject,incoming,outgoing};
  }
  return {plan,route,montage,guard,radius,envelope,zones};
}
export const initial={yaw:Math.PI/4,pitch:.21,r:9,x:0,y:0,z:.8,fov:25};

