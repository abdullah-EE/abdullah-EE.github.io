const $=s=>document.querySelector(s);
for(const node of document.querySelectorAll('[hidden]'))node.hidden=false;
const hero=$('.hero'), ship=$('#ship'), vehicle=$('#vehicle'), space=$('#space'), ctx=space.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Helsinki'});
const updateClock=()=>$('time').textContent=clock.format(new Date());
updateClock();setInterval(updateClock,15000);
let w,h,size,x,y,dpr,small,model,active=true,paused=motion.matches,tx=0,ty=0,mx=0,my=0,t=0,last=0,started=null;
let seed=117;
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
const stars=Array.from({length:510},()=>[rnd(),rnd(),rnd(),rnd()]);
const exhaust=Array.from({length:185},()=>[rnd(),rnd(),rnd(),rnd()]);
const tau=Math.PI*2;
function resize(){
  w=hero.offsetWidth; h=hero.offsetHeight; small=w<=760;
  size=small?Math.min(w*1.06,(h-430)*.99):Math.min(w*.565,h*.854);
  x=w*(small?.57:.732);
  const limit=$('.intro').offsetTop;
  if(small){
    size=Math.min(size,(limit-72)*1.12);
    space.style.maskImage='linear-gradient(black '+(limit-78)+'px,transparent '+(limit-3)+'px)'
  }else space.style.maskImage='';
  y=small?(limit+65)/2:h*.439;
  dpr=Math.min(devicePixelRatio,1.6);
  space.width=w*dpr;space.height=h*dpr;ctx.scale(dpr,dpr);
  ship.style.width=ship.style.height=size+'px';
  draw(0,0)
}
function halo(x,y,rx,ry,c,a){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  const grad=ctx.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,c);grad.addColorStop(1,'transparent');
  ctx.globalAlpha=a; ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function renderPlume(boost){
  ctx.globalCompositeOperation='lighter';
  const f=1+.035*Math.cos(t*27)+boost*.8;
  ctx.scale(size/1000,size/1000);
  halo(0,60,203,400,'#005aff',.34*f);
  halo(0,12,108,190,'#0088ff',.67*f);
  for(let i=0;i<18;i++){
    const r=48-i*2, length=(525-i*18)*f;
    const gradient=ctx.createLinearGradient(0,0,0,length);
    gradient.addColorStop(0,i>6?'#b5fcff':'#008aff');
    gradient.addColorStop(.25,i>6?'#3adfff':'#0064ff');
    gradient.addColorStop(.75,'#004aff');gradient.addColorStop(1,'transparent');
    ctx.globalAlpha=.19;ctx.fillStyle=gradient;ctx.beginPath();
    ctx.moveTo(-r,-5);ctx.quadraticCurveTo(-r*.75,length*.31,0,length);ctx.quadraticCurveTo(r*.75,length*.31,r,-5);ctx.fill()
  }
  halo(0,9,156,7,'#45aaff',.95);halo(0,20,55,80,'white',1);
  for(const [u,v,k,s] of exhaust){
    const age=(u+t*(.32+s))%1;
    const sx=(v-.5)*(46+age*260), sy=age*580*f;
    ctx.globalAlpha=(1-age)*(.22+k*.76);ctx.fillStyle=k>.4?'#79dfff':'#007dff';
    ctx.fillRect(sx,sy,.65+k*2,2+k*20*f)
  }
}
// Branching corona at ignition. Generate a fresh path for each discharge.
function arc(power){
  ctx.shadowColor='#10aaff';ctx.shadowBlur=11;
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      ctx.globalAlpha=power*(i?.45:1);
      ctx.strokeStyle=i?'#077aff':'#95eaff';
      ctx.lineWidth=i?2:3;
      ctx.beginPath();ctx.moveTo(34*side,0);
      for(let j=1;j<=40;j++){
        const f=j/40;
        ctx.lineTo(side*(34+Math.sin(Math.PI*f)*(40+Math.random()*46)),f*355+Math.random()*19)
      }
      ctx.stroke()
    }
  }
}
function draw(power,travel){
  ctx.clearRect(0,0,w,h);
  const angle=(small?.83:.64)+(model?mx*.06+Math.sin(t*.75)*.016:0);
  const px=x+Math.sin(angle)*travel+mx*10, py=y-Math.cos(angle)*travel+my*9+5*Math.sin(t*1.2);
  ctx.save();
  for(const [u,v,k,s] of stars){
    const sx=(u*w-mx*15*k+w)%w,sy=(v*h+t*1.4*k-my*15*k+h)%h;
    ctx.globalAlpha=(.12+s*.62)*(.81+.19*Math.cos(t*1.3+u*80));ctx.strokeStyle=k>.65?'#afdeff':'#86aacc';ctx.lineWidth=.4+k*1.15;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-.6-power*s*25,sy+.6+power*s*32);ctx.stroke()
  }
  ctx.restore();
  ctx.save();ctx.translate(px,py);ctx.rotate(angle);
  ctx.translate(0,size*.438);
  renderPlume(power);
  if(power>0)arc(power);
  ctx.restore();
  ship.style.transform='translate3d('+(px-size/2)+'px,'+(py-size/2)+'px,0)';
  if(!model)ship.style.transform+=' rotate('+(angle-.64)+'rad)';
  model?.(Math.min(1520,Math.ceil(size*Math.max(dpr,1.45))),angle,-.17+Math.sin(t*.65)*.115+mx*.34+power*1.52,my*.09,power)
}
function frame(now){
  if(!active||document.hidden||paused){last=now;return}
  if(now-last<1000/45)return;
  t+=Math.min(.05,(now-last)/1000);last=now;
  mx+=(tx-mx)*.073;my+=(ty-my)*.073;
  const elapsed=started===null?0:Math.max(0,(now-started)/1000);
  const power=Math.min(1,elapsed*1.65);
  draw(power,Math.pow(Math.max(0,elapsed-.47),2)*size*1.45)
}
hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/w-.5;ty=e.clientY/h-.5}});
hero.addEventListener('pointerleave',()=>{tx=ty=0});
new IntersectionObserver(([e])=>active=e.isIntersecting).observe(hero);
const layoutObserver=new ResizeObserver(resize);
layoutObserver.observe(hero);layoutObserver.observe($('.intro'));
resize();
function tick(now){frame(now);requestAnimationFrame(tick)}
requestAnimationFrame(tick);
ship.style.backgroundImage='url(assets/rocket.png)';
import('./vehicle.js').then(({buildVehicle})=>{
  if(!vehicle.getContext('webgl2',{alpha:true,antialias:true}))throw Error('No WebGL');
  model=buildVehicle(vehicle);ship.style.backgroundImage='';vehicle.style.transform='';draw(0,0)
}).catch(()=>{ship.style.backgroundImage='url(assets/rocket.png)'});


