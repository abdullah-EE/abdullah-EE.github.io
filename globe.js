// Inverse orthographic projection. Every surface point samples the rotating map.
export function globe(canvas){
  const n=520,ctx=canvas.getContext('2d'),frame=ctx.createImageData(n,n);
  canvas.width=canvas.height=n;
  const coords=[],img=new Image();
  let pixels;
  img.onload=()=>{
    const tmp=document.createElement('canvas');
    tmp.width=1536;tmp.height=768;
    const c=tmp.getContext('2d');
    c.drawImage(img,0,0);
    pixels=c.getImageData(0,0,1536,768).data;
    draw(0);
  };
  img.src='assets/surface.webp';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=(2*x+1)/n-1,v=(2*y+1)/n-1,z=Math.sqrt(1-u*u-v*v);
    if(!z)continue;
    const light=Math.max(0,-.64*u-.56*v+.49*z);
    const rim=(1-z)**3;
    coords.push(4*(y*n+x),Math.floor((.5+Math.asin(v)/Math.PI)*768)*1536,
      Math.floor(1536*Math.atan2(u,z)/(2*Math.PI)),.13+light*1.32,rim*(.32+light));
  }
  const map=new Float32Array(coords);
  function draw(t){
    if(!pixels)return;
    const offset=2304-Math.floor(t*67)%1536,d=frame.data;
    for(let k=0;k<map.length;k+=5){
      const i=map[k],j=(map[k+1]+(map[k+2]+offset)%1536)*4,l=map[k+3],r=map[k+4];
      const a=pixels[j],b=pixels[j+1],c=pixels[j+2];
      d[i]=10+(a*.8+18)*l+r*92;
      d[i+1]=9+(b*.95+12)*l+r*205;
      d[i+2]=52+(c*.81+a*.22+46)*l+r*245;
      d[i+3]=255;
    }
    ctx.putImageData(frame,0,0);
  }
  return draw
}
