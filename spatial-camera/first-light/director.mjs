import * as T from '../vendor.mjs?v=r13a'
import {smooth,mix} from './motion.mjs'
// Fractional frame positions are restricted to the current cut. Unsmoothed markers
// are used through the three very fast passes where even one frame matters.
export function direct(cam,st,time,f,tracks,hull){
 const id=+time.id
 const rows=id>=44?tracks['44'].concat(tracks['45']):tracks[time.id]
 const j=f-.5-(id>=44?463:time.start)
 const tag=(k,x=j)=>{
    let i=Math.floor(x),a=rows[Math.max(0,i)]?.[k],b=rows[Math.min(rows.length-1,i+1)]?.[k]
    return a==null?b:b==null?a:mix(a,b,x-i)
 }
 const val=(k,x=j)=>.25*(tag(k,x-1)??tag(k,x))+.5*tag(k,x)+.25*(tag(k,x+1)??tag(k,x))
 const s=(a,b)=>smooth(a,b,j)
 const curve=(...keys)=>{
    for(let i=2;i<keys.length;i+=2)if(j<=keys[i])return mix(keys[i-1],keys[i+1],Math.max(0,(j-keys[i-2])/(keys[i]-keys[i-2])))
    return keys.at(-1)
 }
 let {a,b,px,py,bank,f:fov}=st
 let pin,fit,center
 const eye=(xyz,x,y)=>pin={xyz,x,y}
 const fl=[2.033,.694,.632],fr=[2.033,-.694,.632]
 const fw=[1.48,.894,.336],rw=[-1.39,.894,.336]
 if(id===4){
    a=[4.29-.087*st.t,-.084+.135*st.t,.401+.05*st.t]
    b=[2.03,0,.64];fov=25;px=.531-.015*st.t;py=.425-.005*st.t
    st.smoke=.21
 }else if(id===5){
    const x=12.89-j*1.309-.22*Math.max(0,j-6)**2
    a=[x,1.36,.48+.153*s(5,7)];b=[x-6,1.36,.48+.153*s(5,7)];fov=31;st.smoke=.4;st.sun=[-.35,-1,.27]
    px=.835;py=.515
    if(j<6.97){
      const z=Math.min(6,j)
      eye(fl,tag("rx",z)+.046*s(1,6)-.266*Math.max(0,j-6),tag("ly",z))
    }
    if(j>6.94)px=curve(6.94,.884,7.4,.909,8,.991,9,.962,10,.72)
 }else if(id===9){
    fit=val("w");center=[val("x"),val("y")]
    st.smoke=.38
 }else if(id===10){
    const z=s(0,10)
    a=[-.005-.51*z-.18*st.t,1.388+.072*z,.129]
    b=[-1.39,.91,.336];fov=24-3*z;px=curve(0,.735,4,.63,9,.482,19,.437,30,.38,39,.292)
    py=curve(0,.28,6,.18,12,.16,39,.17)
    eye(rw,val("rwx"),val("rwy"));fov=21.6-2.37*z;st.speed=.44;st.smoke=.65;st.sun=[-.23,.72,.52]
 }else if(id===11||id===30){
    let k=id===30?19-j:j
    const end=smooth(19,35,k)
    let x=-2.68-.009*k-1.77*end
    a=[x,1.62,.10];b=[x+1.17,.51,.266];fov=22.9+4.1*end;px=.398+.158*end;py=.6-.08*end
    if(id==30)px-=.085*s(18,32);st.smoke=.094;st.speed=.9;st.sun=[-.52,.83,.31]
 }else if(id===12){
    eye(fl,val("rx"),val("ly"));fov=20;st.light=.806
 }else if(id===15){
    const d=curve(0,3.12,7,2.62,11,3.82,16,4.71,20,5.32,24,5.01,29,4.4)
    const y=curve(0,3.8,7,3.6,11,2.28,16,1.13,20,.10,24,-1.42,29,-2.36)
    a=[-d,y,.57];b=[-.86,0,.64];fov=curve(0,36,7,31,11,35,15,42,20,38.9,24,37,29,35.74)
    st.smoke=.39;st.offset=-.16
    st.sun=[1,-.094,.205]
    if(j<15.4)eye(fw,j<5?1.24-.0708*j:val('fwx'),j<5?.456:val('fwy'))
    else{
       let x=(val('lx',Math.max(16,j))+val('rx',Math.max(16,j)))/2
       eye([-2.17,0,.911],x+.061*Math.max(0,16-j)-.046*s(21,29),val("ly",Math.max(16,j))-.008)
    }
 }else if(id===16){
    eye(fw,val("fwx"),val("fwy"));fov=26.4;st.speed=1.35;a=[1.45,2.06,.34];b=[1.48,.88,.335]
 }else if(id===19){
    st.sun=[-.51,-.88,.23];st.light=.881
    const angle=curve(0,-.436,5,-.265,8,-.079,11,.16,16,.49,20,.688,25,.846,30,.994,32,1.14,34,1.34,36,1.47,39,1.63,41,1.69)
    const dist=curve(0,2.003,5,1.72,9,1.66,13,1.59,17,1.46,22,1.62,28,1.82,32,1.59,36,1.39,41,1.5)
    const x=1.968-curve(0,0,29,0,31,.093,33,.242,34,.465,35,.995,36,1.88,37,2.878,38,3.311,39,4.1,40,5.09,41,6.1)
    a=[x+Math.cos(angle)*dist,Math.sin(angle)*dist,.335+.117*s(11,26)]
    b=[x,0,.51];fov=33+8*s(30,36)
    if(j<32.77)eye(fl,val("rx",Math.min(j,32))-.395*Math.max(0,j-32)-.022*(1-s(6,9)),val("ly")+.027-.058*s(6,15))
    else if(j<34)eye(fw,curve(33,.68,34,.50),curve(33,.66,34,.67))
    else{
      const k=s(34,35)
      const q=curve(34,1.48,35,.96,36,.142,37,-.878,38,-1.316,39,-2.633,40,-3.396,41,-4.35)
      a=[q+.192*(1.-k),1.754-.207*(1.-k),.45]
      b=[q,0,.445]
      fov=39+2*k
      if(j<=36)eye(fw,curve(34,.5,35,.06,36,-.683),curve(34,.67,35,.72,36,.732))
      else {px=.5;py=.57}
    }
 }else if(id===20){
    a=[4.61-.19*s(0,7),10.1,.65];b=[0,0,.62];fit=val('w')
    center=[val('x'),val('y')-.004];st.speed=.019;st.light=1.26;st.sun=[-.24,.55,.77]
 }else if(id===31){
    bank+=.109;eye(fl,val("rx"),val("rly"));st.smoke=.42;st.sun=[-.57,-.82,.25]
 }else if(id===35){
    a=[3.09+1.92*st.t,9.8-5.89*st.t,.388];b=[.1,0,.58]
    fit=val("w")+.104*s(2,27)
    eye(fw,val('fwx'),val('fwy'));st.smoke=.48
 }else if(id===36){
    a=[.513-.085*st.t,1.346,.682];b=[1.093,.916,.688];eye([1.093,.90,.687],.636,.519);fov=14.2
    st.light=.784;st.sun=[.41,.64,.82]
 }else if(id===38){
    a=[-5.6-.013*j-14.2*s(28,53)**2,0,.277+.41*s(27,43)]
    b=[-1.59,0,.61];fit=val('w')
    const z=s(30,36)
    const y=val('ly',Math.min(37,j))+.006
    eye([-2.18,0,.887],val('x'),mix(y,val('y')-.017,z))
    st.offset=-.29;st.smoke=.36;st.sun=[.56,1,.57]
 }else if(id===39){
    a=[7.2-6.39*st.t,5.61+2*st.t,.70];b=[0,0,.63]
    fit=curve(0,.648,1,.737,2,.76,3,.75,4,.72,6,.65)
    eye(fw,val('fwx'),val('fwy'));st.light=1.15
 }else if(id===41){
    st.smoke=.18;fov=48
    const elev=curve(0,1.53,3,1.500,5,1.223,7,.982,9,.746,10,.573,11,.468,12,.38,14,.263,16,.165,19,.10,21,.066)
    const d=j<=9?curve(0,2.04,5,2.06,7,1.903,9,1.63):1.296/(tag('d')*1.5831)
    const base=curve(0,4.12,3,2.37,4,1.76,5,.89,6,-.084,7,-1,8,-1.89,9,-2.19)
    b=[base,0,.89]
    a=[base-d*Math.cos(elev),.003+.051*s(4,9),d*Math.sin(elev)+.89]
    if(j<8.93){
        eye([2.26,0,.668],curve(0,.336,3,.34,4,.327,5,.265,6,.224,7,.245,8,.357,9,.346),curve(0,2.,2,1.35,3,.886,4,.49,5,.293,6,.209,7,.175,8,.219,9,.25))
    }else{px=(tag('lx')+tag('rx'))*.5;py=tag('ly')}
 }else if(id===43){
    a=[-2.145-.16*st.t,-1.992+.37*st.t,.946-.115*st.t];b=[-2.05,-.547,.993];fov=19.8-4*st.t;eye([-2.18,-.645,.892],val("lx")+.026,val("ly"));st.light=1.04
 }else if(id>=44){
    fit=val('w');center=[val('x'),val('y')]
    st.smoke=.28;st.sun=[-1,0,.125];a[2]=.373
 }
 cam.position.set(...a);cam.up.set(0,0,1);cam.lookAt(...b);cam.rotateZ(bank)
 cam.updateMatrixWorld(true)
 const vp=new T.Matrix4(),v=new T.Vector3()
 function project(){
   cam.fov=fov;cam.updateProjectionMatrix()
   vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 }
 project()
 if(fit){
   let l=2,r=-2,t=2,d=-2
   for(const pt of hull){
      v.copy(pt).applyMatrix4(vp)
      l=Math.min(l,v.x);r=Math.max(r,v.x);d=Math.max(d,v.y);t=Math.min(t,v.y)
   }
   const zoom=(r-l)/(2*fit)
   if(center){px=center[0]-(r+l)*.25/zoom;py=center[1]+(d+t)*.25/zoom}
   fov=2*Math.atan(Math.tan(fov*Math.PI/360)*zoom)*180/Math.PI
   project()
 }
 if(pin){
    v.set(...pin.xyz).applyMatrix4(vp)
    px=pin.x-v.x*.5;py=pin.y+v.y*.5
 }
 if(!Number.isFinite(px+py+fov))throw Error('non-finite framing at '+f)
 cam.projectionMatrix.elements[8]=1-2*px;cam.projectionMatrix.elements[9]=2*py-1
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 Object.assign(st,{a,b,bank,px,py,f:fov})
}
