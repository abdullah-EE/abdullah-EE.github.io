// Rig coordinates are in apron units, with Y pointing down.
export const clamp=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(t){t=clamp(t);return t*t*(3-2*t)}
const ink='#0c1029',ice='#95eaff',sun='#fff1b3';
const paths=new Map();
function shape(d){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  return paths.get(d);
}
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
      // Break up the metal with short, directional flecks, once per surface.
      const c=tile.getContext('2d');
      c.globalCompositeOperation='source-atop';
      let seed=137;
      function rand(){seed=seed*16807%2147483647;return seed/2147483647}
      for(let i=0;i<w*h*.15;i++){
        c.fillStyle=rand()>.53?'#fcdfd90e':'#100f3517';
        c.fillRect(x+w*rand(),y+h*rand(),.3+rand()*1.6,rand()*8);
      }
      stamps.set(name,tile);
    }
    ctx.drawImage(tile,x,y,w,h);
  }
  function layer(x,y,a,s,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);draw();ctx.restore();
  }
  function fill(col,d){
    ctx.fillStyle=col;ctx.fill(shape(d));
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
      const jet=ramp(0,0,0,217,['#ffffe8','#fff3bfeb',cool?'#58eaffc9':'#ff9a4bbb',colour+'60',colour+'00']);
      fill(jet,'M-29 0Q-20 111 0 224Q21 111 28 0Z');
      for(let i=0;i<4;i++){
        const y=(i*49+t*255)%196;
        glow(0,y,23-y*.105,cool?'#59cbff':'#ffb858',.86-y/244,2.1);
      }
      for(let k=0;k<10;k++){
        const a=(k*.716+t*1.7)%1;
        ctx.globalAlpha=1-a;ctx.fillStyle=cool?ice:sun;
        ctx.fillRect(Math.sin(37*k)*(29+34*a),245*a,2,13*a);
      }
    });
  }
