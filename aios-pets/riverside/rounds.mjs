import {plays,series,captions} from './repertoire.mjs'
import {lengths} from './ensemble-audio.mjs'

// The daily edition is evaluated at runtime, including across midnight in a parked tab.
const beijing=d=>new Date(+d+28800000).toISOString().slice(0,10)
const rail={date:'2026-12-26',published:Date.parse('2026-12-26T08:20+08:00'),source:'北京日报',
 title:'北京地铁 22 号线跨省通车，连接北京和河北三河',url:'https://mobile.bjd.com.cn/pages/article/detail?id=s6b2f0837e4b0e42f8f049f79',story:'rail'}
const snow={date:'2026-12-26',published:Date.parse('2026-12-26T14:38:12+08:00'),source:'中新网',
 title:'伊春汤旺把冰上龙舟和林区年俗放进同一趟旅行',url:'https://www.chinanews.com.cn/sh/2026/12-26/10755224.shtml',story:'newsplace'}
const ice={date:'2026-12',source:'黑龙江省文旅厅',title:'冰雪季里的雪上龙舟体验',url:'https://wlt.hlj.gov.cn/wlt/c114172/202612/c00_32001443.shtml'}
const storyByTheme={travel:'newsplace',exhibit:'museum',music:'beat',food:'museum',train:'newsplace',science:'local'}
const dayName=['周日','周一','周二','周三','周四','周五','周六']
const newsKeys=new Set(plays.filter(p=>p.category==='news').map(p=>p.id))
function pick(list,r){return list[Math.floor(r()*list.length)]}
const fullySpoken=item=>item.turns.every(k=>!captions[k]||lengths[k])
export const byId=id=>plays.find(p=>p.id===id)
export function edition(date=new Date(),live=[]){
 const day=beijing(date),hours=date.getHours()
 const local=date.getMonth()+1+'月'+date.getDate()+'日 · '+dayName[date.getDay()]
 const list=plays.filter(p=>!newsKeys.has(p.id)
   &&(p.id!=='ice'||day>='2026-12-10'&&day<='2027-02-28')
   &&(p.id!=='saturday'||date.getDay()===6)
   &&(p.id!=='start'||hours>=5&&hours<=11)
   &&(p.id!=='nighttime'||hours>=18||hours<5)).map(p=>p.id==='ice'?{...p,source:ice}:p.category==='focus'?{...p,label:local}:p)
 const seen=new Set()
 for(const r of [rail,snow,...live]){
  if(r.date!==day||!Number.isFinite(r.published)||r.published>+date||beijing(r.published)!==day||seen.has(r.url))continue
  const story=byId(r.story||storyByTheme[r.theme])
  if(!story||!newsKeys.has(story.id))continue
  let item={...story,source:r}
  if(!r.story){
   // A story-specific editorial question follows the public headline. Never invent an event.
   const topical={
    food:['nova-today','milo-big','milo-lunch'],
    music:['nova-today','muse-detail','muse-quiet'],
    train:['nova-today','atlas-save','nova-visit','atlas-photo'],
    science:['nova-today','muse-detail','milo-big'],
    exhibit:['nova-today','milo-big','atlas-save']
   }[r.theme]
   if(topical)item.turns=topical
   if(r.theme==='travel')item.turns=['atlas-save','nova-visit','atlas-photo']
  }
  list.push(item);seen.add(r.url)
 }
 return list
}
export function makePicker(random=Math.random,recorded){
 let remaining=[],history=[],last='',usedKeys=[],usedUrls=[]
 return function choose(request='',date=new Date(),live=[],audio=false){
  let pool=edition(date,live)
  const topics=Object.keys(series).filter(c=>pool.some(p=>p.category===c))
  remaining=remaining.filter(t=>topics.includes(t))
  if(!remaining.length)remaining=topics.slice()
  const requested=pool.find(p=>p.id===request)
  // Today's focus also gets one topical conversation, pinned to its actual source.
  const lead=pool.find(p=>p.category==='news'&&!usedUrls.includes(p.source.url))
  if(lead&&!requested)pool.push({...lead,category:'focus',label:dayName[date.getDay()]})
  const category=requested?.category||request||pick(remaining.filter(s=>s!==last),random)||remaining[0]
  pool=pool.filter(p=>p.category===category&&(!requested||p.id===requested.id))
  if(!pool.length)return null
  const rank=p=>{
   const pos=history.lastIndexOf(p.id)
   const repeats=pos===-1?0:pos+1
   const reuse=p.turns.filter(k=>usedKeys.includes(k)).length
   const fresh=p.source&&usedUrls.includes(p.source.url)?10:0
   const first=history.length===0&&p.id==='rail'?4:0
   const voiced=audio&&(recorded?p.turns.every(recorded):fullySpoken(p))
   return (p.id===history.at(-1)?-100:0)-repeats*2-reuse*1.6-fresh+(voiced?4:0)+first+random()*1.5
  }
  let p=pool.map(item=>({item,n:rank(item)})).sort((a,b)=>b.n-a.n)[0].item
  if(p.id==='soup'&&!audio)p={...p,turns:['milo-noodle','muse-cans','milo-why','muse-slurp']}
  if(p.id==='local'&&!audio)p={...p,turns:['nova-today','muse-detail','atlas-now']}
  remaining=remaining.filter(t=>t!==category)
  history=[...history.slice(-14),p.id];last=category
  usedKeys=[...usedKeys.slice(-7),...p.turns]
  if(p.source)usedUrls=[...usedUrls.slice(-5),p.source.url]
  return p
 }
}
export function makeNews(){
 let next=0,items=[],fetching=false
 const enabled=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&!globalThis.PetOSFiles
 async function update(){
  if(!enabled||Date.now()<next||fetching||document.hidden)return
  fetching=true;next=Date.now()+4*60000
  try{
   const r=await fetch('./api/petos/today',{signal:AbortSignal.timeout(16000),cache:'no-store',credentials:'omit',redirect:'error'})
   if(r.status!==200)return
   const data=await r.json()
   if(data.day!==beijing(Date.now())||!Array.isArray(data.items))return
   items=data.items.slice(0,8).filter(i=>i&&Number.isFinite(i.published)&&i.date===data.day&&Object.hasOwn(storyByTheme,i.theme)&&i.source==='中新网'&&typeof i.title==='string'&&i.title.length<=39&&/^https:\/\/www\.chinanews\.com\.cn\/[a-z]+\/\d{4}\/\d\d-\d\d\/\d+\.shtml$/.test(i.url))
   if(items.length)next=Date.now()+15*60000
  }catch{}finally{fetching=false}
 }
 return {update,read:()=>items.filter(item=>item.date===beijing(Date.now())&&item.published<=Date.now())}
}
export const tricks={
 atlas:[
  ['inspect','检查滑板','Check wheels',4.9,'atlas-wheel'],['practice','练习滑板','Carve',4.6,'atlas-encore'],
  ['spill','摔个屁股墩','Take a tumble',5.66,'atlas-fame'],['pose','耍帅定格','Strike a pose',4.2,'atlas-pose'],
  ['ollie','带板起跳','Ollie',3.94,'atlas-flip'],['draw','检查画板','Sketch the route',5.35,'atlas-plan'],
  ['scout','眺望江面','Scout',4.6,'atlas-photo']],
 nova:[
  ['gauge','蹲下看轮胎','Inspect a tire',4.8,'nova-tap'],['tablet','核对仪表','Read diagnostics',4.9,'nova-four'],
  ['wrench','转扳手','Spin a wrench',4.15,'nova-bolt'],['watch','抬腕计时','Time a run',3.9,'nova-gravity'],
  ['clap','鼓掌打分','Applaud',3.8,'nova-clap'],['stretch','伸个懒腰','Stretch',4.5,'nova-slow']],
 muse:[
  ['listen','听江风','Listen closely',4.8,'muse-dj'],['baton','指挥合奏','Conduct',5.6,'muse-count'],
  ['mix','搓黑胶','Scratch a record',5.1,'muse-edit'],['record','采集风声','Field recording',4.9,'muse-record'],
  ['kit','敲空气鼓','Air drums',4.5,'muse-crack'],['sway','晃腿跟拍','Swing in time',4.52,'muse-tune']],
 milo:[
  ['peek','偷看纸袋','Peek in the bag',4.7,'milo-toast'],['coffee','吹凉咖啡','Cool a coffee',5.4,'milo-coffee'],
  ['offer','递个汉堡','Offer a burger',4.4,'milo-care'],['pack','整理餐袋','Pack lunch',4.7,'milo-lunch'],
  ['sniff','闻闻香气','Follow the scent',4.9,'milo-noodle'],['treat','接住点心','Catch a bun',4.43,'milo-big']]
}
export const findTrick=(id,name)=>tricks[id]?.find(row=>row[0]===name)
export function actionDeck(r=Math.random){
 const queue={},last={}
 return (id,key)=>{
  if(!queue[id]?.length)queue[id]=tricks[id].map(row=>row[0])
  const bag=queue[id].filter(k=>k!==last[id])
  key=findTrick(id,key)?.[0]||pick(bag.length?bag:queue[id],r)
  queue[id]=queue[id].filter(k=>k!==key)
  last[id]=key
  return findTrick(id,key)
 }
}
