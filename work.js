// The directory supplies the titles, links and image sources for both views.
const notes={
  motor:['STM32G0 · KiCad · LTspice','I designed the drive and wrote the first shutdown routines. Next I’ll interrupt CAN messages under load to test what happens on the bench.'],
  memristors:['University of Turku · OCEANAut','I’m comparing the power and latency of a memristor classifier with a processor, including the cost of getting signals on and off the chip.'],
  stove:['Arduino · 3D printing','I redesigned the housings and rewrote the controls so a hand gesture selects a burner and adjusts the heat on our model stove.'],
  sensor:['Python · LTspice','I modelled the energy an implanted sensor could collect from heat and motion, then estimated how long it would need between readings.'],
  jury:['2nd place · IBM AI Governance','A teammate and I built a way to appeal automated lending decisions. Reviewers can trace a split verdict back to the evidence. We won €600.'],
  opiske:['Next.js · Supabase · Restaurant pilot','I built the PIN check staff use at the till. A student’s savings history updates only when a restaurant confirms a discount.'],
  mergero:['Company search · Aaltoes','I gathered and checked the public sources behind our private company rankings so a buyer could see why a business appeared in the results.'],
  'robotics-week':['Aalto Robotics Club · 2026','I built registration and the programme for about 130 students. The rotating Booster T1 on the homepage comes from sampling its CAD meshes.'],
  flight:['JavaScript · Canvas','I used inverse kinematics to keep the robot’s hands on the rocket parts as it assembles them. Scroll to guide the flight and landing.']
};
function setupWall(){
  const original=document.querySelector('#realsim .range-demo');
  const example=original.cloneNode(true);
  for(const el of example.querySelectorAll('[id]'))el.id='demo-'+el.id;
  for(const el of example.querySelectorAll('[for]'))el.setAttribute('for','demo-wall');
  example.querySelector('figcaption').textContent='One forward beam from the MIT CSAIL recording';
  document.querySelector('.lidar-study').append(example);
  for(const panel of [original,example]){
    const wall=panel.querySelector('input');
    wall.oninput=()=>{
      const distance=Number(wall.value),reading=Math.min(distance,4.36);
      panel.querySelector('label output').textContent=distance.toFixed(2)+' m';
      panel.querySelector('.virtual b').textContent=reading.toFixed(2)+' m';
      panel.querySelector('.virtual').style.setProperty('--distance',reading/4.36*100+'%');
      panel.querySelector(':scope > output').textContent=distance<4.36?'The wall blocks the original surface.':'The recorded surface is already at least as close.';
    };
  }
}

function visual(link){
  const media=link.querySelector('.project-preview').cloneNode(true);
  media.className='visual';
  const id=link.hash.slice(1);
  if(id==='realsim'){
    media.innerHTML='<img loading="lazy" src="assets/realsim.webp" alt="RealSim simulation workspace">';
  }
  if(id==='stove'){
    const clip=document.querySelector('#stove video').cloneNode();
    clip.removeAttribute('controls');
    clip.setAttribute('aria-hidden','true');
    media.replaceChildren(clip);
  }
  if(media.querySelector('svg'))media.classList.add('drawing');
  return media;
}
function detailView(link){
  const a=document.createElement('a');
  a.href=link.hash;
  a.className='study';
  const [tag,text]=notes[link.hash.slice(1)];
  a.append(visual(link));
  const body=document.createElement('div');
  body.innerHTML='<small></small><p></p>';
  body.firstChild.textContent=tag;
  body.lastChild.textContent=text;
  body.firstChild.after(link.querySelector('h4').cloneNode(true));
  a.append(body);
  return a;
}
function previewOnFocus(volume){
  const panel=volume.querySelector('.volume-panel');
  const stage=document.createElement('div');
  stage.className='stage';
  stage.setAttribute('aria-hidden','true');
  panel.append(stage);
  stage.append(panel.querySelector('.category-art'));
  for(const link of panel.querySelectorAll('.project-link')){
    const view=visual(link);
    if(view.querySelector('video'))view.replaceChildren(link.querySelector('img').cloneNode());
    stage.append(view);
    function show(){
      stage.querySelector('.shown')?.classList.remove('shown');
      view.classList.add('shown');
    }
    function hide(){view.classList.remove('shown')}
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()});
    link.addEventListener('pointerleave',hide);
    link.addEventListener('focus',show);
    link.addEventListener('blur',hide);
    link.addEventListener('click',hide);
  }
}

