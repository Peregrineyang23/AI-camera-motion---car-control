import {trackLengths} from './ensemble-audio.mjs'

export const jobs={
 atlas:['周末去哪儿','Plan a weekend','trip'],
 nova:['检查胎压','Check tires','tires'],
 muse:['通勤歌单','Commute mix','mix'],
 milo:['沿途美食','Find food','food']
}
export const food={
 hot:{tag:['热汤面','Noodles'],title:['桥下汤面馆','Bridge Noodles'],sign:'BRIDGE   NOODLES',dish:['菌菇汤面','Mushroom noodles'],extra:3,km:.7},
 cafe:{tag:['咖啡','Coffee'],title:['堤岸咖啡','Coffee by the Pier'],sign:'PIER   COFFEE',dish:['燕麦拿铁','Oat latte'],extra:2,km:.4},
 bread:{tag:['面包','Bakery'],title:['风车面包房','Windmill Bakery'],sign:'WINDMILL   BAKERY',dish:['海盐卷','Sea salt roll'],extra:4,km:.9},
 bun:{tag:['汉堡','Burgers'],title:['江畔汉堡店','Riverside Burgers'],sign:'RIVER   BURGER',dish:['烟熏芝士堡','Smoked cheese burger'],extra:6,km:1.4}
}
export const nearby={
 hot:{title:['巷口面铺','Alley Noodles'],sign:'ALLEY   SOUP',dish:['番茄鸡蛋面','Tomato egg noodles'],extra:5,km:1.1},
 cafe:{title:['江湾手冲','Bend Coffee'],sign:'BEND   COFFEE',dish:['浅烘手冲','Light roast'],extra:4,km:.8},
 bread:{title:['桥东烘焙','Eastside Bakery'],sign:'EAST   BAKERY',dish:['刚出炉的可颂','Warm croissant'],extra:5,km:1.3},
 bun:{title:['街角汉堡','Corner Buns'],sign:'CORNER   BUNS',dish:['双层牛肉堡','Double beef burger'],extra:7,km:1.6}
}
export const placeFor=(key,alt=false)=>(alt?nearby:food)[key]||food.bun
export const weekends={
 slow:{tag:['睡到自然醒','A slow start'],name:['晚起看江','Late start'],times:['11:30','12:20','13:30'],stops:[['码头早午餐','Brunch'],['江畔书摊','Book stalls'],['老桥散步','Bridge walk']],minutes:24,food:'cafe',path:'west'},
 glow:{tag:['追一场日落','Catch sunset'],name:['落日野餐','Golden hour'],times:['15:40','16:20','17:00'],stops:[['买烤面包','Bakery'],['滑板公园','Skate park'],['江湾观景台','Lookout']],minutes:36,food:'bread',path:'east'},
 rain:{tag:['雨天室内','Rainy day'],name:['避雨听歌','Rainy afternoon'],times:['14:00','15:10','16:00'],stops:[['桥边画室','Gallery'],['一碗热面','Noodle bar'],['唱片小店','Records']],minutes:29,food:'hot',path:'south'}
}
export const tracks={
 firstlight:{name:['窗帘透进的光','First Light'],bpm:80},
 rolling:{name:['晴天轮滑','Roll On'],bpm:108},
 orange:{name:['橘子汽水','Tangerine'],bpm:88},
 lights:{name:['灯还亮着','Porch Light'],bpm:72},
 river:{name:['江畔合奏','River Session'],bpm:90}
}
export const trackLength=id=>trackLengths[id]||88
export const mixes={
 am:{title:['上班 · 慢慢醒','To work'],base:['firstlight','river','rolling']},
 pm:{title:['下班 · 松一口气','Heading home'],base:['orange','river','lights']}
}
export function getList(tag,version=0){
 const [a,b,c]=mixes[tag].base
 return [[a,b,c],[b,a,c],[c,a,b],[a,c,b]][version%4]
}

