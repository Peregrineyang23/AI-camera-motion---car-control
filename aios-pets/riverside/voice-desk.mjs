import {castIds,recommended,cleanSettings,templateFor} from './voice-bank.mjs'
import {names} from './cast.mjs'
import {icon,L,english} from './copy.mjs'

const showName=id=>L(names[id][1],names[id][0])
const demo={
 atlas:['atlas-fame','atlas-dawn','atlas-edit','atlas-river','atlas-here'],
 nova:['nova-gravity','nova-tap','nova-gauge','nova-hello','nova-quiet'],
 muse:['muse-crack','muse-wind','muse-home','muse-piano','muse-tired'],
 milo:['milo-quilt','milo-here','milo-change','milo-toast','milo-lunch']
}
const labels={original:['原版','Original'],light:['清亮','Bright'],fresh:['新声','New cast'],local:['我的配音','My clips']}
const descriptions={
 atlas:['阿托 · 清脆、轻快，落地时还在逞强。','Atlas · Quick, bright, determined to look cool.'],
 nova:['诺瓦 · 语气利落，停半拍再接梗。','Nova · Crisp, with deadpan timing.'],
 muse:['缪思 · 轻柔带笑，像在分享一个秘密。','Muse · A smile, almost a secret.'],
 milo:['米洛 · 圆润带笑，说到好吃的就抢话。','Milo · Warm, eager, always up for a snack.']
}
const btn=(k,words,i='')=>'<button type="button" data-v="'+k+'">'+(i?icon(i):'')+words+'</button>'
const label=(node,word)=>{node.title=word;node.setAttribute('aria-label',word)}
const dial=(key,word,min,max,step)=>'<label class="vd-dial"><span>'+word+'</span><input data-dial="'+key+'" aria-label="'+word+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><output></output></label>'
const status=(form,words)=>{form.querySelector('.vd-status').textContent=words}
function download(id,script){
 const file=new Blob([JSON.stringify(templateFor(id,script),null,2)],{type:'application/json'})
 const link=document.createElement('a')
 link.download='PetOS-'+id+'.json';link.href=URL.createObjectURL(file);link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
export function makeVoiceDesk({el,voice,script,tints,focus,note}){
 const bank=voice.bank
 const performances=Object.fromEntries(castIds.map(id=>[id,Array.from(new Set([
  ...demo[id],...Object.keys(script).filter(k=>k.startsWith(id+'-')&&script[k].audio!==false)
 ]))]))
 const caption=k=>L(script[k].text,english[k]||script[k].text)
 let panel=null,selected='atlas',settings,key,raf,queued=false,wasPlaying=false,lastFocus
 let loaded=false
 bank.ready.then(()=>{loaded=true})
 function close(commit=false){
  if(!panel||queued)return
  const old=panel
  panel=null
  cancelAnimationFrame(raf);voice.hush()
  if(old.open)old.close()
  old.remove();el.classList.remove('voice-editing')
  focus('')
  if(commit){
   const ok=bank.apply(settings)
   note(ok?L('音色已应用','Voices applied'):L('本机存储不可用，设置仅在本次生效。','Applied for this session only.'),1700)
  }
  if(lastFocus?.isConnected&&!lastFocus.closest('[hidden]'))lastFocus.focus({preventScroll:true})
 }
 const $=s=>panel?.querySelector(s)
 function draws(){
  if(!panel)return
  const speaking=voice.speaking
  const live=!!speaking
  if(live!==wasPlaying){
   wasPlaying=live
   const play=$('[data-v=play]')
   play.innerHTML=icon(live?'stop':'play')
   label(play,live?L('停止试听','Stop preview'):L('试听','Preview'))
  }
  const fraction=speaking?Math.min(1,speaking.seconds/speaking.duration):0
  $('.vd-bars').style.setProperty('--play',100*fraction+'%')
  raf=requestAnimationFrame(draws)
 }
 function sampleKeys(){
  return settings[selected].mode==='local'?bank.list(selected):performances[selected]
 }
 function preview(){
  if(!key||queued)return
  focus(selected)
  voice.say(key,false,settings[selected])
 }
 function updateDials(){
  for(const input of panel.querySelectorAll('[data-dial]')){
   const field=input.dataset.dial,value=settings[selected][field]
   const out=field==='pitch'?(value>0?'+':'')+value+L(' 半音',' st'):value.toFixed(2)+'×'
   input.value=value;input.nextElementSibling.textContent=out;input.setAttribute('aria-valuetext',out)
   input.style.setProperty('--played',100*(value-Number(input.min))/(Number(input.max)-Number(input.min))+'%')
  }
 }
 function paint(play=false){
  const cfg=settings[selected],files=bank.list(selected)
  if(!files.length&&cfg.mode==='local')cfg.mode=recommended(selected)
  const options=selected==='milo'?['fresh','light','original']:['light','original']
  if(files.length)options.push('local')
  const keys=sampleKeys()
  if(!keys.includes(key))key=keys[0]
  panel.style.setProperty('--actor',tints[selected])
  for(const tab of panel.querySelectorAll('[data-id]'))tab.setAttribute('aria-pressed',String(selected===tab.dataset.id))
  const choices=$('.vd-modes')
  if(choices.dataset.ids!==options.join('/')){
   choices.replaceChildren()
   for(const mode of options){
    const b=document.createElement('button')
    b.type='button';b.dataset.mode=mode
    b.textContent=L(...labels[mode]);choices.append(b)
   }
   choices.dataset.ids=options.join('/')
  }
  for(const b of choices.children)b.setAttribute('aria-pressed',String(cfg.mode===b.dataset.mode))
  $('.vd-persona').textContent=L(...descriptions[selected])
  const clip=bank.describe(key,cfg)
  $('.vd-kind').textContent=cfg.mode==='fresh'?L('19 岁声线 · 重新配音','New performance · age 19'):
   cfg.mode==='local'?L('本机导入 · '+files.length+' 句','Local clips · '+files.length):
   cfg.mode==='light'?L('原声调校 · 明亮轻快','Retuned original · brighter'):L('原始录音','Original performance')
  $('.vd-phrase').textContent=caption(key)
  const sentences=$('.vd-reading select')
  if(sentences.dataset.ids!==keys.join('/')){
   sentences.replaceChildren(...keys.map(k=>new Option(caption(k),k)))
   sentences.dataset.ids=keys.join('/')
  }
  sentences.value=key;sentences.disabled=keys.length<2
  const bars=$('.vd-bars'),wave=atob(clip.mouth)
  bars.replaceChildren()
  const n=58
  for(let i=0;i<n;i++){
   const e=document.createElement('i')
   let h=0
   for(let t=Math.floor(i*wave.length/n);t<Math.ceil((i+1)*wave.length/n);t++)h=Math.max(h,wave.charCodeAt(t)>>3)
   e.style.height=(9+h*2.92)+'%';bars.append(e)
  }
  $('[data-v=next]').disabled=keys.length<2
  $('[data-v=forget]').hidden=files.length===0
  $('[data-v=forget]').textContent=L('清除导入','Clear clips')
  $('[data-v=forget]').removeAttribute('data-armed')
  $('.vd-files').textContent=files.length?L('已导入 '+files.length+' 句，其余沿用推荐版本。',files.length+' saved. Other lines use the default.'):
   L('按台词编号命名，如 '+demo[selected][0]+'.wav。','Name each file by line ID, e.g. '+demo[selected][0]+'.wav.')
  updateDials()
  if(play)preview()
 }
 function controls(block){
  queued=block
  for(const b of panel.querySelectorAll('button,input,select'))b.disabled=block
  panel.setAttribute('aria-busy',String(block))
 }
 async function attach(files){
  if(!files.length||queued)return
  voice.hush();controls(true);status(panel,L('正在本机读取录音…','Reading clips locally…'))
  try{
   const result=await bank.importLines(selected,files)
   controls(false)
   if(result.added){
    settings[selected].mode='local';key=result.first
    const mem=result.persisted?'':L('，仅本次有效',' · this session only')
    status(panel,L('已载入 '+result.added+' 句，跳过 '+result.skipped+' 个文件',result.added+' loaded, '+result.skipped+' skipped')+mem)
   }else status(panel,L('没有匹配的录音，请检查角色、文件名和时长。','Check the role, filenames and duration.'))
   paint()
  }catch{controls(false);status(panel,L('未能读取，请检查音频格式。','Could not read the clips.'));paint()}
 }
 function press(e){
  const b=e.target.closest('button')
  if(!b||queued)return
  const choice=b.dataset.v
  if(b.dataset.id){
   if(selected===b.dataset.id)return
   selected=b.dataset.id;key='';status(panel,'');paint(true);return
  }
  if(b.dataset.mode){settings[selected].mode=b.dataset.mode;status(panel,'');paint(true);return}
  if(choice==='close')close()
  if(choice==='apply')close(true)
  if(choice==='play'){if(voice.speaking)voice.hush();else preview()}
  if(choice==='next'){
   const keys=sampleKeys();key=keys[(keys.indexOf(key)+1)%keys.length];paint(true)
  }
  if(choice==='reset'){settings[selected]=cleanSettings(selected);status(panel,'');paint(true)}
  if(choice==='original'){
   for(const id of castIds)settings[id]=cleanSettings(id,{mode:'original'})
   status(panel,'');paint(true)
   $('.vd-kind').textContent=L('四人都已选原版，点「应用」保存','All originals · Apply to save')
  }
  if(choice==='samplelist')download(selected,script)
  if(choice==='load')$('input[type=file]').click()
  if(choice==='forget'){
   if(!b.dataset.armed){b.textContent=L('确认清除','Confirm');b.dataset.armed='yes';return}
   voice.hush();controls(true)
   bank.forget(selected).then(ok=>{
    controls(false)
    if(settings[selected].mode==='local')settings[selected].mode=recommended(selected)
    paint();status(panel,ok?L('已清除该角色导入的录音。','Local recordings for this role removed.'):L('本次已清除，浏览器存储不可用。','Cleared this session. Storage unavailable.'))
   })
  }
 }
 function open(id){
  if(panel)return
  lastFocus=document.activeElement
  selected=castIds.includes(id)?id:'atlas'
  key='';wasPlaying=false;settings=bank.draft()
  const d=panel=document.createElement('dialog')
  d.className='voice-desk';d.setAttribute('aria-labelledby','vd-heading')
  d.innerHTML='<div class="vd-heading"><h2 id="vd-heading">'+L('伙伴音色','Companion voices')+'</h2>'+
    btn('close','','close')+'</div>'+
    '<div class="vd-tabs">'+castIds.map(r=>'<button type="button" data-id="'+r+'" style="--role:'+tints[r]+'"><i></i>'+showName(r)+'</button>').join('')+'</div>'+
    '<p class="vd-persona"></p>'+
    '<div class="vd-playlist"><div class="vd-head">'+btn('play','','play')+'<div class="vd-bars" aria-hidden="true"></div>'+btn('next',L('换句','Next'),'shuffle')+'</div>'+
    '<label class="vd-reading"><span class="vd-phrase"></span><select aria-label="'+L('选择试听台词','Choose a line')+'"></select></label></div>'+
    '<div class="vd-pick"><strong>'+L('音色','Version')+'</strong><span class="vd-kind" role="status"></span></div>'+
    '<div class="vd-modes"></div>'+
    dial('pitch',L('音高','Pitch'),-2,2,.5)+dial('rate',L('语速','Speed'),.85,1.2,.05)+
    '<div class="vd-sub">'+btn('reset',L('恢复推荐','Reset voice'),'reset')+'<button type="button" data-v="files" aria-expanded="false">'+icon('plus')+L('导入配音','Import clips')+'</button></div>'+
    '<div class="vd-source" hidden><p class="vd-files"></p><p>'+L('支持 MP3、WAV、M4A、OGG，每句 0.3–12 秒，最大 3 MB。仅存本机，同名替换。','MP3, WAV, M4A or OGG. 0.3–12 s, up to 3 MB per file. Local only. Matching names replace clips.')+'</p>'+
     '<div>'+btn('samplelist',L('台词清单','Script JSON'))+btn('load',L('选择录音','Pick files'))+btn('forget',L('清除导入','Clear clips'))+'</div>'+
     '<input type="file" accept=".mp3,.wav,.m4a,.ogg" multiple hidden></div>'+
    '<p class="vd-status" role="status"></p>'+
    '<div class="vd-bottom">'+btn('original',L('全部用原版','All originals'))+btn('apply',L('应用','Apply'),'ok')+'</div>'
  label($('[data-v=close]'),L('取消调整','Cancel changes'))
  label($('[data-v=play]'),L('试听','Preview'))
  $('[data-v=play]').autofocus=true
  d.addEventListener('keydown',e=>{
   if(!e.repeat&&!e.isComposing&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.key.toLowerCase()==='v'){
    e.stopPropagation();e.preventDefault();close()
   }
  })
  d.addEventListener('cancel',e=>{e.preventDefault();close()})
  d.addEventListener('click',e=>{
   e.stopPropagation()
   if(e.target===d){
    const r=d.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
    return
   }
   if(e.target.closest('[data-v="files"]')){
    const box=$('.vd-source')
    box.hidden=!box.hidden;$('[data-v=files]').setAttribute('aria-expanded',String(!box.hidden))
    if(!box.hidden)box.scrollIntoView({block:'nearest'})
   }else press(e)
  })
  d.addEventListener('input',e=>{
   const field=e.target.dataset.dial
   if(!field)return
   voice.hush();settings[selected][field]=Number(e.target.value);updateDials()
  })
  d.addEventListener('change',e=>{
   if(e.target.type==='file'){const files=Array.from(e.target.files);e.target.value='';attach(files)}
   else if(e.target.matches('select')){key=e.target.value;paint(true)}
   else if(e.target.dataset.dial)preview()
  })
  el.classList.add('voice-editing');el.append(d);d.showModal()
  focus(selected);draws()
  if(!loaded&&castIds.some(r=>settings[r].mode==='local')){
   controls(true)
   bank.ready.then(()=>{if(panel===d){controls(false);paint()}})
  }else{
   paint()
   if(!loaded)bank.ready.then(()=>{if(panel===d&&!queued)paint()})
  }
 }
 return {open,close,get active(){return !!panel},failed(){
  if(panel)status(panel,L('未能播放，点击试听或换一条录音。','Playback unavailable. Try another line.'))
 }}
}