const launch=$('#launch'),pause=$('#pause'),sound=$('#sound');
const letters=[];
for(const line of document.querySelectorAll('h1 span')){
  const dot=line.querySelector('b');dot?.remove();
  const text=line.textContent;line.replaceChildren();
  for(const ch of text){
    const letter=document.createElement('i');letter.textContent=ch;
    if(ch===' ')letter.style.width='.24em';
    line.append(letter);letters.push(letter)
  }
  if(dot){line.append(dot);letters.push(dot)}
}
const light='0 0 .14em #8be8ff,0 0 .4em #007bff';
function enter(){
  if(paused)return;
  letters.forEach((letter,i)=>letter.animate([
    {opacity:0,transform:'translateY(-.45em)'},
    {opacity:1,transform:'translateY(.03em)',color:'#beedff',textShadow:light,offset:.58},
    {opacity:1,transform:'translateY(0)'}
  ],{duration:640,delay:i*32,easing:'cubic-bezier(.22,.8,.26,1)',fill:'backwards'}))
}
enter();
letters.forEach(el=>el.onpointerenter=()=>{
  if(!paused&&started===null)el.animate([{textShadow:light,color:'#8ce6ff',transform:'translateY(-.045em)'},{textShadow:'none',transform:'none'}],{duration:520})
});

