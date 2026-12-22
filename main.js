import {saturn} from './saturn.js?v=14';
import {replay} from './replay.js?v=15';
import {assembly} from './orbit.js?v=17';
const $=s=>document.querySelector(s);
for(const node of document.querySelectorAll('[hidden]'))node.hidden=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');

const pause=$('#pause'),sound=$('#sound');
let audio,volume,paused=motion.matches;
function play(type){
  if(!audio||!volume.gain.value)return;
  const now=audio.currentTime, hit=type==='lock',takeoff=type==='launch';
  const dur=takeoff?2.8:hit?.19:.09;
  const amp=audio.createGain();amp.connect(volume);
  amp.gain.setValueAtTime(.001,now);amp.gain.linearRampToValueAtTime(takeoff?.10:hit?.055:.035,now+.01);
  amp.gain.exponentialRampToValueAtTime(.001,now+dur);
  const tone=audio.createOscillator();tone.type=takeoff?'triangle':'sine';
  tone.frequency.setValueAtTime(takeoff?53:hit?800:520,now);
  tone.frequency.exponentialRampToValueAtTime(takeoff?140:hit?460:780,now+dur*.8);
  tone.connect(amp);tone.start();tone.stop(now+dur);
  if(hit||takeoff){
    const noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*dur),audio.sampleRate);
    const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
    source.buffer=noise;filter.frequency.value=1800;
    source.connect(filter).connect(amp);source.start()
  }
}
const SoundContext=window.AudioContext || window.webkitAudioContext;
if(!SoundContext)sound.hidden=true;
sound.onclick=()=>{
  if(!audio){audio=new SoundContext();volume=audio.createGain();volume.connect(audio.destination)}
  audio.resume();
  const on=sound.getAttribute('aria-pressed')==='false';
  sound.setAttribute('aria-pressed',on);$('#soundText').textContent=on?'Sound on':'Sound off';
  volume.gain.value=on?1:0;
  play('blip')
};
function updatePause(){
  const label=paused?'Resume motion':'Pause motion';
  pause.title=label;pause.setAttribute('aria-label',label);
  pause.querySelector('span').textContent=paused?'Motion off':'Motion on';
  pause.querySelector('path').setAttribute('d',paused?'M5 3 14 9 5 15Z':'M6 3v12m6-12v12');
  document.documentElement.classList.toggle('paused',paused);
  $('#play-scene').hidden=!paused;
  engine.motion();
  schedule();

  if(paused){$('h1').getAnimations({subtree:true}).forEach(a=>a.cancel());restore()}
}
function enableMotion(){
  paused=false;
  document.documentElement.classList.toggle('motion-override',motion.matches);
  updatePause()
}
pause.onclick=()=>{
  if(paused)enableMotion();
  else {paused=true;updatePause()}
};
motion.onchange=()=>{
  document.documentElement.classList.remove('motion-override');
  paused=motion.matches;
  updatePause()
};

const letters=[];
for(const line of document.querySelectorAll('h1 span')){
  const word=line.textContent;line.replaceChildren();
  for(const ch of word){
    const el=document.createElement('i');el.textContent=ch;line.append(el);
    if(ch===' ')el.style.width='.19em';
    if(ch!==' '){
      letters.push([el,ch]);
      el.onpointerenter=()=>{if(!paused)el.animate([{color:'#75fbff',transform:'translateY(-.08em)'},{color:'#fff8ea',transform:'none'}],{duration:330})}
    }
  }
}
function fit(){
  $('.hero').style.setProperty('--scene-height',Math.max(210,$('.intro').offsetTop-47)+'px')
}
const layout=new ResizeObserver(fit);layout.observe($('.hero'));layout.observe($('.intro'));fit();
function restore(){for(const [el,ch] of letters){el.textContent=ch;el.classList.remove('lit')}}
let elapsed=0,last=0,due=0,visible=true,frame=0;
const animatePlanet=saturn($('#planet'));
animatePlanet(0);
const engine=assembly(play,()=>paused,enableMotion);
$('#play-scene').onclick=()=>{
  enableMotion();
  engine.start();
  $('#pause').focus({preventScroll:true})
};
updatePause();
const watch=new IntersectionObserver(entries=>{for(const e of entries){
  if(e.target.id==='home'){
    visible=e.isIntersecting;
    e.target.classList.toggle('away',!visible);
    schedule();
  }
}},{rootMargin:'-72px 0px 0px 0px'});
watch.observe($('#home'));
function schedule(){
  if(paused||!visible||document.hidden){
    cancelAnimationFrame(frame);
    frame=last=due=0;
  }else if(!frame)frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=requestAnimationFrame(tick);
  if(now+.8<due)return;
  const dt=last?Math.min(.08,(now-last)/1000):0;
  // Carry fractional frames forward on screens faster than 60 Hz.
  due=(due&&now-due<12?due:now)+1000/60;
  last=now;
  elapsed+=dt;
  engine.tick(dt);
  animatePlanet(elapsed);
}
document.addEventListener('visibilitychange',schedule);

