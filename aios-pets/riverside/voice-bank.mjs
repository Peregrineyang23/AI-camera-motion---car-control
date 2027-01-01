import {voiceTracks} from './voice-tracks.mjs'
import {loadURL} from './shape.mjs'

// Only the edition and two numeric dials belong in preferences. No user audio
// leaves the current origin. Browser storage is optional, including under file:.
export const castIds=['atlas','nova','muse','milo']
export const recommended=id=>id==='milo'?'fresh':'light'
const storeKey='petos.voice-desk.v1'
const round=(n,fallback,lo,hi,steps)=>typeof n==='number'&&Number.isFinite(n)?
 Math.min(hi,Math.max(lo,Math.round(n*steps)/steps)):fallback
export function cleanSettings(id,p){
 const mode=p?.mode
 return {mode:['light','original','local'].includes(mode)||mode==='fresh'&&id==='milo'?mode:recommended(id),
  pitch:round(p?.pitch,0,-2,2,2),rate:round(p?.rate,1,.85,1.2,20)}
}
export const normalise=settings=>Object.fromEntries(castIds.map(id=>[id,cleanSettings(id,settings?.[id])]))
export function readSettings(store){
 try{return normalise(JSON.parse(store.getItem(storeKey)))}catch{return normalise()}
}
export function saveSettings(store,settings){
 try{store.setItem(storeKey,JSON.stringify(normalise(settings)));return true}catch{return false}
}
// A WAV clock scaled by p shifts pitch. Playing at speed / p with pitch
// preservation restores the requested pace. Mouth time remains in source seconds.
export function clocks(pitch,rate){
 const hz=Math.round(24000*2**(pitch/12)),factor=hz/24000
 return {hz,factor,playback:rate/factor}
}
export function pcmWave(samples,hz){
 const data=new ArrayBuffer(44+samples.length*2)
 const view=new DataView(data)
 const tag=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i))}
 tag(0,'RIFF');view.setUint32(4,data.byteLength-8,true);tag(8,'WAVEfmt ')
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true)
 view.setUint32(24,hz,true);view.setUint32(28,hz*2,true);view.setUint16(32,2,true)
 view.setUint16(34,16,true);tag(36,'data');view.setUint32(40,data.byteLength-44,true)
 for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true)
 return new Blob([data],{type:'audio/wav'})
}
let decoder
async function decode(buffer){
 decoder??=new OfflineAudioContext(1,1,24000)
 const clip=await decoder.decodeAudioData(buffer)
 if(!Number.isFinite(clip.duration)||clip.duration<.3||clip.duration>12.01||clip.numberOfChannels>2)throw Error('duration')
 const samples=clip.getChannelData(0).slice()
 if(clip.numberOfChannels===2){
  const right=clip.getChannelData(1)
  for(let i=0;i<samples.length;i++)samples[i]=(samples[i]+right[i])*.5
 }
 return samples
}
// Estimate a mouth envelope from a replacement line without remote transcription.
export function lipEnvelope(samples){
 const energy=[]
 for(let at=0;at<samples.length;at+=600){
  const end=Math.min(at+780,samples.length)
  let sum=0
  for(let j=Math.max(0,at-180);j<end;j++)sum+=samples[j]**2
  energy.push(Math.sqrt(sum/960))
 }
 const sorted=energy.slice().sort((a,b)=>a-b)
 const peak=sorted[Math.floor(energy.length*.95)]
 if(!Number.isFinite(peak)||peak<.0015)throw Error('silence')
 return btoa(String.fromCharCode(...energy.map(n=>Math.round(Math.min(1,Math.max(0,n/peak-.018))**.74*31)*8+1)))
}
export function keyForFile(file,id,script){
 const name=file.name.replace(/\.(?:wav|mp3|m4a|ogg)$/i,'')
 if(name===file.name||!castIds.includes(id)||!name.startsWith(id+'-')||!Object.hasOwn(script,name))return ''
 return name
}
export function templateFor(id,script){
 return Object.entries(script).filter(([k])=>k.startsWith(id+'-')).map(([k,d])=>
  ({id:k,text:d.text,file:k+'.wav',targetSeconds:d.duration,recorded:d.audio!==false}))
}
async function localStore(mode,run){
 const db=await new Promise((yes,no)=>{
  const req=indexedDB.open('PetOS-local-recordings-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('recordings')
  req.onsuccess=()=>yes(req.result)
  req.onerror=req.onblocked=()=>no(Error('storage'))
 })
 try{
  return await new Promise((yes,no)=>{
   const tx=db.transaction('recordings',mode)
   const result=run(tx.objectStore('recordings'))
   tx.oncomplete=()=>yes(result?.result)
   tx.onerror=tx.onabort=()=>no(Error('storage'))
  })
 }finally{db.close()}
}
export function createVoiceBank(script,shapes){
 let store
 try{if(typeof window!=='undefined')store=window.localStorage}catch{}
 let prefs=readSettings(store)
 const local=new Map(),cached=new Map()
 const ready=(async()=>{
  try{
   const entries=await localStore('readonly',s=>s.getAll())
   for(const row of entries){
    if(!row||!Object.hasOwn(script,row.key)||!(row.samples instanceof Float32Array)||
     row.samples.length<7200||row.samples.length>288240)continue
    try{local.set(row.key,{samples:row.samples,mouth:lipEnvelope(row.samples)})}catch{}
   }
  }catch{}
 })()
 const draft=()=>normalise(prefs)
 function apply(settings){prefs=normalise(settings);return saveSettings(store,prefs)}
 function describe(key,override){
  const item=script[key],id=key.split('-')[0],cfg=override?cleanSettings(id,override):prefs[id]
  if(!item||!cfg)return null
  const imported=cfg.mode==='local'&&local.get(key)
  const alt=(cfg.mode==='local'?recommended(id):cfg.mode)+'-'+key
  const take=voiceTracks[alt]
  const file=take?alt:key
  const duration=imported?imported.samples.length/24000:take?.duration||item.duration
  return {id,key,file:imported?'local-'+key:file,mouth:imported?.mouth||take?.mouth||shapes[key]||'',
   audio:!!imported||item.audio!==false,duration,samples:imported?.samples,rate:cfg.rate,pitch:cfg.pitch,
   ...clocks(cfg.pitch,cfg.rate)}
 }
 function prepare(clip){
  if(!clip.samples&&!clip.pitch)return {src:loadURL('voice/'+clip.file+'.mp3')}
  // Never request an uploaded voice over HTTP. Keep at most eight decoded
  // built-in phrases and promptly revoke temporary playback URLs.
  const materialise=pcm=>{
   const src=URL.createObjectURL(pcmWave(pcm,clip.hz))
   return {src,release:()=>URL.revokeObjectURL(src)}
  }
  if(clip.samples)return materialise(clip.samples)
  if(!cached.has(clip.file)){
   if(cached.size>=8)cached.delete(cached.keys().next().value)
   const request=fetch(loadURL('voice/'+clip.file+'.mp3')).then(r=>{
    if(!r.ok)throw Error('clip')
    return r.arrayBuffer()
   }).then(decode).catch(e=>{cached.delete(clip.file);throw e})
   cached.set(clip.file,request)
  }
  return cached.get(clip.file).then(materialise)
 }
 const list=id=>Array.from(local.keys()).filter(k=>k.startsWith(id+'-')).sort()
 async function importLines(id,files){
  await ready
  const accepted=new Map()
  let skipped=0
  for(const file of files){
   const key=keyForFile(file,id,script)
   if(!key||accepted.has(key)||file.size>3000000){skipped++;continue}
   try{
    const samples=await decode(await file.arrayBuffer())
    const mouth=lipEnvelope(samples)
    accepted.set(key,{key,samples,mouth})
   }catch{skipped++}
  }
  let persisted=false
  if(accepted.size){
   try{
    await localStore('readwrite',s=>{for(const [key,row] of accepted)s.put({key,samples:row.samples},key)})
    persisted=true
   }catch{}
   for(const [key,row] of accepted)local.set(key,row)
  }
  return {persisted,added:accepted.size,first:accepted.keys().next().value,skipped}
 }
 async function forget(id){
  await ready
  const keys=list(id)
  let persisted=false
  try{
   await localStore('readwrite',s=>{for(const key of keys)s.delete(key)})
   persisted=true
  }catch{}
  for(const key of keys)local.delete(key)
  return persisted
 }
 return {apply,draft,describe,prepare,ready,importLines,forget,list}
}
