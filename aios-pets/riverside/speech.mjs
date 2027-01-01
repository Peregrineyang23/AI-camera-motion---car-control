import {lines} from './lines.mjs'
import {replies,dynamics} from './lips.mjs'
import {Listener} from './listener.mjs'
import {loadURL,clamp,mix} from './shape.mjs'

import {captions} from './repertoire.mjs'
import {mouths} from './ensemble-audio.mjs'
import {createVoiceBank} from './voice-bank.mjs'
import {dailyIntent} from './errands.mjs'
export const script={...lines,...replies,...captions}
const beatCue={nod:'settle',soft:'listenTogether',shy:'consider',poker:'settle',shrug:'explain',point:'indicate',listen:'listen',think:'consider',look:'listen',count:'explain',offer:'explain',conduct:'indicate',laugh:'welcome'}
const cues={ 'muse-tired':'listenTogether','milo-tired':'listenTogether','atlas-together':'indicate',
 'atlas-river':'indicate','nova-watch':'consider','nova-quiet':'settle','nova-unplug':'settle','muse-sun':'welcome'}
let history=false
export function makeSpeech(notify){
 const a=new Audio()
 const bank=createVoiceBank(script,{...dynamics,...mouths})
 let release
 const duration=key=>bank.describe(key)?.duration||0
 const recorded=key=>!!bank.describe(key)?.audio
 a.preload='auto'
 let speaking,listen=false,level=0,soft=false,done=0,waiting=0,busy=false,deadline=0
 let ticket=0,attempt=0
 function enable(){
  if(history)return
  history=true
  // One media element is reused so follow-up replies remain inside the user's consent to play.
  a.volume=0
  a.src=loadURL('voice/atlas-here.mp3')
  const turn=ticket
  a.play().then(()=>{if(turn===ticket){a.pause();a.currentTime=0}}).catch(()=>{})
 }
 function hush(){
  ticket++;speaking=null;a.pause();a.onended=null;a.onerror=null
  release?.();release=null
 }
 function stopMic(){
  attempt++;reader.close();level=0;listen=busy=false;deadline=0;clearTimeout(waiting);notify.listen(false)
 }
 function close(){hush();if(listen||busy)stopMic()}
 function say(key,captionOnly=false,override){
  const item=script[key];if(!item)return
  hush()
  const id=key.split('-')[0]
  const token=ticket
  const take=bank.describe(key,override)
  speaking={line:key,id,text:item.text,cue:cues[key]||beatCue[item.mood]||'welcome',mood:item.mood,seconds:0,stress:0,power:0,closure:0,score:atob(take.mouth),vowel:'A',
   pending:true,clip:take.file,factor:take.factor,rate:take.rate,duration:take.duration}
  const finished=()=>{
   if(ticket!==token)return
   release?.();release=null
   speaking=null;done=performance.now();notify.done(key)
  }
  const simulate=()=>{
   if(ticket!==token||!speaking)return
   a.onended=a.onerror=null
   release?.();release=null
   speaking.pending=false;speaking.captionOnly=true;speaking.start=performance.now();speaking.end=take.duration
  }
  if(captionOnly||!take.audio){simulate();return}
  const failed=()=>{
   if(ticket!==token||!speaking||speaking.captionOnly)return
   if(override){notify.blocked();finished()}else{notify.blocked();simulate()}
  }
  function play(material,tuned=true){
   if(ticket!==token||!speaking){material.release?.();return}
   release=material.release
   speaking.pending=false
   const speed=tuned?take.playback:take.rate
   speaking.factor=tuned?take.factor:1
   a.volume=1;a.preservesPitch=true;a.defaultPlaybackRate=speed
   a.src=material.src;a.playbackRate=speed;a.onended=finished;a.onerror=failed
   a.play().catch(failed)
  }
  const result=bank.prepare(take)
  if(result.then)result.then(play).catch(()=>{
   if(override)failed()
   else play({src:loadURL('voice/'+take.file+'.mp3')},false)
  })
  else play(result)
 }
 function refresh(){
  if(speaking?.captionOnly&&performance.now()-speaking.start>=speaking.end*1000){
   const key=speaking.line;speaking=null;notify.done(key)
  }
  const x=speaking
  if(x){
   const seconds=x.seconds=x.pending?0:x.captionOnly?(performance.now()-x.start)/1000:a.currentTime*x.factor
   const i=40*seconds,j=Math.floor(i)
   const first=x.score.charCodeAt(j)||0,next=x.score.charCodeAt(j+1)||0
   const power=mix(first>>3,next>>3,i-j)/31
   x.power=power*((first&7)===5?.31:1)
   if(!x.score){
    const s=x.text[Math.floor(seconds*x.text.length/x.end)]
    x.power=/[。…？！、，]/.test(s)?0:.52*Math.abs(Math.sin(seconds*14.7))
   }
   x.stress=clamp(power*1.46-.38,0,1)
   x.closure=(first&7)===5?.61:Math.max(0,.32-power)
   x.vowel='AEIOUI'[first&7]||'A'
  }
  return {voice:speaking,level,listener:listen}
 }
 const reader=new Listener({
  talking:()=>speaking?.captionOnly?'':speaking?.text||'',
  ready:()=>{busy=false;listen=true;notify.listen(true);timeout()},
  level:l=>{level=l;notify.level(l)},
  begin:()=>{hush();notify.begin();timeout()},
  partial:t=>notify.result(t,false),
  final:(t,raw,ms)=>{
   if(!listen)return
   timeout()
   if(t)notify.result(t,true)
   else notify.unclear()
  },
  fail:message=>{stopMic();notify.fail(message)}
 })
 function timeout(){
  clearTimeout(waiting)
  waiting=window.setTimeout(()=>{if(listen)stopMic()},22000)
 }
 async function mic(){
  if(listen||busy){stopMic();return}
  enable();busy=true
  const count=++attempt
  notify.listen('busy')
  let available=false
  if(location.protocol!=='file:'&&/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname)){
   try{
    const res=await fetch('./api/petos/health',{cache:'no-store',signal:AbortSignal.timeout(2300)})
    available=res.ok&&/PetOS-Riverside · (large|compact)/.test(await res.text())
   }catch{}
  }
  if(count!==attempt)return
  if(!available){
   stopMic();notify.fail('local');return
  }
  await reader.start()
 }
 return {bank,duration,recorded,enable,hush,close,say,mic,stopMic,refresh,get listening(){return listen},get busy(){return busy},get speaking(){return speaking}}
}

