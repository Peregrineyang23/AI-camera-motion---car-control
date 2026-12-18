// Fetch the four losslessly packed vehicle sections and the baked lighting data.
// These are exact compressed sizes for this release, independent of HTTP headers.
const files=[
  ['model-r13-1.bin',3526344],['model-r13-2.bin',3526344],
  ['model-r13-3.bin',3526344],['model-r13-4.bin',3526343],['studio-r13.bin',2508182]
];
const total=files.reduce((sum,[,n])=>sum+n,0);
const sizes=files.map(()=>0);
const progress=document.getElementById('loading');
let last=0,refresh;
function display(status){
  if(!progress||document.getElementById('app')?.classList.contains('load-error'))return;
  const amount=sizes.reduce((a,b)=>a+b,0),fraction=amount/total;
  clearTimeout(refresh);
  const remaining=90-(performance.now()-last);
  if(!status&&fraction<1&&remaining>0){
    // Flush the last chunk even when a connection stalls before the next one.
    refresh=setTimeout(display,remaining);
    return;
  }
  last=performance.now();
  progress.style.setProperty('--loaded',fraction*100+'%');
  progress.textContent=fraction===1?'正在准备光照与材质…':
    (status||'正在载入车辆')+'  ·  '+(amount/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB';
}
async function part(index){
  const [name,length]=files[index];
  const buffer=new Uint8Array(length);
  for(let attempt=0;attempt<4;attempt++){
    const abort=new AbortController();
    let timer;
    const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>abort.abort(),90000)};
    try{
      arm();
      const offset=sizes[index];
      const headers=offset?{Range:'bytes='+offset+'-'}:{};
      const res=await fetch(new URL('./'+name+'?v=r13a',import.meta.url),{headers,signal:abort.signal});
      if(res.status===200)sizes[index]=0;
      else if(res.status!==206||!res.headers.get('Content-Range')?.startsWith('bytes '+offset+'-'))
        throw Error('Unexpected response for '+name);
      const reader=res.body.getReader();
      while(true){
        arm();
        const {done,value}=await reader.read();
        if(done)break;
        buffer.set(value,sizes[index]);
        sizes[index]+=value.byteLength;
        display();
      }
      if(sizes[index]!==length)throw Error('Incomplete '+name);
      return buffer;
    }catch(err){
      abort.abort();
      if(sizes[index]===length)return buffer;
      if(attempt===3)throw err;
      display('网络波动，正在重连');
      await new Promise(done=>setTimeout(done,600*2**attempt));
    }finally{clearTimeout(timer)}
  }
}
async function unpack(parts){
  const blob=new Blob(parts);
  if(typeof DecompressionStream!=='undefined'){
    return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const {gunzipSync}=await import('./vendor.mjs?v=r13a');
  return gunzipSync(new Uint8Array(await blob.arrayBuffer())).buffer;
}
async function load(){
  // A bounded queue prevents the last files from timing out behind the others
  // on a slow multiplexed connection.
  const results=[];
  let next=0,failed=false;
  async function worker(){
    while(!failed&&next<files.length){
      const index=next++;
      try{results[index]=await part(index)}
      catch(error){failed=true;throw error}
    }
  }
  display('正在载入车辆');
  const settled=await Promise.allSettled([worker(),worker()]);
  if(failed)throw settled.find(r=>r.status==='rejected').reason;
  const [model,maps]=await Promise.all([unpack(results.slice(0,4)),unpack([results[4]])]);
  // Byte layout: baked vertex and body visibility, rotating wheels, Radiance RGBE.
  return {model,occlusion:new Uint8Array(maps,0,906510),wheels:new Uint8Array(maps,906510,516096),
          hdr:new Uint8Array(maps,1422606)};
}
// Begin as the HTML is parsed, independently of the Three.js module graph.
const pending=load();
pending.catch(()=>{}); // initScene handles errors, even when the download finishes first.
export function vehicleAssets(){return pending}
