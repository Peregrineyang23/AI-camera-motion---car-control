import {captions} from './repertoire.mjs'
export const isEnglish=()=>window.pharosLanguage.code==='en'
export const L=(cn,en)=>isEnglish()?en:cn
export const english={
 ...Object.fromEntries(Object.entries(captions).map(([key,line])=>[key,line.en])),
 'atlas-here':'I’m here. Where to today?',
 'atlas-fast':'The expressway is fastest. Home in 27 minutes, with a ¥16 toll.',
 'atlas-short':'This one is shortest. 34 minutes, with a few more lights.',
 'atlas-switch':'Save ¥16 for 12 extra minutes. Shall we switch?',
 'atlas-free':'Taking surface streets. 39 minutes with no toll.',
 'atlas-together':'It’s on the way. I’ll take you there!',
 'atlas-river':'Let’s take the slower road by the river.',
 'atlas-start':'Starting the simulated route home.',
 'atlas-direct':'All right, we’ll take our usual route home.',
 'atlas-arrival':'We’re here. That was a lovely drive!',
 'nova-hello':'I’m here. Check the car or look at traffic?',
 'nova-here':'Let’s park first. Take your time, I’m listening.',
 'nova-watch':'A vehicle is approaching on the right.',
 'nova-quiet':'I’ll be quiet. Just call when you need me.',
 'nova-car':'I’m not connected to a car, so I can’t read its battery.',
 'nova-plug':'Plugged in. Shall we sing for a while?',
 'nova-unplug':'The charge port is closed.',
 'nova-tease':'Milo, you said that last time.',
 'muse-here':'I’m here. Want music or a chat?',
 'muse-river':'I have just the song for a riverside sunset.',
 'muse-duet':'Your turn to take the lead!',
 'muse-tired':'It’s been a long day. Want a quiet moment together?',
 'muse-sun':'How about one song before dark?',
 'muse-mood':'Soft and easy, like rain on a window.',
 'muse-again':'Let’s take it from the top.',
 'muse-tune':'Sway along with me.',
 'muse-beat':'Milo, grab the shaker!',
 'milo-here':'Something warm to eat, or a coffee?',
 'milo-river':'Wait, isn’t there a bakery by the river?',
 'milo-treat':'It’s a tiny detour. This one’s on me!',
 'milo-tired':'No rush. Let’s find somewhere to rest.'
}
export const plain={
 home:['江岸滑板公园','Riverside Park'],
 charge:['充电管理','Charging'],
 music:['江畔合奏','River Session'],
 nav:['江畔汉堡店','Riverside Burgers'],
 assist:['辅助驾驶','Driver assist']
}
const glyphs={
 shuffle:'<path d="M3 6h2c5.5 0 7 12 12 12h4m-3-3 3 3-3 3M3 18h2c1.8 0 3.1-1.4 4.2-3.2M15 7c.8-.65 1.38-1 2-1h4m-3-3 3 3-3 3"/>',
 grid:'<path d="M4 5h16M4 12h16M4 19h16"/>',
 group:'<path d="M8 5h9a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-1v4l-5-4H8a5 5 0 0 1-5-5V9a4 4 0 0 1 5-4Z"/><path d="M8 10v1m4-2v3m4-2v1"/>',
 calm:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"/>',
 skip:'<path d="m4 5 11 7-11 7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="2.4"/>',
 back:'<path d="m14 6-6 6 6 6"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>',
 edit:'<path d="M5 4h14q2 0 2 2v10q0 2-2 2h-9l-5 3v-3q-2 0-2-2V6q0-2 2-2Z"/><path d="M7 9h10M7 13h6"/>',
 next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 reset:'<path d="M4 5v5h5M4 10a8 8 0 1 1 2 8"/>',
 again:'<path d="M5 5v14"/><path d="m19 5-10 7 10 7Z" fill="currentColor"/>',
 replay:'<path d="M19 10a7 7 0 1 0 0 5M19 5v5h-5"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor" stroke="none"/>',
 home:'<path d="M4 10 12 3 20 10V20H4Z M10 20v-6h4v6"/>',
 sound:'<path d="M3 11v2m5-6v10m4-14v18m4-14v10m5-6v2"/>',
 route:'<path d="M12 3 3 21l9-4 9 4Z" fill="currentColor" stroke="none"/>',
 charge:'<path d="m14 2-9 12h6l-1 8 9-13h-6Z" fill="currentColor" stroke="none"/>',
 ok:'<path d="m4 13 5 5L20 6"/>',
 gear:'<path d="M4 7h6m4 0h6M4 17h2m4 0h10"/><circle cx="12" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 assist:'<path d="M3 21 8 3M21 21 16 3M12 5V8M12 13v5"/>',
 watch:'<path d="M6 18V9l6-6 6 6v9H6Z"/><path d="M2 10v6m20-6v6"/>',
 burger:'<path d="M3 11h18C21 1 3 1 3 11ZM3 17h18q0 4-4 4H7q-4 0-4-4ZM3 14h8l3 1 3-1h4"/>'
}
export const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>'
export const button=(k,txt,ico='',klass='')=>'<button type="button" data-act="'+k+'" class="'+klass+'">'+(ico?icon(ico):'')+'<span>'+txt+'</span></button>'
export const round=(k,txt,ico=k)=>'<button type="button" data-act="'+k+'" title="'+txt+'" aria-label="'+txt+'" class="pet-icon">'+icon(ico)+'</button>'
export function time(t){return Math.trunc(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
export const examples={
 home:[['检查胎压','Check tires'],['下班歌单','After work'],['沿途美食','Find food'],['周末去哪儿','Weekend'],['阿托耍帅','Pose'],['讲个笑话','Joke'],['今天的新闻','News']],
 charge:[['暂停充电','Unplug'],['充到九十','Charge to 90'],['来首音乐','Play music']],
 music:[['轻一点','Softer'],['从头再来','Replay'],['我累了','I’m tired'],['去吃汉堡','Get burgers']],
 nav:[['选最快的','Fastest'],['换一条不收费的','Toll free'],['走最短的','Shortest'],['模拟出发','Start nav']],
 assist:[['安静一会儿','Be quiet'],['暂停','Pause'],['回到桌面','Home']]
}
