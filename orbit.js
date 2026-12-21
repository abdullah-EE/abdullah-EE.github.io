// The G1 and AA–01 share a 1120 × 1024 orthographic camera.
// Each offset is the projected fairing position in the corresponding grasp pose.
const fittings=[[65.8,-80.4],[61.6,-80.1],[57.4,-79.7],[53.1,-79.4],[48.9,-79.1],[44.7,-78.8],[40.5,-78.5],[36.3,-78.2],[32.1,-77.9],[27.9,-77.6],[23.7,-77.3],[19.5,-77],[15.3,-76.7],[11.1,-76.3],[6.8,-76],[2.6,-70.5],[0,-63.2],[0,-56.2],[0,-49.2],[0,-42.2],[0,-35.1],[0,-28.1],[0,-21.1],[0,-14.1],[0,-7],[0,0]];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;

export function assembly(play,paused,resume){
  const find=id=>document.getElementById(id);
  const pad=find('pad'),craft=find('craft'),cone=find('fairing');
  const build=find('build'),launch=find('launch'),robot=find('builder');
  const ctx=robot.getContext('2d');
  const sheet=new Image();
  const home=find('home'),about=find('about');
  let ready=false,pose=-1,clock=0,mode='building',requested=false;
  let width,height,anchorX,anchorY,scale,limit,travel,landing,flightFrame;
  let liftAt=0, autoScroll=false, inspecting=false, hover=0;
  const reduced=()=>paused();
  pad.onpointerenter=e=>{inspecting=e.pointerType==='mouse'};
  pad.onpointerleave=()=>{inspecting=false};
  function render(i){
    if(!ready||i===pose)return;
    pose=i;
    ctx.clearRect(0,0,264,528);
    ctx.drawImage(sheet,i%8*264,Math.floor(i/8)*528,264,528,0,0,264,528);
    const [dx,dy]=fittings[Math.min(25,i)];
    cone.style.transform='translate('+dx/2.4+'%,'+dy/7.2+'%)';
    pad.classList.toggle('locked',i>=25);
  }
  function controls(){
    const busy=mode!=='ready'||requested;
    build.setAttribute('aria-disabled',String(busy));
    build.querySelector('span').textContent=busy?'Assembling…':'Replay build';
    launch.querySelector('span').textContent=requested?'Launching…':'Launch rocket';
    launch.setAttribute('aria-disabled',String(requested));
  }
  function depart(){
    if(reduced()||!ready||scrollY>1){
      requested=false;
      about.scrollIntoView({behavior:reduced()?'instant':'smooth'});
    }else{
      mode='launch';liftAt=performance.now();requested=true;autoScroll=false;
      render(47);
      queue();
    }
    controls();
  }
  function finish(){
    mode='ready';clock=0;hover=0;render(47);
    if(requested)depart();else controls();
  }
  function start(){
    if(!ready||requested||mode!=='ready')return;
    if(scrollY>1){
      window.scrollTo({top:0,behavior:'instant'});
      follow();
    }
    if(reduced())resume();
    mode='lift';clock=.7*hover*17/22;hover=0;controls();play('blip');
  }
  function tick(dt){
    if(!ready||mode==='launch')return;
    if(mode==='ready'){
      if(scrollY>1){render(47);return}
      clock+=dt;
      const check=inspecting||clock%9>7.3;
      hover=clamp(hover+dt*(check?1.4:-1.2));
      render(47-Math.round(ease(hover)*17));
      return;
    }
    clock+=dt*(requested?2:1);
    if(mode==='lift'){
      render(clock<.7?47-Math.round(22*ease(clock/.7)):25-Math.round(25*ease((clock-.7)/.86)));
      if(clock>=1.56){clock=0;mode='building'}
      return;
    }
    const i=clock<1.62?Math.round(25*ease(clock/1.62)):
      25+Math.round(22*ease((clock-1.94)/1.19));
    if(i>=25&&pose<25)play('lock');
    render(i);
    if(i===47)finish();
  }
  function measure(){
    const box=pad.getBoundingClientRect();
    width=document.documentElement.clientWidth;height=innerHeight;
    anchorX=box.left+box.width*427/1120;anchorY=box.top+scrollY+box.height/2;
    scale=box.width/1120;
    travel=Math.max(1,home.offsetHeight-48);
    limit=Math.max(travel+1,document.documentElement.scrollHeight-height);
    const end=find('dock').getBoundingClientRect();
    landing={x:end.left+end.width*.381,y:end.top+scrollY-limit+end.height*.37,endWidth:end.width};
    follow();
  }
  function follow(){
    flightFrame=0;
    const y=Math.max(0,scrollY);
    let launch=0;
    if(mode==='launch'){
      launch=clamp((performance.now()-liftAt)/1270);
      if(launch===1&&!autoScroll&&y<2){
        autoScroll=true;
        about.scrollIntoView({behavior:'smooth'});
      }
      if(launch===1&&y>=travel*.51){
        mode='ready';requested=false;controls();
      }else if(performance.now()-liftAt>2350){
        mode='ready';requested=false;controls();launch=0;
      }else queue();
    }
    if((y<2&&!launch)||reduced()){
      if(craft.parentNode!==pad)pad.insertBefore(craft,robot);
      craft.style.transform='';
      craft.classList.remove('burn');
      return;
    }
    if(mode==='building'||mode==='lift'){requested=false;finish()}
    if(craft.parentNode===pad){
      document.body.append(craft);
      play('launch');
    }
    const u=clamp(y/travel);
    const p=clamp((y-travel)/(limit-travel));
    const small=width<=760;
    const margin=small?Math.max(12,.033*width):Math.min(70,.038*width);
    const cruise=Math.min(small?43:78,margin*2.4)/720;
    // Leave through the clear sky on the left of the G1. The ship crosses
    // the header above the viewport and banks into the outer margin.
    const lift=Math.max(clamp(u/.38),launch);
    const bank=ease((u-.38)/.18);
    const descent=ease((p-.885)/.115);
    const edge=width-margin*(1+.21*Math.sin(p*Math.PI*6));
    const arcX=anchorX-width*(small?.17:.085)*lift*lift;
    const sx=mix(mix(arcX,edge,bank),landing.x,descent);
    const size=mix(mix(scale,cruise,ease(lift)),landing.endWidth/3.5/240,descent);
    const orbitY=Math.max(103,height*.19)+height*.50*p;
    const dockY=landing.y-346*size;
    const rise=mix(anchorY,-height*.2,lift*lift)-y*(1-lift);
    const sy=mix(mix(rise,orbitY,ease((u-.56)/.41)),dockY,descent);
    const lean=-17*lift*(1-bank)+10*Math.sin(p*Math.PI*6)*(1-descent)-22*Math.sin(descent*Math.PI);
    craft.style.transform='translate3d('+(sx-120)+'px,'+(sy-360)+'px,0) rotate('+lean+'deg) scale('+size+')';
    craft.classList.toggle('burn',p<.999);
  }
  function queue(){
    if(!flightFrame)flightFrame=requestAnimationFrame(follow);
  }
  function motion(){
    if(reduced()&&ready){requested=false;finish()}
    queue();
  }
  launch.onclick=()=>{
    if(requested)return;
    if(!ready||reduced()||mode==='ready'||scrollY>1){depart();return}
    requested=true;controls();
  };
  build.onclick=start;
  pad.onclick=start;
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',measure);
  const ro=new ResizeObserver(measure);
  for(const el of [pad,document.body,find('dock')])ro.observe(el);
  measure();controls();
  sheet.onload=()=>{
    ready=true;
    if(reduced()||scrollY>1||mode==='ready')finish();
    else render(0);
    pad.classList.add('loaded');
  };
  sheet.onerror=()=>{build.hidden=true;finish()};
  sheet.src='assets/assembly.webp';
  return {tick,motion,start};
}