const catalog=$('#catalog');
const volumes=[...document.querySelectorAll('.volume')];
function expand(selected){
  for(const volume of volumes){
    const active=volume===selected;
    volume.classList.toggle('open',active);
    volume.querySelector('button').setAttribute('aria-expanded',String(active));
    volume.querySelector('.page').inert=!active;
  }
}
for(const volume of volumes){
  const button=volume.querySelector('button');
  button.onclick=()=>{
    if(volume.classList.contains('open'))return;
    expand(volume);
    const target=volume.querySelector('a').hash;
    choose(projects.findIndex(p=>'#'+p.id===target),false);
    if(location.hash!=='#work')history.pushState(null,'','#work');
  };
  const group=document.createElement('div');
  group.append(volume.querySelector('h3').cloneNode(true));
  for(const a of volume.querySelectorAll('a')){
    const link=document.createElement('a');
    link.href=a.hash;
    link.textContent=a.querySelector('b').textContent;
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();catalog.close();
      a.click();
    });
    group.append(link);
  }
  catalog.querySelector('nav').append(group);
}
for(const button of document.querySelectorAll('[data-index]')){
  button.onclick=()=>{
    catalog.showModal();
    catalog.scrollTop=0;
  };
}
catalog.querySelector('button').onclick=()=>catalog.close();
catalog.onclick=event=>{
  if(event.target!==catalog)return;
  const rect=catalog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)catalog.close();
};
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&catalog.open)catalog.close();
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
    event.preventDefault();
    if(catalog.open)catalog.close();
    else $('header [data-index]').click();
  }
});

