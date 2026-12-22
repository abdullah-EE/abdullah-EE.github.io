import {studio,clamp,ease,mix} from './machines.js?v=14';

const buildTime=6.8;
const launchTime=3.5;
const step=(time,start,end)=>ease((time-start)/(end-start));
const tau=2*Math.PI;
const rest={turn:-.75,lean:0,bend:0,hold:0,gripX:0,gripY:0,flight:0,fire:0,time:0,look:0};

function pickup(time,start,x,endY,graspHeight) {
  const elapsed=time-start;
  const lift=step(elapsed,.68,1.62);
  const swing=step(elapsed,1.36,2.42);
  const seat=step(elapsed,2.41,2.91);
  const carryHeight=endY-65;
  const bottom=mix(640,carryHeight,lift)+65*seat;
  const horizontal=mix(x,241,swing);
  const gripY=bottom-graspHeight;
  const hold=step(elapsed,.03,.67)*(1-step(elapsed,2.97,3.33));
  const reach=step(elapsed,0,.66)*(1-step(elapsed,2.99,3.34));
  const offset=horizontal-534;
  return {
    x:horizontal,y:bottom,
    pose:{...rest,time,hold,gripX:horizontal,gripY,
      lean:offset*.31*reach,
      bend:reach*(70*(1-lift)+Math.max(0,gripY-355)*.19),
      turn:mix(start===0?mix(.48,-.75,step(elapsed,.7,2.7)):-.75,Math.tanh(offset/143),reach),
      look:reach*Math.tanh(offset/160)*(.39-.47*lift+.25*seat)}
  };
}

function vehicle(painter,x,y,angle,scale,power,time){
  painter.layer(x,y,angle,scale,()=>{
    painter.engine(0,275,power,time);
    painter.tank(0,96);
    painter.nose(0,-81);
  });
}

function dust(painter,x,y,power,spread){
  if(power<=0)return;
  painter.bloom(x,y,146,'#ff9c5c',power,.38);
  for(let i=0;i<24;i++){
    const radius=(27+30*Math.cos(i*4)**2)*(1+spread);
    painter.bloom(x+spread*200*Math.sin(i*2.3),y-spread*(15+58*Math.sin(i*7)**2),
      radius,i%3?'#e5a29a':'#8c77c1',power*.23,.56);
  }
}

function assemblyView(painter,seconds,launch,now,rotation){
  const offset=78*Math.cos(rotation*Math.PI);
  const tank=pickup(seconds,0,815-offset,521,93);
  const tip=pickup(seconds,3.35,815+offset,344,55);
  const pose=seconds<3.35?tank.pose:tip.pose;
  const ignition=step(launch,0,.43);
  const lift=clamp((launch-.44)/2.35);
  const follow=clamp((launch-1.1)/2.36);
  const crouch=step(launch,.44,1.03)*(1-step(launch,1.03,1.63));
  const fire=step(launch,.98,1.46);
  const rx=241-575*lift**3;
  const ry=700-1630*lift**2;
  const bx=428*follow**3;
  const by=-1660*follow**2;
  painter.rack();
  painter.bloom(240,700,156,'#070720',.97*(1-step(lift,0,.38)),.1);
  painter.bloom(529,700,212,'#04071a',.95*(1-step(follow,0,.33)),.09);
  for(const foot of [438,630])painter.bloom(foot,700,83,'#050718',1-step(follow,0,.28),.12);
  if(seconds>=buildTime){
    Object.assign(pose,rest,{
      time:now,lean:43*follow,bend:46*crouch,
      turn:-.75+1.75*step(launch,.73,1.9),look:.42*step(launch,.45,1.36)-.87*fire,
      flight:step(launch,1.22,2.18),fire
    });
    vehicle(painter,rx,ry-275,-lift*.56,1-.19*lift,ignition,now);
  }else{
    painter.engine(241,700,0,now);
  }
  painter.layer(bx,by,0,1,()=>{
    painter.layer(534,420,follow*.74,1,()=>{
      painter.layer(-534,-420,0,1,()=>{
        painter.robot(pose,()=>{
          if(seconds<buildTime){
            const depth=Math.sin(rotation*Math.PI);
            painter.layer(tank.x,tank.y-16*depth,0,1-.12*depth,()=>painter.tank(0,0));
            painter.layer(tip.x,tip.y+16*depth,0,1+.08*depth,()=>painter.nose(0,0));
          }
        });
      });
    });
  });
  for(const [lock,height] of [[2.91,521],[6.26,344]]){
    const flash=clamp(1-Math.abs(seconds-lock)/.24);
    if(flash>0)painter.bloom(240,height,112,'#63eaff',flash,.17);
  }
  dust(painter,241,698,ignition*(1-step(launch,.55,2.2)),step(launch,0,2.1));
  dust(painter,540,695,fire*(1-step(launch,1.65,3)),step(launch,1.1,3));
}

