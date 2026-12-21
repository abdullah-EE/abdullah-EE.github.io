// Fictional lunar scene. The shot and the flight own independent timers.
export function orbit(canvas, sound, onState) {
  const ctx = canvas.getContext('2d');
  const rocket = new Image();

  rocket.src = 'assets/rocket.webp';

  const robot=new Image();
  robot.src='assets/stride.webp';
  // Orthographic position of the light on the G1 wrist in each rendered pose.
  const tip=[[0.4693,0.4764],[0.4565,0.4666],[0.4442,0.4565],[0.4324,0.4461],[0.421,0.4353],[0.4102,0.4242],[0.3999,0.4129],[0.3902,0.4013],[0.381,0.3894],[0.3725,0.3774],[0.3646,0.3652],[0.3574,0.3528],[0.3509,0.3403],[0.345,0.3278],[0.3398,0.3151],[0.3354,0.3024],[0.3316,0.2896],[0.3286,0.2769],[0.3263,0.2642],[0.3248,0.2515],[0.324,0.239],[0.324,0.2265],[0.3247,0.2142],[0.3261,0.202],[0.3283,0.19],[0.3313,0.1782],[0.3349,0.1666],[0.3393,0.1553],[0.3443,0.1443],[0.3501,0.1335],[0.3479,0.3536],[0.3452,0.3669],[0.3428,0.38],[0.3406,0.3931],[0.3386,0.406],[0.3368,0.4188],[0.3351,0.4316],[0.3336,0.4441],[0.3322,0.4565],[0.331,0.4688],[0.3298,0.4809],[0.3288,0.4928],[0.3278,0.5045],[0.3269,0.516],[0.326,0.5273],[0.3252,0.5384],[0.3244,0.5493],[0.3237,0.5599],[0.323,0.5704],[0.3223,0.5806],[0.3217,0.5906],[0.3212,0.6004],[0.3206,0.6099],[0.3202,0.6193],[0.3197,0.6284],[0.3194,0.6373],[0.3191,0.646],[0.3189,0.6544],[0.3188,0.6627],[0.3188,0.6708]];
  function glow(x,y,r,color) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function stroke(x,y,endX,endY,width,color) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    ctx.moveTo(x,y);ctx.lineTo(endX,endY);ctx.stroke();
  }
  function drawDrone(x,y){
    const span=Math.min(width*.093,width*.061+11,61);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(seconds*2.8)*.16);
    ctx.scale(span/60,span/60);
    const metal=ctx.createLinearGradient(0,-13,0,11);
    metal.addColorStop(0,'#fcffff');metal.addColorStop(.36,'#8596b0');metal.addColorStop(.7,'#29364a');metal.addColorStop(1,'#0a1527');
    for(const side of [-1,1]){
      for(const z of [-1,1]){
        const a=side*(z===1?45:29),b=z*10-7;
        stroke(0,0,a,b,6,'#202338');stroke(0,-2,a,b-2,2,'#a1aace');
        ctx.fillStyle=metal;ctx.fillRect(a-5,b-9,10,12);
        ctx.beginPath();ctx.ellipse(a,b-10,21,4,0,0,Math.PI*2);
        ctx.fillStyle='#bceaff47';ctx.fill();
        const phase=seconds*44*side+z;
        const dx=Math.cos(phase)*21,dy=Math.sin(phase)*4;
        stroke(a-dx,b-10-dy,a+dx,b-10+dy,2,'#f1fcffbc');
        glow(a,b,10,'#ff563f');stroke(a-3,b,a+3,b,2,'#ffded6')
      }
    }
    ctx.beginPath();ctx.roundRect(-20,-11,40,22,9);ctx.fillStyle=metal;ctx.fill();
    ctx.fillStyle='#0a1322';ctx.beginPath();ctx.roundRect(-12,-5,24,14,6);ctx.fill();
    glow(0,2,16,'#ff542f');stroke(-4,2,4,2,4,'#ffce83');
    ctx.restore()
  }
  // One wave owns the primary attacker. The flanker and its interceptor
  // share a second clock so a manual shot cannot restart a flight.
  const clamp=t=>Math.min(1,Math.max(0,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const sparks=[],impacts=[];
  let wave=0,assisted=false,shot=null,assist=null,cooldown=0,readyAt=0;
  let aim=12,lastState='',seconds=0,width,height,phone,offset;
  function size(){
    width=canvas.parentElement.clientWidth;
    height=canvas.parentElement.clientHeight;
    phone=width<=760;
    offset=phone?0:width*.4;
    const ratio=Math.min(devicePixelRatio,phone?1.5:1,1320/(width-offset));
    canvas.width=Math.max(1,Math.round((width-offset)*ratio));
    canvas.height=Math.max(1,Math.round(height*ratio));
    ctx.setTransform(ratio,0,0,ratio,-offset*ratio,0);
    draw(0);
  }
  function updateControls(){
    const firing=!!shot||seconds<cooldown||seconds<wave-.30;
    const flying=!!assist||seconds<readyAt;
    const key=+firing+2*flying;
    if(key!==lastState){lastState=key;onState({firing,flying})}
  }
  function shoot(){
    if(shot||seconds<cooldown||seconds<wave-.30||!robot.naturalWidth)return false;
    const phase=seconds-wave;
    const afterDodge=phase>=.84&&phase<2.28;
    shot={start:afterDodge?wave+2.28:seconds,afterDodge,sounded:false};
    updateControls();
    return true;
  }
  function launch(){
    if(assist||seconds<readyAt||!rocket.naturalWidth)return false;
    assist={start:seconds,ignited:false};
    updateControls();
    return true;
  }
  function burst(x,y,color){
    impacts.push({x,y,color,start:seconds});
    for(let i=0;i<32;i++){
      const a=Math.random()*Math.PI*2,speed=32+Math.random()*112;
      sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-20,
        age:0,life:.36+Math.random()*.68,hot:i%3===0});
    }
    sound('hit');
  }
  function effects(dt){
    for(let i=impacts.length-1;i>=0;i--){
      const p=impacts[i],f=(seconds-p.start)/.49;
      if(f>=1){impacts.splice(i,1);continue}
      ctx.globalAlpha=1-f;
      glow(p.x,p.y,34+f*84,p.color);
      glow(p.x,p.y,20+f*21,'#fffbe7');
      ctx.beginPath();ctx.arc(p.x,p.y,5+f*66,0,Math.PI*2);
      ctx.strokeStyle='#ffd69b';ctx.lineWidth=1.5;ctx.stroke();
    }
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i];p.age+=dt;
      if(p.age>=p.life){sparks.splice(i,1);continue}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=105*dt;
      ctx.globalAlpha=1-p.age/p.life;
      stroke(p.x,p.y,p.x-p.vx*.045,p.y-p.vy*.045,p.hot?2.5:1,p.hot?'#ff9a53':'#fff3cd');
    }
    ctx.globalAlpha=1;
  }
  function cover(suitX,suitY){
    const pad=width*(phone?.924:.95),floor=height*.875;
    const len=Math.min(height*.156,width*(phone?.145:.076));
    stroke(pad-len*.25,floor,pad+len*.28,floor,4,'#263258');
    stroke(pad+len*.21,floor,pad+len*.21,floor-len*.68,4,'#7983a3');
    glow(pad+len*.21,floor-len*.68,7,'#ff6541');
    const age=assist?seconds-assist.start:-1;
    const flight=clamp((age-.43)/1.13);
    const tx=width*((phone?.868:.887)+.225*(1-ease(age/.79))-.035*Math.sin(age*2));
    const ty=height*(.40-.18*ease(age/1.54)+.031*Math.sin(age*4));
    if(assist){
      ctx.save();ctx.translate(tx,ty);ctx.scale(.75,.75);drawDrone(0,0);ctx.restore();
      if(age>.47){
        ctx.setLineDash([3,5]);
        stroke(tx,ty,suitX,suitY,1.2,'#ff674aab');
        ctx.setLineDash([]);
        glow(suitX,suitY,10,'#ff6535');
      }
      if(age>=.43&&!assist.ignited){sound('launch');assist.ignited=true}
    }
    // Launch vertically, then bank toward the second drone. The nose
    // and the end of the trail use the same path as the impact.
    const start=floor-len*.94;
    function path(t){
      const u=t*t*(1.64-.64*t);
      return [pad+(tx-pad)*u*u+width*.012*Math.sin(Math.PI*u)**2,mix(start,ty,u)];
    }
    const [x,y]=path(flight),[nx,ny]=path(flight+.001);
    if(flight>0){
      const trail=ctx.createLinearGradient(x,y,x,floor);
      trail.addColorStop(0,'#ffe4a0');trail.addColorStop(.6,'#ffc27966');trail.addColorStop(1,'transparent');
      ctx.strokeStyle=trail;ctx.lineWidth=phone?2:3;ctx.beginPath();
      for(let j=0;j<=20;j++)ctx.lineTo(...path(flight*j/20));
      ctx.stroke();
    }
    if(rocket.naturalWidth){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(nx-x,y-ny));
      ctx.globalAlpha=assist?1:clamp(1+(seconds-readyAt)*2.4);
      if(flight>0){
        glow(0,len*.95,len*.49,'#ff9f49');
        stroke(0,len*.84,0,len*(1.15+.05*Math.sin(seconds*56)),len*.08,'#fff8cd');
      }
      ctx.drawImage(rocket,-len*.21,-len*.04,len*.42,len);ctx.restore();
    }
    if(flight===1){
      burst(tx,ty,'#ff9637');assist=null;readyAt=seconds+.84;
    }
  }
  function draw(dt){
    ctx.clearRect(offset,0,width-offset,height);
    if(!robot.naturalWidth)return;
    seconds+=dt;
    const t=seconds-wave;
    const h=Math.min(height*(phone?.94:.81),width*(phone?1.04:.65)),w=h*.75;
    const x=width*(phone?.607:.754)-w*.5,y=height*.89-h*.916;
    const shoulder=x+w*.67;
    const beam=y+h*.184;
    const approach=ease((t+.7)/.87);
    const px=width*((phone?.186:.525)+Math.sin(seconds*2)*.034);
    const py=mix(-height*.1,beam+(.11+.065*Math.sin(seconds*3))*h,approach);
    const alive=seconds>=cooldown;
    const avoid=alive&&(!shot||shot.afterDodge);
    if(avoid&&t>=.86&&t<2.28&&!assisted){assisted=!!assist||launch()}
    if(avoid&&t>=2.38&&!shot)shoot();
    const bend=avoid?ease((t-.81)/.59)-ease((t-1.68)/.60):0;
    const angle=Math.atan2(y+h*.31-py,Math.max(5,shoulder-px));
    const track=Math.min(29,Math.max(0,16+angle*22));
    const target=!alive?5:avoid&&t>.50&&t<2.28?12:track;
    aim+=Math.sign(target-aim)*Math.min(Math.abs(target-aim),dt*(shot?95:56));
    const step=Math.round(30*bend),pose=step?29+step:Math.round(aim);
    const ox=x+w*tip[pose][0],oy=y+h*tip[pose][1];
    const deck=y+h*.911;
    ctx.fillStyle='#0b1027';ctx.beginPath();
    ctx.ellipse(x+.5*w,deck,w*.433,h*.037,0,0,Math.PI*2);ctx.fill();
    stroke(x+w*.21,deck+h*.023,x+w*.82,deck+h*.023,1,'#627299');
    ctx.drawImage(robot,(pose%10)*288,Math.floor(pose/10)*480,288,480,x+w/6,y,w*.8,h);
    glow(ox,oy,h*.026,shot?'#51ffff':'#41dfff85');
    if(alive)drawDrone(px,py);
    if(avoid&&t>.2&&t<1.76){
      const f=clamp((t-1.19)/.52);
      const end=width*1.08;
      const fireTime=wave+1.19;
      const sourceX=width*((phone?.186:.525)+Math.sin(fireTime*2)*.034);
      const sourceY=beam+(.11+.065*Math.sin(fireTime*3))*h;
      const slope=(beam-sourceY)/(shoulder-sourceX);
      if(!f){
        ctx.setLineDash([5,6]);stroke(px,py,shoulder,beam,1,'#ff9278b0');ctx.setLineDash([]);
        glow(shoulder,beam,9,'#ff6939');
      }else{
        const head=mix(sourceX,end,f),tail=mix(sourceX,end,clamp(f-.28));
        const at=x=>sourceY+slope*(x-sourceX);
        stroke(tail,at(tail),head,at(head),7,'#ff582878');
        stroke(tail,at(tail),head,at(head),2,'#ffe8b5');
        glow(head,at(head),16,'#ff6f29');
      }
    }
    cover(shoulder-w*.18*bend,y+h*(.30+.18*bend));
    if(shot&&seconds>=shot.start){
      const f=clamp((seconds-shot.start-.26)/.34);
      if(!shot.sounded){shot.sounded=true;sound('zap')}
      const sx=mix(ox,px,f),sy=mix(oy,py,f);
      glow(ox,oy,23,'#6ffaff');
      stroke(ox,oy,sx,sy,8,'#56b5ff57');stroke(ox,oy,sx,sy,2,'#e1ffff');
      glow(sx,sy,18,'#72f8ffb8');
      if(f===1){
        burst(px,py,'#ff8c39');shot=null;cooldown=seconds+.68;
        wave=cooldown+.7;assisted=false;
      }
    }
    effects(dt);updateControls();
  }
  new ResizeObserver(size).observe(canvas.parentElement);
  robot.onload=rocket.onload=()=>draw(0);
  size();updateControls();
  return {draw,shoot,launch};
}
