// Small looping illustrations for each project, separate from the lab controls.
export function display(canvas){
  const c=canvas.getContext('2d'), S=Math.sin, C=Math.cos;
  const white='#fff8e6',yellow='#ffdb67',mint='#74f3ff',coral='#ff7158',indigo='#5e48af',lilac='#b1a0ff',ink='#120b35';
  function rect(x,y,w,h,a){c.fillStyle=a;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function line(x,y,x2,y2,a,w=1){
    const n=Math.ceil(Math.max(Math.abs(x-x2),Math.abs(y-y2)))||1;
    for(let i=0;i<=n;i++)rect(x+(x2-x)*i/n,y+(y2-y)*i/n,w,w,a)
  }
  function disk(x,y,r,a){
    for(let j=-r;j<=r;j++){
      const l=Math.floor(Math.sqrt(r*r-j*j));rect(x-l,y+j,l*2+1,1,a)
    }
  }
  function block(x,y,color){
    rect(x-6,y-12,12,12,color);rect(x-6,y-12,12,2,white);rect(x+4,y-10,2,10,indigo)
  }
  return (i,t)=>{
    c.clearRect(0,0,300,68);
    for(let n=0;n<90;n++)rect(n*37%300,n*31%68,1,1,S(n+t)>.6?'#977bdf':'#393063');
    const a=S(t*2),b=C(t*2);
    switch(i){
      case 0:{
        for(let q=0;q<26;q++)rect((q*12+t*23)%310-5,56,10,4,indigo);
        for(let q=0;q<4;q++)block((q*86+t*23)%344-16,55,coral);
        rect(110,4,80,6,white);rect(110,10,80,2,indigo);
        const x=150+24*a,y=22+15*Math.max(0,b)**3;
        rect(x-4,11,8,y-10,lilac);rect(x-7,7,14,8,yellow);rect(x-12,y,24,4,white);
        rect(x-12,y+4,4,10,mint);rect(x+8,y+4,4,10,mint);
        block(x,y+17,yellow);break
      }
      case 1:{
        for(let n=0;n<212;n++)rect(30+n,Math.floor((n+t*50)%40)<22?22:42,1,2,mint);
        for(let n=0;n<11;n++)rect(30+(n*20+2150-t*50%200)%220,22,2,22,mint);
        disk(147,34,29,ink);disk(147,34,25,lilac);disk(147,34,21,indigo);
        for(let n=0;n<5;n++){const r=t*4+n*Math.PI*2/5;line(145,32,145+C(r)*17,32+S(r)*17,yellow,5)}
        disk(147,34,6,white);break
      }
      case 2:{
        for(let j=0;j<230;j++){
          const x=(j-t*45+4800)%76;
          const y=34+Math.max(0,10-Math.abs(x-22)*3)-Math.max(0,25-Math.abs(x-31)*5)+Math.max(0,17-Math.abs(x-38)*3);
          line(35+j,y,35+j,y+(x>25&&x<36?4:1),mint,2)
        }
        const k=Math.max(0,a)**5*3;
        disk(140,27,12+Math.round(k),coral);disk(160,27,12+Math.round(k),coral);
        for(let j=0;j<23;j++)rect(128+j,31+j,45-2*j,1,coral);
        rect(136,21,6,3,white);rect(133,24,3,4,white);break
      }
      case 3:{
        rect(148,9,4,48,lilac);rect(130,54,40,5,yellow);
        for(const r of [-1,1]){
          const x=150+48*r,y=18+a*r*6;
          line(150,18,x,y,yellow,3);line(x,y,x-16,y+21,white);line(x,y,x+16,y+21,white);
          for(let j=0;j<7;j++)rect(x-17+j*2,y+21+j,35-4*j,1,r<0?coral:mint)
        }
        disk(150,19,5,yellow);break
      }
      case 4:{
        for(let j=0;j<18;j++){
          const h=10+Math.round(23*(.5+.5*S(j*.65+t*1.7))+j);
          rect(50+j*11,59-h,8,h,j%3===0?mint:indigo)
        }
        line(55,48,125,20,yellow,2);line(125,20,163,38,yellow,2);line(163,38,240,9,yellow,2);
        disk(240,9,3,white);break
      }
      case 5:{
        rect(65,8,170,52,indigo);rect(67,10,166,48,ink);
        for(let j=10;j<57;j+=4)rect(150,j,1,2,lilac);
        const x=150+Math.asin(a)*44,y=34+16*S(t*4.2);
        rect(74,23+10*C(t*2.7),4,21,mint);rect(222,23+10*S(t*3),4,21,coral);
        disk(x,y,4,yellow);break
      }
      case 6:{
        rect(144,9,12,10,yellow);rect(146,18,8,7,white);
        rect(131,28,38,31,lilac);rect(135,24,30,33,white);
        rect(134,32,32,24,'#ea86d4');rect(140,36,20,14,ink);
        rect(145,40,10,2,yellow);rect(147,45,6,1,white);
        for(let j=0;j<24;j++){const q=(t*.63+j*.173)%1;rect(142-q*90,12+q*S(j)*40,2,2,j%3?white:mint)}
      }
    }
  }
}
