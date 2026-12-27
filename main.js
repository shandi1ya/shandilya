const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const reducesMotion = matchMedia('(prefers-reduced-motion: reduce)');

const toggle = $('#toggle');
const menu = $('#menu');
function navOpen(open){
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => navOpen(!menu.classList.contains('open'));
document.addEventListener('click', event => { if(!toggle.contains(event.target)) navOpen(false) });
document.addEventListener('keydown', event => {
  if(event.key==='Escape' && menu.classList.contains('open')){navOpen(false); toggle.focus()}
});
const navLinks = $$('nav a');
const sections = navLinks.map(a=>$(a.hash));
function markSection(){
  const last = window.innerHeight+window.scrollY >= document.documentElement.scrollHeight - 3;
  const selected = last ? sections.length-1 : Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.34));
  navLinks.forEach((a,i)=>{
    if(i===selected) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',markSection);
markSection();

// Project trace routes onto the same plane as the package pins.
const circuit = $('#wires');
const project = (x,y) => [325+69.2*x+48.1*y,310+29.1*x-41.9*y];
const traces = [];
for(let side=0;side<4;side++){
  const theta = Math.PI/2 * side;
  const right = (side===0 || side===1) ? 1 : -1;
  const vertical = (side===0 || side===3) ? 1 : -1;
  const xy = (r, t) => project(r*Math.cos(theta)-t*Math.sin(theta), r*Math.sin(theta)+t*Math.cos(theta));
  const route = (j, distance, leg, end, accent=false) => {
    const t=(j-13.5)*.133;
    const [x,y]=xy(2.14,t);
    const [x1,y1]=xy(distance,t);
    const x2=x1+right*leg, y2=y1;
    const x3=x2+right*end,y3=y2+vertical*end;
    const d='M'+x+','+y+' L'+x1+','+y1+' '+x2+','+y2+' '+x3+','+y3;
    const stroke=accent?'#ef6a2e':'#b6babe';
    traces.push('<g stroke="'+stroke+'" stroke-width="'+(accent?1.5:1.05)+'" opacity="'+(accent?.96:.74)+'"><path d="'+d+'"/><circle cx="'+x3+'" cy="'+y3+'" r="'+(accent?3.7:3.2)+'" fill="'+(accent?stroke:'#fbfbfa')+'"/></g>');
    if(accent) traces.push('<path d="'+d+'" stroke="#ffbc7d" class="pulse" pathLength="100" stroke-width="2.3" style="animation-delay:-'+side+'s"/>');
  };
  const rev = side===0 || side===2;
  const line = (n,...args) => route(rev?27-n:n,...args);
  line(2,2.96,32,0);line(4,3.48,50,0);line(6,3.68,65,0);
  line(9,3.18,35,0);line(11,3.72,43,19,true);
  line(13,3.88,52,29);line(15,4.02,39,20);
  line(18,3.46,0,0);line(20,4.06,0,0);line(22,3.69,0,0);
  line(25,3.16,0,0);
}
circuit.innerHTML=traces.join('');
const art=$('.art'), chip=$('.art img');
art.addEventListener('pointermove',e=>{
  if(reducesMotion.matches || e.pointerType!=='mouse')return;
  const r=art.getBoundingClientRect();
  chip.style.transform='perspective(800px) rotateX('+((.5-(e.clientY-r.top)/r.height)*4)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*5)+'deg) translateY(-4px)';
});
art.onpointerleave=()=>chip.style.transform='';

const filters=$$('[data-filter]');
filters.forEach(btn => btn.onclick=()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
  const type=btn.dataset.filter;
  $$('article').forEach(card=>card.hidden=type!=='all' && !card.dataset.tags.split(' ').includes(type));
});

const initial=[1,0,1,0,0,1,1,0];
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
  const hex=b=>'0x'+parseInt(b.join(''),2).toString(16).toUpperCase().padStart(2,'0');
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
        result.textContent='RX '+hex(rx)+' · '+rx.join('')+' · Match';
        controls.forEach(b=>b.disabled=false);
        plot(svg,bits);
      } else loopTimer=setTimeout(clock,reducesMotion.matches?0:145);
    }
    clock();
  };
}
const triggers=$$('[data-project]');
function openProject(id){
  if(modal.open || !triggers.some(btn=>btn.dataset.project===id)) return;
  content.dataset.current=id;
  content.replaceChildren($('#'+id).content.cloneNode(true));
  if(id==='spi')loopback();
  modal.showModal();
  modal.scrollTop=0;
}
triggers.forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.project;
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
