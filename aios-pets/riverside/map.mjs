import * as T from '../vendor.mjs?v=r13a'
import {V,alpha,up,mix,curve,clamp,seeded,group,make,finish,flat,box,rod,cyl,tube,ball,batch,label,flare,sign,soft,ink} from './shape.mjs'
import {burger,drop} from './cast.mjs'
import {meal} from './props.mjs'
import {food,nearby,weekends,placeFor} from './errands.mjs'

const warm=0xffbd69,light=0xffda9d
const surface=flat(0x18243c),slate=finish(0x283044,.68,.29),rail=finish(0x536076,.36,.7)
const bulbs=flat(light),steel=flat(0x3b4a5f),pavement=finish(0x434d59,.49,.27)
const road=finish(0x1b2030,.37,.47)
const trim=flat(0xc3d0db),spoke=flat(0xffce86),pearl=flat(0xeef4ff)
const gold=flat(0xffab4f)
const green=flat(0xdcff72)
const pine=new T.DodecahedronGeometry(1,0)
const crown=[0x23413f,0x385942,0x776140,0x624531].map(x=>finish(x,.8))
function shore(parent){
 const tex=ink(512,512,(g,w,h)=>{
  g.fillStyle='#101b30';g.fillRect(0,0,w,h)
  const r=seeded(39)
  for(let i=0;i<6000;i++){
   g.fillStyle=i%4?'rgba(52,69,92,.33)':'rgba(7,11,27,.39)'
   g.fillRect(r()*w,r()*h,1+r()*18,r()*2)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(6,4)
 const bay=make(parent,new T.PlaneGeometry(45,48),new T.MeshBasicMaterial({map:tex}),0,2,-.081)
 const deck=group(parent,'Cable bridge',0,5.5,0)
 deck.rotation.z=-.155
 const cement=finish(0xb5a898,.4,.1)
 box(deck,slate,0,0,.158,29,.69,.132)
 for(const s of [-1,1]){
  box(deck,bulbs,0,.349*s,.21,29,.016,.02)
  box(deck,steel,0,.349*s,.245,29,.02,.035)
  for(let x=-9;x<10;x+=.22)box(deck,bulbs,x,.344*s,.267,.026,.027,.026)
 }
 for(const x of [-3.1,.65,4.4]){
  for(const s of [-1,1]){
   rod(deck,cement,[x,.39*s,-.11],[x,.02*s,2.02],.067,7)
   rod(deck,spoke,[x-.035,.381*s,.24],[x-.045,.024*s,2.04],.014,6)
  }
  for(const d of [-1,1]){
   for(let i=1;i<=10;i++){
    const j=i/10
    rod(deck,bulbs,[x+d*.052,-.052,1.28+.691*j],[x+d*(.17+1.64*j),-.335,.27],.0057,4)
   }
  }
  flare(deck,x,0,2.04,.32,0xff9243,.36)
 }
 const r=seeded(851)
 for(let i=0;i<480;i++){
  const k=r(),x=(r()-.5)*20
  const c=i%4===0?gold:steel
  box(parent,c,x,2.65+8*r(),-.073,.014+k*.116,.007,.0007)
 }
 for(let j=0;j<6;j++){
  const x=[-6,-3.1,-2,.64,3,4.4][j]
  soft(parent,x,4.4,-.062,.21+1.13*r(),3.23,.39,0xff861e,true)
 }
 batch(deck)
 return bay
}
function architecture(parent){
 const city=group(parent,'Riverside · relief city')
 const r=seeded(673311)
 const concrete=[0x23334b,0x283749,0x34374b,0x3f4050,0x474150,0x25263a].map(v=>finish(v,.47,.37))
 const windows=[0x19253a,0x33425a,0x435160,0xffc578,0xc57944,0x656275,0xffe4b1].map(v=>flat(v))
 const podium=finish(0x30384b,.49,.4)
 function block(x,y,w,d,h){
  const o=group(city,'Tower',x,y,.004)
  box(o,concrete[Math.floor(r()*6)],0,0,h/2,w,d,h)
  box(o,slate,0,0,h+.009,w*1.02,d*1.02,.026)
  if(h>.43)box(o,concrete[5],.05*w,0,h+.055,w*.69,d*.67,.092)
  const b=r()
  if(b>.5)box(o,b>.8?bulbs:steel,0,-d*.5,h-.026,w,.009,.012)
  for(let z=.09;z<h-.02;z+=.146){
   const n=Math.max(2,Math.floor(w/.152))
   for(let i=0;i<n;i++){
    const paint=windows[Math.floor(r()*(r()>.56?7:4))]
    box(o,paint,((i+.5)/n-.5)*w,-.502*d,z,w*.72/n,.012,.062)
   }
   for(const s of [-1,1])box(o,windows[Math.floor(r()*5)],s*w*.503,0,z,.012,d*.74,.052)
  }
 }
 function tree(x,y,size=1){
  const h=(.197+r()*.19)*size
  box(city,concrete[4],x,y,h*.43,.026,.024,h*.83)
  for(let i=0;i<4;i++){
   const o=make(city,pine,crown[Math.floor(r()*3)],x+h*.19*Math.sin(i*2.095),y+h*.221*Math.cos(i*2.095),h+.22*h*(i===3))
   o.scale.set(h*.37,h*.32,h*.41);o.rotation.z=r()*4
  }
 }
 function streetlight(x,y,h=.374){
  box(city,rail,x,y,h/2,.011,.012,h)
  box(city,bulbs,x,y,h,.046,.044,.028)
  flare(city,x,y,h,.253,warm,.54)
  soft(city,x,y,.036,.62,.61,.29,0xff7c22,true)
 }
 box(city,road,0,-6.343,-.059,30,17.663,.118)
 box(city,podium,0,2.46,.028,30,.109,.098)
 box(city,bulbs,0,2.4,.078,30,.012,.012)
 for(let x=-15;x<16;x+=1.27){
  block(x,10+r(),1.16,1,1+r()*2.7)
  block(x,8+r(),.5+r()*.62,.89,.34+r()*1.41)
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=s*(4.75+i*1.44)
  for(let j=-4;j<3;j++){
   const y=j*1.41-.43
   box(city,slate,x,y,.013,1.3,1.26,.024)
   block(x,y,.8+.31*r(),.8+.33*r(),(x<0&&j>=0?.52:1)*(.48+1.4*r()))
   tree(x-s*.55,y-.56)
  }
 }
 for(const [x,y,w,d,h]of [[-3.74,-2.11,.74,1.35,.38],[-2.9,-1.99,.61,1.24,.28],[-3.87,1,.72,1.51,.5],
  [3.45,.27,.79,.9,.72],[3.57,-1.76,1.06,.82,.33],[2.21,-2.34,1.04,.82,.33],[3.37,1.69,1,.77,.6]]){
  box(city,pavement,x,y,.02,w+.18,d+.18,.044);block(x,y,w,d,h)
 }
 for(const s of [-1,1]){
  for(let i=-5;i<=5;i++){
   const x=i*.625
   box(city,trim,x,-1.34+s*.37,.006,.23,.014,.006)
   if(Math.abs(i)>2)box(city,trim,x,1.63+s*.31,.006,.237,.014,.006)
  }
 }
 for(let j=0;j<7;j++)box(city,trim,.458,.065+j*.095,.008,.19,.039,.009)
 for(const [x,y] of [[-1.7,-1.12],[-2.72,-.43],[-2.49,1.14],[2.8,1.15],[2.8,-1.1],[.645,-.86],[.62,.91],[-.19,.94],[-.94,.98],[-1.6,.94]]){
  tree(x,y,1.23);tree(x+.246,y-.128,.86)
 }
 for(let i=-5;i<=6;i++)tree(i*.738,2.204,.945)
 for(const [x,y]of [[-1.52,-2.28],[-1.62,-1.07],[-2.98,-.785],[-.23,.881],[.54,-.55],[1.64,-.81],[2.77,-.86],[3.68,.95],[-3.18,1.45],[1.29,2.19]])streetlight(x,y)
 for(let i=-8;i<9;i++)box(city,spoke,i*.479,2.369,.095,.052,.012,.035)
 box(city,pavement,-1.771,-.021,.049,1.78,1.45,.099,.092)
 box(city,slate,-1.771,-.02,.097,1.75,1.42,.012,.006)
 for(let i=0;i<7;i++)box(city,steel,-1.771,-.67+.2*i,.104,1.644,.011,.006)
 batch(city)
}
function diner(parent){
 const cafe=group(parent,'The riverside diner',1.696,.126,0)
 const coffee=finish(0x5c332c),sauce=finish(0xcf3928).clone(),cream=finish(0xffe0a8)
 const glass=flat(0xffae50),shade=flat(0x844527)
 box(cafe,slate,0,0,.042,2.034,1.53,.084,.033)
 box(cafe,cream,0,.022,.417,1.79,1.034,.709,.02)
 box(cafe,coffee,0,.022,.706,1.94,1.15,.126,.02)
 for(const s of [-1,1]){
  box(cafe,glass,s*.902,.041,.36,.024,.933,.489)
  box(cafe,coffee,s*.923,.041,.426,.022,.979,.038)
  for(let i=-2;i<=2;i++)box(cafe,coffee,s*.919,.027+i*.217,.36,.019,.018,.489)
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.29
  box(cafe,i===1?shade:glass,x,-.506,.37,.26,.021,.466)
  box(cafe,coffee,x+.131,-.528,.372,.023,.023,.492)
  box(cafe,bulbs,x,-.522,.527,.213,.028,.021)
 }
 box(cafe,coffee,0,-.529,.257,1.79,.029,.018)
 box(cafe,coffee,0,-.538,.132,1.79,.06,.088)
 box(cafe,cream,0,0,.786,1.953,1.172,.058,.025)
 box(cafe,bulbs,0,-.588,.785,1.95,.012,.016)
 box(cafe,slate,0,0,.821,1.89,1.1,.026,.012)
 for(let i=0;i<17;i++){
  const x=(i-8)*.107
  const mat=i%2?cream:sauce
  box(cafe,mat,x,-.624,.604,.108,.283,.023).rotation.x=.385
  box(cafe,mat,x,-.752,.529,.106,.024,.082,.009)
 }
 for(let s of [-1,1]){
  flare(cafe,s*.68,-.63,.286,.78,0xff8726,.43)
  soft(cafe,s*.64,-.764,.026,1.36,.96,.38,0xff7c1d,true)
 }
 const meals={bun:burger(cafe,.541),cafe:meal(cafe,'cafe'),bread:meal(cafe,'bread'),hot:meal(cafe,'hot')}
 for(const g of Object.values(meals))g.position.set(-.427,-.146,.866)
 sign(cafe,spoke,-.428,-.146,.851,.327,.011)
 soft(cafe,-.436,-.146,.852,.97,.92,.82,0xff7a1b,true)
 const plates=Object.values({...food,...Object.fromEntries(Object.entries(nearby).map(([k,v])=>[k+'-alt',v]))}).map(item=>{
  const tag=label(cafe,item.sign,'#ffedbd',1.24,.156)
  tag.position.set(0,-.562,.715)
  return {tag,item}
 })
 function specialize(taste,other){
  for(const [key,g]of Object.entries(meals))g.visible=key===taste
  for(const {tag,item}of plates)tag.visible=item===placeFor(taste,other)
  sauce.color.setHex(({cafe:0x178375,bread:0xc96c2e,hot:0xc74032,bun:0xcf3928})[taste])
 }
 specialize('bun',false)
 const pin=drop(cafe);pin.position.set(-.421,-.14,1.34)
 pin.scale.setScalar(.885)
 return {pin,cafe,specialize}
}
function drawRoute(parent,coords){
 const path=new T.CatmullRomCurve3(coords.map(([x,y])=>new V(x,y,.022)),false,'catmullrom',.45)
 const pipes=[tube(parent,green,path,.026,188),tube(parent,flat(0xbaff29,.42,true),path,.052,188),tube(parent,flat(0x92ff16,.107,true),path,.12,188)]
 const nodes=Array.from({length:7},(_,i)=>flare(parent,0,0,0,.423,0xbcff31,.37))
 return {path,tick(time,alpha,active){
  for(const o of pipes){
   o.visible=active;o.geometry.setDrawRange(0,Math.floor(188*alpha)*42)
  }
  nodes.forEach((o,i)=>{
   const k=(i/7+time*.056)%1
   o.visible=active&&k<alpha
   if(o.visible)path.getPointAt(k,o.position)
  })
 }}
}
export function makeMap(root,vehicle){
 const view=group(root,'Riverside · mini city')
 view.visible=false
 const water=shore(view)
 architecture(view)
 batch(view)
 const {pin,cafe,specialize}=diner(view)
 const line=drawRoute(view,[[-1.55,-4.58],[-1.32,-2.97],[-.66,-1.97],[-.28,-1.46],[.215,-1.02],[.274,.129],[.402,.729],[.936,1.13],[1.96,1.483],[2.59,1.819],[2.58,2.261]])
 const direct=drawRoute(view,[[-1.55,-4.58],[-1.32,-2.97],[-.66,-1.97],[-.28,-1.46],[-.115,-.8],[-.18,.271],[-.245,1.163],[-.445,2.16]])
 const surface=drawRoute(view,[[-1.55,-4.58],[-1.32,-2.97],[-.66,-1.97],[-.3,-1.46],[-.2,-.89],[-.35,.35],[-.56,1.24],[-1.04,1.54],[-2.36,1.62],[-3.81,1.62],[-5.29,1.62]])
 const shortest=drawRoute(view,[[-1.32,-4.58],[-.958,-2.94],[-.563,-2],[-.245,-1.42],[-.045,-.5],[.066,.534],[.063,1.36],[.07,2.16]])
 const alternatives={direct,fast:direct,free:surface,short:shortest}
 const tours={
  west:drawRoute(view,[[-1.14,-2.44],[-.69,-1.9],[-.28,-1.36],[.24,-.73],[.23,.22],[-.29,1.19],[-.96,1.59],[-1.92,1.67],[-2.94,1.67]]),
  east:drawRoute(view,[[-1.14,-2.44],[-.69,-1.9],[-.28,-1.36],[.24,-.73],[.23,.22],[.58,1.09],[1.73,1.57],[2.28,1.79],[2.52,2.04]]),
  south:drawRoute(view,[[-2.35,-1.21],[-1.28,-1.26],[-.27,-1.26],[.14,-.88],[.265,-.05],[.29,.54],[-.18,1.27],[-.58,1.72],[-1.263,1.8]])
 }
 const stops=[.31,.58,.976].map((u,i)=>{
  const g=group(view,'Weekend stop '+(i+1))
  const spot=sign(g,flat(0xffdb7e).clone(),0,0,.03,.166,.014)
  tube(g,flat(0xffdf78),[[0,0,0],[0,0,.24],[0,0,.451]],.011,6)
  const pin=group(g,'Tour index',0,0,.561)
  ball(pin,flat(0xffd265),0,0,0,.154,.051,.154)
  const num=label(pin,String(i+1),'#2b2114',.512,.262)
  num.position.set(0,-.06,0);pin.rotation.x=-.48
  return {g,spot,u,pin}
 })
 const dest=group(view,'Restaurant · arrival circle',.312,.197,.044)
 const beacon=sign(dest,spoke,0,0,.012,.176,.012)
 const highlight=soft(dest,0,0,.008,.85,.85,.46,0xff9c1b,true)
 const deck=soft(view,-1.76,-.02,.109,1.07,.56,.77)
 const accent=group(view,'River halo')
 const rim=tube(accent,flat(0xf4ffb4,.75,true),[[-6,-1.6,.01],[-5.2,-1.61,.01],[-4.46,-1.86,.01]],.01)
 let entering=false,directSelected=false,route=false,running=false,progress=0,arrived=false,preview=false
 let plan='direct',offer=false
 let taste='bun',alt=false,weekend=''
 const resetTrip=()=>{running=false;progress=0;arrived=false;preview=false;offer=false}
 function enter(id,joined,fromPass=false){
  entering=fromPass;view.position.z=0;pin.visible=true
  view.visible=id==='nav';running=false;preview=false;offer=false
  if(fromPass||joined){
   resetTrip();route=!!joined;directSelected=false;plan='direct'
  }
 }
 function act(k,value){
  if(k==='restaurant'||k==='weekend'&&Object.hasOwn(weekends,value)){
   weekend=k==='weekend'?value:''
   const key=weekend?weekends[value].food:value?.taste||value
   taste=Object.hasOwn(food,key)?key:'bun'
   alt=!weekend&&!!value?.alt
   specialize(taste,alt)
   resetTrip();route=!!weekend;directSelected=false;plan='direct';return
  }
  if(k==='offer-free'){offer=true;return}
  if(k==='decline-free'){offer=false;return}
  if(k==='join'||Object.hasOwn(alternatives,k)){
   resetTrip();weekend='';route=k==='join';directSelected=!route;plan=route?'direct':k
  }else if(k==='drive-map'){
   offer=false
   if(!route)directSelected=true
   if(arrived){progress=0;arrived=false}
   running=!running
  }else if(k==='shop')preview=!preview
 }
 function frame(f){
  const cross=f.pass>0&&f.grow>0
  view.visible=f.mode==='nav'||cross
  if(!view.visible)return
  if(running){
   progress=Math.min(1,progress+f.dt/(weekend?17:11))
   if(progress>=1){arrived=true;running=false}
  }
  const show=cross?curve(.3,.98,f.grow):f.reduced||entering?1:curve(0,1.42,f.age)
  const loaded=curve(0,.91,show)
  const t=f.reduced?0:f.t
  view.scale.z=cross?.037+.963*f.grow:.32+.68*loaded
  view.position.z=cross?-.021*(1-curve(.24,.6,f.grow)):0
  pin.visible=!cross&&!weekend
  water.material.map.offset.x=t*.005
  const stage=cross||route||!directSelected
  const chosen=weekend?tours[weekends[weekend].path]:stage?line:alternatives[plan]
  for(const segment of [line,direct,surface,shortest,...Object.values(tours)])segment.tick(t,show,segment===chosen)
  const path=chosen.path
  const u=weekend?.976*progress:stage?mix(.355,.606,cross?0:progress):mix(plan==='free'?.247:.411,plan==='free'?.81:.97,progress)
  for(const stop of stops){
   stop.g.visible=!!weekend
   if(!stop.g.visible)continue
   path.getPointAt(stop.u,stop.g.position)
   stop.g.scale.setScalar(Math.max(.001,curve(stop.u*.72,stop.u,show)))
   stop.spot.material.color.setHex(u>=stop.u?0xbfff68:0xffdb7e)
   stop.pin.position.z=.56+.041*Math.sin(t*2.5+stop.u*4)
  }
  const pose=path.getPointAt(u),dir=path.getTangentAt(u)
  vehicle.position.copy(pose).applyAxisAngle(up,alpha);vehicle.position.z=.034
  vehicle.rotation.z=Math.atan2(dir.y,dir.x)+alpha;vehicle.scale.setScalar(.245)
  pin.position.z=1.351+.041*Math.sin(t*2.233);pin.rotation.z=.22*Math.cos(t*1.61)
  pin.scale.setScalar((.86+.086*Math.sin(t*2.1))*(route?1.09:.96))
  dest.visible=stage&&!weekend;beacon.scale.setScalar(1.01+.136*Math.sin(t*3.4))
  const lean=.115*Math.sin(t*.784)
  const x=-1.753+.343*Math.sin(t*.88)
  deck.position.x=x
  let center=new V(.036,.042,.246),point=new V(.55,-7.82,4.73)
  if(weekend){
   center.set(-.72,-.546,-.121);point.set(-.49,-6.28,8.04)
   if(preview){center.lerp(pose,.49);point.lerp(pose.clone().add(new V(.79,-5.24,3.74)),.65)}
  }else if(preview){center=new V(1.386,.094,.914);point=new V(.333,-4.662,2.671)}
  else if(progress>0&&!cross){
   const k=curve(0,.68,progress)
   point.x+=.518*k;point.y+=1.613*k;center.x+=.356*k;center.y+=1.236*k
   if(plan==='free'){const shift=Math.min(0,pose.x+.29)*.76;point.x+=shift;center.x+=shift}
  }
  const actors={
   atlas:{loc:new V(x,-.041,.109*view.scale.z),k:1.033,skate:true,yaw:.426+lean,boardTurn:-.39,travel:x,gaze:.371,bank:-.132,detail:true,carve:.81,reach:.233},
   milo:{loc:new V(2.131,.143,.846*view.scale.z),k:1.148,role:'point',yaw:-.31,gaze:-.411,bank:.239+.045*Math.sin(t*1.65),joy:.95*curve(.28,.878,Math.cos(t*1.474)),detail:true}
  }
  return {view:{point,center,fov:31.6},actors}
 }
 return {enter,frame,act,pin,state:()=>({route,direct:directSelected,running,progress,arrived,preview,plan,offer,taste,alt,weekend}),tap(picker){
  if(!view.visible||!pin.visible)return false
  if(picker.intersectObject(cafe,true).length){act('shop');return true}
  return false
 }}
}