// A finished conversation can invite the driver to review a plan.
// These open a preview only. Saving a taste and starting a trip are separate actions.
const invitations=[
 ['sunset photo','atlas','trip-glow','去追日落？','Catch sunset?'],
 ['saturday detour distance hush','atlas','trip-slow','周末晚点出发？','A late start?'],
 ['plans ice newsplace','atlas','job-atlas','看看周末计划？','Plan the weekend?'],
 ['wheels board','nova','job-nova','顺便查查胎压？','Check tire pressure?'],
 ['alarm late start','muse','mix-am','听听上班歌单？','Morning mix?'],
 ['playlist song nighttime','muse','mix-pm','挑几首下班听？','Heading home?'],
 ['bricks nod beat','muse','job-muse','一起选几首？','Make a mix?'],
 ['soup','milo','taste-hot','找家汤面馆？','Find noodles?'],
 ['buns chips','milo','taste-bread','看看附近的面包房？','Find a bakery?'],
 ['steam nodrink','milo','taste-cafe','顺路带杯咖啡？','Coffee on the way?'],
 ['diner burger rail','milo','job-milo','找点顺路的吃食？','Find a stop for food?']
]
export const invitationFor=story=>{
 const row=invitations.find(([keys])=>keys.split(' ').includes(story))
 if(!row)return null
 const [,id,action,cn,en]=row
 return {id,action:'life-'+action,cn,en}
}
export const safeKey='petos.riverside.taste.v1'
export function recall(storage){
 let key=''
 try{const read=storage.getItem(safeKey);if(Object.hasOwn(food,read))key=read}catch{}
 return key
}
export function remember(storage,key){
 if(key&&!Object.hasOwn(food,key))return false
 try{
  if(key)storage.setItem(safeKey,key)
  else storage.removeItem(safeKey)
  return recall(storage)===key
 }catch{return false}
}
export const wheelNames=[['左前','FL'],['右前','FR'],['右后','RR'],['左后','RL']]
export const kpa=[289,290,287,289] // Simulated inputs only. No threshold or real-car diagnostic.
export const taskFor={tires:'nova',mix:'muse',food:'milo',trip:'atlas'}
const actionTests={
 'atlas:draw':/画板|画路线|画地图|sketch|drawingboard/,
 'atlas:inspect':/(检查|看看|检修|查看|修一?下?|看下|摸摸).{0,5}(滑板|滑版|滑坂|板轮)|check(skate)?board|checkwheels/,
 'atlas:spill':/摔倒|跌倒|摔(个|一)?跤|摔一?下|摔个屁股墩|翻车|tumble|fallover/,
 'atlas:pose':/耍帅|摆造型|摆个造型|凹造型|耍一下帅|pose/,
 'atlas:ollie':/跳板|带板起跳|跳一?下|跳起来|豚跳|ollie/,
 'atlas:scout':/看江面|眺望|scout/,
 'atlas:practice':/练(习|练)?.{0,4}滑[版板]|滑滑板|玩滑板|练车技|skate/,
 'nova:tablet':/核对仪表|看仪表|diagnostics/,
 'nova:watch':/计时|看表|看手表|stopwatch/,
 'nova:stretch':/伸懒腰|伸个懒腰|stretch/,
 'nova:wrench':/扳手|wrench/,
 'nova:clap':/鼓掌|拍拍手|拍手|applaud/,
 'nova:gauge':/蹲下|检查轮胎|看看轮胎|lookattire/,
 'muse:baton':/指挥|打拍子|conduct/,
 'muse:listen':/听江风|戴耳机|headphones/,
 'muse:mix':/搓(碟|黑胶|唱片)|打碟|黑胶|scratch/,
 'muse:kit':/打鼓|空气鼓|敲鼓|drum/,
 'muse:record':/采集风声|录风声|recordwind/,
 'muse:sway':/晃腿|摇摆|sway/,
 'milo:peek':/看看袋子|偷看|看纸袋|看看纸袋|peek/,
 'milo:sniff':/闻一?闻|闻香|sniff/,
 'milo:coffee':/吹(凉|一吹|吹)?咖啡|喝咖啡|coolcoffee/,
 'milo:offer':/递个汉堡|递汉堡|递给我|offerburger/,
 'milo:treat':/接住|抛(个|一)?(面包|汉堡|点心)|catch/,
 'milo:pack':/整理餐袋|整理袋子|打包|packlunch/
}
function cuisine(s){
 return /咖啡|拿铁|coffee|latte/.test(s)?'cafe':/面包|烘焙|盐卷|吐司|bread|bakery/.test(s)?'bread':/汤面|面条|热汤|热乎|吃面|noodle/.test(s)?'hot':/汉堡|hamburger|burger/.test(s)?'bun':''
}
export const prompts={
  tires:[['重新检查','Recheck'],['这是实车胎压吗','Real tire pressure?'],['看看电量','Battery']],
  mix:[['上班歌单','To work'],['下班歌单','After work'],['换个顺序','Reorder'],['播放歌单','Play mix']],
  choose:[['汤面','Noodles'],['咖啡','Coffee'],['面包','Bakery'],['汉堡','Burgers']],
  food:[['换一家','Another place'],['记住口味','Remember'],['看看路线','View stop'],['忘记口味','Forget taste']],
  trip:[['睡到自然醒','Late start'],['看日落','Sunset'],['雨天室内','Rainy day'],['在地图上看','View map']],
  tricks:[['再来一遍','Replay'],['换个动作','Next move'],['讲个笑话','Joke']]
}
export function dailyIntent(input,st={}){
 const w=String(input).toLowerCase().replace(/[\s，。！？、,.!?“”]/g,'')
 const match=re=>re.test(w)
 if(match(/关闭麦克风|关麦|实车|真车|真实|实际|realtire|realtyre|realcar|realbattery|^取消$|先别出发|不要导航/))return ''
 if(match(/别聊|别吵|安静|停(?:止|下)?闲聊|暂停聊天|关闭闲聊|停止聊天|暂停闲聊|不要聊天|别说了|停止说话|不想听了|请闭嘴|^闭嘴$|^静音$|^停$|^stop$|bequiet|quietplease/))return 'quiet'
 if(st.invite&&match(/^(好(啊|呀|的|哇)?|行|就这个|看看吧|可以|按你说的办|听你的|好主意|那就看看|来吧|去看看|好呀看看|yes|sure|ok)$/))return st.invite
 if(st.invite&&match(/^(不要|不用了?|算了|不去|先不|不用啦|不了|先不了|拒绝|no)$/))return 'life-dismiss'
 if(match(/不要忘记|别忘记|不用忘记|不要清除|不要删除/))return 'noop'
 if(match(/忘记.{0,5}(吃|偏好|口味|喜欢|咖啡|美食|面包|汉堡|汤面)|清(空|除).{0,6}(口味|偏好|记忆)|忘了我爱吃什么|forget(taste|food)/))return 'life-forget'
 if(match(/(不要|不用|不想|别|不喜欢|不爱|不吃|不喝|不许|不再|暂时不|先不|取消|停止).*(胎压|闲聊|表演|咖啡|新闻|计划|规划|周末|笑话|话题|滑板|画板|口味|记住|歌单|推荐|美食|耍帅|摔|面包|汤面|喜欢|演一|看轮胎|通勤)/))return st.entry==='music'&&match(/播放|歌单/)?'pause':'life-dismiss'
 if(match(/(不喜欢|不爱|不要记|别记).*(汉堡|拿铁|热汤|偏好|口味)|不要保存|别保存/))return 'life-dismiss'
 if(match(/别|不要|取消|不想|不用|先不/))return ''
 const fav=cuisine(w)
 if(fav&&match(/记住|记一下|记下|替我记|记着|保存.{0,3}(口味|偏好)|remember/))return 'life-save-'+fav
 if(fav&&match(/我(平时|更|最|很|通常)?(喜欢|爱|偏好|常吃|偏爱)|我的口味|ilike/))return 'life-taste-'+fav
 if(match(/今天.{0,6}(新闻|新鲜事|热点|热搜)|新[闻文]|聊热点|有什么新鲜的|播报头条|headlines|news/))return 'life-topic-news'
 if(match(/讲.*笑话|说.*笑话|段子|来个笑话|笑话|joke/))return 'life-topic-jokes'
 if(match(/聊|闲谈|说说|谈谈|聊一聊|talkabout/)){
  if(match(/音乐|歌|唱片|music/))return 'life-topic-music'
  if(match(/旅行|旅游|出游|travel/))return 'life-topic-travel'
  if(match(/吃|美食|food/))return 'life-topic-food'
  if(match(/今天|焦点|今日|today/))return 'life-topic-focus'
  return 'life-next'
 }
 if(match(/今[日天]的?(焦点)?话题|今[日天]的?焦点|焦点话题|^focus$/))return 'life-topic-focus'
 if(match(/你们说|继续说|下个话题|换(一个|个)?话题|随便说|下一个故事|nexttopic|^chat$/))return 'life-next'
 if(st.job==='tires'&&match(/重新检查|再查一遍|再检查一次|重测|recheck/))return 'life-job-nova'
 if(match(/胎压|胎呀|胎牙|轮胎气压|轮胎压力|胎气|胎丫|胎亚|胎芽|台压|tirepressure|tyrepressure|checktires/))return 'life-job-nova'
 if(match(/换一首|下一首|下一曲|nexttrack/)&&st.entry==='music')return 'track-next'
 if(st.job==='tricks'&&st.focus&&st.act&&match(/再来一[遍次]|再演一[遍次]|重来|再看一次|replay|again/))return 'life-do-'+st.focus+':'+st.act
 if(st.job==='tricks'&&st.focus&&match(/换一个|再来一个|换个动作|下一个动作|再演一个|来个别的|nextmove/))return 'life-stage-'+st.focus
 if(st.job==='food'&&match(/换一家|再换|换一个|anotherplace/))return 'life-another'
 if(st.job==='trip'&&match(/看(看)?.{0,3}(规划|路线|地图)|安排吧|就这条|就这个|开始规划|查看行程|viewmap/))return 'life-plan'
 if(st.job==='mix'&&match(/换个顺序|换一下|换一换|换两首|重新排序|打乱|reorder/))return 'life-swap'
 if(st.job==='mix'&&match(/^(开始)?(播放|听听|试听)(这个|这份|这张|刚才的)?(歌单)?吧?$|^好啊$|^来吧$|^play(mix|playlist)?$/))return 'life-play'
 if(match(/通勤|上班|下班|歌单|上[班斑]路上|commute|playlist|towork|afterwork/)){
  const phase=match(/下班|回家|晚高峰|afterwork/)?'pm':match(/上班|早高峰|towork/)?'am':''
  if(match(/播放|放一[份下]|我要听|想听|^play/)&&phase)return 'life-start-'+phase
  return phase?'life-mix-'+phase:'life-job-muse'
 }
 if(match(/周末|周未|周[日六天]|出游|郊游|半日游|周边游|出行规划|旅行计划|weekend/)){
  return match(/日落|落日|夕阳/)?'life-trip-glow':match(/雨|室内/)?'life-trip-rain':match(/晚起|自然醒/)?'life-trip-slow':'life-job-atlas'
 }
 if(match(/沿途|顺路.*(吃|推荐|美食|餐馆)|推荐.*(吃|店|美食|咖啡|小吃|餐厅)|找.{0,3}(美食|吃的|好吃|餐厅|咖啡)|我的口味|爱吃什么|我的喜好|foodnearby|findfood/))return fav?'life-taste-'+fav:'life-job-milo'
 if(fav&&(st.job==='food'||match(/想吃|想喝|来碗|来杯|找家|买点|带杯/)))return 'life-taste-'+fav
 for(const [cue,re] of Object.entries(actionTests))if(match(re))return 'life-do-'+cue
 if(match(/来个动作|表演|秀一手|拿手的|看你演|来点绝活|演一个|演个|来一个动作|来一段|showoff/)){
  const id=match(/阿[拓托拖]|atlas/)?'atlas':match(/诺[瓦华娃]|nova/)?'nova':match(/缪[思斯]|妙思|muse/)?'muse':match(/米[洛罗]|milo/)?'milo':st.focus||'atlas'
  return 'life-stage-'+id
 }
 if(st.job==='food'){
  if(match(/记住|记下|保存偏好|记着|^remember$/))return 'life-remember'
  if(match(/看(看)?路线|看看店|去看看|就这家|看看绕不绕|好啊|^好的?$|好呀|viewstop/))return 'life-preview'
 }
 if(st.job==='trip'){
  if(match(/日落|夕阳|sunset/))return 'life-trip-glow'
  if(match(/下雨|室内|雨天|rainyday/))return 'life-trip-rain'
  if(match(/晚起|睡到|自然醒|latestart/))return 'life-trip-slow'
  if(match(/地图|看.*路线|安排吧|好啊/))return 'life-plan'
 }
 return ''
}
