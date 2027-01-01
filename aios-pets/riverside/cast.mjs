import * as T from '../vendor.mjs?v=r13a'
import {Performer} from './performer.mjs'
import {direction,performHands} from './acting.mjs'
import {accessories} from './props.mjs'
import {V,up,group,box,make,rod,cyl,tube,ball,sign,flat,finish,soft,flare,batch,loadURL,clamp,mix,curve,label,seeded} from './shape.mjs'

export const roster=['atlas','nova','muse','milo']
export const names={atlas:['Atlas','阿托'],nova:['Nova','诺瓦'],muse:['Muse','缪思'],milo:['Milo','米洛']}
const C={teal:0x32dfc5,navy:0x142733,dark:0x1d1f25,ivory:0xffebc2,straw:0xf3be79}
const HALF=Math.PI/2
export function burger(parent,k){
 const o=group(parent,'Brioche')
 o.scale.setScalar(k)
 const bun=finish(0xe98c2d,.54),pickle=finish(0x86b745),patty=finish(0x79402a)
 ball(o,bun,0,0,.1,.47,.46,.14)
 cyl(o,patty,0,0,.22,.45,.135)
 box(o,finish(0xffc13b),0,0,.29,.72,.72,.045,.019).rotation.z=.46
 cyl(o,finish(0xc3351d),0,0,.34,.45,.076)
 for(let i=0;i<11;i++){
  const x=Math.cos(i*6.28/11),y=Math.sin(i*6.28/11)
  ball(o,pickle,x*.336,y*.336,.39+.016*(i%2),.18,.15,.05)
 }
 ball(o,bun,0,0,.475,.482,.47,.203)
 const r=seeded(233)
 for(let i=0;i<25;i++){
  const rr=.38*r(),a=i*2.399
  ball(o,finish(0xffe4a6),rr*Math.cos(a),rr*Math.sin(a),.48+.205*Math.sqrt(1-rr*rr/.232),.027,.013,.009).rotation.z=i*3.9
 }
 batch(o);return o
}
export function drop(parent){
 const p=group(parent,'Amber pin')
 const m=flat(0xffc04a),n=flat(0xffedb0)
 const shape=new T.Shape()
 shape.moveTo(0,0);shape.bezierCurveTo(-.075,.14,-.21,.233,-.21,.325)
 shape.absarc(0,.325,.21,Math.PI,0,true);shape.bezierCurveTo(.21,.233,.075,.14,0,0)
 const hole=new T.Path();hole.absarc(0,.328,.103,0,Math.PI*2,false);shape.holes.push(hole)
 const tip=make(p,new T.ExtrudeGeometry(shape,{bevelEnabled:true,bevelSegments:3,bevelThickness:.014,bevelSize:.009,depth:.041}),m,0,.02,0)
 tip.rotation.x=HALF
 sign(p,n,0,-.041,.332,.109,.009).rotation.x=HALF
 flare(p,0,-.077,.28,.99,0xff970f,.36)
 soft(p,0,0,-.008,.72,.54,.42,0xffae4a,true)
 return p
}
function board(parent){
 const o=group(parent,'Mapmaker board')
 const wood=finish(0xecbb77),tyre=finish(0xfbeed8),metal=finish(0x363c4c,.27,.75)
 box(o,wood,0,0,.094,.74,.224,.03,.014)
 box(o,finish(0x214349),0,0,.109,.738,.222,.015,.007)
 const ws=[]
 for(let d of [-1,1]){
  const lip=group(o,'kick',d*.405,0,.111)
  lip.rotation.y=-d*.27
  box(lip,wood,0,0,0,.116,.212,.03,.014)
  box(lip,finish(C.teal),0,0,.016,.11,.211,.009,.004)
  rod(o,metal,[d*.264,-.119,.046],[d*.264,.119,.046],.017)
  box(o,metal,d*.264,0,.077,.056,.135,.04)
  for(let s of [-1,1]){
   const wheel=group(o,'Urethane',d*.264,s*.095,.046)
   const tire=cyl(wheel,tyre,0,0,0,.046,.047,20);tire.rotation.x=0
   cyl(wheel,metal,0,0,0,.021,.051,16).rotation.x=0
   cyl(wheel,finish(0xe7ac3a),0,0,0,.009,.053,8).rotation.x=0
   ws.push(wheel)
  }
 }
 o.userData.wheels=ws;return o
}
function bag(parent){
 const o=group(parent,'Dinner to go')
 const kraft=finish(0xd78844),rope=finish(0xf7daab)
 box(o,kraft,0,0,-.241,.267,.138,.286,.009)
 box(o,finish(0x5a3018),0,0,-.097,.246,.114,.012)
 for(let s of [-1,1]){
  const a=s*.044
  tube(o,rope,[[-.068,a,-.119],[-.052,a,-.013],[.047,a,-.012],[.067,a,-.119]],.008,18)
 }
 const b=burger(o,.135);b.position.set(0,-.064,-.235)
 label(o,'FOOD', '#9c2f16',.156,.047).position.set(0,-.073,-.285)
 return o
}
function mic(parent){
 const o=group(parent,'Stage microphone')
 const h=cyl(o,finish(0x1d2031,.23,.65),0,0,0,.026,.213,20,.036)
 h.position.z=-.008
 cyl(o,flat(0xa38bff),0,0,.089,.038,.018)
 ball(o,finish(0x8695b6,.28,.81),0,0,.15,.056,.056,.063)
 sign(o,finish(0x2a3242),0,0,.15,.055,.006)
 return o
}
const q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion()
const p0=new V(),p1=new V(),p2=new V(),line=new V(),d1=new V(),d2=new V(),target=new V(),side=new V(),worldP=new V(),jog=new V()
function align(o,a,b,mix){
 q0.setFromUnitVectors(a.normalize(),b.normalize())
 o.parent.getWorldQuaternion(q1)
 q2.copy(q1).invert().multiply(q0).multiply(q1).multiply(o.quaternion)
 o.quaternion.slerp(q2,mix)
 o.updateWorldMatrix(false,false)
}
function chain(a,b,c,at,pole,w){
 a.getWorldPosition(p0);b.getWorldPosition(p1);c.getWorldPosition(p2)
 const len1=p0.distanceTo(p1),len2=p1.distanceTo(p2)
 const dist=clamp(p0.distanceTo(at),Math.abs(len1-len2)+.0001,len1+len2-.00005)
 line.subVectors(at,p0).normalize()
 side.subVectors(pole,p0)
 side.addScaledVector(line,-side.dot(line)).normalize()
 const forward=(dist*dist+len1*len1-len2*len2)/(2*dist)
 d2.copy(line).multiplyScalar(forward).addScaledVector(side,Math.sqrt(Math.max(0,len1*len1-forward*forward)))
 align(a,d1.subVectors(p1,p0),d2,w)
 b.getWorldPosition(p1);c.getWorldPosition(p2)
 align(b,d1.subVectors(p2,p1),d2.subVectors(at,p1),w)
}
function targetBone(actor,which,leg,pos,guide,weight=1){
 const c=actor.rig
 const key=leg?'Leg':'Arm'
 actor.body.localToWorld(target.fromArray(pos))
 actor.body.localToWorld(worldP.fromArray(guide))
 chain(c[which+'Upper'+key],c[which+'Lower'+key],c[which+(leg?'Foot':'Hand')],target,worldP,weight)
}
function handPoint(actor,side){
 const a=actor.rig[side+'Hand'],b=actor.rig[side+'Hand_end']
 a.getWorldPosition(p1)
 if(b)p1.lerp(b.getWorldPosition(p2),.71)
 return actor.root.worldToLocal(p1)
}
function lod(gltf,bytes){
 const geos=new Map()
 gltf.scene.traverse(o=>{
  if(!o.isMesh)return
  const id=gltf.parser.associations.get(o)?.meshes
  if(id!=null)geos.set(id,o.geometry)
  o.frustumCulled=false
  if(o.material.isMeshStandardMaterial){o.material.envMapIntensity=.28;o.material.roughness=Math.max(o.material.roughness,.64)}
 })
 const data=new DataView(bytes),pairs=[]
 let off=0
 for(let i=0;i<geos.size;i++){
  const n=data.getUint32(off,true),c=data.getUint32(off+4,true),g=geos.get(i);off+=8
  if(!g||g.attributes.position.count!==n||c%3||c>g.index.count)throw Error('Rig LOD is inconsistent')
  pairs.push([g,g.index,new T.BufferAttribute(new Uint16Array(bytes,off,c),1)])
  off+=2*c
 }
 return hi=>{for(const [g,full,lite]of pairs)if(g.index!==(hi?full:lite))g.setIndex(hi?full:lite)}
}

