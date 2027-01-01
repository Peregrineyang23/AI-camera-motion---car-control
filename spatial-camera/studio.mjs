import * as T from './vendor.mjs?v=r13a';
import {settingsClient} from './preferences.mjs?v=paint1';
import {vehicleAssets} from './assets.mjs?v=stream2';

function remap(dest,source,spans){
  const src=new DataView(source.buffer,source.byteOffset,source.byteLength);
  const dst=new DataView(dest.buffer,dest.byteOffset,dest.byteLength);
  for(const [from,to,n,offset] of spans){
    if(Array.isArray(offset)){
      for(let i=0;i<n;i+=4){
        const residue=dst.getUint32(to+i,true);
        dst.setFloat32(to+i,src.getFloat32(from+i,true)-offset[(i/4)%3],true);
        dst.setUint32(to+i,dst.getUint32(to+i,true)^residue,true);
      }
    }else if(offset){
      for(let i=0;i<n;i+=2)dst.setUint16(to+i,dst.getUint16(to+i,true)^(src.getUint16(from+i,true)-offset),true);
    }else{
      for(let i=0;i<n;i++)dest[to+i]^=source[from+i];
    }
  }
}
async function expandedModel(){
  const [vehicle,r]=await Promise.all([vehicleAssets(),fetch('./studio-doors.bin?v=studio1')]);
  if(!r.ok)throw Error('Could not load door shading');
  const packed=new Uint8Array(await r.arrayBuffer());
  const raw=T.gunzipSync(packed);
  if(raw.length!==19625930)throw Error('Invalid door shading');
  const src=new Uint8Array(vehicle.model);
  remap(raw,src,[[9401716,9382012,147996],[10048120,9706408,147996],[9635080,9530008,69480],[10281484,9854404,69480],[9795940,9599488,106920],[10442344,9923884,106920],[10691164,10030804,139830,4795],[10913128,10170634,67210,11909],[11069018,10237844,101858,19524],[9704560,13826880,91380,[1.0980000495910645,0,0.8579999804496765]],[10350964,13918260,91380],[10980328,14009640,88680,30032],[9385528,14183000,16188,[-1.6679999828338623,0,1.121000051498413]],[10031932,14239760,16188],[9549712,14199188,40572,[-1.6679999828338623,0,1.121000051498413]],[10196116,14255948,40572],[10676344,14296520,14828,3446],[10830998,14311348,2,15779],[10831004,14311350,39224,15779],[9590284,14778168,44796,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[10236688,14822964,44796],[10870228,14867760,42900,20509],[9902860,15096532,46428,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[10549264,15142960,46428],[11170876,15189388,44274,46557],[9949288,15412572,41292,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[10595692,15453864,41292],[11215150,15495156,39348,50426],[9344176,15672316,41352,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[9990580,15713668,41352],[10636984,15755020,39360,0],[11262384,10376372,2724],[11294592,10379096,2724],[11325624,10381820,1578,657],[11271864,14910660,7884,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[11304072,14918544,7884],[11333184,14926428,6750,1447],[11254500,15233664,7884,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[11286708,15241548,7884],[11318916,15249432,6708,0],[11265108,15534504,6756,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[11297316,15541260,6756],[11327202,15548016,5982,884],[11279748,15794380,6960,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[11311956,15801340,6960],[11339934,15808300,6048,2104],[11345984,10339704,12672],[11358656,10352376,12672],[11371328,10365048,11322,0],[11382652,10383400,18456],[11401108,10401856,18456],[11419564,10420312,16182,0],[11435748,10436496,12108],[11447856,10448604,12108],[11459964,10460712,10134,0],[11471504,10470848,10272],[11484548,10481120,10272],[11497520,10491392,8022,117],[11470976,14933180,528,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[11484020,14933708,528],[11497016,14934236,504,73],[11481776,15256140,492,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[11494820,15256632,492],[11505542,15257124,468,973],[11482268,15554000,876,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[11495312,15554876,876],[11506010,15555752,828,1014],[11470100,15814348,876,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[11483144,15815224,876],[11496188,15816100,828,0],[11530972,10499416,12816],[11701540,10614604,12816],[11546848,10512232,32736],[11717416,10627420,32736],[11599084,10544968,4896],[11769652,10660156,4896],[11608384,10549864,7488],[11778952,10665052,7488],[11620156,10557352,57252],[11790724,10672540,57252],[11868052,10729792,9372,2011],[11879608,10739164,28582,2266],[11924556,10767746,2,3891],[11924560,10767748,2,3891],[11924568,10767750,4264,3891],[11931810,10772014,2,4258],[11931818,10772016,2,4258],[11931816,10772018,2,4258],[11931798,10772020,2,4258],[11931828,10772022,5794,4258],[11940580,10777816,43578,4615],[11543788,14098320,3060,[1.0980000495910645,0,0.8579999804496765]],[11714356,14101380,3060],[11877418,14104440,2184,3079],[11515012,14350576,4788,[-1.6679999828338623,0,1.121000051498413]],[11685580,14364052,4788],[11603980,14355364,4404,[-1.6679999828338623,0,1.121000051498413]],[11774548,14368840,4404],[11615872,14359768,4284,[-1.6679999828338623,0,1.121000051498413]],[11786440,14373244,4284],[11854618,14377528,3738,681],[11928812,14381266,2,7696],[11928816,14381268,2988,7696],[11937618,14384256,2,8320],[11937626,14384258,2948,8320],[11519800,14934740,11172,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[11690368,14945912,11172],[11858350,14957084,9702,1080],[11579584,15257592,11292,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[11750152,15268884,11292],[11908180,15280176,9720,6062],[11590876,15556580,8208,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[11761444,15564788,8208],[11917900,15572996,6654,7003],[11506840,15816928,8172,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[11677408,15825100,8172],[11847976,15833272,6642,0],[11984160,14966788,1932,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[11988024,14968720,1932],[11991888,14970652,1320,0],[11986092,15289896,1932,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[11989956,15291828,1932],[11993208,15293760,1320,161],[11994528,10821396,23580],[12018108,10844976,23580],[12041688,10868556,22074,0],[12063764,14387208,21984,[-1.6679999828338623,0,1.121000051498413]],[12085748,14409192,21984],[12107732,14431176,20268,0],[12128000,10890632,57252],[12185252,10947884,57252],[12242504,11005136,39606,0],[12282112,14451444,22812,[-1.6679999828338623,0,1.121000051498413]],[12304924,14474256,22812],[12327736,14497068,12654,0],[12340392,14106624,25740,[1.0980000495910645,0,0.8579999804496765]],[12366132,14132364,25740],[12391872,14158104,24894,0],[12416768,11044744,31668],[12448436,11076412,31668],[12480104,11108080,23898,0],[12504004,11131980,17280],[12521284,11149260,17280],[12538564,11166540,14034,0],[12552600,14509724,1344,[-1.6679999828338623,0,1.121000051498413]],[12553944,14511068,1344],[12555288,14512412,1122,0],[12556412,14513536,1308,[-1.6679999828338623,0,1.121000051498413]],[12557720,14514844,1308],[12559028,14516152,1116,0],[12560144,11180576,1200],[12561344,11181776,1200],[12562544,11182976,792,0],[12563336,11183768,1200],[12564536,11184968,1200],[12565736,11186168,792,0],[12590312,11186960,6168],[12620264,11193128,6168],[12648938,11199296,4956,1982],[12566528,14517268,23784,[-1.6679999828338623,0,1.121000051498413]],[12596480,14541052,23784],[12626432,14564836,22506,0],[12653896,11204252,7320],[12661216,11211572,7320],[12668536,11218892,6612,0],[12675148,11225504,8472],[12683620,11233976,8472],[12692092,11242448,6408,0],[12698500,11248856,7272],[12705772,11256128,7272],[12713044,11263400,5496,0],[12718540,11268896,6168],[12724708,11275064,6168],[12730876,11281232,4332,0],[12735208,11285564,6264],[12741472,11291828,6264],[12747736,11298092,4872,0],[12752608,11302964,5484],[12764128,11310296,5484],[12775648,11317628,3656],[12760564,11308448,1848],[12772084,11315780,1848],[12780952,11321284,1232],[12783328,11322516,4554,0],[12789698,11327070,2,206],[12789702,11327072,1546,206],[12758092,14587344,2472,[-1.6679999828338623,0,1.121000051498413]],[12769612,14591532,2472],[12779304,14595720,1648],[12762412,14589816,1716,[-1.6679999828338623,0,1.121000051498413]],[12773932,14594004,1716],[12782184,14597368,1144],[12787876,14598512,1824,457],[12791254,14600336,1314,611],[12792568,11328620,2520],[12795088,11331140,2520],[12797608,11333660,2052,0],[12799660,11335712,10128],[12861424,11352944,10128],[12838576,11345840,7104],[12900340,11363072,7104],[12923188,11370176,10056,0],[12961984,11380232,7080,2399],[12809788,14601652,28788,[-1.6679999828338623,0,1.121000051498413]],[12871552,14646184,28788],[12845680,14630440,15744,[-1.6679999828338623,0,1.121000051498413]],[12907444,14674972,15744],[12933244,14690716,28740,844],[12969064,14719456,15540,1436],[12984604,11387312,12648],[12997252,11399960,12648],[13009900,11412608,11640,0],[13021540,11424248,11304],[13032844,11435552,11304],[13044148,11446856,9468,0],[13053616,14734996,14808,[-1.6679999828338623,0,1.121000051498413]],[13068424,14749804,14808],[13083232,14764612,13554,0],[13096788,11456324,14988],[13376760,11682380,14988],[13656732,11908436,9992],[13843380,12059140,19984],[13133808,11471312,30144],[13413780,11697368,30144],[13681412,11918428,20096],[13892740,12079124,40192],[13166328,11501456,49932],[13446300,11727512,49932],[13703092,11938524,33288],[13936100,12119316,66576],[13218384,11551388,17868],[13498356,11777444,17868],[13737796,11971812,11912],[14005508,12185892,23824],[13258740,11569256,51492],[13538712,11795312,51492],[13764700,11983724,34328],[14059316,12209716,68656],[13312632,11620748,61632],[13592604,11846804,61632],[13800628,12018052,41088],[14131172,12278372,82176],[14216676,12360548,6654,0],[14231484,12367202,14328,1836],[14246496,12381530,20970,2034],[14268144,12402500,6828,2211],[14283138,12409328,19980,4085],[14303736,12429308,24276,4285],[13121028,14971972,12780,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[13401000,14987128,12780],[13672892,15002284,8520],[13875700,15012388,17040],[13163952,14984752,2376,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[13443924,14999908,2376],[13701508,15010804,1584],[13932932,15029428,3168],[14226726,15032596,4758,2020],[14245812,15037354,684,4532],[13216260,15295080,2124,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[13496232,15310200,2124],[13736380,15325320,1416],[14002676,15335400,2832],[13236252,15297204,12996,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[13516224,15312324,12996],[13749708,15326736,8664],[14029332,15338232,17328],[14267466,15355560,678,9956],[14274972,15356238,4770,11445],[13249248,15579652,9492,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[13529220,15591544,9492],[13758372,15603436,6328],[14046660,15611364,12656],[13310232,15589144,2400,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[13590204,15601036,2400],[13799028,15609764,1600],[14127972,15624020,3200],[14279742,15627220,3396,12705],[14303118,15630616,618,16996],[13111776,15839916,9252,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[13391748,15851664,9252],[13666724,15863412,6168],[13863364,15871244,12336],[13374264,15849168,2496,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[13654236,15860916,2496],[13841716,15869580,1664],[14213348,15883580,3328],[14223330,15886908,3396,1249],[14328012,15890304,612,22352],[14328624,12453584,3516],[14551956,12663800,3516],[14775288,12874016,2344],[14924176,13014160,4688],[14338524,12457100,162348],[14561856,12667316,162348],[14781888,12876360,108232],[14937376,13018848,216464],[14507604,12619448,44352],[14730936,12829664,44352],[14894608,12984592,29568],[15162816,13235312,59136],[15221952,13294448,1440,0],[15226752,13295888,78696,532],[15308814,13374584,17016,1093],[14335536,15038040,2988,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[14558868,15041028,2988],[14779896,15044016,1992],[14933392,15046008,3984],[15225192,15049992,1560,576],[14500872,15361008,3048,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[14724204,15364056,3048],[14890120,15367104,2032],[15153840,15369136,4064],[15305448,15373200,1560,14354],[14503920,15631236,3684,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[14727252,15634920,3684],[14892152,15638604,2456],[15157904,15641060,4912],[15307008,15645972,1806,14608],[14332140,15890916,3396,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[14555472,15894312,3396],[14777632,15897708,2264],[14928864,15899972,4528],[15223392,15904500,1800,293],[15341552,13391600,5580],[15388532,13412780,5580],[15430272,13433960,3720],[15461592,13448080,3720],[15503392,13462200,7440],[15351092,13397180,15600],[15398072,13418360,15600],[15436632,13437680,10400],[15467952,13451800,10400],[15516112,13469640,20800],[15551498,13490440,2142,1310],[15555368,13492582,6318,1640],[15325832,15051552,6564,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[15372812,15060420,6564],[15419792,15069288,4376],[15451112,15075200,4376],[15482432,15081112,8752],[15366692,15058116,2304,[0.8420000076293945,0.8059999942779541,0.6880000233650208]],[15413672,15066984,2304],[15447032,15073664,1536],[15478352,15079576,1536],[15536912,15089864,3072],[15545072,15092936,2580,0],[15561686,15095516,1014,2858],[15333284,15374760,5028,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[15380264,15382164,5028],[15424760,15389568,3352],[15456080,15394504,3352],[15492368,15399440,6704],[15339176,15379788,2376,[0.8420000076293945,-0.8059999942779541,0.6880000233650208]],[15386156,15387192,2376],[15428688,15392920,1584],[15460008,15397856,1584],[15500224,15406144,3168],[15547946,15409312,2250,621],[15550490,15411562,1008,693],[15338312,15647780,864,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[15385292,15652604,864],[15428112,15657428,576],[15459432,15660644,576],[15499072,15663860,1152],[15347132,15648644,3960,[-0.27900001406669617,0.8059999942779541,0.6899999976158142]],[15394112,15653468,3960],[15433992,15658004,2640],[15465312,15661220,2640],[15510832,15665012,5280],[15550196,15670292,294,1040],[15553640,15670586,1728,1703],[15332396,15906300,888,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[15379376,15911004,888],[15424168,15915708,592],[15455488,15918844,592],[15491184,15921980,1184],[15368996,15907188,3816,[-0.27900001406669617,-0.8059999942779541,0.6899999976158142]],[15415976,15911892,3816],[15448568,15916300,2544],[15479888,15919436,2544],[15539984,15923164,5088],[15547652,15928252,294,547],[15562700,15928546,1722,3523],[15564424,13498900,74544],[15638968,13573444,74544],[15713512,13647988,49696],[15763208,13697684,99392],[15862600,13797076,29802,0],[52688,87424,2356797],[2409488,2444224,1396291],[3805780,3840516,1472656],[5278436,5313172,1648588],[6927024,6961760,1286470],[8213496,8248232,688391],[8901888,8936624,442285],[15892404,15930268,23940],[16546472,15954208,23940],[16570412,15978148,31920],[16917388,16010068,15960],[16933348,16026028,22464],[16010628,16048492,43944],[16684700,16092436,43944],[16728644,16136380,37224],[16135740,16173604,1860],[16137600,16175464,1860],[16139460,16177324,1530],[16140992,16178856,10812],[16781932,16189668,10812],[16792744,16200480,8400],[16171016,16208880,8448],[16809592,16217328,8448],[16818040,16225776,7392],[16195304,16233168,4440],[16829872,16237608,4440],[16834312,16242048,3276],[16207460,16245324,23940],[16861528,16269264,23940],[16885468,16293204,31920],[16917388,16325124,15960],[16933348,16341084,22464],[16325684,16363548,43944],[16999756,16407492,43944],[17043700,16451436,37224],[16450796,16488660,1872],[16452668,16490532,1872],[16454540,16492404,1524],[16456064,16493928,10812],[17097012,16504740,10812],[17107824,16515552,8400],[16486088,16523952,8448],[17124672,16532400,8448],[17133120,16540848,7392],[16510376,16548240,4440],[17144952,16552680,4440],[17149392,16557120,3276],[16522532,16560396,23940],[16546472,16584336,23940],[16570412,16608276,31920],[16917388,16640196,15960],[16933348,16656156,22464],[16640756,16678620,43944],[16684700,16722564,43944],[16728644,16766508,37224],[16765868,16803732,1860],[16767728,16805592,1860],[16769588,16807452,1530],[16771120,16808984,10812],[16781932,16819796,10812],[16792744,16830608,8400],[16801144,16839008,8448],[16809592,16847456,8448],[16818040,16855904,7392],[16825432,16863296,4440],[16829872,16867736,4440],[16834312,16872176,3276],[16837588,16875452,23940],[16861528,16899392,23940],[16885468,16923332,31920],[16917388,16955252,15960],[16933348,16971212,22464],[16955812,16993676,43944],[16999756,17037620,43944],[17043700,17081564,37224],[17080924,17118788,1872],[17082796,17120660,1872],[17084668,17122532,1530],[17086200,17124064,10812],[17097012,17134876,10812],[17107824,17145688,8400],[17116224,17154088,8448],[17124672,17162536,8448],[17133120,17170984,7392],[17140512,17178376,4440],[17144952,17182816,4440],[17149392,17187256,3276]]);
  const end=17190532,ao=end+906510;
  for(let i=end;i<ao;i++)raw[i]^=vehicle.occlusion[i-end];
  return {MODEL:raw.buffer.slice(raw.byteOffset,raw.byteOffset+end),OCCLUSION:raw.subarray(end,ao),
          OPENINGS:raw.subarray(ao),PHAROS_HDR:vehicle.hdr,WHEEL_FIELD:vehicle.wheels};
}
const {MODEL,OPENINGS,OCCLUSION,PHAROS_HDR,WHEEL_FIELD}=await expandedModel();
const {GLTFLoader,MeshoptDecoder}=T,wheelKeys=["fl","fr","rl","rr"],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const views={"face":[[6.45,5.35,2.32],[0.1,0,0.68],23.8,"",12390440],"side":[[-0.43,4.04,1.35],[-0.54,0.7,1.12],13.5,"",12390440],"front":[[3.22,2.51,2.31],[0.55,0.1,1.13],15.9,"",12390440],"quarter":[[-2.1,2.69,1.47],[-1.14,0.65,1.12],13.7,"",12390440],"clear":[[3.9,5.51,2.4],[0,0,0.79],27,"",12390440],"fascia":[[6.55,4.2,1.52],[0.27,0,0.68],21,"",12390440],"silver":[[5.8,-5.1,1.68],[0.1,0,0.69],23.4,"",12390440],"white":[[6.57,-5.78,2.71],[0.09,0,0.702],22.27,"",14870253],"rear":[[-5.8,-4.7,1.54],[-0.1,0,0.71],26,"",12390440],"cabin":[[-0.65,0,1.076],[0.55,0.001,0.87],68,"inside",12390440],"card":[[-0.05,-0.19,0.91],[0.18,0.8,0.729],48,"inside",12390440],"console":[[0.44,0.155,1.17],[-0.06,0,0.504],43,"inside",12390440],"roof":[[-0.17,0,0.7],[-0.34,0,1.42],95,"inside",12390440],"profile":[[0.68,8.76,1.18],[0.02,0,0.727],20.1,"",12390440],"wheel":[[2.275,2.675,0.603],[1.48,0.82,0.344],24.15,"",12390440],"beam":[[3.3,1.45,1.02],[2,0.62,0.64],16,"",12390440],"tail":[[-3.96,-1.65,1.1],[-2.18,-0.53,0.84],17,"",12390440],"Front":[[5.88,2.88,3.11],[1.07,0,1],22,"Frunk",12390440],"Rear":[[-5.75,2.81,2.26],[-1.37,0,0.99],27,"Trunk",12390440],"Left":[[1.65,6.64,2.35],[-0.11,0.46,0.75],26,"Left",12390440],"Right":[[-1.15,-6.7,2.4],[-0.05,-0.38,0.74],26,"Right",12390440],"Four":[[0.12,1.4,9.76],[-0.12,0,0.67],27,"Four",12390440],"All":[[7.58,8.78,1.16],[0.175,0,0.747],14.65,"",12390440],"frontLit":[[7.63,0.01,1.15],[0.1,0,0.699],18.7,"",12390440],"spread":[[5.41,7.45,1.61],[2.21,0,0.55],32.5,"",12390440],"rearLit":[[-6.22,-0.08,1.26],[-1.08,0,0.68],29,"",12390440],"bay":[[4.25,1.2,2.54],[1.73,0,0.646],31,"Frunk",12390440],"cargo":[[-4.73,0.92,1.67],[-1.84,0,0.754],33.4,"Trunk",12390440],"interior":[[-1.65,2.53,1.49],[0.026,0.18,0.69],31,"Door_FL",12390440],"seatDoor":[[-0.95,2.24,1.26],[0.084,0.24,0.701],37,"Left",12390440],"rearGlass":[[-4.65,2.17,2.48],[-1.19,0.06,1.086],21.9,"",12390440],"screen":[[4.29,1.77,1.68],[0.57,0.04,1.11],16.95,"",12390440],"badge":[[2.526,0.17,1.137],[2.19,0,0.638],10.3,"",12390440],"rearBadge":[[-3.43,-0.23,1.015],[-2.26,0,0.9],16,"",12390440],"macro":[[3.19,0.83,0.928],[1.989,0.648,0.645],16.45,"",12390440],"panel":[[3.12,3.71,1.438],[1.356,0.51,0.823],18.1,"",12390440],"lampSide":[[2.73,1.88,1.674],[2.02,0.628,0.647],14.1,"",12390440],"hoodEdge":[[2.34,1.42,1.624],[1.735,0.586,0.782],12.9,"",12390440],"hoodTip":[[3.428,0.55,1.85],[2.217,0.287,0.623],14,"",12390440],"frontFender":[[1.824,2.1,1.44],[1.37,0.86,0.8],16.8,"",12390440],"frontArch":[[1.777,2.31,1.13],[1.485,0.891,0.67],15.8,"",12390440],"rearArch":[[-2.6,2.32,1.09],[-1.53,0.885,0.672],16.4,"",12390440],"handleF":[[0.117,1.78,1.004],[-0.035,0.876,0.813],12.6,"",12390440],"handleR":[[-1.252,1.771,0.986],[-1.036,0.86,0.854],12.6,"",12390440],"beltline":[[-2.24,2.21,1.536],[-1.52,0.805,0.906],17,"",12390440],"sill":[[-0.06,2.163,0.344],[-0.31,0.88,0.255],17,"",12390440],"roofEdge":[[0.512,1.962,1.984],[0.039,0.624,1.345],16.5,"",12390440],"edgeRear":[[-3.37,0.838,1.667],[-2.216,0.326,0.921],18,"",12390440],"lip":[[3.544,0.845,0.796],[2.21,0.47,0.394],21,"",12390440],"tailL":[[-3.287,1.19,0.936],[-2.113,0.607,0.867],13.3,"",12390440],"tailR":[[-3.287,-1.19,0.936],[-2.113,-0.607,0.867],13.3,"",12390440],"tailEnd":[[-2.93,1.875,1.22],[-1.997,0.732,0.874],10.3,"",12390440],"rimFront":[[1.48,2.98,0.337],[1.48,0.83,0.337],20.9,"",12390440],"rimAngle":[[3.1,1.932,0.442],[1.48,0.83,0.338],21.3,"",12390440],"rimRear":[[-2.193,-2.661,0.68],[-1.39,-0.82,0.345],23.5,"",12390440],"rimFL":[[1.48,2.919,0.356],[1.48,0.83,0.337],20.45,"",12390440],"rimFR":[[1.48,-2.919,0.356],[1.48,-0.83,0.337],20.45,"",12390440],"rimRL":[[-1.391,2.919,0.356],[-1.391,0.83,0.337],20.45,"",12390440],"rimRR":[[-1.391,-2.919,0.356],[-1.391,-0.83,0.337],20.45,"",12390440],"spoke":[[1.854,1.518,0.461],[1.475,0.886,0.417],25.9,"",12390440],"postL":[[1.31,1.765,1.77],[0.668,0.68,1.152],12.55,"",12390440],"postR":[[1.31,-1.765,1.77],[0.668,-0.68,1.152],12.55,"",12390440],"railL":[[0.69,1.768,1.99],[0.094,0.615,1.337],14.65,"",12390440],"glassEdge":[[1.255,1.073,1.95],[0.685,0.689,1.16],10.4,"",12390440],"belt":[[-0.742,1.618,1.334],[-0.223,0.597,0.942],32.7,"Left",12390440],"tipL":[[-1.524,1.478,0.918],[-2.039,0.76,0.864],12.75,"",8883608],"tipR":[[-1.524,-1.478,0.918],[-2.039,-0.76,0.864],12.75,"",8883608],"lipR":[[-2.083,-1.23,0.57],[-1.862,-0.86,0.582],13,"",8883608],"wellRearR":[[-1.416,-1.8,0.65],[-1.391,-0.835,0.637],13,"",8883608],"wellFrontL":[[1.48,1.8,0.65],[1.48,0.835,0.637],13,"",8883608],"wellFrontR":[[1.48,-1.83,0.59],[1.48,-0.835,0.635],15,"",8883608],"wellRearL":[[-1.45,1.825,0.56],[-1.391,0.835,0.637],14,"",8883608],"quarterR":[[-3.15,-2.16,0.99],[-2.028,-0.715,0.752],17,"",8883608],"quarterL":[[-3.3,2.25,0.903],[-2.028,0.715,0.731],17,"",8883608],"valance":[[-3.85,0.218,0.205],[-2.283,0.177,0.264],14,"",8883608],"chin":[[-3.512,-0.785,0.187],[-2.27,-0.369,0.25],10.4,"",8883608],"cornerL":[[-2.35,1.464,0.881],[-2.084,0.751,0.865],14.4,"",8883608],"cornerR":[[-2.35,-1.464,0.881],[-2.084,-0.751,0.865],14.4,"",8883608],"rearLow":[[-4.904,0.257,0.38],[-2.222,0,0.415],27,"",8883608],"seamR":[[-2.512,-1.791,0.747],[-2.088,-0.823,0.642],11.2,"",8883608],"sunset":[[-5.79,-10.513,6.034],[-0.024,0,0.69],13.08,"",12390440],"shoulder":[[-2.071,-4.281,2.37],[-0.22,-0.727,0.876],18.83,"",12390440],"cowl":[[0.999,0.376,2.524],[1.108,0,0.917],31.3,"",12390440],"gutter":[[1.222,0.694,1.973],[1.104,-0.22,0.905],25.4,"",12390440],"baseR":[[1.178,-0.907,2.497],[1.079,-0.321,0.901],20.6,"",12390440],"baseL":[[1.266,1.196,2.192],[1.095,0.267,0.904],18.7,"",12390440],"wiper":[[1.301,-0.647,1.605],[1.119,-0.375,0.905],14.9,"",12390440],"lipGlass":[[1.022,0.378,1.973],[1.087,0.36,0.913],16.6,"",12390440],"hoodUp":[[0.86,0.854,1.78],[1.226,0.03,0.857],41,"Frunk",12390440],"top":[[0.038,0.152,4.854],[-0.281,0,1.18],33,"",12390440],"flank":[[0.19,3.915,1.216],[-0.225,0.71,1.082],20.7,"",12390440],"privacy":[[2.4,3.22,1.763],[-0.325,0.56,1.098],18.25,"",12390440],"panorama":[[-1.41,2.728,3.64],[-0.249,0.163,1.22],23,"",12390440],"rearPane":[[-2.523,-2.755,1.58],[-0.95,-0.488,1.131],25,"",12390440],"cockpit":[[-0.377,0,1.163],[0.724,0,0.819],58,"inside",12390440],"tenSpoke":[[1.469,2.766,0.366],[1.481,0.82,0.34],22.3,"",14870253],"dish":[[2.55,1.93,0.568],[1.48,0.85,0.34],28.3,"",14870253],"fastback":[[-2.797,4.072,1.644],[-0.89,0.417,0.822],27.4,"",14870253],"hero9":[[7.1,9.4,2.26],[0.06,0,0.732],15.2,"",3168920],"high9":[[6,8.5,5.9],[0.05,0,0.74],16.38,"",3168920],"rise9":[[7.96,6.3,3.19],[0.11,0.01,0.74],16.1,"",3168920],"waist9":[[1.55,4.8,2.19],[-0.21,0.76,0.782],16,"",3168920],"rear9":[[-5.79,-10.513,6.034],[-0.024,0,0.69],13.4,"",3168920],"glass9":[[2.435,3.63,2.98],[0.285,0.338,1.098],19.6,"",3168920],"wind9":[[2.689,2.312,2.046],[0.765,0.067,1.13],20.4,"",3168920],"left9":[[-0.188,1.057,0.877],[0.597,0.949,0.945],14.1,"",12390440],"right9":[[-0.188,-1.057,0.877],[0.597,-0.949,0.945],14.1,"",12390440],"leftTurn9":[[-0.145,1.282,1.068],[0.597,0.949,0.945],14.1,"",12390440],"rightTurn9":[[-0.145,-1.282,1.068],[0.597,-0.949,0.945],14.1,"",12390440],"alloy9":[[1.469,2.766,0.366],[1.481,0.82,0.34],22.3,"",12390440],"alloyTurn9":[[2.49,2.43,0.613],[1.48,0.848,0.34],23,"",12390440],"alloyTilt9":[[0.96,2.58,0.714],[1.48,0.85,0.34],23,"",12390440],"tyre9":[[1.591,1.585,0.553],[1.48,0.898,0.622],16.2,"",12390440],"tread9":[[2.166,1.279,0.442],[1.697,0.867,0.548],22.3,"",12390440],"hub9":[[1.78,1.71,0.567],[1.48,0.908,0.338],21.5,"",12390440],"window10":[[-0.386,4.61,1.54],[-0.135,0.42,1.012],20],"port10":[[-2.263,1.506,1.139],[-1.931,0.765,0.928],25.4],"face11":[[-2.057,1.172,1.027],[-1.97,0.761,0.889],19.3],"arm11":[[-1.622,1.474,1.103],[-1.915,0.77,0.928],28.8],"edge11":[[-2.556,1.278,1.12],[-1.921,0.779,0.924],28.3],"tail10":[[-3.23,1.97,1.13],[-2.082,0.535,0.896],21],"lens10":[[3.23,1.597,1.048],[2.018,0.676,0.634],17.3],"arch12":[[-0.12,-3.04,0.25],[1.26,-0.824,0.385],18.8],"low12":[[0.15,-2.32,0.112],[1.28,-0.793,0.295],18.6],"well12":[[-0.19,-2.22,0.222],[1.22,-0.71,0.303],14.4],"far12":[[-0.64,-3.15,0.083],[0.91,-0.48,0.176],12.25],"brake12":[[0.787,-1.839,0.331],[1.422,-0.842,0.34],24.4],"inner12":[[0.738,-1.41,0.143],[1.295,-0.816,0.254],17.9],"front12":[[1.48,-2.72,0.33],[1.48,-0.82,0.325],22.1],"left12":[[0.38,2.61,0.2],[1.32,0.82,0.325],20.4],"rear12":[[-0.254,-2.65,0.193],[-1.22,-0.82,0.33],20.5],"rearL12":[[-0.254,2.65,0.193],[-1.22,0.82,0.33],20.5],"under12":[[0.532,0,0.081],[1.473,0.733,0.199],29],"road12":[[0.041,-2.91,0.22],[1.28,-0.848,0.373],22.3]};



// Z-up photographic cyclorama. Radiance is linear and deliberately exceeds
// display white. The cards exist only in the HDR probe, never in the viewport.

// Decode the embedded Radiance panorama once. Use a half-float texture so that
// high-energy gradients survive prefiltering. Latitude is measured from +Z.
function cyclorama(){
 const bytes=new Uint8Array(PHAROS_HDR),raw=new TextDecoder().decode(bytes.subarray(0,256));
 let i=raw.indexOf('-Y '),end=raw.indexOf('\n',i);
 const [,height,,width]=raw.slice(i,end).split(' ').map(Number);
 if(width!==2048||height!==1024)throw Error('Unexpected studio dimensions');
 i=end+1;const next=()=>bytes[i++];
 const rgba=new Uint16Array(width*height*4),line=new Uint8Array(width*4);
 for(let y=0;y<height;y++){
   if(next()!==2||next()!==2||next()*256+next()!==width)throw Error('Bad RGBE scanline');
   for(let c=0;c<4;c++){
    let x=c*width;
    while(x<(c+1)*width){
     const n=next();
     if(!n)throw Error('Truncated studio');
     if(n>128){line.fill(next(),x,x+n-128);x+=n-128}
     else for(let k=0;k<n;k++)line[x++]=next()
    }
   }
   for(let x=0;x<width;x++){
    const mul=2**(line[width*3+x]-136),o=(y*width+x)*4;
    for(let c=0;c<3;c++)rgba[o+c]=T.DataUtils.toHalfFloat(line[c*width+x]*mul);
    rgba[o+3]=15360;
   }
 }
 const lat=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.HalfFloatType);
 lat.wrapS=T.RepeatWrapping;lat.minFilter=lat.magFilter=T.LinearFilter;lat.needsUpdate=true;
 const scene=new T.Scene(),mat=new T.ShaderMaterial({
   side:T.BackSide,toneMapped:false,uniforms:{lat:{value:lat}},
   vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D lat;varying vec3 direction;
    void main(){vec3 d=normalize(direction);vec2 uv=vec2(.5+atan(d.y,d.x)*.159154943,.5-asin(clamp(d.z,-1.,1.))*.318309886);
    gl_FragColor=texture2D(lat,uv);}`
 });
 scene.userData.radiance=lat;
 scene.add(new T.Mesh(new T.SphereGeometry(32,48,24),mat));return scene;
}

// The vertex bake is in GLTF primitive order. Rotating parts keep their local
// AO and look up the stationary body occluder in vehicle space instead.
const occlusion=`
 varying vec2 vAccess;varying vec3 vVehicle;
 uniform sampler2D bodyHeight;
 uniform float rideDelta;
 float ambientAccess,overhead;
 float covered(vec2 uv,float z){
   return smoothstep(.045,.155,texture2D(bodyHeight,uv).r*1.5-z);
 }
 void readAccess(){
   vec2 uv=vVehicle.xy*vec2(.2,.4)+.5;
   float z=vVehicle.z-rideDelta;
   vec2 r=vec2(.2,.4)*.017;
   float roof=covered(uv,z)*.32;
   roof+=.17*(covered(uv+r,z)+covered(uv-r,z)+covered(uv+vec2(r.x,-r.y),z)+covered(uv+vec2(-r.x,r.y),z));
   // High door panels see a broad softbox around the mirrors. There the
   // traced cone is more reliable than a single orthographic blocker.
   roof*=1.-smoothstep(.49,.81,z);
   ambientAccess=smoothstep(.0,1.,vAccess.x);
   overhead=mix(.065,1.,sqrt(max(.0,vAccess.y)))*(1.-.965*roof);
   ambientAccess*=1.-.36*roof;
 }
`;
const imageLight=`
 uniform sampler2D roadHDR;
 uniform float blendHDR,sceneKind,travel;
 uniform sampler2D studioSharp;uniform vec3 roomTint;uniform float studioAngle;
 vec4 radianceBlend(vec3 r,float roughness,float mixAmount){
   float cA=cos(studioAngle),sA=sin(studioAngle);r.xy=mat2(cA,sA,-sA,cA)*r.xy;
   vec4 c=vec4(0.);
   if(mixAmount<1.){
    c=textureCubeUV(envMap,r,roughness);
    // Reuse the sphere source for gloss levels below the 256px PMREM floor.
    if(roughness<.182){
      vec2 uv=vec2(.5+atan(r.y,r.x)*.159154943,.5-asin(clamp(r.z,-1.,1.))*.318309886);
      c=mix(texture2D(studioSharp,uv),c,smoothstep(.037,.182,roughness));
    }
    c.rgb*=roomTint;
   }
   if(mixAmount>0.){
     vec3 dir=r;
     // Follow motion across a repeating LED gantry or city facade.
     if(sceneKind==1.||sceneKind==2.||sceneKind==4.){
       float period=sceneKind==2.?8.:78.;
       float wall=sceneKind==2.?6.5:16.;
       float dist=wall/max(.33,length(dir.yz));
       vec3 hit=dir*dist+vVehicle-vec3(0.,0.,.95);
       float offset=fract(travel/period);
       vec3 a=normalize(hit+vec3(period*offset,0,0));
       vec3 b=normalize(hit+vec3(period*(offset-1.),0,0));
       vec4 nearColor=textureCubeUV(roadHDR,a,roughness);
       vec4 farColor=textureCubeUV(roadHDR,b,roughness);
       c=mix(c,mix(nearColor,farColor,smoothstep(.04,.96,offset)),mixAmount);
     }else{
       vec4 local=textureCubeUV(roadHDR,dir,roughness);
       if(sceneKind==0.||sceneKind==3.){
         // Parallax on the bridge parapet only. Do not drag the sun or sky as the car travels.
         float dist=4.3/max(.3,abs(dir.y));
         vec3 hit=dir*dist+vVehicle-vec3(0.,0.,.95);
         float w=fract(travel/6.);
         vec4 p=textureCubeUV(roadHDR,normalize(hit+vec3(w*6.,0.,0.)),roughness);
         vec4 q=textureCubeUV(roadHDR,normalize(hit+vec3((w-1.)*6.,0.,0.)),roughness);
         float rail=(1.-smoothstep(.48,1.25,abs(hit.z+.38)))*smoothstep(.22,.54,abs(dir.y));
         local=mix(local,mix(p,q,smoothstep(.08,.92,w)),rail*.78);
       }
       c=mix(c,local,mixAmount);
     }
   }
   // Upper-hemisphere radiance cannot shine through the sheet metal.
   float fromAbove=smoothstep(-.04,.44,r.z);
   c.rgb*=mix(1.,overhead,fromAbove);
   return c;
 }
 vec4 radianceAt(vec3 r,float roughness){return radianceBlend(r,roughness,blendHDR);
 }
`;
function shade(material,uniforms){
 const glassPass=['Windshield','RearGlass','SideGlass','RoofGlass','MirrorGlass','Cover','RedCover','Optic'].includes(material.name);
 material.onBeforeCompile=program=>{
   Object.assign(program.uniforms,uniforms);
   program.vertexShader='attribute vec2 bakedAccess; varying vec2 vAccess; varying vec3 vVehicle;\n'+program.vertexShader.replace('#include <project_vertex>',`
     vAccess=bakedAccess;vVehicle=(modelMatrix*vec4(transformed,1.)).xyz;
     #include <project_vertex>
   `);
   const ibl=T.ShaderChunk.envmap_physical_pars_fragment
     .replace('textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 )','radianceAt(worldNormal,1.)')
     .replace('textureCubeUV( envMap, envMapRotation * reflectVec, roughness )','radianceAt(reflectVec,roughness)');
   const lamps=T.ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight,',`
     directLight.color*=mix(.44+.56*overhead,overhead,smoothstep(.04,.55,inverseTransformDirection(directLight.direction,viewMatrix).z));
     RE_Direct( directLight,`);
   const access=glassPass&&!material.userData.showOld? occlusion.replace(/void readAccess\(\)[\s\S]*$/, 'void readAccess(){ambientAccess=.97;overhead=.985;}\n'):occlusion;
   program.fragmentShader=access+program.fragmentShader
     .replace('#include <envmap_physical_pars_fragment>',imageLight+ibl)
     .replace('#include <lights_fragment_begin>','readAccess();\n'+lamps)
     .replace('#include <aomap_fragment>',`
       #include <aomap_fragment>
       float openSky=ambientAccess*(.6+.4*overhead);
       float cavity=.065+.935*openSky;
       reflectedLight.indirectDiffuse*=.16+.84*ambientAccess;
       reflectedLight.directDiffuse*=.35+.65*ambientAccess;
       reflectedLight.indirectSpecular*=cavity;
       reflectedLight.directSpecular*=cavity*.21;
       #ifdef USE_CLEARCOAT
         clearcoatSpecularIndirect*=cavity;
         clearcoatSpecularDirect*=cavity*.17;
       #endif
     `).replace('#include <opaque_fragment>',`
       // Soft highlight shoulder without changing the UI or lamp emission.
       vec3 excess=max(outgoingLight-.62,vec3(0.));
       outgoingLight=min(outgoingLight,vec3(.62))+.38*(1.-exp(-excess/.38));
       #include <opaque_fragment>
     `);
 };
 material.customProgramCacheKey=()=>glassPass&&!material.userData.showOld?'pharos-glazing-2':'pharos-hdr-visibility-1';
 material.needsUpdate=true;
}
export function lightVehicle(renderer,scene,model,bytes,opened=null){
 const count=191111;
 if(bytes.length!==count*2+1024*512)throw Error('Unexpected occlusion data');
 const height=new T.DataTexture(bytes.subarray(count*2),1024,512,T.RedFormat);
 height.minFilter=height.magFilter=T.LinearFilter;height.needsUpdate=true;
 const pmrem=new T.PMREMGenerator(renderer);
 const room=cyclorama();
 const studio=pmrem.fromScene(room,0,.1,60,{size:256});
 studio.texture.name='Pharos Arc Studio · RGBE';
 room.children[0].geometry.dispose();room.children[0].material.dispose();
 scene.environment=studio.texture;scene.environmentIntensity=.88;
 const uniforms={discHDR:{value:alloyProbe()},wheelHousing:{value:wheelAtlas12()},wheelAtlasEnabled:{value:1},tint10:{value:new T.Color()},finish10:{value:new T.Vector4()},pane10:{value:new T.Vector4()},depth10:{value:new T.Vector3()},lens10:{value:new T.Vector4()},env10:{value:1},studioSharp:{value:room.userData.radiance},roomTint:{value:new T.Color(1,1,1)},cabTone:{value:0},privacyPane:{value:1},wheelResponse:{value:new T.Vector2(0,.88)},studioEV:{value:.72},paneDensity:{value:1},zebra:{value:new T.Vector4(0,8,0,0)},stripeContrast:{value:1},studioAngle:{value:0},partA:{value:new T.Vector3()},partB:{value:new T.Vector3()},bodyHeight:{value:height},roadHDR:{value:studio.texture},
   blendHDR:{value:0},sceneKind:{value:0},travel:{value:0},rideDelta:{value:0}};
 let cursor=0;
 const mats=new Set();
 let hoodFinish;
 model.traverse(o=>{if(o.material?.name==='Crest')hoodFinish=o.material});
 model.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,end=cursor+2*g.attributes.position.count;
   g.setAttribute('bakedAccess',new T.BufferAttribute(bytes.subarray(cursor,end),2,true));
   if(['Seats','Cabin','Dash','Compartments'].includes(o.material.name))addSamples(g,opened,null,cursor,g.attributes.position.count,bytes);
   cursor=end;
   for(const m of [o.material].flat())if(!mats.has(m)&&m.isMeshStandardMaterial){
     mats.add(m);
     if(m.name==='Lettering'&&hoodFinish){
       m.color.copy(hoodFinish.color);
       m.metalness=hoodFinish.metalness;m.roughness=hoodFinish.roughness;
       m.envMapIntensity=hoodFinish.envMapIntensity;
     }
     finishSurface(m,uniforms);
   }
 });
 if(cursor!==count*2)throw Error('Visibility bake needs the original mesh order');
 const probes=new Map(),names=['Dawn HDR','City HDR','Tunnel HDR','Coast HDR','Night HDR','Charging HDR'];
 const origin=new T.Vector3(0,0,.95);
 return {
   prepare(exterior,world){for(let i=0;i<6;i++)this.set(exterior,world,i,0,0);this.reset()},
   tune(v){
    uniforms.tint10.value.setHex(v.tint);uniforms.finish10.value.set(v.metal,v.rough,v.coat,v.gloss);uniforms.env10.value=v.env;
    uniforms.pane10.value.set(v.pane,v.blur,v.wind,0);uniforms.depth10.value.set(v.sides,v.roof,v.back);
    uniforms.lens10.value.set(v.lamp,v.tail,v.haze,v.smoke);
   },
   inlet:(material,tone,status)=>finishInlet(material,uniforms,tone,status),
   trim:(cabin,privacy)=>{uniforms.cabTone.value=cabin;uniforms.privacyPane.value=privacy},
   backdrop:color=>{uniforms.roomTint.value.set(0xffffff).lerp(new T.Color(color),.14)},
   archMask:on=>uniforms.wheelAtlasEnabled.value=+on,
   alloy:(style,mix)=>uniforms.wheelResponse.value.set(style,mix),
   studio:(ev,density)=>{uniforms.studioEV.value=ev;uniforms.paneDensity.value=density},
   stripes:(enabled,freq,dir,phase,contrast=1)=>{uniforms.zebra.value.set(+enabled,freq,dir,phase);uniforms.stripeContrast.value=contrast},
   sweep:a=>uniforms.studioAngle.value=a,openings:q=>{uniforms.partA.value.fromArray(q);uniforms.partB.value.fromArray(q,3)},
   ride:z=>uniforms.rideDelta.value=z,
   reset:()=>{uniforms.blendHDR.value=0;uniforms.roadHDR.value=studio.texture;uniforms.sceneKind.value=-1;uniforms.travel.value=0},
   set(exterior,world,id,amount,distance){
     const key=Math.min(id,5);
     if(!probes.has(key)){
       // Capture only the environment. No vehicle, overlays, or helper meshes.
       world(0,id,0,{position:origin});
       world.capture(true);
       let probe;
       try{probe=pmrem.fromScene(exterior,0,.055,440,{size:256,position:origin})}
       finally{world.capture(false)}
       probe.texture.name=names[key];probes.set(key,probe);
     }
     uniforms.roadHDR.value=probes.get(key).texture;
     uniforms.blendHDR.value=amount;uniforms.sceneKind.value=key;uniforms.travel.value=distance;
   },
   info:()=>({room:studio.texture.name,hdr:uniforms.roadHDR.value.name,blend:uniforms.blendHDR.value,
     cabin:uniforms.cabTone.value,privacy:uniforms.privacyPane.value,style:uniforms.wheelResponse.value.x,weight:uniforms.wheelResponse.value.y,travel:uniforms.travel.value,kind:uniforms.sceneKind.value,vertices:cursor/2,ride:uniforms.rideDelta.value,probes:probes.size,halfFloat:studio.texture.type===T.HalfFloatType})
 };
}

// Dynamic cavity occlusion. Access samples are in the original mesh traversal order.
function openingLight(m,weights){
 m.envMapIntensity=m.name==='Dash'?.21:.12;
 m.onBeforeCompile=s=>{
  s.uniforms.partA=weights.partA;s.uniforms.partB=weights.partB;
  s.vertexShader='attribute vec4 accessA,accessB;uniform vec3 partA,partB;varying float localAccess;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float rest=accessA.x;
   float moving=rest+dot(accessA.yzw-vec3(rest),partA)+dot(accessB.xyz-vec3(rest),partB);
   vec3 sharedOpen=min(partA,partB);
   localAccess=clamp(mix(moving,accessB.w,min(sharedOpen.x,min(sharedOpen.y,sharedOpen.z))),.0,1.);
  `);
  s.fragmentShader='varying float localAccess;\n'+s.fragmentShader
  .replace('#include <map_fragment>',`
    #include <map_fragment>
    // Preserve white leather and screen markings while keeping the carpet and door pockets black.
    float albedo=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    diffuseColor.rgb*=mix(.29,1.,smoothstep(.042,.31,albedo));
  `)
  .replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float sky=smoothstep(.025,.82,localAccess);
    float localAO=1.;
    #ifdef USE_AOMAP
      localAO=texture2D(aoMap,vAoMapUv).r;
    #endif
    reflectedLight.directDiffuse*=mix(.25,1.,sky)*mix(.31,1.,localAO);
    reflectedLight.indirectDiffuse*=mix(.32,1.,sky);
    reflectedLight.directSpecular*=mix(.035,.31,sky)*localAO;
    reflectedLight.indirectSpecular*=mix(.1,.63,sky);
  `);
 };
 m.customProgramCacheKey=()=>'pharos-open-3';m.needsUpdate=true;
}
function materialResponse(m,uniforms){
 const inner=['Seats','Cabin','Dash','Compartments'].includes(m.name);
 if(inner){openingLight(m,uniforms);return}
 shade(m,uniforms);
 const trim=m.name==='Window_Satin',alloy=m.name==='Rim',cover=m.name==='Insert';
 const paint=m.isMeshPhysicalMaterial&&m.clearcoat>.1;
 if(!trim&&!alloy&&!cover&&!paint)return;
 const compile=m.onBeforeCompile;
 if(trim)m.envMapIntensity=.29;
 if(alloy||cover)m.envMapIntensity=alloy?1.09:.89;
 m.onBeforeCompile=s=>{
  compile(s);
  if(paint){
   s.fragmentShader=s.fragmentShader.replace('ambientAccess=smoothstep',`
     roof*=1.-smoothstep(2.13,2.28,abs(vVehicle.x))*smoothstep(.19,.29,z);
     ambientAccess=smoothstep`);
  }else if(trim&&m.userData.originalAO)return; if(trim){
   s.fragmentShader=s.fragmentShader.replace(/void readAccess\(\)\s*\{[^}]*\}/,'void readAccess(){ambientAccess=.935;overhead=.965;}');
  }else{
   s.fragmentShader=s.fragmentShader.replace('readAccess();',`
     readAccess();
     float outsideFace=smoothstep(.806,.89,abs(vVehicle.y));
     // Outboard faces see the bright side of the studio, even under a fender.
     ambientAccess=mix(ambientAccess,max(ambientAccess,.85),outsideFace*.9);
     overhead=mix(overhead,max(overhead,.94),outsideFace*.87);
   `);
  }
 };
 m.customProgramCacheKey=()=>trim&&m.userData.originalAO?'satin-compare-3':trim?'satin-black-3':paint?'clearcoat-3':'diecast-3';
 m.needsUpdate=true;
}
function addSamples(g,a,b,offset,vertices,visibility){
 const values=visibility.subarray(offset,offset+vertices*2);
 if(a){
   const stride=new T.InterleavedBuffer(a.subarray(4*offset,4*offset+vertices*8),8);
   g.setAttribute('accessA',new T.InterleavedBufferAttribute(stride,4,0,true));
   g.setAttribute('accessB',new T.InterleavedBufferAttribute(stride,4,4,true));
 }else{
   const res=new Uint8Array(vertices*4);
   for(let i=0;i<vertices;i++)res.fill(Math.round(.74*values[i*2]+.26*values[i*2+1]),4*i,4*i+4);
   const packed=new T.BufferAttribute(res,4,true);
   g.setAttribute('accessA',packed);g.setAttribute('accessB',packed);
 }
}

// 128 angular samples by 28 points across the wheel width. For each
// wheel, each of three annuli has low, standard and raised suspension slices.
function alloyProbe(){
 const size=128, pixels=new Uint16Array(size*size)
 const soft=(offset,width)=>Math.exp(-((offset/width)**2))
 const radiance=(x,z,soft)=>{
 const strip=1.75*soft(z+.27*x-.34,.29)+7.6*soft(z+.31*x-.19,.073)+2.35*soft(z-.21*x+.45,.098)
 return .028+strip*soft(x,.64)+5.4*soft(x-.86,.32)*soft(z-.08*x-.195,.067)
}
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   pixels[j*size+i]=T.DataUtils.toHalfFloat(radiance((i+.5)/size*2-1,(j+.5)/size*2-1,soft))
 }
 const map=new T.DataTexture(pixels,size,size,T.RedFormat,T.HalfFloatType)
 map.name='Black alloy · linear HDR'
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 return map
}

function wheelAtlas12(){
 const raw=new Uint8Array(WHEEL_FIELD);
 if(raw.length!==128*28*36*4)throw Error('Wrong wheel visibility atlas');
 const tex=new T.DataTexture(raw,128,28*36,T.RGBAFormat);
 tex.name='Wheel housing visibility · linear RGBA';
 tex.wrapS=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;
 tex.generateMipmaps=false;tex.needsUpdate=true;
 return tex;
}

function finishSurface(m,uniforms){
 materialResponse(m,uniforms);
 const n=m.name,paint=m.isMeshPhysicalMaterial;
 if(n==='Seats'||n==='Cabin'||n==='Dash'){
   const bake=m.onBeforeCompile;
   m.customProgramCacheKey=()=> 'pharos-leather-r9-'+n;
   m.onBeforeCompile=s=>{
    bake(s);
    s.uniforms.cabTone=uniforms.cabTone;
    // Only the speaker grilles of the shared dashboard atlas belong to the doors.
    if(n==='Dash'){
     s.vertexShader='varying float doorY;\n'+s.vertexShader.replace('#include <project_vertex>', 'doorY=abs((modelMatrix*vec4(transformed,1.)).y);\n#include <project_vertex>');
     s.fragmentShader='varying float doorY;\n'+s.fragmentShader;
    }
    s.fragmentShader='uniform float cabTone;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     // The same leather atlas supplies stitching, highlights and AO in both trims.
     float leatherY=dot(diffuseColor.rgb,vec3(.23,.69,.08));
     float leatherMask=smoothstep(.06,.203,leatherY)${n==='Dash'?'*smoothstep(.58,.655,doorY)':''};
     vec3 blackLeather=vec3(.039,.044,.051)*pow(max(leatherY,.001),.75);
     diffuseColor.rgb=mix(diffuseColor.rgb,blackLeather,leatherMask*cabTone);
    `);
   };
   return;
 }
 if(n==='Trim'){
   // Contact pins share one atlas material with black trim. Separate with a
   // vertex mask so the trim outside the port stays untouched.
   const bake=m.onBeforeCompile;
   m.customProgramCacheKey=()=> 'pharos-r10-socket';
   m.onBeforeCompile=s=>{
    bake(s);
    s.vertexShader='attribute float pin10; varying float contact10; varying vec3 guardP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncontact10=pin10;guardP=position;');
    s.fragmentShader='varying vec3 guardP; varying float contact10;\n'+s.fragmentShader.replace('// Soft highlight shoulder',`
      if(contact10>.1)discard;
      // Object coordinates on the original rigid shell track suspension and
      // framing. Keep the socket hardware, window trim and painted chin intact.
      float lowGuard=1.-smoothstep(.174,.21,guardP.z);
      vec3 guardN=inverseTransformDirection(normal,viewMatrix);
      float bounceFloor=.045+.045*smoothstep(-.9,.35,guardN.z);
      outgoingLight*=mix(1.,bounceFloor,lowGuard);
      float inlet=smoothstep(2.11,2.14,guardP.x)*(1.-smoothstep(.575,.60,abs(guardP.y)))
                 *smoothstep(.185,.209,guardP.z)*(1.-smoothstep(.287,.31,guardP.z));
      // An internal lip sees the duct above it, even when the sky probe contains
      // a low sun. Limit reflected energy smoothly, retaining slat relief.
      float escape=smoothstep(2.181,2.26,guardP.x)*smoothstep(.1,.84,guardN.x);
      float energy=dot(outgoingLight,vec3(.21,.72,.07));
      float limit=mix(.0028,.010,escape);
      vec3 baffle=outgoingLight*(.14+.28*escape)/(1.+energy*(.14+.28*escape)/limit);
      float ledge=smoothstep(2.205,2.255,guardP.x)*(.38+.62*max(0.,guardN.z));
      baffle+=vec3(.0034,.004,.0047)*(.21+ledge)*(.6+.4*ambientAccess);
      outgoingLight=mix(outgoingLight,baffle,inlet);
      // Soft highlight shoulder`);
   };
   return;
 }
 const glass=['Windshield','SideGlass','RearGlass','RoofGlass'].includes(n);
 const lamp=['RedCover','Tail_Lamp','Cover','Optic','LampShell','LampFin','GuideEdge','High_Beam','Head_Lamp'].includes(n);
 const wheel=['Rim','Insert','HubMark','Rotor','Tire1Mtl','Caliper'].includes(n);
 const badge=['Crest','Lettering'].includes(n);
 const moulding=['Liner','Diffuser','TailBed'].includes(n);
 if(!(n==='MirrorGlass'||glass||paint||lamp||wheel||badge||moulding))return;
 if(n==='Cover')m.userData.guide={value:new T.Vector2()};
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.customProgramCacheKey=()=>key.call(m)+'-r12-'+(badge?'silver21':paint?'base':n);
 m.onBeforeCompile=s=>{
  compile(s);
  if(!s.fragmentShader.includes('radianceAt('))throw Error('Missing reflection path '+n);
  if(glass||lamp||wheel||badge){
    s.vertexShader='varying vec3 opticP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nopticP=position;');
    s.fragmentShader='varying vec3 opticP;\n'+s.fragmentShader;
  }
  if(n==='SideGlass'){
   s.vertexShader='attribute float belt10; varying float reveal10;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nreveal10=belt10;');
   s.fragmentShader='varying float reveal10;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(reveal10<0.)discard;');
  }
  // The apron is rigid. Its top light is traced on the mesh itself. The moving
  // wheel shadow lookup steps across the body's silhouette when sampled here.
  if(n==='Diffuser')s.fragmentShader=s.fragmentShader.replace(/float roof=covered[\s\S]*?roof\*=1\.-smoothstep\(\.49,\.81,z\);/,'float roof=0.;');
  if(n==='Cover'){
   s.uniforms.guide=m.userData.guide;
   s.fragmentShader=`uniform vec2 guide;
   float traceGuide(vec3 p, vec3 ray,vec3 a,vec3 b){
     vec3 ortho=cross(a-p,ray);
     vec3 span=cross(b-a,ray);
     vec3 v=ortho+span*clamp(-dot(ortho,span)/max(1.e-8,dot(span,span)),0.,1.);
     return dot(v,v);
   }
   `+s.fragmentShader;
  }
  let code=`
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     vec3 V=normalize(cameraPosition-vVehicle);
     vec3 R=reflect(-V,N);
     float nv=clamp(abs(dot(N,V)),.0,1.);
     float fresnel=pow(1.-nv,4.);
     float diffuseAO=smoothstep(.01,.91,ambientAccess);
     float height01=clamp(vVehicle.z/1.48,.0,1.);
     vec3 parallaxR=normalize(R+(vVehicle-vec3(0.,0.,.88))*vec3(.065,.07,.18));
     float aa9=min(.219,length(fwidth(R))*.42);
  `;
  if(paint){
   s.fragmentShader='uniform vec4 zebra;uniform float stripeContrast;\n'+s.fragmentShader;
   code+=`
     // A pigmented metallic layer and neutral clearcoat lit exclusively by the IBL.
     vec3 env=radianceAt(parallaxR,max(.025,finish10.w*.56)+aa9).rgb*env10;
     vec3 soft=radianceAt(parallaxR,min(.97,finish10.y*1.235+aa9)).rgb*env10;
     vec3 skyLight9=radianceAt(N,.92).rgb;
     vec3 body=diffuseColor.rgb;
     float lum=dot(body,vec3(.25,.65,.10));
     float eye=dot(env,vec3(.265,.645,.09));
     float low=dot(soft,vec3(.21,.72,.07));
     float sky=dot(skyLight9,vec3(.25,.65,.10));
     float brightPaint=smoothstep(.16,.78,lum);
     float occlusion9=mix(.21,1.,diffuseAO)*(.61+.39*overhead);
     vec3 pigment=body*mix(vec3(1.),vec3(1.23,.41,.61),smoothstep(.03,.39,body.r-max(body.g,body.b)));
     float metalWeight=finish10.x;
     float baseEdge=dot(radianceAt(parallaxR,.32*finish10.y+aa9).rgb,vec3(.265,.645,.09))*env10;
     vec3 base=pigment*((.033+.148*sky)*(1.54-metalWeight)+.112*low+.4037*metalWeight*baseEdge/(1.+.13*baseEdge));
     vec3 coat=(finish10.z/.76)*(env*(.012+.043*fresnel+.037*smoothstep(2.2,8.7,eye))+soft*(.0018+.013*fresnel));
     vec3 reflected=(base+coat)*occlusion9*studioEV;
     reflected=mix(reflected,body*((.27+.37*sky)*(1.27-.5*metalWeight)+(.02+.1*metalWeight)*low)*occlusion9*studioEV+coat*.53*studioEV,brightPaint);
     outgoingLight=mix(reflected,outgoingLight-reflectedLight.directSpecular+(env10-1.)*reflectedLight.indirectSpecular,blendHDR);
     if(zebra.x>.5){
       vec2 uv=vec2(dot(R.xy,vec2(.70710678,.70710678)),R.z);
       float t=dot(uv,vec2(sin(zebra.z),cos(zebra.z)))*zebra.y+zebra.w;
       float a=max(.0002,fwidth(t));
       float d=abs(fract(t)-.5);
       float line=1.-smoothstep(.25-a*.53,.25+a*.53,d);
       line=mix(line,.5,smoothstep(.36,1.04,a));
       vec3 stripes=mix(vec3(.003,.006,.011),vec3(.98,.99,1.),line);
       outgoingLight=mix(outgoingLight,stripes,stripeContrast);
     }
   `;
  }else if(n==='MirrorGlass'){
   code+=`
    vec3 mirror=radianceAt(parallaxR,.032+aa9).rgb;
    outgoingLight=(vec3(.003,.006,.009)+vec3(.59,.65,.69)*mirror/(1.+.44*dot(mirror,vec3(.24,.67,.09))))*studioEV;
   `;
  }else if(glass){
   code+=`
    // All the panes see the same direction, diffusion and ceiling as the paint.
    vec3 energy=radianceAt(parallaxR,pane10.y+aa9).rgb;
    float intensity=dot(energy,vec3(.255,.67,.075));
    vec3 film=energy/(1.+.133*intensity);
    float grazing=pow(1.-nv,2.);
    float strength=(.066+.133*grazing)*pane10.x;
    vec3 ink=tint10;
    float alpha=${n==='Windshield'?'pane10.z':n==='SideGlass'?'mix(.54,.913,privacyPane)*depth10.x':n==='RoofGlass'?'mix(.79,.973,privacyPane)*depth10.y':'mix(.63,.855,privacyPane)*depth10.z'};
    diffuseColor.a=clamp((alpha+(1.-alpha)*grazing)*paneDensity,.04,.999);
    // Alpha compositing changes transmission, not the energy of the specular lobe.
    vec3 reflected=film*strength*${n==='Windshield'?'.79':'1.'}/max(.27,diffuseColor.a);
    outgoingLight=(ink+reflected)*studioEV;
    // Ceramic band along the upper windshield and the two roof glass joints.
    ${n==='SideGlass'?'':`
    float seam=.2255-.158*opticP.y*opticP.y;
    float joint=abs(opticP.x+.58);
    float border=${n==='Windshield'?'min(opticP.x-seam,1.247-.272*opticP.y*opticP.y-opticP.x)':n==='RoofGlass'?'min(seam-opticP.x,joint)':'joint'};
    float frit=1.-smoothstep(${n==='Windshield'?'.043,.074':'.022,.034'},border);
     ${n==='RearGlass'||n==='RoofGlass'?`float rail=1.-smoothstep(.115,.13,joint);
    frit=max(frit,rail);
    frit=max(frit,smoothstep(.507,.558,abs(opticP.y))); `:''}
    ${n==='Windshield'||n==='RoofGlass'?`float bandRail=.6173+.080*opticP.x+.039*opticP.x*opticP.x;
    frit=max(frit,smoothstep(bandRail-.046,bandRail-.025,abs(opticP.y)));`:''}
    diffuseColor.a=mix(diffuseColor.a,.999,frit);
    outgoingLight=mix(outgoingLight,.0017+outgoingLight*.977,frit);
    `}

   `;
  }else if(wheel){
   const glossDisc=n==='Rim'||n==='Insert';
   if(glossDisc)s.fragmentShader='uniform sampler2D discHDR;\n'+s.fragmentShader;
   s.vertexShader='varying vec2 archRadial;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec2 turn12=position.xz-vec2(position.x>0.?1.4808:-1.3914,.3361);
     archRadial=(mat3(modelMatrix)*vec3(turn12.x,0.,turn12.y)).xz;
   `);
   s.fragmentShader='uniform vec2 wheelResponse;uniform sampler2D wheelHousing;uniform float wheelAtlasEnabled;varying vec2 archRadial;\n'+s.fragmentShader;
   code+=`
// World-space angular lookup stays on the arch as the wheel turns.
    // Axial position and radius stay in the original pre-rotation mesh frame.
    vec2 axle=vec2(opticP.x>0.?1.4808:-1.3914,.3361);
    vec2 uvW=opticP.xz-axle;
    float radius=length(uvW);
    vec2 radial=uvW/max(.0001,radius);
    float sideW=sign(opticP.y);
    float yW=abs(opticP.y);
    float wheelIndex=(opticP.x<0.?2.:0.)+step(sideW,0.);
    float angleW=atan(archRadial.y,archRadial.x+.0000001)*.1591549431;
    float travelW=clamp(rideDelta* (rideDelta<0.?50.:25.)+1.,0.,2.);
    float sliceW=min(1.,floor(travelW));
    float ringW=${n==='Tire1Mtl'?'1.':n==='Caliper'||n==='Rotor'||n==='HubMark'?'2.':'0.'};
    float tileW=wheelIndex*9.+ringW*3.+sliceW;
    vec2 stW=vec2(angleW,(tileW*28.+.5+27.*clamp((yW-.68)/.23,0.,1.))/1008.);
    vec4 accessW=mix(texture2D(wheelHousing,stW),texture2D(wheelHousing,stW+vec2(0.,1./36.)),travelW-sliceW);

    float inboardW=1.-smoothstep(-.46,.02,sideW*V.y);
    float outerW=smoothstep(.857,.898,yW);
    float groundW=smoothstep(.002,.106,archRadial.y+.3361);
    float silverStyle=step(.5,wheelResponse.x);
    float worldKey=blendHDR*wheelResponse.y;
    float deepW=1.-smoothstep(.774,.895,yW);
    float sleeveW=(1.-smoothstep(.839,.896,yW))*smoothstep(.195,.237,radius);
    float recessedW=${n==='Tire1Mtl'?'deepW':n==='Rim'?'max(sleeveW,.54*(1.-smoothstep(.829,.878,yW)))':n==='Rotor'||n==='Caliper'?'1.':n==='Insert'?'1.-outerW':'0.'};
    float shelteredW=clamp(max(recessedW,inboardW),0.,1.);
    float shadeW=.36+.64*diffuseAO;
    float tiltW=.5+.5*N.z;
    float evW=studioEV*(1.+worldKey*.27);
    float edge=pow(1.-nv,3.2);
    float widthW=${n==='Rim'?'.069+.048*silverStyle':n==='HubMark'?'.155':n==='Rotor'?'.412':n==='Tire1Mtl'?'.238':n==='Insert'?'.213':'.29'};
    float sideRay=sideW*R.y;
    float sideLightW=mix(accessW.b,accessW.g,smoothstep(-.52,.64,sideRay));
    float skyRayW=mix(sideLightW,accessW.r,smoothstep(.04,.91,R.z));
    float roomW=clamp(.18+1.6*accessW.a,0.,1.);
    float transmissionW=mix(.36*roomW,skyRayW,smoothstep(-.58,.02,R.z));
    // A ray escaping the barrel must pass through the outer aperture. Reject
    // lateral and inward HDR reflections but retain broad bounce from the road.
    vec2 exitW=archRadial+R.xz*(max(0.,.896-yW)/max(.055,sideRay));
    float apertureW=smoothstep(.0,.34,sideRay)*(1.-smoothstep(.184,.262,length(exitW)));
    float atlasWeight=wheelAtlasEnabled;
    float maskW=max(shelteredW,.18*(1.-outerW))*atlasWeight;
    float backW=inboardW*atlasWeight;
    float boreW=sleeveW*atlasWeight;
    overhead=mix(overhead,min(overhead,.07+.93*accessW.r),maskW);
    float diffuseW=mix(1.,.3+.7*roomW,maskW);
    ambientAccess*=diffuseW;
    float glossW=mix(1.,.10+.90*transmissionW,maskW);
    float contactW=mix(1.,.29+.71*groundW,atlasWeight);
    float blurW=${n==='Tire1Mtl'?'.215':n==='Rim'?'.335':'.105'};
    vec3 spec=radianceBlend(parallaxR,min(.96,${glossDisc?'mix(max(.208,widthW),widthW,silverStyle)':'widthW'}+blurW*maskW+aa9),worldKey).rgb;
    float spread=dot(spec,vec3(.24,.68,.08));
    vec3 steel=spec/(1.+.33*spread);
    ${glossDisc?`
    // Keep the backdrop colour and its moving highlights, low-pass the smaller
    // details. The studio strip uses the unwarped world ray, never mesh UVs.
    float discWeight=0.;
    vec3 discSpec=vec3(0.);
    if(silverStyle<.5){
      float ca=cos(studioAngle),sa=sin(studioAngle);
      vec2 dir=vec2(ca*R.x-sa*R.y,R.z);
      // The cap sits behind the spokes but in front of the barrel. Give it
      // a broader satin reflection to avoid tiny reflected patches at the roots.
      float cap=(1.-smoothstep(.054,.099,radius))*smoothstep(.822,.845,yW);
      float lod=clamp(log2(max(1.,aa9*122.)),3.45*cap,6.);
      float panel=textureLod(discHDR,.5+.5*dir,lod).r;
      float frontDisc=smoothstep(.05,.64,sideW*N.y);
      // Wheel axis stays fixed while the spokes rotate. Flag the broad faces
      // progressively at grazing angles without muting the narrow bevels.
      float broad=smoothstep(.943,.998,sideW*N.y);
      float graze=1.-smoothstep(.36,.986,abs(V.y));
      panel*=1.-.88*broad*graze;
      float escapeDisc=smoothstep(-.13,.35,sideRay);
      float exposedDisc=max(outerW,cap)*(1.-max(backW,boreW));
      discWeight=exposedDisc*(.52+.48*frontDisc);
      float power=1.;
      vec3 tint=clamp((spec+.055)/(spread+.055),vec3(.62),vec3(1.42));
      float share=0.32*wheelResponse.y;
      float flux=panel*power*(.17+.83*escapeDisc)*(.42+.58*skyRayW);
      vec3 softbox=flux*mix(vec3(1.),tint,.78*wheelResponse.y);
      discSpec=mix(softbox,spec/(1.+.28*spread),share);
      discSpec=mix(discSpec,.12*power+.23*discSpec,cap);
    }`:''}
    ${n==='Tire1Mtl'?`
     // Keep the source sidewall lettering and normal map. Tread blocks use
     // a wider, lower-energy reflection with a soft return at the contact patch.
     vec3 skyLight9=radianceBlend(N,.88,worldKey).rgb;
     vec3 rubber=diffuseColor.rgb*clamp(.72+14.*diffuseColor.g,.8,1.57);
     float shoulderW=(1.-smoothstep(.815,.903,yW))*atlasWeight;
     vec3 tread=rubber*(.106+.37*skyLight9)*diffuseW*mix(1.,.81,shoulderW);
     vec3 gloss=spec*(.031+.094*edge)/(1.+.19*spread);
     gloss*=mix(glossW,.36,.53*shoulderW)*mix(1.,.46,shoulderW);
     vec3 scatterW=rubber*(.057+.077*roomW)*shoulderW;
     outgoingLight=(tread+gloss+scatterW)*evW*shadeW*contactW*mix(1.,.68,backW);
    `:n==='Caliper'?`
     vec3 enamel=vec3(.74,.006,.009)*(.42+.44*tiltW+.22*spread);
     float shankW=smoothstep(.125,.14,radius)*(1.-smoothstep(.171,.19,radius));
     float boltW=1.-smoothstep(.0051,.0065,length(abs(uvW)-vec2(.1418,.065)));
     enamel*=.51+.48*shankW;
     enamel=mix(enamel,vec3(.037,.032,.03)+steel*.16,boltW);
     outgoingLight=(enamel*diffuseW+steel*(.034+.27*edge)*glossW)*evW*(.45+.55*diffuseAO)*mix(1.,.76,maskW);
    `:n==='Rotor'?`
     float sweep=abs(dot(radial,normalize(V.xz+vec2(.00001))));
     float grooves=.90+.10*cos(radius*3520.)*(1.-smoothstep(.0005,.0017,fwidth(radius)));
     float brake=smoothstep(.107,.111,radius);
     outgoingLight=(vec3(.008,.008,.009)*diffuseW+steel*.021*glossW)*(.54+.76*sweep)*mix(.29,1.,brake)*grooves*evW*(.56+.44*diffuseAO);
    `:n==='Insert'?`
     outgoingLight=(vec3(.003,.0036,.0046)*diffuseW+steel*(.023+.18*edge+.055*silverStyle)*glossW)*shadeW*evW;
     vec3 enamelDisc=vec3(.003,.0036,.0046)*diffuseW+discSpec*(.024+.05*edge)*glossW;
     outgoingLight=mix(outgoingLight,enamelDisc*shadeW*evW,discWeight*.83);
    `:n==='HubMark'?`
     outgoingLight=(.037+steel*(.18+.26*edge))*evW;
    `:`
     vec3 F0=mix(vec3(.091,.094,.103),vec3(.49,.53,.58),silverStyle);
     vec3 conductor=mix(F0,vec3(.94),edge);
     vec3 bounce=mix(vec3(.003,.0034,.004),vec3(.053,.056,.061),silverStyle);
     vec3 face=(bounce+conductor*spec/(1.+.085*spread))*evW*shadeW;
     vec3 polished=(bounce+discSpec*(F0+mix(.056,.24,1.-smoothstep(.92,.994,sideW*N.y))*edge))*evW*shadeW;
     face=mix(face,polished,discWeight);
     // The dark inner barrel is a separate finish on the same indexed mesh.
     vec3 inner=(vec3(.0058,.0062,.0073)*diffuseW+steel*(.006+.021*apertureW)*glossW)*evW*shadeW;
     float wellW=max(boreW,backW);
     outgoingLight=mix(face,inner,wellW);
     ambientAccess*=1.-.76*wellW;
    `}
    ${n!=='Rim'&&n!=='Tire1Mtl'?'outgoingLight=mix(outgoingLight,vec3(.0038,.004,.0045)*evW*(.61+.39*diffuseW),backW);':''}

   `;
  }else if(n==='Liner'){
   code+=`
     // A rough felt lining gets broad sky bounce. No polished clearcoat in the wheel well.
     vec3 bounce=radianceAt(N,.91).rgb;
     float sideLight=.5+.5*N.z;
     float air=.14+.69*diffuseAO+.17*overhead;
     vec3 felt=vec3(.0078,.0087,.0102)*(.48+.43*sideLight)+bounce*.0035;
     outgoingLight=(felt+vec3(.0018)*fresnel)*air*studioEV;
   `;
  }else if(n==='Diffuser'||n==='TailBed'){
   code+=`
     // Satin injection moulding and the smooth black bezel behind a separate smoke lens.
     vec3 bank=radianceAt(parallaxR,${n==='TailBed'?'.255':'.424'}).rgb;
     bank/=1.+.31*dot(bank,vec3(.23,.68,.09));
     float turnUp=.5+.5*N.z;
     float air=.22+.57*diffuseAO+.21*overhead;
     ${n==='TailBed'?`
       vec3 bezel=vec3(.010,.0095,.012)*(.68+.48*turnUp);
       outgoingLight=(bezel+bank*(.008+.068*fresnel))*air*studioEV;
     `:`
       vec3 pp=vec3(.012,.014,.017)*(.46+.96*turnUp);
       outgoingLight=(pp+bank*(.008+.059*fresnel))*air*studioEV;
       float underside=(1.-smoothstep(.235,.32,vVehicle.z-rideDelta))*smoothstep(.18,.77,-N.z);
       outgoingLight*=mix(1.,.037,underside);
     `}
   `;
  }else if(n==='RedCover'||n==='Tail_Lamp'){
   code+=`
     vec3 h=radianceAt(parallaxR,${n==='RedCover'?'lens10.z+aa9':'.246'}).rgb;
     float lum=dot(h,vec3(.21,.72,.07));
     vec3 clean=h/(1.+.28*lum);
     float stepEdge=pow(1.-nv,2.7);
     float line=opticP.z*1160.+abs(opticP.y)*54.;
     float grooves=cos(line)*(1.-smoothstep(1.4,3.1,fwidth(line)));
     ${n==='RedCover'?`
      float grazing=.012+.21*stepEdge;
      vec3 coat=h/(1.+.133*lum)*(.051+.147*stepEdge)*lens10.y;
      vec3 resin=vec3(.125,.0029,.0061)*(.28+.54*(.5+.5*N.z)+.042*grooves);
      diffuseColor.a=clamp((.211+grazing+.019*lum)*lens10.w,.08,.68);
      outgoingLight=(resin+coat/max(.22,diffuseColor.a))*studioEV;
     `:`
      vec3 prism=vec3(.244,.002,.005)*(.52+.42*(.5+.5*N.z)+.069*grooves);
      outgoingLight=(prism+clean*(.019+.15*stepEdge))*studioEV+totalEmissiveRadiance*vec3(2.73,.64,.55)*(1.+.106*grooves);
     `}
   `;
  }else if(badge){
   code+="// R13. Shared brushed silver, measured in the face of each stamped mark.\n    // The hood T is 80 mm wide, the two trunk rows 397 and 161 mm. Orient\n    // the reflection card into each local frame before the common polish.\n    vec3 cardRay=parallaxR;\n    vec2 face=vec2(opticP.y/.04,(opticP.x-1.096)/.04);\n    float plateHeight=.89;\n    bool rear=opticP.x<0.;\n    if(rear){\n       // The compact body uses the original GLB frame. The parts-ready\n       // geometry in the inspector is relative to the R13 trunk hinge\n       // (-1.668, 0, 1.121). Restore its stamped Z before fitting the face.\n       // Neither mount changes Y, so spacing identifies the row even open.\n       float stampZ=opticP.z+(opticP.z<0.?1.121:0.);\n       bool lower=opticP.y<-.266;\n       float u=lower?(opticP.y+.41228)/.0807:(opticP.y+.00104)/.19832;\n       float v=lower?(stampZ-.6942+.0012*u)/.0046:(stampZ-.90551)/.00903;\n       // The decklid is bowed laterally. The lower letters also wrap\n       // around the corner. Separate the fitted carrier from the little\n       // bevels, which should keep their own glints and dark edges.\n       vec2 yz=lower?vec2(.586*opticP.y,.169):vec2(.628*opticP.y,.259+.038*u*u);\n       plateHeight=yz.y;\n       vec3 plate=vec3(-sqrt(max(.01,1.-dot(yz,yz))),yz);\n       vec3 onAxis=reflect(vec3(1.,0.,0.),plate);\n       vec3 delta=R-onAxis;\n       float bevel=1.-smoothstep(.51,.956,dot(N,plate));\n       cardRay=vec3(-.16+.46*delta.z,.108-.139*delta.y,.998+.070*delta.z);\n       cardRay=mix(cardRay,vec3(-parallaxR.x,-parallaxR.y,parallaxR.z),bevel);\n       face=vec2(-.355*u+.265*v,27.475+.73*v);\n    }\n    vec3 curve=vec3(.065*face.y,.155*face.x,-.032*face.y);\n    vec3 polished=normalize(cardRay+curve);\n    vec3 probeRay=rear?normalize(parallaxR+vec3(0.,-curve.y,-.032*(face.y-27.475))):polished;\n    vec3 faceEnv=radianceAt(probeRay,.208).rgb;\n    vec3 ingot=faceEnv*faceEnv/(.78+faceEnv);\n    float edge=pow(1.-nv,3.);\n    vec3 alloy=vec3(.008,.009,.013)+vec3(.72,.76,.83)*ingot*(.415+.42*edge);\n    alloy+=vec3(.012,.015,.02)*(.5+.5*N.z);\n    alloy+=vec3(.26,.29,.34)*pow(max(0.,N.z),3.)*.27;\n    alloy+=vec3(.02,.023,.028);\n    float crown=dot(polished,normalize(vec3(.25,.82,.516)));\n    float glint=exp(-pow(abs((crown-.427)*10.4),2.));\n    // A vertical mounting sees a narrower slice of the sky. Let the\n    // reflected radiance colour the key, without painting a white decal.\n    float grazing=1.-smoothstep(.13,.86,plateHeight);\n    float daylight=dot(faceEnv,vec3(.21,.72,.07));\n    glint*=mix(1.,(.44+.46*smoothstep(.018,.74,daylight))*(1.-.65*0.),grazing);\n    alloy=alloy*.49+vec3(1.33,1.42,1.58)*glint;\n    outgoingLight=alloy*studioEV;\n";
  }else if(lamp){
   if(n==='Cover'||n==='Optic')code+=`
    // Fresnel, PMREM and directional HDR follow the same camera ray as glazing.
    vec3 h=radianceAt(parallaxR,lens10.z+${n==='Cover'?'0.':'.094'}+aa9).rgb;
    float intensity=dot(h,vec3(.255,.67,.075));
    vec3 clearFilm=h/(1.+.133*intensity);
    float stretch=pow(1.-nv,2.);
    float spec10=(.086+.172*stretch)*lens10.x*${n==='Cover'?'1.':'.275'};
    diffuseColor.a=clamp((diffuseColor.a*(.93+stretch)+.028*intensity)*lens10.w,.075,.68);
    vec3 hue=mix(vec3(.80,.93,1.06),vec3(1.,.98,1.),nv);
    outgoingLight=(vec3(.004,.008,.016)+hue*clearFilm*spec10/max(.218,diffuseColor.a))*studioEV;
    ${n==='Cover'?`
    float side=sign(opticP.y);
    vec3 mir=vec3(1.,side,1.);
    vec3 sampleP=opticP*mir;
    vec3 ray=V*mir;
    float glow=side>0.?guide.x:guide.y;
    if(abs(glow)>.001){
     // Short segments fit the real swept light pipe, in the rest pose of the lamp.
     vec3 pts[10]=vec3[10](vec3(2.178,.483,.606),vec3(2.139,.55,.612),vec3(2.066,.667,.6205),vec3(2.047,.701,.614),vec3(1.992,.758,.622),vec3(1.96,.782,.627),vec3(1.925,.802,.634),vec3(1.893,.816,.643),vec3(1.87,.82,.655),vec3(1.779,.83,.700));
     float rr=1.;
     for(int j=0;j<9;j++)rr=min(rr,traceGuide(sampleP,ray,pts[j],pts[j+1]));
     float scatter=abs(glow)*(.365*exp(-rr*12300.)+.077*exp(-rr*1610.));
     vec3 tint=glow>0.?vec3(.64,.83,1.):vec3(1.,.37,.033);
     float alpha=diffuseColor.a;
     diffuseColor.a+=scatter*(1.-alpha);
     outgoingLight=mix(outgoingLight,tint,scatter/diffuseColor.a);
    }`:''}
   `;
   else if(n==='Head_Lamp'||n==='High_Beam')code+=`
    vec3 h=radianceAt(parallaxR,.18).rgb;
    vec2 p=vec2(abs(opticP.y),opticP.z);
    // Separate projector cells and their dark baffles beneath the cover.
    float along=${n==='Head_Lamp'?'(p.x-.766)*23.5':'(p.x-.623)*20.8'};
    float v=(p.y-${n==='Head_Lamp'?'.663':'.652'}-(p.x-${n==='Head_Lamp'?'.766':'.623'})*.16)/.022;
    vec2 circle=vec2((fract(along+.5)-.5)*2.48,v);
    float r=length(circle);
    float ring=exp(-abs(r-.82)*11.);
    float cell=1.-smoothstep(.58,1.05,r);
    float lamp=clamp(totalEmissiveRadiance.g,0.,1.);
    vec3 projector=vec3(.009,.014,.023)+vec3(.017,.026,.038)*cell+.045*h*(.1+.23*ring+.58*cell);
    projector+=vec3(.029,.039,.056)*ring;
    vec2 aperture=circle+vec2(.24,-.43);
    float arc=exp(-abs(r-.75)*21.)*max(0.,circle.y)*.24;
    float glint=exp(-dot(aperture,aperture*vec2(7.,32.)));
    projector+=vec3(.68,.83,1.)*(arc+.64*glint)*(.33+h*.37);
    projector*=.44+.56*smoothstep(-.7,.48,circle.y);
    outgoingLight=projector*studioEV+totalEmissiveRadiance*(.012+.82*cell+.115*ring)*mix(.62,1.,lamp);
   `;
   else code+=`
    vec3 h=radianceAt(parallaxR,.23).rgb;
    outgoingLight=(vec3(.003,.004,.008)+h*${n==='LampShell'?'.0025':n==='GuideEdge'?'.013':'.011'}+fresnel*h*.008)*studioEV;
   `;
  }
  const rolloff=`
    vec3 excess=max(outgoingLight-.56,vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.56))+.44*(1.-exp(-excess/.51));
  `;
  s.fragmentShader='uniform vec4 finish10,pane10,lens10;uniform vec3 depth10,tint10;uniform float env10,studioEV,paneDensity,privacyPane;\n'+s.fragmentShader
   .replace(/\/\/ Soft highlight shoulder[\s\S]*?#include <opaque_fragment>/,code+(paint?'if(zebra.x<.5){'+rolloff+'}':rolloff)+'\n#include <opaque_fragment>');
 };
}

function finishInlet(m,uniforms,tone,status){
 shade(m,uniforms);
 const ibl=m.onBeforeCompile;
 m.customProgramCacheKey=()=> 'pharos-car-inlet-r11';
 m.onBeforeCompile=program=>{
  ibl(program);
  program.uniforms.portFinish=tone;
  program.uniforms.portState=status;
  program.vertexShader='attribute vec2 inletFinish;varying vec2 pFinish;varying vec3 pLocal;\n'+program.vertexShader.replaceAll('bakedAccess','inletAccess').replace('#include <begin_vertex>','#include <begin_vertex>\npFinish=inletFinish;pLocal=position;');
  program.fragmentShader='varying vec2 pFinish;varying vec3 pLocal;uniform vec4 portFinish;uniform vec2 portState;uniform float studioEV;\n'+program.fragmentShader.replace('// Soft highlight shoulder',`
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 eye11=normalize(cameraPosition-vVehicle);
    float grazing11=pow(1.-abs(clamp(dot(eye11,n),-1.,1.)),3.);
    float section=floor(pFinish.x+.5);
    float width=section<.5?portFinish.y:section<1.5?.52:section<2.5?.34:.195;
    vec3 spec11=radianceAt(reflect(-eye11,n),width).rgb;
    spec11/=1.+.23*dot(spec11,vec3(.2,.72,.08));
    vec3 key11=radianceAt(n,.89).rgb;
    float archShade=.52+.48*smoothstep(-.85,.82,portState.x*1.35-pLocal.y*.012-.285);
    float pocket=1.-.34*smoothstep(-.72,.53,(pLocal.y-20.)*.024);
    float insetAO=smoothstep(0.,1.,length((pLocal.xy-vec2(-2.,2.))*vec2(.014,.011)));
    float shade11=(.83+.17*n.z)*pFinish.y*archShade*studioEV;
    vec3 surface11=vec3(.025,.025,.026);
    if(section<.5){
      vec2 pixel=pLocal.xy;
      float grain=fract(sin(dot(floor(pixel*10.),vec2(91.17,17.81)))*18712.623)-.5;
      float contact11=exp(-length((pixel-vec2(-90.,34.))*vec2(.055,.115)));
      surface11=(vec3(.094,.092,.093)+.032*key11)*portFinish.x*(1.+.064*grain)*(1.-.68*contact11)*pocket*(1.-.32*insetAO)*(1.-.29*smoothstep(37.,69.,pixel.y))+spec11*(.019+grazing11*.06);
    }else if(section<1.5){
      surface11=vec3(.009,.009,.012)+spec11*(.045+.082*grazing11);
    }else if(section<2.5){
      surface11=vec3(.078,.074,.074)+.023*key11+spec11*(.054+.143*grazing11)*portFinish.z;
    }else if(section<3.5){
      surface11=(.15+spec11*.89)*vec3(.93,.88,.8);
    }else if(section>4.5)surface11=vec3(.003,.003,.004);
    outgoingLight=surface11*shade11;
    if(abs(section-4.)<.5)outgoingLight=portFinish.w*mix(vec3(.045,.59,.98),vec3(.048,.88,.39),portState.y);
    // Soft highlight shoulder`);
 };
}

// Fill the missing inner flange after GLB visibility binding. Keep all source
// indices and normals intact, including the tyre's split texture seam. The rim
// and tyre share a rotation pivot in both the inspection and tour assemblies.
function fitInnerBeads(T,model){
 for(const id of ['fl','fr','rl','rr']){
  const assembly=model.getObjectByName('wheel_'+id);
  const mesh=name=>assembly.children.find(o=>o.material?.name===name).geometry;
  const rim=mesh('Rim'),tyre=mesh('Tire1Mtl');
  const x0=id.startsWith('f')?1.4808:-1.3914,side=id.endsWith('l')?1:-1,tau=Math.PI*2;
  function edge(g,r0,n){
   const positions=g.attributes.position,points=new Map();
   for(let i=0;i<positions.count;i++){
    const p=new T.Vector3().fromBufferAttribute(positions,i);
    const dx=p.x-x0,dz=p.z-.3361;
    if(side*p.y>.689||Math.abs(Math.hypot(dx,dz)-r0)>.00025)continue;
    const angle=(Math.atan2(dz,dx)+tau+.001)%tau;
    const key=Math.round(angle*1e5);
    if(points.has(key)&&points.get(key).p.distanceTo(p)>1e-6)throw Error('Discontinuous tyre seam');
    points.set(key,{p,angle});
   }
   if(points.size!==n)throw Error('Unexpected bead '+id+' '+points.size);
   return Array.from(points.values()).sort((a,b)=>a.angle-b.angle);
  }
  const a=edge(rim,.246,128),b=edge(tyre,.2545,104),loop=a.concat(b),tri=[];
  const base=rim.attributes.position.count;
  const next=(row,i)=>i===row.length?Infinity:i+1<row.length?row[i+1].angle:row[0].angle+tau;
  // Advance whichever loop reaches the next angular boundary first. The
  // winding faces the axle, reversing when reflected to the opposite side.
  for(let i=0,j=0;i<a.length||j<b.length;){
   const inner=i%a.length,outer=a.length+j%b.length;
   const k=next(a,i)<=next(b,j)?++i%a.length:a.length+(++j%b.length);
   if(side>0)tri.push(inner,outer,k);else tri.push(outer,inner,k);
  }
  const band=new T.BufferGeometry();
  band.setFromPoints(loop.map(e=>e.p));band.setIndex(tri);band.computeVertexNormals();
  if([...band.attributes.normal.array].some((v,i)=>i%3===1&&!(v*side<-.85)))throw Error('Bad inner flange normal');
  // The small rolled edge is a hard material boundary. Its occlusion inherits
  // the stationary housing texture, with a local falloff at the rubber seat.
  const ao=new Uint8Array(loop.length*2);
  for(let i=0;i<loop.length;i++){ao[2*i]=i<a.length?173:112;ao[2*i+1]=104}
  band.setAttribute('bakedAccess',new T.BufferAttribute(ao,2,true));
  for(const [name,attr] of Object.entries(rim.attributes)){
   const add=band.attributes[name],n=attr.itemSize;
   if(!add||n!==add.itemSize)throw Error('Unrecognised wheel attribute '+name);
   const merged=new attr.array.constructor(n*(base+loop.length));
   // Read the original interleaved or normalized accessor via its public API.
   for(let i=0;i<base;i++)for(let j=0;j<n;j++)merged[i*n+j]=attr.normalized?Math.round(255*attr.getComponent(i,j)):attr.getComponent(i,j);
   merged.set(add.array,base*n);
   rim.setAttribute(name,new T.BufferAttribute(merged,n,attr.normalized));
  }
  rim.setIndex([...rim.index.array,...tri.map(k=>base+k)]);
  rim.userData.bead={id,vertices:loop.length,faces:tri.length/3,base};
  band.dispose();
 }
}

// Millimetres in the inlet plane. X goes towards the tail, Y goes up,
// Z points out of the car. The existing body cut and closed lens are retained.
function inlet11(T,model,lighting){
 const V=T.Vector3,origin=new V(-1.970,.761,.887);
 const right=new V(-1,-.194,0).normalize();
 const up=new V(-.18,.924,.337).cross(right).normalize();
 const outer=right.clone().cross(up),frame=new T.Matrix4().makeBasis(right,up,outer);
 const positions=[],faces=[],finish=[];
 const circle=(x,y,r,n=20)=>Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n;return [x+r*Math.cos(a),y+r*Math.sin(a)]});
 function path(p){const pts=p.getPoints(16);if(pts[0].equals(pts.at(-1)))pts.pop();return pts.map(a=>[a.x,a.y])}
 function scaled(poly,f,x=0,y=0){return poly.map(([a,b])=>[x+(a-x)*f,y+(b-y)*f])}
 function row(poly,z,type,level=1){
  const start=positions.length/3;
  for(const [x,y] of poly){
   positions.push(x,y,typeof z==='function'?z(x,y):z);finish.push(type,level);
  }
  return start;
 }
 function front(loop,z,type,level=1,holes=[]){
  const lines=[loop,...holes].map(arr=>arr.map(([x,y])=>new T.Vector2(x,y)));
  const triangles=T.ShapeUtils.triangulateShape(lines[0],lines.slice(1));
  const start=positions.length/3;
  for(const line of lines)row(line.map(p=>[p.x,p.y]),z,type,level);
  for(const tri of triangles)faces.push(...tri.map(i=>i+start));
 }
 // Independent sweeps keep each bevel smooth and each sharp meeting edge split.
 function sweep(type,rings){
  let prior;
  for(const [loop,z,level] of rings){
   const start=row(loop,z,type,level),n=loop.length;
   if(prior!==undefined)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    faces.push(prior+i,prior+j,start+i,start+i,prior+j,start+j);
   }
   prior=start;
  }
 }
 function edge(type,loop,x,y,profile){
  sweep(type,profile.map(([f,z,k])=>[scaled(loop,f,x,y),z,k]));
 }
 function bore(type,x,y,profile,n=20){
  sweep(type,profile.map(([r,z,k])=>[circle(x,y,r,n),z,k]));
 }
 // 0 fine grained surround, 1 rubber, 2 moulded graphite, 3 pins, 4 indicator, 5 inner shadow.
 const liner=path(new T.Path().moveTo(-139,36)
  .bezierCurveTo(-139,56,-125,66,-100,68).lineTo(45,66)
  .bezierCurveTo(58,66,65,50,65,22).bezierCurveTo(65,-15,54,-67,49,-92)
  .bezierCurveTo(24,-94,-24,-79,-64,-53).bezierCurveTo(-95,-34,-139,7,-139,36));
 const cy=8;
 // A single keyed recess. The nose of the DC handle is generated from the
 // very same outline and terminal centres, including on the approach shot.
 const profile=Array.from({length:48},(_,i)=>{
  const a=i*2*Math.PI/48,c=Math.cos(a),s=Math.sin(a);
  return [22.8*c*(1+.125*s),cy+20.6*s];
 });
 const slot=scaled(profile,1.255,0,cy);
 const pins=[[-10,cy+6.6,6.35,3.05],[10,cy+6.6,6.35,3.05],
             [-11.8,cy-6.3,3.25,1.03],[11.8,cy-6.3,3.25,1.03],[0,cy-10.1,5.53,2.62]];
 const rim=(x,y)=>-2.95-Math.pow(Math.max(0,y-29),2)*.010-Math.pow(Math.max(0,x-28),2)*.003;
 const flange=scaled(liner,.962,-26,-1);
 function rounded(x,y,w,h,r,n=4){
  const outline=[];
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=(j+i/n)*Math.PI/2;
   outline.push([x+(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(a),
                 y+(j<2?1:-1)*(h/2-r)+r*Math.sin(a)]);
  }
  return outline;
 }
 // The slot is cut through the liner. It accommodates the lid's existing
 // 12 mm outward and 9 mm vertical translation as well as the 113° rotation.
 const inset=rounded(-90.4,35.35,38.6,18.2,3);
 front(flange,-5.45,0,1,[slot,inset]);
 sweep(1,[[scaled(liner,1.055,-26,-1),-29,.29],[scaled(liner,1.025,-26,-1),rim,.68],[liner,rim,1],[flange,-5.45,.78]]);
 edge(1,inset,-90.4,35.35,[[1,-5.45,.91],[.984,-4.48,1],[.95,-4.14,1.15],[.928,-4.35,.82],[.912,-5.2,.48],[.912,-11,.11]]);
 front(scaled(inset,.912,-90.4,35.35),-11,5);
 edge(2,slot,0,cy,[[1,-5.45,.62],[.98,-4,1.14],[.954,-3.5,1.24],[.931,-3.48,1],[.908,-3.85,.71]]);
 edge(1,slot,0,cy,[[.908,-3.85,1],[.848,-5.26,.73],[.828,-6.85,.82],[.824,-11,.45],[.816,-32,.21]]);
 front(scaled(slot,.816,0,cy),-32,5,1,pins.map(([x,y,r])=>circle(x,y,r)));
 for(const [x,y,r,pin] of pins){
   const tip=r>6?-14.5:r>4?-10.8:-16;
   bore(1,x,y,[[r,-32,.32],[r-.5,-30,.63],[pin+.86,-28.7,.93],[pin+.18,-28.8,.71]]);
   const n=pin<1.5?12:16;
   bore(3,x,y,[[pin,-29,.31],[pin,tip-2.2,.8],[pin*.98,tip-2,.96]],n);
   bore(1,x,y,[[pin*.98,tip-2,.8],[pin*.98,tip-.7,.89],[pin*.87,tip-.16,1.13],[pin*.68,tip,1]],n);
   front(circle(x,y,pin*.68,n),tip,2,.62);
 }
 // Narrow glowing badge under the hinge. The two contours leave a dark cut.
 const badge=path(new T.Path().moveTo(-7.7,4.2).quadraticCurveTo(-4,5.4,-1,5.2)
  .lineTo(0,3.65).lineTo(1,5.2).quadraticCurveTo(4,5.4,7.7,4.2)
  .lineTo(5.58,2.08).quadraticCurveTo(4,3.38,1.41,3.34).lineTo(0,-7.9)
  .lineTo(-1.41,3.34).quadraticCurveTo(-4,3.38,-5.58,2.08));
 const bar=path(new T.Path().moveTo(-8.52,5.72).quadraticCurveTo(0,8.29,8.52,5.72).lineTo(8,4.74).quadraticCurveTo(0,7.06,-8,4.74));
 for(const logo of [badge,bar])front(logo.map(([x,y])=>[x-91,y+15.1]),-3.89,4);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('inletFinish',new T.Float32BufferAttribute(finish,2));
 geometry.setAttribute('inletAccess',new T.Uint8BufferAttribute(new Uint8Array(positions.length/3*2).fill(245),2,true));
 geometry.setIndex(faces);geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6});
 material.name='Recess11';material.forceSinglePass=true;
 const panel=new T.Mesh(geometry,material);
 panel.name='ChargingInset';panel.quaternion.setFromRotationMatrix(frame);panel.position.copy(origin);panel.scale.setScalar(.001);
 const body=model.getObjectByName('body');body.add(panel);
 const tone={value:new T.Vector4(1,.63,1,1)},status={value:new T.Vector2()};
 lighting.inlet(material,tone,status);
 // The moving strap and handle are absent from the underlying GLB bake.
 // Put their soft contact shadows on the liner, never on the illuminated T.
 const shadeInlet=material.onBeforeCompile;
 material.customProgramCacheKey=()=> 'pharos-single-inlet';
 material.onBeforeCompile=(shader,renderer)=>{
  shadeInlet(shader,renderer);
  const hook='outgoingLight=surface11*shade11;';
  if(!shader.fragmentShader.includes(hook))throw Error('Missing inlet shader');
  shader.fragmentShader=shader.fragmentShader.replace(hook,`
    if(section<.5){
      vec2 delta=pLocal.xy-vec2(-90.,35.);
      vec2 pad=max(abs(delta)-vec2(16.,6.),vec2(0.));
      float contact=exp(-.108*length(pad));
      float arm=exp(-length((delta+vec2(2.,10.))*vec2(.044,.032)));
      vec2 ring=(pLocal.xy-vec2(0.,8.))/vec2(28.5,25.6);
      float collar=exp(-max(length(ring)-1.,0.)*4.5);
      float plugShadow=exp(-.038*length(pLocal.xy-vec2(-6.,-9.)));
      float seated=smoothstep(.54,1.,portState.y);
      shade11*=.83*(1.-.41*contact)*(1.-.45*arm);
      shade11*=(1.-(.17+.34*seated)*collar)*(1.-.91*seated*plugShadow);
      shade11*=.61+.39*smoothstep(-92.,-12.,pLocal.y);
    }
    outgoingLight=surface11*shade11;`);
 };
 panel.userData.mate={profile,pins,cy};
 // Build the strap as a constant-radius band concentric with the original lid
 // pivot. Only the exposed arc changes. Both ends terminate inside real seats.
 const inverse=frame.clone().invert();
 const pivot=new V(-1.899,.734,.958).sub(origin).applyMatrix4(inverse).multiplyScalar(1000);
 const rise=new V(0,12,9).applyMatrix4(inverse);
 const center=-89.2,joinY=34,joinZ=-1.04;
 const radius=Math.hypot(pivot.y-joinY,joinZ-pivot.z);
 const section=rounded(0,0,29.6,8.45,1.36,4);
 const count=section.length,steps=25,ids=[],verts=[],normals=[],colors=[];
 const graphite=new T.MeshStandardMaterial({color:0x16171a,roughness:.5,metalness:.07,envMapIntensity:.38,vertexColors:true});
 graphite.name='Moulded graphite';
 // X spans the width, +Y in the section is radially out. Arc direction
 // runs from the body to the lid. Face normals do not bleed over the flats.
 for(let i=0;i<=steps;i++)for(let j=0;j<count;j++){
  const a=i*count+j,b=i*count+(j+1)%count;
  if(i<steps)ids.push(a,a+count,b,b,a+count,b+count);
  verts.push(0,0,0);normals.push(0,0,1);
  const gain=.34+.66*Math.sin(Math.PI*i/steps)**.48;
  colors.push(gain,gain,gain);
 }
 const armG=new T.BufferGeometry();
 armG.setIndex(ids);
 const points=new T.Float32BufferAttribute(verts,3),ns=new T.Float32BufferAttribute(normals,3);
 armG.setAttribute('position',points.setUsage(T.DynamicDrawUsage));
 armG.setAttribute('normal',ns.setUsage(T.DynamicDrawUsage));
 armG.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const arm=new T.Mesh(armG,graphite);arm.name='ChargingHinge';panel.add(arm);
 const mount=new T.Group();mount.name='LidMount';panel.add(mount);
 // The backing and pedestal follow the inner skin rigidly. Dimensions are in
 // millimetres in the closed cover's coordinates. The socket is below them.
 const padV=[],padI=[],padC=[];
 for(const [i,[w,h,r,z,k]] of [[45,22,5,4.3,.32],[45,22,5,1.97,.42],[44.2,21.2,4.7,1.24,.82],
   [42.4,19.4,4,.95,1.17],[38,16,3,.95,.88],[35.5,14.1,2.8,.3,.63],
   [33.4,12.2,2.2,-1.58,.96],[32.4,11.2,2,-2.04,1],[30.8,10.1,1.7,-2.17,.58]].entries()){
  const band=rounded(center,joinY,w,h,r);
  const start=padV.length/3;
  for(const [j,[x,y]] of band.entries()){
   padV.push(x-pivot.x,y-pivot.y,z-pivot.z);padC.push(k,k,k);
   if(i>0){
    const a=start+j,b=start+(j+1)%count;
    padI.push(a-count,a,b-count,a,b,b-count);
   }
  }
  if(i===8)for(let j=1;j<count-1;j++)padI.push(start,start+j+1,start+j);
 }
 const mounting=new T.BufferGeometry();
 mounting.setAttribute('position',new T.Float32BufferAttribute(padV,3));
 mounting.setAttribute('color',new T.Float32BufferAttribute(padC,3));
 mounting.setIndex(padI);mounting.computeVertexNormals();
 const foot=new T.Mesh(mounting,graphite);foot.name='HingeShoe';mount.add(foot);
 const radial=section.map(([x,y],j)=>{
   const angle=(Math.floor(j/5)+(j%5)*.25)*Math.PI/2;
   const r=radius+y;
   return {x:center+x,r,nx:Math.cos(angle),nr:Math.sin(angle),end:Math.asin((joinZ-pivot.z)/r)};
 });
 let lastProgress;
 function update(progress,connection){
  status.value.set(progress,connection);
  if(progress===lastProgress)return;
  lastProgress=progress;
  const open=progress>.001;
  for(const m of [panel,arm,foot]){m.visible=open;m.userData.closed=!open}
  if(!open)return;
  const angle=progress*113*Math.PI/180;
  const p=mount.position.copy(pivot).addScaledVector(rise,progress);
  mount.rotation.x=-angle;
  for(let j=0;j<count;j++){
   const {x,r,nx,nr,end}=radial[j];
   const start=Math.asin((-8.35-p.z)/r);
   for(let i=0;i<=steps;i++){
    const theta=start+(end+angle-start)*i/steps;
    const c=Math.cos(theta),s=Math.sin(theta),v=i*count+j;
    points.setXYZ(v,x+rise.x*progress,p.y-r*c,p.z+r*s);
    ns.setXYZ(v,nx,-nr*c,nr*s);
   }
  }
  points.needsUpdate=ns.needsUpdate=true;armG.computeBoundingSphere();
 }
 update(0,0);
 return {update,tune:v=>tone.value.set(v.portTone,v.portRough,v.portRim,v.portLight),triangles:(ids.length+padI.length+faces.length)/3};
}

// A rigid-motion overlay on the existing indexed meshes. Each control has a single
// model-space rest pose in both builds, independent of door hinges and suspension.
function makeMechanics(T,model,paint,lighting,table){
 const controls={
 "windows": [
  [
   "fl",
   "左前窗",
   0,
   100,
   0,
   "%"
  ],
  [
   "fr",
   "右前窗",
   0,
   100,
   0,
   "%"
  ],
  [
   "rl",
   "左后窗",
   0,
   100,
   0,
   "%"
  ],
  [
   "rr",
   "右后窗",
   0,
   100,
   0,
   "%"
  ]
 ],
 "port": [
  [
   "lid",
   "开盖",
   0,
   100,
   0,
   "%"
  ],
  [
   "portTone",
   "底板明度",
   0.35,
   1.8,
   1
  ],
  [
   "portRough",
   "底板粗糙度",
   0.2,
   0.95,
   0.63
  ],
  [
   "portRim",
   "孔缘反射",
   0,
   2,
   1
  ],
  [
   "portLight",
   "指示灯亮度",
   0,
   2,
   1
  ]
 ],
 "enamel": [
  [
   "metal",
   "金属度",
   0,
   1,
   0.54
  ],
  [
   "rough",
   "底漆粗糙度",
   0.05,
   0.85,
   0.255
  ],
  [
   "coat",
   "清漆强度",
   0,
   1,
   0.76
  ],
  [
   "gloss",
   "清漆粗糙度",
   0.025,
   0.6,
   0.145
  ],
  [
   "env",
   "环境反射",
   0,
   2,
   1
  ]
 ],
 "glass": [
  [
   "pane",
   "玻璃反射",
   0,
   2,
   1
  ],
  [
   "blur",
   "玻璃粗糙度",
   0.02,
   0.45,
   0.059
  ],
  [
   "wind",
   "前风挡深浅",
   0.08,
   0.99,
   0.475
  ],
  [
   "sides",
   "侧窗深浅",
   0.1,
   1.2,
   1
  ],
  [
   "roof",
   "车顶深浅",
   0.1,
   1.2,
   1
  ],
  [
   "back",
   "后窗深浅",
   0.1,
   1.2,
   1
  ]
 ],
 "lenses": [
  [
   "lamp",
   "前灯反射",
   0,
   2,
   1
  ],
  [
   "tail",
   "尾灯反射",
   0,
   2,
   1
  ],
  [
   "haze",
   "灯罩粗糙度",
   0.025,
   0.42,
   0.065
  ],
  [
   "smoke",
   "灯罩深浅",
   0.2,
   1.8,
   1
  ]
 ]
}
;
 const desc=Object.fromEntries(Object.values(controls).flat().map(row=>[row[0],row]));
 const defaults=Object.fromEntries(Object.entries(desc).map(([k,row])=>[k,row[4]]));
 defaults.tint=0x060b12;
 const v={...defaults},goal={...defaults},moves=new Map(),changed=new Set(),meshes=[],byJoint=new Map();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches, windows=['fl','fr','rl','rr'];
 const X=new T.Vector3(1,0,0),hinge=new T.Vector3(1,.194,0).normalize();
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 let wake=()=>{},moviePose=null,connect=null,root,locked=false,travel=0,lastTick=null;
 let deferredClose=false,charger=null,energized=false,notifyPower=()=>{};
 model.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.bakedAccess)return;
  meshes.push(o);
  for(const [material,attribute] of [['SideGlass','belt10'],['Trim','pin10']]){
   if(o.material.name===material){
    const d=new T.BufferAttribute(new Float32Array(o.geometry.attributes.position.count),1);
    if(attribute==='belt10')d.array.fill(1);
    o.geometry.setAttribute(attribute,d);
   }
  }
 });
 for(const rec of table){
  const o=meshes[rec.mesh],g=o.geometry,a=g.attributes;
  if(rec.size!==a.position.count||rec.mat!==o.material.name)throw Error('Unexpected motion target '+rec.mesh+' '+o.material.name);
  const labels=atob(rec.owners),groups=rec.keys.map(()=>[]);
  if(labels.length!==rec.size)throw Error('Invalid motion table');
  for(let i=0;i<rec.size;i++)groups[labels.charCodeAt(i)].push(i);
  const bound=['position','normal','tangent'].filter(k=>a[k]).map(k=>{
   const attr=a[k],base=new Float32Array(attr.count*3);
   for(let i=0;i<attr.count;i++)base.set([attr.getX(i),attr.getY(i),attr.getZ(i)],3*i);
   attr.setUsage(T.DynamicDrawUsage);
   return {attr,base,point:k==='position'};
  });
  rec.keys.forEach((name,i)=>{
   if(!name)return;
   if(name==='contacts'||name==='socket'||name==='oldArm'){for(const j of groups[i])a.pin10.setX(j,name==='contacts'?1:.5);return}
   if(!byJoint.has(name))byJoint.set(name,[]);
   byJoint.get(name).push({g,bound,list:Uint32Array.from(groups[i]),offset:rec.offset});
  });
 }
 if(byJoint.size!==5)throw Error('Incomplete window or charge lid rig');
 const inlet=inlet11(T,model,lighting);
 const temp=new T.Vector3(),q=new T.Quaternion(),offset=new T.Vector3(),pivot=new T.Vector3();
 function move(name,axis,angle,cx,cy,cz,tx=0,ty=0,tz=0){
  q.setFromAxisAngle(axis,angle*Math.PI/180);
  const pane=windows.includes(name);
  for(const {g,bound,list,offset:[x,y,z]} of byJoint.get(name)){
   pivot.set(cx-x,cy-y,cz-z);
   offset.copy(pivot).applyQuaternion(q).negate().add(pivot);offset.x+=tx;offset.y+=ty;offset.z+=tz;
   for(const {attr,base,point} of bound){
    for(const j of list){
     temp.fromArray(base,3*j);
     if(angle!==0)temp.applyQuaternion(q);
     if(point)temp.add(offset);
     attr.setXYZ(j,temp.x,temp.y,temp.z);
     if(pane&&point){
      const f=name[0]==='f',u=temp.x+x;
      const belt=f?.934-.051*u:.921-.073*u;
      g.attributes.belt10.setX(j,angle===0?1:temp.z+z-belt+.004);
     }
    }
    attr.needsUpdate=true;
   }
   if(pane)g.attributes.belt10.needsUpdate=true;
   changed.add(g);
  }
 }
 function sync(keys){
  for(const k of windows)if(keys.has(k)){
   const side=k[1]==='l'?1:-1,down=v[k]*.01;
   move(k,X,-side*down*(k[0]==='f'?17.35:17.55),0,-.544*side,.646,down*(k[0]==='f'?.09:.075));
  }
  if(keys.has('lid')){
   const amount=(moviePose??v.lid)*.01;
   move('lid',hinge,amount*113,-1.899,.734,.958,0,.012*amount,.009*amount);
   inlet.update(amount,moviePose===null?travel:connect);
  }
  for(const g of changed){g.computeBoundingBox();g.computeBoundingSphere()}
  changed.clear();
 }
 function tune(){
  paint.roughness=v.rough;paint.metalness=v.metal;paint.clearcoat=v.coat;paint.clearcoatRoughness=v.gloss;
  paint.envMapIntensity=v.env;
  lighting.tune(v);inlet.tune(v);
 }
 function enter(values,instant=false){
  const now=performance.now(),keys=new Set();
  for(const [id,n] of Object.entries(values)){
   if(id==='lid'){
    if(locked&&n!==100){deferredClose=!n;continue}
    deferredClose=!n&&travel>0;
    if(deferredClose)continue;
   }
   if(id==='tint'){v.tint=goal.tint=n;keys.add(id);continue}
   const row=desc[id];if(!row||!Number.isFinite(n))throw Error('Bad control '+id);
   goal[id]=Math.max(row[2],Math.min(row[3],n));
   if(!instant&&!reduced&&row[5]){
    moves.set(id,{start:now,a:v[id],length:id==='lid'?720:windows.includes(id)?815:480});
   }else{moves.delete(id);v[id]=goal[id];keys.add(id)}
  }
  if(keys.size){sync(keys);tune()}
  refreshUI();wake();
 }
 function tick(now){
  const dt=lastTick==null?0:Math.min(90,Math.max(0,now-lastTick));lastTick=now;
  const want=locked&&v.lid===100?1:0;
  if(!moves.size&&travel===want)return false;
  if(travel!==want){
   travel=reduced?want:Math.min(1,Math.max(0,travel+Math.sign(want-travel)*dt/760));
   inlet.update(v.lid*.01,travel);
   if(!travel&&deferredClose)enter({lid:0});
   if(energized!==(travel===1)){energized=travel===1;notifyPower(energized)}
  }
  const changed=new Set();
  for(const [id,m] of moves){
   const t=(now-m.start)/m.length;
   v[id]=m.a+(goal[id]-m.a)*ease(t);
   if(t>=1){v[id]=goal[id];moves.delete(id)}
   changed.add(id);
  }
  sync(changed);return true;
 }
 function movie(open,insertion){
  connect=insertion;if(charger)charger.visible=open===null&&travel>0;
  if(moviePose===open){inlet.update((open??v.lid)*.01,open===null?travel:connect);return}
  moviePose=open;sync(new Set(['lid']));
 }
 function release(){movie(null,null);wake()}
 // UI is shared across both viewers. Range inputs track live, buttons ease.
 let client;
 function edit(values,snap=false){enter(values,snap);client?.edit(values)}
 async function linkProject(update){
  client=settingsClient({"fl":0,"fr":0,"rl":0,"rr":0,"lid":0,"portTone":1,"portRough":0.63,"portRim":1,"portLight":1,"metal":0.54,"rough":0.255,"coat":0.76,"gloss":0.145,"env":1,"pane":1,"blur":0.059,"wind":0.475,"sides":1,"roof":1,"back":1,"lamp":1,"tail":1,"haze":0.065,"smoke":1,"Frunk":0,"Trunk":0,"Door_FL":0,"Door_FR":0,"Door_RL":0,"Door_RR":0,"mode":1,"regen":1,"creep":false,"ride":1,"damp":1,"adapt":true,"limit":90,"charge":0,"hour":22,"autoLight":true,"tint":396050,"paintHex":"#bd1028","stageTint":"#878787","cabin":0,"privacy":1,"finish":0,"exposure":0,"density":100,"mix":88,"az":0,"lampMode":2,"turn":0,"rear":true,"fog":false,"fx":true,"frequency":9,"speed":0.3,"rotation":0,"phase":0,"focusX":0,"focusY":0,"surround":65,"assistMode":2,"gap":2,"setSpeed":80,"ambientOn":true,"hue13":"#46cfff","intensity":75,"pulse":false},patch=>{
   const pose=Object.fromEntries(Object.entries(patch).filter(([k])=>Object.hasOwn(defaults,k)));
   if(Object.keys(pose).length)enter(pose,true);
   update(patch);
  });
  await client.start();
 }
 const groups={
  windows:['车窗升降','四窗独立','window10','观察侧窗'],
  port:['充电口与材质','左后','port10','充电口全景'],
  enamel:['车漆与清漆','双层反射','waist9','观察车肩'],
  glass:['车身玻璃','透光与反射','glass9','观察玻璃'],
  lenses:['车灯玻璃','前灯 · 尾灯','lens10','观察前灯']
 };
 const expanded=new Map();
 function refreshUI(){
  if(!root)return;
  for(const el of root.querySelectorAll('[data-mech]')){
   const id=el.dataset.mech,u=desc[id][5];
   el.value=goal[id];
   el.disabled=locked&&id==='lid';
   el.nextElementSibling.textContent=u?el.value+u:Number(el.value).toFixed(3);
  }
  for(const el of root.querySelectorAll('[data-action]')){
   const [id,n]=el.dataset.action.split('/');
   const on=id==='all'?windows.every(k=>goal[k]===+n):goal[id]===+n;
   if(id!=='reset')el.setAttribute('aria-pressed',String(on));
   el.disabled=locked&&id==='lid'&&n==='0';
  }
  const color=root.querySelector('[data-tint]');
  if(color){color.value='#'+goal.tint.toString(16).padStart(6,'0');color.nextElementSibling.textContent=color.value.toUpperCase()}
  const note=root.querySelector('[data-note]');
  if(note)note.textContent=locked?'模拟充电中，暂停后可以关盖。':'开盖可查看插座与触点。';
 }
 function mount(host,keys,notify,canFrame=false){
  wake=notify;
  if(!canFrame)client?.badge();
  root=host;if(!root)return;
  const button=(action,label)=>'<button type="button" data-action="'+action+'">'+label+'</button>';
  const jump=(key,title)=>'<button type="button" data-shot="'+key+'">'+title+'</button>';
  const row=([id,title,min,max,init,u])=>'<label class="adjust10"><span>'+title+'</span><input type="range" aria-label="'+title+'" data-mech="'+id+'" min="'+min+'" max="'+max+'" step="'+(u?1:.001)+'"><output></output></label>';
  const nav=items=>'<div class="quick10">'+items+'</div>';
  root.classList.add('tuner10');
  root.innerHTML=keys.map(k=>{
   const [title,hint,view,zoom]=groups[k];
   const body=controls[k];
   const open=expanded.get(k)??(k==='windows'||(!canFrame&&k==='port'));
   let text=canFrame?nav(jump(view,zoom)+(k==='port'?jump('face11','触点特写')+jump('arm11','铰链侧视'):k==='lenses'?jump('tail10','观察尾灯'):' ')):'';
   if(k==='windows')text+=nav([['0','全升'],['50','半降'],['100','全降']].map(([n,t])=>button('all/'+n,t)).join(''));
   if(k==='port')text+=nav(button('lid/100','打开口盖')+button('lid/0','关闭口盖'))+'<small data-note></small>'+body.slice(1).map(row).join('')+nav(button('reset/port','恢复充电口材质'));
   if(k==='glass')text+='<label class="adjust10">玻璃底色<input type="color" aria-label="玻璃底色" data-tint><output></output></label>';
   if(k!=='port'){
    text+=body.map(row).join('');
    if(k!=='windows')text+=nav(button('reset/'+k,'恢复默认参数'));
   }
   return '<details class="fold10" data-group="'+k+'"'+(open?' open':'')+'><summary>'+title+'<span>'+hint+'</span></summary><div class="pad10">'+text+'</div></details>';
  }).join('');
  for(const el of root.querySelectorAll('details'))el.ontoggle=()=>expanded.set(el.dataset.group,el.open);
  root.oninput=e=>{
   if(e.target.hasAttribute('data-tint'))edit({tint:parseInt(e.target.value.slice(1),16)},true);
   const k=e.target.dataset.mech;if(k)edit({[k]:Number(e.target.value)},true);
  };
  root.onclick=e=>{
   const action=e.target.closest('[data-action]')?.dataset.action;
   if(!action)return;
   e.stopPropagation();
   const [k,n]=action.split('/');
   if(k==='reset')edit({...Object.fromEntries(controls[n].filter(([id])=>id!=='lid').map(([s])=>[s,defaults[s]])),...(n==='glass'?{tint:defaults.tint}:{})});
   else if(k==='all')edit(Object.fromEntries(windows.map(s=>[s,+n])));
   else edit({[k]:+n});
  };
  refreshUI();
 }

 tune();
 return {mount,enter,connect:linkProject,save:patch=>client?.edit(patch),tick,movie,release,attach(o){charger=o},dock(z){if(charger)charger.update(travel,z)},charge(on,listener){
   notifyPower=listener;
   if(locked===on)return;
   locked=on;if(on)enter({lid:100});else if(deferredClose&&!travel)enter({lid:0});
   refreshUI();
 },info:()=>({inletTriangles:inlet.triangles,valuesUser:v.lid,values:{...v,lid:moviePose??v.lid},goal:{...goal},moving:!!moves.size||travel!==+locked,plug:connect??travel,locked,energized,
 shader:{metal:paint.metalness,rough:paint.roughness,coat:paint.clearcoat,gloss:paint.clearcoatRoughness,env:paint.envMapIntensity}})};
}

// All distances in model metres. Lens sprites have no texture or image dependencies.
function opticalRig(T,scene,model,lamps){
 const V=T.Vector3;
 const config={mode:1,turn:0,fog:false,tail:true,fx:true,gain:1};
 const all=new Map();model.traverse(o=>{if(o.isMesh&&o.material.name)all.set(o.material.name,o.material)});
 const use=(name,color,energy)=>{
   const m=all.get(name);if(!m)throw Error('Lamp material missing: '+name);
   m.emissive.set(color);m.emissiveIntensity=energy;
 };
 const body=model.getObjectByName('body');
 const set=params=>Object.assign(config,params);
 const root=new T.Group();root.name='Lamp optics';scene.add(root);
 const vertex=`varying vec3 w;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
 }`;
 const common=`uniform vec3 bulb;uniform float lengthM,spread,fall,widthY,level,bias,nearVisibility;
 varying vec3 w;
 float rayPower(vec3 p){
  float x=max(0.,p.x);
  float d=x/lengthM;
  vec2 rad=vec2(.087+widthY*x,.034+spread*x);
  vec2 r=vec2(p.y-x*bias,p.z+x*fall)/rad;
  float end=1.-smoothstep(.53,1.,d);
  float cone=.78*exp(-1.52*r.y*r.y-1.18*r.x*r.x)+1.12*exp(-4.3*r.y*r.y-3.5*r.x*r.x);
  float cap=1.-smoothstep(.34,1.05,r.y);
  return end*cone*cap*step(.0,p.x);
 }`;
 const mist=common+`
 void main(){
  vec3 dir=normalize(w-cameraPosition);
  vec3 ray=w-bulb;
  float back=min(lengthM*1.7,length(w-cameraPosition));
  vec3 safe=sign(dir+vec3(1.e-7))*max(abs(dir),vec3(.00001));
  vec3 halfBox=vec3(lengthM*.5,widthY*lengthM+.28,1.05);
  vec3 mid=vec3(lengthM*.5,0.,.13);
  vec3 a=(ray-mid+halfBox)/safe,b=(ray-mid-halfBox)/safe;
  back=min(back,min(min(max(a.x,b.x),max(a.y,b.y)),max(a.z,b.z)));
  if(back<.001)discard;
  float light=0.;
  for(int i=0;i<20;i++){
    vec3 p=ray-dir*back*(float(i)+.5)/20.;
    float cut=mix(nearVisibility,1.,smoothstep(.25,2.2,p.x));
    light+=rayPower(p)*cut*smoothstep(.0,.095,p.z+bulb.z)/(1.+.95*max(p.x,0.));
  }
  float alpha=light*back/20.*level;
  // Resolve the narrow region near the lens analytically. A finite sample
  // interval alone can easily miss the first few centimetres of a beam.
  vec3 axis=normalize(vec3(1.,bias,-fall));
  vec3 rel=cameraPosition-bulb;
  float k=dot(dir,axis),denom=max(.00001,1.-k*k);
  float alongRay=(k*dot(axis,rel)-dot(dir,rel))/denom;
  vec3 sampleP=rel+dir*alongRay;
  float s=dot(axis,sampleP);
  float d=length(sampleP-axis*s);
  float radius=.035+.059*max(0.,s);
  float core=exp(-d*d/(radius*radius)-.47*max(0.,s))*smoothstep(-.01,.12,s)
             *(1.-smoothstep(.48*lengthM,.89*lengthM,s))*step(0.,alongRay)*smoothstep(.002,.075,denom);
  float scattered=.57*(1.-exp(-alpha*4.1))+.32*core*level*nearVisibility;
  gl_FragColor=vec4(.68,.83,1.,scattered);
 }`;
 const footprint=common+`
 void main(){
  vec3 p=w-bulb;
  float x=max(0.,p.x);
  vec2 uv=vec2(p.y-bias*x,p.z+(fall+.064)*x)/vec2(.2+widthY*x*1.18,.21+spread*x*1.4);
  float core=exp(-.87*uv.x*uv.x-.63*uv.y*uv.y);
  float f=core*smoothstep(.06,1.6,x)*(1.-smoothstep(.58,1.,x/lengthM));
  gl_FragColor=vec4(.67,.83,1.,min(.46,f*level*.59));
 }`;
 const lensVertex=`varying vec2 axis;uniform float size,ratio;
 void main(){
  axis=2.*uv-1.;
  vec4 c=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.);
  float radius=clamp(.68*abs(projectionMatrix[1][1])/max(.09,c.w),.115,.72)*size;
  c.xy+=axis*vec2(1./ratio,1.)*radius*c.w;
  gl_Position=c;
 }`;
 const lensFragment=`varying vec2 axis; uniform float power;uniform vec3 tint;uniform float star;
 float ray(vec2 p,float theta,float extent){
   vec2 q=vec2(cos(theta),sin(theta));
   float along=abs(dot(p,q));
   float across=abs(dot(p,vec2(-q.y,q.x)));
   return exp(-across/(.0028+.0038*along)-along*extent)*(1.-smoothstep(.73,.98,along));
 }
 void main(){
   vec2 p=axis;float r=length(p);float a=atan(p.y,p.x);
   float halo=.3*exp(-r*5.7)+.55*exp(-r*16.)+1.45*exp(-r*r*420.);
   float rays=ray(p,.035,2.9)*.69+ray(p,1.61,6.2)*.39+ray(p,.822,5.)*.56+ray(p,2.39,5.4)*.57;
   float soft=.096*pow(abs(cos(a*4.+.16)),8.)*exp(-r*5.);
   float ring=.044*exp(-abs(r-.39)*64.);
   vec3 c=tint*(halo+star*(soft+rays+ring));
   c+=star*vec3(.21,.39,.78)*exp(-abs(p.x)*2.55-p.y*p.y*3200.)*.39;
   // Fade alpha with the halo itself when compositing on a transparent canvas.
   float luminance=max(.0001,max(c.r,max(c.g,c.b)));
   gl_FragColor=vec4(c/luminance,(1.-smoothstep(.79,1.,r))*min(1.,power*luminance));
 }`;
 const base={transparent:true,toneMapped:false,depthTest:true,depthWrite:false,blending:T.AdditiveBlending};
 function plane(geometry,material){
  const mesh=new T.Mesh(geometry,material);mesh.renderOrder=8;mesh.frustumCulled=false;mesh.visible=false;
  root.add(mesh);return mesh;
 }
 function lens(color,star){
  const uniforms={power:{value:0},size:{value:1},ratio:{value:1},tint:{value:new T.Color(color)},star:{value:star}};
  const o=plane(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...base,depthTest:false,vertexShader:lensVertex,fragmentShader:lensFragment,uniforms}));
  o.renderOrder=21;return o;
 }
 const sides=[1,-1].map(sign=>{
  const uniforms={};for(const n of ['lengthM','spread','widthY','level','fall','bias','nearVisibility'])uniforms[n]={value:0};
  uniforms.bulb={value:new V()};
  const cloud=plane(new T.BoxGeometry(),new T.ShaderMaterial({...base,side:T.BackSide,vertexShader:vertex,fragmentShader:mist,uniforms}));
  const ground=plane(new T.PlaneGeometry(),new T.ShaderMaterial({...base,side:T.DoubleSide,vertexShader:vertex,fragmentShader:footprint,uniforms}));
  ground.renderOrder=7;
  return {sign,uniforms,cloud,ground,front:lens(0xd6eeff,1),main:lens(0xd7f1ff,1),fog:lens(0xff3926,0),indicator:lens(0xffa11d,0),back:lens(0xffa11d,0)};
 });
 const dir=new V();let peak=0,last={};
 function show(mesh,cam,x,y,z,fwd,pow,size,side){
   mesh.position.set(x,y,z);dir.copy(cam.position).sub(mesh.position);
   const d=dir.length();dir.normalize();
   const facing=dir.x*fwd,planar=Math.max(0,dir.y*side);
   const f=T.MathUtils.smoothstep(facing,.28,.92)*T.MathUtils.smoothstep(dir.y*side,-.55,-.12);
   const alignment=Math.pow(Math.max(0,facing*.996+planar*.073),14.);
   const amp=pow*f*(.46+.63*alignment)*T.MathUtils.smoothstep(d,.22,.69);
   const u=mesh.material.uniforms;
   mesh.visible=amp>.002;
   u.power.value=amp;u.ratio.value=cam.aspect;u.size.value=size;
   if(mesh.material.uniforms.star.value)peak=Math.max(peak,amp);
 }
 let prevPulse;
 function pulse(t){return t%800<395}
 function update(cam,now,film=null){
  const {mode,turn,fog,tail,fx,gain}=film?{...config,...film}:config;
  const lit=mode>1,high=mode===3,wide=mode===4;
  const on=turn!==0&&pulse(now),z=body.position.z;prevPulse=on;
  const strength=(film?.factor??1);
  const beams=lit&&fx&&strength>.002;
  peak=0;
  use('Head_Lamp',0xe6f5ff,lit?(wide?1.25:2.76)*strength:0);
  all.get('Head_Lamp').color.setScalar(lit?.19:.014);
  use('High_Beam',0xf6fbff,high?3.8*strength:0);
  all.get('High_Beam').color.setScalar(high?.19:.014);
  use('Tail_Lamp',0xff1406,tail?.98*strength:.008);use('Rear_Fog',0xff1504,fog?3.8*strength:0);
  for(const {sign,cloud,uniforms:u,ground,front,main,fog:red,indicator,back} of sides){
   const left=sign>0,which=left?'L':'R',flashing=turn===3||turn===(left?1:2),blink=on&&flashing;
   const guide=all.get('Cover')?.userData.guide;
   if(guide)guide.value[left?'x':'y']=fx?(flashing?(blink?-1:0):mode?strength:0):0;
   use('Turn_F'+which,0xff6400,blink?2.55:0);
   use('Turn_R'+which,0xff8c00,blink?2.85:0);
   use(left?'Day_Running':'Running_R',blink?0xff7300:0xe5f7ff,flashing?(blink?1.75:0):mode?1.65*strength:0);
   const x=high?2.105:1.954,y=sign*(high?.61:.762);
   const L=wide?3.9:high?9.5:6.0,width=wide?.41:high?.119:.205;
   u.bulb.value.set(x,y,.642+z);u.lengthM.value=L;u.widthY.value=width;u.spread.value=wide?.082:high?.081:.103;
   u.fall.value=wide?.205:high?.029:.123;u.bias.value=sign*(wide?.135:.033);
   u.level.value=(high?1.16:wide?.71:.89)*strength*gain;
   u.nearVisibility.value=T.MathUtils.smoothstep(sign*cam.position.y/Math.max(.1,Math.hypot(cam.position.x-2.,cam.position.y)),-.66,-.19);
   cloud.visible=ground.visible=beams;
   cloud.material.depthTest=cam.position.x<2.22;
   cloud.position.set(x+L*.5,y,.772+z);cloud.scale.set(L,2*(width*L+.28),2.1);
   ground.position.set(x+L*.5,y,.012);ground.scale.set(L,2*(width*L*1.54+.24),1);
   const power=(beams?strength:0)*Math.min(1.2,gain);
   show(front,cam,1.93,.77*sign,.664+z,1,power*(high?1.2:wide?.58:.96),high?1.06:.83,sign);
   show(main,cam,2.053,.621*sign,.65+z,1,high?power*.98:0,.9,sign);
   show(red,cam,-2.273,.511*sign,.358+z,-1,fog&&fx?.53*strength:0,.285,sign);
   show(indicator,cam,2.121,.592*sign,.608+z,1,blink&&fx?.64:0,.37,sign);
   const hatch=model.getObjectByName('Trunk');
   const closed=!hatch||Math.abs(hatch.rotation.y)<.03;
   show(back,cam,-2.161,.565*sign,.912+z,-1,blink&&fx&&closed ? .76 : 0,.32,sign);
  }
  last={mode,turn,fog,tail,fx,blink:on,peak,beams,length:beams?sides[0].uniforms.lengthM.value:0};
 }
 return {set,update,config,blinkDue:t=>config.turn!==0&&prevPulse!==pulse(t),info:()=>({...last})};
}

const V=T.Vector3,box=o=>new T.Box3().setFromObject(o,true),center=o=>box(o).getCenter(new V());
function groundShadow(scene,x,y,w,h,alpha,shape=2){
  const size=128,c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),image=g.createImageData(size,size);
  for(let i=0;i<size*size;i++){
    const u=(i%size-64)/64,v=(Math.floor(i/size)-64)/64;
    const fade=clamp((.99-Math.max(Math.abs(u),Math.abs(v)))*5,0,1);
    image.data.set([2,3,8,255*alpha*fade*Math.exp(-3.8*(Math.abs(u)**shape+Math.abs(v)**shape))],i*4);
  }
  g.putImageData(image,0,0);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
  mesh.position.set(x,y,.001);scene.add(mesh);return mesh;
}
export async function initScene(el,data,onProgress){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(2.25,Math.max(1.58,devicePixelRatio)));renderer.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.05,80);
  const baked=OCCLUSION;
  const light=(x,y,z,p,c)=>{
    const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
  };
  light(3,4,8,1.12,0xfffaff);light(-3,-6,4,1.3,0xcddfff);light(6,-3,2,.41,0xeafaff);
  scene.add(new T.HemisphereLight(0xf3f8ff,0x7e8a9f,.42));
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model=(await loader.parseAsync(data,'')).scene;
  scene.add(model);const bounds=box(model),mid=bounds.getCenter(new V());
  model.position.set(-mid.x,-mid.y,-bounds.min.z);model.updateMatrixWorld(true);
  const paint=new T.MeshPhysicalMaterial({color:0xbe0b22,metalness:.54,roughness:.255,clearcoat:.76,clearcoatRoughness:.145,polygonOffset:true,polygonOffsetFactor:-.28,polygonOffsetUnits:-.32});
  const glass=new T.MeshStandardMaterial({color:0x1d2d3c,metalness:.68,roughness:.095,envMapIntensity:.47});
  const lamps={},wheels={},carBox=box(model),body=model.getObjectByName('body'),rest=body.position.z,arch=[];
  // The original glass primitive includes both headlights and passenger windows.
  // Split the forward triangles so the lamp emission is visible through its lens.
  const lens=glass.clone();lens.transparent=true;lens.opacity=.29;lens.depthWrite=false;
  model.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material,n=m.name;
    if(['Seats','Cabin','Dash','Compartments'].includes(n))o.layers.set(0);
    if(n==='Paint_Color')o.material=paint;
    else if(n==='Geodoorr2sub31Mtl'){
      const geo=o.geometry,ids=geo.index.array,base=[],cover=[];
      for(let j=0;j<ids.length;j+=3){
        const p=new V().fromBufferAttribute(geo.attributes.position,ids[j]).applyMatrix4(o.matrixWorld);
        (p.x>1.45?cover:base).push(ids[j],ids[j+1],ids[j+2]);
      }
      geo.setIndex(base.concat(cover));geo.clearGroups();
      geo.addGroup(0,base.length,0);geo.addGroup(base.length,cover.length,1);o.material=[glass,lens];
    }
    else if(n==='Cover'||n==='RedCover'){m.depthWrite=false;m.forceSinglePass=true;o.renderOrder=3}
    else if(['Windshield','SideGlass','RearGlass','RoofGlass','Optic'].includes(n)){
    m.transparent=true;m.depthWrite=n!=='Optic';m.forceSinglePass=n==='Optic';o.renderOrder=n==='Optic'?2:4;
   }
    else if(n==='Day_Running'){lamps.Day_Running=m;m.emissiveIntensity=1.8}
    else if(m.transparent)o.material=glass;
    else if(n==='Tire1Mtl'){m.color.setScalar(1.24);m.roughness=.815;m.metalness=0}
    else if(n==='Georimblurlfsub021Mtl'){m.color.setScalar(.42);m.roughness=.29;m.metalness=.81}
    else if(/cockpit|intsub|Georimblurlfsub01|Geohoodsub00021|Geodoorl2sub11/i.test(n)){
      m.map=null;m.color.setScalar(.017);m.roughness=.36;m.metalness=.25;m.emissive.set(0);
    }
    if(n==='Head_Lamp'||n==='Tail_Lamp'){lamps[n]=m;m.emissive.set(n==='Head_Lamp'?0xedfaff:0xff1607);m.metalness=.1;m.roughness=.2}
  });
  for(const id of wheelKeys){
    const group=model.getObjectByName('wheel_'+id),rubber=group.children.find(o=>o.material?.name==='Tire1Mtl');
    const v=wheels[id]=center(rubber);
    const rad=box(rubber).getSize(new V()).x/2;
    for(const m of group.children){
      const b=box(m);
      if(b.max.z>v.z+rad+.022||b.min.x<v.x-rad-.03||b.max.x>v.x+rad+.03)
        arch.push({m,z:m.position.z,scale:group.scale.z});
    }
    groundShadow(scene,v.x,v.y,.98,.52,.91);
    groundShadow(scene,v.x,v.y,.49,.42,.96,3);
  }
  groundShadow(scene,-.12,-.21,8.22,3.76,.32);
  const contact=groundShadow(scene,0,0,6.25,2.72,.70,4);
  groundShadow(scene,0,0,5.07,2.07,.72,5);
  // Metre-scale floor markings continue under the glass. The camera can see the same
  // ground from every angle, including the portion to the left of the control panel.
  const floor=new T.Mesh(new T.PlaneGeometry(95,95),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{hue:{value:new T.Color(0xf9fdff)},strength:{value:1}},
    vertexShader:`varying vec2 xy;
    void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;uniform vec3 hue;uniform float strength;
    float line(float d,float w){float a=fwidth(d);return 1.-smoothstep(w,w+max(.002,a),abs(d));}
    void main(){
      float r=length(xy*vec2(.76,1.));
      float ring=.38*line(r-2.66,.009)+.22*line(r-2.77,.005)+.12*line(r-4.1,.015);
      float wash=.16*(1.-smoothstep(1.2,3.95,r));
      gl_FragColor=vec4(hue,strength*.036*wash);
      #include <colorspace_fragment>
    }`
  }));
  floor.renderOrder=-10;scene.add(floor);
  const lighting=lightVehicle(renderer,scene,model,new Uint8Array(await baked),new Uint8Array(OPENINGS));
  const optics=opticalRig(T,scene,model,lamps);
  const mechanics=makeMechanics(T,model,paint,lighting,[{"mesh":6,"mat":"Trim","offset":[0,0,0],"size":9599,"keys":["","contacts","lid","oldArm","socket"],"owners":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="},{"mesh":19,"mat":"Reflector","offset":[0,0,0],"size":611,"keys":["","lid"],"owners":"AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="},{"mesh":21,"mat":"RedCover","offset":[0,0,0],"size":1436,"keys":["","lid"],"owners":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="},{"mesh":42,"mat":"SideGlass","offset":[0.8420000076293945,0.8059999942779541,0.6880000233650208],"size":657,"keys":["fl"],"owners":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"},{"mesh":50,"mat":"SideGlass","offset":[0.8420000076293945,-0.8059999942779541,0.6880000233650208],"size":657,"keys":["fr"],"owners":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"},{"mesh":58,"mat":"SideGlass","offset":[-0.27900001406669617,0.8059999942779541,0.6899999976158142],"size":563,"keys":["rl"],"owners":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="},{"mesh":65,"mat":"SideGlass","offset":[-0.27900001406669617,-0.8059999942779541,0.6899999976158142],"size":580,"keys":["rr"],"owners":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=="}]);
  fitInnerBeads(T,model);
  return {renderer,scene,cam,model,paint,lighting,lamps,optics,mechanics};}

const {sin,cos,PI}=Math;
const tau=PI*2;
function makeWorld(scene){
 const sun=new T.Vector3(),sky=new T.Color(),rim=new T.Color(),fog=new T.Color();
 const U={capturing:{value:0},sun:{value:sun},sky:{value:sky},rim:{value:rim},mist:{value:fog},time:{value:0},dist:{value:0},mode:{value:0}};
 function shader(main){
   return new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
    vertexShader:`varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 P;uniform vec3 sun,sky,rim,mist;uniform float time,dist,mode,capturing;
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
    if(capturing>0.){
      if(mode<1.5){
        col+=rim*(13.*pow(s,94.)+42.*pow(s,1350.));
        col+=vec3(.75,.86,1.)*(.6*h+2.5*pow(max(0.,dot(ray,normalize(vec3(.12,.6,.65)))),9.));
        col+=mix(vec3(1.,.64,.42),vec3(.72,.86,1.),mode)*1.36*exp(-abs(h-.19)*13.);
      }else if(mode>3.5){
        col+=vec3(.61,.86,1.)*(4.2*exp(-abs(h-.73)*32.)+1.9*exp(-abs(h-.54)*92.)+.4*h);
      }
    }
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
   fragmentShader:`varying vec3 w;varying vec2 pane;varying float id;uniform vec3 sky,rim,mist;uniform float mode,capturing;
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
   [0x344872,0xffbc8d,0xff974d,.97,1.46,.86], // first light
   [0x1c6991,0x9ad9e6,0xffe7be,1.05,2.28,1.28],
   [0x041026,0x081128,0xff4419,.76,.25,.18],
   [0x0d1941,0x39547c,0xff8461,.68,.58,.32],
   [0x01050d,0x051c31,0x8ceeff,.92,1,.45]
 ];
 scene.fog=new T.Fog(0x193853,36,132);
 function draw(t,id,travel,cam){
   const mode=[0,1,2,1,3,4,4,4,4][id],p=presets[mode];
   sky.set(p[0]);fog.set(p[1]);rim.set(p[2]);
   sun.set(...[[-.754,-.657,.137],[-.74,.6,.33],[0,0,1],[.22,-1,.14],[-1,0,.52]][mode]).normalize();
   scene.fog.color.copy(fog);scene.environmentIntensity=p[3];
   key.color.set(mode===0?0xffdec6:0xe3efff);key.position.set(5,3,7);key.intensity=p[4];
   edge.position.copy(sun);edge.color.set(mode===4?0x7eedff:mode===2?0x69caff:p[2]);edge.intensity=mode===0?3.2:2.2;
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
 draw.lights=[hemi,key,edge,lamp];
 const panels=[ice,warm,glow].map(m=>[m,m.color.clone()]);
 draw.capture=on=>{
   U.capturing.value=Number(on);
   for(const [m,c] of panels)m.color.copy(c).multiplyScalar(on?10:1);
 };
 return draw;
}

const partTable=[{"group":"fixed","mat":"Paint_Color","vertices":27033,"tris":51483,"parts":{"26_0":23305,"49_0":11200,"64_0":7809,"66_2":3509,"67_1":2150,"70_2":3510}},{"group":"fixed","mat":"Windshield","vertices":1056,"tris":1887,"parts":{"2_0":1887}},{"group":"fixed","mat":"SideGlass","vertices":227,"tris":263,"parts":{"48_0":263}},{"group":"fixed","mat":"RearGlass","vertices":1538,"tris":2697,"parts":{"48_0":2697}},{"group":"fixed","mat":"RoofGlass","vertices":1009,"tris":1689,"parts":{"48_0":1689}},{"group":"fixed","mat":"Window_Satin","vertices":856,"tris":1337,"parts":{"44_0":766,"66_0":66,"66_1":90,"66_3":127,"70_0":67,"70_1":90,"70_3":131}},{"group":"fixed","mat":"Trim","vertices":9599,"tris":15267,"parts":{"44_0":462,"44_1":126,"44_2":771,"47_1":80,"48_1":122,"57_0":208,"66_3":852,"67_0":1848,"67_2":1007,"70_3":848,"28_1":539,"28_3":170,"60_0":364,"60_1":67,"61_1":539,"92_0":278,"25_0":268,"25_1":842,"54_0":286,"86_0":735,"93_0":2519,"rail_seal":2336}},{"group":"fixed","mat":"Diffuser","vertices":1965,"tris":3679,"parts":{"82_0":3679}},{"group":"fixed","mat":"Liner","vertices":4771,"tris":6601,"parts":{"27_0":600,"90_0":3120,"cowl_apron":1956,"headliner_back":562,"pillar_infill":236,"parcel_top":127}},{"group":"fixed","mat":"LampShell","vertices":2639,"tris":3983,"parts":{"21_0":912,"21_2":1080,"46_0":912,"46_2":1079}},{"group":"fixed","mat":"LampFin","vertices":1440,"tris":2339,"parts":{"51_0":1739,"21_1":300,"46_1":300}},{"group":"fixed","mat":"Turn_FR","vertices":100,"tris":132,"parts":{"29_0":132}},{"group":"fixed","mat":"Turn_FL","vertices":100,"tris":132,"parts":{"94_0":132}},{"group":"fixed","mat":"Badge","vertices":514,"tris":826,"parts":{"38_0":384,"7_0":58,"39_0":326,"96_0":58}},{"group":"fixed","mat":"Head_Lamp","vertices":610,"tris":1102,"parts":{"15_0":531,"32_0":287,"74_0":284}},{"group":"fixed","mat":"High_Beam","vertices":706,"tris":1068,"parts":{"15_0":549,"32_0":258,"74_0":261}},{"group":"fixed","mat":"Day_Running","vertices":606,"tris":916,"parts":{"23_0":916}},{"group":"fixed","mat":"GuideEdge","vertices":514,"tris":722,"parts":{"23_0":722}},{"group":"fixed","mat":"Running_R","vertices":522,"tris":812,"parts":{"23_0":812}},{"group":"fixed","mat":"Reflector","vertices":611,"tris":1017,"parts":{"28_0":260,"30_0":498,"61_0":259}},{"group":"fixed","mat":"Rear_Fog","vertices":210,"tris":342,"parts":{"30_0":342}},{"group":"fixed","mat":"RedCover","vertices":1436,"tris":2856,"parts":{"24_0":496,"28_2":1180,"53_0":1180}},{"group":"fixed","mat":"Optic","vertices":1054,"tris":1940,"parts":{"33_0":1940}},{"group":"fixed","mat":"Cover","vertices":942,"tris":1578,"parts":{"45_0":1578}},{"group":"fixed","mat":"Cabin","vertices":18838,"tris":15506,"parts":{"1_0":320,"1_1":601,"1_2":188,"8_0":1260,"8_2":957,"8_3":32,"8_4":76,"8_5":63,"16_0":124,"16_1":2406,"16_2":225,"17_0":269,"17_1":8,"17_2":98,"17_4":98,"17_5":267,"41_0":414,"41_1":724,"62_0":1136,"62_1":629,"68_1":86,"68_3":212,"68_4":161,"69_0":8,"69_1":886,"69_2":212,"75_1":1045,"75_2":163,"75_3":442,"75_5":283,"80_0":1135,"83_0":270,"83_1":104,"83_2":8,"83_3":20,"85_0":367,"85_1":191,"85_2":18}},{"group":"fixed","mat":"Seats","vertices":17518,"tris":16192,"parts":{"1_4":240,"17_3":13116,"81_0":2836}},{"group":"fixed","mat":"Dash","vertices":1765,"tris":1410,"parts":{"68_0":72,"68_2":212,"68_5":73,"73_0":116,"73_1":495,"75_0":170,"75_4":272}},{"group":"fixed","mat":"Compartments","vertices":6212,"tris":4967,"parts":{"5_0":584,"5_1":104,"35_0":703,"35_1":192,"35_2":532,"35_3":270,"59_0":423,"84_0":1565,"89_0":594}},{"group":"Frunk","mat":"Paint_Color","vertices":7615,"tris":14780,"parts":{"56_0":8530,"63_0":6250}},{"group":"Frunk","mat":"Trim","vertices":255,"tris":364,"parts":{"56_1":26,"56_2":8,"56_3":320,"56_4":10}},{"group":"Frunk","mat":"Crest","vertices":2145,"tris":4149,"parts":{"63_1":4149}},{"group":"Trunk","mat":"Paint_Color","vertices":4730,"tris":9009,"parts":{"18_0":2470,"36_0":6539}},{"group":"Trunk","mat":"Trim","vertices":1123,"tris":1613,"parts":{"18_1":131,"18_2":302,"36_1":46,"36_2":143,"31_1":285,"31_2":108,"31_3":105,"76_1":284,"76_2":105,"76_3":104}},{"group":"Trunk","mat":"TailBed","vertices":1832,"tris":3378,"parts":{"31_0":1689,"76_0":1689}},{"group":"Trunk","mat":"Lettering","vertices":1901,"tris":2109,"parts":{"36_3":2109}},{"group":"Trunk","mat":"Turn_RL","vertices":112,"tris":187,"parts":{"6_0":187}},{"group":"Trunk","mat":"Turn_RR","vertices":109,"tris":186,"parts":{"12_0":186}},{"group":"Trunk","mat":"Badge","vertices":1982,"tris":3751,"parts":{"19_0":2599,"22_0":1152}},{"group":"Trunk","mat":"Reflector","vertices":349,"tris":523,"parts":{"31_4":220,"58_0":83,"76_4":220}},{"group":"Trunk","mat":"RedCover","vertices":3711,"tris":7380,"parts":{"40_0":4790,"77_0":2590}},{"group":"Trunk","mat":"Tail_Lamp","vertices":1234,"tris":2259,"parts":{"91_0":1129,"98_0":1130}},{"group":"Door_FL","mat":"Paint_Color","vertices":3733,"tris":7150,"parts":{"43_2":7150}},{"group":"Door_FL","mat":"SideGlass","vertices":657,"tris":1125,"parts":{"72_0":1125}},{"group":"Door_FL","mat":"Window_Satin","vertices":44,"tris":84,"parts":{"43_0":84}},{"group":"Door_FL","mat":"Trim","vertices":931,"tris":1617,"parts":{"43_0":1213,"43_1":404}},{"group":"Door_FL","mat":"MirrorGlass","vertices":161,"tris":220,"parts":{"43_3":220}},{"group":"Door_FL","mat":"Cabin","vertices":1263,"tris":907,"parts":{"4_0":30,"4_2":485,"4_3":69,"4_4":94,"4_5":115,"14_1":49,"14_3":65}},{"group":"Door_FL","mat":"Seats","vertices":249,"tris":260,"parts":{"4_1":260}},{"group":"Door_FL","mat":"Dash","vertices":739,"tris":599,"parts":{"14_0":356,"14_2":74,"88_0":169}},{"group":"Door_FR","mat":"Paint_Color","vertices":3869,"tris":7379,"parts":{"78_2":7379}},{"group":"Door_FR","mat":"SideGlass","vertices":657,"tris":1118,"parts":{"0_0":1118}},{"group":"Door_FR","mat":"Window_Satin","vertices":41,"tris":78,"parts":{"78_0":78}},{"group":"Door_FR","mat":"Trim","vertices":941,"tris":1620,"parts":{"78_0":1216,"78_1":404}},{"group":"Door_FR","mat":"MirrorGlass","vertices":161,"tris":220,"parts":{"78_3":220}},{"group":"Door_FR","mat":"Cabin","vertices":1260,"tris":908,"parts":{"34_1":48,"34_3":65,"42_1":488,"42_2":70,"42_3":94,"42_4":29,"42_5":114}},{"group":"Door_FR","mat":"Seats","vertices":254,"tris":260,"parts":{"42_0":260}},{"group":"Door_FR","mat":"Dash","vertices":617,"tris":543,"parts":{"34_0":302,"34_2":73,"65_0":168}},{"group":"Door_RL","mat":"Paint_Color","vertices":3441,"tris":6558,"parts":{"79_1":6558}},{"group":"Door_RL","mat":"SideGlass","vertices":563,"tris":997,"parts":{"55_0":997}},{"group":"Door_RL","mat":"Window_Satin","vertices":73,"tris":138,"parts":{"79_0":46,"79_2":92}},{"group":"Door_RL","mat":"Trim","vertices":684,"tris":1109,"parts":{"79_0":369,"79_2":740}},{"group":"Door_RL","mat":"Cabin","vertices":991,"tris":669,"parts":{"50_1":397,"50_2":61,"50_3":108,"71_1":40,"71_3":63}},{"group":"Door_RL","mat":"Seats","vertices":307,"tris":301,"parts":{"50_0":301}},{"group":"Door_RL","mat":"Dash","vertices":402,"tris":337,"parts":{"37_0":49,"71_0":214,"71_2":74}},{"group":"Door_RR","mat":"Paint_Color","vertices":3446,"tris":6560,"parts":{"11_1":6560}},{"group":"Door_RR","mat":"SideGlass","vertices":580,"tris":1008,"parts":{"97_0":1008}},{"group":"Door_RR","mat":"Window_Satin","vertices":73,"tris":138,"parts":{"11_0":48,"11_2":90}},{"group":"Door_RR","mat":"Trim","vertices":681,"tris":1107,"parts":{"11_0":367,"11_2":740}},{"group":"Door_RR","mat":"Cabin","vertices":979,"tris":668,"parts":{"3_1":397,"3_2":61,"3_3":108,"95_1":39,"95_3":63}},{"group":"Door_RR","mat":"Seats","vertices":283,"tris":300,"parts":{"3_0":300}},{"group":"Door_RR","mat":"Dash","vertices":392,"tris":336,"parts":{"20_0":49,"95_0":213,"95_2":74}},{"group":"wheel_fl","mat":"Tire1Mtl","vertices":1995,"tris":3744,"parts":{"99_0fl":3744}},{"group":"wheel_fl","mat":"Rim","vertices":3662,"tris":6204,"parts":{"loft_Rim_fl":6204}},{"group":"wheel_fl","mat":"HubMark","vertices":155,"tris":255,"parts":{"99_4fl":255}},{"group":"wheel_fl","mat":"Insert","vertices":901,"tris":1400,"parts":{"loft_Insert_fl":1400}},{"group":"wheel_fl","mat":"Rotor","vertices":704,"tris":1232,"parts":{"loft_Rotor_fl":1232}},{"group":"wheel_fl","mat":"Caliper","vertices":370,"tris":546,"parts":{"caliper_fl":546}},{"group":"wheel_fr","mat":"Tire1Mtl","vertices":1995,"tris":3744,"parts":{"99_0fr":3744}},{"group":"wheel_fr","mat":"Rim","vertices":3662,"tris":6204,"parts":{"loft_Rim_fr":6204}},{"group":"wheel_fr","mat":"HubMark","vertices":156,"tris":254,"parts":{"99_4fr":254}},{"group":"wheel_fr","mat":"Insert","vertices":901,"tris":1400,"parts":{"loft_Insert_fr":1400}},{"group":"wheel_fr","mat":"Rotor","vertices":704,"tris":1232,"parts":{"loft_Rotor_fr":1232}},{"group":"wheel_fr","mat":"Caliper","vertices":370,"tris":546,"parts":{"caliper_fr":546}},{"group":"wheel_rl","mat":"Tire1Mtl","vertices":1995,"tris":3744,"parts":{"99_0rl":3744}},{"group":"wheel_rl","mat":"Rim","vertices":3662,"tris":6204,"parts":{"loft_Rim_rl":6204}},{"group":"wheel_rl","mat":"HubMark","vertices":155,"tris":255,"parts":{"99_4rl":255}},{"group":"wheel_rl","mat":"Insert","vertices":901,"tris":1400,"parts":{"loft_Insert_rl":1400}},{"group":"wheel_rl","mat":"Rotor","vertices":704,"tris":1232,"parts":{"loft_Rotor_rl":1232}},{"group":"wheel_rl","mat":"Caliper","vertices":370,"tris":546,"parts":{"caliper_rl":546}},{"group":"wheel_rr","mat":"Tire1Mtl","vertices":1995,"tris":3744,"parts":{"99_0rr":3744}},{"group":"wheel_rr","mat":"Rim","vertices":3662,"tris":6204,"parts":{"loft_Rim_rr":6204}},{"group":"wheel_rr","mat":"HubMark","vertices":156,"tris":255,"parts":{"99_4rr":255}},{"group":"wheel_rr","mat":"Insert","vertices":901,"tris":1400,"parts":{"loft_Insert_rr":1400}},{"group":"wheel_rr","mat":"Rotor","vertices":704,"tris":1232,"parts":{"loft_Rotor_rr":1232}},{"group":"wheel_rr","mat":"Caliper","vertices":370,"tris":546,"parts":{"caliper_rr":546}}];
const foldIndex={"5.44_0":[117,147,206,218,243,466,625,630,706,716],"5.66_1":[8,87],"5.70_1":[73],"6.44_0":[0,2,3,8,9,10,11,12,13,22,27,33,37,41,44,45,47,48,52,116,154,156,157,165,176,180,191,239,241,270,302,328,342,345,355,383,398,405,449,452,457],"6.44_1":[30,32,33,68,84,85,91],"6.44_2":[2,4,86,89,217,219,220,223,228,260,267,268,435,488,527,583,588,591,592,603,605,629],"6.47_1":[26],"6.48_1":[31,109],"6.57_0":[183,196],"6.66_3":[111,235,267,317,449,463,714,720,734,736,738,748,750,751,849],"6.67_0":[46,63,103,106,113,184,200,222,237,294,310,432,446,455,492,494,496,501,506,525,696,709,714,746,754,755,780,822,951,987,993,1012,1013,1057,1171,1232,1465,1478,1479,1483,1493,1496,1523,1567,1570,1582,1627,1680,1683,1685,1724,1731,1734],"6.67_2":[36,407,804,876,957],"6.70_3":[21,109,115,117,259,312,345,346,447,451,496,499,500,514,615,695,705,825,838,846,847],"6.28_3":[156],"6.60_0":[68,211,214,216,221,223],"6.60_1":[56],"6.92_0":[85,140,185,190],"6.25_1":[84,93,264,286,316,317,327,350,357,385,388,391,392,410,411,446,499,501,510,532,540,544,553,554,609,610,671,672,679,736,752,811,813,814,819,824],"6.86_0":[9,55,77],"6.93_0":[177,178,180,182,185,186,189,190,192,195,197,314,1146,1301,1597,1872,2286,2508,2509,2510,2511,2514,2517,2518],"8.27_0":[555],"9.21_0":[812],"9.21_2":[450,489,532,601,745,831,881,902],"9.46_0":[405,613,689,690],"9.46_2":[566,709,743,779,838,840,899,900,902,956,1014,1065],"10.51_0":[714,718,724,730,733,765,1583],"10.46_1":[275],"13.39_0":[252,318,321],"14.15_0":[223],"15.15_0":[62],"16.23_0":[165,237,759,764],"17.23_0":[85,87,93,107,109,114,122,135,152,163,340,359,360,457,464,468,515,598,625,629,630,683,689,693],"18.23_0":[188],"19.30_0":[66,215,225,267,270,353,354,382],"20.30_0":[10,140,242,281,285,341],"21.24_0":[62,310,324,466,470],"21.53_0":[436],"22.33_0":[137,175,818,832,1855],"23.45_0":[1334],"24.1_0":[76],"24.1_1":[13,43,81,190,276,355,400,401,456,552,563,581],"24.1_2":[67],"24.8_2":[217,267,325],"24.8_5":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,41,42,43,44,45,46,47,48,49,50,51,52,53,54,56,57,58,59,60,61,62],"24.16_1":[216,921,922,923,929,1179,1931,2176],"24.16_2":[36,51,53,76,79,122,170,176,177,206,210,212,213,214,215,216,217,218],"24.17_0":[2,5,6,7,108,110,111,113,128,129,132,154,165,168,170,181,204,209,216,217,254,255,259],"24.17_1":[0,3],"24.17_2":[11,38,45],"24.17_5":[57,58,68,93,188,262],"24.41_0":[70,71,168,227,260,373],"24.41_1":[234,255,490,597,693,696],"24.62_0":[44,442,588,880,1045],"24.62_1":[128,263,385,402],"24.68_1":[15,28,36,42,56],"24.68_3":[28,53,54,55,58,59,77,80,81,82,83,123,125,130,151,154,171,172,177,189,201,202,207,209,211],"24.68_4":[1,2,3,4,5,6,7,9,10,12,13,20,21,22,24,25,26,27,30,31,32,34,35,36,39,40,43,44,45,46,47,48,49,50,52,53,54,56,57,58,62,66,67,74,76,82,83,84,85,87,88,89,90,91,92,93,94,95,96,97,98,102,103,104,105,106,107,108,109,110,113,114,123,124,125,127,128,129,131,133,135,137,138,143,144,145,146,147,148,150,152,156,157,158,159],"24.69_1":[164,517,559],"24.69_2":[63,187],"24.75_1":[64,116,337,386,434,852,955,990,995,996,1004,1009,1012,1014,1016,1027],"24.75_2":[33,119,122],"24.75_3":[324],"24.75_5":[58,132,242],"24.80_0":[337,345,407,554,868,890],"24.83_0":[192],"24.83_1":[45,66,77,78],"24.83_2":[0,1,6,7],"24.83_3":[1,8,9,12,13,18,19],"24.85_0":[245],"24.85_1":[2,3,25,33,59,91,99,103,112,117,120,127,128,132,133,142,153,155,181],"24.85_2":[12,13],"25.1_4":[59,106,173,222],"25.17_3":[187,737,739,1387,1937,1939,2634,2664,3756,3773,4442,4770,5216,5228,5354,5480,5888,6456,6961,6991,8083,8100,8769,9097,9543,9555,9681,9807,10215,10783,11383,12126],"25.81_0":[131,140,201,204,214,216,219,222,244,571,707,760,826,1026,1055,1057,1058,1072,1241,1272,1382,1564,1600,1612,2239,2345,2468,2472,2583,2623,2630,2642,2648,2667,2769,2781],"26.68_2":[192],"26.73_1":[216,227,411,431,467],"26.75_0":[13,46,150],"27.5_0":[52,53,54,55,56,59,64,71,83,100,103,111,112,115,135,148,150,151,152,187,197,292,305,311,313,351,352,355,356,364,430,437,439,440,445,454,459,462,463,474,494,498,501,519,522,532,535,551,553,558],"27.5_1":[4,81],"27.35_0":[168,222,633],"27.35_1":[178,190],"27.35_2":[187,247,371],"27.59_0":[9,11,26,33,36,37,38,39,40,41,42,43,44,45,46,48,49,51,52,53,54,55,62,63,64,81,83,89,90,92,93,94,95,96,97,98,99,100,101,102,104,105,106,107,108,109,110,112,113,114,117,118,119,120,121,122,123,124,127,129,204,219,222,223,238,239,240,241,243,244,245,247,248,249,252,254,255,256,257,258,259,261,262,265,274,277,278,285,286,287,289,291,297,298,299,300,302,303,304,306,307,308,309,311,313,314,315,316,318,321,322,323,324,402,404,405,406,408,409,413,415,416,418,419,421,422],"27.84_0":[36,85,376,412,475,745,866,911,1024,1039,1162,1163,1167,1168,1172,1178,1224,1238],"27.89_0":[242,485,505],"28.56_0":[163,496,588,627,658,677,679,683,736,854,894,4264,7297,7299,7336,7339,7380,7414,7436,7486,7504,7522,7549,7609,7692],"29.56_3":[20,24,26,84,87,89,104,137,174,175,179,183,226,236,248,289],"29.56_4":[2,3,9],"30.63_1":[1484,1607],"31.18_0":[1172,1852],"31.36_0":[1950,3431],"32.18_1":[51],"32.36_2":[113,140],"32.31_1":[48,49,68,90,134,191,255],"32.31_2":[3,19,20,33,58,91,106],"32.31_3":[86,90],"32.76_1":[83,98,167,170,247,262,266,283],"32.76_2":[12,31,35,46,49,60,96,98],"32.76_3":[69,103],"34.36_3":[1225,1260],"37.19_0":[1563,1564],"38.31_4":[40,41,71,120,121,171,174,200,201,207,209,210],"38.58_0":[79],"38.76_4":[15,25,26,43,55,71,72,73,77,78,79,86,87,126,140,155,197,201,207,210],"39.77_0":[166,181,226,946,947,996,1212,1335,1347,2456],"41.43_2":[542,547,559,569,576,584,603,609,612,615,621,628,632,644,655,1887,4112],"44.43_0":[95,235,454,556,578,604,610,618,623,682,689,695],"44.43_1":[36,52,104],"46.4_2":[23,28,40,62,83,84,86,89,95,96,97,101,102,116,138,321],"46.4_4":[84],"46.4_5":[52,111,112,114],"46.14_3":[0,2,3,4,5,6,8,9,10,11,12,17,18,19,21,22,23,24,25,26,27,28,30,31,32,34,36,37,38,39,40,41,42,45,46,49,50,51,52,54,57,58,59,60,61,62,63],"48.14_0":[63,76,123,128,130,148,151,153,160,175],"52.78_0":[139,229,372,469,637],"52.78_1":[35,363],"54.34_1":[12],"54.34_3":[0,1,2,3,4,5,6,7,8,9,10,12,14,15,16,17,19,20,22,23,24,25,26,27,28,29,30,31,32,33,34,38,39,40,43,44,45,46,47,48,49,51,53,54,55,56,57,58,59,60,61,62,63,64],"54.42_1":[149,217,328,352,356,360,364,366],"54.42_4":[26],"54.42_5":[108,109],"56.34_0":[98,277,293],"57.79_1":[6268],"60.79_0":[281],"61.50_1":[48,60,271,309,317],"61.50_2":[43],"61.50_3":[99],"61.71_3":[2,4,5,6,7,8,9,11,12,13,14,15,17,20,21,22,23,24,25,26,27,29,30,31,34,35,36,37,38,39,40,41,43,45,46,47,48,49,52,53,54,55,57,59,60,61],"62.50_0":[290],"63.71_0":[147,152],"64.11_1":[6273],"66.11_2":[45],"67.11_0":[79],"68.3_1":[153],"68.3_3":[98,100],"68.95_3":[0,1,2,3,4,6,7,8,9,10,11,12,13,17,19,20,22,23,24,25,26,27,28,30,31,32,34,35,36,37,38,39,40,41,42,43,45,46,47,48,49,50,52,53,54,55,56,57,58,59,60,61,62],"70.20_0":[28],"70.95_0":[144],"79.99_4fr":[195]};
// Self-contained viewer entry. build-inspect6 injects the same scene setup as panelShots.
async function start(){
 const $=id=>document.getElementById(id),all=id=>Array.from($(id).querySelectorAll('button'));
 const boxEl=$('screen'),{renderer,scene,cam,model,paint,lighting,lamps,optics,mechanics}=await initScene(boxEl,MODEL);
 const canvas=renderer.domElement;boxEl.prepend(canvas);canvas.setAttribute('aria-label','三维车身，拖动旋转');
 cam.layers.enable(1);cam.up.set(0,0,1);cam.near=.035;cam.far=515;
 const fill=new T.PointLight(0xfff8ed,.06,1.65);fill.position.set(.05,0,1.25);scene.add(fill);
 const rig=scene.children.filter(l=>l.isDirectionalLight),powers=rig.map(l=>l.intensity);
 const units=all('parts').map(btn=>({btn,node:model.getObjectByName(btn.dataset.node),current:0,dest:0}));
 const setPress=(el,b)=>el.setAttribute('aria-pressed',String(b));
 const glass=new Set();model.traverse(o=>{if(o.isMesh&&['Windshield','RearGlass','SideGlass','RoofGlass'].includes(o.material.name))glass.add(o.material)});
 const dt=()=>performance.now();
 let state,move=null,queue=false,shot='All',lampsOn=true,legacy=false,lightMode=1;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
 const deg=Math.PI/180;
 function schedule(){if(!queue){queue=true;requestAnimationFrame(render)}}
 function render(now){
  queue=false;
  if(!state)return; // The project defaults can arrive after the first resize.
  let animate=mechanics.tick(now),count=0,amount=0;
  for(const u of units){
   if(u.time!==undefined){
    const t=reduced?1:clamp((now-u.time)/820,0,1);
    u.current=lerp(u.start,u.dest,ease(t));
    if(t<1)animate=true;else delete u.time;
   }
   const {axis,openDegrees}=u.node.userData;
   u.node.rotation['xyz'[axis]]=u.current*openDegrees*deg;
   amount+=u.current;if(u.current>.001)count++;
   setPress(u.btn,u.dest>0);
  }
  $('opened').textContent=count+' / 6';
  $('angle').value=Math.round(amount*100/6);
  if(move){
   const t=reduced?1:clamp((now-move.start)/740,0,1);
   for(const k in state)state[k]=lerp(move.a[k],move.b[k],ease(t));
   if(t<1)animate=true;else move=null;
  }
  const {x,y,z,r,yaw,tilt,fov,inside}=state;
  const width=boxEl.clientWidth,height=boxEl.clientHeight;
  cam.aspect=width/height;
  cam.fov=2*Math.atan(Math.tan(fov*deg/2)*Math.max(1,1.66/cam.aspect))/deg;
  const dist=r*Math.cos(tilt);
  cam.position.set(x+Math.cos(yaw)*dist,y+Math.sin(yaw)*dist,z+r*Math.sin(tilt));
  cam.lookAt(x,y,z);cam.updateProjectionMatrix();
  rig.forEach((l,i)=>l.intensity=powers[i]*lerp(1,.09,inside));fill.intensity=lerp(.06,.17,inside);
  roadFrame(now);fxFrame(now);composite();if(animate)schedule();
 }
 function preset(name,initial=false){
  if(name!=='single')clearIsolation();
  const [pos,to,fov,mode]=views[name],d=new V(...pos).sub(new V(...to));
  const next={x:to[0],y:to[1],z:to[2],r:d.length(),yaw:Math.atan2(d.y,d.x),tilt:Math.asin(d.z/d.length()),fov,inside:mode==='inside'?1:0};
  if(initial){state=next;move=null}else{
    const diff=next.yaw-state.yaw;next.yaw=state.yaw+Math.atan2(Math.sin(diff),Math.cos(diff));
    move={a:{...state},b:next,start:dt()};
  }
  shot=name;all("macros").forEach(b=>setPress(b,b.dataset.loc===name));document.querySelectorAll('[data-area]').forEach(b=>setPress(b,b.dataset.area===shot));document.querySelectorAll('[data-shot]').forEach(btn=>setPress(btn,btn.dataset.shot===name));schedule();
 }
 function target(u,value,snap=false){
   u.start=u.current;u.time=dt();u.dest=value;
   if(snap){u.current=value;delete u.time}
   schedule();
 }
 mechanics.mount($('settings10'),['windows','port','enamel','glass','lenses'],schedule,true);
 for(const u of units)u.btn.onclick=()=>target(u,u.dest>0?0:1);
 all('groups').forEach(b=>b.onclick=()=>units.forEach((u,i)=>target(u,Number(b.dataset.set==='all'||(b.dataset.set==='four'&&i>=2)))));
 $('angle').oninput=e=>{const v=Number(e.target.value)/100;units.forEach(u=>target(u,v,true))};
 document.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.shot;preset(key);
  if(['face11','arm11','edge11'].includes(key))mechanics.enter({lid:100});
   if(/^(.*11|.*10|.*9|sunset|shoulder|flank|panorama|privacy|rearPane|tenSpoke|dish|cowl|gutter|hoodUp|baseR|cockpit|top)$/.test(key)){
    const bone=views[key][3];
    units.forEach((u,i)=>target(u,+(bone===u.node.name||i>=2&&bone===(i%2?'Right':'Left'))));
   }
  if(zebra&&/^(tyre9|tread9|left9|right9|glass9|well|tip|quarter|valance|chin|rearLow|corner|lipR|seamR)/.test(key)){lab.all=true;adjustLab()}
  if(daylight.includes(key)){night=false;refresh()}
  if(['Front','Rear','cargo','seatDoor'].includes(key)){
   const bone=views[key][3];units.forEach((u,i)=>{if(bone===u.node.name||(bone==='Left'&&i>=2&&i%2===0))target(u,1)});
  }
 });
 for(const [i,[label,color]] of [['深海蓝','#305a98'],['珍珠白','#e2e6ed'],['银灰','#878d98'],['绯红','#bd1028'],['黑色','#14171c']].entries()){
   const b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label);b.style.setProperty('--paint',color);
   $('paints').appendChild(b);b.onclick=()=>{paint.color.set(color);$('paint10').value=color;all('paints').forEach(el=>setPress(el,b===el));schedule()};if(i===3)b.click();
 }
 $('paint10').oninput=e=>{paint.color.set(e.target.value);all('paints').forEach(el=>setPress(el,false));schedule()};
let night=false,dynamic=true,testTime=null,blinkTimer=0;
 let spinning=false,heading=0,lastTick=0,originalAO=false;
 $('az').oninput=()=>{
  if(spinning)$('sweep').click();
  heading=val('az')*deg;schedule();
 };
 const satin=new Set();
 model.traverse(o=>{if(o.material?.name==='Window_Satin')satin.add(o.material)});
 $('sweep').onclick=()=>{spinning=!spinning;lastTick=0;setPress($('sweep'),spinning);$('sweep').textContent=spinning?'停止扫光':'棚灯扫光';schedule()};
 $('frame').onclick=()=>{
  originalAO=!originalAO;setPress($('frame'),originalAO);
  $('frame').textContent=originalAO?'窗框原遮蔽':'窗框已修正';
  for(const m of satin){m.userData.originalAO=originalAO;m.needsUpdate=true}
  schedule();
 };
 const sceneLights=scene.children.filter(o=>o.isHemisphereLight),softLights=sceneLights.map(m=>m.intensity);
 let env='arc',zebra=false,flowing=!reduced,phase=0,tickTime=0;
const val=id=>Number($(id).value);

// The inspector and driving film share the same exterior renderer and probe cache.
const outside=new T.Scene(),routes=makeWorld(outside);
lighting.prepare(outside,routes);

const rollingParts=[];
for(const id of wheelKeys){
 const axle=new T.Vector3(id[0]==='f'?1.4808:-1.3914,id[1]==='l'?.794646:-.794646,.3361);
 const node=model.getObjectByName('wheel_'+id);
 for(const o of node.children){
  if(!['Rim','Rotor','HubMark','Insert','Tire1Mtl'].includes(o.material?.name))continue;
  rollingParts.push([o,axle]);
 }
}
const forward=new T.Vector3(),roadNames=['晨曦','都市','隧道','海岸','夜街','充电站'];
let cabinStyle=0,privacyStyle=1;
 function trimUI(){
   all('interior').forEach((b,i)=>setPress(b,i===cabinStyle));
   all('privacy').forEach((b,i)=>setPress(b,i===privacyStyle));
   schedule()
 }
 all('interior').forEach((b,i)=>b.onclick=()=>{cabinStyle=i;trimUI()});
 all('privacy').forEach((b,i)=>b.onclick=()=>{privacyStyle=i;trimUI()});
let road=-1,finishId=0,moving=false,travel=0,roll=0,roadClock=0;
function roadFrame(now){
 const delta=roadClock?clamp((now-roadClock)*.001,0,.05):0;roadClock=now;
 if(moving&&testTime===null&&!document.hidden){travel+=delta*2.1;roll=travel/.336;schedule()}
 lighting.alloy(finishId,val('mix')/100);
 for(const [o,a]of rollingParts){
  o.rotation.y=roll;
  o.position.copy(a).sub(forward.copy(a).applyQuaternion(o.quaternion));
 }
 if(road===-1){lighting.reset();return}
 lighting.set(outside,routes,road,1,travel);
 routes(travel/2.1,road,travel,cam);
}
function composite(){
 if(road<0){renderer.render(scene,cam);return}
 const prev=renderer.autoClear;
 try{
  renderer.autoClear=false;renderer.clear();renderer.render(outside,cam);
  renderer.clearDepth();renderer.render(scene,cam);
 }finally{renderer.autoClear=prev}
}
function wheelsUI(){
 $('road').value=String(road);
 $('mix').disabled=road<0;
 $('mixText').textContent=road<0?'棚拍':val('mix')+'%';
 all('finish').forEach((b,i)=>setPress(b,finishId===i));
 $('drive').textContent=moving?'暂停滚动':'滚动演示';
 $('drive').disabled=road===5;setPress($('drive'),moving);
 $('sub').textContent=(road<0?'291,196 TRI':roadNames[road])+'　 /　 '+['灯光关闭','日间行车灯','近光灯','远光灯','雾天宽光模拟'][lightMode];
}
function route(id){
 road=id;travel=roll=roadClock=0;
 if(road===5)moving=false;
 refresh();
}
$('road').onchange=()=>{night=false;route(+$('road').value)};
$('wellMask').onclick=()=>{
  lab.noAtlas=!lab.noAtlas;
  setPress($('wellMask'),!lab.noAtlas);
  $('wellMask').textContent=lab.noAtlas?'轮腔遮蔽对照 · 关':'轮腔遮蔽对照 · 开';
  adjustLab();
 };
 $('drive').onclick=()=>{moving=!moving;roadClock=0;refresh()};
$('mix').oninput=()=>{wheelsUI();schedule()};
all('finish').forEach((b,i)=>b.onclick=()=>{finishId=i;wheelsUI();schedule()});
all('macros').forEach(b=>b.onclick=()=>{
 const key=b.dataset.loc;preset(key);
 units.forEach((u,i)=>target(u,+(views[key][3]===(i%2?'Right':'Left')&&i>=2)));
});

// Standalone laboratory state. The driving scene keeps its own full PBR pipeline.
 const skyTest={value:1};
 const lab={mode:1,all:false,faces:false,ao:true,maps:true,wire:false,pick:false};
 const scanCtrl={value:new T.Vector4()},scanBands={value:new T.Vector3()},maskLab={value:0};
 const catalog=new Map(),meshes=[],overlay=[];
 model.traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial||!o.geometry.attributes.bakedAccess)return;
  const m=o.material;meshes.push(o);
  const band=o.geometry.userData.bead;
  if(band){
   const slot=partTable[meshes.length-1];
   slot.vertices+=band.vertices;slot.tris+=band.faces;
   slot.parts['inner_bead_'+band.id]=band.faces;
  }
  if(catalog.has(m))return;
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey;
  const isPaint=m===paint,inner=['Cabin','Seats','Dash','Compartments'].includes(m.name);
  catalog.set(m,{ao:m.aoMap,normal:m.normalMap});
  m.customProgramCacheKey=()=>key.call(m)+'-shape5-'+(isPaint?'paint':inner?'in':m.name==='Trim'?'trim':'part');
  m.onBeforeCompile=s=>{
   compile.call(m,s);
   s.uniforms.scanCtrl=scanCtrl;s.uniforms.skyTest=skyTest;s.uniforms.scanBands=scanBands;s.uniforms.maskLab=maskLab;
   const a='uniform vec4 scanCtrl;uniform vec3 scanBands; uniform float maskLab;\n';
   const diag=`
    {
     float mode5=scanCtrl.x;
     vec3 nf5=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
     vec3 sn5=inverseTransformDirection(scanCtrl.z>.5?nf5:normal,viewMatrix);
     vec3 ev5=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     vec3 rr5=reflect(-ev5,sn5);
     vec3 axis5=vec3(normalize(vec2(1.,1.))*sin(scanBands.y),cos(scanBands.y));
     float u5=dot(rr5,axis5);
     if(mode5>1.5)u5=dot(sn5,axis5);
     if(mode5>2.5)u5=dot(rr5,axis5);
     float t5=u5*scanBands.x+scanBands.z;
     float fw5=max(.0001,fwidth(t5));
     float d5=abs(fract(t5)-.5);
     float line5=1.-smoothstep(.25-fw5*.53,.25+fw5*.53,d5);
     line5=mix(line5,.5,smoothstep(.36,1.04,fw5));
     vec3 alt5=mix(vec3(.003,.006,.011),vec3(.98,.99,1.),line5);
     if(mode5>2.5){
      // Smooth, asymmetric reflection strip, with a feathered shoulder.
      float card5=exp(-pow(d5/.135,2.))+.15*exp(-pow(d5/.29,2.));
      card5=mix(card5,.30,smoothstep(.27,.77,fw5));
      alt5=vec3(.006,.012,.02)+vec3(.69,.88,1.)*card5;
     }
     if(mode5>3.5){
      // View-dependent normal change per metre. No G2 or radius inference.
      vec3 dx5=dFdx(vViewPosition),dy5=dFdy(vViewPosition);
      vec3 nx5=dFdx(sn5),ny5=dFdy(sn5);
      float g5=sqrt((dot(nx5,nx5)+dot(ny5,ny5))/max(1e-13,dot(dx5,dx5)+dot(dy5,dy5)));
      float k5=clamp(log2(1.+g5)*.136,0.,1.);
      alt5=mix(vec3(.006,.025,.077),vec3(.014,.54,.53),smoothstep(0.,.49,k5));
      alt5=mix(alt5,vec3(1.,.39,.04),smoothstep(.49,.79,k5));
      alt5=mix(alt5,vec3(1.,.029,.067),smoothstep(.79,1.,k5));
     }
     if(mode5>.5&&(${isPaint?'true':'scanCtrl.y>.5'})){
      outgoingLight=alt5;
      diffuseColor.a=1.;
     }
     if(mode5>4.5){
       // RedCover is transparent in normal use. Expose the backing in the AO readout too.
       outgoingLight=vec3(clamp(${inner?'sky*localAO':'ambientAccess*.74+overhead*.26'},0.,1.));
       diffuseColor.a=${m.name==='RedCover'||m.name==='Cover'?'0.':'1.'};
     }
     if(maskLab>4.5){
        outgoingLight=${m.name==='Cover'?'vec3(1.,0.,0.)':m.name==='RedCover'?'vec3(0.,1.,0.)':m.name==='RoofGlass'?'vec3(0.,0.,1.)':m.name==='RearGlass'?'vec3(1.,1.,0.)':'vec3(0.)'};
        diffuseColor.a=1.;
      }else if(maskLab>3.5){
       // Per-fragment material ID, including the outboard lip on the actual die-cast part.
       outgoingLight=${isPaint?'vec3(1.,0.,0.)':m.name==='Windshield'?'vec3(0.,1.,0.)':m.name==='SideGlass'?'vec3(0.,0.,1.)':m.name==='MirrorGlass'?'vec3(1.,1.,0.)':m.name==='Tire1Mtl'?'vec3(0.,1.,1.)':m.name==='Rim'?'vec3(1.,step(.253,length(opticP.xz-vec2(opticP.x>0.?1.4808:-1.3914,.3361))),1.)':'vec3(0.)'};
       diffuseColor.a=1.;
     }else if(maskLab>2.5){
       outgoingLight=${m.name==='Liner'?'vec3(1.,0.,0.)':m.name==='Diffuser'?'vec3(0.,1.,0.)':m.name==='TailBed'?'vec3(0.,0.,1.)':'vec3(0.)'};
       diffuseColor.a=${m.name==='RedCover'?'0.':'1.'};
     }else if(maskLab>1.5){
       outgoingLight=${m.name==='Rim'?'vec3(1.,0.,0.)':m.name==='Insert'?'vec3(0.,1.,0.)':m.name==='Caliper'?'vec3(0.,0.,1.)':m.name==='Rotor'?'vec3(1.,1.,0.)':'vec3(0.)'};
       diffuseColor.a=1.;
     }else if(maskLab>.5){
      outgoingLight=${isPaint?'vec3(1.,0.,0.)':inner?'vec3(0.,1.,0.)':m.name==='Trim'?'vec3(0.,0.,1.)':'vec3(0.)'};
      diffuseColor.a=1.;
     }
    }
   `;
   s.fragmentShader=a+'uniform float skyTest;\n'+s.fragmentShader.replace('c.rgb*=mix(1.,overhead,fromAbove);','c.rgb*=mix(1.,overhead,fromAbove)*skyTest;').replace('readAccess();','readAccess(); if(scanCtrl.w<.5){ambientAccess=1.;overhead=1.;}')
    .replace('smoothstep(.025,.82,localAccess)','(scanCtrl.w<.5?1.:smoothstep(.025,.82,localAccess))')
    .replace('#include <opaque_fragment>',diag+'\n#include <opaque_fragment>');
  };
  m.needsUpdate=true;
 });
 function setWire(){
  if(lab.wire&&!overlay.length){
   const ink=new T.MeshBasicMaterial({wireframe:true,color:0xfa7432,depthWrite:false,transparent:true,opacity:.76,toneMapped:false});
   ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=.000009*gl_Position.w;')};
   for(const obj of meshes){
    const item=new T.Mesh(obj.geometry,ink);item.raycast=()=>{};item.renderOrder=7;
    obj.add(item);overlay.push(item);
   }
  }
  overlay.forEach(o=>o.visible=lab.wire&&(lab.all||o.parent.material===paint||o.parent.material.name==='Trim'));
 }
 function adjustLab(){
  lighting.archMask(lab.ao&&!lab.noAtlas);
  for(const [m,original]of catalog){
   const ao=lab.ao?original.ao:null,normal=lab.maps?original.normal:null;
   if(m.aoMap!==ao||m.normalMap!==normal){m.aoMap=ao;m.normalMap=normal;m.needsUpdate=true}
  }
  setWire();
  for(const k of ['wire','pick','faces','all','maps','ao'])setPress($('lab-'+k),lab[k]);
  $('lab-all').textContent=lab.all?'全部材质':'仅车漆';
  $('lab-faces').textContent=lab.faces?'三角面法线':'插值法线';
  setPress($('checkAO'),lab.ao);$('checkAO').textContent=lab.ao?'遮蔽开':'遮蔽关';
  $('lab-ao').textContent=lab.ao?'AO 开':'AO 关';
  $('lab-maps').textContent=lab.maps?'法线贴图 开':'法线贴图 关';
  document.querySelectorAll('[data-field]').forEach(el=>setPress(el,+el.dataset.field===lab.mode));
  $('lesson').textContent=['','沿折边缓慢扫过，换方向复查拐点。','等照度线按法线和固定方向的夹角分带。','柔光带便于观察大面起伏和肩线走向。','蓝 → 青 → 橙红表示屏幕邻域的法线变化由缓到急。倒角也会变红。','越暗代表遮蔽越强。按 74% 环境可见度和 26% 顶光可见度显示，隐藏透明灯罩以查看衬底。'][lab.mode];
  $('stripePanel').classList.toggle('heat',lab.mode>=4);
  canvas.style.cursor=lab.pick?'crosshair':'grab';
  if(!lab.pick)$('sample').hidden=true;
  schedule();
 }
 for(const k of ['wire','pick','faces','all','maps','ao'])$('lab-'+k).onclick=()=>{
  lab[k]=!lab[k];adjustLab();
 };
 document.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{lab.mode=+b.dataset.field;if(lab.mode===5){lab.ao=true;lab.all=true}adjustLab()});
 document.querySelectorAll('[data-deg]').forEach(b=>b.onclick=()=>{$('rotation').value=b.dataset.deg;zPanel()});
 function pass5(){
  scanCtrl.value.set(zebra?lab.mode:0,+lab.all,+lab.faces,+lab.ao);
  scanBands.value.set(val('frequency'),val('rotation')*Math.PI/180,phase);
  $('scopeRead').hidden=!zebra;
  if(zebra)$('scopeRead').textContent=lab.mode===5?(lab.ao?'遮蔽灰度　/　暗处受遮挡':'遮蔽关闭'):['','反射线','等照度线','柔光带','法线变化'][lab.mode]+'　/　'+(lab.mode===4?'局部相对值':val('rotation')+'°　·　'+val('frequency'))+'　/　'+(lab.faces?'面法线':'插值法线');
 }
 // Bind a clicked triangle to its exact primitive range, independent of draw order.
 function sampleAt(e){
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);
  const hit=ray.intersectObjects(meshes,false).find(q=>q.object.visible);
  const out=$('sample');out.hidden=false;
  if(!hit){out.textContent='请点击车身上的一个三角面';return}
  const {object:o,face,faceIndex:i}=hit,geo=o.geometry,m=o.material;
  const label=m===paint?'Paint_Color':m.name;
  const slot=partTable[meshes.indexOf(o)];
  let cursor=0,name='—',id=i;
  if(slot)for(const [key,count]of Object.entries(slot.parts)){
   if(i<cursor+count){name=key;id=i-cursor;break}cursor+=count;
  }
  const [a,b,c]=[face.a,face.b,face.c].map(j=>new V().fromBufferAttribute(geo.attributes.position,j));
  const vert=[face.a,face.b,face.c].map(j=>new V().fromBufferAttribute(geo.attributes.normal,j));
  const tri=new T.Triangle(a,b,c),area=tri.getArea(),span=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));
  const ratio=span*span/Math.max(1e-15,area*2);
  const bend=Math.max(...vert.map(n=>n.angleTo(face.normal)/deg));
  const orig=catalog.get(m);
  out.textContent=[(slot?.group||o.parent.name)+'   /   '+label+'   ·   '+name+'  #'+id,
   '最长边 '+(span*1000).toFixed(2)+' mm　长高比 '+ratio.toFixed(1)+'　法线最大夹角 '+bend.toFixed(1)+'°',
   '顶点遮蔽 '+(lab.ao?'开':'关')+'　AO 图 '+(orig.ao?lab.ao?'开':'关':'无')+'　法线图 '+(orig.normal?lab.maps?'开':'关':'无')].join('\n');
 }
 let downAt=null;
 canvas.addEventListener('pointerdown',e=>downAt=[e.clientX,e.clientY]);
 canvas.addEventListener('click',e=>{if(lab.pick&&downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<5)sampleAt(e)});
 adjustLab();

// An audit link uses the node traversal order and the exact index range in model.json.
 let isolated=null;
 const shadowMeshes=scene.children.filter(m=>m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.material.isMeshBasicMaterial);
 function localFrame(){
  if(!isolated)return;
  if(isolated.near){
   isolated.near=false;views.single=isolated.home;$('closest').textContent='局部放大';preset('single',true);return;
  }
  const {obj,start,length,suspect}=isolated,geo=obj.geometry;
  let best=0,view;
  const faces=suspect.length?suspect:Array.from({length},(_,i)=>i);
  for(const f of faces){
   const [a,b,c]=[0,1,2].map(j=>new V().fromBufferAttribute(geo.attributes.position,geo.index.getX((start+f)*3+j)).applyMatrix4(obj.matrixWorld));
   const t=new T.Triangle(a,b,c),area=t.getArea();
   if(area<=best)continue;
   const center=t.getMidpoint(new V()),direction=t.getNormal(new V()),d=Math.max(.004,Math.min(.5,Math.sqrt(area)*11));
   direction.z=Math.max(-.16,direction.z);if(direction.length()<.5)direction.set(.6,.74,.3);
   best=area;view=[direction.normalize().multiplyScalar(d).add(center).toArray(),center.toArray(),21,'',0xbd1028];
  }
  if(!view)return;
  views.single=view;isolated.near=true;$('closest').textContent='查看整件';cam.near=.0001;preset('single',true);
 }
 $('closest').onclick=localFrame;
 function clearIsolation(){
  if(!isolated)return;
  isolated.obj.geometry.setDrawRange(0,Infinity);
  meshes.forEach(m=>m.visible=true);shadowMeshes.forEach(m=>m.visible=true);
  if(isolated.hints){const q=isolated.hints;q.removeFromParent();q.geometry.dispose();q.material.dispose()}
  $('returnBody').hidden=true;isolated=null;cam.near=.035;schedule()
 }
 function isolate(id){
  clearIsolation();
  const [p,key]=id.split('.'),obj=meshes[+p],row=partTable[+p];
  if(!obj||!row||!Object.hasOwn(row.parts,key))return false;
  const geo=obj.geometry;
  if(row.tris*3!==geo.index.count||row.vertices!==geo.attributes.position.count)throw Error('原始索引不匹配 '+p);
  let start=0;
  for(const [k,n]of Object.entries(row.parts)){if(k===key)break;start+=n}
  meshes.forEach(m=>m.visible=m===obj);
  const length=row.parts[key];geo.setDrawRange(3*start,3*length);
  const bounds=new T.Box3(),v=new V();
  model.updateMatrixWorld(true);
  for(let j=start*3;j<(start+length)*3;j++){
   bounds.expandByPoint(v.fromBufferAttribute(geo.attributes.position,geo.index.getX(j)).applyMatrix4(obj.matrixWorld));
  }
  const center=bounds.getCenter(new V()),size=bounds.getSize(new V()),r=Math.max(.025,size.length());
  const delta=new V(center.x*.81,center.y*1.7,.44);
  if(delta.length()<.6)delta.set(1,.81,.55);
  delta.normalize().multiplyScalar(r*2.38);
  const suspect=foldIndex[id]||[];
  let hints=null;
  if(suspect.length){
   const data=new T.BufferGeometry();data.setAttribute('position',geo.attributes.position);
   data.setIndex(suspect.flatMap(i=>[0,1,2].map(b=>geo.index.getX((start+i)*3+b))));
   hints=new T.Mesh(data,new T.MeshBasicMaterial({color:0xff2e5f,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false}));
   hints.renderOrder=8;hints.raycast=()=>{};obj.add(hints)
  }
  shadowMeshes.forEach(m=>m.visible=false);
  $('closest').textContent='局部放大';isolated={id,obj,hints,start,length,suspect};cam.near=clamp(r*.01,.0004,.035);
  views.single=[center.clone().add(delta).toArray(),center.toArray(),27,'',0xbd1028];
  lab.all=true;lab.pick=true;lab.wire=false;
  $('returnBody').hidden=false;
  $('piece').textContent=row.group+' / '+row.mat+'   ·   '+key+'   ·   '+length+' TRI';
  $('mark').hidden=!hints;$('mark').textContent='标出朝向疑点 '+suspect.length;
  setPress($('mark'),true);
  lightMode=0;optics.set({turn:0,fog:false,tail:false,fx:false});
  isolated.home=views.single;refresh();adjustLab();preset('single',true);if(r<.22)localFrame();return true;
 }
 $('mark').onclick=()=>{const h=isolated?.hints;if(h){h.visible=!h.visible;setPress($('mark'),h.visible);schedule()}};
 $('backBody').onclick=()=>{clearIsolation();lab.all=false;lab.pick=false;adjustLab();preset('All');refresh()};

document.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{
 preset(b.dataset.area);
 units.forEach(u=>target(u,0));lab.all=b.dataset.area.startsWith('handle');adjustLab()
});
function zPanel(){
 boxEl.classList.toggle('study',zebra);
 setPress($('zebra'),zebra);$('zebra').textContent=zebra?'返回材质':'曲面检查';
 $('stripePanel').hidden=!zebra;$('normalPanel').hidden=zebra;
 $('flow').textContent=flowing?'暂停流动':'开始流动';
 $('evText').textContent=val('exposure').toFixed(2)+' EV';
 $('glassText').textContent=val('density')+'%';
 $('freqText').textContent=val('frequency');
 $('rotText').textContent=val('rotation')+'°';
 $('rateText').textContent=val('speed').toFixed(2);
 $('phaseText').textContent=Math.round(100*phase)+'%';
 schedule();
}
$('zebra').onclick=()=>{zebra=!zebra;tickTime=0;if(!zebra&&lab.mode===5){lab.mode=1;adjustLab()}
 if(zebra&&/^(tyre9|tread9|left9|right9|glass9|well|tip|quarter|valance|chin|rearLow|corner|lipR|rim|wheel|spoke|tail|seatDoor|seamR|post|rail|glassEdge)/.test(shot)){lab.all=true;adjustLab()}
 zPanel()};
$('flow').onclick=()=>{flowing=!flowing;tickTime=0;zPanel()};
$('resetZ').onclick=()=>{phase=0;$('phase').value='0';$('frequency').value='9';$('speed').value='.3';$('rotation').value='0';zPanel()};
$('framing').onclick=()=>preset('hero9');
for(const id of ['exposure','density','speed','frequency','rotation','phase'])$(id).oninput=()=>{
 if(id==='phase'){flowing=false;phase=val('phase')/1000}
 zPanel();
};
document.querySelectorAll('[data-env]').forEach(b=>b.onclick=()=>{night=false;env=b.dataset.env;route(-1)});
function lightFrame(now){
 const delta=tickTime?Math.min(.08,(now-tickTime)/1000):0;tickTime=now;
 if(zebra&&lab.mode<4&&flowing&&val('speed')!==0&&testTime===null){
  phase=(phase+delta*val('speed')+1)%1;
  $('phase').value=Math.round(phase*1000);
  $('phaseText').textContent=Math.round(100*phase)+'%';schedule()
 }
 lighting.trim(cabinStyle,privacyStyle);
 const tint=$('stageTint').value;
 boxEl.style.setProperty('--stage',tint);$('stageValue').textContent=tint.toUpperCase();
 lighting.backdrop(env==='arc'?tint:'#d4dfeb');
 lighting.studio(2**val('exposure')*(night?.212:env==='arc'?.69:.97),val('density')/100);
 pass5();
}
canvas.ondblclick=e=>{
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);
 const pt=ray.intersectObject(model,true).find(v=>v.object.isMesh&&v.object.visible);
 if(!pt)return;
 manual();const dest={...state,x:pt.point.x,y:pt.point.y,z:pt.point.z,r:clamp(Math.min(pt.distance*.52,1.75),isolated?.002:.14,4.1),fov:clamp(state.fov,11,24)};
 move={a:{...state},b:dest,start:dt()};schedule();
};
zPanel();

 function refresh(){
  wheelsUI();boxEl.classList.toggle("road",road>=0);boxEl.classList.toggle('arc',road<0&&!night&&env==='arc');
  document.querySelectorAll('[data-env]').forEach(b=>setPress(b,road<0&&!night&&env===b.dataset.env));
  setPress($('night'),night);boxEl.classList.toggle('night',night);
  $('night').textContent='夜景';
  all('modes').forEach(b=>setPress(b,+b.dataset.m===lightMode));
  all('turns').forEach(b=>setPress(b,+b.dataset.t===optics.config.turn));
  for(const id of ['tail','fog','fx'])setPress($(id),optics.config[id]);
  setPress($('ao'),dynamic);$('ao').textContent=dynamic?'随开度遮蔽':'仅闭合遮蔽';
  if(legacy)$('sub').textContent='玻璃对照　/　旧版遮蔽';
  lampsOn=lightMode>0;optics.set({mode:lightMode,gain:night?1:.63});
  schedule();
 }
 function fxFrame(now){
  lightFrame(now);
  if(spinning){
   if(lastTick)heading=(heading+Math.min(100,now-lastTick)*.00045)%(Math.PI*2);
   lastTick=now;schedule();
  }
  const yaw9=Math.round(((heading/deg)%360+360)%360);
  if(document.activeElement!==$('az')||spinning)$('az').value=yaw9;
  $('azText').textContent=(document.activeElement===$('az')&&!spinning?val('az'):yaw9)+'°';
  lighting.sweep(heading);
  const q=units.map(u=>dynamic?u.current:0);
  lighting.openings(q);
  const dim=night?.22:env==="arc"?.53:.85;
  rig.forEach((l,i)=>l.intensity*=dim);
  sceneLights.forEach((l,i)=>l.intensity=softLights[i]*(night?.26:1));
  scene.environmentIntensity=night?.18:env==="arc"?.33:.49;
  fill.intensity*=night?.5:1;
  if(testTime!==null&&lab.noDirect){for(const l of [...rig,...sceneLights,fill])l.intensity=0}
  const time=testTime??now;
  optics.update(cam,time);
  const st=optics.info();
  $('blink').classList.toggle('bright',st.blink);
  clearTimeout(blinkTimer);
  if(st.turn&&testTime===null)blinkTimer=setTimeout(schedule,Math.max(10,(time%800<395?395:800)-time%800+3));
 }
 $('night').onclick=()=>{night=!night;route(-1)};
 $('ao').onclick=()=>{dynamic=!dynamic;refresh()};
 for(const id of ['tail','fog','fx'])$(id).onclick=()=>{optics.set({[id]:!optics.config[id]});refresh()};
 all('modes').forEach(b=>b.onclick=()=>{lightMode=+b.dataset.m;refresh()});
 all('turns').forEach(b=>b.onclick=()=>{optics.set({turn:+b.dataset.t});refresh()});
 const params=new URLSearchParams(location.search);
 if(/^[0-9a-f]{6}$/i.test(params.get('tint')||''))$('stageTint').value='#'+params.get('tint');
 $('stageTint').oninput=()=>{night=false;env='arc';route(-1)};

 if(Number.isFinite(+params.get('yaw')))heading=+params.get('yaw')*deg;
 cabinStyle=+(params.get('cabin')==='black');privacyStyle=+(params.get('privacy')!=='0');trimUI();
 lightMode=params.has('mode')?clamp(Number(params.get('mode'))||0,0,4):1;
 optics.set({tail:params.get('tail')!=='0',turn:clamp(Number(params.get('turn'))||0,0,3),fog:params.get('fog')==='1'});
 if(params.has('road')&&/^[0-5]$/.test(params.get('road')))road=+params.get('road');
 if(params.has('roll')&&Number.isFinite(+params.get('roll'))){roll=+params.get('roll');travel=.336*roll}
 if(params.has('finish')&&/^[0-2]$/.test(params.get('finish')))finishId=Math.min(1,+params.get('finish'));
 if(params.has('mix'))$('mix').value=params.get('mix');
 if(params.has('move')&&!reduced&&road!==5)moving=true;
 const daylight=['wheel','cabin','bay','cargo','quarter','seatDoor','interior','side','Four','Left','Right','Front','Rear'];
 if(daylight.includes(location.hash.slice(1)))night=false;
 if(params.get('studio')==='neutral')env='neutral';
 $('checkAO').onclick=()=>{lab.ao=!lab.ao;adjustLab()};
 $('showAO').onclick=()=>{lab.ao=true;lab.mode=5;lab.all=true;zebra=true;adjustLab();zPanel()};
 if(params.get('access')==='0'){lab.ao=false;adjustLab()}
 if(params.has('zebra')){
  zebra=true;lab.all=params.has('all')||/^#(tip|lip|corner|well|rearLow|valance|chin|quarter|handle|rim|wheel|spoke|tail|seatDoor|seamR|post|rail|glassEdge)/.test(location.hash);lab.wire=params.has('wire');lab.pick=params.has('pick');
  lab.mode=[1,2,3,4,5].includes(+params.get('field'))?+params.get('field'):1;
  if(lab.mode===5)lab.all=true;
  if(params.has('pause'))flowing=false;
  if(params.has('rotation'))$('rotation').value=params.get('rotation');
  adjustLab();zPanel();
 }
 if(params.has('night'))night=params.get('night')==='1';
 refresh();
 $('legacy').onclick=()=>{
   legacy=!legacy;setPress($('legacy'),legacy);$('legacy').textContent=legacy?'旧版遮蔽':'玻璃已修正';
   for(const m of glass){m.userData.showOld=legacy;m.needsUpdate=true}
   refresh();
 };
 const drag=new Map();let span=0;
 function manual(){all("macros").forEach(b=>setPress(b,false));document.querySelectorAll('[data-area]').forEach(b=>setPress(b,false));move=null;shot='';document.querySelectorAll('[data-shot]').forEach(b=>setPress(b,false))}
 function zoom(k){manual();state.r=clamp(state.r*k,isolated?.001:.112,23);schedule()}
 const sep=()=>{const [a,b]=[...drag.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);drag.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey});
  if(drag.size===2)span=sep()
 };
 canvas.onpointermove=e=>{
   const d=drag.get(e.pointerId);if(!d)return;
   const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;manual();
   if(drag.size===2){const q=sep();if(q&&span)zoom(span/q);span=q;return}
   if(d.pan){
    const k=2*state.r*Math.tan(cam.fov*deg*.5)/boxEl.clientHeight;
    const step=new V(-dx*k,dy*k,0).applyQuaternion(cam.quaternion);
    state.x+=step.x;state.y+=step.y;state.z+=step.z;
   }else{state.yaw-=dx*.006;state.tilt=clamp(state.tilt+dy*.006,-.2,1.56)}
   schedule();
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>drag.delete(e.pointerId);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-350,350)*.001))},{passive:false});canvas.oncontextmenu=e=>e.preventDefault();
 $('in').onclick=()=>zoom(.83);$('out').onclick=()=>zoom(1.2);$('home').onclick=()=>preset('hero9');
 new ResizeObserver(()=>{renderer.setSize(boxEl.clientWidth,boxEl.clientHeight,false);schedule()}).observe(boxEl);
 {
  let first=true;
  await mechanics.connect(delta=>{
   const d={...delta};
   if(first){
    for(const [k,p] of Object.entries({az:'yaw',mix:'mix',finish:'finish',privacy:'privacy',cabin:'cabin',stageTint:'tint',lampMode:'mode',turn:'turn',rear:'tail',fog:'fog',rotation:'rotation'}))if(params.has(p))delete d[k];
   }
   first=false;
   for(const u of units)if(u.node.name in d)target(u,d[u.node.name]/100,true);
   if(d.paintHex){
    paint.color.set(d.paintHex);$('paint10').value=d.paintHex;
    all('paints').forEach(b=>setPress(b,b.style.getPropertyValue('--paint')===d.paintHex));
   }
   for(const id of ['stageTint','az','mix','exposure','density','frequency','rotation','phase','speed'])if(id in d)$(id).value=d[id];
   if('phase' in d)phase=d.phase/1000;
   if('az' in d)heading=d.az*deg;
   if('finish' in d)finishId=d.finish;
   if('privacy' in d)privacyStyle=d.privacy;
   if('cabin' in d)cabinStyle=d.cabin;
   if('lampMode' in d)lightMode=d.lampMode;
   if(['turn','rear','fog','fx'].some(k=>k in d))optics.set({turn:d.turn??optics.config.turn,tail:d.rear??optics.config.tail,fog:d.fog??optics.config.fog,fx:d.fx??optics.config.fx});
   trimUI();zPanel();refresh();
  });
  const save=mechanics.save;
  const saveOpenings=()=>save(Object.fromEntries(units.map(u=>[u.node.name,Math.round(u.dest*100)])));
  $('angle').addEventListener('input',saveOpenings);
  $('groups').addEventListener('click',e=>{if(e.target.closest('button'))saveOpenings()});
  for(const u of units)u.btn.addEventListener('click',()=>save({[u.node.name]:Math.round(u.dest*100)}));
  for(const id of ['stageTint','paint10','az','mix','exposure','density','frequency','rotation','phase','speed']){
   $(id).addEventListener('input',e=>save({[id==='paint10'?'paintHex':id]:e.target.type==='color'?e.target.value:+e.target.value}));
  }
  for(const [id,read] of Object.entries({
   paints:()=>({paintHex:$('paint10').value}),interior:()=>({cabin:cabinStyle}),privacy:()=>({privacy:privacyStyle}),
   finish:()=>({finish:finishId}),modes:()=>({lampMode:lightMode}),turns:()=>({turn:optics.config.turn}),
   direction:()=>({rotation:val('rotation')}),resetZ:()=>({rotation:0,frequency:9,speed:.3,phase:0})
  }))$(id).addEventListener('click',e=>{if(e.target.closest('button'))save(read())});
  for(const k of ['tail','fog','fx'])$(k).addEventListener('click',()=>save({[k==='tail'?'rear':k]:optics.config[k]}));
 }

 const hash=location.hash.slice(1);preset(Object.hasOwn(views,hash)?hash:'hero9',true);
 const wheelViews=Object.keys(views).filter(k=>k.endsWith('12'));
 if(wheelViews.includes(hash)){
  const d=$('macros').closest('details');d.open=true;
  for(const menu of $('settings10').querySelectorAll('details'))menu.open=false;
  requestAnimationFrame(()=>d.scrollIntoView({block:'nearest'}));
 }
 const namedGroup={face11:'port',arm11:'port',edge11:'port',port10:'port',tail10:'lenses',lens10:'lenses',window10:'windows'}[hash];
 if(namedGroup)for(const d of $('settings10').querySelectorAll('details'))d.open=d.dataset.group===namedGroup;
 if(['face11','arm11','edge11','port10'].includes(hash)&&performance.getEntriesByType('navigation')[0]?.type!=='reload')mechanics.enter({lid:100});
 window.addEventListener('hashchange',()=>{
  const key=location.hash.slice(1);
  if(!Object.hasOwn(views,key))return;
  if(wheelViews.includes(key)){const d=$('macros').closest('details');d.open=true;d.scrollIntoView({block:'nearest'})}
  const btn=document.querySelector('[data-shot="'+key+'"]');
  if(btn){btn.click();const panel=btn.closest('details');if(panel){panel.open=true;panel.scrollIntoView({block:'nearest'})}}
  else preset(key);
  if(['face11','arm11','edge11','port10'].includes(key))mechanics.enter({lid:100});
 });
 const swatches={blue:0x305a98,white:0xe2e6ed,silver:0x878d98,red:0xbd1028,black:0x14171c};
 const requested=params.get('paint');
 const color=Object.hasOwn(swatches,requested)?swatches[requested]:null;if(color){paint.color.setHex(color);all('paints').forEach(b=>setPress(b,b.style.getPropertyValue('--paint')==='#'+color.toString(16)))}
 $('paint10').value='#'+paint.color.getHexString();
 if(hash===shot&&hash!=='All'){
  const bone=views[shot][3];
  units.forEach((u,i)=>{if(bone===u.node.name||bone==='All'||(i>=2&&(bone==='Four'||bone===(i%2?'Right':'Left'))))target(u,1)});
 }
 if(params.get('open')==='Trunk')units.forEach(u=>target(u,+(u.node.name==='Trunk'),true));
 if(params.get('open')==='all')units.forEach(u=>target(u,1,true));
 if(params.has('part'))isolate(params.get('part'));

 $('loading').hidden=true;canvas.addEventListener('webglcontextlost',()=>window.previewError('三维画面已中断'));

}
await start();
