import {createDock} from './dock.mjs?v=dock3';
const $=s=>document.getElementById(s);
const icons={
 drive:'<circle cx="12" cy="12" r="9"/><path d="m13 14 4-7m-8 12 1-5h4l1 5M4 11l6 2m10-2-6 2"/>',
 charge:'<path d="M9.2 5.7H4.5q-2.3 0-2.3 2.3v8q0 2.3 2.3 2.3h3.7m7.2 0h2.7q2.3 0 2.3-2.3V8q0-2.3-2.3-2.3h-1.7M22.7 10v4"/><path fill="currentColor" stroke="none" d="m14.5 2.5-7.8 11h4.7l-1.6 8L17 10.4h-4.5Z"/>',
 sound:'<path stroke-width="1.7" d="M2 10.4v3.2M5.3 7v10M8.7 4v16M12 8v8M15.3 2.8v18.4M18.7 6v12M22 10v4"/>',
 light:'<path d="M10.4 5.3C18.3 5.6 22 9.5 22 13.4q0 4.7-6.3 4.7H10a1.8 1.8 0 0 1-1.8-1.6q-.5-4.9.5-9.9a1.7 1.7 0 0 1 1.7-1.3ZM2.1 8.4 6 7.2m-4.4 5.7 4-1.2m-3.7 5.7 3.8-1.2"/><path opacity=".65" d="M11.3 14.8h4.2q2.1 0 3.1-1.4"/>',
 windows:'<path fill="currentColor" fill-opacity=".25" stroke="none" d="M2.1 17v-3L13 7l-4.7 11.4-6.2.5zM16 7h5v10h-6Z"/><path d="M2.1 17.8v-3.1c0-1 .2-1.5 1-2.2C8 8.2 10.2 6 17 6h4.3c.4 0 .6.3.6.7v10.6L2.1 19ZM14.4 6.3 13 18"/>',
 assist:'<path d="m2 20.2 4.7-16m15.3 16-4.7-16"/><path fill="currentColor" stroke="none" d="M12 4.1 17.8 19 12 16.3 6.2 19Z"/>',
 wheel:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.1"/>'+Array.from({length:5},(_,i)=>'<path fill="currentColor" stroke="none" transform="rotate('+i*72+' 12 12)" d="M11.3 10 8.4 3.7l3.7-1 1 7.7Z"/>').join(''),
 ride:'<path d="M7 3h10M7 21h10M8 6l8 2-8 2 8 2-8 2 8 2-8 2"/>',
 reset:'<path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>',
 noon:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4"/>',
 auto:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 night:'<path d="M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>',
 dusk:'<path d="M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 2v5M9.8 5l2.2 2L14 5M3 8l1 1m16 0 1-1"/>',
 dawn:'<path d="M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 2v5M9.8 4l2.2-2 2 2M3 8l1 1m16 0 1-1"/>',
 up:'<path d="m6 15 6-6 6 6"/>',
 apps:Array.from({length:9},(_,i)=>'<rect stroke="none" fill="currentColor" width="4" height="4" rx="1" x="'+(3+i%3*7)+'" y="'+(3+Math.floor(i/3)*7)+'"/>').join('')
};
const svg=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
const looks=['jade','violet','polar'];
const names={sky:['Sky style','天空风格'],jade:['Jade','翡翠弧'],violet:['Violet','紫幕'],polar:['Polar','极地流光'],dawn:['Dawn','清晨'],noon:['Noon','正午'],dusk:['Dusk','傍晚'],night:['Night','夜晚'],auto:['Auto','自动'],drive:['Driving','驾驶体验'],assist:['Driver assist','自动驾驶'],charge:['Charging','充电管理'],sound:['Audio','音场设置'],light:['Lights','车辆灯光'],ride:['Suspension','车身悬架'],wheel:['Tyres','轮胎状态'],windows:['Windows','车窗升降'],home:['Back to desktop','返回桌面'],apps:['All apps','全部应用'],car:['Controls','车辆控制'],reset:['Reset view','视角回正'],time:['Time of day','环境时段']};
const title=id=>names[id][window.pharosLanguage.code==='en'?0:1];
icons.itinerary=icons.dawn;names.itinerary=['Journey light','旅行光影'];
const phases=['auto','itinerary','dawn','noon','dusk','night'],pages=['drive','ride','assist','sound','light','charge','windows','wheel'];
const key='pharos.lagoon.time',lookKey='pharos.lagoon.look';
export function desktop({open,park,target}){
 const host=$('lake-overlay'),root=document.documentElement,home=$('lake-home');
 const on=()=>root.classList.contains('on-lake');
 let car,menu='',choice='auto',look=0;
 try{const saved=localStorage.getItem(key);if(phases.includes(saved))choice=saved}catch{}
 try{const saved=Number(localStorage.getItem(lookKey));if(Number.isInteger(saved)&&looks[saved])look=saved}catch{}
 const dock=createDock(host,svg,title,pages);
 function createTimeline() {
  const english = () => window.pharosLanguage.code === 'en'
    const label = stop => english() ? stop.name : stop.zh || stop.name
  const words=(en,zh)=>english()?en:zh
  const nr=n=>String(n+1).padStart(2,'0')
  const layouts=['A','B','C']
  const keyStyle='pharos.iceland.layout'
  let layout='B',failed=-1
  try{layout=localStorage.getItem(keyStyle)||layout}catch{}
  if(!layouts.includes(layout))layout='B'
  const icon=(path,v='0 0 24 24')=>`<svg aria-hidden="true" viewBox="${v}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
  const glyph={
    A:icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    B:icon('<path d="M2.5 5 9 2.7l6 2.5 6.5-2.3V19L15 21.3l-6-2.5-6.5 2.3Z M9 3v15.8M15 5.4v15.7"/>'),
    C:icon('<path d="M2 17 9.5 5l5 7 2.5-3 5 8H2Z M7 20h10"/>'),
    next:icon('<path fill="currentColor" stroke="none" d="M5.5 3.8Q5.5 2.25 6.88 3.04L21.12 11.2Q22.52 12 21.12 12.8L6.88 20.96Q5.5 21.75 5.5 20.2Z"/>'),
    seek:icon('<path d="m6 6-5 6 5 6m12-12 5 6-5 6M10.5 5v14m3-14v14"/>'),
    close:icon('<path d="m6 6 12 12M18 6 6 18"/>'),
    earth:icon('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'),
    link:icon('<path d="M6 18 18 6M6 6h12v12"/>')
  }
  function outline(sites,n){
    const dots=sites.map(p=>p.xy.join(','))
    return `<svg class="isle" viewBox="16 0 288 195" aria-hidden="true">
      <path class="landmass" d="M264.4,16.43L254.4,21.9L255.3,27.02L249.98,31.57L252.44,32.35L252.4,34.99L257.63,35.68L260.75,33.84L263.15,37.86L262.37,43.93L256.73,50.97L259.14,49.04L257.83,52.41L269.13,49L269.88,49.8L268.35,53.17L271.18,55.88L269.22,56.8L264.43,65.38L270.1,57L273.1,58.16L271.8,56.3L276.95,59.33L280.61,58.85L282.15,63.86L284.26,62.21L286.59,64.4L285.31,72.23L281.45,72.98L283.93,75.03L277.44,77.52L284.92,76.17L287.72,78.69L285.7,80.96L276.8,82.06L286.34,82.06L285.95,84.33L283.53,85.54L285.35,85.15L284.97,86.67L286.34,87.39L288.84,83.61L289.24,88.65L285.86,93.89L282.24,93.48L281.57,91.51L276.8,88.56L276.9,91.02L272.13,91.21L279.52,92.34L284.67,97.3L276.32,96.89L281.06,98.68L283.06,101.25L281.53,102.6L278.39,102.25L281.37,104.31L277.28,104.11L276.47,105.28L277.92,107.55L276.47,108.68L270.42,109.55L267.75,104.81L265.56,104.11L271.27,111.47L271.18,112.47L267.25,111.12L266.04,112.09L267.77,115.18L263.91,115.86L266.11,118.18L269.49,115.01L266.68,118.94L264.84,126.12L260.11,127.29L264.29,125.4L260.9,124.64L255.37,130.7L257.05,132.97L255.37,134.14L251.68,131.87L248.88,133.72L249.34,131.87L248.22,132.05L247.38,130.04L247.6,132.21L246.61,131.73L245.6,128.1L243.09,126.53L245.66,129.9L244.86,133.38L238.12,135.61L235.39,138.3L237.8,137.95L230.95,140.56L228.18,144.35L227.62,144.78L227.4,145.05L227.22,145.52L226.97,144.99L226.74,144.89L226.5,145.11L226.24,145.52L226.24,145.9L226.56,145.9L226.56,146.24L225.16,147.27L223.53,147.62L219.75,153.85L219.98,152.75L216.45,155.81L212.43,156.15L212.11,159.56L209.98,156.01L209.32,159.37L208.98,155.97L208.12,160.34L208.07,152.98L207.2,159.77L202.58,159.75L202.49,158.8L194.2,162.38L194.29,161.13L194.01,161.67L193.68,161.83L193.33,161.45L193.39,161.76L193.39,161.9L193.41,162L193.51,162.2L193.51,162.61L190.45,164.89L192.71,162.2L191.16,161.35L190,162.64L188.2,162.2L184.69,166.5L185.08,167.54L188.68,166.78L187.06,169.41L184.66,169.46L185.16,170.6L187.24,170.18L184.74,175.03L179.35,177.78L178.58,176.65L181.14,174.38L176.5,173.59L177.7,178.13L179.62,178.28L166.78,182L165.58,181.95L161.09,180.47L159.2,181.02L158.52,180.81L158.78,180.78L158.88,180.69L159,180.47L158.16,180.27L150.33,178.13L147.6,176.16L143.84,175.08L143.27,173.59L132.73,173.81L128.82,170.18L130.28,170.18L129.3,168.7L127.54,169.05L125.87,164.84L126.9,168.29L124.18,164.51L125.41,161.7L129.79,163.37L126.73,160.34L127.45,157.64L123.56,164.41L119.04,161.07L122.89,161.45L122.57,160.34L120.32,160.69L121.02,156.14L120.14,155.81L119.41,159.34L117.58,159.56L117.92,160.69L109.72,155.46L109.1,152.33L112.61,151.57L108.12,151.15L106.67,153.09L108.76,155.01L105.47,154.99L105.07,156.91L98.21,157.89L95.09,155.74L88.7,157.66L82.36,156.15L81.01,157.66L74.05,158.98L73.13,154.6L75.37,151.39L73.15,149.97L73.8,143.81L75.96,145.16L77.53,149.53L80.39,149.83L82.14,147.61L90.82,144.73L89.18,143.22L90.01,141.89L92.23,142.5L92.23,142.08L91.75,142.08L92.09,141.77L92.23,141.7L90.78,140.3L89.99,139.87L89.89,139.24L93.41,139.91L94.93,140.96L95.09,138.82L95.92,139.09L96.24,139.08L96.71,139.07L97.2,137.95L95.77,138.13L95.93,137.47L96.3,137.14L94.51,135.38L91.91,135.61L92.71,133.72L95.99,129.44L99.54,127.63L103.31,128.39L103.14,126.53L96.88,126.74L91.12,132.09L87.9,130.7L93.53,126.91L89.98,127.36L89.18,126.12L90.83,120.65L95.45,118.56L94.49,117.42L97.2,114.74L102.03,117.01L99.14,115.15L100.1,114.4L97.68,114.4L101.7,112.47L99.3,112.09L97.2,113.6L98.18,111.68L93.67,117.42L90.03,119.47L89.33,117.17L88.25,122.04L86.38,123.1L85.01,120.83L84.21,121.58L84.54,116.66L82.29,117.77L82.12,114.4L79.88,111.68L81.69,112.96L82.43,110.2L85.82,107.55L80.83,111.09L82.76,106.79L80.02,106.04L80.68,102.98L74.83,106.08L74.49,104.11L72.01,104.11L72.98,105.63L62.42,104.01L61.06,102.55L57.49,102.98L56.12,104.59L52.92,103.63L52.22,104.55L52.11,105.66L51.68,106.96L51.04,107.5L47.3,108.34L44.91,106.67L42.15,98.78L46.92,97L51.88,98.78L58.55,94.93L58.87,95.22L58.7,96.17L59.01,96.4L59.21,96.1L59.39,95.73L59.66,95.75L59.74,96.28L59.74,97.06L59.87,97.46L60.3,96.89L60.66,97.24L61.08,97.02L61.43,96.5L61.9,92.22L64.79,92.34L63.01,95.75L64.31,97.68L66.32,92.43L68.16,93.89L73.44,88.94L73.95,90.42L72.65,91.62L74.09,91.21L76.66,94.24L75.53,92.34L77.47,90.26L94.31,91.21L94.96,89.99L93.83,89.32L96.39,84.33L95.72,81.63L89.45,86.78L80.84,83.99L78.25,84.61L77.18,83.79L79.54,82.85L77.3,82.85L82.92,76.29L97.38,68.03L90.79,68.78L91.75,67.27L90.47,65L88.77,66.33L87.57,63.86L87.09,66.89L84.3,69.12L81.17,65.91L86.38,63.15L87.74,60.08L84.53,63.39L82.12,63.86L82.92,62.01L80.5,62.73L79.03,65L77.46,58.02L77.44,62.08L76.44,63.47L75.45,61.8L74.88,63.89L73.67,61.44L74.27,58.57L72.46,58.25L73.11,65.35L69.45,63.15L71.46,59.85L70.24,58.91L69.04,61.74L67.91,59.33L67.17,62.61L65.1,63.32L62.54,61.21L61.4,66.14L57.26,64.68L55.34,66.67L51.46,66.89L50.1,69.54L45.8,70.73L43.77,69.95L43.73,66.87L42.95,67.68L38.8,65.38L32.12,66.08L30.76,65L34.61,61.6L36.3,57.78L45.91,64.22L47.93,63.49L45.86,63.15L41.37,57.06L47.93,59.33L41.52,54.03L40.24,49.42L41.23,48.56L52.11,54.03L53.67,59.15L60.14,55.51L56.09,55.33L54.2,53.1L61.1,52.12L62.38,49.8L59.35,51.2L49.75,50.24L46.53,44.63L48.07,41.83L52.75,44.5L61.91,46.43L53.29,43L47.78,37.11L49.23,33.49L56.77,36.1L58.04,38.41L56.93,35.75L51.14,31.23L55.48,30.67L57.56,32.33L55.56,30.05L52.75,29.71L56.02,26.42L63.25,29.66L64.31,33.53L66.17,31.71L67.36,35.87L65.44,39.58L68.48,35.01L69.12,37.31L70.56,36.52L68.16,40.68L70.97,37.48L71.05,42.61L72.35,35.01L74.25,34.64L76.72,39.23L75.06,46.95L78.13,39.08L79.88,42.99L80.36,41.85L79.24,46.77L80.13,46.28L81.79,42.19L78.9,36.1L81.32,32.33L78.8,33.48L69.96,28.9L67.35,24.76L72.65,23.21L77.31,25.47L77.15,23.97L81.64,22.49L77.48,22.49L78.72,19.89L76.29,21.57L73.61,21.35L76.01,17.15L70.97,20.18L70.72,17.85L68.23,21.03L63.56,19.57L62.69,17.53L65.73,17.75L66.24,16.02L63.65,13.75L66.55,14.51L66.07,13.34L68.63,12.93L69.78,14.25L67.99,11.86L70.74,12.03L73.95,14.51L76.79,11.92L80.25,14.02L80.15,11.98L85.5,19.05L85.17,22.86L88.14,21.67L88.22,22.86L90.73,22.5L92.07,24.38L90.47,25.89L96.1,27.44L96.73,33.18L98.64,33.84L98.02,36.52L99.14,35.57L98.64,33.11L100.81,32.33L101.14,36.31L105.92,37.24L106.2,38.41L99.46,39.92L104.06,39.54L103.46,41.47L106.6,41.28L106.03,44.5L107.15,45.67L105.99,48.32L102.5,50.55L105.88,52.1L103.27,54.89L100.1,54.75L97.6,50.51L95.45,50.55L98.02,52.82L97.52,54.75L99.38,57.6L103.96,57.84L102.35,61.97L106.15,59.8L106.17,64.21L102.5,68.41L106.27,66.51L108.69,68.87L111.56,83.94L111.35,68.47L112.37,68.09L115.65,74.12L113.96,65.07L115.58,59.83L121.26,54.7L122.48,55.98L121.94,62.36L122.82,60.4L123.53,63.49L125.94,65.72L127.06,62.73L124.65,61.18L127.46,60.08L128.01,63.86L128.27,60.1L130.76,56.3L130.73,50.47L126.57,36.1L127.53,32.71L134.93,30.47L139.9,42.99L143.91,44.88L145.78,51.44L147.44,52.48L148.47,50.97L149.82,52.76L151.15,46.79L148.54,39.94L150.81,37.31L150.25,34.04L155.13,32.33L156.81,33.24L157.33,31.92L159.14,33.84L158.04,31.57L158.89,28.61L161.8,27.17L162.37,29.3L164.55,26.46L165.73,27.02L165.08,29.88L167.71,28.32L169.41,30.45L168.48,32.74L169.94,31.94L171.17,33.15L171.27,39.17L175.77,40.5L178.81,45.07L179.79,52.48L182.43,57.4L181.36,52.61L182.34,47.13L181.57,43.35L178.82,41.5L176.97,36.9L176.97,27.78L185.96,29.3L190.64,34.4L194.47,42.61L193.81,39.17L195.75,38.41L193.03,38.07L196.75,38L197.66,39.92L198.23,36.83L198.16,36.1L198.53,35.7L198.68,35.42L198.8,35.01L198.82,34.69L198.76,33.83L198.8,33.11L203.93,25.48L207.52,26.68L209.15,31.58L213.01,29.45L213.15,31.46L214.35,29.71L216.78,32.33L214.69,28.54L218.32,26.7L216.14,28.54L218.68,27.78L220.78,29.71L219.35,27.23L220.88,21.83L217.55,10.32L218.54,9.56L219.02,10.72L220.7,8.93L220.87,10.88L222.22,9.18L223.43,11.07L226.88,8.04L230.22,8L233.31,10.31L232.22,14.25L237.63,15.8L238.27,18.67L236.03,21.7L238.01,23.01L237.8,24.76L241.8,25.14L245.27,29.43L246.42,23.25L251.63,22.31L255.93,16.38Z"/>
      <polyline class="thread" points="${dots.join(' ')}"/>
      <polyline class="gold" points="${dots.slice(0,n+1).join(' ')}"/>
      ${sites.map((p,k)=>`<circle cx="${p.xy[0]}" cy="${p.xy[1]}" r="${k===n?5:3.6}" fill="${k<=n?'#aff4ed':'white'}" stroke="#102836" stroke-width="1.4"/>`).join('')}
      <g class="marker" transform="translate(${dots[n]})"><circle r="14" fill="#61ffee33"/><circle r="9" fill="none" stroke="#9afff1" stroke-width="2"/><circle r="4.8" fill="#7cfff1"/></g>
    </svg>`
  }
  function captions(p,n){
    const location=words('Google Earth','谷歌地球')
    const kind=p.imageUrl?words('Reference photo pin','参考照片坐标'):words('Landmark pin','地标坐标')
    return `<span class="scene-number">${nr(n)}<em> / ${car.lake.stops.length}</em></span>
      <strong>${label(p)}</strong>
      <a class="pin-source" href="${p.source}" title="${p.label}" target="_blank" rel="noopener noreferrer">${kind}</a>
      <a class="pin-earth" href="${p.earth}" title="${location} · ${p.coords}" target="_blank" rel="noopener noreferrer">${glyph.earth}<span>${p.coords}</span>${glyph.link}</a>`
  }
  function html(){
    const sites=car?.lake.stops||[],i=car?.lake.stop??0
    const current=sites[i]||{name:'Jökulsárlón',coords:'',zh:'杰古沙龙冰湖'}
    const title=words('Iceland travel timeline','冰岛旅行时间轴')
    const place=`<div class="lake-place" ${menu==='trip'?'hidden':''}>
      <div>${words('Iceland','冰岛')}<span> / </span>${words('Day '+nr(i),'第 '+nr(i)+' 天')}</div>
      <h1><button id="lake-place" data-menu="trip" aria-haspopup="true" aria-controls="lake-trip" aria-expanded="${menu==='trip'}" ${!sites.length?'disabled':''}
      title="${title}" aria-label="${label(current)} · ${title}">${label(current)}${glyph.next}</button></h1>
      <p>${current.coords}</p></div>`
    if(menu!=='trip'||!sites.length)return place
    const names=[words('Contact sheet','选片册'),words('Route map','地图时间轴'),words('Terrain profile','地形剪影')]
    const scrubLabel=words('Drag to scrub the journey','拖动预览旅程')
    return place+`<nav id="lake-trip" style="--n:${sites.length};--progress:${progress(i,sites.length)}" data-layout="${layout}" aria-label="${title}">
      ${layout==='B'?`<div class="trip-atlas">${outline(sites,i)}<span>${words('ICELAND','冰岛')}</span></div>`:''}
      <div class="trip-body">
       <div class="trip-top">
        <div class="trip-caption">${captions(current,i)}</div>
        <span class="trip-hint" aria-hidden="true">${glyph.seek}${scrubLabel}</span>
        <div class="trip-modes">${layouts.map((m,j)=>`<button data-layout-choice="${m}" title="${names[j]}" aria-label="${names[j]}" aria-pressed="${layout===m}">${glyph[m]}</button>`).join('')}</div>
        <button data-dismiss aria-label="${words('Close','关闭')}">${glyph.close}</button>
       </div>
       <div class="trip-track"><div class="trip-rail">${sites.map((p,n)=>`<button data-stop="${n}" data-id="${p.id}" ${n===i?'aria-current="location"':''}
         class="${i===n?'pointed':''} ${n<=i?'passed':''}" title="${nr(n)}　${label(p)}" aria-label="${nr(n)}　${label(p)}">
         <span class="trip-frame"><img draggable="false" decoding="async" src="${p.thumb}" alt="">
           ${layout==='C'?`<svg viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true"><path d="${p.graph}" /></svg>`:''}
           <span class="place-title">${label(p)}</span></span>
         <span class="trip-day"><b>${nr(n)}</b></span>
        </button>`).join('')}</div>
        <div class="trip-seek" role="slider" aria-label="${scrubLabel}" title="${scrubLabel}" tabindex="0"
          aria-valuemin="0" aria-valuemax="${sites.length-1}" aria-valuenow="${i}" aria-valuetext="${nr(i)} ${label(current)}">
          <div class="trip-span"><i></i></div>
        </div>
       </div>
      </div>
      ${failed<0?'':`<span role="alert" class="trip-error">${label(sites[failed])} · ${words('Could not load. Choose again to retry.','加载失败，请再次选择。')}</span>`}
    </nav>`
  }
  let dwell
  function point(button){
    if(!button||button.classList.contains('pointed'))return
    const n=Number(button.dataset.stop),sites=car.lake.stops
    host.querySelector('.trip-caption').innerHTML=captions(sites[n],n)
    host.querySelector('.pointed')?.classList.remove('pointed')
    button.classList.add('pointed')
    // A sweep across the rail isn't a request for a dozen landscapes.
    clearTimeout(dwell)
    if(car.lake.warmStop&&n!==car.lake.stop&&!gesture&&!busy){
       const still=()=>!gesture&&!busy&&button.isConnected&&button.classList.contains('pointed')&&button.matches(':hover,:focus-visible')
       dwell=setTimeout(()=>{if(still())car.lake.warmStop(n,still)},195)
    }
    host.querySelector('.marker')?.setAttribute('transform','translate('+sites[n].xy.join(',')+')')
  }
  // A held pointer samples a shot directly. Releasing only settles the lens;
  // moving again during the settle reclaims that same shot.
  let gesture=null,settling=false,revision=0
  const progress=(q,n)=>100*q/(n-1)+'%'
  function paint(q){
    const nav=host.querySelector('#lake-trip')
    if(!nav)return
    const sites=car.lake.stops,n=Math.round(q)
    const seek=nav.querySelector('.trip-seek')
    nav.style.setProperty('--progress',progress(q,sites.length))
    seek.setAttribute('aria-valuenow',q.toFixed(3))
    seek.setAttribute('aria-valuetext',nr(n)+' '+label(sites[n]))
    const btn=nav.querySelector('[data-stop="'+n+'"]')
    point(btn)
    if(!btn.hasAttribute('aria-current')){
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current')
      btn.setAttribute('aria-current','location')
      for(const item of nav.querySelectorAll('[data-stop]'))item.classList.toggle('passed',Number(item.dataset.stop)<=n)
    }
    const marker=nav.querySelector('.marker')
    if(marker){
      const from=Math.floor(q),to=Math.ceil(q)
      const xy=sites[from].xy.map((v,k)=>v+(sites[to].xy[k]-v)*(q-from))
      marker.setAttribute('transform','translate('+xy.join(',')+')')
      nav.querySelector('.gold').setAttribute('points',sites.slice(0,from+1).map(p=>p.xy.join(',')).concat(xy.join(',')).join(' '))
    }
  }
  function sample(q){
    if(!car.lake.scrub(q))return false
    if(settling)host.querySelector('.trip-error')?.remove()
    revision++
    settling=false
    if(!busy){
      busy=true
      failed=-1
      root.classList.add('iceland-scrubbing')
      host.querySelector('.trip-error')?.remove()
    }
    paint(q)
    return true
  }
  async function settle(q,keyboard=false){
    const ticket=++revision
    settling=true
    let frame
    const status=setTimeout(()=>{
      if(ticket!==revision||!car.lake.info().travelPending)return
      const message=document.createElement('span')
      message.className='trip-error'
      message.setAttribute('role','status')
      message.textContent=words('Loading ','正在加载 ')+label(car.lake.stops[Math.round(q)])+'…'
      host.querySelector('#lake-trip')?.append(message)
    },500)
    const follow=()=>{
      const state=car.lake.info()
      if(ticket!==revision||state.progress===null)return
      if(!state.travelPending&&Number.isFinite(state.position))paint(state.position)
      frame=requestAnimationFrame(follow)
    }
    try{
      frame=requestAnimationFrame(follow)
      await car.lake.scrub(q,true)
    }catch(error){
      failed=Math.round(q)
      console.warn('Iceland stop unavailable',error)
    }finally{
      cancelAnimationFrame(frame)
      clearTimeout(status)
      if(ticket===revision){
        settling=busy=false
        render()
        const nav=host.querySelector('#lake-trip')
        if(nav)nav.style.animation='none'
        root.classList.remove('iceland-scrubbing')
        if(keyboard)nav?.querySelector('.trip-seek')?.focus({preventScroll:true})
        if(nextHash!==undefined){
          const hash=nextHash
          nextHash=undefined
          route(hash)
        }
      }
    }
  }
  function move(e){
    const g=gesture
    if(!g||e.pointerId!==g.id)return
    if(!g.live&&!g.seek&&Math.abs(e.clientX-g.x)<4)return
    const q=Math.max(0,Math.min(g.end,g.end*(e.clientX-g.left)/g.width))
    if(g.live&&q===g.q)return
    if(!sample(q))return
    if(!g.live&&host.isConnected&&e.buttons)host.setPointerCapture(e.pointerId)
    g.live=true
    g.q=q
  }
  function finish(e){
    if(!gesture||(e&&e.pointerId!==gesture.id))return
    if(e?.type==='pointerup')move(e)
    const g=gesture
    gesture=null
    if(host.hasPointerCapture(g.id))host.releasePointerCapture(g.id)
    if(g.live)settle(g.q)
  }
  host.addEventListener('pointerdown',e=>{
    const track=e.target.closest('.trip-track')
    if(!track||gesture||!e.isPrimary||e.button!==0||(busy&&!settling))return
    const seek=e.target.closest('.trip-seek')
    if(layout==='A'&&!seek)return
    const {left,width}=track.querySelector('.trip-span').getBoundingClientRect()
    if(!width)return
    gesture={id:e.pointerId,x:e.clientX,seek:!!seek,left,width,end:car.lake.stops.length-1}
    if(seek)move(e)
  })
  window.addEventListener('pointermove',move)
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,finish)
  host.addEventListener('lostpointercapture',e=>{if(e.target===host)finish(e)})
  window.addEventListener('blur',()=>finish())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()})
  host.addEventListener('keydown',e=>{
    if(!e.target.matches('.trip-seek')||gesture||(busy&&!settling))return
    const n=car.lake.stops.length-1,i=Math.round(Number(e.target.getAttribute('aria-valuenow')))
    const q={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i-1,ArrowUp:i+1,Home:0,End:n}[e.key]
    if(!Number.isInteger(q))return
    e.preventDefault()
    const v=Math.max(0,Math.min(q,n))
    if(sample(v))settle(v,true)
  })
  for(const type of ['focusin','pointerover'])host.addEventListener(type,e=>{
    if(busy||gesture||(type==='pointerover'&&e.pointerType==='touch'))return
    point(e.target.closest('[data-stop]'))
  })
  host.addEventListener('pointerleave',()=>!busy&&!gesture&&point(host.querySelector('[data-stop][aria-current]')))
  function reveal(button,focus=false) {
    if(!button)return
    if(focus)button.focus({preventScroll:true})
    const rail=button.parentElement
    rail.scrollLeft=button.offsetLeft+(button.offsetWidth-rail.clientWidth)/2
  }
  host.addEventListener('keydown', e => {
    if(busy||!e.target.matches('[data-stop]'))return
    const i=Number(e.target.dataset.stop),buttons=host.querySelectorAll('[data-stop]')
    const row=layout==='A'?6:1
    const n={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+row,ArrowUp:i-row,Home:0,End:buttons.length-1}[e.key]
    if(!Number.isInteger(n))return
    e.preventDefault()
    reveal(buttons[Math.max(0,Math.min(n,buttons.length-1))],true)
  })
  host.addEventListener('wheel', e => {
    const rail=e.target.closest('.trip-rail')
    if(!rail||rail.scrollWidth<=rail.clientWidth||e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
    e.preventDefault()
    rail.scrollLeft+=e.deltaY*(e.deltaMode?16:1)
  },{passive:false})


  async function visit(i, keyboard) {
    const lake = car?.lake
    if (busy || !on() || !lake?.stops[i]) return
    if (i === lake.stop) return close(keyboard)
    const app = $('app'), wasInert = app.inert
    busy = true
    app.inert = true
    root.classList.add('iceland-moving')
    failed = -1
    const status = document.createElement('span')
    status.className = 'trip-status'
    status.setAttribute('role','status')
    let frame
    function loading() {
      if (!lake.info().travelPending) return status.remove()
      if (!status.isConnected) {
        status.textContent = (english() ? 'Loading ' : '正在加载 ') + label(lake.stops[i]) + '…'
        document.body.append(status)
      }
      frame = requestAnimationFrame(loading)
    }
    const timer = setTimeout(loading, 600)
    try {
      await lake.visit(i)
    } catch (error) {
      failed = i
      console.warn('Iceland stop unavailable', error)
    } finally {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      status.remove()
      root.classList.remove('iceland-moving')
      app.inert = wasInert
      busy = false
      menu = failed < 0 ? '' : 'trip'
      render()
      if (failed >= 0) reveal(host.querySelector('[data-stop="' + failed + '"]'), keyboard)
      else if (keyboard) host.querySelector('#lake-place')?.focus({preventScroll:true})
      if (nextHash !== undefined) {
        const hash = nextHash
        nextHash = undefined
        route(hash)
      }
    }
  }
  function select(button, keyboard) {
    if (button.dataset.layoutChoice) {
      layout=button.dataset.layoutChoice
      try{localStorage.setItem(keyStyle,layout)}catch{}
      render()
      reveal(host.querySelector('[data-stop][aria-current]'),keyboard)
    } else if (button.id === 'lake-place') {
      failed = -1
      menu = 'trip'
      render()
      car?.lake?.warmTrip?.()
      reveal(host.querySelector('[data-stop][aria-current]'), keyboard)
    } else if (button.hasAttribute('data-stop')) visit(Number(button.dataset.stop), keyboard)
    else return false
    return true
  }
  return {html, select, cancel:finish}
}
 const trip=createTimeline();
 function render(){
   home.title=title('home');home.setAttribute('aria-label',home.title);
   const phase=(choice==='auto'||choice==='itinerary')?car?.lake.info().phase||'auto':choice;
   host.innerHTML=`${trip.html()}
     ${dock.bar(menu,phase)}
     ${menu==='apps'?dock.drawer():menu==='driver'||menu==='passenger'?dock.panel(menu):''}
     ${menu==='time'?`<div class="lake-popup lake-period">
       <div class="lake-swatches" role="group" aria-label="${title('sky')}">
         ${looks.map((id,i)=>`<button data-look="${i}" aria-pressed="${look===i}"><span>A${i+1}</span>${title(id)}</button>`).join('')}
       </div>
       ${phases.map(id=>`<button data-phase="${id}" aria-pressed="${id===choice}">${svg(id)}${title(id)}</button>`).join('')}
     </div>`:''}`;
   dock.sync();
 }
 function close(focus=false){trip.cancel();
   if(!menu)return;
   const id=menu;
   menu='';render();
   if(focus)host.querySelector('[data-menu="'+id+'"]')?.focus({preventScroll:true});
 }
 function go(page){
   close();
   root.classList.remove('on-lake');
   car?.lake.leave();
   open(page);
 }
 async function show(returning=false){
   if(!car||!on())return;
   try{
     car.lake.look(look);
     await car.lake.enter(choice,returning);
     if(on()){car.lake.phase(choice);render()}
   }catch(e){
     console.warn('Lagoon unavailable',e);
     if(on())go('drive');
   }
 }
 let busy=false,nextHash;
 async function switchView(page){
   if(busy)return;
   const returning=!page;
   const motion=car&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
   const animate=motion&&(returning||car.lake.active);
   if(!animate)return returning?parkCar():go(page);
   busy=true;
   const app=$('app'),wasInert=app.inert;
   close();
   app.inert=true;
   root.classList.add('lake-travel');
   try{
     let endpoint;
     if(returning){
       // Keep rendering the live controls while a direct link warms up the lake.
       await car.lake.prepare();
       endpoint=car.lake.controlCamera();
       await parkCar(true);
       if(!on()||!car.lake.active)return;
     }
     root.classList.remove('on-lake');
     if(!returning)endpoint=car.lake.controlCamera(target(page),page==='drive');
     root.classList.add('lake-motion');
     let opened=false;
     await car.lake.travel(returning,endpoint,()=>{
       open(page,true);opened=true;
     });
     root.classList.remove('lake-motion');
     if(returning)root.classList.add('on-lake');
     else if(opened)car.lake.leave(true);
     else go(page);
   }catch(error){
     console.warn('Camera transition unavailable',error);
     root.classList.remove('lake-motion');
     if(returning)await parkCar();else go(page);
   }finally{
     root.classList.remove('lake-travel','lake-motion');
     app.inert=wasInert;busy=false;
     if(nextHash!==undefined){
       const hash=nextHash;nextHash=undefined;route(hash);
     }
   }
 }
 function parkCar(returning=false){
   park();
   if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search);
   root.classList.add('on-lake');return show(returning);
 }
 home.addEventListener('click',e=>{e.stopPropagation();switchView()});
 host.addEventListener('click',e=>{
   e.stopPropagation();
   const link=e.target.closest('a[data-brand]');
   if(link){if(menu)setTimeout(()=>close(),0);return}
   const b=e.target.closest('button');if(!b)return;
   if(busy)return;
   if(trip.select(b,e.detail===0))return;
   if(dock.change(b)){if(menu==='trip')close();return}
   if(b.hasAttribute('data-dismiss')){close(true);return}
   if(b.dataset.app){switchView(b.dataset.app);return}
   if(b.hasAttribute('data-look')){
     look=Number(b.dataset.look);
     try{localStorage.setItem(lookKey,look)}catch{}
     car?.lake.look(look);
     for(const option of host.querySelectorAll('[data-look]'))option.setAttribute('aria-pressed',option===b);
     return;
   }
   if(b.dataset.phase){
     choice=b.dataset.phase;try{localStorage.setItem(key,choice)}catch{}
     car?.lake.phase(choice);menu='';
   }else{
     const item=b.dataset.select||b.dataset.menu;
     if(!item)return;
     menu=menu===item&&!b.dataset.select?'':item;
   }
   render();
   if(e.detail===0){
     const el=menu?host.querySelector('.lake-popup button[aria-pressed=true],.lake-popup button:not([data-dismiss]),.lake-popup a'):
         host.querySelector('.lake-dock [data-menu="'+(b.dataset.menu||'time')+'"]');
     el?.focus({preventScroll:true});
   }
 });
 document.addEventListener('pointerdown',e=>{if(!host.contains(e.target))close()});
 document.addEventListener('journey-settings-open',()=>close());
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)});
 function route(p){
   if(busy){nextHash=p;return}
   if(!p||p==='launcher')parkCar();
   else if(pages.includes(p))go(p);
 }
 window.addEventListener('hashchange',()=>route(location.hash.slice(1)));
 new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['lang']});
 function sync(){
   if(!car?.lake.active||choice!=='auto'||document.hidden)return;
   const before=car.lake.info().phase;
   car.lake.phase('auto');
   if(car.lake.info().phase!==before)render();
 }
 setInterval(sync,30000);document.addEventListener('visibilitychange',sync);
 render();
 return {async connect(api){
       car=api
       const params=new URLSearchParams(location.search)
       if(params.get('montage')==='arc')document.documentElement.classList.add('arc-preview')
       const i=car.lake.stops.findIndex(s=>s.id===params.get('stop'))
       if(i>=0)choice=['dawn','noon','dusk','night'].includes(params.get('phase'))?params.get('phase'):'itinerary'
       await show()
       if(i>=0&&on()&&car.lake.active){
         if(i)await car.lake.visit(i,true)
         const dir=Number(params.get('angle'))
         // A lamp review may need more room below the wheels than the usual
         // orbit. Keep entry distance and the glacier landing unchanged otherwise.
         const framing=Number(params.get('distance'))
         const scale=i>0&&framing>=.85&&framing<=1.5?framing:1
         if(params.has('angle')&&Number.isFinite(dir))car.lake.orbitAt(dir,scale)
         render()
       }
    }};
}
