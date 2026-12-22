// Paint the ridge, orbit, assembly and reflected light in one camera.
// World units are shared with the robot rig. y=700 is the apron.
export function landscape(canvas,planet,redraw){
  const ctx=canvas.getContext('2d');
  const plate=document.createElement('canvas');
  const rig=document.createElement('canvas');
  const paint=rig.getContext('2d');
  const image=new Image();
  let w,h,scale,x,y,small,top,ready=false;
  const ripple=Array.from({length:54},(_,i)=>Math.sin(i*89)*Math.cos(i*39));
  function resize(){
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    const ratio=Math.min(2,1740/canvas.clientWidth,1300/canvas.clientHeight,devicePixelRatio||1);
    const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
    const portrait=window.matchMedia('(max-width:760px)').matches;
    if(width===w&&height===h&&small===portrait)return;
    small=portrait;
    w=canvas.width=plate.width=width;
    h=canvas.height=plate.height=height;
    scale=Math.min(w*(small ? .00082:.00041),h*(small ? .00095:.0007));
    x=w*(small ? .544:.756)-500*scale;
    y=.891*h-700*scale;
    top=Math.max(780,Math.ceil(y/scale));
    // Cache the hardware near display size, with a little oversampling for small lettering.
    const resolution=Math.min(1.12,scale*1.45);
    rig.width=Math.ceil(1200*resolution);
    rig.height=Math.ceil((top+760)*resolution);
    paint.setTransform(resolution,0,0,resolution,220*resolution,top*resolution);
    prepare();
  }
  function prepare(){
    if(!ready||!w)return;
    const width=small ? w*1.84:w;
    plate.getContext('2d').drawImage(image,w-width,0,width,h);
    redraw();
  }
  image.onload=()=>{ready=true;prepare()};
  image.src='assets/observatory.webp';
  function light(x,y,r,aspect,color,alpha){
    if(alpha<.005)return;
    ctx.save();
    ctx.translate(x,y);ctx.scale(1,aspect);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=alpha;
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(.28,color+'62');g.addColorStop(1,color+'00');
    ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
  }
  function frame(t,launch,art){
    if(!w||!ready)return;
    ctx.drawImage(plate,0,0);
    const size=small?Math.min(w*1.24,h*1.64):Math.min(w*.77,h*1.18);
    ctx.save();
    ctx.translate(w*(small ? .675:.806),h*(small ? .125:.138));
    ctx.rotate(-.36652);ctx.globalAlpha=.89;
    ctx.drawImage(planet,-size/2,-size*.3125,size,size*.625);
    ctx.restore();
    const flame=Math.min(1,launch*3,Math.max(0,1.73-launch)*1.36);
    paint.clearRect(-220,-top,1200,top+760);
    // The flight arc must clear the viewport even on tall tablets.
    art((top+700)/1480);
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    // The shallow viewing angle compresses the reflected sky and machinery.
    ctx.save();
    ctx.translate(0,701);ctx.scale(1,-.35);ctx.translate(0,-700);
    ctx.globalAlpha=.29;ctx.drawImage(rig,-220,-top,1200,top+760);
    ctx.restore();
    for(let i=0;i<ripple.length;i++){
      const d=i*3;
      const a=ripple[i];
      ctx.globalAlpha=(.22+.15*a)*(1-i/54);
      ctx.drawImage(rig,0,(top+697-d*2.84)*rig.height/(top+760),rig.width,3,-220+a*i*.45,701+d,1200,1.5+a);
    }
    ctx.globalAlpha=1;
    light(232,669,405,.72,'#ff7340',flame*.64);
    ctx.drawImage(rig,-220,-top,1200,top+760);
    // Long low highlights travel across the suit in front of the setting sun.
    const sun=(w*(small ? .635:.802)-x)/scale;
    light(sun,599,405,.45,'#fc7749',.31);
    light(sun,596,470,.065,'#ff9c59',.18);
    light(320+100*Math.sin(t*.31),642,426,.14,'#d88acf',.15);
    light(628+110*Math.sin(t*.4),677,320,.067,'#ec94bb',.23);
    light(241,720,202,1.1,'#fd7c28',flame*.94);
    light(221,701,421,.045,'#ffb667',flame*.96);
    // The service conduit crosses the foreground and disappears into the grate.
    ctx.beginPath();ctx.moveTo(860,694);ctx.bezierCurveTo(890,743,660,702,567,741);
    ctx.bezierCurveTo(490,771,392,700,309,707);
    ctx.strokeStyle='#111029';ctx.lineWidth=6;ctx.stroke();
    ctx.translate(0,-3);ctx.lineWidth=1.4;ctx.strokeStyle='#b05c7e';ctx.stroke();
    ctx.restore();
    const mast=w*(small ? .917:.955);
    light(mast,h*.455,w*.036,1,'#ff5d21',.54+.42*Math.cos(t*3.6));
  }
  return {paint,frame,resize};
}
