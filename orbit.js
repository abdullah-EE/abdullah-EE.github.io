// Fictional lunar scene. The shot and the flight own independent timers.
export function orbit(canvas, sound, onHit, onState) {
  const ctx = canvas.getContext('2d');
  const rocket = new Image();

  rocket.src = 'assets/rocket.webp';

  const shotDuration = .56;
  const flightDuration = 2.25;
  let seconds = 0, width, height, phone;
  let shot = null, launchAt = -.38, enemyAt = -1, nextShot = 1.95;
  let impact = null, hits = 0;
  const particles = [];
  const stars = Array.from({length:230},()=>[Math.random(),Math.random(),Math.random()]);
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
  function target() {
    const travel=Math.max(0,1-(seconds-enemyAt)/.67);
    return {
      x:width*(phone?.23:.535)+Math.sin(seconds*1.78)*width*(phone?.088:.052)+travel*width*.12,
      y:height*(phone?.26:.245)+Math.cos(seconds*3)*height*.054-travel**2*height*.28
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
    if(shot || impact && seconds-impact.start<.72)return false;
    const point=target();
    shot={start:seconds,x:point.x/width,y:point.y/height};
    nextShot=seconds+4.9;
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
    // A separate laser emplacement keeps the science replay untouched.
    const origin={x:width*(phone?.13:.48),y:height*.82};
    const {x:ox,y:oy}=origin;
    const scale=phone?.67:1;
    stroke(ox-22*scale,oy+17*scale,ox+22*scale,oy+17*scale,8,'#27304c');
    stroke(ox,oy+15*scale,ox,oy,17*scale,'#566886');
    glow(ox,oy,14,'#70eeff');
    ctx.fillStyle='#c7ffff';ctx.beginPath();ctx.arc(ox,oy,4,0,Math.PI*2);ctx.fill();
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
      if(progress===1){burst(x,y);enemyAt=seconds+.16;shot=null}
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
  rocket.onload=()=>draw(0);
  size();
  return {draw,shoot,launch};
}
