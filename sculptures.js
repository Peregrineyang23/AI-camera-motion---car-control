// All three forms share particle indices. XYZ uses the same units and Y axis as the lighthouse.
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
      if(points[i+3]===2||points[i+3]===3)continue;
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
      a.hull=envelope(a,top);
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
  return {tower,car,city,burst};
})();
