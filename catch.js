// Coordinates in a 2x detail view of the painting beginning at (900,320).
// The elbow, wrist, fingertips and helmet rotate about the painted bearings.
const helmet=new Path2D('M479 381C389 327 379 215 435 152 Q527 32 687 90L699 119 705 172 680 217 660 222 630 239 610 262 612 284 546 387Q518 418 477 387Z');
const arm=new Path2D('M300 488Q310 484 323 502 Q371 546 426 564Q447 572 457 588Q478 604 474 639L446 649 462 683Q451 693 404 662 Q367 643 338 600L271 543 267 526Z');
const hand=new Path2D('M298 492 Q304 518 269 526 L183 502 167 493 149 463 130 451 126 413 120 406 125 395 121 372 Q127 370 135 384 L146 368 150 372 138 410 153 436 161 437 174 412 192 392 199 393 193 410 180 418 179 437 199 422 Q218 416 205 431 L196 437 197 448 224 454 239 447 242 435 226 404 230 377 Q238 373 245 397L264 435 Q294 457 291 476Z');
const fingers=new Path2D('M157 446L174 412 192 392 199 393 193 410 180 418 179 437 199 422 Q218 416 205 431 L196 437 199 459Z');

const turn=([x,y],[u,v],a)=>[u+(x-u)*Math.cos(a)-(y-v)*Math.sin(a),v+(x-u)*Math.sin(a)+(y-v)*Math.cos(a)];
const elbow=[464,640],wrist=[296,513],stone=[191,362];
const ease=t=>t*t*(3-2*t);
const clamp=t=>Math.min(1,Math.max(0,t));
const at=(t,a,b)=>ease(clamp((t-a)/(b-a)));
function grip(angle,bend){return turn(turn(stone,wrist,bend),elbow,angle)}