class Actor{
 constructor(id,host,gltf,data){
  this.id=id
  this.root=group(host,id)
  this.body=gltf.scene
  this.body.rotation.x=HALF
  this.root.add(this.body)
  this.rig={};this.history=[];this.saved={}
  this.body.traverse(o=>{
   if(!o.isBone)return
   this.rig[o.name]=o
   this.history.push([o,o.quaternion.clone(),o.position.clone()])
  })
  this.lod=lod(gltf,data)
  this.person=new Performer(id,this.body,gltf.animations)
  this.blob=soft(host,0,0,.011,.96,.55,.61)
  this.feet=[-1,1].map(()=>soft(host,0,0,.012,.27,.24,.55))
  if(id==='atlas')this.board=board(this.root)
  if(id==='milo'){
   this.bag=bag(this.root)
   this.pin=drop(this.root)
   this.maraca=group(this.root,'Maraca')
   cyl(this.maraca,finish(0xfbdc83),0,0,0,.017,.22,12)
   ball(this.maraca,finish(0xfb7646),0,0,.143,.073,.072,.092)
   sign(this.maraca,finish(0xffdd71),0,0,.156,.073,.007)
  }
  if(id==='muse')this.mic=mic(this.root)
  this.head=new V();this.top=new V();this.hit=new V()
  this.props=accessories(this,burger);this.watch=0;this.nod=0
 }
 palm(side,out){const a=this.rig[side+'Hand'],b=this.rig[side+'Hand_end'];a.getWorldPosition(out);if(b)out.lerp(b.getWorldPosition(p1),.66);return out}
 hide(){this.root.visible=this.blob.visible=false;this.feet.forEach(f=>f.visible=false)}
 update(p,f){
  const {root,body,rig}=this,{mode,t,dt,voice,pointer,level,listener,focus,serial,music,energy,tapAge}=f
  const {loc,yaw,k,seat=false,skate=false,bank=0,role='',gaze=0,activity=1}=p
  const motion=direction(this.id,p,f),m=motion
  for(const prop of Object.values(this.props))prop.visible=false
  const trick=!!m.key,split=skate?1-m.off:0
  const peer=f.talk||p.watch!=null
  this.watch=T.MathUtils.damp(this.watch,peer?p.watch||0:0,6.4,dt)
  this.nod=T.MathUtils.damp(this.nod,m.nod,17,dt)
  const near=focus===this.id, talking=voice?.id===this.id
  const dancing=mode==='music'&&music
  const seated=(seat?1:0),blue=mode==='assist'
  const tempo=f.beat??t*(2*Math.PI*1.5),idx=roster.indexOf(this.id)
  const wave=activity*Math.sin(t*1.5+idx)
  const rhythm=tempo+.39*idx
  const groove=dancing?Math.sin(rhythm):0
  const swell=dancing?.5+.5*Math.cos(rhythm*.212+idx*1.61):0
  const quiet=voice?.cue==='listenTogether'
  const joy=(blue||quiet)?0:dancing?
    .08+.92*curve(.37,.9,swell):
    Math.max(m.joy,p.joy||0,near&&tapAge<2?.43*Math.sin(tapAge*Math.PI/2):0,trick||peer?0:.83*curve(.87,.99,Math.cos(t*.745+idx*1.76+2.03)))
  const sing=(!dancing||voice||this.id==='nova')?0:(this.id==='muse'?.73:.39)*(.22+.78*swell)*(.6+.4*groove)
  this.lod(!!p.detail&&!f.lite)
  root.position.copy(loc);root.rotation.z=yaw;root.scale.setScalar(k);root.visible=true
  body.position.set(0,0,.119*split+m.lift)
  for(const [bone,q,pos]of this.history){bone.position.copy(pos);bone.quaternion.copy(q)}
  const listening=listener&&near
  const cue=listening?'listen':talking?(voice.cue||'explain'):near&&tapAge<1.7?'welcome':near?'listen':'rest'
  const st=dancing?'music':listening?'listen':talking?'speak':near?'idle':voice?'social':'idle'
  this.person.update({selected:near,time:t,dt,state:st,peerX:peer?this.watch*.55:gaze,pointerX:pointer.x,pointerY:pointer.y,
   direction:{solo:true,driving:blue,cue,serial,level,joy,sing,beat:rhythm,eyes:m.eyes,shock:m.shock,watch:this.watch,speech:()=>voice}})
  for(const [bone,q,pos]of this.history){q.copy(bone.quaternion);pos.copy(bone.position)}
  // Pose additions are removed before the next animation-mixer tick. Contact
  // solvers use the posed shoulder/hip, so torso anticipation moves the elbows.
  const crouch=split*(.108+.019*Math.cos(t*1.65)*activity+(mode==='home'?.109:.031)*(p.carve||0))
  const sink=(seat?.151:crouch)+m.sink
  const lean=m.lean+(skate?split*(.342+.053*wave+.151*(p.carve||0)):seat?-.075-groove*.045:role==='carry'?-.046+.153*(p.reach||0):role==='point'?.267:.0)
  rig.Hips.position.y-=sink
  if(p.chargeReach)rig.Hips.position.x+=.05*p.chargeReach
  rig.Spine.rotateX(lean)
  rig.Spine.rotateZ(bank-.09*split+groove*.085+m.roll)
  rig.Chest.rotateY(this.watch*.207+m.twist)
  rig.Head.rotateX(-lean*.58+(skate?-.07:.01)+groove*.073+m.tip+this.nod)
  rig.Head.rotateY(clamp((peer?0:gaze)*(near?.56:.45)*(1-m.weight*.72)+this.watch*(near?.689:.37)+m.turn,-.913,.913))
  rig.Head.rotateZ(m.head)
  if(dancing){
   rig.UpperChest.position.y+=energy*.019
   rig.Chest.rotateY(.069*groove)
   rig.Head.rotateZ(.047*groove)
  }
  root.updateWorldMatrix(true,true)
  if(skate||seat||m.feet>0||p.step){
   for(const [side,s] of [['Left',1],['Right',-1]]){
    const foot=rig[side+'Foot']
    const orient=foot.getWorldQuaternion(new T.Quaternion())
    const stride=p.step||0
    const at=seat?[s*.107,.053,.135]:skate?[s*.15,.096-m.br*s*.146,-.008+s*.018]:[s*.087,.093+Math.max(0,s*stride)*.08,.076*s*stride]
    const custom=m.legs?.[s===1?0:1]||[s*.125,.093,.008]
    const dest=at.map((value,i)=>mix(value,custom[i],m.feet))
    targetBone(this,side,true,dest,[s*.28,.19,.48])
    const parent=foot.parent.getWorldQuaternion(new T.Quaternion())
    foot.quaternion.copy(parent.invert().multiply(orient))
    if(seat)foot.rotateX(.18)
    else if(skate){foot.rotateY(s*.25);foot.rotateZ(-m.br)}
   }
  }
  const hand=(s,target,guide,w=1)=>targetBone(this,s,false,target,guide,w)
  if(skate){
   const low=p.carve||0,catching=p.reach||0
   hand('Right',[-.308,.427+.061*wave+.074*catching,.106],[-.43,.28,-.18],.96)
   hand('Left',[.312-.029*low,.346-.398*low+.152*catching,.191+.062*catching],[.4,.31,.073],.992)
   rig.RightHand.rotateX(.4);rig.LeftHand.rotateX(-.21)
   rig.Head.rotateZ(-.068)
  }
  if(this.board){
   this.board.visible=skate
   if(skate){
    this.board.position.set(m.bx,m.by,m.bz)
    this.board.rotation.set(m.bt,m.br,(p.boardTurn||0)*(1-m.off)+m.bs,'ZYX')
    for(const w of this.board.userData.wheels)w.rotation.y=(p.travel||0)/.046+m.spin
   }
  }
  if(this.bag){
   this.bag.visible=role==='carry'
   if(role==='point'){
    hand('Right',[-.341,.338+.056*Math.sin(t*1.9),.212],[-.33,.38,-.016])
    hand('Left',[.286,.313,.128],[.37,.37,-.07])
    rig.Head.rotateX(.09)
   }
   this.maraca.visible=mode==='music'
   this.pin.visible=role==='pin'||(role==='carry'&&p.pin>0)
   if(this.bag.visible){
    const offer=p.reach||0
    const lively=near||talking||Math.cos(t*.77+.62)>.12
    const freq=lively?3.63:2.16
    hand('Left',[.235,.427+.066*offer,.096],[.33,.34,-.1])
    hand('Right',[-.307-.052*offer,.542+.143*Math.sin(t*freq)*(1-offer)+.039*offer,.14+.111*offer],[-.395,.43,.041],.95)
    rig.RightHand.rotateX(.31+.533*Math.sin(t*freq+.7)*(1-offer))
    this.bag.position.copy(handPoint(this,'Left'))
    this.bag.rotation.y=.131*Math.sin(t*1.54)+.13*offer
    this.bag.rotation.x=.071*Math.sin(t*1.39)
    this.bag.scale.setScalar(p.bagSize??1)
   }
   if(this.pin.visible){
    if(role==='pin')hand('Right',[-.242,.379,.175],[-.28,.4,-.04])
    this.pin.position.copy(handPoint(this,'Right'))
    this.pin.rotation.z=0
    this.pin.scale.setScalar((p.pin??1)*.492)
    if(role==='pin')this.pin.position.z-=.255
   }
   if(this.maraca.visible){
    hand('Right',[-.175,.425+.1*groove,.173],[-.29,.264,.06])
    this.maraca.position.copy(handPoint(this,'Right'))
    this.maraca.rotation.y=-.185+groove*.458
   }
  }
  if(this.mic){
   this.mic.visible=mode==='music'
   if(this.mic.visible){
    hand('Right',[-.174,.365+.022*groove,.223],[-.32,.234,.104])
    this.mic.position.copy(handPoint(this,'Right'))
    this.mic.rotation.set(-.18,.82+.19*groove,0)
    hand('Left',[.275,.596+.102*groove,.131],[.298,.41,.006],.966)
   }else if(seat){
    hand('Left',[.221,.491,.079],[.327,.26,-.104],.72)
    hand('Right',[-.113,.302,.118],[-.241,.224,0],.9)
   }
  }
  if(this.id==='nova'){
   if(mode==='charge'){
    const reach=p.chargeReach||0
    hand('Left',[.226+.169*reach,.322+.394*reach+.012*wave,.119-.128*reach],[.38,.395,.14])
    hand('Right',[-.19+.086*reach,.397+.116*reach+.101*p.share,.174],[-.25,.34,-.12],.83)
    rig.LeftHand.rotateX(.42*reach)
    rig.Head.rotateY(.254*reach-.4*p.share)
   }else if(mode==='assist'){
    const relief=p.ease||0
    hand('Right',[-.312+.156*relief,.462+.02*wave-.218*relief,.088+.058*relief],[-.318,.368,0])
    hand('Left',[.144,.235,.153],[.27,.222,.2])
   }else if(mode==='music'){
    for(const [side,d]of [['Left',1],['Right',-1]])hand(side,[d*.13,.427+.021*d*groove,.146],[d*.26,.26,0])
   }else if(!talking&&!listening){
    hand('Left',[.241,.483+.153*curve(.03,.992,.5+.5*Math.cos(t*1.39)),.153],[.244,.414,-.129],.84)
   }
  }
  if(this.id==='atlas'&&mode==='music'){
   hand('Right',[-.273,.541+.064*groove,.107],[-.3,.35,.08])
   hand('Left',[.129,.351,.159],[.255,.257,.016])
  }
  performHands(this,m,hand,handPoint)
  this.rig.Head.getWorldPosition(this.head)
  this.top.set(0,.99-sink,.01).applyMatrix4(body.matrixWorld)
  this.hit.set(0,.56-sink,.015).applyMatrix4(body.matrixWorld)
  if(trick){
   this.hit.lerp(this.head,.45)
   this.top.x=this.head.x;this.top.y=this.head.y
   this.blob.material.opacity=.61-.31*m.lift
  }else this.blob.material.opacity=.61
  this.blob.visible=!seat
  this.blob.position.copy(loc);this.blob.position.z+=.009
  this.blob.scale.set(k*(skate?1.38:1),k,1)
  for(let i=0;i<2;i++){
   const g=this.feet[i];g.visible=!seat
   if(!g.visible)continue
   jog.set(((i?1:-1)*(skate?.265:.085)+m.bx)*k,skate?m.by*k:-.043*k,.012).applyAxisAngle(up,yaw)
   g.material.opacity=.55*clamp(1-2.21*m.lift,0,1)
   g.position.copy(loc).add(jog)
   g.scale.setScalar(k*(skate?.86:1))
  }
 }
}
export async function loadCast(host){
 const loader=new T.GLTFLoader()
 async function agent(id){
  const get=async suffix=>{
   const path='models/'+id+'-v4.'+suffix
   const r=await fetch(loadURL(path))
   if(!r.ok)throw Error('Could not read '+path)
   return r.arrayBuffer()
  }
  const [gltf,indices]=await Promise.all([get('glb').then(buf=>loader.parseAsync(buf,'')),get('bin')])
  return [id,new Actor(id,host,gltf,indices)]
 }
 return Object.fromEntries(await Promise.all(roster.map(agent)))
}
