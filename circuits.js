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
