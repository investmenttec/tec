'use strict';
const assets = new URL('./', document.currentScript.src);
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const icons={
sites:'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18',
aplicativos:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 5h4m-3 14h2',
sistemas:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
menu:'M3 6h18M3 12h18M3 18h18',play:'M6 3.8 20 12 6 20.2Z',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
cookie:'M21.5 12A9.5 9.5 0 1 1 12 2.5Q10 8 16 8Q16 13 21.5 12M8 10h.3M13 16h.3M7 15h.3',
eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
function icon(k){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[k]||icons.sites)+'"/></svg>'}
all('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
all('nav a').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page')});
const menu=$('.menu'),nav=$('nav');
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'));
function closeNav(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeNav()});
const dialog=$('#options'),form=dialog.querySelector('form');
$('#custom').onclick=$('#prefs').onclick=()=>dialog.showModal();
$('#cancel').onclick=()=>{form.reset();dialog.close()};
const prefsKey='investment.tec:pages:prefs';
const boxes=[...form.querySelectorAll('[name][type=checkbox]')];
try {
 const previous=localStorage.getItem(prefsKey);
 if(/^[01]{3}$/.test(previous||'')){boxes.forEach((b,i)=>b.checked=b.defaultChecked=previous[i]==='1');$('#cookies').hidden=true}
}catch{}
async function save(choice){
 try{localStorage.setItem(prefsKey,boxes.map(b=>(choice==='save'?b.checked:choice==='yes')?'1':'0').join(''));
 for(let c of form.querySelectorAll('[name][type=checkbox]')){if(choice!=='save')c.checked=choice==='yes';c.defaultChecked=c.checked}
 dialog.close();$('#cookies').hidden=true;$('#feedback').textContent='Preferências salvas.';setTimeout(()=>$('#feedback').textContent='',1800)
 }catch{dialog.close();$('#feedback').textContent='Não foi possível salvar. Confira se o navegador permite armazenamento local.';setTimeout(()=>$('#feedback').textContent='',4500)}
}
all('[data-choice]').forEach(b=>b.onclick=()=>save(b.dataset.choice));form.onsubmit=e=>{e.preventDefault();save('save')};
all('input[type=password]').forEach(i=>{let w=document.createElement('span'),b=document.createElement('button');w.className='password';b.className='eye';b.type='button';b.innerHTML=icon('eye');b.setAttribute('aria-label','Mostrar senha');i.before(w);w.append(i,b);b.onclick=()=>{i.type=i.type==='text'?'password':'text';b.setAttribute('aria-label',i.type==='text'?'Ocultar senha':'Mostrar senha');b.setAttribute('aria-pressed',i.type==='text')}});
all('form:not(#options form)').forEach(f=>f.addEventListener('submit',e=>{if(e.submitter)e.submitter.classList.add('busy')}));
window.addEventListener('pageshow',()=>all('.busy').forEach(b=>b.classList.remove('busy')));
const expand=$('.expand');
if(expand)expand.onclick=()=>{const full=$('.demo').classList.toggle('full');expand.textContent=full?'Fechar ampliação':'Ampliar';document.querySelector('header').inert=full;document.querySelector('footer').inert=full;if(!full)expand.focus()};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){closeNav();if($('.full'))expand.click()}});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('appear');observer.unobserve(e.target)}}));all('.reveal').forEach(el=>observer.observe(el));
const quick=$('#quick');
if(quick){
 all('.sat').forEach(a=>a.onclick=e=>{
  if(!a.dataset.preview||e.metaKey||e.ctrlKey)return;
  e.preventDefault();
  quick.querySelector('span').textContent=a.dataset.title;
  quick.querySelector('a').href=a.href;
  let iframe=document.createElement('iframe');
  iframe.setAttribute('sandbox','allow-scripts');iframe.referrerPolicy='no-referrer';
  iframe.title='Demonstração de '+a.dataset.title;
  iframe.src=new URL(a.dataset.preview+'/index.html', assets).href;
  $('#screen').replaceChildren(iframe);quick.showModal();quick.querySelector('button').focus();
 });
 quick.querySelector('button').onclick=()=>quick.close();
 quick.onclose=()=>$('#screen').replaceChildren();
}
const canvas=$('.orbit canvas');
if(canvas){
const ctx=canvas.getContext('2d'),orbit=canvas.parentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)'),tau=2*Math.PI;
let pointer=0,py=0,angle=0,tilt=0,last=0,visible=true;
orbit.onpointermove=e=>{const r=orbit.getBoundingClientRect();pointer=(e.clientX-r.x)/r.width-.5;py=(e.clientY-r.y)/r.height-.5};orbit.onpointerleave=()=>pointer=py=0;
const stars=Array.from({length:370},()=>[Math.random()-.5,Math.random()-.5,Math.random(),Math.random()*tau]);
function paint(t){
 if(!reduced.matches)requestAnimationFrame(paint);
 if(!visible||t-last<33&&last)return;
 last=t;const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
 if(!w)return;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,w*d/2,h*d/2);ctx.clearRect(-w/2,-h/2,w,h);
 angle+=(pointer*.19-angle)*.05;tilt+=(py*.12-tilt)*.05;
 for(const [x,y,r,a] of stars){let op=Math.max(0,1-Math.hypot(x,y)*2);ctx.fillStyle='rgba(100,172,255,'+op*(.5+.45*Math.sin(t/1800+a))+')';ctx.beginPath();ctx.arc(x*w,y*h,r*1.45,0,tau);ctx.fill()}
 for(let [n,rx,ry,rot] of [[0,.38,.18,-.43],[1,.342,.218,.48],[2,.302,.292,-.38],[3,.42,.355,-.22]]){
 ctx.save();ctx.rotate(rot+angle);const a=w*rx,b=h*(ry+tilt);ctx.beginPath();ctx.ellipse(0,0,a,b,0,0,tau);
 let g=ctx.createLinearGradient(-a,0,a,0);g.addColorStop(0,'#3989ff18');g.addColorStop(.26,n===3?'#438cff21':'#4398ff95');g.addColorStop(.65,'#3388ff35');g.addColorStop(1,'#549cff75');
 ctx.strokeStyle=g;ctx.lineWidth=n===3?.65:1;if(n===3)ctx.setLineDash([2,7]);ctx.stroke();
 for(let k=0;k<2;k++){let q=(n+1)*1.16+k*3.14+t*(n%2?-.00009:.000078);let x=Math.cos(q)*a,y=Math.sin(q)*b;let glow=ctx.createRadialGradient(x,y,0,x,y,19);glow.addColorStop(0,'#42caff');glow.addColorStop(.21,'#197affaa');glow.addColorStop(1,'#004fff00');ctx.fillStyle=glow;ctx.fillRect(x-19,y-19,38,38);ctx.fillStyle='#bdf6ff';ctx.beginPath();ctx.arc(x,y,n===3?1.4:2.8,0,tau);ctx.fill()}
 ctx.restore()}
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(reduced.matches)paint(0)}).observe(orbit);paint(0);window.addEventListener('resize',()=>{if(reduced.matches)paint(0)});
}
