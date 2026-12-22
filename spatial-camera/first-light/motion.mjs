// Car coordinates in metres. Forward X, driver side Y and up Z.
export const mix=(a,b,u)=>a+(b-a)*u
export function smooth(lo,hi,x){const u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u)}
export function motion(id,t,frame){
 let a,b,f=32,bank=0,px=.5,py=.5,speed=21,sun=[-.75,-.64,.33],sky=5,offset=0,smoke=0,grit=0,glass=0,light=.9
 const s=(i,j)=>smooth(i,j,t),m=(x,y)=>mix(x,y,t)
 if(id===4){
   a=[4.17-.36*t,-.13+.22*t,.55+.22*t];b=[2.03,.01,.78];f=27.5;py=.51
   sun=[-.79,-.26,.45];speed=12;smoke=1;px=.51-.04*t
 }else if(id===5){
   let x=12.25-14.4*t
   a=[x,1.65,.30]; b=[x-7,1.80,.47]; px=.585;py=.57;f=28;speed=33;sun=[-1,-.33,.25];smoke=.72
 }else if(id===9){
   a=[m(13,8),m(20,14),.79];b=[0,0,.66];f=37;px=m(.695,.63);py=.58;sky=9;speed=14;smoke=.47;light=.07
 }else if(id===10){
   a=[-1.09-.8*s(0,.31)-.24*t,1.97-.26*t,.185];b=[-1.39,.82,.34];f=36-8*s(0,.44);px=.69-.21*s(0,.34)-.23*t;py=m(.43,.21)
   sun=[-.8,-.15,.64];speed=1.06;grit=1
 }else if(id===11){
   let x=-2.76-.15*t-3.3*s(.54,1.07)
   a=[x,1.64,.105];b=[x+1.12,.47,.255];f=27.5;px=.46;py=.58;speed=1.4;sun=[-.5,-1,.26];grit=1;smoke=.3
 }else if(id===12){
   a=[3.32,.98,.72+.02*t];b=[2,.37,.67];f=21;sun=[-.47,-.77,.23];speed=19
 }else if(id===15){
   let x=-4.75-.68*t
   a=[x,3.1-5.2*s(.12,1),.38+.31*t];b=[-.5,0,.57];f=36
   px=1.61-1.09*s(.115,.55)-.24*s(.46,.98);py=.52;speed=27;sun=[1,-.16,.21];light=.91;smoke=.45
 }else if(id===16){
   a=[-1.33,-2.06,.34];b=[-1.391,-.88,.335];px=m(.435,.344);py=.46;f=33;speed=4.6;smoke=1
 }else if(id===19){
   const swipe=s(.735,1)
   a=[3.99-.37*t-7.7*swipe,-.56+2.11*s(.01,.5)-.29*s(.44,.68)+.41*swipe,.303+.07*Math.sin(t*5)]
   b=[a[0]-2.41,a[1]-(1.09*s(.0,.65)+.71*swipe),.674]
   px=.60-.48*s(0,.48)+.208*s(.42,.69)-.75*swipe
   py=.48;f=32;speed=28;glass=1;sun=[-.92,-.53,.29]
 }else if(id===20){
   a=[1.01-2.3*t,11.1-.75*t,.58+.12*t];b=[0,0,.67];px=m(.49,.53);py=.593;f=22.4;speed=4.9;smoke=1;sky=20;sun=[-.79,-.79,.48]
 }else if(id===30){
   a=[-1.93+.22*t,1.65,.065];b=[-1.68,.86,.128];px=.394;py=.59;f=25;speed=1.39;grit=1;sun=[-.25,-.9,.47]
 }else if(id===31){
   a=[4.04+1.26*t,1.0-.85*t,.21];b=[1.54,0,.681];px=.535;py=.523;f=31;bank=.787-.46*t;speed=12;smoke=1;sun=[-.39,.68,.71]
 }else if(id===35){
   const q=s(.14,.92)
   a=[2.94+1.56*t,8.7-4.45*t,.58-.17*t];b=[0,0,.73];px=.53-.14*q;py=.555;f=31;sun=[-1,-.21,.21];speed=19;smoke=.86
 }else if(id===36){
   a=[1.16-.15*t,1.65,.85];b=[1.105,.89,.689];px=.59;py=.48;f=23;glass=.55;speed=14;smoke=.45
 }else if(id===38){
   let z=Math.max(0,(t-.57)/.43)
   a=[-4.45-.41*t-13.2*z*z,0,.20+.48*s(.47,1.0)];b=[-1.53,0,.709];py=.554+.056*t;f=30;speed=28;sun=[-.35,1,.45];sky=20;smoke=.64;offset=.46
 }else if(id===39){
   a=[5-6*t,7.1,.80];b=[0,0,.72];px=.64+.08*Math.sin(Math.PI*t)-.145*t;py=.565;f=28;speed=36;glass=1;sun=[.42,-.9,.25]
 }else if(id===41){
   let k=s(.19,.81)
   a=[-1.7-10.7*k,0,5.2-2.9*k]
   b=[a[0]+.03+(a[0]*-1+.25)*s(.26,.8),0,.18]
   py=.53+.12*k+1.12*(1-s(.02,.38));f=34;speed=26;sky=41;smoke=.41;light=.053;sun=[1,.14,.082]
 }else if(id===43){
   a=[-2.87-.27*t,-1.84+.52*t,1.03-.11*t];b=[-2.12,-.57,.975-.033*t];px=.7-.054*t;py=.589;f=27;speed=23;sun=[-.9,.3,.57];smoke=.47
 }else{
   // One approach over two storyboard IDs. Continuous in distance and speed.
   let u=(frame-463)/50
   let width=.094*Math.exp(2.107*u)
   a=[2.16+1.82/(2*Math.tan(.218166)*16/9*width),0,.622+.02*u]
   b=[1.33,0,.675];px=.5;py=.538;f=25
   t=u;sky=44;speed=26;sun=[-1,0,.125];smoke=.41
 }
 return {a,b,f,bank,px,py,sky,sun,smoke,glass,light,grit,speed,offset,t}
}
