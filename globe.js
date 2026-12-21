const RAD=Math.PI/180;
const cameraLatitude=39*RAD;
const sinLat=Math.sin(cameraLatitude),cosLat=Math.cos(cameraLatitude);
const places=[
  {name:'DOHA',lat:25.29*RAD,lon:51.53*RAD,side:1},
  {name:'ESPOO',lat:60.21*RAD,lon:24.66*RAD,side:-1}
];

export function globe(canvas){
  const size=innerWidth<=760?300:440;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  const frame=ctx.createImageData(size,size);
  const rows=new Int32Array(size*size),columns=new Uint16Array(size*size);
  const light=new Uint8Array(size*size);
  const textureImage=new Image();
  let texture,last=-1;
  const mapWidth=1024,mapHeight=512,radius=size*.48;

  textureImage.onload=()=>{
    const map=document.createElement('canvas');
    map.width=mapWidth*2;map.height=mapHeight;
    const c=map.getContext('2d');
    c.drawImage(textureImage,0,0,mapWidth,mapHeight);
    c.drawImage(textureImage,mapWidth,0,mapWidth,mapHeight);
    texture=c.getImageData(0,0,map.width,map.height).data;
    for(let y=0;y<size;y++){
      const v=(size/2-y-.5)/radius;
      for(let x=0;x<size;x++){
        const u=(x+.5-size/2)/radius;
        const z=Math.sqrt(1-u*u-v*v);
        if(!z)continue;
        const latitude=Math.asin(v*cosLat+z*sinLat);
        const longitude=Math.atan2(u,z*cosLat-v*sinLat);
        const point=y*size+x;
        rows[point]=4*map.width*Math.floor((.5-latitude/Math.PI)*(mapHeight-1));
        columns[point]=(mapWidth+Math.round(mapWidth*(.5+longitude/(2*Math.PI))))%mapWidth;
        light[point]=Math.min(255,Math.round(255*(.20+.76*Math.max(0,.82*z-.64*u+.24*v))));
      }
    }
    draw(0);
  };
  textureImage.src='assets/surface.webp';

  function draw(seconds){
    if(!texture||seconds-last<.055)return;
    last=seconds;
    const longitude=(32+24*Math.sin(seconds*.125))*RAD;
    const offset=Math.round(mapWidth*longitude/(2*Math.PI));
    const bytes=frame.data;
    for(let point=0;point<rows.length;point++){
      if(!light[point])continue;
      const source=rows[point]+4*(columns[point]+offset);
      const target=point*4;
      const shade=light[point]/255;
      bytes[target]=texture[source]*shade*.85+7;
      bytes[target+1]=texture[source+1]*shade*1.02+16;
      bytes[target+2]=texture[source+2]*shade*1.24+38;
      bytes[target+3]=255;
    }
    ctx.putImageData(frame,0,0);
    const center=size/2;
    const atmosphere=ctx.createRadialGradient(center,center,radius*.8,center,center,size/2);
    atmosphere.addColorStop(0,'#48bfff00');
    atmosphere.addColorStop(.82,'#49adff3d');
    atmosphere.addColorStop(.90,'#74d8ff87');
    atmosphere.addColorStop(1,'#4a9eff00');
    ctx.fillStyle=atmosphere;
    ctx.fillRect(0,0,size,size);
    const project=(lat,lon)=>{
      const delta=lon-longitude;
      const u=Math.cos(lat)*Math.sin(delta);
      const v=Math.sin(lat)*cosLat-Math.cos(lat)*Math.cos(delta)*sinLat;
      return [center+radius*u,center-radius*v];
    };
    const [from,to]=places;
    ctx.save();
    ctx.strokeStyle='#bbf5ff';
    ctx.lineWidth=1.8;
    ctx.shadowColor='#28bcff';
    ctx.shadowBlur=8;
    ctx.beginPath();
    for(let i=0;i<=28;i++){
      const t=i/28;
      const x=Math.cos(from.lat)*Math.cos(from.lon)*(1-t)+Math.cos(to.lat)*Math.cos(to.lon)*t;
      const y=Math.cos(from.lat)*Math.sin(from.lon)*(1-t)+Math.cos(to.lat)*Math.sin(to.lon)*t;
      const z=Math.sin(from.lat)*(1-t)+Math.sin(to.lat)*t;
      const [px,py]=project(Math.atan2(z,Math.hypot(x,y)),Math.atan2(y,x));
      if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.stroke();
    ctx.font='700 '+Math.round(size*.04)+'px system-ui';
    ctx.textBaseline='middle';
    for(const place of places){
      const [x,y]=project(place.lat,place.lon);
      ctx.fillStyle='#e5fcff';
      ctx.beginPath();
      ctx.arc(x,y,size*.008,0,Math.PI*2);
      ctx.fill();
      ctx.textAlign=place.side===1?'left':'right';
      ctx.lineJoin='round';
      ctx.lineWidth=4;
      ctx.strokeStyle='#0a2038';
      ctx.strokeText(place.name,x+place.side*size*.034,y);
      ctx.fillText(place.name,x+place.side*size*.034,y);
    }
    ctx.restore();
  }
  return draw;
}