// Orthographic projection. Translation follows a parabola between release
// and contact. Rigid rotation is independent of the flight path.
export function crystal(c,x,y,size,spin){
  c.save();c.translate(x,y);c.scale(size,size);
  const phi=.7854+spin, tilt=.36+.18*Math.sin(spin);
  const vertices=[];
  for(let i=0;i<4;i++){
    const a=phi+i*Math.PI/2;
    vertices.push([40*Math.cos(a+.7854),40*Math.sin(a+.7854)*Math.sin(tilt)]);
  }
  function face(points,top,base){
    const g=c.createLinearGradient(-15,-30,14,32);
    g.addColorStop(0,top);g.addColorStop(1,base);
    c.beginPath();points.forEach(([a,b])=>c.lineTo(a,b));c.closePath();
    c.fillStyle=g;c.fill();c.strokeStyle='#ffe092';c.lineWidth=1.3;c.stroke();
    c.save();c.clip();
    c.fillStyle='#ffb74470';
    for(let j=0;j<66;j++)c.fillRect(39*Math.sin(39*j),38*Math.cos(j*31),3,1.4);
    c.restore();
  }
  for(let i=0;i<4;i++){
    const [a,b]=vertices[i],[u,v]=vertices[(i+1)%4];
    if(a<u)continue;
    face([[a,b-26],[u,v-26],[u,v+26],[a,b+26]],a+u>0?'#ffdf5f':'#ff9217',a+u>0?'#fc670c':'#ba3108');
  }
  face(vertices.map(([a,b])=>[a,b-26]),'#fff69c','#ff9e16');
  c.restore();
}
export function puppet(canvas,target){
  const ctx=canvas.getContext('2d'),art=new Image();
  let ready=false,phase=0,elapsed=0;
  // Cache the small area of distant sky uncovered by the moving joints.
  const back=document.createElement('canvas');
  back.width=820;back.height=720;
  const b=back.getContext('2d');
  art.onload=()=>{
    // Soft falloff lets the new sky dissolve into the untouched clouds.
    const sky=b.createLinearGradient(0,245,0,689);
    ['#0d3b86','#193e8a','#244493','#374fa4','#5259a9','#795b9e','#62458b'].forEach((c,i)=>sky.addColorStop(i/6,c));
    function haze(x,y,rx,ry,a,color){
      b.save();b.translate(x,y);b.rotate(a);b.scale(rx,ry);
      const g=b.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);g.addColorStop(.6,color);g.addColorStop(1,color+'00');
      b.fillStyle=g;b.fillRect(-1,-1,2,2);b.restore();
    }
    haze(193,386,186,165,0,'#21438e');
    haze(188,444,151,126,0,'#294696');
    haze(220,488,167,94,.35,'#334da1');
    haze(318,548,168,88,.59,'#4554a6');
    haze(370,603,144,87,.64,'#6658a1');
    haze(422,652,91,55,.62,'#765ba0');
    haze(511,358,104,93,0,'#254499');
    b.fillStyle=b.strokeStyle=sky;b.lineWidth=8;b.lineJoin='round';
    b.fill(helmet);b.stroke(helmet);
    b.save();
    b.clip(helmet);
    const blue=b.createLinearGradient(400,80,500,374);
    blue.addColorStop(0,'#073879');blue.addColorStop(1,'#244395');
    b.fillStyle=blue;b.fillRect(350,0,440,440);
    b.restore();
    b.save();
    b.clip(new Path2D('M581 337L585 242 672 174 676 260 634 347 609 348Z'));
    b.drawImage(art,900,320,410,360,0,0,820,720);
    b.restore();
    // Keep the original socket and its bearing in front of the sky.
    b.save();
    b.clip(new Path2D('M452 585Q484 574 503 589L513 647Q486 690 450 674L426 652Z'));
    b.drawImage(art,900,320,410,360,0,0,820,720);
    b.restore();
    ready=true;
  };
  art.src='assets/ridge19.webp';
  function paint(path){
    ctx.save();ctx.clip(path);ctx.drawImage(art,900,320,410,360,0,0,820,720);ctx.restore();
  }
  function rotate([x,y],angle){ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y)}
  function light(x,y,r,color,strength){
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(.39,color+'66');gradient.addColorStop(1,color+'00');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=strength;
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
  }
  function step(dt,still,leaving=false){
    elapsed+=dt;
    phase=still?0:(phase+dt)%5.6;
    if(!ready||still){ctx.clearRect(0,0,820,720);target.style.translate='';return}
    const t=phase;
    // Sample the same joint curves at release and catch, including idle motion.
    function pose(t){
      const prep=at(t,.32,.79)-at(t,.79,1.19);
      const lift=at(t,.79,1.31)-at(t,1.64,2.38);
      const impact=at(t,2.32,2.57)-at(t,2.57,3.22);
      const idle=.026*Math.sin((elapsed-phase+t)*2.2);
      const angle=.304*lift-.14*prep-.106*impact+idle;
      const bend=-angle*.83+.09*(at(t,.9,1.25)-at(t,2.13,2.48));
      return {angle,bend,lift,impact};
    }
    const {angle,bend,lift,impact}=pose(t);
    const u=clamp((t-1.16)/1.17),flight=4*u*(1-u);
    const position=grip(angle,bend);
    const release=pose(1.16),contact=pose(2.33);
    const start=grip(release.angle,release.bend),end=grip(contact.angle,contact.bend);
    const [x,y]=flight>0?[start[0]*(1-u)+end[0]*u-25*flight,start[1]*(1-u)+end[1]*u-170*flight]:position;
    ctx.clearRect(0,0,820,720);ctx.drawImage(back,0,0);
    ctx.save();rotate([637,214],.25*flight+.053*lift-.024*impact+.018*Math.sin(elapsed*1.7));paint(helmet);ctx.restore();
    ctx.save();rotate(elbow,angle);paint(arm);
    rotate(wrist,bend);paint(hand);ctx.restore();
    light(x,y,160,'#ff6929',.5);
    light(x,y,55,'#ffb32e',.5);
    if(!leaving)crystal(ctx,x,y,1,2*Math.PI*u);
    ctx.save();rotate(elbow,angle);rotate(wrist,bend);paint(fingers);ctx.restore();
    paint(new Path2D('M438 657Q456 625 488 640Q503 657 486 670Q454 689 438 657Z'));
    light(459,289-40*flight,68,'#ff8e39',.18+.12*flight);
    light(...position,150,'#ff7935',.17*(1-flight));
    target.style.translate=((x-191)*canvas.clientWidth/820)+'px '+((y-362)*canvas.clientHeight/720)+'px';
  }


  return {step};
}
