// Local rig targets are in metres, Y up with +Z facing the audience.
// The board and its wheels use the plaza's Z up. A single phase drives both.
import {mix,curve,clamp,bell} from './shape.mjs'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const rise=(a,b,c,d,u)=>curve(a,b,u)*(1-curve(c,d,u))
const flight=(a,b,u)=>{const k=clamp((u-a)/(b-a),0,1);return 4*k*(1-k)}

export function direction(id,p,f){
 const a=f.moves?.[id],talk=f.talk
 const m={weight:0,off:0,feet:0,lift:0,sink:0,lean:0,roll:0,tip:0,turn:0,nod:0,head:0,twist:0,joy:0,
  bx:0,by:0,bz:0,br:0,bt:0,bs:0,spin:0,legs:null,left:null,right:null,eyes:0,shock:0,owner:id}
 if(f.mode!=='home'||f.pass>0||(f.reduced&&!a?.still))return m
 if(talk&&!f.reduced){
  const speaker=talk.id===id,receiving=talk.to===id||talk.reply===id
  const age=talk.age
  if(receiving&&!speaker){
   const look=bell(.61,.16,age)+.72*bell(1.92,.22,age)
   m.nod+=.106*look
   m.roll+=.058*Math.sin(2*age)
   if(talk.pre)m.lean+=.088
  }
  if(talk.story==='landing'&&id!=='atlas'){
   const gasp=bell(1.21,.35,talk.elapsed)
   m.shock=gasp;m.lean-=.14*gasp;m.nod+=.14*rise(1.35,1.8,3.2,4.3,talk.elapsed)
   m.joy=rise(4.46,5.19,7.33,8.1,talk.elapsed)*(id==='nova'?.21:.82)
  }
  if(talk.story==='nod'&&talk.index===0){
   const i=['muse','milo','atlas','nova'].indexOf(id)
   m.nod+=.246*bell(2.98+i*.066,.134,age)
  }
 }
 if(f.voice?.id===id&&f.voice.mood&&!f.reduced){
  const {mood,seconds:s,stress}=f.voice
  const e=curve(0,.31,s),wind=sin(4*s)
  if(mood==='think'){m.head+=.178*e;m.nod-=.166*bell(.93,.51,s);m.turn-=.18*bell(.84,.53,s)}
  if(mood==='shy'){m.nod+=.17*e;m.head-=.188*bell(.87,.68,s)}
  if(mood==='laugh'){m.joy=.82;m.roll+=.105*sin(s*15);m.nod-=.16*e}
  if(mood==='look'){m.head-=.142*bell(1.23,.63,s);m.nod-=.138*bell(.39,.178,s)}
  if(mood==='soft'||mood==='listen'){m.head+=.098*e;m.lean+=.083*e}
  if(mood==='poker')m.eyes=.24*e
  if(mood==='nod'||mood==='count')m.nod+=.093*e*(.54+.46*wind)
  m.nod+=.039*stress;m.roll+=.035*e*wind
 }
 if(!a)return m
 const k=m.key=a.key,u=m.u=clamp(a.age/a.duration,0,1)
 const w=m.weight=rise(0,.135,.826,1,u)*a.stop
 const stretch=rise(.12,.34,.56,.8,u)
 const h=sin(u*pi*4),s=sin(u*pi*6),v=cos(u*pi*4)
 const left=(x,y,z)=>m.left=[x,y,z],right=(x,y,z)=>m.right=[x,y,z]
 if(id==='atlas'){
  if(k==='inspect'){
   // Step off, pivot on the tail, spin a wheel, reseat both feet.
   const off=rise(.036,.187,.79,.955,u)*a.stop
   const raise=rise(.153,.338,.694,.854,u)*a.stop
   const test=raise*(.5+.5*sin(u*40))
   m.off=off;m.feet=off
   m.br=-.668*raise
   m.bx=.025*off-.026*raise;m.by=-.28*off
   m.bz=.406*sin(-m.br)+.012*raise
   m.bs=.113*raise;m.spin=raise*u*46
   m.sink=.077*off+.043*raise;m.lean=.32*off+.14*test
   m.tip=.25*raise;m.turn=.28*raise;m.roll=-.093*off
   left(.228,.51-.049*test,.288);right(-.176,.238+.089*raise,.229)
   m.head=.05*s*w
  }
  if(k==='practice'||k==='ollie'){
   const jump=k==='ollie',lean=sin(u*pi*3.3)
   const pop=jump?flight(.305,.56,u):.37*flight(.51,.68,u)
   const crouch=jump?bell(.241,.069,u):.62*bell(.46,.098,u)
   const hit=jump?bell(.594,.047,u):.6*bell(.708,.05,u)
   const sweep=jump?.3:1
   m.lift=(jump?.373:.26)*pop*w;m.bz=m.lift
   m.br=(-.348*bell(.356,.041,u)+.16*bell(.503,.039,u))*pop*w
   m.bt=.089*lean*w;m.bs=-.31*lean*sweep*w
   m.sink=(.115*crouch+.09*hit+.058*pop)*w
   m.lean=(.31*crouch+.134*hit-.29*pop)*w;m.roll=(.31*lean*sweep+.21*pop)*w
   m.head=-.128*lean*w;m.turn=.28*h*w;m.nod=-.109*pop
   m.joy=.69*hit*w
   left(.334,.44+.245*pop+.141*lean,.162);right(-.336,.481+.129*pop-.132*lean,.074)
  }
  if(k==='spill'){
   const slip=rise(.114,.222,.58,.812,u)*a.stop
   const down=rise(.163,.257,.602,.81,u)*a.stop
   const rebound=bell(.31,.039,u)*a.stop
   const brace=bell(.68,.076,u)*a.stop
   const kick=bell(.193,.061,u)*a.stop
   const slide=rise(.128,.357,.59,.91,u)*a.stop
   m.off=down;m.feet=slip
   m.bx=slide*.638;m.by=-slide*.157;m.bs=slide*.423
   m.bz=.066*kick;m.br=-.107*kick;m.spin=slide*14
   m.sink=.192*down-.046*rebound+.021*brace
   m.lean=-.52*down+.317*brace-.194*kick
   m.roll=.39*down+.28*kick-.068*rebound
   m.head=-.245*down+.069*s*w;m.tip=.166*down-.22*kick
   m.turn=.36*rise(.326,.382,.508,.623,u)*a.stop
   m.shock=bell(.218,.106,u)*a.stop;m.eyes=bell(.294,.081,u)*a.stop
   m.joy=rise(.43,.495,.6,.75,u)*w*.58
   m.legs=[[.149,.091+.229*kick,.223],[-.134,.101+.025*v+.114*kick,.213]]
   left(.29,.336+.301*kick+.073*s,.226);right(-.284,.062+.628*kick+.1*brace,-.031)
  }
  if(k==='pose'){
   // Balance on the rear truck, tip the brim and freeze for a photo.
   const hold=rise(.185,.307,.683,.853,u)*w
   m.br=-.205*hold;m.bz=.062*hold
   m.roll=-.266*hold;m.lean=-.249*hold
   m.turn=-.45*hold;m.head=.193*hold;m.nod=-.125*hold
   m.joy=.43*hold
   left(.179,.768,.173);right(-.29,.307,-.089)
  }
  if(k==='draw'){
   const read=rise(.083,.221,.555,.714,u)*w
   m.tip=.323*read;m.roll=.078*v*w;m.turn=-.171*read;m.lean=.128*read
   left(.183,.382,.26);right(-.205+.084*h,.441-.031*v,.248)
  }
  if(k==='scout'){
   m.turn=.53*h*w;m.head=.145*v*w;m.lean=-.157*w
   m.tip=-.079*w;left(.196,.772,.166);right(-.328,.392,.084)
  }
 }
 if(id==='nova'){
  if(k==='gauge'){
   const bend=rise(.159,.313,.676,.866,u)*w
   m.sink=.144*bend;m.lean=.395*bend;m.roll=-.184*bend
   m.tip=.398*bend;m.turn=.201*bend;m.nod=.079*s*bend
   m.feet=w;m.legs=[[.13,.091,.044],[-.12,.091,-.062]]
   left(.288,.481-.291*bend+.046*h,.192);right(-.181,.327-.12*bend,.141)
  }
  if(k==='tablet'){
   m.tip=.29*stretch*w;m.turn=.18*h*w;m.head=.129*w
   left(.213,.42,.223);right(-.136+.071*h,.43+.032*v,.236)
  }
  if(k==='wrench'){
   m.head=.146*w;m.roll=.071*h*w;m.nod=.109*s*w
   right(-.304,.456+.112*s,.151);left(.191,.31,-.037)
  }
  if(k==='watch'){
   m.tip=.199*stretch*w;m.head=-.139*w;m.turn=.187*w;m.roll=.093*w
   left(.109,.465,.219);right(-.18,.415,.206)
  }
  if(k==='clap'){
   const a=.041+.228*(.5+.5*cos(u*pi*10))
   left(a,.454+.028*h,.173);right(-a,.454+.028*h,.173)
   m.nod=.132*sin(10*pi*u-.3)*w;m.joy=.635*w
  }
  if(k==='stretch'){
   const y=.686+.111*stretch
   left(.32-.115*stretch,y,.028);right(-.32+.115*stretch,y,.028)
   m.nod=-.184*w;m.roll=.207*h*w;m.head=.174*h*w;m.eyes=.93*stretch*w
   m.lean=-.093*w
  }
 }
 if(id==='muse'){
  const lifts=[Math.max(0,h),Math.max(0,-h)]
  m.legs=lifts.map((q,i)=>[(i===0?1:-1)*.115,.067+.118*q,.166+.045*q])
  m.feet=w
  if(k==='listen'){
   m.head=-.251*w;m.tip=-.094*w;m.eyes=.715*stretch*w;m.turn=.181*w
   left(.261,.678,.025);right(-.298,.45+.172*h,.152)
  }
  if(k==='baton'){
   m.roll=.152*h*w;m.turn=.183*v*w;m.nod=.131*sin(26*u)*w;m.joy=.39*w
   left(.237+.092*h,.467+.207*v,.145);right(-.206+.096*v,.475+.183*s,.227)
  }
  if(k==='mix'){
   m.lean=.272*w;m.tip=.156*w;m.roll=.139*s*w;m.nod=.147*h*w
   left(.177,.343,.213);right(-.114+.077*s,.397+.035*v,.244)
  }
  if(k==='record'){
   m.roll=.213*w;m.tip=-.117*w;m.turn=-.296*w;m.eyes=.41*stretch*w
   left(.248,.62,.094);right(-.337,.55+.13*stretch,.145)
  }
  if(k==='kit'){
   m.nod=.165*sin(34*u)*w;m.lean=.119*w;m.roll=.064*h*w
   left(.215,.478+.147*sin(38*u),.184);right(-.221,.47-.142*sin(38*u),.184)
  }
  if(k==='sway'){
   m.roll=.243*h*w;m.head=.127*sin(18*u)*w;m.tip=.104*v*w;m.joy=.78*w
   left(.286,.518+.19*s,.065);right(-.285,.481-.18*s,.104)
   m.legs=lifts.map((q,i)=>[(i===0?1:-1)*.119,.052+.169*q,.157+.067*q])
  }
 }
 if(id==='milo'){
  const open=rise(.18,.353,.681,.806,u)
  if(k==='peek'||k==='pack'){
   const pack=k==='pack',fish=pack?.076*cos(32*u):0
   left(.163,.468+.094*open,.188)
   right(-.103+.11*open,.564-.124*open+fish,.245)
   m.turn=.259*w;m.nod=.294*open*w;m.roll=-.075*w
   m.lean=.125*open*w;m.head=.096*h*w
  }
  if(k==='coffee'){
   const sip=rise(.261,.494,.579,.713,u)
   right(-.164+.094*sip,.459+.074*sip,.236+.048*sip)
   m.head=.094*w;m.tip=.206*(1-sip)*w;m.nod=-.116*sip*w
   m.turn=-.211*w;m.eyes=.8*sip*w
  }
  if(k==='offer'||k==='sniff'||k==='treat'){
   const sniff=k==='sniff',throwing=k==='treat'
   const q=throwing?flight(.346,.596,u):0
   const dip=throwing?bell(.29,.062,u)+.82*bell(.635,.061,u):0
   const extend=sniff?0:open
   m.toss=q
   right(throwing?-.299:sniff?-.086:-.202,.427+(sniff?.114:0)*open-.136*dip+.073*q,.203+.127*extend)
   m.lean=.174*extend*w;m.turn=-.275*w
   m.nod=(sniff?.14*sin(u*25):-.347*q+.102*dip)*w
   m.eyes=sniff?.82*open*w:0;m.joy=(sniff?.19:.61)*stretch*w
   m.head=-.18*stretch*w
  }
 }
 return m
}

