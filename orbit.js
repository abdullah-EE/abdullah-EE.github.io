import {studio,clamp,ease,mix,ready} from './machines.js?v=16';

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
  const carryHeight=endY-53;
  const bottom=mix(640,carryHeight,lift)+53*seat;
  const horizontal=mix(x,241,swing);
  const gripY=bottom-graspHeight;
  const hold=step(elapsed,.03,.67)*(1-step(elapsed,2.97,3.33));
  const reach=step(elapsed,0,.66)*(1-step(elapsed,2.99,3.34));
  const offset=horizontal-534;
  return {
    x:horizontal,y:bottom,
    pose:{...rest,time,hold,gripX:horizontal,gripY,
      lean:offset*.367*reach,
      bend:reach*(80*(1-lift)+Math.max(0,gripY-355)*.16),
      turn:Math.tanh(offset/148),
      look:reach*Math.tanh(offset/160)*(.27-.54*lift+.27*seat)}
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
  if(seconds>3.04&&seconds<3.72)pose.turn=2*step(seconds,3.04,3.72)-1;
  const ignition=step(launch,0,.43);
  const lift=clamp((launch-.44)/2.35);
  const follow=clamp((launch-1.1)/2.36);
  const crouch=step(launch,.44,1.03)*(1-step(launch,1.03,1.63));
  const fire=step(launch,.98,1.46);
  const rx=241-575*lift**3;
  const ry=700-1630*lift**2;
  const bx=-315*follow**3;
  const by=-1660*follow**2;
  painter.rack();
  painter.foundation(241);
  painter.bloom(240,700,156,'#070720',.97*(1-step(lift,0,.38)),.1);
  painter.bloom(529,700,212,'#04071a',.95*(1-step(follow,0,.33)),.09);
  for(const foot of [438,630])painter.bloom(foot,700,83,'#050718',1-step(follow,0,.28),.12);
  if(seconds>=buildTime){
    Object.assign(pose,rest,{
      time:now,lean:43*follow+3*Math.sin(now*1.5),bend:54*crouch+1.6*Math.cos(now*2),
      turn:-.75,look:.42*step(launch,.45,1.36)+.1*fire,
      flight:step(launch,1.16,2.05),hover:.78,fire
    });
    vehicle(painter,rx,ry-275,-lift*.56,1-.19*lift,ignition,now);
  }else{
    painter.engine(241,700,0,now);
  }
  painter.layer(bx,by,0,1,()=>{
    painter.layer(534,420,-follow*.57,1,()=>{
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

// Scroll selects a destination, never a pose. Position and pitch each have
// their own inertia. Exact critical damping remains stable on slow frames.
function spring(body,key,goal,rate,dt){
  const v=key+'Rate';
  const delta=body[key]-goal;
  const impulse=(body[v]+rate*delta)*dt;
  const damping=Math.exp(-rate*dt);
  body[key]=goal+(delta+impulse)*damping;
  body[v]=(body[v]-rate*impulse)*damping;
}
function flyby(pass,now,still){
  const {ctx,painter,returning}=pass;
  const {width:w,height:h}=ctx.canvas;
  const dt=pass.last?clamp((now-pass.last)/1000):0;
  pass.last=now;
  const dir=returning?-1:1;
  const time=still?0:now/1000;
  if(still){
    pass.position=.5;pass.bank=0;pass.positionRate=pass.bankRate=0;
  }else{
    spring(pass,'position',pass.target,10,Math.min(dt,.12));
    const velocity=pass.positionRate;
    const cruising=Math.tanh(velocity*3.5);
    // Angle the jets against momentum on deceleration, then trim upright.
    const brake=clamp(1-Math.abs(pass.target-pass.position)*40);
    spring(pass,'bank',cruising*(1-1.65*brake),12,Math.min(dt,.12));
  }
  const t=pass.position,bank=pass.bank;
  const cruise=Math.abs(bank),hover=1-cruise;
  const size=Math.min(h/1020,w/1600);
  const spacing=Math.max(280*size,w*.092);
  const centre=w*(.5+dir*(t-.5)*1.09);
  const y=h*(.5+.085*Math.cos(t*Math.PI*1.6));
  const bob=Math.sin(time*2.4);
  const angle=dir*bank*(1.32+.16*Math.sin(t*tau));
  const x1=centre+dir*spacing;
  const x2=centre-dir*spacing+hover*size*9*Math.sin(time*1.72);
  const y1=y+size*(-51-50*cruise+hover*9*bob);
  const y2=y+size*(70+67*cruise+hover*(17*Math.sin(time*2.4-1)+4*Math.sin(time*4.8)));
  const jet=.52+.66*cruise+hover*(.07*bob+.045*Math.cos(time*4.8));
  ctx.clearRect(0,0,w,h);
  // Emit short-lived vapour at the actual nozzles. Old particles continue
  // drifting on their original heading when the vehicle brakes or reverses.
  const exhaust=(x,y,a,offset,colour)=>{
    const dx=-Math.sin(a),dy=Math.cos(a);
    if(!still&&now-pass.emission>25){
      pass.wake.push({x:x+dx*size*offset,y:y+dy*size*offset,dx,dy,born:now,colour,power:jet});
    }
  };
  exhaust(x1,y1,angle,275,'#ffb269');
  exhaust(x2,y2,angle*.94,110,'#8ddcff');
  if(now-pass.emission>25)pass.emission=now;
  pass.wake=pass.wake.filter(p=>now-p.born<520&&!still);
  for(const p of pass.wake){
    const age=(now-p.born)/520;
    const travel=age*size*375*p.power;
    painter.bloom(p.x+p.dx*travel,p.y+p.dy*travel,size*(30+age*63),p.colour,.19*(1-age)**2);
  }
  vehicle(painter,x1,y1,angle+.023*bob*hover,size,jet,time);
  painter.layer(x2,y2,angle*.85+.035*bob*hover,size*.97,()=>{
    painter.layer(-534,-423,0,1,()=>painter.robot({
      ...rest,flight:1,hover,time,fire:jet*1.18,turn:dir,
      look:-dir*(.07+.25*cruise+.06*Math.cos(time*2.4)),vector:angle*.12
    },()=>{}));
  });
}


function arrival(painter,t,time){
  const rocket=1-step(t,.03,.81);
  const pilot=1-step(t,.19,.945);
  const compression=step(t,.925,.96)*(1-step(t,.96,1));
  const power=1-step(t,.875,.985);
  painter.foundation(251);
  painter.bloom(251,700,150,'#05091d',1-rocket,.1);
  painter.bloom(631,701,201,'#030821',1-pilot,.10);
  vehicle(painter,251-610*rocket*rocket,425-1100*rocket,.52*rocket,1-.32*rocket,
    1-step(t,.67,.83),time);
  painter.layer(95+654*pilot*pilot,-1080*pilot,-.43*pilot,1,()=>{
    painter.robot({...rest,flight:step(pilot,0,.44),hover:.91,fire:power,time,bend:60*compression,look:.22*pilot},()=>{});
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
  const passes=[...document.querySelectorAll('.crossing canvas')].map((element,index)=>{
    const ctx=element.getContext('2d');
    return {element,ctx,painter:studio(ctx),returning:index===1,
      active:false,position:.5,positionRate:0,bank:0,bankRate:0,wake:[],emission:0};
  });
  let seconds=0,elapsed=0,launch=0,requested=false,playing=false;
  let rotation=0,swapped=false,resetTime=0;
  let scrollFrame=0,lastDraw='',lastArrival=-1,returning=false;
  let landingFrame=0,destination=0,lastStep=0;
  let limit=1,loaded=false,airFrame=0;
  function airborne(now){
    airFrame=0;
    if(!loaded||document.hidden)return;
    let visible=false;
    for(const pass of passes){
      if(!pass.active)continue;
      visible=true;
      const holding=Math.abs(pass.positionRate)<.015&&Math.abs(pass.bank)<.02;
      if(!pass.last||now-pass.last>(holding?30:14)||paused())flyby(pass,now,paused());
    }
    if(visible&&!paused())airFrame=requestAnimationFrame(airborne);
  }
  function controls(){
    const building=seconds<buildTime||resetTime>0;
    build.setAttribute('aria-disabled',String(building||requested||playing));
    build.querySelector('span').textContent=resetTime?'Resetting…':building?'Assembling…':'Swap & replay';
    button.setAttribute('aria-disabled',String(requested||playing));
    button.querySelector('span').textContent=requested||playing?'Launching…':'Launch';
  }
  function draw(){
    if(!loaded)return;
    const idle=seconds===buildTime&&launch===0&&!paused();
    const key=seconds+'|'+launch+'|'+rotation+(idle?'|'+Math.floor(elapsed*18):'');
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
    if(!loaded)return;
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
        if(!returning&&scrollY<home.offsetHeight*.22){
          returning=true;
          get('about').focus({preventScroll:true});
          get('about').scrollIntoView({behavior:'smooth'});
        }else if(scrollY<home.offsetHeight*.025){
          returning=false;
          launch=0;
        }
      }
    }
    draw();
  }
  // Descent is time-based even when one scroll event crosses the entire approach.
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
    if(!loaded)return;
    const progress=clamp(distance/home.offsetHeight);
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
    }else if(!playing&&progress<.025){
      returning=false;
      launch=0;
    }else if(!playing&&progress>.14&&!returning&&launch===0){
      returning=true;
      if(seconds===buildTime&&!resetTime)depart();
      else {requested=true;controls()}
    }
    if(distance<home.offsetHeight)draw();
    for(const pass of passes){
      const box=pass.element.getBoundingClientRect();
      const active=box.bottom>0&&box.top<innerHeight;
      pass.target=clamp((innerHeight-box.top)/(innerHeight+box.height));
      if(active&&!pass.active){
        pass.position=pass.target;
        pass.bank=pass.bankRate=pass.positionRate=pass.last=0;
        pass.wake.length=0;
      }
      pass.active=active;
    }
    if(!airFrame&&passes.some(p=>p.active))airFrame=requestAnimationFrame(airborne);
    // Complete final descent once the landing area comes into view.
    const remaining=limit-distance;
    if(still||remaining<Math.min(210,innerHeight*.23))destination=1;
    else if(remaining>Math.min(400,innerHeight*.55))destination=0;
    if(!landingFrame&&destination!==lastArrival){
      lastStep=performance.now();
      landingFrame=requestAnimationFrame(land);
    }
  }
  function schedule(){
    if(!scrollFrame)scrollFrame=requestAnimationFrame(update);
  }
  function measure(){
    limit=document.documentElement.scrollHeight-innerHeight;
    for(const {element} of passes){
      const width=Math.min(1600,Math.round(element.clientWidth*Math.min(1.7,window.devicePixelRatio||1)));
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
    returning=false;
    if(seconds===buildTime&&!resetTime)depart();
    else {requested=true;controls()}
  };
  pad.onclick=build.onclick=start;
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure);
  new ResizeObserver(measure).observe(document.body);
  document.addEventListener('visibilitychange',schedule);
  ready.then(()=>{
    loaded=true;
    seconds=paused()||scrollY>1?buildTime:0;
    pad.classList.add('loaded');
    controls();
    update();
    draw();
  },()=>{
    pad.hidden=button.hidden=build.hidden=true;
  });
  if(paused()||scrollY>1)seconds=buildTime;
  measure();
  draw();
  controls();
  return {tick,motion:update,start};
}
