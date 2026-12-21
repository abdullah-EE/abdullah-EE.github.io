// The G1 and rocket share the same orthographic camera and launch deck.
const sockets=[[65.8,-80.4],[63.7,-80.2],[61.6,-80.1],[59.5,-79.9],[57.4,-79.7],[55.3,-79.6],[53.1,-79.4],[51.0,-79.3],[48.9,-79.1],[46.8,-79.0],[44.7,-78.8],[42.6,-78.7],[40.5,-78.5],[38.4,-78.4],[36.3,-78.2],[34.2,-78.0],[32.1,-77.9],[30.0,-77.7],[27.9,-77.6],[25.8,-77.4],[23.7,-77.3],[21.6,-77.1],[19.5,-77.0],[17.4,-76.8],[15.3,-76.7],[13.2,-76.5],[11.1,-76.3],[8.9,-76.2],[6.8,-76.0],[4.7,-74.1],[2.6,-70.5],[0.5,-66.8],[0.0,-63.2],[0.0,-59.7],[0.0,-56.2],[0.0,-52.7],[0.0,-49.2],[0.0,-45.7],[0.0,-42.2],[0.0,-38.6],[0.0,-35.1],[0.0,-31.6],[0.0,-28.1],[0.0,-24.6],[0.0,-21.1],[0.0,-17.6],[0.0,-14.1],[0.0,-10.5],[0.0,-7.0],[0.0,-3.5],[0.0,0.0]];
const clamp=value=>Math.min(1,Math.max(0,value));
const smooth=value=>{const t=clamp(value);return t*t*(3-2*t)};
const DURATION=3.05;
const FINAL_POSE=94;
const LOOK_POSES=18;

// The first half second is ignition. Thrust builds before the vehicle climbs
// and pitches over. The plume is sampled from the earlier points on this path.
function trajectory(seconds){
  const t=clamp((seconds-.52)/(DURATION-.52));
  const x=408*t*t*t;
  const y=-1240*t*t;
  const angle=Math.atan2(1224*t*t,2480*t)*180/Math.PI;
  return {x,y,angle,size:1-.71*smooth(t)};
}

export function assembly(play,paused,resume){
  const find=id=>document.getElementById(id);
  const scene=find('home'),pad=find('pad'),craft=find('craft'),cone=find('fairing');
  const build=find('build'),launch=find('launch'),robot=find('builder'),plume=find('plume');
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
    ctx.clearRect(0,0,216,432);
    ctx.drawImage(sheet,next%10*216,Math.floor(next/10)*432,216,432,0,0,216,432);
    const [x,y]=sockets[Math.min(50,next)];
    cone.style.transform='translate('+x/2.4+'%,'+y/7.2+'%)';
    pad.classList.toggle('locked',next>=50);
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
    if(Math.abs(seconds-lastFlight)<.0005)return;
    lastFlight=seconds;
    const inFlight=seconds>0&&seconds<DURATION;
    const exited=seconds>=DURATION;
    const {x,y,angle,size}=trajectory(seconds);
    craft.style.transform=seconds>0
      ?'translate3d('+x/2.4+'%,'+y/7.2+'%,0) rotate('+angle+'deg) scale('+size+')'
      :'';
    craft.style.opacity=exited?'0':String(1-smooth((seconds-2.35)/.65));
    craft.style.setProperty('--fire',String(inFlight?smooth(seconds/.35)*(1-smooth((seconds-2.6)/.45)):0));
    craft.classList.toggle('firing',inFlight);
    if(mode==='launch'||mode==='ready'){
      render(FINAL_POSE+Math.round(LOOK_POSES*smooth((seconds-.38)/1.75)));
    }
    fx.clearRect(0,0,560,512);
    if(!inFlight)return;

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
    const next=clock<1.77?Math.round(50*smooth(clock/1.77)):
      50+Math.round(44*smooth((clock-2.02)/1.30));
    if(next>=50&&pose<50)play('lock');
    render(next);
    if(next===FINAL_POSE)finish();
  }

  function follow(now=performance.now()){
    frame=0;
    if(paused()){drawFlight(0);return}
    if(mode==='launch'){
      const seconds=(now-startTime)/1000;
      drawFlight(seconds);
      if(seconds<DURATION){queue();return}
      mode='ready';
      completedLaunch=true;
      controls();
      if(scrollY<scene.offsetHeight*.33){
        const about=find('about');
        about.focus({preventScroll:true});
        about.scrollIntoView({behavior:'smooth'});
      }
      return;
    }
    const progress=clamp(scrollY/travel);
    if(completedLaunch){
      if(progress>=1)completedLaunch=false;
      return;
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
    travel=Math.max(1,scene.offsetHeight*.56);
    queue();
  }

  function motion(){
    if(paused()&&ready){
      requested=false;
      finish();
    }
    queue();
  }

  launch.onclick=()=>{
    if(requested||mode==='launch')return;
    if(!ready||paused()||mode==='ready'){depart();return}
    requested=true;
    controls();
  };
  build.onclick=start;
  pad.onclick=start;
  window.addEventListener('scroll',queue,{passive:true});
  new ResizeObserver(measure).observe(scene);
  measure();
  controls();
  sheet.onload=()=>{
    ready=true;
    if(paused()||scrollY>1)finish();
    else render(0);
    pad.classList.add('loaded');
    queue();
  };
  sheet.onerror=()=>{
    build.hidden=true;
    finish();
    pad.classList.add('loaded');
  };
  sheet.src='assets/g1-observatory.webp';
  return {tick,motion,start};
}
