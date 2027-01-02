import*as o from"./vendor.mjs?v=trailsB50cc88";const{sin:$,cos:E,PI:ie}=Math,ne=ie*2;export function worldLights(){const c=new o.HemisphereLight(14809087,5794698,1);c.position.set(0,0,1);const M=new o.DirectionalLight,S=new o.DirectionalLight,q=new o.PointLight(9165311,0,14,1.5);return[c,M,S,q]}export function makeWorld(c){const M=new o.Vector3,S=new o.Color,q=new o.Color,A=new o.Color,w={capturing:{value:0},sun:{value:M},sky:{value:S},rim:{value:q},mist:{value:A},time:{value:0},dist:{value:0},mode:{value:0}};function j(e){return new o.ShaderMaterial({uniforms:w,side:o.DoubleSide,vertexShader:"varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",fragmentShader:`varying vec3 P;uniform vec3 sun,sky,rim,mist;uniform float time,dist,mode,capturing;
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
      ${e}
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`})}function g(e,t,i,s=0,a=0,n=0){const f=new o.Mesh(t,i);return f.position.set(s,a,n),e.add(f),f}const J=g(c,new o.SphereGeometry(320,48,24),j(`
    float h=max(0.,ray.z),s=max(0.,dot(ray,sun));
    vec2 uv=ray.xy*vec2(1.,.7)/max(.065,h+.06);
    float cloud=fbm(uv*vec2(1.55,4.)+time*.008);
    col=mix(mist,sky,1.-exp(-h*6.2));
    col=mix(col,mix(rim,vec3(.85),.14),smoothstep(.5,.83,cloud)*.36*smoothstep(.015,.19,h));
    col+=rim*(.36*pow(s,14.)+.43*pow(s,245.)+.62*pow(s,1800.));
    col+=vec3(1.,.92,.68)*4.*smoothstep(.99975,.99982,s);
    if(mode<.5&&ray.z<.22){
      for(int i=0;i<3;i++){
        float j=float(i),peak=fbm(ray.xy*(7.+4.*j)+vec2(17.*j,3.));
        float m=(.025+peak*.17)*(1.-.27*j)*(.32+.68*(1.-pow(s,8.)));
        float rock=fbm(ray.xy*57.+vec2(9.*ray.z,j*13.)+peak*2.);
        if(ray.z<m)col=mix(sky*.18+vec3(.009,.02,.039),mist,.54-j*.22+.12*rock)
          +rim*pow(s,12.)*(.28+.9*exp(-abs(ray.z-m)*65.));
      }
    }
    if(mode>3.5)col=sky+vec3(.018,.082,.115)*exp(-abs(ray.z)*6.)*(.7+.3*sin(ray.x*7.));
    if(capturing>0.){
      if(mode<1.5){
        col+=rim*(13.*pow(s,94.)+42.*pow(s,1350.));
        col+=vec3(.75,.86,1.)*(.6*h+2.5*pow(max(0.,dot(ray,normalize(vec3(.12,.6,.65)))),9.));
        col+=mix(vec3(1.,.64,.42),vec3(.72,.86,1.),mode)*1.36*exp(-abs(h-.19)*13.);
      }else if(mode>3.5){
        col+=vec3(.61,.86,1.)*(4.2*exp(-abs(h-.73)*32.)+1.9*exp(-abs(h-.54)*92.)+.4*h);
      }
    }
 `)),K=g(c,new o.PlaneGeometry(530,530),j(`
    vec2 xy=P.xy+vec2(dist*.28,0.);
    float wave=fbm(xy*vec2(1.55,7.1)+time*.28);
    float gloss=pow(max(0.,dot(reflect(ray,normalize(vec3(.02,wave*.21-.105,1.))),sun)),380.);
    col=mix(vec3(.012,.105,.143),mist,.22+.3*wave)+rim*gloss*(1.+wave*4.);
    col=mix(col,mist,.49*smoothstep(35.,250.,d));
 `),0,0,-3.4),O=g(c,new o.PlaneGeometry(456,16),j(`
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
    col=mix(col,mist,smoothstep(28.,142.,d));
 `),0,0,-.004),x=new o.Group,r=new o.Group,m=new o.Group,b=new o.Group;c.add(x,r,m,b);const B=new o.BoxGeometry,p=e=>new o.MeshBasicMaterial({color:e});function l(e,t,i,s,a,n,f,y){const P=g(e,B,y,t,i,s);return P.scale.set(a,n,f),P}function d(e,t,i,s,a=38){const n=new o.InstancedMesh(B,t,a*s.length),f=new o.Matrix4;let y=0;for(let P=-a/2;P<a/2;P++)for(const[Y,Z,ee,oe,te,ae]of s)n.setMatrixAt(y++,f.makeScale(oe,te,ae).setPosition(Y+P*i,Z,ee));return n.userData.period=i,e.add(n),n}const v=(...e)=>e.flatMap(([t,i,...s])=>[[t,-i,...s],[t,i,...s]]),h=new o.MeshStandardMaterial({color:7700630,metalness:.68,roughness:.34});for(const e of[-1,1])l(m,0,e*7.35,.12,345,.44,.28,h),l(m,0,e*7.36,.92,345,.105,.069,h),l(m,0,e*7.36,.68,345,.065,.042,h);d(m,h,3.5,v([0,7.36,.575,.095,.092,.69]),76),d(m,p(16767123),7,v([0,7.11,.18,.18,.046,.085]),38);const Q=new o.ShaderMaterial({uniforms:w,vertexShader:`varying vec3 w;varying vec2 pane;varying float id;uniform float dist;
    void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;
    pane=uv*vec2(length(instanceMatrix[0].xyz)+length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))*vec2(.54,.39);
    id=instanceMatrix[3].x;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 w;varying vec2 pane;varying float id;uniform vec3 sky,rim,mist;uniform float mode,capturing;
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
     c*=1.+capturing*(.7+light*win*2.8);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`}),C=new o.InstancedMesh(B,Q,132);let I=781,u=()=>(I=I*16807%2147483647)/2147483647;for(let e=0;e<132;e++){const t=e%33,i=e%2===0?1:-1,s=9+u()**2*64;C.setMatrixAt(e,new o.Matrix4().makeScale(7+9*u(),8+7*u(),s).setPosition((t-16)*10+u()*6,i*(23+Math.floor(e/66)*18+u()*6),s*.5-1))}C.userData.period=110,x.add(C);for(const e of[-1,1])l(x,0,e*18,-.05,360,21,.24,h);d(x,h,17,v([0,7.64,3.2,.11,.11,6.4],[0,6.81,6.4,.12,1.8,.11]),20),d(x,p(16772834),17,v([0,6.36,6.32,.13,.87,.07]),20);const T=p(1055013),H=p(2373194),D=p(11532543),_=p(16745553);for(const e of[-1,1])l(r,0,e*7.9,3.5,360,.32,7.1,T),l(r,0,e*7.64,1.31,360,.16,.044,_),l(r,0,e*7.64,1.62,360,.12,.019,_),l(r,0,e*7.64,4.93,360,.12,.039,D),l(r,0,e*2.9,6.73,360,.19,.04,D);l(r,0,0,7,360,16,.25,T),d(r,H,4,v([0,7.75,3.45,.4,.28,6.9]).concat([[0,0,6.86,.44,15.6,.12]]),80),d(r,D,8,v([0,7.57,3.98,.155,.115,4.47]).concat([[0,0,6.68,.15,15.2,.07]])),d(r,_,4,v([0,7.53,.38,2.91,.12,.1]),74);const se=g(b,new o.PlaneGeometry(110,110),j(`
    float r=length(P.xy*.84);
    float ring=line(r-3.54,.012)+.25*line(r-3.62,.006);
    float spokes=line(fract(atan(P.y,P.x)*28.648)-.5,.06)*line(r-3.40,.037);
    float brush=noise(P.xy*vec2(23.,142.));
    col=vec3(.015,.031,.056)*(.7+.43*brush)+vec3(.018,.128,.166)*exp(-sq((r-2.4)*.62));
    col+=vec3(.17,.85,1.)*(ring+.4*spokes+.19*exp(-abs(r-3.54)*6.));
    col*=1.-smoothstep(4.,32.,r);
 `),0,0,-.013),L=p(8910079);for(let e=0;e<76;e++){const t=ne*e/76;l(b,E(t)*15,$(t)*15,2.3,.06,.06,4.6,e%4?H:L)}for(const e of[.08,4.6,6.6]){const t=g(b,new o.TorusGeometry(15,.036,6,128),L);t.position.z=e}const N=new o.BufferGeometry,U=[];for(let e=0;e<1200;e++){const t=11+u()*5;U.push(E(e)*t,$(e)*t,u()*7)}N.setAttribute("position",new o.Float32BufferAttribute(U,3));const V=new o.Points(N,new o.PointsMaterial({color:8714751,transparent:!0,opacity:.48,size:.014,depthWrite:!1,blending:o.AdditiveBlending}));b.add(V);const[W,k,z,G]=worldLights();c.add(W,k,z,G);const R=[[3426418,16759949,16750413,.97,1.46,.86],[4687039,15720409,16772547,1.05,2.28,1.28],[266278,528680,16729113,.76,.25,.18],[858433,3757180,16745569,.68,.58,.32],[66829,334897,9236223,.92,1,.45]];c.fog=new o.Fog(1652819,36,132);function F(e,t,i,s){const a=[0,1,2,1,3,4,4,4,4][t],n=R[a];S.set(n[0]),A.set(n[1]),q.set(n[2]),M.set(...[[-.754,-.657,.137],[-.74,.6,.33],[0,0,1],[.22,-1,.14],[-1,0,.52]][a]).normalize(),c.fog.color.copy(A),c.environmentIntensity=n[3],k.color.set(a===0?16768710:14938111),k.position.set(5,3,7),k.intensity=n[4],z.position.copy(M),z.color.set(a===4?8318463:a===2?6933247:n[2]),z.intensity=a===0?3.2:2.2,W.intensity=n[5],G.position.set(5-i%10,a===2?2.6:-3,3.75),G.intensity=(a===2?43:a===3?20:a===4?11:0)*(1-.95*(G.position.x/5)**4),h.color.set(a===2?728626:a===3?2504266:4937840),w.mode.value=a,w.time.value=e,w.dist.value=i,O.visible=m.visible=t<5,K.visible=t===0||t===3,x.visible=t===1||t===4,r.visible=t===2,b.visible=t>=5,J.position.copy(s.position),V.rotation.z=e*.02;for(const f of[m,r,x])if(f.visible)for(const y of f.children)y.userData.period&&(y.position.x=-(i%y.userData.period))}F.lights=[W,k,z,G];const X=[D,_,L].map(e=>[e,e.color.clone()]);return F.capture=e=>{w.capturing.value=Number(e);for(const[t,i]of X)t.color.copy(i).multiplyScalar(e?10:1)},F}
