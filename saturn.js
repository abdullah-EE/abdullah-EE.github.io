// Prepaint the ring system, limb lighting and gas bands once. Only the
// atmospheric layer moves. The rings occult the lower hemisphere.
export function saturn(canvas) {
  canvas.width=960;
  canvas.height=600;
  const context=canvas.getContext('2d');
  const layer=(w,h)=>{
    const element=document.createElement('canvas');
    element.width=w;
    element.height=h;
    return element.getContext('2d');
  };
  const rings=layer(960,600);
  const clouds=layer(1024,440);
  const light=layer(440,440);
  const radius=220;
  const disk=new Path2D();
  disk.arc(radius,radius,radius,0,2*Math.PI);
  let seed=15;
  function random(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  rings.translate(480,300);
  rings.scale(1,.27);
  for(let r=263;r<475;r+=.62){
    if(r>384&&r<398||r>451&&r<455)continue;
    rings.globalAlpha=(.3+random()*.68)*(r<306?.3:r>459?.48:1);
    rings.strokeStyle=r<309?'#ac8ade':r<375?'#ffe5c6':r<401?'#c3abc0':'#c1c7fb';
    rings.beginPath();
    rings.arc(0,0,r,0,Math.PI*2);
    rings.stroke();
  }
  const bands=clouds.createLinearGradient(0,0,0,440);
  ['#7474ae','#c299bd','#e9a982','#ffe1bb','#c5817b','#fad7a5','#f2b790','#9676a8','#575f9e'].forEach((color,i)=>bands.addColorStop(i/8,color));
  clouds.fillStyle=bands;
  clouds.fillRect(0,0,1024,440);
  for(let y=0;y<440;y+=.8){
    clouds.strokeStyle=random()>.52?'#fff4cd':'#543367';
    clouds.globalAlpha=random()*.24;
    clouds.beginPath();
    for(let x=0;x<=1024;x+=4){
      const wave=Math.sin(x*Math.PI/128+y*.08)+Math.sin(x*Math.PI/64+y*.07);
      clouds.lineTo(x,y+wave*.86);
    }
    clouds.stroke();
  }
  for(let i=0;i<72;i++){
    clouds.fillStyle=i%2?'#fff6db':'#6d4381';
    clouds.globalAlpha=.13;
    clouds.beginPath();
    clouds.ellipse(42+random()*940,45+350*random(),4+random()*32,1+random()*4,0,0,2*Math.PI);
    clouds.fill();
  }
  const shade=light.createRadialGradient(83,80,5,88,92,365);
  ['#fff7cd50','#ffe7ce22','#8a61872b','#201b51a3','#0b1237fa'].forEach((color,i)=>shade.addColorStop(i/4,color));
  light.fillStyle=shade;
  light.fill(disk);
  light.clip(disk);
  light.strokeStyle='#19143961';
  light.lineWidth=18;
  light.beginPath();
  light.ellipse(236,190,375,97,0,0,Math.PI);
  light.stroke();
  const rim=light.createRadialGradient(220,220,195,220,220,220);
  rim.addColorStop(0,'#98c3ff00');
  rim.addColorStop(.9,'#90caff37');
  rim.addColorStop(1,'#c3dfefad');
  light.fillStyle=rim;
  light.fill(disk);
  let previous=-1;
  return seconds=>{
    if(seconds-previous<1/32)return;
    previous=seconds;
    context.clearRect(0,0,960,600);
    context.drawImage(rings.canvas,0,0);
    context.save();
    context.translate(260,80);
    context.clip(disk);
    const x=seconds*35%1024;
    context.drawImage(clouds.canvas,-x,0);
    if(x>584)context.drawImage(clouds.canvas,1024-x,0);
    context.drawImage(light.canvas,0,0);
    context.restore();
    context.drawImage(rings.canvas,0,300,960,300,0,300,960,300);
  };
}