// The catalogue keeps links usable from the story and from a bookmarked project.
const projects=[...document.querySelectorAll('.project-list article')],directory=$('.directory');
let current=0;
const links=projects.map((p,i)=>{
  const a=document.createElement('a');a.href='#'+p.id;a.textContent=p.querySelector('h3').textContent;
  a.onclick=e=>{e.preventDefault();choose(i,true)};
  directory.append(a);return a
});
function choose(i,store){
  current=(i+projects.length)%projects.length;
  projects.forEach((p,j)=>{
    p.hidden=j!==current;
    if(j===current)links[j].setAttribute('aria-current','true');else links[j].removeAttribute('aria-current')
  });
  const a=links[current];
  if(directory.scrollWidth>directory.clientWidth)directory.scrollTo({left:a.offsetLeft-links[0].offsetLeft-12,behavior:paused?'instant':'smooth'});
  $('#count').textContent=(current+1)+' / '+projects.length;
  const page=projects[current];
  const volume=$('.volume a[href="#'+page.id+'"]').closest('.volume');
  if(!volume.classList.contains('open'))expand(volume);
  $('#work').dataset.project=page.id;
  for(const link of catalog.querySelectorAll('a')){
    if(link.hash==='#'+page.id)link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
  if(store){
    if($('#projects').getBoundingClientRect().top<0)$('#projects').scrollIntoView({behavior:'instant'});
    if(location.hash!=='#'+page.id)history.pushState(null,'','#'+page.id);play('blip')
  }
  if(!paused)page.animate([{opacity:.22,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:260})
}
function route(){
  const hash=['#training','#handoff'].includes(location.hash)?'#realsim':location.hash;
  const i=projects.findIndex(p=>'#'+p.id===hash);
  if(i>=0){
    choose(i,false);
    const panel=$('#projects');
    const far=Math.abs(panel.getBoundingClientRect().top)>innerHeight*1.3;
    panel.scrollIntoView({behavior:paused||far?'instant':'smooth'});
  }
}
choose(0,false);route();window.addEventListener('hashchange',route);
document.querySelectorAll('.prose a,.caption a,.featured-work a,.scene-credit,.intro p a,.project-list a[href^="#"]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!projects.some(p=>'#'+p.id===a.hash))return;
  e.preventDefault();
  history.pushState(null,'',a.hash);
  $('#projects').focus({preventScroll:true});
  route();
});
$('#prev').onclick=()=>choose(current-1,true);
$('#next').onclick=()=>choose(current+1,true);
$('#work').addEventListener('keydown',e=>{
  if(e.target.closest('.volume,video,select')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();choose(current+(e.key==='ArrowLeft'?-1:1),true);
  if(directory.contains(document.activeElement))links[current].focus({preventScroll:true})
});
const nav=[...document.querySelectorAll('header nav a')];
let navFrame=0;
function updateNav(){
  navFrame=0;
  $('header').classList.toggle('scrolled',scrollY>28);
  const key=nav.filter(link=>$(link.hash).getBoundingClientRect().top<innerHeight*.48).pop();
  const selected=scrollY+innerHeight>=document.body.scrollHeight-3?nav.at(-1):key;
  const section=selected?.hash.slice(1)||'home';
  if(document.documentElement.dataset.section===section)return;
  document.documentElement.dataset.section=section;

  nav.forEach(a=>{if(a===selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',()=>{
  if(!navFrame)navFrame=requestAnimationFrame(updateNav)
},{passive:true});
addEventListener('resize',updateNav);
updateNav();

replay();

const reveals=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    reveals.unobserve(e.target);
    if(!paused)e.target.animate([
      {transform:'translateY(-20px)',opacity:.4},
      {transform:'translateY(1px)',offset:.7},
      {transform:'none',textShadow:'none'}
    ],{duration:510,easing:'ease-out'})
  }
},{threshold:.35});
document.querySelectorAll('h2').forEach(el=>reveals.observe(el));

// The table and selector read the same numeric rows offered for download.
async function showTrials(){
  const response=await fetch('layouts.csv');
  if(!response.ok)throw new Error('Trial data unavailable');
  const rows=(await response.text()).trim().split('\n').slice(1).map(row=>row.split(',').map(Number));
  const select=$('#layout'),board=$('#scoreboard');
  for(const [id] of rows)select.add(new Option(String(id).padStart(2,'0'),id));
  const methods=['Adaptive','Fixed path','Scripted'];
  methods.forEach((name,i)=>{
    const row=document.createElement('div'),score=document.createElement('strong');
    row.append(name);
    const cells=document.createElement('span');
    for(const record of rows){
      const cell=document.createElement('i');
      cell.className=record[i+5]?'pass':'miss';
      cells.append(cell);
    }
    score.textContent=rows.reduce((sum,r)=>sum+r[i+5],0)+' / '+rows.length;
    row.append(cells,score);
    board.append(row);
  });
  function inspect(){
    const record=rows[select.selectedIndex];
    for(const strip of board.querySelectorAll('span')){
      [...strip.children].forEach((cell,j)=>cell.classList.toggle('picked',j===select.selectedIndex));
    }
    const mm=i=>(record[i]*1000).toFixed(1);
    $('#result').textContent='Cube ('+mm(1)+', '+mm(2)+') mm · Bin ('+mm(3)+', '+mm(4)+') mm\n'+
      methods.map((name,i)=>name+' '+(record[i+5]?'passed':'missed')).join(' · ');
  }
  select.addEventListener('change',inspect);
  inspect();
}
showTrials().catch(()=>{$('.trials label').hidden=true});
