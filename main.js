const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const reducesMotion = matchMedia('(prefers-reduced-motion: reduce)');

const toggle = $('#toggle');
const menu = $('#menu');
function navOpen(open){
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => {
  navOpen(!menu.classList.contains('open'));
  if(menu.classList.contains('open'))$('a',menu).focus({preventScroll:true});
};
document.addEventListener('focusin',e=>{
  if(!menu.contains(e.target)&&e.target!==toggle)navOpen(false);
});
document.addEventListener('click', event => { if(!toggle.contains(event.target)) navOpen(false) });
document.addEventListener('keydown', event => {
  if(event.key==='Escape' && menu.classList.contains('open')){navOpen(false); toggle.focus()}
});
const compactNav = matchMedia('(max-width: 760px)');
compactNav.addEventListener('change',()=>navOpen(false));
const header = $('header');
let active=-1;
const navLinks = $$('nav a');
const sections = navLinks.map(a=>$(a.hash));
function alignHighlight(){
  if(compactNav.matches || active < 0) return;
  const link=navLinks[active];
  menu.style.setProperty('--left',link.offsetLeft+'px');
  menu.style.setProperty('--width',link.offsetWidth+'px');
}
function markSection(){
  const range=document.documentElement.scrollHeight-innerHeight;
  header.style.setProperty('--progress',range>0?Math.min(1,Math.max(0,scrollY/range)):0);
  const last = window.innerHeight+window.scrollY >= document.documentElement.scrollHeight - 3;
  const selected = last ? sections.length-1 : Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.34));
  if(active===selected)return;
  active=selected;
  navLinks.forEach((a,i)=>{
    if(i===selected) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  alignHighlight();
}
new ResizeObserver(alignHighlight).observe(menu);
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',markSection);
markSection();

const root=document.documentElement;
const bench=$('.bench'), assembly=$('.assembly'), model=$('.model');
const pins=$$('.pin'), info=$('#explanation'), explode=$('#explode');
const motion=$('#motion'), theme=$('.theme');
function remember(key,value){try{localStorage.setItem(key,value)}catch{}}
function updateTheme(){
  const light=root.dataset.theme==='light';
  $('use',theme).setAttribute('href',light?'#moon':'#sun');
  theme.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');
  $('meta[name="theme-color"]').content=light?'#fafbfc':'#0a0b0d';
}
updateTheme();
theme.onclick=()=>{
  const light=root.dataset.theme!=='light';
  root.dataset.theme=light?'light':'dark';
  remember('aks-light',String(light));
  updateTheme();
};
const still=()=>root.classList.contains('paused')||reducesMotion.matches;
function setMotion(paused){
  root.classList.toggle('paused',paused);
  root.classList.toggle('animated',!paused);
  if(paused)root.classList.add('no-entrance');
  const label=paused?'Play animations':'Pause animations';
  $('use',motion).setAttribute('href',paused?'#play':'#pause');
  motion.setAttribute('aria-label',label);
  motion.title=label;
  if(paused)resetPosition();
}
setMotion(reducesMotion.matches||root.classList.contains('paused'));
reducesMotion.addEventListener('change',()=>setMotion(reducesMotion.matches));
motion.onclick=()=>{
  const paused=!root.classList.contains('paused');
  setMotion(paused);
  remember('aks-motion',paused?'off':'on');
};

// Copper traces behind the package, projected along the four pin banks.
const traces=[];
for(let side=0;side<4;side++){
  const theta=side*Math.PI/2, cos=Math.cos(theta),sin=Math.sin(theta);
  const right=side<2?1:-1,down=(side===0||side===3)?1:-1;
  function xy(r,t){
    const x=r*cos-t*sin,y=r*sin+t*cos;
    return [300+65.3*x+49.9*y,388+24.4*x-31.9*y];
  }
  for(let j=0;j<25;j++){
    if(j===5||j===15||j===19)continue;
    const t=(j-12)*.133;
    const [x,y]=xy(1.58,t);
    const [a,b]=xy(2.6+(j%5)*.18+Math.sin(j*.8)*.21,t);
    const c=a+right*(12+(j*13)%76);
    const leg=(j%3?1:0)*(22+(j*17)%86);
    const x2=c+leg*right,y2=b+leg*down*.64;
    const end=x2+right*(j%2?0:59);
    const path='M'+x+','+y+' L'+a+','+b+' H'+c+' L'+x2+','+y2+' H'+end;
    const lit=[4,11,20].includes(j);
    traces.push('<path d="'+path+'" stroke="'+(lit?'var(--orange)':'currentColor')+'" opacity="'+(lit?.52:.47)+'" stroke-width="'+(lit?1.25:1)+'"/><circle cx="'+end+'" cy="'+y2+'" r="'+(lit?2.6:2.1)+'" stroke="currentColor" fill="'+(lit?'var(--orange)':'var(--paper)')+'"/>');
    if(lit)traces.push('<path d="'+path+'" class="pulse" stroke="var(--orange)" pathLength="100" stroke-width="1.8" style="animation-delay:-'+((side+j)*.71%4)+'s"/>');
  }
}
$('#wires').innerHTML=traces.join('');
function resetPosition(){
  bench.style.removeProperty('--dx');bench.style.removeProperty('--dy');
}
assembly.onpointermove=e=>{
  if(still()||e.pointerType!=='mouse'||!info.hidden)return;
  const r=assembly.getBoundingClientRect();
  bench.style.setProperty('--dx',((e.clientX-r.x)/r.width-.5)*16+'px');
  bench.style.setProperty('--dy',((e.clientY-r.y)/r.height-.5)*14+'px');
};
assembly.onpointerleave=resetPosition;
const descriptions=[
  ['Package lid','The top cover protects the die and helps spread heat away from it.'],
  ['Silicon die','The transistors and wiring here implement the processor’s logic and memory.'],
  ['Substrate','Conductive tracks route power and signals between the die and the external pins.']
];
let inspected=null;
function hideInfo(focus=false){
  if(focus&&inspected)inspected.focus({preventScroll:true});
  pins.forEach(pin=>pin.setAttribute('aria-expanded','false'));
  inspected=null;
  info.hidden=true;
}
pins.forEach((pin,index)=>pin.onclick=()=>{
  const close=inspected===pin;
  hideInfo();
  if(close)return;
  inspected=pin;
  resetPosition();
  pin.setAttribute('aria-expanded','true');
  $('b',info).textContent=descriptions[index][0];
  $('p',info).textContent=descriptions[index][1];
  info.style.setProperty('--top',['31%','22%','40%'][index]);
  info.style.setProperty('--left',index===1?'39%':'9%');
  info.hidden=false;
});
$('button',info).onclick=()=>hideInfo(true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inspected)hideInfo(true)});
document.addEventListener('click',e=>{if(!assembly.contains(e.target))hideInfo()});
model.onclick=explode.onclick=()=>{
  if(inspected)hideInfo();
  bench.classList.remove('start');
  const closed=bench.classList.toggle('closed');
  explode.setAttribute('aria-checked',String(!closed));
  model.setAttribute('aria-label',closed?'Explode chip':'Assemble chip');
};
if(!still() && scrollY<100 && !location.hash){
  bench.classList.add('start');
  requestAnimationFrame(()=>requestAnimationFrame(()=>bench.classList.remove('start')));
}