// Intents are local and deliberately limited to the prototype's simulated functions.
// Never relay free text, voice, or shortcuts to an external device or vehicle.
export function intent(text,state={}){
 const words=String(text).toLowerCase().replace(/[\s，。？！、,.!?“”]/g,'')
 const has=r=>r.test(words)
 const daily=dailyIntent(words,state)
 if(daily)return daily
 if(has(/(不要|不想|别|不用|停止|先不|取消|暂不|暂时不)(开始|模拟|帮我|再)?(出发|导航|开车|行程|走了|带路)/))return 'halt-nav'
 if(has(/(不要|不想|先别|不用|别|先不)(再|帮我|开始|继续)?(充电|冲电|插枪)/))return 'stop-charge'
 if(state.entry==='nav'&&state.offer){
  if(has(/不要|不用|先不|不了|算了|取消|保持|不换|^否$|^no$/))return 'decline-free'
  if(has(/^(好|好的|好啊|行|可以|确认|就这条|换|换吧|走|走吧|对|没错|yes|ok)$/))return 'free'
 }
 if(has(/不走高速|免过路费|不收费|免费路线|不收钱|不付费|少花钱|省钱|避开收费|tollfree/))return state.entry==='nav'&&state.plan==='fast'?'offer-free':'free'
 if(has(/最短|距离短|少开几公里|shortest/))return 'short'
 if(has(/最快|时间短|高架|赶时间|fastest/))return 'fast'
 if(has(/走地面|^免费$|走免费|走普通路|免高速费/))return 'free'
 if(has(/(真实|实际|实车|真车|连接上车|接入实车|realtire|realtyre|realcar|realbattery)/))return has(/胎压|轮胎|tire|tyre/)?'real-tires':'real-car'
 if(has(/取消途经|取消途径/))return 'direct'
 if(has(/(不要|别|不用|停止|先不|取消|不想)(再|给我|帮我)?(加入|加上|绕路|绕道|吃汉堡|去吃)/))return 'direct'
 if(has(/(不要|别|不用|先不|不想)(再|给我|帮我)?(播放|放歌|听歌|听音乐|唱歌)/))return 'pause'
 if(has(/取消|^算了$/))return 'cancel'
 if(has(/关闭麦克风|关麦|不听了|stoplistening/))return 'mic-off'
 if(has(/停止说话|打断|先别说|安静|闭嘴|别说了|静音|安靜|bequiet|^停$|^stop$/))return 'quiet'
 if(has(/主页|首页|回到江岸|回到桌面|回桌面|去桌面|回首页|滑板公园|launcher|^home$|返回桌面|返回首页|^返回$/))return 'home'
 if(has(/先不绕|不吃|不用加|不要去|不加|别去|不绕|取消途经|取消途径|走原路|原路线|照原路|直接回家|直达|不顺路|skip|direct/))return 'direct'
 if(has(/充电上限|充到|冲到|chargeto/)){
  const amount=words.replace(/百分之/g,'')
  const digits=amount.match(/(?<!\d)(?:100|[789][05])(?!\d)/)
  const chinese=amount.match(/(?:一?百|[七八九]十五?)(?![一二三四五六七八九十])/)?.[0]
  if(digits)return 'limit'+digits[0]
  if(chinese)return 'limit'+(chinese.includes('百')?100:({'七':70,'八':80,'九':90}[chinese[0]]+(chinese.endsWith('五')?5:0)))
  return 'charge'
 }
 if(has(/停止充|暂停充|拔枪|关掉充|停止冲|暂停冲|关充电|关闭充|不充|拔掉|unplug/))return 'stop-charge'
 if(has(/开始充|继续充|插上|插枪|接上|重新充|开始冲/))return 'start-charge'
 if(has(/电量|电池|多少电|剩余电|剩下.*电|充电|冲电|车控|车况|车辆控制|charge|battery/))return 'charge'
 if(has(/驶离|离开|开走了|旁车走|已远离|clear/)&&state.entry==='assist')return state.scenario==='near'?'watch':'reset'
 if(has(/右侧|右边|邻车|变道|智驾|驾驶辅助|辅助驾驶|自动驾驶|assist|highway/))return 'assist'
 if(has(/暂停|先停|停止|停一下|不唱|不听|停下|pause/))return state.entry==='assist'?(state.stopped?'noop':'freeze'):state.entry==='nav'?'halt-nav':'pause'
 if(has(/面包店|想吃面包|bakery/))return 'bakery'
 if(has(/轻一点|轻点儿|轻点的|轻柔|温柔一点|小声|音量小|雨声|softer|quieter/))return 'soft-song'
 if(has(/(晚霞|黄昏|夕阳|日落|江边).*(歌|音乐)|(歌|音乐).*(日落|夕阳|江边|黄昏|晚霞)|sunsetsong/))return 'sun-song'
 if(has(/从头|重播|再来一遍|再听一遍|replay|restart/))return 'again'
 if(has(/累|疲惫|疲劳|不高兴|心情不好|难过|烦|不开心|休息|放松|tired|sad/))return 'tired'
 if(has(/继续|接着|恢复|接下去|resume/))return state.entry==='assist'?(state.stopped?'freeze':'noop'):state.entry==='nav'?(state.running?'noop':'drive-map'):state.entry==='charge'?'start-charge':'play'
 if(has(/播放|听歌|唱歌|音乐|放歌|放一首|来一首|放首|点歌|歌曲|合唱|跳舞|跳个舞|music|play|song|sing/))return 'music'
 if(has(/开始导航|模拟出发|出发|开车|开始模拟|走起|走吧|goahead|startnav/))return state.entry==='nav'&&state.running?'noop':'drive-map'
 if(has(/加入|加上|加个|就这家|顺路去|途经|途径|addstop/))return 'join'
 if(has(/就去|想去|去吧|^好啊?$|^可以$|^行$|^确认$|^就这条$|^yes$/)&&state.entry==='nav')return 'join'
 if(has(/^好啊?$|^可以$|^就去吧?$|^去吧$|^yes$/)&&state.entry==='home')return 'pass'
 if(has(/汉堡|汉宝|hamburger|burger/))return 'burger-stop'
 if(has(/饿|晚餐|晚饭|晚点吃|吃点|想吃|去吃|好吃|美食|米洛带|米洛请|汉宝|hamburger|burger|food|dinner/))return 'pass'
 if(has(/导航|江边|回家|路线|路径|地图|领路|带路|怎么走|地图|map|route|river|nav/))return 'nav'
 if(has(/晚上|夜景|夜晚|深夜|夜间|黑夜|night/))return 'night'
 if(has(/白天|正午|中午|day|noon/))return 'noon'
 if(has(/傍晚|日落|黄昏|晚霞|夕阳|dusk|sunset/))return 'dusk'
 if(has(/清晨|日出|早上|dawn/))return 'dawn'
 if(has(/复位|重置|视角|reset/))return 'reset'
 if(has(/诺瓦|诺娃|诺华|nova/))return 'nova'
 if(has(/阿拓|阿托|阿拓哥|atlas/))return 'atlas'
 if(has(/缪思|缪斯|妙思|妙斯|muse/))return 'muse'
 if(has(/米洛|米罗|米落|milo/))return 'milo'
 if(has(/你好|嗨|在吗|hello|^hi$/))return 'hello'
 return 'unknown'
}
