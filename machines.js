// Art is stored as two transparent atlases. The coordinates below are the
// actual bearing centres, in atlas pixels, measured on each individual part.
export const clamp=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(t){t=clamp(t);return t*t*(3-2*t)}
const paint=['aerial','lander'].map(name=>{
  const img=new Image();
  img.src=new URL('./assets/'+name+'.webp',import.meta.url);
  return img;
});
export const ready=Promise.all(paint.map(img=>img.decode()));
const atlas={
  head:[0,44,9,352,373,226,296],
  core:[0,490,0,258,411,608,317],
  pack:[0,840,0,400,365,1045,128],
  upper:[0,106,417,206,397,219,516,192,757],
  fore:[0,537,414,162,396,607,468,601,778],
  hand:[0,909,420,256,394,1060,470],
  thigh:[0,103,827,202,426,232,895,186,1207],
  shin:[0,536,823,162,430,608,876,601,1216],
  boot:[0,845,898,365,314,1106,1040],
  nose:[1,192,28,225,585,309,592],
  tank:[1,804,25,268,595,942,606],
  base:[1,14,740,578,446,308,1171],
  rack:[1,631,945,622,185,940,965]
};
const point=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const angle=(x,y)=>Math.atan2(-x,y);
const off=(a,x,y,r)=>[a[0]+x*Math.cos(r)-y*Math.sin(r),a[1]+x*Math.sin(r)+y*Math.cos(r)];
// Two-link inverse kinematics. Choose the outside solution at the elbow,
// and the forward solution at the knee. Allow foreshortening in depth.
function joint(a,b,l1,l2,pole,depth=1){
  const x=b[0]-a[0],y=b[1]-a[1],d=Math.max(.1,Math.hypot(x,y));
  const along=(l1*l1-l2*l2+d*d)/(2*d);
  const side=pole*depth*Math.sqrt(Math.max(0,l1*l1-along*along));
  return [a[0]+(along*x-side*y)/d,a[1]+(along*y+side*x)/d];
}
export function studio(ctx){
  ctx.imageSmoothingEnabled=true;
  function layer(x,y,r,s,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);draw();ctx.restore();
  }
  function part(name,position,r,sx,sy=sx){
    const [id,x,y,w,h,u,v]=atlas[name];
    ctx.save();ctx.translate(...position);ctx.rotate(r);ctx.scale(sx,sy);
    ctx.drawImage(paint[id],x,y,w,h,x-u,y-v,w,h);
    ctx.restore();
  }
  function link(name,a,b,width,mirror){
    const [,,,,,x,y,u,v]=atlas[name],dx=b[0]-a[0],dy=b[1]-a[1];
    const sy=Math.hypot(dx,dy)/Math.hypot(u-x,v-y);
    part(name,a,angle(dx,dy)-angle((u-x)*width*mirror,(v-y)*sy),width*mirror,sy);
  }
  function bloom(x,y,r,c,alpha=1,aspect=1){
    if(alpha<=.001)return;
    ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);ctx.globalAlpha*=clamp(alpha);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,c);g.addColorStop(.34,c+'77');g.addColorStop(1,c+'00');
    ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
  }
  function jet(x,y,power,time,scale,cool=false,vector=0){
    if(power<.01)return;
    layer(x,y,vector,scale,()=>{
      ctx.globalCompositeOperation='lighter';
      const hot=cool?'#309fff':'#ff7343',mid=cool?'#88eeff':'#ffca7b';
      const pulse=.97+.035*Math.cos(43*time)+.026*Math.sin(61*time);
      ctx.globalAlpha*=Math.min(1,power*2);
      bloom(0,13,83,hot,power*.88);
      ctx.scale(.7+.3*power,power*pulse);
      bloom(0,116,64,hot,.68,3.35);
      const g=ctx.createLinearGradient(0,0,0,299);
      g.addColorStop(0,'#ffffff');g.addColorStop(.18,mid);g.addColorStop(.55,hot+'93');g.addColorStop(1,hot+'00');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-32,0);ctx.bezierCurveTo(-19,90,-24,145,0,302);
      ctx.bezierCurveTo(26,145,18,90,32,0);ctx.fill();
      for(let i=0;i<4;i++)bloom(0,18+i*40,21-i*3,'#fffbef',1-i*.21,2.6);
      for(let i=1;i<13;i++){
        const a=(i*.83+time*1.64)%1;
        ctx.fillStyle=mid;ctx.globalAlpha=.75*(1-a);
        ctx.fillRect(Math.sin(i*1.77)*(32+27*a),20+263*a,1.7,8);
      }
    });
  }
  function rack(){
    bloom(809,702,222,'#03081a',.98,.135);
    part('rack',[815,640],0,.55,.46);
  }
  function foundation(x){
    // The left landing strut projects over the edge of the ridge.
    part('rack',[x,697],0,.49,.27);
    bloom(x,735,171,'#020b1e',.91,.102);
  }
  function engine(x,y,fire,time){
    jet(x,y-30,fire,time,1.08);
    part('base',[x,y],0,.422,.445);
  }
  function tank(x,y){
    part('tank',[x,y],0,.46,.321);
    // Recessed mission insignia.
    layer(x-7,y-95,0,.62,()=>{
      ctx.fillStyle='#172a44';ctx.globalAlpha*=.86;
      ctx.fill(new Path2D('M-34 21 -12 -20 -4 -20 2 -7 -4 4 -9 -10 -23 21Z M-11 21 10 -20 18 -20 34 21 23 21 13 -8 0 21Z'));
    });
  }
  function nose(x,y){part('nose',[x,y],0,.555,.392)}
  function robot(p,drawLoad){
    const {lean,bend,turn,hold,gripX,gripY,flight,fire,time,look}=p;
    const face=turn>0?1:-1,mirror=-face;
    const hover=p.hover||0,cruise=flight*(1-hover);
    const yaw=Math.tanh(2.8*turn);
    const mode=1-Math.abs(yaw);
    const stance=flight?face:yaw;
    const hip=[534+lean*.68,437+bend-7*flight];
    const tilt=lean*.0056+yaw*(.04+.13*cruise);
    const phase=time*3.7;
    const neck=off(hip,0,-171,tilt);
    const jets=off(hip,-yaw*(62+flight*20),-117,tilt);
    const kneeLift=9*Math.sin(phase)*hover;
    function leg(side){
      const root=off(hip,side*29,-1,tilt*.36);
      const led=side===face;
      const ankle=point([534+side*75,674],
        [534+side*41-face*(led?1:58)*cruise+side*12*hover,
         651-(led?61:9)*cruise-(led?32:0)*hover+side*kneeLift],flight);
      const knee=joint(root,ankle,124,126,-stance-side*mode*.45,.64+.15*flight);
      // Feet face outwards during the transfer. Only pitch once airborne.
      const toe=flight>.5?face:side;
      link('thigh',root,knee,.382,-toe);
      link('shin',knee,ankle,.375,-toe);
      const pitch=face*flight*(.39+(led?.17:.41)*cruise);
      if(flight&&fire){
        const heel=off(ankle,-face*5,24,pitch);
        jet(...heel,fire*.84,time+side*.065,.4,true,p.vector||0);
      }
      part('boot',ankle,pitch,-.25*toe,.194);
    }
    function arm(side){
      const front=side!==face;
      const depth=(1-yaw*side)/2;
      const shoulder=off(hip,side*mix(37,43,depth),-139+2*depth,tilt);
      const relaxed=[shoulder[0]+side*(mix(72,34,depth)+Math.sin(phase)*hover*6),
        shoulder[1]+mix(183,206,depth)-26*hover];
      const folded=front?[hip[0]-face*195,hip[1]+16]:[hip[0]+face*128,hip[1]-186];
      // Each wrist stays on its own side of the load as the torso turns.
      const wrist=point(point(relaxed,folded,cruise),
        [gripX+side*(48-10*depth),gripY+mix(-17,12,depth)],hold);
      const elbow=joint(shoulder,wrist,111,113,-side,mix(.32+.25*hold,.8,depth));
      link('upper',shoulder,elbow,.405,side);
      link('fore',elbow,wrist,.365,side);
      const handTilt=side*(1.29*hold+.18)+face*(front?.4:-2.04)*cruise;
      part('hand',wrist,handTilt,.166*side,.166);
    }
    leg(face);
    arm(face);
    const jetAngle=tilt+face*flight*.11+(p.vector||0);
    for(const i of [-1,1]){
      const nozzle=off(jets,i*25,78,tilt);
      jet(...nozzle,fire,time+i*.07,.69,true,jetAngle);
    }
    part('pack',jets,tilt,.42*mirror,.42);
    leg(-face);
    part('core',hip,tilt,.62*mirror,.567);
    const head=off(neck,face*3,-4,tilt);
    const pitch=look+tilt*.28-face*(.11*hover+.49*cruise)+.055*Math.sin(phase*.56);
    part('head',head,pitch,.24*mirror,.235);
    const eye=off(head,face*19,-19,pitch);
    bloom(...eye,20,'#6ae9ff',.73+.23*Math.cos(phase),.43);
    drawLoad();
    arm(-face);
  }
  return {rack,foundation,engine,tank,nose,robot,bloom,layer};
}
