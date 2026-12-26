import {saturn} from './saturn.js?v=14';
import {replay} from './replay.js?v=26';
import './circuits.js';
import {exhibit,interactions} from './work.js?v=26';
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const reader=$('#reader'),pause=$('#pause'),sound=$('#sound');
let paused=motion.matches, audio;
const effects=new Set();
function animate(node,frames,timing){
  if(paused)return;
  const animation=node.animate(frames,timing);
  effects.add(animation);
  const release=()=>effects.delete(animation);
  animation.finished.then(release,release);
}
$('.controls').hidden=false;
const Sound=window.AudioContext||window.webkitAudioContext;
if(!Sound)sound.hidden=true;
function chime(n){
  if(!audio||sound.getAttribute('aria-pressed')!=='true')return;
  const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  tone.frequency.value=[330,392,494,588,660][n%5];
  gain.gain.setValueAtTime(.035,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.3);
  tone.connect(gain).connect(audio.destination);
  tone.start();tone.stop(t+.32);
}
sound.onclick=()=>{
  audio??=new Sound();audio.resume();
  const on=sound.getAttribute('aria-pressed')==='false';
  sound.setAttribute('aria-pressed',String(on));
  $('#soundText').textContent=on?'Sound on':'Sound off';
  chime(2);
};

const spin=saturn($('#planet'));
const sky=$('.sky'),canvas=$('#signals'),ctx=canvas.getContext('2d');
let time=0,last=0,frame=0,visible=false,cubeX=0;
function glow(x,y,r,alpha){
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,'#ffbc57');gradient.addColorStop(1,'#ef571000');
  ctx.globalAlpha=alpha;ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
}
const cube=$('.cube'),drawing=$('.cutaway');
let target=.726,slice=.55;
let skyWidth=0;
function atmosphere(){
  spin(time);
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  // Distant launches arc away from the valley. The trail thins as it cools.
  const progress=(time+2)%16/9;
  if(progress<1.35){
    const origin=cubeX-.139*h;
    for(let i=0;i<68;i++){
      const t=progress-i*.005;
      if(t<0||t>1)continue;
      const x=origin+h*.21*t*t,y=h*(.851-.98*t);
      const alpha=(1-i/68)**2*Math.min(1,5*t);
      ctx.globalAlpha=alpha;
      ctx.fillStyle=i<4?'#ffedcc':'#f1bda4';
      ctx.fillRect(x,y,1+i*.04,h*.0055);
      if(!i)glow(x,y,h*.024,.82);
    }
  }
}
new ResizeObserver(()=>{
  const w=sky.clientWidth,h=sky.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(1,1280/w);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  skyWidth=matchMedia('(max-width:760px)').matches?Math.max(canvas.width,1.88*canvas.height):Math.max(canvas.width,canvas.height*(matchMedia('(max-aspect-ratio:6/5)').matches?1.36:1.48));
  cubeX=cube.offsetLeft*scale;
  drawing.style.width=skyWidth/scale+'px';
  drawing.style.left=(cube.offsetLeft-skyWidth/scale*995.5/1672)+'px';
  atmosphere();
}).observe(sky);
function tick(now){
  frame=requestAnimationFrame(tick);
  if(now-last<32)return;
  const dt=last?Math.min(.08,(now-last)/1000):0;
  const end=Math.min(.94,target+Math.max(0,-sky.getBoundingClientRect().top)/sky.clientHeight*.42);
  const previous=slice;
  slice+=(end-slice)*(1-Math.exp(-dt*6));
  if(Math.abs(previous-slice)>.00004)drawing.style.setProperty('--slice',slice*100+'%');
  time+=dt;
  last=now;atmosphere();
}
function schedule(){
  const run=visible&&!paused&&!document.hidden&&!$('dialog[open]');
  sky.classList.toggle('idle',!run);
  if(!run){cancelAnimationFrame(frame);frame=last=0}
  else if(!frame)frame=requestAnimationFrame(tick);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(sky);
document.addEventListener('visibilitychange',schedule);
function updatePause(){
  pause.setAttribute('aria-label',paused?'Resume motion':'Pause motion');
  pause.querySelector('span').textContent=paused?'Motion off':'Motion on';
  pause.querySelector('path').setAttribute('d',paused?'M5 3 14 9 5 15Z':'M6 3v12m6-12v12');
  document.documentElement.classList.toggle('paused',paused);
  if(paused){
    slice=.726;drawing.style.removeProperty("--slice");
    for(const animation of effects)animation.finish();
  }
  schedule();
}
pause.onclick=()=>{paused=!paused;updatePause()};
motion.onchange=()=>{paused=motion.matches;updatePause()};
updatePause();
for(const line of all('h1 span')){
  const word=line.textContent;line.replaceChildren();
  for(const ch of word){
    const el=document.createElement('i');el.textContent=ch;el.style.animationDelay=(line.children.length*34)+'ms';line.append(el);
    el.onpointerenter=()=>animate(el,[{color:'#9efaff',transform:'translateY(-.06em)'},{color:'white',transform:'none'}],{duration:380});
  }
}

const artwork=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('ready');
    artwork.unobserve(entry.target);
    if(entry.target.id==='contact'){
      import('./touchdown.js?v=26').then(({mountLanding})=>mountLanding($('.landing-scene')));
    }
  }
},{rootMargin:'640px 0px'});
for(const el of all('#work,#about,footer'))artwork.observe(el);
const theme=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('theme-in-view',entry.isIntersecting);
});
for(const el of all('#work,#about,#contact'))theme.observe(el);
const entrances=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    entrances.unobserve(entry.target);
    animate(entry.target,[{opacity:.62,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
      {duration:480,easing:'cubic-bezier(.2,.75,.27,1)'});
  }
},{threshold:.12});
for(const el of all('#workTitle,.about-opening h2,.photo-spread figure,.contact-copy'))entrances.observe(el);
const nav=all('header nav a');
let scrollFrame=0;
function update(){
  scrollFrame=0;
  $('header').classList.toggle('scrolled',scrollY>26);
  const current=scrollY+innerHeight>=document.body.scrollHeight-5?nav.at(-1):
    nav.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.48).pop();
  for(const a of nav){
    if(a.hasAttribute('aria-current')===(a===current))continue;
    if(a===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function requestUpdate(){if(!scrollFrame)scrollFrame=requestAnimationFrame(update)}
addEventListener('scroll',requestUpdate,{passive:true});
addEventListener('resize',requestUpdate);
new ResizeObserver(requestUpdate).observe(document.body);
update();

// Shareable projects open over the exact place the reader left.
const cards=all('.project-link');
const volumes=all('.volume');
exhibit(volumes,cards);
let activeVolume;
function showVolume(volume){
  if(!volume||volume===activeVolume)return;
  for(const group of volumes){
    const open=group===volume;
    group.classList.toggle('is-open',open);
    group.querySelector('.volume-tab').setAttribute('aria-expanded',String(open));
    group.querySelector('.volume-panel').inert=!open;
  }
  activeVolume=volume;
}
showVolume(volumes[0]);
$('#projects').classList.add('is-interactive');
for(const volume of volumes){
  const button=volume.querySelector('.volume-tab');
  button.onclick=()=>{
    if(volume===activeVolume)return;
    showVolume(volume);
    const keepInView=()=>{
      if(volume===activeVolume&&button.getBoundingClientRect().top<62)
        button.scrollIntoView({block:'start',behavior:'instant'});
    };
    if(paused)keepInView();
    else requestAnimationFrame(()=>Promise.allSettled(volume.getAnimations().map(a=>a.finished)).then(keepInView));
    chime(1);
  };
}
// The drawing shares the landscape's coordinate space even on a cropped phone screen.
sky.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse')return;
  const rect=drawing.getBoundingClientRect();
  target=Math.max(.56,Math.min(.94,(e.clientX-rect.left)/rect.width+.07));
});
sky.addEventListener('pointerleave',()=>{target=.726});
const catalog=$('#catalog');
interactions(cards,animate,()=>paused);
const dialogs=new MutationObserver(schedule);
for(const dialog of all('dialog'))dialogs.observe(dialog,{attributes:true,attributeFilter:['open']});
const projects=cards.map(link=>$(link.hash));
let index=0,projectOpener=null;
function route(){
  const aliases={'#training':'#realsim','#handoff':'#realsim','#chip':'#memristors','#vision':'#realsim','#drive':'#motor'};
  const hash=aliases[location.hash]||location.hash;
  const n=projects.findIndex(p=>'#'+p.id===hash);
  if(n<0){
    if(reader.open){
      reader.close();
      const opener=projectOpener;
      projectOpener=null;
      requestAnimationFrame(()=>{
        if(!reader.open)opener?.focus({preventScroll:true});
      });
    }
    const target=document.getElementById(hash.slice(1));
    const group=target?.closest('.volume');
    showVolume(group);
    schedule();return;
  }
  if(reader.open&&index===n)return;
  index=n;
  projects.forEach((p,i)=>{p.hidden=i!==n});
  $('#count').textContent=(n+1)+' / '+projects.length;
  reader.setAttribute('aria-label',projects[n].querySelector('h3').textContent);
  if(!reader.open)reader.showModal();
  reader.scrollTop=0;schedule();
  animate(projects[n],[{opacity:.54,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:230});
}
function openProject(hash,opener){
  if(reader.open)history.replaceState(history.state,'',hash);
  else{
    projectOpener=opener;
    history.pushState({fromPage:true},'',hash);
  }
  route();chime(1);
}
function closeProject(){
  if(history.state?.fromPage){history.back();return}
  showVolume(cards[index].closest('.volume'));
  history.replaceState(null,'','#work');route();
  $('#work').scrollIntoView({behavior:'instant'});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  if(!projects.some(p=>'#'+p.id===a.hash))return;
  e.preventDefault();
  const fromIndex=catalog.contains(a);
  if(fromIndex)catalog.close();
  openProject(a.hash,fromIndex?$('#lookup'):a);
});
$('#close').onclick=closeProject;
reader.oncancel=e=>{e.preventDefault();closeProject()};
reader.onclick=e=>{
  if(e.target!==reader)return;
  const r=reader.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeProject();
};
function change(dir){
  const next=(index+dir+cards.length)%cards.length;
  openProject(cards[next].hash);
}
$('#prev').onclick=()=>change(-1);
$('#next').onclick=()=>change(1);
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(!reader.open&&!$('#photo').open){
      if(catalog.open)catalog.close();
      else $('#lookup').click();
    }
  }
  if(!reader.open||$('#photo').open||e.target.closest('video,select,input'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}
});
addEventListener('hashchange',route);
addEventListener('popstate',route);
route();
replay();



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