export function performHands(actor,m,hand,point){
 const {key:k,weight:w,u,owner}=m
 if(!k||!w)return
 const h=sin(u*pi*4),v=cos(u*pi*4)
 if(m.left)hand('Left',m.left,[.438,.292,-.126],w)
 if(m.right)hand('Right',m.right,[-.438,.292,-.126],w)
 const prop=(key,where,ax=0,ay=0,az=0)=>{
  const o=actor.props[key];o.visible=w>.013
  if(typeof where==='string')o.position.copy(point(actor,where))
  else o.position.set(...where)
  o.scale.setScalar((o.userData.base||1)*w)
  o.rotation.set(ax,ay,az)
  return o
 }
 if(owner==='atlas'&&k==='draw'){
  prop('paper',[.054,-.276,.358],-.21+.166*h,.076,.073*v)
  prop('pencil','Right',.129,.576+.448*v)
 }
 if(owner==='nova'){
  if(k==='watch')prop('timer','Left',-.23,.26)
  if(k==='tablet')prop('tablet',[.033,-.236,.398],-.26+.117*h,.05,.07*v)
  if(k==='wrench')prop('tool','Right',-.109,-.59+pi*4*curve(.187,.684,u))
  if(k==='gauge')prop('meter','Left',-.178,.255+.127*h)
 }
 if(owner==='muse'){
  if(k==='mix')prop('vinyl',[0,-.243,.336],.496,0,sin(u*23)*1.94)
  if(k==='record')prop('rec','Right',-.14,-.339)
  if(k==='kit'||k==='baton'){
   const kit=k==='kit',phase=sin(38*u)
   prop('right','Right',kit?.578-.57*phase:.36+.44*h,.206+.585*v)
   if(kit)prop('left','Left',.578+.57*phase,-.334)
  }
 }
 if(owner==='milo'){
  const bag=actor.bag
  bag.position.copy(point(actor,'Left'))
  bag.rotation.y+=.16*h*w;bag.rotation.x+=.132*v*w
  if(k==='coffee'){
   const cup=prop('cup','Right',-.086+.202*rise(.3,.48,.55,.74,u))
   const steam=prop('steam',[cup.position.x,cup.position.y,cup.position.z+.14],0,.168*v)
   steam.scale.z*=.73+.31*h
  }
  if(['sniff','offer','treat'].includes(k)){
   const bun=prop('bun','Right',.14,.18*v+pi*2*curve(.346,.596,u)*(k==='treat'?1:0))
   bun.position.z+=.014+.36*m.toss;bun.position.y-=.048
  }
 }
}
