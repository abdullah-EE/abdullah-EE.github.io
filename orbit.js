// The G1 and rocket share the same orthographic camera and launch deck.
const sockets=[[86.2,-75.5,95.3,-70.2],[86.2,-75.5,94.8,-70.2],[86.2,-75.5,93.5,-70.1],[86.2,-75.5,91.5,-69.9],[86.2,-75.5,88.7,-69.7],[86.2,-75.5,85.4,-69.5],[86.2,-75.5,81.4,-69.2],[86.2,-75.5,77,-68.8],[86.2,-75.5,72.2,-68.5],[86.2,-75.5,67.1,-68.1],[86.2,-75.5,61.7,-67.7],[86.2,-75.5,56.2,-67.3],[86.2,-75.5,50.5,-66.9],[86.2,-75.5,44.8,-66.5],[86.2,-75.5,39.1,-66.1],[86.2,-75.5,33.5,-65.7],[86.2,-75.5,28.2,-65.3],[86.2,-75.5,23,-64.9],[86.2,-75.5,18.2,-64.5],[86.2,-75.5,13.8,-64.2],[86.2,-75.5,9.9,-63.9],[86.2,-75.5,6.5,-63.7],[86.2,-75.5,3.8,-63.5],[86.2,-75.5,1.7,-63.3],[86.2,-75.5,0.4,-62.8],[86.2,-75.5,0,-61.4],[86.2,-75.5,0,-59.3],[86.2,-75.5,0,-56.6],[86.2,-75.5,0,-53.3],[86.2,-75.5,0,-49.5],[86.2,-75.5,0,-45.4],[86.2,-75.5,0,-40.9],[86.2,-75.5,0,-36.3],[86.2,-75.5,0,-31.6],[86.2,-75.5,0,-26.9],[86.2,-75.5,0,-22.2],[86.2,-75.5,0,-17.8],[86.2,-75.5,0,-13.6],[86.2,-75.5,0,-9.9],[86.2,-75.5,0,-6.6],[86.2,-75.5,0,-3.8],[86.2,-75.5,0,-1.8],[86.2,-75.5,0,-0.5],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[86.2,-75.5,0,0],[85.5,-75.4,0,0],[83.5,-75.3,0,0],[80.4,-75,0,0],[76.3,-74.7,0,0],[71.4,-74.4,0,0],[65.8,-74,0,0],[59.7,-73.5,0,0],[53.2,-73,0,0],[46.5,-72.5,0,0],[39.7,-72,0,0],[33,-71.5,0,0],[26.5,-71.1,0,0],[20.4,-70.6,0,0],[14.8,-70.2,0,0],[9.9,-69.8,0,0],[5.8,-69.5,0,0],[2.7,-69.3,0,0],[0.7,-69.2,0,0],[0,-69.1,0,0],[0,-68.3,0,0],[0,-66.1,0,0],[0,-62.7,0,0],[0,-58.3,0,0],[0,-53.1,0,0],[0,-47.2,0,0],[0,-41,0,0],[0,-34.6,0,0],[0,-28.1,0,0],[0,-21.9,0,0],[0,-16,0,0],[0,-10.8,0,0],[0,-6.4,0,0],[0,-3,0,0],[0,-0.8,0,0],[0,0,0,0]];
const clamp=value=>Math.min(1,Math.max(0,value));
const smooth=value=>{const t=clamp(value);return t*t*(3-2*t)};
const DURATION=3.05;
const FINAL_POSE=135;
const LOOK_POSES=20;

// The first half second is ignition. Thrust builds before the vehicle climbs
// and pitches over. The plume is sampled from the earlier points on this path.
function trajectory(seconds){
  const t=clamp((seconds-.52)/(DURATION-.52));
  const x=-195*t*t;
  const y=-1080*t*t;
  const angle=-15*smooth(t);
  return {x,y,angle,size:1-.34*smooth(t)};
}

