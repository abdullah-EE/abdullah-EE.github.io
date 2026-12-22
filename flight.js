import {saturn} from './saturn.js?v=14';

import {assembly} from './orbit.js?v=18';
const $=s=>document.querySelector(s);
for(const node of document.querySelectorAll('[hidden]:not(#planet)'))node.hidden=false;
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
  animatePlanet(elapsed);
  engine.tick(dt);
}
document.addEventListener('visibilitychange',schedule);
