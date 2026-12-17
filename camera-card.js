// The silent cover is a render of the car. Never load the 3D viewer on hover.
(()=>{
  const link=document.getElementById('camera-project');
  const clip=link.querySelector('video'),motion=document.getElementById('motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let over=false,requested=false,reset;
  function eligible(){
    return (over||link.matches(':focus-visible'))&&!document.hidden&&
      !reduce.matches&&!motion.classList.contains('paused')&&clip.offsetWidth>0;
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
})();
