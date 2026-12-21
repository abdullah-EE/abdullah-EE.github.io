const ns='http://www.w3.org/2000/svg';
function circuit(el,css,view,path){
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('class',css);
  svg.setAttribute('viewBox',view);
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path opacity=".48" d="'+path+'"/><path class="current" d="'+path+'"/>';
  el.append(svg);
  return svg;
}
for(const el of document.querySelectorAll('h2,.about h3')){
  const bus=circuit(el,'bus','0 0 320 24','M5 7H68L78 17H174L186 5H315M5 15H62L69 22H178L188 12H271');
  for(const [x,y] of [[5,7],[5,15],[315,5],[271,12]])bus.innerHTML+='<circle cx="'+x+'" cy="'+y+'" r="3.2"/>';
}
for(const el of document.querySelectorAll('#about,#work,#lab,#contact')){
  let d='';
  for(let i=0;i<4;i++){
    const x=12+11*i;
    d+='M'+x+' 0v140l24 24v175l-26 26v247l29 29V1000';
    d+='M'+(1000-x)+' 0v245l-24 24v194l26 26v243l-29 29V1000';
    d+='M0 '+(80+i*8)+'h80l42 -42h165l18 -18h104';
  }
  circuit(el,'traces','0 0 1000 1000',d);
}
