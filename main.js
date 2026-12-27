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
  const progress=range>0?Math.min(1,Math.max(0,scrollY/range)):0;
  document.documentElement.style.setProperty('--progress',progress);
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
if(document.fonts) document.fonts.load('700 64px Shandilya','AMRITANSHU').then(faces=>{
  if(faces.length) root.classList.add('lettered');
}).catch(()=>{});
const bench=$('.bench'), assembly=$('.assembly'), model=$('.model');
const pins=$$('.pin'), info=$('#explanation'), explode=$('#explode');
const motion=$('#motion'), theme=$('.theme');
function remember(key,value){try{localStorage.setItem(key,value)}catch{}}
const themeSelect=$('select',theme);
function updateTheme(){
  const choice=root.dataset.theme;
  const [icon,colour]={light:['sun','#f6f3e9'],dark:['moon','#151c2a'],blueprint:['draft','#0b326b']}[choice];
  themeSelect.value=choice;
  $$('.slice img').forEach(img=>{
    const src=img.getAttribute('src').split('#')[0]+(choice==='blueprint'?'#blueprint':'');
    if(img.getAttribute('src')!==src)img.src=src;
  });
  $('use',theme).setAttribute('href','#'+icon);
  $('meta[name="theme-color"]').content=colour;
}
updateTheme();
themeSelect.onchange=()=>{
  root.dataset.theme=themeSelect.value;
  remember('portfolio-theme',root.dataset.theme);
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
  ['Package lid','#about','About me','The top cover protects the die and helps spread heat away from it.'],
  ['Silicon die','#projects','Selected projects','The transistors and wiring here implement the processor’s logic and memory.'],
  ['Substrate','#skills','Skills and tools','Conductive tracks route power and signals between the die and the external pins.'],
  ['Pins','#contact','Get in touch','Pins connect the package to the board and carry signals in and out.']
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
  if(Number(separation.value)<100)separate(100);
  inspected=pin;
  resetPosition();
  pin.setAttribute('aria-expanded','true');
  $('b',info).textContent=descriptions[index][0];
  $('a',info).href=descriptions[index][1];
  $('a',info).textContent=descriptions[index][2]+' →';
  $('p',info).textContent=descriptions[index][3];
  info.style.setProperty('--top',['31%','22%','40%','19%'][index]);
  info.style.setProperty('--left',index===1?'18%':'6%');
  info.hidden=false;
  $('a',info).focus({preventScroll:true});
});
$('a',info).onclick=()=>hideInfo();
$('button',info).onclick=()=>hideInfo(true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inspected)hideInfo(true)});
document.addEventListener('click',e=>{if(!assembly.contains(e.target))hideInfo()});
const separation=$('#separation');
function separate(percent,instant=false){
  if(inspected)hideInfo();
  bench.classList.remove('start');
  bench.classList.toggle('scrubbing',instant);
  bench.classList.toggle('closed',percent===0);
  bench.classList.toggle('partial',percent<85);
  bench.style.setProperty('--spread',percent/100);
  const next=percent>0?'Assemble chip':'Separate layers';
  explode.setAttribute('aria-checked',String(percent>0));
  explode.title=next;
  $('span',explode).textContent=next;
  model.setAttribute('aria-label',next);
  separation.value=percent;
  separation.setAttribute('aria-valuetext',percent===0?'Assembled':percent===100?'Fully exploded':percent+'% separated');
}
// Stop automatic assembly after deliberate interaction until the visitor returns to the top.
let manualChip=false;
separation.oninput=()=>{manualChip=true;separate(Number(separation.value),true)};
model.onclick=explode.onclick=()=>{manualChip=true;separate(Number(separation.value)>0?0:100)};
let frame,previousY=scrollY;
function followScroll(){
  frame=0;
  const y=scrollY;
  const top=bench.getBoundingClientRect().top;
  const height=bench.offsetHeight;
  const progress=Math.min(1,Math.max(0,(header.offsetHeight-top)/(.68*height)));
  if(y<=1 && previousY>2) manualChip=false;
  previousY=y;
  if(still() || manualChip || !info.hidden || bench.querySelector(':focus-visible'))return;
  const spread=Math.round(100*(1-progress));
  if(Number(separation.value)!==spread) separate(spread,true);
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(followScroll)},{passive:true});

if(!still() && scrollY<100 && !location.hash){
  bench.classList.add('start');
  requestAnimationFrame(()=>requestAnimationFrame(()=>bench.classList.remove('start')));
}

