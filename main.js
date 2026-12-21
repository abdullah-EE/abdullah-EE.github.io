import {clouds} from './planet.js';
import {orbit} from './orbit.js?v=orbit4';
const $=s=>document.querySelector(s);
for(const node of document.querySelectorAll('[hidden]'))node.hidden=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Helsinki'});
const updateClock=()=>$('time').textContent=clock.format(new Date());
updateClock();setInterval(updateClock,15000);

const tau=Math.PI*2, pause=$('#pause'),sound=$('#sound');
let audio,volume,paused=motion.matches;
function play(type){
  if(!audio||!volume.gain.value)return;
  const now=audio.currentTime, hit=type==='hit',zap=type==='zap',takeoff=type==='launch';
  const dur=takeoff?.7:hit?.45:zap?.18:.1;
  const amp=audio.createGain();amp.connect(volume);
  amp.gain.setValueAtTime(.001,now);amp.gain.linearRampToValueAtTime(takeoff?.11:hit?.18:.055,now+.01);
  amp.gain.exponentialRampToValueAtTime(.001,now+dur);
  const tone=audio.createOscillator();tone.type=hit||takeoff?'triangle':zap?'sawtooth':'square';
  tone.frequency.setValueAtTime(takeoff?80:hit?150:zap?1250:520,now);
  tone.frequency.exponentialRampToValueAtTime(takeoff?222:hit?32:zap?90:780,now+dur*.8);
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

const letters=[],glyphs='AB8XO!?*+/=02';
for(const line of document.querySelectorAll('h1 span')){
  const word=line.textContent;line.replaceChildren();
  for(const ch of word){
    const el=document.createElement('i');el.textContent=ch;line.append(el);
    el.style.width=(ch===' '?.19:el.getBoundingClientRect().width/parseFloat(getComputedStyle(line).fontSize))+'em';
    if(ch!==' '){
      letters.push([el,ch]);
      el.onpointerenter=()=>{if(!paused)el.animate([{color:'#75fbff',transform:'translateY(-.08em)'},{color:'#fff8ea',transform:'none'}],{duration:330})}
    }
  }
}
document.fonts.ready.then(()=>{
  restore();
  for(const [el] of letters)el.style.width='auto';
  const widths=letters.map(([el])=>el.getBoundingClientRect().width/parseFloat(getComputedStyle(el).fontSize));
  letters.forEach(([el],i)=>el.style.width=widths[i]+'em')
});
function fit(){
  $('.hero').style.setProperty('--scene-height',Math.max(210,$('.intro').offsetTop-47)+'px')
}
const layout=new ResizeObserver(fit);layout.observe($('.hero'));layout.observe($('.intro'));fit();
function restore(){for(const [el,ch] of letters){el.textContent=ch;el.classList.remove('lit')}}
function fall(){
  letters.forEach(([el],i)=>{
    el.animate([{transform:'translateY(0)'},{transform:'translateY(.23em) rotate(7deg)',color:'#72f6fe',offset:.36},{transform:'translateY(-.06em)',offset:.7},{transform:'none'}],{duration:460,delay:(15-i)*28})
  })
}
let elapsed=0,last=0,visible=true,manual=false;
const animatePlanet=clouds($('#planet'));
animatePlanet(0);
const engine=orbit($('#space'),play,total=>{
  $('#hits b').textContent=String(total).padStart(2,'0');
  if(manual||total===1||total%3===0){fall();manual=false}
},({firing,flying})=>{
  $('#fire').setAttribute('aria-disabled',String(firing));
  $('#launch').setAttribute('aria-disabled',String(flying));
  $('#fire span').textContent=firing?'Recharging':'Fire cannon';
  $('#launch span').textContent=flying?'In flight':'Launch rocket';
});
$('.sky').classList.add('scene-ready');
$('#play-scene').onclick=()=>{
  enableMotion();
  $('#pause').focus({preventScroll:true})
};
function fire(){
  if(paused)enableMotion();
  if(engine.shoot())manual=true
}
$('#fire').onclick=fire;
$('#launch').onclick=()=>{
  if(paused)enableMotion();
  engine.launch()
};
$('#space').onclick=fire;
document.addEventListener('keydown',e=>{
  if(e.code==='Space'&&scrollY<100&&!e.repeat&&e.target===document.body){e.preventDefault();fire()}
});
updatePause();
const watch=new IntersectionObserver(entries=>{for(const e of entries){
  if(e.target.id==='home')visible=e.isIntersecting
}});
watch.observe($('#home'));
function tick(now){
  requestAnimationFrame(tick);
  if(paused||!visible||document.hidden){last=now;return}
  if(now-last<30)return;
  const dt=Math.min(.1,(now-last)/1000);last=now;elapsed+=dt;
  engine.draw(dt);
  animatePlanet(elapsed);
  letters.forEach(([el,ch],i)=>{
    const p=elapsed%5.3-i*.045;
    const flash=(p>=0&&p<.13)||(p>.21&&p<.28);
    const v=elapsed<.85&&elapsed<i*.036+.16?glyphs[(Math.floor(elapsed*16)+i*3)%glyphs.length]:ch;
    if(el.textContent!==v)el.textContent=v;
    el.classList.toggle('lit',flash);
  })
}
requestAnimationFrame(tick);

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
  $('#work').dataset.project=page.id;
  if(store){history.replaceState(null,'','#'+page.id);play('blip')}
  if(!paused)page.animate([{opacity:.22,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:260})
}
function route(){
  const hash=location.hash==='#training'?'#realsim':location.hash;
  const i=projects.findIndex(p=>'#'+p.id===hash);
  if(i>=0){
    choose(i,false);
    $('#work').scrollIntoView({behavior:paused?'instant':'smooth'});
  }
}
choose(0,false);route();window.addEventListener('hashchange',route);
document.querySelectorAll('.prose a,.caption a').forEach(a=>a.onclick=e=>{
  if(!projects.some(p=>'#'+p.id===a.hash))return;
  e.preventDefault();history.pushState(null,'',a.hash);route()
});
$('#prev').onclick=()=>choose(current-1,true);
$('#next').onclick=()=>choose(current+1,true);
$('#work').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();choose(current+(e.key==='ArrowLeft'?-1:1),true);
  if(directory.contains(document.activeElement))links[current].focus({preventScroll:true})
});
const nav=[...document.querySelectorAll('header nav a')];
const theme=document.querySelector('meta[name="theme-color"]');
const themeColors={home:'#090722',about:'#30192d',work:'#0a2039',lab:'#0a292c',contact:'#271737'};
let navFrame=0;
function updateNav(){
  navFrame=0;
  $('header').classList.toggle('scrolled',scrollY>28);
  const key=nav.filter(link=>$(link.hash).getBoundingClientRect().top<innerHeight*.48).pop();
  const selected=scrollY+innerHeight>=document.body.scrollHeight-3?nav.at(-1):key;
  const section=selected?.hash.slice(1)||'home';
  if(document.documentElement.dataset.section===section)return;
  document.documentElement.dataset.section=section;
  theme.content=themeColors[section];
  nav.forEach(a=>{if(a===selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',()=>{
  if(!navFrame)navFrame=requestAnimationFrame(updateNav)
},{passive:true});
addEventListener('resize',updateNav);
updateNav();

// A planar two-link illustration, independent of the linked MuJoCo studio.
const pick=$('#pick');
let station=0, moving=false;
function pose(progress){
  const curve=v=>(1-Math.cos(Math.PI*Math.max(0,Math.min(v,1))))/2;
  const end=Number($('#reach').value);
  const from=station?end:315, to=station?315:end;
  const x=from+(to-from)*curve((progress-.36)/.31);
  const lower=curve(progress/.2)-curve((progress-.26)/.13)+curve((progress-.64)/.12)-curve((progress-.82)/.18);
  const grip=curve((progress-.19)/.07)-curve((progress-.76)/.06);
  const y=164+115*lower,dx=x-180,dy=y-264;
  const half=Math.acos(Math.min(1,Math.hypot(dx,dy)/360));
  const base=Math.atan2(dy,dx)-half;
  const set=(selector,x,y,a=0)=>$(selector).setAttribute('transform','translate('+x+' '+y+') rotate('+a*360/tau+')');
  set('#shoulder',180,264,base);
  set('#elbow',180+180*Math.cos(base),264+180*Math.sin(base),base+2*half);
  set('#hand',x,y);set('#block',x,progress>.23&&progress<.79?y+70:349);
  const opening=29-grip*8;
  $('#fingers').setAttribute('d','M-'+opening+' 41v21M'+opening+' 41v21')
}
pose(0);
pick.onclick=()=>{
  if(moving)return;
  moving=true;$('#reach').disabled=true;play('blip');
  const begin=performance.now();
  function move(now){
    const p=paused?1:Math.min(1,(now-begin)/2350);
    pose(p);
    if(p<1){requestAnimationFrame(move);return}
    station=1-station;$('#reach').disabled=false;play('blip');moving=false;
    $('#picked').textContent='Block at '+(station?'B':'A');
    const label='Move block to '+(station?'A':'B');
    pick.querySelector('span').textContent=label;pick.setAttribute('aria-label',label)
  }
  requestAnimationFrame(move)
};

$('#reach').oninput=e=>{
  const x=Number(e.target.value);
  $('output').value=x;
  $('#padB').setAttribute('x',x);
  $('#trace').setAttribute('d','M315 340V224H'+x+'V340');
  $('#pads').setAttribute('d','M273 351h84M'+(x-42)+' 351h84');
  pose(0);
};

const reveals=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    reveals.unobserve(e.target);
    if(!paused)e.target.animate([
      {transform:'translateY(-20px)',opacity:.4},
      {transform:'translateY(4px)',textShadow:'3px 2px #eb3cff,-3px -1px #1cd8ff',offset:.55},
      {transform:'none',textShadow:'none'}
    ],{duration:510,easing:'ease-out'})
  }
},{threshold:.35});
document.querySelectorAll('h2').forEach(el=>reveals.observe(el));
const sectionLinks=document.querySelectorAll('header a,.actions a,.end a[href="#home"]');
for(const link of sectionLinks)link.addEventListener('click',()=>{
  if(paused)return;
  const destination=$(link.hash);
  const visuals=destination.querySelector('.wrap')||destination.querySelector('.intro');
  visuals?.animate([
    {opacity:.7,transform:'translateY(18px)'},
    {opacity:1,transform:'none'}
  ],{duration:730,easing:'cubic-bezier(.2,.7,.36,1)'})
});
