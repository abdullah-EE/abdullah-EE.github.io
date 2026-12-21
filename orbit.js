// Fictional lunar scene. The shot and the flight own independent timers.
export function orbit(canvas, sound, onState) {
  const ctx = canvas.getContext('2d');
  const rocket = new Image();

  rocket.src = 'assets/rocket.webp';

  const robot=new Image();
  robot.src='assets/g1.webp';
  // Orthographic position of the light on the G1 wrist in each rendered pose.
  const tip=[[0.5987,0.5449],[0.5834,0.5392],[0.5683,0.533],[0.5533,0.5263],[0.5386,0.5191],[0.5241,0.5114],[0.5099,0.5033],[0.496,0.4947],[0.4825,0.4858],[0.4693,0.4764],[0.4565,0.4666],[0.4442,0.4565],[0.4324,0.4461],[0.421,0.4353],[0.4102,0.4242],[0.3999,0.4129],[0.3902,0.4013],[0.381,0.3894],[0.3725,0.3774],[0.3646,0.3652],[0.3574,0.3528],[0.3509,0.3403],[0.345,0.3278],[0.3398,0.3151],[0.3354,0.3024],[0.3316,0.2896],[0.3286,0.2769],[0.3263,0.2642],[0.3248,0.2515],[0.324,0.239],[0.324,0.2265],[0.3247,0.2142],[0.3261,0.202],[0.3283,0.19],[0.3313,0.1782],[0.3349,0.1666],[0.3393,0.1553],[0.3443,0.1443],[0.3501,0.1335],[0.3565,0.1231],[0.3636,0.113],[0.3714,0.1033],[0.3797,0.0939],[0.3887,0.0849],[0.3983,0.0763],[0.4084,0.0682],[0.419,0.0605],[0.4301,0.0532]];
  let aim=7, lastHit=-5;
  const shotDuration = .67;
  const flightDuration = 2.25;
  let seconds = 0, width, height, phone;
  let shot = null, launchAt = -.38, enemyAt = -1, nextShot = 1.95;
  let impact = null;
  const particles = [];
  const stars = Array.from({length:112},()=>[Math.random(),Math.random(),Math.random()]);
  let lastState = '';

  function size() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    phone = width <= 760;
    const ratio = Math.min(devicePixelRatio,1.25);
    canvas.width = Math.max(1,Math.round(width*ratio));
    canvas.height = Math.max(1,Math.round(height*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw(0);
  }
  function target() {
    const travel=Math.max(0,1-(seconds-enemyAt)/.67);
    return {
      x:width*(phone?.19:.527)+Math.sin(seconds*1.78)*width*(phone?.061:.041)+travel*width*.12,
      y:height*(phone?.27:.277)+Math.cos(seconds*3)*height*.108-travel**2*height*.28
    }
  }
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
    const span=Math.min(width*.093,61);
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
  const activeFlight = ()=>seconds-launchAt<flightDuration;
  function updateControls(){
    const firing=!!shot || !!impact && seconds-impact.start<.72;
    const flying=activeFlight();
    const key=String(firing)+String(flying);
    if(lastState!==key){lastState=key;onState({firing,flying})}
  }
  function shoot(){
    if(!robot.naturalWidth || shot || impact && seconds-impact.start<.72)return false;
    const point=target();
    shot={start:seconds,x:point.x/width,y:point.y/height};
    nextShot=seconds+4.5;
    sound('zap');updateControls();return true;
  }
  function launch(){
    if(activeFlight())return false;
    launchAt=seconds;sound('launch');updateControls();return true;
  }
  function burst(x,y){
    impact={x:x/width,y:y/height,start:seconds};
    for(let i=0;i<54;i++){
      const angle=Math.random()*Math.PI*2, speed=24+Math.random()*104;
      particles.push({x:x/width,y:y/height,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-18,
        age:0,life:.4+Math.random()*.78,hot:i%3===0});
    }
    sound('hit')
  }
  function renderRocket(elapsed){
    const progress=Math.min(1,elapsed/flightDuration);
    const flying=progress<1;
    const x=width*(phone?.934:.957)+(flying?-(progress**2)*width*.075:0);
    const tall=Math.min(height*.155,width*(phone?.16:.078));
    const wide=tall*.42;
    const y=height*.873-tall*.5-(flying?progress**2*height*1.63:0);
    const pad=width*(phone?.934:.957);
    const ground=height*.873;
    stroke(pad-tall*.23,ground,pad+tall*.26,ground,5,'#273155');
    for(let i=0;i<6;i++){
      const y=ground-i*tall*.107;
      stroke(pad+tall*.16,y,pad+tall*.16,y-tall*.107,3,'#767998');
      stroke(pad+tall*.23,y,pad+tall*.23,y-tall*.107,3,'#343555');
      stroke(pad+tall*.16,y,pad+tall*.23,y-tall*.107,1,'#ada1cc')
    }
    glow(pad+tall*.16,ground-.64*tall,6+Math.cos(seconds*6)*3,'#ff593d');
    if(flying){
      const flame=tall*(.3+Math.sin(seconds*43)*.05);
      glow(x,y+tall*.4,tall*.51,'#fe965399');
      const exhaust=ctx.createLinearGradient(x,y+tall*.38,x,y+tall*.5+flame);
      exhaust.addColorStop(0,'#ffffec');exhaust.addColorStop(.36,'#ffae70');exhaust.addColorStop(1,'transparent');
      ctx.fillStyle=exhaust;ctx.beginPath();ctx.moveTo(x-wide*.16,y+tall*.38);
      ctx.quadraticCurveTo(x-wide*.13,y+tall*.62,x,y+tall*.5+flame);
      ctx.quadraticCurveTo(x+wide*.12,y+tall*.62,x+wide*.16,y+tall*.38);ctx.fill();
      for(let i=0;i<28;i++){
        const age=i*.038, earlier=Math.max(0,(elapsed-age)/flightDuration);
        const smokeX=width*(phone?.934:.957)-earlier**2*width*.075+Math.sin(i*2.1+seconds)*age*15;
        const smokeY=height*.873-earlier**2*height*1.63+age*40;
        if(elapsed>age)glow(smokeX,smokeY,4+age*14,'rgba(231,207,225,'+(.28*(1-age))+')');
      }
    }
    if(rocket.complete&&rocket.naturalWidth){
      ctx.globalAlpha=flying?1:Math.min(1,(elapsed-flightDuration)*3);
      ctx.save();ctx.translate(x,y);ctx.rotate(flying?-.1*progress:0);ctx.translate(-x,-y);ctx.drawImage(rocket,x-wide/2,y-tall/2,wide,tall);ctx.restore();ctx.globalAlpha=1;
    }
  }
  function draw(dt){
    seconds+=dt;
    ctx.clearRect(0,0,width,height);
    for(const [u,v,seed] of stars){
      ctx.fillStyle='rgba(187,213,255,'+(.54+.42*Math.sin(seconds*2+seed*37))+')';
      ctx.fillRect((u*width+seconds*(8+seed*34)%width)%width,v*height,seed> .88?2.5:1,seed> .88?2.5:1);
    }
    if(seconds-launchAt>6.6)launch();
    renderRocket(seconds-launchAt);
    for(let i=0;i<3;i++){
      const f=(seconds*.41+i*.35)%1;
      const x=width*(.27+i*.33-f*.42),y=height*(f*.46-.06);
      ctx.globalAlpha=Math.sin(f*Math.PI);
      const tail=ctx.createLinearGradient(x,y,x+width*.09,y-height*.1);
      tail.addColorStop(0,'#cafaff');tail.addColorStop(1,'transparent');
      stroke(x,y,x+width*.09,y-height*.1,1.6,tail);
      glow(x,y,6,'#cbfaff');
    }
    ctx.globalAlpha=1;
    const appearance=target();
    const targetX=shot?shot.x*width:appearance.x,targetY=shot?shot.y*height:appearance.y;
    const h=Math.min(height*(phone?.94:.81),width*(phone?1.04:.65)),w=h*.75;
    const x=width*(phone?.607:.754)-w*.5,y=height*.89-h*.916;
    const shoulderX=x+w*.67,shoulderY=y+h*.31;
    const angle=Math.atan2(shoulderY-targetY,Math.max(5,shoulderX-targetX));
    const tracking=Math.max(10,Math.min(45,25+angle*21));
    const desired=seconds-lastHit<.81?3:tracking;
    aim+=Math.sign(desired-aim)*Math.min(Math.abs(desired-aim),dt*(shot?112:48));
    const pose=Math.round(aim);
    const origin={x:x+w*tip[pose][0],y:y+h*tip[pose][1]};
    const deck=y+h*.912;
    ctx.fillStyle='#0c1027';ctx.beginPath();
    ctx.ellipse(x+.57*w,deck,w*.365,h*.032,0,0,2*Math.PI);ctx.fill();
    stroke(x+w*.27,deck+h*.018,x+w*.87,deck+h*.018,1,'#707ba8');
    if(robot.naturalWidth){
      ctx.drawImage(robot,(pose%8)*480,(pose>>3)*640,480,640,x,y,w,h);
      glow(origin.x,origin.y,h*.032,shot?'#45ffff':'#46d5ff99');
    }
    // The incoming sweep converges on the robot before the countershot.
    const lock=nextShot-seconds;
    if(!shot&&lock<1.4&&lock>0){
      const cy=shoulderY+lock*h*.145;
      ctx.setLineDash([6,6]);
      stroke(targetX,targetY,shoulderX,cy,1,'#ff926bb0');
      ctx.setLineDash([]);glow(shoulderX,cy,11,'#ff6f38')
    }
    if(!impact||seconds-impact.start>.72)drawDrone(shot?shot.x*width:appearance.x,shot?shot.y*height:appearance.y);
    if(!shot && seconds>=nextShot)shoot();
    if(shot){
      const elapsed=seconds-shot.start;
      const progress=Math.max(0,Math.min((elapsed-.29)/(shotDuration-.29),1));
      const x=origin.x+(shot.x*width-origin.x)*progress, y=origin.y+(shot.y*height-origin.y)*progress;
      glow(origin.x,origin.y,24,'#71fbffcf');
      ctx.lineCap='round';
      stroke(origin.x,origin.y,x,y,8,'#56b5ff57');
      stroke(origin.x,origin.y,x,y,2,'#e1ffff');
      glow(x,y,18,'#72f8ffb8');
      if(progress===1){lastHit=seconds;burst(x,y);enemyAt=seconds+.16;shot=null}
    }
    if(impact){
      const age=seconds-impact.start;
      if(age<.42){
        ctx.globalAlpha=1-age/.42;
        glow(impact.x*width,impact.y*height,28+age*82,'#ff922cb8');
        glow(impact.x*width,impact.y*height,11+age*27,'#fff3c5');
        ctx.globalAlpha=1;
      }
    }
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];
      p.age+=dt;
      if(p.age>=p.life){particles.splice(i,1);continue}
      p.x+=p.vx*dt/width;p.y+=p.vy*dt/height;p.vy+=77*dt;
      ctx.globalAlpha=1-p.age/p.life;
      stroke(p.x*width,p.y*height,p.x*width-p.vx*.04,p.y*height-p.vy*.04,p.hot?3:1.25,p.hot?'#ff9849':'#ffeab2');
    }
    ctx.globalAlpha=1;updateControls();
  }

  const observer=new ResizeObserver(size);
  observer.observe(canvas);
  robot.onload=rocket.onload=()=>draw(0);
  size();
  return {draw,shoot,launch};
}