// Display one byte. Data is sampled on rising edges and changes on falling edges.
const hex=b=>'0x'+parseInt(b.join(''),2).toString(16).toUpperCase().padStart(2,'0');
function showByte(bits){
  const graph=$('.signals svg');
  $('#byte').textContent=hex(bits);
  // Echo the eight data levels from the SPI demo in the display lettering.
  $('.signature path').setAttribute('d','M0 60H12'+bits.map(b=>'V'+(b?10:60)+'h23').join('')+'V60H208');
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
       el.classList.add('seen');
       if(!still() && el.animate)el.animate([{opacity:.15,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.18,.8,.27,1)'});
       visible.unobserve(el);
     }
   }
 },{threshold:.035});
 $$('.hero,article,.split>div,.section-top,.split>h2,.journey details').forEach(el=>visible.observe(el));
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

const modal=$('dialog');
const content=$('#content');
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
    result.textContent='8 cycles · '+(8/Number($('#speed').value)).toFixed(1)+' s simulated';
    plot(svg,bits);
  }
  bits.forEach((_,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label','Bit '+(7-i));
    b.onclick=()=>{bits[i]^=1;update()};
    wrap.append(b);
  });
  const rate=$('#speed');
  rate.onchange=update;
  update();
  send.onclick=()=>{
    const controls=[send,$('#speed'),...$$('#bits button')];
    controls.forEach(b=>b.disabled=true);
    const rx=[];
    const interval=1000/Number(rate.value);
    function clock(){
      rx.push(bits[rx.length]);
      result.textContent='RX '+rx.join('').padEnd(8,'·');
      const pos=70+(rx.length-1)*38+19;
      plot(svg,bits);
      svg.insertAdjacentHTML('beforeend','<path d="M'+pos+' 20V192" stroke="#fff" stroke-dasharray="3 3"/>');
      if(rx.length===8){
        initial=bits.slice();
        showByte(initial);

        result.textContent='RX '+hex(rx)+' · '+rx.join('')+' · Match';
        controls.forEach(b=>b.disabled=false);
        plot(svg,bits);
      } else setTimeout(clock,still()?0:interval);
    }
    setTimeout(clock,still()?0:interval/2);
  };
}
loopback();

