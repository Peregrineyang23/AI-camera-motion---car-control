// Preview the projects with silent clips. Never load their 3D viewers on hover.
(()=>{
const list=document.querySelector('.entries'),links=[...list.querySelectorAll('.project')];
const motion=document.getElementById('motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const pager=document.querySelector('.pager'),counter=document.getElementById('work-page'),art=document.querySelector('.art');
let page=0,pages=1,step=0,columns=1;
function position(){
  const next=list.scrollWidth-list.clientWidth-list.scrollLeft<2?pages-1:Math.round(list.scrollLeft/step);
  page=Math.min(pages-1,Math.max(0,next));
  const text=(page+1)+' / '+pages;
  if(counter.textContent!==text)counter.textContent=text;
}
function measure(){
  const css=getComputedStyle(list),gap=parseFloat(css.columnGap);
  columns=Number(css.getPropertyValue('--cols'))||1;
  step=list.getBoundingClientRect().width+gap;
  pages=Math.ceil((list.scrollWidth+gap-1)/step);
  pager.hidden=pages<=1;
  position();
  const active=list.querySelector('[aria-current]');
  if(active)reveal(active,true);
}
function move(delta){
  const destination=(page+delta+pages)%pages;
  list.scrollTo({left:step*destination,behavior:reduce.matches||motion.classList.contains('paused')?'instant':'smooth'});
}
document.getElementById('previous-work').onclick=()=>move(-1);
document.getElementById('next-work').onclick=()=>move(1);
list.addEventListener('scroll',position,{passive:true});
list.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const index=links.indexOf(e.target.closest('a'));
  links[(index+(e.key==='ArrowLeft'?-1:1)+links.length)%links.length].focus();
});
measure();
new ResizeObserver(measure).observe(list);

// Only change pages if the new work is outside the visible row. Scroll
// the strip itself so keyboard focus and document position stay intact.
function reveal(card,instant){
  const bounds=list.getBoundingClientRect(),box=card.getBoundingClientRect();
  if(box.left>=bounds.left-1&&box.right<=bounds.right+1)return;
  const left=list.scrollLeft+box.left-bounds.left;
  // Rounding widths to clientWidth loses a pixel by page three on landscape phones.
  const column=Math.round(left*columns/step);
  const offset=Math.floor(column/columns)*step;
  list.scrollTo({left:offset,behavior:instant||reduce.matches?'instant':'smooth'});
}
art.addEventListener('pharos-departure',()=>{
  list.querySelector('[aria-current]')?.removeAttribute('aria-current');
});
art.addEventListener('pharos-arrival',event=>{
  const {id,instant,prepare}=event.detail;
  const card=id?document.getElementById(id):null;
  if(prepare){
    if(card)reveal(card,instant);
    else list.scrollTo({left:0,behavior:instant?'instant':'smooth'});
  }
  else{
    for(const link of links)if(link!==card)link.removeAttribute('aria-current');
    card?.setAttribute('aria-current','true');
  }
});

for(const clip of list.querySelectorAll('video[data-src]')){
  const link=clip.closest('a');
  let over=false,requested=false,reset;
  let source=clip.dataset.src;
  if(clip.dataset.srcZh){
    const poster=link.querySelector('img');
    const englishPoster=poster.getAttribute('src');
    function localize(){
      const zh=document.documentElement.lang.startsWith('zh');
      const next=zh?clip.dataset.srcZh:clip.dataset.src;
      if(next===source)return;
      source=next;
      poster.setAttribute('src',zh?poster.dataset.srcZh:englishPoster);
      stop();
      clip.removeAttribute('src');
      clip.load();
      update();
    }
    new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    localize();
  }
  function inView(){
    const box=link.getBoundingClientRect(),bounds=list.getBoundingClientRect();
    return box.left+box.width/2>bounds.left&&box.right-box.width/2<bounds.right;
  }
  function eligible(){
    return (over||link.matches(':focus-visible'))&&!document.hidden&&
      !reduce.matches&&!motion.classList.contains('paused')&&clip.offsetWidth>0&&inView();
  }
  function stop(){
    requested=false;
    link.classList.remove('previewing');
    clip.pause();
    clearTimeout(reset);
    reset=setTimeout(()=>{if(!requested&&clip.readyState)clip.currentTime=0},300);
  }
  function update(){
    if(!eligible()){if(requested)stop();return}
    if(requested)return;
    requested=true;
    clearTimeout(reset);
    clip.muted=true;
    if(!clip.hasAttribute('src'))clip.src=source;
    const started=source;
    clip.play().catch(()=>{if(started===source&&clip.paused)stop()});
  }
  clip.addEventListener('playing',()=>{
    if(requested&&eligible())link.classList.add('previewing');
    else stop();
  });
  clip.addEventListener('error',stop);
  link.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){over=true;update()}});
  link.addEventListener('pointerleave',()=>{over=false;update()});
  link.addEventListener('focus',update);
  link.addEventListener('blur',update);
  new MutationObserver(update).observe(motion,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pagehide',()=>{over=false;stop()});
  window.addEventListener('pageshow',update);
  window.addEventListener('resize',update);
  list.addEventListener('scroll',update,{passive:true});
}
})();
