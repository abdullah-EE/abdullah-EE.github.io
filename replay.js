// Keep independent players idle until they are visible.
export function replay(){
  const videos=[...document.querySelectorAll('.run')];
  const inView=new Set(),held=new WeakSet();
  const paused=()=>document.documentElement.classList.contains('paused');
  function load(v){
    v.muted=true;
    v.dataset.loading='1';
    v.src=v.dataset.file;
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const v=entry.target;
      if(entry.isIntersecting&&entry.intersectionRatio>=.28){
        inView.add(v);
        if(!v.dataset.loading)load(v);
      }else inView.delete(v);
    }
    update();
  },{threshold:[0,.28]});
  function update(){
    for(const v of videos){
      if(!inView.has(v)||(document.querySelector('dialog[open]')&&!v.closest('dialog'))||paused()||document.hidden){
        if(!v.paused){v.dataset.stopped='1';v.pause()}
      }else if(!v.hasAttribute('data-manual')&&v.hasAttribute('src')&&!held.has(v)&&v.paused)v.play().catch(()=>{});
    }
  }
  for(const v of videos){
    v.addEventListener('pause',()=>{
      if(!v.dataset.stopped)held.add(v);
      delete v.dataset.stopped;
    });
    v.addEventListener('play',()=>held.delete(v));
    observer.observe(v);
  }
  const run=document.querySelector('#so101 video'),readout=document.querySelector('#readout');
  let trace;
  run.addEventListener('loadedmetadata',async()=>{
    try{trace=await (await fetch('trace.json')).json();report()}catch{ /* playback remains available */ }
  });
  function report(){
    const point=trace?.[Math.min(175,Math.floor(run.currentTime/.068))];
    readout.textContent=run.currentTime.toFixed(2)+' s'+(point?' · Cube centre '+point[1]+' mm':'');
  }
  run.addEventListener('timeupdate',report);
  run.addEventListener('seeked',report);
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const dialog=document.querySelector('dialog');
  if(dialog)new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',update);
}
