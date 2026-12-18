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
  cam.position.copy(eye(q));cam.up.set(0,0,1);cam.lookAt(aim(q));if(q.bank)cam.rotateZ(q.bank);
  cam.fov=q.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
}
export const names={drive:'整车前侧',sport:'右向低机位',eco:'斜俯后侧',ride:'悬架侧面',charge:'左后充电口',front:'前灯与车头',rear:'车尾',fl:'左前轮',fr:'右前轮',rl:'左后轮',rr:'右后轮',roof:'全景车顶',left:'左侧车身',right:'右侧车身'};
export const wheelKeys=['fl','fr','rl','rr'];
export function landmarks(box,wheels){
  const half=box.getSize(new V()).multiplyScalar(.5);
  const front=new V(half.x*.88,0,.76),back=new V(-half.x*.88,0,.86);
  const charge=new V(-1.952,.765,.91);
  const zones={
    climate:[new V(.34,0,.78),[-1,0,1]],indirect:[new V(.29,0,.767),[-1,0,1]],
    footwell:[new V(.26,0,.585),[-1,.1,2]],defrost:[new V(.52,0,.936),[-1,0,1]],
    demist:[new V(-1.24,0,1.24),[-1,0,1]],sound:[new V(-.24,0,.74),[-1,0,10]], ambient:[new V(-.14,0,.65),[-1,.5,1.6]], assist:[new V(2.9,0,.28),[-1,.44,.68]],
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
    // Keep left and right aligned with the driver's view. A nod of the lens
    // follows the air up the glass or under the dash without crossing the cabin.
    const duct={climate:[180,15,3.55],indirect:[180,19,3.68],footwell:[180,39,3.42],defrost:[180,18,3.62],demist:[171,36,4.2]}[id];
    if(duct){
      const [heading,pitch,r]=duct;
      const pose={yaw:start.yaw+delta(start.yaw,heading*rad),pitch:pitch*rad,r:Math.max(radius,r),x:focus.x,y:focus.y,z:focus.z};
      const width=id==='demist'?2.88:1.77;
      pose.fov=2*Math.atan(Math.max(width/aspect,id==='footwell'?1.17:.99)/(2*eye(pose).distanceTo(focus)))/rad;
      return {...guard(pose),duct:id};
    }
    const special={sound:[180,78,4.95,31],ambient:[153,51,4.79,32],assist:[153,31,11.8,38]}[id];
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
    const vent=(a.duct||b.duct)&&!a.bank;
    const within=a.duct&&b.duct&&arc<.48;
    const duration=within?.86:clamp((vent?.72:.44)+.36*arc+.05*Math.abs(a.r-b.r)+.24*Math.abs(a.pitch-b.pitch)+.07*travel,.48,1.95);
    const widen=within?0:clamp((arc-.42)/1.65,0,1)*Math.max(0,8.45-(a.r+b.r)/2);
    function sample(u){
      const t=clamp(u,0,1),s=t*t*(3-2*t),bell=16*t*t*(1-t)*(1-t),q={};
      for(const k of fields){
        const inherited=(velocity[k]||0)*duration*t*(1-t)**3;
        q[k]=a[k]+(b[k]-a[k])*s+inherited;
      }
      if(a.bank)q.bank=a.bank*(1-clamp(t*2,0,1))**3;
      q.r+=widen*bell;q.pitch+=bell*.105*Math.min(1,arc);
      if(vent){
        q.pitch+=bell*(within?.025:.12);
        q.duct=t===1?b.duct:(a.duct||b.duct);
      }
      return guard(q);
    }
    function speed(u){
      const h=.0001,l=sample(Math.max(0,u-h)),r=sample(Math.min(1,u+h));
      return Object.fromEntries(fields.map(k=>[k,(r[k]-l[k])/(duration*(u<h||u>1-h?h:2*h))]));
    }
    return {sample,speed,duration,arc,widen};
  }
  // Match cuts originate on the car. Camera movement, lens scattering and
  // the light ribbons all read this same timeline, including the overlap.
  function montage(id,a,b,velocity={},aspect=1.7,lift=0){
    if(!heroes[id]||a.r<5.2||a.pitch>1.3)return route(a,b,velocity);
    const side=Math.sin(a.yaw)<0?-1:1;
    const ease=x=>{const t=clamp(x,0,1);return t*t*t*(10+t*(6*t-15))};
    const align=(q,ref)=>({...q,yaw:ref.yaw+delta(ref.yaw,q.yaw)});
    const carry=Object.fromEntries(fields.map(k=>[k,clamp(velocity[k]||0,-1.65,1.65)]));
    function take(start,finish,begin,end,vin={},vout={}){
      const length=end-begin;
      return time=>{
        const t=clamp((time-begin)/length,0,1),v=1-t,s=t*t*(3-2*t),q={};
        for(const k of fields){
          const p=vin[k]||0,n=vout[k]||0;
          q[k]=start[k]+(finish[k]-start[k])*s+length*t*v*(v*p-t*n)
            +Math.min(0,time-begin)*p+Math.max(0,time-end)*n;
        }
        return guard(q);
      };
    }
    function detail(az,tilt,r,pt){
      return {yaw:az*rad,pitch:tilt*rad,r,x:pt.x,y:pt.y,z:pt.z};
    }
    const sport=id==='sport',eco=id==='eco';
    const duration=eco?2.92:sport?2.56:2.83;
    const edit=eco?1.46:sport?1.15:1.12;
    const half=.108;
    let first,last,subject,nextSubject,kind;
    if(eco){
      // A continuous crane move for the top shot. The shortest signed arc
      // is also the emitter clock. No axis reversal or cut through the roof.
      const arc=delta(a.yaw,b.yaw);
      const sail=t=>{
        const u=clamp(t/duration,0,1),s=ease(u);
        const rise=ease(u/.57),release=ease((u-.5)/.5);
        const q={};
        for(const k of fields)q[k]=a[k]+(b[k]-a[k])*s;
        q.yaw=a.yaw+arc*s;
        q.pitch=a.pitch+(77*rad-a.pitch)*rise+(b.pitch-77*rad)*release;
        const pulse=Math.sin(Math.PI*s)**2;
        q.z+=.32*pulse;
        q.r-=Math.min(2.4,q.r*.225)*pulse;
        q.fov+=2.5*pulse;
        q.turn=arc*s;
        q.growth=Math.abs(arc)>.01?Math.abs(q.turn/arc):s;
        return guard(q);
      };
      first=last=sail;
    }else{
      let front,back,departure,arrival;
      if(sport){
        kind='wheel';
        const rear=Math.cos(a.yaw)<0;
        subject=zones[(rear?'r':'f')+(side>0?'l':'r')][0].clone().setY(.874*side);
        nextSubject=zones.fr[0].clone().setY(-.874);
        // Optical axes intersect the hubs. The wheel fills the gate while
        // the two takes exchange sides, with the same signed roll velocity.
        front=detail((rear?114:65)*side,2.6,3.62,subject);
        back=detail(-66,2.6,3.62,nextSubject);
        departure={r:-.32,yaw:side*.12};
        arrival={r:.32,yaw:-.12};
      }else{
        kind='lamp';
        subject=nextSubject=new V(1.954,.762*side,.642+lift);
        // Share a lens pose and tangent at peak exposure so the windscreen
        // and bonnet remain single edges even outside the flare's core.
        front=detail((a.pitch>.8?34:25)*side,6.1,4.1,subject);
        back={...front};
        departure=arrival={r:-.34,yaw:-side*.39,pitch:-.043};
      }
      if(Math.abs(delta(a.yaw,front.yaw))>1.49)return route(a,b,velocity);
      const d0=eye(front).distanceTo(subject),d1=eye(back).distanceTo(nextSubject);
      const span=Math.max((sport?.63:.743)*clamp(1.06/aspect,1,1.33),2*Math.max(d0,d1)*Math.tan(8*rad));
      front.fov=2*Math.atan(span/(2*d0))/rad;
      back.fov=2*Math.atan(span/(2*d1))/rad;
      const approach=take(a,align(front,a),0,edit,carry,departure);
      const roll=(time,out)=>{
        // The roll is strongest only once the rim dominates the frame.
        const t=clamp((out?1:-1)*(time-edit)/.71,-.24,1);
        return side*rad*67*(out?1:-1)*(1-t)**3*(1+1.24*t);
      };
      if(sport){
        const exit=take(align(back,b),b,edit,duration,arrival);
        first=t=>({...approach(t),bank:roll(t,false)});
        last=t=>({...exit(t),bank:roll(t,true)});
      }else{
        // The second camera tracks the lit fascia and flows over the badge.
        const crest=align({...detail(0,9.2,4.84,new V(2.198,0,.64+lift)),fov:26},b);
        const rate={r:2.94,pitch:.12,yaw:side<0?.62:0,x:-.62,y:-side*.77,z:.025,fov:3};
        const track=take(align(back,crest),crest,edit,1.83,arrival,rate);
        const exit=take(crest,b,1.83,duration,rate);
        first=approach;last=t=>t<1.83?track(t):exit(t);
      }
    }
    function sample(u){
      const t=clamp(u,0,1)*duration;
      return (t<edit?first:last)(t);
    }
    function speed(u){
      const t=clamp(u,0,1)*duration,h=.0001,shot=t<edit?first:last,l=shot(t-h),r=shot(t+h);
      return Object.fromEntries(fields.map(k=>[k,(r[k]-l[k])/(2*h)]));
    }
    function overlap(time){
      if(!sport||Math.abs(time-edit)>=half)return null;
      return {before:first(time),after:last(time),mix:ease(.5+.5*(time-edit)/half),departing:time<edit};
    }
    return {sample,speed,duration,montage:id,kind,overlap,edit:edit/duration,subject,nextSubject,
      incoming:first(edit),outgoing:last(edit)};
  }
  return {plan,route,montage,guard,radius,envelope,zones};
}
export const initial={yaw:Math.PI/4,pitch:.21,r:9,x:0,y:0,z:.8,fov:25};

