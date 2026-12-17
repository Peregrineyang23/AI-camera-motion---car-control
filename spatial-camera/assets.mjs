import {gunzipSync} from './vendor.mjs?v=r13a';

// Fetch the large model in bounded parts so a failed connection only retries one part.
async function part(name){
  for(let attempt=0;attempt<3;attempt++){
    try{
      const res=await fetch(new URL('./'+name+'?v=r13a',import.meta.url));
      if(!res.ok)throw Error('Asset unavailable: '+name);
      return new Uint8Array(await res.arrayBuffer());
    }catch(err){
      if(attempt===2)throw err;
      await new Promise(done=>setTimeout(done,400*(1+attempt)));
    }
  }
}
async function unpack(parts){
  const blob=new Blob(parts);
  if(typeof DecompressionStream!=='undefined'){
    return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  return gunzipSync(new Uint8Array(await blob.arrayBuffer())).buffer;
}

export async function vehicleAssets(){
  const progress=document.getElementById('loading');
  let count=0;
  const get=async name=>{
    const bytes=await part(name);
    if(++count===5)progress.textContent='正在准备光照与材质…';
    else progress.textContent='正在载入车辆  '+count+' / 5';
    return bytes;
  };
  const [model,maps]=await Promise.all([
    Promise.all([1,2,3,4].map(i=>get('model-r13-'+i+'.bin'))).then(unpack),
    get('studio-r13.bin').then(bytes=>unpack([bytes]))
  ]);
  // Byte layout: baked vertex and body visibility, rotating wheels, Radiance RGBE.
  return {model,occlusion:new Uint8Array(maps,0,906510),wheels:new Uint8Array(maps,906510,516096),
          hdr:new Uint8Array(maps,1422606)};
}