// Strips of sky reflected in curved metal, ordered from twilight to sunset.
  function ramp(x,y,u,v,stops){
    const g=ctx.createLinearGradient(x,y,u,v);
    stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));
    return g;
  }
  function metal(r){
    return ramp(-r,0,r,0,['#e5bbed','#7180cf','#374376','#192246','#131d3f',
      '#151634','#191838','#2c214d','#4c2a54','#a45469','#ffbe80']);
  }
  function alloy(r){
    return ramp(-r,0,r,0,['#ccf2ff','#6084c4','#44569a','#383d79','#282e5e',
      '#33285a','#443266','#614376','#97608a','#f39887','#ffdaa5']);
  }
  function seam(y,r){
    ctx.fillStyle=ink;ctx.fillRect(-r,y,r*2,3);
    ctx.fillStyle=alloy(r);ctx.fillRect(-r,y+3,r*2,1.7);
  }
  function lamp(x,y,a=1){
    glow(x,y,27,'#ff5932',.77*a);
    glow(x,y,32,'#ff8a30',a,.09);
    dot(x,y,2.6,sun);
  }
  function monogram(x,y,s){
    layer(x,y,0,s,()=>fill('#ffd8bc','M-31 15L-13 -17 -5 -17 1 -5 -5 5 -9 -5 -19 15Z M-10 15L8 -17 16 -17 32 15 21 15 12 -5 1 15Z'));
  }
  function foundation(x){
    layer(x,699,0,1,()=>{
      ctx.beginPath();ctx.ellipse(0,0,139,8,0,0,Math.PI*2);
      ctx.fillStyle='#0e0d2bee';ctx.fill();
      line('#e78b81',1.6,'M-140 0Q-56 14 118 4M-107 9L-70 10');
      for(const i of [-1,1]){
        ctx.save();ctx.scale(i,1);
        fill(metal(150),'M74 1L85 -11H107L121 -4 126 1Z');
        lamp(115,-4,.45);ctx.restore();
      }
    });
  }
  function rack(extended){
    glow(820,704,209,'#040622',1,.095);
    // The cradle lowers behind the booster once the controller is clear.
    if(extended>0)layer(815,640,0,1,()=>{
      const y=-150*extended;
      for(const x of [-29,29]){
        ctx.fillStyle='#1c1937';ctx.fillRect(x-3,y,6,-y);
        ctx.fillStyle='#db847e';ctx.fillRect(x+1,y,1.5,-y);
      }
      ctx.fillStyle=metal(36);ctx.fillRect(-36,y,72,8);
      ctx.fillStyle='#f6b589';ctx.fillRect(-36,y,72,1.7);
    });
    layer(815,640,0,1,()=>stamp('bench',-174,-85,350,162,()=>{
      line('#191533',3,'M-130 55Q-74 54 -75 10M-64 14Q-64 92 80 11M79 14Q124 79 127 29');
      fill(metal(165),'M-151 -2H152V8H124V14H-141V6H-151Z');
      for(const x of [-132,113]){
        layer(x,0,0,1,()=>{
          fill(metal(22),'M-16 7H17L12 44 20 57H-23L-17 46Z');
          line('#060c22',5,'M-18 48H16M-24 57H22');
          lamp(0,3);
        });
      }
      line('#f2927e',1.6,'M-151 -2H102M112 -2H153M-107 14H22');
      for(let i=-89;i<110;i+=45){
        ctx.fillStyle='#0b0f28';ctx.fillRect(i,0,30,11);
      }
      line('#825270',1,'M-113 39H95');
      fill(ink,'M98 55V26H147V57Z');
      line('#855772',2,'M98 27H148M111 33V49M115 33V49');
    }));
  }
  function engine(x,y,power,time){
    layer(x,y,0,1,()=>{
      plume(0,-18,power,time,.92);
      stamp('motor',-54,-181,108,184,()=>{
        fill(metal(40),'M-40 -179H40V-69L30 -56H-30L-40 -69Z');
        for(const h of [-174,-153,-88,-73])seam(h,40);
        for(const x of [-27,-15,23,32]){
          ctx.fillStyle='#080d22';ctx.fillRect(x,-146,4,54);
          ctx.fillStyle='#a57991';ctx.fillRect(x+4,-146,1,54);
        }
        line('#b05d7b',2,'M-30 -98L-34 -82 -12 -51M12 -64L30 -52');
        fill(metal(31),'M-17 -61Q-21 -25 -34 -18H34Q19 -31 17 -61Z');
        for(let i=0;i<6;i++)seam(-53+i*6,18+i*i*.41);
        lamp(24,-85,.7);
      });
    });
  }
  function booster(x,y,side,deploy){
    layer(x,y,0,1,()=>{
      ctx.scale(side,1);
      layer(8,-77,-.63*deploy,1,()=>{
        fill(metal(11),'M-8 2L-12 -53Q-1 -13 8 2L4 108H-4Z');
        line('#13162f',4,'M-28 46L0 103M-34 50L2 91');
        line('#f4866c',1.7,'M6 9L3 92');
        layer(0,118,.63*deploy,1,()=>fill(ink,'M-6 -19H5L6 -6 20 -1V5H-18V-1L-5 -8Z'));
      });
      stamp('pod',-25,-161,52,173,()=>{
        fill(metal(18),'M-18 -154Q18 -111 18 -62V-11L13 0H-18Z');
        line('#f3a583',2,'M-18 -154Q16 -104 18 -62V-12');
        for(const h of [-59,-22,-16])seam(h,18);
        line('#8e9dd6',1.8,'M-13 -124V-39');
        lamp(12,-55,.46);
      });
    });
  }
  function tank(x,y){
    layer(x,y,0,1,()=>stamp('tank',-49,-183,98,190,()=>{
      fill(alloy(41),'M-41 -178H41V1H-41Z');
      ctx.fillStyle=metal(41);ctx.fillRect(-41,-169,82,52);
      monogram(0,-142,.89);
      line('#181434',2,'M-35 -171V-10M35 -170V-98');
      line('#ffdbad',2,'M40 -166V-117M40 -72V-21');
      for(const h of [-178,-113,-20,-10])seam(h,41);
      fill(ink,'M-29 -92L-21 -102H21L30 -92V-32L16 -23H-19L-29 -34Z');
      for(let i=-20;i<23;i+=5){
        ctx.fillStyle='#604673';ctx.fillRect(i,-91,2,54);
      }
      line('#ef907e',1.6,'M-25 -100H23L29 -92V-53');
    }));
  }
  function cell(x,y,on,time){
    layer(x,y,0,1,()=>{
      stamp('controller',-32,-70,64,72,()=>{
        fill(metal(28),'M-27 -62L-20 -66H20L27 -60V-6L21 0H-19L-27 -8Z');
        fill('#102138','M-21 -60H20V-7H-21Z');
        for(let i=0;i<4;i++){
          layer(i*5,0,0,1,()=>line('#4f99ad',1.6,'M-15 -58V-49L-9 -43V-23L-15 -17'));
        }
        fill(ink,'M-12 -45H11V-24H-12Z');
        ctx.fillStyle='#eeb491';ctx.font='bold 12px Arial';ctx.fillText('12V',-11,-30);
        for(const x of [-22,21])for(const y of [-60,-7])dot(x,y,2,'#f9bb8d');
      });
      for(let i=0;i<3;i++){
        const lit=on>i*.25;
        ctx.fillStyle=lit?'#b2feff':'#4b4570';ctx.fillRect(-15+i*11,-18,8,6);
      }
      glow(0,-16,50,'#1feaff',on*(.5+.08*Math.sin(time*6)),.38);
    });
  }
  function nose(x,y){
    layer(x,y,0,1,()=>stamp('fairing',-53,-214,106,221,()=>{
      const hull='M-41 0V-76Q-42 -135 -5 -193Q0 -199 5 -193Q42 -135 41 -76V0Z';
      fill(alloy(41),hull);
      ctx.save();ctx.clip(shape(hull));
      ctx.fillStyle=ramp(0,-188,0,-60,['#09235de0','#2240848a','#72367918','#f77a6621']);
      ctx.fillRect(-42,-199,84,200);
      fill(metal(41),'M-43 -95Q-1 -110 43 -95V-70Q0 -83 -43 -69Z');
      line('#ffad81',1.5,'M-42 -71Q0 -84 43 -71');
      ctx.restore();
      line('#acefff',2,'M-40 -89Q-39 -136 -5 -192');
      line('#ffd9a4',2,'M8 -187Q38 -136 40 -88');
      line(ink,2,'M0 -212V-193M-28 -143Q0 -149 28 -143M-38 -115Q-2 -124 38 -115');
      ctx.font='bold 32px Arial';ctx.textAlign='center';ctx.direction='rtl';
      ctx.fillStyle='#ffdfbd';ctx.fillText('عبدالله',-1,-37,65);
      for(const h of [-24,-13,-7])seam(h,41);
      for(const i of [-1,1]){
        layer(i*22,-90,i*.12,1,()=>{
          fill('#080f2a','M-12 -6H12L9 4H-9Z');
          line(ice,1.6,'M-10 -5H9');
        });
      }
      glow(-13,-94,31,'#39ceff',.53,.22);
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
        ctx.scale(w/31,Math.hypot(dx,dy)/123);
        stamp(lower?(leg?'shin':'forearm'):'upper',-37,-14,74,153,()=>{
          fill(metal(12),'M-12 2H11V126H-12Z');
          line('#19132d',4,'M-7 -2Q-32 24 -14 97L-10 124M7 6Q31 29 14 92L9 124');
          line('#c06e7b',2,'M12 19L14 104');
          if(lower){
            fill(metal(22),'M-14 10Q-30 28 -18 66L-12 105 3 115 11 100Q23 67 21 24L14 10Z');
            fill(alloy(25),'M-18 16Q-32 35 -15 75L-7 90 -7 49 4 23Z');
            line('#e29381',2,'M19 21Q24 46 12 86M9 93L4 107');
            line('#070f27',2,'M-20 52L-6 66M-18 60L-7 70M-15 69L-7 77');
          }else{
            fill(metal(26),'M-18 2Q-34 20 -21 74L-13 98 2 105 16 91Q33 40 18 2Z');
            fill(alloy(25),'M-18 7Q-33 26 -22 66L-7 84 -4 41 13 11Z');
            line('#fc976f',2,'M21 16Q29 46 17 85');
            line(ink,2,'M-23 53L-9 65 0 32M-23 61L-9 74');
          }
          for(const i of [105,112,119])seam(i,12);
        });
      });
    }
    function bearing(a,r){
      layer(...a,0,r/20,()=>stamp('servo',-23,-23,46,46,()=>{
        dot(0,0,20,metal(20));dot(0,0,15,ink);
        dot(0,0,11,alloy(11));dot(0,0,7,ink);
        line('#e39b99',2,'M12 -14Q23 -4 16 8');
      }));
    }
    function leg(side){
      const origin=place(side*26,-4);
      const leading=(1+side*yaw)/2;
      const ankle=[534+side*59-flight*(side*27+yaw*(1-leading)*60*cruise),
        674-flight*(22+leading*(55*cruise+31*hover)+hover*side*9*Math.sin(phase))];
      const knee=hinge(origin,ankle,127,-yaw*.6-side*.4*(1-Math.abs(yaw)));
      link(origin,knee,34,false,true);link(knee,ankle,30,true,true);bearing(knee,18);
      const pitch=yaw*flight*(.42+.43*cruise);
      plume(ankle[0],ankle[1]+18,flight*thrust*.9,time+side*.072,.33,true,p.vector||0);
      layer(...ankle,pitch,1,()=>{
        ctx.scale(side,1);
        fill(metal(20),'M-14 -10H9L19 6 41 16 45 26H-19L-18 8Z');
        fill(ink,'M-20 16L38 15 47 21V26H-21Z');
        bearing([0,-3],12);
      });
    }
    function arm(side){
      const shoulder=place(side*(60-Math.abs(yaw)*14),-137);
      const near=(1-yaw*side)/2;
      const x=shoulder[0]+side*(28+15*hover+4*Math.sin(phase))+yaw*17;
      const y=shoulder[1]+194-23*hover+side*6*yaw;
      const span=p.gripWidth||45;
      const wrist=[mix(mix(x,hip[0]+side*159,cruise),gripX+side*span,hold),
        mix(mix(y,hip[1]+mix(-172,25,near),cruise),gripY+side*6,hold)];
      const elbow=hinge(shoulder,wrist,112,-side*(.44+.3*hold));
      link(shoulder,elbow,22,false,false);
      link(elbow,wrist,24,true,false);bearing(elbow,14);
      layer(...shoulder,-side*.23,1,()=>stamp('shoulder',-38,-39,76,76,()=>{
        dot(0,1,26,metal(26));
        fill(alloy(30),'M-31 2Q-29 -34 -4 -33Q23 -33 31 0L22 14Q12 -7 -19 0L-30 9Z');
        line('#93d9ff',2,'M-31 2Q-26 -31 -6 -32');
        fill('#931541','M-31 0Q-1 -12 29 -5L30 3Q-1 -4 -30 9Z');
        line('#ffad83',2,'M12 -29Q28 -20 31 2');
        bearing([2,9],13);
      }));
      layer(...wrist,side*(.1+hold*1.14+cruise*.35),1,()=>{
        fill(metal(14),'M-12 -6L10 -7 14 10 9 21H-11L-13 10Z');
        for(let i=0;i<4;i++){
          layer(i*6-10,17,(i-1)*(.16-.14*hold),1,()=>{
            fill(ink,'M0 0H6V12L3 19H0L-1 9Z');
            line('#a7768c',1.5,'M1 1L1 8 0 14');
          });
        }
      });
    }
    function chassis(){
      layer(...hip,tilt,1,()=>{
        fill(ink,'M-36 -170H35L48 -123 29 -62 40 -8 22 16H-22L-40 -8 -30 -64 -45 -135Z');
        stamp('suit',-63,-204,126,229,()=>{
          for(let i=-80;i<-24;i+=11)seam(i,31);
          line('#c56972',2,'M36 -98L28 -57 33 -28');
          fill(metal(43),'M-42 -32Q-8 -22 41 -33L46 -5 18 15H-22L-45 -4Z');
          fill(alloy(54),'M-53 -132Q-59 -172 -11 -175H21Q55 -168 55 -134L34 -83 4 -64 -33 -81Z');
          fill(metal(55),'M-51 -139Q-6 -146 54 -139L36 -90 8 -72 -32 -88Z');
          line('#0a1328',4,'M-46 -114L-30 -94 5 -78 28 -92M-42 -19Q0 -7 43 -19');
          line('#a084aa',2,'M-49 -147Q-22 -157 19 -148M-30 -91L-6 -79');
          line('#ffae7a',2,'M52 -138L38 -87 19 -74M38 -29L44 -7');
          fill(metal(20),'M-20 -154V-201H19V-154Z');
        });
        monogram(yaw*14,-122,.52);
        glow(yaw*14,-120,27,'#fea967',.32);
      });
    }
    function helmet(){
      layer(neck[0]+yaw*10,neck[1]-35,look+tilt*.18-yaw*(.5*cruise+.1*hover)+.027*Math.sin(phase),1,()=>{
        stamp('helmet',-44,-49,88,98,()=>{
          fill(alloy(36),'M-36 -8Q-34 -43 0 -43Q35 -42 36 -5L31 23 16 39H-17L-31 22Z');
          line('#86d9ff',2,'M-34 -13Q-27 -43 4 -42');
          line('#ffb985',2,'M31 -20L36 -4 31 21 17 37');
          line(ink,2,'M-32 16Q-2 25 33 17M-22 28Q0 34 22 28');
        });
        // Anchor the reflected horizon inside the visor as the head turns.
        layer(yaw*9,0,0,1,()=>{
          const glass='M-30 -7Q-27 -25 1 -24Q28 -24 31 -9L26 7 11 27H-12L-27 10Z';
          fill(ramp(0,-24,0,25,['#100e2e','#1a3975','#3074ac','#d97c85','#37204a','#130e2c','#131129']),glass);
          line('#0e102d',3,glass);
          line('#ffca92',2,'M-25 2Q-7 -2 27 1');
          line('#94e9ff',2,'M-26 -12Q-14 -19 8 -19');
          glow(-10,-9,23,'#5abbff',.54,.46);
        });
        bearing([-yaw*33,5],10*Math.abs(yaw)+.03);
      });
    }
    const farSide=yaw>0?1:-1;
    leg(farSide);arm(farSide);
    layer(...place(-yaw*49,-131),tilt,1,()=>{
      for(const i of [-1,1]){
        const x=i*18;
        plume(x,78,thrust,time+i*.08,.52,true,(p.vector||0)+yaw*.21);
        layer(x,0,0,1,()=>{
          fill(metal(16),'M-14 77V-44Q0 -65 15 -43V77Z');
          seam(56,15);seam(65,15);
          line('#0f1333',3,'M0 -38V-89M8 -35V-63');
          lamp(0,-40,.7+.28*Math.cos(time*5));
        });
      }
    });
    leg(-farSide);
    chassis();
    // A narrow maroon ribbon in the colours of Abdullah's wrestling kit.
    layer(...neck,tilt,1,()=>{
      const d=-yaw,tail=142+47*flight;
      function knot(j){
        const t=j/29;
        return [d*(8+t*tail),t*(23-58*flight)+Math.sin(t*7-time*4.4)*17*t-15*Math.sin(t*3+time*2.5)*t];
      }
      for(let i=0;i<29;i++){
        const [x,y]=knot(i),[u,v]=knot(i+1);
        const size=20-i*.54;
        poly(i===7?'#ffdac0':i<13?'#791439':'#af244a',x,y-6,u+d,v-6,u+d,v+size-6,x,y+size-5);
        poly('#fa987a',x,y-7,u+d,v-7,u+d,v-5,x,y-5);
      }
    });
    helmet();
    layer(...neck,tilt,1,()=>{
      fill(ramp(-31,0,31,0,['#ec7777','#9b1b46','#520e34','#ea5153']),'M-33 2L-7 8 31 0 33 11 0 21 -32 12Z');
    });
    drawLoad();
    arm(-farSide);
  }
  return {layer,bloom:glow,engine,booster,tank,nose,rack,foundation,robot,cell,spark};
}
