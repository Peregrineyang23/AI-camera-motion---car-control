// All forms share particle indices. XYZ uses the same units and Y axis as the lighthouse.
const PharosShapes=(()=>{
  const {sin,cos,PI,abs,max,min,sqrt}=Math;
  const TAU=PI*2;
  let seed;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const ice=[.34,.75,1],frost=[.71,.92,1],gold=[1,.64,.23],warm=[1,.87,.58];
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
    let n=0;
    function add(x,y,z,kind,color,power,size,nx=0,ny=0,nz=0,accent=false){
      if(n>=count)return;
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
            random()<.46?gold:ice,(kind>=7?.54:1)*(.08+random()*.29),.6+random()**4*1.48);
      }
      mask.fill(0,top);
      for(let i=n-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        const m=mask[i];mask[i]=mask[j];mask[j]=m;
        for(let k=0;k<12;k++){const temp=a[i*12+k];a[i*12+k]=a[j*12+k];a[j*12+k]=temp}
      }
      return a;
    }
    return {add,finish};
  }
  // Point samples from RBLXSupercars' 2024 Tesla Model 3 (CC BY 4.0). See README.
  function car(count,bytes){
    seed=419;
    const {add,finish}=array(count),view=new DataView(bytes);
    const a=.61,b=.151,c=cos(a),s=sin(a),u=cos(b),v=sin(b);
    const materials=[[ice,.68,1.52],[warm,.96,1.64],[ice,.32,1.14],[frost,.38,1.42],[warm,1.53,1.98],[gold,.77,1.47]];
    for(let i=0;i<bytes.byteLength;i+=10){
      const x=view.getInt16(i,true)*.0117,y=view.getInt16(i+2,true)*.0117,z=82-view.getInt16(i+4,true)*.0117;
      const nx=view.getInt8(i+6)/127,ny=view.getInt8(i+7)/127,nz=-view.getInt8(i+8)/127;
      const depth=s*x+c*y,nd=s*nx+c*ny;
      const kind=view.getUint8(i+9),[tint,intensity,size]=materials[kind];
      const color=kind===0&&random()<.12?frost:tint;
      add(-c*x+s*y,176+u*z+v*depth,depth*u-z*v,5,color,
          intensity*(.46+random()*.81),size*(.65+random()*.72),-c*nx+s*ny,u*nz+v*nd,nd*u-nz*v,kind===2||kind===3);
    }
    return finish(5);
  }
  // Deployed Level 5 P17. The sample contains posed surface positions,
  // front/back normal, a palette index and multi-view exposure. No game runtime.
  function guardian(count,bytes){
    seed=1705;
    const {add,finish}=array(count),view=new DataView(bytes);
    const palette=[null,
      [[.12,.33,.68],.66,1.29],[[.16,.53,.94],.68,1.42],
      [[.51,.82,1],.91,1.62],[[1,.41,.105],1.21,1.79],
      [[.28,.94,1],2.22,2.34],[[1,.73,.22],1.97,2.02]];
    for(let i=0;i<bytes.byteLength;i+=9){
      const mode=view.getUint8(i+8);
      const x=view.getInt16(i,true)*.00925,y=151+view.getInt16(i+2,true)*.00925,z=view.getInt16(i+4,true)*.00925;
      const nx=view.getInt8(i+6)/127,ny=view.getInt8(i+7)/127,nz=(mode&8?-1:1)*sqrt(max(0,1-nx*nx-ny*ny));
      const [col,power,size]=palette[mode&7];
      add(x,y,z,7,col,power*(.65+.031*(mode>>4))*(.53+.8*random()),size*(.68+.67*random()),nx,ny,nz);
    }
    return finish(7);
  }
  // LABUBU in stardust. Keep the waving silhouette in the coordinates
  // of the supplied portrait before rotating its 3D surfaces into world units.
  function companion(count){
    seed=93017;
    const {add,finish}=array(count);
    const coat=[.12,.721,1],fleece=[1,.639,.228],skin=[1,.568,.245],peach=[.91,.68,.95];
    const border=[1,.76,.35],face=[.333,.82,1],ivory=[1,.931,.75];
    const nose=[.15,.631,1],rose=[1,.25,.23];
    const pose=-.042;
    const ct=cos(pose),st=sin(pose);
    const unit=.455;
    const pow=(x,k)=>Math.sign(x)*abs(x)**k;
    const dust=[];
    let head=true,total=0;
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
        const v=random(),warmth=q+.65*v;
        col=warmth<-.2?[.259,.327,.89]:warmth<.74?coat:warmth<.9?[.70,.805,1]:
          warmth<1.33?fleece:[1,.341,.18];
        gain=(.56+.89*v)*(.119+.83*(value*.5+.5)**2+.31*q*q);
        size=1.12+2.31*v**5;
        const edge=max(0,(x-330)/260),loose=random()**5;
        const dis=random()**3*(2+edge*7.4);
        X+=nx*dis+loose*edge*6;Y+=ny*dis-loose*edge*4;Z+=nz*dis;
        if(total%3===0)dust.push(X,Y,Z,nx,ny,nz);
      }else if(kind===11&&col!==face){
        gain*=.214+random()**4*.88;
        size=1.61+random()**4*1.49;
      }
      add(X,Y,Z,kind,col,gain,size*(.89+.23*random()),nx,ny,nz);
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
      const dx=side*81,tilt=side*.025;
      const e=(n,x,y,z,w,h,d,color,kind)=>shell(n,357+dx+x,y,z,w,h,d,color,kind,tilt,.85);
      e(3600,0,199,-16,74,133,64,coat,8);
      e(1370,0,196,40,46,99,29,skin,11);
      e(506,0,211,63,17,56,9,peach,11);
    }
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
    // A nose of blue sparks and nine small points along the smile.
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

    head=false;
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
    const px=122,py=525;
    sleeve([271,643,0],[171,663,23],[px,py+43,55],58,47);
    shell(880,px,py+45,53,47,24,44,coat,8,-.27);
    shell(960,px,py,68,39,42,26,skin,11,-.37);
    for(let i=-1;i<=1;i++)shell(323,px-13+i*23,py-32+(i===-1?12:i===1?3:0),72,10.7,34,13,skin,11,-.37+i*.10);
    shell(300,px+32,py-10,73,13,24,16,skin,11,.27);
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
      const k=Math.floor(random()*dust.length/6)*6;
      const x=dust[k],y=dust[k+1],z=dust[k+2];
      const r=random(),h=sin(.032*y+.017*x+z*.021),v=random(),drift=r*r;
      const spread=drift*(x>32?69:18);
      const x1=x+spread*(1.02+.51*dust[k+3]);
      const y1=y+spread*(.3*dust[k+4]-.43+.64*h);
      const z1=z+spread*(.37*dust[k+5]+.36*sin(y*.021));
      const dot=random();
      add(x1,y1,z1,10,v>.86?fleece:v>.67?[1,.51,.26]:v>.5?[.44,.45,1]:coat,
          random()<(x>21?.39:.067)?(.21+.76*dot**3)*(1-.8*drift):.018,1.11+2.87*dot**4);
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
    const ruby=[1,.145,.089],copper=[1,.44,.075],sky=[.28,.68,1],glass=[.17,.35,.64];
    function p(x,y,z,col,k=1,size=1.49,nx=0,ny=0,nz=0){
      add(x,y,z,9,col,k*(.62+random()*.73),size,nx,ny,nz);
    }
    function line(a,b,col,k=.96,size=1.68,spacing=1.17){
      const n=Math.ceil(Math.hypot(...b.map((v,i)=>v-a[i]))/spacing);
      for(let j=0;j<=n;j++){
        const t=j/n;
        p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,col,k,size);
      }
    }
    for(const cab of [false,true]){
      const x=cab?-153:0,z=cab?82:8,s=cab?.397:.422;
      for(let i=0;i<bytes.byteLength;i+=10){
        if(random()>(cab?.235:.398))continue;
        const longitudinal=view.getInt16(i,true)*.0117;
        const nx=view.getInt8(i+7)/127,ny=-view.getInt8(i+8)/127,nz=-view.getInt8(i+6)/127;
        const kind=view.getUint8(i+9),color=[cab?gold:ruby,cab?warm:frost,glass,sky,longitudinal>0?ice:ruby,cab?copper:ruby][kind];
        const h=view.getInt16(i+4,true)*.0117;
        const xx=view.getInt16(i+2,true)*.0117;
        const pow=[.98,.72,.52,.5,1.86,.91][kind];
        p(x+xx*s,floor-h*s*(cab?1.08:1),z-longitudinal*s,color,pow,kind===4?2.15:1.71,nx,ny,nz);
      }
      if(cab){
        for(const h of [0,1,5,6])for(const side of [-1,1])
          line([x-15,126+h,z+side*5],[x+15,126+h,z+side*5],warm,1.4);
      }
    }
    // Interpolated cross-sections keep the van's windshield and bonnet
    // distinct even from the high chase view.
    const stations=[[-175,154,41],[-165,142,44],[-135,136,46],[-105,93,47],[-89,86,48],[71,86,48],[82,91,46],[87,179,46]];
    for(let i=1;i<stations.length;i++){
      const [z0,h0,w0]=stations[i-1],[z1,h1,w1]=stations[i];
      for(const side of [-1,1]){
        line([152+side*w0,h0,z0],[152+side*w1,h1,z1],warm,1);
        if(i===4||i===6||i===2)
          line([152+side*w1,h1,z1],[152+side*w1,181,z1],copper,.83);
      }
      for(let j=0;j<94*Math.hypot(z1-z0,h1-h0)*.19;j++){
        const t=random(),h=h0+t*(h1-h0),z=z0+t*(z1-z0),w=w0+t*(w1-w0),x=2*random()-1;
        const rear=i===7;
        const band=rear&&abs(x)>.78&&h>123&&h<162;
        p(152+x*w,h,z,i===3?glass:band?ruby:abs(x)<.03&&rear?ice:[.95,.28,.13],band?1.76:.76,1.51,0,rear?0:-1,rear?1:0);
        if(!rear){
          const side=random()<.5?-1:1,level=h+(181-h)*random();
          const window=z>-126&&z< -62&&level>h+5&&level<137;
          p(152+w*side,level,z,window?glass:level>174?ice:ruby,.63,1.42,side);
        }
      }
    }
    for(const side of [-1,1])for(const z of [-129,40]){
      for(let j=0;j<480;j++){
        const r=j%3===0?11:19.2,a=TAU*random();
        p(152+side*49,182+r*sin(a),z+r*cos(a),j%3?glass:ice,.76,1.42,side);
      }
    }
    for(const x of [-228,-76,76,228]){
      const outer=abs(x)>200;
      for(let z=-200;z<261;z++){
        if(!outer&&z%61>29||!outer&&z%61< -32)continue;
        const fade=min(1,(264-z)/65);
        p(x,floor,z,outer?gold:ice,.91*fade,1.55,0,-1);
        if(outer)p(x+Math.sign(x)*4,floor,z,sky,.46*fade,1.54,0,-1);
      }
    }
    for(let x=-220;x<=218;x+=35){
      for(const dx of [0,4,8,12,16])
        line([x+dx,floor,-273],[x+dx,floor,-215],frost,.58,1.51,1.68);
    }
    line([-229,floor,-200],[229,floor,-200],warm,.82);
    for(let j=0;j<3700;j++)p((random()-.5)*478,floor+1,random()*529-273,sky,.24,1.15,0,-1);
    for(const x of [-245,245]){
      for(const z of [-195,92]){
        line([x,floor,z],[x,45,z],sky,.81);
        const w=x-Math.sign(x)*56;
        line([x,45,z],[w,33,z],frost,.94);
        line([w-9,34,z],[w+9,34,z],warm,1.48,2.82,.86);
        for(let i=0;i<85;i++)p(w+random()*20-10,36+random()*7,z+random()*4,gold,.91);
      }
    }
    return finish(9);
  }
  function city(count){
    seed=4991;
    const {add,finish}=array(count);
    const ground=334;
    function p(x,y,z,col=warm,k=1,size=1.4,nx=0,nz=0){
      add(x,y,z,6,col,k,size,nx,0,nz);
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
    const walls=[];
    function face(a,b,c,d){
      for(const v of [a,b,c,c,d,a])walls.push(...v,-1);
    }
    function block(x,z,base,top,w,d,style=0,taper=1){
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
            const power=(lit>.66?1.29:.27+random()*.29)*edge;
            const color=far?ice:(lit>.79||accent)&&!nx?gold:style===1&&!nx?warm:ice;
            p(...a,color,power,1.57+random()*.82,nx,nz);
            if(lit>.68&&!far)p(a[0],a[1]+1.32,a[2],color,power*.88,1.36,nx,nz);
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
    // Street lights converge toward the back. A break in the quay leaves
    // a band of open water behind the suspension bridge.
    for(const x of [-164,-52,28,74,168]){
      for(const side of [-2,2])line([x+side,ground,-188],[x+side,ground,101-x*.19],gold,.87,2.1,1.85);
    }
    for(let x=-236;x<=239;x++){
      const z=109-x*.233,fade=min(1,(240-abs(x))/47);
      p(x,ground,z,gold,.91*fade,1.5);
      p(x,ground+7,z,ice,.76*fade,1.4);
      if(x%13===0&&abs(x)<219)line([x,ground,z],[x,ground-8,z],warm,.9,1.12);
    }
    // The near pier projects below the far one. Both towers and the entire
    // cable sweep follow the diagonal deck, including the moving traffic.
    for(const side of [-9,9]){
      const deck=(x,y)=>[x+side*.40,y,190-x*.44+side*.91];
      for(const x of [-75,116]){
        for(const k of [-1,1]){
          const xp=x+k*8;
          line(deck(xp,353),deck(xp,228),warm,.9,1.29);
          line(deck(xp+1,353),deck(xp+1,228),ice,.77,1.36);
          line(deck(xp,269),deck(x,255),gold,1.25,1.2);
        }
        for(const y of [228,235,246,307,344])line(deck(x-10,y),deck(x+10,y),warm,1.16,1.25);
      }
      for(let x=-188;x<245;x++){
        const near=min(abs(x+75),abs(x-116));
        const y=230+59*(1-(1-min(1,near/96))**2);
        const fade=min(1,(x+188)/75,(245-x)/74);
        p(...deck(x,y),warm,.94*fade,1.71);
        if(x%6===0)line(deck(x,y),deck(x,302),gold,.77*fade,1.61,1.33);
        p(...deck(x,302),gold,.81*fade,1.72);
        p(...deck(x,306),ice,.67*fade,1.41);
      }
    }
    // Foreshortened pools of reflected light anchor the piers in the river.
    for(const x of [-75,116]){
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
  return {tower,car,city,guardian,companion,replay,burst};
})();
