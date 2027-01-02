export function passage({T:n,renderer:F,scene:ue,cam:f}){const D=n.MathUtils.lerp,le=t=>n.MathUtils.clamp(t,0,1),p=(t,e,c)=>n.MathUtils.smoothstep(t,e,c),N=new n.Vector3,Z=new n.Vector2,$=new n.Vector3,J=()=>new n.Vector4,x={},he=Math.PI*2;let C,d,i,se,b,P,O,R;function K(t){return N.fromArray(t).project(f),[(1+N.x)*d*.5,(1-N.y)*i*.5]}function ve(t){t.updateMatrixWorld(!0);const e=t.projectionMatrix.elements,{x:c,y:a,z:r}=t.position,s=t.getWorldDirection(new n.Vector3),o=Math.hypot(c,a,r-.8),v=t.position.clone().addScaledVector(s,o),g=t.clone();g.lookAt(v);const u=g.quaternion.invert().multiply(t.quaternion);return{source:t.clone(),yaw:Math.atan2(a,c),pitch:Math.asin((r-.8)/o),radius:o,q:v,bank:Math.atan2(2*u.z*u.w,1-2*u.z*u.z),slope:1/e[5],cx:.5-.5*e[8],cy:.5+.5*e[9]}}function me(t,e,c,a=0){C&&pe(),C=f.clone(),Object.assign(x,{out:t,style:e,f:0,energy:0,flash:0,focusBlur:0}),F.getDrawingBufferSize(Z),d=Math.max(1,Z.x),i=Math.max(1,Z.y),b=ve(C),P=ve(c),R=a;const r=P.yaw-b.yaw;O=Math.atan2(Math.sin(r),Math.cos(r)),x.front=Math.cos(b.yaw+O*.5)>0,ge(),f.copy(C)}const M=80,k=new Float64Array(M+1),T=[[0,0,.79],[0,0,1.42],[0,0,.22]];for(const t of[-1,1])for(const e of[-1,1])T.push([e*1.44,t*.83,.35],[e*2.07,t*.69,.79],[e*.8,t*.64,1.26]);const xe=T.map(()=>new n.Vector3);function ge(){const t=d/i;for(let e=0;e<=M;e++){fe(e/M);let c=0,a=0;for(let r=0;r<T.length;r++){const s=N.fromArray(T[r]).project(f),o=xe[r],v=Math.hypot((s.x-o.x)*t,s.y-o.y)*.5,g=Math.min(Math.max(Math.abs(s.x),Math.abs(s.y)),Math.max(Math.abs(o.x),Math.abs(o.y))),u=v*(1-p(g,1,1.55));c=Math.max(c,u),a+=u,o.copy(s)}e&&(k[e]=.002+c*.68+a/T.length)}for(let e=0;e<M;e+=M/2){const c=e+M/2;for(let a=0;a<4;a++){let r=0;for(let o=e+1;o<=c;o++)r+=k[o];const s=r*1.32*Math.abs(O)/Math.PI;for(let o=e+1;o<=c;o++){const v=p(o/M,0,1)-p((o-1)/M,0,1);k[o]=Math.max(k[o],s*v)}}}for(let e=1;e<=M;e++)k[e]+=k[e-1]}function ye(t){if(t<=0||t>=1)return t;const e=k[M/2],c=k[M]-e,a=2*e*c/(e+c),r=t<.5,s=r?2*t:2*(1-t),o=r?e:c,v=s<.15?s*(1-(1-s/.15)**2):s,g=v*v*((3-2*v)*o+(v-1)*a),u=r?g:k[M]-g;let m=0,l=M;for(;l-m>1;){const z=m+l>>1;k[z]<u?m=z:l=z}return(m+(u-k[m])/(k[l]-k[m]))/M}function ce(t,e){fe(ye(le(t?1-e/66:e/66)))}function fe(t){if(t===0||t===1){const H=t===0?b:P;f.copy(H.source),f.updateMatrixWorld(!0),$.copy(H.q);return}const e=t*t*(3-2*t),c=Math.pow(Math.sin(t*Math.PI),2),a=R===1,r=R===2,s=b.yaw+e*O,o=a?p(t,.08,.466)*(1-p(t,.564,.924)):c,v=p(Math.abs(O),.28,Math.PI),g=D(D(b.pitch,P.pitch,e),r?1.318:a?.1:.29+.07*v,o),u=(H,ie,h)=>H*Math.pow(ie/H,h),m=u(u(b.radius,P.radius,e),r?10.6:a?6.45:9.2,o),l=a?D(.216,.166,p(Math.abs(Math.cos(s)),.39,.99)):r?.302:.235,z=u(b.radius*b.slope,P.radius*P.slope,e),Q=Math.max((r?3.12:a?1.38:2.56)*i/d,l*(r?10.6:a?6.45:9.2)*(1+v*.09)),V=u(z,Q,o)/m,A=m*Math.cos(g);f.position.set(A*Math.cos(s),A*Math.sin(s),.8+m*Math.sin(g)),$.lerpVectors(b.q,P.q,e);const U=Math.sin(b.yaw+.5*O)>=0?1:-1,ee=a?p(t,.14,.475)*(1-p(t,.54,.861)):c;N.set(a?x.front?1.71:-1.64:0,a?.43*U:0,a?x.front?.715:.89:.77),$.lerp(N,ee),f.up.set(0,0,1),f.lookAt($),f.rotateZ(D(b.bank,P.bank,e)),f.near=C.near,f.far=C.far,f.fov=2*Math.atan(V)*180/Math.PI;const re=D(D(b.cx,P.cx,e),.5,o),te=D(D(b.cy,P.cy,e),.512,o);f.setViewOffset(d,i,d*(.5-re),i*(.5-te),d,i),f.updateMatrixWorld(!0)}function we(t){if(!C)throw new Error("Start camera passage before sampling");const{out:e}=x,c=le(t/2.2),a=66*c,r=18,s=e?32:34,o=e?47:48,v=a>=s-1e-6!==e,g=p(a,1,r+3)*(1-p(a,o-2,64)),l=p(a,s-21,s+1)*(1-p(a,s+1,s+20)),z=p(a,6,s-5)*(1-p(a,s+6,61)),E=Math.exp(-(((a-s)/5.6)**2)),Q=l*(.78+.22*E)*[.48,.84,.71][R],V=z*(.44+.92*l+E*.47);ce(e,a),Object.assign(x,{f:a,flash:E,energy:z,focusBlur:Q,studio:v});const A=he*.336,U=A*(2*c**3-c**4),ee=e?2*A*c-U-A:U;return{studio:v,energy:z,d:ee,aim:$,pulse:V,front:x.front,light:v?(e?-.38:.44)*g:0}}function be(){F.render(ue,f),!(!C||x.energy<=1e-4)&&(F.getDrawingBufferSize(Z),!(Z.x!==d||Z.y!==i||!d||!i)&&(se??=Me(),se.expose()))}function pe(){C&&f.copy(C),C=null,se?.release(),se=null}return{start:me,sample:we,render:be,stop:pe};function Me(){const t=new n.OrthographicCamera(-1,1,1,-1,0,1),e=new n.FramebufferTexture(d,i);e.minFilter=e.magFilter=n.LinearFilter;const c=(h=!1)=>new n.WebGLRenderTarget(Math.ceil(d/2),Math.ceil(i/2),{depthBuffer:!1,generateMipmaps:h,minFilter:h?n.LinearMipmapLinearFilter:n.LinearFilter}),a=c(!0),r=c(),s=d*i>155e4||(navigator.hardwareConcurrency||8)<=4,o={raw:{value:e},image:{value:a.texture},aura:{value:r.texture},tone:{value:J()},params:{value:J()},lampsXY:{value:J()},lampGain:{value:J()},center:{value:J()},view:{value:J()}},v=`
 varying vec2 st;
 uniform vec4 tone,params,lampsXY,lampGain,center,view;
 uniform sampler2D raw,image,aura;
 vec3 studioBg(float y){
    y=1.-y;
    vec3 a=vec3(18.,21.,35.), b=vec3(57.,53.,68.), c=vec3(114.,104.,117.);
    vec3 d=vec3(65.,62.,83.),e=vec3(11.,21.,40.);
    return (y<.46?mix(a,b,y/.46):y<.58?mix(b,c,(y-.46)/.12):y<.72?mix(c,d,(y-.58)/.14):mix(d,e,(y-.72)/.28))/255.;
 }
 vec3 getRaw(vec2 uv) {
   vec4 c=texture2D(raw,uv);
   return c.rgb+(1.-c.a)*studioBg(uv.y);
 }
 float g2(vec2 d,vec2 span) { vec2 u=d/span; return exp(-dot(u,u)); }
 float body(vec2 p){
   vec2 a=(center.zw-center.xy)*vec2(view.x,1.);
   vec2 d=normalize(a);
   vec2 uv=vec2(dot(p,vec2(d.y,-d.x)),dot(p,d));
   uv=mix(p/vec2(.53,.234),uv/vec2(.156,.35),params.w);
   return exp(-dot(uv*uv,uv*uv)*.8);
 }
 float hash12(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
`;function g(h){const y=new n.Scene,q=new n.ShaderMaterial({uniforms:o,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:v+h}),G=new n.Mesh(new n.PlaneGeometry(2,2),q);return G.frustumCulled=!1,y.add(G),y}const u=g(`
 void main(){
   vec3 src=getRaw(st);
   float shake=params.z;
   float amber=tone.x,trail=tone.y,polar=tone.z;
   // Bring reflected light and paint into the same exposure around the cut.
   float Y=dot(src,vec3(.25,.65,.10));
   vec3 c=mix(src,vec3(Y)*mix(vec3(.84,.94,1.1),vec3(1.08,.91,.72),amber),shake*.48);
   vec2 d=(st-center.xy)*vec2(view.x,1.);
   float fog=1.-body(d);
   vec3 air=amber*vec3(1.,.66,.41)+trail*vec3(.25,.29,.45)+polar*vec3(.26,.52,.98);
   c*=1.-shake*.47*(1.-fog);
   c=mix(c,air*(.35+.63*st.y),shake*(.085+.74*fog));
   gl_FragColor=vec4(c,1.);
 }`),m=18,l=20,z=new Float32Array(m*(l+1)*2*3),E=new Float32Array(z.length),Q=[];for(let h=0;h<m;h++)for(let y=0;y<=l;y++){const q=2*(h*(l+1)+y);for(let G=0;G<2;G++)E.set([G*2-1,y/l,h],(q+G)*3);y<l&&Q.push(q,q+1,q+2,q+1,q+3,q+2)}const V=new n.BufferGeometry;V.setAttribute("position",new n.BufferAttribute(z,3).setUsage(n.DynamicDrawUsage)),V.setAttribute("data",new n.BufferAttribute(E,3)),V.setIndex(Q);const A=new n.Mesh(V,new n.ShaderMaterial({uniforms:o,depthTest:!1,depthWrite:!1,transparent:!0,blending:n.AdditiveBlending,side:n.DoubleSide,forceSinglePass:!0,vertexShader:"attribute vec3 data;varying vec3 val;void main(){val=data;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`uniform vec4 tone,params,lampGain; varying vec3 val;
 void main(){
  float i=mod(val.z,9.),t=val.y,q=val.x;
  float ramp=(1.-smoothstep(.06,.99,t))*smoothstep(.0,.046,t);
  float a=exp(-q*q*4.)*ramp*params.x;
  float h=step(1.5,i),b=step(5.5,i);
  vec3 light=mix(vec3(1.,.095,.009),vec3(1.,.56,.135),h);
  light=mix(light,vec3(.25,.66,1.),b*(tone.y+tone.z));
  float drive=(.16+tone.y*1.03+tone.z*.17)*(.46+params.y*.64);
  float gain=i<.5?.14:i<1.5?.74:.49;
  gl_FragColor=vec4(mix(light,vec3(.56,.78,1.),lampGain.z),a*drive*gain*(1.-.44*b)*(val.z<9.?lampGain.x:lampGain.y));
 }`}));A.frustumCulled=!1,A.renderOrder=10;const U=Array.from({length:m},()=>new Float32Array((l+1)*2));function ee(){const{out:h,f:y,style:q,energy:G}=x,ae=6.8*(.25+.75*G);for(let j=0;j<=l;j++){const S=j/l,B=S*ae;ce(h,Math.max(0,y-B));for(let w=0;w<m;w++){const W=w%9,L=w<9?1:-1,X=W<=1?0:W-5.35,Y=B*(h?.027:.041),[_,oe]=K([(x.front?2.02:-2.106)-Y,.684*L+X*(.014+.045*S),(x.front?.715:.902)+X*(.006+.05*S)-Y*.113]);U[w][2*j]=_,U[w][2*j+1]=oe}}ce(h,y);for(let j=0;j<m;j++)for(let S=0;S<=l;S++){const B=U[j],w=2*S,W=Math.max(0,w-2),L=Math.min(2*l,w+2),X=B[L]-B[W],Y=B[L+1]-B[W+1],_=j%9,ne=(_===0?.061:_===1?.008:.0034)*i*(h?.82:1)*(.5+.5*G)*(1-.45*S/l)/Math.max(.01,Math.hypot(X,Y));for(let I=0;I<2;I++){const de=(2*I-1)*ne;z.set([(B[w]+Y*de)/d*2-1,1-(B[w+1]-X*de)/i*2,0],(j*(l+1)*2+w+I)*3)}}V.attributes.position.needsUpdate=!0}const re=g(`
 vec3 flare(vec2 p,float spread){
   vec2 d=p/spread;
   float gold=tone.x,lines=tone.y,ice=tone.z;
   float e=params.x,b=params.y,peak=params.z;
   vec3 core=vec3(1.,.24,.045)+peak*vec3(.0,.27,.13);
   vec3 red=vec3(1.,.078,.016),cyan=vec3(.145,.51,1.);
   float halo=g2(d,vec2(.162,.116));
   float wide=g2(d,vec2(.44,.305));
   float hot=g2(d,vec2(.069,.031));
   float streak=g2(d,vec2(.68,.004+ice*.002));
   float line=g2(d,vec2(.9,.025));
   float rays=g2(vec2(d.x,d.y-d.x*.42),vec2(.32,.006))+g2(vec2(d.x,d.y+d.x*.58),vec2(.22,.004));
   vec3 warm=mix(red,vec3(1.,.29,.043),gold);
   vec3 flare=wide*warm*(.06+.21*b+.05*gold)+halo*red*(.20+.59*b);
   flare+=hot*core*(.3+1.45*b+.44*peak);
   flare+=mix(core,cyan,ice)*((.065+.16*ice)*line+(.12+.4*ice)*streak+ice*.32*rays)*(.38+b);
   return mix(flare,vec3(.57,.77,1.)*flare.r,lampGain.z)*e;
 }
 void main(){
    float amt=params.x,b=params.y,peak=params.z,over=params.w;
    float amber=tone.x,lines=tone.y,polar=tone.z;
    vec2 rat=vec2(view.x,1.);
    vec2 q=(st-center.xy)*rat;
    float rad=length(q),k=smoothstep(.08,.63,rad);
    float focus=.003+.009*amt*k+b*(.014+.01*amber+.015*polar+.024*k);
    float mip=clamp(log2(max(1.,view.y*focus*.14)),0.,5.3);
    // A curved shutter around the projected roof centre or a pull along
    // the optical axis. The blur always opens behind the rotating image.
    float extent=(.19+.62*lines+.17*polar)*(.2*amt+.80*b);
    vec3 sum=vec3(0.);
    float wt=0.;
    float seed=hash12(gl_FragCoord.xy);
    for(int j=0;j<12;j++){
       float t=(float(j)+seed)/12.;
       float th=t*extent*(over>.5?-.72:.19)*view.w;
       vec2 a=mat2(cos(th),sin(th),-sin(th),cos(th))*q;
       vec2 d=mix(q*(1.+.65*extent*t)+vec2(.061*t*extent,0.),a,over);
       float u=float(j)*2.4;
       vec2 jitter=vec2(cos(u),sin(u))*focus*sqrt(t);
       vec2 uv=center.xy+(d+jitter)/rat;
       vec3 c=textureLod(image,uv,mip).rgb;
       float w=(1.05-t*.76)*(1.+dot(c*c,vec3(.7,.58,.24)));
       sum+=c*w;wt+=w;
    }
    vec3 col=sum/wt;
    vec3 low=textureLod(image,st,4.8).rgb;
    col+=max(vec3(0.),low-.3)*(.28*amt+.36*b);
    vec2 a=(st-lampsXY.xy)*rat,c=(st-lampsXY.zw)*rat;
    float spread=mix(1.,.68,over)*(.73+.27*b);
    vec3 light=lampGain.x*flare(a,spread)+lampGain.y*flare(c,spread);
    float side=over>.5?1.:-1.;
    vec2 haze=q+vec2(.32*side,.05);
    float veil=g2(haze,vec2(.65,.54))*.6+g2(q-vec2(.38*side,.26),vec2(.42,.23));
    float shape=body(q);
    float veiling=(1.-shape*.81)*(.82+.18*sin(q.x*13.+q.y*9.+view.z*.112));
    vec3 mist=light;
    light=vec3(0.);
    light+=amber*vec3(1.,.56,.212)*veil*(.13*amt+.34*b+.16*peak);
    light+=polar*vec3(.44,.57,.81)*(veil*(.09*amt+.61*b)+.23*peak);
    light+=lines*vec3(.15,.22,.43)*g2(q-vec2(-.43,.23),vec2(.63,.38))*(.18*amt+.49*b);
    float source=g2(q-vec2(.25*side,.25),vec2(.405,.31));
    light+=vec3(.85,.95,1.)*polar*source*(peak*.57+b*.16);
    light=mist+light*veiling;
    // Soft aperture ghosts on the diagonal through each lamp and the lens.
    for(int i=0;i<4;i++){
      float j=float(i),s=.39+j*.42;
      vec2 pos=mix(a,c,float(i%2));
      vec2 uv=q+(q-pos)*s;
      float r=length(uv)/(.016+.039*j);
      float disc=(1.-smoothstep(.59,1.0,r))*(.72+.58*smoothstep(.42,.78,r));
      light+=disc*mix(vec3(.99,.49,.27),vec3(.42,.77,1.),polar)*(.016*amt+.071*b)*(.5+polar);
    }
    // Broad highlight rolloff and local contrast under the flare.
    col*=1.-min(.48,(.25*lines+.36*polar+.18*amber)*amt+.12*b);
    col=1.-(1.-min(col,.996))*exp(-light*1.5);
    col+=.012*amt*(seed-.5);
    gl_FragColor=vec4(col,1.);
 }`),te=g(`
 void main(){
   float amt=params.x,b=params.y,peak=params.z;
   vec2 q=(st-center.xy)*vec2(view.x,1.);
   vec2 d=(st-lampsXY.xy)*vec2(view.x,1.),e=(st-lampsXY.zw)*vec2(view.x,1.);
   vec3 src=getRaw(st);
   vec3 rays=textureLod(image,st,1.86*b).rgb;
   vec3 soft=texture2D(aura,st).rgb;
   float near=max(lampGain.x*exp(-dot(d,d)*19.),lampGain.y*exp(-dot(e,e)*19.));
   float drive=clamp(.11*amt+amt*.22*smoothstep(.105,.7,length(q))+.37*amt*near+.54*b-.23*b*body(q),0.,.94);

   vec3 col=mix(src,rays,clamp(amt*1.42,0.,1.));
   col=mix(col,soft,drive);

   col+=vec3(1.,.5,.15)*near*peak*.074;
   col+=tone.x*amt*.023*(hash12(gl_FragCoord.xy+vec2(view.z,0.))-.5);
   vec4 rawPixel=texture2D(raw,st);
   gl_FragColor=mix(rawPixel,vec4(col,1.),smoothstep(.0,.84,amt));
 }`);te.add(A);function H(){const{style:h,out:y,energy:q,f:G,focusBlur:ae,flash:j}=x;if(s)for(const I of[a,r])I.setSize(Math.ceil(d/4),Math.ceil(i/4));F.state.activeTexture(F.getContext().TEXTURE0),F.copyFramebufferToTexture(e);const S=x.front?2.02:-2.106,B=x.front?.715:.902,w=K([S,.684,B]),W=K([S,-.684,B]),L=K([0,0,.71]);if(R===1){const I=K([S*.67,1.4*p(f.position.y,-2.5,2.5)-.7,.82]);L[0]=D(L[0],I[0],ae),L[1]=D(L[1],I[1],ae)}const{x:X,y:Y}=f.position,_=Math.max(.001,Math.hypot(X,Y)),oe=p(X/_*(x.front?1:-1),-.38,.04);o.lampGain.value.set(oe*(1-p(-Y/_,.42,.72)),oe*(1-p(Y/_,.42,.72)),+x.front,0),o.lampsXY.value.set(w[0]/d,1-w[1]/i,W[0]/d,1-W[1]/i);const ne=K([2.32,0,.63]);o.center.value.set(L[0]/d,1-L[1]/i,ne[0]/d,1-ne[1]/i),o.params.value.set(q,ae,j*[.51,.61,.68][R],+(R===2)),o.tone.value.set(...[[.32,.24,.44,0],[.99,.01,0,0],[.05,.15,.8,0]][R]),o.view.value.set(d/i,s?i/2:i,Math.floor(G),n.MathUtils.clamp(O/.38,-1,1)*(y?-1:1)),A.visible=q>.035&&!s,A.visible&&ee(),F.setRenderTarget(a),F.render(u,t),F.setRenderTarget(r),F.render(re,t),F.setRenderTarget(null),F.render(te,t)}function ie(){e.dispose(),a.dispose(),r.dispose();for(const h of[u,re,te])for(const y of h.children)y.geometry.dispose(),y.material.dispose()}return{expose:H,release:ie}}}
