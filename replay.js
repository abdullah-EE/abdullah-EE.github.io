// Recorded transforms are rendered offline. Decode the next sheet ahead of playback.
export function replay(){
  const hero=document.querySelector('#arm'),lab=document.querySelector('#replay');
  const pick=document.querySelector('#pick'),seek=document.querySelector('#reach');
  const still=new Image(),sheets=new Map();
  let frames,position=0,running=true,active=true,inLab=false,last=0,shown=-1;
  function sheet(i){
    const key=Math.floor(i/16);
    if(!sheets.has(key)){
      const img=new Image();
      sheets.set(key,img);
      img.src='assets/pose'+key+'.webp';
    }
    return sheets.get(key)
  }
  function display(i){
    const img=sheet(i);
    if(!img.naturalWidth)return false;
    if(i===shown)return true;
    shown=i;
    for(const c of [hero,lab]){
      const ctx=c.getContext('2d');
      ctx.clearRect(0,0,600,500);
      ctx.drawImage(img,(i%4)*600,(i>>2)%4*500,600,500,0,0,600,500);
    }
    seek.value=i;
    if(frames){
      const [t,z,pan,lift,elbow]=frames[i];
      document.querySelector('#readout').textContent=t.toFixed(2)+' s  ·  Cube centre '+z+' mm';
      document.querySelector('#axes').textContent='Shoulder '+pan+'°  /  Lift '+lift+'°  /  Elbow '+elbow+'°';
    }
    return true;
  }
  function sync(){
    pick.textContent=running&&!document.documentElement.classList.contains('paused')?'Pause replay':'Play replay';
  }
  const watch=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.target===hero)active=e.isIntersecting;else inLab=e.isIntersecting
  });
  watch.observe(hero);watch.observe(lab);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  sync();
  pick.onclick=()=>{
    if(document.documentElement.classList.contains('paused')){
      document.querySelector('#pause').click();running=true;
    }else running=!running;
    sync();
  };
  seek.oninput=()=>{running=false;position=+seek.value;sync();display(position)};
  fetch('trace.json').then(r=>r.json()).then(data=>{frames=data;shown=-1});
  still.onload=()=>{if(shown<0)for(const c of [hero,lab])c.getContext('2d').drawImage(still,0,0)};
  still.src='assets/arm.webp';
  function loop(now){
    requestAnimationFrame(loop);
    const dt=Math.min(100,now-last);last=now;
    if(!active&&!inLab)return;
    const paused=document.documentElement.classList.contains('paused');
    const i=Math.min(175,Math.floor(position));
    if(!display(i)||paused||(!running&&inLab))return;
    const next=(Math.floor(i/16)+1)%11;
    sheet(next*16);
    for(const k of sheets.keys())if(k!==next&&k!==Math.floor(i/16))sheets.delete(k);
    position=(position+dt*(inLab?1/68:.032))%186;
  }
  requestAnimationFrame(loop);
}
