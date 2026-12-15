import * as T from './vendor.mjs';
const {sin,cos,PI}=Math;
const tau=PI*2;
export function makeWorld(scene){
 const sun=new T.Vector3(),sky=new T.Color(),rim=new T.Color(),fog=new T.Color();
 const U={sun:{value:sun},sky:{value:sky},rim:{value:rim},mist:{value:fog},time:{value:0},dist:{value:0},mode:{value:0}};
 function shader(main){
   return new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
    vertexShader:`varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 P;uniform vec3 sun,sky,rim,mist;uniform float time,dist,mode;
    float sq(float a){return a*a;}
    float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float fbm(vec2 p){return .55*noise(p)+.27*noise(p*2.17)+.13*noise(p*4.73)+.05*noise(p*10.4);}
    float line(float x,float w){float aa=max(.0002,fwidth(x));return 1.-smoothstep(w-aa*.45,w+aa*.75,abs(x));}
    void main(){
      vec3 ray=normalize(P-cameraPosition);
      float d=distance(P,cameraPosition);
      vec3 col=vec3(0.);
      ${main}
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`});
 }
 function mesh(parent,geo,mat,x=0,y=0,z=0){
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 const dome=mesh(scene,new T.SphereGeometry(320,48,24),shader(`
    float h=max(0.,ray.z),s=max(0.,dot(ray,sun));
    vec2 uv=ray.xy*vec2(1.,.7)/max(.065,h+.06);
    float cloud=fbm(uv*vec2(1.55,4.)+time*.008);
    col=mix(mist,sky,1.-exp(-h*4.1));
    col=mix(col,mix(rim,vec3(.85),.14),smoothstep(.5,.83,cloud)*.36*smoothstep(.015,.19,h));
    col+=rim*(.36*pow(s,14.)+.43*pow(s,245.)+.62*pow(s,1800.));
    col+=vec3(1.,.92,.68)*4.*smoothstep(.99975,.99982,s);
    if(mode<1.5&&ray.z<.22){
      for(int i=0;i<3;i++){
        float j=float(i),peak=fbm(ray.xy*(7.+4.*j)+vec2(17.*j,3.));
        float m=(.025+peak*.17)*(1.-.27*j)*(.32+.68*(1.-pow(s,8.)));
        float rock=fbm(ray.xy*57.+vec2(9.*ray.z,j*13.)+peak*2.);
        if(ray.z<m)col=mix(sky*.18+vec3(.009,.02,.039),mist,.54-j*.22+.12*rock)
          +rim*pow(s,12.)*(.28+.9*exp(-abs(ray.z-m)*65.));
      }
    }
    if(mode>3.5)col=sky+vec3(.018,.082,.115)*exp(-abs(ray.z)*6.)*(.7+.3*sin(ray.x*7.));
 `));
 const water=mesh(scene,new T.PlaneGeometry(530,530),shader(`
    vec2 xy=P.xy+vec2(dist*.28,0.);
    float wave=fbm(xy*vec2(1.55,7.1)+time*.28);
    float gloss=pow(max(0.,dot(reflect(ray,normalize(vec3(.02,wave*.21-.105,1.))),sun)),380.);
    col=mix(vec3(.012,.105,.143),mist,.22+.3*wave)+rim*gloss*(1.+wave*4.);
    col=mix(col,mist,.49*smoothstep(35.,250.,d));
 `),0,0,-3.4);
 const road=mesh(scene,new T.PlaneGeometry(456,16),shader(`
    vec2 a=P.xy+vec2(dist,0.);
    float lane=abs(a.y),grit=noise(a*vec2(2.5,76.));
    float grain=mix(grit,.52,smoothstep(6.,34.,d));
    float shade=.48+.36*grain+.13*noise(a*vec2(1.5,9.))+.08*cos(a.y*6.);
    float lanes=line(lane-2.15,.06)*smoothstep(0.,.06,min(mod(a.x,8.),3.15-mod(a.x,8.)))+line(lane-6.6,.071);
    float seam=line(lane-4.3,.012)+line(mod(a.x,12.)-6.,.013);
    col=(.014+.047*mist)*shade;
    col+=lanes*vec3(.53,.55,.54)*(.75+.25*grain);
    col+=vec3(.88,.5,.1)*line(lane-6.93,.048);
    col*=1.-seam*.52;
    float spec=pow(max(0.,dot(sun,reflect(ray,vec3(0.,0.,1.)))),32.);
    col+=rim*spec*(.16+.48*grain);
    if(mode>1.5){
      float nearWall=pow(lane/8.,1.75);
      float band=pow(.5+.5*cos(a.x*.7854),8.);
      col*=.26+.18*grain;
      col+=(.07+.12*grain)*nearWall*(.33+band)*mix(rim,sky,.25);
      col+=vec3(.04,.14,.24)*band*(.12+grain)*(.38+nearWall);
      col+=vec3(.22,.62,.94)*pow(max(0.,1.-abs(lane-3.1)*.39),5.)*(.27+.62*grain)*(.36+band);
      col+=vec3(.17,.32,.39)*smoothstep(1.9,3.,P.x)*exp(-abs(lane-.78)*1.5)*exp(-abs(P.x-3.)*.4);
      col+=vec3(.46,.018,.004)*smoothstep(1.9,2.65,-P.x)*exp(-abs(lane-.82)*3.)*exp(-abs(P.x+2.)*.95);
    }
    col=mix(col,mist,smoothstep(36.,190.,d));
 `),0,0,-.004);
 const city=new T.Group(),tunnel=new T.Group(),bridge=new T.Group(),dock=new T.Group();
 scene.add(city,tunnel,bridge,dock);
 const unit=new T.BoxGeometry(),basic=c=>new T.MeshBasicMaterial({color:c});
 function bar(parent,x,y,z,l,w,h,mat){
   const m=mesh(parent,unit,mat,x,y,z);m.scale.set(l,w,h);return m;
 }
 // A repeating strip translated in metres keeps the wheels and scenery in phase.
 function row(parent,mat,step,items,count=38){
   const m=new T.InstancedMesh(unit,mat,count*items.length),matrix=new T.Matrix4();
   let i=0;
   for(let n=-count/2;n<count/2;n++)for(const [x,y,z,l,w,h] of items){
     m.setMatrixAt(i++,matrix.makeScale(l,w,h).setPosition(x+n*step,y,z));
   }
   m.userData.period=step;parent.add(m);return m;
 }
 const mirrored=(...items)=>items.flatMap(([x,y,...s])=>[[x,-y,...s],[x,y,...s]]);
 const rail=new T.MeshStandardMaterial({color:0x758096,metalness:.68,roughness:.34});
 for(const side of [-1,1]){
   bar(bridge,0,side*7.35,.12,345,.44,.28,rail);
   bar(bridge,0,side*7.36,.92,345,.105,.069,rail);
   bar(bridge,0,side*7.36,.68,345,.065,.042,rail);
 }
 row(bridge,rail,3.5,mirrored([0,7.36,.575,.095,.092,.69]),76);
 row(bridge,basic(0xffd893),7,mirrored([0,7.11,.18,.18,.046,.085]),38);
 // Window mullions, floor slabs, randomized offices and a reflection gradient.
 const facade=new T.ShaderMaterial({uniforms:U,
   vertexShader:`varying vec3 w;varying vec2 pane;varying float id;uniform float dist;
    void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;
    pane=uv*vec2(length(instanceMatrix[0].xyz)+length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))*vec2(.54,.39);
    id=instanceMatrix[3].x;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`varying vec3 w;varying vec2 pane;varying float id;uniform vec3 sky,rim,mist;uniform float mode;
   void main(){
     vec2 f=fract(pane);float office=fract(sin(dot(floor(pane)+id,vec2(45.12,84.37)))*736.23);
     float light=smoothstep(.58,.92,office);
     float win=step(.055,f.x)*step(.19,f.y)*step(f.y,.91);
     float night=step(2.5,mode);
     float band=.44+.44*cos(id*13.38+w.z*.05);
     vec3 tint=mix(sky,mist,band);
     vec3 c=(.102+.23*win)*tint*(1.1+sin(id*8.)*.49)+.018;
     c+=win*light*mix(vec3(.43,.65,1.),vec3(1.,.65,.28),step(.5,band))*(.12+night*.9);
     c+=vec3(.27,.87,1.)*step(.991,f.y)*step(.61,band)*night*.62;
     c=mix(c,mist,smoothstep(12.,148.,distance(w,cameraPosition))*.96);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`});
 const towers=new T.InstancedMesh(unit,facade,132);
 let seed=781,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<132;i++){
   const n=i%33,side=i%2===0?1:-1,h=9+rand()**2*64;
   towers.setMatrixAt(i,new T.Matrix4().makeScale(7+9*rand(),8+7*rand(),h).setPosition((n-16)*10+rand()*6,side*(23+Math.floor(i/66)*18+rand()*6),h*.5-1));
 }
 towers.userData.period=110;city.add(towers);
 for(const side of [-1,1])bar(city,0,side*18,-.05,360,21,.24,rail);
 row(city,rail,17,mirrored([0,7.64,3.2,.11,.11,6.4],[0,6.81,6.4,.12,1.8,.11]),20);
 row(city,basic(0xffeee2),17,mirrored([0,6.36,6.32,.13,.87,.07]),20);
 const graphite=basic(0x101925),steel=basic(0x24364a),ice=basic(0xaff8ff),warm=basic(0xff8451);
 for(const side of [-1,1]){
   bar(tunnel,0,side*7.9,3.5,360,.32,7.1,graphite);
   bar(tunnel,0,side*7.64,1.31,360,.16,.044,warm);
   bar(tunnel,0,side*7.64,1.62,360,.12,.019,warm);
   bar(tunnel,0,side*7.64,4.93,360,.12,.039,ice);
   bar(tunnel,0,side*2.9,6.73,360,.19,.04,ice);
 }
 bar(tunnel,0,0,7,360,16,.25,graphite);
 row(tunnel,steel,4,mirrored([0,7.75,3.45,.4,.28,6.9]).concat([[0,0,6.86,.44,15.6,.12]]),80);
 row(tunnel,ice,8,mirrored([0,7.57,3.98,.155,.115,4.47]).concat([[0,0,6.68,.15,15.2,.07]]));
 row(tunnel,warm,4,mirrored([0,7.53,.38,2.91,.12,.1]),74);
 const deck=mesh(dock,new T.PlaneGeometry(110,110),shader(`
    float r=length(P.xy*.84);
    float ring=line(r-3.54,.012)+.25*line(r-3.62,.006);
    float spokes=line(fract(atan(P.y,P.x)*28.648)-.5,.06)*line(r-3.40,.037);
    float brush=noise(P.xy*vec2(23.,142.));
    col=vec3(.015,.031,.056)*(.7+.43*brush)+vec3(.018,.128,.166)*exp(-sq((r-2.4)*.62));
    col+=vec3(.17,.85,1.)*(ring+.4*spokes+.19*exp(-abs(r-3.54)*6.));
    col*=1.-smoothstep(4.,32.,r);
 `),0,0,-.013);
 const glow=basic(0x87f4ff);
 for(let i=0;i<76;i++){
   const a=tau*i/76;
   bar(dock,cos(a)*15,sin(a)*15,2.3,.06,.06,4.6,i%4?steel:glow);
 }
 for(const h of [.08,4.6,6.6]){
   const band=mesh(dock,new T.TorusGeometry(15,.036,6,128),glow);band.position.z=h;
 }
 const pointGeo=new T.BufferGeometry();
 const dust=[];
 for(let i=0;i<1200;i++){
   const r=11+rand()*5;
   dust.push(cos(i)*r,sin(i)*r,rand()*7);
 }
 pointGeo.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 const grains=new T.Points(pointGeo,new T.PointsMaterial({color:0x84f9ff,transparent:true,opacity:.48,size:.014,depthWrite:false,blending:T.AdditiveBlending}));
 dock.add(grains);
 const hemi=new T.HemisphereLight(0xe1f7ff,0x586b8a,1);hemi.position.set(0,0,1);
 const key=new T.DirectionalLight(),edge=new T.DirectionalLight(),lamp=new T.PointLight(0x8bd9ff,0,14,1.5);
 scene.add(hemi,key,edge,lamp);
 const presets=[
   [0x344872,0xffbc8d,0xff974d,.68,1.33,.75], // first light
   [0x1c6991,0x9ad9e6,0xffe7be,1.05,2.28,1.28],
   [0x041026,0x081128,0xff4419,.27,.25,.18],
   [0x0d1941,0x39547c,0xff8461,.42,.58,.32],
   [0x01050d,0x051c31,0x8ceeff,.65,1,.45]
 ];
 scene.fog=new T.Fog(0x193853,36,132);
 function draw(t,id,travel,cam){
   const mode=[0,1,2,1,3,4,4,4,4][id],p=presets[mode];
   sky.set(p[0]);fog.set(p[1]);rim.set(p[2]);
   sun.set(...[[-.754,-.657,.137],[-.74,.6,.33],[0,0,1],[.22,-1,.14],[-1,0,.52]][mode]).normalize();
   scene.fog.color.copy(fog);scene.environmentIntensity=p[3];
   scene.environmentRotation.set(.08*sin(t*.9),.12*sin(t*.51),t*(mode===2?1.21:.19));
   key.color.set(mode===0?0xffdec6:0xe3efff);key.position.set(5,3,7);key.intensity=p[4];
   edge.position.copy(sun);edge.color.set(mode===4?0x7eedff:mode===2?0x69caff:p[2]);edge.intensity=mode===0?4.6:3;
   hemi.intensity=p[5];
   lamp.position.set(5-travel%10,mode===2?2.6:-3,3.75);
   lamp.intensity=(mode===2?43:mode===3?20:mode===4?11:0)*(1-.95*(lamp.position.x/5)**4);
   rail.color.set(mode===2?0x0b1e32:mode===3?0x26364a:0x4b5870);
   U.mode.value=mode;U.time.value=t;U.dist.value=travel;
   road.visible=bridge.visible=id<5;water.visible=id===0||id===3;
   city.visible=id===1||id===4;tunnel.visible=id===2;dock.visible=id>=5;
   dome.position.copy(cam.position);grains.rotation.z=t*.02;
   for(const set of [bridge,tunnel,city])if(set.visible){
     for(const o of set.children)if(o.userData.period)o.position.x=-(travel%o.userData.period);
   }
 }
 // Project the moving strip lights onto both glass and clearcoat. The
 // reflected direction is world-relative, so the streaks follow camera cuts.
 draw.lights=[hemi,key,edge,lamp];
 U.onRoad={value:0};
 draw.strength=U.onRoad;
 draw.reflect=material=>{
   material.onBeforeCompile=program=>{
     Object.assign(program.uniforms,U);
     program.fragmentShader='uniform float mode,dist,time,onRoad; uniform vec3 sun;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 studioLight=outgoingLight;
       vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       vec3 point=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
       float band=exp(-abs(R.z-.19)*27.);
       float road=1.-smoothstep(-.5,-.11,R.z);
       outgoingLight*=1.-.62*road;
       if(mode<.5){
         outgoingLight+=vec3(1.,.41,.1)*(.15*band+1.7*pow(max(0.,dot(R,sun)),22.));
       }else if(mode>1.5&&mode<3.5){
         float scroll=point.x+dist+R.x*6./max(.33,length(R.yz));
         float rib=pow(.5+.5*cos(scroll*.7854),54.);
         float strip=exp(-abs(R.z-.83)*48.)+exp(-abs(R.z-.58)*70.);
         outgoingLight+=vec3(.29,.73,1.)*(.49*rib+.53*strip)*smoothstep(-.1,.18,R.z);
         outgoingLight+=vec3(1.,.16,.034)*band*.54;
       }else if(mode>3.5){
         outgoingLight+=vec3(.08,.32,.47)*(.55*band+.4*pow(.5+.5*cos(atan(R.y,R.x)*19.),100.));
       }else{
         outgoingLight+=vec3(.32,.46,.55)*(.3*band+.14*pow(.5+.5*cos(R.x*27.+dist*.51),16.));
       }
       outgoingLight=mix(studioLight,outgoingLight,onRoad);
       #include <opaque_fragment>
     `);
   };
   material.needsUpdate=true;
 };
 return draw;
}