// Each panorama has its own world coordinates. Flight paths pass through the
// frame behind the text sections rather than binding a sprite to the viewport.
function flyby(ctx,painter,t,time,returning){
  const h=ctx.canvas.height,w=ctx.canvas.width;
  const size=Math.min(h/1150,w/1650);
  const point=(progress,wing)=>{
    const x=(progress*1.6-.3)*w;
    const curve=progress*Math.PI*1.35;
    const y=h*(.55+.19*Math.cos(curve)+wing*(.21-.075*Math.sin(tau*progress)));
    return [returning?w-x:x,y];
  };
  for(let wing=0;wing<2;wing++){
    const progress=t-wing*.095;
    const [x,y]=point(progress,wing);
    const [prevX,prevY]=point(progress-.012,wing);
    const heading=Math.atan2(x-prevX,prevY-y);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(let k=1;k<=34;k++){
      const a=point(progress-.006*k,wing),b=point(progress-.006*(k+1),wing);
      ctx.strokeStyle=wing?'#5adaff':'#ffa97b';
      ctx.lineWidth=(wing?9:13)*size*(1+k/18);
      ctx.globalAlpha=.32*(1-k/35);
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.stroke();
    }
    ctx.restore();
    if(!wing)vehicle(painter,x,y,heading,size,1,time);
    else painter.layer(x,y,heading*.81,size*.91,()=>{
      painter.layer(-534,-430,0,1,()=>painter.robot({...rest,flight:1,time,fire:1,turn:1,look:-.7},()=>{}));
    });
  }
}

function arrival(painter,t,time){
  const rocket=1-step(t,.03,.81);
  const pilot=1-step(t,.19,.945);
  const compression=step(t,.925,.96)*(1-step(t,.96,1));
  const power=1-step(t,.875,.985);
  painter.bloom(251,700,150,'#05091d',1-rocket,.1);
  painter.bloom(631,701,201,'#030821',1-pilot,.10);
  vehicle(painter,251-610*rocket*rocket,425-1100*rocket,.52*rocket,1-.32*rocket,
    1-step(t,.67,.83),time);
  painter.layer(95+654*pilot*pilot,-1080*pilot,-.43*pilot,1,()=>{
    painter.robot({...rest,flight:step(pilot,0,.44),fire:power,time,bend:60*compression,look:.22*pilot},()=>{});
  });
  dust(painter,251,692,step(t,.5,.72)*(1-step(t,.77,.97)),step(t,.5,.95));
  dust(painter,632,698,step(t,.66,.9)*(1-step(t,.91,1)),step(t,.7,1));
}

