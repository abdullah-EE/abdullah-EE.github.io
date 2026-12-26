import {studio,clamp,ease} from './machines.js?v=18';
import {vehicle} from './orbit.js?v=23';

export function mountLanding(scene){
  const canvas=scene.querySelector('canvas');
  const context=canvas.getContext('2d');
  const paint=studio(context);
  const paused=()=>document.documentElement.classList.contains('paused');
  let width=0,height=0,frame=0,visible=false,elapsed=0,last=0;

  function draw(progress){
    if(!width||!height)return;
    const stageWidth=Math.max(width,height*1.78);
    const spot=width-stageWidth*.22;
    const ground=height*.879;
    const scale=Math.min(height*.00062,width*.00105);
    const descent=1-ease(progress);
    const open=1-ease(descent*3.4);
    const power=(1-ease((progress-.76)/.24))*(.76+.24*Math.sin(elapsed*13)**2);

    context.clearRect(0,0,width,height);
    context.save();
    context.translate(spot,ground);
    context.scale(scale,scale);
    paint.bloom(0,0,170,'#070a24',.48+.32*open,.13);
    // The apron illumination widens as the nozzles approach the rock.
    paint.bloom(0,8,170,'#fe964f',power*open,.19);
    for(let i=0;i<11;i++){
      const wind=Math.sin(i*4.55);
      paint.bloom(wind*(84+progress*172),8+wind*10,48+i*6,'#e9a479',
        power*open*(.13+.08*Math.sin(elapsed+i)**2),.18);
    }
    const offsetX=-340*descent;
    const offsetY=-275-770*descent;
    const tilt=.49*descent;
    vehicle(paint,offsetX,offsetY,tilt,1,power,elapsed,open);
    context.restore();
    // Break the wet-rock reflection into shallow strips that follow the apron.
    if(open>.55){
      const span=135*scale;
      for(let i=0;i<16;i++){
        const depth=(i+.5)*scale*10;
        const width=span*(1+i*.015);
        const shift=Math.sin(i*3.4)*scale*i*.45;
        context.globalAlpha=(1-i/16)**2*.26*(open-.55)/.45;
        context.drawImage(canvas,spot-span,ground-depth,span*2,8*scale,
          spot-width+shift,ground+depth*.29,width*2,2.1*scale);
      }
      context.globalAlpha=1;
    }
  }

  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
    last=0;
  }
  function tick(now){
    if(!last)last=now;
    const dt=now-last;
    if(dt>=29){
      elapsed+=Math.min(dt,76)/1000;
      draw(clamp(elapsed/3.65));
      last=now;
    }
    frame=elapsed<3.65?requestAnimationFrame(tick):0;
  }
  function sync(){
    if(paused()){
      stop();
      draw(1);
    }else if(!visible||document.hidden||document.querySelector('dialog[open]')){
      stop();
    }else if(elapsed<3.65&&!frame){
      frame=requestAnimationFrame(tick);
    }
  }
  new ResizeObserver(()=>{
    const displayWidth=scene.clientWidth;
    const displayHeight=scene.clientHeight;
    if(!displayWidth||!displayHeight)return;
    const ratio=Math.min(devicePixelRatio||1,1.6,1600/displayWidth,1150/displayHeight);
    canvas.width=width=Math.round(displayWidth*ratio);
    canvas.height=height=Math.round(displayHeight*ratio);
    draw(paused()?1:clamp(elapsed/3.65));
  }).observe(scene);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.28;
    sync();
  },{threshold:.28}).observe(scene);
  const state=new MutationObserver(sync);
  state.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  for(const dialog of document.querySelectorAll('dialog'))state.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
}