function choices(group,render,selected=0){
  const buttons=$$('button',group);
  function choose(index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    render(index);
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  choose(selected);
}
choices($('.util .choices'),index=>{
  const used=index?9.6:128;
  $('#usage').textContent=used+'%';
  $('#headroom').textContent=index?'90.4% of LUTs free':'28% over capacity';
  $('.capacity i').style.width=used/1.28+'%';
  $('.capacity').classList.toggle('over',!index);
},1);

// Synthetic, normalised sensor signals, deliberately separate from the hardware record.
choices($('.sensor .choices'),mode=>{
  const colours=['#ffa478','#75e1cb','#d4dafa'];
  const labels=['Pressure','Motion','Sound'];
  const note=[
    'Regular breathing · pressure and sound rise together.',
    'Pause · pressure stays steady while the sound trace falls quiet.',
    'Movement · a sudden shift affects all three sensors.'
  ][mode];
  const graph=$('.sensor svg');
  graph.setAttribute('aria-label',note);
  $('#pattern').textContent=note;
  graph.innerHTML=(mode?'<rect x="219" y="4" width="120" height="166" fill="#ff82471c"/>':'')+
    labels.map((label,row)=>{
      const y=32+55*row;
      let d='';
      for(let i=0;i<=360;i++){
        const t=i*Math.PI/36, middle=i>=120&&i<240;
        const pulse=Math.sin(t),noise=Math.sin(t*25)*Math.cos(t*7);
        let amplitude=[pulse*12,2*pulse+noise*2,(1+pulse)*noise*10][row];
        if(middle&&mode===1)amplitude=noise*.6;
        if(middle&&mode===2)amplitude=[-9+noise*7,19*noise,15*noise][row];
        d+=(i?'L':'M')+(99+i)+' '+(y-amplitude).toFixed(1);
      }
      return '<text fill="#ebebea" x="1" y="'+(y+4)+'">'+label+'</text><path d="M99 '+y+'h360" stroke="#596270" stroke-dasharray="2 4"/><path class="trace" pathLength="1" d="'+d+'" fill="none" stroke="'+colours[row]+'" stroke-width="2"/>';
    }).join('');
});

// Jaipur uses Indian Standard Time throughout the year.
const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
const lamps=$('.lamps');
lamps.replaceChildren(...Array.from({length:18},()=>document.createElement('i')));
function tick(){
  if(document.hidden)return;
  const time=localTime.format(new Date());
  $('.clock time').textContent=time;
  $('.clock time').dateTime=time;
  const binary=time.split(':').map(s=>Number(s).toString(2).padStart(6,'0')).join('');
  [...lamps.children].forEach((light,i)=>light.classList.toggle('on',binary[i]==='1'));
}
tick();
setInterval(tick,1000);
document.addEventListener('visibilitychange',tick);
function logicLab(){
  const inputs=$$('.gate-board button'),gate=$('#gate');
  const bits=[1,0];
  function redraw(){
    const name=gate.value;
    const fn=(a,b)=>({AND:a&b,OR:a|b,XOR:a^b,NAND:1-(a&b),NOR:1-(a|b),XNOR:1-(a^b)})[name];
    const output=fn(...bits);
    $('#led').textContent=output;
    $('#led').classList.toggle('lit',!!output);
    $('#gate-result').textContent=bits.join(' '+name+' ')+' = '+output;
    inputs.forEach((b,i)=>{
      b.textContent=(i?'B':'A')+' = '+bits[i];
      b.setAttribute('aria-pressed',String(!!bits[i]));
    });
    $$('.gate-board svg>path').forEach((l,i)=>l.style.stroke=(i<2?bits[i]:output)?'#ff8250':'#737b89');
    const or=name.endsWith('OR');
    const negated=name.startsWith('N')||name==='XNOR';
    const body=or?'M65 12Q151 10 187 56Q151 102 65 100Q115 56 65 12Z':'M80 12H139A44 44 0 0 1 139 100H80Z';
    $('.gate-board g').innerHTML='<path fill="#181e28" d="'+body+'"/>'+
      (name.includes('X')?'<path d="M52 12Q102 56 52 100"/>':'')+
      (negated?'<circle cx="195" cy="56" r="10" fill="#181e28"/>':'');
    $('.gate-lab tbody').innerHTML=[0,1,2,3].map(n=>{
      const a=n>>1,b=n&1;
      return '<tr class="'+(a===bits[0]&&b===bits[1]?'selected':'')+'"><td>'+a+'</td><td>'+b+'</td><td>'+fn(a,b)+'</td></tr>';
    }).join('');
  }
  inputs.forEach((input,i)=>input.onclick=()=>{bits[i]^=1;redraw()});
  gate.onchange=redraw;
  redraw();
}
function evidence(index){
  const captions=[
    'VSDSquadron FPGA Mini connected to the CH340 USB-to-UART adapter.',
    'Five SPI transfers from my RTL simulation, displayed in GTKWave.',
    'UART capture from the programmed FPGA, checked against the simulation.'
  ];
  choices($('.proof .choices'),i=>{
    const original=$$('.evidence-preview img')[i];
    const image=$('.proof img');
    image.src=original.src;
    image.alt=original.alt;
    $('.proof a').href=original.src;
    $('.proof figcaption').textContent=captions[i]+' Open the image for full resolution.';
  },index);
}

const projects=['mini-project','spi','pillow'];
const instruments=$$('.dock>.instrument');
const docks=$$('.dock');
const pages=[...projects,'profile','gates'];
const pager=$('#pager');
let mounted=-1;
function returnInstrument(){
  if(mounted>=0)docks[mounted].append(instruments[mounted]);
  mounted=-1;
}
function openProject(id,trigger){
  if(!pages.includes(id))return;
  returnInstrument();
  content.dataset.current=id;
  content.replaceChildren($('#'+id).content.cloneNode(true));
  mounted=projects.indexOf(id);
  pager.hidden=mounted<0;
  if(mounted>=0){
    $('.slot',content).append(instruments[mounted]);
    $('span',pager).textContent=(mounted+1)+' / '+projects.length;
  }
  if(id==='spi')evidence(Number(trigger?.dataset.evidence||0));
  if(id==='gates')logicLab();
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  if(trigger?.hasAttribute('data-evidence')){
    $('#evidence').scrollIntoView({block:'start',behavior:'instant'});
    $('.proof [aria-pressed=true]').focus({preventScroll:true});
  }else if(trigger?.matches('.wave-button,.edit-wave')){
    $('#spi-lab').scrollIntoView({block:'center',behavior:'instant'});
    $('#bits button').focus({preventScroll:true});
  }else $('#close').focus({preventScroll:true});
  if(!still())content.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
}
$$('[data-project]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.project;
  if(modal.open)return;
  history.pushState({project:true},'','#'+id);
  openProject(id,btn);
});
function cycle(step){
  const id=projects[(mounted+step+projects.length)%projects.length];
  history.replaceState(history.state,'','#'+id);
  openProject(id);
}
$('#prev').onclick=()=>cycle(-1);
$('#next').onclick=()=>cycle(1);
function syncProject(){
  const id=location.hash.slice(1);
  if(pages.includes(id))openProject(id);
  else if(modal.open)modal.close();
}
window.addEventListener('hashchange',syncProject);
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.onclose=()=>{
  if(modal.open)return;
  returnInstrument();
  content.replaceChildren();
  if(location.hash==='#'+content.dataset.current){
    if(history.state?.project)history.back();
    else {
      const target=projects.includes(content.dataset.current)?'#projects':'#home';
      history.replaceState(null,'',target);
      $(target).scrollIntoView({behavior:'instant'});
    }
  }
};
syncProject();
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
