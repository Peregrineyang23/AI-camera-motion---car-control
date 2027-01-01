import {L,button,round,icon,time} from './copy.mjs'
import {names} from './cast.mjs'
import {jobs,food,weekends,getList,tracks,trackLength,mixes,kpa,wheelNames,placeFor} from './errands.mjs'
import {series} from './repertoire.mjs'
import {tricks} from './rounds.mjs'
const ui=(id,txt,ico='',high=false)=>button('life-'+id,txt,ico,high?'p-bright':'')
const x=(cn,en)=>round('life-dismiss',L(cn,en),'close')
const name=id=>L(names[id][1],names[id][0])
const title=(id,cn,en)=>'<div class="club-sub"><i></i>'+name(id)+'<span> / </span>'+L(cn,en)+'</div>'
const field=(a,b)=>'<h2>'+a+'</h2><p>'+b+'</p>'
const ops=html=>'<div class="club-ops">'+html+'</div>'
export const container=()=>`
 <div class="club-bar" hidden></div>
 <div class="club-topic" hidden></div>
 <a class="club-news" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" hidden><b></b><span></span>${icon('next')}</a>
 <div class="club-whisper" hidden><span></span><i></i><i></i><i></i></div>
 <section class="club-panel" hidden></section>
 <div class="club-wheels" hidden>${wheelNames.map(([cn,en],i)=>'<div><span>'+L(cn,en)+'</span><b>'+kpa[i]+'</b><small>kPa</small></div>').join('')}</div>`
export function bar({quiet,audible,play,menu}){
 const topic=play?.story.label&&play.story.category==='focus'?L('今日 · '+play.story.label.split(' · ').at(-1),'Today'):play?L(...series[play.story.category]):L('话题','Topics')
 const listen=!audible||quiet
 return (listen?ui('listen',L(quiet?'继续闲聊':'听他们聊',quiet?'Resume chat':'Listen'),'sound',!quiet):
  round('life-quiet',L('暂停闲聊','Pause the conversation'),'calm'))+
  ui('menu',menu?L('收起','Close'):topic,'group')+
  round('life-next',L('换个话题','Next conversation'),'shuffle')
}
export function topics({quiet}){
 return '<nav>'+Object.entries(series).map(([k,pair])=>ui('topic-'+k,L(...pair))).join('')+'</nav>'+
 '<div>'+ui('next',L('随便聊聊','Surprise me'),'shuffle')+ui(quiet?'listen':'quiet',L(quiet?'恢复闲聊':'暂停闲聊',quiet?'Resume chat':'Pause chat'),quiet?'sound':'calm')+'</div>'+
 button('voices-',L('伙伴音色','Companion voices'),'gear','p-voices')
}
export function roleOps(id){
 return ui('job-'+id,L(...jobs[id]),null,true)+ui('stage-'+id,L('看表演','Show'),'play')
}
export function panel(s){
 const {id,job,act,when,memory,taste,version,trip,completed,remembered}=s
 const close=x('收起','Close')
 const header=title(id,...jobs[id])
 if(job==='tricks'){
  return close+'<div class="club-lead">'+title(id,'拿手好戏','Moves')+
   ui('stage-'+id,L('换一个','Shuffle'),'shuffle')+'</div>'+
   ops(tricks[id].map(([key,cn,en])=>ui('do-'+id+':'+key,L(cn,en),'',key===act)).join(''))+
   '<div class="club-timer"><i></i></div>'
 }
 if(job==='tires'){
  const report=completed?L('四轮读数已齐','Four readings ready'):L('正在检查轮胎','Checking tires')
  const detail=L('模拟数据 · 未连接实车','Simulated readings · No car connected')
  return close+header+field(report,detail)+ops(ui('job-nova',L('重新检查','Recheck'),'again')+button('charge',L('看看电量','Battery'),'charge'))
 }
 if(job==='mix'){
  const queue=getList(when,version),len=queue.reduce((a,k)=>a+trackLength(k),0)
  return close+header+'<div class="club-lead"><div class="club-switch">'+['am','pm'].map(k=>ui('mix-'+k,L(...mixes[k].title),'',when===k)).join('')+
    '</div><small>'+time(len)+'</small></div>'+
    '<ol class="club-stops">'+queue.map((k,i)=>'<li><b>0'+(i+1)+'</b>'+L(...tracks[k].name)+'</li>').join('')+'</ol>'+
    ops(ui('play',L('播放歌单','Play mix'),'play',true)+ui('swap',L('换个顺序','Reorder'),'shuffle'))
 }
 if(job==='trip'){
  const plan=weekends[trip]
  return close+header+'<div class="club-lead"><div class="club-switch">'+Object.entries(weekends).map(([k,p])=>ui('trip-'+k,L(...p.tag),'',k===trip)).join('')+
    '</div></div><ol class="club-stops">'+plan.stops.map((s,i)=>'<li><b>'+plan.times[i]+'</b>'+L(...s)+'</li>').join('')+'</ol>'+
    ops(ui('plan',L('在地图上看','View map'),'route',true)+'<small>'+L('模拟车程 '+plan.minutes+' 分钟','Simulated drive · '+plan.minutes+' min')+'</small>')
 }
 const chosen=taste&&placeFor(taste,s.alt),pref=food[memory]
 const detail=chosen?L(...chosen.dish)+' · '+L('绕行 '+chosen.extra+' 分钟','+'+chosen.extra+' min')+' · '+chosen.km+' km':L('选一种口味，我找找哪家离路线近。','Pick a taste to find a stop along the route.')
 const label=chosen?L(...chosen.title):L('今天想吃点什么？','What sounds good?')
 const why=!pref?L('说或点「记住」才保存到本机','Saved on this device only when requested'):
   remembered?L('已记住','Saved'):memory===taste?L('按你记下的口味推荐','Based on your saved taste'):L('你记下的口味','Saved taste')
 return close+header+field(label,detail)+
 '<div class="club-switch">'+Object.entries(food).map(([k,p])=>ui('taste-'+k,L(...p.tag),'',k===taste)).join('')+'</div>'+
 (chosen?ops(ui('preview',L('看路线','See route'),'route',true)+ui('another',L('换一家','Another'),'shuffle')+(memory!==taste?ui('remember',L('记住口味','Remember'),'plus'):'')):'')+
 '<div class="club-foot">'+why+(pref?' · '+L(...pref.tag)+ui('forget',L('忘记','Forget')):'')+'<span>'+L('模拟店铺','Simulated')+'</span></div>'
}
