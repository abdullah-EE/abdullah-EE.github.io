// The same ink, shadow and reflected sky colours run through every object.
// All geometry lives in local joint coordinates, with Y pointing down.
export const clamp=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(t){t=clamp(t);return t*t*(3-2*t)}
const ink='#0b1032',shadow='#1c2056',blue='#374394',iris='#6664c9',ice='#95eaff',
  light='#c9daff',fire='#ff6447',peach='#ffac78',sun='#fff1b3',magenta='#ce5685';
const paths=new Map();
function shape(d){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  return paths.get(d);
}
// Paint once per colour, so short strokes travel with the moving surfaces.
const washes=new Map();
function wash(col,lo,hi){
  const tile=document.createElement('canvas');
  tile.width=tile.height=128;
  const c=tile.getContext('2d',{willReadFrequently:true});
  let seed=29;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  c.fillStyle=col;c.fillRect(0,0,128,128);
  c.translate(64,64);c.rotate(-.54);
  for(let i=0;i<1550;i++){
    const x=random()*216-108,y=random()*184-92;
    const size=i<220?41:11;
    c.fillStyle=random()>.47?lo:hi;
    c.globalAlpha=.04+random()*.18;
    c.fillRect(x,y,1+random()*size,.6+random()*2.2);
  }
  washes.set(col,c.createPattern(tile,'repeat'));
}
wash(blue,'#090e48','#959aff');
wash(shadow,'#0b1340','#6641a5');
wash(iris,'#443493','#b4dfff');
wash(light,'#a27fd6','#fcf4e7');
wash(fire,'#ce3069','#ffda81');
const stamps=new Map();
export function studio(ctx){
  // Paint invariant parts once at 2x, then articulate at the joint pivots.
  function stamp(name,x,y,w,h,paint){
    let tile=stamps.get(name);
    if(!tile){
      tile=document.createElement('canvas');
      tile.width=w*2;tile.height=h*2;
      const screen=ctx;
      ctx=tile.getContext('2d',{willReadFrequently:true});
      ctx.scale(2,2);ctx.translate(-x,-y);
      try{paint()}finally{ctx=screen}
      stamps.set(name,tile);
    }
    ctx.drawImage(tile,x,y,w,h);
  }
  function reflected(left,top,width,height){
    const g=ctx.createLinearGradient(left,top+height,left+width*.85,top);
    g.addColorStop(0,'#fd466783');g.addColorStop(.27,'#f6658a55');
    g.addColorStop(.45,'#f66c9d12');g.addColorStop(.66,'#6c34be0a');
    g.addColorStop(1,'#429dff66');return g;
  }
  function layer(x,y,a,s,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);draw();ctx.restore();
  }
  function fill(col,d,outline=0){
    const path=typeof d==='string'?shape(d):d;
    ctx.fillStyle=washes.get(col)||col;ctx.fill(path);
    if(outline){ctx.lineWidth=outline;ctx.strokeStyle=ink;ctx.stroke(path)}
  }
  function line(col,w,d){
    ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(shape(d));
  }
  function poly(col,...p){
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
    ctx.fill();
  }
  function dot(x,y,r,c){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
  }
  function glow(x,y,r,c,alpha=1,aspect=1){
    if(alpha<=.001)return;
    ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);ctx.globalAlpha*=clamp(alpha);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,c);g.addColorStop(.28,c+'80');g.addColorStop(1,c+'00');
    ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
  }
  function plume(x,y,power,t,scale,cool=false,angle=0){
    if(power<.01)return;
    layer(x,y,angle,scale,()=>{
      ctx.globalCompositeOperation='lighter';
      const colour=cool?'#218cff':'#ff6035';
      glow(0,36,81,colour,power,1.44);
      ctx.scale(.75+power*.25,power*(1+Math.sin(t*48)*.048));
      glow(0,112,46,colour,.6,3.4);
      poly(cool?'#3aaaff88':'#ff723c99',-35,0,-31,77,-21,60,-15,166,-9,139,0,253+21*Math.sin(t*42),19,97,22,127,34,0);
      fill(cool?'#4edaff':'#ff9449','M-32 0L-20 99 -16 79 0 184 13 91 16 110 31 0Z');
      fill('#fff5cf','M-24 0L-13 62 -12 44 0 114 19 36 23 0Z');
      for(let k=0;k<10;k++){
        const a=(k*.716+t*1.7)%1;
        ctx.globalAlpha=1-a;ctx.fillStyle=cool?ice:sun;
        ctx.fillRect(Math.sin(37*k)*(29+34*a),245*a,2,13*a);
      }
    });
  }
  function foundation(x){
    layer(x,696,0,1,()=>{
      fill(ink,'M-130 2L-80 -4H108L159 19 98 25 56 44 -197 53 -177 32Z');
      fill('#352751','M-130 2L-63 -4 123 0 140 11 -163 24Z');
      fill('#7f436f','M-130 2L99 0 58 6 -87 10 -163 24Z');
      fill('#221935','M-64 19L103 10 -25 24 -93 43Z');
      fill(peach,'M-170 28L-129 1 -52 2 -124 5Z');
      line(iris,2,'M-85 15L33 11M92 3L132 6');
    });
  }
  function rack(){
    glow(820,704,209,'#040622',1,.12);
    layer(816,640,0,1,()=>{
      fill(ink,'M-157 1L-152 -3H152L157 9 145 16 153 58H134L119 23H-115L-134 58H-153L-143 16Z',3);
      fill(shadow,'M-146 6H139L122 19H-126ZM-129 39H131V48H-129Z');
      line(blue,4,'M-98 13L-72 43 -52 13M-33 13L-6 44 12 12M44 12L65 44 97 14');
      line(magenta,3,'M-158 0H148M-142 18L-151 55');
      line(peach,3,'M-159 1H-88M-52 1H57M116 1H136');
      for(let i=-130;i<=130;i+=65){dot(i,7,2.8,sun);glow(i,7,18,fire,.89)}
    });
  }
  function engine(x,y,power,time){
    layer(x,y,0,1,()=>{
      plume(0,-24,power,time,1.12);
      fill(ink,'M-45 -178H45L47 -113 34 -72 39 -24H-39L-32 -78 -47 -105Z',4);
      fill(blue,'M-43 -172H39L31 -111 17 -96H-32L-44 -111Z');
      fill(shadow,'M1 -173H45V-112L29 -94H12L24 -139Z');
      fill(magenta,'M-44 -175H-21L-28 -121 -33 -94 -45 -114Z');
      fill(peach,'M-44 -177L-35 -169 -39 -113 -44 -123Z');
      line(ink,6,'M-45 -162H45M-45 -117H45');
      line(iris,5,'M-29 -88L-35 -41M-20 -83L-23 -42M28 -91L32 -47');
      line(peach,3,'M-28 -88L-34 -44M-39 -28H21');
      fill(fire,'M-20 -147H-11L-17 -128H-26ZM-7 -147H2L-4 -128H-13Z');
      line(ice,2,'M46 -162L43 -109 36 -93M-12 -86H18');
    });
  }
  function booster(x,y,side,deploy){
    layer(x,y,0,1,()=>{
      ctx.scale(side,1);
      layer(9,-78,-.63*deploy,1,()=>{
        fill(ink,'M-5 -16H8L17 17 9 102 3 111 -10 106 -12 74Z',3);
        fill(blue,'M-5 -11L8 8 10 74 -5 99Z');
        fill(iris,'M-4 9L5 34 -4 89Z');
        line(peach,2,'M-9 11L-8 95');
        layer(0,105,.63*deploy,1,()=>fill(ink,'M-10 -6L16 -6 21 3H-21Z'));
      });
      fill(shadow,'M-19 -11L-23 -103 -15 -135 -4 -154 14 -125 22 -102 20 -15 13 0H-17Z',4);
      fill(blue,'M-20 -108L-4 -149 12 -111 4 -24 -15 -15Z');
      fill(light,'M-17 -111L-5 -139 3 -112 -11 -59Z');
      fill(fire,'M-21 -87L19 -99 19 -73 -21 -61Z');
      fill(peach,'M-20 -86L-5 -90 -13 -65 -20 -63Z');
      line(ice,2,'M18 -112L19 -39');
      line(ink,6,'M-20 -26H19');
      fill(reflected(-22,-150,44,150),'M-19 -11L-23 -103 -15 -135 -4 -154 14 -125 22 -102 20 -15 13 0H-17Z');
    });
  }
  function tank(x,y){
    layer(x,y,0,1,()=>stamp('tank',-58,-184,116,190,()=>{
      fill(shadow,'M-49 -178H49L52 -169V-10L46 0H-46L-52 -9V-170Z',4);
      fill(blue,'M-48 -171H31V-80L11 -22H-46Z');
      fill(iris,'M-45 -168H20L-36 -42H-45Z');
      fill(light,'M-45 -164H4L-17 -107 -13 -126 -41 -75Z');
      fill('#fff0c6','M-47 -165H-24L-41 -113 -46 -82Z');
      fill(magenta,'M-49 -171L-42 -116 -42 -29 -49 -23Z');
      line(peach,3,'M-51 -163V-24');
      line(ice,2,'M50 -160V-39M24 -170H45');
      line(ink,6,'M-48 -157H49M-50 -19H49');
      fill(fire,'M-49 -15H48V-5H-48Z');
      fill(ink,'M-34 -116L-12 -151 -4 -151 3 -137 -5 -122 -10 -132 -23 -116Z M-12 -116L9 -151 17 -151 34 -116 23 -116 13 -135 1 -116Z');
      fill(ink,'M-32 -94L-25 -99H27L34 -91V-36L28 -29H-27L-32 -37Z');
      line(iris,3,'M-26 -45V-90H26M-17 -80V-46M-8 -80V-46M0 -80V-46');
      line(ice,2,'M34 -86V-39L24 -30');
      fill(reflected(-50,-178,100,178),'M-49 -178H49L52 -169V-10L46 0H-46L-52 -9V-170Z');
      line('#f29ab1',2,'M-44 -128L-42 -56M-37 -62L-36 -34M-22 -168H24');
    }));
  }
  function cell(x,y,on,time){
    layer(x,y,0,1,()=>{
      fill(shadow,'M-29 -8V-57L-21 -66H21L29 -57V-7L23 0H-21Z',4);
      fill(fire,'M-27 -11V-54L-21 -63H21L27 -53V-10L20 -3H-19Z');
      fill(peach,'M-26 -10V-57L-21 -63H18L-21 -49Z');
      fill(ink,'M-19 -49H19V-16H-19Z');
      for(let i=0;i<3;i++){
        const lit=on>i*.25;
        ctx.fillStyle=lit?ice:iris;ctx.fillRect(-13+10*i,-43,6,21);
      }
      if(on>0)glow(0,-32,47,'#42deff',(.55+.09*Math.sin(time*6))*on);
    });
  }
  function nose(x,y){
    layer(x,y,0,1,()=>stamp('nose',-58,-218,116,224,()=>{
      fill(shadow,'M-49 0L-52 -48Q-51 -123 0 -209Q52 -119 51 -49L50 0Z',4);
      fill(blue,'M-47 -9Q-55 -116 0 -207Q24 -121 14 -58L-8 -16Z');
      fill(iris,'M-47 -19Q-53 -111 0 -206L-1 -97Z');
      fill(light,'M-46 -47Q-42 -129 0 -203L-18 -108Z');
      fill('#fff6d8','M-42 -70Q-36 -120 -10 -177L-29 -112Z');
      fill(fire,'M-27 -153L0 -211 27 -151 5 -156Z');
      fill(peach,'M-26 -155L0 -211 -11 -157Z');
      fill(ink,'M-43 -84L-19 -94 27 -91 43 -73 21 -47 -28 -50 -45 -61Z');
      fill(blue,'M-38 -78L-16 -89 29 -84 0 -58 -29 -60Z');
      fill(ice,'M-38 -77L-15 -87H8L-14 -76 -29 -63Z');
      line(peach,3,'M-49 -29L-49 -57M-24 -154L0 -207');
      line(ice,2.3,'M49 -36Q53 -102 24 -148');
      fill(fire,'M-50 -29H50V-13H-50Z');
      fill(peach,'M-49 -28H-6L-21 -15H-50Z');
      line(ink,5,'M-50 -8H51');
      fill(reflected(-50,-203,100,204),'M-49 0L-52 -48Q-51 -123 0 -209Q52 -119 51 -49L50 0Z');
      glow(-24,-79,21,'#55caff',.75,.46);
    }));
  }
  function spark(x,y,a,t){
    if(a<=0||a>=1)return;
    glow(x,y,97,'#39dbff',Math.sin(a*Math.PI),.8);
    glow(x,y,33,'#f2ffff',1-a);
    for(let i=0;i<21;i++){
      const u=(i*.619+t*2)%1,r=u*(48+42*Math.sin(i*18))*(1-a*.65);
      const f=i*2.399;
      const px=x+r*Math.cos(f),py=y+r*Math.sin(f)+22*u*u;
      poly(i%3?sun:ice,px,py,px+2,py+2,px-14*Math.cos(f),py-14*Math.sin(f));
    }
  }
  function robot(p,drawLoad){
    const {lean,bend,turn,hold,gripX,gripY,flight,fire:thrust,time,look}=p;
    const hover=p.hover||0,cruise=flight*(1-hover);
    const yaw=Math.tanh(2.5*turn);
    const phase=time*3.6;
    const hip=[534+lean*.66,435+bend-7*flight];
    const tilt=lean*.0057+yaw*(.042+.1*cruise);
    const place=(x,y)=>[hip[0]+x*Math.cos(tilt)-y*Math.sin(tilt),hip[1]+x*Math.sin(tilt)+y*Math.cos(tilt)];
    const neck=place(0,-174);
    function hinge(a,b,length,pole){
      const x=b[0]-a[0],y=b[1]-a[1],d=Math.max(1,Math.hypot(x,y));
      const bow=pole*Math.sqrt(Math.max(0,length*length-d*d/4));
      return [a[0]+x/2-y*bow/d,a[1]+y/2+x*bow/d];
    }
    function link(a,b,w,lower,leg){
      const dx=b[0]-a[0],dy=b[1]-a[1];
      layer(...a,Math.atan2(-dx,dy),1,()=>{
        ctx.scale(w/36,Math.hypot(dx,dy)/123);
        stamp(lower?(leg?'shin':'wrist'):'upper',-41,-9,82,144,()=>{
          fill(ink,'M-26 -5L26 -5 20 118 12 129H-15L-20 113Z',4);
          fill(blue,'M-16 15H10L14 106 -8 113Z');
          line(iris,3,'M13 22L14 101M-10 12L-8 111');
          const wash=reflected(-33,0,69,105);
          if(lower){
            fill(shadow,'M-27 13L-15 -2 25 6 31 28 15 105 -5 117 -22 98 -34 53Z',4);
            fill(iris,'M-27 11L1 17 7 47 -9 107 -21 94 -31 50Z');
            fill(light,'M-25 13L-2 19 -18 78 -29 44Z');
            fill(magenta,'M-29 44L-17 65 -20 95 -30 62Z');
            fill(blue,'M11 22L27 26 16 80 3 94 9 59Z');
            line(peach,3,'M-28 13L-32 47 -22 91');
            line(ice,2,'M29 26L17 92M-5 113L7 102');
            fill(ink,'M-27 78L2 89 19 75 16 91 0 102 -24 90Z');
            if(!leg)line(fire,7,'M-24 82L0 94 18 82');
            fill(wash,'M-27 13L-15 -2 25 6 31 28 15 105 -5 117 -22 98 -34 53Z');
          }else{
            fill(shadow,'M-30 1L27 3 33 39 27 82 7 104 -26 88 -36 35Z',4);
            fill(blue,'M-28 12L18 7 7 69 -21 87 -33 36Z');
            fill(iris,'M-27 13L7 21 -18 65 -27 73 -32 34Z');
            fill(light,'M-28 19L-7 23 -25 54Z');
            line(peach,3,'M-31 11L-34 38 -26 82');
            line(ice,2,'M29 20L30 48 24 78');
            line(ink,4,'M-27 69L-3 78 26 64M-22 78L-1 86');
            fill(wash,'M-30 1L27 3 33 39 27 82 7 104 -26 88 -36 35Z');
          }
        });
      });
    }
    function bearing(a,r){
      layer(...a,0,r/22,()=>{
        fill(ink,'M-21 -7L-11 -21 8 -21 23 -8 18 15 1 23 -16 16Z');
        fill(blue,'M-18 -6L-10 -18 6 -15 13 6 -3 16 -16 9Z');
        fill(iris,'M-17 -5L-8 -18 8 -15 -3 -8 -13 6Z');
        dot(0,0,9,ink);dot(-2,-1,4,ice);
        line(peach,2,'M-20 -4L-10 -18');
      });
    }
    function leg(side){
      const origin=place(side*29,-4);
      const leading=(1+side*yaw)/2;
      const ankle=[534+side*75-flight*(side*30+yaw*(1-leading)*62*cruise),
        674-flight*(22+leading*(55*cruise+31*hover)+hover*side*9*Math.sin(phase))];
      const knee=hinge(origin,ankle,127,-yaw*.65-side*.35*(1-Math.abs(yaw)));
      link(origin,knee,37,false,true);link(knee,ankle,34,true,true);bearing(knee,23);
      const pitch=yaw*flight*(.42+.43*cruise);
      plume(ankle[0],ankle[1]+18,flight*thrust*.9,time+side*.072,.39,true,p.vector||0);
      layer(...ankle,pitch,1,()=>{
        const toe=mix(side,yaw,flight);
        poly(ink,-21,-12,20,-12,26+toe*27,10,29+toe*32,25,-28+toe*32,25,-24+toe*21,11);
        poly(blue,-17,-2,15,-6,18+toe*21,8,21+toe*30,16,-19+toe*31,16);
        poly(iris,-17,0,-2,-7,4+toe*22,9,-9+toe*29,12);
        poly(peach,-25+toe*29,19,19+toe*29,18,-21+toe*29,22);
        bearing([0,-3],15);
      });
    }
    function arm(side){
      const shoulder=place(side*(68-Math.abs(yaw)*12),-137);
      const near=(1-yaw*side)/2;
      const x=shoulder[0]+side*(39+17*hover+4*Math.sin(phase));
      const y=shoulder[1]+191-23*hover;
      const span=p.gripWidth||45;
      const wrist=[mix(mix(x,hip[0]+side*159,cruise),gripX+side*span,hold),
        mix(mix(y,hip[1]+mix(-172,25,near),cruise),gripY+side*6,hold)];
      const elbow=hinge(shoulder,wrist,114,-side*(.49+.3*hold));
      link(shoulder,elbow,24,false,false);
      link(elbow,wrist,27,true,false);bearing(elbow,17);
      layer(...shoulder,-side*.16,1,()=>stamp('shoulder',-49,-48,99,90,()=>{
        fill(shadow,'M-42 8L-33 -27 -5 -42 28 -34 44 -4 37 24 17 32 -9 13Z',4);
        fill(iris,'M-40 8L-30 -25 -4 -39 26 -31 -7 3Z');
        fill(light,'M-39 4L-26 -27 0 -38 25 -32 -8 -23Z');
        fill(fire,'M-39 3L-9 -13 35 -2 41 11 -6 0 -37 13Z');
        line(sun,3,'M-36 -7L-25 -27 -4 -38');
        line(ice,2,'M26 -31L41 -4');
        fill(reflected(-40,-42,82,80),'M-42 8L-33 -27 -5 -42 28 -34 44 -4 37 24 17 32 -9 13Z');
        bearing([11,13],17);
      }));
      layer(...wrist,side*(.16+hold*1.22+cruise*.35),1,()=>{
        fill(ink,'M-15 -8L13 -6 17 13 11 27 -14 26 -19 10Z',3);
        fill(blue,'M-15 1L8 -2 11 16 -10 20Z');
        line(peach,2,'M-15 1L-13 18');
        for(let i=0;i<3;i++){
          layer(i*9-11,19,(i-1)*(.23-.18*hold),1,()=>{
            fill(ink,'M0 0L8 1 8 12 3 20 -1 19 -2 10Z',2);
            line(iris,2.7,'M2 1L2 9 0 15');
          });
        }
      });
    }
    function chassis(){
      layer(...hip,tilt,1,()=>{
        fill(ink,'M-36 -170H35L60 -131 39 -61 50 -8 23 18 -25 18 -51 -4 -35 -73 -65 -116Z',5);
        fill(blue,'M-47 -43L-3 -27 43 -43 50 -12 0 11 -48 -13Z');
        fill(iris,'M-48 -41L-9 -26 -34 -22 -47 -8Z');
        fill(shadow,'M47 -39L38 -11 6 2 16 -24Z');
        line(peach,3,'M-45 -39L-49 -12 -19 6');
        for(let j=0;j<3;j++)poly(blue,-33,-72+12*j,-2,-62+12*j,31,-72+12*j,25,-64+12*j,0,-56+12*j);
        fill(blue,'M-67 -142L-38 -170 28 -171 69 -140 46 -93 12 -70 -21 -74 -55 -106Z',5);
        fill(shadow,'M-63 -141L1 -119 62 -142 46 -89 4 -69 -28 -86Z');
        fill(iris,'M-62 -146L-35 -169 28 -170 55 -149 21 -146 -10 -129Z');
        fill(light,'M-65 -143L-34 -169 16 -166 -23 -150 -9 -150 -22 -138Z');
        fill(magenta,'M-54 -114L-14 -95 22 -93 1 -75 -27 -85Z');
        fill(fire,'M-61 -131L-11 -110 41 -128 23 -109 -9 -99 -47 -110Z');
        line(peach,3,'M-58 -117L-24 -96M-59 -144L-32 -167H-15');
        line(ice,2.5,'M57 -142L43 -97 16 -78');
        fill(reflected(-65,-165,134,147),'M-67 -142L-38 -170 28 -171 69 -140 46 -93 12 -70 -21 -74 -55 -106Z');
        layer(yaw*18,-127,0,.58,()=>{
          fill(ink,'M-42 -16L4 -29 43 -16 34 24 -29 24Z');
          fill(ice,'M-31 15L-13 -17 -5 -17 1 -5 -5 5 -9 -5 -19 15Z M-10 15L8 -17 16 -17 32 15 21 15 12 -5 1 15Z');
        });
        fill(ink,'M-23 -159L-20 -206H21L23 -159Z');
      });
    }
    function helmet(){
      layer(neck[0]+yaw*9,neck[1]-26,look+tilt*.18-yaw*(.5*cruise+.1*hover)+.034*Math.sin(phase),1,()=>{
        const s=yaw*13;
        poly(ink,-28,-21,-41-13*yaw,-79,-30,-69,-11,-26);
        poly(ink,28,-21,41-13*yaw,-79,30,-69,11,-26);
        poly(peach,-28,-23,-39-13*yaw,-73,-18,-32);
        poly(ice,27,-23,40-13*yaw,-72,22,-35);
        fill(shadow,'M-48 -8Q-45 -47 -13 -51L16 -50Q44 -43 49 -12L41 18 21 39 -15 39 -44 14Z',4);
        fill(blue,'M-47 -12Q-37 -49 -10 -49L22 -45 40 -16 14 19 -22 27 -43 4Z');
        fill(iris,'M-45 -14Q-34 -50 -7 -48H15L-14 -19Z');
        fill(light,'M-43 -18Q-32 -49 -7 -48L9 -46 -17 -37 -26 -23Z');
        line(sun,2.5,'M-46 -12Q-37 -45 -7 -50');
        line(ice,2,'M14 -49Q42 -41 48 -9L40 15');
        fill(reflected(-48,-50,98,88),'M-48 -8Q-45 -47 -13 -51L16 -50Q44 -43 49 -12L41 18 21 39 -15 39 -44 14Z');
        poly(ink,-39+s*.55,-6,-18+s,-18,29+s*.65,-16,42+s*.45,-5,22+s,20,3+s,33,-20+s,22);
        poly('#13548a',-31+s,-4,-14+s,-13,27+s,-11,16+s,4,-12+s,12);
        poly(ice,-30+s,-5,-10+s,-11,26+s,-9,4+s,0,-17+s,3);
        glow(s,-5,48,'#32dcff',.85,.28);
        poly('#e9ffff',s-19,-6,s+20,-8,s-6,-3);
        bearing([-yaw*40,7],11*Math.abs(yaw)+.03);
      });
    }
    const farSide=yaw>0?1:-1;
    leg(farSide);arm(farSide);
    layer(...place(-yaw*65,-132),tilt,1,()=>{
      for(const i of [-1,1]){
        const x=i*23;
        plume(x,81,thrust,time+i*.08,.63,true,(p.vector||0)+yaw*.21);
        layer(x,0,0,1,()=>{
          fill(ink,'M-19 77L-22 -37 -18 -65 12 -75 24 -36 17 77Z',3);
          fill(blue,'M-17 53L-18 -48 10 -60 7 42Z');
          fill(iris,'M-14 -46L4 -55 -12 23Z');
          line(fire,7,'M-17 -20L19 -30');line(ice,3,'M-17 68H16');
        });
      }
    });
    leg(-farSide);
    chassis();
    // Wind travels along the fabric, with the free end lagging the collar.
    layer(...neck,tilt,1,()=>{
      const d=-yaw,tail=157+44*flight;
      for(let i=0;i<21;i++){
        function knot(j){
          const t=j/21;
          return [d*(8+t*tail),t*(20-55*flight)+Math.sin(t*7-time*4.4)*18*t-13*Math.sin(t*3+time*2.5)*t];
        }
        const [x,y]=knot(i),[u,v]=knot(i+1);
        const size=29-i*1.13;
        poly(i<7?'#da3153':'#fa493e',x,y-7,u+d,v-7,u+d,v+size-6,x,y+size-5);
        poly(peach,x,y-7,u+d,v-7,u+d,v-5,x,y-4);
      }
    });
    helmet();
    layer(...neck,tilt,1,()=>{
      fill('#b32858','M-39 1L-15 13 34 5 39 13 -2 31 -41 18Z',3);
      fill(fire,'M-40 0L-4 9 37 4 19 17 -9 22 -39 13Z');
      line(peach,3,'M-37 3L-9 12 14 10');
    });
    drawLoad();
    arm(-farSide);
  }
  return {layer,bloom:glow,engine,booster,tank,nose,rack,foundation,robot,cell,spark};
}
