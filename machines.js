// All dimensions are in the same side-view drawing space, including the
// grip points and the soles of the flight suit. Positive Y points down.
const tau = Math.PI * 2;
export const clamp = v => Math.min(1, Math.max(0, v));
export function ease(t) {
  t = clamp(t);
  return t*t*(3-2*t);
}
export const mix = (a,b,t) => a + (b-a)*t;

const ink = '#09132c';
const blue = '#6beaff';
const apricot = '#ffa075';
const shell = ['#ffd9ac','#c78591','#64638b','#3e547e','#142343','#518fbc','#aedfff'];
const graphite = ['#cd8c82','#474469','#142343','#091126','#101c3b','#315680','#81c9f1'];
const amber = ['#ffe9b8','#ff9667','#dc5646','#903548','#422248','#895067','#ffc08b'];

export function studio(ctx) {
  const paths = new Map();
  ctx.lineJoin='round';
  ctx.lineCap='round';
  function path(d,fill,edge=ink,weight=2) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    const shape=paths.get(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke(shape)}
  }
  function layer(x,y,angle,scale,draw) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(scale,scale);
    draw();
    ctx.restore();
  }
  function metal(width,palette=shell){
    const gradient=ctx.createLinearGradient(-width,0,width,0);
    const stops=[0,.08,.25,.43,.78,.96,1];
    palette.forEach((color,i)=>gradient.addColorStop(stops[i],color));
    return gradient;
  }
  function oval(x,y,w,h,color) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,tau);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function bloom(x,y,r,c,alpha=1,aspect=1){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,aspect);
    ctx.globalAlpha*=alpha;
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,c);
    g.addColorStop(.35,c+'84');
    g.addColorStop(1,c+'00');
    oval(0,0,r,r,g);
    ctx.restore();
  }
  function lamp(x,y,r,color=blue){
    bloom(x,y,r*6,color,.65);
    oval(x,y,r*1.15,r,color);
    oval(x,y,r*.62,r*.62,'#fffde1');
  }
  function mark(x,y,scale) {
    layer(x,y,0,scale,()=>{
      path('M-34 21 -12 -20 -4 -20 2 -7 -4 4 -9 -10 -23 21Z M-11 21 10 -20 18 -20 34 21 23 21 13 -8 0 21Z','#e3efef',null);
      path('M5 21 11 10 17 10 21 21Z',apricot,null);
    });
  }
  function exhaust(x,y,power,seconds,scale){
    if(power<=0)return;
    layer(x,y,0,scale,()=>{
      const flicker=.93+.06*Math.sin(seconds*49)+.03*Math.cos(seconds*67);
      ctx.globalCompositeOperation='lighter';
      bloom(0,12,85,'#ff854b',power);
      ctx.scale(.82+power*.18,power*flicker);
      bloom(0,95,47,'#ff5a3a',.7,3.1);
      const g=ctx.createLinearGradient(0,0,0,232);
      ['#fefbe0','#ffcd89','#ff5c5280','#af5af300'].forEach((v,i)=>g.addColorStop(i/3,v));
      path('M-32 0 Q-27 117 0 231 Q32 108 32 0Z',g,null);
      path('M-24 0 Q-11 57 0 105 Q13 62 24 0Z','#fff9eabf',null);
    });
  }
  function band(y,h,r=55,palette=graphite) {
    ctx.fillStyle=metal(r,palette);
    ctx.fillRect(-r,y,2*r,h);
    ctx.fillStyle='#a1caf078';
    ctx.fillRect(-r,y,2*r,1.5);
  }
  function engine(x,y,fire,time) {
    layer(x,y,0,1,()=>{
      exhaust(0,-13,fire,time,1);
      path('M-39 -13 -28 -73H28L39 -13Z',metal(39,graphite));
      for(let i=0;i<4;i++)band(-20-i*8,3,38-1.5*i);
      path('M-55 -177H55L53 -96 35 -54H-35L-53 -96Z',metal(55));
      band(-180,18);
      band(-155,7,55,amber);
      band(-106,16,53);
      for(const side of [-1,1]){
        ctx.save();
        ctx.scale(side,1);
        path('M43 -147 61 -130 99 -46 103 -2H79L70 -43 44 -67Z',metal(95,graphite));
        path('M52 -134 95 -44 78 -55 58 -99Z','#9b6081',null);
        path('M52 -130 86 -56M83 -17H102',null,apricot,3);
        path('M44 -99 85 -23M86 -23 89 -7',null,'#090e20',6);
        path('M44 -99 85 -23',null,'#8882aa',2);
        lamp(90,-31,2.6,apricot);
        ctx.restore();
      }
      path('M-8 -129H9L14 -27 4 -2H-7L-16 -39Z',metal(13,graphite));
      path('M-8 -130 -14 -37 -7 -4',null,'#feb17a',2);
    });
  }
  function tank(x,y){
    layer(x,y,0,1,()=>{
      path('M-54 -173H54V0H-54Z',metal(54));
      band(-178,17);
      band(-157,5,54,amber);
      band(-31,22);
      band(-10,11,55,amber);
      path('M-41 -149V-38 M33 -151V-58L25 -49V-32 M-32 -85V-55H-13',null,'#171832',2);
      path('M-44 -146V-36 M35 -151V-59',null,'#ffd7c68c',2);
      mark(-4,-113,.84);
      ctx.fillStyle='#e1e0f8';
      ctx.textAlign='center';
      ctx.font='bold 10px monospace';
      ctx.fillText('AA–01',-4,-77);
      for(let j=-4;j<=4;j++)oval(j*10,-20,1.5,1.5,'#a0b3c6');
      lamp(-32,-41,2);
    });
  }
  function nose(x,y){
    layer(x,y,0,1,()=>{
      path('M-54 0V-55Q-55 -126 0 -197 Q55 -127 54 -55V0Z',metal(54));
      path('M-46 -81 Q-31 -141 0 -196 Q-48 -132 -52 -70Z','#ffd8ac97',null);
      path('M-25 -153Q-12 -182 0 -197 Q13 -181 24 -153Q0 -159 -25 -153Z',metal(25,amber));
      path('M-46 -81 Q-16 -92 36 -81L44 -57Q-6 -64 -49 -55Z',metal(49,graphite));
      path('M-42 -77Q-19 -83 6 -79L-12 -68 -44 -65Z','#71c1e4',null);
      path('M-40 -78 -14 -80',null,'#effcff',2);
      path('M-1 -196V-211',null,'#bccfee',2);
      lamp(0,-211,2.8,apricot);
      band(-26,8,54,amber);
      band(-13,14);
      lamp(22,-7,2);
    });
  }
  function rack(){
    bloom(814,704,215,'#05091b',.95,.12);
    layer(815,640,0,1,()=>{
      path('M-150 -3H150V54L141 61H-142L-150 54Z',metal(150,graphite));
      path('M-147 -2H150V6H-148Z','#686a87');
      for(let i=-134;i<139;i+=56){
        ctx.fillStyle=ink;
        ctx.fillRect(i,13,47,33);
        pathAt(i);
      }
      function pathAt(i){
        layer(i,13,0,1,()=>path('M0 32 46 0 M46 32 0 0',null,'#494d6a',4));
      }
      for(let i=-140;i<=140;i+=70)lamp(i,5,2.3,apricot);
    });
  }
  function joint(x,y,r){
    oval(x,y,r,r,ink);
    oval(x,y,r*.79,r*.79,'#524f75');
    oval(x,y,r*.58,r*.58,'#111831');
    oval(x-2,y-2,r*.28,r*.28,'#7183a9');
  }

  // Equal-length links with a pole direction to keep each elbow and
  // knee on the same side of its axis throughout a reach.
  function limb(a,b,length,pole,width,isLeg){
    const [x,y]=a;
    const dx=b[0]-x,dy=b[1]-y;
    const span=Math.max(1,Math.hypot(dx,dy));
    const bend=pole*Math.sqrt(Math.max(0,length*length-span*span/4));
    const pivot=[x+dx/2-dy*bend/span,y+dy/2+dx*bend/span];
    function link(start,end,lower){
      const u=end[0]-start[0],v=end[1]-start[1];
      layer(...start,Math.atan2(-u,v),1,()=>{
        ctx.scale(width/30,Math.hypot(u,v)/130);
        path('M-16 0H16L12 130H-13Z',metal(15,graphite));
        path('M-21 18V108M18 20V113',null,'#10132e',8);
        path('M-21 18V107M18 18V109',null,'#b497ac',2);
        path('M-31 22 -20 7 23 12 32 36 19 99 11 111 -22 94Z',metal(32));
        path('M-30 23 -12 29 -9 88 -21 94Z','#d9908f70',null);
        path('M-27 20 -15 30 21 35 30 29',null,'#253057',3);
        path('M-30 24 -22 91',null,'#ffd9a3',2.4);
        path('M29 36 18 98',null,'#6cdbf9',2);
        if(lower){
          path('M-25 65 23 74 21 88 -23 79Z',metal(25,amber));
          lamp(-12,45,3);
        }else{
          ctx.fillStyle=ink;
          for(let i=0;i<3;i++)ctx.fillRect(3,45+7*i,14,3);
        }
      });
    }
    link(a,pivot,false);
    link(pivot,b,true);
    joint(...pivot,width*.85);
    joint(...b,isLeg?18:13);
  }
  function hand(x,y,direction,grasp){
    layer(x,y,0,1,()=>{
      ctx.scale(direction,1);
      path('M-14 -15H10L24 -7V10L3 16 -15 8Z',metal(20,graphite));
      for(let j=0;j<3;j++){
        layer(11,j*8-11,(1-grasp)*(j-1)*.45,1,()=>{
          path('M0 0 17 0 24 4 22 9 14 6 0 6Z','#9790a1');
        });
      }
    });
  }
  function robot(pose,drawLoad){
    const {lean,bend,turn,hold,gripX,gripY,flight,fire,time,look}=pose;
    const pelvis=[534+lean*.43,423+bend];
    const chest=[pelvis[0]+lean, pelvis[1]-137+Math.abs(lean)*.43];
    const [cx,cy]=chest;
    const facing=turn<0?-1:1;
    function leg(side){
      const hip=[pelvis[0]+side*32,pelvis[1]];
      const foot=[534+side*81-flight*(turn*76+side*38),677-flight*(52+side*42)];
      limb(hip,foot,130,-side*(1-flight)-turn*flight,31,true);
      layer(...foot,-flight*.47*turn,1,()=>{
        ctx.scale(side,1);
        path('M-25 -14 19 -17 31 -2 60 9 62 21H-28Z',metal(49,graphite));
        path('M-23 4H18L55 12H-25Z','#7f7793',null);
        path('M-27 18H60',null,'#080d24',5);
      });
      joint(...hip,29);
    }
    leg(-1);
    leg(1);
    const span=82-34*Math.abs(turn);
    function arm(side,near){
      const shoulder=[cx+side*span,cy];
      const reach=side;
      const reaching=flight*(near?1:0);
      const relaxedX=cx+side*113+flight*(near?39:-38);
      const relaxedY=cy+230-434*reaching;
      const target=[mix(relaxedX,gripX+reach*53,hold),
        mix(relaxedY,gripY+(near?8:-9),hold)];
      const armPole=turn*hold-side*(1-hold)*(.48+.27*flight);
      limb(shoulder,target,133,armPole,24,false);
      layer(...shoulder,0,1,()=>{
        path('M-40 8 -35 -21 -22 -34 16 -37 36 -19 43 11 17 27 -19 23Z',metal(41));
        path('M-39 -2 -21 -14 26 -12 39 3 15 13 -19 10Z',metal(40,amber));
        joint(0,3,16);
        lamp(0,3,4);
      });
      hand(...target,-side,hold);
    }
    arm(-1,false);
    layer(cx,cy,0,1,()=>{
      for(const side of [-1,1]){
        layer(side*61,-4,-side*(.1+.25*flight),1,()=>{
          exhaust(0,86,fire,time,.67);
          path('M-21 -45 -15 -64H14L24 -49 25 81H-23Z',metal(24,graphite));
          band(59,8,25,amber);
          for(let j=0;j<4;j++)band(69+j*5,3,26);
        });
      }
    });
    layer(...pelvis,Math.atan2(lean,137-Math.abs(lean)*.43),1,()=>{
      path('M-55 6 -64 -32 -39 -52 -37 -99H38L43 -51 64 -34 51 8 0 24Z',metal(60,graphite));
      for(let i=0;i<4;i++)band(-89+i*14,8,41);
      path('M-59 -33 0 -21 60 -33 45 -5 0 12 -47 -4Z',metal(60));
      path('M-13 -18H13L8 -4H-8Z',amber[1]);
    });
    layer(cx,cy,0,1,()=>{
      path('M-73 -13 -33 -37H34L72 -14 61 51 34 83H-35L-60 49Z',metal(73));
      path('M-62 -5 -30 -20 0 -6 36 -22 64 -6 48 21 0 46 -52 20Z',metal(68,graphite));
      path('M-57 28 -8 51H12L55 29 37 59 0 72 -37 58Z',metal(55,amber));
      path('M-65 -12 -34 -32 -21 -31M-63 23 -38 64',null,'#ffe0b4',3);
      path('M64 -10 54 36 32 66',null,blue,2);
      mark(18*turn,12,.66);
      lamp(18*turn,50,4);
      band(-61,36,23);
      layer(turn*17,-75,look,1,()=>{
        path('M-45 -10 -34 -36 -8 -46 24 -42 41 -24 45 10 23 35 -13 36 -39 19Z',metal(46));
        layer(turn*10,0,0,1,()=>{
          path('M-40 -11 -21 -22 31 -20 40 -9 34 16 11 26 -23 21 -39 6Z',metal(41,graphite));
          path('M-28 -6Q0 -12 30 -6L22 4 -18 5Z',blue,null);
          bloom(2,-2,59,blue,.64,.33);
          path('M-20 -4H25',null,'#eeffff',3);
        });
        joint(-facing*38,3,14);
        path('M-34 -22 -34 -59',null,ink,4);
        lamp(-34,-59,3,apricot);
      });
    });
    drawLoad();
    arm(1,true);
  }
  return {rack,engine,tank,nose,robot,bloom,layer};
}
