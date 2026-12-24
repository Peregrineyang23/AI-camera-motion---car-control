import * as T from './vendor.mjs?v=r13a';
// All distances are illustrative, in vehicle coordinates (+X forward).
export function makeRoad(scene,model){
 const rig=new T.Group();rig.visible=false;scene.add(rig);
 const parts=[];
 function add(parent,g,c,x,y,z,alpha=1){
   const material=new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   const o=new T.Mesh(g,material);o.position.set(x,y,z);o.renderOrder=1;parent.add(o);
   parts.push([o,alpha]);return o;
 }
 const plane=(p,x,y,w,h,c,a,z=.012)=>add(p,new T.PlaneGeometry(w,h),c,x,y,z,a);
 const path=new T.Group(),gap=new T.Group(),lanes=new T.Group();rig.add(path,gap,lanes);
 const travelling=[];
 const fade=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{power:{value:0},clock:{value:0}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v; uniform float power,clock;
   void main(){
     float edge=abs(v.y-.5)*2.;
     float dash=pow(max(0.,cos(v.x*21.-clock)),9.);
     float w=(1.-smoothstep(.6,1.,edge))*(1.-smoothstep(.58,1.,v.x))*smoothstep(0.,.1,v.x);
     gl_FragColor=vec4(.054,.46,1.,power*((.28+.18*dash)*w+.24*pow(edge,13.)*(1.-v.x)));
   }`});
 const zone=new T.Mesh(new T.PlaneGeometry(16,3.4),fade);zone.position.set(4.5,0,.008);zone.renderOrder=-2;lanes.add(zone);
 for(const side of [-1,1]){
   for(let k=0;k<14;k++){
     const dash=plane(rig,0,side*1.82,1.35,.065,0xd1e8ff,.58);
     travelling.push({dash,base:k*2.55-12})
   }
   for(let i=0;i<28;i++){
     const k=Math.max(0,Math.min(1,i/5,(27-i)/10));
     plane(lanes,i*.79-7,side*1.675,.795,.051,0x68dfff,.97*k,.017);
   }
   for(let i=0;i<3;i++){
     const obj=add(path,new T.RingGeometry(1.09+i*.49,1.125+i*.49,50,1,-.72,1.44),0x6deeff,1.87,0,.042,.88-i*.15);
     obj.scale.y=1.17;
   }
 }
 // Use the existing exterior buffers, with a separate cool perception material.
 // Freeze each model matrix now, before the tour attaches the spinning wheels.
 model.updateMatrixWorld(true);
 const paint=new T.MeshStandardMaterial({color:0xa4c7e2,metalness:.2,roughness:.4});
 const pane=new T.MeshStandardMaterial({color:0x244362,metalness:.3,roughness:.2});
 const trim=new T.MeshStandardMaterial({color:0x24394f,metalness:.1,roughness:.58});
 const red=new T.MeshBasicMaterial({color:0xff7061});
 const lamp=new T.MeshBasicMaterial({color:0xcfffff});
 const partsByName={Windshield:pane,SideGlass:pane,RearGlass:pane,RoofGlass:pane,RedCover:red,Tail_Lamp:red,Running_R:lamp,Day_Running:lamp,
   Window_Satin:trim,Cover:pane,Trim:trim,Diffuser:trim,Liner:trim,Tire1Mtl:trim,Rim:pane,Insert:trim};
 model.traverse(obj=>{
   if(!obj.isMesh)return;
   const mat=obj.material.isMeshPhysicalMaterial?paint:partsByName[obj.material.name];
   if(!mat)return;
   const mesh=new T.Mesh(obj.geometry,mat);
   mesh.matrixAutoUpdate=false;mesh.matrix.copy(obj.matrixWorld);gap.add(mesh);
 });
 const visibleCar=[paint,pane,trim,red,lamp];
 for(const m of visibleCar)m.transparent=true;
 const track=plane(gap,0,0,4.26,1.68,0x091629,.37,.035);
 track.renderOrder=0;
 gap.scale.setScalar(.91);
 const spacers=[];
 for(let i=0;i<5;i++)spacers.push(plane(path,3.18+.615*i,0,.078,1.1,0x7dfcf9,.94,.056));
 return (s,t,k)=>{
   rig.visible=k>.002;if(!rig.visible)return;
   path.visible=gap.visible=s.assistMode>0;lanes.visible=s.assistMode===2;
   gap.position.x=6.78+s.gap*.79;
   gap.scale.setScalar(.91);
   const u=Math.max(0,Math.min(1,(k-.66)/.34));
   gap.visible=gap.visible&&u>.001;
   path.visible=path.visible&&u>.001;
   for(const m of visibleCar)m.opacity=u*u*(3-2*u);
   spacers.forEach((o,i)=>o.visible=i<=s.gap);
   for(const [o,a] of parts)o.material.opacity=k*a;
   const dist=t*(s.assistMode?s.setSpeed:50)*.075;
   for(const {dash,base} of travelling){
     const x=base-dist%2.55;dash.position.x=x;
     dash.material.opacity*=Math.max(0,Math.min(1,(x+11)/6,(19-x)/10));
   }
   fade.uniforms.power.value=k;fade.uniforms.clock.value=dist*1.45;
 }
}
