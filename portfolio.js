import {saturn} from './saturn.js?v=14';
import {replay} from './replay.js?v=19';
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const reader=$('#reader'),pause=$('#pause'),sound=$('#sound');
let paused=motion.matches, audio;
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

// Only the atmosphere moves. The ridge and the kneeling figure share one painting.
const spin=saturn($('#planet'));
const sky=$('.sky'),canvas=$('#signals'),ctx=canvas.getContext('2d');
let time=0,last=0,frame=0,visible=false,cubeX=0,cubeY=0;
function glow(x,y,r,alpha){
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,'#ffbc57');gradient.addColorStop(1,'#ef571000');
  ctx.globalAlpha=alpha;ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
}
// A short optical sweep links the visor to the same brick that opens the build.
function inspectCube(h){
  const width=skyWidth;
  const x=cubeX+width*.078, y=cubeY-h*.068;
  const u=(time%6)/2.65;
  if(u>1)return;
  const strength=Math.sin(Math.PI*u)**2;
  const offset=Math.cos(Math.PI*u)*h*.026;
  const g=ctx.createLinearGradient(x,y,cubeX,cubeY);
  g.addColorStop(0,'#77ecff');g.addColorStop(1,'#94e7ff25');
  ctx.globalAlpha=.25*strength;ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(x,y);
  ctx.lineTo(cubeX-width*.013,cubeY+offset);ctx.lineTo(cubeX+width*.013,cubeY+offset);
  ctx.closePath();ctx.fill();
  ctx.globalAlpha=strength;
  ctx.fillStyle='#cfffff';ctx.fillRect(cubeX-width*.014,cubeY+offset,width*.028,1);
  ctx.fillRect(x-4,y,8,1.6);
}
let skyWidth=0;
function atmosphere(){
  spin(time);
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  inspectCube(h);
  glow(cubeX,cubeY,h*.115,.32+.16*Math.sin(time*3));
  for(let i=0;i<36;i++){
    const u=(i*.618+time*.18)%1;
    const x=cubeX+h*u*(.09*Math.sin(i*3.71)+.03*Math.cos(u*4+i));
    const y=cubeY-h*u*(.14+.05*Math.sin(i));
    ctx.globalAlpha=Math.sin(u*Math.PI)*.88;
    ctx.fillStyle='#ffbf67';ctx.fillRect(x,y,1.4,1.4);
  }
  // Distant launches arc away from the valley. The trail thins as it cools.
  const progress=(time+2)%16/9;
  if(progress<1.35){
    const origin=cubeX-.096*h;
    for(let i=0;i<68;i++){
      const t=progress-i*.005;
      if(t<0||t>1)continue;
      const x=origin+h*.31*t*t,y=h*(.851-.98*t);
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
  cubeX=$('.cube').offsetLeft*scale;cubeY=$('.cube').offsetTop*scale;
  atmosphere();
}).observe(sky);
function tick(now){
  frame=requestAnimationFrame(tick);
  if(now-last<32)return;
  time+=last?Math.min(.09,(now-last)/1000):0;
  last=now;atmosphere();
}
function schedule(){
  const run=visible&&!paused&&!document.hidden&&!reader.open;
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
  schedule();
}
pause.onclick=()=>{paused=!paused;updatePause()};
motion.onchange=()=>{paused=motion.matches;updatePause()};
updatePause();
for(const line of all('h1 span')){
  const word=line.textContent;line.replaceChildren();
  for(const ch of word){
    const el=document.createElement('i');el.textContent=ch;line.append(el);
    el.onpointerenter=()=>{if(!paused)el.animate([{color:'#9efaff',transform:'translateY(-.06em)'},{color:'white',transform:'none'}],{duration:380})};
  }
}

// Each chapter lights one more piece of the same exploded drawing.
const artwork=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('ready');
    artwork.unobserve(entry.target);
  }
},{rootMargin:'640px 0px'});
for(const el of all('.plate,#about,footer'))artwork.observe(el);
const parts=all('.steps article'),plate=$('.plate'),nav=all('header nav a');
const pins=[[41,66],[54,28],[46,9],[83,35],[8,27]];
const markers=parts.map(p=>{
  const a=document.createElement('a');
  a.href='#'+p.id;a.textContent=p.dataset.name;
  $('.stage nav').append(a);return a;
});
let active=-1,scrollFrame=0;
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
  const focus=matchMedia('(max-width:760px) and (min-height:541px)').matches ? .68 : .52;
  let next=0;
  for(let i=1;i<parts.length;i++){
    if(parts[i].getBoundingClientRect().top<innerHeight*focus)next=i;
  }
  if(active===next)return;
  if(active>=0&&!paused&&$('.build').getBoundingClientRect().bottom>0&&$('.build').getBoundingClientRect().top<innerHeight)chime(next);
  active=next;
  plate.style.setProperty('--x',pins[next][0]+'%');
  plate.style.setProperty('--y',pins[next][1]+'%');
  markers.forEach((a,i)=>{
    plate.querySelector('.'+parts[i].id).classList.toggle('fitted',i<=next);
    if(next===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
  });
}
function requestUpdate(){if(!scrollFrame)scrollFrame=requestAnimationFrame(update)}
addEventListener('scroll',requestUpdate,{passive:true});
addEventListener('resize',requestUpdate);
new ResizeObserver(requestUpdate).observe(document.body);
update();

// Shareable projects open over the exact place the reader left.
const projects=all('.listing a').map(link=>$(link.hash));
let index=0;
function route(){
  const hash=['#training','#handoff'].includes(location.hash)?'#realsim':location.hash;
  const n=projects.findIndex(p=>'#'+p.id===hash);
  if(n<0){
    if(reader.open)reader.close();
    schedule();return;
  }
  if(reader.open&&index===n)return;
  index=n;
  projects.forEach((p,i)=>{p.hidden=i!==n});
  $('#count').textContent=(n+1)+' / '+projects.length;
  reader.setAttribute('aria-label',projects[n].querySelector('h3').textContent);
  if(!reader.open)reader.showModal();
  reader.scrollTop=0;schedule();
}
function openProject(hash){
  if(reader.open)history.replaceState(history.state,'',hash);
  else history.pushState({fromPage:true},'',hash);
  route();chime(1);
}
function closeProject(){
  if(history.state?.fromPage){history.back();return}
  history.replaceState(null,'','#work');route();
  $('#work').scrollIntoView({behavior:'instant'});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  if(!projects.some(p=>'#'+p.id===a.hash))return;
  e.preventDefault();openProject(a.hash);
});
$('#close').onclick=closeProject;
reader.oncancel=e=>{e.preventDefault();closeProject()};
reader.onclick=e=>{
  if(e.target!==reader)return;
  const r=reader.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeProject();
};
function change(dir){openProject('#'+projects[(index+dir+projects.length)%projects.length].id)}
$('#prev').onclick=()=>change(-1);
$('#next').onclick=()=>change(1);
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(reader.open)reader.close();
    location.hash='all';schedule();
  }
  if(!reader.open||e.target.closest('video,select,input'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}
});
addEventListener('hashchange',route);
addEventListener('popstate',route);
route();
replay();
$('#wall').oninput=e=>{
  const wall=Number(e.target.value),reading=Math.min(wall,4.36);
  $('#wall-value').textContent=wall.toFixed(2)+' m';
  $('#reading').textContent=reading.toFixed(2)+' m';
  $('.virtual').style.setProperty('--distance',reading/4.36*100+'%');
  $('#beam').textContent=wall<4.36?'The wall blocks the original surface.':'The recorded surface is already at least as close.';
};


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
