import * as T from './vendor.mjs?v=r13a';
import {createReflection,fitReflection} from './reflection.mjs?v=match2';
import {yaw0,R,D} from './lagoon.mjs?v=trail26';
export {createTerrain};
import {createTerrain,createWeather} from './borealis.mjs?v=trail26';
import {passage} from './passage.mjs?v=paint1';

const clamp=T.MathUtils.clamp;
const homePitch=.078,homeRadius=12.4;
const times=['dawn','noon','dusk','night'];
function nowPhase(){
 const h=new Date().getHours();
 return h<5||h>=21?'night':h<9?'dawn':h<17?'noon':'dusk';
}
const urls=[typeof GLACIER_URL==='undefined'?'./glacier.webp?v=ice1':GLACIER_URL,
            typeof BASALT_URL==='undefined'?'./basalt.webp?v=ice1':BASALT_URL];

export function createLake({terrain,wakeScene,renderer,scene,model,materials,el,paint,floor,driving,mechanics,experience,optics,lighting,style,getStyle,resize,controlCamera,controlPose,bodyZ}){
 const canvas=renderer.domElement,cam=new T.PerspectiveCamera(27,1,.065,1280),mirror=cam.clone();
 const period=new T.Vector4(),sun=new T.Vector3(),pixels=new T.Vector2();
 const u=Object.assign(terrain?.u||{},{rightDir:{value:R},farDir:{value:D},period:{value:period},sun:{value:sun},pixels:{value:pixels},
   distanceM:{value:0},bake:{value:0},mirrorMap:{value:null},glacier:{value:null},basalt:{value:null}});
 const low=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;
 const shadows=scene.children.filter(x=>x.isMesh&&x!==floor&&x.geometry.type==='PlaneGeometry');
 const lamps=scene.children.filter(x=>x.isLight);
 let view,loading,active=false,dirty=true,target,old,transition=0,frames=0;
 let auto=true,phase=nowPhase(),pitch=homePitch,yaw=yaw0,radius=homeRadius,velocity=0,last=0;
 let arrival=null;
 let look=0,from=0,light=0,time=13,timer=0,cut,journey=null;
 const points=new Map(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
// Shared by web and portable builds.
const stops=[{"id":"glacier","name":"Jökulsárlón","zh":"杰古沙龙冰湖","anchor":0.94,"width":1.29,"horizon":0.603,"span":0.475,"shore":0.86,"wet":1,"pick":0,"views":[[0.94,0.078,12.4]],"lat":64.05291,"lon":-16.17802,"label":"Jökulsárlón glacier lagoon viewpoint","source":"https://mapcarta.com/N2078167018","coords":"64.05291° N  16.17802° W","earth":"https://earth.google.com/web/search/64.05291%2C%20-16.17802","light":0,"grade":0,"orbit":null,"aim":[0,0,0.77],"xy":[226.59,145.64],"graph":"M0 42 L0 5.0 L1 6.7 L2 10.7 L3 7.3 L4 7.3 L5 12.5 L6 14.8 L7 15.9 L8 16.5 L9 17.6 L10 18.8 L11 21.1 L12 27.4 L13 27.4 L14 26.8 L15 26.8 L16 26.8 L17 26.8 L18 26.8 L19 26.8 L20 26.8 L21 27.4 L22 28.0 L23 28.0 L24 28.0 L25 28.0 L26 28.5 L27 28.5 L28 28.5 L29 29.1 L30 29.7 L31 29.7 L32 30.2 L33 30.2 L34 30.8 L35 31.4 L36 32.0 L37 33.1 L38 35.4 L39 35.4 L40 35.4 L41 35.4 L42 35.4 L43 36.0 L44 36.0 L45 36.6 L46 38.9 L47 40.0 L48 40.0 L49 39.4 L50 39.4 L51 38.9 L52 37.1 L53 34.3 L54 33.1 L55 34.8 L56 37.7 L57 37.7 L58 37.1 L59 37.1 L60 37.7 L61 35.4 L62 34.3 L63 36.0 L64 32.0 L65 25.7 L66 23.9 L67 21.1 L68 15.9 L69 13.0 L70 9.0 L71 7.3 L72 7.9 L73 8.4 L74 11.9 L75 10.7 L76 10.7 L77 13.6 L78 17.0 L79 19.3 L80 22.2 L81 22.2 L82 19.9 L83 19.3 L84 21.1 L85 24.5 L86 23.9 L87 21.6 L88 21.1 L89 19.9 L90 21.6 L91 19.9 L92 21.6 L93 21.6 L94 17.6 L95 12.5 L96 10.7 L97 11.9 L98 10.2 L99 5.6 L100 5.0 L100 42Z","effect":0,"thumb":"./iceland/glacier-shot.webp?v=70bbf119101d","pano":null,"url":null,"reverse":null},{"id":"town","anchor":3.529,"width":1.73,"horizon":0.529,"span":0.349,"shore":0.66,"wet":0.367,"sun":0.27,"pick":1,"views":[[2.16,0.075,16],[3.529,0.051,11.28],[1.93,0.036,11.8]],"lat":63.417046,"lon":-18.999335,"label":"Vík í Mýrdal panorama facing Reynisfjall","source":"https://commons.wikimedia.org/wiki/File:V%C3%ADk_%C3%AD_M%C3%BDrdal_panorama.JPG","name":"Vík í Mýrdal","zh":"维克小镇","credit":"Óðinn","license":"CC BY-SA 2.5 Canada","licenseUrl":"https://creativecommons.org/licenses/by-sa/2.5/ca/","imageUrl":"https://commons.wikimedia.org/wiki/File:V%C3%ADk_%C3%AD_M%C3%BDrdal_panorama.JPG","coords":"63.417046° N  18.999335° W","earth":"https://earth.google.com/web/search/63.417046%2C%20-18.999335","light":0,"grade":0.111,"orbit":{"hero":[1,3.529,0.051,11.28,0.344,0.592,0.111],"gate":1.012,"path":[[0,11.28,2.9220847551671985,0.344,0.592,0],[41,8.4,3,0.43,0.578,-2.6],[96,5.9,7,0.54,0.501,1.7],[145,13.8,14,0.544,0.57,2.4],[211,25,9.7,0.38,0.638,-3.7],[276,10.2,4.4,0.454,0.6,1.1],[317,7.25,1.4,0.458,0.556,2.1]],"dolly":[[0,11.28],[84,6.61],[207,20.4],[309,9.02],[360,11.28]],"fade":0.26},"aim":[0,0,0.77],"register":[-0.0006,0.207,1.0008,0.62487],"xy":[160.52,180.87],"graph":"M0 42 L0 8.2 L1 6.5 L2 6.7 L3 5.2 L4 5.0 L5 5.7 L6 6.5 L7 8.2 L8 8.5 L9 9.0 L10 10.5 L11 9.5 L12 5.7 L13 5.0 L14 5.5 L15 8.5 L16 10.5 L17 13.2 L18 14.7 L19 21.1 L20 24.4 L21 32.6 L22 33.0 L23 38.0 L24 37.5 L25 37.5 L26 39.8 L27 39.8 L28 39.8 L29 39.8 L30 39.8 L31 39.8 L32 40.0 L33 40.0 L34 39.8 L35 39.8 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 40.0 L56 40.0 L57 40.0 L58 40.0 L59 39.8 L60 40.0 L61 40.0 L62 35.0 L63 29.8 L64 26.8 L65 24.4 L66 20.9 L67 20.1 L68 18.9 L69 16.7 L70 15.7 L71 14.9 L72 14.4 L73 14.9 L74 15.2 L75 15.2 L76 14.2 L77 13.7 L78 13.2 L79 13.2 L80 13.4 L81 13.9 L82 14.7 L83 15.7 L84 15.9 L85 14.9 L86 12.7 L87 12.9 L88 19.6 L89 19.9 L90 29.1 L91 27.3 L92 26.6 L93 26.6 L94 24.9 L95 19.4 L96 14.2 L97 10.5 L98 10.7 L99 11.0 L100 8.2 L100 42Z","effect":7,"thumb":"./iceland/town-shot.webp?v=50bda76cf358","pano":"./iceland/town-hero.webp?v=a73aa48cb51e","url":"./iceland/town-ring.webp?v=2edcab35b866","reverse":"./iceland/town-sky.webp?v=2fc49d23153f"},{"id":"reynis","name":"Reynisfjara","zh":"雷尼斯黑沙滩","anchor":4.86,"width":1.135,"horizon":0.617,"span":0.395,"shore":0.715,"wet":0.7,"sun":0.12,"pick":1,"views":[[1.13,0.066,12.6],[4.86,0.034,14.11],[1.064,0.113,16.9]],"lat":63.40292,"lon":-19.04345056,"label":"Reynisfjara black sand beach","source":"https://www.south.is/en/place/reynisfjara-reynisfjall-og-reynisdrangar","coords":"63.40292° N  19.04345056° W","earth":"https://earth.google.com/web/search/63.40292%2C%20-19.04345056","light":1,"grade":-0.063,"orbit":{"hero":[1,4.86,0.034,14.11,0.58,0.544,-0.063],"gate":1.024,"path":[[0,14.11,1.948056503444799,0.58,0.544,0],[46,7.2,2.4,0.59,0.51,-2.1],[79,6.1,0.65,0.53,0.51,-1.3],[134,16.6,9.3,0.39,0.583,2.1],[211,25,9.7,0.546,0.608,0.3],[269,11.5,7,0.56,0.62,2.8],[299,9.54,5.6,0.448,0.569,0.73],[324,10.57,10.86,0.491,0.615,-0.44]],"dolly":[[0,14.11],[79,6.83],[206,21.3],[294,9.92],[360,14.11]],"fade":0.26},"aim":[0,0,0.77],"register":[-0.0002,0.2077,1.0002,0.62697],"xy":[159.48,181.66],"graph":"M0 42 L0 21.6 L1 19.4 L2 17.6 L3 16.7 L4 15.3 L5 14.1 L6 12.0 L7 9.0 L8 6.8 L9 5.0 L10 5.0 L11 5.0 L12 5.0 L13 5.0 L14 5.0 L15 5.0 L16 5.0 L17 5.0 L18 5.0 L19 5.0 L20 5.0 L21 5.0 L22 5.0 L23 5.0 L24 5.0 L25 5.0 L26 5.0 L27 10.5 L28 17.4 L29 26.3 L30 34.8 L31 38.6 L32 40.0 L33 40.0 L34 40.0 L35 40.0 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 40.0 L56 40.0 L57 40.0 L58 40.0 L59 40.0 L60 40.0 L61 40.0 L62 40.0 L63 40.0 L64 40.0 L65 40.0 L66 40.0 L67 40.0 L68 40.0 L69 40.0 L70 40.0 L71 40.0 L72 40.0 L73 39.0 L74 37.8 L75 37.8 L76 37.8 L77 38.1 L78 39.6 L79 39.9 L80 39.9 L81 38.5 L82 38.1 L83 38.1 L84 38.2 L85 37.3 L86 37.0 L87 37.1 L88 37.1 L89 36.6 L90 36.8 L91 36.3 L92 35.9 L93 35.3 L94 34.9 L95 34.2 L96 33.7 L97 33.5 L98 29.6 L99 25.0 L100 21.6 L100 42Z","effect":1,"thumb":"./iceland/reynis-shot.webp?v=60e190ea28b7","pano":"./iceland/reynis-hero.webp?v=ff872b4feab0","url":"./iceland/reynis-ring.webp?v=6b45687bc3f9","reverse":"./iceland/reynis-sky.webp?v=da0578117664"},{"id":"skogar","name":"Skógafoss","zh":"斯科加瀑布","anchor":3.615,"width":1.12,"horizon":0.593,"span":0.354,"shore":0.754,"wet":0.464,"sun":0.46,"pick":1,"views":[[2.159,0.076,16.8],[3.615,0.049,10.79],[2.343,0.025,9.75]],"lat":63.5321,"lon":-19.51129,"label":"Skógafoss waterfall on the Skógá River","source":"https://mapcarta.com/17599444","coords":"63.5321° N  19.51129° W","earth":"https://earth.google.com/web/search/63.5321%2C%20-19.51129","light":1,"grade":0.046,"orbit":{"hero":[1,3.615,0.049,10.79,0.338,0.576,0.046],"gate":1.047,"path":[[0,10.79,2.807493196141034,0.338,0.576,0],[35,6.45,3.55,0.43,0.539,-1.9],[85,8.12,1.2,0.487,0.534,-0.84],[145,20.2,10.8,0.593,0.623,3.35],[202,9.65,8,0.5,0.515,0.3],[266,6.6,3.5,0.5,0.52,-1.7],[319,19.2,7.1,0.42,0.663,1.4]],"dolly":[[0,10.79],[59,6.74],[157,17.62],[256,7.56],[326,12.98],[360,10.79]],"fade":0.26},"aim":[0,0,0.77],"register":[0,0.18965,1,0.62397],"xy":[148.53,174.5],"graph":"M0 42 L0 16.2 L1 16.8 L2 17.8 L3 19.0 L4 19.8 L5 21.0 L6 21.5 L7 22.0 L8 22.8 L9 23.3 L10 24.0 L11 24.7 L12 26.0 L13 26.2 L14 25.7 L15 25.7 L16 26.3 L17 25.2 L18 23.0 L19 22.5 L20 22.2 L21 21.7 L22 21.0 L23 20.5 L24 20.2 L25 20.0 L26 19.8 L27 20.5 L28 21.8 L29 23.2 L30 27.2 L31 30.8 L32 34.5 L33 38.3 L34 38.8 L35 40.0 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 40.0 L56 40.0 L57 40.0 L58 40.0 L59 38.8 L60 37.5 L61 37.3 L62 37.5 L63 36.7 L64 33.3 L65 30.0 L66 26.0 L67 22.8 L68 20.2 L69 17.3 L70 13.0 L71 10.2 L72 8.8 L73 5.2 L74 5.0 L75 6.3 L76 9.0 L77 12.3 L78 14.2 L79 16.2 L80 20.7 L81 23.5 L82 24.5 L83 22.2 L84 20.5 L85 19.0 L86 18.5 L87 17.8 L88 16.8 L89 16.2 L90 15.3 L91 15.0 L92 14.7 L93 14.3 L94 14.3 L95 14.5 L96 14.7 L97 14.8 L98 15.3 L99 15.7 L100 16.2 L100 42Z","effect":2,"thumb":"./iceland/skogar-shot.webp?v=35d2c3c41178","pano":"./iceland/skogar-hero.webp?v=386448dde94f","url":"./iceland/skogar-ring.webp?v=bcd11a46e92f","reverse":"./iceland/skogar-sky.webp?v=7467c8d46a28"},{"id":"desert","anchor":2.731,"width":1.18,"horizon":0.6,"span":0.49,"shore":0.767,"wet":0.12,"sun":-0.05,"pick":1,"views":[[0.9,0.055,13.8],[2.731,0.284,111],[1.21,0.039,15.2]],"lat":63.799177,"lon":-18.954815,"label":"Mælifell black sand plain, camera position","source":"https://commons.wikimedia.org/wiki/File:20150901_ens.ch_5DM3_maelifell_147.jpg","name":"Mælifell","zh":"梅利费尔山黑沙原","credit":"Peter Ens (PeterRYV) · Mælifell","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","imageUrl":"https://commons.wikimedia.org/wiki/File:20150901_ens.ch_5DM3_maelifell_147.jpg","coords":"63.799177° N  18.954815° W","earth":"https://earth.google.com/web/search/63.799177%2C%20-18.954815","light":1,"grade":0.038,"orbit":{"hero":[1,2.731,0.284,111,0.67,0.834,0.038],"gate":0.944,"path":[[0,111,16.27200138171538,0.67,0.834,0],[44,49,23,0.592,0.682,4.4],[93,11.9,11,0.415,0.561,1.3],[137,6.74,2.1,0.5,0.506,-3.2],[189,8.62,4.3,0.57,0.563,-1.6],[226,23,10,0.579,0.588,1.2],[281,12.4,2.1,0.394,0.605,3.5],[317,35,8.6,0.53,0.658,1.6]],"dolly":[[0,111],[176,7.42],[360,111]],"fade":0.19},"aim":[0,0,0.77],"pathNodes":[[-161,-86,21,0,-75,50],[-86,-39.79,-4,0,14.28,-9.52],[-39.79,-20.68,0.76,0,-6.6000000000000005,4.4],[-20.68,-11.38,-1.44,0,2.938110122625631,-1.7381101226256312],[-11.38,-3.85,-0.24,0.5359172878095696,0.03816542438086068,-0.2040827121904304],[-3.85,0,0.13,0,-0.21153880439021677,0.08153880439021677],[0,4.33,0,-0.2007109031143796,-0.039306247331997946,-0.07998284955362239],[4.33,10.15,-0.32,-0.6979590596481278,-1.617708415639182,0.4656674752873098],[10.15,19.82,-2.17,-4.214215018414831,-2.9377006588768833,0.4519156772917148],[19.82,26.86,-8.87,-6.358473619671758,-6.023220608474464,3.2516942281462233],[26.86,43.18,-18,-20.05188362551287,0.7733481215254798,0.2285355039873913],[43.18,58,-37.05,-16.18175174637292,-2.0532479517699453,3.0349996981428653],[58,74,-52.25,-12.07368265099511,-3.0263061955943122,5.549988846589425],[74,104,-61.8,-2.7681159420289854,1.0362318840579707,0.23188405797101463],[104,127,-63.3,0,23.0835700714738,-11.783570071473804],[127,178,-52,23.984257667601554,21.031484664796892,-22.015742332398446]],"register":[-0.0003,0.17745,0.9996,0.62547],"xy":[161.56,159.7],"graph":"M0 42 L0 28.6 L1 29.5 L2 30.3 L3 28.8 L4 31.2 L5 31.6 L6 34.0 L7 35.5 L8 35.7 L9 35.9 L10 35.7 L11 35.7 L12 35.9 L13 36.8 L14 35.7 L15 35.9 L16 37.9 L17 35.5 L18 31.8 L19 26.5 L20 19.8 L21 14.4 L22 9.3 L23 5.4 L24 5.0 L25 5.0 L26 6.1 L27 10.4 L28 16.0 L29 21.3 L30 27.3 L31 32.1 L32 36.1 L33 37.2 L34 38.9 L35 39.4 L36 36.1 L37 35.3 L38 34.4 L39 33.1 L40 33.6 L41 34.2 L42 34.6 L43 35.5 L44 35.3 L45 34.2 L46 34.0 L47 33.3 L48 32.7 L49 31.4 L50 30.6 L51 30.8 L52 31.4 L53 32.7 L54 32.7 L55 32.7 L56 32.5 L57 32.3 L58 32.1 L59 31.0 L60 30.6 L61 32.5 L62 32.7 L63 32.9 L64 33.1 L65 33.3 L66 33.6 L67 34.0 L68 33.3 L69 33.8 L70 36.1 L71 37.2 L72 36.6 L73 35.1 L74 34.6 L75 34.6 L76 36.1 L77 37.6 L78 37.2 L79 37.4 L80 37.4 L81 37.2 L82 35.5 L83 33.8 L84 33.8 L85 34.4 L86 32.3 L87 30.3 L88 29.5 L89 28.2 L90 26.9 L91 26.7 L92 26.0 L93 25.6 L94 24.8 L95 24.8 L96 25.4 L97 26.7 L98 27.5 L99 27.8 L100 28.6 L100 42Z","effect":10,"thumb":"./iceland/desert-shot.webp?v=5ab1325b71ba","pano":"./iceland/desert-hero.webp?v=edb1184231d8","url":"./iceland/desert-ring.webp?v=4d032247fef5","reverse":"./iceland/desert-sky.webp?v=d73843a4a6d2"},{"id":"land","name":"Landmannalaugar","zh":"兰德曼纳劳卡","anchor":3.47,"width":0.99,"horizon":0.621,"span":0.365,"shore":0.774,"wet":0.08,"sun":0.37,"pick":2,"views":[[2.981,0.083,17.3],[2.853,0.145,8.9],[3.47,-0.013,8.39]],"lat":63.99057,"lon":-19.06134,"label":"Landmannalaugar mountain hut","source":"https://mapcarta.com/W380414047","coords":"63.99057° N  19.06134° W","earth":"https://earth.google.com/web/search/63.99057%2C%20-19.06134","light":0,"grade":0.316,"orbit":{"hero":[2,3.47,-0.013,8.39,0.361,0.496,0.316],"gate":1.035,"path":[[0,8.39,-0.7448451336700701,0.361,0.496,0],[42,6.21,2.9,0.495,0.508,-1.7],[99,8.33,1,0.51,0.551,1.1],[156,26.9,9.5,0.593,0.655,3.7],[212,17.7,8.2,0.474,0.63,0.9],[258,7.66,6.9,0.407,0.546,-1.5],[316,16.4,3.1,0.46,0.587,2.45]],"dolly":[[0,8.39],[52,6.55],[168,21.5],[254,9.86],[307,12.7],[360,8.39]],"fade":0.26},"aim":[0,0,0.77],"register":[0,0.20825,0.9996,0.62297],"xy":[159.06,149.09],"graph":"M0 42 L0 12.6 L1 13.6 L2 15.6 L3 18.1 L4 23.9 L5 28.7 L6 28.2 L7 28.4 L8 30.4 L9 32.7 L10 36.2 L11 39.5 L12 38.7 L13 36.2 L14 36.5 L15 35.7 L16 33.5 L17 29.9 L18 25.9 L19 21.9 L20 17.6 L21 16.1 L22 16.1 L23 14.1 L24 13.8 L25 14.6 L26 17.6 L27 20.9 L28 21.9 L29 20.4 L30 19.9 L31 19.9 L32 21.6 L33 25.1 L34 26.9 L35 28.9 L36 29.2 L37 26.2 L38 26.2 L39 28.4 L40 30.7 L41 26.2 L42 24.9 L43 26.7 L44 24.4 L45 22.9 L46 22.9 L47 23.4 L48 21.1 L49 15.8 L50 11.8 L51 11.3 L52 10.5 L53 6.3 L54 5.8 L55 7.3 L56 11.0 L57 13.6 L58 16.1 L59 15.8 L60 15.3 L61 15.1 L62 15.1 L63 15.1 L64 15.1 L65 15.1 L66 15.3 L67 15.8 L68 16.1 L69 16.6 L70 16.6 L71 16.3 L72 15.8 L73 16.1 L74 16.3 L75 16.8 L76 17.1 L77 17.3 L78 18.1 L79 19.4 L80 20.4 L81 20.6 L82 17.3 L83 14.8 L84 14.3 L85 12.8 L86 10.5 L87 8.5 L88 7.0 L89 5.3 L90 5.0 L91 7.0 L92 9.3 L93 10.8 L94 11.0 L95 10.0 L96 10.3 L97 13.1 L98 12.3 L99 12.1 L100 12.6 L100 42Z","effect":3,"thumb":"./iceland/land-shot.webp?v=5a9ad8b0b930","pano":"./iceland/land-hero.webp?v=c103afce98c6","url":"./iceland/land-ring.webp?v=333781b03a26","reverse":"./iceland/land-sky.webp?v=47dcd509b933"},{"id":"thing","name":"Þingvellir","zh":"辛格韦德利裂谷","anchor":1.474,"width":1.085,"horizon":0.532,"span":0.4,"shore":0.826,"wet":0.12,"sun":-0.11,"pick":2,"views":[[3.922,0.048,13.8],[3.903,0.126,9.8],[1.474,0.028,12.39]],"lat":64.25854,"lon":-21.12471,"label":"Almannagjá rift cliff at Þingvellir","source":"https://mapcarta.com/N1817696543","coords":"64.25854° N  21.12471° W","earth":"https://earth.google.com/web/search/64.25854%2C%20-21.12471","light":2,"grade":0.011,"orbit":{"hero":[2,1.474,0.028,12.39,0.675,0.643,0.011],"gate":0.982,"path":[[0,12.39,1.604281826366305,0.675,0.643,0],[43,8.02,3.3,0.553,0.53,2.5],[82,6.05,2.6,0.511,0.55,1.6],[133,14,7.5,0.406,0.61,-2.1],[197,19.3,12,0.365,0.64,-2.4],[254,9.1,4.7,0.476,0.565,0.3],[308,24,7.6,0.605,0.627,1.95]],"dolly":[[0,12.39],[79,6.69],[186,18.35],[261,10.36],[317,15.88],[360,12.39]],"fade":0.26},"aim":[0,0,0.77],"register":[0,0.19115,1,0.62237],"xy":[110.74,134.24],"graph":"M0 42 L0 13.8 L1 17.9 L2 23.5 L3 23.5 L4 21.5 L5 16.8 L6 16.3 L7 15.8 L8 15.8 L9 16.3 L10 18.9 L11 21.0 L12 24.0 L13 28.2 L14 30.7 L15 29.7 L16 28.7 L17 28.2 L18 28.2 L19 27.6 L20 23.5 L21 19.9 L22 19.4 L23 19.9 L24 23.0 L25 24.0 L26 22.5 L27 25.1 L28 26.6 L29 28.2 L30 30.2 L31 29.7 L32 31.8 L33 33.8 L34 34.9 L35 35.4 L36 35.4 L37 34.9 L38 35.4 L39 33.3 L40 33.3 L41 32.8 L42 33.3 L43 34.9 L44 35.9 L45 38.5 L46 36.9 L47 35.9 L48 36.9 L49 36.4 L50 35.4 L51 35.9 L52 34.3 L53 34.3 L54 35.9 L55 32.8 L56 30.7 L57 30.2 L58 31.8 L59 28.2 L60 24.0 L61 22.5 L62 22.5 L63 22.0 L64 22.0 L65 22.0 L66 22.0 L67 22.0 L68 22.0 L69 22.0 L70 22.0 L71 22.0 L72 22.0 L73 22.0 L74 21.5 L75 21.5 L76 21.5 L77 21.5 L78 22.0 L79 22.5 L80 23.0 L81 22.0 L82 21.5 L83 18.9 L84 18.4 L85 18.4 L86 19.4 L87 14.8 L88 9.6 L89 9.1 L90 12.7 L91 17.9 L92 17.9 L93 18.4 L94 14.3 L95 9.6 L96 5.0 L97 5.5 L98 8.6 L99 10.7 L100 13.8 L100 42Z","effect":4,"thumb":"./iceland/thing-shot.webp?v=93da8732d508","pano":"./iceland/thing-hero.webp?v=5fcda4d2f8a3","url":"./iceland/thing-ring.webp?v=8fa5f735ee5a","reverse":"./iceland/thing-sky.webp?v=d6b94e13c8b3"},{"id":"city","anchor":0.046,"width":1.44,"horizon":0.17,"span":0.792,"shore":0.39,"wet":0.791,"sun":0.25,"pick":1,"views":[[5.59,0.097,14.1],[0.046,0.004,10.45],[5.52,0.061,12.7]],"lat":64.141853,"lon":-21.927099,"label":"Reykjavík from Hallgrímskirkja tower","source":"https://commons.wikimedia.org/wiki/File:Iceland_-_Reykjavik_042_-_panorama_from_Hallgrimskirkja_cathedral_%286571025007%29.jpg","name":"Reykjavík","zh":"雷克雅未克","credit":"McKay Savage","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","imageUrl":"https://commons.wikimedia.org/wiki/File:Iceland_-_Reykjavik_042_-_panorama_from_Hallgrimskirkja_cathedral_%286571025007%29.jpg","coords":"64.141853° N  21.927099° W","earth":"https://earth.google.com/web/search/64.141853%2C%20-21.927099","light":2,"grade":0.103,"orbit":{"hero":[1,0.046,0.004,10.45,0.54,0.532,0.103],"gate":0.95,"path":[[0,10.45,0.22918311805232927,0.54,0.532,0],[42,11.2,3.1,0.517,0.554,0.64],[85,14.9,5.45,0.439,0.632,-0.72],[126,14.4,7.9,0.49,0.61,-0.9],[160,18.3,8.2,0.403,0.582,-0.75],[207,9.02,6.4,0.423,0.53,0.45],[249,5.31,2.55,0.49,0.482,0.88],[278,5.18,3.6,0.499,0.52,0.28],[318,9.2,4.96,0.568,0.544,0.45]],"dolly":[[0,10.45],[118,18.5],[265,5.21],[360,10.45]],"fade":0.26},"aim":[0,0,0.77],"register":[-0.0003,0.20175,1.0002,0.62887],"xy":[91.95,140.71],"graph":"M0 42 L0 27.0 L1 28.0 L2 29.0 L3 33.0 L4 35.0 L5 32.0 L6 23.0 L7 19.0 L8 16.0 L9 10.0 L10 5.0 L11 6.0 L12 10.0 L13 11.0 L14 12.0 L15 13.0 L16 20.0 L17 24.0 L18 25.0 L19 33.0 L20 35.0 L21 35.0 L22 29.0 L23 29.0 L24 29.0 L25 33.0 L26 34.0 L27 29.0 L28 27.0 L29 28.0 L30 31.0 L31 34.0 L32 33.0 L33 26.0 L34 25.0 L35 25.0 L36 25.0 L37 25.0 L38 25.0 L39 25.0 L40 26.0 L41 28.0 L42 27.0 L43 28.0 L44 26.0 L45 26.0 L46 27.0 L47 28.0 L48 29.0 L49 31.0 L50 32.0 L51 34.0 L52 33.0 L53 34.0 L54 34.0 L55 33.0 L56 36.0 L57 35.0 L58 35.0 L59 36.0 L60 40.0 L61 40.0 L62 40.0 L63 40.0 L64 40.0 L65 40.0 L66 40.0 L67 40.0 L68 40.0 L69 40.0 L70 40.0 L71 40.0 L72 40.0 L73 40.0 L74 40.0 L75 40.0 L76 40.0 L77 40.0 L78 40.0 L79 40.0 L80 40.0 L81 40.0 L82 40.0 L83 40.0 L84 40.0 L85 40.0 L86 40.0 L87 40.0 L88 40.0 L89 40.0 L90 40.0 L91 40.0 L92 40.0 L93 40.0 L94 40.0 L95 40.0 L96 40.0 L97 36.0 L98 30.0 L99 26.0 L100 27.0 L100 42Z","effect":8,"thumb":"./iceland/city-shot.webp?v=837eb9cd100e","pano":"./iceland/city-hero.webp?v=b59deda5a384","url":"./iceland/city-ring.webp?v=169f46498a7c","reverse":"./iceland/city-sky.webp?v=784a41a4747d"},{"id":"arnar","name":"Arnarstapi","zh":"阿尔纳斯塔皮海拱","anchor":5.729,"width":1.1,"horizon":0.528,"span":0.377,"shore":0.852,"wet":0.45,"sun":-0.24,"pick":1,"views":[[4.938,0.091,16.3],[5.729,0.305,73],[5.073,0.024,9.8]],"lat":64.765491,"lon":-23.621123,"label":"Gatklettur sea arch at Arnarstapi","source":"https://showcaves.com/english/is/karst/Gatklettur.html","coords":"64.765491° N  23.621123° W","earth":"https://earth.google.com/web/search/64.765491%2C%20-23.621123","light":1,"grade":-0.052,"orbit":{"hero":[1,5.729,0.305,73,0.211,0.619,-0.052],"gate":1.02,"path":[[0,73,17.47521275149011,0.211,0.619,0],[52,19,10,0.405,0.607,-3.25],[92,7.22,3.3,0.45,0.551,0.52],[140,6.5,1.62,0.505,0.523,2.25],[190,17.4,7.9,0.636,0.628,1.4],[237,24.1,11.8,0.52,0.596,-0.6],[271,10.9,2.6,0.416,0.602,-2.5],[322,29,7.3,0.334,0.6,-1.58]],"dolly":[[0,73],[168,7.07],[360,73]],"fade":0.19},"aim":[0,0,0.77],"pathNodes":[[-143,-87,-22,0,45.75771764145703,-26.757717641457027],[-87,-54.31,-3,6.562682326799459,-5.182770958304541,3.280088631505082],[-54.31,-29.48,1.66,4.585769303941286,10.358461392117428,-8.434230696058712],[-29.48,-20.27,8.17,0,-2.267795800085151,0.8277958000851515],[-20.27,-11.55,6.73,-1.943020697422092,-2.855198838373116,1.4182195357952085],[-11.55,-3.36,3.35,-3.1921837717832937,-2.628715877763929,2.6108996495472234],[-3.36,0,0.14,-0.25309398099260827,0.0861879619852165,0.026906019007391757],[0,3.39,0,0,1.6148439953574107,-0.8748439953574109],[3.39,10.41,0.74,1.2531549122687242,-0.9483624646498625,0.7552075523811383],[10.41,17.79,1.8,1.7052348267848456,3.579943210080408,-1.655178036865253],[17.79,24.5,5.43,3.5455595779007916,0.7260024735631889,-0.4415620514639804],[24.5,34.77,9.26,5.621529190227094,1.302528704097519,-1.5240578943246108],[34.77,55,14.66,7.198517359252091,-5.985852540997891,4.227335181745802],[55,93,20.1,14.855910887531445,41.5648559890864,-29.220766876617837],[93,161,47.3,18.473313474680225,-2.746626949360433,-4.326686525319786]],"register":[-0.0006,0.1671,1,0.62407],"xy":[52.28,106.15],"graph":"M0 42 L0 27.7 L1 27.5 L2 27.5 L3 27.7 L4 27.7 L5 28.2 L6 28.6 L7 29.1 L8 29.5 L9 30.9 L10 32.0 L11 32.7 L12 33.0 L13 33.4 L14 34.1 L15 35.0 L16 34.8 L17 35.7 L18 36.1 L19 36.8 L20 39.3 L21 40.0 L22 40.0 L23 40.0 L24 40.0 L25 40.0 L26 40.0 L27 40.0 L28 40.0 L29 40.0 L30 40.0 L31 40.0 L32 40.0 L33 40.0 L34 40.0 L35 40.0 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 39.3 L56 39.1 L57 38.6 L58 37.5 L59 36.1 L60 35.7 L61 34.1 L62 33.4 L63 32.7 L64 32.3 L65 30.0 L66 28.2 L67 26.8 L68 26.8 L69 26.6 L70 26.6 L71 26.6 L72 26.8 L73 26.8 L74 26.8 L75 26.8 L76 26.6 L77 26.4 L78 23.2 L79 17.7 L80 11.6 L81 7.0 L82 5.0 L83 7.3 L84 13.2 L85 20.0 L86 22.7 L87 24.1 L88 22.3 L89 21.4 L90 21.4 L91 22.3 L92 23.6 L93 24.8 L94 25.0 L95 25.7 L96 27.0 L97 27.5 L98 27.0 L99 27.3 L100 27.7 L100 42Z","effect":5,"thumb":"./iceland/arnar-shot.webp?v=50cdf85e4951","pano":"./iceland/arnar-hero.webp?v=de16a6c927d1","url":"./iceland/arnar-ring.webp?v=2466cd2ff241","reverse":"./iceland/arnar-sky.webp?v=abff58f18a92"},{"id":"kirk","name":"Kirkjufell","zh":"教会山","anchor":1.093,"width":1.15,"horizon":0.632,"span":0.402,"shore":0.856,"wet":0.06,"sun":0.42,"pick":0,"views":[[1.093,0.069,7.29],[6.162,0.064,16.2],[6.088,0.045,12.2]],"lat":64.93995,"lon":-23.30748,"label":"Kirkjufell summit near Grundarfjörður","source":"https://mapcarta.com/19176512","coords":"64.93995° N  23.30748° W","earth":"https://earth.google.com/web/search/64.93995%2C%20-23.30748","light":0,"grade":0.059,"orbit":{"hero":[0,1.093,0.069,7.29,0.626,0.637,0.059],"gate":1.029,"path":[[0,7.29,3.953408786402681,0.626,0.637,0],[43,12.73,2.55,0.577,0.614,0.69],[96,21.1,8.4,0.404,0.557,-1.8],[148,12.2,3.1,0.432,0.592,-1.4],[203,6.14,3.6,0.492,0.514,1.1],[265,9.7,5,0.579,0.549,1.58],[314,17,9.6,0.564,0.618,-1.04]],"dolly":[[0,7.29],[103,18.97],[204,7.63],[284,13.63],[360,7.29]],"fade":0.26},"aim":[0,0,0.77],"register":[-0.00035,0.1735,0.9994,0.62567],"xy":[59.62,96.48],"graph":"M0 42 L0 39.0 L1 37.4 L2 36.9 L3 36.9 L4 40.0 L5 40.0 L6 40.0 L7 40.0 L8 40.0 L9 40.0 L10 40.0 L11 40.0 L12 40.0 L13 40.0 L14 40.0 L15 40.0 L16 40.0 L17 40.0 L18 36.9 L19 36.9 L20 37.9 L21 40.0 L22 39.5 L23 39.5 L24 35.3 L25 35.3 L26 35.3 L27 35.3 L28 33.7 L29 36.3 L30 33.7 L31 29.6 L32 29.6 L33 27.5 L34 28.5 L35 25.4 L36 24.3 L37 26.4 L38 28.5 L39 30.1 L40 25.9 L41 21.7 L42 23.8 L43 26.9 L44 23.8 L45 17.0 L46 16.0 L47 17.5 L48 20.1 L49 15.4 L50 13.4 L51 14.4 L52 13.9 L53 7.6 L54 8.1 L55 7.1 L56 6.0 L57 8.1 L58 5.5 L59 5.0 L60 9.2 L61 8.1 L62 10.2 L63 20.7 L64 25.9 L65 28.0 L66 30.1 L67 24.9 L68 20.1 L69 22.2 L70 21.7 L71 22.8 L72 32.2 L73 32.2 L74 36.9 L75 36.9 L76 40.0 L77 40.0 L78 40.0 L79 40.0 L80 40.0 L81 40.0 L82 40.0 L83 40.0 L84 40.0 L85 40.0 L86 40.0 L87 40.0 L88 40.0 L89 40.0 L90 40.0 L91 40.0 L92 40.0 L93 40.0 L94 40.0 L95 40.0 L96 40.0 L97 40.0 L98 40.0 L99 40.0 L100 39.0 L100 42Z","effect":6,"thumb":"./iceland/kirk-shot.webp?v=b6ea3215358f","pano":"./iceland/kirk-hero.webp?v=cbf0e1076700","url":"./iceland/kirk-ring.webp?v=b8c0a33ba713","reverse":"./iceland/kirk-sky.webp?v=30401ca7c9e9"},{"id":"pier","anchor":4.76,"width":1.086,"horizon":0.69,"span":0.56,"shore":0.815,"wet":0.66,"sun":-0.15,"pick":1,"views":[[0.96,0.064,15],[4.76,0.042,12.26],[0.79,0.075,10.8]],"lat":66.044138,"lon":-17.354777,"label":"Húsavík harbour looking towards the quay","source":"https://commons.wikimedia.org/wiki/File:H%C3%BAsav%C3%ADk_Harbour_-_2013.08_-_panoramio.jpg","name":"Húsavíkurhöfn","zh":"胡萨维克港","credit":"rheins","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","imageUrl":"https://commons.wikimedia.org/wiki/File:H%C3%BAsav%C3%ADk_Harbour_-_2013.08_-_panoramio.jpg","coords":"66.044138° N  17.354777° W","earth":"https://earth.google.com/web/search/66.044138%2C%20-17.354777","light":2,"grade":0,"orbit":{"hero":[1,4.76,0.042,12.26,0.535,0.461,0],"gate":1.013,"path":[[0,12.26,2.4064227395494577,0.535,0.461,0],[38,7.08,1.8,0.505,0.503,-2.74],[89,10.2,2.5,0.585,0.545,-1.64],[136,17.32,8.3,0.601,0.612,1.15],[186,9.3,3.9,0.53,0.545,1.4],[232,15.3,7.2,0.466,0.674,-1.35],[298,7.09,2.65,0.487,0.527,1.1]],"dolly":[[0,12.26],[58,7.65],[134,14.69],[214,8.25],[360,12.26]],"fade":0.26},"aim":[0,0,0.77],"register":[-0.0002,0.20525,0.9996,0.62677],"xy":[199.03,35.29],"graph":"M0 42 L0 27.5 L1 27.2 L2 27.2 L3 27.2 L4 27.8 L5 29.1 L6 29.7 L7 28.4 L8 26.6 L9 25.3 L10 24.1 L11 22.8 L12 22.2 L13 21.6 L14 20.6 L15 20.0 L16 20.0 L17 17.5 L18 12.8 L19 9.1 L20 7.2 L21 6.6 L22 5.0 L23 5.0 L24 5.9 L25 10.3 L26 14.1 L27 19.1 L28 23.4 L29 23.8 L30 24.4 L31 27.2 L32 27.8 L33 28.1 L34 27.5 L35 27.2 L36 26.9 L37 26.9 L38 26.9 L39 26.9 L40 27.8 L41 27.8 L42 28.4 L43 29.1 L44 29.7 L45 30.3 L46 31.6 L47 32.5 L48 33.8 L49 33.8 L50 34.7 L51 35.3 L52 35.0 L53 35.0 L54 35.6 L55 37.2 L56 36.6 L57 35.9 L58 34.4 L59 34.1 L60 32.8 L61 32.2 L62 32.5 L63 31.6 L64 30.6 L65 30.3 L66 29.4 L67 29.4 L68 29.1 L69 28.8 L70 29.1 L71 28.8 L72 28.1 L73 30.0 L74 31.3 L75 30.9 L76 30.3 L77 30.6 L78 33.1 L79 34.4 L80 35.3 L81 38.4 L82 38.4 L83 38.1 L84 38.8 L85 38.4 L86 38.8 L87 39.1 L88 39.7 L89 39.7 L90 38.8 L91 39.1 L92 36.3 L93 30.6 L94 30.3 L95 30.3 L96 29.7 L97 29.1 L98 29.7 L99 28.8 L100 27.5 L100 42Z","effect":9,"thumb":"./iceland/pier-shot.webp?v=c22daee643c1","pano":"./iceland/pier-hero.webp?v=c29f9d70a27c","url":"./iceland/pier-ring.webp?v=d7bf562c7e7c","reverse":"./iceland/pier-sky.webp?v=a07f461f1b8a"},{"id":"lava","anchor":1.066,"width":1.1,"horizon":0.343,"span":0.594,"shore":0.665,"wet":0.08,"sun":0.33,"pick":0,"views":[[1.066,0.013,30.85],[2.34,0.059,11.6],[2.61,0.028,11.88]],"lat":65.639327,"lon":-16.804078,"label":"Hverir geothermal field, camera position","source":"https://commons.wikimedia.org/wiki/File:Hverar%C3%B6nd_-_Land_of_Brimstone_and_Fire_(40173479443).jpg","name":"Hverir","zh":"赫维尔地热荒原","credit":"Bernd Thaller · Hverarönd – Land of Brimstone and Fire","license":"CC BY 2.0","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","imageUrl":"https://commons.wikimedia.org/wiki/File:Hverar%C3%B6nd_-_Land_of_Brimstone_and_Fire_(40173479443).jpg","coords":"65.639327° N  16.804078° W","earth":"https://earth.google.com/web/search/65.639327%2C%20-16.804078","light":2,"grade":0.016,"orbit":{"hero":[0,1.066,0.013,30.85,0.574,0.515,0.016],"gate":1.013,"beforeSunrise":[2,2.61,0.028,11.88,0.714,0.618,0.04],"path":[[0,30.85,0.7448451336700701,0.574,0.515,0],[41,18.4,5.28,0.52,0.589,-1.32],[88.4646835681991,11.88,1.604281826366305,0.714,0.618,0],[143,6.55,2.7,0.489,0.501,2.3],[190,9.8,4.1,0.392,0.558,0.34],[238,22.5,9.8,0.408,0.654,-1.67],[288,12.5,5.2,0.599,0.564,0.69],[323,17.1,3.9,0.49,0.542,0.97]],"dolly":[[0,30.85],[149.8923989868352,6.65],[360,30.85]],"fade":0.26},"aim":[0,0,0.77],"register":[0,0.24,1,0.625],"coldBox":[-0.0003,0.16525,1.0006,0.62957],"xy":[211.93,57.72],"graph":"M0 42 L0 28.8 L1 32.0 L2 34.2 L3 35.5 L4 33.9 L5 31.7 L6 30.0 L7 31.7 L8 30.4 L9 30.4 L10 30.4 L11 32.9 L12 33.3 L13 30.7 L14 30.4 L15 33.3 L16 35.8 L17 36.5 L18 37.4 L19 37.8 L20 38.1 L21 38.4 L22 39.0 L23 39.4 L24 39.4 L25 39.4 L26 39.4 L27 38.1 L28 38.1 L29 38.1 L30 38.4 L31 36.8 L32 37.4 L33 36.1 L34 35.2 L35 35.5 L36 37.4 L37 35.8 L38 31.7 L39 30.4 L40 30.4 L41 32.9 L42 35.8 L43 35.5 L44 33.9 L45 33.6 L46 33.9 L47 34.2 L48 33.6 L49 34.9 L50 33.3 L51 32.9 L52 33.3 L53 33.6 L54 39.0 L55 36.8 L56 35.8 L57 36.8 L58 36.5 L59 34.2 L60 32.9 L61 28.1 L62 24.6 L63 22.0 L64 20.4 L65 19.8 L66 18.5 L67 15.6 L68 14.6 L69 13.0 L70 9.2 L71 5.6 L72 5.0 L73 5.3 L74 6.9 L75 9.5 L76 10.1 L77 10.1 L78 10.1 L79 10.1 L80 11.4 L81 12.4 L82 14.3 L83 16.2 L84 17.5 L85 18.5 L86 20.4 L87 23.3 L88 23.0 L89 23.3 L90 24.6 L91 23.3 L92 25.6 L93 24.9 L94 23.9 L95 24.3 L96 25.9 L97 26.2 L98 25.9 L99 26.2 L100 28.8 L100 42Z","effect":11,"thumb":"./iceland/lava-shot.webp?v=7f91402cf587","pano":"./iceland/lava-hero.webp?v=9bf70be7465e","url":"./iceland/lava-ring.webp?v=2d94e2323361","reverse":"./iceland/lava-sky.webp?v=519cb22dd740"}];
// One cache for repeated metre-scale materials. Decks own a reference to each
// surface. Rapid seeking shares in-flight work and releases decoded images.
const tileSource={"weatherwear":"./iceland/is-weatherwear.webp?v=01c14828a9a1","town-actor":"./iceland/is-town-actor.webp?v=24af1c0ac0e4","thing-actor":"./iceland/is-thing-actor.webp?v=6e87920c7621","skogar-actor":"./iceland/is-skogar-actor.webp?v=095710315c52","pave":"./iceland/is-pave.webp?v=9a497d953950","rock":"./iceland/is-rock.webp?v=ad3d8b3ba4f0","ash":"./iceland/is-ash.webp?v=587733aeb6b7","green":"./iceland/is-green.webp?v=f71ec3532de0","hay":"./iceland/is-hay.webp?v=cd0031aaa557","gravel":"./iceland/is-gravel.webp?v=adb317f2898b","ewe":"./iceland/is-ewe.webp?v=984990689d6d","fleece":"./iceland/is-fleece.webp?v=05231c1ddc13","city-elev":"./iceland/is-city-elev.webp?v=fa4e30a5c1af","pier-elev":"./iceland/is-pier-elev.webp?v=11b1c94bf0a1","figure-elev":"./iceland/is-figure-elev.webp?v=3eae9ccaf259","trawler-elev":"./iceland/is-trawler-elev.webp?v=8991155f855d","green-elev":"./iceland/is-green-elev.webp?v=b2063c48bd77","pavement":"./iceland/is-pavement.webp?v=2163596555c9","dusk-ring":"./iceland/is-dusk-ring.webp?v=ec30ed180ec5","dusk-lens":"./iceland/is-dusk-lens.webp?v=8e304af7664d","day-ring":"./iceland/is-day-ring.webp?v=f6b66afd7a6a","day-lens":"./iceland/is-day-lens.webp?v=453fa967b12d"};
const tileCache=new Map();
const flooring={
  town:['pave','green','pier-elev','town-actor'],reynis:['pave','ash'],skogar:['pave','green','skogar-actor'],
  desert:['gravel','ash'],land:['gravel','rock'],thing:['pave','hay','thing-actor'],
  city:['pave','pavement','city-elev','figure-elev'],arnar:['pave','green'],kirk:['pave','hay','ewe','fleece'],
  pier:['pave','gravel','pier-elev','trawler-elev','green-elev'],lava:['gravel','ash','dusk-ring','day-ring','dusk-lens','day-lens']
}
async function surfaceAt(i){
  if(!i)return null;
  const id=stops[i].id;
  const names=[...new Set([...flooring[id],'rock'])];
  if(id==='town'||id==='city'||id==='pier'||id==='skogar')names.push('weatherwear');
  const owned=names.map(name=>{
     let tile=tileCache.get(name);
     if(!tile){
        tile={refs:0,name,task:readPlate(tileSource[name]).then(t=>{
          if(name.endsWith('-ring'))t.wrapS=T.RepeatWrapping;
          else if(!name.endsWith('-lens')&&!['city-elev','pier-elev','figure-elev','trawler-elev','green-elev','weatherwear','ewe'].includes(name))t.wrapS=t.wrapT=T.MirroredRepeatWrapping;
          t.colorSpace=T.NoColorSpace;t.anisotropy=Math.min(low?2:6,renderer.capabilities.getMaxAnisotropy());
          tile.texture=t;return t;
        })};
        tileCache.set(name,tile);
     }
     tile.refs++;
     return tile;
  });
  function dispose(){
     for(const resource of owned)if(--resource.refs===0){
        resource.texture?.dispose();tileCache.delete(resource.name);
     }
  }
  const state=await Promise.allSettled(owned.map(x=>x.task));
  const error=state.find(s=>s.status==='rejected');
  if(error){dispose();throw error.reason}
  return {dispose,...Object.fromEntries(owned.map(r=>[r.name,r.texture]))};
}
Object.assign(u,{
  cine:{value:new T.Vector4(0,0,0,0)},
  port:{value:new T.Vector4(0,0,1,.61)},terrain:{value:new T.Vector4(.4,.75,0,0)},
  landmark:{value:null},roadBed:{value:null},rockFace:{value:null},wildSide:{value:null},
  weatherwear:{value:null},sheepSide:{value:null},lockWool:{value:null},boathouse:{value:null}
});
let landMaterials=null,filmPano=null,stop=0,transit=null,travelPending=false,epoch=0,filter,byStop=false;
const polarShot=p=>p==='dawn'||p==='night';
const arrivalView=i=>stops[i].views[i===11&&!byStop&&polarShot(phase)?2:stops[i].pick];
function resetPose(){
  orbitLens.reset();
  [yaw,pitch,radius]=arrivalView(stop);
  velocity=0;
}
function panoramaTexture(tex){
  tex.flipY=false;
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
  tex.colorSpace=T.NoColorSpace;
  tex.anisotropy=Math.min(low?1:4,renderer.capabilities.getMaxAnisotropy());
  return tex;
}
function assignStop(i,texture,surface,panorama=null,reverse=null){
  const q=stops[i];
  u.port.value.set(q.effect,(q.anchor??yaw0)-yaw0,q.width||1,q.horizon||.61);
  u.terrain.value.set(q.span||.4,q.shore||.75,q.wet||0,q.sun||0);
  if(texture)texture.wrapS=T.RepeatWrapping;
  u.landmark.value=texture;
  landMaterials=surface;
  const [road,side]=flooring[q.id]||[];
  u.roadBed.value=surface?.[road]||null;
  u.wildSide.value=surface?.[side]||null;
  u.rockFace.value=surface?.rock||null;
  u.weatherwear.value=surface?.weatherwear||null;
  u.sheepSide.value=surface?.ewe||surface?.[q.id==='town'?'pier-elev':q.id+'-elev']||null;
  u.lockWool.value=surface?.[q.id+'-actor']||surface?.fleece||surface?.['figure-elev']||surface?.['trawler-elev']||null;
  u.boathouse.value=surface?.['green-elev']||null;
  u.duskRing.value=surface?.['dusk-ring']||null;
  u.dayRing.value=surface?.['day-ring']||null;
  u.duskLens.value=surface?.['dusk-lens']||null;
  u.dayLens.value=surface?.['day-lens']||null;
  filmPano=panorama;
  if(typeof setPano==='function')setPano(i,panorama,reverse);
  view.shore.useTerrain(i,u.port.value.y);
  view.setPlace(i);placeVerge(i);
}
async function readPlate(url){
  const t=await new Promise((resolve,reject)=>{
    let late=false;
    // A stop may share a small mobile connection with its surfaces and
    // audio. Avoid a false timeout partway through a valid panorama.
    const budget=url.startsWith('data:')?12000:Math.min(90000,Math.max(30000,
      72000/(navigator.connection?.downlink||2)));
    const timeout=setTimeout(()=>{late=true;reject(new Error('Scenery timed out'))},budget);
    new T.TextureLoader().load(url,asset=>{
      clearTimeout(timeout);
      if(late)asset.dispose();else resolve(asset);
    },undefined,e=>{clearTimeout(timeout);reject(e)});
  });
  t.flipY=false;
  t.anisotropy=Math.min(low?1:4,renderer.capabilities.getMaxAnisotropy());
  return t;
}
// Full resolution scenery is lazy. Never queue every stop when crossing
// the filmstrip in one motion. Keep only the latest intent and two loaders.
const decks=new Map(),loadingDecks=new Map();
let wanted=0,stamp=0;
// No downloads during this pass. On drivers without non-blocking linking
// wait for an explicit timeline action instead of interrupting the lake.
function primeRouteWhenIdle(){
  if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
  const token=epoch;
  function link(){
    if(token!==epoch||!active||journey||stop||document.hidden)return;
    if(arrival||points.size||document.getElementById('cloud')){
      setTimeout(link,450);return;
    }
    view.prepareTerrain().catch(()=>{});
  }
  setTimeout(()=>window.requestIdleCallback?window.requestIdleCallback(link,{timeout:1500}):link(),1150);
}
function disposeDeck(entry){
  entry.texture?.dispose();entry.surface?.dispose();entry.panorama?.dispose();entry.reverse?.dispose();
}
function pruneDecks(max=low?2:3){
  const stale=[...decks.keys()].filter(i=>i!==stop&&i!==wanted)
    .sort((a,b)=>decks.get(a).stamp-decks.get(b).stamp);
  while(decks.size>max&&stale.length){
    const i=stale.shift();disposeDeck(decks.get(i));decks.delete(i);
  }
}
function requestDeck(i){
  if(decks.has(i))return Promise.resolve(decks.get(i));
  if(loadingDecks.has(i))return loadingDecks.get(i);
  const q=stops[i],token=epoch;
  const job=Promise.allSettled([q.url?readPlate(q.url).then(panoramaTexture):null,surfaceAt(i),
    q.pano?readPlate(q.pano).then(panoramaTexture):null,q.reverse?readPlate(q.reverse).then(panoramaTexture):null,
    i?view.prepareTerrain():null]).then(parts=>{
    const fault=parts.find(item=>item.status==='rejected');
    if(fault||token!==epoch){
      for(const item of parts)item.value?.dispose();
      if(fault)throw fault.reason;
      return null;
    }
    const [texture,surface,panorama,reverse]=parts.map(item=>item.value);
    const entry={texture,surface,panorama,reverse,stamp:++stamp};
    decks.set(i,entry);
    pruneDecks();
    return entry;
  }).finally(()=>{
    if(loadingDecks.get(i)===job)loadingDecks.delete(i);
    if(active&&token===epoch&&transit?.manual)invalidate();
  });
  loadingDecks.set(i,job);
  return job;
}
function cue(i){
  if(!decks.has(stop))decks.set(stop,{texture:u.landmark.value,surface:landMaterials,panorama:filmPano,reverse:u.hinterland.value,stamp:++stamp});
  wanted=i;
}
function displayDeck(i){
  const entry=decks.get(i);
  entry.stamp=++stamp;
  assignStop(i,entry.texture,entry.surface,entry.panorama,entry.reverse);
}
function cutTo(i){
  if(i===stop)return;
  const oldStop=stop;
  displayDeck(i);
  stop=i;
  if(byStop)select('itinerary',true);
  else if(i===11)ventsLight.select(phase,true,false);
  view.keep(stop,oldStop);
  pruneDecks();
}
function releaseTransition(done,error){
  const f=transit;
  if(!f)return;
  if(f.manual)gritPause+=Math.max(0,time-f.airAtStart);
  transit=null;
  travelPending=false;
  u.cine.value.set(stop,stop,0,0);
  filter?.free();
  filter=null;
  passageStudy?.free()
  view.keep(stop);
  wanted=stop;
  pruneDecks();
  dirty=true;
  if(error)f.reject?.(error);
  else f.resolve?.(done);
}
function endTrip(){
  epoch++;travelPending=false;
  loadingDecks.clear();
  if(transit){releaseTransition(false);resetPose()}
  wanted=stop;pruneDecks(1);
}
function startMotion(){
  orbitLens.pause();
  clearTimeout(timer);velocity=0;points.clear();
  last=performance.now();
  ventsLight.cancelMove();
  const f={origin:stop,live:[yaw,pitch,radius],from:stop,i:stop,t:0,position:stop,elapsed:0,
    aim:filmAim().clone(),strength:0,airAtStart:time};
  transit=f;
  invalidate();
  return f;
}
async function visit(i,immediate=false){
  if(!Number.isInteger(i)||!stops[i]||!active||journey||transit||travelPending||arrival)return false;
  if(i===stop)return true;
  const token=epoch;
  travelPending=true;
  cue(i);
  try{
    if(!immediate)passageStudy?.prime()
    const entry=await requestDeck(i);
    if(token!==epoch||!active||journey)return false;
    if(passageStudy&&!immediate&&!reduced.matches){
      await passageStudy.upload(entry,token)
      if(token!==epoch||!active||journey)return false
    }
    try{
      displayDeck(i);
      if(!immediate&&!reduced.matches)passageStudy?.warmSite()
      view.primeSite(byStop?stops[i].light:light);
    }finally{displayDeck(stop)}
    if(!immediate&&!reduced.matches&&passageStudy){
      await passageStudy.ready(token)
      if(token!==epoch||!active||journey)return false
    }
  }catch(e){
    view.keep(stop);throw e;
  }finally{if(token===epoch)travelPending=false}
  if(immediate||reduced.matches){
    clearTimeout(timer);velocity=0;points.clear();
    cutTo(i);u.cine.value.set(i,i,0,0);resetPose();view.keep(i);invalidate();
    return true;
  }
  const f=startMotion();
  f.i=i;
  const dy=arrivalView(i)[0]-yaw;
  f.seconds=1.58+.19*Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy)))+.47*Math.max(0,Math.log(Math.max(radius,arrivalView(i)[2])/21));
  if(passageStudy)f.seconds=passageStudy.duration(f.from,i);
  return new Promise(resolve=>{f.resolve=resolve});
}
// Position uses station numbers, so a drag can reverse within a shot.
// A pointer can immediately reclaim the camera during the final snap.
function scrub(value,release=false){
  if(!Number.isFinite(value)||!active||journey||arrival||(transit?!transit.manual:travelPending))return false;
  const f=transit||startMotion();
  if(!f.manual){f.manual=true;f.faults=new Map();f.cursor=stop}
  if(f.snapping){f.resolve(false);f.snapping=false}
  f.cursor=clamp(value,0,stops.length-1);
  cue(Math.round(f.cursor));
  invalidate();
  if(!release)return true;
  f.snapping=true;
  f.settle=null;
  f.elapsed=0;
  f.seconds=.12+.52*Math.abs(wanted-f.cursor);
  return new Promise((resolve,reject)=>Object.assign(f,{resolve,reject}));
}
function readAhead(f,i){
  if(decks.has(i)||loadingDecks.has(i)||f.faults.has(i)||loadingDecks.size>=2)return;
    // The playhead and resident shots stay live. A passing pointer shouldn't
  // fill both network slots with landscapes the traveller has already left.
  const target=Math.round(f.cursor);
  if(f.snapping){
    if(i!==target)return;
  }else{
    const now=performance.now();
    if(f.seekTarget!==target||f.seekCandidate!==i){
      f.seekTarget=target;f.seekCandidate=i;
      f.loadAt=now+(target===i?105:165);
    }
    if(now<f.loadAt)return;
  }

  requestDeck(i).catch(error=>f.faults.set(i,error));
}
function manualFrame(f,ms){
  const n=Math.round(f.cursor);
  if(!decks.has(n)){
    travelPending=true;
    if(f.faults.has(n)&&f.snapping){
      resetPose();
      releaseTransition(false,f.faults.get(n));
      return;
    }
    readAhead(f,n);
  }else{
    travelPending=false;
    if(!f.snapping&&Math.abs(n-f.cursor)>.035)readAhead(f,n+Math.sign(f.cursor-n));
  }
  // At a cold cut hold the last part of the departing shot, never show a
  // previous location at the incoming camera angle while a download finishes.
  const edge=passageStudy?.379:.484;
  let q=travelPending?stop+clamp(f.cursor-stop,-edge,edge):f.cursor;
  if(passageStudy&&!travelPending){
    // Both images must be ready before the mixed exposure starts. Request
    // the neighbour even on a single large scrub, including a reverse seek.
    const other=n+Math.sign(f.cursor-n)
    if(Math.abs(n-q)>edge&&!decks.has(other)&&!f.faults.has(other)){
       readAhead(f,other)
       q=n+Math.sign(f.cursor-n)*edge
    }
  }
  if(f.snapping&&!travelPending){
    f.elapsed+=ms*.001;
    if(passageStudy&&!reduced.matches){
      f.settle??=passageStudy.settle(f,q,n);
      f.seconds=f.settle.seconds;
      q=f.settle.at(f.elapsed);
    }else q=reduced.matches?n:T.MathUtils.lerp(q,n,T.MathUtils.smootherstep(f.elapsed/f.seconds,0,1));
  }
  f.from=Math.min(Math.floor(q),stops.length-2);
  f.i=f.from+1;
  const t=q-f.from;
  cutTo(Math.round(q));
  sampleTrip(f,t);
  if(f.snapping&&!travelPending&&q===n){
    if(stop===f.origin)[yaw,pitch,radius]=f.live;
    else resetPose();
    releaseTransition(true);
  }
}
function moveTrip(ms){
  const f=transit;
  if(f.manual){manualFrame(f,ms);return}
  f.elapsed+=ms*.001;
  const t=reduced.matches?1:Math.min(1,f.elapsed/f.seconds);
  if(t>=.5)cutTo(f.i);
  sampleTrip(f,t);
  if(t===1){resetPose();releaseTransition(true)}
}
// The cut is indexed by the route segment, independent of playback direction.
// Automatic visits and direct manipulation use the same lens and aim.
const edits=['glass','sweep','low','rise','glass','lamp','low','glass','lift','lamp','sweep'];
const lockAim=new T.Vector3();
const setAim=(out,i)=>stops[i].aim?out.fromArray(stops[i].aim):out.set(0,0,.77);
function filmAim(){return transit?.aim||setAim(lockAim,stop)}
function sampleTrip(f,t){
  const a=f.from,b=f.i;
  const p=a===f.origin?f.live:arrivalView(a);
  const q=b===f.origin?f.live:arrivalView(b);
  if(passageStudy)return passageStudy.sample(f,p,q,t,orbitLens.frame);
  const smooth=T.MathUtils.smootherstep;
  const delta=f.delta=Math.atan2(Math.sin(q[0]-p[0]),Math.cos(q[0]-p[0]));
  const axis=p[0]+.5*delta;
  f.turn=Math.abs(delta)>.08?Math.sign(delta):Math.sign(b-a);
  const left=Math.min(a,b);
  const edit=edits[left]||'glass';
  const sweep=f.sweep=edit==='sweep';
  const lift=edit==='rise'||edit==='lift';
  const flank=Math.abs(Math.cos(axis))<.49;
  f.nose=Math.cos(axis)>0;
  f.side=Math.sign(Math.sin(axis))||1;
  f.lamps=!sweep&&!lift&&!flank&&edit!=='glass';
  f.t=t;
  f.position=a+(b-a)*t;
  // Shared camera pose and zero radial velocity at the midpoint. Only the
  // wipe deliberately changes the aim across an empty patch of road.
  const inbound=t<.5;
  const k=inbound?p:q;
  const close=smooth(inbound?2*t:2-2*t,0,1);
  const push=sweep?9.7:lift?5.75:edit==='glass'?3.7:f.lamps?4.13:3.24;
  const rise=sweep?.084:lift?(edit==='lift'?.79:1.13):edit==='glass'?.39:.067;
  yaw=p[0]+delta*smooth(t,0,1);
  pitch=T.MathUtils.lerp(k[1],rise,close);
  radius=Math.exp(T.MathUtils.lerp(Math.log(k[2]),Math.log(push),close));
  const guard=orbitLens.aisle(stop,yaw,radius,pitch);
  if(guard<radius){
     const manual=orbitLens.manualAt(stop)?1-smooth(close,0,.32):0;
     radius=T.MathUtils.lerp(guard,radius,Math.max(manual,smooth(close,.69,1.)));
  }
  pitch=T.MathUtils.lerp(orbitLens.clearance(stop,yaw,radius,pitch),pitch,smooth(close,.32,.93));
  setAim(f.aim,inbound?a:b).multiplyScalar(1-close);
  if(sweep){
    const aspect=clamp(el.clientWidth/Math.max(1,el.clientHeight),1.29,3.7);
    // In camera space a positive pan moves the world to the left. Carry
    // the orbit's screen direction through the cut with non-zero velocity.
    const pan=smooth(inbound?t:1-t,.032,.70)/smooth(.5,.032,.70);
    const distance=push*(.25*aspect+.41)*pan;
    const across=f.turn*(inbound?-1:1)*distance;
    f.aim.x-=Math.sin(yaw)*across;
    f.aim.y+=Math.cos(yaw)*across;
    f.aim.z+=.77*close;
  }else{
    const glass=edit==='glass';
    f.aim.x+=(f.nose?1:-1)*(lift?.16:glass?.72:flank?1.4:1.83)*close;
    f.aim.y+=f.side*(lift?.08:glass?.53:flank?.81:.61)*close;
    f.aim.z+=(lift?1.24:glass?1.06:flank?.45:f.nose?.715:.90)*close;
  }
  const pulse=smooth(t,.256,.493)*(1-smooth(t,.507,.744));
  f.strength=reduced.matches?0:pulse*(sweep?.74:lift?.55:.82);
  u.cine.value.set(a,b,t,pulse);
}
function makeExposure(){
  const w=pixels.x,h=pixels.y;
  const source=new T.FramebufferTexture(w,h);
  source.minFilter=source.magFilter=T.LinearFilter;
  const pass=new T.Scene(),eye=new T.Camera(),swing=new T.Vector4(),tone=new T.Vector3(),lamp=new T.Vector4(),marker=new T.Vector3();
  const material=new T.ShaderMaterial({
    uniforms:{source:{value:source},swing:{value:swing},tone:{value:tone},lamp:{value:lamp}},
    depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 coord; void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:"uniform sampler2D source;\nuniform vec4 swing; // strength, direction, aspect, progress\nuniform vec3 tone;\nuniform vec4 lamp;\nvarying vec2 coord;\nvoid main(){\n  vec2 p=coord-.5;\n  float power=swing.x;\n  vec2 d=vec2(.062*swing.y,-.004)+p*(.24*(.50-swing.w))+.032*vec2(-p.y,p.x)*swing.y;\n  vec3 sum=vec3(0.), bloom=vec3(0.);\n  float s=0.;\n  // Break up repeated sharp outlines at the brightest swept edges.\n  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;\n  for(int i=0;i<23;i++){\n    float x=float(i)-11.+jitter,u=x/11.5;\n    float w=1.-.76*u*u;\n    float a=x*2.39996;\n    vec2 aperture=vec2(cos(a)/swing.z,sin(a))*.009*sqrt(abs(u));\n    vec3 c=texture2D(source,clamp(coord+power*(d*u+aperture),.001,.999)).rgb;\n    sum+=w*c;\n    bloom+=max(vec3(0.),c-.57)*w;\n    s+=w;\n  }\n  vec3 c=sum/s;\n  vec2 sh=p-vec2((swing.w-.50)*swing.y*3.6,.127);\n  float glint=exp(-abs(sh.y-.105*sh.x)*46.-abs(sh.x)*2.);\n  float veil=exp(-3.6*dot(sh,sh));\n  vec3 e=(bloom/s*.9+tone*(.12*glint+.31*veil))*power;\n  vec2 q=(coord-lamp.xy)*vec2(swing.z,1.);\n  float halo=.82*exp(-7.5*length(q))+.54*exp(-abs(q.y)*81.-abs(q.x)*2.1);\n  vec3 emitter=mix(vec3(1.,.124,.034),vec3(.60,.84,1.),lamp.w);\n  e+=emitter*halo*lamp.z*power*power;\n  gl_FragColor=vec4(c+(1.-c)*e,1.);\n}\n"
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);
  mesh.frustumCulled=false;pass.add(mesh);
  return {w,h,run(f){
    swing.set(f.strength,f.turn,w/h,f.t);
    const id=stops[f.i].id;
    if(id==='skogar'||id==='arnar')tone.set(.73,.91,1.);
    else if(id==='thing'||id==='glacier')tone.set(.66,.98,.94);
    else tone.set(1.,.70,.426);
    if(f.lamps)marker.set(f.nose?2.02:-2.106,.684*f.side,f.nose?.715:.902).project(cam);
    else marker.set(0,0,0);
    const facing=cam.position.x*(f.nose?1:-1)/radius;
    const gain=f.lamps?T.MathUtils.smoothstep(facing,.35,.73)*T.MathUtils.smoothstep(cam.position.y*f.side/radius,-.41,.08):0;
    lamp.set(.5+.5*marker.x,.5+.5*marker.y,gain,+f.nose);
    renderer.state.activeTexture(renderer.getContext().TEXTURE0);
    renderer.copyFramebufferToTexture(source);
    renderer.render(pass,eye);
  },free(){material.dispose();mesh.geometry.dispose();source.dispose()}};
}
function expose(){
  if(!transit||transit.strength<.001)return;
  if(filter&&(filter.w!==pixels.x||filter.h!==pixels.y)){filter.free();filter=null}
  filter??=makeExposure();filter.run(transit);
}

// Small joint palettes in the existing indexed verge, one character per stop.
// Matrices map the original world-space vertices onto the current pose. The
// reflected view, main view and projected shadow all consume the same pose.
const trailNodes=[[-34,-17,-6.92,0,-0.6000000000000005,0.40000000000000036],[-17,-4,-7.12,0,0.4189427312775327,-0.11894273127753285],[-4,5,-6.82,0.33303964757709237,1.1339207048458144,-0.6269603524229068],[5,10,-5.98,0.4000000000000003,0.250000000000001,-0.30000000000000077],[10,15,-5.63,0,-0.6179242636746141,0.19792426367461413],[15,23,-6.05,-1.027321178120617,-3.13320574502459,1.9805269231452063],[23,31,-8.23,-1.3521518987341776,1.3983761956583995,-1.0262242969242223],[31,43,-9.21,-2.451108597285068,-10.384255751321643,5.465364348606712],[43,59,-16.58,-9.098036072144287,-7.213927855711432,7.841963927855717]];
function trailY(x){
  const [a,b,y,p,q,r]=trailNodes.find(seg=>x<=seg[1])||trailNodes.at(-1);
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return y+t*(p+t*(q+t*r));
}
const company=(()=>{
  const TAU=2*Math.PI, {sin,cos,sqrt,hypot,atan2}=Math;
  const mat=()=>new T.Matrix4(),smooth=T.MathUtils.smootherstep;
  const joints=Array.from({length:20},mat);
  const root=mat(),undo=mat(),tmp=mat(),euler=new T.Euler();
  const foot=new T.Vector4(),sole=new T.Vector4(),area=new T.Vector4();
  Object.assign(u,{castBone:{value:joints},stepShadow:{value:null},
    stepArea:{value:area},stepFeet:{value:foot},stepHeel:{value:sole}});
  let current=-1,elapsed=0,stamp=0,phase=-1,actor,clock=0;
  let x=0,y=0,theta=0,level=1,pace=0,travel=0;
  let projector,shade,output,eye,lens,lastTrip;
  // Local A/B viewer only. Pause just this rig so camera, sun and rain
  // remain live. The public launcher keeps its normal timeline clock.
  const reviewMode=new URLSearchParams(location.search).get('localReflections')==='review';
  let paused=false;
  const cue=()=>reviewMode?({town:36.11,skogar:36.53}[stops[stop].id]||0):0;
  function replay(){
     if(!reviewMode||!actor||journey||transit||!active||reduced.matches)return;
     paused=false;elapsed=cue();phase=-1;
     previousX=-Infinity;passing=null;
  }
  function pauseCast(){
     if(reviewMode&&actor&&!transit&&!journey&&active&&!reduced.matches)paused=!paused;
  }
  const runIn=f=>f.manual?.739:Math.min(.92,f.seconds*.49);
  function actionTime(){
    if(!transit)return elapsed;
    // One continuous time coordinate per stop, even in the two-exposure pass.
    // The same slider position is deterministic when the pointer reverses.
    const anchor=current===stop?elapsed:runIn(transit);
    if(transit.manual)return Math.max(0,anchor+(transit.position-stop)*1.114);
    return current===stop?anchor:Math.max(0,anchor+transit.elapsed-transit.seconds);
  }
  function advance(t){
    const dt=Math.max(0,Math.min(.092,t-stamp));stamp=t;
    if(journey||!active)return;
    if(transit){
      lastTrip=transit;paused=false;
      if(!transit.manual&&!reduced.matches)elapsed+=dt;
      return;
    }
    if(current!==stop){current=stop;elapsed=lastTrip?runIn(lastTrip):cue();phase=-1;paused=false}
    else if(!reduced.matches&&!lastTrip&&!paused)elapsed+=dt;
    lastTrip=null;
  }
  function pivot(index,x,y,z,rx,ry,rz,base){
    const m=joints[index];
    m.makeRotationFromEuler(euler.set(rx,ry,rz,'ZYX')).setPosition(x,y,z);
    m.multiply(tmp.makeTranslation(-x,-y,-z));
    if(base!==undefined)m.premultiply(joints[base]);
    return m
  }
  function bind(q,X,Y,A){
    x=X;y=Y;theta=A;
    root.makeRotationZ(A).setPosition(X,Y,q.kind==='trail'?-.008:0);
    undo.makeRotationZ(-q.angle).multiply(tmp.makeTranslation(-q.X,-q.Y,0));
  }
  function pin(k,X,Y,lift,scale){
    const xx=x+cos(theta)*X-sin(theta)*Y,yy=y+sin(theta)*X+cos(theta)*Y;
    if(k===8){foot.x=xx;foot.y=yy;sole.x=lift}
    else{foot.z=xx;foot.w=yy;sole.y=lift}
    sole.z=scale;sole.w=theta;
  }
  // Sagittal two-link solve with a short flex blend around the knee.
  // Both ends are pinned. No frame-rate-dependent integration.
  function leg(j,f,hx,hz,ax,az,boot,top,bottom,offset=0,length=(top-bottom)*.51){
    const dx=ax-hx,dz=az-hz,d=Math.max(.01,hypot(dx,dz));
    const bend=length*length-.25*d*d;
    // Soft extension at toe-off. A straight leg never reverses its knee.
    const half=sqrt(.00025+.5*(bend+hypot(bend,.00049)))*f/d;
    const kx=.5*(hx+ax)-half*dz,kz=.5*(hz+az)+half*dx;
    const mid=.5*(top+bottom);
    function span(i,bx,bz,cx,cz,z0){
      const beta=atan2(bx-cx,bz-cz);
      const m=joints[i].makeRotationY(beta);
      const e=m.elements,r=hypot(bx-cx,bz-cz)/(top-mid);
      e[8]*=r;e[10]*=r;
      m.setPosition(bx-e[0]*offset-e[8]*z0,0,bz-e[2]*offset-e[10]*z0);
    }
    span(j,hx,hz,kx,kz,top);
    span(j+1,kx,kz,ax,az,mid);
    joints[j+2].makeRotationY(boot).setPosition(ax,0,az)
       .multiply(tmp.makeTranslation(-offset,0,-bottom));
    return kx;
  }
  // Route distance is the master clock. Boot prints are absolute marks on
  // the lane. The pedestrian follows them even during a reverse timeline seek.
  const routes={
    rain:{start:22,end:-27,entry:3.48,step:.582,interval:.516,fade:6.8,
      lane:x=>-2.78+.092*sin(.31*x+.51)-.34*smooth(-x,7,22)-.39*smooth(x,12,21)},
    port:{start:24.4,end:-24.05,entry:3.63,step:.556,interval:.583,fade:5.6,
      lane:x=>-1.94+.11*sin(.353*x+.224)+.89*smooth(-x,8.4,16.3)-.48*smooth(x,6,19)},
    // The footpath skirts the outside of the rope and moss outcrop.
    trail:{start:-23,end:32,entry:10.93,step:.597,interval:.536,fade:7.2,lane:trailY}
  };
  const spacing=.125;
  function measure(route){
    const {start,end,lane,entry}=route;
    const count=Math.ceil(Math.abs(end-start)/spacing),dx=(end-start)/count;
    const lengths=new Float64Array(count+1);
    for(let k=0;k<count;k++){
      const a=start+k*dx;
      lengths[k+1]=lengths[k]+hypot(dx,lane(a+dx)-lane(a));
    }
    const row=(entry-start)/dx,j=Math.floor(row);
    route.entryM=lengths[j]+(row-j)*(lengths[j+1]-lengths[j]);
    route.total=lengths[count];route.lengths=lengths;
    route.ordinate=d=>{
      let a=0,b=count;
      while(b-a>1){const j=(a+b)>>1;if(lengths[j]>d)b=j;else a=j}
      return start+dx*(a+(d-lengths[a])/(lengths[a+1]-lengths[a]));
    };
    route.direction=X=>atan2(lane(X+.075)-lane(X-.075),.15);
  }
  // Same real path speed for all takes. Widen or shorten the step when the
  // cadence changes so the weight-bearing heel stays at a world-space mark.
  const walkKey=Number(new URLSearchParams(location.search).get('walkStudy'));
  const walkStudy=()=>[1,2,3].includes(walkKey)?walkKey:2;
  // steps/min in the rain, carrying a case, walking the trail; stance duty,
  // contact pitch, push-off pitch, maximum heel rise angle, swing clearance,
  // arm amplitude and displacement of the hips. G2 follows the medians of
  // six speed-matched WBDS trials, adapted to each character's boots.
  const gaitTakes=[
    [105,96,105,.602,16,41,53,.060,1.04,.032],
    [110,99,111,.600,19.2,44,59,.070,.91,.028],
    [119,105,117,.614,13.6,38.5,52,.054,.78,.022]
  ];
  // Monotone cubic through sparse critical poses, with a continuous derivative
  // across contact. Coefficients are built once, never per bone or each frame.
  function gaitCurve(keys){
    const slopes=keys.map(([x,y],i)=>{
      if(i===0||i===keys.length-1)return 0;
      const left=keys[i-1],right=keys[i+1];
      const a=(y-left[1])/(x-left[0]),b=(right[1]-y)/(right[0]-x);
      return a*b>0?2*a*b/(a+b):0;
    });
    return t=>{
      let i=0;
      while(i+2<keys.length&&t>keys[i+1][0])i++;
      const a=keys[i],b=keys[i+1],h=b[0]-a[0],v=(t-a[0])/h,w=1-v;
      return a[1]+(b[1]-a[1])*v*v*(3-2*v)+v*w*h*(w*slopes[i]-v*slopes[i+1]);
    };
  }
  const ball=.056+.14*.38268343236508984;
  for(const [kind,line] of Object.entries(routes)){
    const quay=kind==='port',trail=kind==='trail';
    line.takes=gaitTakes.map(([wet,caseHz,hike,duty,landing,off,peak,clear,arms,hips],i)=>{
      const cadence=quay?caseHz:trail?hike:wet;
      const step=line.step/line.interval*(60/cadence);
      const stance=duty+(quay?.01:0),flat=i===2?.102:.122;
      const heel=landing*(quay?.90:trail?.98:1),kick=off*(quay?.93:1),top=peak*(quay?.96:1);
      // Heel maximum occurs just BEFORE contact, then weight progresses
      // from heel to whole sole, then around the ball to the tip.
      const pitch=gaitCurve([[-.030,-heel*1.085],[.000,-heel*.942],[.065,-heel*.19],[flat,0],
         [.294,0],[.39,2.1],[.467,kick*.17],[.510,kick*.33],[.552,kick*.554],
         [stance,kick],[stance+.065,top],[.743,top*.814],[.802,top*.487],
         [.859,top*.178],[.904,-heel*.264],[.970,-heel*1.085]]);
      return {step,interval:60/cadence,stance,pitch,arms,hips,clear:clear*(quay?.798:trail?1.02:1)};
    });
  }
  const print=[{},{}];
  function footstep(q,line,j,distance,n,take){
    const {step,stance,pitch,clear}=take,{size,f,span,ankle}=q;
    const phase=(n-j)*.5-Math.floor((n-j)*.5);
    const side=j?1:-1,out=print[j];
    const flight=Math.max(0,(phase-stance)/(1-stance));
    const rise=sin(Math.PI*flight)**2;
    // Start the forward swing behind the knee. Slow the heel relative to
    // the lane before landing, instead of snapping the whole foot down.
    const swing=flight-(.044-.95*(stance-.60))*rise;
    const transfer=swing*swing*(3-2*swing);
    const roll=pitch(phase>.970?phase-1:phase)*Math.PI/180;
    const toeAngle=roll*(1-(.69-.69*smooth(flight,.18,.58))*smooth(roll,-.01,.17));
    const at=distance+step*(.508-2*phase+2*transfer);
    const X=line.ordinate(at),a=line.direction(X);
    const lateral=side*(span*.84+.014*rise);
    const px=X-lateral*sin(a),py=line.lane(X)+lateral*cos(a);
    const yaw=a-theta+f*side*.061;
    const heel=roll<0,axis=heel?-.084:ball;
    const sr=sin(roll),cr=cos(roll),st=sin(toeAngle),ct=cos(toeAngle);
    // The actual bottom ring is a 16-gon. Each fixed vertex becomes the
    // centre of rotation as the curved forefoot takes over the load.
    const b1=.056+.14*Math.SQRT1_2-ball,h1=.012*(Math.SQRT1_2-.47);
    const b2=.196-ball-b1,h2=.00636-h1;
    const inner=b1*st-h1*ct,outer=b2*st-h2*ct;
    const liftTip=Math.max(0,inner)+Math.max(0,outer);
    const base=axis*sr+liftTip;
    const tipRoll=(inner>0?hypot(b1,h1)-b1*ct-h1*st:0)+(outer>0?hypot(b2,h2)-b2*ct-h2*st:0);
    const dx=f*(size*(axis*(1-cr)+tipRoll)+ankle*sr);
    out.ax=(px-x)*cos(theta)+(py-y)*sin(theta)+dx*cos(yaw);
    out.ay=(py-y)*cos(theta)-(px-x)*sin(theta)+dx*sin(yaw);
    // In the air a smoothly rounded support envelope avoids switching the
    // clearance constraint from the toe to the heel in a single frame.
    const soften=smooth(flight,.41,.62)*(1-smooth(flight,.68,1));
    const heelZ=-.084*sr,tipZ=ball*sr+liftTip;
    const rounded=.5*(heelZ+tipZ+hypot(heelZ-tipZ,.05));
    const free=1-flight;
    const lift=clear*58*flight*flight*free**6+soften*(rounded-base);
    out.az=ankle*cr+(base+lift)*size;
    out.yaw=yaw;out.roll=f*roll;out.flex=f*(toeAngle-roll);
    const centre=f*size*(.045+.103*sr);
    pin(j?11:8,out.ax+(centre-f*ankle*sr)*cos(yaw),
         out.ay+(centre-f*ankle*sr)*sin(yaw),size*(lift+.075*Math.abs(sr)),size);
  }
  function bone(index,hx,hy,hz,bx,by,bz,z0,y0,L){
    // Map a vertical bind bone to its actual hip/knee/ankle endpoints.
    const m=joints[index],dx=hx-bx,dy=hy-by,dz=hz-bz;
    const along=hypot(dx,dz),d=hypot(along,dy);
    m.makeRotationFromEuler(euler.set(atan2(-dy,along),atan2(dx,dz),0,'YXZ'));
    const e=m.elements;
    e[8]=dx/L;e[9]=dy/L;e[10]=dz/L;
    m.setPosition(hx-e[4]*y0-e[8]*z0,hy-e[5]*y0-e[9]*z0,hz-e[6]*y0-e[10]*z0);
  }
  function strideLeg(q,j){
    const p=print[j],{f,span,top,ankle}=q;
    const {hx,hy,hz,ax,ay,az,roll,yaw}=p;
    const b=j?11:8,oy=(j?1:-1)*span,half=(top-ankle)*.5;
    const dx=ax-hx,dy=ay-hy,dz=az-hz,d=hypot(dx,dy,dz);
    // Project the slightly turned-out knee pole onto the bend plane.
    const kx=f,ky=(j?1:-1)*.093;
    const proj=(kx*dx+ky*dy)/(d*d);
    const nx=kx-dx*proj,ny=ky-dy*proj,nz=-dz*proj;
    const r=sqrt(Math.max(.000025,half*half-d*d*.25))/hypot(nx,ny,nz);
    const X=hx+.5*dx+r*nx,Y=hy+.5*dy+r*ny,Z=hz+.5*dz+r*nz;
    bone(b,hx,hy,hz,X,Y,Z,top,oy,half);
    bone(b+1,X,Y,Z,ax,ay,az,top-half,oy,half);
    joints[b+2].makeRotationFromEuler(euler.set(0,roll,yaw,'ZYX')).setPosition(ax,ay,az)
       .multiply(tmp.makeTranslation(0,-oy,-ankle));
    // Toe box has its own pivot under the metatarsals. Both passes and
    // the character shadow use the same pair of extra matrices.
    const hinge=f*ball*q.size;
    joints[18+j].copy(joints[b+2])
       .multiply(tmp.makeTranslation(hinge,0,0)).multiply(tmp.makeRotationY(p.flex))
       .multiply(tmp.makeTranslation(-hinge,0,0));
    p.knee=X;
  }
  function walk(q,t){
    const {f,top,span,ankle,kind}=q,rain=kind==='rain',quay=kind==='port';
    const line=routes[kind];
    if(!line.lengths)measure(line);
    const study=walkStudy(),take=line.takes[study-1];
    // Smooth cadence changes never stop the walker. Wrap during a short
    // visibility gap at the far ends, not in sight of the parked car.
    const steps=t/take.interval+(.067*sin(.797*t)+.026*sin(t*1.56))*line.step/take.step;
    const distance=(line.entryM+steps*take.step)%line.total;
    const fade=Math.min(distance,line.total-distance);
    level=smooth(fade,.56,line.fade);
    const X=line.ordinate(distance);
    bind(q,X,line.lane(X),line.direction(X));
    const n=steps+(rain?.36:quay?.18:.74);
    const beat=Math.PI*(n%2),weight=sin(beat-.185);
    const ripple=sin(2*beat-.401);
    const air=sin(1.49*t+.22)+.39*sin(2.17*t+.615);
    const gust=sin(1.27*t-.11)+.46*sin(2.68*t+.336);
    const glance=.82*smooth(sin(.65*t-1.12),.29,.95)+.14*sin(.911*t+.17);
    const grade=stops[stop].grade||0;
    const hipTwist=f*(quay?.087:.09)*cos(beat+.109);
    const lean=(quay?.031:.022)*weight;
    const roll=-(quay?.036:.030)*sin(beat+.18);
    const swing=cos(beat-.19)+.021*sin(3*beat-.61);
    const armDrive=take.arms*(.977+.049*air+.031*sin(beat));
    const limb=top-ankle;
    // A single smooth pelvic curve sinks after heel contact and floats
    // over mid-stance. Bound both leg reaches with a soft minimum.
    const loadShift=.5+.5*cos(2*beat-.726);
    let bodyZ=(quay?.0105:rain?.0013:.0046)-take.hips*loadShift-.0035*smooth(sin(2*beat-.04),.382,.965);
    pace=n;travel=distance;
    for(let j=0;j<2;j++){
      footstep(q,line,j,distance,n,take);
      const p=print[j],side=(j?1:-1)*span;
      p.hx=-side*sin(hipTwist);
      p.hy=side*cos(hipTwist)*cos(roll)-lean;
      p.hz=top+side*sin(roll);
      const load=.00054;
      const cap=p.az+sqrt(Math.max(.001,(limb-load)**2-(p.ax-p.hx)**2-(p.ay-p.hy)**2))-p.hz;
      // Round the transition between the two supports at heel contact.
      bodyZ=.5*(cap+bodyZ-hypot(cap-bodyZ,.0058));
    }
    for(let j=0;j<2;j++){print[j].hz+=bodyZ;strideLeg(q,j)}
    // The shoulder leads the opposite leg. Keep the support side loaded,
    // the neck stabilised and the spine closer to vertical on the hill.
    const twist=-f*(quay?.081:rain?.071:.109)*cos(beat-.16);
    const bow=grade*.78+f*((rain?.079:quay?.065:.118)+.011*air-.012*ripple);
    const sway=(quay?.032:.026)*sin(beat-.35)+(quay?.027:rain?-.009:0);
    pivot(0,0,0,top,sway,bow,twist-.034*f*glance);
    joints[0].elements[13]-=lean;
    joints[0].elements[14]+=bodyZ+.0028*air;
    pivot(6,0,0,top,roll,grade*.29,hipTwist);
    joints[6].elements[13]-=lean;
    joints[6].elements[14]+=bodyZ;
    joints[7].copy(joints[0]);
    const tilt=.041*sin(1.047*t+.6)-.072*glance+.019*sin(2*beat-.34);
    // A small look across to the other side of the car, without pausing.
    pivot(1,rain?-.04:quay?-.052:.03,0,rain?1.469:quay?1.405:1.39,
      -.73*sway-.016*gust,f*tilt,(quay?.265:rain?-.273:.29)*glance+.048*sin(.815*t)-.56*twist,0);
    const loose=armDrive*swing,lag=cos(beat-.614)*armDrive,follow=cos(beat-.946);
    if(rain){
       // Right sleeve, elbow and glove. The other hand holds the shaft.
       pivot(2,-.018,-.181,1.364,-.015+.013*gust,-.283*loose+.026*air,-.036*lag,0);
       pivot(3,.012,-.245,1.112,-.01,.074-.097*lag+.026*ripple,.025*air,2);
       pivot(16,-.055,-.274,.842,0,-.052+.071*follow,.047*gust,3);
       pivot(14,-.021,.185,1.357,.009*air,.061*swing-.015*gust,.009*gust,0);
       pivot(15,-.059,.223,1.079,.022*gust,-.047*lag+.036*air,.018*air,14);
       pivot(17,-.225,.099,1.234,0,-.018*air,0,15);
       pivot(4,-.228,.104,1.249,.044*gust-sway,.026*sin(1.682*t-.573)-.031*glance+.012*lag,.027*air,17);
       pivot(5,.11,-.17,1.052,.029*gust,.13*follow+.035*air,.026*gust,0);
       const front=Math.min(-.207,print[0].knee-.117,print[1].knee-.117);
       const rear=Math.max(.205,print[0].knee+.114,print[1].knee+.114);
       const breadth=(rear-front)/.38;
       joints[6].makeScale(breadth,1+.015*gust,1);
       joints[6].setPosition(.5*(rear+front)-.009*breadth+.009*gust,
           -.81*lean+.009*air-.012*lag,bodyZ+.009*(breadth-1)+.005*air);
    }else if(quay){
       // Unladen arm. Undo the backward angle in the scanned sleeve first.
       pivot(2,.063,.179,1.345,.028+.018*air,.23+.305*loose+.025*gust,-.057*lag,0);
       pivot(3,.188,.263,1.082,.007+.019*gust,.421+.123*lag-.029*ripple,.029*air,2);
       pivot(16,.246,.301,.884,-.041*air,-.142-.067*follow,.068*gust,3);
       // The loaded arm hangs below the shoulder. Dampen the lift and
       // counter-rotate the case about the bail through the palm.
       const pull=-.081*loose+.014*gust;
       pivot(14,.005,-.175,1.335,-.093+.011*air,pull-.045,.032*lag,0);
       pivot(15,-.002,-.249,1.075,.032,-.226-.047*lag+.02*sin(t*1.7),-.019*gust,14);
       pivot(17,-.126,-.318,.855,.014*gust,.025*follow,-.027*air,15);
       pivot(4,-.15214,-.31941,.78622,.052-sway+.015*gust,.236-bow-pull+.087*follow+.018*air,-.51*twist,17);
    }else{
       for(const sign of [1,-1]){
         const base=sign>0?2:14,wrist=sign>0?16:17;
         pivot(base,.004,sign*.198,1.401,.022*sign,
           .111+.161*sign-sign*.267*loose+.021*air,.041*lag,0);
         pivot(base+1,.005,sign*.213,1.155,.021*sign*gust,-.17-.086*sign*lag-.024*ripple,.024*air,base);
         pivot(wrist,.076+sign*.109,sign*.277,.836,.012*air,.042*sign*follow,.087*gust,base+1);
       }
       pivot(5,-.136,0,1.36,.029*gust,.051*sin(2*beat-.84)+.022*air,.019*lag,0);
    }
  }
  // Real distance along the graded lane, tabulated once. The wheel radius,
  // crank cadence and knee targets use that same distance.
  let path,passing,previousX=-Infinity;
  function ride(q,t){
    const ordinate=z=>-.016*z*z/(1+.065*Math.abs(z))-2.242;
    const ds=.25;
    if(!path){
      path=[0];
      for(let a=-68;a<79;a+=ds)
        path.push(path.at(-1)+hypot(ds,ordinate(a+ds)-ordinate(a)));
    }
    const cycle=path.at(-1);
    const metres=(path[339]+t*3.49+.128*sin(1.93*t))%cycle;
    let a=0,b=path.length-1;
    while(b-a>1){const k=(a+b)>>1;if(path[k]>metres)b=k;else a=k}
    const distance=-68+(a+(metres-path[a])/(path[b]-path[a]))*ds;
    // A low, stationary viewpoint can lie *in* the cycling lane. Plan the
    // pass once, several metres ahead, and stay on that line even if the
    // user then orbits. No steering towards a constantly moving camera.
    const eyeX=cam.position.x+u.distanceM.value,lead=eyeX-distance;
    const cut=Math.abs(previousX-distance)>3.2;
    if(cut)passing=null;
    previousX=distance;
    if(!passing&&!transit&&!journey&&cam.position.z<2.52&&
       ((lead>7.02&&lead<9.78)||(cut&&Math.abs(lead)<7.02))){
       const gap=cam.position.y-ordinate(eyeX);
       const easing=1-smooth(cam.position.z,1.74,2.52);
       if(Math.abs(gap)<1.06){
         // Favour the inside of the road. Allow a small move towards the
         // shoulder only if the observer is already well inside the bend.
         const amount=(gap<.423?Math.min(1.226,gap+1.06):Math.max(-.381,gap-1.06))*easing;
         const bend=z=>ordinate(z)+Math.min(amount,.386+.84*smooth(Math.abs(z),2.12,5.32))*
             (1.-smooth(Math.abs(z-eyeX),1.22,7.02));
         const extra=[0];
         for(let i=1;i<path.length;i++){
            const z=-68+i*ds;
            extra.push(extra[i-1]+hypot(ds,bend(z)-bend(z-ds))-(path[i]-path[i-1]));
         }
         passing={bend,extra};
       }
    }
    const lane=passing?.bend||ordinate,r=(distance+68)/ds-a;
    const travelled=metres+(passing?passing.extra[a]*(1-r)+passing.extra[b]*r:0);
    const dir=atan2(lane(distance+.05)-lane(distance-.05),.1);
    bind(q,distance,lane(distance),dir);
    const unit=.00461,cx=-20*unit,cz=60*unit,R=76.23*unit;
    level=smooth(Math.min(metres,cycle-metres),.5,16.);
    const rotation=travelled/R,spin=rotation*(21/34);
    travel=travelled;pace=spin;
    joints[0].identity();
    pivot(2,.26,0,1.,.032*sin(spin+.55),.023*sin(2*spin-.53),.014*sin(spin));
    pivot(1,.042,0,1.43,.022*sin(spin-.13),.047*sin(t*1.196),.146*sin(.96*t)*sin(.445*t),2);
    pivot(4,-114*unit,0,76*unit,0,rotation,0);
    pivot(5,113*unit,0,76*unit,0,rotation,0);
    for(let i=0;i<2;i++){
      const angle=spin+i*Math.PI,ankle=.191*sin(angle-.96);
      const ax=cx-35*unit*sin(angle),az=cz-35*unit*cos(angle);
      const hx=-49*unit,hz=206*unit,B=27*unit;
      pivot(6+i,cx,0,cz,0,angle,0);
      // Rotate the foot around its ball, so the shoe stays on the pedal.
      const dx=-29*unit,dz=14*unit;
      leg(i?11:8,1,hx,hz,ax+dx*cos(ankle)+dz*sin(ankle),az-dx*sin(ankle)+dz*cos(ankle),
         ankle,hz,B,hx,.418);
    }
    pin(8,-114*unit,0,0,.66);pin(11,113*unit,0,0,.66);
  }
  function pose(){
    const mesh=bankMesh?.visible?bankMesh.geometry:null;
    const q=mesh?.userData.cast;
    area.w=0;
    if(!q){actor=null;showFade(mesh,0);return}
    const switching=q!==actor;
    actor=q;
    // Sample every displayed frame. Throttle the wake-up, never the pose
    // inside it, so a 24 Hz cap cannot hold one foot for alternate frames.
    let tick=(reduced.matches?(q.kind==='bike'?(reviewMode?38.125:2.04):3.32):actionTime());
    if(switching||tick!==phase){
      // Each rig uses a different subset of the palette. An unbound slot
      // must not accumulate the previous actor's world transform on seek.
      for(const m of joints)m.identity();
      level=1;
      if(q.kind==='bike')ride(q,tick);else walk(q,tick);
      phase=tick;
      for(const m of joints)m.premultiply(root).multiply(undo);
    }
    clock=tick;
    let visible=level;
    if(q.kind==='bike'){
      // Last resort for a user zoom or a fast orbit *through* the rider.
      // Include handlebars and panniers, using the same mask in both views.
      const dx=cam.position.x+u.distanceM.value-x,dy=cam.position.y-y;
      const along=Math.abs(dx*cos(theta)+dy*sin(theta));
      const across=Math.abs(dy*cos(theta)-dx*sin(theta));
      const range=hypot(Math.max(0,along-.85),across,Math.max(0,cam.position.z-1.61));
      visible*=smooth(range,.326,.604);
    }else{
      // The free orbit can be brought directly onto a path. Suppress the
      // whole silhouette (including the umbrella) only inside the lens.
      const dx=cam.position.x+u.distanceM.value-x,dy=cam.position.y-y;
      const rain=q.kind==='rain';
      const dist=hypot(dx,dy,Math.max(0,cam.position.z-1.71));
      const canopy=rain?hypot(dx+.22,dy-.09,1.82-cam.position.z):Infinity;
      visible*=smooth(Math.min(dist,canopy-.247),.37,.8);
    }
    // Match the Float32 branch in the verge at the two endpoints.
    visible=Math.fround(visible);
    area.set(x-u.distanceM.value,y,1,visible);
    showFade(mesh,visible);
  }
  let lastTime=-1,shadowX=0,shadowY=0,shadowZ=0,shadowModel;
  function shadow(){
    if(!actor||area.w<.001)return;
    const mesh=bankMesh.geometry;
    const sun=u.sun.value;
    const reach=2.21/Math.max(.032,sun.z)+3.28;
    area.z=reach;
    if(!output){
       output=new T.WebGLRenderTarget(low?64:96,low?144:256,{
         depthBuffer:false,stencilBuffer:false,generateMipmaps:true,
         minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
       u.stepShadow.value=output.texture;
       output.texture.name='Footfall';
       eye=new T.Camera();
       lens=new T.ShaderMaterial({
         uniforms:{castBone:u.castBone,sun:u.sun,stepArea:u.stepArea,distanceM:u.distanceM},
         side:T.DoubleSide,depthTest:false,depthWrite:false,
         vertexShader:`
           attribute vec2 living;
           uniform vec3 sun;
           uniform vec4 stepArea;
           uniform float distanceM;
           uniform mat4 castBone[20];
mat4 poseOf(float tag){
  float address=-tag-1.;
  int i=int(address);
  float t=fract(address);
  mat4 m=castBone[i];
  if(t>.0001)m=m*(1.-t)+castBone[i+1]*t;
  return m;
}

           void main(){
             vec3 p=(poseOf(living.y)*vec4(position,1.)).xyz;
             vec2 pt=p.xy-vec2(distanceM,0.)-stepArea.xy-sun.xy*((p.z+.008)/sun.z);
             vec2 l=normalize(sun.xy);
             gl_Position=vec4(dot(pt,vec2(l.y,-l.x))/1.6,(1.6-dot(pt,l))*2./stepArea.z-1.,0.,1.);
           }`,
         fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
       });
       projector=new T.Scene();
       shade=new T.Mesh(mesh,lens);shade.frustumCulled=false;projector.add(shade);
    }
    if(mesh===shadowModel&&clock===lastTime&&sun.x===shadowX&&sun.y===shadowY&&sun.z===shadowZ)return;
    shadowModel=mesh;lastTime=clock;
    shadowX=sun.x;shadowY=sun.y;shadowZ=sun.z;
    const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    const first=mesh.drawRange.start,n=mesh.drawRange.count;
    renderer.getClearColor(clear);
    try{
      // Cache the large static map. Rasterise just the active actor into a
      // tight sun-aligned map. The same index and position buffers are used.
      shade.geometry=mesh;
      mesh.setDrawRange(actor.start,actor.count);
      renderer.setRenderTarget(output);renderer.setClearColor(0,0);renderer.clear();
      renderer.render(projector,eye);
    }finally{
      mesh.setDrawRange(first,n);
      renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha);
    }
  }
  const clear=new T.Color();
  const centre=new T.Vector3();
  function delay(now){
    const idle=low?52:32;
    if(!actor||area.w<.012||paused||transit||actor.kind==='bike')return idle;
    centre.set(area.x,area.y,.89);
    const near=centre.distanceTo(cam.position);
    if(near>(low?22:30))return idle;
    centre.project(cam);
    if(centre.z>1||centre.z<-1||Math.abs(centre.x)>1.14||Math.abs(centre.y)>1.29)return idle;
    // Budget from the beginning of this frame, with headroom for the
    // following display refresh. Keep the lower idle rate off screen.
    return Math.max(2,(low?43:25)-Math.max(0,performance.now()-now));
  }
  return {advance,pose,shadow,get phase(){return clock},delay,get frozen(){return paused},
    get gait(){return pace},get subject(){return actor?.kind},
    get bearing(){return theta+(actor?.f<0?Math.PI:0)},pauseCast,replay};
})();

// Reykjavík owns the yellow umbrella. No rain geometry or framebuffer is
// created on the original lagoon. All other stops retain their dry finish.
const shower=(()=>{
  const weather=new T.Vector4(0,0,+!low,0),hood=new T.Vector3();
  u.cityShower={value:weather};
  u.canopy={value:hood};
  u.wetWindow={value:new T.Vector2(1,1)};
  // Do not reallocate a framebuffer on each reversible timeline cut.
  // The street scatters reflections more than the harbour or the ice.
  // Reduce only its mirrored viewport. Keep MSAA on the original buffer.
  function pavement(buf){
    const scale=!low&&buf===target&&[1,3,7].includes(stop)?.76:1;
    const width=Math.ceil(buf.width*scale),height=Math.ceil(buf.height*scale);
    buf.viewport.set(0,0,width,height);
    buf.scissor.set(0,0,width,height);
    buf.scissorTest=scale!==1;
    u.wetWindow.value.set(width/buf.width,height/buf.height);
  }
  let showerMesh,lens,source,postCamera,postMaterial;
  const wet=()=>stops[stop].id==='city';
  function field(){
    const count=low?[28*28,1620,225]:[30*30+36*36,4180,582];
    const n=count[0]+count[1]+count[2];
    const seed=new Float32Array(n*4),tag=new Float32Array(n*2);
    let s=44421;
    const random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
    for(let k=0;k<n;k++){
      seed[4*k]=random();seed[4*k+1]=random();seed[4*k+2]=random();seed[4*k+3]=random();
      if(k<count[0]){
        // A fixed index in a world cell. The road shader and the rain
        // draw recover the same impact point and phase for this cell.
        const fine=!low&&k>=900,side=low?28:fine?36:30,id=fine?k-900:k;
        seed[4*k]=id%side-side/2;
        seed[4*k+1]=Math.floor(id/side)-side/2;
        seed[4*k+2]=side;
        seed[4*k+3]=+fine;
      }
      tag[2*k]=k<count[0]?0:k<count[0]+count[1]?1:2;tag[2*k+1]=random();
    }
    const geometry=new T.InstancedBufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
    geometry.setIndex([0,1,2,0,2,3]);geometry.instanceCount=n;
    geometry.setAttribute('drop',new T.InstancedBufferAttribute(seed,4));
    geometry.setAttribute('kindSeed',new T.InstancedBufferAttribute(tag,2));
    const mat=new T.ShaderMaterial({
       transparent:true,depthWrite:false,depthTest:true,forceSinglePass:true,side:T.DoubleSide,
       uniforms:{cityShower:u.cityShower,canopy:u.canopy,stepArea:u.stepArea,pixels:u.pixels,period:u.period,distanceM:u.distanceM,shelter:lighting.rainShelter},
       vertexShader:"// One instanced draw. Rainfall is wrapped in horizontal world cells so that\n// the wind keeps its direction relative to the street during an orbit.\nattribute vec4 drop;\nattribute vec2 kindSeed;\nuniform vec4 cityShower,stepArea;\nuniform vec3 canopy;\nuniform vec4 period;\nuniform vec2 pixels;\nuniform sampler2D shelter;\nuniform float distanceM;\nvarying vec4 tint;\nvarying vec2 coord;\n// Identical impact sequence in the rain vertex shader and pavement shader.\nvec3 showerHash(vec2 v){\n    vec3 p=fract(v.xyx*vec3(.11369,.13787,.10913));\n    p+=dot(p,p.yzx+19.19);\n    return fract((p.xxy+p.yzz)*p.zyx);\n}\n\nvoid main(){\n    gl_Position=vec4(2.,2.,2.,1.);\n    coord=position.xy;\n    tint=vec4(0.);\n    float t=cityShower.y;\n    bool nearBand=kindSeed.x<.5,body=kindSeed.x>1.5;\n    float windowSize=nearBand?13.6:36.;\n    vec2 eye=cameraPosition.xy+vec2(distanceM,0.);\n    vec4 key=drop;\n    float direction=kindSeed.y;\n    vec2 anchor=windowSize*(drop.xy-.5);\n    vec2 st=body?(drop.xy-.5)*vec2(4.66,1.83):\n            anchor+windowSize*floor((eye-anchor)/windowSize+.5)-vec2(distanceM,0.);\n    if(nearBand){\n      bool fine=drop.w>.5;\n      float grid=fine?3.43:2.17;\n      windowSize=drop.z/grid;\n      mat2 rot=mat2(.832,-.554,.554,.832);\n      vec2 cell=floor((fine?eye:eye*rot)*grid)+drop.xy;\n      vec3 rv=showerHash(cell+(fine?33.73:17.));\n      vec2 hit=(cell+.5+(rv.yz-.5)*.507)/grid;\n      st=(fine?hit:hit*transpose(rot)/dot(rot[0],rot[0]))-vec2(distanceM,0.);\n      key=vec4(rv,fract(rv.y*73.21+rv.z*43.61));\n      direction=fract(rv.z*17.3+rv.x*119.);\n    }\n    float dist=distance(st,cameraPosition.xy);\n    float show=body?1.-smoothstep(8.,17.,dist):1.-smoothstep(.38,.5,dist/windowSize);\n    if(!nearBand&&!body)show*=smoothstep(1.1,4.2,dist);\n    if(show<.006)return;\n    float height=-.005;\n    if(abs(st.x)<2.5&&abs(st.y)<1.25){\n      float hit=textureLod(shelter,.5+st*vec2(.2,.4),0.).r*1.5;\n      if(hit>.1)height=hit+.003;\n      if(body&&(hit<.565||abs(st.y)>.819))return;\n    }\n    vec2 offset=st-canopy.xy;\n    if(dot(offset,offset)<.311&&key.z<stepArea.w)height=canopy.z-.628*dot(offset,offset);\n    float ceiling=nearBand?6.1:11.83;\n    float speed=5.8+2.747*key.w;\n    float frequency=body?1.72+.53*kindSeed.y:speed/ceiling;\n    if(nearBand)frequency=(.63+.69*key.x)*(drop.w>.5?1.22:1.);\n    float age=fract((nearBand?2.*key.y:0.)+key.z+t*frequency);\n    if(nearBand)ceiling=min(9.2,speed/frequency);\n    float fall=(1.-age)*ceiling;\n    float wind=.117+.056*sin(.98*t-.47*key.x)+.051*direction;\n    vec2 slant=vec2(wind,-.092+.039*sin(.62*t));\n    float power=.341+.659*direction*direction;\n    float width=.48+.36*power;\n    vec3 a,b;\n    float opacity;\n    float life=age/frequency;\n    if(body||life<.139){\n       // A low ballistic rebound where the rain hits the car, umbrella\n       // or asphalt. Hide the rest of its short cycle below the surface.\n       float flight=.057+.082*key.w;\n       float q=life/flight;\n       if(q>=1.)return;\n       float bearing=6.2831853*direction;\n       vec2 splash=vec2(cos(bearing),sin(bearing))*(.015+.038*key.w);\n       float k=4.905*flight*flight;\n       a=vec3(st+splash*q,height+.002+k*q*(1.-q));\n       float q2=max(0.,q-.173);\n       b=vec3(st+splash*q2,height+.004+k*q2*(1.-q2));\n       width=.64+.78*power;\n       opacity=(.2+.55*power)*(1.-smoothstep(.19,1.,q));\n       if(!body&&height<.05)opacity*=nearBand?.94:.63;\n    }else{\n       // Variable exposure length, shallow depth of field and light from\n       // the amber windows, rather than uniformly bright white stripes.\n       float len=(.053+.194*power)*(.78+.31*key.w);\n       a=vec3(st+slant*fall,fall+height);\n       b=a+vec3(slant,1.)*len;\n       opacity=(.078+.225*power)*smoothstep(.03,.27,fall);\n       opacity*=1.-smoothstep(ceiling-1.5,ceiling-1.,fall);\n    }\n    vec4 start=projectionMatrix*viewMatrix*vec4(a,1.);\n    vec4 end=projectionMatrix*viewMatrix*vec4(b,1.);\n    if(min(start.w,end.w)<.23||abs(start.x)>1.14*start.w||abs(start.y)>1.5*start.w)return;\n    vec2 pixelsDiff=(end.xy/end.w-start.xy/start.w)*pixels;\n    float size=length(pixelsDiff);\n    vec2 along=size>.0001?pixelsDiff/size:vec2(.0,1.);\n    float defocus=1.-smoothstep(.4,3.6,start.w);\n    width*=min(1.6,max(.87,pixels.y/832.))*(1.+2.51*defocus);\n    vec4 clip=mix(start,end,.5+.5*position.y);\n    vec2 shift=along*position.y*.70+vec2(along.y,-along.x)*position.x;\n    clip.xy+=shift*width*2.*clip.w/pixels;\n    gl_Position=clip;\n    float windowLight=smoothstep(.5,4.76,-st.y)*(.48+.52*period.z);\n    vec3 silver=mix(vec3(.753,.864,.977),vec3(1.,.82,.597),windowLight);\n    float intensity=.832+.168*key.y-.326*period.w;\n    float opacityScale=smoothstep(.37,1.47,start.w)*(.48+.52*(1.-defocus))*(1.-smoothstep(9.,21.,start.w));\n    tint=vec4(silver*intensity,opacityScale*show*opacity*cityShower.x);\n}\n",
       fragmentShader:'varying vec4 tint; varying vec2 coord; void main(){vec2 q=1.-coord*coord;gl_FragColor=vec4(tint.rgb,tint.a*q.x*q.y*(1.+.2*coord.y));}'
    });
    const r=new T.Mesh(geometry,mat);
    r.frustumCulled=false;r.name='Slope rain';r.renderOrder=127;r.visible=false;
    view.env.add(r);return r;
  }
  function openLens(){
    // Draw only the annulus. All UI is DOM, above this pass.
    const g=new T.BufferGeometry();
    const a=.457;
    g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0,-a,-a,0,a,-a,0,a,a,0,-a,a,0],3));
    g.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);
    lens=new T.Scene();postCamera=new T.Camera();
    postMaterial=new T.ShaderMaterial({
      uniforms:{plate:{value:null},pixels:u.pixels,cityShower:u.cityShower},
      depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 uvLens;void main(){uvLens=.5+.5*position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:"// A thin wet perimeter on the lens. No world-space material samples here.\n// The central field and the interface are never softened by condensation.\nvarying vec2 uvLens;\nuniform vec4 cityShower;\nuniform vec2 pixels;\nuniform sampler2D plate;\nvec3 lensSeed(vec2 p){\n    vec3 a=fract(p.xyx*vec3(.1077,.103,.0973));\n    a+=dot(a,a.yzx+33.11);\n    return fract((a.xxy+a.yzz)*a.zyx);\n}\nfloat hazeCloud(vec2 p){\n    vec2 b=floor(p),r=fract(p);\n    r=r*r*(3.-2.*r);\n    return mix(mix(lensSeed(b).x,lensSeed(b+vec2(1.,0.)).x,r.x),\n               mix(lensSeed(b+vec2(0.,1.)).x,lensSeed(b+vec2(1.,1.)).x,r.x),r.y);\n}\nvec4 lensBead(vec2 p,float density,float t,float weight,float offset){\n    vec2 g=p*density;\n    vec2 cell=floor(g);\n    vec3 key=lensSeed(cell+offset);\n    float clock=t*(.065+.124*key.y)+key.z*9.3;\n    float run=smoothstep(.41,.87,fract(clock));\n    float fall=run+floor(clock);\n    float slide=key.y>.71?1.:0.;\n    float live=smoothstep(.0,.056,fract(clock))*(1.-smoothstep(.847,1.,fract(clock)));\n    vec2 b=fract(g)-.5-(key.xy-.5)*vec2(.587,.362);\n    b.y+=(run-.52)*.377*slide;\n    b.x-=sin(fall*3.8)*.033*slide;\n    float radius=(.026+.14*pow(key.z,3.3))*weight;\n    float tail=slide*.15+slide*.37*sin(run*3.14159);\n    b.y*=1.-tail;\n    b.x+=radius*.122*sin((b.y/max(radius,.01))*3.+key.z*62.);\n    b.x*=1.+.127*smoothstep(-radius,radius,b.y);\n    float s=length(b);\n    float soft=.38*radius+.65*density/pixels.y;\n    float mask=(1.-smoothstep(max(.0,radius-soft),radius+soft,s));\n    mask*=mix(.71+.29*key.x,live,slide)*smoothstep(.22,.54,key.z+.117*key.x);\n    return vec4(b/max(radius,s),mask,radius/density);\n}\nvoid main(){\n   vec2 uv=uvLens,axis=uv-.5;\n   vec2 ar=vec2(pixels.x/pixels.y,1.);\n   vec2 p=axis*ar;\n   vec2 texel=1./pixels;\n   vec2 a=abs(axis);\n   float border=max(a.x,a.y);\n   float corner=smoothstep(.332,.673,length(axis));\n   float dew=smoothstep(.341,.501,border+.054*corner);\n   float t=cityShower.y;\n   float shoulder=smoothstep(.312,.472,border+.061*corner);\n   if(shoulder<.001)discard;\n   float vapor=hazeCloud(p*7.41+vec2(.049*t,.108*sin(t*.369)));\n   float tiny=hazeCloud(p*37.25+vec2(.057,.009*t));\n   float cloud=clamp(.17+.56*corner+.58*(vapor-.37)+.25*(tiny-.53),0.,1.);\n   float fog=(.19+.93*cloud)*dew*(.83+.17*cos(t*.73+uv.x*3.9+uv.y));\n   float field=shoulder*(.3+.7*dew);\n   vec4 d=lensBead(p+vec2(.026,-.037),10.1,t,.988,1.);\n   vec4 b=lensBead(p*mat2(.995,-.097,.097,.995)+vec2(.012,.091),26.7,t,1.04,23.8);\n   if(d.z<b.z*.87)d=b;\n   if(cityShower.z>.5){\n      vec4 pin=lensBead(p,54.6,t,.91,37.2);\n      if(d.z<pin.z*.58){d=pin;d.z*=.612;}\n   }\n   d.z*=field;\n   float depth=dot(d.xy,d.xy);\n   float core=1.-smoothstep(.64,1.07,depth);\n   vec2 n=vec2(d.x,d.y*.93);\n   vec2 v=uv-d.z*n*(.006+1.57*d.w)/ar;\n   vec2 radius=texel*(.58+min(1.8,pixels.y/726.)*(4.11*fog+1.4*d.z));\n   vec3 sharp=texture2D(plate,uv).rgb;\n   vec3 wet=texture2D(plate,v).rgb;\n   vec3 scatter=.25*(\n        texture2D(plate,v+radius*vec2(.831,.377)).rgb+\n        texture2D(plate,v+radius*vec2(-.72,.638)).rgb+\n        texture2D(plate,v+radius*vec2(.461,-.84)).rgb+\n        texture2D(plate,v+radius*vec2(-.661,-.597)).rgb);\n   vec3 milky=mix(wet,scatter,.78);\n   float light=dot(milky,vec3(.21,.72,.07));\n   float cover=clamp(fog*.928*(1.-.87*d.z),0.,.921);\n   vec3 c=mix(sharp,mix(milky,vec3(.69,.773,.851)*(.34+.66*light),.315+.121*corner),cover);\n   vec2 hit=n-vec2(-.264,.483);\n   float star=exp2(-14.*dot(hit,hit));\n   float lower=smoothstep(.18,.96,-n.y)*core;\n   vec3 bead=mix(wet,scatter,.479)*(.795+.11*core+.27*lower);\n   bead+=vec3(.86,.928,1.)*(.277*star+.104*lower+.051*depth)*(.44+.83*light);\n   c=mix(c,bead,.86*d.z);\n   gl_FragColor=vec4(mix(sharp,c,cityShower.x),1.);\n}\n"
    });
    const ring=new T.Mesh(g,postMaterial);
    ring.frustumCulled=false;ring.name='Reykjavik wet optics';lens.add(ring);
  }
  function set(studio,fade){
    const op=studio||!wet()?0:fade;
    const t=reduced.matches?1.71:time;
    const blend=transit?.story?.pulse||transit?.strength||0;
    weather.set(op,t,+!low,op*(1.-T.MathUtils.smoothstep(blend,.04,.69)));
    lighting.rainFrame(op,t);
    if(showerMesh)showerMesh.visible=false;
  }
  function shelter(){
    if(weather.x<=.001)return;
    const actor=bankMesh?.geometry?.userData.cast;
    if(actor?.kind==='rain'&&u.stepArea.value.w>.001){
      hood.set(actor.X-.212,actor.Y+.09,1.946).applyMatrix4(u.castBone.value[4]);
      hood.x-=u.distanceM.value;
    }else hood.set(-100,-100,2);
  }
  function air(){
    if(weather.x<=.001)return;
    showerMesh??=field();
    showerMesh.visible=true;
  }
  function finish(){
    if(showerMesh)showerMesh.visible=false;
    if(weather.w<=.002)return;
    if(!lens)openLens();
    if(!source||source.image.width!==pixels.x||source.image.height!==pixels.y){
       source?.dispose();
       source=new T.FramebufferTexture(pixels.x,pixels.y);
       source.name='Rain plate';source.minFilter=source.magFilter=T.LinearFilter;
       postMaterial.uniforms.plate.value=source;
    }
    const auto=renderer.autoClear,level=weather.x;
    weather.x=weather.w;
    try{
      renderer.state.activeTexture(renderer.getContext().TEXTURE0);
      renderer.copyFramebufferToTexture(source);
      renderer.autoClear=false;renderer.render(lens,postCamera);
    }finally{weather.x=level;renderer.autoClear=auto}
  }
  function release(){
    if(showerMesh)showerMesh.visible=false;
    if(source){source.dispose();source=null;postMaterial.uniforms.plate.value=null}
    set(true,0);
  }
  return {set,shelter,air,finish,release,pavement};
})();

// Local specular detail for clearcoat and glass. A colour + orthographic
// depth atlas reuses the same index ranges, geometry, light and joint pose.
// The camera looks OUT from the car. Nothing is cropped to the UI camera.
const localLight=(()=>{
  const select=new URLSearchParams(location.search).get('localReflections');
  const onlyActor=select==='cast',still=select==='set';
  let disabled=select==='off';
  // Available only via the local review link. Keep the actual launcher
  // uncluttered and never store the comparison flag in user preferences.
  const toggle=select==='review'?document.createElement('button'):null;
  const pause=toggle&&document.createElement('button'),again=toggle&&document.createElement('button');
  if(toggle){
    const group=document.createElement('div');
    group.id='return-kit';group.setAttribute('role','group');group.setAttribute('aria-label','近景反射对照');
    pause.id='return-pause';pause.type=again.type='button';again.id='return-repeat';
    pause.hidden=again.hidden=true;
    pause.title='暂停或继续人物动作，仍可绕车查看';
    again.title='在当前机位重播人物经过的动作';
    again.textContent='重播动作';
    pause.addEventListener('click',e=>{e.stopPropagation();company.pauseCast();invalidate()});
    again.addEventListener('click',e=>{e.stopPropagation();company.replay();invalidate()});
    const label=()=>{
      toggle.textContent=disabled?'R  ·  近景反射  关':'R  ·  近景反射  开';
      toggle.setAttribute('aria-pressed',String(!disabled));
      toggle.style.color=disabled?'#d4d9df':'#ffdc94';
    };
    toggle.id='local-return';toggle.type='button';toggle.hidden=true;
    toggle.title='切换车漆和玻璃的近景反射 (R)';
    toggle.setAttribute('aria-keyshortcuts','R');
    label();
    toggle.addEventListener('click',e=>{
      e.stopPropagation();disabled=!disabled;label();invalidate();
    });
    window.addEventListener('keydown',e=>{
      if(e.code!=='KeyR'||toggle.hidden||!toggle.getClientRects().length||e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.matches?.('input,textarea,[contenteditable]'))return;
      e.preventDefault();toggle.click();
    });
    group.append(toggle,pause,again);document.body.appendChild(group);
  }
  const size=low?256:448,half=size/2;
  const origin=Array.from({length:3},()=>new T.Vector4());
  const frame=Array.from({length:3},()=>new T.Vector4());
  const strength=new T.Vector4(0,0,0,0);
  const oldClear=new T.Color(),up=new T.Vector3(0,0,1);
  // label, centre XY of the facing plane, forward angle, width, base to
  // top, half the sampled depth. The long side and end occupy separate
  // tiles. All are in the same graded world frame as the indexed batch.
  const across=-Math.PI*.5;
  const places={
    city:[['Rain house',-6.27,-5.915,across,16.8,9.2,7.23],
          ['Rain house',1.01,-9.075,Math.PI,8.28,8.65,15.6]],
    pier:[['Green boathouse',-16.684,-5.304,across-.469,13.97,6.34,6.44],
          ['Net loft',10.91,-8.993,-.19,7.38,6.78,14.28]],
    town:[['Wood rail',-1.28,-4.29,across,6.67,2.39,1.52],
          ['Lupines',-5.48,-4.9,-2.40,3.37,1.63,2.11,1]],
    skogar:[['Rope',-2.28,-4.44,across,9.,2.08,2.14],
            ['Moss',-3.9,-5.34,-2.2,3.31,1.57,1.94]],
    // Bounded roadside silhouettes only. Do not reproject the panoramas,
    // the lake or broad, nearly flat ground as vertical billboards.
    reynis:[['Foreshore',-1.63,-8.51,across,7.73,3.35,2.52],
            ['Basalt columns',-9.25,-11.84,-2.15,19.18,4.3,10.46]],
    land:[['Obsidian',-3.26,-3.53,-2.31,4.54,1.55,2.47]],
    thing:[['Fence',-4.12,6.98,-across,17.82,1.48,1.95],
           ['Horse group',9.01,-12.02,-.983,16.61,3.31,7.74]],
    arnar:[['Path',4.79,-3.34,across,13.06,1.57,1.96],
           ['Grass',-2.58,4.14,2.13,3.51,1.39,2.15,1]],
    kirk:[['Icelandic ewe',1.58,3.32,1.13,2.35,1.66,1.28],
          ['Wildflowers',1.73,3.87,1.14,4.86,1.68,2.25,1]],
    lava:[['Crust',8.58,9.2,.82,4.09,1.25,2.36]]
  };
  let atlas,world,flat,eye,staticMesh,stamp='',actorMesh,lastTime,lastDist,lastLight,lastAngle;
  let lastBreeze=-1;
  const windKey=()=>Math.floor(u.seconds.value*(low?8:16));
  function create(){
    atlas=new T.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
      magFilter:T.LinearFilter,depthBuffer:true,depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)});
    atlas.texture.name='Iceland reflected scenery';
    atlas.depthTexture.name='Iceland reflected range';
    atlas.scissorTest=true;
    world=new T.Scene();
    flat=new T.Mesh(bankMesh.geometry,bankMesh.material);
    flat.frustumCulled=false;world.add(flat);
    eye=new T.OrthographicCamera();
    eye.up.copy(up);
  }
  function describe(k,x,y,angle,w,h,d){
    // Explicit padding at the sole and below the sill.
    const z=.5*h-.128;
    origin[k].set(x,y,z,d);
    frame[k].set(Math.cos(angle),Math.sin(angle),1/w,1/h);
  }
  function draw(k,pick){
    const {x,y,z,w:depth}=origin[k],{x:nx,y:ny,z:sx,w:sy}=frame[k];
    eye.left=-.5/sx;eye.right=.5/sx;eye.top=.5/sy;eye.bottom=-.5/sy;
    eye.near=.02;eye.far=eye.near+depth*2;
    eye.position.set(x-(depth+eye.near)*nx,y-(depth+eye.near)*ny,z);
    eye.lookAt(x,y,z);eye.updateProjectionMatrix();eye.updateMatrixWorld();
    atlas.viewport.set(k===2?half:0,k===1?half:0,k===1?size:half,half);
    atlas.scissor.copy(atlas.viewport);
    renderer.setRenderTarget(atlas);
    renderer.clear();
    flat.geometry.setDrawRange(pick.start,pick.count);
    renderer.render(world,eye);
  }
  // Aim at the performer from the reflected camera, approximating the
  // cabin footprint by a rounded rectangle. The UV projection itself
  // still follows the actual normal of each pane or painted panel.
  function bearing(p){
    const cx=T.MathUtils.clamp(p.x,-1.72,1.72),cy=T.MathUtils.clamp(p.y,-.49,.49);
    const vx=p.x-cx,vy=p.y-cy,len=Math.max(.001,Math.hypot(vx,vy));
    const nx=vx/len,ny=vy/len;
    const dx=cam.position.x-cx,dy=cam.position.y-cy;
    const eye=dx*nx+dy*ny-.334;
    // Fade towards the radial direction for the back face. Limit the
    // shear of the reflected footprint near the ends of the doors.
    const u=T.MathUtils.smoothstep(eye,-.15,1.61);
    const sine=(dy*nx-dx*ny)*u;
    const offset=Math.atan2(sine,len-.334+Math.max(eye,0));
    return Math.atan2(ny,nx)-1.04*Math.tanh(offset/1.04);
  }
  function update(studio,fade){
    strength.set(0,0,0,0);
    if(toggle){
      const hide=!!(studio||journey||transit||!active||!places[stops[stop].id]);
      if(toggle.hidden!==hide)toggle.hidden=hide;
      const solo=hide||reduced.matches||!bankMesh?.visible||!bankMesh.geometry.userData.cast;
      if(pause.hidden!==solo)pause.hidden=again.hidden=solo;
      if(!solo&&pause.getAttribute('aria-pressed')!==String(company.frozen)){
         pause.textContent=company.frozen?'继续动作':'暂停人物';
         pause.setAttribute('aria-pressed',String(company.frozen));
      }
    }
    if(disabled||studio||fade<.0001||!bankMesh?.visible||!places[stops[stop].id]){
      lighting.incident?.(null,null,origin,frame,strength);
      return;
    }
    const id=stops[stop].id,batch=bankCache.get(id);
    const mesh=batch.mesh,actor=mesh.userData.cast,delta=u.distanceM.value;
    const data=places[id];
    const mood=id+'/'+Math.round(light*36);
    const enroll=!onlyActor&&(mesh!==staticMesh||stamp!==mood);
    let emit=false;
    const p=u.stepArea.value;
    if(actor&&!still&&p.w>.001){
      const bike=actor.kind==='bike';
      const e=Math.hypot(p.x,p.y);
      const useful=(1.-T.MathUtils.smoothstep(e,low?12:21,low?19:32))*fade;
      if(useful>.001){
        const a=bearing(p);
        const w=bike?2.68:2.225;
        const h=bike?2.1:2.269;
        describe(0,p.x,p.y,a,w,h,bike?1.45:1.14);
        strength.x=useful*p.w;
        emit=lastAngle===undefined||Math.abs(Math.sin(a-lastAngle))>1e-5||Math.cos(a-lastAngle)<0||mesh!==actorMesh||delta!==lastDist||lastTime!==company.phase||lastLight!==light;
      }
    }
    const faces=[];
    if(!onlyActor)for(let i=0;i<data.length;i++){
       const [label,x,y,a,w,h,d,sway]=data[i],pick=batch.parts.find(q=>q.label===label);
       if(!pick)continue;
       describe(i+1,x-delta,y,a,w,h,d);
       strength.setComponent(i+1,fade);
       if(enroll||(sway&&lastBreeze!==windKey()&&!reduced.matches&&!low&&!transit)){
         faces.push([i+1,pick]);
       }
    }
    if(!atlas)create();
    strength.w=select==='mask'?2:1;
    lighting.incident(atlas.texture,atlas.depthTexture,origin,frame,strength);
    if(!emit&&!faces.length)return;
    lastBreeze=windKey();
    flat.geometry=mesh;
    const first=mesh.drawRange.start,count=mesh.drawRange.count;
    const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear;
    renderer.getClearColor(oldClear);
    try{
      renderer.autoClear=false;renderer.setClearColor(0,0);
      for(const [k,pick] of faces)draw(k,pick);
      if(emit){
        // Use a solid actor for the reflection atlas. Scale the reflected
        // opacity just once, including a stationary pose near the lens.
        const weight=p.w;
        try{p.w=1;draw(0,actor)}finally{p.w=weight}
      }
    }finally{
      mesh.setDrawRange(first,count);
      renderer.setRenderTarget(target);renderer.setClearColor(oldClear,alpha);renderer.autoClear=auto;
    }
    if(enroll){staticMesh=mesh;stamp=mood}
    if(emit){lastAngle=Math.atan2(frame[0].y,frame[0].x);actorMesh=mesh;lastTime=company.phase;lastDist=delta;lastLight=light}
  }
  function clear(){
    if(toggle)toggle.hidden=true;
    strength.set(0,0,0,0);
    lighting.incident?.(null,null,origin,frame,strength);
    staticMesh=actorMesh=undefined;stamp='';
    if(atlas){
      atlas.dispose();atlas=flat=eye=world=null;
    }
  }
  return {clear,update};
})();

// World-space foreground. Units are metres in the same Z-up frame as the car.
// The stop owns a single indexed batch. Sun, mirror and probe see that batch too.
const bankCache=new Map();
let bankMesh;
u.castPass={value:0};
u.grassWind={value:0};
// The moving foliage, reflected foliage and field mix share this clock. Its
// quiet intervals are real rests. Seeking the journey never re-seeds a gust.
function breezeAt(index,t){
  const {sin}=Math,S=T.MathUtils.smootherstep;
  const k=t+index*4.673;
  const a=k*.535+.44*sin(.317*k+.23*index)+.23*sin(.143*k)-1.8;
  const crest=S(Math.cos(a),.13,.985);
  const flutter=.68+.19*sin(.274*k)+.095*sin(1.88*k+.4)+.035*sin(3.75*k);
  return crest*flutter;
}
// During a dissolve, paint the nearest surface once. Ordinary alpha on
// every triangle would show the far sleeve through the chest. Both jobs
// borrow the existing index range and run after opaque scenery. The main
// verge remains a single draw for the rest of each walk.
let fadingCast;
function showFade(mesh,weight){
  const active=mesh&&weight>0&&weight<1;
  if(!active&&!fadingCast)return;
  if(!fadingCast){
    const {vertexShader,fragmentShader}=bankMesh.material;
    fadingCast=[1,2].map(pass=>{
      const depth=pass===1;
      const mat=new T.ShaderMaterial({
        uniforms:{...u,castPass:{value:pass}},vertexShader,fragmentShader,
        side:T.DoubleSide,forceSinglePass:true,transparent:true,
        colorWrite:!depth,depthWrite:depth,depthFunc:depth?T.LessEqualDepth:T.EqualDepth
      });
      const layer=new T.Mesh(mesh,mat);
      layer.name=depth?'Walker · depth':'Walker · dissolve';
      layer.frustumCulled=false;
      let first,count;
      layer.onBeforeRender=()=>{
        const geom=layer.geometry,parts=geom.userData.cast;
        first=geom.drawRange.start;count=geom.drawRange.count;
        geom.setDrawRange(parts.start,parts.count);
      };
      layer.onAfterRender=()=>layer.geometry.setDrawRange(first,count);
      view.env.add(layer);
      return layer;
    });
  }
  // Draw the nearer silhouette over the completed windows. On the far
  // side the panes must tint the actor, so draw that pair before glazing.
  // The mirrored eye has the same XY. Order changes only off the car.
  const v=u.stepArea.value;
  const order=active&&cam.position.x*v.x+cam.position.y*v.y>0?12:-12;
  for(let k=0;k<2;k++){
    const layer=fadingCast[k];
    layer.visible=!!active;
    layer.renderOrder=order+k;
    if(mesh)layer.geometry=mesh;
  }
}
u.lane={value:new T.Vector4()};
function placeVerge(i){
  const q=stops[i],id=q.id;
  if(!i){
    if(bankMesh)bankMesh.visible=false;
    showFade(null,0);
    view.shore.visible=true;view.shore.userData.verge=null;
    u.lane.value.set(0,0,0,0);return;
  }
  let batch=bankCache.get(id);
  if(!batch){
    batch=buildVerge(q);
    bankCache.set(id,batch);
  }else{
    bankCache.delete(id);bankCache.set(id,batch);
  }
  view.shore.visible=false;
  u.lane.value.fromArray(batch.lane);
  if(!bankMesh){
    bankMesh=new T.Mesh(batch.mesh,new T.ShaderMaterial({
      // Keep the solid draw in the opaque queue. Explicit NoBlending also
      // keeps Three's optional OPAQUE define out of this custom program.
      // This way the first dissolve uses the very same linked GPU programs
      // for screen and mirror instead of compiling another pair mid-stride.
      uniforms:u,side:T.DoubleSide,blending:T.NoBlending,
      vertexShader:`
        uniform float distanceM,seconds,bake,castPass,grassWind;
        uniform vec4 stepArea;
        uniform mat4 castBone[20];
mat4 poseOf(float tag){
  float address=-tag-1.;
  int i=int(address);
  float t=fract(address);
  mat4 m=castBone[i];
  if(t>.0001)m=m*(1.-t)+castBone[i+1]*t;
  return m;
}

        attribute vec4 stone;
        attribute vec2 living;
        varying vec4 tone;
        varying vec3 world,normalFace;
        varying float cavity,coverage;
        void main(){
          tone=stone;cavity=living.x;normalFace=normal;
          vec3 p=position;
          coverage=1.;
          if(living.y<-.5){
            if(bake>.5||(stepArea.w<1.&&castPass<.5)){gl_Position=vec4(2.,2.,2.,1.);return;}
            mat4 joint=poseOf(living.y);
            p=(joint*vec4(p,1.)).xyz;
            normalFace=mat3(joint)*normal;
            coverage=stepArea.w;
          }else if(stone.a>6.9&&stone.a<7.5){
            float s=living.y;
            float t=seconds*(.226+.012*sin(s*1.17))+s*.198-.41;
            float beat=seconds*(12.4+.74*cos(s))+s;
            float flap=smoothstep(.07,.66,sin(seconds*1.47+s));
            float span=abs(p.y);
            float flex=.17*span+flap*(span*.42*sin(beat)-max(0.,span-.29)*.33*cos(beat));
            p.z+=4.+flex+p.y*.24*sin(2.2*t+s);
            p.y*=1.-flap*.098*abs(sin(beat));
            float rx=16.+s,ry=9.+s*1.82;
            vec2 along=normalize(vec2(rx*cos(t),ry*sin(t)));
            vec2 path=vec2(rx*sin(t),ry*(.67-cos(t))-3.);
            path+=mat2(along.x,along.y,-along.y,along.x)*p.xy;
            vec2 eye=vec2(cos(living.x),sin(living.x));
            p.xy=vec2(-eye.y,eye.x)*path.x+eye*path.y;
            p.z+=2.12+.46*s+.61*cos(2.*t+s)+.074*sin(beat)*flap;
            cavity=1.;
          }else if(living.y>0.){
            float sway=.48+.29*sin(p.x*.84+.63*p.y-1.4*seconds)+.23*sin(2.43*p.x-2.59*seconds);
            float push=.42+grassWind;
            p.xy+=living.y*vec2(.171*push*sway+.062*grassWind,.043*push*sin(sway*4.+seconds));
          }
          p.x-=distanceM;
          // Fold the very nearest shoots away before the free camera crosses them.
          float nearLens=1.-smoothstep(.29,.84,distance(cameraPosition,p));
          p.z-=nearLens*(stone.a<3.?1.:0.)*(1.-bake)*max(.67,p.z+.18);
          world=p;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform vec4 period;
        uniform vec3 sun;
        uniform float sunGain,mirrorLand,bake,castPass,distanceM;
        uniform vec4 roadLights;uniform vec3 streetHeads[2];
        // A pair of advected, sheared cloud decks. In this light-space projection a
// point translated along the solar vector still has exactly the same key.
uniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;
uniform sampler2D cloudAtlas;
vec2 lightSpace(vec3 p){
   vec2 l=normalize(sun.xy);
   vec2 g=p.xy-sun.xy*(p.z/max(.025,sun.z));
   return vec2(dot(g,vec2(l.y,-l.x)),dot(g,l)*sunFlow.w)*sunFlow.x;
}
vec2 projectCloud(vec2 eye,vec3 dir){
   return eye+lightSpace(dir)*(1.08/(sunFlow.x*max(.59,.646+1.24*dir.z)));
}
vec2 cloudUV(vec2 q){
   return vec2(q.x+.23*q.y,q.y-.20*q.x)+cloudPath.xy;
}
vec2 upperUV(vec2 q){
   return vec2(.44*q.x-.26*q.y,1.19*q.y+.08*q.x)+cloudPath.zw;
}
float gapFraction(float low,float high){
   return smoothstep(.302,.711,1.-mix(low,high,cloudAir.x)+cloudAir.y);
}
float gapAt(vec2 q){
   return gapFraction(textureLod(cloudAtlas,cloudUV(q),0.).r,textureLod(cloudAtlas,upperUV(q),0.).b);
}
float gapForLight(float key){
   return clamp((key-sunDay.x)/max(.01,sunDay.y-sunDay.x),0.,1.);
}
float keyThroughCloud(vec3 point){
   if(bake>.5)return .814;
   return mix(sunDay.x,sunDay.y,gapAt(lightSpace(point)));
}
float shadeAt(vec3 point){
   return (1.-keyThroughCloud(point))*sunInfo.x*1.34;
}
vec3 cloudReturn(vec3 rgb,float direct,float lambert){
   // Preserve blue skylight in open shade. Daylight only: window, headlight
   // and night emission must remain independent of the cloud field.
   float d=(direct-.762)*sunInfo.x*(1.-bake)*(.57+.51*cloudAir.w);
   vec3 gain=vec3(.56,.415,.282)*(.57+.62*lambert);
   return rgb*(1.+gain*d);
}

        uniform sampler2D basalt,shadowField,rockFace,wildSide,lockWool,sheepSide,boathouse,weatherwear;
        uniform vec4 port;
        varying vec4 tone;
        varying vec3 world,normalFace;
        varying float cavity,coverage;
        vec3 localBounce(vec3 rgb,vec3 n){
          if(bake>.5)return rgb;
          if(port.x==8.&&world.z<4.7){
             float energy=.014+period.z*1.29+period.w;
             float warm=0.;
             for(int i=0;i<2;i++){
                vec3 l=streetHeads[i]-world-vec3(distanceM,0.,0.);
                float weight=1./(1.+.118*dot(l,l));
                float direct=max(0.,dot(n,l)*inversesqrt(.03+dot(l,l)));
                warm+=weight*weight*(.183+.817*direct);
             }
             rgb+=vec3(1.,.602,.257)*warm*energy*(.113+.54*rgb);
          }
          if(roadLights.x>.0001&&world.x>2.01&&world.x<10.5&&world.z<1.14){
             vec3 d=world-vec3(1.954,sign(world.y)*.762,.66+roadLights.w);
             vec2 q=vec2(abs(d.y)-.029*d.x,d.z+.14*d.x)/vec2(.177+.217*d.x,.112+.132*d.x);
             float facing=max(.0,-dot(normalize(d),n));
             float level=exp2(-1.63*dot(q,q))*(1.-smoothstep(4.1,8.54,d.x));
             rgb+=roadLights.x*vec3(.68,.835,1.)*level*(.12+.88*facing)*(.087+.39*rgb);
          }
          return rgb;
        }
        void main(){
          if(world.z<-.002)discard;
          if(castPass==1.){gl_FragColor=vec4(0.);return;}
          vec3 N=normalize(cross(dFdx(world),dFdy(world)));
          vec3 V=normalize(cameraPosition-world);
          float depth=distance(world,cameraPosition);
          float localKey=keyThroughCloud(world);
          float localSun=mix(sunGain,localKey,sunInfo.x);
          float wash=max(0.,dot(N,sun));
          if(tone.a>16.5){
            // The elevation is a local UV swatch. Back and far-side faces
            // have depth of their own; no billboard or camera-facing card.
            vec3 albedo=texture2D(lockWool,tone.xy).rgb;
            float h=dot(albedo,vec3(.224,.686,.09));
            float neutral=smoothstep(.48,.74,min(min(albedo.r,albedo.g),albedo.b));
            vec3 axis=normalize(normalFace);
            if(dot(axis,V)<0.)axis=-axis;
            float crest=pow(max(0.,1.-abs(dot(axis,V))),2.74);
            float direct=max(dot(axis,sun),.0)*localSun;
            if(tone.a>21.5){
              if(tone.a>22.5)albedo=texture2D(weatherwear,tone.xy).rgb;
              // Independent frontal coordinates for faces and rain gear.
              // The facial features turn with the skull, never with the eye.
              if(tone.a>24.5){
                vec2 backUV=vec2(.907+.139*(tone.x-.754),.3+.706*(tone.y-.222));
                albedo=mix(.81*texture2D(weatherwear,backUV).rgb,albedo,clamp(tone.b,.0,1.));
              }else if(tone.a>23.5)albedo=mix(vec3(.104,.082,.07),albedo,smoothstep(-.39,.34,tone.b));
              else albedo*=tone.b;
            }else if(tone.a>20.5){
              float yellow=smoothstep(.64,.875,tone.b);
              float ochre=smoothstep(.062,.24,albedo.r-albedo.b);
              vec3 fabric=vec3(.99,.653,.086)*(.72+.53*h);
              vec3 canvas=vec3(.135,.143,.147)*(.63+h);
              albedo=mix(mix(canvas,albedo,.83*(1.-neutral)),mix(fabric,albedo*1.26,.57*ochre),yellow);
            }else{
              float lock=smoothstep(1.15,1.55,tone.b);
              float valid=smoothstep(.015,.103,albedo.r-albedo.b);
              vec3 coat=mix(vec3(.462,.242,.105),vec3(.94,.758,.53),lock);
              albedo=mix(coat*(.76+.31*h),albedo,valid*(1.-neutral));
              if(abs(tone.a-18.)<.45)albedo*=vec3(.38,.42,.57);
              if(abs(tone.a-19.)<.45){
                 vec2 spot=(tone.xy-vec2(.506,.173))*vec2(17.,12.);
                 float patchiness=.32*sin(spot.x*3.+.49)*cos(spot.y*4.)+.19*sin(spot.y*6.+.7);
                 float patchA=length((spot-vec2(.31,-.39))*vec2(.98,.71))+.46*patchiness;
                 float patchB=length((spot+vec2(1.71,-.51))*vec2(1.42,.84))-.53*patchiness;
                 float pied=1.-smoothstep(.706,.817,min(patchA,patchB));
                 albedo=mix(albedo,vec3(.87,.845,.75)*(.63+.63*h),pied);
              }
              if(abs(tone.a-20.)<.45)albedo=mix(albedo,vec3(.62,.543,.472)*(.61+.71*h),.72);
              albedo=mix(vec3(.072,.068,.067),albedo,smoothstep(.16,.67,tone.b));
            }
            vec3 cloth=albedo*cavity*(.786+.146*axis.z+.265*direct);
            cloth+=vec3(.18,.13,.061)*crest*(.45+.55*direct)*(tone.a>23.5?.35:1.);
            cloth=mix(cloth,vec3(.55,.625,.724),.23*smoothstep(16.,53.,depth));
            cloth*=.655+.345*smoothstep(.0,.28,world.z);
            cloth*=period.x*vec3(1.025,.929,.897)+period.y+period.z*vec3(.945,.74,.66)+period.w*vec3(.23,.337,.511);
            cloth=localBounce(cloudReturn(cloth,localKey,wash),N);
            gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(cloth,vec3(2.2)):cloth,coverage);return;
          }
          if(tone.a>8.5){
            bool boats=tone.a>13.5;
            bool worker=tone.a>11.5&&!boats;
            bool person=abs(tone.a-10.)<.46||worker;
            vec4 surface=person?texture2D(lockWool,tone.xy):texture2D(sheepSide,tone.xy);
            if(boats)surface=texture2D(boathouse,tone.xy);
            vec3 albedo=surface.rgb;
            if(boats&&tone.z<.25&&tone.a>14.5){
              float timber=smoothstep(.002,.047,albedo.g-albedo.r);
              float lightness=dot(albedo,vec3(.22,.68,.1));
              vec3 tint=tone.a<15.5?vec3(.78,.765,.71):vec3(.313,.473,.566);
              albedo=mix(albedo,tint*clamp(.31+lightness*2.6,.21,1.39),timber);
            }
            if(worker){
              vec3 axis=normalize(normalFace);
              if(dot(axis,V)<0.)axis=-axis;
              N=normalize(mix(N,axis,.81));
            }
            vec3 light=normalize(sun);
            float hit=max(0.,dot(light,N));
            vec3 refl=reflect(-V,N);
            float edge=pow(max(0.,1.-abs(dot(N,V))),3.);
            float direct=hit*localSun;
            float dawn=period.x,mid=period.y,dusk=period.z,night=period.w;
            vec3 sky=vec3(.68,.77,.9)*(.83+.24*clamp(N.z,-1.,1.))+.14*mid;
            vec3 warm=vec3(1.,.723,.44)*direct;
            vec3 level=dawn*vec3(1.04,.88,.81)+mid+dusk*vec3(1.,.854,.853)+night*vec3(.209,.314,.503);
            vec3 ink;
            if(worker){
              // Blend only valid swatches, never the neutral backdrop of the turnaround.
              float x=(tone.z*724.-320.);
              vec2 along=vec2(((V.x<0.)?1734.-x:390.+x)/2172.,tone.y);
              vec3 alt=texture2D(lockWool,along).rgb;
              float cloth=1.-step(12.5,tone.a);
              float front=smoothstep(.29,.874,abs(V.x));
              if(tone.a>12.18&&cloth>.5)front*=.29;
              float backlit=pow(max(.0,dot(-V,light)),3.1);
              float inkA=smoothstep(.022,.076,albedo.r-albedo.b);
              float inkB=smoothstep(.022,.076,alt.r-alt.b);
              vec3 clothPatch=texture2D(lockWool,vec2(.50,.302)+vec2(.41*(tone.x-.48),.55*abs(tone.y-.36))).rgb;
              vec3 oil=vec3(.456,.185,.089)*(.574+.865*clothPatch.r);
              vec3 under=mix(albedo,alt,front);
              if(cloth>.5){
                float validA=inkA*smoothstep(.05,.12,albedo.r);
                float validB=inkB*smoothstep(.05,.12,alt.r);
                under=mix(mix(oil,albedo,validA),mix(oil,alt,validB),front);
              }else{
                float gray=smoothstep(.51,.76,min(under.r,min(under.g,under.b)))*(1.-smoothstep(.016,.104,under.r-under.b));
                under=mix(under,vec3(.106,.1,.098),gray);
              }
              ink=under*(sky*.74+.12+warm*.68)*level;
              ink+=vec3(.924,.624,.282)*localSun*edge*(.129+backlit*.54);
            }else if(person){
              bool yellow=tone.z>.95;
              bool textile=tone.a>10.28;
              bool face=tone.a>10.14&&!textile;
              if(!yellow&&tone.z>.05){

                vec2 pattern=vec2((1524./1536.)-tone.x,tone.y);
                // The reference hand is modelled separately. Sample clean jacket
                // fabric under that hand to keep it from doubling when it moves.
                float palm=1.-smoothstep(.87,1.17,length((pattern*vec2(1536.,1024.)-vec2(1177.,294.))/vec2(35.,41.)));
                vec3 front=mix(texture2D(lockWool,pattern).rgb,texture2D(lockWool,pattern+vec2(.005,.075)).rgb,palm);
                vec3 side=texture2D(lockWool,vec2(tone.z,tone.y)).rgb;
                float hand=1.-smoothstep(.78,1.21,length((vec2(tone.z,tone.y)*vec2(1536.,1024.)-vec2(736.,558.))/vec2(41.,42.)));
                side=mix(side,texture2D(lockWool,vec2(815./1536.+.052*(tone.z-.478),tone.y)).rgb,hand);
                front=mix(front,texture2D(lockWool,vec2(.766,.451)).rgb,smoothstep(.081,.16,front.r-front.g));
                surface.rgb=mix(surface.rgb,front,.9*(1.-smoothstep(-.95,-.49,V.x)));
                float finger=smoothstep(.044,.123,side.r-side.g);
                float safe=(1.-smoothstep(.36,.47,min(side.r,min(side.g,side.b))))*(1.-finger);
                surface.rgb=mix(surface.rgb,side,safe*.82*(1.-smoothstep(.26,.75,abs(V.x))));
              }
              float matte=smoothstep(.29,.47,min(surface.r,min(surface.g,surface.b)));
              vec3 pigment=mix(vec3(.118,.095,.079),surface.rgb,(1.-matte)*clamp(surface.a,0.,1.));
              if(yellow)pigment=vec3(.979,.554,.064)*(.68+.32*cavity);
              if(face||textile){
                vec3 axis=normalize(normalFace);
                if(dot(axis,V)<0.)axis=-axis;
                float soft=clamp(.82+.17*axis.z+.11*dot(axis,light),.47,1.);
                ink=surface.rgb*soft*level*(face?vec3(.91,.883,.868):vec3(.72,.74,.79));
                if(textile)ink+=vec3(.041,.038,.035)*edge*localSun;
              }else{
                ink=pigment*(sky+.068+warm*.62)*level*(yellow?.934:.69);
                ink+=vec3(1.,.739,.324)*edge*localSun*.11*(yellow?1.2:.66);
              }
            }else{
              bool roof=abs(tone.z-1.)<.15;
              bool frame=abs(tone.z-2.)<.15;
              float L=dot(albedo,vec3(.224,.664,.112));
              float interior=frame?smoothstep(.028,.161,albedo.r-albedo.b)*smoothstep(.25,.61,L):0.;
              float reflectedSun=pow(max(0.,dot(refl,light)),roof?29.:9.);
              float gloss=frame?.087:roof?.093:.02;
              // A lamp, a dim room and a cool reflected window share the same
              // frame. Stable per-sash variation avoids an identical lit grid.
              float room=fract(tone.z*37.41+.483*tone.a);
              float shade=frame?smoothstep(.12,.55,room):1.;
              float weight=frame?clamp((albedo.r-albedo.b)*6.,0.,1.)*.59+.28:0.;
              vec3 glass=mix(vec3(.43,.498,.69),vec3(1.08,1.06,1.0),shade);
              ink=albedo*(sky+warm*.65+.102)*level*mix(vec3(1.),glass,weight);
              if(roof)ink+=vec3(.146,.115,.071)*pow(max(.0,dot(refl,light)),2.1)*localSun;
              interior*=.33+.76*shade;
              ink+=gloss*vec3(.6,.746,.86)*smoothstep(-.04,.57,refl.z)*(.46+.54*edge)*level;
              ink+=localSun*vec3(1.,.71,.42)*reflectedSun*gloss*2.63;
              ink+=vec3(1.,.602,.22)*interior*(.117*dusk+.5*night+.051);
              ink*=.71+.29*smoothstep(-.04,.29,world.z);
            }
            float haze=(1.-exp(-.012*max(0.,depth-10.)))*.5;
            vec3 c=mix(ink*cavity,vec3(.471,.561,.624)*level,haze);
            c=localBounce(cloudReturn(c,localKey,wash),N);
            gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(c,vec3(2.2)):c,coverage);return;
          }
          if(tone.a>7.5){
            vec3 axis=normalize(normalFace);
            if(dot(axis,V)<0.)axis=-axis;
            vec2 uv=tone.xy;
            vec2 coat=uv*vec2(3.27,1.43);
            vec3 wool=texture2D(lockWool,coat).rgb;
            vec4 face=texture2D(sheepSide,uv,.58);
            vec3 lint=texture2D(lockWool,vec2(uv.x*1.75+world.z,uv.y*.72)).rgb;
            float sunlit=.62+.18*axis.z+.23*max(0.,dot(sun,axis));
            vec3 material=mix(wool*.46+lint*.54,face.rgb,clamp(tone.z,0.,1.)*face.a);
            if(tone.z<0.)material=vec3(.17,.156,.145);
            vec3 c=material*(sunlit+.063)*cavity*(.59+.41*smoothstep(.04,.52,world.z));
            c+=vec3(1.,.85,.67)*(.114*pow(1.-abs(dot(axis,V)),4.))*localSun;
            c*=period.x*vec3(1.06,.946,.83)+period.y+period.z*vec3(.92,.71,.62)+period.w*vec3(.26,.35,.49);
            c=localBounce(cloudReturn(c,localKey,wash),N);
            gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(c,vec3(2.2)):c,coverage);return;
          }
          vec2 st=world.xy+vec2(.43,.79)*world.z;
          vec3 patina=texture2D(basalt,st*.67).rgb;
          vec3 flakes=texture2D(basalt,mat2(.76,.65,-.65,.76)*st*3.23).rgb;
          vec3 fibre=texture2D(basalt,vec2(st.x*2.91,st.y*2.58)-vec2(1.15,1.98)*world.z).rgb;
          vec2 uv=.5+(world.xy-sun.xy*((world.z+.008)/sun.z))/60.;
          float shadow=textureLod(shadowField,uv,.78).r;
          float occlusion=smoothstep(.031,.167,shadow*5.-world.z)
            *(1.-smoothstep(.421,.491,max(abs(uv.x-.5),abs(uv.y-.5))));
          // 1 basalt, 2 seed and blade, 3 timber, 4 metal, 5 enamel, 6 window.
          float grass=1.-step(.25,abs(tone.a-2.));
          float metal=step(3.9,tone.a)*(1.-step(6.9,tone.a));
          float timber=1.-step(.25,abs(tone.a-3.));
          float grit=.47*patina.g+.38*flakes.r+.15*fibre.b-.43;
          if(port.x==8.&&grass>.5)grit+=.69*(texture2D(rockFace,st*2.2).g-.21);
          float rough=mix(.63,.047,metal);
          vec3 pigment=tone.rgb;
          pigment*=1.+rough*grit*1.56;
          pigment*=1.+timber*.52*(fibre.r-.48);
          if(tone.a<1.5){
            // Triplanar micro-relief on the actual broken planes, never a
            // single stretching albedo on their tops.
            vec3 tex=world*.712;
            vec3 n2=N*N; vec3 b=n2*n2;b/=max(.01,b.x+b.y+b.z);
            vec3 face=texture2D(rockFace,tex.yz).rgb*b.x+
                      texture2D(rockFace,tex.xz).rgb*b.y+
                      texture2D(rockFace,tex.xy).rgb*b.z;
            float pore=dot(face,vec3(.23,.66,.11));
            vec3 moss=texture2D(wildSide,world.xy*.86+.28*world.z).rgb;
            float tuft=(port.x==2.||port.x==7.||port.x==5.)?smoothstep(.37,.71,N.z)*smoothstep(.13,.37,moss.g):.0;
            vec3 stoneTint=(port.x==11.)?vec3(1.73,1.243,.806):(port.x==3.||port.x==10.)?vec3(.96,.88,.78):vec3(.91,.93,.95);
            pigment=mix(stoneTint*face*(.57+.62*patina.g),moss,tuft*.84);
            if(port.x==1.){
              if(tone.a<.78){
                float turf=smoothstep(.146,.769,.71*N.z+.41*grit+.672*(patina.g-.411)+.16*flakes.g)*smoothstep(.01,.71,world.z+.39*patina.r);
                vec3 lichen=vec3(.449,.393,.185)*(.26+1.13*flakes.g+.68*fibre.g);
                pigment=mix(pigment*.738,lichen,.74*turf);
              }else if(tone.a<.95){
                float seam=smoothstep(.184,.81,N.z);
                pigment*=vec3(.763,.77,.806)*(.684+.32*tone.y+.406*fibre.x);
                pigment+=vec3(.19,.142,.066)*seam*patina.r;
              }
            }
            if(port.x==10.)pigment*=.642;
            if(port.x==11.)pigment=mix(pigment,vec3(.585,.417,.299)*(.78+.55*fibre.x),.32+.14*max(0.,N.z));
            vec3 dp1=dFdx(world),dp2=dFdy(world);
            vec3 v1=cross(dp2,N),v2=cross(N,dp1);
            float den=dot(dp1,v1);
            vec3 slope=sign(den)*(dFdx(pore)*v1+dFdy(pore)*v2)/max(1.e-8,abs(den));
            N=normalize(N-.0133*slope);
          }
          N=normalize(N+rough*vec3(patina.r-.41,flakes.g-.46,(fibre.g-.5)*.36));
          float hemi=.45+.55*max(0.,N.z);
          float light=mix(max(.0,dot(N,sun)),.32+.39*abs(dot(N,sun)),grass);
          float rim=pow(max(0.,dot(-V,sun)),8.);
          float access=localSun*(1.-.86*occlusion);
          vec3 cool=vec3(.61,.706,.805);
          vec3 warm=vec3(1.,.846,.658);
          vec3 c=pigment*(cool*(.49+.44*hemi)+warm*light*access);
          c+=pigment*grass*rim*vec3(.93,.61,.19)*access;
          vec3 refl=reflect(-V,N);
          float gloss=pow(max(0.,dot(sun,refl)),mix(13.,46.,metal));
          if(tone.a<1.5)c+=vec3(.50,.6,.69)*(.035+.31*pow(1.-min(1.,abs(dot(V,N))),4.))*(.55+.45*N.z);
          c+=access*warm*gloss*mix(.064,.68,metal);
          c+=metal*vec3(.16,.21,.28)*smoothstep(-.08,.36,refl.z);
          c*=cavity*(.75+.25*smoothstep(-.01,.13,world.z));
          float haze=(1.-exp(-.013*max(0.,depth-7.)))*.62;
          c=mix(c,vec3(.514,.61,.697)+rim*vec3(.21,.10,.035),haze);
          c+=rim*access*vec3(.11,.073,.039);
          c*=period.x*vec3(1.045,.89,.92)+period.y+period.z*vec3(.92,.56,.61)+period.w*vec3(.16,.29,.42);
          if(tone.a>5.5&&tone.a<6.9)c+=vec3(1.,.746,.386)*(.65*period.w+.33*period.z);
          if(tone.a<1.5&&port.x==11.)c+=vec3(.11,.082,.077)*period.w*cavity*(.64+.61*patina.g)*(.64+.47*N.z);
          c=max(c,vec3(.009));
          c=localBounce(cloudReturn(c,localKey,wash),N);
            gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(c,vec3(2.2)):c,coverage);
        }`
    }));
    bankMesh.name='Iceland · Roadside';
    bankMesh.frustumCulled=false;
    view.env.add(bankMesh);
  }
  bankMesh.visible=true;
  bankMesh.geometry=batch.mesh;
  showFade(batch.mesh,0);
  view.shore.userData.verge=batch.mesh;
  if(bankCache.size>4){
    const oldest=bankCache.keys().next().value;
    bankCache.get(oldest).mesh.dispose();bankCache.delete(oldest);
  }
}
function buildVerge(q){
  const id=q.id,fx=q.effect;
  const [yaw,pitch,distance]=q.views[q.pick];
  // Half-width, curvature, edge paint, verge vegetation.
  const lane=[
    [4,0,0,0],[4,0,0,0],[2.93,.018,.74,1],[2.68,-.022,0,0],
    [3.04,.021,.82,1],[2.67,-.013,0,1],[2.98,.017,.79,1],[2.77,-.016,.53,1],
    [2.002,0,.0,0],[3.25,0,0,0],[2.63,.028,0,0],[2.82,-.022,0,0]
  ][fx];
  const [width,bend]=lane;
  const road=(x,sign,offset=0)=>{
    if(!q.pathNodes)return sign*(width+offset)+bend*x*x/(1+.065*Math.abs(x));
    const [a,b,y,t1,t2,t3]=q.pathNodes.find(r=>x<=r[1])||q.pathNodes.at(-1);
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    const slope=(t1+t*(2*t2+3*t*t3))/(b-a);
    return y+t*(t1+t*(t2+t*t3))+sign*(width+offset)*Math.sqrt(1+slope*slope);
  };
  const [co,si]=[Math.cos(yaw),Math.sin(yaw)];
  const frame=(x,d)=>[co*d-si*x,si*d+co*x];
  let seed=9401+fx*7079;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const between=(a,b)=>a+(b-a)*rnd();
  const tau=2*Math.PI,v=T.Vector3;
  const pos=[],colors=[],detail=[],faces=[];
  const shade=(rgb,s)=>rgb.map(n=>n*s);
  const basalt=[.239,.247,.269],dark=[.121,.142,.157],slate=[.352,.361,.366],
    pine=[.51,.405,.285],zinc=[.368,.381,.386],cream=[.834,.811,.77];
  const material={
    glacier:[.54,.754,.818],reynis:[.186,.195,.216],desert:[.208,.194,.184],
    land:[.422,.316,.24],lava:[.561,.41,.253],thing:[.317,.295,.247],
    kirk:[.251,.269,.216],skogar:[.285,.284,.227]
  }[id]||basalt;
  // Animated figures occupy contiguous index ranges in the ordinary verge mesh.
  // Keep leaf weight positive and reserve negative values for palette slots.
  let cast=null,binding=0;
  function joint(slot,blend=0){binding=-1-slot-Math.max(0,Math.min(1,blend))}
  function character(name,kind,X,Y,angle,make){
    const start=faces.length;
    cast={kind,X,Y,angle,start};
    joint(0);part(name,make);binding=0;
    cast.count=faces.length-start;
  }
  function vert(x,y,z,c,type,ao=1,wind=0){
    pos.push(x,y,z);
    colors.push(c[0],c[1],c[2],type);
    detail.push(ao,binding||wind);
    return pos.length/3-1;
  }
  function quad(a,b,c,d){faces.push(a,b,c,c,d,a)}
  // One swept cross-section for trimmed wood, forged fittings, ropes and bollards.
  function beam(a,b,r,c,type=3,n=4,depth=r){
    const A=new v(...a),B=new v(...b),D=B.clone().sub(A).normalize();
    const R=new v().crossVectors(D,Math.abs(D.z)>.9?new v(0,1,0):new v(0,0,1)).normalize();
    const U=new v().crossVectors(R,D);
    const start=pos.length/3,t=n===4?1.4142:1;
    for(let side=0;side<n;side++){
      const theta=(side+.5)*tau/n,h=Math.cos(theta)*r*t,w=Math.sin(theta)*depth*t;
      const offset=R.clone().multiplyScalar(h).addScaledVector(U,w);
      for(const axis of [A,B])vert(axis.x+offset.x,axis.y+offset.y,axis.z+offset.z,c,type);
      let a=start+side*2,b=start+(side+1)%n*2;
      quad(a,a+1,b+1,b);
      if(side>0&&side<n-1)faces.push(start,a,b,start+1,a+1,b+1);
    }
  }
  function stone(x,y,r,h,a=between(.0,tau),tall=false){
    const sides=tall?6:r>.53?30:r>.22?17:7,layers=r>.45&&!tall?10:r>.13?4:3;
    const aspect=between(.54,.97),u=Math.cos(a),w=Math.sin(a);
    const shear=between(-.37,.31),slope=between(-.225,.225);
    const pigment=shade(material,between(.68,1.14));
    const footprint=[];
    for(let i=0;i<sides;i++){
      const angle=tau*(i+(tall?0:between(-.14,.15)))/sides;
      const scale=between(.81,1.08);
      footprint.push([scale*Math.cos(angle),scale*aspect*Math.sin(angle)]);
    }
    const start=pos.length/3;
    for(let j=0;j<layers;j++){
      const top=j===layers-1;
      const height=top?1:layers>4?-.24+1.22*Math.pow(j/(layers-1),.85):[-.16,.29,.81][j];
      const size=layers>4?.12+.91*Math.sqrt(Math.max(.0,1.-height*height)):(top?(tall?.82:.55):[1,1.04,tall?.97:.89][j]);
      for(let i=0;i<sides;i++){
        const [p,q]=footprint[i],f=r*size*(tall?between(.941,1.025):between(.89,1.10));
        const l=f*p+r*shear*height,m=f*q;
        const elevation=height+height*p*slope+between(-.051,.051);
        const idx=vert(x+u*l-w*m,y+w*l+u*m,h*elevation,pigment,1,Math.min(1,.47+1.21*height));
        const next=idx+(i===sides-1?1-sides:1);
        if(j)quad(idx-sides,next-sides,next,idx);
        if(top&&i&&i<sides-1)faces.push(start+j*sides,idx,next);
      }
    }
  }
  function cluster(x,y,size,amount,vertical=false){
    for(let i=0;i<amount;i++){
      const s=i===0?1:between(.24,.78);
      const angle=rnd()*tau,dist=size*(1-s)*between(1.38,2.14);
      const r=size*s;
      stone(x+dist*Math.cos(angle),y+dist*Math.sin(angle),r,r*(vertical?between(1.32,2):between(.47,.93)),rnd()*tau,vertical);
    }
  }
  const rush=fx===4||fx===6?[.547,.508,.241]:[.364,.465,.173];
  // Bucket actual blade roots once at mesh creation. No per-frame traversal
  // of individual vertices and no rustle from a bare volcanic shoulder.
  const clumps=new Map();
  function tussock(x,y,h,count,hue=rush){
    const cell=Math.floor(x*.42)*4096+Math.floor(y*.42);
    let c=clumps.get(cell);
    if(!c){c={x:0,y:0,area:0};clumps.set(cell,c)}
    const a=h*h;
    c.x+=x*a;c.y+=y*a;c.area+=a;
    const patch=shade(hue,between(.68,1.25));
    const bend=between(.09,.27)*h;
    for(let i=0;i<count;i++){
      const a=tau*rnd(),s=Math.sin(a),c=Math.cos(a),l=h*between(.43,1);
      const k=Math.sqrt(rnd());
      const X=x+h*k*c*.45,Y=y+h*k*s*.45;
      const w=between(.007,.016),spread=k*l*.54;
      const stem=shade(patch,between(.71,1.26));
      const idx=vert(X+w*s,Y-w*c,-.012,stem,2,.23);
      vert(X-w*s,Y+w*c,-.012,stem,2,.23);
      const px=X+bend*.35+spread*c*.36,py=Y+spread*s*.36;
      vert(px+w*.68*s,py-w*.68*c,l*.64,stem,2,.86,l*.35);
      vert(px-w*.68*s,py+w*.68*c,l*.64,stem,2,.86,l*.35);
      vert(X+bend+spread*c,Y+spread*s,l*(1.-k*.24),stem,2,1,l);
      quad(idx,idx+1,idx+3,idx+2);
      faces.push(idx+2,idx+3,idx+4);
    }
  }
  function flowers(x,y,h){
    const c=[.39,.496,.154];
    const bloom=rnd()<.63?[.891,.861,.727]:[.586,.44,.812];
    const dx=between(-.06,.09),dy=between(-.12,.12);
    const b=vert(x-.007,y,-.01,c,2,.3);
    vert(x+.007,y,-.01,c,2,.3);
    vert(x+dx,y+dy,h,c,2,1,h);
    faces.push(b,b+1,b+2);
    for(let j=0;j<6;j++){
      const a=tau*j/6,co=Math.cos(a),si=Math.sin(a);
      const c=shade(bloom,between(.76,1.19));
      const length=.013+rnd()*.014;
      const l=vert(x+dx,y+dy,h,c,2,.82,h);
      vert(x+dx+.017*co-.009*si,y+dy+.017*si+.009*co,h+.004,c,2,1,h);
      vert(x+dx+length*co,y+dy+length*si,h+.014,c,2,1,h);
      vert(x+dx+.017*co+.009*si,y+dy+.017*si-.009*co,h+.003,c,2,1,h);
      quad(l,l+1,l+2,l+3);
    }
  }
  function cable(a,b,sag,r,c,segments=8,type=4){
    let prev=a;
    for(let n=1;n<=segments;n++){
      const t=n/segments;
      const p=a.map((d,k)=>d+(b[k]-d)*t);
      p[2]-=4*sag*t*(1-t);
      beam(prev,p,r,c,type,5);
      prev=p;
    }
  }
  function fence(x0,x1,side,off,kind){
    const isQuay=kind==='quay',isSteel=kind==='steel',isRail=kind==='rail';
    const h=isQuay?.71:isSteel?.84:isRail?.88:.697;
    let prev;
    for(let x=x0;x<x1;x+=isQuay?3.35:isSteel?2.05:2.39){
      const y=road(x,side,off),top=h+(isRail?between(-.076,.049):0);
      const tone=isQuay?dark:isSteel?zinc:shade(pine,between(.68,1.04));
      beam([x,y,-.03],[x,y,top],isSteel?.021:isQuay?.061:isRail?.045:.033,tone,isQuay||isSteel?4:3,isQuay?9:isSteel?8:4);
      if(isQuay){
        beam([x,y,.016],[x,y,.075],.122,dark,4,8);
        beam([x,y,.535],[x,y,.698],.064,[.756,.123,.084],5,9);
        beam([x,y,.692],[x,y,.724],.079,dark,4,9);
      }
      if(isRail){
        for(const z of [.34,.78])beam([x,y+.056,z],[x,y+.075,z],.016,zinc,4,6);
      }
      if(prev){
        const [X,Y,Z]=prev;
        if(isRail){
          for(const z of [.34,.78])beam([X,Y+.04,z*Z],[x,y+.04,z*top],.031,pine,3,4,.063);
        }else if(isSteel){
          beam([X,Y,Z],[x,y,top],.031,zinc,4,9);
          beam([X,Y,Z*.49],[x,y,top*.49],.015,zinc,4,7);
        }else{
          cable([X,Y,Z*.871],[x,y,top*.871],isQuay?.27:.116,isQuay?.018:.008,isQuay?dark:pine,9,3);
          if(!isQuay)cable([X,Y,Z*.54],[x,y,top*.54],.09,.008,pine,7,3);
        }
      }
      prev=[x,y,top];
    }
  }
  function harbourCleat(x,y){
    beam([x,y,-.03],[x,y,.083],.31,dark,4,9);
    beam([x,y,.056],[x,y,.472],.178,dark,4,13);
    beam([x-.332,y,.454],[x+.332,y,.454],.12,dark,4,12);
    beam([x,y,.47],[x,y,.555],.228,[.784,.48,.12],5,12);
    for(let j=0;j<5;j++){
      let previous;
      for(let n=0;n<=26;n++){
        const t=n/26*tau,r=.259+.016*Math.sin(t*3+j);
        const p=[x+r*Math.cos(t),y+r*Math.sin(t),.166+j*.041+.025*Math.cos(t+j)];
        if(previous)beam(previous,p,.025,pine,3,5);
        previous=p;
      }
    }
    cable([x+.23,y,.213],[x+1.23,y+.38,.024],.068,.024,pine,13,3);
    cable([x+1.23,y+.38,.024],[x+2.33,y+.84,.023],0,.024,pine,13,3);
  }
  function curb(side){
    for(let i=-16;i<16;i++){
      const y=road(i,side),Y=road(i+1,side);
      const c=shade([.422,.414,.417],between(.9,1.19));
      beam([i+.003,y,.017],[i+.997,Y,.017],.071,shade(c,1.22),3,4,.038);
    }
  }
  function streetLight(x,y,slot){
    const s=Math.sign(y),g=q.grade||0;
    const p=(z,a=0)=>[x+Math.sin(g)*z,y-s*a,Math.cos(g)*z];
    beam(p(-.05),p(.22),.143,dark,4,12);
    beam(p(.11),p(.63),.096,dark,4,12);
    beam(p(.59),p(3.68),.055,dark,4,10);
    beam(p(3.68),p(3.94,.96),.038,dark,4,8);
    beam(p(3.892,.79),p(3.892,1.41),.175,dark,4,4,.053);
    beam(p(3.824,.86),p(3.824,1.35),.131,cream,6,4,.016);
    u.streetHeads.value[slot].fromArray(p(3.824,(.86+1.35)*.5));
  }
  const shellRanges=[];
  // In the same local, metric frame as buildVerge. Small groups are recorded for
// orthographic inspections, but render as part of the existing single batch.
const parts=[];
function part(label,make){
  const start=faces.length;
  make();
  if(faces.length>start)parts.push({label,start,count:faces.length-start});
}
// Ring loft. It returns a watertight span between adjacent rings. All profiles
// keep a finite end so textures have a well-defined normal at the end caps.
function rings(n,steps,point,caps=false){
  const first=pos.length/3;
  for(let i=0;i<steps;i++)for(let j=0;j<n;j++){
    const k=point(i,tau*j/n,j),l=k+(j===n-1?1-n:1);
    if(i)quad(k-n,l-n,l,k);
    if(caps&&j>0&&j<n-1&&(i===0||i===steps-1))faces.push(first+i*n,k,l);
  }
}
function sphere3(x,y,z,rx,ry,rz,tint,type=3,count=13){
  const sections=Math.ceil(.644*count);
  rings(count,sections+1,(i,a)=>{
     const b=Math.PI*(i/sections-.5),k=Math.cos(b);
     return vert(x+rx*Math.cos(a)*k,y+ry*Math.sin(a)*k,z+rz*Math.sin(b),tint,type,.745+.255*i/sections);
  })
}
function farmSheep(offset=3.59,horizontal=.193,scale=.001024){
  // Cross sections measured on the flank and end elevations. A separate
  // head, muzzle, neck, ear lofts, tags, hooves and four bent legs, not a card.
  function point(x,y,depth,blend=1,ambient=1){
    const [a,b]=frame(horizontal+scale*(x-768),offset+scale*depth);
    return vert(a,b,(999-y)*scale,[x/1536,y/1024,blend],8,ambient);
  }
  const bevel=(x,degree)=>Math.sign(x)*Math.pow(Math.abs(x),degree);
  function barrel(rows,n=38,jitter=7,cover=true){
    rings(n,rows.length,(i,t,j)=>{
      const [x,top,base,depth,bias=0]=rows[i];
      const e=bevel(Math.sin(t),.86),across=bevel(Math.cos(t),.87);
      const h=(base-top)*.5, y=top+h*(1-e)+between(-jitter,jitter);
      let wet=T.MathUtils.smoothstep(across,-.16,.52);
      if(cover&&x<470&&y<320)wet=0;
      return point(x+between(-jitter,jitter),y,bias+across*(depth+between(-jitter,jitter)),wet,.93+e*.13);
    },true)
  }
  barrel([[198,318,435,12],[208,237,501,86],[237,185,566,134],[269,137,611,187],
   [303,109,656,213],[341,78,685,231],[394,87,702,244],[439,101,713,259],[493,131,718,268],
   [565,165,734,282],[655,159,719,289],[742,156,722,308],[807,161,738,302],
   [879,148,743,296],[956,131,746,292],[1023,121,737,284],[1103,117,727,277],[1180,132,713,258],
   [1253,155,717,232],[1306,196,696,191],[1345,239,659,155],[1369,331,622,91],[1374,411,553,38],[1376,439,507,11]]);
  for(const [x,dir,back,offset] of [[451,-1,-149,14],[534,-1,147,0],[1122,1,-161,11],[1259,1,142,0]]){
    const table=[[.06,582,96],[.11,674,77],[.25,761,53],[.3,804,37],[.33,858,34],[.44,925,34],[.52,953,41],[.66,978,37],[1.,1000,35]];
    rings(18,table.length,(i,t)=>{
      const [k,y,r]=table[i],sole=i>5;
      const X=x+dir*(1-k)*49-40*k+(sole?-13:0)+Math.cos(t)*r;
      const Y=y-offset+(sole?Math.cos(t)*2:between(-2.5,2.5));
      return point(X,Y,back+Math.sin(t)*r*.775,sole?-2:back>0?.95:0,sole?.29:.66);
    },true);
  }
  // The animal turns its head to look down the lens; cheeks project farther
  // towards the road than its eyes. Compact rings carry the facial texture.
  const mask=[[105,182,151,139],[221,171,147,133],[290,157,137,126],[335,153,118,110],
    [363,152,99,76],[388,175,72,68],[412,216,62,71],[434,257,56,58],[448,266,46,39],[453,269,36,25],[456,269,12,10]];
  rings(40,mask.length,(i,t)=>{
    const [d,c,rx,ry]=mask[i],y=c+ry*Math.sin(t);
    const x=338+rx*Math.cos(t)*(1-.24*Math.sin(t));
    return point(x,y,d,Math.min(1,i*.75),1);
  },true);
  for(const side of [-1,1]){
    const ear=[[89,117,29,26],[125,113,37,39],[157,103,39,29],[191,99,26,16],[202,98,7,6]];
    rings(18,ear.length,(i,t)=>{
      const [k,y,r,h]=ear[i];
      return point(335+side*k,y+r*Math.sin(t),248+.13*k+h*Math.cos(t),1);
    },true);
    const tagX=335+side*135;
    for(const [u,w] of [[-12,-7],[12,-7],[14,24],[-14,24]])point(tagX+u,112+w,305,1);
    const j=pos.length/3-4;quad(j,j+1,j+2,j+3);
  }
  // Fringes hang down in broken groups. They are part of the mesh silhouette.
  for(let strand=0;strand<(low?280:560);strand++){
    const x=between(351,1322),phase=rnd(),y=phase>.18?between(463,674):between(220,513);
    const bulge=Math.max(.26,1.-Math.pow((x-812)/626,4.));
    const d=(rnd()>.28?1:-1)*Math.sqrt(Math.max(.01,1.-Math.pow((y-429)/338,2)))*279*Math.sqrt(bulge);
    const l=between(41,106),w=between(3,9),dx=between(-18,15);
    const k=point(x-w,y,d,.7,.95);
    point(x+w,y,d,.7,.95);point(x+dx+w*.5,y+l*.54,d+9,.73,.88);
    point(x+dx-w*.5,y+l*.52,d+9,.7,.83);point(x+dx-7,y+l,d+16,.54,.76);
    quad(k,k+1,k+2,k+3);faces.push(k+2,k+3,k+4);
  }
}
function pierWare(){
  const hemp=[.49,.385,.251],twine=[.17,.285,.235],tarnish=[.224,.161,.103],enamel=[.96,.452,.135];
  // Two slightly misaligned creels on a stack adjacent to the fishing boat.
  function pot(x0,y0,z0,twist){
    const to=(x,y,z)=>[x0+Math.cos(twist)*x-Math.sin(twist)*y,y0+Math.sin(twist)*x+Math.cos(twist)*y,z0+z]
    const corner=(ix,iy,h)=>to(ix*(.582-.067*h),iy*(.41-.071*h),h*.548);
    for(const side of [-1,1]){
      for(const other of [-1,1]){
        beam(corner(side,other,0),corner(side,other,1),.021,hemp,3,7);
      }
      for(const f of [0,.5,1]){
        beam(corner(-1,side,f),corner(1,side,f),.018,hemp,3,8);
        beam(corner(side,1,f),corner(side,-1,f),.017,hemp,3,8);
      }
      const steps=low?12:19;
      for(let i=0;i<=steps;i++){
        const f=2*i/steps-1;
        const rope=shade(twine,between(.79,1.45));
        beam(corner(f,side,0),corner(f+.05,side,1),.006,rope,3,4);
        beam(corner(side,f,0),corner(side,f+.05,1),.0055,rope,3,4);
        beam(corner(f,-1,1),corner(f,1,1),.005,rope,3,4);
        if(!(i%2)){
          beam(corner(-1,side,i/steps),corner(1,side,i/steps),.005,rope,3,4);
          beam(corner(side,-1,i/steps),corner(side,1,i/steps),.006,rope,3,4);
        }
      }
    }
    for(let n=0;n<3;n++){
      const p=to(between(-.37,.37),between(-.212,.212),.223);
      sphere3(...p,.145,.145,.141,n===2?tarnish:enamel,5);
    }
  }
  part('Creel',()=>{
    pot(2.16,-8.47,.008,.111);pot(2.124,-8.47,.556,.082);
  });
  part('Stack',()=>{
    pot(10.54,-7.36,.005,1.39);pot(10.32,-8.61,.009,1.38);
    pot(10.47,-7.95,.561,1.402);
  });
  // A ground-hugging drift of coiled nets with floats caught in it.
  const h=(x,y)=>.084+.49*Math.exp(-Math.pow((x+1.89)*.77,2)-Math.pow((y+9.04)*1.45,2))+
        .38*Math.exp(-Math.pow((x-.814)*.88,2)-Math.pow((y+9.55)*1.95,2))
  part('Net',()=>{
    for(let i=0;i<(low?60:122);i++){
      let prev=null;
      const shift=between(-2.7,1.51),depth=between(-9.98,-8.85),r=between(.257,.712),phase=rnd()*tau;
      const colour=shade(i%19?twine:hemp,between(.57,1.64));
      const radius=between(.006,.021);
      for(let j=0;j<=22;j++){
        const a=tau*j/22,x=shift+r*Math.cos(a),y=depth+r*(.4+.18*Math.cos(4*a+phase))*Math.sin(a);
        const z=h(x,y)+.092+.037*Math.sin(3*a+phase)+.068*Math.sin(7*x+phase);
        const cur=[x,y,z];
        if(prev)beam(prev,cur,radius,colour,3,5);
        prev=cur;
      }
    }
  });
  part('Cork',()=>{
    for(const [x,y,r] of [[-1.31,-9.08,.227],[-1.67,-9.11,.185],[.351,-9.334,.183],[1.23,-9.15,.154]]){
      const z=h(x,y)+.132;
      sphere3(x,y,z,r,r,r,enamel,5,21);
      for(const dir of [-1,1]){
        for(let i=0;i<=2;i++){
          let prev=null;
          for(let j=0;j<=24;j++){
            const a=tau*j/24,b=dir*.62+i*1.1;
            const cur=[x+(r+.006)*Math.cos(a)*Math.cos(b),y+(r+.006)*Math.cos(a)*Math.sin(b),z+(r+.006)*Math.sin(a)];
            if(prev)beam(prev,cur,.0067,twine,3,5);
            prev=cur;
          }
        }
      }
    }
  });
}
// Stone base, border and mooring hardware are in metres in the same reference
// frame as the net loft. Nothing is projected onto the sky or the vehicle.
function workingQuay(){
  const rust=[.283,.195,.134],iron=[.142,.147,.151],warning=[.912,.549,.118];
  part('Quay edge',()=>{
    function edge(ax,ay,bx,by,num,setback){
      const len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len;
      const at=(x,y,z)=>[ax+ux*x-uy*y,ay+uy*x+ux*y,z];
      const post=(a,b,r,c,n=6,d=r)=>beam(at(...a),at(...b),r,c,4,n,d);
      const cnt=Math.ceil(len/1.794);
      const step=len/cnt;
      for(let n=0;n<cnt;n++){
        const start=step*n+.004,end=step*(n+1)-.004;
        const h=between(.062,.079);
        const concrete=shade([.466,.452,.424],between(.741,1.04));
        beam(at(start,0,h),at(end,0,h),.197,concrete,3,4,h+.028);
        post([start,-.2,.132],[end,-.2,.132],.03,rust,4,.061);
        if(n%4===1){
          beam(at(start+.05,.023,.176),at(end-.04,.023,.176),.147,iron,3,4,.029);
          for(const x of [start+.14,end-.15]){
            post([x,.018,.177],[x,.018,.218],.038,rust);
          }
        }
      }
      for(let k=0;k<num;k++){
        const x=len*(k+setback)/num;
        post([x,.32,.008],[x,.32,.072],.293,iron,8);
        post([x,.32,.067],[x,.32,.448],.124,iron,13);
        post([x-.197,.32,.374],[x+.197,.32,.374],.114,warning,12);
        post([x,.32,.32],[x,.32,.49],.161,warning,12);
        post([x,.32,.372],[x,.32,.518],.141,rust,12);
        if(low||k%2===0)continue;
        // Fenders and mooring rings with a rounded profile and steel ties.
        const dx=x+1;
        rings(8,23,(i,t)=>{
          const a=i/22*tau,r=.318+.109*Math.cos(t);
          return vert(...at(dx+r*Math.sin(a),-.253+.125*Math.sin(t),.036+r*Math.cos(a)),[.083,.084,.088],3,.68+.21*Math.cos(t));
        });
        for(const a of [-1,1])post([dx+a*.33,-.216,.15],[dx+a*.168,-.33,.346],.019,rust);
      }
    }
    edge(-25.6,-23.68,26.4,-23.68,8,.32);
    edge(26.4,-23.68,26.4,12.45,6,.65);
    edge(-25.6,12.45,-25.6,-23.68,6,.49);
    edge(26.4,12.45,-25.6,12.45,7,.43);
  });
  part('Crates',()=>{
    const bin=(x,y,angle,scale,z)=>{
      const co=Math.cos(angle)*scale,si=Math.sin(angle)*scale;
      const at=(a,b,c)=>[x+a*co-b*si,y+a*si+b*co,z+c*scale];
      const board=(a,b,r,d,t,type=3)=>beam(at(...a),at(...b),scale*r,t,type,4,d*scale);
      const grain=[.535,.425,.289];
      for(let j=-1;j<=1;j++)board([-.57,j*.39,.039],[.57,j*.39,.039],.074,.057,pine);
      board([-.564,0,.102],[.564,0,.102],.486,.032,shade(grain,.54));
      for(const side of [-1,1]){
        for(let n=0;n<5;n++){
          const h=.181+n*.129;
          board([-.57,.466*side,h],[.57,.466*side,h],.028,.063,shade(grain,between(.67,1.1)));
          board([side*.537,-.44,h],[side*.537,.44,h],.028,.063,shade(grain,between(.76,.97)));
        }
        for(const s of [-1,1]){
          board([.469*s,.424*side,.125],[.469*s,.424*side,.781],.048,.041,pine);
          board([-.57,.496*side,.47+s*.227],[.57,.496*side,.47+s*.227],.012,.022,rust,4);
          board([.57*side,-.495,.47+s*.227],[.57*side,.495,.47+s*.227],.012,.022,rust,4);
        }
      }
    };
    bin(9.61,-11.27,-.259,1.19,0);
    bin(9.19,-12.45,-.484,.84,0);
    bin(9.64,-11.26,-.237,.97,.905);
    bin(-12.77,-5.38,-.56,1.12,0);
    bin(-11.62,-5.82,-.377,.85,0);
    for(const [x,y] of [[8.86,-10.58],[9.29,-10.36],[-11.29,-5.08]]){
      sphere3(x,y,.219,.23,.23,.23,warning,3,11);
      beam([x+.048,y,.394],[x+.085,y,.481],.066,iron,3,7);
    }
  });
}
function garden(){
  part('Basalt garden wall',()=>{
    // Step the courses up the street and leave the entrance path free.
    const line=(start,end,y)=>{
      let run=start;
      for(let k=0;k<4;k++){
        run=start;
        const h=.188*k;
        while(run+.03<end){
          const nx=Math.min(end,run+between(.298,.91));
          const tint=shade([.336,.307,.269],between(.61,1.28));
          const at=y+between(-.03,.032);
          beam([run,at,h+.061],[nx-.008,at,h+.061],.227,tint,1,4,.105);
          if(k===3){
            beam([run,at,.784],[nx-.008,at,.784],.245,[.444,.458,.391],1,4,.083);
          }
          run=nx;
        }
      }
      for(let j=start+.47;j<end-.12;j+=between(.38,.872)){
        const at=y-.457;
        for(let i=0;i<6;i++){
          const size=between(.169,.359);
          const X=j+between(-.29,.29),Y=at+between(-.37,.21),h=between(.79,1.135);
          const col=shade([.28,.354,.18],between(.614,1.31));
          const x=X+between(-.03,.03);
          beam([X,Y,-.023],[x,Y,h],.042,pine,3,5);
          sphere3(x,Y,h,size,size*.79,size*1.28,col,2,8);
          if(!low)for(let l=0;l<8;l++){
            const a=between(.0,tau),r=size*between(.71,1.13);
            const cx=x+r*Math.cos(a),cy=Y+r*Math.sin(a),cz=h+size*between(-.55,.92);
            const p=vert(cx-.051,cy-.033,cz-.074,col,2,.71);
            vert(cx+.044,cy+.023,cz-.044,col,2,.867);
            vert(cx+.032,cy-.061,cz+.083,shade(col,1.24),2,.911);
            faces.push(p,p+1,p+2);
          }
        }
      }
    };
    line(1.08,10.58,-6.73);
    line(13.07,28.21,-6.73);
  });
}

// Neutral trousers and boots. Pivots in metres are also consumed by the IK
// solver. The knee goes from the thigh to the shin with a three-ring blend.
// Texture coordinates follow the segment lengths, never the animated camera.
function walkingLegs(){
  const {X,Y,angle,kind}=cast,c=Math.cos(angle),s=Math.sin(angle);
  const rain=kind==='rain',port=kind==='port',f=rain||port?-1:1;
  const top=rain?.885:port?.881:.96;
  const size=rain?1:port?1.035:1.041,ankle=.092*size;
  const span=(port?.099:.076)*size;
  const shoe=[.18,.16,.147],edge=[.207,.192,.172],sole=[.096,.091,.087];
  Object.assign(cast,{top,ankle,span,size,f});
  function point(x,y,z,tint,type,ao){
    return vert(X+c*x-s*y,Y+s*x+c*y,z,tint,type,ao);
  }
  for(const sign of [-1,1]){
    const j=sign===-1?8:11,y=sign*span;
    const tiers=[[.006,.083,.078],[.12,.088,.083],[.29,.087,.078],
      [.411,.077,.069],[.472,.073,.071],[.499,.077,.072],[.538,.071,.067],
      [.573,.065,.064],[.67,.073,.064],[.75,.072,.066],
      [.86,.063,.055],[.951,.067,.058],[.968,.071,.065],[1,.056,.052]];
    rings(15,tiers.length,(i,a)=>{
      const [u,d,w]=tiers[i],z=top+(ankle-top)*u;
      const b=Math.sin(a),k=Math.cos(a);
      const noise=1+.047*Math.sin(a*4.+u*65.)+.044*Math.cos(7*a+u*19);
      const r=(port?1.066:1)*size*noise*(.816+.184*T.MathUtils.smoothstep(u,.013,.257));
      const uv=rain?[1186+12*u+21*k,741+137*u,0]:port?[1075+130*u+23*k,397+220*u,(320+sign*32+b*19)/724]:[273+9*u+k*10,845+88*u,.45];
      uv[0]/=port?2172:1536;uv[1]/=port?724:1024;
      joint(j,T.MathUtils.smootherstep(u,.414,.569));
      return point(k*d*r,y+w*r*b,z,uv,rain?10:port?12.33:21,(.77+.105*noise)*(.87+.13*k)*(.83+.17*Math.cos(a*2.)));
    },true);
    const bootPart=x=>joint(x>.11?(sign===-1?18:19):j+2);
    // Separate heel and raised toe. Z=0 is the contact plane of the lane.
    rings(16,6,(i,a)=>{
      const [h,rx,ry,dx]=[[.017,.136,.058,.056],[.029,.139,.06,.056],[.052,.137,.061,.055],
                         [.073,.128,.062,.047],[.105,.086,.061,.012],[.152,.057,.053,-.005]][i];
      const k=Math.cos(a),b=Math.sin(a),x=f*(dx+rx*k)*size;
      bootPart(dx+rx*k);
      return point(x,y+b*ry*size*(1.+k*.091),size*(h+.009*Math.max(k,0)),i===0?edge:shoe,3,1.02+.105*k);
    },true);
    rings(16,3,(i,a)=>{
      const k=Math.cos(a),b=Math.sin(a);
      bootPart(.056+.14*k);
      return point(f*(.056+.14*k)*size,y+.061*size*b*(1.+k*.091),size*(.014*i+.012*Math.max(k-.47,0)),i===2?edge:sole,3,.781);
    },true);
  }
  joint(0);
}

// Metric construction in a plumb frame. Distance along the street is not
// elevation: the sole follows the slope, the ridge follows the horizontal.
// Each UV island has duplicate attributes, never independent corner positions.
function timberHouse(x,y,yaw,L,D,H,attic,style){
  const red=style!=='green',village=style==='town',shed=['sea','salt','blue'].includes(style);
  const A=L/2,B=D/2,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const slope=q.grade||0,S=Math.sin(slope),C=Math.cos(slope);
  const height=(a,b)=>Math.tan(slope)*(cs*a-sn*b);
  const foot=Math.tan(Math.abs(slope))*(Math.abs(cs)*A+Math.abs(sn)*B)+.028;
  const ridge=H+attic;
  function point(a,b,z){
    const along=cs*a-sn*b;
    return [x+along*C+(z+foot)*S,y+a*sn+b*cs,(z+foot)*C-along*S];
  }
  const mat=shed?({sea:14,salt:15,blue:16})[style]:village?11:9;
  const tex=(p,u,v,l=0,ao=1)=>vert(...point(...p),[u/1536,v/1024,l],mat,ao);
  const timber=(a,b,size,c=cream,kind=3,n=4,deep=size)=>beam(point(...a),point(...b),size,c,kind,n,deep);
  const joint=[.262,.241,.218],flashing=red?[.489,.449,.396]:[.238,.252,.267];
  const trim=red?[.728,.643,.542]:[.781,.71,.628];
  const [left,right,bottom,head,g1,g2,peak,rail,base]=red?
       [48,1028,480,224,1103,1486,64,222,452]:[56,991,514,182,1075,1477,47,195,463];
  const f0=(bottom-base)/(bottom-head)*H;
  const grade=(a,b)=>height(a,b)-foot-.06;
  const roofT=.118,lip=red?.191:.23;
  const extA=A+lip,extB=B+lip,eave=H-lip*attic/B;
  const pav=(a,b)=>[a,b,grade(a,b)];
  function skin(p1,p2,p3,p4,u0,v0,u1,v1,kind=0,ao=1,reverse=false){
    const a=tex(p1,u0,v0,kind,ao),b=tex(p2,u1,v0,kind,ao),c=tex(p3,u1,v1,kind,ao),d=tex(p4,u0,v1,kind,ao);
    if(reverse)quad(a,d,c,b);else quad(a,b,c,d);
  }
  // The ten surfaces of the masonry and plank shell. End walls, triangle and
  // slope have exactly the same dimensions and use exactly the same eaves.
  const beg=faces.length;
  for(const s of [-1,1]){
    const a=s*A,b=s*B;
    skin(pav(a,b),pav(-a,b),[-a,b,f0],[a,b,f0],red?270:136,bottom-5,red?972:712,base+8,0,.85);
    const flip=!red&&s>0;
    skin([a,b,f0],[-a,b,f0],[-a,b,H],[a,b,H],flip?right:left,base,flip?left:right,head);
    skin(pav(a,-b),pav(a,b),[a,b,f0],[a,-b,f0],g1+8,bottom-5,g2-8,base+7,0,.826);
    skin([a,-b,f0],[a,b,f0],[a,b,H],[a,-b,H],g1,base,g2,rail);
    faces.push(tex([a,-b,H],g1,rail),tex([a,b,H],g2,rail),tex([a,0,ridge],(g1+g2)*.5,peak));
    skin([-A,b,H],[A,b,H],[A,0,ridge],[-A,0,ridge],320,958,1213,771,1,.73,s>0);
  }
  skin(pav(-A,B),pav(A,B),pav(A,-B),pav(-A,-B),left,bottom,right,base,0,.5);
  const end=faces.length;
  // Separate closed sheet-metal assembly including the underside, the
  // full thickness at the two verges and a single shared ridge line.
  for(const s of [-1,1]){
    const b=s*extB;
    const rug=red?[257,1278,958,759]:[283,1247,968,775];
    const [u,v,c,d]=rug;
    skin([-extA,b,eave+roofT],[extA,b,eave+roofT],[extA,0,ridge+roofT],[-extA,0,ridge+roofT],u,c,v,d,1,1,s>0);
    skin([-extA,b,eave],[extA,b,eave],[extA,0,ridge],[-extA,0,ridge],u,c,v,d,1,.38,s<0);
    skin([-extA,b,eave],[extA,b,eave],[extA,b,eave+roofT],[-extA,b,eave+roofT],u,c,v,c-8,1,.62,s>0);
    for(const a of [-extA,extA]){
      skin([a,b,eave],[a,0,ridge],[a,0,ridge+roofT],[a,b,eave+roofT],u,c,u+7,d,1,1,s*a>0);
    }
  }
  // Expose index ranges in debug geometry for topology checks.
  const post=faces.length;
  shellRanges.push({beg,end,post,x,y,yaw,A,B});
  const windowFace=(s,side,u0,v0,u1,v1,door=false)=>{
    const ex=side?g1:left,en=side?g2:right,h=side?rail:head;
    const proj=(u,z,depth=0)=>{
      const t=2*(u-ex)/(en-ex)-1;
      return side?[s*(A+depth),t*s*B,z]:[(!red?1:-s)*t*A,s*(B+depth),z];
    };
    // The side window in the loft of the storehouse straddles the plate.
    const z=u=>u>=h?f0+(base-u)*(H-f0)/(base-h):H+(h-u)*attic/(h-peak);
    const low=door?Math.max(.01,(bottom-v1)*f0/(bottom-base)):z(v1),high=z(v0);
    const f=(i,j,k)=>proj(i,j,k);
    const leftEdge=f(u0,low,.042),rightEdge=f(u1,low,.042);
    skin(leftEdge,rightEdge,f(u1,high,.042),f(u0,high,.042),u0,v1,u1,v0,door?3:2+.012*(Math.floor(u0/5)%11));
    const plank=door?.055:.031;
    for(const edge of [u0,u1]){
      timber(f(edge,low,.027),f(edge,high,.027),plank,trim);
    }
    for(const top of [false,true]){
      const pos=top?high:low;
      timber(f(u0-3,pos,.052),f(u1+3,pos,.052),top?.086:.097,trim,3,4,.032);
      timber(f(u0,pos-.041,.043),f(u1,pos-.041,.043),.056,joint,3,4,.011);
    }
    if(!door){
      const at=(u0+u1)/2;
      timber(f(at,low,.056),f(at,high,.056),.015,trim);
      for(const h of red?[.36,.64]:[.59]){
        const v=low+(high-low)*h;
        timber(f(u0,v,.05),f(u1,v,.05),.013,trim);
      }
    }else{
      const centre=(u0+u1)*.5;
      const h=grade(...f(centre,0,.22))+.055;
      const count=Math.max(1,Math.round((low-h-.05)/.174));
      const rise=(low-h)/count;
      for(let i=0;i<count;i++){
        const top=low-i*rise,btm=Math.min(grade(...f(u0-7,0,i*.262)),grade(...f(u1+7,0,i*.262)))-.05;
        const r=(top-btm)*.5,center=btm+r;
        timber(f(u0-7,center,.155+i*.262),f(u1+7,center,.155+i*.262),.161,slate,3,4,r);
        timber(f(u0-8,top,.165+i*.262),f(u1+8,top,.165+i*.262),.164,[.364,.35,.326],3,4,.025);
      }
      const handle=red?u1-13:centre-7;
      timber(f(handle,low+.86,.082),f(handle,low+1.04,.082),.02,flashing,4,7);
    }
  }
  for(const s of [-1,1]){
    if(red){
      for(const u of [335,604,869])windowFace(s,false,u-43,255,u+43,354);
      windowFace(s,false,116,292,203,468,true);
      windowFace(s,true,1252,128,1336,216);
    }else{
      for(const u of [246,460,670,864])windowFace(s,false,u-42,198,u+42,302);
      for(const u of [246,460,670])windowFace(s,false,u-42,335,u+42,444);
      windowFace(s,false,812,328,915,494,true);
      for(const u of [1205,1365])for(const z of [164,330])windowFace(s,true,u-38,z,u+38,z+111);
    }
    if(shed&&s===(style==='blue'?-1:1)){
      // Pair of warm windows set into the near gable, with their own sill.
      const rows=style==='salt'?[.0]:[-.397,.397];
      for(const side of rows){
        const lo=H*.283,hi=H*.727,n=B*side,w=Math.min(.632,.244*B);
        const a=s*(A+.048);
        skin([a,n-w,lo],[a,n+w,lo],[a,n+w,hi],[a,n-w,hi],292,358,379,254,2);
        for(const u of [n-w,n+w])timber([a,u,lo],[a,u,hi],.045,trim);
        for(const v of [lo,hi])timber([a,n-w-.083,v],[a,n+w+.083,v],.068,trim,3,4,.048);
        timber([a+s*.019,n,lo],[a+s*.019,n,hi],.018,trim);
        for(const z of [.35,.63]){
          const h=lo+(hi-lo)*z;
          timber([a+s*.012,n-w,h],[a+s*.012,n+w,h],.017,trim);
        }
      }
    }
    const a=s*A,b=s*B,edge=s*extB;
    // The water table stops against the door jambs on both facades.
    const postU=u=>(!red?1:-s)*(2*(u-left)/(right-left)-1)*A;
    const jambs=(red?[116,203]:[812,915]).map(postU).sort((l,r)=>l-r);
    timber([-A-.025,b,f0],[jambs[0]-.02,b,f0],.043,trim,3,4,.034);
    timber([jambs[1]+.02,b,f0],[A+.025,b,f0],.043,trim,3,4,.034);
    timber([a,-B,f0],[a,B,f0],.048,trim,3,4,.034);
    for(const v of [-B,B])timber([a,v,f0],[a,v,H+.02],.055,red?trim:flashing);
    for(const v of [-extA,extA]){
      timber([v,edge,eave+.052],[v,0,ridge+.052],.055,trim,3,4,.083);
      timber([v,edge,eave+.121],[v,0,ridge+.121],.065,flashing,4,4,.013);
    }
    timber([-extA,edge,eave-.017],[extA,edge,eave-.017],.065,flashing,4,10);
    const nx=s*(A-.31),fy=s*(B+.094);
    const boot=grade(nx,fy)+.214;
    const jointA=[nx,edge,eave-.017],jointB=[nx,edge,eave-.163],jointC=[nx,fy,eave-.34],jointD=[nx,fy,boot];
    for(const [p,r] of [[jointA,jointB],[jointB,jointC],[jointC,jointD],[jointD,[nx,fy+s*.133,boot-.078]]])timber(p,r,.052,flashing,4,10);
    for(let u=boot+.091;u<eave-.31;u+=1.74)timber([nx,fy,u],[nx,fy,u+.042],.063,zinc,4,10);
    // Red zinc sheets already contain their own measured corrugations.
    // Two overlaid regular grids alias badly during a slow lateral move.
    if(!low&&!red){
      const seams=36;
      for(let j=1;j<seams;j++){
        const u=extA*(2*j/seams-1);
        timber([u,edge,eave+roofT],[u,0,ridge+roofT], .014,flashing,4,4,.026);
      }
    }
  }
  timber([-extA-.062,0,ridge+roofT],[extA+.062,0,ridge+roofT],.071,flashing,4,10);
  if(!red||village||style==='sea'){
    const x0=L*.235,y0=-B*.36;
    timber([x0,y0,H],[x0,y0,ridge+.664],.249,[.285,.264,.261],3);
    timber([x0,y0,ridge+.572],[x0,y0,ridge+.683],.319,dark,4);
    timber([x0,y0,ridge+.682],[x0,y0,ridge+.867],.154,dark,4,11);
    timber([x0,y0,ridge+.866],[x0,y0,ridge+.902],.191,flashing,4,11);
  }
}
// An independent passer-by. The reference gives the coat its wet weave and
// edge light. It never cuts a silhouette into the wall or the shadow pass.
function rainWalk(X,Y){
  // Apply the street grade just once at the hip, shared by the coat and legs.
  const p=(x,y,z)=>[X+x,Y+y,z];
  const boots=[.061,.047,.039];
  const pole=[.166,.137,.084],scarf=[.154,.122,.095];
  const rod=(a,b,r,c,n=10)=>beam(p(...a),p(...b),r,c,3,n);
  // Three-view mapping for the articulated clothing. The medial axis is
  // slightly forward of the hips. Silhouettes stay rounded at grazing views.
  function limb(profile,n=24,hem=false,elbow=false){
    rings(n,profile.length,(i,t)=>{
      const [z,cx,cy,depth,width,u,v,arc,side=0]=profile[i];
      const c=Math.cos(t),s=Math.sin(t),f=1+.016*Math.sin(6*t-z*4)+.012*Math.cos(9*t+z*7);
      const x=cx+depth*c*f,y=cy+width*s*f;
      if(hem)joint(6,T.MathUtils.smootherstep(z,.541,.928));
      if(elbow)joint(2,1-T.MathUtils.smootherstep(z,1.021,1.178));
      const tex=u+s*arc;
      const alt=side?side+depth*c*421:0;
      return vert(...p(x,y,z),[tex/1536,v/1024,alt/1536],10,.94+.04*Math.cos(7*t+z));
    },true);
  }
  joint(0);
  limb([
    [.487,.009,0,.19,.242,319,709,126,762],[.517,.009,0,.188,.24,319,689,121,766],
    [.599,.007,0,.187,.235,319,652,117,766],[.666,.007,0,.186,.23,319,620,114,766],
    [.769,.007,0,.171,.216,318,568,107,765],[.851,.005,0,.156,.195,318,512,101,761],[.994,.002,0,.143,.18,316,437,93,759],
    [1.096,-.003,0,.132,.166,316,380,84,749],[1.157,-.003,0,.138,.174,316,346,87,751],
    [1.305,-.023,0,.142,.193,316,262,91,757],[1.391,-.025,0,.121,.191,316,213,94,751],
    [1.423,-.028,0,.114,.171,316,196,89,751],[1.47,-.033,0,.091,.119,316,169,59,749]
  ],40,true);
  // One recessed face. The cap and the wool collar have independent swatches.
  // In profile the nose is a projection of the same mesh, not another portrait.
  joint(1);
  const fabric=(x,y,z,u,v,ao)=>vert(...p(x,y,z),[u/1254,v/1254,.77],23,ao);
  const head=[// z, front plane, back of cranium, cheek width, plate y
    [1.474,-.111,-.013,.026,182],[1.484,-.136,.024,.044,177],
    [1.495,-.145,.041,.053,172],[1.511,-.146,.057,.063,164],
    [1.522,-.147,.062,.069,159],[1.532,-.145,.068,.073,154],
    [1.540,-.144,.069,.075,150],[1.550,-.144,.071,.077,145],
    [1.560,-.144,.073,.078,140],[1.571,-.143,.075,.079,135],
    [1.582,-.142,.077,.080,130],[1.603,-.144,.08,.081,120],
    [1.634,-.146,.073,.081,106],[1.661,-.131,.056,.064,92],
    [1.681,-.095,.011,.045,83],[1.689,-.045,-.030,.014,79]];
  rings(52,head.length,(i,t)=>{
    const [z,front,back,w,h]=head[i],c=Math.cos(t),s=Math.sin(t);
    const y=w*s,dx=Math.max(0,c),at=(z-1.55);
    const nose=(.021*Math.exp(-at*at/.000135)+.012*Math.exp(-((at-.016)**2)/.00058))*
               Math.exp(-y*y/.000172)*dx;
    const x=front+(back-front)*(.5-.5*c)-nose;
    return vert(...p(x,y,z),[(320-y*928)/1254,Math.max(716,796+(h-150)*2.43)/1254,c],24,
        (.49+.41*T.MathUtils.smoothstep(c,-.056,.86))*(.13+.87*T.MathUtils.smoothstep(1.612-z,0,.041)));
  },true);
  // The rear panel folds over the crown, rounds the brow, then rolls back
  // underneath the hood. All of the visible rim samples raincloth only.
  const hood=[
   [.104,1.578,.004,.009,.00,0],[.103,1.582,.060,.098,.00,.15],
   [.079,1.593,.091,.13,.002,.29],[.029,1.603,.11,.151,.007,.39],
   [-.035,1.60,.121,.159,.016,.49],[-.085,1.586,.132,.148,.022,.61],
   [-.126,1.565,.137,.135,.037,.74],[-.161,1.541,.14,.096,.048,.89],
   [-.173,1.533,.14,.088,.052,.96],[-.178,1.53,.138,.085,.053,1],
   [-.178,1.53,.129,.072,.052,.99],[-.164,1.539,.109,.065,.042,.98],
   [-.136,1.539,.089,.066,.021,.965],[-.101,1.552,.078,.071,.01,.94],
   [-.067,1.55,.048,.049,.006,.93],[-.046,1.55,.005,.005,0.,.92]];
  rings(56,hood.length,(i,t)=>{
    const [cx,cz,ry,rz,lean,b]=hood[i],s=Math.sin(t),c=Math.cos(t);
    const x=cx-lean*c+.0033*Math.sin(4*t+5*b);
    const y=ry*s*(1.-.16*c+.015*Math.sin(t*8+3*b));
    const z=cz+rz*c-.0035*Math.sin(5*t+3*b);
    const seam=.93+.065*Math.cos(9*t+b)+.07*Math.cos(14*b);
    const v=1007+142*b+42*s;
    const u=139+33*c+4*Math.sin(b*6.28);
    return fabric(x,y,z,u,v,i>9?Math.max(.18,.38-.11*(i-10)):i===9?.59:seam*.884);
  },true);
  joint(0);
  const wool=[[1.354,.099,.128],[1.372,.126,.157],[1.405,.128,.145],[1.426,.14,.151],[1.458,.139,.146],[1.473,.148,.145],[1.506,.139,.13],[1.498,.095,.10]];
  rings(42,wool.length,(i,t)=>{
    const [z,d,w]=wool[i],s=Math.sin(t),c=Math.cos(t);
    return fabric(-.035+d*c,w*s,z+.024*c+.011*s+.004*Math.sin(4*t+i*.1),
                  315+89*s,949-i*8.5+8*s,.98-.16*(i===2||i===4));
  },true);
  // Split sleeves and the diagonally raised arm.
  joint(2);
  limb([[.817,-.064,-.273,.065,.039,166,521,19,744],[.856,-.051,-.274,.063,.048,166,503,23,751],
        [1.047,.002,-.254,.069,.055,185,397,26,761],[1.130,.018,-.245,.082,.059,192,355,28,769],
        [1.31,-.011,-.206,.083,.062,210,252,32,778],[1.382,-.018,-.186,.067,.054,229,217,29,781],
        [1.417,-.018,-.167,.027,.027,226,207,14,769]],24,false,true);
  joint(14);
  limb([[1.037,-.076,.216,.038,.033,432,373,12],[1.07,-.059,.233,.102,.062,433,356,32],
        [1.128,-.036,.227,.092,.063,433,334,30],[1.317,-.012,.206,.084,.065,412,249,31],
        [1.391,-.031,.183,.069,.054,402,211,24],[1.416,-.029,.16,.035,.028,400,206,14]]);
  joint(15);
  limb([[1.063,-.081,.218,.055,.046,442,356,24],[1.117,-.147,.166,.079,.075,448,341,19],
        [1.184,-.204,.116,.054,.05,440,325,20],[1.23,-.225,.091,.043,.044,445,319,17]]);
  const glove=[.15,.108,.084];
  joint(16);
  sphere3(...p(-.071,-.274,.794),.045,.03,.071,glove,3,13);
  rod([-.078,-.25,.802],[-.112,-.247,.77],.013,glove);
  joint(17);
  sphere3(...p(-.224,.098,1.25),.045,.042,.054,glove,3,14);
  for(let i=0;i<4;i++){
    const z=1.216+.0195*i;
    rod([-.251,.085,z],[-.269,.115,z+.005],.0112,glove,8);
    rod([-.269,.115,z+.005],[-.239,.137,z+.011],.0107,glove,8);
  }
  rod([-.253,.077,1.242],[-.253,.108,1.284],.014,glove);
  walkingLegs();
  joint(5);
  limb([[.817,.088,-.187,.036,.051,218,530,21,860],[.868,.101,-.191,.071,.099,235,501,38,861],
        [1.008,.113,-.177,.068,.097,242,429,41,862],[1.045,.111,-.168,.028,.072,248,420,28,853]]);
  joint(0);
  rod([.049,.112,1.418],[.146,-.143,1.026],.011,scarf,8);
  // Shaft stays forward of the hood even in a gust. Grip, ferrule and ribs
  // share the same rotation about the wrist.
  joint(4);
  rod([-.234,.11,1.12],[-.212,.09,1.946],.0074,pole);
  rod([-.234,.11,1.118],[-.230,.106,1.277],.013,boots);
  // Twelve radial seams, curved gores and metal tips.
  const umbrella=(b,r)=>[-.212+.561*r*Math.cos(b),.09+.561*r*Math.sin(b),
    1.946-.196*r*r+.036*r*Math.cos(b)+.011*(1.-Math.cos(12*b))*r*r];
  rings(72,11,(i,b)=>{
    const [x,y,z]=umbrella(b,.003+i*.0997);
    const crease=.873+.039*Math.cos(12*b)+.021*Math.cos(24*b)+.078*Math.cos(b+.22)-.08*(i/10)**3;
    return vert(...p(x,y,z),[.532+(y-.09)*.596,.029+.065*i*.1+.018*Math.cos(b),1],10,crease);
  });
  for(let k=0;k<12;k++){
    const b=k*tau/12;
    for(let j=0;j<8;j++)rod(umbrella(b,j/8),umbrella(b,(j+1)/8),.0023,pole,4);
    rod([-.217,.094,1.795],umbrella(b,.51),.0034,pole,4);
    rod(umbrella(b,1.),umbrella(b,1.029),.0041,pole,6);
  }
  rod([-.212,.09,1.935],[-.212,.09,1.984],.011,pole);
}
// Measured from the back, side and front plates of the quay worker. A local
// cross-section carries 2D projections in both axes. Left hand bears the box.
function shoreWorker(X,Y){
  const scale=.002366;
  const p=(u,v,z)=>[X+(u-1056)*scale,Y+v*scale,(702.3-z)*scale];
  const skin=[.55,.325,.223],cuff=[.237,.146,.109],hat=[.098,.108,.118];
  const rim=[.254,.259,.249],zinc=[.339,.356,.371];
  const bar=(a,b,r,t=hat,n=8,d=r)=>beam(p(...a),p(...b),scale*r,t,3,n,scale*d);
  function loft(profile,kind=1,n=24,arm=0){
    rings(n,profile.length,(i,a)=>{
      const [top,cx,cy,rx,ry,amp=1]=profile[i],f=Math.sin(7*a+top*.057),g=Math.cos(4*a-top*.062);
      const t=1+(.029*f+.016*g)*amp;
      const x=cx+rx*Math.cos(a)*t,y=cy+ry*Math.sin(a)*t;
      if(arm)joint(arm,T.MathUtils.smootherstep(top,226,293));
      else if(kind===1)joint(6,1-T.MathUtils.smootherstep(top,230,351));
      const skirt=kind===1&&!arm?T.MathUtils.smootherstep(top,266,377):0;
      // Below the pockets the box occludes the coat in the side study.
      // Use the clear back panel to shade the turned hem instead.
      const pX=cx+.815*(x-cx),texX=pX+(1104+.344*(x-1061)-pX)*skirt;
      const cuffOffset=arm?12*T.MathUtils.smootherstep(top,308,354):0;
      const uv=[texX/2172,(top-5.3*skirt-cuffOffset)/724,(y*(.896-.099*skirt)+320)/724];
      const ao=(.908+.055*f+.021*g)*(1-skirt*(i===0?.39:i===1?.18:i===2?.03:.0));
      const edge=skirt*(2.52*Math.sin(3*a+.66)+1.17*g+2.017*Math.cos(a-.316));
      return vert(...p(x,y,top+edge),uv,kind===1?12:13,ao);
    },true);
  }
  // Oilskin, collar and hood.
  loft([[389,1060,0,82,91],[388,1060,0,87,95],[384,1060,0,88,96],[378,1060,0,87,96],
    [375,1061,1,84,95],[369,1063,1,86,97],[355,1063,1,83,94],[336,1064,0,78,89],
    [289,1062,0,71,81],[250,1061,1,66,76],[216,1064,0,65,73],[178,1065,1,61,76],
    [145,1064,0,49,83],[121,1062,0,34,62],[104,1060,2,29,47]],1,36);
  loft([[175,1088,2,29,46],[150,1079,2,47,57],[123,1062,1,57,71],
    [109,1062,2,51,63],[94,1070,2,34,43],[86,1074,1,16,24]],1,28);
  joint(1);
  loft([[119,1034,0,24,26],[97,1033,0,28,30],[73,1036,0,25,26]],0);
  const chin=[
    [114,1006,1028,10],[110,993,1038,19],[104,990,1049,24],
    [95,990,1057,28],[88,991,1061,31],[82,992,1064,32],[79,992,1064,33],
    [75,991,1064,34],[68,992,1064,34],[62,991,1064,34],[55,991,1061,31],[49,996,1055,26]];
  rings(40,chin.length,(i,t)=>{
    const [h,a,b,w]=chin[i],c=Math.cos(t),v=w*Math.sin(t);
    const r=8.71*Math.exp(-((h-79)**2)/26-v*v/34)+3.1*Math.exp(-((h-71)**2)/38-v*v/24);
    const u=a+(b-a)*(.5-.5*c)-r*Math.max(0,c);
    return vert(...p(u,v,h),[(940-v*2.031)/1254,(778+(h-79)*2.51)/1254,c],24,.939);
  },true);
  const cap=[[83,1052,0,18,29],[72,1036,0,35,38],[65,1031,0,41,40],[60,1029,0,43,41],
    [54,1029,0,42,40],[41,1030,0,41,38],[35,1031,0,38,36],[26,1033,0,29,27],[17,1036,0,13,13],[16,1037,0,3,3]];
  rings(32,cap.length,(i,t)=>{
    const [h,c,cy,r,w]=cap[i],d=Math.cos(t),v=w*Math.sin(t);
    return vert(...p(c+r*d,v,h-4+7*d),[(940-v*1.704)/1254,(634+Math.min(67,(h-16)*1.44))/1254,.939],23,.94+.06*d);
  },true);
  walkingLegs();
  // Sleeves, cuffs and the weight-bearing wrist.
  joint(2);
  loft([[356,1162,132,19,20],[328,1151,125,26,21],[306,1149,121,25,20],
      [267,1136,112,24,25],[247,1127,107,29,28],[205,1105,97,31,32],[163,1084,80,28,28],[141,1083,66,20,22]],1,24,2);
  joint(14);
  loft([[354,1000,-133,18,19],[342,1008,-135,24,23],[318,1028,-130,24,24],[290,1049,-119,30,26],
      [266,1057,-110,28,29],[244,1054,-103,31,30],[207,1057,-98,34,32],[173,1059,-81,32,37],
      [146,1057,-74,29,32],[135,1056,-68,16,18]],1,28,14);
  // The free fingers curl loosely towards the palm. On the loaded side
  // the knuckles wrap round the bail, whose centre also drives the case.
  const finger=[.486,.301,.227],palm=[.527,.349,.254];
  const bulb=(x,y,z,rx,ry,rz,c)=>sphere3(...p(x,y,z),scale*rx,scale*ry,scale*rz,c,3,low?7:10);
  joint(16);
  bar([1159,131,346],[1164,132,358],18.9,cuff,14);
  bar([1161,132,349],[1170,132,372],12.5,skin,12);
  bulb(1171,132,371,17,9,17,palm);
  for(let j=0;j<4;j++){
    const u=1158+8.28*j,t=3.7*Math.abs(j-1.78);
    const a=[u,133,376-t*.42],b=[u+3.1,131,393-t],c=[u+.5,124.5,400-t];
    bar(a,b,4.53,palm,8);bar(b,c,4.04,finger,8);
    bulb(...c,3.98,3.91,4,finger);
  }
  bar([1160,128,366],[1152,119,381],5.91,palm);
  bulb(1152,119,381,5.46,5.05,5.21,palm);
  joint(17);
  bar([1009,-134,337],[998,-133,355],19,cuff,14);
  bar([1008,-133,342],[989,-135,366],13,skin,12);
  bulb(992,-136,361,18,13,12,palm);
  for(let j=0;j<4;j++){
    const u=979.7+8*j,h=368.8+.067*(u-992);
    const a=[u,-143,h-7],b=[u-1.5,-145,h+7],c=[u,-136,h+11],e=[u+1,-127,h+7];
    bar(a,b,4.51,palm);bar(b,c,4.13,skin);bar(c,e,3.91,finger);
    bulb(...b,4.4,4.47,4.84,palm);
  }
  bar([979,-134,358],[976,-124,373],5.74,palm,9);
  bulb(976,-124,373,5,5.41,5.72,palm);
  // A lipped box in the left hand, with an open top, side ribs and handle.
  joint(4);
  const box=(x,y,z)=>[985+x-.10*z,-135+y,437+z+.067*x];
  const rib=(a,b,r,c,d=r)=>bar(box(...a),box(...b),r,c,4,d);
  rib([-77,0,53],[77,0,53],51,rim,5);
  // A central bail through the palm, with cheeks fixed on both end panels.
  rib([-75,0,-67],[75,0,-67],4.55,zinc,4.5);
  rib([-25,0,-67],[25,0,-67],5.5,hat);
  rib([-74,0,-66],[-78,0,-39],4.5,zinc);
  rib([74,0,-66],[78,0,-39],4.5,zinc);
  for(const side of [-1,1]){
    rib([side*79,-51,-2],[side*79,51,-2],4,rim,58);
    for(const k of [-1,1]){
      rib([side*82,k*39,-52],[side*82,k*39,51],2.8,zinc);
      rib([side*85,k*39,-49],[side*85,k*39,43],1.47,hat);
    }
    rib([side*82,-51,45],[side*82,51,45],3.61,zinc);
    rib([side*82,-52,-44],[side*82,52,-44],3.09,zinc);
    rib([side*81,-56,-57],[side*81,56,-57],6,rim,7);
    rib([-80,side*50,7],[80,side*50,7],4,[.239,.25,.261],48);
    for(const s of [-1,1])rib([s*25,side*50,-52],[s*80,side*50,-52],4,rim,12);
    rib([-86,side*53,-65],[86,side*53,-65],5,zinc,4);
    rib([-81,side*53,49],[81,side*53,49],5,rim,5);
    for(const z of [-66,66])rib([z,side*54,-62],[z,side*54,48],3,rim);
  }
}


// Secondary subjects reconstructed against the side, front and plan studies.
// Elevations stay in the texture sheet's pixel units until each vertex is
// placed. Sections, limbs, wheels, spokes, rack, hair and tack have depth.
function measuredSubject(x,y,angle,origin,sole,scale,type,mirror=1){
 const c=Math.cos(angle),s=Math.sin(angle)
 function xyz(u,h,z){
   const d=mirror*(u-origin)*scale,t=z*scale
   return [x+c*d-s*t,y+s*d+c*t,(sole-h)*scale]
 }
 function dot(u,h,z,w=1,ao=1,dx=0,dy=0,tag=type){
   return vert(...xyz(u+dx,h+dy,z),[u/1536,h/1024,w],tag,ao)
 }
 function loft(rows,sides=10,material=1,horizontal=false,f=null,noise=0){
   rings(sides,rows.length,(i,a,j)=>{
      const [u,h,z,rx,rz,t=0,weight=material]=rows[i]
      const A=Math.sin(a),B=Math.cos(a)
      const r=noise?1+between(-noise,noise):1
      const m=rx*A*r
      const U=u+(horizontal?0:m)
      const H=h+(horizontal?m:0)+t*B
      const Z=z+rz*B*r
      const ao=.93-.051*A+.093*(i>0&&i+1<rows.length?1:0)
      return f?f(U,H,Z,weight,ao,i,j):dot(U,H,Z,weight,ao)
   },true)
 }
 function tube(a,b,r,col,mat=3,k=7){
    beam(xyz(...a),xyz(...b),r*scale,col,mat,k)
 }
 return {xyz,dot,loft,tube}
}
function pony(x,y,heading,variant,scale=1,look=0){
 const f=measuredSubject(x,y,heading,778,379,.00502*scale,17+variant,-1)
 const {loft,dot,tube}=f
 const a=low?11:17
 const turn=(x,h,w,s,ao)=>{
   const neck=T.MathUtils.smootherstep(720-x,0,115)
   const rot=look*neck
   const z=w+(695-x)*Math.sin(rot)
   return dot(x,h,z,s,ao,(695-x)*(1-Math.cos(rot)),neck*18*Math.sin(look*2.))
 }
 // Shoulder through withers, barrel, stifle and haunch.
 loft([[646,187,0,17,23],[654,183,0,38,46],[670,178,0,54,66],
   [694,176,0,67,73],[719,179,0,65,71],[751,184,0,61,72],
   [781,184,0,62,74],[814,180,0,59,67],[843,166,0,55,66],
   [870,163,0,55,72],[897,161,0,50,64],[918,158,0,36,46],[929,157,0,12,19]],a+4,1,true,null,.028)
 // The neck, jaw and muzzle rotate together around the base of the neck.
 loft([[619,39,0,10,12],[617,55,0,23,23],[620,70,0,34,24],[632,91,0,38,31],
   [656,119,0,49,43],[675,146,0,53,51],[688,179,0,50,61],[685,200,0,38,43]],a,1,false,turn,.024)
 loft([[537,132,0,4,7],[545,132,0,13,15],[554,130,0,18,16],
   [568,115,0,19,18],[579,96,0,31,24],[595,84,0,41,30],[614,81,0,38,32],
   [630,85,0,17,29]],a,1,true,turn,.023)
 for(const side of [-1,1]){
    loft([[584+side*4,21,side*17,1,1],[589+side*4,27,side*17,5,4],[596,39,side*16,7,6],
      [603,53,side*14,6,7]],8,1,false,turn)
    // Four separately planted feet. Narrow fetlocks and rear hocks break the
    // silhouette between cannon bone and boot, even when seen end on.
    const fore=(u,h,w,s,ao)=>dot(u,h,w,s,ao,(side>0?13:-3)*T.MathUtils.smoothstep(h,245,371),0)
    const hind=(u,h,w,s,ao)=>dot(u,h,w,s,ao,(side>0?-14:3)*T.MathUtils.smoothstep(h,247,371),0)
    for(const [k,t] of [[0,fore],[1,hind]]){
       const z=side*(k?38:35)
       loft(k?[[878,166,z,36,28],[884,205,z,33,30],[895,249,z,23,20],
          [904,280,z,17,14],[901,294,z,15,13],[900,334,z,11,12],[898,346,z,13,13],[894,367,z,16,15]]:
         [[689,172,z,31,25],[690,219,z,24,24],[695,258,z,18,16],[699,282,z,13,13],
          [698,300,z,16,14],[698,337,z,10,12],[694,350,z,13,14],[689,367,z,15,15]],
          a-3,1,false,t,.075)
       const foot=k?892:687
       loft([[foot+3,364,z,11,12],[foot,371,z,15,14],[foot-2,379.5,z,16,14]],9,.14,false,t)
    }
    const eye=(u,h,w,s,ao)=>turn(u,h,w,s,ao)
    loft([[579,72,side*22,2,2],[578,76,side*24,4,4],[579,79,side*23,1,1]],8,-.2,false,eye)
 }
 // Combed locks in the wind, in the mesh's tangent frame.
 for(let j=0;j<(low?11:23);j++){
    const r=j/(low?11:23),b=between(-1,1),u=594+r*94,h=31+r*50+between(-7,7)
    const offset=j%3===1?-1:1
    loft([[u,h,b*10,4,5],[u+11,h-3,offset*21,7,8],[u+33,h+9,offset*(27+r*13),8,8],
      [u+52,h+16,offset*(34+r*16),6,6],[u+between(67,89),h+between(22,49),offset*(39+r*27),.6,1]],
      6,1.7,true,turn,.088)
 }
 for(let i=0;i<(low?6:11);i++){
    const z=between(-15,15),b=between(-11,11)
    loft([[913,144,z,10,7],[939+b,176,z,10,9],[945+b,234,z-7,10,8],[944+b,290,z-12,9,8],
       [937+b,329,z-20,7,7],[931+b,between(345,372),z-30,3,2]],6,1.7,false,null,.17)
 }
}
// The original elevations include front coordinates for the cyclist and a
// separate hooded portrait for wet weather. Keep features on one closed head.
function roadsideHead(s,walker){
 const {xyz,tube}=s
 const rows=walker?
   [[720,793,796,5,174],[717,790,798,10,168],[713,776,799,12,158],
    [710,769,799,13,151],[708,766,799,14,146],[705,764,800,14,139],
    [702,765,800,14,132],[696,767,800,14,119],[690,774,796,13,106],[685,779,790,7,96]]:
   [[704,760,769,5,706],[701,754,772,10,703],[697,744,774,13,699],
    [692,739,775,15,694],[688,738,775,16,689],[686,738,775,16,687],
    [683,737,775,16,684],[679,735,775,17,679],[675,734,776,17,675],
    [670,734,775,16,670],[666,737,772,15,667],[662,743,767,9,666]]
 rings(28,rows.length,(i,t)=>{
   const [h,rear,front,w,v]=rows[i],c=Math.cos(t),z=Math.sin(t)*w
   const n=Math.exp(-((h-(walker?708:686))**2)/12.-z*z/13.)*Math.max(0,c)
   const x=rear+(front-rear)*(.5+.5*c)+n*4.1
   const tx=walker?315+z*4.91:943+z*4.227
   const ty=walker?173+(h-708)*4.95:166+(h-686)*4.553
   return vert(...xyz(x,h,z),[tx/1254,ty/1254,c],24,walker?.744:.963)
 },true)
 if(walker){
    // The yellow waterproof shell rolls inwards beneath its peak.
    const folds=[[760,703,3,6,0],[765,701,14,20,1],[781,700,22,25,2],
                 [794,701,21,24,4],[802,704,20,20,6],[804,705,19,18,6],
                 [804,705,17,16,6],[798,705,15,14,4],[793,706,13,12,1],[787,706,3,3,0]]
    rings(32,folds.length,(i,t)=>{
       const [x,h,w,rz,d]=folds[i],sn=Math.sin(t),c=Math.cos(t)
       const X=x+d*c+.79*Math.sin(5*t+x*.11),H=h-rz*c+.62*Math.sin(7*t)
       const tx=311+(40+2*i)*sn,ty=29-9*c+4*i+7*sn
       return vert(...xyz(X,H,w*sn),[tx/1254,ty/1254,1.02],23,i>5?.23:i===5?.78:1.04)
    },true)
 }else{
    // The helmet brim and straps follow the head, not the rider's jacket.
    const rim=[[646,755,7,9],[650,754,17,16],[656,754,24,20],[662,755,27,22],[667,759,27,21],[670,756,24,20],[671,752,18,17]]
    rings(32,rim.length,(i,t)=>{
       const [h,x,r,w]=rim[i],Z=w*Math.sin(t),C=Math.cos(t)
       return vert(...xyz(x+r*C,h-2*C,Z),[(940+3.721*Z)/1254,(16+(h-646)*2.93)/1254,1.01],23,.85+.14*C)
    },true)
    for(const sign of [-1,1]){
       tube([743,667,sign*14],[759,699,sign*12],1.15,dark,3,6)
       tube([759,699,sign*12],[765,665,sign*16],1.16,dark,3,6)
    }
 }
}
function walkOnTrail(x,y,angle,scale){
 const subject=measuredSubject(x,y,angle,774,990,.00554*scale,21)
 const {loft,tube,xyz}=subject
 // Rain shell, cinched waist, hood opening, pack and sleeping bag.
 loft([[780,711,0,14,24],[776,723,0,22,39],[774,738,0,24,46],[775,764,0,26,42],
       [770,798,0,30,34],[770,821,0,35,43],[770,828,0,34,42]],20,1,false,
       (u,h,z,w,ao)=>{joint(6,1-T.MathUtils.smootherstep(h,763,823));return vert(...xyz(u,h,z),[(316+3.38*z)/1254,(273+2.895*(h-710))/1254,1.03],23,ao)},.025)
 joint(1);
 roadsideHead(subject,true)
 loft([[783,714,0,14,14],[783,718,0,21,19],[781,721,0,22,21],[779,724,0,20,21],[777,728,0,17,19],[776,733,0,13,17]],24,1,false,
    (u,h,z,w,ao)=>vert(...xyz(u,h,z),[(317+3.73*z)/1254,(253+(h-714)*3.2)/1254,.879],23,ao),.012)
 joint(5);
 loft([[741,718,0,12,16],[734,725,0,20,31],[729,743,0,22,34],[726,780,0,23,34],
       [727,800,0,19,35],[730,810,0,14,26]],20,.44,false,
      (u,h,z,w,ao)=>vert(...xyz(u,h,z),[(289+.773*z)/1536,(716+.883*(h-718))/1024,.44],21,ao),.037)
 for(const side of [-1,1]){
   joint(side>0?2:14);
   const t=side*41
   const sway=20*side
   loft([[774,726,t*.77,7,8],[776,731,t*.93,12,12],[778,748,t,15,15],[773+sway*.54,774,t*1.06,14,13],[776+sway*.756,796,t*1.13,13,12],
      [778+sway*.877,810,t*1.25,11,12],[784+sway,830,t*1.26,11,10],[788+sway,837,t*1.24,10,9]],16,1,false,
      (u,h,k,w,ao)=>{joint(side>0?2:14,T.MathUtils.smootherstep(h,760,792));return vert(...xyz(u,h,k),[(482+.255*(h-731)+.46*(u-775-sway*.56)+.61*(k-t*1.106))/1254,(414+1.715*(h-731))/1254,1.03],23,ao)},.028)
   joint(side>0?16:17);
   const glove=(u,h,z,w,ao)=>vert(...xyz(u,h,z),
     [(241.33+.398*(z-t*1.24))/1536,(840+.47*(h-835))/1024,.32],21,ao);
   loft([[787+sway,834,t*1.24,7,6],[790+sway,841,t*1.25,9,6],
     [792+sway,849,t*1.245,8,5],[793+sway,856,t*1.193,6,4],[795+sway,858,t*1.16,4,3]],11,.35,false,glove)
   loft([[795+sway,839,t*1.21,3,3],[799+sway,845,t*1.16,4,3],[800+sway,850,t*1.136,2,2]],8,.35,false,glove)
   joint(0);
   tube([730,748,t*.72],[767,726,t*.68],2.4,dark)
   tube([764,791,t*.72],[728,805,t*.62],3.1,dark)
 }
 walkingLegs();
}
function rider(x,y,angle){
 const subject=measuredSubject(x,y,angle,745,1014,.00461,21)
 const {dot,loft,tube,xyz:measured}=subject
 // Closed clincher profiles, silver spoke pairs, dropouts, crankset.
 for(const cx of [631,858]){
   joint(cx===631?4:5);
   const m=low?27:43
   rings(m,9,(j,a)=>{
     const b=j*Math.PI*.25,r=70.95+5.28*Math.cos(b)
     return dot(cx+r*Math.cos(a),938+r*Math.sin(a),5.7*Math.sin(b),.28)
   })
   for(let i=0;i<24;i++){
     const b=i*tau/24
     tube([cx,938,i%2===0?6:-6],[cx+68*Math.sin(b),938+68*Math.cos(b),0],.53,zinc,4,4)
   }
   tube([cx,938,-11],[cx,938,11],6,slate,4)
 }
 joint(0);
 const rear=[631,938,0],hub=[725,954,0],post=[684,841,0],stem=[810,836,0]
 for(const [a,b] of [[rear,hub],[rear,post],[hub,post],[post,stem],[stem,hub],[stem,[858,938,0]],[stem,[803,801,0]],[[803,801,0],[845,796,0]]])tube(a,b,3.72,dark,4)
 tube([811,799,-58],[811,799,58],3.1,dark)
 tube([703,763,0],[715,847,0],4.8,dark)
 tube([667,825,0],[717,825,0],8,dark)
 tube([725,954,-24],[725,954,24],6,dark,4)
 joint(2);
 loft([[686,785,0,21,31],[690,803,0,30,39],[696,821,0,29,36],[703,828,0,14,16]],14,.49)
 loft([[739,687,0,17,23],[730,702,0,27,40],[720,730,0,33,43],[708,750,0,36,39],
      [696,771,0,36,34],[688,790,0,32,36],[681,798,0,24,33]],24,1,false,
      (u,h,z,w,ao,i,j)=>{
        const rear=T.MathUtils.smoothstep(-Math.sin(j*tau/24),.015,.792)
        const tx=947+z*3.29,ty=279+(h-687)*3.01
        return vert(...measured(u,h,z),[tx/1254,ty/1254,1.02-rear],25,ao)
      },.045)
 loft([[698,701,0,15,19],[684,711,0,21,31],[663,737,0,22,32],[653,755,0,19,31],[651,773,0,12,27]],18,.36,false,
   (u,h,z,w,ao)=>vert(...measured(u,h,z),[(1177+(h-735)*.44)/1536,(821+z*.865)/1024,.96],22,ao))
 for(const k of [-1,1]){
    tube([696,702,k*10],[676,714,k*18],2.4,dark)
    tube([676,714,k*18],[648,738,k*20],2.5,dark)
    tube([648,738,k*20],[636,758,k*16],2.3,dark)
    tube([636,758,k*16],[641,771,k*11],2.3,dark)
    tube([640,750,k*21],[640,750,k*13],2.6,slate,4)
 }
 tube([642,748,-17],[642,748,17],1.47,slate,3,5)
 joint(1);
 loft([[748,680,0,11,12],[746,698,0,14,17],[742,708,0,14,17]],14,.47,false,
    (u,h,z)=>vert(...measured(u,h,z),[(890+z*.69)/1254,(247+(h-680)*.53)/1254,.71],23,.88))
 roadsideHead(subject,false)
 for(const side of [-1,1]){
   joint(2);
   const z=side*40
   tube([690,712,z*.8],[742,704,z*.74],4.3,dark)
   loft([[728,698,z*.79,8,11],[731,705,z*.96,14,15],[739,723,z,20,19],[749,750,z,17,17],[760,763,z,18,16],
      [778,777,z*1.14,19,14],[797,790,z*1.24,12,14],[803,798,z*1.29,9,10]],16,1,false,
     (u,h,t,w,ao)=>vert(...measured(u,h,t),[(1130+(u-731-.67*(h-705))*.58+.34*(h-705)+.72*(t-z*1.17))/1254,(418+1.86*(h-705))/1254,1.006],23,ao),.039)
   joint(0);
   loft([[804,787,z*1.28,7,7],[809,793,z*1.28,12,10],[815,800,z*1.28,13,11],[817,807,z*1.28,9,9],[815,810,z*1.28,6,7]],14,.22)
   tube([813,801,z*1.27],[825,794,z*1.27],4.5,dark)
   tube([811,799,z*1.28],[832,797,z*1.28],3.6,dark)
   tube([831,796,z*1.28],[835,812,z*1.28],2,slate)
   tube([835,812,z*1.28],[833,826,z*1.28],1.6,slate)
   loft([[619,847,z*.74,22,16],[615,858,z*.75,35,18],[612,916,z*.75,28,19],[611,929,z*.75,20,15]],11,.37)
   loft([[846,883,z*.66,17,14],[845,896,z*.66,25,15],[845,953,z*.66,21,12]],10,.33)
   tube([631,938,z*.24],[596,853,z*.46],2,dark,4,5)
   tube([818,889,z*.59],[862,860,z*.19],2,dark,4,5)
   tube([858,938,z*.3],[850,882,z*.46],1.7,dark,4,6)
   tube([626,938,z*.26],[638,845,z*.49],1.7,dark,4,6)
   tube([585,846,z*.49],[675,845,z*.49],2,dark,4,6)
   tube([619,847,z*.56],[696,836,0],1.9,dark,4,6)
   tube([828,884,z*.65],[865,884,z*.58],1.41,slate,4,6)
 }
 // A closed chain, chainring and cassette in the plane of the right crank.
 for(const [cx,cz,r] of [[631,938,10],[725,954,17]]){
   for(let i=0;i<16;i++){
      const a=i*tau/16,b=(i+1)*tau/16
      tube([cx+r*Math.cos(a),cz+r*Math.sin(a),-13],[cx+r*Math.cos(b),cz+r*Math.sin(b),-13],1.4,slate,4,4)
   }
 }
 tube([631,928,-13],[725,937,-13],.88,slate,4,4)
 tube([631,948,-13],[725,971,-13],.88,slate,4,4)
 tube([755,908,0],[784,871,0],9.5,slate,4,9)
 tube([783,872,0],[789,865,0],5.43,dark)
 // A common crankpin for the sole and pedal. Only the crank turns fully,
 // the foot holds a small ankle angle. The bags and fork stay on the frame.
 for(const sign of [-1,1]){
   const base=sign<0?8:11,z=sign*25;
   joint(sign<0?6:7);
   tube([725,954,z*.82],[725,989,z*.82],3.5,dark,4,9);
   tube([725,989,z*.81],[725,989,z*1.43],2.7,zinc,4,7);
   const leg=[
     [808,24,18,695,815],[823,24,18,716,817],[851,19,16,742,818],
     [879,16,15,751,825],[895,16,14,747,832],[905,15,13,744,843],
     [916,16,13,737,853],[937,15,13,732,870],[960,12,12,719,889],[987,12,11,710,901]];
   rings(14,leg.length,(i,t)=>{
     const [h,d,w,u,v]=leg[i],C=Math.sin(t),S=Math.cos(t);
     joint(base,T.MathUtils.smootherstep(h,882,919));
     return vert(...measured(696+C*d,h,z+S*w),[(u+11*C)/1536,v/1024,.42],21,.84+.097*C);
   },true);
   joint(base+2);
   loft([[690,989,z,11,10],[694,982,z,16,13],[701,984,z,18,14],[721,989,z,13,14],[737,991,z,11,12],[746,993,z,6,7]],14,.32,true,
      (u,h,d,w,ao)=>vert(...measured(u,h,d),[u/1536,(h-76)/1024,w],21,ao));
 }
 joint(0);
 loft([[583,828,0,10,14],[598,828,0,14,28],[629,828,0,16,29],[653,829,0,13,23]],12,.44,true)
}


  // Keep near scatter in the actual road shoulder. The far lens supplies
  // distinct coastlines, so stones never float over the sea or waterfall.
  const [,, , ,cx]=q.orbit.hero;
  const plant=(fraction,depth)=>frame((fraction-cx)*(distance-depth)*q.orbit.gate,depth);
  const behind=(x,y)=>x*co+y*si < -1.4;
  const bury=(x,y,limit)=>Math.abs(y)-width<limit&&Math.abs(x)<5;
  function meadow(x,y,size,amount,flowersOn=false){
    for(let i=0;i<amount;i++){
      const X=x+between(-.63,.63),Y=y+between(-.52,.53),h=size*between(.61,1.15);
      tussock(X,Y,h,low?11:19);
      if(flowersOn&&i%2===0)flowers(X,Y,h+.065);
    }
  }
  if(!['city','pier'].includes(id)){
    for(const sign of [-1,1]){
      for(let n=0;n<(low?68:121);n++){
        const x=between(-12,12);
        let y=road(x,sign,.08+Math.pow(rnd(),1.46)*4.53);
        if(id==='skogar'&&Math.abs(y-trailY(x))<.24)y+=y<trailY(x)?-.27:.27;
        if(id==='lava'&&-.862*x+.508*y< -2.32)continue;
        if(behind(x,y)&&!['land','desert','arnar'].includes(id))continue;
        const r=between(.013,id==='land'||id==='desert'?.113:.061);
        stone(x,y,r,r*between(.18,.57));
      }
      if(lane[3]){
        for(let i=0;i<(low?45:83);i++){
          const x=between(-11,11);
          let y=road(x,sign,between(.26,3.62));
          if(id==='skogar'&&Math.abs(y-trailY(x))<.9)y=trailY(x)+(y<trailY(x)?-1:1)*.93;
          if(behind(x,y)&&!['arnar','thing'].includes(id))continue;
          const h=between(.095,.306);
          tussock(x,y,h,low?10:17);
          if(i%5===0)flowers(x,y,h+.08);
          if(i%3===0)tussock(x-.27,y+.033,h*.57,16);
        }
      }
    }
  }
  switch(id){
    case 'town':
      character('Touring cyclist','bike',23.89,-5.82,-.247,()=>rider(23.89,-5.82,-.247));
      part('Wood rail',()=>fence(-3.98,1.42,-1,1.47,'rail'));
      part('Cabin',()=>timberHouse(-12.35,20.46,.09,9.83,5.29,3.02,1.95,'town'));
      part('Lupines',()=>{
        meadow(...plant(.965,7.12),.58,31,true);
        for(let n=0;n<13;n++){
          const [x,y]=plant(between(.87,1.034),between(6.32,7.42));
          const h=between(.41,.98),dx=between(.06,.22);
          beam([x,y,0],[x+dx,y,h],.005,rush,2);
          for(let j=0;j<11;j++){
            const u=1-(j/11)*.28;
            const radius=.012+.022*j/11;
            const point=tau*j*.412;
            sphere3(x+dx*u+radius*.42*Math.cos(point),y+radius*.53*Math.sin(point),h*u,radius,radius,.021,shade([.598,.433,.837],between(.68,1.19)),2,6);
          }
        }
      });
      break;
    case 'reynis':{
      part('Foreshore',()=>{
        for(const [u,s,z] of [[-.065,1.317,1.793],[.056,.852,1.17],[.135,1.1,.949],[.222,.811,.713],[.32,.91,.582],[.377,.645,.351]]){
          const [x,y]=plant(u,8.077+u*1.8);
          stone(x,y,s,z);
          for(let n=0;n<8;n++){
            const r=s*between(.14,.41);
            stone(x+between(-s,s),y+between(-s,s),r,between(.3,.75)*r);
          }
        }
      });
      part('Basalt columns',()=>{
        // At the back of the beach, the columnar flow is almost buried in
        // scree. The dune dies into the verge long before it meets the lens.
        const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
        const size=x=>smooth(-34,-24,x)*(1-smooth(-13,-3.5,x));
        const axis=x=>-13.71-.021*x+1.06*Math.sin(x*.314)+.33*Math.sin(x*1.16);
        const shelf=x=>size(x)*(.813+.19*Math.cos(x*.341)+.161*Math.cos(x*.949)+.08*Math.cos(x*2.844));
        const peak=x=>2.14*shelf(x)+.9*(1-smooth(-29,-25,x))*size(x)+.19;
        for(let j=0;j<3;j++)for(let k=0;k<45;k++){
          const x=-26.06+k*.456+(j%2)*.214+between(-.046,.043);
          const y=axis(x)+.393*j+between(-.052,.067);
          const h=.8*peak(x)*between(.83,1.12)*(1-.23*j*between(.62,1.31));
          if(h<.267||rnd()<.228*j)continue;
          const u=between(-.09,.149)-.08,v=between(-.043,.082);
          const turn=between(-.193,.146),tilt=between(-.27,.3);
          const tint=shade(basalt,between(.82,1.25));
          const mean=between(.22,.292),w=between(.81,1.01);
          const lip=h*between(.42,.73);
          rings(6,7,(l,a)=>{
            const z=[-.125,lip-.043,lip-.014,lip,h-.091,h-.038,h][l];
            const r=mean*[1.08,1,.95,1,.99,.93,.731][l]*between(.959,1.039);
            const X=r*Math.sin(a+turn),Y=r*Math.cos(a+turn);
            return vert(x+X+u*z,y+Y+v*z,z+tilt*X,tint,.9,w*[.48,.85,.61,.82,.93,1,.95][l]);
          },true);
        }
        // Triangulated drifts overlap the broken lip and return into the
        // beach on the landward side. Uneven grain follows individual strata.
        const edgeDetail=low?109:181,columns=low?25:39;
        for(let j=0;j<=columns;j++)for(let k=0;k<edgeDetail;k++){
           const x=-34+(k+between(-.213,.213))*31.31/(edgeDetail-1),t=j/columns;
           const slope=1.38+size(x)*(4.75+1.726*Math.cos(.46*x));
           const f=(t-.76)*slope*1.52+between(-.034,.038);
           const y=axis(x)+f;
           const margin=.756+.096*Math.sin(1.16*x)+.046*Math.cos(2.47*x);
           const taper=smooth(0,.72,t)*(1-smooth(margin-.071,margin+.191,t));
           const z=peak(x)*taper*(.873+.073*Math.sin(2.6*x+2.74*y)+between(-.036,.051))-.128;
           const ix=vert(x,y,z,[.392,.407,.22],.63,.85+.13*size(x));
           if(j&&k)quad(ix-1-edgeDetail,ix-edgeDetail,ix,ix-1);
        }
        for(let n=0;n<(low?49:83);n++){
           const x=between(-27,-2.25);
           const y=axis(x)+between(.66,3.83);
           const r=(.16+.81*rnd()**2)*(.27+.72*size(x));
           cluster(x,y,r,5);
           if(n%3===0)tussock(x+.59*r,y+.32,.15+between(.0,.21),19,[.476,.4,.228]);
        }
      });
      break;
    }
    case 'skogar':
      character('Backpacker','trail',8.16,-5.32,.337,()=>walkOnTrail(8.16,-5.32,.337,.984));
      part('Rope',()=>fence(-6.23,1.6,-1,1.66,'rope'));
      part('Moss',()=>{
        const [x,y]=plant(.922,5.931);
        cluster(x,y,.543,14);
        meadow(x,y,.467,33,true);
      });
      part('Trail edge',()=>{
        for(const sign of [-1,1]){
          for(let n=0;n<(low?56:104);n++){
            const X=between(-22.5,31.2),Y=trailY(X)+sign*between(.59,1.46);
            const h=between(.04,.19);
            tussock(X,Y,h,low?7:13,[.385,.44,.162]);
            if(n%3===0)stone(X+.16,Y,h*.61,h*.24);
          }
          for(let n=0;n<(low?46:83);n++){
            const X=between(-19,30),Y=trailY(X)+sign*between(.25,.9);
            const r=between(.012,.059);
            stone(X,Y,r,r*between(.18,.45));
          }
          // Break up the distant turn before the trail fades into the slope.
          for(let n=0;n<(low?9:19);n++){
            const X=between(30.5,40),Y=trailY(X)+sign*between(.57,1.18);
            tussock(X,Y,between(.07,.24),low?6:9,[.38,.43,.158]);
          }
        }
      });
      break;
    case 'desert':{
      part('Cinder',()=>{
        for(const sign of [1,-1])for(let i=0;i<12;i++){
           const x=between(-11,12),y=road(x,sign,between(1.47,5.38));
           cluster(x,y,between(.127,.719),9);
        }
      });
      break;
    }
    case 'land':
      part('Obsidian',()=>{
        for(let j=0;j<9;j++){
           const f=between(.76,1.095),d=between(3.32,5.16);
           const [x,y]=plant(f,d);
           cluster(x,y,between(.14,.684),7);
        }
      });
      part('Scree',()=>{
        for(let i=0;i<29;i++){
           const x=between(-11,11),y=road(x,1,between(.912,5.6)),s=between(.196,.683);
           cluster(x,y,s,5);
        }
      })
      break;
    case 'thing':{
      const herd=[
        [.118,20.9,2.87,0,1.061,.13],[.242,22.6,2.34,1,.949,-.17],
        [.318,24.4,2.74,2,1.025,-.22],[.4,26.6,2.36,3,.958,.33],
        [.461,28.4,2.63,1,.986,-.262],[.02,24.3,2.37,0,.91,.32]
      ];
      const place=(j)=>plant(herd[j][0],distance-herd[j][1]);
      part('Icelandic horse',()=>pony(...place(0),...herd[0].slice(2)));
      part('Horse group',()=>{
         for(let i=1;i<herd.length;i++)pony(...place(i),...herd[i].slice(2));
      });
      part('Pasture',()=>{
         for(let j=0;j<herd.length;j++){
           const [X,Y]=place(j);
           for(let n=0;n<(low?17:62);n++){
             const x=X+between(-1.45,1.33),y=Y+between(-.91,1.43);
             tussock(x,y,between(.113,.342),low?7:13,shade([.581,.436,.259],between(.72,1.12)));
           }
         }
      });
      part('Fence',()=>fence(-11.3,4.1,1,3.464,'rope'));
      part('Meadow',()=>meadow(...plant(.256,6.825),.677,51));
      break;
    }
    case 'city':
      part('Rain house',()=>timberHouse(-6.37,-9.075,0,14.82,6.32,5.05,2.26,'green'));
      character('Yellow umbrella','rain',1.78,-2.697,0,()=>rainWalk(1.78,-2.697));
      part('Curb',()=>{curb(1);curb(-1)});
      part('Lamp',()=>{streetLight(5.18,4.47,0);streetLight(11.1,-4.2,1)});
      part('Railing',()=>fence(11.71,20.01,1,1.713,'steel'));
      part('Stone parapets',()=>{
        for(const side of [-1,1]){
          const to=side>0?3:-14,from=-42;
          const at=side*5.85;
          const h=side>0?.49:.37;
          // A low, capped retaining wall follows the downhill promenade.
          for(let i=from;i<to;i++){
            const shade1=shade([.23,.249,.25],between(.83,1.16));
            beam([i,at,h/2-.041],[i+1,at,h/2-.041],.184,shade1,3,4,h/2+.029);
            beam([i,at,h-.027],[i+.995,at,h-.027],.208,[.407,.397,.371],3,4,.046);
            if((i-from)%6===3&&i<to-1){
              beam([i,at,0],[i,at,h+.082],.231,dark,3,4);
              beam([i,at,h+.069],[i,at,h+.134],.245,slate,3,4);
            }
            if(i<-7&&i%2===0){
              for(let n=0;n<16;n++){
                const a=between(.0,tau),r=between(.2,.71);
                const x=i+Math.cos(a)*r,y=at+side*(.83+Math.sin(a)*r);
                const hue=shade([.267,.312,.163],.69+.51*rnd());
                sphere3(x,y,h+.154*Math.cos(2*a),.412,.398,between(.26,.47),hue,2,8);
              }
            }
          }
        }
      });
      garden();
      break;
    case 'arnar':
      part('Grass',()=>meadow(-2.6,4.32,.683,32));
      part('Path',()=>fence(1.16,12.7,-1,1.5,'rope'));
      part('Coast',()=>cluster(5.1,-7.76,1.056,16));
      break;
    case 'kirk':
      part('Icelandic ewe',()=>farmSheep());
      part('Wildflowers',()=>{
         meadow(...plant(.919,4.331),.692,45,true);
         meadow(...plant(.515,4.543),.55,35,true);
      });
      part('Hawser',()=>fence(4.61,13,1,1.52,'rope'));
      break;
    case 'pier':
      part('Net loft',()=>timberHouse(17.42,-10.24,-.19,13.26,5.49,3.56,2.28,'red'));
      part('Green boathouse',()=>timberHouse(-17.95,-7.81,-.469,11.8,5.62,3.3,1.93,'sea'));
      part('Salt store',()=>timberHouse(-16.72,-16.94,-.469,9.14,4.78,2.84,1.54,'salt'));
      part('Blue workshop',()=>timberHouse(16.38,-19.24,-.24,10.32,5.88,3.19,1.66,'blue'));
      part('Cleat',()=>harbourCleat(-6.95,-4.71));
      part('Quay',()=>{fence(-6.52,-2.93,-1,.672,'quay')});
      character('Deckhand','port',-4.805,-1.77,0,()=>shoreWorker(-4.805,-1.77));
      pierWare();workingQuay();
      break;
    case 'lava':
      part('Crust',()=>{
        for(let n=0;n<11;n++){
          const [x,y]=plant(between(.352,.47),between(11.17,13.15));
          cluster(x,y,between(.089,.365),9);
        }
      });
      part('Rope',()=>fence(-24.21,-14.3,1,10.23,'rope'));
      break;
  }

  // Each bird is one swept wing pair, tapered body, tail fan and bill.
  // The negative bind height keeps moving wings out of the static shadow atlas.
  function gull(seed){
    const feather=[.82,.845,.87],back=[.49,.529,.556];
    const point=(x,y,z,c)=>vert(x,y,z-4,c,7,yaw,seed);
    for(const side of [-1,1]){
      const start=pos.length/3;
      for(const [span,nose,tail,up,c] of [
        [.018,.085,-.094,.037,feather],[.16,.116,-.078,.101,feather],
        [.287,.092,-.09,.117,back],[.435,.036,-.103,.103,back],
        [.588,-.047,-.116,.052,slate],[.69,-.115,-.124,.012,dark]]){
        const k=point(nose,side*span,up,c);
        point(tail,side*span,up-.036,c);
        if(k>start)quad(k-2,k-1,k+1,k);
      }
    }
    const start=pos.length/3;
    for(const [x,z,w,h,c] of [
      [-.291,.03,.073,.004,back],[-.15,.015,.029,.029,feather],
      [.01,0,.052,.07,feather],[.131,.02,.032,.036,feather],
      [.185,.048,.031,.036,feather],[.217,.044,.015,.014,cream],
      [.267,.04,.002,.002,[.78,.49,.16]]]){
      for(let n=0;n<6;n++){
        const k=point(x,w*Math.cos(tau*n/6),z+h*Math.sin(tau*n/6),c),l=k+(n===5?-5:1);
        if(k>=start+6)quad(k-6,l-6,l,k);
      }
    }
  }
  if(id==='reynis'||id==='arnar'||id==='pier'){
    for(const phase of [.06,1.33,2.63,4.33,5.98])gull(phase);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  mesh.setAttribute('stone',new T.Float32BufferAttribute(colors,4));
  mesh.setAttribute('living',new T.Float32BufferAttribute(detail,2));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  if(cast)mesh.userData.cast=cast;
  mesh.userData.grasses=Array.from(clumps.values(),c=>[c.x/c.area,c.y/c.area,Math.min(1,c.area*.35)]);
  return {mesh,lane,parts,shellRanges};
}


// Projectors share the car's Z-up coordinates with the floor, the lens and PMREM.
// Wide: measured horizon, vertical radians, inboard U limits at the two joins.
// Turn: horizon, radians, half arc and depth of the middle distance (metres).
// Stops use different positions for the actual openings between landmarks.
const survey={
  town:   [[.562,.766,.109,.844],[.532,.719,1.88, 56]],
  reynis: [[.535,.744,.176,.684],[.505,.738,1.89, 71]],
  skogar: [[.585,.663,.338,.774],[.512,.768,1.74,105]],
  desert: [[.499,.585,.110,.654],[.525,.739,1.96,485]],
  land:   [[.532,.694,.429,.830],[.588,.739,1.64, 86]],
  thing:  [[.532,.679,.286,.657],[.497,.674,1.78, 81]],
  city:   [[.579,.829,.359,.785],[.554,.858,1.84, 32]],
  arnar:  [[.489,.719,.319,.769],[.454,.683,1.76,266]],
  kirk:   [[.546,.663,.208,.816],[.518,.762,1.84,105]],
  pier:   [[.612,.739,.302,.822],[.594,.729,1.83, 67]],
  lava:   [[.503,.778,.334,.797],[.561,.794,1.68, 85]]
}
// Azimuth relative to the frame, elevation, paint exposure and key power.
const lightMarks={
  town:[-.163,.116,.497,.92],reynis:[.56,.229,.52,.41],
  skogar:[.69,.225,.482,.96],desert:[-.38,.213,.653,.74],
  land:[.71,.185,.528,.87],thing:[-.57,.173,.626,.55],
  city:[.167,.112,.612,.58],arnar:[-.14,.134,.632,.61],
  kirk:[-.22,.155,.58,.84],pier:[-.47,.252,.543,.71],
  lava:[-.24,.076,.542,.69]
}
function setPano(i,texture,reverse){
  if(!u.pano)Object.assign(u,{
    pano:{value:null},hinterland:{value:null},
    reverseFrame:{value:new T.Vector4()},panoFrame:{value:new T.Vector4()},
    windowUV:{value:new T.Vector4()},shoot:{value:new T.Vector4()},aperture:{value:new T.Vector4()},
    axisF:{value:new T.Vector3()},axisR:{value:new T.Vector3()},axisU:{value:new T.Vector3()},
    nodal:{value:new T.Vector3()},production:{value:new T.Vector4()}
  })
  u.pano.value=texture||null
  u.hinterland.value=reverse||null
  if(!i){u.panoFrame.value.set(0,0,0,0);return}
  const q=stops[i], [wide,back]=survey[q.id]
  const [,a,e,d,x,y,g]=q.orbit.hero
  const co=Math.cos(a),sn=Math.sin(a),tilt=Math.sin(e),sp=Math.cos(e)
  const b=Math.atan2(Math.sin(g)*sn,Math.cos(g)*sp-Math.sin(g)*co*tilt)
  const f=u.axisF.value.set(-co*sp,-sn*sp,-tilt)
  u.nodal.value.copy(f).multiplyScalar(-d).setZ(.77+tilt*d)
  const right=u.axisR.value.set(-sn,co,0).applyAxisAngle(f,-b)
  u.axisU.value.crossVectors(right,f)
  u.windowUV.value.fromArray(q.register)
  u.aperture.value.fromArray(lightMarks[q.id])
  u.panoFrame.value.fromArray(wide)
  u.reverseFrame.value.fromArray(back)
  u.shoot.value.set(x,y,q.orbit.gate,d)
  u.production.value.fromArray([[.42,.58,0,0],[.045,.955,0,0],[.13,.23,.64,0],[0,0,0,1]][q.light])
}

// The road is the local XY plane. Roll gravity in this frame, not the car
// alone. This keeps contact patches, reflections and all set dressing aligned.
const actionState={lift:0,grade:0,pitch:0,droop:0};
const axles=driving.rollers;
u.roadGrade={value:0};
function roadAngle(){
 const t=transit?.t||0;
 return (stops[stop].grade||0)*(1-T.MathUtils.smootherstep(Math.min(t,1-t),.29,.5));
}
let gritCloud,gritPause=0;
// A single instanced batch for two wheel jets, the shared ash layer and
// short-lived grit. Local Z is normal to the road, including the steep pass.
function addSpray(){
 const geometry=new T.InstancedBufferGeometry(),grain=[],curl=[];
 let bits=3543;
 function rand(){bits=(Math.imul(1664525,bits)+1013904223)>>>0;return bits/4294967296}
 const counts=low?[32,64,96]:[56,114,178];
 for(let k=0;k<3;k++){
   const n=counts[k];
   for(let i=0;i<n;i++){
     // Stratify the distance along each tyre path so adjacent puffs
     // overlap, with a separate seed for size, wind and material.
     grain.push((i+.85*rand())/n,i%2?1:-1,k,rand());
     curl.push(rand(),rand(),rand(),rand());
   }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 geometry.setIndex([0,1,2,0,2,3]);geometry.instanceCount=grain.length/4;
 geometry.setAttribute('grain',new T.InstancedBufferAttribute(Float32Array.from(grain),4));
 geometry.setAttribute('curl',new T.InstancedBufferAttribute(Float32Array.from(curl),4));
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,forceSinglePass:true,
   uniforms:{period:u.period,sun:u.sun,mirrorLand:u.mirrorLand,bake:u.bake,
     sunFlow:u.sunFlow,sunDay:u.sunDay,sunInfo:u.sunInfo,
     cloudAtlas:u.cloudAtlas,cloudPath:u.cloudPath,cloudAir:u.cloudAir,skyDeck:u.skyDeck,
     distanceM:u.distanceM,lane:u.lane,port:u.port,basalt:u.basalt,
     dust:{value:new T.Vector3()}},
   vertexShader:"// Both passes use the same measured centreline as the ground shader.\n// Scoria disperses higher in the dry valley than up on the rock pass.\nvec2 cubicLane(float x,float p,float s,vec4 c){float t=clamp((x-p)*s,0.,1.);return vec2(c.x+t*(c.y+t*(c.z+t*c.w)),(c.y+t*(2.*c.z+3.*t*c.w))*s);}vec2 laneNode(float k,float x,float bend){vec2 arcValue=vec2(0.);if(k==5.){if(x<0.0000000){if(x<-29.4800000){if(x<-87.0000000){arcValue=cubicLane(x,-143.0000000,0.0178571,vec4(-22.0000000,0.0000000,45.7577176,-26.7577176));}else{if(x<-54.3100000){arcValue=cubicLane(x,-87.0000000,0.0305904,vec4(-3.0000000,6.5626823,-5.1827710,3.2800886));}else{arcValue=cubicLane(x,-54.3100000,0.0402739,vec4(1.6600000,4.5857693,10.3584614,-8.4342307));}}}else{if(x<-11.5500000){if(x<-20.2700000){arcValue=cubicLane(x,-29.4800000,0.1085776,vec4(8.1700000,0.0000000,-2.2677958,0.8277958));}else{arcValue=cubicLane(x,-20.2700000,0.1146789,vec4(6.7300000,-1.9430207,-2.8551988,1.4182195));}}else{if(x<-3.3600000){arcValue=cubicLane(x,-11.5500000,0.1221001,vec4(3.3500000,-3.1921838,-2.6287159,2.6108996));}else{arcValue=cubicLane(x,-3.3600000,0.2976190,vec4(0.1400000,-0.2530940,0.0861880,0.0269060));}}}}else{if(x<24.5000000){if(x<10.4100000){if(x<3.3900000){arcValue=cubicLane(x,0.0000000,0.2949853,vec4(0.0000000,0.0000000,1.6148440,-0.8748440));}else{arcValue=cubicLane(x,3.3900000,0.1424501,vec4(0.7400000,1.2531549,-0.9483625,0.7552076));}}else{if(x<17.7900000){arcValue=cubicLane(x,10.4100000,0.1355014,vec4(1.8000000,1.7052348,3.5799432,-1.6551780));}else{arcValue=cubicLane(x,17.7900000,0.1490313,vec4(5.4300000,3.5455596,0.7260025,-0.4415621));}}}else{if(x<55.0000000){if(x<34.7700000){arcValue=cubicLane(x,24.5000000,0.0973710,vec4(9.2600000,5.6215292,1.3025287,-1.5240579));}else{arcValue=cubicLane(x,34.7700000,0.0494315,vec4(14.6600000,7.1985174,-5.9858525,4.2273352));}}else{if(x<93.0000000){arcValue=cubicLane(x,55.0000000,0.0263158,vec4(20.1000000,14.8559109,41.5648560,-29.2207669));}else{arcValue=cubicLane(x,93.0000000,0.0147059,vec4(47.3000000,18.4733135,-2.7466269,-4.3266865));}}}}}else if(k==10.){if(x<10.1500000){if(x<-11.3800000){if(x<-39.7900000){if(x<-86.0000000){arcValue=cubicLane(x,-161.0000000,0.0133333,vec4(21.0000000,0.0000000,-75.0000000,50.0000000));}else{arcValue=cubicLane(x,-86.0000000,0.0216403,vec4(-4.0000000,0.0000000,14.2800000,-9.5200000));}}else{if(x<-20.6800000){arcValue=cubicLane(x,-39.7900000,0.0523286,vec4(0.7600000,0.0000000,-6.6000000,4.4000000));}else{arcValue=cubicLane(x,-20.6800000,0.1075269,vec4(-1.4400000,0.0000000,2.9381101,-1.7381101));}}}else{if(x<0.0000000){if(x<-3.8500000){arcValue=cubicLane(x,-11.3800000,0.1328021,vec4(-0.2400000,0.5359173,0.0381654,-0.2040827));}else{arcValue=cubicLane(x,-3.8500000,0.2597403,vec4(0.1300000,0.0000000,-0.2115388,0.0815388));}}else{if(x<4.3300000){arcValue=cubicLane(x,0.0000000,0.2309469,vec4(0.0000000,-0.2007109,-0.0393062,-0.0799828));}else{arcValue=cubicLane(x,4.3300000,0.1718213,vec4(-0.3200000,-0.6979591,-1.6177084,0.4656675));}}}}else{if(x<58.0000000){if(x<26.8600000){if(x<19.8200000){arcValue=cubicLane(x,10.1500000,0.1034126,vec4(-2.1700000,-4.2142150,-2.9377007,0.4519157));}else{arcValue=cubicLane(x,19.8200000,0.1420455,vec4(-8.8700000,-6.3584736,-6.0232206,3.2516942));}}else{if(x<43.1800000){arcValue=cubicLane(x,26.8600000,0.0612745,vec4(-18.0000000,-20.0518836,0.7733481,0.2285355));}else{arcValue=cubicLane(x,43.1800000,0.0674764,vec4(-37.0500000,-16.1817517,-2.0532480,3.0349997));}}}else{if(x<104.0000000){if(x<74.0000000){arcValue=cubicLane(x,58.0000000,0.0625000,vec4(-52.2500000,-12.0736827,-3.0263062,5.5499888));}else{arcValue=cubicLane(x,74.0000000,0.0333333,vec4(-61.8000000,-2.7681159,1.0362319,0.2318841));}}else{if(x<127.0000000){arcValue=cubicLane(x,104.0000000,0.0434783,vec4(-63.3000000,0.0000000,23.0835701,-11.7835701));}else{arcValue=cubicLane(x,127.0000000,0.0196078,vec4(-52.0000000,23.9842577,21.0314847,-22.0157423));}}}}}else {float d=1.+.065*abs(x);arcValue=vec2(bend*x*x/d,bend*x*(1.+d)/(d*d));}return arcValue;}\n\nattribute vec4 grain,curl;\nuniform vec4 period,lane,port;\nuniform vec3 dust;\nuniform vec3 sun;\nuniform float bake,distanceM,mirrorLand;\n// A pair of advected, sheared cloud decks. In this light-space projection a\n// point translated along the solar vector still has exactly the same key.\nuniform vec4 sunFlow,sunDay,sunInfo,cloudPath,cloudAir,skyDeck;\nuniform sampler2D cloudAtlas;\nvec2 lightSpace(vec3 p){\n   vec2 l=normalize(sun.xy);\n   vec2 g=p.xy-sun.xy*(p.z/max(.025,sun.z));\n   return vec2(dot(g,vec2(l.y,-l.x)),dot(g,l)*sunFlow.w)*sunFlow.x;\n}\nvec2 projectCloud(vec2 eye,vec3 dir){\n   return eye+lightSpace(dir)*(1.08/(sunFlow.x*max(.59,.646+1.24*dir.z)));\n}\nvec2 cloudUV(vec2 q){\n   return vec2(q.x+.23*q.y,q.y-.20*q.x)+cloudPath.xy;\n}\nvec2 upperUV(vec2 q){\n   return vec2(.44*q.x-.26*q.y,1.19*q.y+.08*q.x)+cloudPath.zw;\n}\nfloat gapFraction(float low,float high){\n   return smoothstep(.302,.711,1.-mix(low,high,cloudAir.x)+cloudAir.y);\n}\nfloat gapAt(vec2 q){\n   return gapFraction(textureLod(cloudAtlas,cloudUV(q),0.).r,textureLod(cloudAtlas,upperUV(q),0.).b);\n}\nfloat gapForLight(float key){\n   return clamp((key-sunDay.x)/max(.01,sunDay.y-sunDay.x),0.,1.);\n}\nfloat keyThroughCloud(vec3 point){\n   if(bake>.5)return .814;\n   return mix(sunDay.x,sunDay.y,gapAt(lightSpace(point)));\n}\nfloat shadeAt(vec3 point){\n   return (1.-keyThroughCloud(point))*sunInfo.x*1.34;\n}\nvec3 cloudReturn(vec3 rgb,float direct,float lambert){\n   // Preserve blue skylight in open shade. Daylight only: window, headlight\n   // and night emission must remain independent of the cloud field.\n   float d=(direct-.762)*sunInfo.x*(1.-bake)*(.57+.51*cloudAir.w);\n   vec3 gain=vec3(.56,.415,.282)*(.57+.62*lambert);\n   return rgb*(1.+gain*d);\n}\n\nvarying vec2 point,eddy,currents;\nvarying vec4 pigment;\nvarying vec2 floorBand;\nvoid main(){\n  gl_Position=vec4(2.,2.,2.,1.);\n  if(bake>.5||dust.y<.0001)return;\n  bool valley=port.x==10.,grit=grain.z>1.5,cloud=grain.z>.5&&!grit;\n  float side=grain.y,clock=dust.x;\n  float lengthM=valley?42.:26.;\n  // The resting launcher is a slow-motion moment. Heavy debris follows\n  // a short flight. Finer ash outlives the contact jets and loses speed.\n  float airborne=.112+.297*curl.z*curl.z;\n  float throwM=airborne*(6.7+5.03*curl.w);\n  float passage=grit?throwM:cloud?lengthM:7.72;\n  float speed=grit?throwM*.173/airborne:cloud?.74:1.24;\n  float t=fract(grain.x+(distanceM+clock*speed)/passage);\n  // A short pop at the contact patch, then the two jets join behind\n  // the bumper. Height and spread taper independently of camera distance.\n  float d=t*passage;\n  float x=-1.494-d;\n  vec2 road=laneNode(port.x,x+distanceM,lane.y);\n  road.x-=laneNode(port.x,distanceM-1.494,lane.y).x;\n  float height=valley?1.076:.91;\n  // A shared pocket of rising air spans both wheel paths. Shear moves\n  // faster at the top of a billow than it does in the surface dust.\n  float stream=d-.829*clock;\n  float curlUp=.56*sin(1.34*stream+1.33)+.29*sin(2.473*stream+.27*clock)+.15*cos(4.11*stream);\n  float wind=sin(.79*d-1.17*clock+.77)+.41*sin(2.65*d-1.46*clock);\n  float gust=sin(1.86*d-clock*1.33+side*1.46);\n  float slip=sin(6.2831*(curl.w+.118*clock));\n  float sizeX,sizeY,sizeZ,offset,z,opacity;\n  if(grit){\n    // Individual ballistic arcs. A short flight for the heavy grains.\n    z=.015+4.905*airborne*airborne*t*(1.-t)*height;\n    offset=side*(.757+t*(curl.y-.27)*.93);\n    sizeZ=.003+.016*grain.w*grain.w*(1.-t*.7);\n    sizeX=sizeZ*1.69;sizeY=sizeZ;\n    opacity=.89*sin(3.141593*t)*(1.-.66*t);\n  }else if(!cloud){\n    float pop=1.-exp(-2.49*d);\n    float swell=pop*(1.-t*t);\n    offset=side*(.754+swell*(.196+(.59*curl.x-.24))+.072*slip);\n    z=.028+height*swell*(.072+.357*curl.z+.063*gust);\n    sizeX=.23+pop*(.519+.619*curl.y);\n    sizeY=.12+pop*(.323+.398*curl.x);\n    sizeZ=(.115+swell*(.294+.474*curl.w))*height;\n    opacity=.258*pop*(1.-smoothstep(.17,1.,t))*(.61+.69*grain.w);\n  }else{\n    float pop=smoothstep(.08,1.89,d);\n    // Normalised ballistic fall, followed by a low persistent veil. The\n    // heavier grains have already landed by the time the paths converge.\n    float settle=(1.-t*t)*(1.-t)*(1.-.43*t);\n    float loft=pop*height*settle;\n    // Give the valley's high, wide establishing shot a fuller pair of\n    // wakes near the tyres, while keeping the distant ribbon unchanged.\n    float wake=valley?1.-smoothstep(2.1,10.4,d):0.;\n    float vol=loft*(1.+.408*wake)*(1.078+.184*gust+.111*slip+.329*curlUp);\n    offset=(.041+.846*settle+.28*wake)*side*(.221+curl.x)+.119*wind+.163*curlUp+.299*t;\n    z=.01+.026*settle+vol*(.061+.822*curl.z*curl.z);\n    sizeX=(1.72+1.067*curl.y)*(.27+.73*pop);\n    sizeY=.152+.251*wake+(.907+.75*curl.y)*settle;\n    sizeZ=.019+.139*settle+vol*(.524+.893*curl.w);\n    opacity=.165*(1.+.405*wake)*pop*(.68+.73*grain.w)*(.84+.15*wind+.252*curlUp)*(1.-smoothstep(.26,1.,t));\n  }\n  vec3 pointM=vec3(x,road.x+offset*sqrt(1.+road.y*road.y),z);\n  vec4 eye=modelViewMatrix*vec4(pointM,1.);\n  if(-eye.z<.41)return;\n  vec3 gaze=normalize(cameraPosition-pointM);\n  vec3 tangent=normalize(vec3(1.,road.y,0.)),crossRoad=vec3(-tangent.y,tangent.x,0.);\n  float endOn=abs(dot(tangent,gaze));\n  // Project a 3D ellipsoid onto the sensor. This avoids camera-facing\n  // round disks that appear to grow vertically on the last few metres.\n  mat3 view=mat3(modelViewMatrix);\n  vec2 X=(view*tangent).xy*sizeX,Y=(view*crossRoad).xy*sizeY,Z=view[2].xy*sizeZ;\n  mat2 cov=outerProduct(X,X)+outerProduct(Y,Y)+outerProduct(Z,Z);\n  float det=sqrt(max(1e-14,determinant(cov)));\n  mat2 root=(cov+mat2(det))*inversesqrt(max(1e-9,cov[0].x+cov[1].y+2.*det));\n  vec2 screen=root*position.xy;\n  float heightAtPoint=z+sizeZ*dot(inverse(root)*Z,position.xy);\n  float taper=mix(.005,.087,min(1.,sizeZ));\n  floorBand=vec2(heightAtPoint/taper,grit?1.:0.);\n  eye.xy+=screen;\n  gl_Position=projectionMatrix*eye;\n  point=position.xy;\n  eddy=vec2(grain.w,curl.y)+vec2(.047*clock,.029*clock+slip*.036)+point*vec2(.38,.275);\n  vec3 sensorOffset=transpose(view)*vec3(screen,0.);\n  vec3 p=pointM+sensorOffset;\n  // Coarse folds convect in road space. The finer octave is carried\n  // independently by each puff, so long tails do not swim in screen UV.\n  currents=vec2((-p.x-.83*clock+.24*p.y)*.063,\n     (p.z+.34*p.y-.112*clock)*.204);\n  float hot=pow(max(0.,dot(-gaze,sun)),3.);\n  vec3 ash=valley?vec3(.742,.659,.569):vec3(.764,.632,.509);\n  vec3 colour=grit?mix(vec3(.102,.079,.067),ash,grain.w*grain.w):\n    ash*(.701+.386*curl.z+.261*hot+.073*slip);\n  colour*=period.x*vec3(1.013,.923,.885)+period.y+period.z*vec3(1.,.837,.701)+period.w*vec3(.268,.387,.584);\n  float range=smoothstep(grit?.48:1.07,grit?1.14:2.79,-eye.z);\n  // Retreating down a tyre line stacks many more samples in one pixel.\n  // Compensate along that line while retaining the low tyre roost.\n  float toward=abs(gaze.x);\n  float angle=max(endOn,toward*.96);\n  float travelGain=grit?1.:dust.z*(1.-(cloud?.738:.434)*angle*angle*angle);\n  float density=opacity*range*travelGain*dust.y;\n  colour=cloudReturn(colour,keyThroughCloud(pointM),.68);\n  pigment=vec4(mix(colour,pow(colour,vec3(2.2)),mirrorLand),density);\n}\n",fragmentShader:"uniform sampler2D basalt;\nvarying vec2 point,eddy,currents;\nvarying vec4 pigment;\nvarying vec2 floorBand;\nvoid main(){\n  float r2=dot(point,point);\n  if(r2>=1.||floorBand.x<=.0)discard;\n  float soft=1.-r2;\n  float a=soft*soft;\n  if(floorBand.y<.5){\n    // Share the existing repeating mineral map. Two differently oriented\n    // octaves keep contiguous swirls visible without a full-screen pass.\n    vec3 vapour=texture2D(basalt,currents+.025*point,-.7).rgb;\n    float fold=texture2D(basalt,mat2(1.1,-.72,.72,1.1)*eddy+.21*vapour.gr).g;\n    float rough=.57*vapour.r+.43*fold;\n    a*=smoothstep(0.,1.,floorBand.x)*clamp(1.+(rough-.435)*3.09,.14,1.86);\n  }\n  gl_FragColor=vec4(pigment.rgb,pigment.a*a);\n}\n"
 });
 const grit=new T.Mesh(geometry,mat);
 grit.frustumCulled=false;grit.renderOrder=9;grit.name='Scoria drift';
 view.env.add(grit);return grit
}
// Small lens bloom seeded on the measured outer contour of the Model 3 lamp.
// It is rendered at real depth, including in wet surfaces, and therefore hides
// under a foreground shoulder or a passing building.
let afterglow;
function lampLens(){
 const profile=[
   [-2.226,.417,.916],[-2.22,.455,.918],[-2.206,.494,.920],[-2.191,.538,.922],
   [-2.173,.576,.924],[-2.157,.61,.925],[-2.139,.647,.925],[-2.118,.681,.924],
   [-2.098,.712,.920],[-2.078,.737,.907],[-2.068,.752,.889],[-2.065,.762,.864],
   [-2.067,.766,.835],[-2.082,.757,.819],[-2.106,.728,.817],[-2.119,.702,.818],
   [-2.139,.667,.818],[-2.158,.627,.82],[-2.177,.592,.821],[-2.185,.563,.822]];
 const geom=new T.BufferGeometry(),locations=[],params=[];
 for(const side of [-1,1])for(let j=0;j<profile.length;j++){
    const [x,y,z]=profile[j];
    locations.push(x-.006,side*(y+.006),z);
    params.push(side,j/(profile.length-1),j<10?1.:.71);
 }
 // Two actual projector cells and two surveyed street luminaires. They
 // share the tail emitter draw and are hidden by foreground geometry.
 for(const sign of [-1,1]){
   locations.push(1.954,.762*sign,.663,0,0,0);
   params.push(sign,0,-1,sign,0,-2);
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(locations,3));
 geom.setAttribute('arc',new T.Float32BufferAttribute(params,3));
 const mat=new T.ShaderMaterial({
    transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{pixels:u.pixels,period:u.period,mirrorLand:u.mirrorLand,bake:u.bake,power:{value:0},
       port:u.port,roadLights:u.roadLights,streetHeads:u.streetHeads,distanceM:u.distanceM},
    vertexShader:`
      uniform vec2 pixels;uniform float power,bake;uniform vec4 period;
      uniform vec4 port,roadLights;uniform vec3 streetHeads[2];uniform float distanceM;
      attribute vec3 arc;
      varying vec3 glow;
      void main(){
        if(arc.z<0.){
           bool lamp=arc.z<-1.5;
           float energy=lamp?(port.x==8.?(.046+.83*period.z/.64+.94*period.w):0.):roadLights.x;
           if(bake>.5||energy<.0001){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;glow=vec3(0.);return;}
           vec3 origin=lamp?streetHeads[arc.x<0.?0:1]-vec3(distanceM,0.,.022):position+vec3(0.,0.,roadLights.w);
           vec3 ray=cameraPosition-origin;
           float dist=length(ray);
           vec3 dir=ray/max(.0001,dist);
           float front=smoothstep(-.09,.67,dir.x+.21*dir.y*arc.x)*smoothstep(-.82,-.25,dir.y*arc.x);
           float seen=lamp?smoothstep(-.09,.46,-dir.z):front*(1.-smoothstep(.28,.69,dir.z));
           vec4 eye=modelViewMatrix*vec4(origin+dir*min(dist*.15,lamp?.092:.146),1.);
           float px=pixels.y*projectionMatrix[1][1]*.5/max(.51,-eye.z);
           gl_Position=projectionMatrix*eye;
           gl_PointSize=clamp(px*(lamp?2.35:1.29),3.,310.);
           glow=vec3(energy*seen,arc.z,px);
           return;
        }
        vec4 eye=modelViewMatrix*vec4(position,1.);
        vec3 v=normalize(cameraPosition-position);
        float factor=smoothstep(-.025,.62,-v.x+.56*v.y*arc.x)*smoothstep(-.945,-.18,v.y*arc.x-.21*v.x);
        float scale=pixels.y*projectionMatrix[1][1]*.5/max(.5,-eye.z);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(scale*(.205+.085*period.w),2.,182.);
        glow=vec3(power*arc.z*factor*(1.-bake),.74+.55*period.w+.13*period.z,scale);
      }`,
    fragmentShader:`
      uniform float mirrorLand;
      varying vec3 glow;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r2=dot(p,p);
        if(r2>1.)discard;
        float f=(1.-r2)*(1.-r2);
        if(glow.y<0.){
           if(mirrorLand>.5)discard;
           bool street=glow.y<-1.5;
           vec3 tint=street?vec3(1.,.605,.264):vec3(.493,.737,1.);
           float bloom=f*(.182*exp(-5.1*r2)+.345*exp(-55.*r2));
           float tight=exp(-r2*314.);
           vec3 c=tint*bloom+vec3(1.,.975,.88)*tight*.69;
           gl_FragColor=vec4(c,glow.x*(street?.97:.92));
           return;
        }
        float halo=.079*f*exp(-r2*2.85);
        float core=.612*exp(-43.*r2);
        float small=1.-smoothstep(14.,98.,glow.z);
        vec3 c=vec3(1.,.033,.009)*(halo+.201*small*f)+vec3(1.,.152,.031)*core;
        gl_FragColor=vec4(c,glow.x*glow.y*mix(.825,.508,mirrorLand));
      }`
 });
 const lights=new T.Points(geom,mat);
 lights.name='Iceland · rear optics';lights.frustumCulled=false;lights.renderOrder=11;
 view.env.add(lights);return lights;
}
// The glacier retains its unlit daytime rear optics. Use the just-resolved
// phase in the same frame as the dipped beams, including a direct time seek.
function practicalHour(dip){
 if(stop!==0||dip<.0001)return;
 afterglow??=lampLens();
 afterglow.visible=true;
 afterglow.material.uniforms.power.value=.93*dip;
}
function directAction(studio,motion){
 const t=transit?.t||0,from=transit?.from;
 const riding=!studio&&stops[stop].id==='desert';

 const pass=motion?.door?1-T.MathUtils.smootherstep(motion.u,.24,.506):journey?(journey.out?1-T.MathUtils.smootherstep(journey.t,0,.44):T.MathUtils.smootherstep(journey.t,1.7,2.2)):1;
 actionState.grade=u.roadGrade.value=studio?0:roadAngle()*pass;
 shower.set(studio,pass);
 sulphur(!studio&&stop===11?pass:0)
 if(gritCloud)gritCloud.visible=false;
 const climbs=!studio&&stops[stop].id==='land';
 if(afterglow)afterglow.visible=false;
 if(!studio&&stop&&pass>.001){
    afterglow??=lampLens();
    afterglow.visible=true;
    afterglow.material.uniforms.power.value=pass*(.84+.27*period.w)*(stop===11?1.+u.ventMix.value.x*1.3:1.);
 }
 if((riding||climbs)&&pass>.001){
   gritCloud??=addSpray();gritCloud.visible=true;
   // A held timeline samples a fixed wind field. On release subtract the
   // held interval as well, so a long pause cannot jump the dust ahead.
   const air=reduced.matches?0:(transit?.manual?transit.airAtStart:time)-gritPause;
   const density=(low?1.73:1)*pass*(1-(transit?u.cine.value.w:0));
   const wide=T.MathUtils.smoothstep(cam.position.length(),12,68);
   gritCloud.material.uniforms.dust.value.set(air,density,(riding?.92:.86)+.71*wide);
 }
 const progress=(riding||climbs)?t:T.MathUtils.smootherstep(t,0,1);
 const spin=!studio&&transit?transit.story?.spin??4*Math.PI*progress:0;
 // Match the contact patch to world travel on either side of the edit.
 if(!studio&&!journey)u.distanceM.value=transit?.i!==transit?.from?(progress-(from===stop?0:1))*4*Math.PI*.337:0;
 if(!studio&&transit?.story){
   const m=transit.story;
   u.distanceM.value=(m.step-(stop===m.from?0:1))*2*Math.PI*m.turns*.337;
 }
 if(!studio||actionState.spin)for(const hub of axles)hub.rotation.y=spin;
 actionState.spin=spin;
}

// The picture is the score. These coordinates use the same Z-up frame,
// roll and off-axis projection as the visible car, including custom orbits.
// This calculation has no timers and no dependency on audio decoding.
const soundstage=(()=>{
  const {sin,cos,abs,hypot,max,min,sqrt}=Math,S=T.MathUtils.smootherstep;
  // Same camera, acoustic occlusion and foot contacts for each score.
  // Trims in dB relative to the previous travelling perspective.
  const mixing={bed:1,wind:.8,side:.94,rear:.365,detail:.795,return:.505,water:.95,clarity:.842};
  const studies={
    A:{moor:-18,air:-11,sedge:-10,quay:-9,drizzle:-5,breakers:-13,falls:-10,spring:-10,steps:-4,cycle:-4,rope:-3,gull:-5,horse:-3,sheep:-3},
    B:{moor:-15,air:-9,sedge:-8,quay:-8,drizzle:-4,breakers:-11,falls:-9,spring:-9,steps:-3,cycle:-3,rope:-3,gull:-5,horse:-3,sheep:-3},
    C:{moor:-16,air:-10,sedge:-7.5,quay:-9,drizzle:-5,breakers:-12,falls:-9.5,spring:-10,steps:-4,cycle:-4,rope:-4,gull:-5,horse:-3,sheep:-3}
  };
  const code=new URLSearchParams(window.location.search).get('mixStudy');
  const study=Object.hasOwn(studies,code)?code:'A';
  const trims=Object.fromEntries(Object.entries(studies[study]).map(([id,db])=>[id,10**(db/20)]));
  const ceiling={moor:1840,air:2400,sedge:6050,drizzle:8300,quay:2970,breakers:6350,falls:6020,spring:4480};
  function balance(stage){
    for(const id in stage){
      const s=stage[id],gain=trims[id]??1;
      s.gain*=gain;s.send*=gain;
      if(ceiling[id])s.hz=min(s.hz,ceiling[id]);
    }
    return stage;
  }
  // Respond to sustained spatial presence, never to individual foot strikes.
  // The melody stays in stereo and never follows the camera pan.
  function scoreGain(stage){
    const amount=(id,scale)=>(stage[id]?.gain||0)*scale;
    const near=max(amount('steps',19),amount('cycle',29),amount('rope',20));
    const water=max(amount('breakers',10),amount('falls',19),amount('drizzle',22));
    return .91*(1-.28*S(near,.15,1)-.136*S(water,.24,1));
  }
  // Quiet diffuse air, independent of the camera. Gain and colour are
  // per location, including sheltered streets, open ridges and the pier.
  const beds={
    glacier:[.071,3560],town:[.051,2230],reynis:[.046,3970],skogar:[.051,2970],
    desert:[.076,4480],land:[.081,3990],thing:[.067,2820],city:[.022,1870],
    arnar:[.058,3830],kirk:[.069,2550],pier:[.047,2450],lava:[.064,3550]
  };
  const wind={
    glacier:.082,town:.048,reynis:.089,skogar:.043,desert:.116,land:.128,
    thing:.063,city:.022,arnar:.103,kirk:.055,pier:.080,lava:.068
  };
  // Leave high rustling to actual grass. Open lava, the ice basin and
  // walled streets have different amounts of exposed air at the same gust.
  const breezeColour={
    glacier:2780,town:1320,reynis:2460,skogar:1910,desert:3540,land:2520,
    thing:1710,city:845,arnar:2480,kirk:1580,pier:2310,lava:3180
  };
  const greenery={town:.167,skogar:.119,thing:.192,arnar:.114,kirk:.20};
  const soles={
    rain:[0,3,2,5,4,7,6,1,4,5,0,7,2,1,6,3],
    trail:[8,13,10,14,9,15,12,11,8,15,14,9,12,13,11,10],
    port:[16,18,21,17,22,23,20,19,24,18,22,19,16,21,23,20]
  };
  const view=new T.Vector3(),ray=new T.Vector3(),eye=cam.position;
  const unit=x=>clamp(x,0,1);
  let mix,heel,location,lastTime,callAt,ropeAt,bird;
  function write(id,gain,pan,hz,send=0){
    const m=mix[id]??={gain:0,pan:0,hz:0,send:0};
    const w=m.gain+gain,a=w>0?gain/w:1;
    m.pan+=(clamp(pan,-.91,.91)-m.pan)*a;
    m.hz+=(hz-m.hz)*a;
    m.gain=w;m.send+=send;
    return m;
  }
  // World-space ear axes stay continuous through the edge of the
  // projection and directly behind the listener. Screen position only
  // contributes a little extra definition at the centre of the frame.
  const ear=new T.Vector3();
  function point(x,y,z){
    view.set(x,y,z);
    ray.copy(view).sub(eye);
    const range=ray.length();
    ray.multiplyScalar(1/max(.0001,range));
    const head=unit(.5+.5*ray.dot(forward)),side=ray.dot(ear);
    view.project(cam);
    const centre=view.z>=-1&&view.z<1?(1-S(abs(view.x),.15,1.35))*(1-S(abs(view.y),.56,1.46)):0;
    const focus=.78*head**1.95+.22*centre;
    return {pan:side*.88*mixing.side,range,focus,head};
  }
  const presence=p=>mixing.rear+(1-mixing.rear)*p;
  // A shore or waterfall occupies a much wider angle than a single actor.
  function basin(i,at,depth,alt,spread){
    const q=stops[i], [,a,e,d,cx]=q.orbit.hero;
    const right=(at-cx)*depth*q.orbit.gate;
    const v=d*cos(e)-depth;
    const x=v*cos(a)-sin(a)*right,y=v*sin(a)+cos(a)*right;
    const z=.77+d*sin(e)+alt*depth;
    const p=point(x,y,z);
    p.focus=p.focus*.31+.69*p.head**(spread*.438);
    p.pan*=.515;
    return p;
  }
  function mark(a,right,depth,z){
    return point(cos(a)*depth-sin(a)*right-u.distanceM.value,
                 sin(a)*depth+cos(a)*right,z);
  }
  function plant(q,fraction,depth,z,cold=false){
    const [,a,,r,cx]=cold?q.orbit.beforeSunrise:q.orbit.hero;
    return mark(a,(fraction-cx)*depth*q.orbit.gate,r-depth,z);
  }
  function sweep(i,strength,power){
    const patches=bankMesh?.geometry.userData.grasses;
    if(!patches?.length||i!==stop)return;
    let side=0,total=0;
    for(const [x,y,mass] of patches){
      const r=point(x-u.distanceM.value,y,.37);
      // Peripheral rustle is wider than a footfall. A near foreground
      // blade may sit just below the frame.
      const width=view.z>=-1&&view.z<1?(1-S(abs(view.x),.3,1.65))*(1-S(abs(view.y),.85,2.3)):0;
      const w=mass*(.235+.34*r.head+.425*width)/(1+(r.range*.155)**2);
      side+=r.pan*w;total+=w;
    }
    const rustle=(1-Math.exp(-1.25*total));
    write('sedge',strength*power*rustle,side/max(total,.001),2800+6100*rustle);
  }
  function landscape(i,power,t){
    if(power<.0001)return;
    const q=stops[i],id=q.id;
    // When animation or the sky clock is held, do not sustain a gust
    // indefinitely. Rain and breakers stay independent of moving plants.
    const gust=(reduced.matches||transit?.manual)?0:i===stop?u.grassWind.value:breezeAt(i,t);
    const [room,lowpass]=beds[id];
    const breath=1+.049*sin(.223*t+q.anchor)+.026*cos(.403*t+2*q.anchor);
    write('moor',room*power*mixing.bed*breath,0,lowpass*(.93+.19*gust));
    if(id==='pier'){
      const edge=point(-6.95,-4.71,.42);
      write('quay',.061*power*mixing.water*(.77+.23*edge.focus),.19*edge.pan,2130+1160*edge.focus);
    }
    const air=wind[id]*(.032+gust)*mixing.wind;
    write('air',air*power,.24*sin(.67*t+q.anchor)*gust,620+breezeColour[id]*(.52+.53*gust));
    if(greenery[id]&&!reduced.matches&&!transit)sweep(i,greenery[id]*gust*mixing.wind,power);
    if(id==='city'){
      write('drizzle',(.056+.006*sin(t*.63)+.009*gust)*power,0,9350);
    }
    if(id==='reynis'||id==='arnar'){
      const near=id==='reynis';
      const r=near?basin(i,.704,84,-.014,3):basin(i,.657,243,-.236,4);
      const shore=near?.441:.173;
      write('breakers',shore*presence(r.focus)*power*mixing.water,r.pan,2480+(near?8000:4790)*r.focus);
    }
    if(id==='skogar'||id==='kirk'){
      const near=id==='skogar';
      const r=near?basin(i,.608,105,.026,7):basin(i,.291,109,-.038,9);
      // Kirkjufellsfoss lies well behind the meadow at the left edge.
      const spray=near?.172*presence(r.focus):.015*(.48+.52*r.focus);
      write('falls',spray*power*mixing.water,r.pan,near?2150+6530*r.focus:1240+1760*r.focus);
    }
    if(id==='lava'){
      const cold=unit(u.ventMix.value.x+u.ventMix.value.w);
      for(const [r,w] of [[plant(q,.867,7.42,.66),1-cold],[plant(q,.345,14.39,.85,true),cold],[plant(q,.318,46,1.9),.31*(1-cold)]]){
        const focus=presence(r.focus)*min(1,11/r.range);
        write('spring',.091*power*w*focus,r.pan,1450+4620*focus);
      }
    }
  }
  // Smooth line-of-sight loss through the vehicle in its own coordinate
  // frame. A high orbit can still see over the roof.
  function shelter(x,y,z){
    const dx=x-eye.x,dy=y-eye.y;
    const k=clamp(-(eye.x*dx*.21+eye.y*dy*1.23)/(.21*dx*dx+1.23*dy*dy+.0001),0,1);
    const d=hypot((eye.x+dx*k)/2.18,(eye.y+dy*k)/.898);
    const h=eye.z+k*(z-eye.z);
    return 1-.957*(1-S(d,.79,1.23))*(1-S(h,.83,1.56));
  }
  function actor(){
    const who=company.subject,body=u.stepArea.value;
    if(!who||reduced.matches||company.frozen){heel=null;return}
    const rider=who==='bike';
    const p=point(body.x,body.y,.89);
    const dx=eye.x-body.x,dy=eye.y-body.y;
    const facing=(cos(company.bearing)*dx+sin(company.bearing)*dy)/max(.001,hypot(dx,dy));
    const front=rider?1:.63+.37*S(facing,-.55,.89);
    const near=1/(1+(p.range/7.5)**2)**.68;
    const clear=shelter(body.x,body.y,rider?.69:.29);
    const dry=presence(p.focus)*front*(.47+.53*clear);
    const physical=body.w*near;
    const gain=physical*dry;
    const freq=1150+(rider?5700:who==='rain'?6530:4800)*mixing.clarity*
      (.28+.72*p.focus)*(.44+.56*clear)*front*sqrt(near);
    if(rider){
      write('cycle',.117*gain*mixing.detail,p.pan,freq);
      heel=null;return;
    }
    const n=company.gait,k=Math.floor(n),right=k&1;
    const feet=u.stepFeet.value;
    const sole=point((right?feet.z:feet.x)-u.distanceM.value,right?feet.w:feet.y,.02);
    const level=who==='rain'?.215:who==='port'?.12:.18;
    // Reflected sound loses less level than the direct path when a car
    // intervenes or a pedestrian walks behind the listener.
    const bounce=level*physical*mixing.return*(.67+.33*p.head)*(.86+.26*(1-near));
    const m=write('steps',level*gain*mixing.detail,.24*sole.pan+.76*p.pan,freq,bounce);
    // n is the real gait phase. The integer crossing is the first frame
    // of weight bearing, including cadence variation and uneven roads.
    if(heel!==null&&n-heel>0&&n-heel<.52&&k===Math.floor(heel)+1&&body.w>.001){
      const ids=soles[who],slot=ids[(k%ids.length+ids.length)%ids.length];
      const soft=who==='rain'&&slot%2;
      const trim=(soft?.83:1)*(.905+.095*sin(2.357*k))*(.934+.066*cos(1.17*k+.6));
      m.cue={offset:slot*.56,length:.484,rate:.974+.043*sin(1.725*k+.6)+.018*sin(3.274*k),trim,step:k,slot};
    }
    heel=n;
  }
  function gull(q,t,s){
    // Same orbit and phase as the joint at the root of the wings.
    const a=t*(.226+.012*sin(s*1.17))+s*.198-.41;
    return mark(q.anchor,(16+s)*sin(a),(9+s*1.82)*(.67-cos(a))-3,
                2.12+.46*s+.61*cos(2*a+s));
  }
  function visits(q,t){
    const id=q.id;
    // Keep a sounding bird on its own trajectory for the whole cry.
    const flock=id==='reynis'||id==='arnar'||id==='pier';
    if(flock||id==='thing'||id==='kirk'){
      const due=t>=callAt;
      let tag,level,r,cut;
      if(flock){
        tag='gull';level=id==='pier'?.061:.092;
        if(due||bird==null){
          let best=-1;
          for(const s of [.06,1.33,2.63,4.33,5.98]){
            const p=gull(q,t,s),f=p.focus/max(4,p.range);
            if(f>best){best=f;bird=s}
          }
        }
        r=gull(q,t,bird);cut=[1.87,1.38];
      }else if(id==='thing'){
        tag='horse';level=.049;
        r=plant(q,.118,20.9,1.34);cut=[0,2.04];
      }else{
        tag='sheep';level=.058;
        r=mark(q.anchor,.193,3.59,.735);cut=[.069,1.697];
      }
      const direct=presence(r.focus)*min(1,(flock?14:tag==='horse'?17:6.5)/r.range);
      const m=write(tag,level*direct,r.pan,1200+6750*direct);
      if(due){
        m.cue={offset:cut[0],length:cut[1],rate:1+.032*sin(t),trim:1};
        callAt=t+31+12*(1+sin(1.5*t));
      }
    }
    if(id==='pier'){
      const r=point(-6.95,-4.71,.42);
      const f=presence(r.focus)*min(1,7.7/r.range);
      const m=write('rope',.061*f,r.pan,1180+6780*f);
      if(t>=ropeAt){
        m.cue={offset:0,length:4.71,rate:.966+.046*sin(t*.7),trim:1};
        ropeAt=t+14+5*sin(t*.22);
      }
    }
  }
  const forward=new T.Vector3();
  function reset(){
    location=-1;heel=null;bird=null;
  }
  function sample(){
    mix={};
    cam.getWorldDirection(forward);
    ear.setFromMatrixColumn(cam.matrixWorld,0).normalize();
    const t=u.seconds.value;
    const moving=!!(transit||journey);
    if(moving||location!==stop||t<lastTime||t-lastTime>.52){
      reset();
      if(!moving){
        location=stop;
        callAt=t+7.1+2.4*sin(stop*1.83+t);
        ropeAt=t+4.2;
      }
    }
    lastTime=t;
    if(transit){
      const w=S(transit.t,.24,.76);
      landscape(transit.from,1-w,t);landscape(transit.i,w,t)
    }else landscape(stop,1,t);
    if(!moving){
      actor();
      if(!reduced.matches)visits(stops[stop],t);
    }
    return balance(mix);
  }
  return {sample,reset,study,balance,scoreGain};
})();

// Portable recordings are decoded only after the first gesture in the lake.
// The Web Audio graph follows the visible camera only, never the mirror.
const acoustics=(()=>{
 const urls={"moor":"./iceland/is-moor.mp3?v=dae93523b50d","quay":"./iceland/is-quay.mp3?v=23404be09f8b","air":"./iceland/is-air.mp3?v=686301f2e650","sedge":"./iceland/is-sedge.mp3?v=f6d6cac86a2d","drizzle":"./iceland/is-drizzle.mp3?v=7d768925ef8c","cycle":"./iceland/is-cycle.mp3?v=45558720c9fc","steps":"./iceland/is-steps.mp3?v=18c44955542f","rope":"./iceland/is-rope.mp3?v=1186ea109629","breakers":"./iceland/is-breakers.mp3?v=d8d386f5e9e3","spring":"./iceland/is-spring.mp3?v=64f85d4e28f6","gull":"./iceland/is-gull.mp3?v=d07b0d1ab32b","horse":"./iceland/is-horse.mp3?v=3517fa83318b","sheep":"./iceland/is-sheep.mp3?v=d4f4b31fc42e","falls":"./iceland/is-falls.mp3?v=9ca3333f56b5","scoreA":"./iceland/is-scoreA.mp3?v=09047d0eddd2","scoreB":"./iceland/is-scoreB.mp3?v=8edd72c6aeaa","scoreC":"./iceland/is-scoreC.mp3?v=1980484a1e47"};
 const key='pharos.iceland.ambience',tracks=new Map(),buffers=new Map();
 const scoreKey='pharos.iceland.music',scoreId='score'+soundstage.study;
 const fieldKey='pharos.iceland.environment',volumeKey='pharos.iceland.volume.';
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 function store(k,v){try{localStorage.setItem(k,String(v))}catch{}}
 // Retain the approved A balance at 70%. Squared faders give fine control
 // at the quiet end, true silence at zero and ~6 dB of gain in reserve.
 const nominal=70,defaults={music:25,environment:38};
 function saved(part){
   const s=read(volumeKey+part);
   return /^(?:100|[1-9]?\d)$/.test(s)?Number(s):defaults[part];
 }
 const levels={music:saved('music'),environment:saved('environment')};
 let music=read(scoreKey)!=='off',environment=read(fieldKey)!=='off',offset=0;
 let enabled=read(key)!=='off',context,master,releaseClock,inMix=false,away=false,notify;
 const buses={};
 const report={enabled,music,environment,live:false,sources:{},problem:'',study:soundstage.study};
 const gainFor=part=>(part==='music'?music:environment)?(levels[part]/nominal)**2:0;
 function label(){
   report.enabled=enabled;report.music=music;report.environment=environment;
   notify?.({...report,levels});
 }
 function fadeBus(part){
   const node=buses[part];
   if(!node)return;
   const a=node.gain,t=context.currentTime;
   // Keep direct and reflected footsteps on one fader. Interrupt an old
   // ramp at its instantaneous value, including when the device is paused.
   if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);
   else{const v=a.value;a.cancelScheduledValues(t);a.setValueAtTime(v,t)}
   a.linearRampToValueAtTime(gainFor(part),t+.042);
 }
 function channel(part,on){
   if(part==='music'){music=on;store(scoreKey,on?'on':'off')}
   else{environment=on;store(fieldKey,on?'on':'off')}
   fadeBus(part);
   if(enabled)wake();
   label();
 }
 function toggleChannel(part){
   const on=!(part==='music'?music:environment)||levels[part]===0;
   if(on&&!levels[part]){levels[part]=defaults[part];store(volumeKey+part,levels[part])}
   channel(part,on);
 }
 function volume(part,value){
   if(!Object.hasOwn(levels,part)||!Number.isFinite(value))return;
   levels[part]=Math.max(0,Math.min(100,Math.round(value)));
   store(volumeKey+part,levels[part]);
   // Moving a channel fader deliberately brings back that channel, while
   // the user's global mute always takes precedence.
   if(levels[part]>0&&!(part==='music'?music:environment))return channel(part,true);
   fadeBus(part);label();
 }
 function toggleMaster(){
   enabled=!enabled;
   store(key,enabled?'on':'off');
   if(enabled)wake();else update(true);
   label();
 }
 function wake(){
   if(!enabled||!active||away||document.hidden||!document.documentElement.classList.contains('on-lake'))return;
   try{
     if(!context){
       context=new AudioContext({latencyHint:'interactive'});
       master=context.createGain();master.gain.value=0;
       for(const part of Object.keys(levels)){
         const node=buses[part]=context.createGain();
         node.gain.value=gainFor(part);node.connect(master);
       }
       const limiter=context.createDynamicsCompressor();
       limiter.threshold.value=-10;limiter.ratio.value=5;limiter.knee.value=8;
       master.connect(limiter).connect(context.destination);
       context.onstatechange=label;
     }
     if(context.state!=='running')context.resume().then(label).catch(()=>{report.problem='resume'});
     update(false);label();
   }catch{report.problem='unavailable';label()}
 }
 function gesture(e){
   if(!e.isTrusted||e.target.closest?.('#lake-sound,#lake-music,#lake-environment')||e.type==='keydown'&&!['Enter',' ','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
   if(!inMix||context?.state!=='running')wake();
 }
 window.addEventListener('pointerdown',gesture,true);
 window.addEventListener('keydown',gesture,true);
 // Leave room for the decoded score. Keep short, recently used effects for
 // reverse seeks, but never accumulate a whole tour of uncompressed PCM.
 const decoded=new Map();
 function trimAudio(){
   let spare=0;
   for(const [id,bytes] of [...decoded].reverse()){
     if(tracks.has(id)||id===scoreId)continue;
     if(spare+bytes<=12*1024*1024){spare+=bytes;continue}
     buffers.delete(id);decoded.delete(id);
   }
 }
 function buffer(id){
   if(!buffers.has(id))buffers.set(id,fetch(urls[id]).then(r=>{
     if(!r.ok)throw Error(id);
     return r.arrayBuffer()
   }).then(bytes=>context.decodeAudioData(bytes)).then(sample=>{
     decoded.set(id,sample.numberOfChannels*sample.length*4);trimAudio();
     if(report.problem===id)report.problem='';
     return sample;
   }).catch(()=>{
     report.problem=id;buffers.delete(id);return null
   }));
   else if(decoded.has(id)){
     const bytes=decoded.get(id);decoded.delete(id);decoded.set(id,bytes);
   }
   return buffers.get(id)
 }
 // Each continuous stem gets one loop. Detail tracks get one persistent
 // filter/panner and short one-shots only at contacts or animal calls.
 // Never replay a missed gesture if the decoder finishes a frame late.
 const loops=new Set(['moor','quay','air','sedge','breakers','falls','drizzle','cycle','spring',scoreId]);
 const rumble={moor:128,air:87,quay:62,breakers:64,falls:80,spring:90,drizzle:91};
 function play(v,cue,t){
   if(!v.sample||tracks.get(v.id)!==v)return;
   // A stalled device clock can span several animation frames. Do not
   // queue multiple impacts at the same instant when it starts again.
   if(cue){
     if(t-v.lastCue<.15)return;
     v.lastCue=t;
   }
   const src=context.createBufferSource();
   src.buffer=v.sample;
   v.nodes.add(src);
   let trim;
   if(cue){
     src.playbackRate.value=cue.rate;
     trim=context.createGain();trim.gain.value=cue.trim;
     src.connect(trim).connect(v.eq);
     const length=Math.min(cue.length,v.sample.duration-cue.offset);
     // Isolate the contact attack while feathering the end of a cut call.
     const end=t+length/cue.rate;
     trim.gain.setValueAtTime(cue.trim,end-Math.min(.087,length*.12));
     trim.gain.linearRampToValueAtTime(0,end);
     src.start(t,cue.offset,length);
   }else{
     src.loop=true;
     src.connect(v.eq);
     if(v.id===scoreId){
       // One musical timeline across all locations, including reverse scrubs.
       // Time away from the lake or muted does not consume the next phrase.
       v.start=t;
       src.start(t,offset%v.sample.duration);
     }else src.start(t,t%v.sample.duration);
   }
   src.onended=()=>{
     src.disconnect();trim?.disconnect();v.nodes.delete(src);
     if(v.retired&&!v.nodes.size)disconnectVoice(v);
   };
 }
 // Small clusters of early outdoor reflections. No late indoor reverb.
 // Each entry gives the first arrivals in ms, diffuse decay, high cut
 // and return strength. Only the shoe bank uses this shared stereo path.
 const spaces={
   rain:[[12,19,33,48,67],.146,3490,.78],
   port:[[9,17,28,41,61],.128,2870,.72],
   trail:[[7,14,23,35],.089,2420,.51]
 };
 const responses=new Map();
 function response(place){
   const sr=context.sampleRate,key=place+'-'+sr;
   if(responses.has(key))return responses.get(key);
   const [early,duration,,energy]=spaces[place];
   const ir=context.createBuffer(2,Math.ceil(sr*duration),sr);
   let seed=53231+sr+early[0];
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   for(let k=0;k<2;k++){
     const wave=ir.getChannelData(k);
     let sum=0;
     for(let n=0;n<early.length;n++){
       const start=early[n]*.001;
       const tau=.0006+.00042*n;
       const sign=(n+k)%3===0?-1:1;
       const time=start+(random()-.5)*tau;
       wave[Math.round(sr*time)]+=sign*.64/(1+n*.5);
       for(let j=0;j<17;j++){
         const frame=Math.round(sr*(time+random()*tau*2.4));
         wave[frame]+=(random()-.5)*.46/(1+n*.55);
       }
     }
     const begin=early[0]*.001;
     for(let j=0;j<420;j++){
       const t=begin+(duration-begin)*random();
       wave[Math.floor(t*sr)]+=(random()-.5)*.46*Math.exp(-3.75*(t-begin)/duration);
     }
     for(const q of wave)sum+=q*q;
     const gain=energy/Math.sqrt(sum);
     for(let j=0;j<wave.length;j++)wave[j]*=gain;
   }
   responses.set(key,ir);return ir;
 }
 function voice(id){
   const current=tracks.get(id);
   if(current){
     if(id!=='steps'||current.space===company.subject)return current;
     // Also handle an instant jump between two occupied places.
     retire(current);
   }
   const volume=context.createGain();
   volume.gain.value=0;volume.connect(id===scoreId?buses.music:buses.environment);
   const v={id,volume,lastCue:-Infinity,nodes:new Set()};
   if(id===scoreId){
     v.eq=volume;
   }else{
     const eq=v.eq=context.createBiquadFilter(),pan=v.pan=context.createStereoPanner();
     eq.type='lowpass';eq.Q.value=-.5;
     if(rumble[id]){
       const hp=v.hp=context.createBiquadFilter();
       hp.type='highpass';hp.Q.value=-3;hp.frequency.value=rumble[id];
       eq.connect(hp).connect(pan);
     }else eq.connect(pan);
     pan.connect(volume);
   }
   if(id==='steps'&&spaces[company.subject]){
     const space=v.space=company.subject;
     v.wet=context.createGain();v.wet.gain.value=0;
     v.damp=context.createBiquadFilter();v.damp.type='lowpass';
     v.damp.Q.value=-1;v.damp.frequency.value=spaces[space][2];
     v.echo=context.createConvolver();v.echo.normalize=false;v.echo.buffer=response(space);
     v.eq.connect(v.damp).connect(v.echo).connect(v.wet).connect(buses.environment);
   }
   tracks.set(id,v);
   function start(retry){
    buffer(id).then(sample=>{
     if(tracks.get(id)!==v)return;
     if(!sample){
       if(retry<2)v.retry=setTimeout(()=>{
         if(tracks.get(id)===v)start(retry+1);
       },700*(retry+1));
       return;
     }
     v.sample=sample;
     if(loops.has(id))play(v,null,context.currentTime)
    });
   }
   start(0);
   return v;
 }
 function disconnectVoice(v){
   for(const node of new Set([v.eq,v.hp,v.pan,v.volume,v.damp,v.echo,v.wet]))node?.disconnect();
 }
 function retire(v){
   v.retired=true;
   clearTimeout(v.retry);
   tracks.delete(v.id);trimAudio();
   const t=context.currentTime;
   if(v.id===scoreId&&v.start!=null)offset=(offset+Math.max(0,t-v.start))%v.sample.duration;
   v.volume.gain.setTargetAtTime(0,t,.039);
   v.wet?.gain.setTargetAtTime(0,t,.048);
   for(const node of v.nodes)node.stop(t+.228);
   if(!v.nodes.size)disconnectVoice(v);
 }
 // Complete the release in audio time. When Chrome pauses the output
 // device, UI timers can fire while stop() is still in the future.
 function suspendOnRelease(){
   const clock=releaseClock=context.createConstantSource();
   clock.offset.value=0;clock.connect(master);
   clock.onended=()=>{
     clock.disconnect();
     if(releaseClock!==clock||inMix)return;
     releaseClock=null;
     context.suspend().catch(()=>{});
   };
   clock.start();
   clock.stop(context.currentTime+.27);
 }
 function render(mix){
   const t=context.currentTime;
   if(music)mix[scoreId]={gain:soundstage.scoreGain(mix),pan:0,hz:context.sampleRate/2};
   for(const [id,v] of tracks)if(!mix[id])retire(v);
   for(const [id,m] of Object.entries(mix)){
     // A zero fader preserves an existing playback clock. A muted cold
     // channel has no clock to preserve and should not fetch any samples.
     if(!tracks.has(id)&&!gainFor(id===scoreId?'music':'environment'))continue;
     const v=voice(id);
     if(id===scoreId){
       v.volume.gain.setTargetAtTime(m.gain,t,.62);
       continue;
     }
     const close=id==='steps'||id==='cycle';
     v.volume.gain.setTargetAtTime(m.gain,t,close?.064:.139);
     v.pan.pan.setTargetAtTime(m.pan,t,close?.060:.104);
     v.eq.frequency.setTargetAtTime(Math.min(m.hz,context.sampleRate*.46),t,close?.073:.129);
     v.wet?.gain.setTargetAtTime(m.send,t,.098);
     if(m.cue)play(v,m.cue,t)
   }
 }
 function update(studio){
   if(!context)return;
   const live=enabled&&active&&!studio&&!away&&!document.hidden;
   if(live!==inMix){
     report.live=inMix=live;releaseClock=null;
     soundstage.reset();
     master.gain.setTargetAtTime(live?.84:0,context.currentTime,live?.145:.034);
     if(live){
       if(context.state==='suspended')context.resume().catch(()=>{report.problem='resume'});
     }else{
       for(const v of tracks.values())retire(v);
       report.sources={};
       suspendOnRelease();
     }
   }
   if(!live)return;
   render(report.sources=soundstage.sample());
 }
 document.addEventListener('visibilitychange',()=>update(inControls||!active));
 // A last queued rendering tick can follow pagehide before the visibility
 // flag changes. Stay released for the whole stay in the back-forward cache.
 window.addEventListener('pagehide',()=>{away=true;update(true)});
 window.addEventListener('pageshow',()=>{away=false;update(inControls||!active)});
 return {update,info:()=>({...report,levels:{...levels},state:context?.state||'waiting'}),
   volume,toggleMaster,toggleChannel,watch(fn){notify=fn;label()}}
})();

// Pick once on the first press. The window in the glass, the tyres and the
// glass roof belong to the car; the mirror pass and contact shadows do not.
// Work in CSS pixels with the *last composed* projection (lens shift & bank).
const touchesBody=(()=>{
 const inverse=new T.Matrix4(),axisRay=new T.Ray(),point=new T.Vector3()
 const ray=new T.Raycaster(),ndc=new T.Vector2(),intersections=[],at=new T.Vector3(0,0,.77)
 let closest=Infinity
 function test(mesh){
   if(!mesh.isMesh||!mesh.layers.test(cam.layers)||!mesh.material||mesh.material.visible===false||
      mesh.material.opacity===0)return
   intersections.length=0
   ray.far=closest
   mesh.raycast(ray,intersections)
   for(const hit of intersections){
     const m=Array.isArray(mesh.material)?mesh.material[hit.face?.materialIndex??0]:mesh.material
     if(m&&m.visible!==false&&m.opacity!==0&&hit.distance<closest)closest=hit.distance
   }
 }
 return (x,y)=>{
   const rect=canvas.getBoundingClientRect()
   if(!rect.width||!rect.height||!model.visible)return false
   ndc.set(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height)
   ray.near=cam.near;ray.far=cam.far;ray.setFromCamera(ndc,cam)
   // Cheap reject only. Neither this sphere nor a projected bounding box
   // can accept a hit: only the visible vehicle and the interior of each wheel can.
   if(ray.ray.distanceSqToPoint(at)>8.41)return false
   closest=cam.far
   model.traverseVisible(test)
   for(const roller of axles){
      if(!roller.visible)continue
      roller.traverseVisible(test)
      // Negative spaces inside the spokes belong to the wheel contour.
      // Test an inscribed disk in hub space, not a screen-space circle.
      axisRay.copy(ray.ray).applyMatrix4(inverse.copy(roller.matrixWorld).invert())
      if(Math.abs(axisRay.direction.y)<.0001)continue
      const t=-axisRay.origin.y/axisRay.direction.y
      if(t<0)continue
      axisRay.at(t,point)
      if(point.x*point.x+point.z*point.z>.257*.257)continue
      const dist=point.applyMatrix4(roller.matrixWorld).distanceTo(ray.ray.origin)
      if(dist>=cam.near)closest=Math.min(closest,dist)
   }
   intersections.length=0
   if(closest===cam.far)return false
   if(stop&&bankMesh?.visible){
     ray.far=closest-.001
     bankMesh.raycast(ray,intersections)
     const stone=bankMesh.geometry.attributes.stone
     for(const h of intersections){
        if(h.point.z<-.002)continue
        const kind=stone.getW(h.face.a)
        if(kind>6.9&&kind<7.5)continue
        if(kind<3&&h.distance<.34)continue
        intersections.length=0;return false
     }
   }
   intersections.length=0
   return true
 }
})()

// A lens has to pass either in front of a building or above it. Tabulate
// the minimum height in heading / log-distance space, from the actual roof
// edges. Both drag modes sample the same, smoothed, continuous surface.
function roofAngles(batch){
   const n=240,m=76,turn=2*Math.PI/n,step=.034
   const field=new Float32Array(n*m)
   const pos=batch.mesh.getAttribute('position'),ix=batch.mesh.index.array
   const seen=new Set()
   for(const {end,post} of batch.shellRanges){
     for(let j=end;j<post;j+=3){
       for(let edge=0;edge<3;edge++){
         const k=ix[j+edge],l=ix[j+(edge+1)%3]
         const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k)
         const dx=pos.getX(l)-x,dy=pos.getY(l)-y,dz=pos.getZ(l)-z
         const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.48))
         for(let t=0;t<count;t++){
           const h=t/count,X=x+h*dx,Y=y+h*dy,Z=z+h*dz
           const key=[X,Y,Z].map(v=>Math.round(v*20)).join('/')
           if(seen.has(key))continue
           seen.add(key)
           const d=Math.hypot(X,Y)-.25
           const a=Math.round(Math.atan2(Y,X)/turn)
           const peak=Math.atan2(Z-.49,d)
           for(let r=0;r<m;r++){
              const w=3.6*Math.exp(r*step)
              if(w<=d)continue
              const needed=Math.min(peak,Math.acos(d/w))
              for(let b=-1;b<=1;b++){
                 const ix=r*n+(n+a+b)%n
                 field[ix]=Math.max(field[ix],needed)
              }
           }
         }
       }
     }
   }
   // Separate distance and circular azimuth passes propagate an earlier
   // approach to each ridge. No per-frame ray tests or historical damping.
   for(let r=m-2;r>=0;r--)
      for(let j=r*n;j<(r+1)*n;j++)field[j]=Math.max(field[j],field[j+n]-1.2*step)
   for(let r=0;r<m;r++){
      const first=r*n
      for(const dir of [-1,1])for(let j=0;j<2*n;j++){
         const a=(2*n+dir*j)%n,b=(n+a-dir)%n
         field[first+a]=Math.max(field[first+a],field[first+b]-.825*turn)
      }
   }
   const temp=new Float32Array(n*m)
   for(let pass=0;pass<3;pass++){
      for(let r=0;r<m;r++){
         const low=Math.max(0,r-1)*n,high=Math.min(m-1,r+1)*n
         for(let j=0;j<n;j++)temp[r*n+j]=(field[low+j]+field[high+j]+field[r*n+j]*2)*.25
      }
      for(let r=0;r<m;r++)for(let j=0;j<n;j++){
         let sum=0
         for(let k=-3;k<=3;k++)sum+=temp[r*n+((n+j+k)%n)]
         field[r*n+j]=sum/7
      }
   }
   return {field,n,m,turn,step}
}
function clearRoofs(i,a,d,p){
 const batch=bankCache.get(stops[i].id)
 if(!batch?.shellRanges?.length)return p
 const {field,n,m,turn,step}=batch.elevationMap??=roofAngles(batch)
 const az=T.MathUtils.euclideanModulo(a/turn,n),z=clamp(Math.log(d/3.6)/step,0,m-1.001)
 const j=Math.floor(az),k=(j+1)%n,r=Math.floor(z),x=az-j,t=z-r
 const h=(field[r*n+j]*(1-x)+field[r*n+k]*x)*(1-t)
    +(field[(r+1)*n+j]*(1-x)+field[(r+1)*n+k]*x)*t
 return Math.max(p,h-.07*(1-T.MathUtils.smoothstep(h,.0,.112)))
}

// The driver steers azimuth; distance, height and bank follow authored marks.
// Interpolate log radius for constant perceived zoom. The periodic PCHIP tangents
// go to zero at extrema, so a tight corner never pushes the lens into the body.
const orbitLens=(()=>{
 const R=Math.PI/180,L=T.MathUtils.lerp,S=T.MathUtils.smootherstep
 let running=false,up=0,logZoom=0,periodSpeed=0,notify
 function pause(){
   if(running){running=false;notify?.(false)}
   periodSpeed=0
 }
 function toggle(){
    if(transit||journey||!active||points.size)return
    if(running)return pause()
    orbitLens.pause();takeOver();releaseToTrack()
    // A fixed-radius drag on the lake can finish anywhere. Enter the
    // scenic orbit from that exact radius, without changing the home view.
    if(!stop)logZoom=invRange(Math.log(radius),Math.log(7.25),Math.log(17.5))-Math.log(homeRadius*glacierWave(yaw))
    velocity=0;running=true;notify?.(true);last=performance.now();invalidate()
 }
 const tracks=stops.map(q=>{
    if(!q.orbit)return null
    const rows=q.orbit.path.map(([a,d,p,x,y,b])=>[a*R,Math.log(d),p*R,x,y,b*R])
    const count=rows.length
    const tangent=rows.map((m,j)=>{
      const l=rows[(j+count-1)%count],r=rows[(j+1)%count]
      const h=(m[0]-l[0])+(j===0?2*Math.PI:0),k=(r[0]-m[0])+(j===count-1?2*Math.PI:0)
      return m.map((value,n)=>{
        const a=(value-l[n])/h,b=(r[n]-value)/k
        if(a*b<=0)return 0
        return (3*k+3*h)/((2*k+h)/a+(2*h+k)/b)
      })
    })
    const rail=q.orbit.dolly.map(([a,d])=>[a*R,Math.log(d)])
    return {rows,tangent,rail,fade:q.orbit.fade}
 })
 // A cosine ramp on the log-radius velocity gives a continuous speed,
 // acceleration and jerk-free start at each extremum. The middle third
 // keeps a stable rate. Film position and bank still follow the lens sheet.
 function dolly(curve,angle){
    const {rail,fade}=curve
    let j=0
    while(j<rail.length-2&&angle>rail[j+1][0])j++
    const a=rail[j],b=rail[j+1],s=(angle-a[0])/(b[0]-a[0])
    const t=Math.min(s,1-s)
    const arc=t<fade?.5*(t-fade/Math.PI*Math.sin(Math.PI*t/fade)):t-fade*.5
    const m=arc/(1-fade)
    return L(a[1],b[1],s<.5?m:1-m)
 }
 const optical=new Float64Array(6)
 const sight=(i,a,out=optical)=>{
    const curve=tracks[i]
    if(!curve){out.set([0,Math.log(homeRadius),homePitch,.5,.539,0]);return out}
    const {rows,tangent}=curve
    const angle=T.MathUtils.euclideanModulo(a-stops[i].anchor,Math.PI*2)
    let j=0
    while(j<rows.length-1&&angle>=rows[j+1][0])j++
    const k=(j+1)%rows.length,l=rows[j],r=rows[k],h=(k?r[0]:Math.PI*2)-l[0]
    const t=(angle-l[0])/h,w=t*t*(3-2*t),a0=h*t*(1-t)*(1-t),a1=h*t*t*(t-1)
    // h11=t²(t-1) already carries its sign. Subtracting it reverses
    // the incoming tangent and makes a short counter-move at every mark.
    for(let n=2;n<6;n++)out[n]=L(l[n],r[n],w)+a0*tangent[j][n]+a1*tangent[k][n]
    out[1]=dolly(curve,angle)
    out[0]=angle
    return out
 }
 // An oriented slab per building. Propagate its safe distance in *both*
 // directions round the circle, then convolve the log limit. A distant lens
 // starts to clear a corner well before it reaches a gable, including on a
 // reverse drag. Limits are computed only once per resident set.
 const maxRadius=i=>Math.max(37,stops[i].orbit.hero[3]*1.32)
 const count=720
 function surveyLimits(batch,i){
    const field=new Float64Array(count).fill(Math.log(37))
    const step=2*Math.PI/count
    for(const {x,y,yaw,A,B} of batch.shellRanges){
       const c=Math.cos(yaw),s=Math.sin(yaw)
       const ox=x*c+y*s,oy=-x*s+y*c
       const halfX=A+.62,halfY=B+.57
       for(let j=0;j<count;j++){
         const a=j*step-yaw,dx=Math.cos(a)||1e-8,dy=Math.sin(a)||1e-8
         const l=(ox-halfX)/dx,r=(ox+halfX)/dx,b=(oy-halfY)/dy,t=(oy+halfY)/dy
         const low=Math.max(0,Math.min(l,r),Math.min(b,t))
         if(low<Math.min(Math.max(l,r),Math.max(b,t)))field[j]=Math.min(field[j],Math.log(low))
       }
    }
    const raw=field.slice()
    const speed=.0136*360/count
    // Each edge of the circular track has two travel limits. A building
    // lowers the whole approach, including the other side of a valley.
    // Solving the constraints together avoids both the bounce at the foot
    // of a descent and a steep backwards jump just beyond the next corner.
    const curve=tracks[i],logR=new Float64Array(count)
    for(let j=0;j<count;j++)logR[j]=dolly(curve,T.MathUtils.euclideanModulo(j*step-stops[i].anchor,2*Math.PI))
    for(const dir of [-1,1]){
      for(let j=0;j<2*count;j++){
        const k=(count*2+j*dir)%count,prev=(k+count-dir)%count
        const slope=logR[k]-logR[prev]
        const bound=Math.min(speed,Math.abs(slope)*2.8)
        field[k]=Math.min(field[k],field[prev]+(slope<0?Math.max(-bound,slope*.17):bound))
      }
    }
    for(let k=0;k<4;k++){
      const row=field.slice()
      for(let j=0;j<count;j++){
        let sum=0
        for(let z=-14;z<=14;z++)sum+=row[(count+j+z)%count]
        field[j]=sum/29
      }
    }
    let bias=0
    for(let j=0;j<count;j++)bias=Math.max(bias,field[j]-raw[j])
    for(let j=0;j<count;j++)field[j]-=bias
    return field
 }
 function ceiling(i,a){
    const batch=bankCache.get(stops[i].id)
    if(!batch?.shellRanges.length)return Math.log(maxRadius(i))
    const limits=batch.dollyBounds??=surveyLimits(batch,i)
    const u=T.MathUtils.euclideanModulo(a*count/(2*Math.PI),count)
    const j=Math.floor(u),w=u-j,v=1-w
    return (limits[(count+j-1)%count]*v**3+limits[j]*(4-6*w*w+3*w**3)
      +limits[(j+1)%count]*(4-6*v*v+3*v**3)+limits[(j+2)%count]*w**3)/6
 }
 function aisle(i,a,d){
    return i?Math.min(d,Math.exp(ceiling(i,a))):d
 }
 // Preserve zoom input in the linear section. Taper at both ends without
 // the sudden stop produced by clamp() when moving against a distance limit.
 function range(x,lo,hi){
    const soft=.096*Math.tanh((hi-lo)*4.4791667)
    if(x<lo+soft)return lo+Math.max(0,x-lo+soft)**2/(4*soft)
    if(x>hi-soft)return hi-Math.max(0,hi-x+soft)**2/(4*soft)
    return x
 }
 function invRange(x,lo,hi){
    const soft=.096*Math.tanh((hi-lo)*4.4791667)
    if(x<lo+soft)return lo-soft+Math.sqrt(4*soft*Math.max(0,x-lo))
    if(x>hi-soft)return hi+soft-Math.sqrt(4*soft*Math.max(0,hi-x))
    return x
 }
 function clearance(i,a,d,p){
   const id=stops[i].id;
   const x=Math.cos(a),y=Math.sin(a);
   let e=-.057;
   // Solve a vertical clearance cone over the rocks, not just a collision
   // at the lens. The line from camera to roof stays open even on long zoom.
   if(id==='reynis'){
     const w=S(Math.cos(a-stops[i].anchor+.593),.812,.988)*S(d,5.12,10.8);
     e=L(e,Math.max(e,.165),w);
     const wall=L(S(-y,.6,.87),S(-y,.465,.833),S(d,13.,17.))*S(-x,-.01,.42)*S(d,9.,13.);
     e=L(e,Math.max(e,.167),wall);
   }
   // The low side lens can continue around a ridge at its original
   // radius. Give the two scree beds a little headroom on that arc.
   if(id==='land'){
     const edge=S(-y,.34,.69)*S(-x,.1,.48)*(1-S(d,5.37,6.49))
     const slope=S(y,.63,.96)*(1-S(d,8.51,10.36))
     e=L(e,.052,Math.max(edge,slope))
   }
   // The highland ponies occupy a continuous sweep of pasture. Take one
   // shallow arc over the whole group instead of lifting at every animal.
   if(id==='thing'){
     const sector=S(.516*x-.857*y,.53,.934)
     e=L(e,.139,sector*S(d,9.2,13.58))
   }
   if(id==='skogar')e=L(e,.129,S(.838*x-.546*y,.811,.983)*S(d,6.2,8.85))
   if(id==='town')e=L(e,.083,S(.971*x-.237*y,.80,.966)*S(d,15.3,21.2))
   // Lift narrowly over a foreground person or a double stack if the
   // fly-by is inside its near plane. A wider lens can use partial framing.
   if(id==='pier'){
      const nearPerson=S(-.938*x-.346*y,.68,.996);
      const stack=S(.244*x-.97*y,.82,.999);
      e=L(e,Math.max(e,.295),nearPerson*(1.-S(d,5.73,10.22)));
      e=L(e,Math.max(e,.106),stack*(1.-S(d,7.61,12.73)));
   }
   if(id==='city'){
      e=L(e,Math.max(e,.336),S(.55*x-.835*y,.52,.997)*(1.-S(d,6.4,13.6)));
      if(y>.35)e=L(e,Math.max(e,.032),S(y,.37,.65));
      const rail=S(y,.126,.255)*(1-S(y,.354,.548))*S(x,.61,.8)*S(d,11.55,12.79)
      e=L(e,Math.max(e,.073),rail)
   }
   return clearRoofs(i,a,d,Math.max(e,p));
 }
 // A fixed-radius gesture owns the camera until its inertial tail ends or
 // a new press starts. Rejoining the authored orbit is a function of travel,
 // never a timer: a stationary finger cannot cause the lens to drift.
 let hold=null,join=null,pristine=true
 const rawPose=new T.Vector4()
 const gradeRoll=(i,a,e)=>Math.atan2(Math.sin(stops[i].grade)*Math.sin(a),
      Math.cos(stops[i].grade)*Math.cos(e)-Math.sin(stops[i].grade)*Math.cos(a)*Math.sin(e))
 const glacierWave=a=>{
    const t=a-stops[0].anchor
    return Math.exp(Math.sin(2*t)*(.198-.071*Math.cos(t+.37)))
 }
 function releaseToTrack(){
    if(!hold)return
    if(stop){
       const diff=Math.abs(Math.log(hold.d)-sight(stop,yaw)[1]-logZoom)
       join={...hold,height:pitch,span:clamp(.87+.53*diff,.87,1.67),start:yaw,fade:0}
    }
    hold=null
 }
 function begin(e){
    if(points.size)return
    pristine=false;ventsLight.cancelMove()
    if(touchesBody(e.clientX,e.clientY)){
       if(!hold){
         if(stop)frame(stop,yaw,radius,pitch,rawPose)
         else rawPose.set(.5,.539,0,0)
         hold={id:stop,d:radius,height:pitch,pose:rawPose.clone(),roll:rawPose.z-gradeRoll(stop,yaw,pitch)}
         join=null
       }
    }else{
       releaseToTrack()
       if(!stop)logZoom=invRange(Math.log(radius),Math.log(7.25),Math.log(17.5))-Math.log(homeRadius*glacierWave(yaw))
    }
 }
 // Rejoin is reversible. Count the displacement from the press, never the
 // path length of a trembling pointer. Approach in log space under a smooth
 // speed limit even after a long fixed-radius move across an aerial route.
 function blendDistance(r,mark,theta,commit=true){
    const z=Math.log(r/mark.d)
    const x=Math.abs(theta-mark.start)
    const width=.531
    const h=.974*(x<width?.5*(x-width/Math.PI*Math.sin(Math.PI*x/width)):x-width*.5)
    const d=Math.abs(z),a=Math.min(.23,h)
    if(h>=d+.23&&mark.fade>=1){if(commit)join=null;return r}
    if(a<1e-8)return mark.d
    const extra=Math.max(0,a-Math.abs(d-h))
    const f=Math.min(d,h)-extra*extra/(4*a)
    return mark.d*Math.exp(f*Math.sign(z))
 }
 function solve(){
   if(hold){
     radius=hold.d
     pitch=hold.height
     if(stop){
       pitch=Math.max(pitch,-.48/radius)
       pitch=clearance(stop,yaw,radius,pitch)
     }
     return
   }
   if(!stop)return
   const m=sight(stop,yaw)
   pitch=clamp(m[2]+up,Math.max(-.057,-.48/Math.max(radius,6)),.616)
   radius=Math.exp(range(m[1]+logZoom,Math.log(4.92),ceiling(stop,yaw)))
   if(join){
     const mark=join
     radius=blendDistance(radius,mark,yaw)
     pitch=L(mark.height,pitch,mark.fade)
   }
   pitch=clearance(stop,yaw,radius,Math.max(pitch,-.48/radius))
 }
 function steer(delta,dy){
   pristine=false
   yaw+=delta
   if(hold){
      hold.height=clamp(hold.height+dy*.00165,stop?Math.max(-.057,-.48/radius):.014,stop?.616:.36)
      solve()
      return
   }
   if(!stop){
      pitch=clamp(pitch+dy*.00165,.014,.36)
      radius=Math.exp(range(Math.log(homeRadius*glacierWave(yaw))+logZoom,Math.log(7.25),Math.log(17.5)))
      return
   }
   if(join){
      join.height=clamp(join.height+dy*.00165,-.48/radius,.99)
      join.fade=S(Math.abs(yaw-join.start),0,join.span)
   }
   const n=sight(stop,yaw)
   up=clamp(up+dy*.00165,-.48/radius-n[2],.616-n[2])
   solve()
 }
 // Convert input into distance along a dolly, in small symmetric steps.
 // A drag feels more deliberate on a long zoom, in either direction. This
 // maps the pointer immediately without accumulating an animation backlog.
 function pan(delta,dy){
   if(hold||!stop||!delta){steer(delta,dy);return}
   const n=Math.max(1,Math.ceil(Math.abs(delta)/.028))
   let at=yaw
   const curve=tracks[stop],base=stops[stop].anchor,small=Math.log(4.92)
   const lens=a=>{
     const z=range(dolly(curve,T.MathUtils.euclideanModulo(a-base,2*Math.PI))+logZoom,small,ceiling(stop,a))
     return join?Math.log(blendDistance(Math.exp(z),join,a,false)):z
   }
   const cost=theta=>{
     const d=lens(theta+.041)-lens(theta-.041)
     return 1/Math.hypot(1,1.93*d/.082)
   }
   for(let j=0;j<n;j++)at+=delta/n*cost(at+delta/(2*n)*cost(at))
   steer(at-yaw,dy)
 }
 // Gather signed travel after the latest turn. A precise correction (even
 // a very quick one) cannot inherit momentum from the previous sweep.
 const coastMs=117
 function flick(pointer,delta,ms,px){
   const restart=ms>78||delta*pointer.run<=0
   pointer.run=delta+(restart?0:pointer.run||0)
   pointer.length=Math.abs(px)+(restart?0:pointer.length||0)
   const current=delta/Math.max(7,ms)
   const filtered=restart?current:L(pointer.v||0,current,1-Math.exp(-Math.max(ms,5)/23))
   pointer.v=filtered
   const ramp=S(pointer.length,21,90)
   const max=Math.min(.235,.315*Math.abs(pointer.run))*ramp/coastMs
   // Decelerating into a stop must not inject more travel on release.
   return Math.sign(current)*Math.min(Math.abs(filtered),1.11*Math.abs(current),max)
 }
 function coast(dt){
   // Integrate the exponential over the frame instead of sampling its
   // left edge. Consume the residual on the last frame for a stable stop.
   const next=velocity*Math.exp(-dt/coastMs)
   const end=Math.abs(next)<.000005?0:next
   pan((velocity-end)*coastMs,0)
   velocity=end
 }
 function zoom(r){
   pristine=false;ventsLight.cancelMove()
   if(hold||join){
      const d=stop?clamp(r,4.92,Math.max(37,stops[stop].orbit.hero[3]*1.32)):clamp(r,7.25,17.5)
      if(hold){hold.d=d;solve();return}
      join.d*=d/radius
      logZoom=clamp(logZoom+Math.log(d/radius),-3.4,2.1)
      solve();return
   }
   if(!stop){radius=clamp(r,7.25,17.5);logZoom=invRange(Math.log(radius),Math.log(7.25),Math.log(17.5))-Math.log(homeRadius*glacierWave(yaw));return}
   const n=sight(stop,yaw)
   logZoom=invRange(Math.log(r),Math.log(4.92),ceiling(stop,yaw))-n[1]
   logZoom=clamp(logZoom,-3.4,2.1);solve()
 }
 function reset(){pristine=true;ventsLight.cancelMove();pause();up=0;logZoom=0;hold=join=null}
 function frame(i,a,rad,elev,out){
   const q=stops[i]
   if(!q.orbit)return out.set(.5,.539,0,0)
   const m=sight(i,a)
   const allowance=S(rad,4.9,6.8)
   const normal=S(Math.exp(Math.log(rad)-m[1]),.19,.98)
   const cx=L(.5,m[3],normal*(.38+.62*allowance))
   const cy=L(.508,m[4],normal*(.54+.46*allowance))
   // The road is local Z=0. Roll only its projected gradient into the frame.
   const slope=gradeRoll(i,a,elev)
   const omega=q.orbit.beforeSunrise
   let dev=Math.abs(Math.atan2(Math.sin(m[0]),Math.cos(m[0])))
   if(omega)dev=0
   out.set(cx,cy,slope+m[5],L(1.03,q.orbit.gate,1-S(dev,.01,1.28)))
   const lock=hold||join
   if(lock&&lock.id===i){
      out.lerp(lock.pose,hold?1:1-join.fade)
      out.z=slope+L(lock.roll,m[5],hold?0:join.fade)
   }
   return out
 }
 const pose=new T.Vector4(),left=new T.Vector4(),right=new T.Vector4()
 function composeFilm(w,h){
   const aspect=w/h
   const middle=.473+.027*S(aspect,1.92,2.249)
   const normalGate=Math.max(5.97,7.7/aspect)/12.4
   const f=transit
   if(f?.story){
      const m=f.story.pos
      pose.set(m[4],m[5],m[6],m[7])
   }else if(f){
      const before=f.t<.5,i=before?f.from:f.i,k=i===f.origin?f.live:arrivalView(i)
      const hold=S(before?f.t*2:2-2*f.t,0,1)
      frame(i,k[0],k[2],k[1],left)
      right.set(.5,.539,0,0)
      const inv=left.w?L(left.w,normalGate*aspect,hold):normalGate*aspect
      pose.copy(left).lerp(right,hold)
      pose.w=inv
      pose.y=L(left.w?middle+(left.y-.5)*Math.min(1,aspect/2.4):.539,.539,hold)
   }else if(stop){
      frame(stop,yaw,radius,pitch,pose)
      pose.y=middle+(pose.y-.5)*Math.min(1,aspect/2.4)
   }else{
      pose.set(.5,w<h?.484:.539,0,normalGate*aspect)
   }
   const gate=Math.max(pose.w/aspect, (stop||transit)?.382:0)
   cam.fov=2*Math.atan(gate*.5)/R
   cam.setViewOffset(w,h,w*(.5-pose.x),h*(.5-pose.y),w,h)
   return pose.z
 }
 function advance(ms){
    if(!running||transit||journey||points.size)return
    // Use the same arc-length scale and clock-independent acceleration
    // as dragging. A fixed-radius takeover cannot bypass the zoom limit.
    periodSpeed=L(periodSpeed,.313,1-Math.exp(-ms/275))
    pan(ms*.001*periodSpeed,0);dirty=true
 }
 function seek(degrees,scale=1,elevation=0){
    if(!active||transit||journey||arrival||![degrees,scale,elevation].every(Number.isFinite)||scale<=0)return false
    reset();pristine=false;velocity=0
    yaw=stops[stop].anchor+degrees*R
    logZoom=Math.log(scale);up=elevation*R
    if(stop)solve()
    else{pitch=clamp(homePitch+up,.014,.36);zoom(homeRadius*scale)}
    invalidate();return true
 }
 return {composeFilm,frame,aisle,clearance,flick,coast,reset,pause,steer,pan,zoom,advance,seek,begin,
    get untouched(){return pristine&&!hold&&!join&&!running&&!velocity&&!points.size},
    walk(angle){yaw=angle;solve();dirty=true},
    manualAt:i=>(hold||join)?.id===i,
    info:()=>({mode:hold?'vehicle':'scenic',rejoin:join?Math.min(.99999,join.fade):1,heading:T.MathUtils.euclideanModulo((yaw-stops[stop].anchor)/R,360),playing:running,
       bank:pose.z/R,frame:[pose.x,pose.y],zoom:Math.exp(logZoom),tilt:up/R}),
    toggle,watch(fn){notify=fn;fn(running)},get running(){return running}}
})();

// Keep the public camera API and the settings panel on the same cut.
function choosePassage(i){
 if(!journey&&[0,1,2].includes(i))edit=i;
}
// One launcher-only control in the existing status bar. Keep the sliders
// mounted so a change of language or volume never loses pointer capture.
;(()=>{
 const info=document.querySelector('#app header #info');
 if(!info)return;
 const kit=document.createElement('div');
 kit.id='lake-preferences';
 const icon=body=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
 const sliders=icon('<path d="M3 6h3m4.5 0H21M3 12h10.5m4.5 0h3M3 18h5.5m4.5 0h8"/><circle cx="8.25" cy="6" r="2.2"/><circle cx="15.75" cy="12" r="2.2"/><circle cx="10.75" cy="18" r="2.2"/>');
 const speaker=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="audible" d="M15.7 8.7a5 5 0 0 1 0 6.6M18.6 5.8a9 9 0 0 1 0 12.4"/><path class="muted" d="m16 10 4.5 4.5m-4.5 0L20.5 10"/>');
 const mute='<path class="muted" d="m3 3 18 18"/>';
 const notes=icon('<path d="M8 17.5V6l12-2.5V15M8 9l12-2.5"/><ellipse cx="5.4" cy="17.75" rx="2.65" ry="2.1"/><ellipse cx="17.4" cy="15" rx="2.65" ry="2.1"/>'+mute);
 const field=icon('<path d="M3 8.7h10.4a2.85 2.85 0 1 0-2.77-3.52M3 12.5h15.6a2.52 2.52 0 1 0-2.38-3.35M5 16.3h7.3a2.6 2.6 0 1 1-2.41 3.55"/>'+mute);
 const orbit=icon('<ellipse cx="12" cy="12" rx="11" ry="5.9" transform="rotate(-32 12 12)"/><path d="m16 3.3 2.9 1.1-1.45 2.85"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>');
 const target=icon('<path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>');
 const channel=(id,glyph)=>`<div class="journey-volume">
   <button type="button" id="lake-${id}">${glyph}</button>
   <label for="lake-${id}-volume"></label><span aria-hidden="true"></span>
   <input type="range" min="0" max="100" step="1" id="lake-${id}-volume">
 </div>`;
 kit.innerHTML=`
    <button type="button" id="lake-settings" aria-haspopup="dialog" aria-expanded="false" aria-controls="lake-options">${sliders}</button>
    <section id="lake-options" role="dialog" aria-labelledby="journey-title" hidden>
      <div class="journey-head"><h2 id="journey-title"></h2>
        <button type="button" id="lake-sound">${speaker}<span></span></button>
        <button type="button" id="lake-options-close">${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button>
      </div>
      ${channel('music',notes)}${channel('environment',field)}
      <div class="journey-motion">
        <button type="button" id="lake-orbit">${orbit}<span></span><i aria-hidden="true"></i></button>
        <button type="button" id="lake-reset">${target}<span></span></button>
      </div>
      <div class="journey-cut" role="group" aria-labelledby="lake-cut-label">
        <span id="lake-cut-label"></span>
        <div>${[0,1,2].map(i=>`<button type="button" data-cut="${i}"></button>`).join('')}</div>
      </div>
    </section>`;
 info.before(kit);
 const by=id=>kit.querySelector('#'+id);
 const trigger=by('lake-settings'),panel=by('lake-options'),dismiss=by('lake-options-close');
 const speakerButton=by('lake-sound'),camera=by('lake-orbit');
 const recenter=by('lake-reset'),choices=kit.querySelector('.journey-cut'),cuts=choices.querySelectorAll('button');
 const title=(el,value,name=value)=>{el.title=value;el.setAttribute('aria-label',name)};
 const parts=['music','environment'].map(id=>{
    const button=by('lake-'+id),slider=by('lake-'+id+'-volume');
    const row=button.parentElement;
    button.addEventListener('click',()=>acoustics.toggleChannel(id));
    slider.addEventListener('input',()=>acoustics.volume(id,slider.valueAsNumber));
    return {id,button,slider,row,number:row.querySelector('span'),name:row.querySelector('label')};
 });
 let sound,playing=false;
 const word=(en,zh)=>window.pharosLanguage?.code==='en'?en:zh;
 function syncCut(){
   // The optional arc review has its own authored studio transition.
   choices.hidden=!!passageStudy;
   if(!choices.hidden)cuts.forEach((button,i)=>button.setAttribute('aria-pressed',String(edit===i)));
 }
 function syncChannel(part){
   const {id,button,slider,row,number,name}=part;
   const v=sound.levels[id],on=sound[id]&&v>0;
   const label=id==='music'?word('Music','背景音乐'):word('Ambience','环境声');
   if(name.textContent!==label||button.getAttribute('aria-pressed')!==String(on)){
     name.textContent=label;
     title(button,word((on?'Mute ':'Unmute ')+label.toLowerCase(),(on?'关闭':'开启')+label),label);
     button.setAttribute('aria-pressed',String(on));
     row.classList.toggle('channel-off',!on);
   }
   if(slider.valueAsNumber!==v)slider.value=String(v);
   if(number.textContent!==v+'%'){
     slider.style.setProperty('--amount',v+'%');
     number.textContent=v+'%';
   }
   slider.setAttribute('aria-valuetext',v+'%'+(on&&sound.enabled?'':word(', muted','，已静音')));
 }
 function syncCamera(){
   const label=word('Auto orbit','自动环绕');
   camera.querySelector('span').textContent=label;
   camera.setAttribute('aria-pressed',String(playing));
   title(camera,playing?word('Pause camera orbit','暂停相机环绕'):word('Start camera orbit','开启相机环绕'),label);
 }
 function sync(){
   const muted=!sound.enabled;
   const heading=word('Journey settings','旅程设置');
   title(trigger,heading);
   by('journey-title').textContent=heading;
   title(dismiss,word('Close settings','关闭设置'));
   speakerButton.setAttribute('aria-pressed',String(!muted));
   speakerButton.querySelector('span').textContent=muted?word('Unmute','取消静音'):word('Mute','静音');
   title(speakerButton,muted?word('Unmute all','取消全部静音'):word('Mute all','全部静音'),word('Journey audio','旅程声音'));
   panel.classList.toggle('is-muted',muted);
   parts.forEach(syncChannel);
   syncCamera();
   recenter.querySelector('span').textContent=word('Reset view','视角回正');
   by('lake-cut-label').textContent=word('Transition','车控转场');
   choices.title=word('Transition to vehicle controls','进入车控时的转场方式');
   const labels=word(['Orbit','Light','Aerial'],['环绕','灯光','俯视']);
   cuts.forEach((button,i)=>{button.textContent=labels[i]});
 }
 acoustics.watch(state=>{
   const masterChanged=sound?.enabled!==state.enabled;
   sound=state;
   if(masterChanged)sync();else parts.forEach(syncChannel);
 });
 orbitLens.watch(value=>{playing=value;syncCamera()});
 speakerButton.addEventListener('click',acoustics.toggleMaster);
 camera.addEventListener('click',orbitLens.toggle);
 recenter.addEventListener('click',()=>{home();close(true)});
 cuts.forEach((button,i)=>button.addEventListener('click',()=>{choosePassage(i);syncCut()}));
 function close(restore=false){
   if(panel.hidden)return;
   panel.hidden=true;trigger.setAttribute('aria-expanded','false');
   if(restore)trigger.focus({preventScroll:true});
 }
 trigger.addEventListener('click',e=>{
   if(!panel.hidden)return close(true);
   if(!active||transit||journey||!document.documentElement.classList.contains('on-lake'))return;
   document.dispatchEvent(new Event('journey-settings-open'));
   syncCut();
   trigger.setAttribute('aria-expanded','true');panel.hidden=false;
   panel.scrollTop=0;
   if(e.detail===0)speakerButton.focus({preventScroll:true});
 });
 dismiss.addEventListener('click',()=>close(true));
 kit.addEventListener('click',e=>e.stopPropagation());
 document.addEventListener('pointerdown',e=>{if(!kit.contains(e.target))close()},true);
 document.addEventListener('focusin',e=>{if(!kit.contains(e.target))close()});
 document.addEventListener('keydown',e=>{
    if(!panel.hidden&&e.key==='Escape'){e.stopPropagation();e.preventDefault();close(true)}
 },true);
 const root=document.documentElement;
 new MutationObserver(changes=>{
    if(!root.classList.contains('on-lake')||root.matches('.lake-travel,.iceland-moving,.iceland-scrubbing'))close();
    if(changes.some(s=>s.attributeName==='lang'))sync();
 }).observe(root,{attributes:true,attributeFilter:['lang','class']});
})();

// Shared quarter-scale subject matte for the study. The original body panels and
// four cylinders in vehicle coordinates use the LIVE camera, including film
// shift and roll. No screen grab of the car, no CPU readback of stencil.
function subjectMatte(width,height){
  const span=w=>Math.max(128,Math.min(512,Math.ceil(w*.32)))
  const w=span(width)
  const h=Math.max(72,Math.round(w*height/width))
  const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false,stencilBuffer:false})
  const stage=new T.Scene()
  stage.background=new T.Color(0)
  const verts=[],index=[]
  const axles=[1.484,-1.38819]
  for(const x of axles)for(const side of [-1,1]){
    const n=24,start=verts.length/3
    for(const y of [.654,.927]){
      const a=verts.length/3
      for(let j=0;j<n;j++){
        const t=j*2*Math.PI/n
        verts.push(x+.34*Math.sin(t),side*y,.33613+.34*Math.cos(t))
        if(j>0&&j<n-1)index.push(a,a+j,a+j+1)
        if(a!==start){
          const k=a+j,l=a+(j+1)%n
          index.push(k,l,k-n,l,l-n,k-n)
        }
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(index)
  const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,side:T.DoubleSide,
      vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;stage.add(mesh)
  // Borrow the panels without modifying the live scene or re-uploading
  // vertices. Handles plus glazing close the thin sliver above the hood.
  const shells=[]
  model.traverse(o=>{
    if(!o.isMesh||!o.visible||!o.name.startsWith('geo_body'))return
    if(/Seats|Cabin|Dash|Compartments|Lettering|Badge|Crest|RedCover/.test(o.material?.name))return
    const m=new T.Mesh(o.geometry,mat)
    m.matrixAutoUpdate=false
    shells.push([o,m])
    stage.add(m)
  })
  const ax=[new T.Vector4(),new T.Vector4()],rise=[new T.Vector2(),new T.Vector2()],pt=new T.Vector3()
  const uniforms={silhouette:{value:target.texture},px:{value:new T.Vector2(1/w,1/h)},
     axle:{value:ax},upSpoke:{value:rise},shutter:{value:0}}
  return {uniforms,resize(width,height){
    const x=span(width),y=Math.max(72,Math.round(x*height/width))
    target.setSize(x,y)
    uniforms.px.value.set(1/x,1/y)
  },release(){target.dispose()},prime(){
    const parked=renderer.getRenderTarget()
    try{renderer.setRenderTarget(target);renderer.compile(stage,cam)}
    finally{renderer.setRenderTarget(parked)}
  },draw(speed=0){
    for(const [o,m] of shells){
      m.visible=o.visible
      m.matrix.copy(o.matrixWorld);m.matrixWorldNeedsUpdate=true
    }
    const prev=renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try{renderer.render(stage,cam)}finally{renderer.setRenderTarget(prev)}
    const y=cam.position.y<0?-.908:.908
    const project=(x,z)=>pt.set(x,y,z).project(cam).multiplyScalar(.5).addScalar(.5)
    for(let i=0;i<2;i++){
       const x=axles[i],a=ax[i],p=project(x,.33613)
       a.set(p.x,p.y,0,0)
       project(x+.274,.33613);a.z=p.x-a.x;a.w=p.y-a.y
       project(x,.33613+.274);rise[i].set(p.x-a.x,p.y-a.y)
    }
    uniforms.shutter.value=Math.min(.278,Math.abs(speed)*.017)*T.MathUtils.smoothstep(Math.abs(cam.position.y),1.06,2.84)
  },dispose(){target.dispose();geo.dispose();mat.dispose()}}
}

// Optional study, enabled only with ?montage=arc. One clock for automatic,
// scrubbed and reversed travel. Every pose is a function of station position.
// Both exposures use these same matrices and the same wheel phase.
const passageStudy=(()=>{
  if(new URLSearchParams(location.search).get('montage')!=='arc')return null
  const {lerp:L,smootherstep:S,clamp:C}=T.MathUtils,rad=Math.PI/180
  const turns=[4.76,3.25,3.41,4.72,4.58,3.72,3.27,4.31,4.18,4.16,4.88]
  const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
  function duration(a,b){
    if(Math.min(a,b)===0&&Math.max(a,b)===4)return 6.48
    return Math.abs(b-a)===1?turns[Math.min(a,b)]:3.69+Math.max(arrivalView(a)[2],arrivalView(b)[2])/118
  }
  // Shape-preserving cubic. Extrema belong to the shot, never to the fit.
  function spline(rows){
    const keys=rows.map(q=>[q[0],q[1],Math.log(q[2]),q[3]*rad,q[4],q[5],q[6]*rad,q[7]])
    const slopes=keys.map((M,i)=>{
       const A=keys[i-1],B=keys[i+1]
       if(!A||!B)return M.map(()=>0)
       const h=M[0]-A[0],k=B[0]-M[0]
       return M.map((v,n)=>{
         const a=(v-A[n])/h,b=(B[n]-v)/k
         return a*b<=0?0:3*(k+h)/((2*k+h)/a+(2*h+k)/b)
       })
    })
    const values=new Float64Array(8)
    return t=>{
       let i=0
       while(i<keys.length-2&&t>keys[i+1][0])i++
       const a=keys[i],b=keys[i+1],h=b[0]-a[0],w=(t-a[0])/h,v=1-w
       for(let j=1;j<a.length;j++)values[j]=L(a[j],b[j],w*w*(3-2*w))+h*w*v*(v*slopes[i][j]-w*slopes[i+1][j])
       return values
    }
  }
  // Static set clearances in the same car-local metres as dressing.js.
  // Each row is centre, half-extents, height and optional rotation. The
  // moving road puts the *same* eye at different X on either side of a cut.
  const limits={
    1:[[-1.59,-4.33,2.44,.17,.87],[-12.35,20.46,4.92,2.65,6.29,.09],[23.89,-5.82,.85,.38,1.7]],
    2:[[-1.83,-8.6,2.75,1.61,2.06],[-16.5,-13.9,11,2.15,2.56]],
    3:[[-2.65,-4.33,3.63,.29,.7],[8.11,-5.31,.28,.25,1.14]],
    5:[[-3.29,-3.8,1.31,1.26,.64],[.74,5.12,11.06,3.4,.7]],
    6:[[-4.13,7.28,7.21,.81,.7],[9.26,-13.08,5.8,4.01,1.89]],
    7:[[-6.37,-9.075,7.41,3.16,9.05],[1.87,-2.67,.57,.57,1.97],
       [5.37,3.81,.42,.84,3.95],[11.29,-3.54,.42,.84,3.95],[15.81,3.72,4.15,.08,.87],[14.64,-7.02,13.56,.59,1.13]],
    8:[[5.94,-4.61,4.82,.47,.7]],
    9:[[1.53,3.3,.66,.45,.99],[8.2,5.3,3.62,.57,.7]],
    10:[[17.42,-10.24,6.63,2.75,6.06,-.19],[-17.95,-7.81,5.9,2.81,6.16,-.469],
        [-16.72,-16.94,4.57,2.39,4.6,-.469],[16.38,-19.24,5.16,2.94,5.07,-.24],
        [-5.94,-4.41,1.34,.62,.72],[-4.8,-1.8,.49,.42,1.63],[2.14,-8.47,.67,.5,1.12],
        [-.48,-9.4,2.64,.93,.89],[10.4,-8,.65,1.31,1.13],[9.44,-11.87,1.02,1.2,1.68]]
  }
  // Plan a single broad adjustment before playback. No live collision
  // response: reversing or releasing the scrubber must retrace the route.
  // Only squeeze between walls. Over people, animals and verges lift the
  // eye without changing subject distance. Both ends stay locked.
  function clearArc(base,bearing,delta,cycles,from,to){
    if(!limits[from]&&!limits[to])return base
    const travel=cycles*2*Math.PI*.337,inner=Math.log(3.91),studio=to===-1
    // A constant-radius orbit can start ABOVE the town or quay. Cross
    // the eave before lowering the lens to the wheel. Keep the radius
    // independent so this never causes a second push or pull.
    function roof(i,t){
       if(i!==7&&i!==10)return null
       const p=base(t),e=p[3],r=Math.exp(p[2]),town=i===7
       const w=town?S(e,.24,.44)*S(r,6.4,9):S(e,.103,.213)*S(r,11,14)
       if(!w)return null
       const crest=Math.max(e,town?.835:.469)
       return (u,h)=>L(h,L(e,crest,S(u,0,.104)),w*(1-S(u,.153,.469)))
    }
    const head=roof(from,0),tail=roof(to,1)
    const ramp=t=>S(t,head?.068:0,.354)*(1-S(t,.655,tail?.932:1))
    let squeeze=0,lift=0
    function curve(t){
       const q=base(t),w=ramp(t)
       q[2]=L(q[2],Math.min(inner,q[2]),squeeze*w)
       if(head)q[3]=head(t,q[3])
       if(tail)q[3]=tail(1-t,q[3])
       q[3]+=lift*w
       return q
    }
    const path=studio?[from]:[from,to]
    const farewell=studio?(cycles===5?.757:.709):.625
    function inspect(){
       let rise=0
       for(let k=1;k<96;k++){
          const t=k/96,w=ramp(t),v=curve(t),yaw=bearing+delta*v[1]
          const r=Math.exp(v[2]),p=v[3],reach=r*Math.cos(p)
          const xx=Math.cos(yaw)*reach,yy=Math.sin(yaw)*reach,step=studio?S(t,0,.869):S(t,.013,.987)
          for(let side=0;side<path.length;side++){
             const boxes=limits[path[side]]
             if(!boxes||(side?t<.375:t>farewell))continue
             const x=xx+(step-side)*travel
             for(const [cx,cy,rx,ry,h,a=0] of boxes){
                const dx=x-cx,dy=yy-cy,c=Math.cos(a),s=Math.sin(a)
                const gap=Math.max(Math.abs(dx*c+dy*s)-rx,Math.abs(dy*c-dx*s)-ry)
                if(gap>.66)continue
                if(h>3){
                   if(gap<.57&&squeeze<1&&w>.22&&.77+r*Math.sin(p)<h+.43)return -1
                   continue
                }
                const climb=Math.asin((h+.49-.77)/r)-p
                if(climb>0)rise=Math.max(rise,(1-S(gap,.38,.66))*climb/Math.max(w,.195))
             }
          }
       }
       return rise
    }
    for(let n=0;n<8;n++){
       const need=inspect()
       if(need<0){squeeze=Math.min(1,squeeze+.2);lift=0;continue}
       if(need<.0001)break
       lift=Math.min(.4,lift+need)
    }
    return head||tail||squeeze||lift?curve:base
  }
  // Marks: time, fraction of a single signed arc, distance, pitch, optical
  // centre, bank, horizontal film gate. A grade rolls into the image only
  // at the ends. A near-front wheel is allowed to carry the subject at .52.
  const left=new T.Vector4(),right=new T.Vector4()
  function compile(f,p,q,aspect,read){
    const from=Math.min(f.from,f.i),to=Math.max(f.from,f.i)
    const direct=f.from===from
    const A=direct?p:q,B=direct?q:p
    const start=(i,m,out)=>{
       read(i,m[0],m[2],m[1],out)
       if(!out.w)out.set(.5,.539,0,Math.max(5.97*aspect,7.7)/12.4)
       else out.y=.473+.027*S(aspect,1.92,2.249)+(out.y-.5)*Math.min(1,aspect/2.4)
       return [m[2],m[1]/rad,out.x,out.y,out.z/rad,out.w]
    }
    const a=start(from,A,left),b=start(to,B,right)
    const adjacent=to===from+1
    let delta=angle(A[0],B[0])
    const untouched=Math.abs(angle(A[0],arrivalView(from)[0]))<.62&&Math.abs(angle(B[0],arrivalView(to)[0]))<.62
    const longShot=from===0&&to===4&&untouched&&a[0]<23&&b[0]>50
    if(longShot&&delta>0)delta-=2*Math.PI
    if(adjacent&&untouched){
       // Cross the nose before following the door, rather than turning
       // back at the car's widest point. For the last leg follow the tail.
       if((from===0||from===10)&&delta>1.86)delta-=2*Math.PI
       if(from===9&&delta< -1.89)delta+=2*Math.PI
    }
    if(Math.abs(delta)<.006)delta=angle(A[0],B[0])
    const reverseTrack=a[0]>31,big=Math.max(a[0],b[0])
    const wide=big>31
    const door=!wide&&Math.abs(delta)>2.84
    const exit=from===10&&adjacent
    let label,keys
    const cut=Math.sign(delta||1)
    if(longShot){
       // Jökulsárlón → Mælifell. The front axle bridges the two surfaces,
       // then the crest opens up in a single retreat. No yaw reversal.
       label='horizon'
       const toSide=C((-Math.PI*.5-angle(0,A[0]))/delta,.44,.69)
       const r=4.04,v=b[0]
       keys=[
         [.108,toSide*.072,a[0]*.881,L(a[1],2.7,.66),.504,.541,-2.53,.924],
         [.243,toSide*.369,6.37,1.74,.514,.528,-6.24,.965],
         [.352,toSide*.643,5.69,.46,.484,.5,-1.83,.971],
         [.437,toSide*.849,4.74,.08,.273,.452,-1.04,.975],
         [.502,toSide,r,.14,.135,.419,-1.23,.997],
         [.554,L(toSide,1,.271),5.01,1.87,.201,.438,-2.23,.991],
         [.611,L(toSide,1,.537),7.79,4.84,.361,.502,-3.08,1.004],
         [.682,L(toSide,1,.736),v*.147,7.1,.493,.591,-1.78,1.01],
         [.811,L(toSide,1,.914),v*.619,12.74,L(.49,b[2],.708),L(.58,b[3],.68),-.26,.986],
         [.934,L(toSide,1,.992),v*.958,L(13,b[1],.94),L(.49,b[2],.96),L(.58,b[3],.96),b[4]*.96,b[5]]]
    }else if(a[0]>31&&b[0]>31){
       // Preserve the altitude when both endpoints are establishing shots.
       label='ridge'
       const r=Math.max(18,.49*Math.min(a[0],b[0]))
       keys=[
         [.246,.167,L(a[0],r,.45),L(a[1],7.5,.56),L(a[2],.475,.6),L(a[3],.561,.64),cut*2.64,.984],
         [.497,.508,r,7.5,.481,.569,cut*4.74,.941],
         [.764,.824,L(r,b[0],.55),L(7.5,b[1],.58),L(.48,b[2],.42),L(.571,b[3],.42),cut*1.69,.991]]
    }else if(door&&!exit){
       label='wheel'
       const r=C(.805*Math.min(a[0],b[0]),3.96,4.03)
       const hand=Math.sign(-Math.sin(A[0]+delta*.657))||1
       keys=[
        [.115,.057,Math.max(r*1.42,a[0]*.816),2.51,.506,.536,cut*2.62,.993],
        [.254,.26,Math.max(5.94,a[0]*.523),.97,.506,.542,cut*6.26,.962],
        [.381,.438,5.73,.88,.509,.526,cut*1.57,.963],
        [.463,.552,r*1.164,.19,.5-.139*hand,.516,cut*.86,.994],
        [.522,.667,r,-.03,.5-.251*hand,.496,cut*2.03,1.003],
        [.594,.776,r*1.236,1.46,.5-.213*hand,.507,cut*2.17,.997],
        [.682,.877,Math.min(b[0]*.82,r*1.84),4.96,.5-.111*hand,.549,cut*.82,1.015],
        [.80,.95,b[0]*.918,6.18,L(.5-.109*hand,b[2],.39),L(.56,b[3],.44),b[4]*.44,b[5]]]
    }else if(wide){
       // Follow a leading line into the valley. The wheel and the road
       // change scale in one move. The high camera never has to brake in air.
       label=reverseTrack?'chase':'rise'
       const high=reverseTrack?a:b,lo=reverseTrack?b:a
       const d=C(lo[0]*.81,4.55,5.26),v=high[0],sgn=reverseTrack?-cut:cut
       keys=[
         [.149,.062,L(lo[0],d,.24),L(lo[1],2.6,.39),L(lo[2],.48,.46),L(lo[3],.543,.53),lo[4]*.63,1.004],
         [.311,.178,L(lo[0],d,.829),1.74,.503,.525,sgn*2.4,.956],
         [.412,.29,d,.92,.489,.516,sgn*4.68,.944],
         [.506,.462,d*1.128,2.57,.488,.532,sgn*4.36,.952],
         [.604,.64,Math.max(10.3,v*.137),5.96,L(.506,high[2],.214),.596,sgn*1.72,.989],
         [.742,.842,v*.438,10.83,L(.505,high[2],.645),L(.593,high[3],.55),sgn*-.946,1.01],
         [.898,.98,v*.912,L(12,high[1],.914),L(.5,high[2],.95),L(.593,high[3],.94),high[4]*.923,high[5]]]
       if(reverseTrack)keys=keys.reverse().map(([t,arc,...z])=>[1-t,1-arc,...z])
       // Arnarstapi to Kirkjufell: keep descending through the ewe's
       // foreground. Skimming the road here would cut through her back.
       if(from===8&&to===9&&reverseTrack&&untouched){
          const heights=[15.5,13.2,11.8,10.7,9.7,8,5.85]
          keys.forEach((row,j)=>row[3]=heights[j])
       }
    }else if(exit){
       label='steam'
       keys=[
         [.163,.056,9.13,2.92,.49,.488,1.33,1.034],
         [.31,.209,6.24,2.53,.477,.50,2.89,.982],
         [.42,.339,4.83,.84,.431,.538,3.47,.946],
         [.497,.46,4.47,.27,.488,.544,2.31,.945],
         [.589,.61,5.72,1.12,.55,.534,.64,.963],
         [.711,.818,b[0]>15?11.78:7.63,3.27,.591,.511,-1.89,1.016],
         [.879,.975,b[0]*.873,2.65,L(.58,b[2],.814),L(.5,b[3],.836),b[4]*.5,b[5]]]
    }else{
       const style=from%3
       const r=C(.563*Math.min(a[0],b[0]),4.33,6.18)
       const side=Math.sign(-Math.sin(A[0]+delta*.58))
       const amt=.068+.063*Math.abs(Math.sin(A[0]+delta*.53))
       const lift=style===1?5.26:1.27
       label=style===1?'bank':style===2?'mist':'rush'
       keys=[
         [.182,.088,L(a[0],r,.32),L(a[1],lift,.36),L(a[2],.48,.391),L(a[3],.5,.36),L(a[4],cut*3.22,.44),1.009],
         [.351,.306,L(a[0],r,.873),lift+.46,.5-.389*side*amt,.508,cut*3.27,.974],
         [.474,.49,r,lift,.5-side*amt,.513,cut*4.12,.968],
         [.59,.702,L(r,b[0],.133),lift+.618,.5-.82*side*amt,.532,cut*2.26,.996],
         [.758,.938,L(r,b[0],.694),L(4.,b[1],.41),L(.489,b[2],.563),L(.534,b[3],.48),L(-cut*.872,b[4],.31),1.002]]
    }
    // A dragged or pinched starting lens can be closer than an authored
    // shoulder. In that case re-time just that side of the push, preserving
    // a single approach and release (also when the cut is scrubbed backwards).
    if(label==='wheel'||label==='steam'){
       const mid=label==='wheel'?4:3,[at,,d]=keys[mid]
       const retime=(start,stop,step,t0,r0)=>{
          let prev=r0
          for(let i=start;i!==stop;i+=step){
             if(keys[i][2]>=prev||keys[i][2]<=d){
                for(let j=start;j!==stop;j+=step){
                  const u=(keys[j][0]-t0)/(at-t0)
                  keys[j][2]=Math.exp(L(Math.log(r0),Math.log(d),u*u*(3.-2.*u)))
                }
                break
             }
             prev=keys[i][2]
          }
       }
       retime(0,mid,1,0,a[0])
       retime(keys.length-1,mid,-1,1,b[0])
    }
    // Wide cinema displays have less room below the tyre. Compensate the
    // crop only near the axle and leave both parked lenses unmodified.
    if((label==='wheel'||label==='horizon')&&aspect>1.86){
       const t=S(aspect,1.86,2.62)
       for(const k of keys){
          const tight=S(k[0],.316,.466)*(1-S(k[0],.544,.665))
          k[5]-=.061*t*tight
          k[7]+=.103*t*tight
       }
    }
    const base=spline([[0,0,...a],...keys,[1,1,...b]])
    const turns=longShot?8:label==='wheel'||wide?5:label==='steam'?4:3
    const curve=longShot?base:clearArc(base,A[0],delta,turns,from,to)
    return {curve,aspect,from,to,direct,label,A,B,delta,turns,scene:f.from,dest:f.i}
  }
  function sample(f,p,q,t,read){
    const aspect=el.clientWidth/Math.max(1,el.clientHeight)
    if(!f.story||f.story.scene!==f.from||f.story.dest!==f.i||f.story.aspect!==aspect)f.story=compile(f,p,q,aspect,read)
    const m=f.story
    const v=m.t=m.direct?t:1-t
    const at=m.pos=m.curve(v)
    f.position=f.from+(f.i-f.from)*t
    f.t=t;f.delta=m.delta;f.turn=Math.sign(m.delta)||1
    yaw=m.A[0]+m.delta*at[1]
    pitch=at[3]
    radius=Math.exp(at[2])
    m.roll=at[6]
    m.step=S(v,.013,.987)
    m.spin=m.turns*m.step*2*Math.PI
    setAim(f.aim,stop)
    // Only the shared stretch needs two lighting states. Keep the passage
    // across the car longer than either the ground or the horizon.
    m.mix=m.label==='horizon'?C((v-.421)/.194,0,1):C((v-.38)/.24,0,1)
    m.pulse=S(v,.19,.471)*(1-S(v,.539,.767))
    f.strength=0
    u.cine.value.set(f.from,f.i,t,m.pulse*.56)
    return true
  }
  // Releasing the timeline finishes the unplayed part of a lens move.
  // Integrate distance on the original curve, including apparent field size.
  // The same half tick may cover an almost parked car or a 100 m pullback.
  // No filtering is applied while the pointer is down.
  function settle(f,initial,end){
    const from=Math.min(stops.length-2,Math.floor(initial)),i=from+1
    const lens=k=>k===f.origin?f.live:arrivalView(k)
    const aspect=el.clientWidth/Math.max(1,el.clientHeight)
    const path=compile({from,i},lens(from),lens(i),aspect,orbitLens.frame)
    const N=48,cost=new Float64Array(N+1),base=Math.abs(initial-end)/N
    const prior=new Float64Array(8)
    for(let j=0;j<=N;j++){
       const a=L(initial,end,j/N)-from
       const pose=path.curve(a)
       const gate=pose[2]+Math.log(Math.max(pose[7],.382*aspect))
       if(j){
         const swing=Math.abs((pose[1]-prior[1])*path.delta)
         cost[j]=cost[j-1]+Math.max(.72*base,Math.abs(gate-prior[7])/3.07,
            swing/2.67,Math.abs(pose[3]-prior[3])/1.03,Math.abs(pose[6]-prior[6])/.84,
            Math.abs(pose[4]-prior[4])/.73,Math.abs(pose[5]-prior[5])/.69)
       }
       prior.set(pose);prior[7]=gate
    }
    // Ease into a nearly constant velocity. Last samples coast to zero
    // even if the release landed in the fastest part of the camera arc.
    const ramp=.193,total=cost[N]
    const intro=u=>{const t=u/ramp;return ramp*t*t*t*(1-.5*t)}
    const seconds=total?Math.max(.121,.061+total/(1-ramp)):0
    return {seconds,at(elapsed){
        if(elapsed>=seconds)return end
        const t=elapsed/seconds
        const p=(t<ramp?intro(t):t>1-ramp?1-ramp-intro(1-t):t-ramp*.5)*total/(1-ramp)
        let k=1
        while(k<N&&cost[k]<p)k++
        const u=(k-1+(p-cost[k-1])/(cost[k]-cost[k-1]))/N
        return L(initial,end,C(u,0,1))
    }}
  }
  const master=new URLSearchParams(location.search).get('render')==='master'
  // The ray directions and camera remain full precision. While the shutter
  // is open rasterize into a smaller viewport, reusing the same allocation.
  // The scene and mirrored draws don't pay for two full MSAA resolves.
  const viewport=new T.Vector4(),crop=new T.Vector4(1,1,0,0)
  let restoring=false
  function gate(energy){
    if(!film||master||energy<=.0001)return target
    const {w,h}=film
    const scale=L(1,Math.min(1,Math.sqrt(493000/(w*h))),S(energy,.058,.76))
    const x=Math.ceil(w*scale),y=Math.ceil(h*scale)
    if(x<w||y<h){
       const dpr=renderer.getPixelRatio()
       renderer.getViewport(viewport)
       renderer.setViewport(0,0,(x+.01)/dpr,(y+.01)/dpr)
       pixels.set(x,y)
       crop.set(x/w,y/h,.5/x,.5/y)
       restoring=true
    }else crop.set(1,1,0,0)
    if(energy<.185)return target
    if(!film.reflect){
       const ratio=Math.min(.58,Math.sqrt(265000/(w*h)))
       film.reflect=new T.WebGLRenderTarget(Math.ceil(w*ratio),Math.ceil(h*ratio),{generateMipmaps:false,stencilBuffer:false})
    }
    u.mirrorMap.value=film.reflect.texture
    return film.reflect
  }
  function restore(){
    if(restoring){
       pixels.set(film.w,film.h)
       renderer.setViewport(viewport)
       restoring=false
    }
    u.mirrorMap.value=target.texture
  }
  let film=null,main=-1,extra=-1,rememberLight=0
  const vent=new T.Vector4(),pair=new T.Vector3()
  function free(){
    if(!film?.frames)return
    for(const t of film.frames)t.dispose()
    film.frames=null
    film.mat.uniforms.current.value=film.mat.uniforms.second.value=null
    film.reflect?.dispose();film.reflect=null;crop.set(1,1,0,0)
    film.matte.release()
  }
  function setup(){
    const w=pixels.x,h=pixels.y
    if(film?.frames&&film.w===w&&film.h===h)return
    free()
    const frames=[0,1].map(()=>{
       const t=new T.FramebufferTexture(w,h)
       t.minFilter=t.magFilter=T.LinearFilter
       return t
    })
    // One mask and one optical program belong to this renderer. On rapid
    // release/re-grab, don't delete a program being linked by the driver.
    // Only the large render surfaces need a new allocation or aspect ratio.
    if(film){
       film.w=w;film.h=h;film.frames=frames
       film.matte.resize(w,h)
       film.mat.uniforms.current.value=frames[0]
       film.mat.uniforms.second.value=frames[1]
       return
    }
    const matte=subjectMatte(w,h)
    const pulse=new T.Vector4(),sweep=new T.Vector4(),box=new T.Vector4()
    const lanes=[new T.Vector3(),new T.Vector3()],groundDepth=new T.Vector4()
    const world=new T.Scene(),eye=new T.Camera()
    const mat=new T.ShaderMaterial({
       uniforms:{...matte.uniforms,crop:{value:crop},lanes:{value:lanes},groundDepth:{value:groundDepth},current:{value:frames[0]},second:{value:frames[1]},
          pulse:{value:pulse},sweep:{value:sweep},box:{value:box}},
       depthWrite:false,depthTest:false,
       vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
       fragmentShader:"// Foreground and horizon receive different exposure times, but the car\n// stays registered. No screen-wide blur, opaque black frame or white flash.\nvarying vec2 st;\nuniform sampler2D current,second;\nuniform vec4 pulse,sweep,box,axle[2],crop;\nuniform sampler2D silhouette;\nuniform vec3 lanes[2];\nuniform vec4 groundDepth;\nuniform vec2 px,upSpoke[2];\nuniform float shutter;\nfloat car(vec2 p){return texture2D(silhouette,p).r;}\nfloat shape(vec2 p){\n vec2 a=px*vec2(1.86,1.31),b=a*vec2(-1.,1.);\n return .412*car(p)+.147*(car(p+a)+car(p-a)+car(p+b)+car(p-b));\n}\nfloat hash21(vec2 p){\n vec3 a=fract(vec3(p.xyx)*vec3(.21341,.3116,.43102));\n a+=dot(a,a.yzx+29.18);\n return fract((a.x+a.y)*a.z);\n}\nfloat haze(vec2 p){\n vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);\n return mix(mix(hash21(q),hash21(q+vec2(1.,0.)),a.x),\n            mix(hash21(q+vec2(0.,1.)),hash21(q+vec2(1.)),a.x),a.y);\n}\nvec3 take(vec2 uv,float k){\n uv=clamp(uv,crop.zw,1.-crop.zw)*crop.xy;\n vec3 c=texture2D(current,uv).rgb;\n if(pulse.z<.5)return c;\n vec3 b=texture2D(second,uv).rgb;\n return mix(c,b,pulse.z>1.5?1.-k:k);\n}\nvoid hubShutter(float eye,float aspect,out vec2 spin,out vec2 radial){\n // Integrate a short exposure around each hub in its projected wheel plane.\n // Limit light leaking from a caliper into the tyre under fast yaw.\n spin=vec2(0.);radial=vec2(0.);\n if(shutter>.0001&&eye>.7){\n   for(int j=0;j<2;j++){\n     vec2 d=st-axle[j].xy,a=axle[j].zw,b=upSpoke[j];\n     float det=a.x*b.y-a.y*b.x;\n     if(abs(det)>1.e-6){\n        vec2 uv=vec2(d.x*b.y-d.y*b.x,a.x*d.y-a.y*d.x)/det;\n        float mask=(1.-smoothstep(.78,1.075,length(uv)))*smoothstep(.133,.458,abs(det)/max(.00001,dot(b,b)/aspect));\n        spin+=(a*uv.y-b*uv.x)*shutter*mask;\n        radial-=d*shutter*shutter*mask*.5;\n     }\n   }\n }\n}\n// Moving reflection and two rails share the live camera projection.\n// Rear strokes stop at the roof and glass. The thin foreground glint can\n// cross a single shoulder, never the complete car.\nvec4 crossing(float eye,vec2 point,float turn,float aspect){\n float p=pulse.x,f=pulse.y,power=pulse.w;\n float spin=turn*(st.x-.5),lateral=spin+.016*point.y;\n float mask=.485-.273*st.y+.319*lateral+.237*(1.-st.y);\n float across=smoothstep(mask-.144,mask+.144,p);\n across=mix(across,smoothstep(.132,.946,p),eye);\n if(pulse.z<.5)across=0.;\n vec2 ray=vec2(turn,-turn*tan(sweep.z)*aspect);\n float vel=power*(1.-eye)*(.003+.017*(1.-st.y));\n vec2 dd=ray*vel;\n vec2 spinOffset,radial;hubShutter(eye,aspect,spinOffset,radial);\n vec4 c=vec4(0.),middle=vec4(0.);\n for(int i=-3;i<=3;i++){\n    float rel=float(i)/3.;vec2 uv=st+(dd+spinOffset)*rel+radial*(rel*rel);\n    uv=clamp(uv,crop.zw,1.-crop.zw)*crop.xy;\n    vec4 pixel=texture2D(current,uv);\n    if(pulse.z>.5)pixel=mix(texture2D(second,uv),pixel,across);\n    if(i==0)middle=pixel;\n    c+=pixel*(4.-abs(float(i)))/16.;\n }\n if(dot(spinOffset,spinOffset)>.0000001)c=mix(c,middle,.8*smoothstep(.08,.34,middle.r-max(middle.g,middle.b)));\n float rail=0.,hazeLine=0.;\n vec2 fwd=vec2(.5-spin,st.y);\n float stretch=power*power;\n // Shorten the rays in depth. Infinite screen lines would cross in the\n // sky when the camera turns toward the vanishing point of the road.\n float road=smoothstep(.023,.055,dot(groundDepth.xyz,vec3(st,1.))/groundDepth.w);\n for(int j=0;j<2;j++){\n   float d=dot(lanes[j],vec3(st,1.));\n   float fall=1.-smoothstep(.0,.16,abs(d));\n   float behind=(1.-eye)*road;\n   float dash=haze(vec2(fwd.x*2.7-3.*f,d*129.+float(j)*17.));\n   rail+=(.38+dash*.62)*behind*(exp(-446.*abs(d))+.32*exp(-111.*abs(d)));\n   hazeLine+=fall*behind*.31*exp(-19.*abs(d));\n }\n float line=st.y-.502-tan(-sweep.z)*aspect*(st.x-.5);\n vec2 weave=vec2(spin*1.93+f*7.21,(line+.017*sin(spin*2.))*122.);\n float weaveLight=smoothstep(.55,.88,haze(weave));\n float drag=weaveLight*exp(-4.8*abs(line-.067))*(1.-eye*.89);\n float scatter=haze(vec2(spin*1.813+f*9.,line*48.))*(1.-eye)*exp(-9.*abs(line));\n float glint=(1.-smoothstep(.0,.334,abs(spin+.94-p*1.93)))*exp(-38.*abs(line-.122));\n float lift=smoothstep(.091,.68,p);\n vec3 white=mix(vec3(.81,.911,1.),vec3(1.,.612,.387),lift);\n vec3 light=(rail*.73+hazeLine)*white+vec3(.703,.859,1.)*(.23*drag+.16*scatter)+white*glint*.262;\n light*=stretch;\n c.rgb+=light*(1.-c.rgb);\n float alpha=clamp(max(max(light.r,light.g),light.b),0.,1.);\n c.a+=alpha*(1.-c.a);\n return c;\n}\nvoid main(){\n float phase=pulse.x,t=pulse.y,power=pulse.w;\n float turn=sweep.x,id=sweep.y,bank=sweep.z,aspect=sweep.w;\n vec2 point=(st-box.xy)/max(box.zw,vec2(.013));\n vec2 along=vec2(turn,-tan(bank)*turn*aspect);\n vec2 view=(st-.5)*vec2(aspect,1.);\n float following=-turn*(st.x-.5);\n float body=shape(st);\n float eye=smoothstep(.006,.852,body);\n if(id==11.){gl_FragColor=crossing(eye,point,turn,aspect);return;}\n float floorMask=1.-smoothstep(-.049,.132,point.y+.948);\n float x=following+.48;\n float mist=(id==4.||id==6.)?1.:0.;\n float vertical=(id==2.||id==3.||id==9.)?1.:0.;\n float wheel=(id==1.||id==8.||id==10.)?1.:0.;\n vec2 q=view*vec2(3.7,5.75)+vec2(3.4*turn*t,t*.91);\n float fog=.62*haze(q)+.263*haze(q*2.03)+.117*haze(q*4.63);\n // A ridge replaces the skyline first and reaches the tyre a beat later.\n // Move a narrow edge across architecture instead of dissolving two facades.\n float travel=(id==4.?.37:.48)-.385*(x-.5)-.337*(st.y-.47);\n float order=mix(travel,.474-.473*(st.y-.5)-.133*(x-.5),vertical*.81);\n // The dockhand enters from frame right. Reveal the empty pier first;\n // let his own motion take him across the car, without a transparent coat.\n if(id==10.)order=.374-.792*(st.x-.5)-.156*(st.y-.5);\n order+=.063*floorMask+(.055+.26*mist+.06*vertical)*(fog-.5);\n float rim=1.-smoothstep(.1,1.,abs((phase-clamp(order,.11,.87))*5.4));\n float amount=smoothstep(-.116,.116,phase-clamp(order,.123,.877));\n // Preserve the highlights that belong to the common, moving body.\n float wideEye=eye*(.72+.28*wheel)*(1.-smoothstep(.74,1.16,length(point*vec2(.82,.866))));\n float blend=mix(amount,smoothstep(.108,.892,phase),wideEye*.817);\n float shaft=1.-smoothstep(.09,.525,abs(point.y+.956));\n vec2 delta=along*(.026+.016*rim)+vec2(.5-st.x,.5-st.y)*(.043*vertical+.009);\n delta*=power*(1.-.956*eye)*(.45+.76*floorMask+.17*vertical);\n vec2 spin,radial;hubShutter(eye,aspect,spin,radial);\n vec3 base=take(st,blend);\n vec3 c=base*.2;\n for(int i=1;i<=5;i++){\n   float u=float(i)*.2;\n   vec2 d=(delta+spin)*u,offset=st+radial*(u*u);\n   float a=(6.-float(i))*.026666667;\n   c+=a*(take(offset+d,blend)+take(offset-d,blend));\n }\n if(dot(spin,spin)>.0000001){\n    float brake=smoothstep(.092,.31,base.r-max(base.g,base.b));\n    c=mix(c,base,.82*brake);\n }\n // Stray spray and thin light from the outer edge of a wet surface.\n float sky=smoothstep(.22,.755,st.y);\n float flare=1.-smoothstep(.0,.73,abs((x-.5)+(phase-.5)*1.63));\n vec3 steam=mix(vec3(.768,.896,.973),vec3(1.,.757,.466),id==4.?1.:0.);\n float lit=power*(.043+.26*mist+.107*vertical)*smoothstep(.142,.83,fog);\n c+=steam*lit*(.49+.52*flare)*(.95-.74*eye)*(.6+.52*sky)*(1.-c);\n // Warm scatter emerges on the rim of the pier, as if it hits a vent.\n float plume=mist*rim*(.48+.52*flare)*smoothstep(.045,.745,fog);\n c+=steam*(1.-c)*plume*(.33-.284*eye);\n float ridge=(.55*wheel+.24*vertical)*rim*(1.-eye);\n c+=vec3(.91,.915,.979)*(1.-c)*ridge*(.096+.189*shaft)*(.36+.64*fog);\n gl_FragColor=vec4(c,1.);\n}\n"
    })
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat)
    quad.frustumCulled=false;world.add(quad)
    film={w,h,matte,lanes,groundDepth,pulse,sweep,box,world,eye,mat,quad,frames}
    renderer.compile(world,eye)
    matte.prime()
  }
  let exterior=false,studioReady=false
  const uploaded=new WeakSet()
  // A deliberate hover can decode a single stop while the viewer reads its
  // caption. Never change the live scene, probe, clock or route selection.
  // A click shares that load, a drag or new choice cancels speculative GPU work.
  let looking=false
  async function warmStop(i,still){
    if(looking||low||reduced.matches||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType)||!stops[i]||
       !active||journey||transit||arrival||travelPending||stop===i||loadingDecks.size)return
    const token=epoch
    looking=true
    try{
       const entry=await requestDeck(i)
       const valid=()=>still()&&!document.hidden&&!transit&&!travelPending&&
          token===epoch&&active&&!journey&&decks.get(i)===entry
       if(entry&&valid())await upload(entry,token,valid)
    }catch{
       // Selection retries a failed preload with the normal UI and error path.
    }finally{looking=false}
  }
  async function upload(entry,token,valid=null){
    if(entry.texture)entry.texture.wrapS=T.RepeatWrapping
    const maps=[entry.texture,entry.panorama,entry.reverse,...Object.values(entry.surface||{})]
      .filter(map=>map?.isTexture&&!uploaded.has(map))
    const keep=()=>token===epoch&&active&&!journey&&(!valid||valid())
    // onload does not guarantee decoded pixels in Chrome. Decode in
    // parallel, then spread the first GL uploads across separate tasks.
    await Promise.all(maps.map(m=>m.image?.decode?.().catch(()=>{})))
    if(!keep())return
    // Only touch the requested deck. The driver can already have released
    // programs from an interrupted drag by the time the images are decoded.
    let last=performance.now()
    for(const map of maps){
       if(!keep())return
       renderer.initTexture(map)
       uploaded.add(map)
       if(performance.now()-last>10){
         await new Promise(done=>setTimeout(done,0))
         last=performance.now()
       }
    }
  }
  // Schedule shader work on intent. Keep the particle hand-off and the
  // ordinary launcher free of the second world's startup cost. The list is
  // borrowed for compile only, so parents and visibility remain unchanged.
  function compileWithLights(list,both){
    const group=new T.Group(),parked=renderer.getRenderTarget()
    group.children.push(...list)
    try{
       renderer.compile(group,cam,scene)
       if(both){
          renderer.setRenderTarget(target)
          renderer.compile(group,cam,scene)
       }
    }finally{renderer.setRenderTarget(parked)}
  }
  function warmStudio(){
     if(studioReady)return
     const ribbons=scene.children.filter(o=>o.isMesh&&o.material.uniforms?.mode&&
         (o.material.uniforms?.travel||o.material.uniforms?.clock))
     const lamps=scene.getObjectByName('Lamp optics')
     compileWithLights(lamps?[floor,lamps,...ribbons]:[floor,...ribbons],false)
     driving.primeTrails(renderer,cam)
     studioReady=true
  }
  function prime(){
    if(!view||!active||reduced.matches||journey||arrival)return
    view.prepareTerrain().catch(()=>{}) // The selected deck handles errors and retries.
    setup()
    warmStudio()
  }
  function warmSite(){
    if(exterior||!bankMesh)return
    if(!gritCloud){gritCloud=addSpray();gritCloud.visible=false}
    if(!afterglow){afterglow=lampLens();afterglow.visible=false}
    compileWithLights([bankMesh,gritCloud,afterglow],true)
    exterior=true
  }
  // Allow the first reflection capture to finish BEFORE starting the time
  // curve. A lost context, suspended page or unsupported fence must not lock
  // the timeline. Never wait on an individual manual seek or an arrival.
  async function ready(token){
    const gl=renderer.getContext()
    if(document.hidden||!gl.fenceSync)return
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(!fence)return
    const started=performance.now()
    try{
       gl.flush()
       while(token===epoch&&active&&!document.hidden&&performance.now()-started<420&&
             gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
          await new Promise(done=>setTimeout(done,10))
       }
    }finally{gl.deleteSync(fence)}
  }
  function prepare(m){
    if(m.pulse>.0001)setup()
    if(m.mix<=0||m.mix>=1)return false
    main=stop;extra=main===m.from?m.to:m.from
    if(!decks.has(extra)||!decks.has(main))return false
    rememberLight=light
    vent.copy(u.ventMix.value);pair.copy(u.ventPair.value)
    return true
  }
  function deck(primary){
    stop=primary?main:extra
    displayDeck(stop)
    if(primary){
       light=rememberLight;u.ventMix.value.copy(vent);u.ventPair.value.copy(pair)
    }else{
       if(byStop)light=stops[extra].light
       if(extra===11){
          const n=Math.round(light)
          u.ventMix.value.set(0,0,0,0).setComponent(n,1)
          u.ventPair.value.set(n,n,0)
       }
    }
  }
  function store(index=1){
    renderer.state.activeTexture(renderer.getContext().TEXTURE0)
    renderer.copyFramebufferToTexture(film.frames[index])
  }
  function expose(m,twin){
    if(m.pulse<=.0001)return
    const {w,h,pulse,sweep,box,world,eye}=film
    const kind=m.from===9&&m.to===10&&m.label==="wheel"?10:({wheel:1,rise:2,chase:3,steam:4,bank:5,mist:6,rush:7,horizon:8,ridge:9})[m.label]
    pulse.set(m.mix,m.t,twin?(stop===m.to?2:1):0,m.pulse)
    sweep.set(Math.sign(m.delta)||1,kind,m.roll,w/h)
    const inv=1/(Math.max(m.pos[7],.382*w/h)*radius)
    const width=inv*(2.35*Math.abs(Math.sin(yaw))+.925*Math.abs(Math.cos(yaw)))
    box.set(m.pos[4],1-m.pos[5],width,inv*w/h*(.735+2.32*Math.abs(Math.sin(pitch))))
    store(0)
    const tau=C((m.t-.013)/.974,0,1)
    const velocity=2*Math.PI*m.turns*30*tau*tau*(1-tau)*(1-tau)/(.974*duration(m.from,m.to))
    film.matte.draw(velocity)
    renderer.render(world,eye)
  }
  function studio(){return controlStudy({spline,clearArc,setup,free,store,warmStudio,frame:()=>film})}
  return {duration,sample,prepare,deck,store,expose,free,studio,gate,restore,settle,prime,warmSite,warmStop,upload,ready}
})()


// Optical hand-off to the live control viewport. The destination belongs
// to the current function (and its user lens), never to the driving preset.
function controlStudy({spline,clearArc,setup,free,store,warmStudio,frame}){
  const {clamp:C,lerp:L,smootherstep:S}=T.MathUtils,deg=Math.PI/180
  const aim=new T.Vector3(),mid=new T.Vector3(0,0,.77),at=new T.Vector3()
  const tilt=new T.Quaternion(),forward=new T.Vector3(),origin=new T.Vector3()
  const ribbons=scene.children.filter(o=>o.isMesh&&o.material.uniforms?.mode&&
    (o.material.uniforms?.travel||o.material.uniforms?.clock))
  function read(c){
     c.updateMatrixWorld(true)
     const [x,y,z]=c.position.toArray()
     const r=Math.hypot(x,y,z-.77)
     const distance=origin.subVectors(mid,c.position).dot(c.getWorldDirection(forward))
     const q=c.position.clone().addScaledVector(forward,distance)
     const level=c.clone();level.up.set(0,0,1);level.lookAt(q)
     tilt.copy(level.quaternion).invert().multiply(c.quaternion)
     const roll=Math.atan2(2.*tilt.z*tilt.w,1.-2.*tilt.z*tilt.z)
     const m=c.projectionMatrix.elements
     return {yaw:Math.atan2(y,x),pose:[r,Math.asin((z-.77)/r)/deg,.5-.5*m[8],.5+.5*m[9],roll/deg,2/m[0]],q,source:c.clone()}
  }
  let A,B,delta,curve,back,duration,shot,open,wide
  function start(out,look,endpoint){
     if(open)stopShot()
     setup()
     warmStudio()
     back=out
     A=read(cam);B=read(endpoint)
     const a=A.pose,b=B.pose
     delta=Math.atan2(Math.sin(B.yaw-A.yaw),Math.cos(B.yaw-A.yaw))
     wide=a[0]>28
     const s=Math.sign(delta)||1
     const close=C(Math.min(a[0],b[0])*.8,5.65,7.59)
     const calm=1.-S(Math.abs(delta),.29,1.42)
     const d=wide?7.22:L(close,Math.min(10.1,a[0]*.946),calm*.625)
     const gate=1.+.18*calm
     const q=.5+.045*Math.sin(A.yaw+.715*delta)
     const steps=wide?[
        [.109,.034,L(a[0],d,.067),L(a[1],11.1,.271),L(a[2],.503,.16),L(a[3],.565,.18),a[4]*.79,a[5]],
        [.273,.186,Math.max(18.5,a[0]*.429),11.48,.548,.598,-s*2.03,.979],
        [.422,.389,14.6,7.42,.489,.565,-s*4.45,1.033],
        [.545,.621,8.51,5.47,L(.5,q,.48),.54,-s*2.63,1.084],
        [.649,.807,d,4.48,q,.513,-s*.886,1.043]
     ]:[
        [.152,.073,L(a[0],d,.172),L(a[1],4.1,.353),L(a[2],.488,.246),L(a[3],.533,.278),L(a[4],-s*2.5,.363),L(a[5],gate,.242)],
        [.339,.312,L(a[0],d,.756),3.33,.475,.549,-s*2.89*(1.-.75*calm),gate+.021],
        [.509,.614,d,2.91,q,.526,-s*1.74,gate],
        [.632,.803,L(d,b[0],.062),4.32,L(q,b[2],.095),L(.522,b[3],.134),-s*.754,gate-.039]
     ]
     // Remaining elevation and film offset coast into the actual endpoint
     // independently of the switch in illumination.
     const k=steps.at(-1)
     steps.push([.803,.954,L(k[2],b[0],.653),L(k[3],b[1],.591),
       L(k[4],b[2],.539),L(k[5],b[3],.617),L(k[6],b[4],.68),L(k[7],b[5],.651)])
     const base=spline([[0,0,...a],...steps,[1,1,...b]])
     // Check the exterior for the complete time that it contributes light.
     // The returning camera plays this exact curve backwards.
     curve=clearArc(base,A.yaw,delta,wide?5:3,stop,-1)
     duration=wide?4.16:2.84+.62*S(Math.abs(delta),.58,2.91)
     open=true
  }
  function sample(seconds){
    const u=C(seconds/duration,0,1),v=back?1-u:u,pose=curve(v)
    const z=A.yaw+delta*pose[1]
    const r=Math.exp(pose[2]),p=pose[3],xy=r*Math.cos(p)
    const roll=pose[6],w=pixels.x,h=pixels.y
    if(v===0||v===1){
      const end=v?B:A
      cam.copy(end.source);aim.copy(end.q)
    }else{
      const high=S(v,.586,1)
      aim.copy(A.q).lerp(mid,S(v,0,.318)).lerp(B.q,high)
      cam.position.set(xy*Math.cos(z),xy*Math.sin(z),.77+r*Math.sin(p))
      cam.up.set(0,0,1);cam.lookAt(aim);cam.rotateZ(roll)
      const aperture=pose[7]*h/w
      cam.fov=2*Math.atan(.5*aperture)/deg
      cam.near=A.source.near;cam.far=A.source.far
      cam.setViewOffset(w,h,w*(.5-pose[4]),h*(.5-pose[5]),w,h)
    }
    cam.updateMatrixWorld(true)
    // Both passes are live for the short interval between the two shoulders.
    const start=wide?.498:.398,end=wide?.757:.709
    const mix=C((v-start)/(end-start),0,1),room=mix>0&&mix<1
    const energy=S(v,start-.225,start+.055)*(1-S(v,end-.071,end+.149))
    const rotations=wide?5:3,ramp=C(v/.869,0,1)
    const distance=2*Math.PI*rotations*S(ramp,0,1)
    const velocity=2*Math.PI*rotations*30*ramp*ramp*(1-ramp)*(1-ramp)/(.869*duration)
    const roadTurns=inControls?driving.info().travel/.336:0
    shot={door:true,studio:v>start,room,u:v,roll,pose,mix,energy,yaw:z,aim,velocity,
      spin:distance+roadTurns,d:distance*.337,front:Math.cos(z)>0,pulse:.081*energy,light:energy*.16}
    if(energy>.0001)setup()
    return shot
  }
  function outside(){
     if(inControls)experience.outdoorPass()
     for(const mesh of ribbons)mesh.visible=false
     floor.visible=false
  }
  function inside(){
     floor.visible=old.floor
     restoreLights();lighting.reset()
     const s=getStyle()
     lighting.studio(.69*2**(s.exposure??0),(s.density??100)/100)
     if(materials.Tail_Lamp)materials.Tail_Lamp.emissiveIntensity=s.rear?.94:.09
  }
  function render(){
     renderer.render(scene,cam)
  }
  function expose(){
     if(shot.energy<=.0001)return
     const f=frame()
     const {pulse,sweep,box,w,h,matte,eye,world,lanes,groundDepth}=f
     pulse.set(shot.mix,shot.u,shot.room?2:0,shot.energy)
     sweep.set(Math.sign(delta)||1,11,shot.roll,w/h)
     const span=1/(Math.exp(shot.pose[2])*shot.pose[7])
     box.set(shot.pose[4],1-shot.pose[5],span*2.36,span*w/h*.77)
     // Projected road edges retain their vanishing point during the bank.
     // -ray.z in UV coordinates, including lens shift. A point above the
     // horizon can only be on the extension *behind* this camera.
     const M=cam.matrixWorld.elements,P=cam.projectionMatrix.elements
     const vx=M[2]/P[0],vy=M[6]/P[5]
     groundDepth.set(-2*vx,-2*vy,M[10]+(1-P[8])*vx+(1-P[9])*vy,
                     Math.max(.01,cam.position.z-.021))
     for(let i=0;i<2;i++){
        const y=i?1.34:-1.34
        at.set(-1.9,y,.021).project(cam)
        const x=.5+.5*at.x,b=.5+.5*at.y
        at.set(1.9,y,.021).project(cam)
        const dx=.5+.5*at.x-x,dy=.5+.5*at.y-b
        lanes[i].set(dy,-dx,b*dx-x*dy).multiplyScalar(1/Math.max(.001,Math.hypot(dx,dy)))
     }
     store(0)
     matte.draw(shot.velocity)
     renderer.render(world,eye)
  }
  function stopShot(){
     if(open)cam.copy(A.source)
     free();open=false;A=B=curve=shot=null
  }
  return {start,get duration(){return duration},sample,render,stop:stopShot,outside,inside,store,expose}
}

// Hverir. Crossfade directly between the requested skies. A day/night jump
// must not pass through the intervening light states. The orbit's two hero
// bearings are real knots. Only an unhandled establishing lens can glide.
// Any manual camera, including the inertial tail, keeps its full transform.
const ventsLight=(()=>{
  const states=times.map((_,i)=>new T.Vector4(0,0,0,0).setComponent(i,1))
  const weights=new T.Vector4(0,0,1,0),origin=weights.clone(),blend=new T.Vector3(2,2,0)
  Object.assign(u,{
     ventMix:{value:weights},ventPair:{value:blend},
     duskRing:{value:null},dayRing:{value:null},duskLens:{value:null},dayLens:{value:null},
     coldEye:{value:new T.Vector3()},coldF:{value:new T.Vector3()},coldR:{value:new T.Vector3()},coldU:{value:new T.Vector3()},
     coldGate:{value:new T.Vector4()},coldBox:{value:new T.Vector4()}
  })
  const q=stops[11], [,a,e,d,x,y,g]=q.orbit.beforeSunrise
  const c=Math.cos(a),s=Math.sin(a),tilt=Math.sin(e),sp=Math.cos(e)
  const b=Math.atan2(Math.sin(g)*s,Math.cos(g)*sp-Math.sin(g)*c*tilt)
  const f=u.coldF.value.set(-sp*c,-sp*s,-tilt)
  u.coldEye.value.copy(f).multiplyScalar(-d).setZ(.77+tilt*d)
  const r=u.coldR.value.set(-s,c,0).applyAxisAngle(f,-b)
  u.coldU.value.crossVectors(r,f)
  u.coldGate.value.set(x,y,q.orbit.gate,d)
  u.coldBox.value.fromArray(q.coldBox)
  let track=null,duration=990
  function select(p,instant,allowMotion){
     const end=times.indexOf(p)
     if(end<0)return
     origin.copy(weights)
     const largest=Math.max(origin.x,origin.y,origin.z,origin.w)
     const i=origin.toArray().indexOf(largest)
     blend.set(instant?end:i,end,0)
     if(instant)weights.copy(states[end])
     track=null;duration=990
     if(stop!==11||!allowMotion||!orbitLens.untouched||journey||transit||arrival)return
     const dest=polarShot(p)?a:q.anchor
     if(Math.abs(dest-yaw)<.00001)return
     if(instant)orbitLens.walk(dest)
     else{track=[yaw,dest];duration=990+2060*Math.min(1,Math.abs(yaw-dest)/Math.abs(q.anchor-a))}
  }
  function sample(t){
     const m=t*t*(3-2*t)
     weights.copy(origin).lerp(states[blend.y],m)
     blend.z=blend.x===blend.y?0:m
     if(track){
        if(stop!==11||!orbitLens.untouched||transit||journey)track=null
        else orbitLens.walk(T.MathUtils.lerp(track[0],track[1],T.MathUtils.smootherstep(t,0,1)))
     }
     if(t===1){track=null;blend.x=blend.y;blend.z=0}
  }
  return {select,sample,cancelMove(){track=null},get duration(){return duration}}
})();

// Hverir · rising vapour. Positions are metric and independent of the lens.
// The small pool, the rim below the road, and the two remote vents live
// on the ground plane. Published geocoordinates refer to the site, not to
// these set-dressing marks. One instanced pass, no extra render target.
const sulphur=(()=>{
 let cloud
 function create(){
   let seed=0xb1e8c9
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
   // Four periodic scalar fields. A separate flow map advects the density
   // pattern as the air expands. No per-frame CPU simulation or texture upload.
   const size=128,count=size*size,texels=new Uint8Array(4*count)
   const smooth=t=>t*t*(3-2*t)
   for(let c=0;c<4;c++){
     const f=new Float32Array(count)
     let energy=0
     for(let n=c>1?3:6,power=1;n<=96;n*=2,power*=.58){
       const noise=Float32Array.from({length:n*n},random)
       energy+=power
       for(let y=0;y<size;y++){
         const Y=y*n/size,i=Y|0,k=(i+1)%n,t=smooth(Y-i)
         for(let x=0;x<size;x++){
           const X=x*n/size,j=X|0,l=(j+1)%n,v=smooth(X-j)
           const p=noise[i*n+j],q=noise[k*n+j]
           f[x+y*size]+=power*((1-t)*(p+v*(noise[i*n+l]-p))+t*(q+v*(noise[k*n+l]-q)))
         }
       }
     }
     for(let k=0;k<count;k++)texels[4*k+c]=Math.round(255*clamp(.5+1.42*(f[k]/energy-.5),0,1))
   }
   const curl=new T.DataTexture(texels,size,size,T.RGBAFormat)
   curl.wrapS=curl.wrapT=T.RepeatWrapping
   curl.generateMipmaps=true;curl.minFilter=T.LinearMipmapLinearFilter;curl.magFilter=T.LinearFilter
   curl.needsUpdate=true
   const g=new T.InstancedBufferGeometry()
   g.setIndex([0,1,2,0,2,3])
   g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
   const roots=[],plume=[],timing=[]
   function vent(cold,fraction,z,top,drift,width,seconds,opacity,n,warmth){
      const [,a,e,d,cx]=cold?stops[11].orbit.beforeSunrise:stops[11].orbit.hero
      const c=Math.cos(a),s=Math.sin(a),right=(fraction-cx)*z*stops[11].orbit.gate
      const x=c*(d-z)-s*right,y=s*(d-z)+c*right
      for(let j=0;j<n;j++){
         const life=seconds*(.86+.32*random())
         const spread=width*(.8+.36*random())
         const side=width*(random()-.5)*.58
         roots.push(x-side*s,y+side*c,top*(.93+.16*random()),cold)
         plume.push(-s*drift,c*drift,spread,warmth)
         timing.push((j+random()*.54)/n,1/life,random()*35.,opacity*(.8+random()*.43))
      }
   }
   // Dusk and overcast day share the same vent field. In the lee of the
   // ridge the wind turns and the pre-sunrise column climbs almost upright.
   vent(0,.255,46,15.9,13.78,4.39,14,.27,12,.83)
   vent(0,.348,51,14.2,13.67,5.06,16,.21,9,.51)
   vent(0,.492,47,10.4,9.27,4.86,14,.18,9,.61)
   vent(0,.163,36,3.25,5.26,1.84,9,.22,6,.86)
   vent(0,.826,7.13,1.87,.93,.62,5.84,.25,8,.29)
   vent(0,.916,7.71,2.2,1.44,.57,6.61,.21,6,.38)
   vent(1,.345,14.39,3.44,-.63,.84,8.11,.265,9,.81)
   vent(1,.298,15.74,1.15,-1.79,.78,7.71,.19,6,.42)
   vent(1,.182,15.11,1.53,-1.58,.85,7.09,.18,6,.47)
   for(const [name,a] of [['origin4',roots],['trail',plume],['timing',timing]])
     g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(a),4))
   g.instanceCount=roots.length/4
   const mat=new T.ShaderMaterial({
     transparent:true,depthTest:true,depthWrite:false,
     uniforms:{curl:{value:curl},sunGain:u.sunGain,seconds:u.seconds,mixLight:u.ventMix,mirrorLand:u.mirrorLand,bake:u.bake,fade:{value:0}},
     vertexShader:`
       attribute vec4 origin4,trail,timing;
       uniform float seconds,mirrorLand,bake,fade,sunGain;
       uniform vec4 mixLight;
       varying vec4 uvw;
       varying vec3 tone;
       varying vec2 evolution;
       void main(){
         bool polar=origin4.w>.5;
         float k=fade*(polar?mixLight.x+mixLight.w:mixLight.z+mixLight.y);
         if(k<.001||mirrorLand>.5||bake>.5){gl_Position=vec4(0.,0.,2.,1.);return;}
         float t=fract(seconds*timing.y+timing.x);
         float seed=timing.z;
         float rise=t*(1.43-.43*t);
         float puff=.23+1.11*sqrt(t);
         float width=trail.z*puff;
         vec2 eddy=vec2(sin(seed+6.3*t),cos(seed*1.6-5.4*t));
         vec2 wind=trail.xy*(t*(.73+.27*t)+.023*sin(seconds*.72+origin4.x)*t);
         vec3 world=vec3(origin4.xy+wind+width*(.205*eddy+.076*sin(seconds*.55+seed)),origin4.z*rise+.10*width);
         vec4 eye=modelViewMatrix*vec4(world,1.);
         float close=smoothstep(.63,2.25,-eye.z)*smoothstep(.31,1.43,-eye.z/width);
         float energy=timing.w*smoothstep(0.,.172,t)*(1.-smoothstep(.49,1.,t));
         uvw=vec4(position.xy,seed,energy*k*close);
         float offset=.19*seed+sin(t*2.1+seed)*.41;
         float angle=offset+t*(.53+.26*cos(seed));
         evolution=vec2(sin(angle),cos(angle));
         float warm=mixLight.z;
         vec3 color=mix(vec3(.78,.8,.81),vec3(.63,.45,.387),warm);
         color=mix(color,vec3(.423,.46,.605),mixLight.x+.89*mixLight.w);
         vec3 edge=polar?vec3(.54,.21,.093):vec3(.59,.33,.073);
         tone=color+edge*(warm+.73*mixLight.x+.14*mixLight.w)*trail.w;
         tone*=1.+(sunGain-.786)*warm*vec3(.53,.345,.159);
         eye.xy+=position.xy*width*vec2(1.23,.98);
         gl_Position=projectionMatrix*eye;
       }`,
     fragmentShader:`
       uniform sampler2D curl;
       uniform float seconds;
       varying vec4 uvw;
       varying vec2 evolution;
       varying vec3 tone;
       void main(){
         vec2 q=uvw.xy;
         float r=dot(q,q);
         if(r>1.)discard;
         float seed=uvw.z;
         vec2 w=mat2(evolution.y,evolution.x,-evolution.x,evolution.y)*q;
         vec2 mid=w*.48+vec2(seed*.217,seed*.733);
         vec2 flow=texture2D(curl,mid*.63+vec2(.021,-.043)*seconds).ba-.5;
         vec2 p=mid+flow*.365;
         vec4 first=texture2D(curl,p+vec2(.013,-.017)*seconds);
         vec2 grains=texture2D(curl,p*2.6-.076*seconds).rg;
         float fog=.43*first.r+.34*first.g+.16*grains.x+.07*grains.y;
         float volume=smoothstep(.152,.826,fog+.165-.348*r);
         float soft=1.-smoothstep(.012,1.,r);
         vec3 color=tone*(.81+.20*fog+.18*grains.x-.132*q.x+.057*q.y);
         gl_FragColor=vec4(color,uvw.w*soft*volume);
       }`
   })
   const mesh=new T.Mesh(g,mat)
   mesh.name='Hverir · fumaroles';mesh.frustumCulled=false;mesh.renderOrder=8
   view.env.add(mesh);return mesh
 }
 return strength=>{
    if(!strength||low||reduced.matches){if(cloud)cloud.visible=false;return}
    cloud??=create()
    cloud.material.uniforms.fade.value=strength
    cloud.visible=true
 }
})();


 function invalidate(){dirty=true;wakeScene()}
 function select(key,instant=false){
   auto=key==='auto';
   byStop=key==='itinerary';
   const p=byStop?times[stops[stop].light]:auto?nowPhase():key;
   if(!times.includes(p)||(!instant&&phase===p))return;
   if(stop===11)ventsLight.select(p,instant||reduced.matches,phase!==p);phase=p;from=light;
   transition=instant||reduced.matches?0:performance.now();
   if(!transition)light=times.indexOf(p);
   dirty=true;wakeScene();
 }
 function setLook(index){
   if(![0,1,2].includes(index)||look===index)return;
   look=index;dirty=true;if(active)wakeScene();
 }
 // Build the terrain and its shaders without waiting for the two large images.
 // Keep the same texture objects in the uniforms until both images are ready.
 function prime(){
   if(!loading){
     const loader=new T.ImageLoader();
     const plates=window.__pharosLakeImages;
     delete window.__pharosLakeImages;
     loading=Promise.all(urls.map(async url=>{
       const image=plates?.get(new URL(url,document.baseURI).href);
       if(image?.decode){
         try{await image.decode();return image}
         catch{/* Retry a failed early load through the normal loader. */}
       }
       return loader.loadAsync(url);
     }));

     loading.catch(()=>{}); // enter() handles failure, including early errors.
   }
   if(!view){
     const glacier=u.glacier.value=new T.Texture(),basalt=u.basalt.value=new T.Texture();
     glacier.flipY=false;glacier.wrapS=T.MirroredRepeatWrapping;
     basalt.wrapS=basalt.wrapT=T.RepeatWrapping;
     setPano(0,null,null);view=createWeather({terrain,renderer,scene,model,lighting,cam,lights:lamps,u});assignStop(0,null,null);
   }
   return view;
 }
 async function prepare(){
   prime();
   const pending=loading;
   try{
     const images=await pending;
     [u.glacier.value,u.basalt.value].forEach((texture,i)=>{
       if(texture.image!==images[i]){
         texture.image=images[i];texture.needsUpdate=true;
       }
     });
   }catch(e){
     if(loading===pending)loading=null;
     throw e;
   }
 }
 function fit(){
   const w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio,1.6,Math.sqrt((low?750000:1800000)/(w*h)));
   if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
   renderer.setSize(w,h,false);renderer.getDrawingBufferSize(pixels);
   fitReflection(target,pixels,low);
   dirty=true;wakeScene();
 }
 function compose(){
   const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
   // Time of day changes the light, never the framing of a parked or user-posed car.
   const bank=orbitLens.composeFilm(w,h);
   const xy=radius*Math.cos(pitch);
   cam.position.set(xy*Math.cos(yaw),xy*Math.sin(yaw),.77+radius*Math.sin(pitch));
   cam.up.set(0,0,1);cam.lookAt(filmAim());if(bank)cam.rotateZ(bank);cam.updateMatrixWorld();
 }
 const observer=new ResizeObserver(()=>{if(active&&view)fit()});
 document.addEventListener('visibilitychange',()=>{
   if(active&&!document.hidden){last=performance.now();dirty=true;wakeScene()}
 });
 reduced.addEventListener('change',()=>{if(active){dirty=true;wakeScene()}});
 function restoreLights(){
   scene.environment=old.env;
   lamps.forEach((l,i)=>{const [p,c,b]=old.lights[i];l.position.copy(p);l.color.copy(c);l.intensity=b});
 }
 function finish(){
   if(!journey)return;
   const done=journey.resolve;journey=null;
   cut.stop();view.env.visible=true;floor.visible=false;dirty=true;
   done();
 }
 let inControls=false;
 let edit=Math.max(0,['M1','M2','M3'].indexOf(new URLSearchParams(location.search).get('cut')));
 function useLake(){
   inControls=false;
   driving.suspend();experience.set('',{});experience.settle();experience.tick(performance.now());
   mechanics.movie(0,0);floor.visible=false;
 }
 // The point shader measures azimuth from +Y, in the opposite direction
 // to this camera. Unwrap once, then integrate a single orbit across the cut.
 function arrive(pose,draw,done){
   if(stop||!active||journey||arrival||reduced.matches||points.size)return false;
   const delta=yaw-(Math.PI/2-pose.yaw);
   let sweep=Math.atan2(Math.sin(delta),Math.cos(delta));
   const speed=-pose.rate;
   // A fast throw near the far side should continue across the wrap.
   if(Math.abs(sweep)>2.25&&Math.abs(speed)>.65&&speed*sweep<0)sweep-=Math.sign(sweep)*2*Math.PI;
   const duration=clamp(.63+.115*Math.abs(sweep),.70,1.09);
   const carry=Math.sign(sweep)*clamp(Math.sign(sweep)*speed*duration,0,2.6*Math.abs(sweep));
   arrival={goalYaw:yaw,sweep,carry,duration,pitch:pose.pitch,zoom:pose.zoom,elapsed:0,draw,done};
   velocity=0;last=performance.now();dirty=true;wakeScene();
   return true;
 }
 function releaseArrival(){
   if(!arrival)return;
   const {done}=arrival;arrival=null;done();dirty=true;wakeScene();
 }
 function advanceArrival(ms){
   const a=arrival;
   const dt=Math.min(ms,72)*.001;
   a.elapsed+=dt;
   const t=reduced.matches?1:Math.min(1,a.elapsed/a.duration);
   const s=1-t,match=T.MathUtils.smootherstep(t,0,.34);
   // Quartic ease with a short acceleration and a long braking distance.
   // Both speed and acceleration are zero at rest. No overshoot or rebound.
   yaw=a.goalYaw-(a.sweep*(1+3*t)-a.carry*t)*s*s*s;
   // Resolve extreme user tilts sooner so the wheels clear the Dock during the reveal.
   const pitchEnd=.84-.30*T.MathUtils.smoothstep(Math.abs(a.pitch-homePitch),.15,1);
   pitch=homePitch+(a.pitch-homePitch)*(1-T.MathUtils.smootherstep(t,0,pitchEnd));
   const approach=clamp(1.58+1.6*(a.zoom-1),.65,2.25);
   radius=homeRadius-approach*(1-T.MathUtils.smootherstep(t,.1,1));
   compose();
   // Project into the final off-axis lens before revealing any solid pixels.
   // Recompute every frame in case the viewport changes during arrival.
   const m=cam.projectionMatrix.elements,blend=T.MathUtils.smootherstep(t,.34,.60);
   a.draw({dt,angle:Math.PI/2-yaw,pitch,match,radius,scale:m[5]/(2*radius),
     cx:(1-m[8])*.5,cy:(1+m[9])*.5,blend});
   if(t===1)releaseArrival();
   return blend>0;
 }
 function travel(out,endpoint,open){
   if(!active||!view||reduced.matches||journey||transit||travelPending)return Promise.resolve();
   releaseArrival();
   clearTimeout(timer);velocity=0;points.clear();
   // Leave from the visible lighting mix. Return to the selected time of day.
   transition=0;
   if(out){light=times.indexOf(phase);compose()}
   orbitLens.pause();cut??=passageStudy?passageStudy.studio():passage({T,renderer,scene,cam});
   cut.start(out,look,endpoint,edit);last=performance.now();
   return new Promise(resolve=>{journey={resolve,t:0,open,out,duration:cut.duration||2.2};tick(last)});
 }
 // GPU submission is asynchronous. Keep particle controls live until
 // the first frame has actually finished, without draining the GPU queue.
 let presenting=false;
 async function firstPaint(){
   const gl=renderer.getContext(),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(!sync)return;
   presenting=true;
   try{
     gl.flush();
     const start=performance.now();
     while(active&&!document.hidden&&performance.now()-start<3500){
       await new Promise(resolve=>setTimeout(resolve,16));
       if(gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED)break;
     }
   }finally{
     presenting=false;gl.deleteSync(sync);
     if(active)wakeScene();
   }
 }
 function tick(now){
   if(presenting)return;
   clearTimeout(timer);
   if(!view||!active||document.hidden)return;
   const dt=Math.min(90,Math.max(0,now-last));last=now;
   if(!reduced.matches)time+=dt*.001;
   orbitLens.advance(dt);
   if(points.size===0&&velocity){
     orbitLens.coast(dt);

     dirty=true;
   }
   if(transit)moveTrip(dt);company.advance(time);
   if(!transit&&!dirty&&!transition&&!journey&&!arrival&&reduced.matches)return;
   dirty=false;
   if(transition){
     const t=clamp((now-transition)/(stop===11?ventsLight.duration:990),0,1);if(stop===11)ventsLight.sample(t);
     light=T.MathUtils.lerp(from,times.indexOf(phase),t*t*(3-2*t));if(t>=1)transition=0;
   }
   if(arrival){
     // During the fast turn only points are visible. Skip the lake, air
     // and reflection passes until their first visible frame.
     if(!advanceArrival(dt)){wakeScene();return}
   }else if(journey){
     journey.t+=dt*.001;
     if(journey.t>journey.duration-1e-6)journey.t=journey.duration;
   }
   else compose();
   const motion=journey?cut.sample(journey.t):null;
   const twin=transit?.story&&passageStudy.prepare(transit.story);
   const gateEnergy=motion?.door?motion.energy:transit?.story?.pulse;
   const reducedGate=gateEnergy>.0001;
   const reflectionBuffer=reducedGate?passageStudy.gate(gateEnergy):target;
   try{
   for(let screen=twin||motion?.room?0:1;screen<=1;screen++){
    const studio=!!motion?.studio&&!!screen;
    if(twin)passageStudy.deck(screen);
    if(motion?.room){
      if(screen)cut.inside();else cut.outside()
    }
    directAction(studio,motion);
   view.env.visible=!studio;view.hide();
   if(motion||!transit)u.distanceM.value=motion?.d||0;
   // Both environments share the same material. Only lighting changes at the cut.
   if(studio){
     if(!inControls){
       inControls=true;floor.visible=old.floor;
       restoreLights();lighting.reset();mechanics.release();driving.resume();
       journey.open();
     }
     mechanics.tick(now);mechanics.dock(bodyZ());experience.tick(now);
     driving.tick(now,null,now);
     optics.update(cam,now,{factor:experience.lightGain()});
     lighting.sweep((getStyle().az||0)*Math.PI/180+(motion.light||0));
   }else{
     if(inControls&&!motion?.room)useLake();
     company.pose();shower.shelter();view.illuminate(look,light,(transit?.manual?transit.airAtStart:time)-gritPause,motion);u.grassWind.value=breezeAt(stop,u.seconds.value);company.shadow();localLight.update(false,1.-T.MathUtils.smoothstep(gateEnergy||0,.32,.78));
     lighting.sweep(0);

     // Mixed hour grades store the dusk fraction in z/.64. Fade from
     // running lights into dipped beams, without touching the studio state.
     const dip=T.MathUtils.smootherstep(period.z/.64+period.w,.025,.97);
     practicalHour(dip);
     optics.update(cam,now,{mode:dip>.00001?2:1,roadLamp:dip,turn:0,tail:true,
         fx:true,gain:.62+.24*period.w+(u.port.value.x===8?.09:0),fog:false,factor:1});
     if(!stop&&materials.Tail_Lamp)materials.Tail_Lamp.emissiveIntensity+=dip*(2.27+2.18*period.w);
   }
   if(screen)acoustics.update(studio);
   if(motion?.door)for(const wheel of axles)wheel.rotation.y=motion.spin;
   if(stop&&!studio&&materials.Tail_Lamp){
       const back=T.MathUtils.smoothstep(-Math.cos(yaw),-.04,.72);
       materials.Tail_Lamp.emissiveIntensity=(2.6+3.5*back+2.0*period.w)*(1.-(motion?.studio?1:0));
     }
     if(motion?.pulse&&materials.Tail_Lamp&&!motion.front)materials.Tail_Lamp.emissiveIntensity*=1+motion.pulse*16;
   if(!studio){
     const e=materials.Tail_Lamp?.emissiveIntensity||0;
     const guide=materials.Cover?.userData.guide?.value;
     u.roadLights.value.set(Math.min(1,(materials.Head_Lamp?.emissiveIntensity||0)/2.76),
        T.MathUtils.smoothstep(e,.03,.98)*(.70+.30*T.MathUtils.smoothstep(e,.98,7.8)),
        Math.max(0,guide?.x??((materials.Day_Running?.emissiveIntensity||0)/1.65)),
        bodyZ());
     mirror.copy(cam);mirror.position.z=-cam.position.z-.016;mirror.up.setFromMatrixColumn(cam.matrixWorld,1);mirror.up.z*=-1;
     const aim=motion?.aim||filmAim();
     if(aim)mirror.lookAt(aim.x,aim.y,-.016-aim.z);
     else mirror.lookAt(0,0,-.786);
     mirror.view.offsetX=-cam.view.offsetX;mirror.updateProjectionMatrix();
     view.plane.visible=view.vista.visible=false;u.mirrorLand.value=1;
     for(const shadow of shadows)shadow.visible=false;
     shower.pavement(reflectionBuffer);renderer.setRenderTarget(reflectionBuffer);
     try{optics.mirrorPass(true);renderer.render(scene,mirror)}
     finally{
       renderer.setRenderTarget(null);u.mirrorLand.value=0;
       optics.mirrorPass(false);view.plane.visible=view.vista.visible=true;
       shadows.forEach((s,i)=>s.visible=old.shadows[i]);
     }
     view.air();shower.air();
   }
   if(studio)driving.render(renderer,cam,controlPose(),null,now,now,()=>cut.render());
   else if(journey)cut.render();else renderer.render(scene,cam);
    shower.finish();
    if(!screen)passageStudy.store();
   }
   }finally{if(reducedGate)passageStudy.restore()}
   if(motion?.door)cut.expose();
   else if(transit?.story)passageStudy.expose(transit.story,twin);
   else expose();
   frames++;
   if(journey&&(journey.t>=journey.duration||reduced.matches))finish();
   if(orbitLens.running||(transit&&(!transit.manual||transit.snapping&&!travelPending))||arrival||transition||journey||(!points.size&&velocity))wakeScene();
   else if(!reduced.matches)timer=setTimeout(wakeScene,company.delay(now));
 }
 function home(){
   if(transit)return;releaseArrival();resetPose();dirty=true;wakeScene();
 }
 let entering=0;
 async function enter(key,returning=false){
   const id=++entering;
   await prepare();
   if(id!==entering||active)return;
   window.pharosPreview?.advance(97,'正在绘制冰湖…');
   old={lights:lamps.map(l=>[l.position.clone(),l.color.clone(),l.intensity]),
     shadows:shadows.map(s=>s.visible),env:scene.environment,pixelRatio:renderer.getPixelRatio(),floor:floor.visible};
   active=true;
   try{
     select(key,true);
     inControls=returning;
     if(!returning)useLake();
     last=performance.now();
     if(!returning)lighting.sweep(0);scene.add(view.env);
     target=createReflection(renderer,low);
     u.mirrorMap.value=target.texture;
     observer.observe(el);fit();if(!returning){
       tick(performance.now());
       if(window.pharosPreview&&!document.hidden)await firstPaint();
       primeRouteWhenIdle();
     }
   }catch(e){leave();throw e}
 }
 function leave(preserve=false){
   entering++;wakeScene();if(!active)return;
   orbitLens.pause();endTrip();releaseArrival();finish();directAction(true);shower.release();localLight.clear();acoustics.update(true);clearTimeout(timer);view.hide();active=false;points.clear();velocity=0;
   observer.disconnect();scene.remove(view.env);restoreLights();
   floor.visible=old.floor;lighting.reset();mechanics.release();if(!inControls)driving.resume();style(getStyle());
   inControls=false;
   u.mirrorMap.value=null;target.dispose();
   renderer.setPixelRatio(old.pixelRatio);resize(preserve);
 }
 const pinch=()=>{const [a,b]=points.values();return Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))};
 function zoom(r){orbitLens.zoom(r);dirty=true;wakeScene()}
 function takeOver(){
   if(!arrival)return;
   releaseArrival();if(!stop)pitch=clamp(pitch,.014,.36);compose();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!active||journey||transit)return;
   orbitLens.pause();takeOver();
   e.stopPropagation();canvas.setPointerCapture(e.pointerId);
   orbitLens.begin(e);points.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});velocity=0;
 });
 canvas.addEventListener('pointermove',e=>{
   const p=points.get(e.pointerId);if(!p)return;
   e.stopPropagation();
   const dist=points.size>1?pinch():0,dx=e.clientX-p.x,dy=e.clientY-p.y,ms=e.timeStamp-p.t;
   Object.assign(p,{x:e.clientX,y:e.clientY,t:e.timeStamp});
   if(dist){zoom(radius*dist/pinch());for(const touch of points.values())touch.v=touch.run=touch.length=0;velocity=0;return}
   const delta=-dx*4.1/Math.min(1500,Math.max(el.clientWidth,540));
   orbitLens.pan(delta,dy);
   velocity=orbitLens.flick(p,delta,ms,dx);
   dirty=true;wakeScene();
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{
   const p=points.get(e.pointerId);
   if(!p)return;
   velocity*=1-T.MathUtils.smootherstep(e.timeStamp-p.t,16,80);if(e.type!=='pointerup'||e.timeStamp-p.t>80||matchMedia('(prefers-reduced-motion:reduce)').matches)velocity=0;
   points.delete(e.pointerId);e.stopPropagation();wakeScene();
 });
 canvas.addEventListener('wheel',e=>{
   if(!active||journey||transit)return;
   orbitLens.pause();takeOver();
   velocity=0;e.preventDefault();e.stopPropagation();zoom(radius*Math.exp(clamp(e.deltaY,-180,180)*.00165));
 },{passive:false});
 canvas.addEventListener('dblclick',()=>{if(active)home()});
 return {stops,get stop(){return stop},visit,scrub,warmTrip:passageStudy?.prime,warmStop:passageStudy?.warmStop,orbitAt:orbitLens.seek,enter,leave,home,tick,arrive,invalidate,look:setLook,travel,controlCamera,prime,prepare,phase:select,get active(){return active},get inControls(){return inControls},
   get edit(){return edit},cut:choosePassage,
   info:()=>({orbit:orbitLens.info(),stop,travelPending,position:transit?.position??stop,acoustics:acoustics.info(),action:actionState,progress:transit?.t??null,yaw,pitch,radius,phase,auto,look,frames,buffer:pixels.toArray(),active,paint:'#'+paint.color.getHexString(),
     fov:cam.fov,offsetY:cam.view?cam.view.offsetY/cam.view.fullHeight:0,projection:cam.projectionMatrix.toArray(),
     arrival:arrival?arrival.elapsed/arrival.duration:null})};
}
