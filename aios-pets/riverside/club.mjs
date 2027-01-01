import {makeNews,makePicker,byId,findTrick,actionDeck} from './rounds.mjs'
import {L} from './copy.mjs'
import {names,roster} from './cast.mjs'
import {jobs,food,weekends,getList,recall,remember} from './errands.mjs'
import {bar,topics,panel} from './club-ui.mjs'
import {clamp} from './shape.mjs'

// These are replies to a requested performance. Close on the performer,
// then let the other characters enter the shot as they answer.
const encore={
 'atlas:spill':'landing','atlas:pose':'photo','atlas:ollie':'shadows',
 'nova:gauge':'wheels','muse:listen':'chips','muse:baton':'nod',
 'milo:coffee':'nodrink','milo:sniff':'soup'
}
const colors={nova:'#c8b9ff',milo:'#ffd396',atlas:'#93ffe3',muse:'#ffafd8'}
const cut=(min,max)=>min+(max-min)*Math.random()
const uid=k=>k.split('-')[0]
const name=k=>L(names[k][1],names[k][0])
const roleAt=k=>roster.includes(k)
const sideActs={
 landing:[null,'watch',null],buns:[null,'tablet',null],bricks:[null,null,'baton'],
 sunset:[null,'coffee','scout'],alarm:[null,'mix',null],detour:[null,null,'record'],
 song:[null,'watch',null],soup:[null,'listen',null],rail:[null,'offer','tablet'],
 ice:[null,'baton','peek'],saturday:[null,'watch','sway'],newsplace:[null,'tablet',null],
 shadows:[null,'clap',null],nod:[null,'practice','baton'],burger:[null,'watch',null],
 board:[null,'peek',null],wheels:[null,'inspect',null],late:[null,'mix','coffee']
}
export function createClub(api){
 const {el,voice}=api,$=s=>el.querySelector(s)
 let local
 try{local=globalThis.localStorage}catch{}
 const feed=makeNews(),choose=makePicker(Math.random,api.recorded),draw=actionDeck()
 let preset=new URLSearchParams(location.search).get('story')
 if(!byId(preset))preset=''
 let t=0,enabled=false,audible=false,quiet=false,menu=false,play=null,task=null
 let next=4.86,nextMove=1.2,barKey='',dirty=true
 let callback='',expiresAt=0
 const recent=[]
 function follow(story){
  callback=recent.includes(story)?'':story
  expiresAt=t+110
 }
 let lastSolo='',speakingId='',otherId='',voiceAt=0,holdNews=0,paper=null
 let current={am:0,pm:0},lastTrip='glow',memory=recall(local),lastNews=0
 const moves={},rendered=new WeakMap()
 // Keep a button alive from pointerdown through click, even when a line ends mid-tap.
 function fill(node,html){
  if(rendered.get(node)===html)return
  node.innerHTML=html;rendered.set(node,html)
 }
 function repaint(){dirty=true}
 function resetTimer(delay=cut(11.6,19.4)){
  next=t+delay;nextMove=t+Math.min(delay*.48,cut(1.95,4.5))
 }
 function arm(){preset='';audible=true;repaint()}
 function reset(active=false){
  stop(true);enabled=active
  if(active){next=t+cut(4.22,6.18);nextMove=t+1.4;lastNews=-Infinity}
  barKey='';repaint()
 }
 function stop(clear=false){
  if(play||task)api.clear()
  play=task=null;menu=false;speakingId=otherId='';paper=null;holdNews=0
  for(const id of roster){
   if(!moves[id])continue
   if(clear)delete moves[id]
   else moves[id].release??=t
  }
  resetTimer();repaint()
 }
 function pause(){quiet=true;callback='';stop();repaint()}
 function speak(key,opts={}){
  voiceAt=t;speakingId=uid(key)
  api.say(key,{size:'small',life:2.85,ambient:true,muted:!audible,...opts})
 }
 function move(id,requested,force=false){
  if(!roleAt(id))return
  const data=force&&findTrick(id,requested)||draw(id,requested)
  const [key,,,duration]=data
  moves[id]={key,start:t,duration}
  return data
 }
 function playStory(request='',staged=false){
  if(!enabled)return
  const picked=request||(!quiet&&callback&&t<expiresAt?callback:'')
  const p=choose(picked,new Date(),feed.read(),audible)
  callback=''
  if(!p){api.note(L('暂时没有可核实的今日新闻，先聊点别的吧。','No verified stories today. Let’s pick another topic.'));resetTimer();return}
  recent.push(p.id);if(recent.length>6)recent.shift()
  const [id,key]=p.start.split(':')
  const prelude=p.id==='landing'?1.5:p.id==='shadows'?.1:p.id==='bricks'?.46:.27
  play={story:p,index:-1,due:t+prelude,started:t,staged}
  speakingId='';otherId=uid(p.turns[1])
  if(p.source){paper=p.source;holdNews=Infinity}
  if(!staged)move(id,key,true)
  repaint()
 }
 function nextLine(){
  const {story}=play
  const n=++play.index,key=story.turns[n]
  if(!key){
   play=null;speakingId=otherId='';holdNews=t+3.8;api.clear()
   if(!task&&!quiet)api.offer(story.id)
   resetTimer();repaint();return
  }
  const id=uid(key)
  if(n===1&&play.staged)task.wideAt=t
  const next=story.turns[n+1]||story.turns[n-1]
  otherId=uid(next)===id?uid(story.turns[0]):uid(next)
  const action=sideActs[story.id]?.[n]
  if(action&&findTrick(id,action))move(id,action,true)
  speak(key,{life:30});play.due=null
 }
 function groupTick(){
  if(voice.speaking)return
  if(play.due===null){
   const i=play.index,lines=play.story.turns
   const pause=i===lines.length-1?.8:cut(.21,.44)
   play.due=t+pause
   if(i<lines.length-1)otherId=uid(lines[i+1])
  }
  if(t>=play.due)nextLine()
 }
 function update(dt,free,reduced){
  t+=dt
  if(!enabled)return {}
  // Reading the response during the first GPU compile can run down the fetch timer.
  if(free&&t-lastNews>58){feed.update();lastNews=t}
  if(!free){
   if(play){
    if(task){play=null;speakingId=otherId='';api.clear()}
    else stop()
   }
   if(voice.listening||voice.busy)resetTimer(8.4)
   else if(!task)resetTimer(4.7)
  }
  if(preset&&free&&!menu&&!play&&!task){
   const scene=preset
   preset=''
   playStory(scene)
  }
  if(task){
   if(play&&free)groupTick()
   if(task.job==='tires'){
    if(!task.completed&&t-task.start>=4.96){
     task.completed=true;follow('wheels');repaint()
     if(!voice.speaking)speak('nova-four')
    }
   }else if(task.job==='tricks'&&!play&&free&&t-task.start>task.duration+10.5){
    stop()
   }
  }else if(free&&!menu&&play)groupTick()
  else if(free&&!menu&&!voice.speaking){
   if(!quiet&&t>=next)playStory()
   else if(!reduced&&t>nextMove&&(quiet||next-t>5.75)){
    const bag=roster.filter(id=>!moves[id]&&id!==lastSolo)
    if(bag.length){
     const id=bag[Math.floor(Math.random()*bag.length)]
     move(id);lastSolo=id
    }
    nextMove=t+cut(3.56,6.84)
   }
  }
  const currentMoves={}
  for(const id of roster){
   const a=moves[id]
   if(!a)continue
   const age=t-a.start
   if(age>a.duration||t-a.release>.36){delete moves[id];continue}
   if(!reduced)currentMoves[id]={...a,age,stop:a.release==null?1:1-clamp((t-a.release)/.35,0,1)}
   else if(task?.id===id&&task.job==='tricks'&&a.release==null){
    // A deliberately selected performance can be inspected as one still pose.
    currentMoves[id]={...a,age:a.duration*(a.key==='ollie'?.43:.495),stop:1,still:true}
   }
  }
  let talk=null
  if(play){
   const i=Math.max(0,play.index),story=play.story
   const nextKey=story.turns[i+1]
   talk={id:speakingId||uid(story.turns[0]),to:otherId,age:t-voiceAt,
    pre:!voice.speaking,reply:nextKey&&uid(nextKey),story:story.id,index:play.index,elapsed:t-play.started}
  }
  const work=task?{id:task.id,job:task.job,age:t-task.start,act:task.act,wide:task.wideAt==null?0:clamp((t-task.wideAt)/.63,0,1),completed:task.completed}:null
  return {talk,moves:currentMoves,work}
 }
 function drawUI(dots,w,h,hidden,f){
  if(!enabled)return
  const b=$('.club-bar'),pop=$('.club-topic'),pane=$('.club-panel'),poster=$('.club-news')
  if(!b)return
  const hide=hidden||!enabled
  const code=[quiet,audible,menu,play?.story.category].join('/')
  if(dirty||barKey!==code){
   fill(b,bar({quiet,audible,play,menu}))
   fill(pop,menu?topics({quiet}):'')
   if(task){
    fill(pane,panel(task));pane.dataset.job=task.job
    pane.style.setProperty('--role',colors[task.id])
   }
   if(paper){
    poster.href=paper.url
    const [year,month,day]=paper.date.split('-')
    const stamp=day?month+'/'+day:L(Number(month)+' 月专题',year+'/'+month+' feature')
    poster.querySelector('b').textContent=paper.source+' · '+stamp
    poster.querySelector('span').textContent=paper.title
    poster.title=L('查看原文','Open source')+' · '+paper.title
   }
   el.classList.toggle('club-working',!!task)
   el.classList.toggle('club-running',!!play)
   dirty=false;barKey=code
  }
  b.hidden=hide||!!task;pop.hidden=hide||!menu
  pane.hidden=hide||!task
  if(task?.job==='tricks'){
   const meter=pane.querySelector('.club-timer i')
   if(meter)meter.style.transform='scaleX('+clamp((t-task.start)/task.duration,0,1)+')'
  }
  poster.hidden=hide||!paper||t>holdNews||!!task||!!menu
  const wait=$('.club-whisper')
  const nextId=f.talk?.reply
  const after=nextId&&f.talk?.id!==nextId&&voice.speaking&&
   (api.length(voice.speaking.line)-voice.speaking.seconds<.72*(voice.speaking.captionOnly?1:voice.speaking.rate))
  const dot=dots[nextId]
  wait.hidden=!!(hide||!after||!dot?.visible||f.reduced||Math.abs(dot.x-(dots[f.talk?.id]?.x||0))<w*.204)
  if(!wait.hidden){
   wait.querySelector('span').textContent=name(nextId)
   wait.style.setProperty('--role',colors[nextId])
   wait.style.left=clamp(dot.x,54,w-54)+'px';wait.style.top=clamp(dot.top-19,h*.175,h*.645)+'px'
   const a=$('.pet-bubble').getBoundingClientRect(),r=wait.getBoundingClientRect()
   if(r.right+8>a.left&&r.left<a.right+8&&r.top<a.bottom+8&&r.bottom+8>a.top)wait.hidden=true
  }
  const wheels=$('.club-wheels')
  wheels.hidden=hide||task?.job!=='tires'
  if(!wheels.hidden)Array.from(wheels.children).forEach((item,i)=>{
   const dot=f.tires?.[i]
   item.hidden=!(dot?.visible&&dot.on)
   if(item.hidden)return
   const half=item.offsetWidth/2,high=item.offsetHeight/2
   const limit=pane.getBoundingClientRect()
   let x=clamp(dot.x,half+8,w-half-8),y=clamp(dot.y,h*.115,h*.79)
   if(y+high>limit.top-6&&x-half<limit.right+6){
    if(limit.right+half+10<w*.53)x=limit.right+half+10
    else y=limit.top-high-10
   }
   item.style.left=x+'px'
   item.style.top=y+'px'
  })
 }
 function open(id,variant){
  stop();api.clear()
  const job=jobs[id][2]
  task={id,job,start:t,memory,completed:false};repaint()
  api.face(id);api.home()
  if(job==='tires'){
   move('nova','gauge',true)
   speak('nova-gauge')
  }
  if(job==='food'){
   const chosen=variant&&Object.hasOwn(food,variant)?variant:memory
   task.taste=chosen;move(id,chosen==='cafe'?'coffee':'peek',true)
   speak(!chosen?'milo-like':memory===chosen?'milo-memory':'milo-care')
  }
  if(job==='mix'){
   const when=variant||((new Date().getHours()<14)?'am':'pm')
   task.when=when;task.version=current[when]
   move(id,'mix',true);speak('muse-'+when)
  }
  if(job==='trip'){
   task.trip=variant||lastTrip;lastTrip=task.trip
   move('atlas',variant?'scout':'draw',true)
   speak(variant?({glow:'atlas-photo',rain:'atlas-together',slow:'atlas-river'})[variant]:'atlas-here')
  }
 }
 function perform(id,requested){
  stop();api.clear();api.face(id);api.home()
  const [key,,,duration,line]=move(id,requested)
  task={id,job:'tricks',act:key,start:t,duration}
  const clip=encore[id+':'+key]
  if(clip&&!quiet)playStory(clip,true)
  else speak(key==='spill'&&quiet?'atlas-sorry':line,{life:duration+.28})
  repaint()
 }
 function save(key){
  const ok=remember(local,key)
  memory=key
  if(task?.job==='food'){task.memory=key;task.remembered=ok&&!!key}
  if(!key)callback=''
  if(!ok)api.note(L('本机存储不可用，仅在当前页面生效。','Storage unavailable. This page only.'))
  else if(!key)api.note(L('已忘记你保存的口味。','Taste preference removed.'))
  repaint();return ok
 }
 function doAction(raw){
  const k=raw.slice(5)
  if(k==='dismiss'){stop();api.clear();api.home();return}
  if(k==='quiet'){pause();api.clear();return}
  if(k==='forget'){
   if(task?.job==='food'){task.taste='';api.clear()}
   save('');return
  }
  if(k==='menu'){
   const show=!menu
   if(show){stop();api.clear()}
   menu=show;repaint();return
  }
  if(k==='listen'){
   quiet=false;menu=false
   if(play){
    const key=play.story.turns[play.index]
    if(!task&&!play.story.turns.slice(Math.max(0,play.index)).some(api.recorded)){
     const topic=play.story.category
     stop();api.clear();playStory(topic)
    }else if(key){speak(key,{life:30});play.due=null}
   }else{stop();api.clear();playStory()}
   repaint();return
  }
  if(k==='next'||k.startsWith('topic-')){
   quiet=false;stop();api.clear();playStory(k.slice(6));return
  }
  if(k.startsWith('job-')&&roleAt(k.slice(4))){open(k.slice(4));return}
  if(k.startsWith('start-')&&['am','pm'].includes(k.slice(6))){
   const tag=k.slice(6)
   follow(tag==='am'?'alarm':'song')
   stop();api.scene('music',true);api.action('queue',{tag,tracks:getList(tag,current[tag])});return
  }
  if(k.startsWith('mix-')&&['am','pm'].includes(k.slice(4))){open('muse',k.slice(4));return}
  if(k.startsWith('trip-')&&Object.hasOwn(weekends,k.slice(5))){open('atlas',k.slice(5));return}
  if(k.startsWith('stage-')&&roleAt(k.slice(6))){perform(k.slice(6));return}
  if(k.startsWith('do-')){
   const [id,key]=k.slice(3).split(':')
   if(findTrick(id,key))perform(id,key)
   return
  }
  if(k.startsWith('taste-')||k.startsWith('save-')){
   const fav=k.split('-')[1]
   if(!Object.hasOwn(food,fav))return
   const saved=k.startsWith('save-')&&save(fav)
   open('milo',fav)
   task.remembered=saved
   return
  }
  if(!task)return
  if(task.job==='food'){
   if(!task.taste){api.note(L('先挑一种口味吧。','Pick a taste first.'));return}
   if(k==='another'){
    task.alt=!task.alt
    task.remembered=false
    move('milo',task.taste==='cafe'?'coffee':'offer',true)
    speak('milo-change')
   }
   if(k==='remember'&&task.taste){save(task.taste);speak('milo-memory')}
   if(k==='preview'&&task.taste){
    const {taste,alt}=task
    follow(({cafe:'nodrink',hot:'soup',bread:'buns',bun:'burger'})[taste])
    stop();api.clear();api.preview({taste,alt:!!alt});return
   }
  }else if(task.job==='mix'){
   if(k==='swap'){
    current[task.when]=task.version=(task.version+1)%4
    move('muse','mix',true);speak('muse-edit')
   }
   if(k==='play'){
    const {when,version}=task
    follow(when==='am'?'alarm':'song')
    stop();api.scene('music',true);api.action('queue',{tag:when,tracks:getList(when,version)});return
   }
  }else if(task.job==='trip'&&k==='plan'){
   const {trip}=task
   follow(({glow:'sunset',slow:'detour',rain:'hush'})[trip])
   stop();api.scene('nav',true);api.action('weekend',trip)
   speak(trip==='slow'?'atlas-chill':trip==='rain'?'atlas-done':'atlas-river');return
  }
  repaint()
 }
 function info(){
  return {job:task?.job||'',owner:task?.id,taste:task?.taste||'',trip:task?.trip,when:task?.when,memory,
   play:play?.story.id||'',topic:play?.story.category||'',turn:play?.index,source:play?.story.source?.date,
   quiet,audible,menu,actions:Object.fromEntries(Object.entries(moves).map(([id,m])=>[id,{key:m.key,age:t-m.start}])),
   checked:!!task?.completed,liveStories:feed.read().length}
 }
 return {arm,reset,stop,pause,doAction,update,drawUI,repaint,info,
  get prompt(){return task?.job==='food'&&!task.taste?'choose':task?.job},get act(){return task?.act},get owner(){return task?.id},get reply(){return task?.wideAt!=null},get memory(){return memory},get busy(){return !!(play||menu||task)},get quiet(){return quiet},
  get menu(){return menu},get job(){return task?.job||''},get active(){return enabled},
  get paper(){return !!paper&&t<=holdNews},get playing(){return !!play}}
}
