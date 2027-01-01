import {names,roster} from './cast.mjs'
import {createClub} from './club.mjs'
import {container,roleOps} from './club-ui.mjs'
import {tracks,mixes,weekends,food,placeFor,invitationFor,prompts} from './errands.mjs'
import {clamp} from './shape.mjs'
import {icon,button,round,L,plain,time,english,examples} from './copy.mjs'
import {script,makeSpeech,intent} from './speech.mjs'
import {makeVoiceDesk} from './voice-desk.mjs'
const $id=id=>document.getElementById(id)
const tints={atlas:'#8bf5de',nova:'#cec4ff',muse:'#ffbbdf',milo:'#ffd794'}
const cueWords={atlas:['路线向导','Navigation'],nova:['车辆管家','Vehicle'],muse:['音乐搭档','Music'],milo:['寻味伙伴','Food']}
const root=document.documentElement
const text=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v}
const tag=(name)=>'<span class="pet-tag">'+name+'</span>'
function action(k,cn,en,ico='',high=false){return button(k,L(cn,en),ico,high?'p-bright':'')}
function app(k){return action(k,...plain[k],k==='nav'?'route':k==='music'?'play':k)}
export function makeHUD(api){
 const el=$id('pet-overlay'),$=s=>el.querySelector(s)
 let mode='home',focus='',status='',card=null,cardUntil=0,commands=false,seen=false
 let transcript='',heardUntil=0,suggestion=null,suggestUntil=0
 let clock=0,since=0,noteTimer,cardTimer,openMic=false,hold=false,previous='',lastLabel='',lastRole='',roleCount=0
 let prevState={},lineKey='',passage=false,pending='',isActive=false,cardLeft=0,lastPass=false
 let voiceEntry=new URLSearchParams(location.search).get('voices')
 if(!roster.includes(voiceEntry))voiceEntry=''
 const voice=makeSpeech({
  done(){},blocked:()=>desk.active?desk.failed():note(L('点一下伙伴，开启声音','Tap a companion to enable sound.')),
  listen(value){
   openMic=value;el.classList.toggle('club-listening',!!openMic);transcript='';heardUntil=0
   const mic=$('[data-act=mic]'),line=$('.pet-listener')
   if(!line||!mic)return
   mic.setAttribute('aria-pressed',String(!!value))
   const title=value?L('关闭麦克风','Turn microphone off'):L('本机语音','Local speech')
   mic.title=title;mic.setAttribute('aria-label',title)
   mic.innerHTML=icon(value?'stop':'mic')
   line.hidden=!value
   if(value)text(line.querySelector('span'),value==='busy'?L('正在连接本机识别…','Connecting locally…'):L('我在听，试试「检查胎压」','Listening for Mandarin…'))
  },
  level(n){$('.pet-listener')?.style.setProperty('--level',Math.min(1,n).toFixed(2))},
  begin(){
   transcript='';if(club.job)clearCard(false);else dismiss(false);api.interrupt()
   text($('.pet-listener span'),L('我在听…','Listening…'))
  },
  result(t,final){
   transcript=final?'“'+t+'”':t;heardUntil=clock+3.1
   text($('.pet-listener span'),transcript)
   if(final)send(t)
  },
  unclear(){text($('.pet-listener span'),L('没听清，再说一次吧','Could you say that again?'))},
  fail(reason){
   if(!isActive)return
   compose(true,reason==='local'?L('本机语音服务未连接，可以直接打字。','No local recognizer. Type a request instead.'):L(reason,'Microphone unavailable. Type instead.'))
  }
 })
 const desk=makeVoiceDesk({el,voice,script,tints,focus:id=>{focus=id},note})
 function clearCard(stop=true){
  card=null;lineKey='';hold=false
  if(stop)voice.hush()
  const b=$('.pet-bubble');if(b)b.hidden=true
  const inv=$('.pet-invite');if(inv)inv.hidden=true
 }
 const club=createClub({
  el,voice,action:api.action,home:api.home,scene:api.scene,say,note,face:id=>{focus=id},
  clear:()=>{clearCard();focus='';seen=true},length:voice.duration,
  preview:key=>api.startPass(key),
  recorded:voice.recorded,
  offer:story=>{suggestion=invitationFor(story);suggestUntil=clock+9.6}
 })
 function mount(){el.hidden=false;isActive=true}
 function enable(){voice.enable();club.arm()}
 function silence(){
  club.stop(true);voice.close();clearTimeout(noteTimer);clearTimeout(cardTimer)
 }
 function hide(){
  desk.close()
  isActive=false;silence();club.reset(false);commands=false;el.hidden=true
  text($id('park-symbol'),'P');root.classList.remove('pet-writing')
 }
 function note(msg,ms=2850){
  const n=$('.pet-note');if(!n)return
  n.hidden=false;text(n,msg);clearTimeout(noteTimer)
  noteTimer=setTimeout(()=>n.hidden=true,ms)
 }
 function sceneTools(){
  if(mode==='home')return '<div class="pet-title"><div>RIVERSIDE</div><h1>'+L(...plain.home)+'</h1><p>'+L('点一下伙伴，交给他一件事','Tap a companion for tasks and tricks')+'</p></div>'
  const back=round('back',L('回到江岸','Back to Riverside'))
  if(mode==='charge')return back+
   '<section class="pet-inset pet-power">'+tag('MODEL 3')+
   '<div class="pet-num"><span id="pet-soc">68</span><small>%</small></div><p class="power-state"></p>'+
   '<div class="pet-track"><i></i><em></em></div>'+
   '<div class="power-target"></div><div class="pet-ops">'+action('charging','暂停充电','Pause','pause',true)+action('limit','上限 80%','Limit 80%')+'</div></section>'+
   '<div class="pet-low">'+action('full','更多车控','All controls','gear')+action('assist','辅助驾驶','Driver assist','assist')+'</div>'
  if(mode==='music')return back+
   '<section class="pet-player"><div class="track-name">'+tag('PHAROS   /   LIVE')+'<strong>'+L('江畔合奏','River Session')+'</strong><small>'+L('缪思与伙伴们','Muse & friends')+'</small></div>'+
   '<div class="pet-deck">'+round('again',L('从头播放','Restart'),'again')+round('toggle',L('播放或暂停','Play or pause'),'play')+round('track-next',L('下一首','Next track'),'skip')+'</div>'+
   '<div class="pet-seek"><span class="pet-playhead">0:00</span><input type="range" id="pet-position" min="0" max="88" step=".1" value="0" aria-label="'+L('播放进度','Playback position')+'"><span class="pet-duration">1:28</span></div>'+
   action('swing','主唱视角','Solo','sound')+'</section>'
  if(mode==='nav')return back+
   '<section class="pet-inset pet-route">'+tag('RIVERSIDE')+'<h2>'+L(...plain.nav)+'</h2><p class="pet-trip"></p><ol class="trip-plan" hidden></ol><div class="pet-ops">'+action('join','加入途经点','Add stop','plus',true)+action('direct','原路线','Direct route')+'</div></section>'+
   '<div class="pet-low">'+action('drive-map','模拟出发','Simulate trip','route')+action('shop','看看店铺','View diner','burger')+'</div>'
  return back+
   '<section class="pet-inset pet-carriage">'+tag(L('辅助驾驶  ·  模拟演示','DRIVER ASSIST · SIMULATION'))+'<div class="pet-num"><span>56</span><small> km/h</small></div><p>'+icon('assist')+L('车道保持','Lane keeping')+'</p></section>'+
   '<div class="pet-warning">'+icon('watch')+'<span></span></div>'+
   '<div class="pet-low">'+action('watch','模拟驶离','Clear right','ok')+action('freeze','暂停','Pause','pause')+'</div>'
 }
 function draw(){
  el.dataset.scene=mode;el.classList.toggle('club-listening',!!openMic);el.classList.toggle("passing",passage)
  el.classList.remove('club-working','club-running')
  club.repaint()
  el.innerHTML=sceneTools()+(mode==='home'?container():'')+
   '<div class="pet-talk">'+round('edit',L('输入指令','Type a request'))+round('mic',L('本机语音','Local speech'),openMic?'stop':'mic')+'</div>'+
   '<div class="pet-note" role="status" hidden></div><div class="pet-listener" role="status" hidden><i></i><span></span></div>'+
   '<form class="pet-type" hidden><div class="pet-row">'+round('text-close',L('关闭输入','Close input'),'close')+
   '<input id="pet-message" maxlength="120" autocomplete="off" spellcheck="false" placeholder="'+L('告诉伙伴你想做什么','Tell a companion what you need')+'" aria-label="'+L('输入指令','Your request')+'">'+
   round('send',L('发送','Send'),'next')+'</div><div class="pet-examples"></div><span class="pet-foot"></span></form>'+
   '<div class="pet-bubble" hidden aria-live="polite"></div><div class="pet-invite" hidden></div>'+
   '<div class="pet-handoff" hidden>'+action('cancel','取消','Cancel','close')+'</div>'+
   '<div class="pet-people">'+roster.map(id=>button('talk-'+id,L(names[id][1],names[id][0]))).join('')+'</div>'
  const input=$('.pet-type')
  input.addEventListener('submit',e=>{e.preventDefault();submit()})
  const slider=$('#pet-position')
  if(slider){
   slider.addEventListener('input',()=>{const current=Number(slider.value);text($('.pet-playhead'),time(current));slider.style.setProperty('--percent',current*100/Number(slider.max)+'%')})
   slider.addEventListener('change',()=>{api.action('seek',Number(slider.value));slider.blur()})
  }
  if(openMic){
   $('.pet-listener').hidden=false;text($('.pet-listener span'),transcript||L('我在听…','Listening…'))
   $('[data-act=mic]').setAttribute('aria-pressed','true')
  }
  if(passage)$('.pet-handoff').hidden=false
  if(commands)compose(true)
  if(card)renderSpeech()
  text($id('park-symbol'),mode==='assist'?'D':'P')
  previous='';prevState={};status=''
 }
 function show(k,who,quiet){
  desk.close()
  club.reset(k==='home');mode=k;focus=who;since=clock;hold=false
  suggestion=null
  if(k==='home')seen=false
  card=null;passage=false;commands=false;lineKey='';root.classList.remove('pet-writing')
  voice.hush();draw()
  if(!quiet){
   if(k==='music')say('muse-beat',{size:'small',life:3.47})
   if(k==='nav'&&!api.getInfo().stage.direct&&!api.getInfo().stage.progress&&!api.getInfo().stage.route)say('atlas-together',{size:'small',life:3.14})
   if(k==='assist')say('nova-watch',{display:false})
  }
 }
 function linesFor(id){
  if(mode==='home'){
   const quick={milo:action('pass',...(club.memory?food[club.memory].tag:['去吃汉堡','Burgers']),'route'),atlas:action('nav','导航','Map','route'),nova:action('charge','车控','Car','gear'),muse:action('music','听歌','Play','sound')}
   return roleOps(id)+quick[id]
  }
  if(id==='atlas')return mode==='nav'?action('join','加入途经点','Add stop','plus',true)+action('direct','直接回家','Go direct'):action('nav','看看路线','See route','route',true)
  if(id==='milo')return mode==='nav'?action('shop','看看店铺','View diner','burger',true):action('pass','看看顺不顺路','Check detour','route',true)
  if(id==='nova')return mode==='assist'?action('watch','切换路况','Change traffic','assist'):mode==='charge'?action('music','一起听歌','Play music','play',true)+action('full','更多车控','All controls','gear'):app('charge')+app('assist')
  return mode==='music'?action('toggle','播放 / 暂停','Play / pause','sound'):action('music','一起听歌','Play music','play',true)
 }
 function renderSpeech(){
  const box=$('.pet-bubble')
  if(!card||!box){if(box)box.hidden=true;return}
  const {id,key,size}=card,spoken=script[key]
  const txt=L(spoken.text,english[key]||spoken.text)
  const shown=L(names[id][1],names[id][0])
  box.className='pet-bubble '+(size==='small'?'p-compact':'')
  box.style.setProperty('--tint',tints[id])
  box.classList.toggle('club-line',!!card.ambient)
  box.classList.toggle('club-choice',mode==='home'&&size!=='small')
  const tune=mode==='home'?button('voices-'+id,L('音色','Voice'),'sound','p-tune'):''
  box.innerHTML=size==='small'?'<b>'+icon(voice.recorded(key)?'sound':'group')+shown+'</b><p>'+txt+'</p>':
   '<b>'+shown+'<small>'+L(...cueWords[id])+'</small>'+tune+'</b>'+round('close',L('收起','Close'))+'<p>'+txt+'</p><div>'+linesFor(id)+'</div>'
  box.hidden=false
 }
 function say(key,options={}){
  const line=script[key]
  if(!line||!isActive)return
  if(!options.ambient&&club.busy)club.stop()
  focus=key.split('-')[0];lineKey=key
  voice.say(key,!!options.muted);seen=true
  card=options.display===false?null:{id:focus,key,size:options.size||'full',ambient:!!options.ambient}
  cardUntil=clock+(options.life??Math.max(6.83,voice.duration(key)+2.9))
  renderSpeech()
 }
 function select(id,withSpeech=true){
  if(!names[id])return
  suggestion=null
  if(passage)api.endPass()
  enable();club.stop();compose(false)
  if(withSpeech&&voice.speaking?.id===id&&card?.size==='full'){dismiss();return}
  roleCount=lastRole===id?roleCount+1:0;lastRole=id
  const alt=roleCount%2
  const standard={milo:alt?'milo-here':club.memory?'milo-memory':'milo-treat',atlas:alt?'atlas-here':'atlas-river',nova:alt?'nova-here':'nova-hello',muse:alt?'muse-here':'muse-sun'}
  const special={music:{muse:alt?'muse-tune':'muse-duet',nova:'nova-tease',atlas:'atlas-river',milo:'milo-treat'},assist:{nova:prevState.alert?'nova-watch':'nova-quiet'},charge:{nova:prevState.power?'nova-plug':'nova-hello'},nav:{atlas:prevState.route?'atlas-together':'atlas-river',milo:prevState.taste==='bun'?'milo-treat':'milo-care'}}
  if(withSpeech)say(special[mode]?.[id]||standard[id])
  else focus=id
 }
 function dismiss(stop=true){
  club.stop();clearCard(stop)
  if($('.pet-bubble'))$('.pet-bubble').hidden=true
  if($('.pet-invite'))$('.pet-invite').hidden=true
  if(passage){el.classList.remove('passing');passage=false;if($('.pet-handoff'))$('.pet-handoff').hidden=true}
  seen=true
 }
 function handoff(taste='bun'){
  club.stop(true)
  compose(false);passage=true;seen=true;el.classList.add('passing')
  say(taste==='bun'?'milo-treat':'milo-care',{size:'small',life:4.6})
  $('.pet-handoff').hidden=false
 }
 function compose(show,reason=''){
  commands=show
  root.classList.toggle('pet-writing',show)
  const panel=$('.pet-type')
  if(!panel)return
  panel.hidden=!show
  if(!show)return
  if(club.job)clearCard();else dismiss()
  voice.stopMic()
  if(passage)api.endPass()
  const ex=$('.pet-examples');ex.replaceChildren()
  const suggestions=suggestion?[['好啊','Yes'],['先不了','No'],['换个话题','Next topic']]:prompts[club.prompt]||examples[mode]
  for(const sample of suggestions){
   const b=document.createElement('button');b.type='button';b.dataset.act='sample';b.textContent=L(...sample);ex.append(b)
  }
  text($('.pet-foot'),reason||L('只控制本机模拟场景','Local simulation only'))
  $('#pet-message').focus({preventScroll:true})
 }
 function submit(){
  const m=$('#pet-message'),value=m.value.trim()
  if(!value){m.focus();return}
  m.value='';compose(false);send(value)
 }
 function send(s){
  if(!isActive)return
  if(mode==='home'&&/(换音色|调音色|调整声音|音色设置|伙伴音色|voice settings|change voice)/i.test(s)){
   const who=roster.find(r=>names[r].some(n=>s.toLowerCase().includes(n.toLowerCase())))
   execute('voices-'+(who||focus||'atlas'));return
  }
  enable()
  const id=intent(s,{...api.getInfo().stage,job:club.job,focus:club.owner||focus,act:club.act,invite:suggestion?.action})
  if(id==='unknown'){
   note(L('试试「阿托练习滑板」「聊聊美食」或「周末去哪儿」','Try “Skate”, “Tell a joke” or “Weekend”'))
   return
  }
  execute(id)
 }
 function execute(k){
  if(desk.active)return
  if(mode==='home'&&k.startsWith('voices-')){
   const who=k.slice(7)||focus||'atlas'
   voice.enable();voice.close();suggestion=null;compose(false);dismiss();api.home()
   desk.open(who);return
  }
  enable()
  const st=api.getInfo().stage
  if(!['edit','mic','send','text-close','mic-off'].includes(k))suggestion=null
  if(k.startsWith('life-')){
   if(k==='life-dismiss'&&mode!=='home'){dismiss();return}
   if(passage)api.endPass()
   if(mode!=='home')api.scene('home',true)
   compose(false);seen=true
   club.doAction(k);return
  }
  if(k==='edit'){if(passage)api.endPass();compose(!commands);return}
  if(k==='mic'){if(!club.job&&club.busy)club.stop();compose(false);voice.mic();return}
  if(k==='mic-off'){voice.stopMic();return}
  if(k==='send'){submit();return}
  if(k==='text-close'){compose(false);return}
  if(k==='close'){dismiss();return}
  if(k==='cancel'){
   if(st.offer)api.action('decline-free')
   if(passage)api.endPass()
   else dismiss()
   return
  }
  if(k==='halt-nav'){
   if(passage)api.endPass()
   if(mode==='nav'&&st.running)api.action('drive-map')
   dismiss();note(L('好，先不出发。','Simulation paused.'));return
  }
  if(k==='quiet'){
   if(passage)api.endPass()
   club.pause();dismiss();api.action('pause');voice.stopMic();note(L('好，安静一会儿。','A quiet moment.'));return
  }
  if(passage&&!['pass','mic','cancel'].includes(k))api.endPass()
  if(k==='real-tires'){
   if(!api.getInfo().agents.nova)api.scene('home',true)
   say('nova-unlinked',{size:'small'});return
  }
  if(k==='real-car'){
   if(!api.getInfo().agents.nova)api.scene('home',true)
   say('nova-car',{size:'small'});return
  }
  if(k==='bakery'){
   if(!api.getInfo().agents.milo)api.scene('home',true)
   say('milo-river',{size:'small'});return
  }
  if(k==='soft-song'||k==='sun-song'){
   if(mode!=='music')api.scene('music',true)
   api.action(k);say(k==='soft-song'?'muse-mood':'muse-river',{size:'small'});return
  }
  if(k==='tired'){
   if(!['music','home','nav'].includes(mode))api.scene('home',true)
   api.action('pause');say(mode==='nav'?'milo-tired':'muse-tired',{size:'small'});return
  }
  if(k==='hello'){api.select(focus||'atlas');return}
  if(k==='track-next'){if(mode==='music'){dismiss();api.action('track-next')}return}
  if(roster.includes(k)||k.startsWith('talk-')){
   const id=k.replace('talk-','')
   if(!api.getInfo().agents[id])api.scene('home',true)
   api.select(id);return
  }
  if(k==='reset'){api.home();return}
  if(['night','dawn','noon','dusk'].includes(k)){
   if(!['home','charge'].includes(mode))api.scene('home',true)
   api.phase(k);return
  }
  if(k==='back'||k==='home'){api.scene('home');return}
  if(k==='pass'||k==='burger-stop'){
   if(mode==='nav'&&k==='pass')api.action('shop')
   else api.startPass(k==='burger-stop'?'bun':club.memory||'bun')
   return
  }
  if(k==='full'){api.controls('charge');return}
  if(k==='music'&&mode==='music'){api.action('play');dismiss();return}
  if(k in plain){api.scene(k);return}
  if(['fast','free','short','offer-free','decline-free'].includes(k)){
   if(mode!=='nav')api.scene('nav',true)
   api.action(k);dismiss()
   const key=k==='offer-free'?'switch':k==='decline-free'?'direct':k
   say('atlas-'+key,{size:'small',life:4.44});return
  }
  if(['join','direct','drive-map','shop'].includes(k)){
   if(mode!=='nav')api.scene('nav',true)
   api.action(k);dismiss()
   if(k==='join')say('atlas-river',{size:'small',life:3.12})
   if(k==='direct')say('atlas-direct',{size:'small',life:3.27})
   if(k==='drive-map'&&!st.weekend&&!st.route&&(!st.running||st.arrived))say('atlas-start',{size:'small',life:3.6})
   return
  }
  if(k==='noop')return
  if(k==='watch'||k==='freeze'){
   api.action(k);dismiss()
   if(k==='watch'&&st.scenario==='clear')say('nova-watch',{display:false})
   return
  }
  if(k==='charging')k=st.connect?'stop-charge':'start-charge'
  if(k.startsWith('limit')||['start-charge','stop-charge'].includes(k)){
   if(mode!=='charge')api.scene('charge',true)
   dismiss()
   if(k.startsWith('limit'))api.action('limit',Number(k.slice(5))||undefined)
   else api.action(k)
   return
  }
  if(['play','toggle','swing','again','pause'].includes(k)){
   if(mode!=='music'&&k==='pause'){dismiss();return}
   if(mode!=='music')api.scene('music',true)
   dismiss()
   if(k==='again'){api.action('play',0);say('muse-again',{size:'small',life:2.74})}
   else api.action(k)
  }
 }
 function update(dt){
  clock+=dt
  if(voiceEntry&&isActive&&mode==='home'&&!document.getElementById('app').classList.contains('booting')&&!document.querySelector('dialog[open]')){
   // Deep links must leave audio and the microphone off until a user gesture.
   const id=voiceEntry;voiceEntry=''
   dismiss();api.home();desk.open(id)
  }
  if(suggestion){
   if(commands||openMic)suggestUntil+=dt
   else if(clock>suggestUntil||club.busy)suggestion=null
  }
  if(transcript&&clock>heardUntil){
   transcript=''
   if(openMic)text($('.pet-listener span'),L('我在听…','Listening…'))
  }
  if(card&&clock>cardUntil&&!hold&&!voice.speaking){if(passage||card.ambient)clearCard(false);else dismiss(false)}
  const free=mode==='home'&&!desk.active&&!passage&&!commands&&(!openMic||club.playing)&&(!card||card.ambient)&&!root.classList.contains('pet-menu')&&!document.getElementById('app').classList.contains('booting')
  const life=club.update(dt,free,matchMedia('(prefers-reduced-motion:reduce)').matches)
  return {focus,voicing:desk.active?focus:'',...voice.refresh(),...life}
 }
 function position(box,dot,w,h,pad=0){
  const cw=box.offsetWidth,ch=box.offsetHeight
  let left=clamp(dot.x-cw*.52,Math.min(w*.044,44),w-cw-20)
  const micPad=openMic&&box.classList.contains('pet-bubble')?$('.pet-listener').offsetHeight+10:0
  const minY=h*.102+micPad+(club.paper?($('.club-news')?.offsetHeight||0)+12:0)
  let top=clamp(dot.top-10-ch-pad,minY,h*.797-ch)
  if(mode==='nav'&&w<h){
   const stop=$('.pet-route').getBoundingClientRect()
   if(left<stop.right+10&&top+ch>stop.top-9&&top<stop.bottom+9){
    top=clamp(stop.bottom+12,minY,h*.753-ch)
   }
  }
  if(club.job==='tricks'&&club.owner==='atlas'&&card?.id==='atlas'&&!club.reply&&w/h>1.22&&dot.x>cw+w*.187){
   left=dot.x-cw-Math.max(dot.h*.38,w*.122)
   top=clamp(dot.top-ch*.31,minY,h*.469-ch)
  }
  box.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0)'
  box.style.setProperty('--tip',Math.round(clamp(dot.x-left,18,Math.max(18,cw-18)))+'px')
 }
 function updateScene(st){
  const replace=(id,value,ico=null)=>{
   const found=$('[data-act='+id+']')
   if(!found)return
   if(ico)found.innerHTML=icon(ico)+'<span>'+value+'</span>'
   else text(found.querySelector('span'),value)
  }
  if(mode==='charge'){
   const target=st.limit
   const current=st.percent
   text($('#pet-soc'),Math.floor(current)+'')
   $('.pet-track i').style.width=current.toFixed(2)+'%'
   $('.pet-track em').style.left=target+'%'
   const key=st.power?'on':st.connect?'joining':st.cover>0||st.plug>0?'off':current>=target?'max':'paused'
   const timeLeft=Math.ceil(Math.max(0,target-current)*1.55)
   if(key+target+timeLeft!==status){
    status=key+target+timeLeft
    text($('.power-state'),({
     on:L('正在充电  ·  41 kW','Charging  ·  41 kW'),joining:L('正在连接充电枪…','Connecting…'),
     off:L('正在断开…','Disconnecting…'),paused:L('充电已暂停','Paused'),max:L('已到达上限','Limit reached')
    })[key])
    text($('.power-target'),st.connect?L('预计还需 '+timeLeft+' 分钟  ·  模拟','About '+timeLeft+' min  ·  Simulation'):L('模拟电量','Simulated battery'))
    replace('limit',L('上限 ','Limit ')+target+'%')
    replace('charging',st.connect?L('暂停充电','Pause'):L('开始充电','Start'),st.connect?'pause':'charge')
   }
   if(!st.connect&&st.cover===0&&prevState.cover>0&&!voice.speaking)say('nova-unplug',{size:'small',life:2.544})
  }
  if(mode==='nav'){
   const plan=weekends[st.weekend],place=placeFor(st.taste,st.alt)
   const minutes=plan?.minutes??(st.route?27+place.extra:({short:34,free:39})[st.plan]||27)
   const remaining=Math.round((1-st.progress)*minutes)
   const key=[remaining,st.running,st.route,st.arrived,st.preview,st.plan,st.direct,st.offer,st.taste,st.alt,st.weekend].join('-')
   if(status!==key){
    status=key
    const name={fast:L('高架回家','Expressway'),short:L('距离最短','Shortest route'),free:L('地面回家','Surface streets')}[st.plan]
    text($('.pet-route h2'),st.offer?L('要换路线吗？','Switch routes?'):plan?L(...plan.name):st.route||(!st.running&&!st.progress&&!st.direct)?L(...place.title):name||L('回家','Home'))
    const detail=st.offer?L('省 16 元  ·  多 12 分钟','Save ¥16  ·  +12 min'):st.arrived?L('模拟行程已结束','Trip completed'):st.running||st.progress?L('预计 '+remaining+' 分钟  ·  模拟','About '+remaining+' min  ·  Preview'):
     plan?L('三站 · 模拟车程 '+minutes+' 分钟','3 stops · '+minutes+' min drive'):
     st.route?L('已加入途经点  ·  全程 '+minutes+' 分钟','Stop added · '+minutes+' min total'):st.plan==='free'?L('39 分钟  ·  不收费','39 min  ·  Toll free'):st.plan==='short'?L('34 分钟  ·  红绿灯较多','34 min  ·  More signals'):st.plan==='fast'?L('27 分钟  ·  过路费 16 元','27 min  ·  ¥16 toll'):st.direct?L('原路线  ·  27 分钟','Direct route · 27 min'):L('顺路多 '+place.extra+' 分钟',place.extra+' min detour')+'  ·  '+place.km+' km'
    text($('.pet-trip'),detail)
    const stops=$('.trip-plan')
    stops.hidden=!plan||st.offer
    if(!stops.hidden&&stops.dataset.trip!==st.weekend){
     stops.dataset.trip=st.weekend
     stops.innerHTML=plan.stops.map((pair,i)=>'<li><b>'+(i+1)+'</b><span>'+plan.times[i]+'</span>'+L(...pair)+'</li>').join('')
    }
    replace('join',st.offer?L('走地面','Switch'):st.route?L('已加入','Added'):L('加入途经点','Add stop'),st.route||st.offer?'ok':'plus')
    replace('direct',st.offer?L('保持原路','Keep route'):plan?L('切回家路线','Route home'):st.direct?L('原路线','Direct'):L('不绕路','Go direct'))
    $('[data-act=join]').hidden=!!plan&&!st.offer
    $('[data-act=join]').disabled=st.route&&!st.offer
    $('[data-act=direct]').disabled=!!st.direct&&!st.offer
    replace('shop',st.preview?L('路线全景','Overview'):plan?L('跟随小车','Follow car'):L('看看店铺','View stop'),st.preview||plan?'route':'burger')
    replace('drive-map',st.running?L('暂停模拟','Pause'):st.arrived?L('再走一遍','Replay'):st.progress>0?L('继续模拟','Resume'):L('模拟出发','Simulate trip'),st.running?'pause':'route')
   }
   if(st.arrived&&!prevState.arrived)say('atlas-arrival',{size:'small',life:3.64})
  }
  if(mode==='assist'){
   const key=[st.alert,st.stopped,st.scenario].join('-')
   if(status!==key){
    status=key
    $('.pet-warning').classList.toggle('clear',!st.alert)
    text($('.pet-warning span'),st.alert?L('右侧有车','Vehicle on the right'):L('右侧车辆已驶离','Vehicle has passed'))
    replace('watch',st.scenario==='near'?L('模拟驶离','Move away'):L('模拟靠近','Approach'),st.scenario==='near'?'ok':'watch')
    replace('freeze',st.stopped?L('继续','Resume'):L('暂停','Pause'),st.stopped?'play':'pause')
   }
  }
  if(mode==='music'){
   const bar=$('#pet-position')
   if(st.trackId!==prevState.trackId||st.mixTag!==prevState.mixTag){
    bar.max=st.length;text($('.pet-duration'),time(st.length));text($('.track-name strong'),L(...tracks[st.trackId].name))
    text($('.track-name .pet-tag'),st.mixTag?L(...mixes[st.mixTag].title)+'    '+(st.trackIndex+1)+' / '+st.queue.length:'PHAROS   /   LIVE')
    $('[data-act=track-next]').hidden=st.queue.length<2
   }
   if(st.loadError&&!prevState.loadError)note(L('播放中断了，点播放再听。','Playback paused. Tap play to resume.'))
   if(document.activeElement!==bar){
    text($('.pet-playhead'),time(st.position))
    bar.value=st.position;bar.style.setProperty('--percent',st.position/st.length*100+'%')
   }
   if(previous!==st.playing){
    const toggle=$('[data-act=toggle]')
    toggle.innerHTML=icon(st.playing?'pause':'play')
    toggle.setAttribute('aria-pressed',String(st.playing));previous=st.playing
   }
   if(st.softSong!==prevState.softSong)text($('.track-name small'),st.softSong?L('轻声播放','Soft volume'):L('缪思与伙伴们','Muse & friends'))
   if(st.solo!==prevState.solo)replace('swing',st.solo?L('全员视角','Everyone'):L('主唱视角','Solo'))
  }
  prevState=st
 }
 function track(dots,w,h,pass,f){
  const st=api.getInfo().stage||{}
  updateScene(st)
  const b=$('.pet-bubble'),invite=$('.pet-invite')
  if(card&&b){
   const dot=dots[card.id]
   b.hidden=!dot?.visible||pass>.813||commands
   if(!b.hidden)position(b,dot,w,h)
  }
  if(mode==='home')club.drawUI(dots,w,h,commands||!!openMic&&!club.busy||passage||!!(card&&!card.ambient),f)
  const live=mode==='home'&&!club.busy&&!club.quiet&&!commands&&!openMic&&!passage&&!card&&(!seen||!!suggestion)&&clock-since>.83
  invite.hidden=!live
  if(live){
   const owner=suggestion?.id||'milo'
   const key=suggestion?.action||'pass'
   if(!invite.firstChild||invite.dataset.command!==key||invite.dataset.taste!==club.memory){
    invite.dataset.command=key
    invite.dataset.taste=club.memory
    const prompt={cafe:['路上带杯咖啡吗？','Coffee on the way?'],hot:['去喝碗热汤面吗？','Noodles on the way?'],bread:['顺路去趟面包房？','Stop at the bakery?']}
    const label=suggestion?L(suggestion.cn,suggestion.en):L(...(prompt[club.memory]||['去江边吃汉堡吗？','Burgers by the river?']))
    invite.innerHTML=button(key,'',null)
    invite.firstChild.innerHTML='<b>'+icon(suggestion?'group':'sound')+L(names[owner][1],names[owner][0])+'</b><span>'+label+'</span>'+icon('next')
   }
   if(dots[owner]?.visible)position(invite,dots[owner],w,h,6)
   else invite.hidden=true
  }
  for(const id of roster){
   const target=$('[data-act=talk-'+id+']')
   target.hidden=!dots[id]?.visible
  }
 }
 function onClick(e){
  e.stopPropagation()
  const target=e.target.closest('[data-act]')
  if(!target)return
  if(target.dataset.act==='sample'){
   compose(false);send(target.textContent);return
  }
  if(target.closest('.pet-route')&&prevState.offer){
   if(target.dataset.act==='join'){execute('free');return}
   if(target.dataset.act==='direct'){execute('decline-free');return}
  }
  execute(target.dataset.act)
 }
 el.addEventListener('click',onClick)
 el.addEventListener('pointerover',e=>{if(e.target.closest('.pet-bubble'))hold=true})
 el.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('.pet-bubble'))hold=false})
 document.addEventListener('pointerdown',e=>{
  if(!isActive)return
  if(commands&&!e.target.closest('.pet-type')){
   compose(false)
   if(e.target.closest('#viewport'))e.stopPropagation()
  }
  if(el.contains(e.target))return
  if(e.target.closest('#lake-overlay,header')&&!passage)dismiss()
 },true)
 document.addEventListener('keydown',e=>{
  if(!isActive||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
  if(root.classList.contains('pet-menu')||document.querySelector('dialog[open]'))return
  if(e.key==='Escape'){
   suggestion=null
   if(commands)compose(false)
   else if(openMic)voice.stopMic()
   else if(passage)api.endPass()
   else if(club.busy||card)dismiss()
   else if(mode!=='home')api.scene('home')
   else api.home()
   return
  }
  if(e.target.matches('input,textarea,[contenteditable]'))return
  if(mode==='home'&&e.key.toLowerCase()==='v'){e.preventDefault();execute('voices-');return}
  const key={'1':'home','2':'charge','3':'music','4':'nav','5':'assist','/':'edit',m:'mic',M:'mic',r:'reset',R:'reset'}[e.key]
  if(key){e.preventDefault();execute(key);return}
  if(e.code==='Space'&&!e.target.closest('button,a')&&['music','assist','nav'].includes(mode)){
   e.preventDefault();execute(({music:'toggle',assist:'freeze',nav:'drive-map'})[mode])
  }
 },true)
 new MutationObserver(()=>{if(!el.hidden&&!desk.active)draw()}).observe(root,{attributes:true,attributeFilter:['lang']})
 return {enable,mount,hide,show,select,execute,silence,say,dismiss,handoff,update,track,send,
  info(){return {club:{...club.info(),invite:suggestion?.action||''},line:voice.speaking?.line||'',energy:voice.speaking?.power||0,clip:voice.speaking?.clip||'',voicing:desk.active,caption:card?.key||'',listening:!!openMic,writing:commands}},
  get focus(){return focus}}
}
