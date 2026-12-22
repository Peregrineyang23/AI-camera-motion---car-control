import {utils} from './surface.mjs'
export const square=`
varying vec2 q;
void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const atmosphere=utils+`
varying vec2 q;
uniform sampler2D sceneTex;
uniform float weight,roll;
uniform vec3 flare,h1,h2,tail1,tail2;
uniform vec2 beam;
float disk(vec2 uv,float rad){return 1.-smoothstep(.7*rad,rad,length(uv));}
vec2 m(vec2 xy){return xy*vec2(1.77778,1.);}
float bulb(vec3 src,float scale){
 vec2 p=m(q-src.xy)/scale;float r=length(p);
 return src.z*(1.25*exp(-r*79.)+.346*exp(-r*21.)+.256*exp(-abs(p.y)*290.-abs(p.x)*11.));
}
float shaft(vec3 origin){
 vec2 d=m(q-origin.xy);
 float u=dot(d,beam);
 float lateral=abs(dot(d,vec2(-beam.y,beam.x)));
 float w=.009+.142*max(0.,u);
 return origin.z*exp(-sq(lateral/w))*smoothstep(-.018,.03,u)*exp(-.838*u);
}
void main(){
 vec2 uv=m(q-.5);
 vec3 c=texture2D(sceneTex,q).rgb;
 float s=sid;
 float veil=0.;
 float phase=clock*2.26;
 vec3 haze=vec3(.884,.837,.764);
 if(s==4.||s==31.||s==16.||s==35.||s==36.||s>=44.||s==38.){
  vec2 k=uv;
  if(s==4.) k=k/(1.+u*.78)-vec2(u*.39,.36*u);
  else if(s==16.)k+=vec2(u*.93,-u*.79);
  else if(s==31.)k+=vec2(u*1.7,u*.39);
  else k-=vec2(phase*.72,phase*.12);
  float fog=fractal(k*4.2+vec2(.5*phase,7.3));
  fog=.71*fog+.29*fractal(k*9.4+vec2(fog*1.8+.42*phase,-.9*phase));
  float edge=.0;
  if(s==4.){
    edge=1.14-1.84*smoothstep(.33,.92,u)-q.y*.44+.18*length(uv);
    haze=vec3(.792,.761,.706);
  }
  if(s==31.)edge=.105-.618*u-q.x*.864+.876*q.y;
  if(s==16.){
    edge=.544-1.21*abs(u-.282)-.58*q.y-.19*q.x;
    haze=vec3(.701,.72,.752);
  }
  if(s==35.)edge=.42-.51*(1.-q.x)-(u>.76?.971:2.84)*abs(u-.761);
  if(s==36.)edge=.35-3.4*abs(u-.819)-.24*q.x;
  if(s==38.)edge=-.34+u*.29+.09*abs(uv.x)-.30*q.y+.194*smoothstep(.851,1.,u)+.212*exp(-sq((u-.424)*5.));
  if(s>=44.)edge=.784-1.56*abs(q.x-.544+(u-.67)*8.80)-.568*q.y;
  veil=smoothstep(-.29,.44,edge+(fog-.49)*(s==35.||s==36.||s>=38.?.48:1.05));
  c=mix(c,haze*(.859+.265*fog),veil*(s==4.?.989:.847));
 }
 if(s==15.||s==5.||s==35.||s==19.||s==38.||s>=44.){
    float fog=fractal(vec2(3.*q.x-.63*phase,5.2*q.y));
    float h=s==38.?.431:s>=44.?.548:.59;
    float d=abs(q.y-h);
    float reach=s==15.?.57:s==19.?.18*(1.-smoothstep(.03,.45,u)):s==38.?u*u*.35:s>=44.?.29:.43;
    float a=exp(-d*5.)*(.131+fog*.87)*reach;
    if(s==15.)a*=.196+.46*exp(-sq((u-.64)*6.));
    c=mix(c,haze,a);
 }
 float fac=s==9.?1.23:s==41.?.874:.62;
 if(s==9.||s==41.){
  float f=s==9.?1.11:.246;
  float mist=fractal(vec2(uv.x*4.+phase,uv.y*12.-.33*phase));
  c+=vec3(.852,.853,.762)*f*(.19+.65*mist)*(shaft(h1)+shaft(h2));
 }
 float l=s==9.?.45:s>=44.?.192:s==19.?.24:s==5.?.365:.061;
 c+=vec3(.761,.873,1.)*l*(bulb(h1,fac)+bulb(h2,fac))*(1.-veil);
 c+=vec3(1.,.047,.011)*(s==41.?.896:.078)*(bulb(tail1,fac)+bulb(tail2,fac));
 vec2 center=m(flare.xy-.5);
 vec2 p=uv-center;
 float r=length(p);
 float f=flare.z;if(s>=44.)f*=.38;
 if(s==12.){center=vec2(-.71+u*.47,.285);p=uv-center;r=length(p);f=.97;}
 if(s==19.){center=vec2(-.53+1.6*u,.241);p=uv-center;r=length(p);f=.52*(1.-smoothstep(.21,.5,u));}
 if(s==20.){center=vec2(.32-.114*u,.033);p=uv-center;r=length(p);f=.27*exp(-sq((u-.53)*14.));}
 if(s==43.){center=vec2(.20+.4*u,.092+.051*u);p=uv-center;r=length(p);f=.24*exp(-sq((u-.55)*6.));}
 vec3 gold=vec3(1.,.761,.474);
 float gl=exp(-r*14.)*.45+exp(-r*4.2)*.186+exp(-r*2.3)*.096;
 float streak=exp(-abs(p.x)*7.-abs(p.y-.135*p.x)*170.);
 vec3 bloom=gold*(gl+.24*streak)+vec3(1.,.906,.729)*exp(-r*77.)*1.9;
 if(s>=44.)center.x+=.008;
 bloom+=vec3(.12,.238,.41)*disk(uv+center*.50,.063)*.44;
 bloom+=vec3(.087,.171,.268)*disk(uv+center*.77,.029)*.53;
 bloom+=vec3(.42,.191,.063)*disk(uv+center*.29,.107)*.148;
 c+=bloom*f;
 if(s==38.)c=mix(c,vec3(.613,.606,.549),.35*smoothstep(.81,1.,u));
 if(s==9.)c+=vec3(.327,.153,.084)*exp(-sq((q.y-.593)*9.))*smoothstep(.54,1.,q.x);
 if(s==11.||s==30.){
    c*=.75+.331*max(0.,.75-q.y);
    c+=max(vec3(0.),c-.214)*.90;
    if(s==11.){
      float dust=fractal(vec2(q.x*7.+phase*1.6,q.y*5.8+phase*.79));
      c=mix(c,vec3(.808,.67,.562),smoothstep(.57,.98,u)*(.17+.55*dust)*(1.-smoothstep(.18,.923,q.y)));
    }
 }
 if(s==15.)c*=.893-.069*(1.-smoothstep(.06,.32,u));
 if(s==19.)c*=1.+.296*smoothstep(.80,.96,u);
 if(s==44.||s==45.)c*=1.-.09*exp(-sq((u-.653)*8.));
 if(s==41.)c*=vec3(.863,.828,.785);
 if(s==15.)c+=vec3(.25,.208,.152)*exp(-sq((u-.688)*9.)-length(uv-vec2(.05,.297))*3.);
 if(s==20.)c*=vec3(.916,.977,1.018);
 if(s==35.||s==15.||s==44.||s==45.){
   float dustline=fractal(vec2(uv.x*6.+phase*.41,q.y*14.-.061*phase));
   float tu=s==15.?.612:s==35.?.52:.543;
   float band=exp(-sq((q.y-tu)*10.))*smoothstep(.312,.766,dustline);
   c=mix(c,vec3(.878,.819,.76),.611*band*smoothstep(.19,.49,abs(q.x-.5)));
 }
 if(s==4.)c*=vec3(.981,.988,1.04);
 if(s>=44.)c+=vec3(.083,.101,.137)*exp(-sq((q.x-.50)*7.))*smoothstep(.28,.83,u)*(1.-smoothstep(.08,.26,q.y));

 if(s>=44.)c+=vec3(.054,.116,.236)*disk(uv-vec2(-.028,.27-u*.55),.054)*.325;
 if(s==15.||s==19.)c+=vec3(.087,.156,.282)*disk(uv-vec2(-.425+u*.682,.107-u*.41),.061)*.31*(1.-smoothstep(.61,.78,u))*smoothstep(.08,.31,u);
 if(s==35.)c+=vec3(.262,.193,.104)*pow(q.x,2.)*smoothstep(.48,.99,u);
 if(s==16.)c=mix(c,vec3(.333,.385,.423),.173);
 if(s==31.||s==43.)c+=vec3(.103,.069,.036)*(1.-q.x);
 if(s==10.||s==11.||s==30.||s==20.||s==31.){
   float air=fractal(uv*vec2(11.,15.)+vec2(phase*1.73,phase*.5));
   float k=(s==20.?smoothstep(.17,.37,q.y)*(1.-smoothstep(.67,.89,q.y)):.98-smoothstep(.02,.32,q.y));
   c=mix(c,s==20.?vec3(.878,.924,.955):vec3(.69,.549,.415),smoothstep(.38,.735,air)*k*(s==20.?.145:s==30.?.208:.359));
 }
 if(s==31.||s==4.||s==10.||s==11.||s==30.||s==16.)c*=1.-.093*dot(uv,uv);
 c*=1.-.205*dot(uv,uv);
 c=mix(c,vec3(dot(c,vec3(.23,.68,.09))),.092);
 c+=vec3(-.002,.003,.008);
 gl_FragColor=vec4(clamp(c,0.,1.)*weight,weight);
}
`
export const show=`uniform sampler2D movie,grains;uniform float clock;uniform vec3 trim;uniform vec2 balance;varying vec2 q;
void main(){
 vec3 c=texture2D(movie,q).rgb;
 float l=dot(c,vec3(.2126,.7152,.0722));
 float mid=4.*l*max(0.,1.-l);
 float delta=trim.y*(.29+mid*.71)+trim.z*(l-trim.x)*3.75;
 vec3 wb=vec3(balance.x*.5,balance.y,-balance.x*.5);
 c+=(wb-dot(wb,vec3(.2126,.7152,.0722)))*mid;
 c+=delta*(delta<0.?smoothstep(.0,.116,l):1.-smoothstep(.77,1.,l));
 float grain=texture2D(grains,(gl_FragCoord.xy+floor(clock*25.)*17.)/512.).g;
 gl_FragColor=vec4(c+.012*(grain-.5),1.);
}`
export const clouds=utils+`
varying vec2 U;
varying float alpha,index;
void main(){
 vec2 st=U*2.-1.;
 float n=fractal(st*vec2(2.8,2.1)+vec2(.68*clock+index,index-clock*.5));
 float density=(1.-smoothstep(.02,1.0,length(st)+.59*(n-.49)))*(.132+1.61*n)*smoothstep(.22,.523,n);
 vec3 hue=level<.2?vec3(.23,.262,.30):mix(vec3(.624,.624,.642),vec3(1.,.947,.844),.23+.86*n);
 gl_FragColor=vec4(hue,density*alpha);
}
`
export const dust=`
varying vec2 U;varying vec3 col;varying float opacity;
void main(){
 float a=1.-smoothstep(.53,.99,length(2.*U-1.));
 gl_FragColor=vec4(col,a*opacity);
}
`