// Display one byte. Data is sampled on rising edges and changes on falling edges.
const hex=b=>'0x'+parseInt(b.join(''),2).toString(16).toUpperCase().padStart(2,'0');
function showByte(bits){
  const graph=$('.signals svg');
  $('#byte').textContent=hex(bits);
  graph.parentElement.setAttribute('aria-label','Simulated clock, transmit and receive traces for byte '+hex(bits));
  graph.innerHTML=[17,42,67].map((y,row)=>{
    let d='M0 '+y;
    bits.forEach((bit,k)=>{
      d+=row===0?'h50v-10h50v10':'V'+(y-bit*10)+'H'+(k+1)*100;
    });
    return '<path d="'+d+'" fill="none" vector-effect="non-scaling-stroke" stroke="'+['currentColor','var(--black)','var(--text)'][row]+'" stroke-width="1.45"/>';
  }).join('');
}
if('IntersectionObserver' in window){
 const visible=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(entry.target.matches('.hero')){root.classList.toggle('offscreen',!entry.isIntersecting);continue}
     if(entry.isIntersecting){
       const el=entry.target;
       if(!still() && el.animate)el.animate([{opacity:.15,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.18,.8,.27,1)'});
       visible.unobserve(el);
     }
   }
 },{threshold:.035});
 $$('.hero,article,.split>div,.section-top').forEach(el=>visible.observe(el));
}
const filters=$$('[data-filter]');
filters.forEach(btn => btn.onclick=()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
  const type=btn.dataset.filter;
  $$('article').forEach(card=>{
    card.hidden=type!=='all' && !card.dataset.tags.split(' ').includes(type);
    if(!card.hidden&&!still()&&card.animate)card.animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:300});
  });
});

