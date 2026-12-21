// Precompute the sphere lookup once. Two copies of each row allow continuous rotation.
export function globe(canvas){
  const n=innerWidth<760?216:320,ctx=canvas.getContext('2d');
  canvas.width=canvas.height=n;
  const frame=ctx.createImageData(n,n),out=new Uint32Array(frame.data.buffer);
  const map=new Int32Array(n*n),img=new Image();
  let texture,last=-1;
  img.onload=()=>{
    const tmp=document.createElement('canvas');
    tmp.width=2048;tmp.height=512;
    const c=tmp.getContext('2d');
    c.filter='saturate(1.35) brightness(1.28)';
    c.drawImage(img,0,0,1024,512);c.drawImage(img,1024,0,1024,512);
    texture=new Uint32Array(c.getImageData(0,0,2048,512).data.buffer);
    for(let y=0;y<n;y++){
      const v=(2*y+1)/n-1,row=Math.floor((.5+Math.asin(v)/Math.PI)*512)*2048;
      for(let x=0;x<n;x++){
        const u=(2*x+1)/n-1,z=Math.sqrt(1-u*u-v*v);
        if(z)map[y*n+x]=row+256+Math.floor(1024*Math.atan2(u,z)/(2*Math.PI));
      }
    }
    draw(0);
  };
  img.src='assets/surface.webp';
  function draw(t){
    if(!texture||t-last<.048)return;
    last=t;
    const offset=(1280-Math.floor(t*40)%1024)%1024;
    for(let i=0;i<map.length;i++)if(map[i])out[i]=texture[map[i]+offset];
    ctx.putImageData(frame,0,0);
  }
  return draw;
}
