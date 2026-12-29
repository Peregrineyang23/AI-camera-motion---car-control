// All forms share particle indices. XYZ uses the same units and Y axis as the lighthouse.
const PharosShapes=(()=>{
  const {sin,cos,PI,abs,max,min,sqrt}=Math;
  const TAU=PI*2;
  let seed;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // Cool graphite shadows and pearl rims share a single warm light.
  // Material indices keep their original role; intensity carries the form.
  const graphite=[.251,.302,.356],ice=[.492,.593,.675],frost=[.826,.885,.93];
  const gold=[.794,.72,.626],warm=[.96,.903,.806];
  // Two independent bags. Each 20 gold or blue particles get one rich
  // tint, two softer ones and seventeen untouched samples. Shuffle only at
  // construction, without advancing the random sequence used by geometry.
  const patina=[[1,.718,.23],[1,.817,.528],[.205,.672,1],[.533,.788,1]];
  const luminance=([r,g,b])=>.213*r+.715*g+.072*b;
  function shades(rgb){
    const [r,,b]=rgb;
    if(abs(r-b)<=.15*max(r,b))return [rgb,rgb,rgb];
    const k=b>r?2:0;
    return [...patina.slice(k,k+2).map(col=>{
      const power=luminance(rgb)/luminance(col);
      return col.map(c=>c*power);
    }),rgb];
  }
  function accents(a,stride=12,channel=4){
    const bags=[new Int32Array(20),new Int32Array(20)];
    const counts=[0,0],states=[217,5261];
    function apply(family){
      const n=counts[family],rich=Math.round(.05*n),soft=Math.round(.10*n);
      const bag=bags[family];
      for(let j=0;j<rich+soft;j++){
        states[family]=(Math.imul(states[family],1664525)+1013904223)>>>0;
        const pick=j+Math.floor(states[family]/4294967296*(n-j)),k=bag[pick];
        bag[pick]=bag[j];
        // Match the old luminance so a change of hue does not flare white.
        const col=patina[2*family+Number(j>=rich)];
        const power=(.213*a[k]+.715*a[k+1]+.072*a[k+2])/luminance(col);
        a[k]=col[0]*power;a[k+1]=col[1]*power;a[k+2]=col[2]*power;
      }
      counts[family]=0;
    }
    for(let k=channel;k<a.length;k+=stride){
      const r=a[k],b=a[k+2];
      if(abs(r-b)<=.15*max(r,b))continue; // keep silver and ivory neutral
      const family=Number(b>r);
      bags[family][counts[family]++]=k;
      if(counts[family]===20)apply(family);
    }
    apply(0);apply(1);
  }
  // Bound solid particles before the surrounding sparks are added. Small cells
  // keep the skyline and the car framed tightly as their silhouettes turn.
  function envelope(points,count){
    const cells=new Map(),corners=[];
    for(let i=0;i<count*12;i+=12){
      if(points[i+3]===2||points[i+3]===3||points[i+3]===10)continue;
      const key=Math.floor(points[i]/64)*1024+Math.floor(points[i+1]/64)*32+Math.floor(points[i+2]/64);
      const cell=cells.get(key);
      if(!cell)cells.set(key,[points[i],points[i+1],points[i+2],points[i],points[i+1],points[i+2]]);
      else for(let a=0;a<3;a++){
        cell[a]=min(cell[a],points[i+a]);
        cell[a+3]=max(cell[a+3],points[i+a]);
      }
    }
    for(const c of cells.values())for(const x of [0,3])for(const y of [1,4])for(const z of [2,5])
      corners.push(c[x],c[y],c[z]);
    return new Float32Array(corners);
  }
  function array(count){
    const a=new Float32Array(count*12),mask=new Uint8Array(count);
    a.joints=new Uint8Array(count);
    let n=0;
    function add(x,y,z,kind,color,power,size,nx=0,ny=0,nz=0,accent=false,joint=0){
      if(n>=count)return;
      a.joints[n]=joint;
      mask[n]=accent?2:1;
      let i=n++*12;
      a[i++]=x;a[i++]=y;a[i++]=z;a[i++]=kind;
      a[i++]=color[0]*power;a[i++]=color[1]*power;a[i++]=color[2]*power;a[i++]=size;
      a[i++]=nx;a[i++]=ny;a[i++]=nz;a[i]=random();
    }
    function finish(kind){
      // Sparse sparks share the silhouette, but stay separate from its surface.
      const top=n;
      a.hull=envelope(a,top);
      // Keep filler out of the silhouette, even after the particle shuffle.
      a.surface=mask;
      while(n<count){
        const k=Math.floor(random()*top)*12,r=5+random()**3*59,b=random()*TAU;
        add(a[k]+cos(b)*r,a[k+1]+(random()-.6)*r*1.5,a[k+2]+sin(b)*r,kind,
            random()<.46?gold:ice,(kind>=7?.54:1)*(.08+random()*.29),.6+random()**4*1.48,0,0,0,false,a.joints[k/12]);
      }
      accents(a);
      mask.fill(0,top);
      for(let i=n-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        const h=a.joints[i];a.joints[i]=a.joints[j];a.joints[j]=h;
        const m=mask[i];mask[i]=mask[j];mask[j]=m;
        for(let k=0;k<12;k++){const temp=a[i*12+k];a[i*12+k]=a[j*12+k];a[j*12+k]=temp}
      }
      return a;
    }
    return {add,finish};
  }
  // Point samples from RBLXSupercars' 2024 Tesla Model 3 (CC BY 4.0). See README.
  const axle={c:cos(.61),s:sin(.61),u:cos(.151),v:sin(.151),centers:[173.5,-162.89],height:40.41};
  function car(count,bytes){
    seed=419;
    const {add,finish}=array(count),view=new DataView(bytes);
    const {c,s,u,v}=axle;
    // The glazing and shoulder each span the entire side. No handles, seams
    // or pillar returns. Only tyres, rims and paired spokes rotate.
    const materials=[
      [ice,.427,1.31],[frost,.891,1.50],[ice,.23,1.03],[ice,.29,1.25],
      [frost,1.14,1.68],null,[warm,.76,1.36],[frost,.88,1.55],
      [frost,.86,1.46],[frost,.76,1.42],[ice,.61,1.39],[ice,.48,1.29]];
    const rear=warm;
    for(let i=0;i<bytes.byteLength;i+=10){
      const x=view.getInt16(i,true)*.0117,y=view.getInt16(i+2,true)*.0117,z=82-view.getInt16(i+4,true)*.0117;
      const nx=view.getInt8(i+6)/127,ny=view.getInt8(i+7)/127,nz=-view.getInt8(i+8)/127;
      const depth=s*x+c*y,nd=s*nx+c*ny;
      const tag=view.getUint8(i+9),kind=tag&15,[tint,intensity,size]=materials[kind];
      const color=kind===4&&x<0?rear:kind===0&&random()<.068?frost:tint;
      const band=sin((82-z-.039*x)*.085);
      const shine=kind===0?.78+.24*abs(ny)+.17*ny*ny*band:kind===4&&x<0?.76:1;
      const link=kind===4?(x>0?3:4):kind===7?5:tag>>4;
      add(-c*x+s*y,176+u*z+v*depth,depth*u-z*v,5,color,
          intensity*shine*(.43+random()*.84),size*(.65+random()*.72),-c*nx+s*ny,u*nz+v*nd,nd*u-nz*v,kind===1||kind===7||kind===8,link);
    }
    return finish(5);
  }
  // Upright P17. Each nine-byte sample ends in a joint, normal sign
  // and three-bit enamel palette. Only the outer surface is retained.
  function guardian(count,bytes){
    seed=1705;
    const {add,finish}=array(count),view=new DataView(bytes);
    const palette=[
      [graphite,.375,1.28],[graphite,.76,1.31],[ice,.56,1.42],[ice,.875,1.51],
      [ice,.729,1.56],[[.57,.793,.89],1.58,1.98],[warm,1.12,1.8],[frost,.87,1.6]];
    for(let i=0;i<bytes.byteLength;i+=9){
      const mode=view.getUint8(i+8);
      const x=view.getInt16(i,true)*.00925,y=151+view.getInt16(i+2,true)*.00925,z=view.getInt16(i+4,true)*.00925;
      const nx=view.getInt8(i+6)/127,ny=view.getInt8(i+7)/127,nz=(mode&8?-1:1)*sqrt(max(0,1-nx*nx-ny*ny));
      const enamel=mode&7,[col,power,size]=palette[enamel];
      // Leave negative space for the illuminated bay number.
      const badge=(mode>>4)===1&&abs(x)<12.4&&y>13&&y<35&&z>52;
      const tone=badge?.07:enamel===0&&(mode>>4)<7?1.51:1;
      add(x,y,z,7,col,power*tone*(.44+.86*random()),size*(.65+.74*random()),nx,ny,nz,enamel===5,mode>>4);
    }
    // A small stencil on the central chest plate, following its slope.
    for(const path of [[[-9,21],[-5,17],[-5,31]],[[0,17],[9,17],[2,31]]]){
      for(let j=1;j<path.length;j++){
        const [x0,y0]=path[j-1],[x1,y1]=path[j],n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);
        for(let h=0;h<n;h++){
          const x=x0+(x1-x0)*h/n+.51*(random()-.5),y=y0+(y1-y0)*h/n+.51*(random()-.5);
          add(x,y,70.5+(y-31)*.31,7,frost,1.19+.53*random(),1.81,0,-.3,.954,true,1);
        }
      }
    }
    return finish(7);
  }
  // LABUBU in stardust. Keep the waving silhouette in the coordinates
  // of the supplied portrait before rotating its 3D surfaces into world units.
  function companion(count){
    seed=93017;
    const {add,finish}=array(count);
    const coat=ice,fleece=frost,skin=gold,peach=warm;
    const border=gold,face=ice,ivory=warm,nose=frost,rose=gold;
    const pose=-.042;
    const ct=cos(pose),st=sin(pose);
    const unit=.455;
    const pow=(x,k)=>Math.sign(x)*abs(x)**k;
    const dust=[];
    let head=true,total=0,joint=2;
    // 8 body, 10 drifting dust, 11 inset surfaces, 12 accents, 13 stars.
    // 14 and 15 are the lid and its highlights on the waving side.
    function grain(x,y,z,nx,ny,nz,col,kind=8,size=1.85,gain=1){
      if(head){
        const dx=x-357,dy=y-553;
        x=357+dx*ct-dy*st;y=553+dx*st+dy*ct;
        const sx=nx;nx=nx*ct-ny*st;ny=sx*st+ny*ct;
      }
      const inv=1/(Math.hypot(nx,ny,nz)||1);
      nx*=inv;ny*=inv;nz*=inv;
      let X=(x-357)*unit,Y=(y-166)*unit,Z=z*unit;
      if(kind===8){
        // Local colour follows the shape in three dimensions.
        const q=sin(.0081*x+.009*y+.012*z+.94*sin(.018*y+.009*z));
        const value=sin(x*.056+y*.047+2.4*sin(y*.034-z*.023)+.6*sin(.086*z));
        const v=random(),light=q+.65*v;
        col=light<-.2?graphite:light<1.07?coat:fleece;
        gain=(.47+.76*v)*(.099+.73*(value*.5+.5)**2+.188*q*q);
        size=1.12+2.31*v**5;
        const edge=max(0,(x-330)/260),loose=random()**5;
        const dis=random()**3*(2+edge*7.4);
        X+=nx*dis+loose*edge*6;Y+=ny*dis-loose*edge*4;Z+=nz*dis;
        if(total%3===0)dust.push(X,Y,Z,nx,ny,nz,joint);
      }else if(kind===11&&col!==face){
        gain*=.214+random()**4*.88;
        size=1.61+random()**4*1.49;
      }
      add(X,Y,Z,kind,col,gain,size*(.89+.23*random()),nx,ny,nz,false,joint);
      total++;
    }
    // A superellipsoid in a local, tilted frame. The normal follows the
    // actual rounded rectangle instead of the underlying unit sphere.
    function shell(n,x,y,z,w,h,d,col,kind=8,tilt=0,k=1){
      const c=cos(tilt),s=sin(tilt);
      for(let i=0;i<n;i++){
        const b=(i+random())/n*2-1,a=i*2.39996323+.007*random(),r=sqrt(1-b*b);
        const u=cos(a)*r,v=sin(a)*r;
        const X=pow(u,k)*w,Y=pow(b,k)*h,Z=pow(v,k)*d;
        const nx=pow(u,2-k)/w,ny=pow(b,2-k)/h,nz=pow(v,2-k)/d;
        const skin=typeof col==='function'?col(X,Y,Z):col;
        if(skin)grain(x+c*X-s*Y,y+s*X+c*Y,z+Z,c*nx-s*ny,s*nx+c*ny,nz,skin,kind);
      }
    }
    // Long rounded ears and recessed inner panels.
    for(const side of [-1,1]){
      joint=side<0?3:4;
      const dx=side*81,tilt=side*.025;
      const e=(n,x,y,z,w,h,d,color,kind)=>shell(n,357+dx+x,y,z,w,h,d,color,kind,tilt,.85);
      e(3600,0,199,-16,74,133,64,coat,8);
      e(1370,0,196,40,46,99,29,skin,11);
      e(506,0,211,63,17,56,9,peach,11);
    }
    joint=2;
    const H=183;
    const faceY=x=>460+12*Math.exp(-((x/42)**2));
    const mask=(x,y)=>abs(x/157)**2.29+abs((y-faceY(x))/123)**2.29;
    const hoodZ=(x,y)=>166*max(.003,1-abs(x/210)**2.32-abs((y-423)/H)**2.32)**(1/2.32);
    const faceZ=(x,y)=>hoodZ(x,y)+5+28*max(0,1-mask(x,y));
    shell(22500,357,423,0,210,H,166,(x,y,z)=>z>0&&mask(x,423+y)<.97?null:coat,8,0,2/2.32);
    // A sparse field defines the curvature without closing the dark face.
    // The features are paths sampled in 3D, with spaces between the flecks.
    function stamp(x,y,col,size,gain,kind=12,offset=4){
      const nx=faceZ(x-1,y)-faceZ(x+1,y),ny=faceZ(x,y-1)-faceZ(x,y+1);
      grain(x+357,y,faceZ(x,y)+offset,nx,ny,2,col,kind,size,gain);
    }
    for(let i=0;i<7300;i++){
      const u=(i+.5)/7300,a=i*2.39996323;
      const x=157*sqrt(u)*pow(cos(a),2/2.29),y=faceY(x)+123*sqrt(u)*pow(sin(a),2/2.29);
      const gap=((abs(x)-70)/48)**2+((y-450)/52)**2;
      const fall=(gap<1||(y>501&&y<566)) ? .007 : .077+.10*u**3;
      stamp(x,y,face,1.09+random()**4*1.19,fall*(.22+random()),11,0);
    }
    function pearls(n,curve,col,size=2,gain=1,scatter=1,kind=12){
      for(let i=0;i<n;i++){
        const t=(i+random()*.43)/n,[x,y]=curve(t);
        const jitter=i%6===1?2.84:.81;
        stamp(x+(random()-.5)*scatter*jitter,y+(random()-.5)*scatter*jitter,
          col,size*(.65+random()*.57),gain*(.58+random()*.66),kind);
      }
    }
    function spark(x,y,col,r=1,kind=13){
      stamp(x,y,col,4.6*r,1.62,kind,7);
      for(const a of [0,PI/2,PI,1.5*PI])for(let j=1;j<=3;j++){
        const d=j*(abs(sin(a))<.1?3.3:4.1)*r;
        stamp(x+cos(a)*d,y+sin(a)*d,col,(3.15-.58*j)*r,1.4-.33*j,kind,7);
      }
    }
    const edge=t=>{
      const x=156*pow(cos(TAU*t),2/2.29);
      return [x,faceY(x)+122*pow(sin(TAU*t),2/2.29)];
    };
    pearls(216,edge,border,2.03,1.03,2.5);
    pearls(260,edge,face,1.45,.46,14);
    const eyeX=70,eyeY=454;
    for(const side of [-1,1]){
      const cx=side*eyeX,cy=eyeY,lid=side<0?14:12,light=side<0?15:13;
      pearls(45,t=>[cx+34*cos(PI*(t*1.8+.11)),cy+42*sin(PI*(t*1.8+.11))],ivory,2.36,1.3,2.7,lid);
      pearls(37,t=>[cx+32*cos(PI*(t*1.73+.48)),cy+39*sin(PI*(t*1.73+.48))],border,1.73,.87,4,lid);
      spark(cx+5,cy-11,ivory,1.48,light);spark(cx-10,cy+10,face,.58,light);
      pearls(14,t=>[cx+side*(21-42*t),388-7*sin(PI*t)+4*t],border,1.85,.87);
      for(let j=0;j<19;j++){
        const a=j*2.4,r=15*sqrt(random());
        stamp(106*side+cos(a)*r,493+sin(a)*r*.52,rose,1.54+random()*.96,.5+.48*random());
      }
    }
    // A nose of silver sparks and nine small points along the smile.
    for(let i=0;i<57;i++){
      const t=random(),w=18*sqrt(1-t);
      stamp((random()*2-1)*w,473+t*25,nose,1.7+random(),.89);
    }
    spark(-6,478,frost,.72);
    const smile=(a,v=0)=>[(137+.81*v)*sin(a),460+(87+v)*cos(a)];
    pearls(85,t=>smile((t-.5)*2.83),border,2.00,1.08,1.3);
    const pitch=2.43/9;
    for(let j=-4;j<=4;j++){
      pearls(14,t=>smile((j+.88*(t-.5))*pitch,2+19*(1-abs(t*2-1)**1.35)),ivory,1.96,1.29,1.02);
    }

    head=false;joint=1;
    // A pear-shaped body and two short feet with three toes each.
    shell(9100,357,721,-7,130,153,107,coat,8,0,.95);
    for(const s of [-1,1]){
      shell(2120,357+s*70,852,0,64,76,72,coat,8,s*.082,.83);
      for(let i=-1;i<=1;i++)shell(250,357+s*70+i*25,919-abs(i)*2,48,16,16,28,skin,11,0,.84);
    }
    // Sweep a single tubular sleeve along a quadratic centre line.
    function sleeve(a,b,c,r0,r1){
      for(let j=0;j<3450;j++){
        const v=(j+random())/3450,q=1-v,t=2.39996323*j;
        const p=a.map((n,i)=>n*q*q+2*b[i]*q*v+c[i]*v*v);
        const dx=q*(b[0]-a[0])+v*(c[0]-b[0]),dy=q*(b[1]-a[1])+v*(c[1]-b[1]);
        const k=cos(t)/(Math.hypot(dx,dy)||1),nx=-k*dy,ny=k*dx,nz=sin(t);
        const r=(r0*q+r1*v)*(1+.085*sin(PI*v));
        grain(p[0]+nx*r,p[1]+ny*r,p[2]+nz*r,nx,ny,nz,coat);
      }
    }
    joint=5;
    const px=122,py=525;
    sleeve([271,643,0],[171,663,23],[px,py+43,55],58,47);
    shell(880,px,py+45,53,47,24,44,coat,8,-.27);
    joint=6;
    shell(960,px,py,68,39,42,26,skin,11,-.37);
    for(let i=-1;i<=1;i++)shell(323,px-13+i*23,py-32+(i===-1?12:i===1?3:0),72,10.7,34,13,skin,11,-.37+i*.10);
    shell(300,px+32,py-10,73,13,24,16,skin,11,.27);
    joint=1;
    // Keep the inside of the bent elbow open. A tight quadratic folds a
    // sleeve this thick back onto itself and produces a hot knot of dots.
    for(let j=0;j<3450;j++){
      const v=(j+random())/3450,theta=-1.98+2.75*v,t=j*2.39996323;
      // Uniform density per unit of surface area, even inside the elbow.
      const ratio=(55-13*v)/65;
      let a=t;
      for(let k=0;k<4;k++)a-=(a+ratio*sin(a)-t)/(1+ratio*cos(a));
      const r=55-13*v,radial=65+r*cos(a);
      const x=cos(theta),y=sin(theta);
      grain(457+radial*x,703+radial*y,7+57*v+sin(a)*r,
        x*cos(a),y*cos(a),sin(a),coat);
    }
    shell(882,487,758,75,34,28,27,skin,11,.77);
    shell(184,494,778,88,19,10,12,skin,11,.61);
    // Sparks move separately and never contribute to the depth silhouette.
    while(total<count){
      const k=Math.floor(random()*dust.length/7)*7;
      const x=dust[k],y=dust[k+1],z=dust[k+2];
      const r=random(),h=sin(.032*y+.017*x+z*.021),v=random(),drift=r*r;
      const spread=drift*(x>32?69:18);
      const x1=x+spread*(1.02+.51*dust[k+3]);
      const y1=y+spread*(.3*dust[k+4]-.43+.64*h);
      const z1=z+spread*(.37*dust[k+5]+.36*sin(y*.021));
      const dot=random();
      add(x1,y1,z1,10,v>.86?fleece:v>.5?graphite:coat,
          random()<(x>21?.39:.067)?(.21+.76*dot**3)*(1-.8*drift):.018,1.11+2.87*dot**4,0,0,0,false,dust[k+6]);
      total++;
    }
    const points=finish(8);
    // Centre of the left eye in the same frame as its sampled points.
    const dx=-eyeX,dy=eyeY-553;
    points.eye=[unit*(dx*ct-dy*st),unit*(553-166+dx*st+dy*ct)];
    return points;
  }

  // A rear three-quarter slice of the 03 crossing. Transform a second set
  // of the car samples into avenue coordinates, with a cab and a panel van.
  function replay(count,bytes){
    seed=241;
    const {add,finish}=array(count),view=new DataView(bytes),floor=202;
    let joint=0;
    function p(x,y,z,col,k=1,size=1.49,nx=0,ny=0,nz=0){
      add(x,y,z,9,col,k*(.62+random()*.73),size,nx,ny,nz,false,joint);
    }
    function line(a,b,col,k=.96,size=1.68,spacing=1.17){
      const n=Math.ceil(Math.hypot(...b.map((v,i)=>v-a[i]))/spacing);
      for(let j=0;j<=n;j++){
        const t=j/n;
        p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,col,k,size);
      }
    }
    for(const cab of [false,true]){
      const x=cab?-153:0,z=cab?82:8,s=cab?.397:.422,body=cab?4:1;
      const trim=cab?warm:frost,paint=cab?gold:graphite;
      const colors=[paint,trim,graphite,ice,null,warm,warm,trim,frost,paint,trim,ice];
      const powers=[cab?.544:.83,.52,.38,.36,1.1,.73,.52,.51,.65,.53,.41,.45];
      for(let i=0;i<bytes.byteLength;i+=10){
        if(random()>(cab?.235:.398))continue;
        const longitudinal=view.getInt16(i,true)*.0117;
        const nx=view.getInt8(i+7)/127,ny=-view.getInt8(i+8)/127,nz=-view.getInt8(i+6)/127;
        const tag=view.getUint8(i+9),kind=tag&15,color=kind===4?(longitudinal>0?frost:gold):colors[kind];
        joint=kind===4&&longitudinal<0?(cab?11:10):body+(tag>>4);
        const h=view.getInt16(i+4,true)*.0117;
        const xx=view.getInt16(i+2,true)*.0117;
        const pow=powers[kind];
        p(x+xx*s,floor-s*(h+(cab?max(0,h-81)*.162:0)),z-longitudinal*s,color,pow,kind===4?2.15:1.71,nx,ny,nz);
      }
      joint=body;
      if(cab){
        for(const h of [0,1,5,6])for(const side of [-1,1])
          line([x-15,126+h,z+side*5],[x+15,126+h,z+side*5],warm,1.4);
      }
    }
    // Interpolated cross-sections keep the van's windshield and bonnet
    // distinct even from the high chase view.
    joint=7;
    const stations=[[-175,154,41],[-165,142,44],[-135,136,46],[-105,93,47],[-89,86,48],[71,86,48],[82,91,46],[87,179,46]];
    for(let i=1;i<stations.length;i++){
      const [z0,h0,w0]=stations[i-1],[z1,h1,w1]=stations[i];
      for(const side of [-1,1]){
        line([152+side*w0,h0,z0],[152+side*w1,h1,z1],warm,1);
        if(i===4||i===6||i===2)
          line([152+side*w1,h1,z1],[152+side*w1,181,z1],gold,.83);
      }
      for(let j=0;j<94*Math.hypot(z1-z0,h1-h0)*.19;j++){
        const t=random(),h=h0+t*(h1-h0),z=z0+t*(z1-z0),w=w0+t*(w1-w0),x=2*random()-1;
        const rear=i===7;
        const band=rear&&abs(x)>.78&&h>123&&h<162;
        p(152+x*w,h,z,i===3?graphite:band?frost:abs(x)<.03&&rear?ice:graphite,band?1.76:.76,1.51,0,rear?0:-1,rear?1:0);
        if(!rear){
          const side=random()<.5?-1:1,level=h+(181-h)*random();
          const window=z>-126&&z< -62&&level>h+5&&level<137;
          p(152+w*side,level,z,window?graphite:level>174?frost:ice,.63,1.42,side);
        }
      }
    }
    // The van's lower sill, window and wheel arches take the same pulse
    // as the body. Gaps around the tyres keep the silhouette legible.
    for(const side of [-1,1]){
      const x=152+side*48.3;
      line([x,138,-126],[x,138,-65],ice,.66,1.39);
      line([x,101,-66],[x,138,-65],ice,.63,1.38);
      line([x,98,-99],[x,100,-66],ice,.57,1.42);
      line([x,152,-129],[x,152,83],ice,.53,1.34,1.85);
      line([x,181,-106],[x,181,17],ice,.68,1.44);
      line([x,181,63],[x,181,84],ice,.68,1.44);
      for(const z of [-129,40])for(let j=0;j<=47;j++){
        const a=j*PI/47;
        p(x,182-22*sin(a),z+22*cos(a),ice,.67,1.38,side);
      }
    }
    line([106,177,87],[198,177,87],ice,.59,1.52);
    for(const side of [-1,1])for(const z of [-129,40]){
      joint=z<0?8:9;
      for(let j=0;j<480;j++){
        const r=j%3===0?11:19.2,a=TAU*random();
        p(152+side*49,182+r*sin(a),z+r*cos(a),j%3?graphite:ice,.76,1.42,side);
      }
    }
    // A periodic row of lane reflectors scrolls underneath the chassis.
    // One extra interval at each end lets the two boundary marks fade.
    joint=12;
    for(const x of [-76,76])for(let z=-261;z<261;z++){
      if(((z+305)%61)>=29)continue;
      p(x,floor,z,ice,1.11,1.72,0,-1);
    }
    joint=0;
    for(const x of [-228,228]){
      for(let z=-200;z<261;z++){
        const fade=min(1,(264-z)/65);
        p(x,floor,z,gold,.91*fade,1.55,0,-1);
        p(x+Math.sign(x)*4,floor,z,ice,.46*fade,1.54,0,-1);
      }
    }
    for(let x=-220;x<=218;x+=35){
      for(const dx of [0,4,8,12,16])
        line([x+dx,floor,-273],[x+dx,floor,-215],frost,.58,1.51,1.68);
    }
    line([-229,floor,-200],[229,floor,-200],warm,.82);
    // Returns from the pavement are faint, in perspective and interrupted
    // at the curbs. Keep a few irregular grains between the survey rows.
    for(let x=-234;x<=234;x+=6)for(let z=-268;z<=256;z+=7){
      const fade=min(1,(243-abs(x))/33,(266-z)/43,(z+277)/42);
      const power=(.105+.18*random()**3+(x%30===0?.09:0))*fade;
      p(x+random()*.74,floor+1,z+random()*.79,ice,power,1.43,0,-1);
    }
    for(let j=0;j<1460;j++)p((random()-.5)*472,floor+1,random()*524-269,ice,.21,1.16,0,-1);
    for(const x of [-245,245]){
      for(const z of [-195,92]){
        line([x,floor,z],[x,45,z],ice,.81);
        const w=x-Math.sign(x)*56;
        line([x,45,z],[w,33,z],frost,.94);
        line([w-9,34,z],[w+9,34,z],warm,1.48,2.82,.86);
        for(let i=0;i<85;i++)p(w+random()*20-10,36+random()*7,z+random()*4,gold,.91);
        joint=0;
      }
    }
    return finish(9);
  }
  // Model 3 body, both axles and rear lamps in this station's link table.
  const ego=id=>(id>=1&&id<=3)||id===10;
  // The bridge deck, quay, street survey and moving lamps share world coordinates.
  const deck=(x,side,y)=>[x+side*.40,y,190-x*.44+side*.91];
  const waterfront=x=>133-.235*x+6*sin(.025*x);
  // Pairs of (z, x) mark the gaps between individual city blocks. Curbs
  // and moving headlights both follow this survey, even in the overhead view.
  const streets=[
    [[-237,-249],[-130,-249],[84,-249],[164,-224]],
    [[-245,-154],[-176,-155],[-162,-184],[-59,-184],[-37,-129],[64,-129],[74,-106],[158,-106]],
    [[-232,-92],[-155,-92],[-103,-84],[-86,-57],[-41,-57],[-24,-81],[69,-81]],
    [[-209,-17],[-115,-17],[-58,-9],[-28,18],[35,18],[55,35],[129,35]],
    [[-232,74],[-162,74],[-131,46],[-54,46],[-20,70],[36,70],[52,84.5],[116,84.5]],
    [[-237,134],[-136,143],[-43,143],[-34,136.75],[-16,136.75],[1,109],[51,109]],
    [[-234,196],[-151,196],[-133,216],[-65,216],[-57,186],[-10,186],[0,217],[75,217]]
  ];
  function streetAt(road,t){
    const z=road[0][0]+(road[road.length-1][0]-road[0][0])*t;
    let j=1;
    while(j<road.length-1&&z>road[j][0])j++;
    const [a,x]=road[j-1],[b,y]=road[j],u=(z-a)/(b-a);
    return [x+(y-x)*u*u*(3-2*u),331,z];
  }
  const bridgeLeft=-191,bridgeRight=244;
  function traffic(){
    const routes=[],lamps=[];
    let state=417,capacity=0;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const shutter=.41;
    // Resample a curved lane at approximately equal arc lengths. A shot
    // integrates previous lamp positions, including through the bends.
    function lane(path,direction,speed,cars,power,width){
      const knots=[path(0)];
      let total=0;
      for(let j=1;j<=140;j++){
        const a=knots[j-1],b=path(j/140);
        total+=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
        b.push(total);knots.push(b);
      }
      const length=Math.ceil(total),table=new Float32Array(3*(length+1));
      for(let j=0,k=1;j<=length;j++){
        const d=total*j/length;
        while(k<140&&knots[k][3]<d)k++;
        const a=knots[k-1],b=knots[k],u=(d-(a[3]||0))/(b[3]-(a[3]||0));
        for(let c=0;c<3;c++)table[3*j+c]=a[c]+(b[c]-a[c])*u;
      }
      const lights=[],gap=length/cars;
      for(let j=0;j<cars;j++){
        const travel=speed*shutter*(.80+.37*rand());
        const steps=Math.ceil(travel/.71);
        // Keep each short convoy in order. A small headway oscillation
        // shifts the gaps; neighbouring lanes have separate speeds.
        const color=direction>0?[.912,.802,.633]:[.484,.633,.76];
        lamps.push(...color);
        lights.push({phase:TAU*rand(),start:(j+.55*rand())*gap,travel,steps,
          gain:power*(.69+.55*rand()),offset:lamps.length-3});
        capacity+=steps+1;
      }
      routes.push({length,table,direction,speed,lights,width});
    }
    for(const d of [-1,1]){
      for(const outer of [false,true]){
        const side=d*(outer?9.6:3.9);
        lane(u=>deck(bridgeLeft+u*(bridgeRight-bridgeLeft),side,299.5),d,
          (outer?94:131)+(d<0?7:-4),outer?9:7,outer?.56:.78,outer?1.87:2.13);
      }
      lane(u=>{const x=-257+508*u;return [x,331,waterfront(x)+d*3.8]},d,d>0?82:96,11,.66,1.93);
    }
    // Short cross-town lights appear in the gaps between the buildings.
    streets.forEach((road,i)=>{
      lane(u=>streetAt(road,u),i%2?-1:1,57+6*(i%3),road.length>4?6:5,.55,1.71);
    });
    // The entire trail carries its vehicle's tint across every frame.
    accents(lamps,3,0);
    const buffer=new Float32Array(capacity*8);
    function sample(t,opacity){
      let n=0;
      for(const {length,table,direction,speed,lights,width} of routes){
        for(const car of lights){
          const angle=t*1.4+car.phase;
          const distance=t*speed+car.start+3*sin(angle);
          const head=(distance+length)%length;
          for(let i=0;i<=car.steps;i++){
            const r=i/car.steps,back=r*car.travel;
            const along=head-back+3*(sin(angle-1.4*back/speed)-sin(angle));
            const v=along<0?along+length:along,x=direction>0?v:length-v;
            const fade=min(1,x/37,(length-x)/39);
            if(fade<=0)continue;
            const k=min(length-1,Math.floor(x)),u=x-k;
            const light=car.gain*opacity*fade*fade;
            const bulb=i===0;
            const a=light*(bulb?2.17:(1-r)*(.78-.25*r));
            if(a<.006)continue;
            for(let c=0;c<3;c++)buffer[n++]=table[3*k+c]*(1-u)+table[3*k+3+c]*u;
            buffer[n++]=-2;
            for(let c=0;c<3;c++)buffer[n++]=lamps[car.offset+c]*a;
            buffer[n++]=width*(bulb?1.66:1-.27*r);
          }
        }
      }
      return buffer.subarray(0,n);
    }
    return sample;
  }
  function city(count){
    seed=4991;
    const {add,finish}=array(count);
    const ground=334;
    let joint=0;
    function p(x,y,z,col=warm,k=1,size=1.4,nx=0,nz=0){
      add(x,y,z,6,col,k*(z>0&&y>225?.835:1),size,nx,0,nz,false,joint);
    }
    function line(a,b,color=warm,strength=.83,step=1.5,size=1.65){
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/step);
      for(let j=0;j<=n;j++){
        const t=j/max(n,1);
        p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,color,strength*(.7+random()*.55),size);
      }
    }
    // A stepped riverfront opens to the right. The skyline extends several
    // blocks inland, with side streets between the three landmark clusters.
    const walls=[],lots=[];
    function face(a,b,c,d){
      for(const v of [a,b,c,c,d,a])walls.push(...v,-1);
    }
    function block(x,z,base,top,w,d,style=0,taper=1){
      if(base===ground)lots.push([x,z,w*.5+1,d*.5+1]);
      const hero=style>0,far=z< -145&&!hero,near=z>54&&!hero;
      const trim=style===1?warm:style===2||far?ice:near?gold:frost;
      const height=base-top,brightness=hero?1:far?.52:near?.9:.77;
      const crown=[];
      for(const [nx,nz] of [[0,1],[1,0],[0,-1],[-1,0]]){
        const half=(nx?w:d)/2,span=nx?d:w;
        const columns=max(2,Math.round(span/(hero?3.55:far?6.8:5.1)));
        const floors=max(1,Math.round(height/(hero?4.5:far?8:6)));
        function pt(u,v){
          const k=1-(1-taper)*v;
          return [x+(nx*half+nz*(u-.5)*span)*k,base-height*v,z+(nz*half-nx*(u-.5)*span)*k];
        }
        face(pt(0,0),pt(0,1),pt(1,1),pt(1,0));crown.push(pt(0,1));
        const edge=brightness*(nx?.61:1);
        line(pt(0,1),pt(1,1),trim,edge*1.07,1.55,1.84);
        line(pt(0,0),pt(0,1),trim,brightness*(hero?.81:.68),far?3:1.8,1.57);
        if(style===2)line(pt(0,0),pt(1,1),frost,.71,1.72);
        if(near)line(pt(0,.88),pt(1,.88),ice,.65,1.8);
        for(let j=0;j<columns;j++){
          const accent=random()<.18;
          if(hero&&style!==2&&j%2===0)line(pt((j+.08)/columns,0),pt((j+.08)/columns,1),gold,.46,2,1.4);
          for(let h=0;h<floors;h++){
            const lit=random(),a=pt((j+.5)/columns,(h+.5)/floors);
            if(!hero&&lit<.38)continue;
            const power=(lit>.66?1.29:.27+random()*.29)*edge;
            const color=far?ice:(lit>.79||accent)&&!nx?gold:style===1&&!nx?warm:ice;
            p(...a,color,power,1.57+random()*.82,nx,nz);
            if(lit>(hero?.74:.87)&&!far)p(a[0],a[1]+1.32,a[2],color,power*.88,1.36,nx,nz);
          }
        }
      }
      face(...crown);
      // Rooftop lights make the silhouettes readable in high-angle views.
      if(!hero&&!far){
        for(let j=0;j<w*d/33;j++)p(x+(random()-.5)*w,top,z+(random()-.5)*d,ice,.54,1.46);
        line([x-w*.29,top,z],[x-w*.29,top-6,z],trim,.94,1.6);
      }
    }
    // Empire State Building and illuminated mast.
    block(-32,8,ground,198,83,49,1);
    for(const [bottom,top,w,d] of [[198,165,66,42],[165,71,49,39],[71,56,44,33],[56,44,35,27],[44,32,27,21],[32,23,19,16],[23,9,11,10]])
      block(-32,8,bottom,top,w,d,1);
    for(const x of [-34,-32,-30])line([x,9,8],[x,-22,8],warm,1.2,1.15);
    line([-32,-22,8],[-32,-58,8],gold,1.3,1.15,1.9);
    p(-32,-58,8,warm,1.8,4.4);
    // West and east landmarks sit on different streets, clear of the central spine.
    block(-134,-121,ground,66,64,58,2,.59);
    block(-134,-121,66,60,39,35,2);
    line([-134,60,-121],[-134,1,-121],frost,1.17,1.17);
    block(109,-43,ground,132,48,41,1);
    for(let h=0;h<7;h++){
      const r=24-h*3,top=112-h*9;
      for(let j=0;j<96;j++){
        const a=j*TAU/96;
        p(109+r*cos(a),top+abs(cos(a*2))*15,-43+r*sin(a),h%2?warm:frost,.94,1.6);
        p(109+r*cos(a),top+abs(cos(a*2))*15+3,-43+r*sin(a),ice,.65,1.35);
      }
    }
    line([109,61,-43],[109,6,-43],warm,1.18,1.24);
    const districts=[
      [[-183,-205,181,36,31],[-129,-229,146,28,33],[-64,-182,100,31,41],[-17,-236,171,33,28],
       [43,-195,131,39,42],[106,-219,74,29,33],[169,-177,109,41,45],[221,-203,158,35,38],[245,-132,199,27,32]],
      [[-221,-77,212,36,34],[-187,-7,171,33,43],[-85,-62,141,40,36],[19,-98,95,34,37],
       [67,-78,182,24,29],[179,-95,132,45,48],[219,-36,199,32,31],[154,-14,165,27,32]],
      [[-223,53,243,40,43],[-151,12,196,27,38],[-104,41,134,33,43],[45,6,158,36,32],
       [89,24,202,24,29],[135,27,246,38,34],[191,19,211,33,32]],
      [[-183,105,276,53,39],[-131,95,225,36,37],[-75,102,263,46,51],[-24,75,181,32,42],
       [16,84,236,25,38],[61,75,274,38,36],[111,70,247,44,29]]
    ];
    for(const row of districts)for(const [x,z,top,w,d] of row){
      if(z>0&&top<260){
        block(x,z,ground,top+21,w,d);
        block(x,z,top+21,top,w*.73,d*.74);
      }else block(x,z,ground,top,w,d);
    }
    // A shallow island slopes down at the water's edge. Its street lights
    // are part of the sculpture and grow from the same roots as the towers.
    const shore=x=>waterfront(x)+17;
    for(let x=-266;x<262;x+=8){
      const x1=x+8;
      face([x,ground+2,-264],[x,ground+2,shore(x)],[x1,ground+2,shore(x1)],[x1,ground+2,-264]);
      face([x,ground,shore(x)],[x,354,shore(x)+4],[x1,354,shore(x1)+4],[x1,ground,shore(x1)]);
    }
    const occupied=(x,z)=>lots.some(([cx,cz,rx,rz])=>abs(x-cx)<rx&&abs(z-cz)<rz);
    // Paving is sparse inside each block; curb lights pick out its edges.
    for(let i=0;i<7450;i++){
      const x=-264+524*random(),z=-258+(shore(x)+258)*random();
      if(occupied(x,z))continue;
      const edge=min(shore(x)-z,262-abs(x),z+258);
      p(x,ground+random(),z,ice,(.18+.54*random()**3)*min(1,max(0,edge/18)),1.83);
    }
    for(const [cx,cz,rx,rz] of lots){
      for(const s of [-1,1]){
        for(let x=-rx;x<rx;x+=3.1)p(cx+x,ground,cz+s*rz,frost,.34*random()+.29,1.61);
        for(let z=-rz;z<rz;z+=3.1)p(cx+s*rx,ground,cz+z,ice,.35*random()+.32,1.67);
      }
    }
    for(const road of streets){
      const length=road[road.length-1][0]-road[0][0];
      for(let j=0;j<length;j+=2.5){
        const [x,,z]=streetAt(road,j/length);
        for(const s of [-2.8,2.8]){
          if(!occupied(x+s,z))p(x+s,ground,z,s>0?gold:ice,.59,1.63);
        }
      }
    }
    for(let x=-259;x<=258;x+=1.5){
      const z=waterfront(x),edge=shore(x),fade=min(1,(260-abs(x))/39);
      p(x,ground,z-8,gold,.59*fade,1.58);
      p(x,ground,z+9,ice,.75*fade,1.72);
      p(x,ground,edge,frost,.8*fade,1.87);
      p(x,350,edge+3,ice,.68*fade,1.77);
      if((x+259)%24===0){
        line([x,ground,edge-4],[x,ground-8,edge-4],gold,.66*fade,1.36);
        p(x,ground-8,edge-4,warm,1.7*fade,2.85);
      }
      for(let j=0;j<6;j++){
        const r=random();
        p(x+random()*2,ground+2+14*r,edge+4*r,ice,(.19+.41*random())*fade,1.54);
      }
    }
    // The near pier projects below the far one. Both towers and the entire
    // cable sweep follow the diagonal deck, including the moving traffic.
    for(const side of [-13,13]){
      const rail=(x,y)=>deck(x,side,y);
      for(const x of [-75,116]){
        for(const k of [-1,1]){
          const xp=x+k*8;
          line(rail(xp,353),rail(xp,228),warm,.9,1.29);
          line(rail(xp+1,353),rail(xp+1,228),ice,.77,1.36);
          line(rail(xp,269),rail(x,255),gold,1.25,1.2);
        }
        for(const y of [228,235,246,307,344])line(rail(x-10,y),rail(x+10,y),warm,1.16,1.25);
      }
      for(let x=bridgeLeft;x<=bridgeRight;x++){
        const near=min(abs(x+75),abs(x-116));
        const y=230+59*(1-(1-min(1,near/96))**2);
        const fade=min(1,(x-bridgeLeft)/49,(bridgeRight-x)/52);
        p(...rail(x,y),warm,.79*fade,1.61);
        if(x%6===0)line(rail(x,y),rail(x,302),gold,.61*fade,1.61,1.31);
        p(...rail(x,302),gold,.22*fade,1.31);
        p(...rail(x,306),ice,.36*fade,1.32);
      }
    }
    face(deck(bridgeLeft,-13,304),deck(bridgeRight,-13,304),deck(bridgeRight,13,304),deck(bridgeLeft,13,304));
    // Foreshortened pools of reflected light anchor the piers in the river.
    for(const x of [-75,116]){
      joint=x<0?11:12;
      for(let j=0;j<460;j++){
        const radius=11+random()**2*41,a=random()*TAU;
        p(x+radius*cos(a),357+random()*4,190-x*.44+radius*sin(a),j%4?ice:gold,random()*.83,1.54);
      }
    }
    const points=finish(6);
    points.walls=new Float32Array(walls);
    return points;
  }
  function tower(data,first,count){
    seed=3261;
    const points=new Float32Array(count*12);
    for(let i=0;i<count;i++){
      for(let j=0;j<8;j++)points[i*12+j]=data[(i+first)*8+j];
      points[i*12+11]=random();
    }
    points.hull=envelope(points,count);
    accents(points);
    return points;
  }
  function burst(count){
    seed=552;
    const data=new Float32Array(count*4);
    for(let i=0;i<count;i++){
      const a=random()*TAU,y=random()*2-1,r=115+random()**1.3*456;
      const spiral=sqrt(1-y*y)*r;
      data[i*4]=cos(a)*spiral;
      data[i*4+1]=y*r*.79;
      data[i*4+2]=sin(a)*spiral;
      data[i*4+3]=random();
    }
    return data;
  }
  return {accents,patina,shades,traffic,axle,tower,car,city,guardian,companion,replay,ego,burst};
})();

