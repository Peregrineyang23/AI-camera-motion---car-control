import*as r from"./vendor.mjs?v=trailsB50cc88";import{createReflection as vs,fitReflection as Cn}from"./reflection.mjs?v=trailsB50cc88";import{yaw0 as Ya,R as gs,D as bs}from"./lagoon.mjs?v=trailsB50cc88";export{xs as createTerrain};import{createTerrain as xs,createWeather as Ls}from"./borealis.mjs?v=trailsB50cc88";import{passage as ys}from"./passage.mjs?v=trailsB50cc88";const jt=r.MathUtils.clamp,aa=.078,_o=12.4,Zo=["dawn","noon","dusk","night"];function An(){const Io=new Date().getHours();return Io<5||Io>=21?"night":Io<9?"dawn":Io<17?"noon":"dusk"}const ws=[typeof GLACIER_URL>"u"?"./glacier.webp?v=ice1":GLACIER_URL,typeof BASALT_URL>"u"?"./basalt.webp?v=ice1":BASALT_URL];export function createLake({lower:Io,terrain:Za,wakeScene:Qt,renderer:Me,scene:eo,model:Xo,materials:mo,el:co,paint:Fn,floor:yo,driving:jo,mechanics:na,experience:Ho,optics:ua,lighting:lo,style:Vn,getStyle:Ma,resize:Tn,controlCamera:Pn,controlPose:Dn,bodyZ:Xa}){const Wo=Me.domElement,Le=new r.PerspectiveCamera(27,1,.065,1280),Co=Le.clone(),Uo=new r.Vector4,Rn=new r.Vector3,Gt=new r.Vector2,_=Object.assign(Za?.u||{},{rightDir:{value:gs},farDir:{value:bs},period:{value:Uo},sun:{value:Rn},pixels:{value:Gt},distanceM:{value:0},bake:{value:0},mirrorMap:{value:null},glacier:{value:null},basalt:{value:null}}),_e=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4,ka=eo.children.filter(e=>e.isMesh&&e!==yo&&e.geometry.type==="PlaneGeometry"),za=eo.children.filter(e=>e.isLight);let ut,Ko,st=!1,Ht=!0,bo,Bo,Ao=0,Ha=0,Sa=!0,wo=An(),gt=aa,$e=Ya,ot=_o,Et=0,Fo=0,Wt=null,No=0,Ka=0,so=0,Eo=13,$o=0,Mo,Ze=null;const Yt=new Map,pt=matchMedia("(prefers-reduced-motion:reduce)"),Ye=[{id:"glacier",name:"Jökulsárlón",zh:"杰古沙龙冰湖",anchor:.94,width:1.29,horizon:.603,span:.475,shore:.86,wet:1,pick:0,views:[[.94,.078,12.4]],lat:64.05291,lon:-16.17802,label:"Jökulsárlón glacier lagoon viewpoint",source:"https://mapcarta.com/N2078167018",coords:"64.05291° N  16.17802° W",earth:"https://earth.google.com/web/search/64.05291%2C%20-16.17802",light:0,grade:0,orbit:null,aim:[0,0,.77],xy:[226.59,145.64],graph:"M0 42 L0 5.0 L1 6.7 L2 10.7 L3 7.3 L4 7.3 L5 12.5 L6 14.8 L7 15.9 L8 16.5 L9 17.6 L10 18.8 L11 21.1 L12 27.4 L13 27.4 L14 26.8 L15 26.8 L16 26.8 L17 26.8 L18 26.8 L19 26.8 L20 26.8 L21 27.4 L22 28.0 L23 28.0 L24 28.0 L25 28.0 L26 28.5 L27 28.5 L28 28.5 L29 29.1 L30 29.7 L31 29.7 L32 30.2 L33 30.2 L34 30.8 L35 31.4 L36 32.0 L37 33.1 L38 35.4 L39 35.4 L40 35.4 L41 35.4 L42 35.4 L43 36.0 L44 36.0 L45 36.6 L46 38.9 L47 40.0 L48 40.0 L49 39.4 L50 39.4 L51 38.9 L52 37.1 L53 34.3 L54 33.1 L55 34.8 L56 37.7 L57 37.7 L58 37.1 L59 37.1 L60 37.7 L61 35.4 L62 34.3 L63 36.0 L64 32.0 L65 25.7 L66 23.9 L67 21.1 L68 15.9 L69 13.0 L70 9.0 L71 7.3 L72 7.9 L73 8.4 L74 11.9 L75 10.7 L76 10.7 L77 13.6 L78 17.0 L79 19.3 L80 22.2 L81 22.2 L82 19.9 L83 19.3 L84 21.1 L85 24.5 L86 23.9 L87 21.6 L88 21.1 L89 19.9 L90 21.6 L91 19.9 L92 21.6 L93 21.6 L94 17.6 L95 12.5 L96 10.7 L97 11.9 L98 10.2 L99 5.6 L100 5.0 L100 42Z",effect:0,thumb:"./iceland/glacier-shot.webp?v=70bbf119101d",pano:null,url:null,reverse:null},{id:"town",anchor:3.529,width:1.73,horizon:.529,span:.349,shore:.66,wet:.367,sun:.27,pick:1,views:[[2.16,.075,16],[3.529,.051,11.28],[1.93,.036,11.8]],lat:63.417046,lon:-18.999335,label:"Vík í Mýrdal panorama facing Reynisfjall",source:"https://commons.wikimedia.org/wiki/File:V%C3%ADk_%C3%AD_M%C3%BDrdal_panorama.JPG",name:"Vík í Mýrdal",zh:"维克小镇",credit:"Óðinn",license:"CC BY-SA 2.5 Canada",licenseUrl:"https://creativecommons.org/licenses/by-sa/2.5/ca/",imageUrl:"https://commons.wikimedia.org/wiki/File:V%C3%ADk_%C3%AD_M%C3%BDrdal_panorama.JPG",coords:"63.417046° N  18.999335° W",earth:"https://earth.google.com/web/search/63.417046%2C%20-18.999335",light:0,grade:.111,orbit:{hero:[1,3.529,.051,11.28,.344,.592,.111],gate:1.012,path:[[0,11.28,2.9220847551671985,.344,.592,0],[41,8.4,3,.43,.578,-2.6],[96,5.9,7,.54,.501,1.7],[145,13.8,14,.544,.57,2.4],[211,25,9.7,.38,.638,-3.7],[276,10.2,4.4,.454,.6,1.1],[317,7.25,1.4,.458,.556,2.1]],dolly:[[0,11.28],[84,6.61],[207,20.4],[309,9.02],[360,11.28]],fade:.26},aim:[0,0,.77],register:[-6e-4,.207,1.0008,.62487],xy:[160.52,180.87],graph:"M0 42 L0 8.2 L1 6.5 L2 6.7 L3 5.2 L4 5.0 L5 5.7 L6 6.5 L7 8.2 L8 8.5 L9 9.0 L10 10.5 L11 9.5 L12 5.7 L13 5.0 L14 5.5 L15 8.5 L16 10.5 L17 13.2 L18 14.7 L19 21.1 L20 24.4 L21 32.6 L22 33.0 L23 38.0 L24 37.5 L25 37.5 L26 39.8 L27 39.8 L28 39.8 L29 39.8 L30 39.8 L31 39.8 L32 40.0 L33 40.0 L34 39.8 L35 39.8 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 40.0 L56 40.0 L57 40.0 L58 40.0 L59 39.8 L60 40.0 L61 40.0 L62 35.0 L63 29.8 L64 26.8 L65 24.4 L66 20.9 L67 20.1 L68 18.9 L69 16.7 L70 15.7 L71 14.9 L72 14.4 L73 14.9 L74 15.2 L75 15.2 L76 14.2 L77 13.7 L78 13.2 L79 13.2 L80 13.4 L81 13.9 L82 14.7 L83 15.7 L84 15.9 L85 14.9 L86 12.7 L87 12.9 L88 19.6 L89 19.9 L90 29.1 L91 27.3 L92 26.6 L93 26.6 L94 24.9 L95 19.4 L96 14.2 L97 10.5 L98 10.7 L99 11.0 L100 8.2 L100 42Z",effect:7,thumb:"./iceland/town-shot.webp?v=50bda76cf358",pano:"./iceland/town-hero.webp?v=a73aa48cb51e",url:"./iceland/town-ring.webp?v=2edcab35b866",reverse:"./iceland/town-sky.webp?v=2fc49d23153f"},{id:"reynis",name:"Reynisfjara",zh:"雷尼斯黑沙滩",anchor:4.86,width:1.135,horizon:.617,span:.395,shore:.715,wet:.7,sun:.12,pick:1,views:[[1.13,.066,12.6],[4.86,.034,14.11],[1.064,.113,16.9]],lat:63.40292,lon:-19.04345056,label:"Reynisfjara black sand beach",source:"https://www.south.is/en/place/reynisfjara-reynisfjall-og-reynisdrangar",coords:"63.40292° N  19.04345056° W",earth:"https://earth.google.com/web/search/63.40292%2C%20-19.04345056",light:1,grade:-.063,orbit:{hero:[1,4.86,.034,14.11,.58,.544,-.063],gate:1.024,path:[[0,14.11,1.948056503444799,.58,.544,0],[46,7.2,2.4,.59,.51,-2.1],[79,6.1,.65,.53,.51,-1.3],[134,16.6,9.3,.39,.583,2.1],[211,25,9.7,.546,.608,.3],[269,11.5,7,.56,.62,2.8],[299,9.54,5.6,.448,.569,.73],[324,10.57,10.86,.491,.615,-.44]],dolly:[[0,14.11],[79,6.83],[206,21.3],[294,9.92],[360,14.11]],fade:.26},aim:[0,0,.77],register:[-2e-4,.2077,1.0002,.62697],xy:[159.48,181.66],graph:"M0 42 L0 21.6 L1 19.4 L2 17.6 L3 16.7 L4 15.3 L5 14.1 L6 12.0 L7 9.0 L8 6.8 L9 5.0 L10 5.0 L11 5.0 L12 5.0 L13 5.0 L14 5.0 L15 5.0 L16 5.0 L17 5.0 L18 5.0 L19 5.0 L20 5.0 L21 5.0 L22 5.0 L23 5.0 L24 5.0 L25 5.0 L26 5.0 L27 10.5 L28 17.4 L29 26.3 L30 34.8 L31 38.6 L32 40.0 L33 40.0 L34 40.0 L35 40.0 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 40.0 L56 40.0 L57 40.0 L58 40.0 L59 40.0 L60 40.0 L61 40.0 L62 40.0 L63 40.0 L64 40.0 L65 40.0 L66 40.0 L67 40.0 L68 40.0 L69 40.0 L70 40.0 L71 40.0 L72 40.0 L73 39.0 L74 37.8 L75 37.8 L76 37.8 L77 38.1 L78 39.6 L79 39.9 L80 39.9 L81 38.5 L82 38.1 L83 38.1 L84 38.2 L85 37.3 L86 37.0 L87 37.1 L88 37.1 L89 36.6 L90 36.8 L91 36.3 L92 35.9 L93 35.3 L94 34.9 L95 34.2 L96 33.7 L97 33.5 L98 29.6 L99 25.0 L100 21.6 L100 42Z",effect:1,thumb:"./iceland/reynis-shot.webp?v=60e190ea28b7",pano:"./iceland/reynis-hero.webp?v=ff872b4feab0",url:"./iceland/reynis-ring.webp?v=6b45687bc3f9",reverse:"./iceland/reynis-sky.webp?v=da0578117664"},{id:"skogar",name:"Skógafoss",zh:"斯科加瀑布",anchor:3.615,width:1.12,horizon:.593,span:.354,shore:.754,wet:.464,sun:.46,pick:1,views:[[2.159,.076,16.8],[3.615,.049,10.79],[2.343,.025,9.75]],lat:63.5321,lon:-19.51129,label:"Skógafoss waterfall on the Skógá River",source:"https://mapcarta.com/17599444",coords:"63.5321° N  19.51129° W",earth:"https://earth.google.com/web/search/63.5321%2C%20-19.51129",light:1,grade:.046,orbit:{hero:[1,3.615,.049,10.79,.338,.576,.046],gate:1.047,path:[[0,10.79,2.807493196141034,.338,.576,0],[35,6.45,3.55,.43,.539,-1.9],[85,8.12,1.2,.487,.534,-.84],[145,20.2,10.8,.593,.623,3.35],[202,9.65,8,.5,.515,.3],[266,6.6,3.5,.5,.52,-1.7],[319,19.2,7.1,.42,.663,1.4]],dolly:[[0,10.79],[59,6.74],[157,17.62],[256,7.56],[326,12.98],[360,10.79]],fade:.26},aim:[0,0,.77],register:[0,.18965,1,.62397],xy:[148.53,174.5],graph:"M0 42 L0 16.2 L1 16.8 L2 17.8 L3 19.0 L4 19.8 L5 21.0 L6 21.5 L7 22.0 L8 22.8 L9 23.3 L10 24.0 L11 24.7 L12 26.0 L13 26.2 L14 25.7 L15 25.7 L16 26.3 L17 25.2 L18 23.0 L19 22.5 L20 22.2 L21 21.7 L22 21.0 L23 20.5 L24 20.2 L25 20.0 L26 19.8 L27 20.5 L28 21.8 L29 23.2 L30 27.2 L31 30.8 L32 34.5 L33 38.3 L34 38.8 L35 40.0 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 40.0 L56 40.0 L57 40.0 L58 40.0 L59 38.8 L60 37.5 L61 37.3 L62 37.5 L63 36.7 L64 33.3 L65 30.0 L66 26.0 L67 22.8 L68 20.2 L69 17.3 L70 13.0 L71 10.2 L72 8.8 L73 5.2 L74 5.0 L75 6.3 L76 9.0 L77 12.3 L78 14.2 L79 16.2 L80 20.7 L81 23.5 L82 24.5 L83 22.2 L84 20.5 L85 19.0 L86 18.5 L87 17.8 L88 16.8 L89 16.2 L90 15.3 L91 15.0 L92 14.7 L93 14.3 L94 14.3 L95 14.5 L96 14.7 L97 14.8 L98 15.3 L99 15.7 L100 16.2 L100 42Z",effect:2,thumb:"./iceland/skogar-shot.webp?v=35d2c3c41178",pano:"./iceland/skogar-hero.webp?v=386448dde94f",url:"./iceland/skogar-ring.webp?v=bcd11a46e92f",reverse:"./iceland/skogar-sky.webp?v=7467c8d46a28"},{id:"desert",anchor:2.731,width:1.18,horizon:.6,span:.49,shore:.767,wet:.12,sun:-.05,pick:1,views:[[.9,.055,13.8],[2.731,.284,111],[1.21,.039,15.2]],lat:63.799177,lon:-18.954815,label:"Mælifell black sand plain, camera position",source:"https://commons.wikimedia.org/wiki/File:20150901_ens.ch_5DM3_maelifell_147.jpg",name:"Mælifell",zh:"梅利费尔山黑沙原",credit:"Peter Ens (PeterRYV) · Mælifell",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",imageUrl:"https://commons.wikimedia.org/wiki/File:20150901_ens.ch_5DM3_maelifell_147.jpg",coords:"63.799177° N  18.954815° W",earth:"https://earth.google.com/web/search/63.799177%2C%20-18.954815",light:1,grade:.038,orbit:{hero:[1,2.731,.284,111,.67,.834,.038],gate:.944,path:[[0,111,16.27200138171538,.67,.834,0],[44,49,23,.592,.682,4.4],[93,11.9,11,.415,.561,1.3],[137,6.74,2.1,.5,.506,-3.2],[189,8.62,4.3,.57,.563,-1.6],[226,23,10,.579,.588,1.2],[281,12.4,2.1,.394,.605,3.5],[317,35,8.6,.53,.658,1.6]],dolly:[[0,111],[176,7.42],[360,111]],fade:.19},aim:[0,0,.77],pathNodes:[[-161,-86,21,0,-75,50],[-86,-39.79,-4,0,14.28,-9.52],[-39.79,-20.68,.76,0,-6.6000000000000005,4.4],[-20.68,-11.38,-1.44,0,2.938110122625631,-1.7381101226256312],[-11.38,-3.85,-.24,.5359172878095696,.03816542438086068,-.2040827121904304],[-3.85,0,.13,0,-.21153880439021677,.08153880439021677],[0,4.33,0,-.2007109031143796,-.039306247331997946,-.07998284955362239],[4.33,10.15,-.32,-.6979590596481278,-1.617708415639182,.4656674752873098],[10.15,19.82,-2.17,-4.214215018414831,-2.9377006588768833,.4519156772917148],[19.82,26.86,-8.87,-6.358473619671758,-6.023220608474464,3.2516942281462233],[26.86,43.18,-18,-20.05188362551287,.7733481215254798,.2285355039873913],[43.18,58,-37.05,-16.18175174637292,-2.0532479517699453,3.0349996981428653],[58,74,-52.25,-12.07368265099511,-3.0263061955943122,5.549988846589425],[74,104,-61.8,-2.7681159420289854,1.0362318840579707,.23188405797101463],[104,127,-63.3,0,23.0835700714738,-11.783570071473804],[127,178,-52,23.984257667601554,21.031484664796892,-22.015742332398446]],register:[-3e-4,.17745,.9996,.62547],xy:[161.56,159.7],graph:"M0 42 L0 28.6 L1 29.5 L2 30.3 L3 28.8 L4 31.2 L5 31.6 L6 34.0 L7 35.5 L8 35.7 L9 35.9 L10 35.7 L11 35.7 L12 35.9 L13 36.8 L14 35.7 L15 35.9 L16 37.9 L17 35.5 L18 31.8 L19 26.5 L20 19.8 L21 14.4 L22 9.3 L23 5.4 L24 5.0 L25 5.0 L26 6.1 L27 10.4 L28 16.0 L29 21.3 L30 27.3 L31 32.1 L32 36.1 L33 37.2 L34 38.9 L35 39.4 L36 36.1 L37 35.3 L38 34.4 L39 33.1 L40 33.6 L41 34.2 L42 34.6 L43 35.5 L44 35.3 L45 34.2 L46 34.0 L47 33.3 L48 32.7 L49 31.4 L50 30.6 L51 30.8 L52 31.4 L53 32.7 L54 32.7 L55 32.7 L56 32.5 L57 32.3 L58 32.1 L59 31.0 L60 30.6 L61 32.5 L62 32.7 L63 32.9 L64 33.1 L65 33.3 L66 33.6 L67 34.0 L68 33.3 L69 33.8 L70 36.1 L71 37.2 L72 36.6 L73 35.1 L74 34.6 L75 34.6 L76 36.1 L77 37.6 L78 37.2 L79 37.4 L80 37.4 L81 37.2 L82 35.5 L83 33.8 L84 33.8 L85 34.4 L86 32.3 L87 30.3 L88 29.5 L89 28.2 L90 26.9 L91 26.7 L92 26.0 L93 25.6 L94 24.8 L95 24.8 L96 25.4 L97 26.7 L98 27.5 L99 27.8 L100 28.6 L100 42Z",effect:10,thumb:"./iceland/desert-shot.webp?v=5ab1325b71ba",pano:"./iceland/desert-hero.webp?v=edb1184231d8",url:"./iceland/desert-ring.webp?v=4d032247fef5",reverse:"./iceland/desert-sky.webp?v=d73843a4a6d2"},{id:"land",name:"Landmannalaugar",zh:"兰德曼纳劳卡",anchor:3.47,width:.99,horizon:.621,span:.365,shore:.774,wet:.08,sun:.37,pick:2,views:[[2.981,.083,17.3],[2.853,.145,8.9],[3.47,-.013,8.39]],lat:63.99057,lon:-19.06134,label:"Landmannalaugar mountain hut",source:"https://mapcarta.com/W380414047",coords:"63.99057° N  19.06134° W",earth:"https://earth.google.com/web/search/63.99057%2C%20-19.06134",light:0,grade:.316,orbit:{hero:[2,3.47,-.013,8.39,.361,.496,.316],gate:1.035,path:[[0,8.39,-.7448451336700701,.361,.496,0],[42,6.21,2.9,.495,.508,-1.7],[99,8.33,1,.51,.551,1.1],[156,26.9,9.5,.593,.655,3.7],[212,17.7,8.2,.474,.63,.9],[258,7.66,6.9,.407,.546,-1.5],[316,16.4,3.1,.46,.587,2.45]],dolly:[[0,8.39],[52,6.55],[168,21.5],[254,9.86],[307,12.7],[360,8.39]],fade:.26},aim:[0,0,.77],register:[0,.20825,.9996,.62297],xy:[159.06,149.09],graph:"M0 42 L0 12.6 L1 13.6 L2 15.6 L3 18.1 L4 23.9 L5 28.7 L6 28.2 L7 28.4 L8 30.4 L9 32.7 L10 36.2 L11 39.5 L12 38.7 L13 36.2 L14 36.5 L15 35.7 L16 33.5 L17 29.9 L18 25.9 L19 21.9 L20 17.6 L21 16.1 L22 16.1 L23 14.1 L24 13.8 L25 14.6 L26 17.6 L27 20.9 L28 21.9 L29 20.4 L30 19.9 L31 19.9 L32 21.6 L33 25.1 L34 26.9 L35 28.9 L36 29.2 L37 26.2 L38 26.2 L39 28.4 L40 30.7 L41 26.2 L42 24.9 L43 26.7 L44 24.4 L45 22.9 L46 22.9 L47 23.4 L48 21.1 L49 15.8 L50 11.8 L51 11.3 L52 10.5 L53 6.3 L54 5.8 L55 7.3 L56 11.0 L57 13.6 L58 16.1 L59 15.8 L60 15.3 L61 15.1 L62 15.1 L63 15.1 L64 15.1 L65 15.1 L66 15.3 L67 15.8 L68 16.1 L69 16.6 L70 16.6 L71 16.3 L72 15.8 L73 16.1 L74 16.3 L75 16.8 L76 17.1 L77 17.3 L78 18.1 L79 19.4 L80 20.4 L81 20.6 L82 17.3 L83 14.8 L84 14.3 L85 12.8 L86 10.5 L87 8.5 L88 7.0 L89 5.3 L90 5.0 L91 7.0 L92 9.3 L93 10.8 L94 11.0 L95 10.0 L96 10.3 L97 13.1 L98 12.3 L99 12.1 L100 12.6 L100 42Z",effect:3,thumb:"./iceland/land-shot.webp?v=5a9ad8b0b930",pano:"./iceland/land-hero.webp?v=c103afce98c6",url:"./iceland/land-ring.webp?v=333781b03a26",reverse:"./iceland/land-sky.webp?v=47dcd509b933"},{id:"thing",name:"Þingvellir",zh:"辛格韦德利裂谷",anchor:1.474,width:1.085,horizon:.532,span:.4,shore:.826,wet:.12,sun:-.11,pick:2,views:[[3.922,.048,13.8],[3.903,.126,9.8],[1.474,.028,12.39]],lat:64.25854,lon:-21.12471,label:"Almannagjá rift cliff at Þingvellir",source:"https://mapcarta.com/N1817696543",coords:"64.25854° N  21.12471° W",earth:"https://earth.google.com/web/search/64.25854%2C%20-21.12471",light:2,grade:.011,orbit:{hero:[2,1.474,.028,12.39,.675,.643,.011],gate:.982,path:[[0,12.39,1.604281826366305,.675,.643,0],[43,8.02,3.3,.553,.53,2.5],[82,6.05,2.6,.511,.55,1.6],[133,14,7.5,.406,.61,-2.1],[197,19.3,12,.365,.64,-2.4],[254,9.1,4.7,.476,.565,.3],[308,24,7.6,.605,.627,1.95]],dolly:[[0,12.39],[79,6.69],[186,18.35],[261,10.36],[317,15.88],[360,12.39]],fade:.26},aim:[0,0,.77],register:[0,.19115,1,.62237],xy:[110.74,134.24],graph:"M0 42 L0 13.8 L1 17.9 L2 23.5 L3 23.5 L4 21.5 L5 16.8 L6 16.3 L7 15.8 L8 15.8 L9 16.3 L10 18.9 L11 21.0 L12 24.0 L13 28.2 L14 30.7 L15 29.7 L16 28.7 L17 28.2 L18 28.2 L19 27.6 L20 23.5 L21 19.9 L22 19.4 L23 19.9 L24 23.0 L25 24.0 L26 22.5 L27 25.1 L28 26.6 L29 28.2 L30 30.2 L31 29.7 L32 31.8 L33 33.8 L34 34.9 L35 35.4 L36 35.4 L37 34.9 L38 35.4 L39 33.3 L40 33.3 L41 32.8 L42 33.3 L43 34.9 L44 35.9 L45 38.5 L46 36.9 L47 35.9 L48 36.9 L49 36.4 L50 35.4 L51 35.9 L52 34.3 L53 34.3 L54 35.9 L55 32.8 L56 30.7 L57 30.2 L58 31.8 L59 28.2 L60 24.0 L61 22.5 L62 22.5 L63 22.0 L64 22.0 L65 22.0 L66 22.0 L67 22.0 L68 22.0 L69 22.0 L70 22.0 L71 22.0 L72 22.0 L73 22.0 L74 21.5 L75 21.5 L76 21.5 L77 21.5 L78 22.0 L79 22.5 L80 23.0 L81 22.0 L82 21.5 L83 18.9 L84 18.4 L85 18.4 L86 19.4 L87 14.8 L88 9.6 L89 9.1 L90 12.7 L91 17.9 L92 17.9 L93 18.4 L94 14.3 L95 9.6 L96 5.0 L97 5.5 L98 8.6 L99 10.7 L100 13.8 L100 42Z",effect:4,thumb:"./iceland/thing-shot.webp?v=93da8732d508",pano:"./iceland/thing-hero.webp?v=5fcda4d2f8a3",url:"./iceland/thing-ring.webp?v=8fa5f735ee5a",reverse:"./iceland/thing-sky.webp?v=d6b94e13c8b3"},{id:"city",anchor:.046,width:1.44,horizon:.17,span:.792,shore:.39,wet:.791,sun:.25,pick:1,views:[[5.59,.097,14.1],[.046,.004,10.45],[5.52,.061,12.7]],lat:64.141853,lon:-21.927099,label:"Reykjavík from Hallgrímskirkja tower",source:"https://commons.wikimedia.org/wiki/File:Iceland_-_Reykjavik_042_-_panorama_from_Hallgrimskirkja_cathedral_%286571025007%29.jpg",name:"Reykjavík",zh:"雷克雅未克",credit:"McKay Savage",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0/",imageUrl:"https://commons.wikimedia.org/wiki/File:Iceland_-_Reykjavik_042_-_panorama_from_Hallgrimskirkja_cathedral_%286571025007%29.jpg",coords:"64.141853° N  21.927099° W",earth:"https://earth.google.com/web/search/64.141853%2C%20-21.927099",light:2,grade:.103,orbit:{hero:[1,.046,.004,10.45,.54,.532,.103],gate:.95,path:[[0,10.45,.22918311805232927,.54,.532,0],[42,11.2,3.1,.517,.554,.64],[85,14.9,5.45,.439,.632,-.72],[126,14.4,7.9,.49,.61,-.9],[160,18.3,8.2,.403,.582,-.75],[207,9.02,6.4,.423,.53,.45],[249,5.31,2.55,.49,.482,.88],[278,5.18,3.6,.499,.52,.28],[318,9.2,4.96,.568,.544,.45]],dolly:[[0,10.45],[118,18.5],[265,5.21],[360,10.45]],fade:.26},aim:[0,0,.77],register:[-3e-4,.20175,1.0002,.62887],xy:[91.95,140.71],graph:"M0 42 L0 27.0 L1 28.0 L2 29.0 L3 33.0 L4 35.0 L5 32.0 L6 23.0 L7 19.0 L8 16.0 L9 10.0 L10 5.0 L11 6.0 L12 10.0 L13 11.0 L14 12.0 L15 13.0 L16 20.0 L17 24.0 L18 25.0 L19 33.0 L20 35.0 L21 35.0 L22 29.0 L23 29.0 L24 29.0 L25 33.0 L26 34.0 L27 29.0 L28 27.0 L29 28.0 L30 31.0 L31 34.0 L32 33.0 L33 26.0 L34 25.0 L35 25.0 L36 25.0 L37 25.0 L38 25.0 L39 25.0 L40 26.0 L41 28.0 L42 27.0 L43 28.0 L44 26.0 L45 26.0 L46 27.0 L47 28.0 L48 29.0 L49 31.0 L50 32.0 L51 34.0 L52 33.0 L53 34.0 L54 34.0 L55 33.0 L56 36.0 L57 35.0 L58 35.0 L59 36.0 L60 40.0 L61 40.0 L62 40.0 L63 40.0 L64 40.0 L65 40.0 L66 40.0 L67 40.0 L68 40.0 L69 40.0 L70 40.0 L71 40.0 L72 40.0 L73 40.0 L74 40.0 L75 40.0 L76 40.0 L77 40.0 L78 40.0 L79 40.0 L80 40.0 L81 40.0 L82 40.0 L83 40.0 L84 40.0 L85 40.0 L86 40.0 L87 40.0 L88 40.0 L89 40.0 L90 40.0 L91 40.0 L92 40.0 L93 40.0 L94 40.0 L95 40.0 L96 40.0 L97 36.0 L98 30.0 L99 26.0 L100 27.0 L100 42Z",effect:8,thumb:"./iceland/city-shot.webp?v=837eb9cd100e",pano:"./iceland/city-hero.webp?v=b59deda5a384",url:"./iceland/city-ring.webp?v=169f46498a7c",reverse:"./iceland/city-sky.webp?v=784a41a4747d"},{id:"arnar",name:"Arnarstapi",zh:"阿尔纳斯塔皮海拱",anchor:5.729,width:1.1,horizon:.528,span:.377,shore:.852,wet:.45,sun:-.24,pick:1,views:[[4.938,.091,16.3],[5.729,.305,73],[5.073,.024,9.8]],lat:64.765491,lon:-23.621123,label:"Gatklettur sea arch at Arnarstapi",source:"https://showcaves.com/english/is/karst/Gatklettur.html",coords:"64.765491° N  23.621123° W",earth:"https://earth.google.com/web/search/64.765491%2C%20-23.621123",light:1,grade:-.052,orbit:{hero:[1,5.729,.305,73,.211,.619,-.052],gate:1.02,path:[[0,73,17.47521275149011,.211,.619,0],[52,19,10,.405,.607,-3.25],[92,7.22,3.3,.45,.551,.52],[140,6.5,1.62,.505,.523,2.25],[190,17.4,7.9,.636,.628,1.4],[237,24.1,11.8,.52,.596,-.6],[271,10.9,2.6,.416,.602,-2.5],[322,29,7.3,.334,.6,-1.58]],dolly:[[0,73],[168,7.07],[360,73]],fade:.19},aim:[0,0,.77],pathNodes:[[-143,-87,-22,0,45.75771764145703,-26.757717641457027],[-87,-54.31,-3,6.562682326799459,-5.182770958304541,3.280088631505082],[-54.31,-29.48,1.66,4.585769303941286,10.358461392117428,-8.434230696058712],[-29.48,-20.27,8.17,0,-2.267795800085151,.8277958000851515],[-20.27,-11.55,6.73,-1.943020697422092,-2.855198838373116,1.4182195357952085],[-11.55,-3.36,3.35,-3.1921837717832937,-2.628715877763929,2.6108996495472234],[-3.36,0,.14,-.25309398099260827,.0861879619852165,.026906019007391757],[0,3.39,0,0,1.6148439953574107,-.8748439953574109],[3.39,10.41,.74,1.2531549122687242,-.9483624646498625,.7552075523811383],[10.41,17.79,1.8,1.7052348267848456,3.579943210080408,-1.655178036865253],[17.79,24.5,5.43,3.5455595779007916,.7260024735631889,-.4415620514639804],[24.5,34.77,9.26,5.621529190227094,1.302528704097519,-1.5240578943246108],[34.77,55,14.66,7.198517359252091,-5.985852540997891,4.227335181745802],[55,93,20.1,14.855910887531445,41.5648559890864,-29.220766876617837],[93,161,47.3,18.473313474680225,-2.746626949360433,-4.326686525319786]],register:[-6e-4,.1671,1,.62407],xy:[52.28,106.15],graph:"M0 42 L0 27.7 L1 27.5 L2 27.5 L3 27.7 L4 27.7 L5 28.2 L6 28.6 L7 29.1 L8 29.5 L9 30.9 L10 32.0 L11 32.7 L12 33.0 L13 33.4 L14 34.1 L15 35.0 L16 34.8 L17 35.7 L18 36.1 L19 36.8 L20 39.3 L21 40.0 L22 40.0 L23 40.0 L24 40.0 L25 40.0 L26 40.0 L27 40.0 L28 40.0 L29 40.0 L30 40.0 L31 40.0 L32 40.0 L33 40.0 L34 40.0 L35 40.0 L36 40.0 L37 40.0 L38 40.0 L39 40.0 L40 40.0 L41 40.0 L42 40.0 L43 40.0 L44 40.0 L45 40.0 L46 40.0 L47 40.0 L48 40.0 L49 40.0 L50 40.0 L51 40.0 L52 40.0 L53 40.0 L54 40.0 L55 39.3 L56 39.1 L57 38.6 L58 37.5 L59 36.1 L60 35.7 L61 34.1 L62 33.4 L63 32.7 L64 32.3 L65 30.0 L66 28.2 L67 26.8 L68 26.8 L69 26.6 L70 26.6 L71 26.6 L72 26.8 L73 26.8 L74 26.8 L75 26.8 L76 26.6 L77 26.4 L78 23.2 L79 17.7 L80 11.6 L81 7.0 L82 5.0 L83 7.3 L84 13.2 L85 20.0 L86 22.7 L87 24.1 L88 22.3 L89 21.4 L90 21.4 L91 22.3 L92 23.6 L93 24.8 L94 25.0 L95 25.7 L96 27.0 L97 27.5 L98 27.0 L99 27.3 L100 27.7 L100 42Z",effect:5,thumb:"./iceland/arnar-shot.webp?v=50cdf85e4951",pano:"./iceland/arnar-hero.webp?v=de16a6c927d1",url:"./iceland/arnar-ring.webp?v=2466cd2ff241",reverse:"./iceland/arnar-sky.webp?v=abff58f18a92"},{id:"kirk",name:"Kirkjufell",zh:"教会山",anchor:1.093,width:1.15,horizon:.632,span:.402,shore:.856,wet:.06,sun:.42,pick:0,views:[[1.093,.044,9.88],[6.162,.064,16.2],[6.088,.045,12.2]],lat:64.93995,lon:-23.30748,label:"Kirkjufell summit near Grundarfjörður",source:"https://mapcarta.com/19176512",coords:"64.93995° N  23.30748° W",earth:"https://earth.google.com/web/search/64.93995%2C%20-23.30748",light:0,grade:.059,orbit:{hero:[0,1.093,.044,9.88,.626,.531,.059],gate:1.029,path:[[0,9.88,2.521014298575622,.626,.515,0],[43,12.73,2.55,.577,.614,.69],[96,21.1,8.4,.404,.557,-1.8],[148,12.2,3.1,.432,.592,-1.4],[203,6.14,3.6,.492,.514,1.1],[265,9.7,5,.579,.549,1.58],[314,17,9.6,.564,.618,-1.04]],dolly:[[0,9.88],[103,18.97],[204,7.63],[284,13.63],[360,9.88]],fade:.26},aim:[0,0,.77],register:[-35e-5,.1735,.9994,.62567],xy:[59.62,96.48],graph:"M0 42 L0 39.0 L1 37.4 L2 36.9 L3 36.9 L4 40.0 L5 40.0 L6 40.0 L7 40.0 L8 40.0 L9 40.0 L10 40.0 L11 40.0 L12 40.0 L13 40.0 L14 40.0 L15 40.0 L16 40.0 L17 40.0 L18 36.9 L19 36.9 L20 37.9 L21 40.0 L22 39.5 L23 39.5 L24 35.3 L25 35.3 L26 35.3 L27 35.3 L28 33.7 L29 36.3 L30 33.7 L31 29.6 L32 29.6 L33 27.5 L34 28.5 L35 25.4 L36 24.3 L37 26.4 L38 28.5 L39 30.1 L40 25.9 L41 21.7 L42 23.8 L43 26.9 L44 23.8 L45 17.0 L46 16.0 L47 17.5 L48 20.1 L49 15.4 L50 13.4 L51 14.4 L52 13.9 L53 7.6 L54 8.1 L55 7.1 L56 6.0 L57 8.1 L58 5.5 L59 5.0 L60 9.2 L61 8.1 L62 10.2 L63 20.7 L64 25.9 L65 28.0 L66 30.1 L67 24.9 L68 20.1 L69 22.2 L70 21.7 L71 22.8 L72 32.2 L73 32.2 L74 36.9 L75 36.9 L76 40.0 L77 40.0 L78 40.0 L79 40.0 L80 40.0 L81 40.0 L82 40.0 L83 40.0 L84 40.0 L85 40.0 L86 40.0 L87 40.0 L88 40.0 L89 40.0 L90 40.0 L91 40.0 L92 40.0 L93 40.0 L94 40.0 L95 40.0 L96 40.0 L97 40.0 L98 40.0 L99 40.0 L100 39.0 L100 42Z",effect:6,thumb:"./iceland/kirk-shot.webp?v=b6ea3215358f",pano:"./iceland/kirk-hero.webp?v=cbf0e1076700",url:"./iceland/kirk-ring.webp?v=b8c0a33ba713",reverse:"./iceland/kirk-sky.webp?v=30401ca7c9e9"},{id:"pier",anchor:4.76,width:1.086,horizon:.69,span:.56,shore:.815,wet:.66,sun:-.15,pick:1,views:[[.96,.064,15],[4.76,.042,12.26],[.79,.075,10.8]],lat:66.044138,lon:-17.354777,label:"Húsavík harbour looking towards the quay",source:"https://commons.wikimedia.org/wiki/File:H%C3%BAsav%C3%ADk_Harbour_-_2013.08_-_panoramio.jpg",name:"Húsavíkurhöfn",zh:"胡萨维克港",credit:"rheins",license:"CC BY 3.0",licenseUrl:"https://creativecommons.org/licenses/by/3.0/",imageUrl:"https://commons.wikimedia.org/wiki/File:H%C3%BAsav%C3%ADk_Harbour_-_2013.08_-_panoramio.jpg",coords:"66.044138° N  17.354777° W",earth:"https://earth.google.com/web/search/66.044138%2C%20-17.354777",light:2,grade:0,orbit:{hero:[1,4.76,.042,12.26,.535,.461,0],gate:1.013,path:[[0,12.26,2.4064227395494577,.535,.461,0],[38,7.08,1.8,.505,.503,-2.74],[89,10.2,2.5,.585,.545,-1.64],[136,17.32,8.3,.601,.612,1.15],[186,9.3,3.9,.53,.545,1.4],[232,15.3,7.2,.466,.674,-1.35],[298,7.09,2.65,.487,.527,1.1]],dolly:[[0,12.26],[58,7.65],[134,14.69],[214,8.25],[360,12.26]],fade:.26},aim:[0,0,.77],register:[-2e-4,.20525,.9996,.62677],xy:[199.03,35.29],graph:"M0 42 L0 27.5 L1 27.2 L2 27.2 L3 27.2 L4 27.8 L5 29.1 L6 29.7 L7 28.4 L8 26.6 L9 25.3 L10 24.1 L11 22.8 L12 22.2 L13 21.6 L14 20.6 L15 20.0 L16 20.0 L17 17.5 L18 12.8 L19 9.1 L20 7.2 L21 6.6 L22 5.0 L23 5.0 L24 5.9 L25 10.3 L26 14.1 L27 19.1 L28 23.4 L29 23.8 L30 24.4 L31 27.2 L32 27.8 L33 28.1 L34 27.5 L35 27.2 L36 26.9 L37 26.9 L38 26.9 L39 26.9 L40 27.8 L41 27.8 L42 28.4 L43 29.1 L44 29.7 L45 30.3 L46 31.6 L47 32.5 L48 33.8 L49 33.8 L50 34.7 L51 35.3 L52 35.0 L53 35.0 L54 35.6 L55 37.2 L56 36.6 L57 35.9 L58 34.4 L59 34.1 L60 32.8 L61 32.2 L62 32.5 L63 31.6 L64 30.6 L65 30.3 L66 29.4 L67 29.4 L68 29.1 L69 28.8 L70 29.1 L71 28.8 L72 28.1 L73 30.0 L74 31.3 L75 30.9 L76 30.3 L77 30.6 L78 33.1 L79 34.4 L80 35.3 L81 38.4 L82 38.4 L83 38.1 L84 38.8 L85 38.4 L86 38.8 L87 39.1 L88 39.7 L89 39.7 L90 38.8 L91 39.1 L92 36.3 L93 30.6 L94 30.3 L95 30.3 L96 29.7 L97 29.1 L98 29.7 L99 28.8 L100 27.5 L100 42Z",effect:9,thumb:"./iceland/pier-shot.webp?v=c22daee643c1",pano:"./iceland/pier-hero.webp?v=c29f9d70a27c",url:"./iceland/pier-ring.webp?v=d7bf562c7e7c",reverse:"./iceland/pier-sky.webp?v=a07f461f1b8a"},{id:"lava",anchor:1.066,width:1.1,horizon:.343,span:.594,shore:.665,wet:.08,sun:.33,pick:0,views:[[1.066,.013,30.85],[2.34,.059,11.6],[2.61,.028,11.88]],lat:65.639327,lon:-16.804078,label:"Hverir geothermal field, camera position",source:"https://commons.wikimedia.org/wiki/File:Hverar%C3%B6nd_-_Land_of_Brimstone_and_Fire_(40173479443).jpg",name:"Hverir",zh:"赫维尔地热荒原",credit:"Bernd Thaller · Hverarönd – Land of Brimstone and Fire",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0/",imageUrl:"https://commons.wikimedia.org/wiki/File:Hverar%C3%B6nd_-_Land_of_Brimstone_and_Fire_(40173479443).jpg",coords:"65.639327° N  16.804078° W",earth:"https://earth.google.com/web/search/65.639327%2C%20-16.804078",light:2,grade:.016,orbit:{hero:[0,1.066,.013,30.85,.574,.515,.016],gate:1.013,beforeSunrise:[2,2.61,.028,11.88,.714,.618,.04],path:[[0,30.85,.7448451336700701,.574,.515,0],[41,18.4,5.28,.52,.589,-1.32],[88.4646835681991,11.88,1.604281826366305,.714,.618,0],[143,6.55,2.7,.489,.501,2.3],[190,9.8,4.1,.392,.558,.34],[238,22.5,9.8,.408,.654,-1.67],[288,12.5,5.2,.599,.564,.69],[323,17.1,3.9,.49,.542,.97]],dolly:[[0,30.85],[149.8923989868352,6.65],[360,30.85]],fade:.26},aim:[0,0,.77],register:[0,.24,1,.625],coldBox:[-3e-4,.16525,1.0006,.62957],xy:[211.93,57.72],graph:"M0 42 L0 28.8 L1 32.0 L2 34.2 L3 35.5 L4 33.9 L5 31.7 L6 30.0 L7 31.7 L8 30.4 L9 30.4 L10 30.4 L11 32.9 L12 33.3 L13 30.7 L14 30.4 L15 33.3 L16 35.8 L17 36.5 L18 37.4 L19 37.8 L20 38.1 L21 38.4 L22 39.0 L23 39.4 L24 39.4 L25 39.4 L26 39.4 L27 38.1 L28 38.1 L29 38.1 L30 38.4 L31 36.8 L32 37.4 L33 36.1 L34 35.2 L35 35.5 L36 37.4 L37 35.8 L38 31.7 L39 30.4 L40 30.4 L41 32.9 L42 35.8 L43 35.5 L44 33.9 L45 33.6 L46 33.9 L47 34.2 L48 33.6 L49 34.9 L50 33.3 L51 32.9 L52 33.3 L53 33.6 L54 39.0 L55 36.8 L56 35.8 L57 36.8 L58 36.5 L59 34.2 L60 32.9 L61 28.1 L62 24.6 L63 22.0 L64 20.4 L65 19.8 L66 18.5 L67 15.6 L68 14.6 L69 13.0 L70 9.2 L71 5.6 L72 5.0 L73 5.3 L74 6.9 L75 9.5 L76 10.1 L77 10.1 L78 10.1 L79 10.1 L80 11.4 L81 12.4 L82 14.3 L83 16.2 L84 17.5 L85 18.5 L86 20.4 L87 23.3 L88 23.0 L89 23.3 L90 24.6 L91 23.3 L92 25.6 L93 24.9 L94 23.9 L95 24.3 L96 25.9 L97 26.2 L98 25.9 L99 26.2 L100 28.8 L100 42Z",effect:11,thumb:"./iceland/lava-shot.webp?v=7f91402cf587",pano:"./iceland/lava-hero.webp?v=9bf70be7465e",url:"./iceland/lava-ring.webp?v=2d94e2323361",reverse:"./iceland/lava-sky.webp?v=519cb22dd740"}],jn={weatherwear:"./iceland/is-weatherwear.webp?v=01c14828a9a1","town-actor":"./iceland/is-town-actor.webp?v=24af1c0ac0e4","thing-actor":"./iceland/is-thing-actor.webp?v=d04ef6dfdb0c30","skogar-actor":"./iceland/is-skogar-actor.webp?v=095710315c52",pave:"./iceland/is-pave.webp?v=9a497d953950",rock:"./iceland/is-rock.webp?v=ad3d8b3ba4f0",ash:"./iceland/is-ash.webp?v=587733aeb6b7",green:"./iceland/is-green.webp?v=f71ec3532de0",hay:"./iceland/is-hay.webp?v=cd0031aaa557",gravel:"./iceland/is-gravel.webp?v=adb317f2898b",ewe:"./iceland/is-ewe.webp?v=b74fc6628fd797","city-elev":"./iceland/is-city-elev.webp?v=fa4e30a5c1af","pier-elev":"./iceland/is-pier-elev.webp?v=11b1c94bf0a1","figure-elev":"./iceland/is-figure-elev.webp?v=3eae9ccaf259","trawler-elev":"./iceland/is-trawler-elev.webp?v=8991155f855d","green-elev":"./iceland/is-green-elev.webp?v=b2063c48bd77",pavement:"./iceland/is-pavement.webp?v=2163596555c9","dusk-ring":"./iceland/is-dusk-ring.webp?v=ec30ed180ec5","dusk-lens":"./iceland/is-dusk-lens.webp?v=8e304af7664d","day-ring":"./iceland/is-day-ring.webp?v=f6b66afd7a6a","day-lens":"./iceland/is-day-lens.webp?v=453fa967b12d",micro:"./iceland/is-micro.webp?v=d07a69962989bc","kirk-actor":"./iceland/is-kirk-actor.webp?v=e5e06f665a0d49"};let Jo;const Ca=new Map,$a={town:["pave","green","pier-elev","town-actor"],reynis:["pave","ash"],skogar:["pave","green","skogar-actor"],desert:["gravel","ash"],land:["gravel","rock"],thing:["pave","hay","thing-actor"],city:["pave","pavement","city-elev","figure-elev"],arnar:["pave","green"],kirk:["pave","hay","kirk-actor","ewe"],pier:["pave","gravel","pier-elev","trawler-elev","green-elev"],lava:["gravel","ash","dusk-ring","day-ring","dusk-lens","day-lens"]};async function Un(e){if(!e)return null;const t=Ye[e].id,o=[...new Set([...$a[t],"rock",...["town","city","pier","thing","kirk","skogar","arnar","lava"].includes(t)?["micro"]:[]])];(t==="town"||t==="city"||t==="pier"||t==="skogar")&&o.push("weatherwear");const g=o.map(B=>{let ne=Ca.get(B);return ne||(ne={refs:0,name:B,task:ha(jn[B]).then(ee=>(B==="micro"?ee.wrapS=ee.wrapT=r.RepeatWrapping:B.endsWith("-ring")?ee.wrapS=r.RepeatWrapping:!B.endsWith("-lens")&&!["city-elev","pier-elev","figure-elev","trawler-elev","green-elev","weatherwear","kirk-actor","thing-actor","ewe"].includes(B)&&(ee.wrapS=ee.wrapT=r.MirroredRepeatWrapping),ee.colorSpace=r.NoColorSpace,ee.anisotropy=Math.min(B==="micro"?_e?1:2:_e?2:6,Me.capabilities.getMaxAnisotropy()),ne.texture=ee,ee))},Ca.set(B,ne)),ne.refs++,ne});function A(){for(const B of g)--B.refs===0&&(B.texture?.dispose(),Ca.delete(B.name))}const z=g.map(B=>B.task);!Jo&&(t==="kirk"||t==="thing")&&z.push(import("./pasture.mjs?v=trailsB50cc88").then(({createPasture:B})=>{Jo??=B(r,_,Me,_e)}));const N=(await Promise.allSettled(z)).find(B=>B.status==="rejected");if(N)throw A(),N.reason;return{dispose:A,...Object.fromEntries(g.map(B=>[B.name,B.texture]))}}Object.assign(_,{cine:{value:new r.Vector4(0,0,0,0)},port:{value:new r.Vector4(0,0,1,.61)},terrain:{value:new r.Vector4(.4,.75,0,0)},landmark:{value:null},roadBed:{value:null},rockFace:{value:null},wildSide:{value:null},stockJoints:{value:null},micro:{value:null},weatherwear:{value:null},sheepSide:{value:null},lockWool:{value:null},boathouse:{value:null}});let Ja=null,Qa=null,oe=0,we=null,to=!1,ro=0,Vo,Qo=!1;const en=e=>e==="dawn"||e==="night",xo=e=>Ye[e].views[e===11&&!Qo&&en(wo)?2:Ye[e].pick];function ea(){At.reset(),[$e,gt,ot]=xo(oe),Et=0}function Aa(e){return e.flipY=!1,e.wrapS=e.wrapT=r.ClampToEdgeWrapping,e.colorSpace=r.NoColorSpace,e.anisotropy=Math.min(_e?1:4,Me.capabilities.getMaxAnisotropy()),e}function tn(e,t,o,g=null,A=null){const z=Ye[e];_.port.value.set(z.effect,(z.anchor??Ya)-Ya,z.width||1,z.horizon||.61),_.terrain.value.set(z.span||.4,z.shore||.75,z.wet||0,z.sun||0),t&&(t.wrapS=r.RepeatWrapping),_.landmark.value=t,Ja=o;const[K,N]=$a[z.id]||[];_.roadBed.value=o?.[K]||null,_.wildSide.value=o?.[N]||null,_.rockFace.value=o?.rock||null,_.micro.value=o?.micro||null,_.weatherwear.value=o?.weatherwear||null,_.sheepSide.value=o?.ewe||o?.[z.id==="town"?"pier-elev":z.id+"-elev"]||null,_.lockWool.value=o?.[z.id+"-actor"]||o?.["figure-elev"]||o?.["trawler-elev"]||null,_.boathouse.value=o?.["green-elev"]||null,_.duskRing.value=o?.["dusk-ring"]||null,_.dayRing.value=o?.["day-ring"]||null,_.duskLens.value=o?.["dusk-lens"]||null,_.dayLens.value=o?.["day-lens"]||null,Qa=g,typeof ja=="function"&&ja(e,g,A),ut.shore.useTerrain(e,_.port.value.y),ut.setPlace(e),Xn(e)}async function ha(e){const t=await new Promise((o,g)=>{let A=!1;const z=e.startsWith("data:")?12e3:Math.min(9e4,Math.max(3e4,72e3/(navigator.connection?.downlink||2))),K=setTimeout(()=>{A=!0,g(new Error("Scenery timed out"))},z);new r.TextureLoader().load(e,N=>{clearTimeout(K),A?N.dispose():o(N)},void 0,N=>{clearTimeout(K),g(N)})});return t.flipY=!1,t.anisotropy=Math.min(_e?1:4,Me.capabilities.getMaxAnisotropy()),t}const Kt=new Map,To=new Map;let sa=0,Fa=0;function Bn(){if(!Me.extensions.has("KHR_parallel_shader_compile"))return;const e=ro;function t(){if(!(e!==ro||!st||Ze||oe||document.hidden)){if(Wt||Yt.size||document.getElementById("cloud")){setTimeout(t,450);return}ut.prepareTerrain().catch(()=>{}),ln()}}setTimeout(()=>window.requestIdleCallback?window.requestIdleCallback(t,{timeout:1500}):t(),1150)}function qn(e){e.texture?.dispose(),e.surface?.dispose(),e.panorama?.dispose(),e.reverse?.dispose()}function pa(e=_e?2:3){const t=[...Kt.keys()].filter(o=>o!==oe&&o!==sa).sort((o,g)=>Kt.get(o).stamp-Kt.get(g).stamp);for(;Kt.size>e&&t.length;){const o=t.shift();qn(Kt.get(o)),Kt.delete(o)}}function Va(e){if(Kt.has(e))return Promise.resolve(Kt.get(e));if(To.has(e))return To.get(e);const t=Ye[e],o=ro,g=Promise.allSettled([t.url?ha(t.url).then(Aa):null,Un(e),t.pano?ha(t.pano).then(Aa):null,t.reverse?ha(t.reverse).then(Aa):null,e?ut.prepareTerrain():null,e?ln():null]).then(A=>{const z=A.find(O=>O.status==="rejected");if(z||o!==ro){for(const O of A)O.value?.dispose();if(z)throw z.reason;return null}const[K,N,B,ne]=A.map(O=>O.value),ee={texture:K,surface:N,panorama:B,reverse:ne,stamp:++Fa};return Kt.set(e,ee),pa(),ee}).finally(()=>{To.get(e)===g&&To.delete(e),st&&o===ro&&we?.manual&&ko()});return To.set(e,g),g}function on(e){Kt.has(oe)||Kt.set(oe,{texture:_.landmark.value,surface:Ja,panorama:Qa,reverse:_.hinterland.value,stamp:++Fa}),sa=e}function ma(e){const t=Kt.get(e);t.stamp=++Fa,tn(e,t.texture,t.surface,t.panorama,t.reverse)}function Ta(e){if(e===oe)return;const t=oe;ma(e),oe=e,Qo?_a("itinerary",!0):e===11&&qo.select(wo,!0,!1),ut.keep(oe,t),pa()}function va(e,t){const o=we;o&&(o.manual&&(Ba+=Math.max(0,Eo-o.airAtStart)),we=null,to=!1,_.cine.value.set(oe,oe,0,0),Vo?.free(),Vo=null,Tt?.free(),ut.keep(oe),sa=oe,pa(),Ht=!0,t?o.reject?.(t):o.resolve?.(e))}function _n(){ro++,to=!1,To.clear(),we&&(va(!1),ea()),sa=oe,pa(1)}function an(){At.pause(),clearTimeout($o),Et=0,Yt.clear(),Fo=performance.now(),qo.cancelMove();const e={origin:oe,live:[$e,gt,ot],from:oe,i:oe,t:0,position:oe,elapsed:0,aim:Ra().clone(),strength:0,airAtStart:Eo};return we=e,ko(),e}async function In(e,t=!1){if(!Number.isInteger(e)||!Ye[e]||!st||Ze||we||to||Wt)return!1;if(e===oe)return!0;const o=ro;to=!0,on(e);try{t||Tt?.prime();const z=await Va(e);if(o!==ro||!st||Ze||Tt&&!t&&!pt.matches&&(await Tt.upload(z,o),o!==ro||!st||Ze))return!1;try{ma(e),!t&&!pt.matches&&Tt?.warmSite(),ut.primeSite(Qo?Ye[e].light:so)}finally{ma(oe)}if(!t&&!pt.matches&&Tt&&(await Tt.ready(o),o!==ro||!st||Ze))return!1}catch(z){throw ut.keep(oe),z}finally{o===ro&&(to=!1)}if(t||pt.matches)return clearTimeout($o),Et=0,Yt.clear(),Ta(e),_.cine.value.set(e,e,0,0),ea(),ut.keep(e),ko(),!0;const g=an();g.i=e;const A=xo(e)[0]-$e;return g.seconds=1.58+.19*Math.abs(Math.atan2(Math.sin(A),Math.cos(A)))+.47*Math.max(0,Math.log(Math.max(ot,xo(e)[2])/21)),Tt&&(g.seconds=Tt.duration(g.from,e)),new Promise(z=>{g.resolve=z})}function Wn(e,t=!1){if(!Number.isFinite(e)||!st||Ze||Wt||(we?!we.manual:to))return!1;const o=we||an();return o.manual||(o.manual=!0,o.faults=new Map,o.cursor=oe),o.snapping&&(o.resolve(!1),o.snapping=!1),o.cursor=jt(e,0,Ye.length-1),on(Math.round(o.cursor)),ko(),t?(o.snapping=!0,o.settle=null,o.elapsed=0,o.seconds=.12+.52*Math.abs(sa-o.cursor),new Promise((g,A)=>Object.assign(o,{resolve:g,reject:A}))):!0}function Pa(e,t){if(Kt.has(t)||To.has(t)||e.faults.has(t)||To.size>=2)return;const o=Math.round(e.cursor);if(e.snapping){if(t!==o)return}else{const g=performance.now();if((e.seekTarget!==o||e.seekCandidate!==t)&&(e.seekTarget=o,e.seekCandidate=t,e.loadAt=g+(o===t?105:165)),g<e.loadAt)return}Va(t).catch(g=>e.faults.set(t,g))}function Nn(e,t){const o=Math.round(e.cursor);if(Kt.has(o))to=!1,!e.snapping&&Math.abs(o-e.cursor)>.035&&Pa(e,o+Math.sign(e.cursor-o));else{if(to=!0,e.faults.has(o)&&e.snapping){ea(),va(!1,e.faults.get(o));return}Pa(e,o)}const g=Tt?.379:.484;let A=to?oe+jt(e.cursor-oe,-g,g):e.cursor;if(Tt&&!to){const K=o+Math.sign(e.cursor-o);Math.abs(o-A)>g&&!Kt.has(K)&&!e.faults.has(K)&&(Pa(e,K),A=o+Math.sign(e.cursor-o)*g)}e.snapping&&!to&&(e.elapsed+=t*.001,Tt&&!pt.matches?(e.settle??=Tt.settle(e,A,o),e.seconds=e.settle.seconds,A=e.settle.at(e.elapsed)):A=pt.matches?o:r.MathUtils.lerp(A,o,r.MathUtils.smootherstep(e.elapsed/e.seconds,0,1))),e.from=Math.min(Math.floor(A),Ye.length-2),e.i=e.from+1;const z=A-e.from;Ta(Math.round(A)),nn(e,z),e.snapping&&!to&&A===o&&(oe===e.origin?[$e,gt,ot]=e.live:ea(),va(!0))}function En(e){const t=we;if(t.manual){Nn(t,e);return}t.elapsed+=e*.001;const o=pt.matches?1:Math.min(1,t.elapsed/t.seconds);o>=.5&&Ta(t.i),nn(t,o),o===1&&(ea(),va(!0))}const On=["glass","sweep","low","rise","glass","lamp","low","glass","lift","lamp","sweep"],Gn=new r.Vector3,Da=(e,t)=>Ye[t].aim?e.fromArray(Ye[t].aim):e.set(0,0,.77);function Ra(){return we?.aim||Da(Gn,oe)}function nn(e,t){const o=e.from,g=e.i,A=o===e.origin?e.live:xo(o),z=g===e.origin?e.live:xo(g);if(Tt)return Tt.sample(e,A,z,t,At.frame);const K=r.MathUtils.smootherstep,N=e.delta=Math.atan2(Math.sin(z[0]-A[0]),Math.cos(z[0]-A[0])),B=A[0]+.5*N;e.turn=Math.abs(N)>.08?Math.sign(N):Math.sign(g-o);const ne=Math.min(o,g),ee=On[ne]||"glass",O=e.sweep=ee==="sweep",xe=ee==="rise"||ee==="lift",se=Math.abs(Math.cos(B))<.49;e.nose=Math.cos(B)>0,e.side=Math.sign(Math.sin(B))||1,e.lamps=!O&&!xe&&!se&&ee!=="glass",e.t=t,e.position=o+(g-o)*t;const ie=t<.5,L=ie?A:z,H=K(ie?2*t:2-2*t,0,1),be=O?9.7:xe?5.75:ee==="glass"?3.7:e.lamps?4.13:3.24,Z=O?.084:xe?ee==="lift"?.79:1.13:ee==="glass"?.39:.067;$e=A[0]+N*K(t,0,1),gt=r.MathUtils.lerp(L[1],Z,H),ot=Math.exp(r.MathUtils.lerp(Math.log(L[2]),Math.log(be),H));const ce=At.aisle(oe,$e,ot,gt);if(ce<ot){const $=At.manualAt(oe)?1-K(H,0,.32):0;ot=r.MathUtils.lerp(ce,ot,Math.max($,K(H,.69,1)))}if(gt=r.MathUtils.lerp(At.clearance(oe,$e,ot,gt),gt,K(H,.32,.93)),Da(e.aim,ie?o:g).multiplyScalar(1-H),O){const $=jt(co.clientWidth/Math.max(1,co.clientHeight),1.29,3.7),J=K(ie?t:1-t,.032,.7)/K(.5,.032,.7),le=be*(.25*$+.41)*J,E=e.turn*(ie?-1:1)*le;e.aim.x-=Math.sin($e)*E,e.aim.y+=Math.cos($e)*E,e.aim.z+=.77*H}else{const $=ee==="glass";e.aim.x+=(e.nose?1:-1)*(xe?.16:$?.72:se?1.4:1.83)*H,e.aim.y+=e.side*(xe?.08:$?.53:se?.81:.61)*H,e.aim.z+=(xe?1.24:$?1.06:se?.45:e.nose?.715:.9)*H}const Se=K(t,.256,.493)*(1-K(t,.507,.744));e.strength=pt.matches?0:Se*(O?.74:xe?.55:.82),_.cine.value.set(o,g,t,Se)}function Yn(){const e=Gt.x,t=Gt.y,o=new r.FramebufferTexture(e,t);o.minFilter=o.magFilter=r.LinearFilter;const g=new r.Scene,A=new r.Camera,z=new r.Vector4,K=new r.Vector3,N=new r.Vector4,B=new r.Vector3,ne=new r.ShaderMaterial({uniforms:{source:{value:o},swing:{value:z},tone:{value:K},lamp:{value:N}},depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 coord; void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`uniform sampler2D source;
uniform vec4 swing; // strength, direction, aspect, progress
uniform vec3 tone;
uniform vec4 lamp;
varying vec2 coord;
void main(){
  vec2 p=coord-.5;
  float power=swing.x;
  vec2 d=vec2(.062*swing.y,-.004)+p*(.24*(.50-swing.w))+.032*vec2(-p.y,p.x)*swing.y;
  vec3 sum=vec3(0.), bloom=vec3(0.);
  float s=0.;
  // Break up repeated sharp outlines at the brightest swept edges.
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  for(int i=0;i<23;i++){
    float x=float(i)-11.+jitter,u=x/11.5;
    float w=1.-.76*u*u;
    float a=x*2.39996;
    vec2 aperture=vec2(cos(a)/swing.z,sin(a))*.009*sqrt(abs(u));
    vec3 c=texture2D(source,clamp(coord+power*(d*u+aperture),.001,.999)).rgb;
    sum+=w*c;
    bloom+=max(vec3(0.),c-.57)*w;
    s+=w;
  }
  vec3 c=sum/s;
  vec2 sh=p-vec2((swing.w-.50)*swing.y*3.6,.127);
  float glint=exp(-abs(sh.y-.105*sh.x)*46.-abs(sh.x)*2.);
  float veil=exp(-3.6*dot(sh,sh));
  vec3 e=(bloom/s*.9+tone*(.12*glint+.31*veil))*power;
  vec2 q=(coord-lamp.xy)*vec2(swing.z,1.);
  float halo=.82*exp(-7.5*length(q))+.54*exp(-abs(q.y)*81.-abs(q.x)*2.1);
  vec3 emitter=mix(vec3(1.,.124,.034),vec3(.60,.84,1.),lamp.w);
  e+=emitter*halo*lamp.z*power*power;
  gl_FragColor=vec4(c+(1.-c)*e,1.);
}
`}),ee=new r.Mesh(new r.PlaneGeometry(2,2),ne);return ee.frustumCulled=!1,g.add(ee),{w:e,h:t,run(O){z.set(O.strength,O.turn,e/t,O.t);const xe=Ye[O.i].id;xe==="skogar"||xe==="arnar"?K.set(.73,.91,1):xe==="thing"||xe==="glacier"?K.set(.66,.98,.94):K.set(1,.7,.426),O.lamps?B.set(O.nose?2.02:-2.106,.684*O.side,O.nose?.715:.902).project(Le):B.set(0,0,0);const se=Le.position.x*(O.nose?1:-1)/ot,ie=O.lamps?r.MathUtils.smoothstep(se,.35,.73)*r.MathUtils.smoothstep(Le.position.y*O.side/ot,-.41,.08):0;N.set(.5+.5*B.x,.5+.5*B.y,ie,+O.nose),Me.state.activeTexture(Me.getContext().TEXTURE0),Me.copyFramebufferToTexture(o),Me.render(g,A)},free(){ne.dispose(),ee.geometry.dispose(),o.dispose()}}}function Zn(){!we||we.strength<.001||(Vo&&(Vo.w!==Gt.x||Vo.h!==Gt.y)&&(Vo.free(),Vo=null),Vo??=Yn(),Vo.run(we))}const sn=[[-34,-17,-6.92,0,-.6000000000000005,.40000000000000036],[-17,-4,-7.12,0,.4189427312775327,-.11894273127753285],[-4,5,-6.82,.33303964757709237,1.1339207048458144,-.6269603524229068],[5,10,-5.98,.4000000000000003,.250000000000001,-.30000000000000077],[10,15,-5.63,0,-.6179242636746141,.19792426367461413],[15,23,-6.05,-1.027321178120617,-3.13320574502459,1.9805269231452063],[23,31,-8.23,-1.3521518987341776,1.3983761956583995,-1.0262242969242223],[31,43,-9.21,-2.451108597285068,-10.384255751321643,5.465364348606712],[43,59,-16.58,-9.098036072144287,-7.213927855711432,7.841963927855717]];function Po(e){const[t,o,g,A,z,K]=sn.find(B=>e<=B[1])||sn.at(-1),N=Math.max(0,Math.min(1,(e-t)/(o-t)));return g+N*(A+N*(z+N*K))}const Zt=(()=>{const e=2*Math.PI,{sin:t,cos:o,sqrt:g,hypot:A,atan2:z}=Math,K=()=>new r.Matrix4,N=r.MathUtils.smootherstep,B=Array.from({length:20},K),ne=K(),ee=K(),O=K(),xe=new r.Euler,se=new r.Vector4,ie=new r.Vector4,L=new r.Vector4;Object.assign(_,{castBone:{value:B},stepShadow:{value:null},stepArea:{value:L},stepFeet:{value:se},stepHeel:{value:ie}});let H=-1,be=0,Z=0,ce=-1,Se,$=0,J=0,le=0,E=0,re=1,Ue=0,ze=0,Qe,rt,at,me,Ce,ye;const Je=new URLSearchParams(location.search).get("localReflections")==="review";let Y=!1;const Ie=()=>Je&&{town:36.11,skogar:36.53}[Ye[oe].id]||0;function Ae(){!Je||!Se||Ze||we||!st||pt.matches||(Y=!1,be=Ie(),ce=-1,Ee=-1/0,Ve=null)}function Fe(){Je&&Se&&!we&&!Ze&&st&&!pt.matches&&(Y=!Y)}const Be=X=>X.manual?.739:Math.min(.92,X.seconds*.49);function ae(){if(!we)return be;const X=H===oe?be:Be(we);return we.manual?Math.max(0,X+(we.position-oe)*1.114):H===oe?X:Math.max(0,X+we.elapsed-we.seconds)}function et(X){const te=Math.max(0,Math.min(.092,X-Z));if(Z=X,!(Ze||!st)){if(we){ye=we,Y=!1,!we.manual&&!pt.matches&&(be+=te);return}H!==oe?(H=oe,be=ye?Be(ye):Ie(),ce=-1,Y=!1):!pt.matches&&!ye&&!Y&&(be+=te),ye=null}}function Te(X,te,pe,Pe,De,l,f,s){const v=B[X];return v.makeRotationFromEuler(xe.set(De,l,f,"ZYX")).setPosition(te,pe,Pe),v.multiply(O.makeTranslation(-te,-pe,-Pe)),s!==void 0&&v.premultiply(B[s]),v}function mt(X,te,pe,Pe){J=te,le=pe,E=Pe,ne.makeRotationZ(Pe).setPosition(te,pe,X.kind==="trail"?-.008:0),ee.makeRotationZ(-X.angle).multiply(O.makeTranslation(-X.X,-X.Y,0))}function it(X,te,pe,Pe,De){const l=J+o(E)*te-t(E)*pe,f=le+t(E)*te+o(E)*pe;X===8?(se.x=l,se.y=f,ie.x=Pe):(se.z=l,se.w=f,ie.y=Pe),ie.z=De,ie.w=E}function W(X,te,pe,Pe,De,l,f,s,v,M=0,c=(s-v)*.51){const u=De-pe,p=l-Pe,k=Math.max(.01,A(u,p)),T=c*c-.25*k*k,F=g(25e-5+.5*(T+A(T,49e-5)))*te/k,x=.5*(pe+De)-F*p,h=.5*(Pe+l)+F*u,C=.5*(s+v);function i(m,w,D,P,I,G){const fe=z(w-P,D-I),ue=B[m].makeRotationY(fe),de=ue.elements,he=A(w-P,D-I)/(s-C);de[8]*=he,de[10]*=he,ue.setPosition(w-de[0]*M-de[8]*G,0,D-de[2]*M-de[10]*G)}return i(X,pe,Pe,x,h,s),i(X+1,x,h,De,l,C),B[X+2].makeRotationY(f).setPosition(De,0,l).multiply(O.makeTranslation(-M,0,-v)),x}const y={rain:{start:22,end:-27,entry:3.48,step:.582,interval:.516,fade:6.8,lane:X=>-2.78+.092*t(.31*X+.51)-.34*N(-X,7,22)-.39*N(X,12,21)},port:{start:24.4,end:-24.05,entry:3.63,step:.556,interval:.583,fade:5.6,lane:X=>-1.94+.11*t(.353*X+.224)+.89*N(-X,8.4,16.3)-.48*N(X,6,19)},trail:{start:-23,end:32,entry:10.93,step:.597,interval:.536,fade:7.2,lane:Po}},U=.125;function R(X){const{start:te,end:pe,lane:Pe,entry:De}=X,l=Math.ceil(Math.abs(pe-te)/U),f=(pe-te)/l,s=new Float64Array(l+1);for(let c=0;c<l;c++){const u=te+c*f;s[c+1]=s[c]+A(f,Pe(u+f)-Pe(u))}const v=(De-te)/f,M=Math.floor(v);X.entryM=s[M]+(v-M)*(s[M+1]-s[M]),X.total=s[l],X.lengths=s,X.ordinate=c=>{let u=0,p=l;for(;p-u>1;){const k=u+p>>1;s[k]>c?p=k:u=k}return te+f*(u+(c-s[u])/(s[u+1]-s[u]))},X.direction=c=>z(Pe(c+.075)-Pe(c-.075),.15)}const V=Number(new URLSearchParams(location.search).get("walkStudy")),a=()=>[1,2,3].includes(V)?V:2,n=[[105,96,105,.602,16,41,53,.06,1.04,.032],[110,99,111,.6,19.2,44,59,.07,.91,.028],[119,105,117,.614,13.6,38.5,52,.054,.78,.022]];function S(X){const te=X.map(([pe,Pe],De)=>{if(De===0||De===X.length-1)return 0;const l=X[De-1],f=X[De+1],s=(Pe-l[1])/(pe-l[0]),v=(f[1]-Pe)/(f[0]-pe);return s*v>0?2*s*v/(s+v):0});return pe=>{let Pe=0;for(;Pe+2<X.length&&pe>X[Pe+1][0];)Pe++;const De=X[Pe],l=X[Pe+1],f=l[0]-De[0],s=(pe-De[0])/f,v=1-s;return De[1]+(l[1]-De[1])*s*s*(3-2*s)+s*v*f*(v*te[Pe]-s*te[Pe+1])}}const d=.056+.14*.38268343236508984;for(const[X,te]of Object.entries(y)){const pe=X==="port",Pe=X==="trail";te.takes=n.map(([De,l,f,s,v,M,c,u,p,k],T)=>{const F=pe?l:Pe?f:De,x=te.step/te.interval*(60/F),h=s+(pe?.01:0),C=T===2?.102:.122,i=v*(pe?.9:Pe?.98:1),m=M*(pe?.93:1),w=c*(pe?.96:1),D=S([[-.03,-i*1.085],[0,-i*.942],[.065,-i*.19],[C,0],[.294,0],[.39,2.1],[.467,m*.17],[.51,m*.33],[.552,m*.554],[h,m],[h+.065,w],[.743,w*.814],[.802,w*.487],[.859,w*.178],[.904,-i*.264],[.97,-i*1.085]]);return{step:x,interval:60/F,stance:h,pitch:D,arms:p,hips:k,clear:u*(pe?.798:Pe?1.02:1)}})}const b=[{},{}];function j(X,te,pe,Pe,De,l){const{step:f,stance:s,pitch:v,clear:M}=l,{size:c,f:u,span:p,ankle:k}=X,T=(De-pe)*.5-Math.floor((De-pe)*.5),F=pe?1:-1,x=b[pe],h=Math.max(0,(T-s)/(1-s)),C=t(Math.PI*h)**2,i=h-(.044-.95*(s-.6))*C,m=i*i*(3-2*i),w=v(T>.97?T-1:T)*Math.PI/180,D=w*(1-(.69-.69*N(h,.18,.58))*N(w,-.01,.17)),P=Pe+f*(.508-2*T+2*m),I=te.ordinate(P),G=te.direction(I),fe=F*(p*.84+.014*C),ue=I-fe*t(G),de=te.lane(I)+fe*o(G),he=G-E+u*F*.061,ge=w<0,He=ge?-.084:d,We=t(w),tt=o(w),ht=t(D),zt=o(D),Mt=.056+.14*Math.SQRT1_2-d,nt=.012*(Math.SQRT1_2-.47),St=.196-d-Mt,Ke=.00636-nt,wt=Mt*ht-nt*zt,qt=St*ht-Ke*zt,$t=Math.max(0,wt)+Math.max(0,qt),Ft=He*We+$t,Ro=(wt>0?A(Mt,nt)-Mt*zt-nt*ht:0)+(qt>0?A(St,Ke)-St*zt-Ke*ht:0),oo=u*(c*(He*(1-tt)+Ro)+k*We);x.ax=(ue-J)*o(E)+(de-le)*t(E)+oo*o(he),x.ay=(de-le)*o(E)-(ue-J)*t(E)+oo*t(he);const Go=N(h,.41,.62)*(1-N(h,.68,1)),Dt=-.084*We,fa=d*We+$t,Vt=.5*(Dt+fa+A(Dt-fa,.05)),zo=1-h,io=M*58*h*h*zo**6+Go*(Vt-Ft);x.az=k*tt+(Ft+io)*c,x.yaw=he,x.roll=u*w,x.flex=u*(D-w);const wa=u*c*(.045+.103*We);it(pe?11:8,x.ax+(wa-u*k*We)*o(he),x.ay+(wa-u*k*We)*t(he),c*(io+.075*Math.abs(We)),c)}function q(X,te,pe,Pe,De,l,f,s,v,M){const c=B[X],u=te-De,p=pe-l,k=Pe-f,T=A(u,k),F=A(T,p);c.makeRotationFromEuler(xe.set(z(-p,T),z(u,k),0,"YXZ"));const x=c.elements;x[8]=u/M,x[9]=p/M,x[10]=k/M,c.setPosition(te-x[4]*v-x[8]*s,pe-x[5]*v-x[9]*s,Pe-x[6]*v-x[10]*s)}function Q(X,te){const pe=b[te],{f:Pe,span:De,top:l,ankle:f}=X,{hx:s,hy:v,hz:M,ax:c,ay:u,az:p,roll:k,yaw:T}=pe,F=te?11:8,x=(te?1:-1)*De,h=(l-f)*.5,C=c-s,i=u-v,m=p-M,w=A(C,i,m),D=Pe,P=(te?1:-1)*.093,I=(D*C+P*i)/(w*w),G=D-C*I,fe=P-i*I,ue=-m*I,de=g(Math.max(25e-6,h*h-w*w*.25))/A(G,fe,ue),he=s+.5*C+de*G,ge=v+.5*i+de*fe,He=M+.5*m+de*ue;q(F,s,v,M,he,ge,He,l,x,h),q(F+1,he,ge,He,c,u,p,l-h,x,h),B[F+2].makeRotationFromEuler(xe.set(0,k,T,"ZYX")).setPosition(c,u,p).multiply(O.makeTranslation(0,-x,-f));const We=Pe*d*X.size;B[18+te].copy(B[F+2]).multiply(O.makeTranslation(We,0,0)).multiply(O.makeRotationY(pe.flex)).multiply(O.makeTranslation(-We,0,0)),pe.knee=he}function Re(X,te){const{f:pe,top:Pe,span:De,ankle:l,kind:f}=X,s=f==="rain",v=f==="port",M=y[f];M.lengths||R(M);const c=a(),u=M.takes[c-1],p=te/u.interval+(.067*t(.797*te)+.026*t(te*1.56))*M.step/u.step,k=(M.entryM+p*u.step)%M.total,T=Math.min(k,M.total-k);re=N(T,.56,M.fade);const F=M.ordinate(k);mt(X,F,M.lane(F),M.direction(F));const x=p+(s?.36:v?.18:.74),h=Math.PI*(x%2),C=t(h-.185),i=t(2*h-.401),m=t(1.49*te+.22)+.39*t(2.17*te+.615),w=t(1.27*te-.11)+.46*t(2.68*te+.336),D=.82*N(t(.65*te-1.12),.29,.95)+.14*t(.911*te+.17),P=Ye[oe].grade||0,I=pe*(v?.087:.09)*o(h+.109),G=(v?.031:.022)*C,fe=-(v?.036:.03)*t(h+.18),ue=o(h-.19)+.021*t(3*h-.61),de=u.arms*(.977+.049*m+.031*t(h)),he=Pe-l,ge=.5+.5*o(2*h-.726);let He=(v?.0105:s?.0013:.0046)-u.hips*ge-.0035*N(t(2*h-.04),.382,.965);Ue=x,ze=k;for(let Ke=0;Ke<2;Ke++){j(X,M,Ke,k,x,u);const wt=b[Ke],qt=(Ke?1:-1)*De;wt.hx=-qt*t(I),wt.hy=qt*o(I)*o(fe)-G,wt.hz=Pe+qt*t(fe);const Ft=wt.az+g(Math.max(.001,(he-54e-5)**2-(wt.ax-wt.hx)**2-(wt.ay-wt.hy)**2))-wt.hz;He=.5*(Ft+He-A(Ft-He,.0058))}for(let Ke=0;Ke<2;Ke++)b[Ke].hz+=He,Q(X,Ke);const We=-pe*(v?.081:s?.071:.109)*o(h-.16),tt=P*.78+pe*((s?.079:v?.065:.118)+.011*m-.012*i),ht=(v?.032:.026)*t(h-.35)+(v?.027:s?-.009:0);Te(0,0,0,Pe,ht,tt,We-.034*pe*D),B[0].elements[13]-=G,B[0].elements[14]+=He+.0028*m,Te(6,0,0,Pe,fe,P*.29,I),B[6].elements[13]-=G,B[6].elements[14]+=He,B[7].copy(B[0]);const zt=.041*t(1.047*te+.6)-.072*D+.019*t(2*h-.34);Te(1,s?-.04:v?-.052:.03,0,s?1.469:v?1.405:1.39,-.73*ht-.016*w,pe*zt,(v?.265:s?-.273:.29)*D+.048*t(.815*te)-.56*We,0);const Mt=de*ue,nt=o(h-.614)*de,St=o(h-.946);if(s){Te(2,-.018,-.181,1.364,-.015+.013*w,-.283*Mt+.026*m,-.036*nt,0),Te(3,.012,-.245,1.112,-.01,.074-.097*nt+.026*i,.025*m,2),Te(16,-.055,-.274,.842,0,-.052+.071*St,.047*w,3),Te(14,-.021,.185,1.357,.009*m,.061*ue-.015*w,.009*w,0),Te(15,-.059,.223,1.079,.022*w,-.047*nt+.036*m,.018*m,14),Te(17,-.225,.099,1.234,0,-.018*m,0,15),Te(4,-.228,.104,1.249,.044*w-ht,.026*t(1.682*te-.573)-.031*D+.012*nt,.027*m,17),Te(5,.11,-.17,1.052,.029*w,.13*St+.035*m,.026*w,0);const Ke=Math.min(-.207,b[0].knee-.117,b[1].knee-.117),wt=Math.max(.205,b[0].knee+.114,b[1].knee+.114),qt=(wt-Ke)/.38;B[6].makeScale(qt,1+.015*w,1),B[6].setPosition(.5*(wt+Ke)-.009*qt+.009*w,-.81*G+.009*m-.012*nt,He+.009*(qt-1)+.005*m)}else if(v){Te(2,.063,.179,1.345,.028+.018*m,.23+.305*Mt+.025*w,-.057*nt,0),Te(3,.188,.263,1.082,.007+.019*w,.421+.123*nt-.029*i,.029*m,2),Te(16,.246,.301,.884,-.041*m,-.142-.067*St,.068*w,3);const Ke=-.081*Mt+.014*w;Te(14,.005,-.175,1.335,-.093+.011*m,Ke-.045,.032*nt,0),Te(15,-.002,-.249,1.075,.032,-.226-.047*nt+.02*t(te*1.7),-.019*w,14),Te(17,-.126,-.318,.855,.014*w,.025*St,-.027*m,15),Te(4,-.15214,-.31941,.78622,.052-ht+.015*w,.236-tt-Ke+.087*St+.018*m,-.51*We,17)}else{for(const Ke of[1,-1]){const wt=Ke>0?2:14,qt=Ke>0?16:17;Te(wt,.004,Ke*.198,1.401,.022*Ke,.111+.161*Ke-Ke*.267*Mt+.021*m,.041*nt,0),Te(wt+1,.005,Ke*.213,1.155,.021*Ke*w,-.17-.086*Ke*nt-.024*i,.024*m,wt),Te(qt,.076+Ke*.109,Ke*.277,.836,.012*m,.042*Ke*St,.087*w,wt+1)}Te(5,-.136,0,1.36,.029*w,.051*t(2*h-.84)+.022*m,.019*nt,0)}}let ve,Ve,Ee=-1/0;function Oe(X,te){const pe=D=>-.016*D*D/(1+.065*Math.abs(D))-2.242;if(!ve){ve=[0];for(let D=-68;D<79;D+=.25)ve.push(ve.at(-1)+A(.25,pe(D+.25)-pe(D)))}const De=ve.at(-1),l=(ve[339]+te*3.49+.128*t(1.93*te))%De;let f=0,s=ve.length-1;for(;s-f>1;){const D=f+s>>1;ve[D]>l?s=D:f=D}const v=-68+(f+(l-ve[f])/(ve[s]-ve[f]))*.25,M=Le.position.x+_.distanceM.value,c=M-v,u=Math.abs(Ee-v)>3.2;if(u&&(Ve=null),Ee=v,!Ve&&!we&&!Ze&&Le.position.z<2.52&&(c>7.02&&c<9.78||u&&Math.abs(c)<7.02)){const D=Le.position.y-pe(M),P=1-N(Le.position.z,1.74,2.52);if(Math.abs(D)<1.06){const I=(D<.423?Math.min(1.226,D+1.06):Math.max(-.381,D-1.06))*P,G=ue=>pe(ue)+Math.min(I,.386+.84*N(Math.abs(ue),2.12,5.32))*(1-N(Math.abs(ue-M),1.22,7.02)),fe=[0];for(let ue=1;ue<ve.length;ue++){const de=-68+ue*.25;fe.push(fe[ue-1]+A(.25,G(de)-G(de-.25))-(ve[ue]-ve[ue-1]))}Ve={bend:G,extra:fe}}}const p=Ve?.bend||pe,k=(v+68)/.25-f,T=l+(Ve?Ve.extra[f]*(1-k)+Ve.extra[s]*k:0),F=z(p(v+.05)-p(v-.05),.1);mt(X,v,p(v),F);const x=.00461,h=-20*x,C=60*x,i=76.23*x;re=N(Math.min(l,De-l),.5,16);const m=T/i,w=m*(21/34);ze=T,Ue=w,B[0].identity(),Te(2,.26,0,1,.032*t(w+.55),.023*t(2*w-.53),.014*t(w)),Te(1,.042,0,1.43,.022*t(w-.13),.047*t(te*1.196),.146*t(.96*te)*t(.445*te),2),Te(4,-114*x,0,76*x,0,m,0),Te(5,113*x,0,76*x,0,m,0);for(let D=0;D<2;D++){const P=w+D*Math.PI,I=.191*t(P-.96),G=h-35*x*t(P),fe=C-35*x*o(P),ue=-49*x,de=206*x,he=27*x;Te(6+D,h,0,C,0,P,0);const ge=-29*x,He=14*x;W(D?11:8,1,ue,de,G+ge*o(I)+He*t(I),fe-ge*t(I)+He*o(I),I,de,he,ue,.418)}it(8,-114*x,0,0,.66),it(11,113*x,0,0,.66)}function lt(){const X=bt?.visible?bt.geometry:null,te=X?.userData.cast;if(L.w=0,!te){Se=null,ba(X,0);return}const pe=te!==Se;Se=te;let Pe=pt.matches?te.kind==="bike"?Je?38.125:2.04:3.32:ae();if(pe||Pe!==ce){for(const l of B)l.identity();re=1,te.kind==="bike"?Oe(te,Pe):Re(te,Pe),ce=Pe;for(const l of B)l.premultiply(ne).multiply(ee)}$=Pe;let De=re;if(te.kind==="bike"){const l=Le.position.x+_.distanceM.value-J,f=Le.position.y-le,s=Math.abs(l*o(E)+f*t(E)),v=Math.abs(f*o(E)-l*t(E)),M=A(Math.max(0,s-.85),v,Math.max(0,Le.position.z-1.61));De*=N(M,.326,.604)}else{const l=Le.position.x+_.distanceM.value-J,f=Le.position.y-le,s=te.kind==="rain",v=A(l,f,Math.max(0,Le.position.z-1.71)),M=s?A(l+.22,f-.09,1.82-Le.position.z):1/0;De*=N(Math.min(v,M-.247),.37,.8)}De=Math.fround(De),L.set(J-_.distanceM.value,le,1,De),ba(X,De)}let ke=-1,ct=0,yt=0,xt=0,ft;function Lt(){if(!Se||L.w<.001)return;const X=bt.geometry,te=_.sun.value,pe=2.21/Math.max(.032,te.z)+3.28;if(L.z=pe,at||(at=new r.WebGLRenderTarget(_e?64:96,_e?144:256,{depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!0,minFilter:r.LinearMipmapLinearFilter,magFilter:r.LinearFilter}),_.stepShadow.value=at.texture,at.texture.name="Footfall",me=new r.Camera,Ce=new r.ShaderMaterial({uniforms:{castBone:_.castBone,sun:_.sun,stepArea:_.stepArea,distanceM:_.distanceM},side:r.DoubleSide,depthTest:!1,depthWrite:!1,vertexShader:`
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
           }`,fragmentShader:"void main(){gl_FragColor=vec4(1.);}"}),Qe=new r.Scene,rt=new r.Mesh(X,Ce),rt.frustumCulled=!1,Qe.add(rt)),_.stepShadow.value=at.texture,X===ft&&$===ke&&te.x===ct&&te.y===yt&&te.z===xt)return;ft=X,ke=$,ct=te.x,yt=te.y,xt=te.z;const Pe=Me.getRenderTarget(),De=Me.getClearAlpha(),l=X.drawRange.start,f=X.drawRange.count;Me.getClearColor(Nt);try{rt.geometry=X,X.setDrawRange(Se.start,Se.count),Me.setRenderTarget(at),Me.setClearColor(0,0),Me.clear(),Me.render(Qe,me)}finally{X.setDrawRange(l,f),Me.setRenderTarget(Pe),Me.setClearColor(Nt,De)}}const Nt=new r.Color,Pt=new r.Vector3;function Bt(X){const te=_e?52:32;return bt?.visible&&bt.geometry.userData.pasture?.states[0]?.pace>0&&!we?Math.max(2,(_e?43:28)-Math.max(0,performance.now()-X)):!Se||L.w<.012||Y||we||Se.kind==="bike"||(Pt.set(L.x,L.y,.89),Pt.distanceTo(Le.position)>(_e?22:30))||(Pt.project(Le),Pt.z>1||Pt.z<-1||Math.abs(Pt.x)>1.14||Math.abs(Pt.y)>1.29)?te:Math.max(2,(_e?43:25)-Math.max(0,performance.now()-X))}return{advance:et,pose:lt,shadow:Lt,get phase(){return $},delay:Bt,get frozen(){return Y},get gait(){return Ue},get subject(){return Se?.kind},get bearing(){return E+(Se?.f<0?Math.PI:0)},pauseCast:Fe,replay:Ae}})(),ta=(()=>{const e=new r.Vector4(0,0,+!_e,0),t=new r.Vector3;_.cityShower={value:e},_.canopy={value:t},_.wetWindow={value:new r.Vector2(1,1)};function o(H){if(H===bo){const be=!oe||Ze||we?1:oe!==11&&_.terrain.value.z<.16?.3:!_e&&[1,3,7].includes(oe)?.58:.76;Cn(H,Gt,_e,be)}H.scissorTest=!1,_.wetWindow.value.set(1,1)}let g,A,z,K,N;const B=()=>Ye[oe].id==="city";function ne(){const H=_e?[784,1620,225]:[2196,4180,582],be=H[0]+H[1]+H[2],Z=new Float32Array(be*4),ce=new Float32Array(be*2);let Se=44421;const $=()=>(Se=Math.imul(1664525,Se)+1013904223>>>0,Se/4294967296);for(let re=0;re<be;re++){if(Z[4*re]=$(),Z[4*re+1]=$(),Z[4*re+2]=$(),Z[4*re+3]=$(),re<H[0]){const Ue=!_e&&re>=900,ze=_e?28:Ue?36:30,Qe=Ue?re-900:re;Z[4*re]=Qe%ze-ze/2,Z[4*re+1]=Math.floor(Qe/ze)-ze/2,Z[4*re+2]=ze,Z[4*re+3]=+Ue}ce[2*re]=re<H[0]?0:re<H[0]+H[1]?1:2,ce[2*re+1]=$()}const J=new r.InstancedBufferGeometry;J.setAttribute("position",new r.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),J.setIndex([0,1,2,0,2,3]),J.instanceCount=be,J.setAttribute("drop",new r.InstancedBufferAttribute(Z,4)),J.setAttribute("kindSeed",new r.InstancedBufferAttribute(ce,2));const le=new r.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!0,forceSinglePass:!0,side:r.DoubleSide,uniforms:{cityShower:_.cityShower,canopy:_.canopy,stepArea:_.stepArea,pixels:_.pixels,period:_.period,distanceM:_.distanceM,shelter:lo.rainShelter},vertexShader:`// One instanced draw. Rainfall is wrapped in horizontal world cells so that
// the wind keeps its direction relative to the street during an orbit.
attribute vec4 drop;
attribute vec2 kindSeed;
uniform vec4 cityShower,stepArea;
uniform vec3 canopy;
uniform vec4 period;
uniform vec2 pixels;
uniform sampler2D shelter;
uniform float distanceM;
varying vec4 tint;
varying vec2 coord;
// Identical impact sequence in the rain vertex shader and pavement shader.
vec3 showerHash(vec2 v){
    vec3 p=fract(v.xyx*vec3(.11369,.13787,.10913));
    p+=dot(p,p.yzx+19.19);
    return fract((p.xxy+p.yzz)*p.zyx);
}

void main(){
    gl_Position=vec4(2.,2.,2.,1.);
    coord=position.xy;
    tint=vec4(0.);
    float t=cityShower.y;
    bool nearBand=kindSeed.x<.5,body=kindSeed.x>1.5;
    float windowSize=nearBand?13.6:36.;
    vec2 eye=cameraPosition.xy+vec2(distanceM,0.);
    vec4 key=drop;
    float direction=kindSeed.y;
    vec2 anchor=windowSize*(drop.xy-.5);
    vec2 st=body?(drop.xy-.5)*vec2(4.66,1.83):
            anchor+windowSize*floor((eye-anchor)/windowSize+.5)-vec2(distanceM,0.);
    if(nearBand){
      bool fine=drop.w>.5;
      float grid=fine?3.43:2.17;
      windowSize=drop.z/grid;
      mat2 rot=mat2(.832,-.554,.554,.832);
      vec2 cell=floor((fine?eye:eye*rot)*grid)+drop.xy;
      vec3 rv=showerHash(cell+(fine?33.73:17.));
      vec2 hit=(cell+.5+(rv.yz-.5)*.507)/grid;
      st=(fine?hit:hit*transpose(rot)/dot(rot[0],rot[0]))-vec2(distanceM,0.);
      key=vec4(rv,fract(rv.y*73.21+rv.z*43.61));
      direction=fract(rv.z*17.3+rv.x*119.);
    }
    float dist=distance(st,cameraPosition.xy);
    float show=body?1.-smoothstep(8.,17.,dist):1.-smoothstep(.38,.5,dist/windowSize);
    if(!nearBand&&!body)show*=smoothstep(1.1,4.2,dist);
    if(show<.006)return;
    float height=-.005;
    if(abs(st.x)<2.5&&abs(st.y)<1.25){
      float hit=textureLod(shelter,.5+st*vec2(.2,.4),0.).r*1.5;
      if(hit>.1)height=hit+.003;
      if(body&&(hit<.565||abs(st.y)>.819))return;
    }
    vec2 offset=st-canopy.xy;
    if(dot(offset,offset)<.311&&key.z<stepArea.w)height=canopy.z-.628*dot(offset,offset);
    float ceiling=nearBand?6.1:11.83;
    float speed=5.8+2.747*key.w;
    float frequency=body?1.72+.53*kindSeed.y:speed/ceiling;
    if(nearBand)frequency=(.63+.69*key.x)*(drop.w>.5?1.22:1.);
    float age=fract((nearBand?2.*key.y:0.)+key.z+t*frequency);
    if(nearBand)ceiling=min(9.2,speed/frequency);
    float fall=(1.-age)*ceiling;
    float wind=.117+.056*sin(.98*t-.47*key.x)+.051*direction;
    vec2 slant=vec2(wind,-.092+.039*sin(.62*t));
    float power=.341+.659*direction*direction;
    float width=.48+.36*power;
    vec3 a,b;
    float opacity;
    float life=age/frequency;
    if(body||life<.139){
       // A low ballistic rebound where the rain hits the car, umbrella
       // or asphalt. Hide the rest of its short cycle below the surface.
       float flight=.057+.082*key.w;
       float q=life/flight;
       if(q>=1.)return;
       float bearing=6.2831853*direction;
       vec2 splash=vec2(cos(bearing),sin(bearing))*(.015+.038*key.w);
       float k=4.905*flight*flight;
       a=vec3(st+splash*q,height+.002+k*q*(1.-q));
       float q2=max(0.,q-.173);
       b=vec3(st+splash*q2,height+.004+k*q2*(1.-q2));
       width=.64+.78*power;
       opacity=(.2+.55*power)*(1.-smoothstep(.19,1.,q));
       if(!body&&height<.05)opacity*=nearBand?.94:.63;
    }else{
       // Variable exposure length, shallow depth of field and light from
       // the amber windows, rather than uniformly bright white stripes.
       float len=(.053+.194*power)*(.78+.31*key.w);
       a=vec3(st+slant*fall,fall+height);
       b=a+vec3(slant,1.)*len;
       opacity=(.078+.225*power)*smoothstep(.03,.27,fall);
       opacity*=1.-smoothstep(ceiling-1.5,ceiling-1.,fall);
    }
    vec4 start=projectionMatrix*viewMatrix*vec4(a,1.);
    vec4 end=projectionMatrix*viewMatrix*vec4(b,1.);
    if(min(start.w,end.w)<.23||abs(start.x)>1.14*start.w||abs(start.y)>1.5*start.w)return;
    vec2 pixelsDiff=(end.xy/end.w-start.xy/start.w)*pixels;
    float size=length(pixelsDiff);
    vec2 along=size>.0001?pixelsDiff/size:vec2(.0,1.);
    float defocus=1.-smoothstep(.4,3.6,start.w);
    width*=min(1.6,max(.87,pixels.y/832.))*(1.+2.51*defocus);
    vec4 clip=mix(start,end,.5+.5*position.y);
    vec2 shift=along*position.y*.70+vec2(along.y,-along.x)*position.x;
    clip.xy+=shift*width*2.*clip.w/pixels;
    gl_Position=clip;
    float windowLight=smoothstep(.5,4.76,-st.y)*(.48+.52*period.z);
    vec3 silver=mix(vec3(.753,.864,.977),vec3(1.,.82,.597),windowLight);
    float intensity=.832+.168*key.y-.326*period.w;
    float opacityScale=smoothstep(.37,1.47,start.w)*(.48+.52*(1.-defocus))*(1.-smoothstep(9.,21.,start.w));
    tint=vec4(silver*intensity,opacityScale*show*opacity*cityShower.x);
}
`,fragmentShader:"varying vec4 tint; varying vec2 coord; void main(){vec2 q=1.-coord*coord;gl_FragColor=vec4(tint.rgb,tint.a*q.x*q.y*(1.+.2*coord.y));}"}),E=new r.Mesh(J,le);return E.frustumCulled=!1,E.name="Slope rain",E.renderOrder=127,E.visible=!1,ut.env.add(E),E}function ee(){const H=new r.BufferGeometry,be=.457;H.setAttribute("position",new r.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0,-be,-be,0,be,-be,0,be,be,0,-be,be,0],3)),H.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]),A=new r.Scene,K=new r.Camera,N=new r.ShaderMaterial({uniforms:{plate:{value:null},pixels:_.pixels,cityShower:_.cityShower},depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 uvLens;void main(){uvLens=.5+.5*position.xy;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`// A thin wet perimeter on the lens. No world-space material samples here.
// The central field and the interface are never softened by condensation.
varying vec2 uvLens;
uniform vec4 cityShower;
uniform vec2 pixels;
uniform sampler2D plate;
vec3 lensSeed(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1077,.103,.0973));
    a+=dot(a,a.yzx+33.11);
    return fract((a.xxy+a.yzz)*a.zyx);
}
float hazeCloud(vec2 p){
    vec2 b=floor(p),r=fract(p);
    r=r*r*(3.-2.*r);
    return mix(mix(lensSeed(b).x,lensSeed(b+vec2(1.,0.)).x,r.x),
               mix(lensSeed(b+vec2(0.,1.)).x,lensSeed(b+vec2(1.,1.)).x,r.x),r.y);
}
vec4 lensBead(vec2 p,float density,float t,float weight,float offset){
    vec2 g=p*density;
    vec2 cell=floor(g);
    vec3 key=lensSeed(cell+offset);
    float clock=t*(.065+.124*key.y)+key.z*9.3;
    float run=smoothstep(.41,.87,fract(clock));
    float fall=run+floor(clock);
    float slide=key.y>.71?1.:0.;
    float live=smoothstep(.0,.056,fract(clock))*(1.-smoothstep(.847,1.,fract(clock)));
    vec2 b=fract(g)-.5-(key.xy-.5)*vec2(.587,.362);
    b.y+=(run-.52)*.377*slide;
    b.x-=sin(fall*3.8)*.033*slide;
    float radius=(.026+.14*pow(key.z,3.3))*weight;
    float tail=slide*.15+slide*.37*sin(run*3.14159);
    b.y*=1.-tail;
    b.x+=radius*.122*sin((b.y/max(radius,.01))*3.+key.z*62.);
    b.x*=1.+.127*smoothstep(-radius,radius,b.y);
    float s=length(b);
    float soft=.38*radius+.65*density/pixels.y;
    float mask=(1.-smoothstep(max(.0,radius-soft),radius+soft,s));
    mask*=mix(.71+.29*key.x,live,slide)*smoothstep(.22,.54,key.z+.117*key.x);
    return vec4(b/max(radius,s),mask,radius/density);
}
void main(){
   vec2 uv=uvLens,axis=uv-.5;
   vec2 ar=vec2(pixels.x/pixels.y,1.);
   vec2 p=axis*ar;
   vec2 texel=1./pixels;
   vec2 a=abs(axis);
   float border=max(a.x,a.y);
   float corner=smoothstep(.332,.673,length(axis));
   float dew=smoothstep(.341,.501,border+.054*corner);
   float t=cityShower.y;
   float shoulder=smoothstep(.312,.472,border+.061*corner);
   if(shoulder<.001)discard;
   float vapor=hazeCloud(p*7.41+vec2(.049*t,.108*sin(t*.369)));
   float tiny=hazeCloud(p*37.25+vec2(.057,.009*t));
   float cloud=clamp(.17+.56*corner+.58*(vapor-.37)+.25*(tiny-.53),0.,1.);
   float fog=(.19+.93*cloud)*dew*(.83+.17*cos(t*.73+uv.x*3.9+uv.y));
   float field=shoulder*(.3+.7*dew);
   vec4 d=lensBead(p+vec2(.026,-.037),10.1,t,.988,1.);
   vec4 b=lensBead(p*mat2(.995,-.097,.097,.995)+vec2(.012,.091),26.7,t,1.04,23.8);
   if(d.z<b.z*.87)d=b;
   if(cityShower.z>.5){
      vec4 pin=lensBead(p,54.6,t,.91,37.2);
      if(d.z<pin.z*.58){d=pin;d.z*=.612;}
   }
   d.z*=field;
   float depth=dot(d.xy,d.xy);
   float core=1.-smoothstep(.64,1.07,depth);
   vec2 n=vec2(d.x,d.y*.93);
   vec2 v=uv-d.z*n*(.006+1.57*d.w)/ar;
   vec2 radius=texel*(.58+min(1.8,pixels.y/726.)*(4.11*fog+1.4*d.z));
   vec3 sharp=texture2D(plate,uv).rgb;
   vec3 wet=texture2D(plate,v).rgb;
   vec3 scatter=.25*(
        texture2D(plate,v+radius*vec2(.831,.377)).rgb+
        texture2D(plate,v+radius*vec2(-.72,.638)).rgb+
        texture2D(plate,v+radius*vec2(.461,-.84)).rgb+
        texture2D(plate,v+radius*vec2(-.661,-.597)).rgb);
   vec3 milky=mix(wet,scatter,.78);
   float light=dot(milky,vec3(.21,.72,.07));
   float cover=clamp(fog*.928*(1.-.87*d.z),0.,.921);
   vec3 c=mix(sharp,mix(milky,vec3(.69,.773,.851)*(.34+.66*light),.315+.121*corner),cover);
   vec2 hit=n-vec2(-.264,.483);
   float star=exp2(-14.*dot(hit,hit));
   float lower=smoothstep(.18,.96,-n.y)*core;
   vec3 bead=mix(wet,scatter,.479)*(.795+.11*core+.27*lower);
   bead+=vec3(.86,.928,1.)*(.277*star+.104*lower+.051*depth)*(.44+.83*light);
   c=mix(c,bead,.86*d.z);
   gl_FragColor=vec4(mix(sharp,c,cityShower.x),1.);
}
`});const Z=new r.Mesh(H,N);Z.frustumCulled=!1,Z.name="Reykjavik wet optics",A.add(Z)}function O(H,be){const Z=H||!B()?0:be,ce=pt.matches?1.71:Eo,Se=we?.story?.pulse||we?.strength||0;e.set(Z,ce,+!_e,Z*(1-r.MathUtils.smoothstep(Se,.04,.69))),lo.rainFrame(Z,ce),g&&(g.visible=!1)}function xe(){if(e.x<=.001)return;const H=bt?.geometry?.userData.cast;H?.kind==="rain"&&_.stepArea.value.w>.001?(t.set(H.X-.212,H.Y+.09,1.946).applyMatrix4(_.castBone.value[4]),t.x-=_.distanceM.value):t.set(-100,-100,2)}function se(){e.x<=.001||(g??=ne(),g.visible=!0)}function ie(){if(g&&(g.visible=!1),e.w<=.002)return;A||ee(),(!z||z.image.width!==Gt.x||z.image.height!==Gt.y)&&(z?.dispose(),z=new r.FramebufferTexture(Gt.x,Gt.y),z.name="Rain plate",z.minFilter=z.magFilter=r.LinearFilter,N.uniforms.plate.value=z);const H=Me.autoClear,be=e.x;e.x=e.w;try{Me.state.activeTexture(Me.getContext().TEXTURE0),Me.copyFramebufferToTexture(z),Me.autoClear=!1,Me.render(A,K)}finally{e.x=be,Me.autoClear=H}}function L(){g&&(g.visible=!1),z&&(z.dispose(),z=null,N.uniforms.plate.value=null),O(!0,0)}return{set:O,shelter:xe,air:se,finish:ie,release:L,pavement:o}})(),rn=(()=>{const e=new URLSearchParams(location.search).get("localReflections"),t=e==="cast",o=e==="set";let g=e==="off";const A=e==="review"?document.createElement("button"):null,z=A&&document.createElement("button"),K=A&&document.createElement("button");if(A){const Y=document.createElement("div");Y.id="return-kit",Y.setAttribute("role","group"),Y.setAttribute("aria-label","近景反射对照"),z.id="return-pause",z.type=K.type="button",K.id="return-repeat",z.hidden=K.hidden=!0,z.title="暂停或继续人物动作，仍可绕车查看",K.title="在当前机位重播人物经过的动作",K.textContent="重播动作",z.addEventListener("click",Ae=>{Ae.stopPropagation(),Zt.pauseCast(),ko()}),K.addEventListener("click",Ae=>{Ae.stopPropagation(),Zt.replay(),ko()});const Ie=()=>{A.textContent=g?"R  ·  近景反射  关":"R  ·  近景反射  开",A.setAttribute("aria-pressed",String(!g)),A.style.color=g?"#d4d9df":"#ffdc94"};A.id="local-return",A.type="button",A.hidden=!0,A.title="切换车漆和玻璃的近景反射 (R)",A.setAttribute("aria-keyshortcuts","R"),Ie(),A.addEventListener("click",Ae=>{Ae.stopPropagation(),g=!g,Ie(),ko()}),window.addEventListener("keydown",Ae=>{Ae.code!=="KeyR"||A.hidden||!A.getClientRects().length||Ae.defaultPrevented||Ae.repeat||Ae.ctrlKey||Ae.altKey||Ae.metaKey||Ae.target?.matches?.("input,textarea,[contenteditable]")||(Ae.preventDefault(),A.click())}),Y.append(A,z,K),document.body.appendChild(Y)}const N=_e?256:448,B=N/2,ne=Array.from({length:3},()=>new r.Vector4),ee=Array.from({length:3},()=>new r.Vector4),O=new r.Vector4(0,0,0,0),xe=new r.Color,se=new r.Vector3(0,0,1),ie=-Math.PI*.5,L={city:[["Rain house",-6.27,-5.915,ie,16.8,9.2,7.23],["Rain house",1.01,-9.075,Math.PI,8.28,8.65,15.6]],pier:[["Green boathouse",-16.684,-5.304,ie-.469,13.97,6.34,6.44],["Net loft",10.91,-8.993,-.19,7.38,6.78,14.28]],town:[["Wood rail",-1.28,-4.29,ie,6.67,2.39,1.52],["Lupines",-5.48,-4.9,-2.4,3.37,1.63,2.11,1]],skogar:[["Rope",-2.28,-4.44,ie,9,2.08,2.14],["Moss",-3.9,-5.34,-2.2,3.31,1.57,1.94]],reynis:[["Foreshore",-1.63,-8.51,ie,7.73,3.35,2.52],["Basalt columns",-9.25,-11.84,-2.15,19.18,4.3,10.46]],land:[["Obsidian",-3.26,-3.53,-2.31,4.54,1.55,2.47]],thing:[["Fence",-4.12,6.98,-ie,17.82,1.48,1.95],["Horse group",7.03,-12.29,-1.211,18.8,3.88,12.71,1]],arnar:[["Path",4.79,-3.34,ie,13.06,1.57,1.96],["Grass",-2.58,4.14,2.13,3.51,1.39,2.15,1]],kirk:[["Icelandic goat",.97,4.11,1.58,5.35,1.77,2.24,1],["Wildflowers",1.73,3.87,1.14,4.86,1.68,2.25,1]],lava:[["Crust",8.58,9.2,.82,4.09,1.25,2.36]]};let H,be,Z,ce,Se,$="",J,le,E,re,Ue,ze=-1;const Qe=()=>Math.floor(_.seconds.value*(_e?8:16));function rt(){H=new r.WebGLRenderTarget(N,N,{generateMipmaps:!0,minFilter:r.LinearMipmapLinearFilter,magFilter:r.LinearFilter,depthBuffer:!0,depthTexture:new r.DepthTexture(N,N,r.UnsignedIntType)}),H.texture.name="Iceland reflected scenery",H.depthTexture.name="Iceland reflected range",H.scissorTest=!0,be=new r.Scene,Z=new r.Mesh(bt.geometry,bt.material),Z.frustumCulled=!1,be.add(Z),ce=new r.OrthographicCamera,ce.up.copy(se)}function at(Y,Ie,Ae,Fe,Be,ae,et){const Te=.5*ae-.128;ne[Y].set(Ie,Ae,Te,et),ee[Y].set(Math.cos(Fe),Math.sin(Fe),1/Be,1/ae)}function me(Y,Ie){const{x:Ae,y:Fe,z:Be,w:ae}=ne[Y],{x:et,y:Te,z:mt,w:it}=ee[Y];ce.left=-.5/mt,ce.right=.5/mt,ce.top=.5/it,ce.bottom=-.5/it,ce.near=.02,ce.far=ce.near+ae*2,ce.position.set(Ae-(ae+ce.near)*et,Fe-(ae+ce.near)*Te,Be),ce.lookAt(Ae,Fe,Be),ce.updateProjectionMatrix(),ce.updateMatrixWorld(),H.viewport.set(Y===2?B:0,Y===1?B:0,Y===1?N:B,B),H.scissor.copy(H.viewport),Me.setRenderTarget(H),Me.clear(),Z.geometry.setDrawRange(Ie.start,Ie.count),Me.render(be,ce)}function Ce(Y){const Ie=r.MathUtils.clamp(Y.x,-1.72,1.72),Ae=r.MathUtils.clamp(Y.y,-.49,.49),Fe=Y.x-Ie,Be=Y.y-Ae,ae=Math.max(.001,Math.hypot(Fe,Be)),et=Fe/ae,Te=Be/ae,mt=Le.position.x-Ie,it=Le.position.y-Ae,W=mt*et+it*Te-.334,y=r.MathUtils.smoothstep(W,-.15,1.61),U=(it*et-mt*Te)*y,R=Math.atan2(U,ae-.334+Math.max(W,0));return Math.atan2(Te,et)-1.04*Math.tanh(R/1.04)}function ye(Y,Ie){if(O.set(0,0,0,0),A){const d=!!(Y||Ze||we||!st||!L[Ye[oe].id]);A.hidden!==d&&(A.hidden=d);const b=d||pt.matches||!bt?.visible||!bt.geometry.userData.cast;z.hidden!==b&&(z.hidden=K.hidden=b),!b&&z.getAttribute("aria-pressed")!==String(Zt.frozen)&&(z.textContent=Zt.frozen?"继续动作":"暂停人物",z.setAttribute("aria-pressed",String(Zt.frozen)))}if(g||Y||Ie<1e-4||!bt?.visible||!L[Ye[oe].id]){lo.incident?.(null,null,ne,ee,O);return}const Ae=Ye[oe].id,Fe=Lo.get(Ae),Be=Fe.mesh,ae=Be.userData.cast,et=_.distanceM.value,Te=L[Ae],mt=Ae+"/"+Math.round(so*36),it=!t&&(Be!==Se||$!==mt);let W=!1;const y=_.stepArea.value;if(ae&&!o&&y.w>.001){const d=ae.kind==="bike",b=Math.hypot(y.x,y.y),j=(1-r.MathUtils.smoothstep(b,_e?12:21,_e?19:32))*Ie;if(j>.001){const q=Ce(y),Q=d?2.68:2.225,Re=d?2.1:2.269;at(0,y.x,y.y,q,Q,Re,d?1.45:1.14),O.x=j*y.w,W=Ue===void 0||Math.abs(Math.sin(q-Ue))>1e-5||Math.cos(q-Ue)<0||Be!==J||et!==E||le!==Zt.phase||re!==so}}const U=[];if(!t)for(let d=0;d<Te.length;d++){const[b,j,q,Q,Re,ve,Ve,Ee]=Te[d],Oe=Fe.parts.find(lt=>lt.label===b);Oe&&(at(d+1,j-et,q,Q,Re,ve,Ve),O.setComponent(d+1,Ie),(it||Ee&&ze!==Qe()&&!pt.matches&&(!_e||Be.userData.pasture)&&!we)&&U.push([d+1,Oe]))}if(H||rt(),O.w=e==="mask"?2:1,lo.incident(H.texture,H.depthTexture,ne,ee,O),!W&&!U.length)return;ze=Qe(),Z.geometry=Be;const R=Be.drawRange.start,V=Be.drawRange.count,a=Me.getRenderTarget(),n=Me.getClearAlpha(),S=Me.autoClear;Me.getClearColor(xe);try{Me.autoClear=!1,Me.setClearColor(0,0);for(const[d,b]of U)me(d,b);if(W){const d=y.w;try{y.w=1,me(0,ae)}finally{y.w=d}}}finally{Be.setDrawRange(R,V),Me.setRenderTarget(a),Me.setClearColor(xe,n),Me.autoClear=S}it&&(Se=Be,$=mt),W&&(Ue=Math.atan2(ee[0].y,ee[0].x),J=Be,le=Zt.phase,E=et,re=so)}function Je(){A&&(A.hidden=!0),O.set(0,0,0,0),lo.incident?.(null,null,ne,ee,O),Se=J=void 0,$="",H&&(H.dispose(),H=Z=ce=be=null)}return{clear:Je,update:ye}})(),Lo=new Map;let bt,ra,ia;function cn(){return new r.Mesh(new r.BufferGeometry,new r.RawShaderMaterial({glslVersion:r.GLSL3,uniforms:_,side:r.DoubleSide,blending:r.NoBlending,vertexShader:`
precision highp float;
precision highp int;
precision highp sampler2D;
uniform vec3 cameraPosition;
#define texture2D texture
#define attribute in
#define varying out
uniform mat4 projectionMatrix,viewMatrix;
in vec3 position,normal;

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


 uniform highp sampler2D stockJoints;
 mat4 stockBasis(int i){
    return mat4(texelFetch(stockJoints,ivec2(0,i),0),texelFetch(stockJoints,ivec2(1,i),0),
                texelFetch(stockJoints,ivec2(2,i),0),texelFetch(stockJoints,ivec2(3,i),0));
 }
 mat4 stockSkin(float key){
    int word=int(-key-256.);
    int a=word>>16,b=(word>>8)&255;
    float t=float(word&255)/255.;
    mat4 m=stockBasis(a);
    if(t>.0&&a!=b)m=m*(1.-t)+stockBasis(b)*t;
    return m;
 }

        attribute vec4 stone;
        attribute vec4 milled;
        attribute vec2 living;
        varying vec4 tone;
        varying vec3 restCoat;
        varying vec2 die;
        varying vec3 world,normalFace;
        varying float cavity,coverage;
        void main(){
          tone=stone;cavity=living.x;normalFace=normal;restCoat=vec3(position.y,850.-position.z,0.);
          die=vec2(milled.w*.001,-living.y);
          if(stone.a>2.5&&stone.a<6.9)restCoat=milled.xyz*vec3(.001,1./16384.,1./16384.);
          if(stone.a>8.5&&stone.a<16.5)restCoat=milled.xyz*.001;
          vec3 p=position;
          coverage=1.;
          if(living.y<=-256.){
  if(bake>.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  mat4 skin=stockSkin(living.y);p=(skin*vec4(p,1.)).xyz;normalFace=mat3(skin)*normal;restCoat.z=skin[0].w;if(stone.a>70.5)restCoat=position;coverage=1.-skin[1].w;if(coverage<.001){gl_Position=vec4(2.,2.,2.,1.);return;}if(stone.a>49.5&&stone.a<59.5){float wave=sin(seconds*1.86+position.x*.015+position.y*.024);p.xy+=stone.z*stone.z*vec2(.027*grassWind+.009*wave,.018*grassWind+.004*wave);}
}else if(living.y<-.5){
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
        }`,fragmentShader:`
precision highp float;
precision highp int;
precision highp sampler2D;
uniform vec3 cameraPosition;
#define texture2D texture
#define varying in
layout(location=0) out highp vec4 pc_fragColor;
#define gl_FragColor pc_fragColor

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
        varying vec3 restCoat;
        varying vec2 die;
        varying vec3 world,normalFace;
        varying float cavity,coverage;
        const vec3 matSet=vec3(1.,.0,1.);
// Static hard surfaces share the actual, mip-filtered local sky. No
// history buffer, extra cube capture or full-screen material G-buffer.
uniform sampler2D landmark,micro;
uniform vec3 axisF;
float sqrM(float x){return x*x;}
float lumM(vec3 c){return dot(c,vec3(.235,.663,.102));}
float pow5M(float x){float a=x*x;return a*a*x;}
float partsHash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
   v+=dot(v,v.yzx+19.19);
   return fract((v.x+v.y)*v.z);
}
// Surface gradient of a real height (metres). The UV sheet can flip or
// change scale on an end gable. Derivatives stay in the physical frame.
vec3 reliefM(vec3 n,float height,float limit){
   vec3 a=dFdx(world),b=dFdy(world);
   vec3 t=cross(b,n),b2=cross(n,a);
   float den=dot(a,t);
   vec3 g=(dFdx(height)*t+dFdy(height)*b2)*sign(den)/max(4.e-9,abs(den));
   g*=matSet.x;
   return normalize(n-g*inversesqrt(1.+dot(g,g)/(limit*limit)));
}
float aaSeam(float dist,float wid,float footprint){
   float r=wid+footprint*.65;
   return (1.-smoothstep(max(0.,wid-footprint*.72),r+.00001,dist))*wid/max(wid,footprint*.47);
}
// Distance to the outside of the closest physical casing in the
// facade atlas. Only exterior distance is needed, including for shadow.
float surroundM(vec2 uv0,vec2 pivot,vec2 radiusM){
   vec2 delta=max(abs(uv0-pivot)-radiusM,vec2(.0));
   return sqrt(dot(delta,delta));
}
float frameAO(vec2 pix,bool green,bool side){
   float distM;
   if(green){
     if(side){
        vec2 pivot=vec2(pix.x<1285.?1205.:1365.,pix.y<302.5?219.5:385.5);
        distM=surroundM(pix,pivot,vec2(39.,56.));
     }else{
        bool upper=pix.y<318.5;
        float col=pix.x<353.?246.:pix.x<565.?460.:pix.x<767.||!upper?670.:864.;
        distM=surroundM(pix,vec2(col,upper?250.:389.5),vec2(43.,upper?53.:55.));
        distM=min(distM,surroundM(pix,vec2(863.5,411.),vec2(52.5,84.)));
     }
   }else if(side){
      distM=surroundM(pix,vec2(1294.,172.),vec2(43.,45.));
   }else{
      float col=pix.x<469.5?335.:pix.x<736.5?604.:869.;
      distM=min(surroundM(pix,vec2(col,304.5),vec2(44.,50.5)),surroundM(pix,vec2(159.5,380.),vec2(44.,89.)));
   }
   vec2 fringe=exp2(vec2(-.244,-.042)*distM);
   return 1.-dot(fringe,vec2(.324,.109));
}
float castM(vec3 n){
   if(bake>.5)return 1.;
   vec2 uv=.5+(world.xy+n.xy*.068-sun.xy*((world.z+.046)/max(.048,sun.z)))/60.;
   float outside=smoothstep(.413,.49,max(abs(uv.x-.5),abs(uv.y-.5)));
   float h=textureLod(shadowField,uv,1.18).r*5.;
   return 1.-.73*smoothstep(.08,.55,h-world.z)*(1.-outside);
}
vec3 skyM(vec3 r,float rough){
   float yaw=atan(dot(r.xy,vec2(axisF.y,-axisF.x)),dot(r.xy,axisF.xy)+.000001);
   float v=.58-asin(clamp(r.z,-1.,1.))*.956023;
   vec2 uv=vec2(.5+yaw*.15915494,clamp(v,.018,.979));
   vec3 sky=textureLod(landmark,uv,clamp(1.1+rough*8.25,1.,8.53)).rgb;
   float land=smoothstep(-.27,.093,r.z);
   vec3 hemisphere=mix(vec3(.158,.139,.113),vec3(.613,.711,.82),land);
   vec3 light=mix(hemisphere,sky,.68-.28*rough);
   light+=vec3(.142,.151,.184)*smoothstep(.008,.352,r.z)*(.94-.39*rough);
   return light*light;
}
// Conductor or dielectric F0, perceptual roughness, GGX distribution,
// Schlick Fresnel and correlated visibility. Cloud attenuation only on
// the direct component. AO damps cavity bounce, never the sun twice.
vec3 pbrM(vec3 pigment,vec3 n,vec3 v,float rough,float metal,float ao,float glaze,float direct){
   vec3 r=reflect(-v,n);
   float nv=clamp(dot(n,v),.004,1.),nl=max(dot(n,sun),0.);
   vec3 h=normalize(v+sun+vec3(0.,.0,1.e-7));
   float nh=clamp(dot(n,h),0.,1.),hv=clamp(dot(h,v),0.,1.);
   float vis=castM(n);
   float k=clamp(direct,0.,1.22)*vis*(1.-period.w*.983);
   float hemi=.53+.47*n.z;
   vec3 ice=vec3(.621,.742,.926)*(.69+.17*hemi+.144*period.y);
   vec3 light=vec3(1.,.768,.541)*(.9+.29*period.y);
   vec3 paint=max(pigment,vec3(.014));paint*=paint;
   float damp=glaze*(1.-metal*.81);
   vec3 f0=mix(vec3(.039+.029*damp),mix(paint,vec3(.741,.761,.787),.41+.18*lumM(pigment)),metal);
   vec3 F=f0+(1.-f0)*pow5M(1.-hv);
   vec3 Fs=f0+(max(vec3(1.-.883*rough),f0)-f0)*pow5M(1.-nv);
   rough=clamp(rough+matSet.y,.16,.93);
   ao=clamp(1.-(1.-ao)*matSet.z,.19,1.);
   // Geometric specular AA. Curvature below a pixel becomes roughness,
   // including the thin reflected horizon on cylindrical handrails.
   float variance=min(.075,.37*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));
   float a=max(.031,rough*rough),a2=a*a+variance;
   rough=sqrt(sqrt(a2));
   float d=1.+(a2-1.)*nh*nh;
   float D=a2/(3.14159*d*d+.000014);
   float G=.5/max(.002,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
   float highlight=D*G;
   vec3 spec=F*highlight/(1.+highlight*.481);
   vec3 diffuse=paint*(1.-metal*.938)*(1.-damp*.158);
   vec3 amb=diffuse*(.327+.517*hemi)*ice*ao;
   vec3 refl=skyM(r,rough)*Fs*mix(.48,1.,ao)*(.746+.963*(1.-rough));
   vec3 beam=(diffuse*(1.-F)+spec*1.72)*nl*light*k*1.27;
   vec3 color=sqrt(max(vec3(0.),amb+refl+beam));
   color*=period.x*vec3(1.045,.933,.858)+period.y+period.z*vec3(.993,.806,.804)+period.w*vec3(.243,.338,.511);
   float high=max(color.r,max(color.g,color.b));
   if(high>.799)color*=(.799+.193*(1.-exp(-5.18*(high-.799))))/high;
   return color;
}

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
if(mirrorLand>.5||bake>.5){
   bool house=abs(tone.a-9.)<.38||abs(tone.a-11.)<.38||(tone.a>13.5&&tone.a<16.5);
   bool bar=tone.a>2.5&&tone.a<6.9;
   if(house||bar){
      bool pane=house&&abs(tone.z-2.)<.15;
      bool tin=house?abs(tone.z-1.)<.15:abs(tone.a-4.)<.31;
      vec3 albedo=tone.rgb;
      if(house){
         albedo=tone.a>13.5?texture2D(boathouse,tone.xy,.32).rgb:texture2D(sheepSide,tone.xy,.32).rgb;
         if(tone.a>14.5&&tone.z<.25){
            vec3 hue=tone.a<15.5?vec3(.78,.765,.71):vec3(.313,.473,.566);
            albedo=mix(albedo,hue*clamp(.31+lumM(albedo)*2.6,.21,1.39),smoothstep(.002,.047,albedo.g-albedo.r));
         }
         if(port.x==7.&&!pane){
            if(tin)albedo=mix(vec3(.33,.37,.39)*(.55+.83*lumM(albedo)),albedo,.32);
            else if(tone.z<.5)albedo=mix(albedo,vec3(.457,.183,.114)*(.788+.64*lumM(albedo)),.42);
         }
         if(die.x>5.99)albedo=mix(albedo,vec3(.339,.321,.282),.691);
      }
      vec3 sky=vec3(.647,.754,.87)*(.87+.211*N.z);
      vec3 c=albedo*(sky+vec3(.541,.416,.273)*wash*localSun);
      if(tin||pane){
         vec3 r=reflect(-V,N);
         float shininess=clamp(.163+.48*max(0.,r.z)+.25*pow5M(1.-abs(dot(N,V))),.17,.879);
         c=mix(c,vec3(.568,.654,.748)*shininess,tin?.58:.27);
      }
      c*=cavity*(.72+.28*smoothstep(.0,.28,world.z));
      c*=period.x*vec3(1.06,.919,.846)+period.y+period.z*vec3(.984,.815,.778)+period.w*vec3(.241,.329,.508);
      if(pane)c+=vec3(1.,.681,.321)*smoothstep(.02,.148,albedo.r-albedo.b)*smoothstep(.22,.606,lumM(albedo))*(.277+.48*period.w);
      if(bar&&tone.a>5.85)c+=vec3(1.,.754,.372)*(.806*period.w+.416*period.z+.19*period.x);
      gl_FragColor=vec4(pow(max(cloudReturn(c,localKey,wash),.0),vec3(2.2)),coverage);
      return;
   }
}

          if(tone.a>70.5){
    if(coverage<.999&&coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
    vec3 n=normalize(normalFace);
    if(dot(n,V)<0.)n=-n;
    float fleece=1.-step(72.5,tone.a);
    float eye=step(75.5,tone.a);
    vec3 coat=tone.rgb;
    if(tone.a<74.5){
      coat=texture2D(sheepSide,tone.xy,-.47).rgb;
      if(fleece<.5){
        vec2 cheek=vec2(.587-.55*restCoat.y,.219+(.91-restCoat.z)*.864);
        vec3 fur=texture2D(sheepSide,cheek).rgb;
        float clean=smoothstep(.16,.34,coat.r);
        float face=smoothstep(.56,.644,restCoat.x)+.964*step(.096,abs(restCoat.y));
        coat=mix(fur*.971,coat,clean*clamp(face,0.,1.));
      }else{
        vec3 local=restCoat;
        vec2 st=vec2(.575-local.y*.674+.036*sin(16.*local.z+.83*local.y),.218+(.888-local.z)*.582);
        st.y=clamp(st.y,.213,.631);
        float axis=smoothstep(.319,.489,abs(local.x))*(1.-smoothstep(.083,.193,abs(local.y)));
        if(tone.a>71.5)axis=.0;
        vec3 ruff=texture2D(sheepSide,st,-.24).rgb;
        coat=mix(coat,ruff,axis);
        coat*=mix(vec3(.976,.919,.853),vec3(1.083,1.055,.962),tone.b);
        float lock=.903+.097*cos(tone.x*424.+1.46*sin(55.*tone.y+31.*tone.x));
        coat*=mix(1.,lock,1.-smoothstep(.001,.013,fwidth(tone.x)));
      }
    }
    float S=clamp(dot(n,sun),0.,1.);
    float edge=pow(1.-max(dot(n,V),0.),2.4);
    vec3 light=vec3(.678,.743,.811)*(.84+.206*n.z)+vec3(1.,.803,.603)*localSun*(.169+.704*S+.128*n.z);
    vec3 c=coat*light*cavity;
    c+=vec3(1.,.747,.475)*localSun*edge*(.065+.397*fleece)*(.35+.65*max(0.,dot(-V,sun)));
    c+=eye*vec3(.55,.613,.69)*pow(max(0.,dot(reflect(-V,n),sun)),23.);
    c*=.438+.562*smoothstep(.004,.236,world.z);
    c=mix(c,vec3(.523,.549,.569),.163*smoothstep(6.,42.,depth));
    c*=period.x*vec3(1.065,.946,.897)+period.y+period.z*vec3(.985,.764,.673)+period.w*vec3(.286,.354,.487);
    c=localBounce(cloudReturn(c,localKey,S),n);
    gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(max(c,vec3(.0)),vec3(2.2)):c,1.);
    return;
}

if(tone.a>29.5){
    if(coverage<.999&&coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
    vec3 n=normalize(normalFace);
    if(dot(n,V)<0.)n=-n;
    bool goat=port.x==6.;
    vec3 coat=tone.rgb;
    float S=clamp(dot(n,sun),0.,1.);
    float edge=pow(clamp(1.-dot(n,V),0.,1.),3.);
    float sss=.46+.54*max(0.,dot(-V,sun));
    if(tone.a>64.5){
       coat=texture2D(lockWool,tone.xy).rgb;
       coat=mix(coat,goat?vec3(.528,.381,.256):vec3(.36,.188,.115),smoothstep(.39,.67,coat.b));
    }else if(tone.a>63.5){
       coat=texture2D(lockWool,tone.xy).rgb;
       float h=dot(coat,vec3(.28,.57,.15));
       float k=sin(457.*tone.x+9.*tone.y)+.42*sin(1389.*tone.x);
       coat=mix(coat,vec3(.51,.427,.358),.22+.61*smoothstep(.58,.79,h));
       coat*=max(.56,.865+.063*k);
    }else if(tone.a<59.5){
       vec2 uv=tone.xy;
       float slot=mod(floor(tone.a+.5),10.);
       bool mane=tone.a>49.5;
       bool face=!mane&&tone.a>39.5;
       float tear=0.;
       // Compensate for the different head and shoulder proportions of
       // the chosen turnarounds without changing the skinning coordinates.
       vec2 xy=uv*vec2(1774.,887.);
       vec2 front=vec2(178.,0.);
       if(goat){
         if(!mane){
           xy.x+=0.;
           xy.y+=0.;
         }
         front=vec2(178.+restCoat.x*1.01,restCoat.y+1.);
       }else{
         xy.x+=0.;
         xy.y+=0.;
         front=vec2(184.+restCoat.x,restCoat.y+2.);
       }
       if(face){
           vec2 eye=goat?vec2(456.,145.):vec2(469.,139.);
           vec2 delta=xy-eye;
           float socket=1.-smoothstep(10.,18.,length(delta*vec2(.84,1.2)));
           xy.y-=socket*(13.4+delta.y*.39)*restCoat.z;
           vec2 wet=(delta-vec2(goat?.55:1.2,-1.9))*vec2(.69,1.);
           tear=exp2(-dot(wet,wet)*.46)*(1.-restCoat.z)*(1.-tone.b);
       }
       coat=texture2D(lockWool,xy/vec2(1774.,887.),-.36).rgb;
       if(face){
          // Same projection on both sides of the nose, independent of view.
          vec3 blaze=texture2D(lockWool,front/vec2(1774.,887.),-.37).rgb;
          coat=mix(coat,blaze,tone.b)+vec3(.369,.414,.455)*tear*(.58+S*.42);
       }else if(!mane&&tone.b<-.002){
          // Select the actual chest, excluding the muzzle and the projecting beard.
          float h=smoothstep(128.,535.,restCoat.y);
          vec2 chest=goat?vec2(178.+.754*restCoat.x+19.*(1.-h),372.+131.*h):
             vec2(184.+.795*restCoat.x,317.+(.51*(clamp(restCoat.y,134.,497.)-134.)));
          coat=mix(coat,texture2D(lockWool,chest/vec2(1774.,887.)).rgb,-tone.b*.968);
       }else if(!mane&&tone.b>.002){
          vec2 rear=vec2(1596.+restCoat.x*.818,clamp(354.+(restCoat.y-354.)*.821,241.,522.));
          coat=mix(coat,texture2D(lockWool,rear/vec2(1774.,887.)).rgb,min(1.,tone.b*1.03));
       }
       // A narrow dorsal parting ties the two sheets together over the withers.
       if(!goat&&mane&&restCoat.y<265.){
          vec2 scalp=vec2(1588.+restCoat.x,clamp(restCoat.y,72.,210.));
          float k=(1.-smoothstep(3.,54.,abs(restCoat.x)))*(1.-smoothstep(176.,265.,restCoat.y));
          coat=mix(coat,texture2D(lockWool,scalp/vec2(1774.,887.)).rgb,k*.72);
       }
       float h=dot(coat,vec3(.242,.67,.088));
       // A different coat identity per member, with the texture detail
       // and changing curvature of the original hide preserved.
       if(!goat){
          float grey=face?0.:smoothstep(.54,.71,min(coat.r,min(coat.g,coat.b)))*(1.-smoothstep(.018,.068,abs(coat.r-coat.b)));
          coat=mix(coat,mane?vec3(.19,.153,.132):vec3(.36,.188,.115),grey*.93);
          h=dot(coat,vec3(.242,.67,.088));
          // Fore and hind stockings retain the same dark base under grazing
          // light. Prevent grey pixels between legs bleeding onto the cannon.
          if(!face&&!mane&&restCoat.y>498.){
             float pin=smoothstep(498.,598.,restCoat.y);
             coat=mix(coat,vec3(.141,.119,.117)*(.883+.63*min(h,.32)),pin*.91);
             h=dot(coat,vec3(.242,.67,.088));
          }
          float d=mix(.84,1.,smoothstep(.04,.28,h));
          if(slot>.5){
             vec3 light=vec3(.85,.77,.631);
             vec3 chestnut=vec3(.53,.273,.133);
             vec3 black=vec3(.166,.143,.132);
             float detail=clamp(.60+1.41*h,.49,1.33);
             if(slot<1.5)coat=mane?light*detail:chestnut*detail;
             else if(slot<2.5)coat=(mane?black:vec3(.302,.207,.161))*detail;
             else if(slot<3.5){
                vec2 p=(uv-vec2(.514,.38))*vec2(11.,8.7);
                float a=length(p*vec2(1.09,.66))+.24*sin(p.y*3.+p.x)+.22*sin(3.*p.x);
                coat=(mane?light:mix(vec3(.415,.207,.143),light,1.-smoothstep(.96,1.11,a)))*detail;
             }else if(slot<4.5)coat=(mane?black:vec3(.69,.562,.425))*detail;
             else coat=vec3(.21,.172,.167)*detail;
          }
          coat*=1.12*d;
          if(slot<.5)coat+=vec3(.022,.017,.011)*(1.-smoothstep(.13,.53,h));
       }else{
          // Continuous stockings wrap both sides of the tapered limbs.
          float stocking=smoothstep(581.,655.,restCoat.y);
          if(!mane&&stocking>.0){
             vec3 shin=vec3(.223,.179,.159);
             float m=.86;
             coat=mix(coat,shin*(.81+.48*clamp(h,.03,.63)),stocking*m);
          }
          if(!face&&!mane){
             float guard=smoothstep(.65,.78,min(coat.b,min(coat.g,coat.r)))*(1.-smoothstep(.022,.084,abs(coat.r-coat.b)));
             vec3 ridge=vec3(.816,.746,.673);
             coat=mix(coat,ridge,.91*guard*smoothstep(340.,457.,restCoat.y));
          }
          coat*=vec3(.977,.983,1.);
       }
    }
    float eye=step(60.5,tone.a)*(1.-step(62.5,tone.a));
    float hair=1.-step(59.5,tone.a);
    float direct=localSun*(.075+.452*S+.18*max(0.,dot(normalize(n+.24*V),sun)));
    vec3 shade=vec3(.774,.835,.911)*(.872+.145*n.z)+vec3(1.,.824,.635)*direct;
    vec3 c=coat*shade*cavity;
    c+=mix(vec3(.33,.415,.564),vec3(1.,.792,.535),localSun)*edge*(.024+.136*sss*localSun)*hair;
    float glint=pow(max(0.,dot(reflect(-V,n),sun)),eye>.5?43.:16.);
    c+=vec3(1.,.868,.72)*glint*(.034+eye*.47)*localSun;
    c*=.737+.263*smoothstep(.001,goat?.217:.264,world.z);
    c=mix(c,vec3(.543,.604,.681),.187*smoothstep(10.,51.,depth));
    c*=period.x*vec3(1.069,.963,.922)+period.y+period.z*vec3(.969,.786,.69)+period.w*vec3(.265,.339,.48);
    c=localBounce(cloudReturn(c,localKey,S),n);
    // Preserve detail in the sunlit ivory guard hair.
    float hi=max(c.r,max(c.g,c.b));
    if(hi>.817)c*=(.817+.175*(1.-exp(-5.46*(hi-.817))))/hi;
    gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(max(c,vec3(0.)),vec3(2.2)):c,1.);
    return;
}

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
              // Role codes are carried in a millimetre-scaled int16 attribute. The
// cladding, roof, masonry, glazing and door have different height fields.
float family=floor(die.x+.001),salt=fract(die.x);
bool roof=abs(tone.z-1.)<.15;
bool frame=abs(tone.z-2.)<.15;
bool door=tone.z>2.6;
bool stoneFoot=family>5.5;
bool side=family>1.5&&family<2.5;
bool green=tone.a<9.5;
bool cabin=port.x==7.;
vec2 pix=tone.xy*vec2(1536.,1024.);
vec2 loc=restCoat.xy;
float z=loc.y;
float dim=floor(die.y*33554432.+.5);
float halfWidth=floor(dim/1024.)*.001;
float fallM=side?mod(dim,1024.)*.001:.0;
float heightToRoof=restCoat.z-fallM*abs(loc.x);
float widthUV=length(fwidth(loc));
float wallFade=1.-smoothstep(.013,.063,widthUV);
float rain=port.x==8.?1.:port.x==9.?.56:cabin?.338:.22;
float L=lumM(albedo);
float edgeM=abs(halfWidth-abs(loc.x));
float aerial=1.-.251*exp2(-5.96*max(.0,heightToRoof));
float ao=1.,metal=0.,rough=.62,h=.0,wet=.0;
float keyVisibility=1.;
vec3 baseColor=albedo;
vec2 seed=salt*vec2(15.8,9.47)+vec2(tone.a*1.721,tone.a*.137);
vec2 q=loc+seed;
vec3 oxide=texture2D(micro,mat2(.763,.646,-.646,.763)*q*.135,.76).rgb;
vec3 noise1=texture2D(micro,mat2(.961,-.28,.28,.961)*q*.597+oxide.gg*.012,.61).rgb;
float coarse=oxide.g-.47,pits=noise1.g-.47;
if(frame){
   // Pane recess and per-room energy. The mullions are separate solids.
   vec2 w=pix;
   float lightRoom=fract(tone.z*37.41+.483*tone.a+salt*.21);
   float warmLight=smoothstep(.027,.148,albedo.r-albedo.b);
   float insideRoom=warmLight*smoothstep(.214,.587,L);
   float wood=1.-smoothstep(.041,.136,albedo.r-albedo.b);
   float warmShade=.397+.671*smoothstep(.18,.62,lightRoom);
   float glass=clamp(.84+.13*warmLight-.56*wood*smoothstep(.38,.68,L),.18,1.);
   h=.00021*coarse+.000063*pits+.00028*L*wood;
   N=reliefM(N,h,.083);
   float graze=pow5M(1.-max(.0,dot(N,V)));
   vec3 room=mix(vec3(.58,.654,.81),vec3(.985,.915,.82),warmShade);
   float sill=smoothstep(.08,.28,world.z);
   vec3 through=albedo*room*(.794+.25*warmLight+.152*mid);
   vec3 glassTint=vec3(.806,.914,1.);
   vec3 gleam=pbrM(vec3(.128,.168,.182),N,V,.104+.106*rain,.031,.876,.91,localSun);
   float peak=max(.0,dot(reflect(-V,N),sun));
   vec3 glint=vec3(1.,.712,.354)*pow(peak,63.)*localSun*.348*(1.-night);
   vec3 gleam2=gleam*glassTint*(1.15+.36*graze)+glint;
   float dim=.698-.286*graze;
   ink=through*level*mix(1.,dim,glass)+gleam2*(.47+.426*glass);
   ink+=vec3(1.,.68,.314)*insideRoom*(.21*dusk+.779*night+.107*dawn+.046)*warmShade;
   ink*=.91+.09*sill;
}else{
   if(stoneFoot){
      // A poured plinth rises above the inclined street; stretching the
      // bottom few texels of the facade made the old footing look striped.
      vec2 grain=loc*vec2(.987,1.2)+seed;
      vec3 matrix=texture2D(rockFace,grain*.672+oxide.rg*.062).rgb;
      vec3 crumbs=texture2D(rockFace,mat2(.69,.724,-.724,.69)*grain*1.658).rgb;
      float parting=abs(fract((loc.x+salt*3.5)*.82)-.5)*1.22;
      float bed=aaSeam(parting,.004,widthUV);
      float pore=lumM(matrix)*.69+lumM(crumbs)*.31;
      float damp=(1.-smoothstep(.035,.446,world.z+.262*pits+.568*coarse));
      baseColor=mix(vec3(.472,.448,.416),vec3(.397,.381,.349),salt)*(.734+.763*pore+.543*coarse+.48*pits);
      baseColor=mix(baseColor,clamp(albedo,vec3(.162),vec3(.631)),.104);
      baseColor*=1.-.27*damp-.235*bed;
      h=.0085*pore+.004*coarse+.0036*pits-.004*bed;
      ao=(1.-.341*exp2(-max(.0,-restCoat.z)*12.))*(1.-.413*exp2(-world.z*8.))*(1.-.21*bed);
      wet=rain*(.34+.61*damp);rough=.784-.36*wet;
   }else if(roof){
      // Pressed steel. Raised standing ribs run down-slope; iron oxide is
      // a dielectric, so it removes the metallic response below the paint.
      float rust;
      float beat=green?36.:round(halfWidth*2./.64);
      float span=(halfWidth+(green?.23:.191))*2./beat;
      float track=(loc.x+halfWidth+(green?.23:.191))/span;
      float pitchM=span/(green?1.:6.);
      float split=(track-floor(track+.5))*span;
      float ribs=aaSeam(abs(split),.011,widthUV);
      float filt=1.-smoothstep(.21,.603,widthUV/pitchM);
      float lip=aaSeam(abs(abs(split)-.014),.0047,widthUV);
      float ripple=green?0.:cos(track*37.69911184)*filt;
      float sheet=partsHash(vec2(floor(track),salt));
      float drainage=texture2D(micro,vec2(loc.x*1.661+salt*13.,z*.38+salt*4.)+vec2(.008*pits,.006*coarse),.313).g-.479;
      float gutter=(1.-smoothstep(.0,.407,z))+.473*smoothstep(2.79,3.65,z);
      float stain=clamp(.285*drainage+.155*(sheet-.5)+.082*gutter,-.176,.236);
      baseColor*=1.+.24*stain;
      rust=smoothstep(.056,.272,albedo.r-albedo.b+stain+.062*coarse+.044*pits);
      float saltRun=smoothstep(-.21,.071,pits+coarse*.57-.056);
      float scab=clamp(rust*(.661+.556*saltRun),0.,1.);
      // A freshly sealed village roof, an older salt-exposed loft and
      // each workshop keep distinct runs of zinc and exposed seams.
      if(cabin){
        scab*=.22+.34*sheet;
        baseColor=mix(vec3(.315,.353,.372)*(.55+.83*L),baseColor,.229+.153*sheet);
      }
      if(!green)baseColor=mix(vec3(L)*vec3(.902,.982,1.058),baseColor,.468+.45*scab);
      baseColor*=.928+.175*sheet+.285*pits+.163*coarse;
      baseColor=mix(baseColor,vec3(.467,.237,.116)*(.89+.555*L),.433*scab);
      metal=mix(cabin?.484:green?.731:.861,.054,scab);
      wet=rain*(.594+.237*saltRun);
      rough=clamp(.421+.32*scab+.35*pits-.121*wet,.192,.777);
      ao=1.-.316*lip-.051*ribs-.111*scab-.153*exp2(-max(.0,z)*13.);
      h=.007*ribs+.0028*ripple+.0037*(L-.5)*wallFade+.00145*pits-.0012*scab;
   }else{
      // Paint chipped off the high fibres at the exposed edge, darker in
      // a recess. Frequencies are in metres, seeded once per board.
      float pitchM=door?.105:green?.111:cabin?.128:.154;
      // A ridge narrower than a few screen pixels can beat against the
      // photographic ribs. Filter in the across-board axis alone. Keep
      // the low-frequency wet trail and eave AO on oblique surfaces.
      float pixelM=max(abs(dFdx(loc.x)),abs(dFdy(loc.x)));
      float periodFade=1.-smoothstep(.06,.216,pixelM/pitchM);
      float gapFade=1.-smoothstep(.004,.016,pixelM);
      float board=(loc.x+halfWidth)/pitchM;
      float boardId=floor(board);
      float toneId=partsHash(vec2(boardId+.03,salt+tone.a));
      float f=fract(board)-.5;
      float groove=aaSeam((.5-abs(f))*pitchM,.0038,widthUV)*periodFade;
      float bevel=aaSeam((.5-abs(f))*pitchM,.0086,widthUV);
      vec2 ac=vec2(z*.49,f*pitchM*2.499)+vec2(1.652,6.011)*toneId+seed;
      ac.y+=.072*oxide.g+.021*noise1.g;
      vec3 bark=textureGrad(micro,ac,dFdx(loc.yx)*vec2(.58,3.04),dFdy(loc.yx)*vec2(.58,3.04)).rgb;
      float grain=(bark.r-.478)*(.28+.72*periodFade);
      if(door)grain*=.67;
      float bleached=smoothstep(.058,.244,L-(green?.216:.31)+pits*.28);
      float lipage=1.-smoothstep(.035,.184,edgeM);
      float wear=clamp(bleached*(.78+.315*toneId)+.183*lipage,.0,1.);
      float runoff=rain*(.52+.26*smoothstep(-.08,.18,grain)+.18*bleached);
      float opening=frameAO(pix,green,side);
      if(!door){
        // Remove only the baked rim beneath each dimensional sill. Without
        // it the atlas may leave a false pale lip above the projecting cap.
        float rim=1.-smoothstep(.888,.985,opening);
        vec3 clad=green?vec3(.117,.165,.151):tone.a>13.5?
            (tone.a<14.5?vec3(.155,.216,.174):tone.a<15.5?vec3(.407,.391,.364):vec3(.158,.204,.252)):
            vec3(.405,.129,.096);
        float relief=.881+.42*grain+.248*coarse+.185*pits+.407*min(L,.386);
        baseColor=mix(baseColor,clad*relief,rim);
        L=mix(L,lumM(clad)*relief,rim);
      }
      // Project the lip of the weatherboard and upper sash along the live
      // sun vector. Work in texels through the world-space partials so a
      // reflected or uphill wall casts in the correct direction.
      float nd=dot(N,sun);
      if(!door&&nd>.018){
        vec3 U=dFdx(world),Z=dFdy(world);
        vec3 dx=cross(Z,N),dy=cross(N,U);
        float invDen=1./max(.00000001,abs(dot(U,dx)));
        float scale=.119/max(.18,nd);
        vec2 reach=scale*vec2(dot(dx,sun),dot(dy,sun))*invDen;
        vec2 q0=pix+dFdx(pix)*reach.x+dFdy(pix)*reach.y;
        vec2 travel=dFdx(loc)*reach.x+dFdy(loc)*reach.y;
        float eave=restCoat.z-fallM*abs(loc.x+1.74*travel.x)-1.74*travel.y;
        if(!side)eave-=(green?.23:.191)*mod(dim,1024.)*.001;
        float lintel=smoothstep(.704,.975,frameAO(q0,green,side));
        keyVisibility=(.334+.666*lintel)*(.196+.804*smoothstep(-.028,.066,eave));
      }
      float drip=1.-smoothstep(.023,.232,z+.475*coarse);
      ao=aerial*(1.-.283*lipage)*(1.-.319*groove)*(door?.874:opening)*(.61+.39*bark.b);
      baseColor*=clamp(.968+.148*(.365+.635*periodFade)*(toneId-.5)+.373*coarse+.326*grain+.169*pits-.08*groove,.648,1.33);
      baseColor=mix(baseColor,vec3(.48,.405,.313)*(.63+L),.147*wear);
      // The sheltered cabin has a more intact face. Weathering in the
      // exposed harbour is local to each board and follows runoff.
      if(!door){
        float exposure=smoothstep(-.13,.25,.31*(toneId-.477)+.72*coarse+.79*pits+.117*lipage+.17*drip);
        float grainCoat=.788+.64*L+.135*grain+.17*pits+.116*(toneId-.5);
        vec3 repaired=cabin?vec3(.457,.183,.114):vec3(.379,.102,.074);
        if(green)repaired=vec3(.111,.157,.158);
        float opacity=(cabin?.659:green?.167:.201)*(1.-.663*exposure);
        if(tone.a<13.5)baseColor=mix(baseColor,repaired*grainCoat,opacity);
        float line=exp2(-max(.0,abs(1.-fract((z+.043)*1.296+.5)*2.)-.003)*31.);
        float fixing=aaSeam(abs(f-.239)*pitchM,.0031,widthUV)*line;
        ao*=1.-.19*fixing;
        baseColor*=1.-.267*fixing;
      }
      baseColor*=1.-.117*drip;
      float sheet=green&&!door?1.:0.;
      float rib=cos(6.283185*board)*periodFade;
      float enamel=sheet*(1.-.65*wear);
      metal=sheet*(.015+.092*bleached);
      wet=runoff*(1.-.264*sheet);
      rough=clamp(.61+.214*wear-.223*wet+.194*grain-.037*enamel+.055*(1.-periodFade),.302,.836);
      h=.00117*grain+.00151*coarse+.00084*pits+.00337*L*gapFade;
      h+=sheet*.00124*rib-gapFade*(.0034*bevel+.0023*groove);
      // Preserve the deep, cool green pigment under a wet clear surface.
      if(green){
        keyVisibility*=.43+.172*gapFade;
        baseColor*=1.+(.37*coarse+.51*pits+.591*grain)*(1.-.451*gapFade);
        h*=.71+.29*periodFade;
      }
   }
   N=reliefM(N,h,roof?.462:.396);
   wash=max(.0,dot(N,sun));
   ink=pbrM(max(baseColor*(green&&!door&&!roof&&!stoneFoot?vec3(.94,1.28,1.201):vec3(1.02)),.012),N,V,rough,metal,ao,wet,localSun*keyVisibility);
   if(green&&!door&&!roof&&!stoneFoot)ink*=vec3(.83,.957,.925);
   ink*=.726+.274*smoothstep(-.07,.204,world.z);
}

            }
            float haze=(1.-exp(-.012*max(0.,depth-10.)))*.5;
            vec3 c=mix(ink*cavity,vec3(.471,.561,.624)*level,haze);
            c=localBounce(cloudReturn(c,localKey,wash),N);
            gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(c,vec3(2.2)):c,coverage);return;
          }
          if(tone.a>2.5&&tone.a<6.9){
   vec3 p=restCoat;
   bool cap=abs(die.x)<.0005;
   bool cylinder=die.x>.0005;
   bool ferrous=tone.a>3.8&&tone.a<4.9;
   bool stonePart=tone.a>3.18&&tone.a<3.35;
   bool cord=tone.a>3.35&&tone.a<3.8;
   bool enamel=tone.a>4.91&&tone.a<5.91;
   bool diffuser=tone.a>5.91;
   float rain=port.x==8.?1.:port.x==9.?.754:port.x==2.?.491:.206;
   float seed=die.y*91.86;
   float fade=1.-smoothstep(.017,.056,length(fwidth(world)));
   float endM=max(.0,abs(die.x)-abs(p.x));
   float drip=1.-smoothstep(.025,.557,world.z);
   float inset=cap?.0:exp2(-endM*18.);
   float ao=(1.-.356*drip)*(1.-.257*inset);
   float rough=.52,metal=.0,height=.0,wet=.0;
   vec2 surfaceUV=cap?p.yz:vec2(p.x,p.y+p.z);
   vec2 delta=vec2(seed,-.56*seed);
   vec2 xy=world.xy+vec2(.313,.745)*world.z;
   vec3 grain=texture2D(micro,mat2(.781,-.624,.624,.781)*(xy+vec2(.237,.531)*seed)*.334,.8).rgb;
   vec3 polish=texture2D(micro,surfaceUV*vec2(.816,1.57)+delta+grain.gg*.034,1.).rgb;
   float a=grain.g-.473,b=polish.g-.471;
   vec3 paint=tone.rgb;
   if(cylinder){
     vec3 axis=normalize(normalFace);
     N=normalize(mix(N,dot(axis,N)<0.?-axis:axis,.914));
     if(dot(N,V)<0.)N=-N;
   }
   if(ferrous||enamel||diffuser){
     // A painted bollard and a stainless rail cannot share the same F0.
     float value=lumM(tone.rgb);
     float bare=smoothstep(.235,.364,value);
     float chips=smoothstep(.089,.209,a*.58+b*.74+.059*inset);
     float ox=smoothstep(.10,.242,-a*.63+b*.83+.067*drip)*(1.-bare*.89);
     float zinc=ferrous?.27+.636*bare:.012;
     metal=clamp(zinc*(1.-.767*ox)+.189*chips+.103*inset,0.,1.);
     vec3 raw=mix(vec3(.288,.237,.211),vec3(.826,.842,.857),bare);
     paint=mix(paint,raw,zinc*.472);
     paint=mix(paint,vec3(.34,.194,.102),ox*(.37+.245*drip));
     paint*=1.+.26*a+.173*b;
     wet=rain*(.55+.41*max(.0,N.z));
     rough=clamp(.427-.1*bare+.313*ox-.12*wet+.188*b+.095*chips,.189,.67);
     height=.000732*a+.000231*b+.000357*ox-.000217*chips;
     if(diffuser){metal=0.;height*=.17;rough=.206;}
   }else if(stonePart){
     vec3 dry=texture2D(rockFace,surfaceUV*.72+delta).rgb;
     vec3 bits=texture2D(rockFace,mat2(.718,.696,-.696,.718)*surfaceUV*1.897+delta).rgb;
     float pore=lumM(dry)*.626+lumM(bits)*.374;
     float joints=cap?0.:exp2(-endM*159.);
     float roughEdge=cap?.0:exp2(-endM*25.);
     float stipple=.627+.84*pore+.231*b;
     paint*=stipple*(1.-.224*joints);
     ao*=1.-.21*roughEdge;
     height=.008*pore+.00284*b+.0047*a-.00351*joints;
     wet=rain*(.47+.442*max(0.,N.z)+.091*drip);
     rough=.737-.385*wet+.18*b;
   }else if(cord){
     float strand=atan(p.y,p.z+.0000001);
     float strandHeight=cos(3.*strand+p.x*134.+seed)*fade;
     height=.00116*strandHeight+.00145*b;
     paint*=.968+.47*a+.325*b+.124*strandHeight;
     wet=rain*.31;rough=.763-.166*wet;
     ao=1.-.264*drip;
   }else{
     // Axial grain swings around each knot. Fixed per component, never in
     // camera space. Polished end grain runs across the section.
     vec2 st=surfaceUV*vec2(.297,3.812)+vec2(.673,.219)*seed;
     st.y+=.027*a+.0061*b+.011*sin(st.x*7.39+seed);
     vec3 longGrain=texture2D(micro,st,.51).rgb;
     float chip=longGrain.r-.473;
     float wave=sin(st.y*275.+seed+chip*4.269)*fade;
     float tear=(1.-longGrain.b);
     float edge=cap?.13:smoothstep(.016,.093,endM);
     ao*=1.-tear*.679;
     float timber=chip*.731+.583*a+.197*b+wave*.039-.273*tear;
     paint*=clamp(1.108+timber,.5,1.56);
     paint=mix(paint,vec3(.497,.436,.351),(.11+.28*tear)*smoothstep(.013,.08,abs(die.x)));
     wet=rain*(.392+.307*max(.0,N.z)+.24*drip+.14*chip);
     rough=clamp(.689+.19*chip-.25*wet,.326,.882);
     height=.00108*chip+.000663*b+.00141*a-.00149*tear+.000094*wave+.0022*edge;
     if(tone.a>3.04&&tone.a<3.16){
       float span=abs(die.x);
       bool post=span<.68;
       float upper=2.*span-.03;
       float crossM=abs(p.y);
       float z=min(abs(world.z-.34*upper),abs(world.z-.78*upper));
       float fastener=post?length(vec2(crossM,z)):length(vec2(endM,p.z));
       float contact=post?z-.061:endM-.043;
       float seat=1.-smoothstep(.018,.046,fastener);
       float rebate=exp2(-max(-.002,contact)*53.);
       float corner=post?smoothstep(.014,.044,crossM):.96;
       ao*=1.-.51*seat-.327*corner*rebate;
       height-=.000246*seat+.000413*corner*rebate;
       paint*=1.-.205*seat-.091*corner*rebate;
     }
   }
   N=reliefM(N,height,ferrous?.308:.512);
   vec3 result=pbrM(paint,N,V,rough,metal,ao,wet,localSun);
   if(diffuser)result+=vec3(1.,.754,.372)*(.806*period.w+.416*period.z+.19*period.x);
   float air=(1.-exp(-.013*max(0.,depth-8.)))*.502;
   result=mix(result,vec3(.49,.562,.625)*(1.-.73*period.w),air);
   result=localBounce(cloudReturn(result,localKey,max(0.,dot(N,sun))),N);
   gl_FragColor=vec4(mirrorLand>.5||bake>.5?pow(max(result,.0),vec3(2.2)):result,coverage);
   return;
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
          float metal=0.;
          float timber=0.;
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
            if(port.x>0.){
               // Local, non-repeating geological variation. Only the
               // modulation coordinates are shared across the three axes.
               vec2 field=texture2D(basalt,.067*st+vec2(.651,.373),1.).rg-.435;
               tex+=vec3(field,field.x-field.y)*.102;
               tex+=vec3(tone.r*.469,-tone.b*.532,tone.g*.291);
            }
            vec3 n2=N*N; vec3 b=n2*n2;b/=max(.01,b.x+b.y+b.z);
            vec3 face=texture2D(rockFace,tex.yz).rgb*b.x+
                      texture2D(rockFace,tex.xz).rgb*b.y+
                      texture2D(rockFace,tex.xy).rgb*b.z;
            if(port.x!=0.){
              vec3 chip=texture2D(rockFace,mat2(.795,.607,-.607,.795)*(tex.xy+tex.z*vec2(.611,-.884))*1.846+.21).rgb;
              face*=clamp(vec3(.778)+1.01*chip,.691,1.409);
            }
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
        }`}))}function ln(){if(bt||ia||!Me.extensions.has("KHR_parallel_shader_compile"))return ia;ra||(ra=cn());const e=ra;try{const t=Me.compileAsync(e,Le,eo);ia=new Promise(o=>{const g=setTimeout(o,2900),A=()=>{clearTimeout(g),o()};t.then(A,A)})}catch{ia=null}return ia}_.castPass={value:0},_.grassWind={value:0};function fn(e,t){const{sin:o}=Math,g=r.MathUtils.smootherstep,A=t+e*4.673,z=A*.535+.44*o(.317*A+.23*e)+.23*o(.143*A)-1.8,K=g(Math.cos(z),.13,.985),N=.68+.19*o(.274*A)+.095*o(1.88*A+.4)+.035*o(3.75*A);return K*N}let ga;function ba(e,t){const o=e&&t>0&&t<1;if(!o&&!ga)return;if(!ga){const{vertexShader:z,fragmentShader:K}=bt.material;ga=[1,2].map(N=>{const B=N===1,ne=new r.RawShaderMaterial({glslVersion:r.GLSL3,uniforms:{..._,castPass:{value:N}},vertexShader:z,fragmentShader:K,side:r.DoubleSide,forceSinglePass:!0,transparent:!0,colorWrite:!B,depthWrite:B,depthFunc:B?r.LessEqualDepth:r.EqualDepth});ne.defaultAttributeValues.milled=[0,0,0,0];const ee=new r.Mesh(e,ne);ee.name=B?"Walker · depth":"Walker · dissolve",ee.frustumCulled=!1;let O,xe;return ee.onBeforeRender=()=>{const se=ee.geometry,ie=se.userData.cast;O=se.drawRange.start,xe=se.drawRange.count,se.setDrawRange(ie.start,ie.count)},ee.onAfterRender=()=>ee.geometry.setDrawRange(O,xe),ut.env.add(ee),ee})}const g=_.stepArea.value,A=o&&Le.position.x*g.x+Le.position.y*g.y>0?12:-12;for(let z=0;z<2;z++){const K=ga[z];K.visible=!!o,K.renderOrder=A+z,e&&(K.geometry=e)}}_.lane={value:new r.Vector4};function Xn(e){const t=Ye[e],o=t.id;if(!e){bt&&(bt.visible=!1),ba(null,0),ut.shore.visible=!0,ut.shore.userData.verge=null,_.lane.value.set(0,0,0,0);return}let g=Lo.get(o);if(g?(Lo.delete(o),Lo.set(o,g)):(g=Hn(t),Lo.set(o,g)),ut.shore.visible=!1,_.lane.value.fromArray(g.lane),bt||(bt=ra||(ra=cn()),bt.material.defaultAttributeValues.milled=[0,0,0,0],bt.name="Iceland · Roadside",bt.frustumCulled=!1,ut.env.add(bt)),bt.visible=!0,bt.geometry=g.mesh,ba(g.mesh,0),ut.shore.userData.verge=g.mesh,Lo.size>4){const A=Lo.keys().next().value;Lo.get(A).mesh.dispose(),Lo.delete(A)}}function Hn(e){const t=e.id,o=e.effect,[g,A,z]=e.views[e.pick],K=[[4,0,0,0],[4,0,0,0],[2.93,.018,.74,1],[2.68,-.022,0,0],[3.04,.021,.82,1],[2.67,-.013,0,1],[2.98,.017,.79,1],[2.77,-.016,.53,1],[2.002,0,0,0],[3.25,0,0,0],[2.63,.028,0,0],[2.82,-.022,0,0]][o],[N,B]=K,ne=(l,f,s=0)=>{if(!e.pathNodes)return f*(N+s)+B*l*l/(1+.065*Math.abs(l));const[v,M,c,u,p,k]=e.pathNodes.find(x=>l<=x[1])||e.pathNodes.at(-1),T=Math.max(0,Math.min(1,(l-v)/(M-v))),F=(u+T*(2*p+3*T*k))/(M-v);return c+T*(u+T*(p+T*k))+f*(N+s)*Math.sqrt(1+F*F)},[ee,O]=[Math.cos(g),Math.sin(g)],xe=(l,f)=>[ee*f-O*l,O*f+ee*l];let se=9401+o*7079;const ie=()=>((se=Math.imul(1664525,se)+1013904223|0)>>>0)/4294967296,L=(l,f)=>l+(f-l)*ie(),H=2*Math.PI,be=r.Vector3,Z=[],ce=[],Se=[],$=[],J=(l,f)=>l.map(s=>s*f),le=[.239,.247,.269],E=[.121,.142,.157],re=[.352,.361,.366],Ue=[.51,.405,.285],ze=[.368,.381,.386],Qe=[.834,.811,.77],rt={glacier:[.54,.754,.818],reynis:[.186,.195,.216],desert:[.208,.194,.184],land:[.422,.316,.24],lava:[.561,.41,.253],thing:[.317,.295,.247],kirk:[.251,.269,.216],skogar:[.285,.284,.227]}[t]||le;let at=null,me=0,Ce;function ye(l,f=0){me=-1-l-Math.max(0,Math.min(1,f))}function Je(l,f,s,v,M,c){const u=$.length;at={kind:f,X:s,Y:v,angle:M,start:u},ye(0),b(l,c),me=0,at.count=$.length-u}function Y(l,f,s,v,M,c=1,u=0){return Z.push(l,f,s),ce.push(v[0],v[1],v[2],M),Se.push(c,me||u),Z.length/3-1}function Ie(l,f,s,v){$.push(l,f,s,s,v,l)}const Ae=[];function Fe(l,f,s,v,M){return Ae.push(l,f,s,v,M),l}function Be(l){if(!Ae.length)return;const f=new Int16Array(Z.length/3*4);for(let s=0;s<Ae.length;s+=5){const v=Ae[s]*4;for(let M=0;M<4;M++)f[v+M]=Math.round(Math.max(-32767,Math.min(32767,Ae[s+1+M])))}l.setAttribute("milled",new r.Int16BufferAttribute(f,4))}function ae(l,f,s,v,M=3,c=4,u=s){const p=new be(...l),k=new be(...f),T=k.clone().sub(p),F=T.length();if(F<1e-6)return;T.normalize();const x=new be().crossVectors(T,Math.abs(T.z)>.9?new be(0,1,0):new be(0,0,1)).normalize(),h=new be().crossVectors(x,T),C=c===4,i=M>2.5&&M<6.9&&!me,m=i&&C&&Math.min(u,s)>.022&&F>.073,w=m?8:c,D=i&&!_e&&(F>.093||s>.041)&&(C?M<3.2&&s>.041:s>.014),P=Math.max(1,Math.round(F*500)),I=(l[0]+f[0])*2.135+(l[1]+f[1])*5.842+(l[2]+f[2])*3.979+F*.97,G=i?-.029-.355*(I-Math.floor(I)):0,fe=Z.length/3,ue=Math.min(M===3?.0048:.0036,.137*Math.min(u,s));for(let he=0;he<w;he++){const ge=(he+.5)*H/w,He=C?1.41421356:1;let We=Math.cos(ge)*s*He,tt=Math.sin(ge)*u*He;if(m){const nt=he%4;We=(he<2||he>=6?1:-1)*(s-(nt===1||nt===2?ue:0)),tt=(he<4?1:-1)*(u-(nt===0||nt===3?ue:0))}const ht=x.clone().multiplyScalar(We).addScaledVector(h,tt);for(let nt=0;nt<2;nt++){const St=nt?k:p,Ke=Y(St.x+ht.x,St.y+ht.y,St.z+ht.z,v,M,1,G);i&&Fe(Ke,nt?P:-P,We*16384,tt*16384,C?-P:P)}const zt=fe+he*2,Mt=fe+(he+1)%w*2;Ie(zt,zt+1,Mt+1,Mt)}const de=D?Z.length/3:fe;if(D)for(let he=0;he<w*2;he++){const ge=3*(fe+he),He=Y(Z[ge],Z[ge+1],Z[ge+2],v,M,1,G),We=Ae.length-10*w;Fe(He,Ae[We+1],Ae[We+2],Ae[We+3],0)}for(let he=1;he<w-1;he++){const ge=de+2*he,He=ge+2;$.push(de,ge,He,de+1,He+1,ge+1)}}function et(l,f,s,v,M=L(0,H),c=!1){const u=c?6:s>.53?30:s>.22?17:7,p=s>.45&&!c?10:s>.13?4:3,k=L(.54,.97),T=Math.cos(M),F=Math.sin(M),x=L(-.37,.31),h=L(-.225,.225),C=J(rt,L(.68,1.14)),i=[];for(let w=0;w<u;w++){const D=H*(w+(c?0:L(-.14,.15)))/u,P=L(.81,1.08);i.push([P*Math.cos(D),P*k*Math.sin(D)])}const m=Z.length/3;for(let w=0;w<p;w++){const D=w===p-1,P=D?1:p>4?-.24+1.22*Math.pow(w/(p-1),.85):[-.16,.29,.81][w],I=p>4?.12+.91*Math.sqrt(Math.max(0,1-P*P)):D?c?.82:.55:[1,1.04,c?.97:.89][w];for(let G=0;G<u;G++){const[fe,ue]=i[G],de=s*I*(c?L(.941,1.025):L(.89,1.1)),he=de*fe+s*x*P,ge=de*ue,He=P+P*fe*h+L(-.051,.051),We=Y(l+T*he-F*ge,f+F*he+T*ge,v*He,C,1,Math.min(1,.47+1.21*P)),tt=We+(G===u-1?1-u:1);w&&Ie(We-u,tt-u,tt,We),D&&G&&G<u-1&&$.push(m+w*u,We,tt)}}}function Te(l,f,s,v,M=!1){for(let c=0;c<v;c++){const u=c===0?1:L(.24,.78),p=ie()*H,k=s*(1-u)*L(1.38,2.14),T=s*u;et(l+k*Math.cos(p),f+k*Math.sin(p),T,T*(M?L(1.32,2):L(.47,.93)),ie()*H,M)}}const mt=o===4||o===6?[.547,.508,.241]:[.364,.465,.173],it=new Map;function W(l,f,s,v,M=mt){const c=Math.floor(l*.42)*4096+Math.floor(f*.42);let u=it.get(c);u||(u={x:0,y:0,area:0},it.set(c,u));const p=s*s;u.x+=l*p,u.y+=f*p,u.area+=p;const k=J(M,L(.68,1.25)),T=L(.09,.27)*s;for(let F=0;F<v;F++){const x=H*ie(),h=Math.sin(x),C=Math.cos(x),i=s*L(.43,1),m=Math.sqrt(ie()),w=l+s*m*C*.45,D=f+s*m*h*.45,P=(t==="kirk"?.52:1)*L(.007,.016),I=m*i*.54,G=J(k,L(.71,1.26)),fe=Y(w+P*h,D-P*C,-.012,G,2,.23);Y(w-P*h,D+P*C,-.012,G,2,.23);const ue=w+T*.35+I*C*.36,de=D+I*h*.36;Y(ue+P*.68*h,de-P*.68*C,i*.64,G,2,.86,i*.35),Y(ue-P*.68*h,de+P*.68*C,i*.64,G,2,.86,i*.35),Y(w+T+I*C,D+I*h,i*(1-m*.24),G,2,1,i),Ie(fe,fe+1,fe+3,fe+2),$.push(fe+2,fe+3,fe+4)}}function y(l,f,s){const v=[.39,.496,.154],M=ie()<.63?[.891,.861,.727]:[.586,.44,.812],c=L(-.06,.09),u=L(-.12,.12),p=Y(l-.007,f,-.01,v,2,.3);Y(l+.007,f,-.01,v,2,.3),Y(l+c,f+u,s,v,2,1,s),$.push(p,p+1,p+2);for(let k=0;k<6;k++){const T=H*k/6,F=Math.cos(T),x=Math.sin(T),h=J(M,L(.76,1.19)),C=.013+ie()*.014,i=Y(l+c,f+u,s,h,2,.82,s);Y(l+c+.017*F-.009*x,f+u+.017*x+.009*F,s+.004,h,2,1,s),Y(l+c+C*F,f+u+C*x,s+.014,h,2,1,s),Y(l+c+.017*F+.009*x,f+u+.017*x-.009*F,s+.003,h,2,1,s),Ie(i,i+1,i+2,i+3)}}function U(l,f,s,v,M,c=8,u=4){let p=l;for(let k=1;k<=c;k++){const T=k/c,F=l.map((x,h)=>x+(f[h]-x)*T);F[2]-=4*s*T*(1-T),ae(p,F,v,M,u===3?3.42:u,5),p=F}}function R(l,f,s,v,M){const c=M==="quay",u=M==="steel",p=M==="rail",k=c?.71:u?.84:p?.88:.697;let T;for(let F=l;F<f;F+=c?3.35:u?2.05:2.39){const x=ne(F,s,v),h=k+(p?L(-.076,.049):0),C=c?E:u?ze:J(Ue,L(.68,1.04));if(ae([F,x,-.03],[F,x,h],u?.021:c?.061:p?.045:.033,C,c||u?4:p?3.08:3,c||u?12:4),u){ae([F,x,-.011],[F,x,.019],.09,ze,4,12),ae([F,x,.018],[F,x,.064],.042,E,4,12),ae([F,x,.059],[F,x,.076],.035,ze,4,12);for(let i=0;i<4&&!_e;i++){const m=H*i/4+.41,w=F+.064*Math.cos(m),D=x+.064*Math.sin(m);ae([w,D,.014],[w,D,.029],.0121,ze,4,6)}for(const i of[h*.49,h-.018])ae([F,x,i-.024],[F,x,i+.012],.028,ze,4,12)}if(c){if(!_e)for(let i=0;i<5;i++){const m=H*i/5,w=F+.091*Math.cos(m),D=x+.091*Math.sin(m);ae([w,D,.073],[w,D,.088],.014,re,4,6)}for(const i of[.119,.491])ae([F,x,i],[F,x,i+.019],.067,ze,4,12);ae([F,x,.016],[F,x,.075],.122,E,4,8),ae([F,x,.535],[F,x,.698],.064,[.756,.123,.084],5,9),ae([F,x,.692],[F,x,.724],.079,E,4,9)}if(p)for(const i of[.34,.78]){const m=h*i;for(const w of[-1,1]){const D=w>0?.074:-.045,P=I=>[F,x+D+I*w,m];ae(P(-.004),P(.003),.0233,E,4,10),ae(P(.002),P(.009),.0216,ze,4,12),ae(P(.008),P(.018),.0139,ze,4,6),ae(P(.017),P(.021),.0074,re,4,8)}}if(T){const[i,m,w]=T;if(p)for(const D of[.34,.78])ae([i,m+.04,D*w],[F,x+.04,D*h],.031,Ue,3.08,4,.063);else u?(ae([i,m,w],[F,x,h],.031,ze,4,9),ae([i,m,w*.49],[F,x,h*.49],.015,ze,4,7)):(U([i,m,w*.871],[F,x,h*.871],c?.27:.116,c?.018:.008,c?E:Ue,9,3),c||U([i,m,w*.54],[F,x,h*.54],.09,.008,Ue,7,3))}T=[F,x,h]}}function V(l,f){ae([l,f,-.03],[l,f,.083],.31,E,4,9),ae([l,f,.056],[l,f,.472],.178,E,4,13),ae([l-.332,f,.454],[l+.332,f,.454],.12,E,4,12),ae([l,f,.47],[l,f,.555],.228,[.784,.48,.12],5,12);for(let s=0;s<5;s++){let v;for(let M=0;M<=26;M++){const c=M/26*H,u=.259+.016*Math.sin(c*3+s),p=[l+u*Math.cos(c),f+u*Math.sin(c),.166+s*.041+.025*Math.cos(c+s)];v&&ae(v,p,.025,Ue,3.42,5),v=p}}U([l+.23,f,.213],[l+1.23,f+.38,.024],.068,.024,Ue,13,3),U([l+1.23,f+.38,.024],[l+2.33,f+.84,.023],0,.024,Ue,13,3)}function a(l){for(let f=-16;f<16;f++){const s=ne(f,l),v=ne(f+1,l),M=J([.422,.414,.417],L(.9,1.19));ae([f+.003,s,.017],[f+.997,v,.017],.071,J(M,1.22),3.26,4,.038)}}function n(l,f,s){const v=Math.sign(f),M=e.grade||0,c=(u,p=0)=>[l+Math.sin(M)*u,f-v*p,Math.cos(M)*u];ae(c(-.05),c(.22),.143,E,4,12),ae(c(.11),c(.63),.096,E,4,12),ae(c(.59),c(3.68),.055,E,4,10),ae(c(3.68),c(3.94,.96),.038,E,4,8),ae(c(3.892,.79),c(3.892,1.41),.175,E,4,4,.053),ae(c(3.824,.86),c(3.824,1.35),.131,Qe,6,4,.016),_.streetHeads.value[s].fromArray(c(3.824,(.86+1.35)*.5))}const S=[],d=[];function b(l,f){const s=$.length;f(),$.length>s&&d.push({label:l,start:s,count:$.length-s})}function j(l,f,s,v=!1){const M=Z.length/3;for(let c=0;c<f;c++)for(let u=0;u<l;u++){const p=s(c,H*u/l,u),k=p+(u===l-1?1-l:1);c&&Ie(p-l,k-l,k,p),v&&u>0&&u<l-1&&(c===0||c===f-1)&&$.push(M+c*l,p,k)}}function q(l,f,s,v,M,c,u,p=3,k=13){const T=Math.ceil(.644*k);j(k,T+1,(F,x)=>{const h=Math.PI*(F/T-.5),C=Math.cos(h);return Y(l+v*Math.cos(x)*C,f+M*Math.sin(x)*C,s+c*Math.sin(h),u,p,.745+.255*F/T)})}function Q(l){Ce=Jo.make("B",l,g,xe,Bt,{vert:Y,quad:Ie,tri:(f,s,v)=>$.push(f,s,v),low:_e},b,$)}function Re(l,f,s,v){const M=l.slice(0,-1).map(h=>new be(...h)),c=M.length,u=new be(...f),p=_e?3:s>.016?5:4,k=Z.length/3,T=Math.abs(M[0].x*4.263+M[0].y*7.156+M[0].z*28.743)%1,F=M.reduce((h,C,i)=>h+C.distanceTo(M[(i+1)%c]),0);let x=-F*.5;for(let h=0;h<c;h++){const C=M[(h+1)%c],i=M[(h+c-1)%c],m=M[h],w=C.clone().sub(i).normalize(),D=w.clone().cross(u).normalize(),P=w.clone().cross(D);for(let I=0;I<p;I++){const G=H*(I/p+T),fe=s*Math.cos(G),ue=s*Math.sin(G),de=m.clone().addScaledVector(D,fe).addScaledVector(P,ue),he=Y(de.x,de.y,de.z,v,3.42,.817+.173*P.z*ue/s,-.038-.266*T);Fe(he,x*1e3,fe*16384,ue*16384,F*500);const ge=k+h*p,He=k+(h+1)%c*p,We=(I+1)%p;Ie(ge+I,ge+We,He+We,He+I)}x+=C.distanceTo(m)}}function ve(){const l=[.49,.385,.251],f=[.17,.285,.235],s=[.224,.161,.103],v=[.96,.452,.135];function M(u,p,k,T){const F=(h,C,i)=>[u+Math.cos(T)*h-Math.sin(T)*C,p+Math.sin(T)*h+Math.cos(T)*C,k+i],x=(h,C,i)=>F(h*(.582-.067*i),C*(.41-.071*i),i*.548);for(const h of[-1,1]){for(const i of[-1,1])ae(x(h,i,0),x(h,i,1),.021,l,3.42,7);for(const i of[0,.5,1])ae(x(-1,h,i),x(1,h,i),.018,l,3.42,8),ae(x(h,1,i),x(h,-1,i),.017,l,3.42,8);const C=_e?12:19;for(let i=0;i<=C;i++){const m=2*i/C-1,w=J(f,L(.79,1.45));ae(x(m,h,0),x(m+.05,h,1),.006,w,3.42,3),ae(x(h,m,0),x(h,m+.05,1),.0055,w,3.42,3),h>0&&ae(x(m,-1,1),x(m,1,1),.005,w,3.42,3),i%2||(ae(x(-1,h,i/C),x(1,h,i/C),.005,w,3.42,3),ae(x(h,-1,i/C),x(h,1,i/C),.006,w,3.42,3))}}for(let h=0;h<3;h++){const C=F(L(-.37,.37),L(-.212,.212),.223);q(...C,.145,.145,.141,h===2?s:v,5)}}b("Creel",()=>{M(2.16,-8.47,.008,.111),M(2.124,-8.47,.556,.082)}),b("Stack",()=>{M(10.54,-7.36,.005,1.39),M(10.32,-8.61,.009,1.38),M(10.47,-7.95,.561,1.402)});const c=(u,p)=>.084+.49*Math.exp(-Math.pow((u+1.89)*.77,2)-Math.pow((p+9.04)*1.45,2))+.38*Math.exp(-Math.pow((u-.814)*.88,2)-Math.pow((p+9.55)*1.95,2));b("Net",()=>{for(let u=0;u<(_e?60:122);u++){const p=[],k=L(-2.7,1.51),T=L(-9.98,-8.85),F=L(.257,.712),x=ie()*H,h=J(u%19?f:l,L(.57,1.64)),C=L(.006,.021);for(let i=0;i<=22;i++){const m=H*i/22,w=k+F*Math.cos(m),D=T+F*(.4+.18*Math.cos(4*m+x))*Math.sin(m),P=c(w,D)+.092+.037*Math.sin(3*m+x)+.068*Math.sin(7*w+x),I=[w,D,P];p.push(I),i===22&&Re(p,[0,0,1],C,h)}}}),b("Cork",()=>{for(const[u,p,k]of[[-1.31,-9.08,.227],[-1.67,-9.11,.185],[.351,-9.334,.183],[1.23,-9.15,.154]]){const T=c(u,p)+.132;q(u,p,T,k,k,k,v,5,21);for(const F of[-1,1])for(let x=0;x<=2;x++){const h=[];for(let C=0;C<=24;C++){const i=H*C/24,m=F*.62+x*1.1,w=[u+(k+.006)*Math.cos(i)*Math.cos(m),p+(k+.006)*Math.cos(i)*Math.sin(m),T+(k+.006)*Math.sin(i)];h.push(w),C===24&&Re(h,[-Math.sin(m),Math.cos(m),0],.0067,f)}}}})}function Ve(){const l=[.283,.195,.134],f=[.142,.147,.151],s=[.912,.549,.118];b("Quay edge",()=>{function v(M,c,u,p,k,T){const F=Math.hypot(u-M,p-c),x=(u-M)/F,h=(p-c)/F,C=(D,P,I)=>[M+x*D-h*P,c+h*D+x*P,I],i=(D,P,I,G,fe=6,ue=I)=>ae(C(...D),C(...P),I,G,4,fe,ue),m=Math.ceil(F/1.794),w=F/m;for(let D=0;D<m;D++){const P=w*D+.004,I=w*(D+1)-.004,G=L(.062,.079),fe=J([.466,.452,.424],L(.741,1.04));if(ae(C(P,0,G),C(I,0,G),.197,fe,3.26,4,G+.028),i([P,-.2,.132],[I,-.2,.132],.03,l,4,.061),D%4===1){ae(C(P+.05,.023,.176),C(I-.04,.023,.176),.147,f,4,4,.029);for(const ue of[P+.14,I-.15])i([ue,.018,.177],[ue,.018,.218],.038,l)}}for(let D=0;D<k;D++){const P=F*(D+T)/k;if(i([P,.32,.008],[P,.32,.072],.293,f,8),i([P,.32,.067],[P,.32,.448],.124,f,13),i([P-.197,.32,.374],[P+.197,.32,.374],.114,s,12),i([P,.32,.32],[P,.32,.49],.161,s,12),i([P,.32,.372],[P,.32,.518],.141,l,12),_e||D%2===0)continue;const I=P+1;j(8,23,(G,fe)=>{const ue=G/22*H,de=.318+.109*Math.cos(fe);return Y(...C(I+de*Math.sin(ue),-.253+.125*Math.sin(fe),.036+de*Math.cos(ue)),[.083,.084,.088],3,.68+.21*Math.cos(fe))});for(const G of[-1,1])i([I+G*.33,-.216,.15],[I+G*.168,-.33,.346],.019,l)}}v(-25.6,-23.68,26.4,-23.68,8,.32),v(26.4,-23.68,26.4,12.45,6,.65),v(-25.6,12.45,-25.6,-23.68,6,.49),v(26.4,12.45,-25.6,12.45,7,.43)}),b("Crates",()=>{const v=(M,c,u,p,k)=>{const T=Math.cos(u)*p,F=Math.sin(u)*p,x=(i,m,w)=>[M+i*T-m*F,c+i*F+m*T,k+w*p],h=(i,m,w,D,P,I=3)=>ae(x(...i),x(...m),p*w,P,I,4,D*p),C=[.535,.425,.289];for(let i=-1;i<=1;i++)h([-.57,i*.39,.039],[.57,i*.39,.039],.074,.057,Ue);h([-.564,0,.102],[.564,0,.102],.486,.032,J(C,.54));for(const i of[-1,1]){for(let m=0;m<5;m++){const w=.181+m*.129;h([-.57,.466*i,w],[.57,.466*i,w],.028,.063,J(C,L(.67,1.1))),h([i*.537,-.44,w],[i*.537,.44,w],.028,.063,J(C,L(.76,.97)))}for(const m of[-1,1])h([.469*m,.424*i,.125],[.469*m,.424*i,.781],.048,.041,Ue),h([-.57,.496*i,.47+m*.227],[.57,.496*i,.47+m*.227],.012,.022,l,4),h([.57*i,-.495,.47+m*.227],[.57*i,.495,.47+m*.227],.012,.022,l,4)}};v(9.61,-11.27,-.259,1.19,0),v(9.19,-12.45,-.484,.84,0),v(9.64,-11.26,-.237,.97,.905),v(-12.77,-5.38,-.56,1.12,0),v(-11.62,-5.82,-.377,.85,0);for(const[M,c]of[[8.86,-10.58],[9.29,-10.36],[-11.29,-5.08]])q(M,c,.219,.23,.23,.23,s,3,11),ae([M+.048,c,.394],[M+.085,c,.481],.066,f,3,7)})}function Ee(l,f,s,v,M,c,u,p){const k=p?8:6,T=3.57*l+2.631*f,F=(m,w,D,P,I)=>{const G=Math.cos(m),fe=Math.sin(m),ue=Math.sin(10.15*(I+1)+3.43*P+T),de=D*(1+.14*ue);return Y(l+v*(de*G+.139*w),f+M*(de*fe-.064*w),s+c*(w+.102*ue),J(u,.919+.196*ue+.197*w),2,.774+.198*w)},x=p?[[-.941,.36],[-.311,.931],[.314,.918],[.816,.543]]:[[-.937,.391],[.02,1.05],[.741,.626]],h=Z.length/3;for(let m=0;m<x.length;m++)for(let w=0;w<k;w++){const D=T+H*(w+.304*(m%2))/k,P=F(D,x[m][0],x[m][1],m,w),I=h+m*k+(w+1)%k;m&&Ie(P-k,I-k,I,P)}const C=Y(l+.16*v,f-.135*M,s+c*1.038,J(u,1.18),2,.989),i=Y(l,f,s-c,u,2,.564);for(let m=0;m<k;m++){const w=(m+1)%k;$.push(C-k+m,C-k+w,C,h+w,h+m,i)}}function Oe(){b("Basalt garden wall",()=>{const l=(f,s,v)=>{let M=f;for(let c=0;c<4;c++){M=f;const u=.188*c;for(;M+.03<s;){const p=Math.min(s,M+L(.298,.91)),k=J([.336,.307,.269],L(.61,1.28)),T=v+L(-.03,.032);ae([M,T,u+.061],[p-.008,T,u+.061],.227,k,1,4,.105),c===3&&ae([M,T,.784],[p-.008,T,.784],.245,[.444,.458,.391],1,4,.083),M=p}}for(let c=f+.47;c<s-.12;c+=L(.38,.872)){const u=v-.457;for(let p=0;p<6;p++){const k=L(.169,.359),T=c+L(-.29,.29),F=u+L(-.37,.21),x=L(.79,1.135),h=J([.28,.354,.18],L(.614,1.31)),C=T+L(-.03,.03);if(ae([T,F,-.023],[C,F,x],.042,Ue,3,5),Ee(C,F,x,k,k*.79,k*1.28,h,!0),!_e)for(let i=0;i<8;i++){const m=L(0,H),w=k*L(.71,1.13),D=C+w*Math.cos(m),P=F+w*Math.sin(m),I=x+k*L(-.55,.92),G=Y(D-.051,P-.033,I-.074,h,2,.71);Y(D+.044,P+.023,I-.044,h,2,.867),Y(D+.032,P-.061,I+.083,J(h,1.24),2,.911),$.push(G,G+1,G+2)}}}};l(1.08,10.58,-6.73),l(13.07,28.21,-6.73)})}function lt(){const{X:l,Y:f,angle:s,kind:v}=at,M=Math.cos(s),c=Math.sin(s),u=v==="rain",p=v==="port",k=u||p?-1:1,T=u?.885:p?.881:.96,F=u?1:p?1.035:1.041,x=.092*F,h=(p?.099:.076)*F,C=[.18,.16,.147],i=[.207,.192,.172],m=[.096,.091,.087];Object.assign(at,{top:T,ankle:x,span:h,size:F,f:k});function w(D,P,I,G,fe,ue){return Y(l+M*D-c*P,f+c*D+M*P,I,G,fe,ue)}for(const D of[-1,1]){const P=D===-1?8:11,I=D*h,G=[[.006,.083,.078],[.12,.088,.083],[.29,.087,.078],[.411,.077,.069],[.472,.073,.071],[.499,.077,.072],[.538,.071,.067],[.573,.065,.064],[.67,.073,.064],[.75,.072,.066],[.86,.063,.055],[.951,.067,.058],[.968,.071,.065],[1,.056,.052]];j(15,G.length,(ue,de)=>{const[he,ge,He]=G[ue],We=T+(x-T)*he,tt=Math.sin(de),ht=Math.cos(de),zt=1+.047*Math.sin(de*4+he*65)+.044*Math.cos(7*de+he*19),Mt=(p?1.066:1)*F*zt*(.816+.184*r.MathUtils.smoothstep(he,.013,.257)),nt=u?[1186+12*he+21*ht,741+137*he,0]:p?[1075+130*he+23*ht,397+220*he,(320+D*32+tt*19)/724]:[273+9*he+ht*10,845+88*he,.45];return nt[0]/=p?2172:1536,nt[1]/=p?724:1024,ye(P,r.MathUtils.smootherstep(he,.414,.569)),w(ht*ge*Mt,I+He*Mt*tt,We,nt,u?10:p?12.33:21,(.77+.105*zt)*(.87+.13*ht)*(.83+.17*Math.cos(de*2)))},!0);const fe=ue=>ye(ue>.11?D===-1?18:19:P+2);j(16,6,(ue,de)=>{const[he,ge,He,We]=[[.017,.136,.058,.056],[.029,.139,.06,.056],[.052,.137,.061,.055],[.073,.128,.062,.047],[.105,.086,.061,.012],[.152,.057,.053,-.005]][ue],tt=Math.cos(de),ht=Math.sin(de),zt=k*(We+ge*tt)*F;return fe(We+ge*tt),w(zt,I+ht*He*F*(1+tt*.091),F*(he+.009*Math.max(tt,0)),ue===0?i:C,3,1.02+.105*tt)},!0),j(16,3,(ue,de)=>{const he=Math.cos(de),ge=Math.sin(de);return fe(.056+.14*he),w(k*(.056+.14*he)*F,I+.061*F*ge*(1+he*.091),F*(.014*ue+.012*Math.max(he-.47,0)),ue===2?i:m,3,.781)},!0)}ye(0)}function ke(l,f,s,v,M,c,u,p){const k=p!=="green",T=p==="town",F=["sea","salt","blue"].includes(p),x=v/2,h=M/2,C=Math.cos(s),i=Math.sin(s),m=e.grade||0,w=Math.sin(m),D=Math.cos(m),P=(qe,je)=>Math.tan(m)*(C*qe-i*je),I=Math.tan(Math.abs(m))*(Math.abs(C)*x+Math.abs(i)*h)+.028,G=c+u;function fe(qe,je,Ge){const dt=C*qe-i*je;return[l+dt*D+(Ge+I)*w,f+qe*i+je*C,(Ge+I)*D-dt*w]}const ue=F?{sea:14,salt:15,blue:16}[p]:k?11:9,de=l*.769+f*1.328-Math.floor(l*.769+f*1.328);function he(qe,je,Ge,dt=0,kt=1,Xt=0,Ut=0){const[_t,Jt,ao]=qe,uo=dt!==1&&Math.abs(Math.abs(_t)-x)<.081&&(je>1056||dt>1.4&&Math.abs(Jt)<h*.895),ho=dt===1?Ut:uo?_t:Jt,Rt=uo?Jt:_t,Xe=c+(uo?u:0),Ne=Xt||(dt===1?3:dt>=2.8?5:dt>=1.8?4:uo?2:1),It=Ne===3?Math.abs(Jt)*Math.hypot(u,h)/h:ao,po=Ne===3?_t:Rt,no=Ne===3?Math.abs(Jt):Ne===1||Ne===2?Xe-ao:ao-Ft,vt=(de+(ho>0?.509:.078)+(uo?.275:0))%1,Ct=Math.round((uo?h:x)*1e3)*1024+Math.round(u*1e3/h);if(Ne===3){const So=k?257:283,da=k?1021:964,go=(T?.705:.833)+.115*vt,oa=(je-So)/da;je=So+da*((1-go)*(de*.82+.1)+(ho<0?oa:1-oa)*go)}const Ot=Y(...fe(...qe),[je/1536,Ge/1024,dt],ue,kt,-Ct/33554432);return Fe(Ot,po*1e3,It*1e3,no*1e3,Ne*1e3+vt*987)}const ge=(qe,je,Ge,dt=Qe,kt=3,Xt=4,Ut=Ge)=>ae(fe(...qe),fe(...je),Ge,dt,kt,Xt,Ut),He=[.262,.241,.218],We=k?[.489,.449,.396]:[.238,.252,.267],tt=k?[.728,.643,.542]:[.781,.71,.628],[ht,zt,Mt,nt,St,Ke,wt,qt,$t]=k?[48,1028,480,224,1103,1486,64,222,452]:[56,991,514,182,1075,1477,47,195,463],Ft=(Mt-$t)/(Mt-nt)*c,Ro=(qe,je)=>P(qe,je)-I-.06,oo=.118,Go=k?.191:.23,Dt=x+Go,fa=h+Go,Vt=c-Go*u/h,zo=(qe,je)=>[qe,je,Ro(qe,je)];function io(qe,je,Ge,dt,kt,Xt,Ut,_t,Jt=0,ao=1,uo=!1){const ho=Jt===0&&ao<.91?6:0,Rt=Jt===1?qe[1]+je[1]+Ge[1]+dt[1]:0,Xe=he(qe,kt,Xt,Jt,ao,ho,Rt),Ne=he(je,Ut,Xt,Jt,ao,ho,Rt),It=he(Ge,Ut,_t,Jt,ao,ho,Rt),po=he(dt,kt,_t,Jt,ao,ho,Rt);uo?Ie(Xe,po,It,Ne):Ie(Xe,Ne,It,po)}const wa=$.length;for(const qe of[-1,1]){const je=qe*x,Ge=qe*h;io(zo(je,Ge),zo(-je,Ge),[-je,Ge,Ft],[je,Ge,Ft],k?270:136,Mt-5,k?972:712,$t+8,0,.85);const dt=!k&&qe>0;io([je,Ge,Ft],[-je,Ge,Ft],[-je,Ge,c],[je,Ge,c],dt?zt:ht,$t,dt?ht:zt,nt),io(zo(je,-Ge),zo(je,Ge),[je,Ge,Ft],[je,-Ge,Ft],St+8,Mt-5,Ke-8,$t+7,0,.826),io([je,-Ge,Ft],[je,Ge,Ft],[je,Ge,c],[je,-Ge,c],St,$t,Ke,qt),$.push(he([je,-Ge,c],St,qt),he([je,Ge,c],Ke,qt),he([je,0,G],(St+Ke)*.5,wt)),io([-x,Ge,c],[x,Ge,c],[x,0,G],[-x,0,G],320,958,1213,771,1,.73,qe>0)}io(zo(-x,h),zo(x,h),zo(x,-h),zo(-x,-h),ht,Mt,zt,$t,0,.5);const hs=$.length;for(const qe of[-1,1]){const je=qe*fa,Ge=k?[257,1278,958,759]:[283,1247,968,775],[dt,kt,Xt,Ut]=Ge;io([-Dt,je,Vt+oo],[Dt,je,Vt+oo],[Dt,0,G+oo],[-Dt,0,G+oo],dt,Xt,kt,Ut,1,1,qe>0),io([-Dt,je,Vt],[Dt,je,Vt],[Dt,0,G],[-Dt,0,G],dt,Xt,kt,Ut,1,.38,qe<0),io([-Dt,je,Vt],[Dt,je,Vt],[Dt,je,Vt+oo],[-Dt,je,Vt+oo],dt,Xt,kt,Xt-8,1,.62,qe>0);for(const _t of[-Dt,Dt])io([_t,je,Vt],[_t,0,G],[_t,0,G+oo],[_t,je,Vt+oo],dt,Xt,dt+7,Ut,1,1,qe*_t>0)}const ps=$.length;S.push({beg:wa,end:hs,post:ps,x:l,y:f,yaw:s,A:x,B:h});const ms=!_e,Yo=(qe,je,Ge,dt,kt,Xt,Ut=!1)=>{const _t=je?St:ht,Jt=je?Ke:zt,ao=je?qt:nt,uo=(vt,Ct,Ot=0)=>{const So=2*(vt-_t)/(Jt-_t)-1;return je?[qe*(x+Ot),So*qe*h,Ct]:[(k?-qe:1)*So*x,qe*(h+Ot),Ct]},ho=vt=>vt>=ao?Ft+($t-vt)*(c-Ft)/($t-ao):c+(ao-vt)*u/(ao-wt),Rt=Ut?Math.max(.01,(Mt-Xt)*Ft/(Mt-$t)):ho(Xt),Xe=ho(dt),Ne=(vt,Ct,Ot)=>uo(vt,Ct,Ot),It=Ne(Ge,Rt,.042),po=Ne(kt,Rt,.042);io(It,po,Ne(kt,Xe,.042),Ne(Ge,Xe,.042),Ge,Xt,kt,dt,Ut?3:2+.012*(Math.floor(Ge/5)%11));const no=Ut?.055:.031;if(ms&&(ge(Ne(Ge-5,Xe+.047,.093),Ne(kt+5,Xe+.047,.093),.073,We,4,4,.011),ge(Ne(Ge-5,Xe+.031,.161),Ne(kt+5,Xe+.031,.161),.009,We,4,4,.023),!Ut)){ge(Ne(Ge-3,Rt+.033,.092),Ne(kt+3,Rt+.033,.092),.077,We,4,4,.008);for(const vt of[Ge+3,kt-3])ge(Ne(vt,Rt-.119,.067),Ne(vt,Rt-.026,.102),.026,He,3,4,.036)}for(const vt of[Ge,kt])ge(Ne(vt,Rt,.027),Ne(vt,Xe,.027),no,tt);for(const vt of[!1,!0]){const Ct=vt?Xe:Rt;ge(Ne(Ge-3,Ct,.052),Ne(kt+3,Ct,.052),vt?.086:.097,tt,3,4,.032),ge(Ne(Ge,Ct-.041,.043),Ne(kt,Ct-.041,.043),.056,He,3,4,.011)}if(Ut){const vt=(Ge+kt)*.5,Ct=Ro(...Ne(vt,0,.22))+.055,Ot=Math.max(1,Math.round((Rt-Ct-.05)/.174)),So=(Rt-Ct)/Ot;for(let go=0;go<Ot;go++){const oa=Rt-go*So,kn=Math.min(Ro(...Ne(Ge-7,0,go*.262)),Ro(...Ne(kt+7,0,go*.262)))-.05,zn=(oa-kn)*.5,Sn=kn+zn;ge(Ne(Ge-7,Sn,.155+go*.262),Ne(kt+7,Sn,.155+go*.262),.161,re,3.26,4,zn),ge(Ne(Ge-8,oa,.165+go*.262),Ne(kt+8,oa,.165+go*.262),.164,[.364,.35,.326],3.26,4,.025)}const da=k?kt-13:vt-7;ge(Ne(da,Rt+.86,.082),Ne(da,Rt+1.04,.082),.02,We,4,7)}else{const vt=(Ge+kt)/2;ge(Ne(vt,Rt,.056),Ne(vt,Xe,.056),.015,tt);for(const Ct of k?[.36,.64]:[.59]){const Ot=Rt+(Xe-Rt)*Ct;ge(Ne(Ge,Ot,.05),Ne(kt,Ot,.05),.013,tt)}}};for(const qe of[-1,1]){if(k){for(const Xe of[335,604,869])Yo(qe,!1,Xe-43,255,Xe+43,354);Yo(qe,!1,116,292,203,468,!0),Yo(qe,!0,1252,128,1336,216)}else{for(const Xe of[246,460,670,864])Yo(qe,!1,Xe-42,198,Xe+42,302);for(const Xe of[246,460,670])Yo(qe,!1,Xe-42,335,Xe+42,444);Yo(qe,!1,812,328,915,494,!0);for(const Xe of[1205,1365])for(const Ne of[164,330])Yo(qe,!0,Xe-38,Ne,Xe+38,Ne+111)}if(F&&qe===(p==="blue"?-1:1)){const Xe=p==="salt"?[0]:[-.397,.397];for(const Ne of Xe){const It=c*.283,po=c*.727,no=h*Ne,vt=Math.min(.632,.244*h),Ct=qe*(x+.048);io([Ct,no-vt,It],[Ct,no+vt,It],[Ct,no+vt,po],[Ct,no-vt,po],292,358,379,254,2);for(const Ot of[no-vt,no+vt])ge([Ct,Ot,It],[Ct,Ot,po],.045,tt);for(const Ot of[It,po])ge([Ct,no-vt-.083,Ot],[Ct,no+vt+.083,Ot],.068,tt,3,4,.048);ge([Ct+qe*.019,no,It],[Ct+qe*.019,no,po],.018,tt);for(const Ot of[.35,.63]){const So=It+(po-It)*Ot;ge([Ct+qe*.012,no-vt,So],[Ct+qe*.012,no+vt,So],.017,tt)}}}const je=qe*x,Ge=qe*h,dt=qe*fa,kt=Xe=>(k?-qe:1)*(2*(Xe-ht)/(zt-ht)-1)*x,Xt=(k?[116,203]:[812,915]).map(kt).sort((Xe,Ne)=>Xe-Ne);ge([-x-.025,Ge,Ft],[Xt[0]-.02,Ge,Ft],.043,tt,3,4,.034),ge([Xt[1]+.02,Ge,Ft],[x+.025,Ge,Ft],.043,tt,3,4,.034),ge([je,-h,Ft],[je,h,Ft],.048,tt,3,4,.034);for(const Xe of[-h,h])ge([je,Xe,Ft],[je,Xe,c+.02],.055,k?tt:We);for(const Xe of[-Dt,Dt])ge([Xe,dt,Vt+.052],[Xe,0,G+.052],.055,tt,3,4,.083),ge([Xe,dt,Vt+.121],[Xe,0,G+.121],.065,We,4,4,.013);if(ge([-Dt,dt,Vt-.017],[Dt,dt,Vt-.017],.065,We,4,12),ge([-Dt,dt+qe*.056,Vt+.027],[Dt,dt+qe*.056,Vt+.027],.012,ze,4,7),!_e){const Xe=Math.round(v/1.118);for(let Ne=0;Ne<=Xe;Ne++){const It=v*(Ne/Xe-.5);ge([It-.017,dt,Vt-.017],[It+.017,dt,Vt-.017],.07,ze,4,11),ge([It,Ge,Vt-.127],[It,dt,Vt-.044],.018,We,4,4,.013)}}const Ut=qe*(x-.31),_t=qe*(h+.094),Jt=Ro(Ut,_t)+.214,ao=[Ut,dt,Vt-.017],uo=[Ut,dt,Vt-.163],ho=[Ut,_t,Vt-.34],Rt=[Ut,_t,Jt];for(const[Xe,Ne]of[[ao,uo],[uo,ho],[ho,Rt],[Rt,[Ut,_t+qe*.133,Jt-.078]]])ge(Xe,Ne,.052,We,4,10);for(let Xe=Jt+.091;Xe<Vt-.31;Xe+=1.74)ge([Ut,_t,Xe],[Ut,_t,Xe+.042],.063,ze,4,10);if(!_e&&!k)for(let Ne=1;Ne<36;Ne++){const It=Dt*(2*Ne/36-1);ge([It,dt,Vt+oo],[It,0,G+oo],.014,We,4,4,.026)}}if(ge([-Dt-.062,0,G+oo],[Dt+.062,0,G+oo],.071,We,4,10),!k||T||p==="sea"){const qe=v*.235,je=-h*.36;ge([qe,je,c],[qe,je,G+.664],.249,[.285,.264,.261],3),ge([qe,je,G+.572],[qe,je,G+.683],.319,E,4),ge([qe,je,G+.682],[qe,je,G+.867],.154,E,4,11),ge([qe,je,G+.866],[qe,je,G+.902],.191,We,4,11)}}function ct(l,f){const s=(i,m,w)=>[l+i,f+m,w],v=[.061,.047,.039],M=[.166,.137,.084],c=[.154,.122,.095],u=(i,m,w,D,P=10)=>ae(s(...i),s(...m),w,D,3,P);function p(i,m=24,w=!1,D=!1){j(m,i.length,(P,I)=>{const[G,fe,ue,de,he,ge,He,We,tt=0]=i[P],ht=Math.cos(I),zt=Math.sin(I),Mt=1+.016*Math.sin(6*I-G*4)+.012*Math.cos(9*I+G*7),nt=fe+de*ht*Mt,St=ue+he*zt*Mt;w&&ye(6,r.MathUtils.smootherstep(G,.541,.928)),D&&ye(2,1-r.MathUtils.smootherstep(G,1.021,1.178));const Ke=ge+zt*We,wt=tt?tt+de*ht*421:0;return Y(...s(nt,St,G),[Ke/1536,He/1024,wt/1536],10,.94+.04*Math.cos(7*I+G))},!0)}ye(0),p([[.487,.009,0,.19,.242,319,709,126,762],[.517,.009,0,.188,.24,319,689,121,766],[.599,.007,0,.187,.235,319,652,117,766],[.666,.007,0,.186,.23,319,620,114,766],[.769,.007,0,.171,.216,318,568,107,765],[.851,.005,0,.156,.195,318,512,101,761],[.994,.002,0,.143,.18,316,437,93,759],[1.096,-.003,0,.132,.166,316,380,84,749],[1.157,-.003,0,.138,.174,316,346,87,751],[1.305,-.023,0,.142,.193,316,262,91,757],[1.391,-.025,0,.121,.191,316,213,94,751],[1.423,-.028,0,.114,.171,316,196,89,751],[1.47,-.033,0,.091,.119,316,169,59,749]],40,!0),ye(1);const k=(i,m,w,D,P,I)=>Y(...s(i,m,w),[D/1254,P/1254,.77],23,I),T=[[1.474,-.111,-.013,.026,182],[1.484,-.136,.024,.044,177],[1.495,-.145,.041,.053,172],[1.511,-.146,.057,.063,164],[1.522,-.147,.062,.069,159],[1.532,-.145,.068,.073,154],[1.54,-.144,.069,.075,150],[1.55,-.144,.071,.077,145],[1.56,-.144,.073,.078,140],[1.571,-.143,.075,.079,135],[1.582,-.142,.077,.08,130],[1.603,-.144,.08,.081,120],[1.634,-.146,.073,.081,106],[1.661,-.131,.056,.064,92],[1.681,-.095,.011,.045,83],[1.689,-.045,-.03,.014,79]];j(52,T.length,(i,m)=>{const[w,D,P,I,G]=T[i],fe=Math.cos(m),ue=Math.sin(m),de=I*ue,he=Math.max(0,fe),ge=w-1.55,He=(.021*Math.exp(-ge*ge/135e-6)+.012*Math.exp(-((ge-.016)**2)/58e-5))*Math.exp(-de*de/172e-6)*he,We=D+(P-D)*(.5-.5*fe)-He;return Y(...s(We,de,w),[(320-de*928)/1254,Math.max(716,796+(G-150)*2.43)/1254,fe],24,(.49+.41*r.MathUtils.smoothstep(fe,-.056,.86))*(.13+.87*r.MathUtils.smoothstep(1.612-w,0,.041)))},!0);const F=[[.104,1.578,.004,.009,0,0],[.103,1.582,.06,.098,0,.15],[.079,1.593,.091,.13,.002,.29],[.029,1.603,.11,.151,.007,.39],[-.035,1.6,.121,.159,.016,.49],[-.085,1.586,.132,.148,.022,.61],[-.126,1.565,.137,.135,.037,.74],[-.161,1.541,.14,.096,.048,.89],[-.173,1.533,.14,.088,.052,.96],[-.178,1.53,.138,.085,.053,1],[-.178,1.53,.129,.072,.052,.99],[-.164,1.539,.109,.065,.042,.98],[-.136,1.539,.089,.066,.021,.965],[-.101,1.552,.078,.071,.01,.94],[-.067,1.55,.048,.049,.006,.93],[-.046,1.55,.005,.005,0,.92]];j(56,F.length,(i,m)=>{const[w,D,P,I,G,fe]=F[i],ue=Math.sin(m),de=Math.cos(m),he=w-G*de+.0033*Math.sin(4*m+5*fe),ge=P*ue*(1-.16*de+.015*Math.sin(m*8+3*fe)),He=D+I*de-.0035*Math.sin(5*m+3*fe),We=.93+.065*Math.cos(9*m+fe)+.07*Math.cos(14*fe),tt=1007+142*fe+42*ue,ht=139+33*de+4*Math.sin(fe*6.28);return k(he,ge,He,ht,tt,i>9?Math.max(.18,.38-.11*(i-10)):i===9?.59:We*.884)},!0),ye(0);const x=[[1.354,.099,.128],[1.372,.126,.157],[1.405,.128,.145],[1.426,.14,.151],[1.458,.139,.146],[1.473,.148,.145],[1.506,.139,.13],[1.498,.095,.1]];j(42,x.length,(i,m)=>{const[w,D,P]=x[i],I=Math.sin(m),G=Math.cos(m);return k(-.035+D*G,P*I,w+.024*G+.011*I+.004*Math.sin(4*m+i*.1),315+89*I,949-i*8.5+8*I,.98-.16*(i===2||i===4))},!0),ye(2),p([[.817,-.064,-.273,.065,.039,166,521,19,744],[.856,-.051,-.274,.063,.048,166,503,23,751],[1.047,.002,-.254,.069,.055,185,397,26,761],[1.13,.018,-.245,.082,.059,192,355,28,769],[1.31,-.011,-.206,.083,.062,210,252,32,778],[1.382,-.018,-.186,.067,.054,229,217,29,781],[1.417,-.018,-.167,.027,.027,226,207,14,769]],24,!1,!0),ye(14),p([[1.037,-.076,.216,.038,.033,432,373,12],[1.07,-.059,.233,.102,.062,433,356,32],[1.128,-.036,.227,.092,.063,433,334,30],[1.317,-.012,.206,.084,.065,412,249,31],[1.391,-.031,.183,.069,.054,402,211,24],[1.416,-.029,.16,.035,.028,400,206,14]]),ye(15),p([[1.063,-.081,.218,.055,.046,442,356,24],[1.117,-.147,.166,.079,.075,448,341,19],[1.184,-.204,.116,.054,.05,440,325,20],[1.23,-.225,.091,.043,.044,445,319,17]]);const h=[.15,.108,.084];ye(16),q(...s(-.071,-.274,.794),.045,.03,.071,h,3,13),u([-.078,-.25,.802],[-.112,-.247,.77],.013,h),ye(17),q(...s(-.224,.098,1.25),.045,.042,.054,h,3,14);for(let i=0;i<4;i++){const m=1.216+.0195*i;u([-.251,.085,m],[-.269,.115,m+.005],.0112,h,8),u([-.269,.115,m+.005],[-.239,.137,m+.011],.0107,h,8)}u([-.253,.077,1.242],[-.253,.108,1.284],.014,h),lt(),ye(5),p([[.817,.088,-.187,.036,.051,218,530,21,860],[.868,.101,-.191,.071,.099,235,501,38,861],[1.008,.113,-.177,.068,.097,242,429,41,862],[1.045,.111,-.168,.028,.072,248,420,28,853]]),ye(0),u([.049,.112,1.418],[.146,-.143,1.026],.011,c,8),ye(4),u([-.234,.11,1.12],[-.212,.09,1.946],.0074,M),u([-.234,.11,1.118],[-.23,.106,1.277],.013,v);const C=(i,m)=>[-.212+.561*m*Math.cos(i),.09+.561*m*Math.sin(i),1.946-.196*m*m+.036*m*Math.cos(i)+.011*(1-Math.cos(12*i))*m*m];j(72,11,(i,m)=>{const[w,D,P]=C(m,.003+i*.0997),I=.873+.039*Math.cos(12*m)+.021*Math.cos(24*m)+.078*Math.cos(m+.22)-.08*(i/10)**3;return Y(...s(w,D,P),[.532+(D-.09)*.596,.029+.065*i*.1+.018*Math.cos(m),1],10,I)});for(let i=0;i<12;i++){const m=i*H/12;for(let w=0;w<8;w++)u(C(m,w/8),C(m,(w+1)/8),.0023,M,4);u([-.217,.094,1.795],C(m,.51),.0034,M,4),u(C(m,1),C(m,1.029),.0041,M,6)}u([-.212,.09,1.935],[-.212,.09,1.984],.011,M)}function yt(l,f){const v=(P,I,G)=>[l+(P-1056)*.002366,f+I*.002366,(702.3-G)*.002366],M=[.55,.325,.223],c=[.237,.146,.109],u=[.098,.108,.118],p=[.254,.259,.249],k=[.339,.356,.371],T=(P,I,G,fe=u,ue=8,de=G)=>ae(v(...P),v(...I),.002366*G,fe,3,ue,.002366*de);function F(P,I=1,G=24,fe=0){j(G,P.length,(ue,de)=>{const[he,ge,He,We,tt,ht=1]=P[ue],zt=Math.sin(7*de+he*.057),Mt=Math.cos(4*de-he*.062),nt=1+(.029*zt+.016*Mt)*ht,St=ge+We*Math.cos(de)*nt,Ke=He+tt*Math.sin(de)*nt;fe?ye(fe,r.MathUtils.smootherstep(he,226,293)):I===1&&ye(6,1-r.MathUtils.smootherstep(he,230,351));const wt=I===1&&!fe?r.MathUtils.smootherstep(he,266,377):0,qt=ge+.815*(St-ge),$t=qt+(1104+.344*(St-1061)-qt)*wt,Ft=fe?12*r.MathUtils.smootherstep(he,308,354):0,Ro=[$t/2172,(he-5.3*wt-Ft)/724,(Ke*(.896-.099*wt)+320)/724],oo=(.908+.055*zt+.021*Mt)*(1-wt*(ue===0?.39:ue===1?.18:ue===2?.03:0)),Go=wt*(2.52*Math.sin(3*de+.66)+1.17*Mt+2.017*Math.cos(de-.316));return Y(...v(St,Ke,he+Go),Ro,I===1?12:13,oo)},!0)}F([[389,1060,0,82,91],[388,1060,0,87,95],[384,1060,0,88,96],[378,1060,0,87,96],[375,1061,1,84,95],[369,1063,1,86,97],[355,1063,1,83,94],[336,1064,0,78,89],[289,1062,0,71,81],[250,1061,1,66,76],[216,1064,0,65,73],[178,1065,1,61,76],[145,1064,0,49,83],[121,1062,0,34,62],[104,1060,2,29,47]],1,36),F([[175,1088,2,29,46],[150,1079,2,47,57],[123,1062,1,57,71],[109,1062,2,51,63],[94,1070,2,34,43],[86,1074,1,16,24]],1,28),ye(1),F([[119,1034,0,24,26],[97,1033,0,28,30],[73,1036,0,25,26]],0);const x=[[114,1006,1028,10],[110,993,1038,19],[104,990,1049,24],[95,990,1057,28],[88,991,1061,31],[82,992,1064,32],[79,992,1064,33],[75,991,1064,34],[68,992,1064,34],[62,991,1064,34],[55,991,1061,31],[49,996,1055,26]];j(40,x.length,(P,I)=>{const[G,fe,ue,de]=x[P],he=Math.cos(I),ge=de*Math.sin(I),He=8.71*Math.exp(-((G-79)**2)/26-ge*ge/34)+3.1*Math.exp(-((G-71)**2)/38-ge*ge/24),We=fe+(ue-fe)*(.5-.5*he)-He*Math.max(0,he);return Y(...v(We,ge,G),[(940-ge*2.031)/1254,(778+(G-79)*2.51)/1254,he],24,.939)},!0);const h=[[83,1052,0,18,29],[72,1036,0,35,38],[65,1031,0,41,40],[60,1029,0,43,41],[54,1029,0,42,40],[41,1030,0,41,38],[35,1031,0,38,36],[26,1033,0,29,27],[17,1036,0,13,13],[16,1037,0,3,3]];j(32,h.length,(P,I)=>{const[G,fe,ue,de,he]=h[P],ge=Math.cos(I),He=he*Math.sin(I);return Y(...v(fe+de*ge,He,G-4+7*ge),[(940-He*1.704)/1254,(634+Math.min(67,(G-16)*1.44))/1254,.939],23,.94+.06*ge)},!0),lt(),ye(2),F([[356,1162,132,19,20],[328,1151,125,26,21],[306,1149,121,25,20],[267,1136,112,24,25],[247,1127,107,29,28],[205,1105,97,31,32],[163,1084,80,28,28],[141,1083,66,20,22]],1,24,2),ye(14),F([[354,1e3,-133,18,19],[342,1008,-135,24,23],[318,1028,-130,24,24],[290,1049,-119,30,26],[266,1057,-110,28,29],[244,1054,-103,31,30],[207,1057,-98,34,32],[173,1059,-81,32,37],[146,1057,-74,29,32],[135,1056,-68,16,18]],1,28,14);const C=[.486,.301,.227],i=[.527,.349,.254],m=(P,I,G,fe,ue,de,he)=>q(...v(P,I,G),.002366*fe,.002366*ue,.002366*de,he,3,_e?7:10);ye(16),T([1159,131,346],[1164,132,358],18.9,c,14),T([1161,132,349],[1170,132,372],12.5,M,12),m(1171,132,371,17,9,17,i);for(let P=0;P<4;P++){const I=1158+8.28*P,G=3.7*Math.abs(P-1.78),fe=[I,133,376-G*.42],ue=[I+3.1,131,393-G],de=[I+.5,124.5,400-G];T(fe,ue,4.53,i,8),T(ue,de,4.04,C,8),m(...de,3.98,3.91,4,C)}T([1160,128,366],[1152,119,381],5.91,i),m(1152,119,381,5.46,5.05,5.21,i),ye(17),T([1009,-134,337],[998,-133,355],19,c,14),T([1008,-133,342],[989,-135,366],13,M,12),m(992,-136,361,18,13,12,i);for(let P=0;P<4;P++){const I=979.7+8*P,G=368.8+.067*(I-992),fe=[I,-143,G-7],ue=[I-1.5,-145,G+7],de=[I,-136,G+11],he=[I+1,-127,G+7];T(fe,ue,4.51,i),T(ue,de,4.13,M),T(de,he,3.91,C),m(...ue,4.4,4.47,4.84,i)}T([979,-134,358],[976,-124,373],5.74,i,9),m(976,-124,373,5,5.41,5.72,i),ye(4);const w=(P,I,G)=>[985+P-.1*G,-135+I,437+G+.067*P],D=(P,I,G,fe,ue=G)=>T(w(...P),w(...I),G,fe,4,ue);D([-77,0,53],[77,0,53],51,p,5),D([-75,0,-67],[75,0,-67],4.55,k,4.5),D([-25,0,-67],[25,0,-67],5.5,u),D([-74,0,-66],[-78,0,-39],4.5,k),D([74,0,-66],[78,0,-39],4.5,k);for(const P of[-1,1]){D([P*79,-51,-2],[P*79,51,-2],4,p,58);for(const I of[-1,1])D([P*82,I*39,-52],[P*82,I*39,51],2.8,k),D([P*85,I*39,-49],[P*85,I*39,43],1.47,u);D([P*82,-51,45],[P*82,51,45],3.61,k),D([P*82,-52,-44],[P*82,52,-44],3.09,k),D([P*81,-56,-57],[P*81,56,-57],6,p,7),D([-80,P*50,7],[80,P*50,7],4,[.239,.25,.261],48);for(const I of[-1,1])D([I*25,P*50,-52],[I*80,P*50,-52],4,p,12);D([-86,P*53,-65],[86,P*53,-65],5,k,4),D([-81,P*53,49],[81,P*53,49],5,p,5);for(const I of[-66,66])D([I,P*54,-62],[I,P*54,48],3,p)}}function xt(l,f,s,v,M,c,u,p=1){const k=Math.cos(s),T=Math.sin(s);function F(i,m,w){const D=p*(i-v)*c,P=w*c;return[l+k*D-T*P,f+T*D+k*P,(M-m)*c]}function x(i,m,w,D=1,P=1,I=0,G=0,fe=u){return Y(...F(i+I,m+G,w),[i/1536,m/1024,D],fe,P)}function h(i,m=10,w=1,D=!1,P=null,I=0){j(m,i.length,(G,fe,ue)=>{const[de,he,ge,He,We,tt=0,ht=w]=i[G],zt=Math.sin(fe),Mt=Math.cos(fe),nt=I?1+L(-I,I):1,St=He*zt*nt,Ke=de+(D?0:St),wt=he+(D?St:0)+tt*Mt,qt=ge+We*Mt*nt,$t=.93-.051*zt+.093*(G>0&&G+1<i.length?1:0);return P?P(Ke,wt,qt,ht,$t,G,ue):x(Ke,wt,qt,ht,$t)},!0)}function C(i,m,w,D,P=3,I=7){ae(F(...i),F(...m),w*c,D,P,I)}return{xyz:F,dot:x,loft:h,tube:C}}function ft(l,f){const{xyz:s,tube:v}=l,M=f?[[720,793,796,5,174],[717,790,798,10,168],[713,776,799,12,158],[710,769,799,13,151],[708,766,799,14,146],[705,764,800,14,139],[702,765,800,14,132],[696,767,800,14,119],[690,774,796,13,106],[685,779,790,7,96]]:[[704,760,769,5,706],[701,754,772,10,703],[697,744,774,13,699],[692,739,775,15,694],[688,738,775,16,689],[686,738,775,16,687],[683,737,775,16,684],[679,735,775,17,679],[675,734,776,17,675],[670,734,775,16,670],[666,737,772,15,667],[662,743,767,9,666]];if(j(28,M.length,(c,u)=>{const[p,k,T,F,x]=M[c],h=Math.cos(u),C=Math.sin(u)*F,i=Math.exp(-((p-(f?708:686))**2)/12-C*C/13)*Math.max(0,h),m=k+(T-k)*(.5+.5*h)+i*4.1,w=f?315+C*4.91:943+C*4.227,D=f?173+(p-708)*4.95:166+(p-686)*4.553;return Y(...s(m,p,C),[w/1254,D/1254,h],24,f?.744:.963)},!0),f){const c=[[760,703,3,6,0],[765,701,14,20,1],[781,700,22,25,2],[794,701,21,24,4],[802,704,20,20,6],[804,705,19,18,6],[804,705,17,16,6],[798,705,15,14,4],[793,706,13,12,1],[787,706,3,3,0]];j(32,c.length,(u,p)=>{const[k,T,F,x,h]=c[u],C=Math.sin(p),i=Math.cos(p),m=k+h*i+.79*Math.sin(5*p+k*.11),w=T-x*i+.62*Math.sin(7*p),D=311+(40+2*u)*C,P=29-9*i+4*u+7*C;return Y(...s(m,w,F*C),[D/1254,P/1254,1.02],23,u>5?.23:u===5?.78:1.04)},!0)}else{const c=[[646,755,7,9],[650,754,17,16],[656,754,24,20],[662,755,27,22],[667,759,27,21],[670,756,24,20],[671,752,18,17]];j(32,c.length,(u,p)=>{const[k,T,F,x]=c[u],h=x*Math.sin(p),C=Math.cos(p);return Y(...s(T+F*C,k-2*C,h),[(940+3.721*h)/1254,(16+(k-646)*2.93)/1254,1.01],23,.85+.14*C)},!0);for(const u of[-1,1])v([743,667,u*14],[759,699,u*12],1.15,E,3,6),v([759,699,u*12],[765,665,u*16],1.16,E,3,6)}}function Lt(l,f,s,v){const M=xt(l,f,s,774,990,.00554*v,21),{loft:c,tube:u,xyz:p}=M;c([[780,711,0,14,24],[776,723,0,22,39],[774,738,0,24,46],[775,764,0,26,42],[770,798,0,30,34],[770,821,0,35,43],[770,828,0,34,42]],20,1,!1,(k,T,F,x,h)=>(ye(6,1-r.MathUtils.smootherstep(T,763,823)),Y(...p(k,T,F),[(316+3.38*F)/1254,(273+2.895*(T-710))/1254,1.03],23,h)),.025),ye(1),ft(M,!0),c([[783,714,0,14,14],[783,718,0,21,19],[781,721,0,22,21],[779,724,0,20,21],[777,728,0,17,19],[776,733,0,13,17]],24,1,!1,(k,T,F,x,h)=>Y(...p(k,T,F),[(317+3.73*F)/1254,(253+(T-714)*3.2)/1254,.879],23,h),.012),ye(5),c([[741,718,0,12,16],[734,725,0,20,31],[729,743,0,22,34],[726,780,0,23,34],[727,800,0,19,35],[730,810,0,14,26]],20,.44,!1,(k,T,F,x,h)=>Y(...p(k,T,F),[(289+.773*F)/1536,(716+.883*(T-718))/1024,.44],21,h),.037);for(const k of[-1,1]){ye(k>0?2:14);const T=k*41,F=20*k;c([[774,726,T*.77,7,8],[776,731,T*.93,12,12],[778,748,T,15,15],[773+F*.54,774,T*1.06,14,13],[776+F*.756,796,T*1.13,13,12],[778+F*.877,810,T*1.25,11,12],[784+F,830,T*1.26,11,10],[788+F,837,T*1.24,10,9]],16,1,!1,(h,C,i,m,w)=>(ye(k>0?2:14,r.MathUtils.smootherstep(C,760,792)),Y(...p(h,C,i),[(482+.255*(C-731)+.46*(h-775-F*.56)+.61*(i-T*1.106))/1254,(414+1.715*(C-731))/1254,1.03],23,w)),.028),ye(k>0?16:17);const x=(h,C,i,m,w)=>Y(...p(h,C,i),[(241.33+.398*(i-T*1.24))/1536,(840+.47*(C-835))/1024,.32],21,w);c([[787+F,834,T*1.24,7,6],[790+F,841,T*1.25,9,6],[792+F,849,T*1.245,8,5],[793+F,856,T*1.193,6,4],[795+F,858,T*1.16,4,3]],11,.35,!1,x),c([[795+F,839,T*1.21,3,3],[799+F,845,T*1.16,4,3],[800+F,850,T*1.136,2,2]],8,.35,!1,x),ye(0),u([730,748,T*.72],[767,726,T*.68],2.4,E),u([764,791,T*.72],[728,805,T*.62],3.1,E)}lt()}function Nt(l,f,s){const v=xt(l,f,s,745,1014,.00461,21),{dot:M,loft:c,tube:u,xyz:p}=v;for(const h of[631,858]){ye(h===631?4:5),j(_e?27:43,9,(i,m)=>{const w=i*Math.PI*.25,D=70.95+5.28*Math.cos(w);return M(h+D*Math.cos(m),938+D*Math.sin(m),5.7*Math.sin(w),.28)});for(let i=0;i<24;i++){const m=i*H/24;u([h,938,i%2===0?6:-6],[h+68*Math.sin(m),938+68*Math.cos(m),0],.53,ze,4,4)}u([h,938,-11],[h,938,11],6,re,4)}ye(0);const k=[631,938,0],T=[725,954,0],F=[684,841,0],x=[810,836,0];for(const[h,C]of[[k,T],[k,F],[T,F],[F,x],[x,T],[x,[858,938,0]],[x,[803,801,0]],[[803,801,0],[845,796,0]]])u(h,C,3.72,E,4);u([811,799,-58],[811,799,58],3.1,E),u([703,763,0],[715,847,0],4.8,E),u([667,825,0],[717,825,0],8,E),u([725,954,-24],[725,954,24],6,E,4),ye(2),c([[686,785,0,21,31],[690,803,0,30,39],[696,821,0,29,36],[703,828,0,14,16]],14,.49),c([[739,687,0,17,23],[730,702,0,27,40],[720,730,0,33,43],[708,750,0,36,39],[696,771,0,36,34],[688,790,0,32,36],[681,798,0,24,33]],24,1,!1,(h,C,i,m,w,D,P)=>{const I=r.MathUtils.smoothstep(-Math.sin(P*H/24),.015,.792),G=947+i*3.29,fe=279+(C-687)*3.01;return Y(...p(h,C,i),[G/1254,fe/1254,1.02-I],25,w)},.045),c([[698,701,0,15,19],[684,711,0,21,31],[663,737,0,22,32],[653,755,0,19,31],[651,773,0,12,27]],18,.36,!1,(h,C,i,m,w)=>Y(...p(h,C,i),[(1177+(C-735)*.44)/1536,(821+i*.865)/1024,.96],22,w));for(const h of[-1,1])u([696,702,h*10],[676,714,h*18],2.4,E),u([676,714,h*18],[648,738,h*20],2.5,E),u([648,738,h*20],[636,758,h*16],2.3,E),u([636,758,h*16],[641,771,h*11],2.3,E),u([640,750,h*21],[640,750,h*13],2.6,re,4);u([642,748,-17],[642,748,17],1.47,re,3,5),ye(1),c([[748,680,0,11,12],[746,698,0,14,17],[742,708,0,14,17]],14,.47,!1,(h,C,i)=>Y(...p(h,C,i),[(890+i*.69)/1254,(247+(C-680)*.53)/1254,.71],23,.88)),ft(v,!1);for(const h of[-1,1]){ye(2);const C=h*40;u([690,712,C*.8],[742,704,C*.74],4.3,E),c([[728,698,C*.79,8,11],[731,705,C*.96,14,15],[739,723,C,20,19],[749,750,C,17,17],[760,763,C,18,16],[778,777,C*1.14,19,14],[797,790,C*1.24,12,14],[803,798,C*1.29,9,10]],16,1,!1,(i,m,w,D,P)=>Y(...p(i,m,w),[(1130+(i-731-.67*(m-705))*.58+.34*(m-705)+.72*(w-C*1.17))/1254,(418+1.86*(m-705))/1254,1.006],23,P),.039),ye(0),c([[804,787,C*1.28,7,7],[809,793,C*1.28,12,10],[815,800,C*1.28,13,11],[817,807,C*1.28,9,9],[815,810,C*1.28,6,7]],14,.22),u([813,801,C*1.27],[825,794,C*1.27],4.5,E),u([811,799,C*1.28],[832,797,C*1.28],3.6,E),u([831,796,C*1.28],[835,812,C*1.28],2,re),u([835,812,C*1.28],[833,826,C*1.28],1.6,re),c([[619,847,C*.74,22,16],[615,858,C*.75,35,18],[612,916,C*.75,28,19],[611,929,C*.75,20,15]],11,.37),c([[846,883,C*.66,17,14],[845,896,C*.66,25,15],[845,953,C*.66,21,12]],10,.33),u([631,938,C*.24],[596,853,C*.46],2,E,4,5),u([818,889,C*.59],[862,860,C*.19],2,E,4,5),u([858,938,C*.3],[850,882,C*.46],1.7,E,4,6),u([626,938,C*.26],[638,845,C*.49],1.7,E,4,6),u([585,846,C*.49],[675,845,C*.49],2,E,4,6),u([619,847,C*.56],[696,836,0],1.9,E,4,6),u([828,884,C*.65],[865,884,C*.58],1.41,re,4,6)}for(const[h,C,i]of[[631,938,10],[725,954,17]])for(let m=0;m<16;m++){const w=m*H/16,D=(m+1)*H/16;u([h+i*Math.cos(w),C+i*Math.sin(w),-13],[h+i*Math.cos(D),C+i*Math.sin(D),-13],1.4,re,4,4)}u([631,928,-13],[725,937,-13],.88,re,4,4),u([631,948,-13],[725,971,-13],.88,re,4,4),u([755,908,0],[784,871,0],9.5,re,4,9),u([783,872,0],[789,865,0],5.43,E);for(const h of[-1,1]){const C=h<0?8:11,i=h*25;ye(h<0?6:7),u([725,954,i*.82],[725,989,i*.82],3.5,E,4,9),u([725,989,i*.81],[725,989,i*1.43],2.7,ze,4,7);const m=[[808,24,18,695,815],[823,24,18,716,817],[851,19,16,742,818],[879,16,15,751,825],[895,16,14,747,832],[905,15,13,744,843],[916,16,13,737,853],[937,15,13,732,870],[960,12,12,719,889],[987,12,11,710,901]];j(14,m.length,(w,D)=>{const[P,I,G,fe,ue]=m[w],de=Math.sin(D),he=Math.cos(D);return ye(C,r.MathUtils.smootherstep(P,882,919)),Y(...p(696+de*I,P,i+he*G),[(fe+11*de)/1536,ue/1024,.42],21,.84+.097*de)},!0),ye(C+2),c([[690,989,i,11,10],[694,982,i,16,13],[701,984,i,18,14],[721,989,i,13,14],[737,991,i,11,12],[746,993,i,6,7]],14,.32,!0,(w,D,P,I,G)=>Y(...p(w,D,P),[w/1536,(D-76)/1024,I],21,G))}ye(0),c([[583,828,0,10,14],[598,828,0,14,28],[629,828,0,16,29],[653,829,0,13,23]],12,.44,!0)}const[,,,,Pt]=e.orbit.hero,Bt=(l,f)=>xe((l-Pt)*(z-f)*e.orbit.gate,f),X=(l,f)=>l*ee+f*O<-1.4,te=(l,f,s)=>Math.abs(f)-N<s&&Math.abs(l)<5;function pe(l,f,s,v,M=!1){for(let c=0;c<v;c++){const u=l+L(-.63,.63),p=f+L(-.52,.53),k=s*L(.61,1.15);W(u,p,k,_e?11:19),M&&c%2===0&&y(u,p,k+.065)}}if(!["city","pier"].includes(t)){for(const l of[-1,1])if(!(t==="kirk"&&l<0)){for(let f=0;f<(t==="kirk"?0:_e?68:121);f++){const s=L(-12,12);let v=ne(s,l,.08+Math.pow(ie(),1.46)*4.53);if(t==="skogar"&&Math.abs(v-Po(s))<.24&&(v+=v<Po(s)?-.27:.27),t==="lava"&&-.862*s+.508*v<-2.32||X(s,v)&&!["land","desert","arnar"].includes(t))continue;const M=L(.013,t==="land"||t==="desert"?.113:.061);et(s,v,M,M*L(.18,.57))}if(K[3])for(let f=0;f<(_e?45:83);f++){const s=L(-11,11);let v=ne(s,l,L(.26,3.62));if(t==="skogar"&&Math.abs(v-Po(s))<.9&&(v=Po(s)+(v<Po(s)?-1:1)*.93),X(s,v)&&!["arnar","thing"].includes(t))continue;const M=L(.095,.306);W(s,v,M,_e?10:17),f%5===0&&y(s,v,M+.08),f%3===0&&W(s-.27,v+.033,M*.57,16)}}}switch(t){case"town":Je("Touring cyclist","bike",23.89,-5.82,-.247,()=>Nt(23.89,-5.82,-.247)),b("Wood rail",()=>R(-3.98,1.42,-1,1.47,"rail")),b("Cabin",()=>ke(-12.35,20.46,.09,9.83,5.29,3.02,1.95,"town")),b("Lupines",()=>{pe(...Bt(.965,7.12),.58,31,!0);for(let l=0;l<13;l++){const[f,s]=Bt(L(.87,1.034),L(6.32,7.42)),v=L(.41,.98),M=L(.06,.22);ae([f,s,0],[f+M,s,v],.005,mt,2);for(let c=0;c<11;c++){const u=1-c/11*.28,p=.012+.022*c/11,k=H*c*.412;q(f+M*u+p*.42*Math.cos(k),s+p*.53*Math.sin(k),v*u,p,p,.021,J([.598,.433,.837],L(.68,1.19)),2,6)}}});break;case"reynis":{b("Foreshore",()=>{for(const[l,f,s]of[[-.065,1.317,1.793],[.056,.852,1.17],[.135,1.1,.949],[.222,.811,.713],[.32,.91,.582],[.377,.645,.351]]){const[v,M]=Bt(l,8.077+l*1.8);et(v,M,f,s);for(let c=0;c<8;c++){const u=f*L(.14,.41);et(v+L(-f,f),M+L(-f,f),u,L(.3,.75)*u)}}}),b("Basalt columns",()=>{const l=(p,k,T)=>r.MathUtils.smoothstep(T,p,k),f=p=>l(-34,-24,p)*(1-l(-13,-3.5,p)),s=p=>-13.71-.021*p+1.06*Math.sin(p*.314)+.33*Math.sin(p*1.16),v=p=>f(p)*(.813+.19*Math.cos(p*.341)+.161*Math.cos(p*.949)+.08*Math.cos(p*2.844)),M=p=>2.14*v(p)+.9*(1-l(-29,-25,p))*f(p)+.19;for(let p=0;p<3;p++)for(let k=0;k<45;k++){const T=-26.06+k*.456+p%2*.214+L(-.046,.043),F=s(T)+.393*p+L(-.052,.067),x=.8*M(T)*L(.83,1.12)*(1-.23*p*L(.62,1.31));if(x<.267||ie()<.228*p)continue;const h=L(-.09,.149)-.08,C=L(-.043,.082),i=L(-.193,.146),m=L(-.27,.3),w=J(le,L(.82,1.25)),D=L(.22,.292),P=L(.81,1.01),I=x*L(.42,.73);j(6,7,(G,fe)=>{const ue=[-.125,I-.043,I-.014,I,x-.091,x-.038,x][G],de=D*[1.08,1,.95,1,.99,.93,.731][G]*L(.959,1.039),he=de*Math.sin(fe+i),ge=de*Math.cos(fe+i);return Y(T+he+h*ue,F+ge+C*ue,ue+m*he,w,.9,P*[.48,.85,.61,.82,.93,1,.95][G])},!0)}const c=_e?109:181,u=_e?25:39;for(let p=0;p<=u;p++)for(let k=0;k<c;k++){const T=-34+(k+L(-.213,.213))*31.31/(c-1),F=p/u,x=1.38+f(T)*(4.75+1.726*Math.cos(.46*T)),h=(F-.76)*x*1.52+L(-.034,.038),C=s(T)+h,i=.756+.096*Math.sin(1.16*T)+.046*Math.cos(2.47*T),m=l(0,.72,F)*(1-l(i-.071,i+.191,F)),w=M(T)*m*(.873+.073*Math.sin(2.6*T+2.74*C)+L(-.036,.051))-.128,D=Y(T,C,w,[.392,.407,.22],.63,.85+.13*f(T));p&&k&&Ie(D-1-c,D-c,D,D-1)}for(let p=0;p<(_e?49:83);p++){const k=L(-27,-2.25),T=s(k)+L(.66,3.83),F=(.16+.81*ie()**2)*(.27+.72*f(k));Te(k,T,F,5),p%3===0&&W(k+.59*F,T+.32,.15+L(0,.21),19,[.476,.4,.228])}});break}case"skogar":Je("Backpacker","trail",8.16,-5.32,.337,()=>Lt(8.16,-5.32,.337,.984)),b("Rope",()=>R(-6.23,1.6,-1,1.66,"rope")),b("Moss",()=>{const[l,f]=Bt(.922,5.931);Te(l,f,.543,14),pe(l,f,.467,33,!0)}),b("Trail edge",()=>{for(const l of[-1,1]){for(let f=0;f<(_e?56:104);f++){const s=L(-22.5,31.2),v=Po(s)+l*L(.59,1.46),M=L(.04,.19);W(s,v,M,_e?7:13,[.385,.44,.162]),f%3===0&&et(s+.16,v,M*.61,M*.24)}for(let f=0;f<(_e?46:83);f++){const s=L(-19,30),v=Po(s)+l*L(.25,.9),M=L(.012,.059);et(s,v,M,M*L(.18,.45))}for(let f=0;f<(_e?9:19);f++){const s=L(30.5,40),v=Po(s)+l*L(.57,1.18);W(s,v,L(.07,.24),_e?6:9,[.38,.43,.158])}}});break;case"desert":{b("Cinder",()=>{for(const l of[1,-1])for(let f=0;f<12;f++){const s=L(-11,12),v=ne(s,l,L(1.47,5.38));Te(s,v,L(.127,.719),9)}});break}case"land":b("Obsidian",()=>{for(let l=0;l<9;l++){const f=L(.76,1.095),s=L(3.32,5.16),[v,M]=Bt(f,s);Te(v,M,L(.14,.684),7)}}),b("Scree",()=>{for(let l=0;l<29;l++){const f=L(-11,11),s=ne(f,1,L(.912,5.6)),v=L(.196,.683);Te(f,s,v,5)}});break;case"thing":{Q(!1);const l=Ce.list,f=s=>l[s].home;b("Pasture",()=>{for(let s=0;s<l.length;s++){const[v,M]=f(s);for(let c=0;c<(_e?17:62);c++){const u=v+L(-1.45,1.33),p=M+L(-.91,1.43);W(u,p,L(.095,.232),_e?7:13,J([.543,.445,.284],L(.72,1.12)))}}}),b("Fence",()=>R(-11.3,4.1,1,3.464,"rope")),b("Meadow",()=>pe(...Bt(.256,6.825),.677,51));break}case"city":b("Rain house",()=>ke(-6.37,-9.075,0,14.82,6.32,5.05,2.26,"green")),Je("Yellow umbrella","rain",1.78,-2.697,0,()=>ct(1.78,-2.697)),b("Curb",()=>{a(1),a(-1)}),b("Lamp",()=>{n(5.18,4.47,0),n(11.1,-4.2,1)}),b("Railing",()=>R(11.71,20.01,1,1.713,"steel")),b("Stone parapets",()=>{for(const l of[-1,1]){const f=l>0?3:-14,s=-42,v=l*5.85,M=l>0?.49:.37;for(let c=s;c<f;c++){const u=J([.23,.249,.25],L(.83,1.16));if(ae([c,v,M/2-.041],[c+1,v,M/2-.041],.184,u,3.26,4,M/2+.029),ae([c,v,M-.027],[c+.995,v,M-.027],.208,[.407,.397,.371],3.26,4,.046),(c-s)%6===3&&c<f-1&&(ae([c,v,0],[c,v,M+.082],.231,E,3.26,4),ae([c,v,M+.069],[c,v,M+.134],.245,re,3.26,4)),c<-7&&c%2===0)for(let p=0;p<16;p++){const k=L(0,H),T=L(.2,.71),F=c+Math.cos(k)*T,x=v+l*(.83+Math.sin(k)*T),h=J([.267,.312,.163],.69+.51*ie());Ee(F,x,M+.154*Math.cos(2*k),.412,.398,L(.26,.47),h,!1)}}}}),Oe();break;case"arnar":b("Grass",()=>pe(-2.6,4.32,.683,32)),b("Path",()=>R(1.16,12.7,-1,1.5,"rope")),b("Coast",()=>Te(5.1,-7.76,1.056,16));break;case"kirk":Q(!0),b("Wildflowers",()=>{pe(.92,4.62,.164,23,!0),pe(2.44,4.84,.101,19,!0),pe(3.47,4.44,.19,21,!0);for(let l=0;l<11;l++){const f=l*2.4,s=.026+.031*l,v=3.251+s*Math.cos(f),M=3.605+s*Math.sin(f);W(v,M,.145+L(0,.078),_e?9:14),y(v,M,.318-.092*s+L(-.051,.026))}}),b("Short grass",()=>{const l=se;for(const[f,s]of[[5.14,-4.31],[4.07,-12.05]])for(let v=0;v<(_e?55:118);v++){const M=v*2.399963+L(-.19,.19),c=Math.sqrt(v/(_e?55:118))*(v%4?1.24:2.7),u=f+1.28*c*Math.cos(M),p=s+.86*c*Math.sin(M);if(p>-3.55)continue;const k=L(.052,.144);W(u,p,k,_e?5:8,[.598,.539,.23]),v%7||W(u+.031,p-.03,k*1.194,5,[.927,.775,.32])}se=l}),b("Hawser",()=>R(5.69,13,1,1.52,"rope"));break;case"pier":b("Net loft",()=>ke(17.42,-10.24,-.19,13.26,5.49,3.56,2.28,"red")),b("Green boathouse",()=>ke(-17.95,-7.81,-.469,11.8,5.62,3.3,1.93,"sea")),b("Salt store",()=>ke(-16.72,-16.94,-.469,9.14,4.78,2.84,1.54,"salt")),b("Blue workshop",()=>ke(16.38,-19.24,-.24,10.32,5.88,3.19,1.66,"blue")),b("Cleat",()=>V(-6.95,-4.71)),b("Quay",()=>{R(-6.52,-2.93,-1,.672,"quay")}),Je("Deckhand","port",-4.805,-1.77,0,()=>yt(-4.805,-1.77)),ve(),Ve();break;case"lava":b("Crust",()=>{for(let l=0;l<11;l++){const[f,s]=Bt(L(.352,.47),L(11.17,13.15));Te(f,s,L(.089,.365),9)}}),b("Rope",()=>R(-24.21,-14.3,1,10.23,"rope"));break}function Pe(l){const f=[.82,.845,.87],s=[.49,.529,.556],v=(c,u,p,k)=>Y(c,u,p-4,k,7,g,l);for(const c of[-1,1]){const u=Z.length/3;for(const[p,k,T,F,x]of[[.018,.085,-.094,.037,f],[.16,.116,-.078,.101,f],[.287,.092,-.09,.117,s],[.435,.036,-.103,.103,s],[.588,-.047,-.116,.052,re],[.69,-.115,-.124,.012,E]]){const h=v(k,c*p,F,x);v(T,c*p,F-.036,x),h>u&&Ie(h-2,h-1,h+1,h)}}const M=Z.length/3;for(const[c,u,p,k,T]of[[-.291,.03,.073,.004,s],[-.15,.015,.029,.029,f],[.01,0,.052,.07,f],[.131,.02,.032,.036,f],[.185,.048,.031,.036,f],[.217,.044,.015,.014,Qe],[.267,.04,.002,.002,[.78,.49,.16]]])for(let F=0;F<6;F++){const x=v(c,p*Math.cos(H*F/6),u+k*Math.sin(H*F/6),T),h=x+(F===5?-5:1);x>=M+6&&Ie(x-6,h-6,h,x)}}if(t==="reynis"||t==="arnar"||t==="pier")for(const l of[.06,1.33,2.63,4.33,5.98])Pe(l);const De=new r.BufferGeometry;return De.setAttribute("position",new r.Float32BufferAttribute(Z,3)),De.setAttribute("stone",new r.Float32BufferAttribute(ce,4)),De.setAttribute("living",new r.Float32BufferAttribute(Se,2)),De.setIndex($),De.computeVertexNormals(),Be(De),at&&(De.userData.cast=at),Ce&&(De.userData.pasture=Ce,Jo.comb(De,Ce)),De.userData.grasses=Array.from(it.values(),l=>[l.x/l.area,l.y/l.area,Math.min(1,l.area*.35)]),{mesh:De,lane:K,parts:d,shellRanges:S}}const Kn={town:[[.562,.766,.109,.844],[.532,.719,1.88,56]],reynis:[[.535,.744,.176,.684],[.505,.738,1.89,71]],skogar:[[.585,.663,.338,.774],[.512,.768,1.74,105]],desert:[[.499,.585,.11,.654],[.525,.739,1.96,485]],land:[[.532,.694,.429,.83],[.588,.739,1.64,86]],thing:[[.532,.679,.286,.657],[.497,.674,1.78,81]],city:[[.579,.829,.359,.785],[.554,.858,1.84,32]],arnar:[[.489,.719,.319,.769],[.454,.683,1.76,266]],kirk:[[.546,.663,.208,.816],[.518,.762,1.84,105]],pier:[[.612,.739,.302,.822],[.594,.729,1.83,67]],lava:[[.503,.778,.334,.797],[.561,.794,1.68,85]]},$n={town:[-.163,.116,.497,.92],reynis:[.56,.229,.52,.41],skogar:[.69,.225,.482,.96],desert:[-.38,.213,.653,.74],land:[.71,.185,.528,.87],thing:[-.57,.173,.626,.55],city:[.167,.112,.612,.58],arnar:[-.14,.134,.632,.61],kirk:[-.22,.155,.58,.84],pier:[-.47,.252,.543,.71],lava:[-.24,.076,.542,.69]};function ja(e,t,o){if(_.pano||Object.assign(_,{pano:{value:null},hinterland:{value:null},reverseFrame:{value:new r.Vector4},panoFrame:{value:new r.Vector4},windowUV:{value:new r.Vector4},shoot:{value:new r.Vector4},aperture:{value:new r.Vector4},axisF:{value:new r.Vector3},axisR:{value:new r.Vector3},axisU:{value:new r.Vector3},nodal:{value:new r.Vector3},production:{value:new r.Vector4}}),_.pano.value=t||null,_.hinterland.value=o||null,!e){_.panoFrame.value.set(0,0,0,0);return}const g=Ye[e],[A,z]=Kn[g.id],[,K,N,B,ne,ee,O]=g.orbit.hero,xe=Math.cos(K),se=Math.sin(K),ie=Math.sin(N),L=Math.cos(N),H=Math.atan2(Math.sin(O)*se,Math.cos(O)*L-Math.sin(O)*xe*ie),be=_.axisF.value.set(-xe*L,-se*L,-ie);_.nodal.value.copy(be).multiplyScalar(-B).setZ(.77+ie*B);const Z=_.axisR.value.set(-se,xe,0).applyAxisAngle(be,-H);_.axisU.value.crossVectors(Z,be),_.windowUV.value.fromArray(g.register),_.aperture.value.fromArray($n[g.id]),_.panoFrame.value.fromArray(A),_.reverseFrame.value.fromArray(z),_.shoot.value.set(ne,ee,g.orbit.gate,B),_.production.value.fromArray([[.42,.58,0,0],[.045,.955,0,0],[.13,.23,.64,0],[0,0,0,1]][g.light])}const xa={lift:0,grade:0,pitch:0,droop:0},Ua=jo.rollers;_.roadGrade={value:0};function Jn(){const e=we?.t||0;return(Ye[oe].grade||0)*(1-r.MathUtils.smootherstep(Math.min(e,1-e),.29,.5))}let Do,Ba=0;function dn(){const e=new r.InstancedBufferGeometry,t=[],o=[];let g=3543;function A(){return g=Math.imul(1664525,g)+1013904223>>>0,g/4294967296}const z=_e?[32,64,96]:[56,114,178];for(let B=0;B<3;B++){const ne=z[B];for(let ee=0;ee<ne;ee++)t.push((ee+.85*A())/ne,ee%2?1:-1,B,A()),o.push(A(),A(),A(),A())}e.setAttribute("position",new r.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]),e.instanceCount=t.length/4,e.setAttribute("grain",new r.InstancedBufferAttribute(Float32Array.from(t),4)),e.setAttribute("curl",new r.InstancedBufferAttribute(Float32Array.from(o),4));const K=new r.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!0,side:r.DoubleSide,forceSinglePass:!0,uniforms:{period:_.period,sun:_.sun,mirrorLand:_.mirrorLand,bake:_.bake,sunFlow:_.sunFlow,sunDay:_.sunDay,sunInfo:_.sunInfo,cloudAtlas:_.cloudAtlas,cloudPath:_.cloudPath,cloudAir:_.cloudAir,skyDeck:_.skyDeck,distanceM:_.distanceM,lane:_.lane,port:_.port,basalt:_.basalt,dust:{value:new r.Vector3}},vertexShader:`// Both passes use the same measured centreline as the ground shader.
// Scoria disperses higher in the dry valley than up on the rock pass.
vec2 cubicLane(float x,float p,float s,vec4 c){float t=clamp((x-p)*s,0.,1.);return vec2(c.x+t*(c.y+t*(c.z+t*c.w)),(c.y+t*(2.*c.z+3.*t*c.w))*s);}vec2 laneNode(float k,float x,float bend){vec2 arcValue=vec2(0.);if(k==5.){if(x<0.0000000){if(x<-29.4800000){if(x<-87.0000000){arcValue=cubicLane(x,-143.0000000,0.0178571,vec4(-22.0000000,0.0000000,45.7577176,-26.7577176));}else{if(x<-54.3100000){arcValue=cubicLane(x,-87.0000000,0.0305904,vec4(-3.0000000,6.5626823,-5.1827710,3.2800886));}else{arcValue=cubicLane(x,-54.3100000,0.0402739,vec4(1.6600000,4.5857693,10.3584614,-8.4342307));}}}else{if(x<-11.5500000){if(x<-20.2700000){arcValue=cubicLane(x,-29.4800000,0.1085776,vec4(8.1700000,0.0000000,-2.2677958,0.8277958));}else{arcValue=cubicLane(x,-20.2700000,0.1146789,vec4(6.7300000,-1.9430207,-2.8551988,1.4182195));}}else{if(x<-3.3600000){arcValue=cubicLane(x,-11.5500000,0.1221001,vec4(3.3500000,-3.1921838,-2.6287159,2.6108996));}else{arcValue=cubicLane(x,-3.3600000,0.2976190,vec4(0.1400000,-0.2530940,0.0861880,0.0269060));}}}}else{if(x<24.5000000){if(x<10.4100000){if(x<3.3900000){arcValue=cubicLane(x,0.0000000,0.2949853,vec4(0.0000000,0.0000000,1.6148440,-0.8748440));}else{arcValue=cubicLane(x,3.3900000,0.1424501,vec4(0.7400000,1.2531549,-0.9483625,0.7552076));}}else{if(x<17.7900000){arcValue=cubicLane(x,10.4100000,0.1355014,vec4(1.8000000,1.7052348,3.5799432,-1.6551780));}else{arcValue=cubicLane(x,17.7900000,0.1490313,vec4(5.4300000,3.5455596,0.7260025,-0.4415621));}}}else{if(x<55.0000000){if(x<34.7700000){arcValue=cubicLane(x,24.5000000,0.0973710,vec4(9.2600000,5.6215292,1.3025287,-1.5240579));}else{arcValue=cubicLane(x,34.7700000,0.0494315,vec4(14.6600000,7.1985174,-5.9858525,4.2273352));}}else{if(x<93.0000000){arcValue=cubicLane(x,55.0000000,0.0263158,vec4(20.1000000,14.8559109,41.5648560,-29.2207669));}else{arcValue=cubicLane(x,93.0000000,0.0147059,vec4(47.3000000,18.4733135,-2.7466269,-4.3266865));}}}}}else if(k==10.){if(x<10.1500000){if(x<-11.3800000){if(x<-39.7900000){if(x<-86.0000000){arcValue=cubicLane(x,-161.0000000,0.0133333,vec4(21.0000000,0.0000000,-75.0000000,50.0000000));}else{arcValue=cubicLane(x,-86.0000000,0.0216403,vec4(-4.0000000,0.0000000,14.2800000,-9.5200000));}}else{if(x<-20.6800000){arcValue=cubicLane(x,-39.7900000,0.0523286,vec4(0.7600000,0.0000000,-6.6000000,4.4000000));}else{arcValue=cubicLane(x,-20.6800000,0.1075269,vec4(-1.4400000,0.0000000,2.9381101,-1.7381101));}}}else{if(x<0.0000000){if(x<-3.8500000){arcValue=cubicLane(x,-11.3800000,0.1328021,vec4(-0.2400000,0.5359173,0.0381654,-0.2040827));}else{arcValue=cubicLane(x,-3.8500000,0.2597403,vec4(0.1300000,0.0000000,-0.2115388,0.0815388));}}else{if(x<4.3300000){arcValue=cubicLane(x,0.0000000,0.2309469,vec4(0.0000000,-0.2007109,-0.0393062,-0.0799828));}else{arcValue=cubicLane(x,4.3300000,0.1718213,vec4(-0.3200000,-0.6979591,-1.6177084,0.4656675));}}}}else{if(x<58.0000000){if(x<26.8600000){if(x<19.8200000){arcValue=cubicLane(x,10.1500000,0.1034126,vec4(-2.1700000,-4.2142150,-2.9377007,0.4519157));}else{arcValue=cubicLane(x,19.8200000,0.1420455,vec4(-8.8700000,-6.3584736,-6.0232206,3.2516942));}}else{if(x<43.1800000){arcValue=cubicLane(x,26.8600000,0.0612745,vec4(-18.0000000,-20.0518836,0.7733481,0.2285355));}else{arcValue=cubicLane(x,43.1800000,0.0674764,vec4(-37.0500000,-16.1817517,-2.0532480,3.0349997));}}}else{if(x<104.0000000){if(x<74.0000000){arcValue=cubicLane(x,58.0000000,0.0625000,vec4(-52.2500000,-12.0736827,-3.0263062,5.5499888));}else{arcValue=cubicLane(x,74.0000000,0.0333333,vec4(-61.8000000,-2.7681159,1.0362319,0.2318841));}}else{if(x<127.0000000){arcValue=cubicLane(x,104.0000000,0.0434783,vec4(-63.3000000,0.0000000,23.0835701,-11.7835701));}else{arcValue=cubicLane(x,127.0000000,0.0196078,vec4(-52.0000000,23.9842577,21.0314847,-22.0157423));}}}}}else {float d=1.+.065*abs(x);arcValue=vec2(bend*x*x/d,bend*x*(1.+d)/(d*d));}return arcValue;}

attribute vec4 grain,curl;
uniform vec4 period,lane,port;
uniform vec3 dust;
uniform vec3 sun;
uniform float bake,distanceM,mirrorLand;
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

varying vec2 point,eddy,currents;
varying vec4 pigment;
varying vec2 floorBand;
void main(){
  gl_Position=vec4(2.,2.,2.,1.);
  if(bake>.5||dust.y<.0001)return;
  bool valley=port.x==10.,grit=grain.z>1.5,cloud=grain.z>.5&&!grit;
  float side=grain.y,clock=dust.x;
  float lengthM=valley?42.:26.;
  // The resting launcher is a slow-motion moment. Heavy debris follows
  // a short flight. Finer ash outlives the contact jets and loses speed.
  float airborne=.112+.297*curl.z*curl.z;
  float throwM=airborne*(6.7+5.03*curl.w);
  float passage=grit?throwM:cloud?lengthM:7.72;
  float speed=grit?throwM*.173/airborne:cloud?.74:1.24;
  float t=fract(grain.x+(distanceM+clock*speed)/passage);
  // A short pop at the contact patch, then the two jets join behind
  // the bumper. Height and spread taper independently of camera distance.
  float d=t*passage;
  float x=-1.494-d;
  vec2 road=laneNode(port.x,x+distanceM,lane.y);
  road.x-=laneNode(port.x,distanceM-1.494,lane.y).x;
  float height=valley?1.076:.91;
  // A shared pocket of rising air spans both wheel paths. Shear moves
  // faster at the top of a billow than it does in the surface dust.
  float stream=d-.829*clock;
  float curlUp=.56*sin(1.34*stream+1.33)+.29*sin(2.473*stream+.27*clock)+.15*cos(4.11*stream);
  float wind=sin(.79*d-1.17*clock+.77)+.41*sin(2.65*d-1.46*clock);
  float gust=sin(1.86*d-clock*1.33+side*1.46);
  float slip=sin(6.2831*(curl.w+.118*clock));
  float sizeX,sizeY,sizeZ,offset,z,opacity;
  if(grit){
    // Individual ballistic arcs. A short flight for the heavy grains.
    z=.015+4.905*airborne*airborne*t*(1.-t)*height;
    offset=side*(.757+t*(curl.y-.27)*.93);
    sizeZ=.003+.016*grain.w*grain.w*(1.-t*.7);
    sizeX=sizeZ*1.69;sizeY=sizeZ;
    opacity=.89*sin(3.141593*t)*(1.-.66*t);
  }else if(!cloud){
    float pop=1.-exp(-2.49*d);
    float swell=pop*(1.-t*t);
    offset=side*(.754+swell*(.196+(.59*curl.x-.24))+.072*slip);
    z=.028+height*swell*(.072+.357*curl.z+.063*gust);
    sizeX=.23+pop*(.519+.619*curl.y);
    sizeY=.12+pop*(.323+.398*curl.x);
    sizeZ=(.115+swell*(.294+.474*curl.w))*height;
    opacity=.258*pop*(1.-smoothstep(.17,1.,t))*(.61+.69*grain.w);
  }else{
    float pop=smoothstep(.08,1.89,d);
    // Normalised ballistic fall, followed by a low persistent veil. The
    // heavier grains have already landed by the time the paths converge.
    float settle=(1.-t*t)*(1.-t)*(1.-.43*t);
    float loft=pop*height*settle;
    // Give the valley's high, wide establishing shot a fuller pair of
    // wakes near the tyres, while keeping the distant ribbon unchanged.
    float wake=valley?1.-smoothstep(2.1,10.4,d):0.;
    float vol=loft*(1.+.408*wake)*(1.078+.184*gust+.111*slip+.329*curlUp);
    offset=(.041+.846*settle+.28*wake)*side*(.221+curl.x)+.119*wind+.163*curlUp+.299*t;
    z=.01+.026*settle+vol*(.061+.822*curl.z*curl.z);
    sizeX=(1.72+1.067*curl.y)*(.27+.73*pop);
    sizeY=.152+.251*wake+(.907+.75*curl.y)*settle;
    sizeZ=.019+.139*settle+vol*(.524+.893*curl.w);
    opacity=.165*(1.+.405*wake)*pop*(.68+.73*grain.w)*(.84+.15*wind+.252*curlUp)*(1.-smoothstep(.26,1.,t));
  }
  vec3 pointM=vec3(x,road.x+offset*sqrt(1.+road.y*road.y),z);
  vec4 eye=modelViewMatrix*vec4(pointM,1.);
  if(-eye.z<.41)return;
  vec3 gaze=normalize(cameraPosition-pointM);
  vec3 tangent=normalize(vec3(1.,road.y,0.)),crossRoad=vec3(-tangent.y,tangent.x,0.);
  float endOn=abs(dot(tangent,gaze));
  // Project a 3D ellipsoid onto the sensor. This avoids camera-facing
  // round disks that appear to grow vertically on the last few metres.
  mat3 view=mat3(modelViewMatrix);
  vec2 X=(view*tangent).xy*sizeX,Y=(view*crossRoad).xy*sizeY,Z=view[2].xy*sizeZ;
  mat2 cov=outerProduct(X,X)+outerProduct(Y,Y)+outerProduct(Z,Z);
  float det=sqrt(max(1e-14,determinant(cov)));
  mat2 root=(cov+mat2(det))*inversesqrt(max(1e-9,cov[0].x+cov[1].y+2.*det));
  vec2 screen=root*position.xy;
  float heightAtPoint=z+sizeZ*dot(inverse(root)*Z,position.xy);
  float taper=mix(.005,.087,min(1.,sizeZ));
  floorBand=vec2(heightAtPoint/taper,grit?1.:0.);
  eye.xy+=screen;
  gl_Position=projectionMatrix*eye;
  point=position.xy;
  eddy=vec2(grain.w,curl.y)+vec2(.047*clock,.029*clock+slip*.036)+point*vec2(.38,.275);
  vec3 sensorOffset=transpose(view)*vec3(screen,0.);
  vec3 p=pointM+sensorOffset;
  // Coarse folds convect in road space. The finer octave is carried
  // independently by each puff, so long tails do not swim in screen UV.
  currents=vec2((-p.x-.83*clock+.24*p.y)*.063,
     (p.z+.34*p.y-.112*clock)*.204);
  float hot=pow(max(0.,dot(-gaze,sun)),3.);
  vec3 ash=valley?vec3(.742,.659,.569):vec3(.764,.632,.509);
  vec3 colour=grit?mix(vec3(.102,.079,.067),ash,grain.w*grain.w):
    ash*(.701+.386*curl.z+.261*hot+.073*slip);
  colour*=period.x*vec3(1.013,.923,.885)+period.y+period.z*vec3(1.,.837,.701)+period.w*vec3(.268,.387,.584);
  float range=smoothstep(grit?.48:1.07,grit?1.14:2.79,-eye.z);
  // Retreating down a tyre line stacks many more samples in one pixel.
  // Compensate along that line while retaining the low tyre roost.
  float toward=abs(gaze.x);
  float angle=max(endOn,toward*.96);
  float travelGain=grit?1.:dust.z*(1.-(cloud?.738:.434)*angle*angle*angle);
  float density=opacity*range*travelGain*dust.y;
  colour=cloudReturn(colour,keyThroughCloud(pointM),.68);
  pigment=vec4(mix(colour,pow(colour,vec3(2.2)),mirrorLand),density);
}
`,fragmentShader:`uniform sampler2D basalt;
varying vec2 point,eddy,currents;
varying vec4 pigment;
varying vec2 floorBand;
void main(){
  float r2=dot(point,point);
  if(r2>=1.||floorBand.x<=.0)discard;
  float soft=1.-r2;
  float a=soft*soft;
  if(floorBand.y<.5){
    // Share the existing repeating mineral map. Two differently oriented
    // octaves keep contiguous swirls visible without a full-screen pass.
    vec3 vapour=texture2D(basalt,currents+.025*point,-.7).rgb;
    float fold=texture2D(basalt,mat2(1.1,-.72,.72,1.1)*eddy+.21*vapour.gr).g;
    float rough=.57*vapour.r+.43*fold;
    a*=smoothstep(0.,1.,floorBand.x)*clamp(1.+(rough-.435)*3.09,.14,1.86);
  }
  gl_FragColor=vec4(pigment.rgb,pigment.a*a);
}
`}),N=new r.Mesh(e,K);return N.frustumCulled=!1,N.renderOrder=9,N.name="Scoria drift",ut.env.add(N),N}let vo;function qa(){const e=[[-2.226,.417,.916],[-2.22,.455,.918],[-2.206,.494,.92],[-2.191,.538,.922],[-2.173,.576,.924],[-2.157,.61,.925],[-2.139,.647,.925],[-2.118,.681,.924],[-2.098,.712,.92],[-2.078,.737,.907],[-2.068,.752,.889],[-2.065,.762,.864],[-2.067,.766,.835],[-2.082,.757,.819],[-2.106,.728,.817],[-2.119,.702,.818],[-2.139,.667,.818],[-2.158,.627,.82],[-2.177,.592,.821],[-2.185,.563,.822]],t=new r.BufferGeometry,o=[],g=[];for(const K of[-1,1])for(let N=0;N<e.length;N++){const[B,ne,ee]=e[N];o.push(B-.006,K*(ne+.006),ee),g.push(K,N/(e.length-1),N<10?1:.71)}for(const K of[-1,1])o.push(1.954,.762*K,.663,0,0,0),g.push(K,0,-1,K,0,-2);t.setAttribute("position",new r.Float32BufferAttribute(o,3)),t.setAttribute("arc",new r.Float32BufferAttribute(g,3));const A=new r.ShaderMaterial({transparent:!0,depthTest:!0,depthWrite:!1,blending:r.AdditiveBlending,uniforms:{pixels:_.pixels,period:_.period,mirrorLand:_.mirrorLand,bake:_.bake,power:{value:0},port:_.port,roadLights:_.roadLights,streetHeads:_.streetHeads,distanceM:_.distanceM},vertexShader:`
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
      }`,fragmentShader:`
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
      }`}),z=new r.Points(t,A);return z.name="Iceland · rear optics",z.frustumCulled=!1,z.renderOrder=11,ut.env.add(z),z}function Qn(e){oe!==0||e<1e-4||(vo??=qa(),vo.visible=!0,vo.material.uniforms.power.value=.93*e)}function un(e,t){const o=we?.t||0,g=we?.from,A=!e&&Ye[oe].id==="desert",z=t?.door?1-r.MathUtils.smootherstep(t.u,.24,.506):Ze?Ze.out?1-r.MathUtils.smootherstep(Ze.t,0,.44):r.MathUtils.smootherstep(Ze.t,1.7,2.2):1;xa.grade=_.roadGrade.value=e?0:Jn()*z,ta.set(e,z),ss(!e&&oe===11?z:0),Do&&(Do.visible=!1);const K=!e&&Ye[oe].id==="land";if(vo&&(vo.visible=!1),!e&&oe&&z>.001&&(vo??=qa(),vo.visible=!0,vo.material.uniforms.power.value=z*(.84+.27*Uo.w)*(oe===11?1+_.ventMix.value.x*1.3:1)),(A||K)&&z>.001){Do??=dn(),Do.visible=!0;const ne=pt.matches?0:(we?.manual?we.airAtStart:Eo)-Ba,ee=(_e?1.73:1)*z*(1-(we?_.cine.value.w:0)),O=r.MathUtils.smoothstep(Le.position.length(),12,68);Do.material.uniforms.dust.value.set(ne,ee,(A?.92:.86)+.71*O)}const N=A||K?o:r.MathUtils.smootherstep(o,0,1),B=!e&&we?we.story?.spin??4*Math.PI*N:0;if(!e&&!Ze&&(_.distanceM.value=we?.i!==we?.from?(N-(g===oe?0:1))*4*Math.PI*.337:0),!e&&we?.story){const ne=we.story;_.distanceM.value=(ne.step-(oe===ne.from?0:1))*2*Math.PI*ne.turns*.337}if(!e||xa.spin)for(const ne of Ua)ne.rotation.y=B;xa.spin=B}const ca=(()=>{const{sin:e,cos:t,abs:o,hypot:g,max:A,min:z,sqrt:K}=Math,N=r.MathUtils.smootherstep,B={bed:1,wind:.8,side:.94,rear:.365,detail:.795,return:.505,water:.95,clarity:.842},ne={A:{moor:-18,air:-11,sedge:-10,quay:-9,drizzle:-5,breakers:-13,falls:-10,spring:-10,steps:-4,cycle:-4,rope:-3,gull:-5,horse:-3,sheep:-3},B:{moor:-15,air:-9,sedge:-8,quay:-8,drizzle:-4,breakers:-11,falls:-9,spring:-9,steps:-3,cycle:-3,rope:-3,gull:-5,horse:-3,sheep:-3},C:{moor:-16,air:-10,sedge:-7.5,quay:-9,drizzle:-5,breakers:-12,falls:-9.5,spring:-10,steps:-4,cycle:-4,rope:-4,gull:-5,horse:-3,sheep:-3}},ee=new URLSearchParams(window.location.search).get("mixStudy"),O=Object.hasOwn(ne,ee)?ee:"A",xe=Object.fromEntries(Object.entries(ne[O]).map(([V,a])=>[V,10**(a/20)])),se={moor:1840,air:2400,sedge:6050,drizzle:8300,quay:2970,breakers:6350,falls:6020,spring:4480};function ie(V){for(const a in V){const n=V[a],S=xe[a]??1;n.gain*=S,n.send*=S,se[a]&&(n.hz=z(n.hz,se[a]))}return V}function L(V){const a=(d,b)=>(V[d]?.gain||0)*b,n=A(a("steps",19),a("cycle",29),a("rope",20)),S=A(a("breakers",10),a("falls",19),a("drizzle",22));return .91*(1-.28*N(n,.15,1)-.136*N(S,.24,1))}const H={glacier:[.071,3560],town:[.051,2230],reynis:[.046,3970],skogar:[.051,2970],desert:[.076,4480],land:[.081,3990],thing:[.067,2820],city:[.022,1870],arnar:[.058,3830],kirk:[.069,2550],pier:[.047,2450],lava:[.064,3550]},be={glacier:.082,town:.048,reynis:.089,skogar:.043,desert:.116,land:.128,thing:.063,city:.022,arnar:.103,kirk:.055,pier:.08,lava:.068},Z={glacier:2780,town:1320,reynis:2460,skogar:1910,desert:3540,land:2520,thing:1710,city:845,arnar:2480,kirk:1580,pier:2310,lava:3180},ce={town:.167,skogar:.119,thing:.192,arnar:.114,kirk:.2},Se={rain:[0,3,2,5,4,7,6,1,4,5,0,7,2,1,6,3],trail:[8,13,10,14,9,15,12,11,8,15,14,9,12,13,11,10],port:[16,18,21,17,22,23,20,19,24,18,22,19,16,21,23,20]},$=new r.Vector3,J=new r.Vector3,le=Le.position,E=V=>jt(V,0,1);let re,Ue,ze,Qe,rt,at,me;function Ce(V,a,n,S,d=0){const b=re[V]??={gain:0,pan:0,hz:0,send:0},j=b.gain+a,q=j>0?a/j:1;return b.pan+=(jt(n,-.91,.91)-b.pan)*q,b.hz+=(S-b.hz)*q,b.gain=j,b.send+=d,b}const ye=new r.Vector3;function Je(V,a,n){$.set(V,a,n),J.copy($).sub(le);const S=J.length();J.multiplyScalar(1/A(1e-4,S));const d=E(.5+.5*J.dot(y)),b=J.dot(ye);$.project(Le);const j=$.z>=-1&&$.z<1?(1-N(o($.x),.15,1.35))*(1-N(o($.y),.56,1.46)):0,q=.78*d**1.95+.22*j;return{pan:b*.88*B.side,range:S,focus:q,head:d}}const Y=V=>B.rear+(1-B.rear)*V;function Ie(V,a,n,S,d){const b=Ye[V],[,j,q,Q,Re]=b.orbit.hero,ve=(a-Re)*n*b.orbit.gate,Ve=Q*t(q)-n,Ee=Ve*t(j)-e(j)*ve,Oe=Ve*e(j)+t(j)*ve,lt=.77+Q*e(q)+S*n,ke=Je(Ee,Oe,lt);return ke.focus=ke.focus*.31+.69*ke.head**(d*.438),ke.pan*=.515,ke}function Ae(V,a,n,S){return Je(t(V)*n-e(V)*a-_.distanceM.value,e(V)*n+t(V)*a,S)}function Fe(V,a,n,S,d=!1){const[,b,,j,q]=d?V.orbit.beforeSunrise:V.orbit.hero;return Ae(b,(a-q)*n*V.orbit.gate,j-n,S)}function Be(V,a,n){const S=bt?.geometry.userData.grasses;if(!S?.length||V!==oe)return;let d=0,b=0;for(const[q,Q,Re]of S){const ve=Je(q-_.distanceM.value,Q,.37),Ve=$.z>=-1&&$.z<1?(1-N(o($.x),.3,1.65))*(1-N(o($.y),.85,2.3)):0,Ee=Re*(.235+.34*ve.head+.425*Ve)/(1+(ve.range*.155)**2);d+=ve.pan*Ee,b+=Ee}const j=1-Math.exp(-1.25*b);Ce("sedge",a*n*j,d/A(b,.001),2800+6100*j)}function ae(V,a,n){if(a<1e-4)return;const S=Ye[V],d=S.id,b=pt.matches||we?.manual?0:V===oe?_.grassWind.value:fn(V,n),[j,q]=H[d],Q=1+.049*e(.223*n+S.anchor)+.026*t(.403*n+2*S.anchor);if(Ce("moor",j*a*B.bed*Q,0,q*(.93+.19*b)),d==="pier"){const ve=Je(-6.95,-4.71,.42);Ce("quay",.061*a*B.water*(.77+.23*ve.focus),.19*ve.pan,2130+1160*ve.focus)}const Re=be[d]*(.032+b)*B.wind;if(Ce("air",Re*a,.24*e(.67*n+S.anchor)*b,620+Z[d]*(.52+.53*b)),ce[d]&&!pt.matches&&!we&&Be(V,ce[d]*b*B.wind,a),d==="city"&&Ce("drizzle",(.056+.006*e(n*.63)+.009*b)*a,0,9350),d==="reynis"||d==="arnar"){const ve=d==="reynis",Ve=ve?Ie(V,.704,84,-.014,3):Ie(V,.657,243,-.236,4);Ce("breakers",(ve?.441:.173)*Y(Ve.focus)*a*B.water,Ve.pan,2480+(ve?8e3:4790)*Ve.focus)}if(d==="skogar"||d==="kirk"){const ve=d==="skogar",Ve=ve?Ie(V,.608,105,.026,7):Ie(V,.291,109,-.038,9),Ee=ve?.172*Y(Ve.focus):.015*(.48+.52*Ve.focus);Ce("falls",Ee*a*B.water,Ve.pan,ve?2150+6530*Ve.focus:1240+1760*Ve.focus)}if(d==="lava"){const ve=E(_.ventMix.value.x+_.ventMix.value.w);for(const[Ve,Ee]of[[Fe(S,.867,7.42,.66),1-ve],[Fe(S,.345,14.39,.85,!0),ve],[Fe(S,.318,46,1.9),.31*(1-ve)]]){const Oe=Y(Ve.focus)*z(1,11/Ve.range);Ce("spring",.091*a*Ee*Oe,Ve.pan,1450+4620*Oe)}}}function et(V,a,n){const S=V-le.x,d=a-le.y,b=jt(-(le.x*S*.21+le.y*d*1.23)/(.21*S*S+1.23*d*d+1e-4),0,1),j=g((le.x+S*b)/2.18,(le.y+d*b)/.898),q=le.z+b*(n-le.z);return 1-.957*(1-N(j,.79,1.23))*(1-N(q,.83,1.56))}function Te(V){const a=Ye[oe].anchor;return Ae(a,-V[0]*e(a)+V[1]*t(a),V[0]*t(a)+V[1]*e(a),V[2])}function mt(){const V=Zt.subject,a=_.stepArea.value;if(!V||pt.matches||Zt.frozen){Ue=null;return}const n=V==="bike",S=Je(a.x,a.y,.89),d=le.x-a.x,b=le.y-a.y,j=(t(Zt.bearing)*d+e(Zt.bearing)*b)/A(.001,g(d,b)),q=n?1:.63+.37*N(j,-.55,.89),Q=1/(1+(S.range/7.5)**2)**.68,Re=et(a.x,a.y,n?.69:.29),ve=Y(S.focus)*q*(.47+.53*Re),Ve=a.w*Q,Ee=Ve*ve,Oe=1150+(n?5700:V==="rain"?6530:4800)*B.clarity*(.28+.72*S.focus)*(.44+.56*Re)*q*K(Q);if(n){Ce("cycle",.117*Ee*B.detail,S.pan,Oe),Ue=null;return}const lt=Zt.gait,ke=Math.floor(lt),ct=ke&1,yt=_.stepFeet.value,xt=Je((ct?yt.z:yt.x)-_.distanceM.value,ct?yt.w:yt.y,.02),ft=V==="rain"?.215:V==="port"?.12:.18,Lt=ft*Ve*B.return*(.67+.33*S.head)*(.86+.26*(1-Q)),Nt=Ce("steps",ft*Ee*B.detail,.24*xt.pan+.76*S.pan,Oe,Lt);if(Ue!==null&&lt-Ue>0&&lt-Ue<.52&&ke===Math.floor(Ue)+1&&a.w>.001){const Pt=Se[V],Bt=Pt[(ke%Pt.length+Pt.length)%Pt.length],te=(V==="rain"&&Bt%2?.83:1)*(.905+.095*e(2.357*ke))*(.934+.066*t(1.17*ke+.6));Nt.cue={offset:Bt*.56,length:.484,rate:.974+.043*e(1.725*ke+.6)+.018*e(3.274*ke),trim:te,step:ke,slot:Bt}}Ue=lt}function it(V,a,n){const S=a*(.226+.012*e(n*1.17))+n*.198-.41;return Ae(V.anchor,(16+n)*e(S),(9+n*1.82)*(.67-t(S))-3,2.12+.46*n+.61*t(2*S+n))}function W(V,a){const n=V.id,S=n==="reynis"||n==="arnar"||n==="pier";if(S||n==="thing"||n==="kirk"){const d=a>=rt;let b,j,q,Q;if(S){if(b="gull",j=n==="pier"?.061:.092,d||me==null){let Ve=-1;for(const Ee of[.06,1.33,2.63,4.33,5.98]){const Oe=it(V,a,Ee),lt=Oe.focus/A(4,Oe.range);lt>Ve&&(Ve=lt,me=Ee)}}q=it(V,a,me),Q=[1.87,1.38]}else if(n==="thing"){b="horse",j=.049;const Ve=bt?.geometry?.userData?.pasture?.states[0]?.tip;q=Ve&&Ye[oe].id===n?Te(Ve):Fe(V,.118,20.9,1.34),Q=[0,2.04]}else b="sheep",j=.058,q=Te(bt?.geometry?.userData.pasture?.states[1]?.tip||[5.14,-4.31,.6]),Q=[.069,1.697];const Re=Y(q.focus)*z(1,(S?14:b==="horse"?17:6.5)/q.range),ve=Ce(b,j*Re,q.pan,1200+6750*Re);d&&(ve.cue={offset:Q[0],length:Q[1],rate:1+.032*e(a),trim:1},rt=a+31+12*(1+e(1.5*a)))}if(n==="pier"){const d=Je(-6.95,-4.71,.42),b=Y(d.focus)*z(1,7.7/d.range),j=Ce("rope",.061*b,d.pan,1180+6780*b);a>=at&&(j.cue={offset:0,length:4.71,rate:.966+.046*e(a*.7),trim:1},at=a+14+5*e(a*.22))}}const y=new r.Vector3;function U(){ze=-1,Ue=null,me=null}function R(){re={},Le.getWorldDirection(y),ye.setFromMatrixColumn(Le.matrixWorld,0).normalize();const V=_.seconds.value,a=!!(we||Ze);if((a||ze!==oe||V<Qe||V-Qe>.52)&&(U(),a||(ze=oe,rt=V+7.1+2.4*e(oe*1.83+V),at=V+4.2)),Qe=V,we){const n=N(we.t,.24,.76);ae(we.from,1-n,V),ae(we.i,n,V)}else ae(oe,1,V);return a||(mt(),pt.matches||W(Ye[oe],V)),ie(re)}return{sample:R,reset:U,study:O,balance:ie,scoreGain:L}})(),Oo=(()=>{const e={moor:"./iceland/is-moor.mp3?v=dae93523b50d",quay:"./iceland/is-quay.mp3?v=23404be09f8b",air:"./iceland/is-air.mp3?v=686301f2e650",sedge:"./iceland/is-sedge.mp3?v=f6d6cac86a2d",drizzle:"./iceland/is-drizzle.mp3?v=7d768925ef8c",cycle:"./iceland/is-cycle.mp3?v=45558720c9fc",steps:"./iceland/is-steps.mp3?v=18c44955542f",rope:"./iceland/is-rope.mp3?v=1186ea109629",breakers:"./iceland/is-breakers.mp3?v=d8d386f5e9e3",spring:"./iceland/is-spring.mp3?v=64f85d4e28f6",gull:"./iceland/is-gull.mp3?v=d07b0d1ab32b",horse:"./iceland/is-horse.mp3?v=3517fa83318b",sheep:"./iceland/is-sheep.mp3?v=d4f4b31fc42e",falls:"./iceland/is-falls.mp3?v=9ca3333f56b5",scoreA:"./iceland/is-scoreA.mp3?v=09047d0eddd2",scoreB:"./iceland/is-scoreB.mp3?v=8edd72c6aeaa",scoreC:"./iceland/is-scoreC.mp3?v=1980484a1e47"},t="pharos.iceland.ambience",o=new Map,g=new Map,A="pharos.iceland.music",z="score"+ca.study,K="pharos.iceland.environment",N="pharos.iceland.volume.",B=a=>{try{return localStorage.getItem(a)}catch{return null}};function ne(a,n){try{localStorage.setItem(a,String(n))}catch{}}const ee=70,O={music:25,environment:38};function xe(a){const n=B(N+a);return/^(?:100|[1-9]?\d)$/.test(n)?Number(n):O[a]}const se={music:xe("music"),environment:xe("environment")};let ie=B(A)!=="off",L=B(K)!=="off",H=0,be=B(t)!=="off",Z,ce,Se,$=!1,J=!1,le;const E={},re={enabled:be,music:ie,environment:L,live:!1,sources:{},problem:"",study:ca.study},Ue=a=>(a==="music"?ie:L)?(se[a]/ee)**2:0;function ze(){re.enabled=be,re.music=ie,re.environment=L,le?.({...re,levels:se})}function Qe(a){const n=E[a];if(!n)return;const S=n.gain,d=Z.currentTime;if(S.cancelAndHoldAtTime)S.cancelAndHoldAtTime(d);else{const b=S.value;S.cancelScheduledValues(d),S.setValueAtTime(b,d)}S.linearRampToValueAtTime(Ue(a),d+.042)}function rt(a,n){a==="music"?(ie=n,ne(A,n?"on":"off")):(L=n,ne(K,n?"on":"off")),Qe(a),be&&ye(),ze()}function at(a){const n=!(a==="music"?ie:L)||se[a]===0;n&&!se[a]&&(se[a]=O[a],ne(N+a,se[a])),rt(a,n)}function me(a,n){if(!(!Object.hasOwn(se,a)||!Number.isFinite(n))){if(se[a]=Math.max(0,Math.min(100,Math.round(n))),ne(N+a,se[a]),se[a]>0&&!(a==="music"?ie:L))return rt(a,!0);Qe(a),ze()}}function Ce(){be=!be,ne(t,be?"on":"off"),be?ye():V(!0),ze()}function ye(){if(!(!be||!st||J||document.hidden||!document.documentElement.classList.contains("on-lake")))try{if(!Z){Z=new AudioContext({latencyHint:"interactive"}),ce=Z.createGain(),ce.gain.value=0;for(const n of Object.keys(se)){const S=E[n]=Z.createGain();S.gain.value=Ue(n),S.connect(ce)}const a=Z.createDynamicsCompressor();a.threshold.value=-10,a.ratio.value=5,a.knee.value=8,ce.connect(a).connect(Z.destination),Z.onstatechange=ze}Z.state!=="running"&&Z.resume().then(ze).catch(()=>{re.problem="resume"}),V(!1),ze()}catch{re.problem="unavailable",ze()}}function Je(a){!a.isTrusted||a.target.closest?.("#lake-sound,#lake-music,#lake-environment")||a.type==="keydown"&&!["Enter"," ","ArrowRight","ArrowLeft","ArrowUp","ArrowDown","Home","End"].includes(a.key)||(!$||Z?.state!=="running")&&ye()}window.addEventListener("pointerdown",Je,!0),window.addEventListener("keydown",Je,!0);const Y=new Map;function Ie(){let a=0;for(const[n,S]of[...Y].reverse())if(!(o.has(n)||n===z)){if(a+S<=12*1024*1024){a+=S;continue}g.delete(n),Y.delete(n)}}function Ae(a){if(!g.has(a))g.set(a,fetch(e[a]).then(n=>{if(!n.ok)throw Error(a);return n.arrayBuffer()}).then(n=>Z.decodeAudioData(n)).then(n=>(Y.set(a,n.numberOfChannels*n.length*4),Ie(),re.problem===a&&(re.problem=""),n)).catch(()=>(re.problem=a,g.delete(a),null)));else if(Y.has(a)){const n=Y.get(a);Y.delete(a),Y.set(a,n)}return g.get(a)}const Fe=new Set(["moor","quay","air","sedge","breakers","falls","drizzle","cycle","spring",z]),Be={moor:128,air:87,quay:62,breakers:64,falls:80,spring:90,drizzle:91};function ae(a,n,S){if(!a.sample||o.get(a.id)!==a)return;if(n){if(S-a.lastCue<.15)return;a.lastCue=S}const d=Z.createBufferSource();d.buffer=a.sample,a.nodes.add(d);let b;if(n){d.playbackRate.value=n.rate,b=Z.createGain(),b.gain.value=n.trim,d.connect(b).connect(a.eq);const j=Math.min(n.length,a.sample.duration-n.offset),q=S+j/n.rate;b.gain.setValueAtTime(n.trim,q-Math.min(.087,j*.12)),b.gain.linearRampToValueAtTime(0,q),d.start(S,n.offset,j)}else d.loop=!0,d.connect(a.eq),a.id===z?(a.start=S,d.start(S,H%a.sample.duration)):d.start(S,S%a.sample.duration);d.onended=()=>{d.disconnect(),b?.disconnect(),a.nodes.delete(d),a.retired&&!a.nodes.size&&W(a)}}const et={rain:[[12,19,33,48,67],.146,3490,.78],port:[[9,17,28,41,61],.128,2870,.72],trail:[[7,14,23,35],.089,2420,.51]},Te=new Map;function mt(a){const n=Z.sampleRate,S=a+"-"+n;if(Te.has(S))return Te.get(S);const[d,b,,j]=et[a],q=Z.createBuffer(2,Math.ceil(n*b),n);let Q=53231+n+d[0];const Re=()=>((Q=Math.imul(Q,1664525)+1013904223|0)>>>0)/4294967296;for(let ve=0;ve<2;ve++){const Ve=q.getChannelData(ve);let Ee=0;for(let ke=0;ke<d.length;ke++){const ct=d[ke]*.001,yt=6e-4+42e-5*ke,xt=(ke+ve)%3===0?-1:1,ft=ct+(Re()-.5)*yt;Ve[Math.round(n*ft)]+=xt*.64/(1+ke*.5);for(let Lt=0;Lt<17;Lt++){const Nt=Math.round(n*(ft+Re()*yt*2.4));Ve[Nt]+=(Re()-.5)*.46/(1+ke*.55)}}const Oe=d[0]*.001;for(let ke=0;ke<420;ke++){const ct=Oe+(b-Oe)*Re();Ve[Math.floor(ct*n)]+=(Re()-.5)*.46*Math.exp(-3.75*(ct-Oe)/b)}for(const ke of Ve)Ee+=ke*ke;const lt=j/Math.sqrt(Ee);for(let ke=0;ke<Ve.length;ke++)Ve[ke]*=lt}return Te.set(S,q),q}function it(a){const n=o.get(a);if(n){if(a!=="steps"||n.space===Zt.subject)return n;y(n)}const S=Z.createGain();S.gain.value=0,S.connect(a===z?E.music:E.environment);const d={id:a,volume:S,lastCue:-1/0,nodes:new Set};if(a===z)d.eq=S;else{const j=d.eq=Z.createBiquadFilter(),q=d.pan=Z.createStereoPanner();if(j.type="lowpass",j.Q.value=-.5,Be[a]){const Q=d.hp=Z.createBiquadFilter();Q.type="highpass",Q.Q.value=-3,Q.frequency.value=Be[a],j.connect(Q).connect(q)}else j.connect(q);q.connect(S)}if(a==="steps"&&et[Zt.subject]){const j=d.space=Zt.subject;d.wet=Z.createGain(),d.wet.gain.value=0,d.damp=Z.createBiquadFilter(),d.damp.type="lowpass",d.damp.Q.value=-1,d.damp.frequency.value=et[j][2],d.echo=Z.createConvolver(),d.echo.normalize=!1,d.echo.buffer=mt(j),d.eq.connect(d.damp).connect(d.echo).connect(d.wet).connect(E.environment)}o.set(a,d);function b(j){Ae(a).then(q=>{if(o.get(a)===d){if(!q){j<2&&(d.retry=setTimeout(()=>{o.get(a)===d&&b(j+1)},700*(j+1)));return}d.sample=q,Fe.has(a)&&ae(d,null,Z.currentTime)}})}return b(0),d}function W(a){for(const n of new Set([a.eq,a.hp,a.pan,a.volume,a.damp,a.echo,a.wet]))n?.disconnect()}function y(a){a.retired=!0,clearTimeout(a.retry),o.delete(a.id),Ie();const n=Z.currentTime;a.id===z&&a.start!=null&&(H=(H+Math.max(0,n-a.start))%a.sample.duration),a.volume.gain.setTargetAtTime(0,n,.039),a.wet?.gain.setTargetAtTime(0,n,.048);for(const S of a.nodes)S.stop(n+.228);a.nodes.size||W(a)}function U(){const a=Se=Z.createConstantSource();a.offset.value=0,a.connect(ce),a.onended=()=>{a.disconnect(),!(Se!==a||$)&&(Se=null,Z.suspend().catch(()=>{}))},a.start(),a.stop(Z.currentTime+.27)}function R(a){const n=Z.currentTime;ie&&(a[z]={gain:ca.scoreGain(a),pan:0,hz:Z.sampleRate/2});for(const[S,d]of o)a[S]||y(d);for(const[S,d]of Object.entries(a)){if(!o.has(S)&&!Ue(S===z?"music":"environment"))continue;const b=it(S);if(S===z){b.volume.gain.setTargetAtTime(d.gain,n,.62);continue}const j=S==="steps"||S==="cycle";b.volume.gain.setTargetAtTime(d.gain,n,j?.064:.139),b.pan.pan.setTargetAtTime(d.pan,n,j?.06:.104),b.eq.frequency.setTargetAtTime(Math.min(d.hz,Z.sampleRate*.46),n,j?.073:.129),b.wet?.gain.setTargetAtTime(d.send,n,.098),d.cue&&ae(b,d.cue,n)}}function V(a){if(!Z)return;const n=be&&st&&!a&&!J&&!document.hidden;if(n!==$)if(re.live=$=n,Se=null,ca.reset(),ce.gain.setTargetAtTime(n?.84:0,Z.currentTime,n?.145:.034),n)Z.state==="suspended"&&Z.resume().catch(()=>{re.problem="resume"});else{for(const S of o.values())y(S);re.sources={},U()}n&&R(re.sources=ca.sample())}return document.addEventListener("visibilitychange",()=>V(fo||!st)),window.addEventListener("pagehide",()=>{J=!0,V(!0)}),window.addEventListener("pageshow",()=>{J=!1,V(fo||!st)}),{update:V,info:()=>({...re,levels:{...se},state:Z?.state||"waiting"}),volume:me,toggleMaster:Ce,toggleChannel:at,watch(a){le=a,ze()}}})(),es=(()=>{const e=new r.Matrix4,t=new r.Ray,o=new r.Vector3,g=new r.Raycaster,A=new r.Vector2,z=[],K=new r.Vector3(0,0,.77);let N=1/0;function B(ne){if(!(!ne.isMesh||!ne.layers.test(Le.layers)||!ne.material||ne.material.visible===!1||ne.material.opacity===0)){z.length=0,g.far=N,ne.raycast(g,z);for(const ee of z){const O=Array.isArray(ne.material)?ne.material[ee.face?.materialIndex??0]:ne.material;O&&O.visible!==!1&&O.opacity!==0&&ee.distance<N&&(N=ee.distance)}}}return(ne,ee)=>{const O=Wo.getBoundingClientRect();if(!O.width||!O.height||!Xo.visible||(A.set(2*(ne-O.left)/O.width-1,1-2*(ee-O.top)/O.height),g.near=Le.near,g.far=Le.far,g.setFromCamera(A,Le),g.ray.distanceSqToPoint(K)>8.41))return!1;N=Le.far,Xo.traverseVisible(B);for(const xe of Ua){if(!xe.visible||(xe.traverseVisible(B),t.copy(g.ray).applyMatrix4(e.copy(xe.matrixWorld).invert()),Math.abs(t.direction.y)<1e-4))continue;const se=-t.origin.y/t.direction.y;if(se<0||(t.at(se,o),o.x*o.x+o.z*o.z>.257*.257))continue;const ie=o.applyMatrix4(xe.matrixWorld).distanceTo(g.ray.origin);ie>=Le.near&&(N=Math.min(N,ie))}if(z.length=0,N===Le.far)return!1;if(oe&&bt?.visible){g.far=N-.001,bt.raycast(g,z);const xe=bt.geometry.attributes.stone;for(const se of z){if(se.point.z<-.002)continue;const ie=xe.getW(se.face.a);if(!(ie>6.9&&ie<7.5)&&!(ie<3&&se.distance<.34))return z.length=0,!1}}return z.length=0,!0}})();function ts(e){const g=2*Math.PI/240,A=.034,z=new Float32Array(18240),K=e.mesh.getAttribute("position"),N=e.mesh.index.array,B=new Set;for(const{end:ee,post:O}of e.shellRanges)for(let xe=ee;xe<O;xe+=3)for(let se=0;se<3;se++){const ie=N[xe+se],L=N[xe+(se+1)%3],H=K.getX(ie),be=K.getY(ie),Z=K.getZ(ie),ce=K.getX(L)-H,Se=K.getY(L)-be,$=K.getZ(L)-Z,J=Math.max(1,Math.ceil(Math.hypot(ce,Se)/.48));for(let le=0;le<J;le++){const E=le/J,re=H+E*ce,Ue=be+E*Se,ze=Z+E*$,Qe=[re,Ue,ze].map(Ce=>Math.round(Ce*20)).join("/");if(B.has(Qe))continue;B.add(Qe);const rt=Math.hypot(re,Ue)-.25,at=Math.round(Math.atan2(Ue,re)/g),me=Math.atan2(ze-.49,rt);for(let Ce=0;Ce<76;Ce++){const ye=3.6*Math.exp(Ce*A);if(ye<=rt)continue;const Je=Math.min(me,Math.acos(rt/ye));for(let Y=-1;Y<=1;Y++){const Ie=Ce*240+(240+at+Y)%240;z[Ie]=Math.max(z[Ie],Je)}}}}for(let ee=74;ee>=0;ee--)for(let O=ee*240;O<(ee+1)*240;O++)z[O]=Math.max(z[O],z[O+240]-1.2*A);for(let ee=0;ee<76;ee++){const O=ee*240;for(const xe of[-1,1])for(let se=0;se<480;se++){const ie=(480+xe*se)%240,L=(240+ie-xe)%240;z[O+ie]=Math.max(z[O+ie],z[O+L]-.825*g)}}const ne=new Float32Array(18240);for(let ee=0;ee<3;ee++){for(let O=0;O<76;O++){const xe=Math.max(0,O-1)*240,se=Math.min(75,O+1)*240;for(let ie=0;ie<240;ie++)ne[O*240+ie]=(z[xe+ie]+z[se+ie]+z[O*240+ie]*2)*.25}for(let O=0;O<76;O++)for(let xe=0;xe<240;xe++){let se=0;for(let ie=-3;ie<=3;ie++)se+=ne[O*240+(240+xe+ie)%240];z[O*240+xe]=se/7}}return{field:z,n:240,m:76,turn:g,step:A}}function os(e,t,o,g){const A=Lo.get(Ye[e].id);if(!A?.shellRanges?.length)return g;const{field:z,n:K,m:N,turn:B,step:ne}=A.elevationMap??=ts(A),ee=r.MathUtils.euclideanModulo(t/B,K),O=jt(Math.log(o/3.6)/ne,0,N-1.001),xe=Math.floor(ee),se=(xe+1)%K,ie=Math.floor(O),L=ee-xe,H=O-ie,be=(z[ie*K+xe]*(1-L)+z[ie*K+se]*L)*(1-H)+(z[(ie+1)*K+xe]*(1-L)+z[(ie+1)*K+se]*L)*H;return Math.max(g,be-.07*(1-r.MathUtils.smoothstep(be,0,.112)))}const At=(()=>{const e=Math.PI/180,t=r.MathUtils.lerp,o=r.MathUtils.smootherstep;let g=!1,A=0,z=0,K=0,N;function B(){g&&(g=!1,N?.(!1)),K=0}function ne(){if(!(we||Ze||!st||Yt.size)){if(g)return B();At.pause(),Ga(),Qe(),oe||(z=Se(Math.log(ot),Math.log(7.25),Math.log(17.5))-Math.log(_o*ze($e))),Et=0,g=!0,N?.(!0),Fo=performance.now(),ko()}}const ee=Ye.map(y=>{if(!y.orbit)return null;const U=y.orbit.path.map(([n,S,d,b,j,q])=>[n*e,Math.log(S),d*e,b,j,q*e]),R=U.length,V=U.map((n,S)=>{const d=U[(S+R-1)%R],b=U[(S+1)%R],j=n[0]-d[0]+(S===0?2*Math.PI:0),q=b[0]-n[0]+(S===R-1?2*Math.PI:0);return n.map((Q,Re)=>{const ve=(Q-d[Re])/j,Ve=(b[Re]-Q)/q;return ve*Ve<=0?0:(3*q+3*j)/((2*q+j)/ve+(2*j+q)/Ve)})}),a=y.orbit.dolly.map(([n,S])=>[n*e,Math.log(S)]);return{rows:U,tangent:V,rail:a,fade:y.orbit.fade}});function O(y,U){const{rail:R,fade:V}=y;let a=0;for(;a<R.length-2&&U>R[a+1][0];)a++;const n=R[a],S=R[a+1],d=(U-n[0])/(S[0]-n[0]),b=Math.min(d,1-d),q=(b<V?.5*(b-V/Math.PI*Math.sin(Math.PI*b/V)):b-V*.5)/(1-V);return t(n[1],S[1],d<.5?q:1-q)}const xe=new Float64Array(6),se=(y,U,R=xe)=>{const V=ee[y];if(!V)return R.set([0,Math.log(_o),aa,.5,.539,0]),R;const{rows:a,tangent:n}=V,S=r.MathUtils.euclideanModulo(U-Ye[y].anchor,Math.PI*2);let d=0;for(;d<a.length-1&&S>=a[d+1][0];)d++;const b=(d+1)%a.length,j=a[d],q=a[b],Q=(b?q[0]:Math.PI*2)-j[0],Re=(S-j[0])/Q,ve=Re*Re*(3-2*Re),Ve=Q*Re*(1-Re)*(1-Re),Ee=Q*Re*Re*(Re-1);for(let Oe=2;Oe<6;Oe++)R[Oe]=t(j[Oe],q[Oe],ve)+Ve*n[d][Oe]+Ee*n[b][Oe];return R[1]=O(V,S),R[0]=S,R},ie=y=>Math.max(37,Ye[y].orbit.hero[3]*1.32),L=720;function H(y,U){const R=new Float64Array(L).fill(Math.log(37)),V=2*Math.PI/L;for(const{x:j,y:q,yaw:Q,A:Re,B:ve}of y.shellRanges){const Ve=Math.cos(Q),Ee=Math.sin(Q),Oe=j*Ve+q*Ee,lt=-j*Ee+q*Ve,ke=Re+.62,ct=ve+.57;for(let yt=0;yt<L;yt++){const xt=yt*V-Q,ft=Math.cos(xt)||1e-8,Lt=Math.sin(xt)||1e-8,Nt=(Oe-ke)/ft,Pt=(Oe+ke)/ft,Bt=(lt-ct)/Lt,X=(lt+ct)/Lt,te=Math.max(0,Math.min(Nt,Pt),Math.min(Bt,X));te<Math.min(Math.max(Nt,Pt),Math.max(Bt,X))&&(R[yt]=Math.min(R[yt],Math.log(te)))}}const a=R.slice(),n=.0136*360/L,S=ee[U],d=new Float64Array(L);for(let j=0;j<L;j++)d[j]=O(S,r.MathUtils.euclideanModulo(j*V-Ye[U].anchor,2*Math.PI));for(const j of[-1,1])for(let q=0;q<2*L;q++){const Q=(L*2+q*j)%L,Re=(Q+L-j)%L,ve=d[Q]-d[Re],Ve=Math.min(n,Math.abs(ve)*2.8);R[Q]=Math.min(R[Q],R[Re]+(ve<0?Math.max(-Ve,ve*.17):Ve))}for(let j=0;j<4;j++){const q=R.slice();for(let Q=0;Q<L;Q++){let Re=0;for(let ve=-14;ve<=14;ve++)Re+=q[(L+Q+ve)%L];R[Q]=Re/29}}let b=0;for(let j=0;j<L;j++)b=Math.max(b,R[j]-a[j]);for(let j=0;j<L;j++)R[j]-=b;return R}function be(y,U){const R=Lo.get(Ye[y].id);if(!R?.shellRanges.length)return Math.log(ie(y));const V=R.dollyBounds??=H(R,y),a=r.MathUtils.euclideanModulo(U*L/(2*Math.PI),L),n=Math.floor(a),S=a-n,d=1-S;return(V[(L+n-1)%L]*d**3+V[n]*(4-6*S*S+3*S**3)+V[(n+1)%L]*(4-6*d*d+3*d**3)+V[(n+2)%L]*S**3)/6}function Z(y,U,R){return y?Math.min(R,Math.exp(be(y,U))):R}function ce(y,U,R){const V=.096*Math.tanh((R-U)*4.4791667);return y<U+V?U+Math.max(0,y-U+V)**2/(4*V):y>R-V?R-Math.max(0,R-y+V)**2/(4*V):y}function Se(y,U,R){const V=.096*Math.tanh((R-U)*4.4791667);return y<U+V?U-V+Math.sqrt(4*V*Math.max(0,y-U)):y>R-V?R+V-Math.sqrt(4*V*Math.max(0,R-y)):y}function $(y,U,R,V){const a=Ye[y].id,n=Math.cos(U),S=Math.sin(U);let d=-.057;if(a==="reynis"){const b=o(Math.cos(U-Ye[y].anchor+.593),.812,.988)*o(R,5.12,10.8);d=t(d,Math.max(d,.165),b);const j=t(o(-S,.6,.87),o(-S,.465,.833),o(R,13,17))*o(-n,-.01,.42)*o(R,9,13);d=t(d,Math.max(d,.167),j)}if(a==="land"){const b=o(-S,.34,.69)*o(-n,.1,.48)*(1-o(R,5.37,6.49)),j=o(S,.63,.96)*(1-o(R,8.51,10.36));d=t(d,.052,Math.max(b,j))}if(a==="thing"){const b=o(.516*n-.857*S,.53,.934);d=t(d,.139,b*o(R,9.2,13.58))}if(a==="skogar"&&(d=t(d,.129,o(.838*n-.546*S,.811,.983)*o(R,6.2,8.85))),a==="town"&&(d=t(d,.083,o(.971*n-.237*S,.8,.966)*o(R,15.3,21.2))),a==="pier"){const b=o(-.938*n-.346*S,.68,.996),j=o(.244*n-.97*S,.82,.999);d=t(d,Math.max(d,.295),b*(1-o(R,5.73,10.22))),d=t(d,Math.max(d,.106),j*(1-o(R,7.61,12.73)))}if(a==="city"){d=t(d,Math.max(d,.336),o(.55*n-.835*S,.52,.997)*(1-o(R,6.4,13.6))),S>.35&&(d=t(d,Math.max(d,.032),o(S,.37,.65)));const b=o(S,.126,.255)*(1-o(S,.354,.548))*o(n,.61,.8)*o(R,11.55,12.79);d=t(d,Math.max(d,.073),b)}return os(y,U,R,Math.max(d,V))}let J=null,le=null,E=!0;const re=new r.Vector4,Ue=(y,U,R)=>Math.atan2(Math.sin(Ye[y].grade)*Math.sin(U),Math.cos(Ye[y].grade)*Math.cos(R)-Math.sin(Ye[y].grade)*Math.cos(U)*Math.sin(R)),ze=y=>{const U=y-Ye[0].anchor;return Math.exp(Math.sin(2*U)*(.198-.071*Math.cos(U+.37)))};function Qe(){if(J){if(oe){const y=Math.abs(Math.log(J.d)-se(oe,$e)[1]-z);le={...J,height:gt,span:jt(.87+.53*y,.87,1.67),start:$e,fade:0}}J=null}}function rt(y){Yt.size||(E=!1,qo.cancelMove(),es(y.clientX,y.clientY)?J||(oe?Be(oe,$e,ot,gt,re):re.set(.5,.539,0,0),J={id:oe,d:ot,height:gt,pose:re.clone(),roll:re.z-Ue(oe,$e,gt)},le=null):(Qe(),oe||(z=Se(Math.log(ot),Math.log(7.25),Math.log(17.5))-Math.log(_o*ze($e)))))}function at(y,U,R,V=!0){const a=Math.log(y/U.d),n=Math.abs(R-U.start),S=.531,d=.974*(n<S?.5*(n-S/Math.PI*Math.sin(Math.PI*n/S)):n-S*.5),b=Math.abs(a),j=Math.min(.23,d);if(d>=b+.23&&U.fade>=1)return V&&(le=null),y;if(j<1e-8)return U.d;const q=Math.max(0,j-Math.abs(b-d)),Q=Math.min(b,d)-q*q/(4*j);return U.d*Math.exp(Q*Math.sign(a))}function me(){if(J){ot=J.d,gt=J.height,oe&&(gt=Math.max(gt,-.48/ot),gt=$(oe,$e,ot,gt));return}if(!oe)return;const y=se(oe,$e);if(gt=jt(y[2]+A,Math.max(-.057,-.48/Math.max(ot,6)),.616),ot=Math.exp(ce(y[1]+z,Math.log(4.92),be(oe,$e))),le){const U=le;ot=at(ot,U,$e),gt=t(U.height,gt,U.fade)}gt=$(oe,$e,ot,Math.max(gt,-.48/ot))}function Ce(y,U){if(E=!1,$e+=y,J){J.height=jt(J.height+U*.00165,oe?Math.max(-.057,-.48/ot):.014,oe?.616:.36),me();return}if(!oe){gt=jt(gt+U*.00165,.014,.36),ot=Math.exp(ce(Math.log(_o*ze($e))+z,Math.log(7.25),Math.log(17.5)));return}le&&(le.height=jt(le.height+U*.00165,-.48/ot,.99),le.fade=o(Math.abs($e-le.start),0,le.span));const R=se(oe,$e);A=jt(A+U*.00165,-.48/ot-R[2],.616-R[2]),me()}function ye(y,U){if(J||!oe||!y){Ce(y,U);return}const R=Math.max(1,Math.ceil(Math.abs(y)/.028));let V=$e;const a=ee[oe],n=Ye[oe].anchor,S=Math.log(4.92),d=j=>{const q=ce(O(a,r.MathUtils.euclideanModulo(j-n,2*Math.PI))+z,S,be(oe,j));return le?Math.log(at(Math.exp(q),le,j,!1)):q},b=j=>{const q=d(j+.041)-d(j-.041);return 1/Math.hypot(1,1.93*q/.082)};for(let j=0;j<R;j++)V+=y/R*b(V+y/(2*R)*b(V));Ce(V-$e,U)}const Je=117;function Y(y,U,R,V){const a=R>78||U*y.run<=0;y.run=U+(a?0:y.run||0),y.length=Math.abs(V)+(a?0:y.length||0);const n=U/Math.max(7,R),S=a?n:t(y.v||0,n,1-Math.exp(-Math.max(R,5)/23));y.v=S;const d=o(y.length,21,90),b=Math.min(.235,.315*Math.abs(y.run))*d/Je;return Math.sign(n)*Math.min(Math.abs(S),1.11*Math.abs(n),b)}function Ie(y){const U=Et*Math.exp(-y/Je),R=Math.abs(U)<5e-6?0:U;ye((Et-R)*Je,0),Et=R}function Ae(y){if(E=!1,qo.cancelMove(),J||le){const R=oe?jt(y,4.92,Math.max(37,Ye[oe].orbit.hero[3]*1.32)):jt(y,7.25,17.5);if(J){J.d=R,me();return}le.d*=R/ot,z=jt(z+Math.log(R/ot),-3.4,2.1),me();return}if(!oe){ot=jt(y,7.25,17.5),z=Se(Math.log(ot),Math.log(7.25),Math.log(17.5))-Math.log(_o*ze($e));return}const U=se(oe,$e);z=Se(Math.log(y),Math.log(4.92),be(oe,$e))-U[1],z=jt(z,-3.4,2.1),me()}function Fe(){E=!0,qo.cancelMove(),B(),A=0,z=0,J=le=null}function Be(y,U,R,V,a){const n=Ye[y];if(!n.orbit)return a.set(.5,.539,0,0);const S=se(y,U),d=o(R,4.9,6.8),b=o(Math.exp(Math.log(R)-S[1]),.19,.98),j=t(.5,S[3],b*(.38+.62*d)),q=t(.508,S[4],b*(.54+.46*d)),Q=Ue(y,U,V),Re=n.orbit.beforeSunrise;let ve=Math.abs(Math.atan2(Math.sin(S[0]),Math.cos(S[0])));if(Re&&(ve=0),a.set(j,q,Q+S[5],t(1.03,n.orbit.gate,1-o(ve,.01,1.28))),y===9){const Ee=(1-o(ve,.01,1.28))*b*d,Oe=Math.max(1,co.clientHeight),lt=co.clientWidth/Oe,ke=.574+.052*o(lt,1.92,2.249)+.055*(1-o(Oe,455,710));a.w+=(Math.max(1.052,ke*lt)-n.orbit.gate)*Ee}const Ve=J||le;return Ve&&Ve.id===y&&(a.lerp(Ve.pose,J?1:1-le.fade),a.z=Q+t(Ve.roll,S[5],J?0:le.fade)),a}const ae=new r.Vector4,et=new r.Vector4,Te=new r.Vector4;function mt(y,U){const R=y/U,V=.473+.027*o(R,1.92,2.249),a=Math.max(5.97,7.7/R)/12.4,n=we;if(n?.story){const d=n.story.pos;ae.set(d[4],d[5],d[6],d[7])}else if(n){const d=n.t<.5,b=d?n.from:n.i,j=b===n.origin?n.live:xo(b),q=o(d?n.t*2:2-2*n.t,0,1);Be(b,j[0],j[2],j[1],et),Te.set(.5,.539,0,0);const Q=et.w?t(et.w,a*R,q):a*R;ae.copy(et).lerp(Te,q),ae.w=Q,ae.y=t(et.w?V+(et.y-.5)*Math.min(1,R/2.4):.539,.539,q)}else oe?(Be(oe,$e,ot,gt,ae),ae.y=V+(ae.y-.5)*Math.min(1,R/2.4)):ae.set(.5,y<U?.484:.539,0,a*R);const S=Math.max(ae.w/R,oe||we?.382:0);return Le.fov=2*Math.atan(S*.5)/e,Le.setViewOffset(y,U,y*(.5-ae.x),U*(.5-ae.y),y,U),ae.z}function it(y){!g||we||Ze||Yt.size||(K=t(K,.313,1-Math.exp(-y/275)),ye(y*.001*K,0),Ht=!0)}function W(y,U=1,R=0){return!st||we||Ze||Wt||![y,U,R].every(Number.isFinite)||U<=0?!1:(Fe(),E=!1,Et=0,$e=Ye[oe].anchor+y*e,z=Math.log(U),A=R*e,oe?me():(gt=jt(aa+A,.014,.36),Ae(_o*U)),ko(),!0)}return{composeFilm:mt,frame:Be,aisle:Z,clearance:$,flick:Y,coast:Ie,reset:Fe,pause:B,steer:Ce,pan:ye,zoom:Ae,advance:it,seek:W,begin:rt,get untouched(){return E&&!J&&!le&&!g&&!Et&&!Yt.size},walk(y){$e=y,me(),Ht=!0},manualAt:y=>(J||le)?.id===y,info:()=>({mode:J?"vehicle":"scenic",rejoin:le?Math.min(.99999,le.fade):1,heading:r.MathUtils.euclideanModulo(($e-Ye[oe].anchor)/e,360),playing:g,bank:ae.z/e,frame:[ae.x,ae.y],zoom:Math.exp(z),tilt:A/e}),toggle:ne,watch(y){N=y,y(g)},get running(){return g}}})();function hn(e){!Ze&&[0,1,2].includes(e)&&(ya=e)}(()=>{const e=document.querySelector("#app header #info");if(!e)return;const t=document.createElement("div");t.id="lake-preferences";const o=me=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+me+"</svg>",g=o('<path d="M3 6h3m4.5 0H21M3 12h10.5m4.5 0h3M3 18h5.5m4.5 0h8"/><circle cx="8.25" cy="6" r="2.2"/><circle cx="15.75" cy="12" r="2.2"/><circle cx="10.75" cy="18" r="2.2"/>'),A=o('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="audible" d="M15.7 8.7a5 5 0 0 1 0 6.6M18.6 5.8a9 9 0 0 1 0 12.4"/><path class="muted" d="m16 10 4.5 4.5m-4.5 0L20.5 10"/>'),z='<path class="muted" d="m3 3 18 18"/>',K=o('<path d="M8 17.5V6l12-2.5V15M8 9l12-2.5"/><ellipse cx="5.4" cy="17.75" rx="2.65" ry="2.1"/><ellipse cx="17.4" cy="15" rx="2.65" ry="2.1"/>'+z),N=o('<path d="M3 8.7h10.4a2.85 2.85 0 1 0-2.77-3.52M3 12.5h15.6a2.52 2.52 0 1 0-2.38-3.35M5 16.3h7.3a2.6 2.6 0 1 1-2.41 3.55"/>'+z),B=o('<ellipse cx="12" cy="12" rx="11" ry="5.9" transform="rotate(-32 12 12)"/><path d="m16 3.3 2.9 1.1-1.45 2.85"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>'),ne=o('<path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>'),ee=(me,Ce)=>`<div class="journey-volume">
   <button type="button" id="lake-${me}">${Ce}</button>
   <label for="lake-${me}-volume"></label><span aria-hidden="true"></span>
   <input type="range" min="0" max="100" step="1" id="lake-${me}-volume">
 </div>`;t.innerHTML=`
    <button type="button" id="lake-settings" aria-haspopup="dialog" aria-expanded="false" aria-controls="lake-options">${g}</button>
    <section id="lake-options" role="dialog" aria-labelledby="journey-title" hidden>
      <div class="journey-head"><h2 id="journey-title"></h2>
        <button type="button" id="lake-sound">${A}<span></span></button>
        <button type="button" id="lake-options-close">${o('<path d="m6 6 12 12M18 6 6 18"/>')}</button>
      </div>
      ${ee("music",K)}${ee("environment",N)}
      <div class="journey-motion">
        <button type="button" id="lake-orbit">${B}<span></span><i aria-hidden="true"></i></button>
        <button type="button" id="lake-reset">${ne}<span></span></button>
      </div>
      <div class="journey-cut" role="group" aria-labelledby="lake-cut-label">
        <span id="lake-cut-label"></span>
        <div>${[0,1,2].map(me=>`<button type="button" data-cut="${me}"></button>`).join("")}</div>
      </div>
    </section>`,e.before(t);const O=me=>t.querySelector("#"+me),xe=O("lake-settings"),se=O("lake-options"),ie=O("lake-options-close"),L=O("lake-sound"),H=O("lake-orbit"),be=O("lake-reset"),Z=t.querySelector(".journey-cut"),ce=Z.querySelectorAll("button"),Se=(me,Ce,ye=Ce)=>{me.title=Ce,me.setAttribute("aria-label",ye)},$=["music","environment"].map(me=>{const Ce=O("lake-"+me),ye=O("lake-"+me+"-volume"),Je=Ce.parentElement;return Ce.addEventListener("click",()=>Oo.toggleChannel(me)),ye.addEventListener("input",()=>Oo.volume(me,ye.valueAsNumber)),{id:me,button:Ce,slider:ye,row:Je,number:Je.querySelector("span"),name:Je.querySelector("label")}});let J,le=!1;const E=(me,Ce)=>window.pharosLanguage?.code==="en"?me:Ce;function re(){Z.hidden=!!Tt,Z.hidden||ce.forEach((me,Ce)=>me.setAttribute("aria-pressed",String(ya===Ce)))}function Ue(me){const{id:Ce,button:ye,slider:Je,row:Y,number:Ie,name:Ae}=me,Fe=J.levels[Ce],Be=J[Ce]&&Fe>0,ae=Ce==="music"?E("Music","背景音乐"):E("Ambience","环境声");(Ae.textContent!==ae||ye.getAttribute("aria-pressed")!==String(Be))&&(Ae.textContent=ae,Se(ye,E((Be?"Mute ":"Unmute ")+ae.toLowerCase(),(Be?"关闭":"开启")+ae),ae),ye.setAttribute("aria-pressed",String(Be)),Y.classList.toggle("channel-off",!Be)),Je.valueAsNumber!==Fe&&(Je.value=String(Fe)),Ie.textContent!==Fe+"%"&&(Je.style.setProperty("--amount",Fe+"%"),Ie.textContent=Fe+"%"),Je.setAttribute("aria-valuetext",Fe+"%"+(Be&&J.enabled?"":E(", muted","，已静音")))}function ze(){const me=E("Auto orbit","自动环绕");H.querySelector("span").textContent=me,H.setAttribute("aria-pressed",String(le)),Se(H,le?E("Pause camera orbit","暂停相机环绕"):E("Start camera orbit","开启相机环绕"),me)}function Qe(){const me=!J.enabled,Ce=E("Journey settings","旅程设置");Se(xe,Ce),O("journey-title").textContent=Ce,Se(ie,E("Close settings","关闭设置")),L.setAttribute("aria-pressed",String(!me)),L.querySelector("span").textContent=me?E("Unmute","取消静音"):E("Mute","静音"),Se(L,me?E("Unmute all","取消全部静音"):E("Mute all","全部静音"),E("Journey audio","旅程声音")),se.classList.toggle("is-muted",me),$.forEach(Ue),ze(),be.querySelector("span").textContent=E("Reset view","视角回正"),O("lake-cut-label").textContent=E("Transition","车控转场"),Z.title=E("Transition to vehicle controls","进入车控时的转场方式");const ye=E(["Orbit","Light","Aerial"],["环绕","灯光","俯视"]);ce.forEach((Je,Y)=>{Je.textContent=ye[Y]})}Oo.watch(me=>{const Ce=J?.enabled!==me.enabled;J=me,Ce?Qe():$.forEach(Ue)}),At.watch(me=>{le=me,ze()}),L.addEventListener("click",Oo.toggleMaster),H.addEventListener("click",At.toggle),be.addEventListener("click",()=>{Ea(),rt(!0)}),ce.forEach((me,Ce)=>me.addEventListener("click",()=>{hn(Ce),re()}));function rt(me=!1){se.hidden||(se.hidden=!0,xe.setAttribute("aria-expanded","false"),me&&xe.focus({preventScroll:!0}))}xe.addEventListener("click",me=>{if(!se.hidden)return rt(!0);!st||we||Ze||!document.documentElement.classList.contains("on-lake")||(document.dispatchEvent(new Event("journey-settings-open")),re(),xe.setAttribute("aria-expanded","true"),se.hidden=!1,se.scrollTop=0,me.detail===0&&L.focus({preventScroll:!0}))}),ie.addEventListener("click",()=>rt(!0)),t.addEventListener("click",me=>me.stopPropagation()),document.addEventListener("pointerdown",me=>{t.contains(me.target)||rt()},!0),document.addEventListener("focusin",me=>{t.contains(me.target)||rt()}),document.addEventListener("keydown",me=>{!se.hidden&&me.key==="Escape"&&(me.stopPropagation(),me.preventDefault(),rt(!0))},!0);const at=document.documentElement;new MutationObserver(me=>{(!at.classList.contains("on-lake")||at.matches(".lake-travel,.iceland-moving,.iceland-scrubbing"))&&rt(),me.some(Ce=>Ce.attributeName==="lang")&&Qe()}).observe(at,{attributes:!0,attributeFilter:["lang","class"]})})();function as(e,t){const o=Z=>Math.max(128,Math.min(512,Math.ceil(Z*.32))),g=o(e),A=Math.max(72,Math.round(g*t/e)),z=new r.WebGLRenderTarget(g,A,{depthBuffer:!1,stencilBuffer:!1}),K=new r.Scene;K.background=new r.Color(0);const N=[],B=[],ne=[1.484,-1.38819];for(const Z of ne)for(const ce of[-1,1]){const $=N.length/3;for(const J of[.654,.927]){const le=N.length/3;for(let E=0;E<24;E++){const re=E*2*Math.PI/24;if(N.push(Z+.34*Math.sin(re),ce*J,.33613+.34*Math.cos(re)),E>0&&E<23&&B.push(le,le+E,le+E+1),le!==$){const Ue=le+E,ze=le+(E+1)%24;B.push(Ue,ze,Ue-24,ze,ze-24,Ue-24)}}}}const ee=new r.BufferGeometry;ee.setAttribute("position",new r.Float32BufferAttribute(N,3)),ee.setIndex(B);const O=new r.ShaderMaterial({depthTest:!1,depthWrite:!1,side:r.DoubleSide,vertexShader:"void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(1.);}"}),xe=new r.Mesh(ee,O);xe.frustumCulled=!1,K.add(xe);const se=[];Xo.traverse(Z=>{if(!Z.isMesh||!Z.visible||!Z.name.startsWith("geo_body")||/Seats|Cabin|Dash|Compartments|Lettering|Badge|Crest|RedCover/.test(Z.material?.name))return;const ce=new r.Mesh(Z.geometry,O);ce.matrixAutoUpdate=!1,se.push([Z,ce]),K.add(ce)});const ie=[new r.Vector4,new r.Vector4],L=[new r.Vector2,new r.Vector2],H=new r.Vector3,be={silhouette:{value:z.texture},px:{value:new r.Vector2(1/g,1/A)},axle:{value:ie},upSpoke:{value:L},shutter:{value:0}};return{uniforms:be,resize(Z,ce){const Se=o(Z),$=Math.max(72,Math.round(Se*ce/Z));z.setSize(Se,$),be.px.value.set(1/Se,1/$)},release(){z.dispose()},prime(){const Z=Me.getRenderTarget();try{Me.setRenderTarget(z),Me.compile(K,Le)}finally{Me.setRenderTarget(Z)}},draw(Z=0){for(const[J,le]of se)le.visible=J.visible,le.matrix.copy(J.matrixWorld),le.matrixWorldNeedsUpdate=!0;const ce=Me.getRenderTarget();Me.setRenderTarget(z);try{Me.render(K,Le)}finally{Me.setRenderTarget(ce)}const Se=Le.position.y<0?-.908:.908,$=(J,le)=>H.set(J,Se,le).project(Le).multiplyScalar(.5).addScalar(.5);for(let J=0;J<2;J++){const le=ne[J],E=ie[J],re=$(le,.33613);E.set(re.x,re.y,0,0),$(le+.274,.33613),E.z=re.x-E.x,E.w=re.y-E.y,$(le,.33613+.274),L[J].set(re.x-E.x,re.y-E.y)}be.shutter.value=Math.min(.278,Math.abs(Z)*.017)*r.MathUtils.smoothstep(Math.abs(Le.position.y),1.06,2.84)},dispose(){z.dispose(),ee.dispose(),O.dispose()}}}const Tt=(()=>{if(new URLSearchParams(location.search).get("montage")!=="arc")return null;const{lerp:e,smootherstep:t,clamp:o}=r.MathUtils,g=Math.PI/180,A=[4.76,3.25,3.41,4.72,4.58,3.72,3.27,4.31,4.18,4.16,4.88],z=(W,y)=>Math.atan2(Math.sin(y-W),Math.cos(y-W));function K(W,y){return Math.min(W,y)===0&&Math.max(W,y)===4?6.48:Math.abs(y-W)===1?A[Math.min(W,y)]:3.69+Math.max(xo(W)[2],xo(y)[2])/118}function N(W){const y=W.map(V=>[V[0],V[1],Math.log(V[2]),V[3]*g,V[4],V[5],V[6]*g,V[7]]),U=y.map((V,a)=>{const n=y[a-1],S=y[a+1];if(!n||!S)return V.map(()=>0);const d=V[0]-n[0],b=S[0]-V[0];return V.map((j,q)=>{const Q=(j-n[q])/d,Re=(S[q]-j)/b;return Q*Re<=0?0:3*(b+d)/((2*b+d)/Q+(2*d+b)/Re)})}),R=new Float64Array(8);return V=>{let a=0;for(;a<y.length-2&&V>y[a+1][0];)a++;const n=y[a],S=y[a+1],d=S[0]-n[0],b=(V-n[0])/d,j=1-b;for(let q=1;q<n.length;q++)R[q]=e(n[q],S[q],b*b*(3-2*b))+d*b*j*(j*U[a][q]-b*U[a+1][q]);return R}}const B={1:[[-1.59,-4.33,2.44,.17,.87],[-12.35,20.46,4.92,2.65,6.29,.09],[23.89,-5.82,.85,.38,1.7]],2:[[-1.83,-8.6,2.75,1.61,2.06],[-16.5,-13.9,11,2.15,2.56]],3:[[-2.65,-4.33,3.63,.29,.7],[8.11,-5.31,.28,.25,1.14]],5:[[-3.29,-3.8,1.31,1.26,.64],[.74,5.12,11.06,3.4,.7]],6:[[-4.13,7.28,7.21,.81,.7],[9.26,-13.08,5.8,4.01,1.89]],7:[[-6.37,-9.075,7.41,3.16,9.05],[1.87,-2.67,.57,.57,1.97],[5.37,3.81,.42,.84,3.95],[11.29,-3.54,.42,.84,3.95],[15.81,3.72,4.15,.08,.87],[14.64,-7.02,13.56,.59,1.13]],8:[[5.94,-4.61,4.82,.47,.7]],9:[[1.84,3.922,1.789,.945,1.126],[8.2,5.3,3.62,.57,.7]],10:[[17.42,-10.24,6.63,2.75,6.06,-.19],[-17.95,-7.81,5.9,2.81,6.16,-.469],[-16.72,-16.94,4.57,2.39,4.6,-.469],[16.38,-19.24,5.16,2.94,5.07,-.24],[-5.94,-4.41,1.34,.62,.72],[-4.8,-1.8,.49,.42,1.63],[2.14,-8.47,.67,.5,1.12],[-.48,-9.4,2.64,.93,.89],[10.4,-8,.65,1.31,1.13],[9.44,-11.87,1.02,1.2,1.68]]};function ne(W,y,U,R,V,a){if(!B[V]&&!B[a])return W;const n=R*2*Math.PI*.337,S=Math.log(3.91),d=a===-1;function b(ke,ct){if(ke!==7&&ke!==10)return null;const yt=W(ct),xt=yt[3],ft=Math.exp(yt[2]),Lt=ke===7,Nt=Lt?t(xt,.24,.44)*t(ft,6.4,9):t(xt,.103,.213)*t(ft,11,14);if(!Nt)return null;const Pt=Math.max(xt,Lt?.835:.469);return(Bt,X)=>e(X,e(xt,Pt,t(Bt,0,.104)),Nt*(1-t(Bt,.153,.469)))}const j=b(V,0),q=b(a,1),Q=ke=>t(ke,j?.068:0,.354)*(1-t(ke,.655,q?.932:1));let Re=0,ve=0;function Ve(ke){const ct=W(ke),yt=Q(ke);return ct[2]=e(ct[2],Math.min(S,ct[2]),Re*yt),j&&(ct[3]=j(ke,ct[3])),q&&(ct[3]=q(1-ke,ct[3])),ct[3]+=ve*yt,ct}const Ee=d?[V]:[V,a],Oe=d?R===5?.757:.709:.625;function lt(){let ke=0;for(let ct=1;ct<96;ct++){const yt=ct/96,xt=Q(yt),ft=Ve(yt),Lt=y+U*ft[1],Nt=Math.exp(ft[2]),Pt=ft[3],Bt=Nt*Math.cos(Pt),X=Math.cos(Lt)*Bt,te=Math.sin(Lt)*Bt,pe=d?t(yt,0,.869):t(yt,.013,.987);for(let Pe=0;Pe<Ee.length;Pe++){const De=B[Ee[Pe]];if(!De||(Pe?yt<.375:yt>Oe))continue;const l=X+(pe-Pe)*n;for(const[f,s,v,M,c,u=0]of De){const p=l-f,k=te-s,T=Math.cos(u),F=Math.sin(u),x=Math.max(Math.abs(p*T+k*F)-v,Math.abs(k*T-p*F)-M);if(x>.66)continue;if(c>3){if(x<.57&&Re<1&&xt>.22&&.77+Nt*Math.sin(Pt)<c+.43)return-1;continue}const h=Math.asin((c+.49-.77)/Nt)-Pt;h>0&&(ke=Math.max(ke,(1-t(x,.38,.66))*h/Math.max(xt,.195)))}}}return ke}for(let ke=0;ke<8;ke++){const ct=lt();if(ct<0){Re=Math.min(1,Re+.2),ve=0;continue}if(ct<1e-4)break;ve=Math.min(.4,ve+ct)}return j||q||Re||ve?Ve:W}const ee=new r.Vector4,O=new r.Vector4;function xe(W,y,U,R,V){const a=Math.min(W.from,W.i),n=Math.max(W.from,W.i),S=W.from===a,d=S?y:U,b=S?U:y,j=(X,te,pe)=>(V(X,te[0],te[2],te[1],pe),pe.w?pe.y=.473+.027*t(R,1.92,2.249)+(pe.y-.5)*Math.min(1,R/2.4):pe.set(.5,.539,0,Math.max(5.97*R,7.7)/12.4),[te[2],te[1]/g,pe.x,pe.y,pe.z/g,pe.w]),q=j(a,d,ee),Q=j(n,b,O),Re=n===a+1;let ve=z(d[0],b[0]);const Ve=Math.abs(z(d[0],xo(a)[0]))<.62&&Math.abs(z(b[0],xo(n)[0]))<.62,Ee=a===0&&n===4&&Ve&&q[0]<23&&Q[0]>50;Ee&&ve>0&&(ve-=2*Math.PI),Re&&Ve&&((a===0||a===10)&&ve>1.86&&(ve-=2*Math.PI),a===9&&ve<-1.89&&(ve+=2*Math.PI)),Math.abs(ve)<.006&&(ve=z(d[0],b[0]));const Oe=q[0]>31,ke=Math.max(q[0],Q[0])>31,ct=!ke&&Math.abs(ve)>2.84,yt=a===10&&Re;let xt,ft;const Lt=Math.sign(ve||1);if(Ee){xt="horizon";const X=o((-Math.PI*.5-z(0,d[0]))/ve,.44,.69),te=4.04,pe=Q[0];ft=[[.108,X*.072,q[0]*.881,e(q[1],2.7,.66),.504,.541,-2.53,.924],[.243,X*.369,6.37,1.74,.514,.528,-6.24,.965],[.352,X*.643,5.69,.46,.484,.5,-1.83,.971],[.437,X*.849,4.74,.08,.273,.452,-1.04,.975],[.502,X,te,.14,.135,.419,-1.23,.997],[.554,e(X,1,.271),5.01,1.87,.201,.438,-2.23,.991],[.611,e(X,1,.537),7.79,4.84,.361,.502,-3.08,1.004],[.682,e(X,1,.736),pe*.147,7.1,.493,.591,-1.78,1.01],[.811,e(X,1,.914),pe*.619,12.74,e(.49,Q[2],.708),e(.58,Q[3],.68),-.26,.986],[.934,e(X,1,.992),pe*.958,e(13,Q[1],.94),e(.49,Q[2],.96),e(.58,Q[3],.96),Q[4]*.96,Q[5]]]}else if(q[0]>31&&Q[0]>31){xt="ridge";const X=Math.max(18,.49*Math.min(q[0],Q[0]));ft=[[.246,.167,e(q[0],X,.45),e(q[1],7.5,.56),e(q[2],.475,.6),e(q[3],.561,.64),Lt*2.64,.984],[.497,.508,X,7.5,.481,.569,Lt*4.74,.941],[.764,.824,e(X,Q[0],.55),e(7.5,Q[1],.58),e(.48,Q[2],.42),e(.571,Q[3],.42),Lt*1.69,.991]]}else if(ct&&!yt){xt="wheel";const X=o(.805*Math.min(q[0],Q[0]),3.96,4.03),te=Math.sign(-Math.sin(d[0]+ve*.657))||1;ft=[[.115,.057,Math.max(X*1.42,q[0]*.816),2.51,.506,.536,Lt*2.62,.993],[.254,.26,Math.max(5.94,q[0]*.523),.97,.506,.542,Lt*6.26,.962],[.381,.438,5.73,.88,.509,.526,Lt*1.57,.963],[.463,.552,X*1.164,.19,.5-.139*te,.516,Lt*.86,.994],[.522,.667,X,-.03,.5-.251*te,.496,Lt*2.03,1.003],[.594,.776,X*1.236,1.46,.5-.213*te,.507,Lt*2.17,.997],[.682,.877,Math.min(Q[0]*.82,X*1.84),4.96,.5-.111*te,.549,Lt*.82,1.015],[.8,.95,Q[0]*.918,6.18,e(.5-.109*te,Q[2],.39),e(.56,Q[3],.44),Q[4]*.44,Q[5]]]}else if(ke){xt=Oe?"chase":"rise";const X=Oe?q:Q,te=Oe?Q:q,pe=o(te[0]*.81,4.55,5.26),Pe=X[0],De=Oe?-Lt:Lt;if(ft=[[.149,.062,e(te[0],pe,.24),e(te[1],2.6,.39),e(te[2],.48,.46),e(te[3],.543,.53),te[4]*.63,1.004],[.311,.178,e(te[0],pe,.829),1.74,.503,.525,De*2.4,.956],[.412,.29,pe,.92,.489,.516,De*4.68,.944],[.506,.462,pe*1.128,2.57,.488,.532,De*4.36,.952],[.604,.64,Math.max(10.3,Pe*.137),5.96,e(.506,X[2],.214),.596,De*1.72,.989],[.742,.842,Pe*.438,10.83,e(.505,X[2],.645),e(.593,X[3],.55),De*-.946,1.01],[.898,.98,Pe*.912,e(12,X[1],.914),e(.5,X[2],.95),e(.593,X[3],.94),X[4]*.923,X[5]]],Oe&&(ft=ft.reverse().map(([l,f,...s])=>[1-l,1-f,...s])),a===8&&n===9&&Oe&&Ve){const l=[15.5,13.2,11.8,10.7,9.7,8,5.85];ft.forEach((f,s)=>f[3]=l[s])}}else if(yt)xt="steam",ft=[[.163,.056,9.13,2.92,.49,.488,1.33,1.034],[.31,.209,6.24,2.53,.477,.5,2.89,.982],[.42,.339,4.83,.84,.431,.538,3.47,.946],[.497,.46,4.47,.27,.488,.544,2.31,.945],[.589,.61,5.72,1.12,.55,.534,.64,.963],[.711,.818,Q[0]>15?11.78:7.63,3.27,.591,.511,-1.89,1.016],[.879,.975,Q[0]*.873,2.65,e(.58,Q[2],.814),e(.5,Q[3],.836),Q[4]*.5,Q[5]]];else{const X=a%3,te=o(.563*Math.min(q[0],Q[0]),4.33,6.18),pe=Math.sign(-Math.sin(d[0]+ve*.58)),Pe=.068+.063*Math.abs(Math.sin(d[0]+ve*.53)),De=X===1?5.26:1.27;xt=X===1?"bank":X===2?"mist":"rush",ft=[[.182,.088,e(q[0],te,.32),e(q[1],De,.36),e(q[2],.48,.391),e(q[3],.5,.36),e(q[4],Lt*3.22,.44),1.009],[.351,.306,e(q[0],te,.873),De+.46,.5-.389*pe*Pe,.508,Lt*3.27,.974],[.474,.49,te,De,.5-pe*Pe,.513,Lt*4.12,.968],[.59,.702,e(te,Q[0],.133),De+.618,.5-.82*pe*Pe,.532,Lt*2.26,.996],[.758,.938,e(te,Q[0],.694),e(4,Q[1],.41),e(.489,Q[2],.563),e(.534,Q[3],.48),e(-Lt*.872,Q[4],.31),1.002]]}if(xt==="wheel"||xt==="steam"){const X=xt==="wheel"?4:3,[te,,pe]=ft[X],Pe=(De,l,f,s,v)=>{let M=v;for(let c=De;c!==l;c+=f){if(ft[c][2]>=M||ft[c][2]<=pe){for(let u=De;u!==l;u+=f){const p=(ft[u][0]-s)/(te-s);ft[u][2]=Math.exp(e(Math.log(v),Math.log(pe),p*p*(3-2*p)))}break}M=ft[c][2]}};Pe(0,X,1,0,q[0]),Pe(ft.length-1,X,-1,1,Q[0])}if((xt==="wheel"||xt==="horizon")&&R>1.86){const X=t(R,1.86,2.62);for(const te of ft){const pe=t(te[0],.316,.466)*(1-t(te[0],.544,.665));te[5]-=.061*X*pe,te[7]+=.103*X*pe}}const Nt=N([[0,0,...q],...ft,[1,1,...Q]]),Pt=Ee?8:xt==="wheel"||ke?5:xt==="steam"?4:3;return{curve:Ee?Nt:ne(Nt,d[0],ve,Pt,a,n),aspect:R,from:a,to:n,direct:S,label:xt,A:d,B:b,delta:ve,turns:Pt,scene:W.from,dest:W.i}}function se(W,y,U,R,V){const a=co.clientWidth/Math.max(1,co.clientHeight);(!W.story||W.story.scene!==W.from||W.story.dest!==W.i||W.story.aspect!==a)&&(W.story=xe(W,y,U,a,V));const n=W.story,S=n.t=n.direct?R:1-R,d=n.pos=n.curve(S);return W.position=W.from+(W.i-W.from)*R,W.t=R,W.delta=n.delta,W.turn=Math.sign(n.delta)||1,$e=n.A[0]+n.delta*d[1],gt=d[3],ot=Math.exp(d[2]),n.roll=d[6],n.step=t(S,.013,.987),n.spin=n.turns*n.step*2*Math.PI,Da(W.aim,oe),n.mix=n.label==="horizon"?o((S-.421)/.194,0,1):o((S-.38)/.24,0,1),n.pulse=t(S,.19,.471)*(1-t(S,.539,.767)),W.strength=0,_.cine.value.set(W.from,W.i,R,n.pulse*.56),!0}function ie(W,y,U){const R=Math.min(Ye.length-2,Math.floor(y)),V=R+1,a=Ee=>Ee===W.origin?W.live:xo(Ee),n=co.clientWidth/Math.max(1,co.clientHeight),S=xe({from:R,i:V},a(R),a(V),n,At.frame),d=48,b=new Float64Array(d+1),j=Math.abs(y-U)/d,q=new Float64Array(8);for(let Ee=0;Ee<=d;Ee++){const Oe=e(y,U,Ee/d)-R,lt=S.curve(Oe),ke=lt[2]+Math.log(Math.max(lt[7],.382*n));if(Ee){const ct=Math.abs((lt[1]-q[1])*S.delta);b[Ee]=b[Ee-1]+Math.max(.72*j,Math.abs(ke-q[7])/3.07,ct/2.67,Math.abs(lt[3]-q[3])/1.03,Math.abs(lt[6]-q[6])/.84,Math.abs(lt[4]-q[4])/.73,Math.abs(lt[5]-q[5])/.69)}q.set(lt),q[7]=ke}const Q=.193,Re=b[d],ve=Ee=>{const Oe=Ee/Q;return Q*Oe*Oe*Oe*(1-.5*Oe)},Ve=Re?Math.max(.121,.061+Re/(1-Q)):0;return{seconds:Ve,at(Ee){if(Ee>=Ve)return U;const Oe=Ee/Ve,lt=(Oe<Q?ve(Oe):Oe>1-Q?1-Q-ve(1-Oe):Oe-Q*.5)*Re/(1-Q);let ke=1;for(;ke<d&&b[ke]<lt;)ke++;const ct=(ke-1+(lt-b[ke-1])/(b[ke]-b[ke-1]))/d;return e(y,U,o(ct,0,1))}}}const L=new URLSearchParams(location.search).get("render")==="master",H=new r.Vector4,be=new r.Vector4(1,1,0,0);let Z=!1;function ce(W){if(!$||L||W<=1e-4)return bo;const{w:y,h:U}=$,R=e(1,Math.min(1,Math.sqrt(493e3/(y*U))),t(W,.058,.76)),V=Math.ceil(y*R),a=Math.ceil(U*R);if(V<y||a<U){const n=Me.getPixelRatio();Me.getViewport(H),Me.setViewport(0,0,(V+.01)/n,(a+.01)/n),Gt.set(V,a),be.set(V/y,a/U,.5/V,.5/a),Z=!0}else be.set(1,1,0,0);if(W<.185)return bo;if(!$.reflect){const n=Math.min(.58,Math.sqrt(265e3/(y*U)));$.reflect=new r.WebGLRenderTarget(Math.ceil(y*n),Math.ceil(U*n),{generateMipmaps:!1,stencilBuffer:!1})}return _.mirrorMap.value=$.reflect.texture,$.reflect}function Se(){Z&&(Gt.set($.w,$.h),Me.setViewport(H),Z=!1),_.mirrorMap.value=bo.texture}let $=null,J=-1,le=-1,E=0;const re=new r.Vector4,Ue=new r.Vector3;function ze(){if($?.frames){for(const W of $.frames)W.dispose();$.frames=null,$.mat.uniforms.current.value=$.mat.uniforms.second.value=null,$.reflect?.dispose(),$.reflect=null,be.set(1,1,0,0),$.matte.release()}}function Qe(){const W=Gt.x,y=Gt.y;if($?.frames&&$.w===W&&$.h===y)return;ze();const U=[0,1].map(()=>{const Re=new r.FramebufferTexture(W,y);return Re.minFilter=Re.magFilter=r.LinearFilter,Re});if($){$.w=W,$.h=y,$.frames=U,$.matte.resize(W,y),$.mat.uniforms.current.value=U[0],$.mat.uniforms.second.value=U[1];return}const R=as(W,y),V=new r.Vector4,a=new r.Vector4,n=new r.Vector4,S=[new r.Vector3,new r.Vector3],d=new r.Vector4,b=new r.Scene,j=new r.Camera,q=new r.ShaderMaterial({uniforms:{...R.uniforms,crop:{value:be},lanes:{value:S},groundDepth:{value:d},current:{value:U[0]},second:{value:U[1]},pulse:{value:V},sweep:{value:a},box:{value:n}},depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`// Foreground and horizon receive different exposure times, but the car
// stays registered. No screen-wide blur, opaque black frame or white flash.
varying vec2 st;
uniform sampler2D current,second;
uniform vec4 pulse,sweep,box,axle[2],crop;
uniform sampler2D silhouette;
uniform vec3 lanes[2];
uniform vec4 groundDepth;
uniform vec2 px,upSpoke[2];
uniform float shutter;
float car(vec2 p){return texture2D(silhouette,p).r;}
float shape(vec2 p){
 vec2 a=px*vec2(1.86,1.31),b=a*vec2(-1.,1.);
 return .412*car(p)+.147*(car(p+a)+car(p-a)+car(p+b)+car(p-b));
}
float hash21(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.21341,.3116,.43102));
 a+=dot(a,a.yzx+29.18);
 return fract((a.x+a.y)*a.z);
}
float haze(vec2 p){
 vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(hash21(q),hash21(q+vec2(1.,0.)),a.x),
            mix(hash21(q+vec2(0.,1.)),hash21(q+vec2(1.)),a.x),a.y);
}
vec3 take(vec2 uv,float k){
 uv=clamp(uv,crop.zw,1.-crop.zw)*crop.xy;
 vec3 c=texture2D(current,uv).rgb;
 if(pulse.z<.5)return c;
 vec3 b=texture2D(second,uv).rgb;
 return mix(c,b,pulse.z>1.5?1.-k:k);
}
void hubShutter(float eye,float aspect,out vec2 spin,out vec2 radial){
 // Integrate a short exposure around each hub in its projected wheel plane.
 // Limit light leaking from a caliper into the tyre under fast yaw.
 spin=vec2(0.);radial=vec2(0.);
 if(shutter>.0001&&eye>.7){
   for(int j=0;j<2;j++){
     vec2 d=st-axle[j].xy,a=axle[j].zw,b=upSpoke[j];
     float det=a.x*b.y-a.y*b.x;
     if(abs(det)>1.e-6){
        vec2 uv=vec2(d.x*b.y-d.y*b.x,a.x*d.y-a.y*d.x)/det;
        float mask=(1.-smoothstep(.78,1.075,length(uv)))*smoothstep(.133,.458,abs(det)/max(.00001,dot(b,b)/aspect));
        spin+=(a*uv.y-b*uv.x)*shutter*mask;
        radial-=d*shutter*shutter*mask*.5;
     }
   }
 }
}
// Moving reflection and two rails share the live camera projection.
// Rear strokes stop at the roof and glass. The thin foreground glint can
// cross a single shoulder, never the complete car.
vec4 crossing(float eye,vec2 point,float turn,float aspect){
 float p=pulse.x,f=pulse.y,power=pulse.w;
 float spin=turn*(st.x-.5),lateral=spin+.016*point.y;
 float mask=.485-.273*st.y+.319*lateral+.237*(1.-st.y);
 float across=smoothstep(mask-.144,mask+.144,p);
 across=mix(across,smoothstep(.132,.946,p),eye);
 if(pulse.z<.5)across=0.;
 vec2 ray=vec2(turn,-turn*tan(sweep.z)*aspect);
 float vel=power*(1.-eye)*(.003+.017*(1.-st.y));
 vec2 dd=ray*vel;
 vec2 spinOffset,radial;hubShutter(eye,aspect,spinOffset,radial);
 vec4 c=vec4(0.),middle=vec4(0.);
 for(int i=-3;i<=3;i++){
    float rel=float(i)/3.;vec2 uv=st+(dd+spinOffset)*rel+radial*(rel*rel);
    uv=clamp(uv,crop.zw,1.-crop.zw)*crop.xy;
    vec4 pixel=texture2D(current,uv);
    if(pulse.z>.5)pixel=mix(texture2D(second,uv),pixel,across);
    if(i==0)middle=pixel;
    c+=pixel*(4.-abs(float(i)))/16.;
 }
 if(dot(spinOffset,spinOffset)>.0000001)c=mix(c,middle,.8*smoothstep(.08,.34,middle.r-max(middle.g,middle.b)));
 float rail=0.,hazeLine=0.;
 vec2 fwd=vec2(.5-spin,st.y);
 float stretch=power*power;
 // Shorten the rays in depth. Infinite screen lines would cross in the
 // sky when the camera turns toward the vanishing point of the road.
 float road=smoothstep(.023,.055,dot(groundDepth.xyz,vec3(st,1.))/groundDepth.w);
 for(int j=0;j<2;j++){
   float d=dot(lanes[j],vec3(st,1.));
   float fall=1.-smoothstep(.0,.16,abs(d));
   float behind=(1.-eye)*road;
   float dash=haze(vec2(fwd.x*2.7-3.*f,d*129.+float(j)*17.));
   rail+=(.38+dash*.62)*behind*(exp(-446.*abs(d))+.32*exp(-111.*abs(d)));
   hazeLine+=fall*behind*.31*exp(-19.*abs(d));
 }
 float line=st.y-.502-tan(-sweep.z)*aspect*(st.x-.5);
 vec2 weave=vec2(spin*1.93+f*7.21,(line+.017*sin(spin*2.))*122.);
 float weaveLight=smoothstep(.55,.88,haze(weave));
 float drag=weaveLight*exp(-4.8*abs(line-.067))*(1.-eye*.89);
 float scatter=haze(vec2(spin*1.813+f*9.,line*48.))*(1.-eye)*exp(-9.*abs(line));
 float glint=(1.-smoothstep(.0,.334,abs(spin+.94-p*1.93)))*exp(-38.*abs(line-.122));
 float lift=smoothstep(.091,.68,p);
 vec3 white=mix(vec3(.81,.911,1.),vec3(1.,.612,.387),lift);
 vec3 light=(rail*.73+hazeLine)*white+vec3(.703,.859,1.)*(.23*drag+.16*scatter)+white*glint*.262;
 light*=stretch;
 c.rgb+=light*(1.-c.rgb);
 float alpha=clamp(max(max(light.r,light.g),light.b),0.,1.);
 c.a+=alpha*(1.-c.a);
 return c;
}
void main(){
 float phase=pulse.x,t=pulse.y,power=pulse.w;
 float turn=sweep.x,id=sweep.y,bank=sweep.z,aspect=sweep.w;
 vec2 point=(st-box.xy)/max(box.zw,vec2(.013));
 vec2 along=vec2(turn,-tan(bank)*turn*aspect);
 vec2 view=(st-.5)*vec2(aspect,1.);
 float following=-turn*(st.x-.5);
 float body=shape(st);
 float eye=smoothstep(.006,.852,body);
 if(id==11.){gl_FragColor=crossing(eye,point,turn,aspect);return;}
 float floorMask=1.-smoothstep(-.049,.132,point.y+.948);
 float x=following+.48;
 float mist=(id==4.||id==6.)?1.:0.;
 float vertical=(id==2.||id==3.||id==9.)?1.:0.;
 float wheel=(id==1.||id==8.||id==10.)?1.:0.;
 vec2 q=view*vec2(3.7,5.75)+vec2(3.4*turn*t,t*.91);
 float fog=.62*haze(q)+.263*haze(q*2.03)+.117*haze(q*4.63);
 // A ridge replaces the skyline first and reaches the tyre a beat later.
 // Move a narrow edge across architecture instead of dissolving two facades.
 float travel=(id==4.?.37:.48)-.385*(x-.5)-.337*(st.y-.47);
 float order=mix(travel,.474-.473*(st.y-.5)-.133*(x-.5),vertical*.81);
 // The dockhand enters from frame right. Reveal the empty pier first;
 // let his own motion take him across the car, without a transparent coat.
 if(id==10.)order=.374-.792*(st.x-.5)-.156*(st.y-.5);
 order+=.063*floorMask+(.055+.26*mist+.06*vertical)*(fog-.5);
 float rim=1.-smoothstep(.1,1.,abs((phase-clamp(order,.11,.87))*5.4));
 float amount=smoothstep(-.116,.116,phase-clamp(order,.123,.877));
 // Preserve the highlights that belong to the common, moving body.
 float wideEye=eye*(.72+.28*wheel)*(1.-smoothstep(.74,1.16,length(point*vec2(.82,.866))));
 float blend=mix(amount,smoothstep(.108,.892,phase),wideEye*.817);
 float shaft=1.-smoothstep(.09,.525,abs(point.y+.956));
 vec2 delta=along*(.026+.016*rim)+vec2(.5-st.x,.5-st.y)*(.043*vertical+.009);
 delta*=power*(1.-.956*eye)*(.45+.76*floorMask+.17*vertical);
 vec2 spin,radial;hubShutter(eye,aspect,spin,radial);
 vec3 base=take(st,blend);
 vec3 c=base*.2;
 for(int i=1;i<=5;i++){
   float u=float(i)*.2;
   vec2 d=(delta+spin)*u,offset=st+radial*(u*u);
   float a=(6.-float(i))*.026666667;
   c+=a*(take(offset+d,blend)+take(offset-d,blend));
 }
 if(dot(spin,spin)>.0000001){
    float brake=smoothstep(.092,.31,base.r-max(base.g,base.b));
    c=mix(c,base,.82*brake);
 }
 // Stray spray and thin light from the outer edge of a wet surface.
 float sky=smoothstep(.22,.755,st.y);
 float flare=1.-smoothstep(.0,.73,abs((x-.5)+(phase-.5)*1.63));
 vec3 steam=mix(vec3(.768,.896,.973),vec3(1.,.757,.466),id==4.?1.:0.);
 float lit=power*(.043+.26*mist+.107*vertical)*smoothstep(.142,.83,fog);
 c+=steam*lit*(.49+.52*flare)*(.95-.74*eye)*(.6+.52*sky)*(1.-c);
 // Warm scatter emerges on the rim of the pier, as if it hits a vent.
 float plume=mist*rim*(.48+.52*flare)*smoothstep(.045,.745,fog);
 c+=steam*(1.-c)*plume*(.33-.284*eye);
 float ridge=(.55*wheel+.24*vertical)*rim*(1.-eye);
 c+=vec3(.91,.915,.979)*(1.-c)*ridge*(.096+.189*shaft)*(.36+.64*fog);
 gl_FragColor=vec4(c,1.);
}
`}),Q=new r.Mesh(new r.PlaneGeometry(2,2),q);Q.frustumCulled=!1,b.add(Q),$={w:W,h:y,matte:R,lanes:S,groundDepth:d,pulse:V,sweep:a,box:n,world:b,eye:j,mat:q,quad:Q,frames:U},Me.compile(b,j),R.prime()}let rt=!1,at=!1;const me=new WeakSet;let Ce=!1;async function ye(W,y){if(Ce||_e||pt.matches||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType)||!Ye[W]||!st||Ze||we||Wt||to||oe===W||To.size)return;const U=ro;Ce=!0;try{const R=await Va(W),V=()=>y()&&!document.hidden&&!we&&!to&&U===ro&&st&&!Ze&&Kt.get(W)===R;R&&V()&&await Je(R,U,V)}catch{}finally{Ce=!1}}async function Je(W,y,U=null){W.texture&&(W.texture.wrapS=r.RepeatWrapping);const R=[W.texture,W.panorama,W.reverse,...Object.values(W.surface||{})].filter(n=>n?.isTexture&&!me.has(n)),V=()=>y===ro&&st&&!Ze&&(!U||U());if(await Promise.all(R.map(n=>n.image?.decode?.().catch(()=>{}))),!V())return;let a=performance.now();for(const n of R){if(!V())return;Me.initTexture(n),me.add(n),performance.now()-a>10&&(await new Promise(S=>setTimeout(S,0)),a=performance.now())}}function Y(W,y){const U=new r.Group,R=Me.getRenderTarget();U.children.push(...W);try{Me.compile(U,Le,eo),y&&(Me.setRenderTarget(bo),Me.compile(U,Le,eo))}finally{Me.setRenderTarget(R)}}function Ie(){if(at)return;const W=eo.children.filter(U=>U.isMesh&&U.material.uniforms?.mode&&(U.material.uniforms?.travel||U.material.uniforms?.clock)),y=eo.getObjectByName("Lamp optics");Y(y?[yo,y,...W]:[yo,...W],!1),jo.primeTrails(Me,Le),at=!0}function Ae(){!ut||!st||pt.matches||Ze||Wt||(ut.prepareTerrain().catch(()=>{}),Qe(),Ie())}function Fe(){rt||!bt||(Do||(Do=dn(),Do.visible=!1),vo||(vo=qa(),vo.visible=!1),Y([bt,Do,vo],!0),rt=!0)}async function Be(W){const y=Me.getContext();if(document.hidden||!y.fenceSync)return;const U=y.fenceSync(y.SYNC_GPU_COMMANDS_COMPLETE,0);if(!U)return;const R=performance.now();try{for(y.flush();W===ro&&st&&!document.hidden&&performance.now()-R<420&&y.clientWaitSync(U,0,0)===y.TIMEOUT_EXPIRED;)await new Promise(V=>setTimeout(V,10))}finally{y.deleteSync(U)}}function ae(W){return W.pulse>1e-4&&Qe(),W.mix<=0||W.mix>=1||(J=oe,le=J===W.from?W.to:W.from,!Kt.has(le)||!Kt.has(J))?!1:(E=so,re.copy(_.ventMix.value),Ue.copy(_.ventPair.value),!0)}function et(W){if(oe=W?J:le,ma(oe),W)so=E,_.ventMix.value.copy(re),_.ventPair.value.copy(Ue);else if(Qo&&(so=Ye[le].light),le===11){const y=Math.round(so);_.ventMix.value.set(0,0,0,0).setComponent(y,1),_.ventPair.value.set(y,y,0)}}function Te(W=1){Me.state.activeTexture(Me.getContext().TEXTURE0),Me.copyFramebufferToTexture($.frames[W])}function mt(W,y){if(W.pulse<=1e-4)return;const{w:U,h:R,pulse:V,sweep:a,box:n,world:S,eye:d}=$,b=W.from===9&&W.to===10&&W.label==="wheel"?10:{wheel:1,rise:2,chase:3,steam:4,bank:5,mist:6,rush:7,horizon:8,ridge:9}[W.label];V.set(W.mix,W.t,y?oe===W.to?2:1:0,W.pulse),a.set(Math.sign(W.delta)||1,b,W.roll,U/R);const j=1/(Math.max(W.pos[7],.382*U/R)*ot),q=j*(2.35*Math.abs(Math.sin($e))+.925*Math.abs(Math.cos($e)));n.set(W.pos[4],1-W.pos[5],q,j*U/R*(.735+2.32*Math.abs(Math.sin(gt)))),Te(0);const Q=o((W.t-.013)/.974,0,1),Re=2*Math.PI*W.turns*30*Q*Q*(1-Q)*(1-Q)/(.974*K(W.from,W.to));$.matte.draw(Re),Me.render(S,d)}function it(){return ns({spline:N,clearArc:ne,setup:Qe,free:ze,store:Te,warmStudio:Ie,frame:()=>$})}return{duration:K,sample:se,prepare:ae,deck:et,store:Te,expose:mt,free:ze,studio:it,gate:ce,restore:Se,settle:ie,prime:Ae,warmSite:Fe,warmStop:ye,upload:Je,ready:Be}})();function ns({spline:e,clearArc:t,setup:o,free:g,store:A,warmStudio:z,frame:K}){const{clamp:N,lerp:B,smootherstep:ne}=r.MathUtils,ee=Math.PI/180,O=new r.Vector3,xe=new r.Vector3(0,0,.77),se=new r.Vector3,ie=new r.Quaternion,L=new r.Vector3,H=new r.Vector3,be=eo.children.filter(Y=>Y.isMesh&&Y.material.uniforms?.mode&&(Y.material.uniforms?.travel||Y.material.uniforms?.clock));function Z(Y){Y.updateMatrixWorld(!0);const[Ie,Ae,Fe]=Y.position.toArray(),Be=Math.hypot(Ie,Ae,Fe-.77),ae=H.subVectors(xe,Y.position).dot(Y.getWorldDirection(L)),et=Y.position.clone().addScaledVector(L,ae),Te=Y.clone();Te.up.set(0,0,1),Te.lookAt(et),ie.copy(Te.quaternion).invert().multiply(Y.quaternion);const mt=Math.atan2(2*ie.z*ie.w,1-2*ie.z*ie.z),it=Y.projectionMatrix.elements;return{yaw:Math.atan2(Ae,Ie),pose:[Be,Math.asin((Fe-.77)/Be)/ee,.5-.5*it[8],.5+.5*it[9],mt/ee,2/it[0]],q:et,source:Y.clone()}}let ce,Se,$,J,le,E,re,Ue,ze;function Qe(Y,Ie,Ae){Ue&&Je(),o(),z(),le=Y,ce=Z(Le),Se=Z(Ae);const Fe=ce.pose,Be=Se.pose;$=Math.atan2(Math.sin(Se.yaw-ce.yaw),Math.cos(Se.yaw-ce.yaw)),ze=Fe[0]>28;const ae=Math.sign($)||1,et=N(Math.min(Fe[0],Be[0])*.8,5.65,7.59),Te=1-ne(Math.abs($),.29,1.42),mt=ze?7.22:B(et,Math.min(10.1,Fe[0]*.946),Te*.625),it=1+.18*Te,W=.5+.045*Math.sin(ce.yaw+.715*$),y=ze?[[.109,.034,B(Fe[0],mt,.067),B(Fe[1],11.1,.271),B(Fe[2],.503,.16),B(Fe[3],.565,.18),Fe[4]*.79,Fe[5]],[.273,.186,Math.max(18.5,Fe[0]*.429),11.48,.548,.598,-ae*2.03,.979],[.422,.389,14.6,7.42,.489,.565,-ae*4.45,1.033],[.545,.621,8.51,5.47,B(.5,W,.48),.54,-ae*2.63,1.084],[.649,.807,mt,4.48,W,.513,-ae*.886,1.043]]:[[.152,.073,B(Fe[0],mt,.172),B(Fe[1],4.1,.353),B(Fe[2],.488,.246),B(Fe[3],.533,.278),B(Fe[4],-ae*2.5,.363),B(Fe[5],it,.242)],[.339,.312,B(Fe[0],mt,.756),3.33,.475,.549,-ae*2.89*(1-.75*Te),it+.021],[.509,.614,mt,2.91,W,.526,-ae*1.74,it],[.632,.803,B(mt,Be[0],.062),4.32,B(W,Be[2],.095),B(.522,Be[3],.134),-ae*.754,it-.039]],U=y.at(-1);y.push([.803,.954,B(U[2],Be[0],.653),B(U[3],Be[1],.591),B(U[4],Be[2],.539),B(U[5],Be[3],.617),B(U[6],Be[4],.68),B(U[7],Be[5],.651)]);const R=e([[0,0,...Fe],...y,[1,1,...Be]]);J=t(R,ce.yaw,$,ze?5:3,oe,-1),E=ze?4.16:2.84+.62*ne(Math.abs($),.58,2.91),Ue=!0}function rt(Y){const Ie=N(Y/E,0,1),Ae=le?1-Ie:Ie,Fe=J(Ae),Be=ce.yaw+$*Fe[1],ae=Math.exp(Fe[2]),et=Fe[3],Te=ae*Math.cos(et),mt=Fe[6],it=Gt.x,W=Gt.y;if(Ae===0||Ae===1){const q=Ae?Se:ce;Le.copy(q.source),O.copy(q.q)}else{const q=ne(Ae,.586,1);O.copy(ce.q).lerp(xe,ne(Ae,0,.318)).lerp(Se.q,q),Le.position.set(Te*Math.cos(Be),Te*Math.sin(Be),.77+ae*Math.sin(et)),Le.up.set(0,0,1),Le.lookAt(O),Le.rotateZ(mt);const Q=Fe[7]*W/it;Le.fov=2*Math.atan(.5*Q)/ee,Le.near=ce.source.near,Le.far=ce.source.far,Le.setViewOffset(it,W,it*(.5-Fe[4]),W*(.5-Fe[5]),it,W)}Le.updateMatrixWorld(!0);const y=ze?.498:.398,U=ze?.757:.709,R=N((Ae-y)/(U-y),0,1),V=R>0&&R<1,a=ne(Ae,y-.225,y+.055)*(1-ne(Ae,U-.071,U+.149)),n=ze?5:3,S=N(Ae/.869,0,1),d=2*Math.PI*n*ne(S,0,1),b=2*Math.PI*n*30*S*S*(1-S)*(1-S)/(.869*E),j=fo?jo.info().travel/.336:0;return re={door:!0,studio:Ae>y,room:V,u:Ae,roll:mt,pose:Fe,mix:R,energy:a,yaw:Be,aim:O,velocity:b,spin:d+j,d:d*.337,front:Math.cos(Be)>0,pulse:.081*a,light:a*.16},a>1e-4&&o(),re}function at(){fo&&Ho.outdoorPass();for(const Y of be)Y.visible=!1;yo.visible=!1}function me(){yo.visible=Bo.floor,Ia(),lo.reset();const Y=Ma();lo.studio(.69*2**(Y.exposure??0),(Y.density??100)/100),mo.Tail_Lamp&&(mo.Tail_Lamp.emissiveIntensity=Y.rear?.94:.09)}function Ce(){Me.render(eo,Le)}function ye(){if(re.energy<=1e-4)return;const Y=K(),{pulse:Ie,sweep:Ae,box:Fe,w:Be,h:ae,matte:et,eye:Te,world:mt,lanes:it,groundDepth:W}=Y;Ie.set(re.mix,re.u,re.room?2:0,re.energy),Ae.set(Math.sign($)||1,11,re.roll,Be/ae);const y=1/(Math.exp(re.pose[2])*re.pose[7]);Fe.set(re.pose[4],1-re.pose[5],y*2.36,y*Be/ae*.77);const U=Le.matrixWorld.elements,R=Le.projectionMatrix.elements,V=U[2]/R[0],a=U[6]/R[5];W.set(-2*V,-2*a,U[10]+(1-R[8])*V+(1-R[9])*a,Math.max(.01,Le.position.z-.021));for(let n=0;n<2;n++){const S=n?1.34:-1.34;se.set(-1.9,S,.021).project(Le);const d=.5+.5*se.x,b=.5+.5*se.y;se.set(1.9,S,.021).project(Le);const j=.5+.5*se.x-d,q=.5+.5*se.y-b;it[n].set(q,-j,b*j-d*q).multiplyScalar(1/Math.max(.001,Math.hypot(j,q)))}A(0),et.draw(re.velocity),Me.render(mt,Te)}function Je(){Ue&&Le.copy(ce.source),g(),Ue=!1,ce=Se=J=re=null}return{start:Qe,get duration(){return E},sample:rt,render:Ce,stop:Je,outside:at,inside:me,store:A,expose:ye}}const qo=(()=>{const e=Zo.map((J,le)=>new r.Vector4(0,0,0,0).setComponent(le,1)),t=new r.Vector4(0,0,1,0),o=t.clone(),g=new r.Vector3(2,2,0);Object.assign(_,{ventMix:{value:t},ventPair:{value:g},duskRing:{value:null},dayRing:{value:null},duskLens:{value:null},dayLens:{value:null},coldEye:{value:new r.Vector3},coldF:{value:new r.Vector3},coldR:{value:new r.Vector3},coldU:{value:new r.Vector3},coldGate:{value:new r.Vector4},coldBox:{value:new r.Vector4}});const A=Ye[11],[,z,K,N,B,ne,ee]=A.orbit.beforeSunrise,O=Math.cos(z),xe=Math.sin(z),se=Math.sin(K),ie=Math.cos(K),L=Math.atan2(Math.sin(ee)*xe,Math.cos(ee)*ie-Math.sin(ee)*O*se),H=_.coldF.value.set(-ie*O,-ie*xe,-se);_.coldEye.value.copy(H).multiplyScalar(-N).setZ(.77+se*N);const be=_.coldR.value.set(-xe,O,0).applyAxisAngle(H,-L);_.coldU.value.crossVectors(be,H),_.coldGate.value.set(B,ne,A.orbit.gate,N),_.coldBox.value.fromArray(A.coldBox);let Z=null,ce=990;function Se(J,le,E){const re=Zo.indexOf(J);if(re<0)return;o.copy(t);const Ue=Math.max(o.x,o.y,o.z,o.w),ze=o.toArray().indexOf(Ue);if(g.set(le?re:ze,re,0),le&&t.copy(e[re]),Z=null,ce=990,oe!==11||!E||!At.untouched||Ze||we||Wt)return;const Qe=en(J)?z:A.anchor;Math.abs(Qe-$e)<1e-5||(le?At.walk(Qe):(Z=[$e,Qe],ce=990+2060*Math.min(1,Math.abs($e-Qe)/Math.abs(A.anchor-z))))}function $(J){const le=J*J*(3-2*J);t.copy(o).lerp(e[g.y],le),g.z=g.x===g.y?0:le,Z&&(oe!==11||!At.untouched||we||Ze?Z=null:At.walk(r.MathUtils.lerp(Z[0],Z[1],r.MathUtils.smootherstep(J,0,1)))),J===1&&(Z=null,g.x=g.y,g.z=0)}return{select:Se,sample:$,cancelMove(){Z=null},get duration(){return ce}}})(),ss=(()=>{let e;function t(){let o=11659465;const g=()=>((o=Math.imul(o,1664525)+1013904223|0)>>>0)/4294967296,A=128,z=A*A,K=new Uint8Array(4*z),N=H=>H*H*(3-2*H);for(let H=0;H<4;H++){const be=new Float32Array(z);let Z=0;for(let ce=H>1?3:6,Se=1;ce<=96;ce*=2,Se*=.58){const $=Float32Array.from({length:ce*ce},g);Z+=Se;for(let J=0;J<A;J++){const le=J*ce/A,E=le|0,re=(E+1)%ce,Ue=N(le-E);for(let ze=0;ze<A;ze++){const Qe=ze*ce/A,rt=Qe|0,at=(rt+1)%ce,me=N(Qe-rt),Ce=$[E*ce+rt],ye=$[re*ce+rt];be[ze+J*A]+=Se*((1-Ue)*(Ce+me*($[E*ce+at]-Ce))+Ue*(ye+me*($[re*ce+at]-ye)))}}}for(let ce=0;ce<z;ce++)K[4*ce+H]=Math.round(255*jt(.5+1.42*(be[ce]/Z-.5),0,1))}const B=new r.DataTexture(K,A,A,r.RGBAFormat);B.wrapS=B.wrapT=r.RepeatWrapping,B.generateMipmaps=!0,B.minFilter=r.LinearMipmapLinearFilter,B.magFilter=r.LinearFilter,B.needsUpdate=!0;const ne=new r.InstancedBufferGeometry;ne.setIndex([0,1,2,0,2,3]),ne.setAttribute("position",new r.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));const ee=[],O=[],xe=[];function se(H,be,Z,ce,Se,$,J,le,E,re){const[,Ue,ze,Qe,rt]=H?Ye[11].orbit.beforeSunrise:Ye[11].orbit.hero,at=Math.cos(Ue),me=Math.sin(Ue),Ce=(be-rt)*Z*Ye[11].orbit.gate,ye=at*(Qe-Z)-me*Ce,Je=me*(Qe-Z)+at*Ce;for(let Y=0;Y<E;Y++){const Ie=J*(.86+.32*g()),Ae=$*(.8+.36*g()),Fe=$*(g()-.5)*.58;ee.push(ye-Fe*me,Je+Fe*at,ce*(.93+.16*g()),H),O.push(-me*Se,at*Se,Ae,re),xe.push((Y+g()*.54)/E,1/Ie,g()*35,le*(.8+g()*.43))}}se(0,.255,46,15.9,13.78,4.39,14,.27,12,.83),se(0,.348,51,14.2,13.67,5.06,16,.21,9,.51),se(0,.492,47,10.4,9.27,4.86,14,.18,9,.61),se(0,.163,36,3.25,5.26,1.84,9,.22,6,.86),se(0,.826,7.13,1.87,.93,.62,5.84,.25,8,.29),se(0,.916,7.71,2.2,1.44,.57,6.61,.21,6,.38),se(1,.345,14.39,3.44,-.63,.84,8.11,.265,9,.81),se(1,.298,15.74,1.15,-1.79,.78,7.71,.19,6,.42),se(1,.182,15.11,1.53,-1.58,.85,7.09,.18,6,.47);for(const[H,be]of[["origin4",ee],["trail",O],["timing",xe]])ne.setAttribute(H,new r.InstancedBufferAttribute(new Float32Array(be),4));ne.instanceCount=ee.length/4;const ie=new r.ShaderMaterial({transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{curl:{value:B},sunGain:_.sunGain,seconds:_.seconds,mixLight:_.ventMix,mirrorLand:_.mirrorLand,bake:_.bake,fade:{value:0}},vertexShader:`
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
       }`,fragmentShader:`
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
       }`}),L=new r.Mesh(ne,ie);return L.name="Hverir · fumaroles",L.frustumCulled=!1,L.renderOrder=8,ut.env.add(L),L}return o=>{if(!o||_e||pt.matches){e&&(e.visible=!1);return}e??=t(),e.material.uniforms.fade.value=o,e.visible=!0}})(),pn={world:new r.Matrix4,projection:new r.Matrix4,target:null};function rs(e){const t=pn;if(oe||we||Wt||Ao||Ze||e!==bo)return t.target=null,!0;const o=_.sunGain.value,g=_.seconds.value;return t.target===e&&t.width===e.width&&t.height===e.height&&t.phase===wo&&t.look===No&&t.light===so&&t.pose===Xo.userData.poseRevision&&t.world.equals(Le.matrixWorld)&&t.projection.equals(Le.projectionMatrix)&&Math.abs(t.gain-o)<.0025&&g>=t.time&&g-t.time<(Uo.w>.001?.15:.48)?!1:(t.target=e,t.width=e.width,t.height=e.height,t.phase=wo,t.look=No,t.light=so,t.gain=o,t.time=g,t.pose=Xo.userData.poseRevision,t.world.copy(Le.matrixWorld),t.projection.copy(Le.projectionMatrix),!0)}function ko(){pn.target=null,Ht=!0,Qt()}function _a(e,t=!1){Sa=e==="auto",Qo=e==="itinerary";const o=Qo?Zo[Ye[oe].light]:Sa?An():e;!Zo.includes(o)||!t&&wo===o||(oe===11&&qo.select(o,t||pt.matches,wo!==o),wo=o,Ka=so,Ao=t||pt.matches?0:performance.now(),Ao||(so=Zo.indexOf(o)),Ht=!0,Qt())}function is(e){![0,1,2].includes(e)||No===e||(No=e,Ht=!0,st&&Qt())}function mn(){if(!Ko){const e=new r.ImageLoader,t=window.__pharosLakeImages;delete window.__pharosLakeImages,Ko=Promise.all(ws.map(async o=>{const g=t?.get(new URL(o,document.baseURI).href);if(g?.decode)try{return await g.decode(),g}catch{}return e.loadAsync(o)})),Ko.catch(()=>{})}if(!ut){const e=_.glacier.value=new r.Texture,t=_.basalt.value=new r.Texture;e.flipY=!1,e.wrapS=r.MirroredRepeatWrapping,t.wrapS=t.wrapT=r.RepeatWrapping,ja(0,null,null),ut=Ls({terrain:Za,renderer:Me,scene:eo,model:Xo,lighting:lo,cam:Le,lights:za,u:_}),tn(0,null,null)}return ut}async function vn(){mn();const e=Ko;try{const t=await e;[_.glacier.value,_.basalt.value].forEach((o,g)=>{o.image!==t[g]&&(o.image=t[g],o.needsUpdate=!0)})}catch(t){throw Ko===e&&(Ko=null),t}}function gn(){const e=co.clientWidth,t=co.clientHeight;if(!e||!t)return;const o=Math.min(devicePixelRatio,1.6,Math.sqrt((_e?75e4:18e5)/(e*t)));Me.getPixelRatio()!==o&&Me.setPixelRatio(o),Me.setSize(e,t,!1),Me.getDrawingBufferSize(Gt),Cn(bo,Gt,_e),Ht=!0,Qt()}function La(){const e=co.clientWidth,t=co.clientHeight;if(!e||!t)return;const o=At.composeFilm(e,t),g=ot*Math.cos(gt);Le.position.set(g*Math.cos($e),g*Math.sin($e),.77+ot*Math.sin(gt)),Le.up.set(0,0,1),Le.lookAt(Ra()),o&&Le.rotateZ(o),Le.updateMatrixWorld()}const bn=new ResizeObserver(()=>{st&&ut&&gn()});document.addEventListener("visibilitychange",()=>{st&&!document.hidden&&(Fo=performance.now(),Ht=!0,Qt())}),pt.addEventListener("change",()=>{st&&(Ht=!0,Qt())});function Ia(){eo.environment=Bo.env,za.forEach((e,t)=>{const[o,g,A]=Bo.lights[t];e.position.copy(o),e.color.copy(g),e.intensity=A})}function xn(){if(!Ze)return;const e=Ze.resolve;Ze=null,Mo.stop(),ut.env.visible=!0,yo.visible=!1,Ht=!0,e()}let fo=!1,ya=Math.max(0,["M1","M2","M3"].indexOf(new URLSearchParams(location.search).get("cut")));function Ln(){fo=!1,jo.suspend(),Ho.set("",{}),Ho.settle(),Ho.tick(performance.now()),na.movie(0,0),yo.visible=!1}function cs(e,t,o){if(oe||!st||Ze||Wt||pt.matches||Yt.size)return!1;const g=$e-(Math.PI/2-e.yaw);let A=Math.atan2(Math.sin(g),Math.cos(g));const z=-e.rate;Math.abs(A)>2.25&&Math.abs(z)>.65&&z*A<0&&(A-=Math.sign(A)*2*Math.PI);const K=jt(.63+.115*Math.abs(A),.7,1.09),N=Math.sign(A)*jt(Math.sign(A)*z*K,0,2.6*Math.abs(A));return Wt={goalYaw:$e,sweep:A,carry:N,duration:K,pitch:e.pitch,zoom:e.zoom,elapsed:0,draw:t,done:o},Et=0,Fo=performance.now(),Ht=!0,Qt(),!0}function la(){if(!Wt)return;const{done:e}=Wt;Wt=null,e(),Ht=!0,Qt()}function ls(e){const t=Wt,o=Math.min(e,72)*.001;t.elapsed+=o;const g=pt.matches?1:Math.min(1,t.elapsed/t.duration),A=1-g,z=r.MathUtils.smootherstep(g,0,.34);$e=t.goalYaw-(t.sweep*(1+3*g)-t.carry*g)*A*A*A;const K=.84-.3*r.MathUtils.smoothstep(Math.abs(t.pitch-aa),.15,1);gt=aa+(t.pitch-aa)*(1-r.MathUtils.smootherstep(g,0,K));const N=jt(1.58+1.6*(t.zoom-1),.65,2.25);ot=_o-N*(1-r.MathUtils.smootherstep(g,.1,1)),La();const B=Le.projectionMatrix.elements,ne=r.MathUtils.smootherstep(g,.34,.6);return t.draw({dt:o,angle:Math.PI/2-$e,pitch:gt,match:z,radius:ot,scale:B[5]/(2*ot),cx:(1-B[8])*.5,cy:(1+B[9])*.5,blend:ne}),g===1&&la(),ne>0}function fs(e,t,o){return!st||!ut||pt.matches||Ze||we||to?Promise.resolve():(la(),clearTimeout($o),Et=0,Yt.clear(),Ao=0,e&&(so=Zo.indexOf(wo),La()),At.pause(),Mo??=Tt?Tt.studio():ys({T:r,renderer:Me,scene:eo,cam:Le}),Mo.start(e,No,t,ya),Fo=performance.now(),new Promise(g=>{Ze={resolve:g,t:0,open:o,out:e,duration:Mo.duration||2.2},Na(Fo)}))}let Wa=!1;async function ds(){const e=Me.getContext(),t=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);if(t){Wa=!0;try{e.flush();const o=performance.now();for(;st&&!document.hidden&&performance.now()-o<3500&&(await new Promise(g=>setTimeout(g,16)),e.clientWaitSync(t,0,0)===e.TIMEOUT_EXPIRED););}finally{Wa=!1,e.deleteSync(t),st&&Qt()}}}function Na(e){if(Wa||(clearTimeout($o),!ut||!st||document.hidden))return;const t=Math.min(90,Math.max(0,e-Fo));if(Fo=e,pt.matches||(Eo+=t*.001),At.advance(t),Yt.size===0&&Et&&(At.coast(t),Ht=!0),we&&En(t),Zt.advance(Eo),!we&&!Ht&&!Ao&&!Ze&&!Wt&&pt.matches)return;if(Ht=!1,Ao){const ne=jt((e-Ao)/(oe===11?qo.duration:990),0,1);oe===11&&qo.sample(ne),so=r.MathUtils.lerp(Ka,Zo.indexOf(wo),ne*ne*(3-2*ne)),ne>=1&&(Ao=0)}if(Wt){if(!ls(t)){Qt();return}}else Ze?(Ze.t+=t*.001,Ze.t>Ze.duration-1e-6&&(Ze.t=Ze.duration)):La();const o=Ze?Mo.sample(Ze.t):null,g=we?.story&&Tt.prepare(we.story),A=o?.door?o.energy:we?.story?.pulse,z=A>1e-4,K=z?Tt.gate(A):bo;try{for(let ne=g||o?.room?0:1;ne<=1;ne++){const ee=!!o?.studio&&!!ne;if(g&&Tt.deck(ne),o?.room&&(ne?Mo.inside():Mo.outside()),un(ee,o),ut.env.visible=!ee,ut.hide(),(o||!we)&&(_.distanceM.value=o?.d||0),ee)fo||(fo=!0,yo.visible=Bo.floor,Ia(),lo.reset(),na.release(),jo.resume(),Ze.open()),na.tick(e),na.dock(Xa()),Ho.tick(e),jo.tick(e,null,e),ua.update(Le,e,{factor:Ho.lightGain()}),lo.sweep((Ma().az||0)*Math.PI/180+(o.light||0));else{fo&&!o?.room&&Ln(),Zt.pose(),ta.shelter(),ut.illuminate(No,so,(we?.manual?we.airAtStart:Eo)-Ba,o),_.grassWind.value=fn(oe,_.seconds.value),Zt.shadow(),Jo?.animate(bt?.visible?bt.geometry:null,_.seconds.value,_.grassWind.value,pt.matches,Le.position),rn.update(!1,1-r.MathUtils.smoothstep(A||0,.32,.78)),lo.sweep(0);const O=r.MathUtils.smootherstep(Uo.z/.64+Uo.w,.025,.97);Qn(O),ua.update(Le,e,{mode:O>1e-5?2:1,roadLamp:O,turn:0,tail:!0,fx:!0,gain:.62+.24*Uo.w+(_.port.value.x===8?.09:0),fog:!1,factor:1}),!oe&&mo.Tail_Lamp&&(mo.Tail_Lamp.emissiveIntensity+=O*(2.27+2.18*Uo.w))}if(ne&&Oo.update(ee),o?.door)for(const O of Ua)O.rotation.y=o.spin;if(oe&&!ee&&mo.Tail_Lamp){const O=r.MathUtils.smoothstep(-Math.cos($e),-.04,.72);mo.Tail_Lamp.emissiveIntensity=(2.6+3.5*O+2*Uo.w)*(1-(o?.studio?1:0))}if(o?.pulse&&mo.Tail_Lamp&&!o.front&&(mo.Tail_Lamp.emissiveIntensity*=1+o.pulse*16),!ee){const O=mo.Tail_Lamp?.emissiveIntensity||0,xe=mo.Cover?.userData.guide?.value;if(_.roadLights.value.set(Math.min(1,(mo.Head_Lamp?.emissiveIntensity||0)/2.76),r.MathUtils.smoothstep(O,.03,.98)*(.7+.3*r.MathUtils.smoothstep(O,.98,7.8)),Math.max(0,xe?.x??(mo.Day_Running?.emissiveIntensity||0)/1.65),Xa()),rs(K)){Co.copy(Le),Co.position.z=-Le.position.z-.016,Co.up.setFromMatrixColumn(Le.matrixWorld,1),Co.up.z*=-1;const se=o?.aim||Ra();se?Co.lookAt(se.x,se.y,-.016-se.z):Co.lookAt(0,0,-.786),Co.view.offsetX=-Le.view.offsetX,Co.updateProjectionMatrix(),ut.plane.visible=ut.vista.visible=!1,_.mirrorLand.value=1;for(const L of ka)L.visible=!1;ta.pavement(K),Me.setRenderTarget(K);const ie=oe!==0&&oe!==11&&_.terrain.value.z<.16;try{ua.mirrorPass(!0),oe&&Io?.(!0,!ie),Me.render(eo,Co)}finally{Me.setRenderTarget(null),_.mirrorLand.value=0,oe&&Io?.(!1),ua.mirrorPass(!1),ut.plane.visible=ut.vista.visible=!0,ka.forEach((L,H)=>L.visible=Bo.shadows[H])}}ut.air(),ta.air()}ee?jo.render(Me,Le,Dn(),null,e,e,()=>Mo.render()):Ze?Mo.render():Me.render(eo,Le),ta.finish(),ne||Tt.store()}}finally{z&&Tt.restore()}o?.door?Mo.expose():we?.story?Tt.expose(we.story,g):Zn(),Ha++,Ze&&(Ze.t>=Ze.duration||pt.matches)&&xn();const N=bt?.visible&&!fo&&!we&&!pt.matches&&!_e&&bt.geometry.userData.pasture?.states[0];N&&(N.pace>.01||N.pre>.03||N.settle>.03)||At.running||we&&(!we.manual||we.snapping&&!to)||Wt||Ao||Ze||!Yt.size&&Et?Qt():pt.matches||($o=setTimeout(Qt,Zt.delay(e)))}function Ea(){we||(la(),ea(),Ht=!0,Qt())}let Oa=0;async function us(e,t=!1){const o=++Oa;if(await vn(),!(o!==Oa||st)){window.pharosPreview?.advance(97,"正在绘制冰湖…"),Bo={lights:za.map(g=>[g.position.clone(),g.color.clone(),g.intensity]),shadows:ka.map(g=>g.visible),env:eo.environment,pixelRatio:Me.getPixelRatio(),floor:yo.visible},st=!0;try{_a(e,!0),fo=t,t||Ln(),Fo=performance.now(),t||lo.sweep(0),eo.add(ut.env),bo=vs(Me,_e),_.mirrorMap.value=bo.texture,bn.observe(co),gn(),t||(Na(performance.now()),window.pharosPreview&&!document.hidden&&await ds(),Bn())}catch(g){throw yn(),g}}}function yn(e=!1){Oa++,Qt(),st&&(At.pause(),_n(),la(),xn(),un(!0),ta.release(),Jo?.clear(),rn.clear(),Oo.update(!0),clearTimeout($o),ut.hide(),st=!1,Yt.clear(),Et=0,bn.disconnect(),eo.remove(ut.env),Ia(),yo.visible=Bo.floor,lo.reset(),na.release(),fo||jo.resume(),Vn(Ma()),fo=!1,_.mirrorMap.value=null,bo.dispose(),Me.setPixelRatio(Bo.pixelRatio),Tn(e))}const wn=()=>{const[e,t]=Yt.values();return Math.max(5,Math.hypot(e.x-t.x,e.y-t.y))};function Mn(e){At.zoom(e),Ht=!0,Qt()}function Ga(){Wt&&(la(),oe||(gt=jt(gt,.014,.36)),La())}Wo.addEventListener("pointerdown",e=>{!st||Ze||we||(At.pause(),Ga(),e.stopPropagation(),Wo.setPointerCapture(e.pointerId),At.begin(e),Yt.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp}),Et=0)}),Wo.addEventListener("pointermove",e=>{const t=Yt.get(e.pointerId);if(!t)return;e.stopPropagation();const o=Yt.size>1?wn():0,g=e.clientX-t.x,A=e.clientY-t.y,z=e.timeStamp-t.t;if(Object.assign(t,{x:e.clientX,y:e.clientY,t:e.timeStamp}),o){Mn(ot*o/wn());for(const N of Yt.values())N.v=N.run=N.length=0;Et=0;return}const K=-g*4.1/Math.min(1500,Math.max(co.clientWidth,540));At.pan(K,A),Et=At.flick(t,K,z,g),Ht=!0,Qt()});for(const e of["pointerup","pointercancel","lostpointercapture"])Wo.addEventListener(e,t=>{const o=Yt.get(t.pointerId);o&&(Et*=1-r.MathUtils.smootherstep(t.timeStamp-o.t,16,80),(t.type!=="pointerup"||t.timeStamp-o.t>80||matchMedia("(prefers-reduced-motion:reduce)").matches)&&(Et=0),Yt.delete(t.pointerId),t.stopPropagation(),Qt())});return Wo.addEventListener("wheel",e=>{!st||Ze||we||(At.pause(),Ga(),Et=0,e.preventDefault(),e.stopPropagation(),Mn(ot*Math.exp(jt(e.deltaY,-180,180)*.00165)))},{passive:!1}),Wo.addEventListener("dblclick",()=>{st&&Ea()}),{stops:Ye,get stop(){return oe},visit:In,scrub:Wn,warmTrip:Tt?.prime,warmStop:Tt?.warmStop,orbitAt:At.seek,enter:us,leave:yn,home:Ea,tick:Na,arrive:cs,invalidate:ko,look:is,travel:fs,controlCamera:Pn,prime:mn,prepare:vn,phase:_a,get active(){return st},get inControls(){return fo},get edit(){return ya},cut:hn,info:()=>({orbit:At.info(),stop:oe,travelPending:to,position:we?.position??oe,acoustics:Oo.info(),action:xa,progress:we?.t??null,yaw:$e,pitch:gt,radius:ot,phase:wo,auto:Sa,look:No,frames:Ha,buffer:Gt.toArray(),active:st,paint:"#"+Fn.color.getHexString(),fov:Le.fov,offsetY:Le.view?Le.view.offsetY/Le.view.fullHeight:0,projection:Le.projectionMatrix.toArray(),arrival:Wt?Wt.elapsed/Wt.duration:null})}}