export function exhibit(volumes,cards){
  setupWall();
  let offset=3;
  for(const [i,group] of volumes.entries()){
    previewOnFocus(group);
    if(!i)continue;
    const section=document.createElement('section');
    const links=cards.filter(a=>group.contains(a));
    const pad=n=>String(n).padStart(2,'0');
    section.className='collection';
    section.id='gallery-'+group.id.slice(5);
    section.innerHTML='<div class="section-title"><h3></h3><span></span></div><div class="studies"></div>';
    section.querySelector('h3').textContent=group.querySelector('h3').textContent;
    section.querySelector('span').textContent=pad(offset+1)+' – '+pad(offset+links.length);
    section.lastChild.append(...links.map(detailView));
    offset+=links.length;
    document.querySelector('#gallery').append(section);
    const jump=document.createElement('a');
    jump.className='demo-link';
    jump.href='#'+section.id;
    jump.textContent='View all '+links.length+' projects ↓';
    group.querySelector('.volume-content').append(jump);
  }
}

export function interactions(cards,animate,paused){
  const catalog=document.querySelector('#catalog');
  const lookup=document.querySelector('#lookup');
  const search=catalog.querySelector('input');
  const matches=catalog.querySelector('.matches');
  const results=cards.map(link=>{
    const row=document.createElement('a');
    row.href=link.hash;
    const title=link.querySelector('h4').cloneNode(true);
    title.querySelector('span').remove();
    const group=link.closest('section').querySelector('h3').textContent;
    row.append(link.querySelector('.project-preview').cloneNode(true),title.textContent);
    const tag=document.createElement('small');
    tag.textContent=group;
    row.append(tag);
    matches.append(row);
    const words=[link.textContent,group,...(notes[link.hash.slice(1)]||[]),document.querySelector(link.hash).textContent].join(' ').toLowerCase();
    return {row,words};
  });
  search.oninput=()=>{
    const terms=search.value.trim().toLowerCase().split(/\s+/);
    for(const {row,words} of results)row.hidden=!terms.every(word=>words.includes(word));
    catalog.querySelector('[role=status]').hidden=!!matches.querySelector('a:not([hidden])');
    matches.scrollTop=0;
  };
  search.onkeydown=e=>{
    if(e.key==='Enter'){
      e.preventDefault();
      matches.querySelector('a:not([hidden])')?.click();
    }
  };
  catalog.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const items=[search,...matches.querySelectorAll('a:not([hidden])')];
    items[(items.indexOf(e.target)+items.length+(e.key==='ArrowDown'?1:-1))%items.length].focus();
  };
  lookup.hidden=false;
  lookup.onclick=()=>{
    search.value='';search.oninput();catalog.showModal();search.focus();
    animate(catalog,[{opacity:.5,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
  };
  const photo=document.querySelector('#photo');
  for(const dialog of [photo,catalog]){
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  }
  for(const image of document.querySelectorAll('.about img,.project-photo img')){
    let anchor=image.closest('a');
    if(!anchor){
      anchor=document.createElement('a');
      anchor.href=image.src;
      image.before(anchor);anchor.append(image);
    }
    anchor.classList.add('enlarge');
    anchor.setAttribute('aria-haspopup','dialog');
    anchor.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const view=photo.querySelector('img');
      view.src=image.src;view.alt=image.alt;
      photo.querySelector('figcaption').textContent=image.closest('figure').querySelector('figcaption')?.textContent||image.alt;
      photo.showModal();
      animate(view,[{opacity:.7,transform:'scale(.93)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
    };
  }
  // Only the media tilts, keeping the writing still and the hit area stable.
  for(const el of document.querySelectorAll('.study,.enlarge')){
    el.onpointermove=e=>{
      if(paused()||e.pointerType!=='mouse')return;
      const r=el.getBoundingClientRect();
      el.style.setProperty('--x',((e.clientX-r.left)/r.width-.5)*2);
      el.style.setProperty('--y',((e.clientY-r.top)/r.height-.5)*2);
    };
    el.onpointerleave=()=>{el.style.removeProperty('--x');el.style.removeProperty('--y')};
  }
  const incoming=new IntersectionObserver(entries=>{
    let stagger=0;
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      incoming.unobserve(entry.target);
      animate(entry.target,[{opacity:.67,transform:'translateY(25px)'},{opacity:1,transform:'none'}],
        {duration:620,delay:stagger++*65,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
    }
  },{threshold:.1});
  for(const el of document.querySelectorAll('.study,#grip,#reach,.lidar-study,.section-title,.about-closing figure'))incoming.observe(el);
}
