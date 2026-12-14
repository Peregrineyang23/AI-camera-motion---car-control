// All three forms share particle indices. XYZ uses the same units and Y axis as the lighthouse.
const PharosShapes=(()=>{
  const {sin,cos,PI,abs,max,min,sqrt}=Math;
  const TAU=PI*2;
  let seed;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const ice=[.34,.75,1],frost=[.71,.92,1],gold=[1,.64,.23],warm=[1,.87,.58];
  function array(count){
    const a=new Float32Array(count*12);
    let n=0;
    function add(x,y,z,kind,color,power,size,nx=0,ny=0,nz=0){
      if(n>=count)return;
      let i=n++*12;
      a[i++]=x;a[i++]=y;a[i++]=z;a[i++]=kind;
      a[i++]=color[0]*power;a[i++]=color[1]*power;a[i++]=color[2]*power;a[i++]=size;
      a[i++]=nx;a[i++]=ny;a[i++]=nz;a[i]=random();
    }
    function finish(kind){
      // Sparse sparks share the silhouette, but stay separate from its surface.
      const top=n;
      while(n<count){
        const k=Math.floor(random()*top)*12,r=5+random()**3*59,b=random()*TAU;
        add(a[k]+cos(b)*r,a[k+1]+(random()-.6)*r*1.5,a[k+2]+sin(b)*r,kind,
            random()<.46?gold:ice,.08+random()*.29,.6+random()**4*1.48);
      }
      for(let i=n-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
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
          intensity*(.46+random()*.81),size*(.65+random()*.72),-c*nx+s*ny,u*nz+v*nd,nd*u-nz*v);
    }
    return finish(5);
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
    // Facades, vertical ribs, setbacks and individually lit window bays.
    function block(x,z,base,top,w,d,style=0,taper=1){
      const hero=style>0,trim=style===1?warm:style===2?ice:frost;
      const height=base-top;
      for(const [nx,nz] of [[0,1],[1,0],[0,-1],[-1,0]]){
        const half=(nx?w:d)/2,span=nx?d:w;
        const columns=max(2,Math.round(span/(hero?3.7:4.6))),floors=max(1,Math.round(height/(hero?4.7:5.7)));
        function pt(u,v){
          const k=1-(1-taper)*v;
          return [x+(nx*half+nz*(u-.5)*span)*k,base-height*v,z+(nz*half-nx*(u-.5)*span)*k];
        }
        line(pt(0,1),pt(1,1),trim,hero?.9:.53,1.7);
        line(pt(0,0),pt(0,1),trim,hero?.79:.4,1.65,1.5);
        if(style===2)line(pt(0,0),pt(1,1),frost,.63,1.75);
        for(let j=0;j<columns;j++){
          const accent=random()<.19;
          if(hero&&style!==2&&j%2===0)line(pt((j+.08)/columns,0),pt((j+.08)/columns,1),gold,.38,2,1.38);
          for(let h=0;h<floors;h++){
            const lit=random(),a=pt((j+.5)/columns,(h+.5)/floors);
            const brightness=(lit>.71?.98:.23+random()*.28)*(hero?1:.83);
            const color=lit>.81||accent?gold:style===1?warm:ice;
            p(...a,color,brightness,1.5+random()*.7,nx,nz);
            if(lit>.63)p(a[0],a[1]+1.11,a[2],color,brightness*.84,1.25,nx,nz);
          }
        }
      }
    }
    // Empire State Building
    block(-32,8,ground,198,83,49,1);
    for(const [bottom,top,w,d] of [[198,165,66,42],[165,71,49,39],[71,56,44,33],[56,44,35,27],[44,32,27,21],[32,23,19,16],[23,9,11,10]])
      block(-32,8,bottom,top,w,d,1);
    for(const x of [-34,-32,-30])line([x,9,8],[x,-22,8],warm,1.2,1.15);
    line([-32,-22,8],[-32,-58,8],gold,1.3,1.15,1.9);
    p(-32,-58,8,warm,1.8,4.4);
    // One World Trade Center and the tiered Chrysler crown.
    block(-162,-23,ground,73,58,47,2,.61);
    block(-162,-23,73,68,37,29,2);
    line([-162,68,-23],[-162,8,-23],frost,1,1.27);
    block(80,-34,ground,132,48,41,1);
    for(let h=0;h<7;h++){
      const r=24-h*3,top=112-h*9;
      for(let j=0;j<96;j++){
        const a=j*TAU/96;
        p(80+r*cos(a),top+abs(cos(a*2))*15,-34+r*sin(a),h%2?warm:frost,.94,1.6);
        p(80+r*cos(a),top+abs(cos(a*2))*15+3,-34+r*sin(a),ice,.65,1.35);
      }
    }
    line([80,61,-34],[80,16,-34],warm,1.18,1.24);
    for(const [x,z,y,w,d] of [[-97,-68,129,41,40],[17,-81,98,25,29],[147,-65,139,39,33],[193,-40,184,40,39],[-222,-40,207,39,33],[42,5,158,28,26],[120,7,185,26,32],[-92,24,172,37,39],[-211,12,233,38,30],[179,8,213,42,43],[227,-4,242,36,24]])
      block(x,z,ground,y,w,d);
    for(let i=0;i<16;i++){
      const x=-236+i*31;
      const y=ground-31-random()*80;
      block(x,57+random()*14,ground,y,20+random()*10,19);
    }
    // Suspension bridge in the foreground, with twin stone towers and hanging cables.
    for(const z of [101,117]){
      for(const x of [63,183]){
        for(const side of [-1,1]){
          const xp=x+side*6;
          line([xp,ground,z],[xp,243,z],warm,.93,1.32);
          line([xp+1,ground,z],[xp+1,243,z],ice,.76,1.32);
          line([xp,266,z],[x,257,z],gold,.97,1.2);
        }
        line([x-7,243,z],[x+7,243,z],warm,1.12,1.1);
        line([x-7,248,z],[x+7,248,z],warm,.95,1.1);
      }
      for(let x=-5;x<258;x++){
        const near=x<63?63-x:x>183?x-183:min(x-63,183-x);
        const y=245+43*(1-(1-min(1,near/60))**2);
        p(x,y,z,warm,1.1,1.53);
        if(x%6===0)line([x,y,z],[x,302,z],gold,.67,1.65,1.22);
        p(x,302,z,gold,.99,1.73);
        p(x,306,z,ice,.81,1.62);
      }
    }
    for(let j=0;j<4400;j++){
      const x=(random()-.5)*515,z=(random()-.5)*213;
      p(x,ground+random()*5,z,random()<.34?warm:ice,random()*.8,1.46);
    }
    return finish(6);
  }
  function tower(data,first,count){
    seed=3261;
    const points=new Float32Array(count*12);
    for(let i=0;i<count;i++){
      for(let j=0;j<8;j++)points[i*12+j]=data[(i+first)*8+j];
      points[i*12+11]=random();
    }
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
  return {tower,car,city,burst};
})();
