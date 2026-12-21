// Fictional lunar scene. The shot and the flight own independent timers.
export function orbit(canvas, sound, onHit, onState) {
  const ctx = canvas.getContext('2d');
  const mech = new Image();
  const rocket = new Image();
  mech.src = 'assets/mech.webp';
  rocket.src = 'assets/rocket.webp';

  const shotDuration = .56;
  const flightDuration = 2.25;
  let seconds = 0, width, height, phone;
  let shot = null, launchAt = -.38, enemyAt = -1, nextShot = 1.35;
  let impact = null, hits = 0;
  const particles = [];
  const stars = Array.from({length:104},()=>[Math.random(),Math.random(),Math.random()]);
  let lastState = '';

  function size() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    phone = width <= 760;
    const ratio = Math.min(devicePixelRatio,1.65);
    canvas.width = Math.max(1,Math.round(width*ratio));
    canvas.height = Math.max(1,Math.round(height*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw(0);
  }
  function robotPose() {
    const tall = Math.min(height*.62,width*(phone?.68:.43));
    const wide = tall*2/3;
    const kick = shot ? Math.max(0,1-(seconds-shot.start)*4) : 0;
    const left = width*(phone?.61:.766)-wide/2+kick*8;
    const top = height*(phone?.505:.513)-tall/2+Math.sin(seconds*2.1)*7;
    return {left,top,wide,tall};
  }
  function target() {
    const travel = Math.max(0,1-(seconds-enemyAt)/.77);
    return {
      x:width*(phone?.2:.535)+Math.sin(seconds*2)*12+travel*width*.12,
      y:height*(phone?.24:.235)+Math.cos(seconds*3)*9-travel**2*height*.29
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
    const span=phone?23:37;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(seconds*2.8)*.16);
    const metal=ctx.createLinearGradient(0,-span*.4,0,span*.45);
    metal.addColorStop(0,'#dce5f1');metal.addColorStop(.32,'#66778f');metal.addColorStop(1,'#151b30');
    ctx.fillStyle=metal;ctx.beginPath();
    [[-1,.15],[-.88,-.19],[-.28,-.1],[-.19,-.31],[.34,-.31],[.57,-.13],[1,.04],[.83,.29],[-.67,.29]].forEach(([px,py],i)=>{
      if(i===0)ctx.moveTo(px*span,py*span);else ctx.lineTo(px*span,py*span)
    });
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#ff9863';ctx.fillRect(-span*.23,-1,span*.46,3);
    glow(0,1,span*.42,'#ff603ba0');
    ctx.restore();
  }
  const activeFlight = ()=>seconds-launchAt<flightDuration;
  function updateControls(){
    const firing=!!shot || !!impact && seconds-impact.start<.72;
    const flying=activeFlight();
    const key=String(firing)+String(flying);
    if(lastState!==key){lastState=key;onState({firing,flying})}
  }
  function shoot(){
    if(shot || impact && seconds-impact.start<.72)return false;
    const point=target();
    shot={start:seconds,x:point.x/width,y:point.y/height};
    nextShot=seconds+3.3;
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
    sound('hit');onHit(++hits)
  }
  function renderRocket(elapsed){
    const progress=Math.min(1,elapsed/flightDuration);
    const flying=progress<1;
    const x=width*(phone?.885:.905)+(flying?progress**2*width*.065:0);
    const tall=Math.min(height*.27,width*(phone?.27:.135));
    const wide=tall*.42;
    const y=height*.91-tall*.5-(flying?progress**2*height*1.63:0);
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
        const smokeX=width*(phone?.885:.905)+earlier**2*width*.065+Math.sin(i*2.1+seconds)*age*15;
        const smokeY=height*.99-earlier**2*height*1.63+age*40;
        if(elapsed>age)glow(smokeX,smokeY,4+age*14,'rgba(231,207,225,'+(.28*(1-age))+')');
      }
    }
    if(rocket.complete&&rocket.naturalWidth){
      ctx.globalAlpha=flying?1:Math.min(1,(elapsed-flightDuration)*3);
      ctx.drawImage(rocket,x-wide/2,y-tall/2,wide,tall);ctx.globalAlpha=1;
    }
  }
  function draw(dt){
    seconds+=dt;
    ctx.clearRect(0,0,width,height);
    for(const [u,v,seed] of stars){
      ctx.fillStyle='rgba(187,213,255,'+(.28+.22*Math.sin(seconds*2+seed*37))+')';
      ctx.fillRect((u*width+seconds*(2+seed)%width)%width,v*height,seed> .88?2:1,seed> .88?2:1);
    }
    if(seconds-launchAt>6.6)launch();
    renderRocket(seconds-launchAt);
    const robot=robotPose();
    const origin={x:robot.left+robot.wide*.043,y:robot.top+robot.tall*.045};
    glow(robot.left+robot.wide*.51,robot.top+robot.tall*.94,robot.wide*.62,'#59a2fb22');
    if(mech.complete&&mech.naturalWidth)ctx.drawImage(mech,robot.left,robot.top,robot.wide,robot.tall);
    const appearance=target();
    if(!impact||seconds-impact.start>.72)drawDrone(shot?shot.x*width:appearance.x,shot?shot.y*height:appearance.y);
    if(!shot && seconds>=nextShot)shoot();
    if(shot){
      const elapsed=seconds-shot.start;
      const progress=Math.min(elapsed/shotDuration,1);
      const x=origin.x+(shot.x*width-origin.x)*progress, y=origin.y+(shot.y*height-origin.y)*progress;
      glow(origin.x,origin.y,24,'#71fbffcf');
      ctx.lineCap='round';
      stroke(origin.x,origin.y,x,y,8,'#56b5ff57');
      stroke(origin.x,origin.y,x,y,2,'#e1ffff');
      glow(x,y,18,'#72f8ffb8');
      if(progress===1){burst(x,y);enemyAt=seconds+.72;shot=null}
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
  mech.onload=rocket.onload=()=>draw(0);
  size();
  return {draw,shoot,launch};
}
