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
  setupHeightTrace();
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const dialogs=new MutationObserver(update);
  for(const dialog of document.querySelectorAll('dialog'))dialogs.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',update);
}

// Use the recorded sample times, including when the viewer seeks or loops.
async function setupHeightTrace(){
  let points;
  try{
    const response=await fetch('trace.json');
    if(!response.ok)return;
    points=await response.json();
  }catch{return}
  const movie=document.querySelector('#reach video');
  const label=document.createElement('label');
  label.className='lift';
  label.title='Cube height over time. Drag to inspect the replay.';
  label.innerHTML='<svg viewBox="0 0 176 88" preserveAspectRatio="none" aria-hidden="true"><polyline vector-effect="non-scaling-stroke"/><line y1="0" y2="88" vector-effect="non-scaling-stroke"/></svg><output></output><input type="range" min="0" value="0" aria-label="Scrub the simulated reach">';
  const line=label.querySelector('line'),slider=label.querySelector('input');
  label.querySelector('polyline').setAttribute('points',points.map((row,i)=>i+','+(85-row[1])).join(' '));
  slider.max=points.length-1;
  slider.oninput=()=>{
    movie.pause();
    movie.currentTime=points[slider.value][0];
    display(+slider.value);
  };
  function display(i){
    const height=points[i][1]+' mm';
    label.querySelector('output').textContent=height;
    slider.value=i;
    slider.setAttribute('aria-valuetext',points[i][0].toFixed(2)+' seconds, cube centre '+height);
    line.setAttribute('x1',i);line.setAttribute('x2',i);
  }
  const detail=document.querySelector('#so101 video');
  for(const v of [movie,detail]){
    const report=()=>{
      const i=Math.max(0,points.findLastIndex(([time])=>time<=v.currentTime));
      if(v===movie)display(i);
      else document.querySelector('#readout').textContent=v.currentTime.toFixed(2)+' s · Cube centre '+points[i][1]+' mm';
    };
    v.addEventListener('timeupdate',report);
    v.addEventListener('seeked',report);
    report();
  }
  function attach(){document.querySelector('#reach figcaption').append(label)}
  if(movie.readyState)attach();
  else movie.addEventListener('loadedmetadata',attach,{once:true});
}
