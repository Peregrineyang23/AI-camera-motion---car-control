// Preview the projects with silent clips. Never load their 3D viewers on hover.
(()=>{
const list=document.querySelector('.entries'),links=[...list.querySelectorAll('.project')];
const motion=document.getElementById('motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const pager=document.querySelector('.pager'),counter=document.getElementById('work-page');
let page=0,pages=1,step=0;
function position(){
  const next=list.scrollWidth-list.clientWidth-list.scrollLeft<2?pages-1:Math.round(list.scrollLeft/step);
  page=Math.min(pages-1,Math.max(0,next));
  const text=(page+1)+' / '+pages;
  if(counter.textContent!==text)counter.textContent=text;
}
function measure(){
  const css=getComputedStyle(list),gap=parseFloat(css.columnGap);
  step=list.clientWidth+gap;
  pages=Math.ceil((list.scrollWidth+gap-1)/step);
  pager.hidden=pages<=1;
  position();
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

for(const clip of list.querySelectorAll('video[data-src]')){
  const link=clip.closest('a');
  let over=false,requested=false,reset;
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
    if(!clip.hasAttribute('src'))clip.src=clip.dataset.src;
    clip.play().catch(()=>{if(clip.paused)stop()});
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
