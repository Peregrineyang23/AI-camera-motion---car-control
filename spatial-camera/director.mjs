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
export const names={drive:'整车前侧',sport:'右向低机位',eco:'斜俯后侧',ride:'悬架侧面',charge:'左后充电口',front:'前灯与车头',rear:'车尾',fl:'左前轮',fr:'右前轮',rl:'左后轮',rr:'右后轮',roof:'全景车顶',left:'左侧车身',right:'右侧车身'};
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
  // Drive presentations only. The paint inspector shares the 'drive' landmark
  // and should keep the neutral inspection lens and both candidate axes.
  const heroes={
    drive:{yaw:36,pitch:14,lens:26,lead:.035},
    sport:{yaw:-69,pitch:2.4,lens:20,lead:.125},
    eco:{yaw:116,pitch:65,lens:31,lead:0}
  };
  function plan(id,start,aspect=1.7,driving=false){
    const hero=driving&&heroes[id];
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
    const target=hero?new V(hero.lead,0,id==='eco'?.86:.8):id==='charge'?focus.clone():full?focus:focus.clone().multiplyScalar(part?.79:.69);
    if(wheel)target.z=.59;
    const candidates=[];
    camera.aspect=aspect;
    for(const offset of (hero?[0]:[0,-9,9,-18,18])){
      for(const tilt of (hero?[0]:[0,5,-5])){
        const angle=hero?hero.yaw*rad:Math.atan2(n.y,n.x)+offset*rad;
        let yaw=start.yaw+delta(start.yaw,angle);
        let pitch=hero?hero.pitch*rad:clamp(Math.asin(n.z)+tilt*rad,.042,1.36);
        const q={yaw,pitch,r:radius,x:target.x,y:target.y,z:target.z,fov:hero?hero.lens:full?25:id==="charge"?18:32};
        // Fit the vehicle or the selected landmark into the usable screen rectangle.
        const visible=full?points:[focus];
        let lo=radius,hi=24;
        for(let i=0;i<12;i++){
          q.r=(lo+hi)/2;setCamera(camera,q);
          const fits=visible.every(v=>{
            const v2=v.clone().project(camera);
            return Math.abs(v2.x)<(hero ? .952 : .926)&&Math.abs(v2.y)<(hero ? .918 : .845)&&v2.z<1;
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
  // The master, insert and reveal have separate camera positions. A cut
  // aligns the visual scale at its subject, not the distance to the pivot.
  function montage(id,a,b,velocity={},aspect=1.7,lift=0){
    if(!heroes[id]||a.r<5.2||a.pitch>1.3)return route(a,b,velocity);
    const side=Math.sin(a.yaw)<0?-1:1;
    const cuts=[];
    function joint(time,subject,span,left,right,kind,turn,push,nextSubject=subject){
      const frame=([angle,tilt,r],pt)=>{
        const q={yaw:a.yaw+delta(a.yaw,angle*rad),pitch:tilt*rad,r,
          x:pt.x,y:pt.y,z:pt.z};
        return {q,d:eye(q).distanceTo(pt)};
      };
      const pair=[frame(left,subject),frame(right,nextSubject)];
      // Both lenses must cover the SAME height, even on a narrow display
      // where clamping one FOV independently would make the subject jump.
      const height=clamp(span*clamp(1.09/aspect,1,1.44),
        Math.max(...pair.map(p=>2*p.d*Math.tan(8*rad))),
        Math.min(...pair.map(p=>2*p.d*Math.tan(27*rad))));
      const [incoming,outgoing]=pair.map(({q,d})=>guard({...q,fov:2*Math.atan(height/(2*d))/rad}));
      cuts.push({time,subject,nextSubject,incoming,outgoing,kind,rate:{yaw:turn*rad,r:push}});
    }
    let duration;
    if(id==='sport'){
      // Dolly along the departing flank, cross the axis behind a passing
      // upright, then carry one spinning wheel through the second cut.
      const near=zones[(Math.cos(a.yaw)<0?'r':'f')+(side>0?'l':'r')][0].clone().setY(.874*side);
      const front=zones.fr[0].clone().setY(-.874);
      const bearing=near.x<0?111:59;
      joint(.65,near,1.38,[bearing*side,9,5.11],[-53,3,4.28],'pillar',-22,-1.8,front);
      joint(1.24,front,.91,[-68,1.6,3.95],[-89,2.6,3.95],'wheel',0,1.1);
      duration=2.34;
    }else if(id==='drive'){
      // Track one DRL to the badge. A neutral head-on shot bridges the
      // right/left reversal without showing a half orbit around the car.
      const lamp=new V(2.05,.689*side,.628+lift),badge=new V(2.198,0,.64+lift);
      joint(.93,lamp,.82,[(a.pitch>.8?49:36)*side,10,4.36],[19*side,4.4,4.19],'lamp',-19*side,-.85);
      joint(1.60,badge,1.16,[0,9,4.45],[7,15,4.38],'badge',side<0?16:0,1.25);
      duration=2.76;
    }else{
      // Rise along the windscreen. Transfer angular velocity over two pitch
      // changes so the roof rotates continuously into the aerial composition.
      const glass=new V(.19,0,1.342+lift);
      joint(.83,glass,2.46,[side>0?60:-116,42,5.35],[60,58,5.1],side>0?'glass':'pillar',39,-1.16);
      joint(1.55,glass,2.1,[94,72,4.89],[96,67,4.89],'roof',43,2.1);
      duration=2.67;
    }
    const [first,second]=cuts;
    // A manually selected rear view shouldn't whip back across the bonnet.
    if(Math.abs(delta(a.yaw,first.incoming.yaw))>1.44)return route(a,b,velocity);
    const align=(q,ref)=>({...q,yaw:ref.yaw+delta(ref.yaw,q.yaw)});
    // Seconds, not frame counts. Extend the two live takes through the
    // foreground wipe with their endpoint velocities, never a frozen frame.
    function take(start,finish,begin,end,vin,vout){
      return time=>{
        const length=end-begin,t=clamp((time-begin)/length,0,1),v=1-t;
        const smooth=t*t*(3-2*t),q={};
        for(const k of fields){
          const p=vin[k]||0,n=vout[k]||0;
          q[k]=start[k]+(finish[k]-start[k])*smooth
            +length*t*v*(v*p-t*n)+Math.min(0,time-begin)*p+Math.max(0,time-end)*n;
        }
        return guard(q);
      };
    }
    const carry=Object.fromEntries(fields.map(k=>[k,clamp(velocity[k]||0,-1.8,1.8)]));
    const approach=first.kind==='pillar'?{...first.rate,yaw:clamp(delta(a.yaw,first.incoming.yaw),-.54,.54)}:first.rate;
    const shots=[
      take(a,first.incoming,0,first.time,carry,approach),
      take(first.outgoing,align(second.incoming,first.outgoing),first.time,second.time,first.rate,second.rate),
      take(align(second.outgoing,b),b,second.time,duration,second.rate,{})
    ];
    const index=time=>time<first.time?0:time<second.time?1:2;
    const sample=u=>{
      const time=clamp(u,0,1)*duration;
      return shots[index(time)](time);
    };
    function speed(u){
      // Derivatives belong to a single take even at a discontinuous cut.
      const t=clamp(u,0,1)*duration,h=.0001,shot=shots[index(t)],l=shot(t-h),r=shot(t+h);
      return Object.fromEntries(fields.map(k=>[k,(r[k]-l[k])/(2*h)]));
    }
    function wipe(time){
      if(first.kind!=='pillar')return null;
      const half=id==='sport'?.19:.215;
      const t=.5+.5*(time-first.time)/half;
      if(t<=0||t>=1)return null;
      const x=-.16+1.32*(t-.042*Math.sin(t*tau));
      return {x:side>0?x:1-x,direction:side,departing:time<first.time,before:shots[0](time),after:shots[1](time)};
    }
    const accent=id==='sport'?second:first;
    return {sample,speed,duration,montage:id,cuts,wipe,edit:accent.time/duration,subject:accent.subject,
      incoming:accent.incoming,outgoing:accent.outgoing};
  }
  return {plan,route,montage,guard,radius,envelope,zones};
}
export const initial={yaw:Math.PI/4,pitch:.21,r:9,x:0,y:0,z:.8,fov:25};