export function assembly(play,paused,resume){
  const find=id=>document.getElementById(id);
  const scene=find('home'),pad=find('pad'),craft=find('craft'),cone=find('fairing');
  const build=find('build'),launch=find('launch'),robot=find('builder'),plume=find('plume');
  const middle=find('barrel');
  const landing=find('dock');
  let width,height,originX,originY,scale,limit,dockX,dockY,dockScale;
  const ctx=robot.getContext('2d'),fx=plume.getContext('2d');
  const sheet=new Image();
  let ready=false,pose=-1,clock=0,mode='assemble',requested=false;
  let frame=0,startTime=0,lastFlight=-1,travel=1,completedLaunch=false;

  const mist=document.createElement('canvas');
  mist.width=mist.height=96;
  const paint=mist.getContext('2d');
  const gradient=paint.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'#ffe5d0d9');
  gradient.addColorStop(.25,'#edb0a8ac');
  gradient.addColorStop(.56,'#9378ac55');
  gradient.addColorStop(1,'#594c8b00');
  paint.fillStyle=gradient;
  paint.fillRect(0,0,96,96);

  function render(next){
    if(!ready||next===pose)return;
    pose=next;
    ctx.clearRect(0,0,208,400);
    ctx.drawImage(sheet,next%13*208,Math.floor(next/13)*400,208,400,0,0,208,400);
    const [nx,ny,mx,my]=sockets[Math.min(101,next)];
    middle.style.transform='translate('+mx/2.4+'%,'+my/7.2+'%)';
    cone.style.transform='translate('+nx/2.4+'%,'+ny/7.2+'%)';
    cone.style.opacity=String(smooth((next-52)/12));
    pad.classList.toggle('locked',next>=44&&next<54||next>=101);
  }

  function controls(){
    const building=mode==='assemble'||mode==='reset';
    const busy=building||requested||mode==='launch';
    build.setAttribute('aria-disabled',String(busy));
    build.querySelector('span').textContent=building?'Assembling…':'Replay assembly';
    launch.setAttribute('aria-disabled',String(requested||mode==='launch'));
    launch.querySelector('span').textContent=requested||mode==='launch'?'Launching…':'Watch launch';
  }

  function drawFlight(seconds){
    const distance=Math.max(0,scrollY);
    const flying=seconds>0&&!paused();
    const progress=clamp((distance-travel)/(limit-travel));
    const landingPhase=smooth((progress-.85)/.15);
    if(!flying){
      if(craft.parentElement!==pad)pad.insertBefore(craft,robot);
      craft.style.transform='';
      craft.classList.remove('firing');
      craft.style.setProperty('--fire',0);
      fx.clearRect(0,0,560,512);
      if(mode==='ready')render(FINAL_POSE);
      lastFlight=-1;
      return;
    }
    if(craft.parentElement===pad)document.body.append(craft);
    const t=seconds/DURATION;
    const point=trajectory(seconds);
    const bank=smooth((t-.57)/.43);
    const gap=width<=760?Math.min(24,width*.056):Math.min(85,width*.05);
    const cruiseSize=Math.min(gap*1.9,100,height*.11)/240;
    const mix=(a,b,ratio)=>a+(b-a)*ratio;
    const edge=width-gap*(1+.1*Math.sin(progress*Math.PI*5));
    const cruiseY=height*(.27+.4*progress);
    const x=mix(mix(originX+point.x*scale,edge,bank),dockX,landingPhase);
    const rise=originY+point.y*scale-distance*(1-bank)*.4;
    const y=mix(mix(rise,cruiseY,bank),dockY,landingPhase);
    const size=mix(mix(point.size*scale,cruiseSize,bank),dockScale,landingPhase);
    const angle=point.angle*(1-bank)+Math.sin(bank*Math.PI)*48+
      5*Math.sin(progress*Math.PI*5)*(1-landingPhase)-14*Math.sin(landingPhase*Math.PI);
    craft.style.transform='translate3d('+(x-120)+'px,'+(y-360)+'px,0) rotate('+angle+'deg) scale('+size+')';
    craft.style.setProperty('--fire',smooth(seconds/.36)*(1-smooth((progress-.977)/.023)));
    craft.classList.toggle('firing',progress<.999);
    render(FINAL_POSE+Math.round(LOOK_POSES*smooth((seconds-.38)/1.75)));
    if(lastFlight===seconds)return;
    lastFlight=seconds;
    fx.clearRect(0,0,560,512);
    if(t>=.98)return;
    // Earlier exhaust stays behind in world space, broadening as it cools.
    for(let particle=43;particle>=0;particle--){
      const age=particle*.044;
      const sample=seconds-age;
      if(sample<.05)continue;
      const point=trajectory(sample);
      const spread=age*(sample<.65?140:67);
      const drift=Math.sin(particle*12.87+sample*5)*spread;
      const radius=(sample<.62?36:16)+age*(sample<.65?95:49);
      const tilt=point.angle*Math.PI/180;
      const nozzle=340*point.size;
      const centerX=427+point.x-nozzle*Math.sin(tilt)+drift*.8;
      const centerY=512+point.y+nozzle*Math.cos(tilt)+age*(sample<.63?32:68)+drift*.30;
      fx.globalAlpha=.62*smooth(seconds/.22)*(1-smooth(age/1.92));
      fx.drawImage(mist,(centerX-radius)/2,(centerY-radius)/2,radius,radius);
    }
    fx.globalAlpha=1;
  }

  function depart(){
    requested=false;
    if(paused()||!ready){
      find('about').scrollIntoView({behavior:'instant'});
      controls();
      return;
    }
    mode='launch';
    completedLaunch=false;
    render(FINAL_POSE);
    startTime=performance.now();
    controls();
    play('launch');
    queue();
  }

  function finish(){
    mode='ready';
    render(FINAL_POSE);
    controls();
    if(requested)depart();
  }

  function start(){
    if(!ready||requested||mode!=='ready')return;
    if(scrollY>1)window.scrollTo({top:0,behavior:'instant'});
    if(paused())resume();
    completedLaunch=false;
    drawFlight(0);
    clock=0;
    mode='reset';
    controls();
    play('blip');
  }

  function tick(dt){
    if(!ready||mode==='ready'||mode==='launch')return;
    clock+=dt*(requested?1.65:1);
    if(mode==='reset'){
      render(Math.round(FINAL_POSE*(1-smooth(clock/1.18))));
      if(clock>=1.18){clock=0;mode='assemble'}
      return;
    }
    const next=Math.min(FINAL_POSE,Math.round(clock*30));
    if(next>=44&&pose<44||next>=101&&pose<101)play('lock');
    render(next);
    if(next===FINAL_POSE)finish();
  }

  function follow(now=performance.now()){
    frame=0;
    if(paused()){drawFlight(0);return}
    if(mode==='launch'){
      const seconds=Math.max((now-startTime)/1000,DURATION*clamp(scrollY/travel));
      drawFlight(seconds);
      if(seconds<DURATION){queue();return}
      mode='ready';
      completedLaunch=scrollY<scene.offsetHeight*.33;
      controls();
      if(completedLaunch){
        const about=find('about');
        about.focus({preventScroll:true});
        about.scrollIntoView({behavior:'smooth'});
      }
      return;
    }
    const progress=clamp(scrollY/travel);
    if(completedLaunch){
      if(progress>=1||now-startTime>4200)completedLaunch=false;
      else return;
    }
    if(progress>0&&mode!=='ready'){
      requested=false;
      finish();
    }
    drawFlight(DURATION*progress);
  }

  function queue(){
    if(!frame)frame=requestAnimationFrame(follow);
  }

  function measure(){
    const box=pad.getBoundingClientRect();
    width=document.documentElement.clientWidth;
    height=innerHeight;
    originX=box.left+box.width*427/1120;
    originY=box.top+scrollY+box.height/2;
    scale=box.width/1120;
    travel=Math.max(1,scene.offsetHeight*.64);
    limit=Math.max(travel+1,document.documentElement.scrollHeight-height);
    const end=landing.getBoundingClientRect();
    dockScale=end.width/240;
    dockX=end.left+end.width/2;
    dockY=end.top+scrollY-limit-340*dockScale;
    queue();
  }

  function motion(){
    if(paused()&&ready){
      completedLaunch=false;
      requested=false;
      finish();
    }
    queue();
  }

  launch.onclick=()=>{
    if(requested||mode==='launch')return;
    if(paused()||mode==='ready'){depart();return}
    requested=true;
    controls();
  };
  build.onclick=start;
  pad.onclick=start;
  window.addEventListener('scroll',queue,{passive:true});
  const observer=new ResizeObserver(measure);
  for(const node of [scene,pad,document.body,landing])observer.observe(node);
  window.addEventListener('resize',measure);
  measure();
  controls();
  sheet.onload=()=>{
    ready=true;
    if(paused()||scrollY>1||mode==='ready')finish();
    else render(0);
    pad.classList.add('loaded');
    queue();
  };
  sheet.onerror=()=>{
    build.hidden=true;
    finish();
    pad.classList.add('loaded');
  };
  sheet.src='assets/assembly13.webp';
  return {tick,motion,start};
}
