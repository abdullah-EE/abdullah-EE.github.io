// Project longitudinal cloud bands onto a sphere and advance the longitude over time.
export function clouds(canvas){
  const ctx=canvas.getContext('2d'), size=180;
  const frame=ctx.createImageData(size,size), data=frame.data;
  const samples=[];
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const u=(x+.5)/size*2-1, v=(y+.5)/size*2-1;
      const depth=1-u*u-v*v;
      if(depth<=0)continue;
      const z=Math.sqrt(depth), latitude=Math.asin(v);
      samples.push([4*(y*size+x),latitude,Math.atan2(u,z),z,Math.max(0,z*.6-u*.62-v*.25)])
    }
  }
  return time=>{
    const spin=time*.82;
    for(const [i,lat,longitude,z,light] of samples){
      const lon=longitude-spin;
      const fold=Math.sin(lon*3+lat*13)*.7+Math.sin(lon*7-lat*12)*.34;
      const band=.5+.5*Math.sin(lat*24+fold);
      const storm=.5+.5*Math.sin(lon*11+lat*17+Math.sin(lon*4+lat*12)*2);
      const strength=band*.66+storm*.34;
      data[i]=65+strength*107;
      data[i+1]=65+strength*117;
      data[i+2]=141+strength*113;
      data[i+3]=Math.min(210,Math.max(0,strength-.14)*320*light*Math.min(1,z*4));
    }
    ctx.putImageData(frame,0,0)
  };
}