let audio, volume, timer, navigating=false;
function play(boost){
  if(!audio||sound.getAttribute('aria-pressed')==='false')return;
  const now=audio.currentTime, dur=boost?2.2:.25;
  const amp=audio.createGain();amp.connect(volume);
  amp.gain.setValueAtTime(.001,now);amp.gain.exponentialRampToValueAtTime(boost?.29:.07,now+dur*.24);
  amp.gain.exponentialRampToValueAtTime(.001,now+dur);
  const tone=audio.createOscillator();tone.frequency.setValueAtTime(boost?46:590,now);
  tone.frequency.exponentialRampToValueAtTime(boost?142:880,now+dur*.6);
  tone.connect(amp);tone.start();tone.stop(now+dur);
  if(boost){
    const noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*dur),audio.sampleRate);
    const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
    source.buffer=noise;filter.frequency.setValueAtTime(180,now);
    filter.frequency.exponentialRampToValueAtTime(2600,now+1.12);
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
  play(false)
};
function updatePause(){
  const label=paused?'Resume motion':'Pause motion';
  pause.title=label;pause.setAttribute('aria-label',label);
  pause.querySelector('path').setAttribute('d',paused?'M5 3 14 9 5 15Z':'M6 3v12m6-12v12');
  document.documentElement.classList.toggle('paused',paused);
  if(paused){hero.getAnimations({subtree:true}).forEach(a=>a.cancel());reset()}
}
pause.onclick=()=>{paused=!paused;updatePause()};
motion.onchange=()=>{paused=motion.matches;updatePause()};
function reset(){
  clearTimeout(timer);started=null;navigating=false;
  $('#flight').textContent='In orbit';launch.querySelector('span').textContent='Launch rocket';
  for(const el of letters)el.getAnimations().forEach(a=>a.cancel());
  draw(0,0)
}
function go(){
  navigating=true;
  location.hash='work';
  $('#work').focus({preventScroll:true});
  timer=setTimeout(reset,850)
}
launch.onclick=()=>{
  if(navigating)return;
  if(paused||started!==null){clearTimeout(timer);go();return}
  started=performance.now();play(true);
  $('#flight').textContent='Ignition';launch.querySelector('span').textContent='Skip to work';
  letters.forEach((el,i)=>{
    const dx=(rnd()-.5)*1.3;
    el.animate([
      {transform:'none'},
      {transform:'translateY(-.04em)',color:'#b8f6ff',textShadow:light,offset:.33},
      {transform:'translateY(0)',opacity:1,textShadow:light,offset:.43},
      {transform:'translate('+dx+'em,1.9em) rotate('+dx*40+'deg)',opacity:.75,offset:.82},
      {transform:'translate('+dx*2+'em,4em) rotate('+dx*80+'deg)',opacity:0}
    ],{delay:130+(letters.length-i)*26,duration:1050,fill:'forwards'})
  });
  timer=setTimeout(go,1710)
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&started!==null)reset()});
document.addEventListener('click',e=>{if(started!==null&&e.target.closest('a'))reset()});
window.addEventListener('scroll',()=>{if(started!==null&&!navigating&&scrollY>90)reset()},{passive:true});
updatePause();

// A planar two-link illustration, independent of the linked MuJoCo studio.
const pick=$('#pick');
let station=0, moving=false;
function pose(progress){
  const curve=v=>(1-Math.cos(Math.PI*Math.max(0,Math.min(v,1))))/2;
  const from=station?510:315, to=station?315:510;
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
  moving=true;
  const begin=performance.now();
  function move(now){
    const p=paused?1:Math.min(1,(now-begin)/2350);
    pose(p);
    if(p<1){requestAnimationFrame(move);return}
    station=1-station;moving=false;
    $('#picked').textContent='Block at '+(station?'B':'A');
    const label='Move block to '+(station?'A':'B');
    pick.querySelector('span').textContent=label;pick.setAttribute('aria-label',label)
  }
  requestAnimationFrame(move)
};
const panels=[...document.querySelectorAll('details')];
function followLink(){
  const panel=panels.find(el=>'#'+el.id===location.hash);
  if(panel){panel.open=true;panel.scrollIntoView()}
}
panels.forEach(panel=>panel.addEventListener('toggle',()=>{
  if(panel.open&&location.hash!=='#'+panel.id)history.replaceState(null,'','#'+panel.id);
  else if(!panel.open&&location.hash==='#'+panel.id)history.replaceState(null,'','#work')
}));
window.addEventListener('hashchange',followLink);followLink();