// World-space rigid links. A link costs two vec4s per frame, independent
// of the number of grains on a wheel, shoulder, or sleeve.
function pharosMotion(){
  const {sin,cos,PI,min,max}=Math,TAU=PI*2;
  const origin=[0,0,0],rest=[0,0,0,1];
  const links=new Float32Array(12*8),m=new Float32Array(12*9),tmp=new Float32Array(3);
  let active,copy;
  function turn([x,y,z,w],[a,b,c,d]){
    return [w*a+d*x+y*c-z*b,w*b+d*y+z*a-x*c,w*c+d*z+x*b-y*a,w*d-x*a-y*b-z*c];
  }
  function axis(x,y,z,a){
    const k=sin(a*.5);
    return [x*k,y*k,z*k,cos(a*.5)];
  }
  const X=a=>axis(1,0,0,a),Y=a=>axis(0,1,0,a),Z=a=>axis(0,0,1,a);
  function calc(id,x,y,z,offset=true){
    const i=(id-1)*9,j=(id-1)*8;
    tmp[0]=m[i]*x+m[i+1]*y+m[i+2]*z+(offset?links[j+4]:0);
    tmp[1]=m[i+3]*x+m[i+4]*y+m[i+5]*z+(offset?links[j+5]:0);
    tmp[2]=m[i+6]*x+m[i+7]*y+m[i+8]*z+(offset?links[j+6]:0);
    return tmp;
  }
  function link(id,pivot=origin,q=rest,parent=0,offset=origin,light=1){
    const j=(id-1)*8,i=(id-1)*9;
    if(parent)q=turn(links.subarray((parent-1)*8,parent*8-4),q);
    const [x,y,z,w]=q;
    links.set(q,j);
    m[i]=1-2*(y*y+z*z);m[i+1]=2*(x*y-z*w);m[i+2]=2*(x*z+y*w);
    m[i+3]=2*(x*y+z*w);m[i+4]=1-2*(x*x+z*z);m[i+5]=2*(y*z-x*w);
    m[i+6]=2*(x*z-y*w);m[i+7]=2*(y*z+x*w);m[i+8]=1-2*(x*x+y*y);
    const [a,b,c]=calc(id,...pivot,false);
    const at=parent?calc(parent,...pivot):pivot;
    links[j+4]=at[0]-a+offset[0];links[j+5]=at[1]-b+offset[1];
    links[j+6]=at[2]-c+offset[2];links[j+7]=light;
  }
  function ease(t){const u=min(1,max(0,t));return u*u*u*(10+u*(6*u-15))}
  const hold=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
  // World-space pivots on the rest mesh, in the order used by guardian.bin.
  const rig=[null,[0,96.28,0],[0,-8.66,17.52],[-79.6,22.45,12.31],[-91.13,108.38,5.39],
    [79.6,22.45,12.31],[95.7,107.66,5.54],[-33.8,126.78,15.4],[-43.2,239.35,29.05],
    [-47.82,331.89,4.96],[33.8,126.78,-15.4],[43.2,239.35,-1.75],[47.82,331.89,-25.84]];
  function sentry(t){
    // Plant both feet. The elbow follows the shoulder, the fist follows
    // the elbow, then a short nod answers the movement of the arm.
    const beat=t%11.8,breath=sin(1.39*t);
    const lift=hold(beat,.17,1.84,3.68,5.64),fold=hold(beat,.46,2.03,3.42,5.11);
    const nod=hold(beat,1.87,2.58,2.84,3.78),look=hold(beat,5.71,7.25,8.43,10.92);
    const turnIn=.14*lift-.137*look;
    link(1,rig[1],turn(Y(turnIn),X(.019*breath)),0,[0,-1.76*breath,0]);
    link(2,rig[2],turn(Y(-.093*lift-.28*look),X(-.179*nod+.019*breath)),1,origin,1+.23*nod);
    link(3,rig[3],turn(Z(.033*breath-.018*lift),X(.389*lift+.074*look)),1);
    link(4,rig[4],turn(Y(.78*fold),X(1.279*fold+.036*breath+.173*look)),3,origin,1+.28*fold);
    link(5,rig[5],turn(Z(-.037*breath-.082*lift),X(-.085*lift+.071*look)),1);
    link(6,rig[6],X(.17*lift+.092*look-.047*breath),5);
    for(let i=7;i<=12;i++)link(i);
  }
  function sedan(t){
    // The axis is the transformed lateral of the car, not the camera Z.
    const {s,c,u,v,centers,height}=PharosShapes.axle;
    const angle=.58*t-.145*sin(1.11*t);
    const r=82-height;
    for(let i=0;i<2;i++){
      const x=centers[i];
      link(1+i,[-c*x,176+u*r+v*s*x,u*s*x-v*r],axis(s,v*c,u*c,-angle));
    }
    const glint=hold(t%7.8,.4,1.93,2.7,4.79);
    link(3,origin,rest,0,origin,1+.47*glint);
    link(4,origin,rest,0,origin,.95+.26*glint);
    link(5,origin,rest,0,origin,.92+.28*glint);
  }
  function friend(t){
    const beat=t%10.6,wave=hold(beat,.18,1.23,3.81,5.51),listen=hold(beat,5.72,7.41,7.78,9.95);
    const sway=wave*sin((beat-.73)*4.11);
    link(1,[0,279,0],Z(.023*sin(t*1.3)+.026*wave));
    link(2,[0,185,0],turn(Z(.089*wave-.086*listen),Y(.119*listen-.052*wave)),1);
    link(3,[-41,44,-8],Z(.049*sway-.073*listen),2);
    link(4,[32,44,-8],Z(.031*sway+.052*listen),2);
    link(5,[-41,215,0],Z(.11*wave+.058*sway),1);
    link(6,[-107,183,25],turn(Z(wave*(-.19+.39*sin((beat-.86)*4.11))),Y(-.13*wave)),5);
  }
  function avenue(t){
    const pace=11.8,radius=PharosShapes.axle.height;
    for(const [i,s,x,z] of [[1,.422,0,8],[4,.397,-153,82],[7,1,152,0]]){
      const phase=.56*t+.52*i;
      const surge=hold(t%12,.15,2.81,3.17,7.2);
      const d=11*(sin(.52*i)-sin(phase))+(i===1?-1:.32)*surge*6;
      link(i,origin,rest,0,[0,0,d]);
      for(let wheel=0;wheel<2;wheel++){
        const h=i===7?182:202-radius*s;
        const axle=i===7?[-129,40][wheel]:z-PharosShapes.axle.centers[wheel]*s;
        link(i+1+wheel,[x,h,axle],X((t*pace-d)/(i===7?19.2:radius*s)),i);
      }
      if(i!==7)link(i===1?10:11,origin,rest,i,origin,.88+.84*hold(phase%TAU,2.13,2.83,3.38,4.14));
    }
    link(12,origin,rest,0,[0,0,t*pace%61]);
  }
  function harbor(t){
    for(const [i,x] of [[11,-75],[12,116]]){
      const wave=sin(t*2.31+x);
      link(i,[x,357,190-x*.44],Y(.13*sin(t*.74)),0,[2*wave,wave*.88,0],.87+.33*wave);
    }
  }
  const scenes=[null,sedan,harbor,sentry,avenue,friend];
  function update(cloud,form,age){
    active=cloud;
    // Start from rest, with continuous velocity at the end of the ease.
    const a=max(0,age-.23);
    scenes[form]?.(a<1?a*a*(1-a/3):a-1/3);
  }
  // Keep the CPU samples unmodified for the growth paths and depth picking.
  // Only the GPU copy packs the link into the integer part of the seed.
  function pack(cloud){
    if(!cloud.joints)return cloud;
    const gpu=cloud.slice();
    for(let i=0;i<cloud.joints.length;i++)gpu[12*i+11]=cloud.joints[i]+min(.99999,gpu[12*i+11]);
    return gpu;
  }
  function point(cloud,i){
    const id=cloud===active&&cloud.joints?.[i/12];
    if(id)return calc(id,cloud[i],cloud[i+1],cloud[i+2]);
    tmp[0]=cloud[i];tmp[1]=cloud[i+1];tmp[2]=cloud[i+2];
    return tmp;
  }
  function canvas(blink){
    if(!active.joints)return active;
    if(copy?.length!==active.length)copy=new Float32Array(active.length);
    copy.set(active);copy.eye=active.eye;
    for(let k=0,i=0;k<active.joints.length;k++,i+=12){
      const id=active.joints[k];
      if(!id)continue;
      let y=active[i+1],z=active[i+2];
      if(blink&&active[i+3]>=14){
        const u=(active[i]-active.eye[0])/15,dy=(active.eye[1]-6+u*u*10-y)*blink;
        y+=dy;z-=dy*active[i+9]/max(.35,active[i+10]);
      }
      copy.set(calc(id,active[i],y,z),i);
      copy.set(calc(id,active[i+8],active[i+9],active[i+10],false),i+8);
    }
    return copy;
  }
  return {links,pack,point,canvas,update};
}

