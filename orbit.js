// Pixel stage. Coordinates are in physical sprite pixels, including joints and muzzles.
export function orbit(canvas, sound, onHit) {
  const c = canvas.getContext('2d');
  const ink='#0b0928', dark='#252048', steel='#555285', shade='#8983ba', light='#cccaf5',
        white='#fff9f2', hot='#ff5149', red='#a81e51', gold='#ffae39', lemon='#fffca2',
        blue='#206bff', cyan='#1ceaff', mint='#d5ffff';
  let t=0,W,H,X,Y,phone,enemy,shot,autoAt=1.27,launchTime=-.5,fireAt=-5,boomAt=-5;
  const bits=[], clouds=[];
  let wave=0;
  let seed=4352;
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  const stars=Array.from({length:155},()=>[rand(),rand(),rand()]);
  const R=Math.round,S=Math.sin,C=Math.cos;
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),R(w),R(h))};
  function panel(x,y,w,h,color,k=2){
    box(x+k,y,w-k*2,h,color);box(x,y+k,w,h-k*2,color);
    if(k>1)box(x+1,y+1,w-2,h-2,color)
  }
  function armor(x,y,w,h,a=white,b=light,d=shade){
    panel(x-2,y-2,w+4,h+4,ink,4);panel(x,y,w,h,d,3);
    panel(x,y,w-3,h-4,b,3);panel(x,y,w-6,Math.ceil(h*.52),a,2);
    box(x+2,y,w-5,1,white)
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function at(x,y,draw,scale=1,angle=0){
    c.save();c.translate(R(x),R(y));c.rotate(angle);c.scale(scale,scale);draw();c.restore()
  }
  function bolt(x,y){box(x,y,3,3,dark);box(x,y,2,1,light)}
  function vents(x,y,n,w=6){
    for(let i=0;i<n;i++){box(x,y+i*3,w,2,ink);box(x+1,y+i*3,w-1,1,steel)}
  }
  function flare(x,y,len,w,fire=false){
    const flick=R(4*S(t*36+x));
    glow(x,y+8,w*3,fire?'#ff5e16aa':'#247dffbc');
    for(let j=-w;j<=w;j+=2){
      const height=(len+flick)*(1-Math.abs(j)/(w+1))*(.67+.33*rand());
      box(x+j,y,2,height,fire?hot:blue);box(x+j,y,2,height*.71,fire?gold:cyan);box(x+j,y,2,height*.4,white)
    }
  }
  function leg(x,y,right){
    at(x,y,()=>{
      panel(-9,-4,19,28,ink);panel(-6,0,13,22,steel);
      vents(-4,7,3,10);
      armor(-12,14,25,21);box(-10,22,21,4,hot);box(6,22,6,4,red);
      panel(-17,28,32,13,ink,3);panel(-15,30,27,7,dark);
      box(-11,32,19,2,steel);box(-10,38,18,2,cyan);
      armor(-14,10,15,12,light,shade,steel);bolt(-11,13);
      flare(-1,41,24+5*S(t*6),8);
    },1,right?-.15:.19)
  }
  function face(){
    // stacked comms mast, ceramic helmet, recessed glass and two independent optics
    box(16,-53,4,25,ink);box(17,-51,1,21,light);box(15,-55,5,4,hot);
    glow(17,-53,8,S(t*6)>0?'#ff453ef5':'#ff453e33');
    box(21,-45,3,15,ink);box(22,-44,1,8,shade);
    armor(-26,-38,54,38);
    panel(-22,-41,41,10,ink);panel(-20,-39,38,9,white);
    box(-15,-39,13,2,'#ffffff');box(-10,-39,6,8,hot);box(-10,-31,6,4,red);
    box(10,-35,9,2,shade);bolt(21,-31);
    panel(-29,-28,46,24,dark,4);panel(-28,-26,43,20,ink,4);
    panel(-25,-24,34,5,'#243466');box(-20,-23,10,1,steel);
    const blink=t%3.7>3.56;
    for(const px of [-22,-6]){
      glow(px+3,-15,14,'#12c8ff99');panel(px,-17,7,blink?2:9,cyan,1);
      box(px+1,-17,5,blink?1:6,mint)
    }
    armor(15,-24,15,20,hot,red,dark);vents(18,-19,3,8);
    box(-23,-5,30,3,light);box(-16,-3,10,2,steel);box(7,-5,6,2,steel)
  }
  function suit(){
    // Backpack and far shoulder.
    armor(23,-10,21,50,steel,dark,ink);vents(29,23,3);
    armor(-39,1,21,25);panel(-29,3,58,40,ink,4);
    armor(-26,1,51,28);box(-21,8,35,14,ink);vents(4,10,3,8);
    box(-18,11,19,8,blue);box(-16,12,15,5,cyan);box(-12,12,7,3,white);
    glow(-10,14,19,'#11cbff77');bolt(-24,23);
    armor(-22,28,44,12,steel,dark,ink);box(-10,29,12,6,gold);box(-9,30,9,2,lemon);
    for(let j=0;j<3;j++)box(6+j*4,31,2,4,shade);
    at(31,6+3*S(t*3),()=>{
      panel(-5,1,19,29,ink);vents(0,15,3,10);
      armor(-10,-7,27,23);box(-7,3,21,5,hot);box(10,3,5,5,red);bolt(10,-3);
      armor(-5,20,24,18);vents(9,25,2);
      panel(-4,33,21,15,ink);for(let j=0;j<3;j++)panel(-4+j*7,34,6,10,steel,1);
      panel(-8,33,8,10,ink);box(-7,34,5,6,shade)
    },1,-.2+.13*S(t*2));
    at(-2+2*S(t*1.8),-1+S(t*4),face)
  }
  function cannon(){
    panel(-49,-10,54,21,ink);box(-42,-7,36,15,steel);
    box(-42,-6,37,3,shade);box(-42,1,35,5,dark);
    for(let j=0;j<5;j++){box(-38+j*5,-8,2,16,ink);box(-38+j*5,-6,1,7,cyan)}
    armor(-52,-12,14,24,steel,dark,ink);box(-49,-10,3,19,cyan);
    box(-54,-7,3,14,white);glow(-53,0,13,'#30faffcc');
    armor(-18,-13,26,28);box(-14,-10,4,21,hot);bolt(-6,-7);vents(-5,3,2,8);
    if(t-fireAt<.14){glow(-56,0,34,'#55eeff');box(-66,-2,15,4,white)}
  }
  function rocket(x,y){
    at(x,y,()=>{
      flare(0,26,43,7,true);
      for(let side of [-1,1]){
        for(let j=0;j<14;j++)box(side*(7+Math.floor(j*.5))-2,10+j,4,4,red);
        panel(side*10-3,6,7,20,ink);box(side*10-2,8,4,14,light);
        flare(side*10,26,18,2,true)
      }
      armor(-7,-21,15,43);
      for(let j=0;j<8;j++)box(-j,-36+j*2,2*j+1,3,ink);
      for(let j=1;j<8;j++){box(-j+1,-34+j*2,2*j-1,3,hot);box(j-2,-34+j*2,2,3,red)}
      box(-3,-25,2,4,white);
      panel(-4,-16,8,10,ink);box(-2,-14,4,5,cyan);
      box(-6,10,12,4,hot);box(-6,20,13,6,dark);
    },phone?.88:1.12)
  }
  function drone(x,y){
    const boss=wave%4===3, scout=wave%4===1;
    at(x,y,()=>{
      if(boss){
        for(const side of [-1,1]){
          at(side*16,-2,()=>{
            armor(-7,-13,15,20,shade,steel,dark);vents(-4,-8,3,9);
            box(-6,6,13,3,hot);flare(0,9,12,5,true)
          },1,side*.28);
          box(side*8-2,-16,4,8,gold)
        }
        panel(-13,-11,26,25,ink);
        armor(-11,-10,22,22,white,shade,steel);
        panel(-11,-7,22,13,dark);
        for(let j=0;j<7;j++){
          box(-10+j,-5+j*.65,3,4,hot);box(7-j,-5+j*.65,3,4,hot)
        }
        glow(0,0,15,'#fe472496');vents(-4,6,2,9);
        return
      }
      for(let d of [-1,1]){
        panel(d*13-5,-6,10,13,ink);box(d*13-4,-4,8,6,hot);
        box(d*13-3,1,6,3,red);box(d*13-3,7,6,3,gold);
        box(d*13-1,10,2,2+rand()*5,white)
      }
      armor(-11,-10,22,18,...(scout?[mint,blue,steel]:[gold,hot,red]));
      if(scout){
        for(let side of [-1,1]){
          box(side*18-2,-12,5,24,ink);box(side*18-1,-10,3,20,mint)
        }
      }
      panel(-10,-6,20,10,ink);box(-6,-3,12,3,red);box(-3,-4,6,5,lemon);
      box(-7,6,14,4,dark);box(-4,6,8,2,shade);glow(0,-1,14,'#ff541577');
    },(phone?.79:1)*(boss?1.27:1),.17*S(t*4))
  }
  function blast(x,y){
    wave++;boomAt=t;sound('hit');onHit();
    for(let i=0;i<80;i++){
      const angle=rand()*6.28, speed=rand()*115+13;
      bits.push({x,y,vx:C(angle)*speed,vy:S(angle)*speed-30,age:0,life:.4+rand()*.99,
        color:[gold,hot,red,lemon,white,shade,ink][i%7],s:i<20?5:2})
    }
  }
  function spawn(){
    enemy={x:W*.55,y:-20,home:W*(phone?.2:.535)+rand()*W*.046,born:t}
  }
  function aim(){
    if(!enemy)return;
    const p=Math.min(1,(t-enemy.born)/.86);
    enemy.x=enemy.home+S(t*2.6)*10+(1-p)**3*W*.16;
    enemy.y=H*(phone?.23:.256)+C(t*3)*6-(1-p)**3*H*.38;
  }
  function resize(){
    const w=canvas.offsetWidth,h=canvas.offsetHeight;
    phone=w<=760;
    const unit=phone?Math.min(w/270,h/212):Math.min(w/485,h/290);
    W=canvas.width=Math.round(w/unit);H=canvas.height=Math.round(h/unit);
    c.imageSmoothingEnabled=false;X=W*(phone?.59:.742);Y=H*(phone?.425:.514);
    spawn();enemy.born=t-1;aim();shot=null;bits.length=0;clouds.length=0;draw(0)
  }
  function shoot(manual){
    if(manual)autoAt=t+4.2
    if(!enemy||enemy.y<0){spawn();enemy.born=t-1;aim()}
    fireAt=t;shot={born:t,x:enemy.x,y:enemy.y};sound('zap')
  }
  function draw(dt){
    t+=dt;
    c.clearRect(0,0,W,H);c.save();
    const impact=Math.max(0,1-(t-boomAt)*4);
    if(impact)c.translate(R(impact*S(t*110)*4),R(impact*C(t*130)*4));
    for(const [a,b,k] of stars){
      const x=(a*W+t*k*4)%W,y=b*H*.86;
      c.globalAlpha=.45+.43*S(t*3+k*50);
      box(x,y,1,1,light);
      if(k>.89){box(x-1,y,3,1,white);box(x,y-2,1,5,white)}
    }
    c.globalAlpha=1;
    for(let n=0;n<3;n++){
      const q=(t*.24+.34*n)%1, x=W*(.93-q*.95),y=H*(-.05+q*.55+n*.09);
      for(let j=0;j<12;j++){c.globalAlpha=1-j/12;box(x+j*2,y-j,2,1,n===1?cyan:light)}
    }
    c.globalAlpha=1;
    if(t-launchTime>4.3)launchTime=t;
    const elapsed=t-launchTime;
    const rx=W*(phone?.91:.882)+Math.min(12,elapsed**2*3);
    const ry=H*(.84-.045*elapsed-.187*elapsed**2);
    if(ry>-75){
      rocket(rx,ry);
      if(elapsed<2.45&&dt)clouds.push({x:rx+rand()*6-3,y:ry+36,s:3+rand()*6,age:0})
    }
    for(let i=clouds.length-1;i>=0;i--){
      const m=clouds[i];m.age+=dt;m.y+=dt*28;
      if(m.age>1.5){clouds.splice(i,1);continue}
      c.globalAlpha=(1.5-m.age)*.36;
      panel(m.x-m.s/2+S(m.age*4+i)*2,m.y,m.s,m.s,m.age<.23?gold:light)
    }
    c.globalAlpha=1;
    if(!enemy&&t-boomAt>1.1)spawn();
    aim();
    if(t>autoAt&&enemy&&!shot){shoot(false);autoAt=t+4.35}
    if(enemy)drone(enemy.x,enemy.y);
    const sx=X-24,sy=Y+15+S(t*2.6)*7, recoil=Math.max(0,1-(t-fireAt)*4);
    const target=shot||enemy||{x:W*(phone?.2:.55),y:H*.25};
    const angle=Math.min(1.36,Math.atan2(sy-target.y,sx-target.x));
    at(X,Y+7*S(t*2.6)+3*recoil,()=>{
      leg(-14,32+3*C(t*3),false);leg(12,36-3*C(t*3),true);
      suit();at(-24+6*recoil,15,cannon,1,angle)
    });
    if(shot){
      const phase=Math.min(1,(t-shot.born)/.24);
      const x=sx-53*C(angle),y=sy-53*S(angle);
      const ax=x+(shot.x-x)*phase,ay=y+(shot.y-y)*phase;
      for(let i=0;i<40;i++){
        const f=i/40;
        box(ax+(x-ax)*f,ay+(y-ay)*f,4,4,blue);box(ax+(x-ax)*f,ay+(y-ay)*f,3,2,mint)
      }
      glow(ax,ay,20,'#44ffff');
      if(phase===1){blast(shot.x,shot.y);enemy=shot=null}
    }
    if(impact&&bits.length){
      const a=bits[0];glow(a.x,a.y,48*impact,'#ffb92e');
      for(let i=0;i<9;i++)panel(a.x+rand()*32-23,a.y+rand()*32-23,17*impact,17*impact,i<6?gold:lemon)
    }
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.age+=dt;b.vy+=dt*145;b.x+=dt*b.vx;b.y+=dt*b.vy;
      if(b.age>=b.life){bits.splice(i,1);continue}
      const s=Math.ceil((1-b.age/b.life)*b.s);box(b.x,b.y,s,s,b.color)
    }
    c.restore()
  }
  new ResizeObserver(resize).observe(canvas);resize();
  return {draw,shoot,launch(){launchTime=t;sound('launch')}}
}
