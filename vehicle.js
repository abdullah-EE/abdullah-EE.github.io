import * as T from './vendor/three.module.js';

// The craft's longitudinal axis is Y. Local units run from the bell at -5 to the nose at +5.
export function buildVehicle(canvas){
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(29,1,0.1,80);
  camera.position.z = 22;
  const root = new T.Group(), hull = new T.Group();
  scene.add(root); root.add(hull);
  const metal=(color,shininess=42,specular=0x77869e)=>new T.MeshPhongMaterial({color,shininess,specular});
  const ice=metal(0xe9f1ff), nickel=metal(0x7b889a,66), carbon=metal(0x0d1421,64,0x364259),
    dark=metal(0x232d3a), black=metal(0x04080e,80,0x101827), blue=metal(0x015dce),
    glow=new T.MeshBasicMaterial({color:0x65eaff});
  function mesh(parent,geo,mat,x=0,y=0,z=0){
    const part=new T.Mesh(geo,mat); part.position.set(x,y,z);parent.add(part);return part
  }
  function tube(y0,y1,r0,r1,mat,parent=hull){
    return mesh(parent,new T.CylinderGeometry(r1,r0,y1-y0,64,1,true),mat,0,(y0+y1)/2);
  }
  function ring(y,r,h,mat,parent=hull){tube(y-h/2,y+h/2,r,r,mat,parent)}
  function radial(angle,parent=hull){
    const g=new T.Group();parent.add(g);g.rotation.y=angle;return g;
  }
  function block(g,x,y,z,w,h,d,m){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)}

  // Painted ceramic panels, etched seams and the registration on the fuselage.
  function paint(){
    const c=document.createElement('canvas');c.width=1536;c.height=2048;
    const ctx=c.getContext('2d');ctx.fillStyle='#e4ebf2';ctx.fillRect(0,0,c.width,c.height);
    let seed=373;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<55000;i++){
      ctx.fillStyle='rgba(0,18,48,'+random()*.11+')';ctx.fillRect(random()*1536,random()*2048,1,3)
    }
    for(let i=0;i<1536;i+=128){
      ctx.fillStyle='#56647866';ctx.fillRect(i,0,1.5,2048)
      for(let j of [22,51,338,1460,1478,1910,2020]){
        ctx.fillStyle='#44546994';ctx.fillRect(i,j,128,2);
        for(let k=6;k<128;k+=14)ctx.fillRect(i+k,j+6,3,3)
      }
      if(i%512===0){
        ctx.fillStyle='#111c2b';ctx.fillRect(i+6,120,116,75);
        ctx.fillStyle='#0062c7';ctx.fillRect(i+6,210,112,14)
      }
    }
    ctx.translate(735,810);
    ctx.fillStyle='#0a152a';
    ctx.fill(new Path2D('M-148 88 L-44 -108 L-7 -108 L20 -45 L-7 6 L-32 -44 L-100 88 Z M-42 88 L57 -108 L93 -108 L173 88 L119 88 L72 -42 L8 88 Z'));
    ctx.fillStyle='#007ee9';ctx.fillRect(-100,139,224,12);
    ctx.fillStyle='#0b1422';ctx.font='bold 74px monospace';ctx.fillText('AA–01',-100,251);
    for(let i=0;i<32;i++)ctx.fillRect(i*7-101,283,random()*6,33)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    return new T.MeshPhongMaterial({map,shininess:36,specular:0x555968})
  }
  tube(-2.87,2.39,.825,.825,paint()).rotation.y=-Math.PI;
  ring(2.42,.829,.09,carbon);ring(2.48,.828,.036,nickel);
  function lathe(points,material,parent=hull){
    return mesh(parent,new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),64),material)
  }
  lathe([[2.49,.825],[2.9,.82],[3.23,.794],[3.56,.728],[3.88,.634],[4.15,.52],[4.49,.339],[4.82,.144],[5,.012],[5.01,0]],ice);
  lathe([[3.23,.798],[3.56,.733],[3.73,.686]],carbon);
  lathe([[3.27,.797],[3.31,.79]],glow);
  lathe([[4.485,.346],[4.822,.15],[5.015,.012],[5.02,0]],dark);
  ring(4.5,.343,.026,nickel);ring(2.77,.825,.025,nickel);
  tube(-3.98,-2.86,.73,.824,carbon);ring(-2.88,.834,.075,nickel);
  ring(-2.97,.824,.038,glow);ring(-2.59,.831,.24,blue);ring(-2.35,.831,.045,carbon);
  tube(-4.16,-3.94,.69,.754,dark);
  for(let i=0;i<6;i++)ring(-4.1+i*.051,.724+i*.007,.023,nickel);
  tube(-4.19,-4.16,.0,.705,black);
  for(let i=0;i<32;i++){
    const g=radial(i*Math.PI/16);
    block(g,0,-3.49,.776,.037,.82,.046,i%4?dark:nickel).rotation.x=.086;
    block(g,0,2.4,.831,.036,.15,.033,nickel);
    if(i%4===2){
      block(g,0,2.98,.818,.115,.25,.03,carbon);
      block(g,0,3,.837,.064,.144,.012,black);
    }
  }
  for(let a of [-1.14,1.14,3.14]){
    const g=radial(a);
    block(g,0,-.25,.836,.095,5,.077,dark);
    block(g,0,-.26,.88,.057,4.76,.03,nickel);
    for(let i=0;i<9;i++)block(g,0,-2.47+.55*i,.854,.127,.043,.105,carbon);
  }
  function fin(g,points,depth,material){
    const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ExtrudeGeometry(s,{depth,bevelSegments:2,bevelSize:.018,bevelThickness:.02});
    const blade=mesh(g,geo,material,-depth/2);blade.rotation.y=-Math.PI/2;
    blade.position.x=depth/2;
  }
  for(let a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
    const g=radial(a+.38);
    fin(g,[[.73,-1.42],[1,-1.78],[1.91,-3.88],[1.96,-4.44],[.74,-3.95]],.105,carbon);
    fin(g,[[.82,-1.70],[.94,-1.87],[1.77,-3.81],[1.77,-4.07],[.81,-3.68]],.124,ice);
    fin(g,[[.83,-3.37],[1.77,-3.73],[1.77,-3.86],[.83,-3.51]],.15,blue);
    block(g,0,-4.21,1.96,.12,.34,.04,glow);
    block(g,0,-2.92,.828,.2,1.91,.14,nickel);
    block(g,0,-2.94,.904,.08,1.68,.03,dark);
    const jet=radial(0,g);jet.position.set(0,0,.46);
    tube(-4.93,-4.18,.293,.15,dark,jet);
    for(let j=0;j<9;j++)ring(-4.91+.075*j,.3-.014*j,.026,j%3?carbon:nickel,jet);
    ring(-4.91,.308,.071,glow,jet);
    mesh(jet,new T.CylinderGeometry(.284,.284,.02,32),glow,0,-4.94);
  }
  scene.add(new T.HemisphereLight(0xc7daff,0x6382af,.67));
  function light(x,y,z,c,v){const l=new T.DirectionalLight(c,v);l.position.set(x,y,z);scene.add(l)}
  light(-5,2,2.5,0xfffaf2,3.7);light(5,-1,-3,0x53afff,6);light(-4,1,-5,0xdfedff,4);
  const engine=new T.PointLight(0x118aff,23,5);root.add(engine);engine.position.set(0,-5.45,1);
  return (size,angle,roll,pitch,power)=>{
    if(canvas.width!==size)renderer.setSize(size,size,false);
    root.rotation.set(-.22+pitch,0,-angle,'ZXY');hull.rotation.y=roll;
    engine.intensity=23+power*52;
    renderer.render(scene,camera)
  };
}