let initial=[1,0,1,0,0,1,1,0];
showByte(initial);
function plot(svg,bits){
  const x0=70, step=38, end=x0+8*step;
  let html='';
  const path=(d,color,width=1.8)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
  const label=(x,y,t,c='#d5dbe0')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'">'+t+'</text>';
  for(let i=0;i<8;i++){
    html+=path('M'+(x0+i*step)+' 22V192','#373e44',.8);
    html+=label(x0+i*step+14,32,bits[i],'#ffad83');
  }
  html+=path('M'+end+' 22V192','#373e44',.8);
  let clk='M55 65H'+x0;
  bits.forEach((_,i)=>{clk+=' h19v-21h19v21'});
  html+=label(12,60,'SCLK')+path(clk+'H389','#ff7137',2.1);
  function data(y){
    let d='M55 '+y+'H'+x0;
    bits.forEach((b,i)=>{d+=' V'+(y-b*21)+' H'+(x0+(i+1)*step)});
    return d+' H389';
  }
  html+=label(12,99,'MOSI')+path(data(104),'#f4f6f8');
  html+=label(12,138,'MISO')+path(data(143),'#64d8bd');
  html+=label(12,177,'CS_n')+path('M55 161H64V182H380V161H389','#ff7137');
  svg.innerHTML=html;
}
plot($('.scope .chart'), initial);
const modal=$('dialog');
const content=$('#content');
let loopTimer;
function loopback(){
  const bits=initial.slice();
  const wrap=$('#bits');
  const send=$('#send');
  const result=$('#result');
  const svg=$('.lab .chart');

  function update(){
    $$('#bits button').forEach((btn,i)=>{
      btn.textContent=bits[i];
      btn.setAttribute('aria-pressed',String(!!bits[i]));
    });
    $('#tx').textContent='TX '+hex(bits);
    result.textContent='Ready to send';
    plot(svg,bits);
  }
  bits.forEach((_,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label','Bit '+(7-i));
    b.onclick=()=>{bits[i]^=1;update()};
    wrap.append(b);
  });
  update();
  send.onclick=()=>{
    const controls=[$('#send'),...$$('#bits button')];
    controls.forEach(b=>b.disabled=true);
    const rx=[];
    function clock(){
      rx.push(bits[rx.length]);
      result.textContent='RX '+rx.join('').padEnd(8,'·');
      const pos=70+(rx.length-1)*38+19;
      plot(svg,bits);
      svg.insertAdjacentHTML('beforeend','<path d="M'+pos+' 20V192" stroke="#fff" stroke-dasharray="3 3"/>');
      if(rx.length===8){
        initial=bits.slice();
        showByte(initial);
        plot($('.scope .chart'),initial);
        $('.scope .chart').setAttribute('aria-label','SPI timing traces for byte '+hex(initial));
        result.textContent='RX '+hex(rx)+' · '+rx.join('')+' · Match';
        controls.forEach(b=>b.disabled=false);
        plot(svg,bits);
      } else loopTimer=setTimeout(clock,still()?0:145);
    }
    clock();
  };
}
const triggers=$$('[data-project]');
let quick=false;
function openProject(id){
  if(modal.open || !triggers.some(btn=>btn.dataset.project===id)) return;
  content.dataset.current=id;
  content.replaceChildren($('#'+id).content.cloneNode(true));
  if(id==='spi')loopback();
  modal.showModal();
  modal.scrollTop=0;
  if(id==='spi' && document.activeElement===$('#close') && location.hash==='#spi' && quick){
    $('.lab').scrollIntoView({block:'center',behavior:'instant'});
    $('#bits button').focus({preventScroll:true});
  }
}
triggers.forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.project;
  if(modal.open)return;
  quick=btn.classList.contains('edit-wave');
  history.pushState({project:true},'','#'+id);
  openProject(id);
});
function syncProject(){
  const id=location.hash.slice(1);
  if(modal.open && content.dataset.current!==id)modal.close();
  else openProject(id);
}
window.addEventListener('hashchange',syncProject);
syncProject();
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal) modal.close()});
modal.onclose=()=>{
  quick=false;
  clearTimeout(loopTimer);
  content.replaceChildren();
  if(location.hash==='#'+content.dataset.current){
    if(history.state?.project)history.back();
    else {
      history.replaceState(null,'','#projects');
      $('#projects').scrollIntoView({behavior:'instant'});
    }
  } else openProject(location.hash.slice(1));
};
let copyTimer;
$('#copyEmail').onclick=async()=>{
  const status=$('.mail span');
  const link=$('.mail a');
  try{
    await navigator.clipboard.writeText(link.textContent);
    status.textContent='Copied';
  }catch{
    const selection=window.getSelection();
    selection.selectAllChildren(link);
    status.textContent='Email selected for copying';
  }
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>status.textContent='',3000);
};