export function assembly(play,paused,resume){
  const get=id=>document.getElementById(id);
  const home=get('home'),pad=get('pad'),build=get('build'),button=get('launch');
  const canvas=get('builder');
  const painter=studio(canvas.getContext('2d'));
  const dock=get('dock');
  const ground=studio(dock.getContext('2d'));
  // Leave sky above each ridge so the jets cross the frame boundary.
  canvas.getContext('2d').translate(100,650);
  dock.getContext('2d').translate(0,600);
  const passes=[...document.querySelectorAll('.crossing canvas')].map(element=>{
    const ctx=element.getContext('2d');
    return {element,ctx,painter:studio(ctx)};
  });
  let seconds=0,elapsed=0,launch=0,requested=false,playing=false;
  let rotation=0,swapped=false,resetTime=0;
  let scrollFrame=0,lastDraw='',lastArrival=-1,returning=false;
  let landingFrame=0,destination=0,lastStep=0;
  let travel=1,limit=1;
  function controls(){
    const building=seconds<buildTime||resetTime>0;
    build.setAttribute('aria-disabled',String(building||requested||playing));
    build.querySelector('span').textContent=resetTime?'Resetting…':building?'Assembling…':'Swap & replay';
    button.setAttribute('aria-disabled',String(requested||playing));
    button.querySelector('span').textContent=requested||playing?'Launching…':'Launch';
  }
  function draw(){
    const key=seconds+'|'+launch+'|'+rotation;
    if(key===lastDraw)return;
    lastDraw=key;
    const ctx=canvas.getContext('2d');
    ctx.clearRect(-100,-650,canvas.width,canvas.height);
    assemblyView(painter,seconds,launch,elapsed,rotation);
  }
  function depart(){
    requested=false;
    playing=true;
    launch=0;
    play('launch');
    controls();
  }
  function start(){
    if(requested||playing||seconds<buildTime||resetTime)return;
    if(paused())resume();
    if(scrollY>0)window.scrollTo({top:0,behavior:'instant'});
    launch=0;
    resetTime=3.55;
    returning=false;
    controls();
    play('blip');
    draw();
  }
  function tick(dt){
    elapsed+=dt;
    if(resetTime>0){
      resetTime=Math.max(0,resetTime-dt*(requested?1.9:1));
      seconds=buildTime*clamp((resetTime-.9)/2.65);
      rotation=mix(Number(swapped),Number(!swapped),step(.9-resetTime,0,.9));
      if(resetTime===0){
        swapped=!swapped;
        controls();
      }
    }else if(seconds<buildTime){
      const before=seconds;
      seconds=Math.min(buildTime,seconds+dt*(requested?1.65:1));
      for(const lock of [2.91,6.26])if(before<lock&&seconds>=lock)play('lock');
      if(seconds===buildTime){
        if(requested)depart();
        controls();
      }
    }else if(playing){
      launch=Math.min(launchTime,launch+dt);
      if(launch>=launchTime){
        playing=false;
        controls();
        if(scrollY<home.offsetHeight*.22){
          returning=true;
          get('about').focus({preventScroll:true});
          get('about').scrollIntoView({behavior:'smooth'});
        }
      }
    }
    draw();
  }
  // Limit descent speed when an anchor jump covers the whole approach in
  // one frame. The feet compress on contact even on a fast scroll.
  function land(now){
    const dt=Math.min(.07,(now-lastStep)/1000);
    lastStep=now;
    landingFrame=0;
    const delta=destination-lastArrival;
    lastArrival=paused()||lastArrival<0||destination===0
      ? destination
      : lastArrival+Math.sign(delta)*Math.min(Math.abs(delta),dt*.68);
    dock.getContext('2d').clearRect(0,-600,dock.width,dock.height);
    arrival(ground,lastArrival,7*lastArrival);
    if(Math.abs(destination-lastArrival)>.0001)landingFrame=requestAnimationFrame(land);
  }
  function update(){
    scrollFrame=0;
    const distance=Math.max(0,scrollY);
    const still=paused();
    const progress=clamp(distance/travel);
    if(still||progress>=1){
      if(resetTime>0){
        resetTime=0;
        rotation=Number(swapped);
      }
      const changed=seconds<buildTime||playing||requested;
      seconds=buildTime;
      playing=requested=returning=false;
      launch=still?0:launchTime;
      if(changed)controls();
    }else if(!returning&&!playing){
      launch=seconds<buildTime||resetTime?0:launchTime*progress;
    }
    if(distance<home.offsetHeight)draw();
    for(const [index,pass] of passes.entries()){
      const box=pass.element.getBoundingClientRect();
      if(box.bottom<0||box.top>innerHeight)continue;
      const t=still?.51:clamp((innerHeight-box.top)/(innerHeight+box.height));
      const {ctx}=pass;
      ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
      flyby(ctx,pass.painter,t,t*7,index===1);
    }
    destination=still?1:clamp(1-(limit-distance)/Math.min(innerHeight*.81,750));
    if(!landingFrame&&destination!==lastArrival){
      lastStep=performance.now();
      landingFrame=requestAnimationFrame(land);
    }
  }
  function schedule(){
    if(!scrollFrame)scrollFrame=requestAnimationFrame(update);
  }
  function measure(){
    travel=Math.max(1,home.offsetHeight*.52);
    limit=document.documentElement.scrollHeight-innerHeight;
    for(const {element} of passes){
      const width=Math.min(1800,Math.round(element.clientWidth*1.5));
      const height=Math.round(width*element.clientHeight/element.clientWidth);
      if(element.width!==width||element.height!==height){
        element.width=width;
        element.height=height;
      }
    }
    schedule();
  }
  button.onclick=()=>{
    if(playing||requested)return;
    if(paused()){get('about').scrollIntoView({behavior:'instant'});return}
    if(seconds===buildTime&&!resetTime)depart();
    else {requested=true;controls()}
  };
  pad.onclick=build.onclick=start;
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure);
  new ResizeObserver(measure).observe(document.body);
  pad.classList.add('loaded');
  if(paused()||scrollY>1)seconds=buildTime;
  measure();
  draw();
  controls();
  return {tick,motion:update,start};
}
