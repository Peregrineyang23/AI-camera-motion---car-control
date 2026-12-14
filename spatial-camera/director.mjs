// Model space in metres. +X front, +Y left, +Z up. Eye orbits about the centre.
import { Vector3 as V, PerspectiveCamera, Box3 } from './vendor.mjs';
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
// The labels describe intent. None of the examples contains camera coordinates or transitions.
const training={
  drive:'驾驶模式 舒适驾驶 平稳行驶 标准模式 日常出行 动力响应 方向盘 转向手感 缓行模式 油门踏板 自动驻车 全车 外观 车漆 车身颜色 前方整车',
  sport:'运动模式 性能模式 极速运动 赛道 弹射起步 加速 动力增强 超车 boost sport',
  eco:'节能模式 经济驾驶 续航优先 能量回收 动能回收 省电 低能耗 eco',
  ride:'悬架调节 空气悬挂 车高 车身高度 底盘升降 调整离地间隙 减震 避震器 阻尼 降低底盘 抬高车身 悬架侧视',
  charge:'充电 充电口 充电枪 左后充电接口 充电盖 充电上限 预约充电 补能 直流快充 慢充 交流电 流量 充电桩 电量 电池预热',
  front:'前灯 前大灯 近光灯 远光灯 车头 前备箱 日间行车灯 大灯高度 自适应远光 迎宾灯 前雾灯',
  rear:'车尾 尾灯 后雾灯 制动灯 刹车灯 倒车灯 后备箱 行李厢 后挡风 后视角 后尾门',
  fl:'左前轮 左前胎压 左前轮胎 前左轮 胎压监测 左前刹车盘',
  fr:'右前轮 右前胎压 右前轮胎 前右轮 右前刹车盘',
  rl:'左后轮 左后胎压 左后轮胎 后左轮 左后刹车盘',
  rr:'右后轮 右后胎压 右后轮胎 后右轮 右后刹车盘',
  roof:'车顶 天窗 车顶行李架 遮阳帘 全景天幕 俯视 鸟瞰 玻璃车顶',
  left:'左侧 左侧车门 主驾车门 左后视镜 左车窗 驾驶门 主驾驶侧 左侧迎宾 左门',
  right:'右侧 右侧车门 副驾车门 右后视镜 右车窗 副驾驶侧 右侧迎宾 右门'
};
export const names={drive:'整车前侧',sport:'低位前侧',eco:'高位前侧',ride:'悬架侧面',charge:'左后充电口',front:'前灯与车头',rear:'车尾',fl:'左前轮',fr:'右前轮',rl:'左后轮',rr:'右后轮',roof:'全景车顶',left:'左侧车身',right:'右侧车身'};
export const labels=Object.keys(training);
const normalize=text=>text.toLowerCase().replace(/[\s，。、“”！,.!?]/g,'').slice(0,80);
function features(text){
  const a=new Map(),s=normalize(text);
  for(let n=1;n<=3;n++)for(let i=0;i<=s.length-n;i++)a.set(s.slice(i,i+n),[0,.55,1.45,1.8][n]);
  return a;
}
// Supervised character n-gram TF-IDF nearest-neighbour classifier. Retrain in the browser.
export function train(extra=[]){
  const rows=Object.entries(training).flatMap(([id,t])=>t.split(' ').map(text=>({id,text}))).concat(extra);
  const df=new Map();
  for(const row of rows){
    row.vec=features(row.text);
    for(const key of row.vec.keys())df.set(key,(df.get(key)||0)+1);
  }
  function encode(v){
    let n=0;
    for(const [k,x] of v){const w=x*Math.log(1+rows.length/(df.get(k)||rows.length));v.set(k,w);n+=w*w}
    for(const [k,x] of v)v.set(k,x/(Math.sqrt(n)||1));return v;
  }
  rows.forEach(r=>encode(r.vec));
  return text=>{
    const q=encode(features(text)),scores={};
    for(const row of rows){
      let score=0;
      for(const [k,x] of row.vec)score+=x*(q.get(k)||0);
      if(normalize(text)===normalize(row.text))score=1;
      const arr=scores[row.id]??=[];arr.push(score);
    }
    const ranking=labels.map(id=>{
      const s=scores[id].sort((a,b)=>b-a);return {id,sim:s[0],vote:s[0]+.12*s[1]+.05*s[2]};
    }).sort((a,b)=>b.vote-a.vote);
    const a=ranking[0],b=ranking[1],match=extra.findLast(r=>normalize(r.text)===normalize(text));
    if(match)return {id:match.id,similarity:1,learned:true};
    const reject=a.sim<.32||(a.sim<.93&&a.vote-b.vote<.03);
    return {id:reject?'drive':a.id,similarity:a.sim,reject};
  };
}
export const wheelKeys=['fl','fr','rl','rr'];
export function landmarks(box,wheels){
  const half=box.getSize(new V()).multiplyScalar(.5);
  const front=new V(half.x*.88,0,.76),back=new V(-half.x*.88,0,.86);
  const charge=new V(-half.x*.865,half.y*.86,.94);
  const zones={
    drive:[pivot, [1,1.16,.35]],sport:[pivot,[1,1.52,.16]],eco:[pivot,[1,1.32,.65]],
    ride:[new V(0,0,.65),[.04,1,.11]],charge:[charge,[-.94,1,.4]],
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
    const full=['drive','eco','sport','ride','roof'].includes(id);
    const wheel=wheelKeys.includes(id),part=wheel||id==='charge';
    const range=wheel?1.46:id==='charge'?1.66:1.95;
    const target=full?focus:focus.clone().multiplyScalar(part?.79:.69);
    if(wheel)target.z=.59;
    const candidates=[];
    camera.aspect=aspect;
    for(const offset of [0,-9,9,-18,18]){
      for(const tilt of [0,5,-5]){
        const angle=Math.atan2(n.y,n.x)+offset*rad;
        let yaw=start.yaw+delta(start.yaw,angle);
        let pitch=clamp(Math.asin(n.z)+tilt*rad,.042,1.36);
        const q={yaw,pitch,r:radius,x:target.x,y:target.y,z:target.z,fov:full?25:32};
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
  return {plan,route,guard,radius,envelope,zones};
}
export const initial={yaw:Math.PI/4,pitch:.21,r:9,x:0,y:0,z:.8,fov:25};