// A stylised scan for the Reality View sculpture. Survey coordinates follow
// the Model 3, staying at the top of the windscreen as it advances through traffic.
function pharosSurvey(){
  const {sin,cos,min,max,abs,sqrt,PI}=Math,TAU=PI*2;
  function ease(a,b,t){const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
  const state=new Float32Array(4);
  let field;
  let reach=-60,origin=-12,prior=0,pulse=0,clock=0,n=0;
  function update(age,offset,leaving){
    // First exposure starts in darkness. Later passes only refresh the map.
    const beat=age%10.22,first=age<10.22;
    clock=beat;
    origin=offset-12;
    reach=rangeAt(beat);
    prior=first?0:1-.36*ease(0,.93,beat);
    pulse=ease(.13,.55,beat)*(1-ease(3.6,4.44,beat))*(first?1:.71)*(1-ease(0,.139,leaving));
    state[0]=reach;state[1]=origin;state[2]=prior;state[3]=pulse;
  }
  function visible(id,x,y,z){
    if(PharosShapes.ego(id))return 1;
    return prior+(1-prior)*ease(-4,24,reach-range(x,y,z-origin));
  }
  // CPU points and the depth-tested pass use the same exposure and returns.
  function read(id,x,y,z,grain,out){
    if(PharosShapes.ego(id)){out.light=1;out.echo=0;return}
    const delta=reach-range(x,y,z-origin)+(grain-.5)*14;
    out.light=prior+(1-prior)*ease(-4,24,delta);
    out.echo=pulse*ease(-8,7,delta)*(1-ease(7,39,delta));
  }
  function point(x,y,z,light,size,color){
    if(light<.002||n>=field.length)return;
    field[n++]=x;field[n++]=y;field[n++]=z+origin;field[n++]=-2;
    field[n++]=color[0]*light;field[n++]=color[1]*light;field[n++]=color[2]*light;
    field[n++]=size;
  }
  const silver=[.79,.904,.974],blue=[.447,.67,.823],warm=[.93,.807,.61];
  // Cache a stable dust pattern, independent of the trajectory of the camera.
  let seed=103;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dust=Array.from({length:1640},()=>[rand(),rand(),rand(),rand(),rand()]);
  function edge(x,z){
    return ease(0,27,min(239-abs(x),z+origin+274,261-origin-z));
  }
  function lights(){
    if(pulse<.001)return;
    field??=new Float32Array(8*12288);
    n=0;
    const pilot=pulse*(1.02+.89*(1-ease(.44,1.08,clock)));
    point(0,131.5,0,pilot,5.4,silver);
    point(0,131.5,0,.48*pilot,11.2,blue);
    for(let i=-12;i<=12;i++)
      point(i,131.5+.01*i*i,0,pilot*(1-abs(i)/12)*.56,1.42,silver);
    // The front edge of the roof catches the first small pulse.
    const seedRadius=max(0,(clock-.19)*79);
    const start=pilot*(1-ease(.49,1.02,clock));
    if(start>.001&&seedRadius>0){
      const steps=Math.ceil(TAU*seedRadius);
      for(let j=0;j<steps;j++){
        const a=TAU*j/steps;
        point(seedRadius*sin(a),131.4,-seedRadius*cos(a),start*.53,1.65,blue);
      }
    }
    front();
    return field.subarray(0,n);
  }
  // The pulse leaves the windscreen, meets the road and picks out every
  // object it touches. Each horizontal arc is a section of the same wave.
  function rangeAt(t){return (t-.31)*108}
  function range(x,y,z){return sqrt(x*x+.54*(y-135)**2+.84*z*z)}
  function front(){
    if(reach<1)return;
    const zScale=1/sqrt(.84);
    function ring(r,y,intensity,diameter,phase){
      const r2=r*r-.54*(y-135)**2;
      if(r<=0||r2<1)return;
      const radius=sqrt(r2),steps=Math.ceil(TAU*radius/.97);
      const gain=pulse*intensity*ease(0,28,radius);
      for(let j=0;j<steps;j++){
        const a=TAU*j/steps,x=radius*sin(a),z=-radius*zScale*cos(a);
        const arc=.095+.82*(.5+.5*cos(a*3+clock*1.22+phase))**2;
        point(x,y,z,gain*edge(x,z)*arc,diameter,phase?blue:silver);
      }
    }
    ring(reach,200.6,1.12,2.18,0);
    ring(reach,131,.91*(1-ease(109,237,reach)),1.87,.24);
    ring(reach-8,200.8,.52,1.55,.27);
    ring(reach-23,201,.14,1.29,.54);
    const base=reach*reach-.54*66*66;
    for(let j=0;j<dust.length;j++){
      const [u,v,w,k,s]=dust[j],a=u*TAU;
      const r=reach-48*v*v;
      if(r<1)continue;
      const y=201-62*w**4;
      const r2=r*r-.54*(y-135)**2;
      if(r2<=0)continue;
      const x=sqrt(r2)*sin(a),z=-sqrt(r2)*zScale*cos(a);
      const gain=edge(x,z)*pulse*ease(15,96,reach)*(.1+.68*k**4)*(1-.73*v);
      point(x,y,z,gain,1.04+1.5*s,k>.94?warm:blue);
    }
    // A few fine moving rays visually connect the contact points to the car.
    // Thin fans leave the glass a fraction ahead of the road echo.
    const hot=pulse*ease(3,48,reach)*(1-ease(133,218,reach));
    if(hot>.001)for(let j=0;j<12;j++){
      const a=j*TAU/12+.69*clock;
      const steps=Math.ceil(reach/1.2);
      const k=dust[j][3];
      for(let i=0;i<steps;i++){
        const t=i/steps,r=reach*t;
        const light=(.063+.68*k*(.5+.5*cos(8*t-8*clock+j))**8+.34*t**5)*hot;
        point(r*sin(a),131.3,-r*zScale*cos(a),light,1.68,blue);
      }
    }
    if(base<1)return;
    const R=sqrt(base);
    for(let j=0;j<22;j++){
      const [u,v,w,k]=dust[j],a=(j+.41*u)*TAU/22+.24*clock;
      const x=R*sin(a),z=-R*zScale*cos(a);
      const length=Math.hypot(x,66,z),steps=Math.ceil(length/2.7);
      const gain=pulse*edge(x,z)*ease(16,92,R)*(1-ease(167,326,R));
      for(let i=0;i<steps;i++){
        const f=(i+w)/steps,bead=.5+.5*cos(6.28*(f-clock*.92+v));
        const light=(.028+(.22+.25*k)*bead**11)*gain*ease(.03,.2,f);
        point(x*f,134+67*f,z*f,light,1.38+.32*u,blue);
      }
    }
  }
  return {update,visible,read,state,lights};
}
