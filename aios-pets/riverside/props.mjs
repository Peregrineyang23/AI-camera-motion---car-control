import * as T from '../vendor.mjs?v=r13a'
import {group,ink,make,flat,finish,cyl,rod,tube,box,ball,sign,batch} from './shape.mjs'
const black=finish(0x13202d),metal=finish(0xb8c5df,.28,.7),amber=finish(0xffb252),paper=finish(0xffeed8)
const pink=flat(0xfe78bb),mint=flat(0xa3ffcf),lemon=flat(0xffec89)
function tablet(root,map){
 const t=group(root,map?'Foldout sketchpad':'Digital tire gauge')
 const w=map?.422:.339,h=map?.255:.216
 box(t,map?finish(0x138779):black,0,0,0,w,.036,h,.0175)
 const tex=ink(512,320,(g,W,H)=>{
  g.fillStyle=map?'#faedc9':'#0b152d';g.fillRect(0,0,W,H)
  g.lineCap='round';g.lineJoin='round'
  if(map){
   for(let i=0;i<16;i++){
    g.fillStyle=i%3?'#d5ddc6':'#cbd5a8'
    g.fillRect(i%4*137-12,Math.floor(i/4)*92-9,115,75)
   }
   g.lineWidth=73;g.strokeStyle='#90ddea'
   g.beginPath();g.moveTo(0,91);g.bezierCurveTo(121,32,201,389,550,97);g.stroke()
   g.lineWidth=16;g.strokeStyle='#087975'
   g.beginPath();g.moveTo(58,230);g.lineTo(125,159);g.lineTo(286,154);g.lineTo(328,78);g.lineTo(435,79);g.stroke()
   for(const [x,y]of [[58,230],[286,154],[435,79]]){
    g.fillStyle='#e16131';g.beginPath();g.arc(x,y,21,0,2*Math.PI);g.fill()
    g.strokeStyle='#fff';g.lineWidth=8;g.stroke()
   }
  }else{
   for(const [x,y]of [[115,80],[400,80],[115,240],[400,240]]){
    g.lineWidth=16;g.strokeStyle='#8672c6';g.beginPath();g.arc(x,y,48,0,2*Math.PI);g.stroke()
    g.strokeStyle='#c0ffca';g.beginPath();g.arc(x,y,48,1,5.72);g.stroke()
   }
   g.fillStyle='#cec0ff';g.beginPath();g.roundRect(200,47,119,225,40);g.fill()
   g.fillStyle='#101d40';g.beginPath();g.roundRect(211,97,97,120,21);g.fill()
  }
 })
 const face=make(t,new T.PlaneGeometry(w-.028,h-.028),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,-.019,0)
 face.rotation.x=Math.PI/2
 if(map)for(let i=0;i<8;i++)sign(t,metal,-.155+i*.044,0,.123,.031,.004,10).rotation.y=Math.PI/2
 else ball(t,mint,0,-.02,-.103,.021,.002,.003)
 return t
}
export function coffee(root){
 const c=group(root,'Hot oat latte')
 cyl(c,paper,0,0,0,.067,.203,28,.094)
 cyl(c,finish(0xc47435),0,0,.012,.078,.092,24,.087)
 cyl(c,black,0,0,.106,.101,.023,28)
 cyl(c,black,0,0,.119,.091,.018)
 sign(c,paper,0,-.086,.011,.03,.006).rotation.x=1.56
 return c
}
export function meal(root,kind){
 const g=group(root,'House special · '+kind)
 if(kind==='cafe'){
  const mug=coffee(g);mug.scale.setScalar(2.1);mug.position.z=.226
 }else if(kind==='hot'){
  cyl(g,finish(0xe94b33),0,0,.118,.14,.208,32,.284)
  cyl(g,finish(0xad6339),0,0,.218,.261,.021)
  sign(g,paper,0,0,.225,.277,.018)
  for(let i=0;i<6;i++)sign(g,amber,0,.028*(i-2),.246,.143,.015)
  for(let i=0;i<2;i++)rod(g,black,[.01,.01,.181],[.19+i*.074,.132,.561],.013)
  ball(g,paper,-.135,0,.254,.079,.099,.026)
  ball(g,amber,-.135,0,.276,.049,.052,.019)
 }else{
  for(let i=0;i<5;i++){
   const a=i*.63-.18
   const b=ball(g,finish(i%2?0xd9742c:0xf5aa50),.18*Math.cos(a),.14*Math.sin(a)-.075,.126,.121,.199-.043*Math.abs(i-2),.12-.02*Math.abs(i-2))
   b.rotation.z=a-1.56
  }
 }
 batch(g);return g
}
function wrench(root){
 const g=group(root,'Ring spanner')
 box(g,metal,0,0,0,.046,.028,.289,.013)
 box(g,black,0,0,-.012,.049,.034,.15,.01)
 sign(g,metal,0,0,-.152,.044,.014,20).rotation.x=Math.PI/2
 for(const d of [-1,1])tube(g,metal,[[0,0,.12],[d*.041,0,.132],[d*.056,0,.17],[d*.054,0,.207]],.018,9)
 return g
}
function disc(root){
 const g=group(root,'B-side')
 cyl(g,black,0,0,0,.193,.012,48)
 for(let i=0;i<5;i++)sign(g,finish(0x40425d),0,0,.006,.104+i*.017,.003,36)
 cyl(g,pink,0,0,0,.079,.019,32)
 sign(g,paper,0,0,.01,.026,.006)
 for(let i=0;i<3;i++)box(g,lemon,.12+.018*i,0,.01,.007,.096,.003)
 return g
}
function timer(root){
 const t=group(root,'Stopwatch')
 cyl(t,black,0,0,0,.092,.028,32).rotation.x=0
 sign(t,metal,0,0,0,.084,.016,24).rotation.x=Math.PI/2
 box(t,pink,0,0,.096,.04,.024,.024)
 box(t,mint,0,-.021,.024,.012,.006,.05)
 box(t,mint,.026,-.023,0,.065,.006,.012).rotation.y=.31
 return t
}
function gauge(root){
 const g=group(root,'Pressure sensor')
 box(g,black,0,0,0,.089,.073,.204,.02)
 box(g,mint,0,-.04,.045,.065,.014,.045)
 cyl(g,metal,0,0,-.128,.02,.103)
 box(g,metal,0,0,-.163,.077,.042,.033,.01)
 return g
}
function stick(root,gold=false){
 const g=group(root,'Drumstick')
 cyl(g,gold?lemon:paper,0,0,.073,.0095,.32,10,.007)
 ball(g,gold?lemon:pink,0,0,.234,.022)
 cyl(g,black,0,0,-.012,.016,.124,10)
 return g
}
export function accessories(actor,burger){
 const r=actor.root,props={}
 if(actor.id==='atlas'){
  props.paper=tablet(r,true);props.pencil=stick(r,true)
 }else if(actor.id==='nova'){
  props.tablet=tablet(r,false);props.timer=timer(r);props.tool=wrench(r);props.meter=gauge(r)
 }else if(actor.id==='milo'){
  props.cup=coffee(r);props.bun=burger(r,.207);props.bun.userData.base=.207
  props.steam=group(r,'Steam')
  for(let i=0;i<3;i++){
   const a=(i-1)*.043
   tube(props.steam,flat(0xffe8ca,.68),[[a,0,0],[a-.017,0,.046],[a+.015,0,.103],[a+.003,0,.148]],.0042,16)
  }
 }else{
  props.left=stick(r,true);props.right=stick(r);props.vinyl=disc(r)
  props.rec=group(r,'Field mic')
  cyl(props.rec,black,0,0,0,.034,.159)
  ball(props.rec,finish(0x987aa8),0,0,.115,.063,.061,.073)
  ball(props.rec,pink,0,-.034,.047,.012)
 }
 for(const g of Object.values(props))g.visible=false
 return props
}
