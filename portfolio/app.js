const canvas = document.querySelector('#globe');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, frame = 0, animation = 0;
const points = Array.from({length: 190}, (_, i) => {
  const y = 1 - 2 * (i + .5) / 190;
  const r = Math.sqrt(1 - y*y), a = i * Math.PI * (3 - Math.sqrt(5));
  return [r * Math.cos(a), y, r * Math.sin(a)];
});
const edges = [];
for (let i = 0; i < points.length; i++) {
  for (let j = i+1; j < points.length; j++) {
    if (Math.hypot(...points[i].map((v,k) => v-points[j][k])) < .29) edges.push([i,j]);
  }
}
function drawGlobe() {
  if (!width || !height) return;
  ctx.clearRect(0,0,width,height);
  const cx = width*.5, cy = height*.48, radius = Math.min(width*.36,height*.39);
  const glow = ctx.createRadialGradient(cx,cy,radius*.1,cx,cy,radius*1.45);
  glow.addColorStop(0,'rgba(0,167,200,.13)'); glow.addColorStop(.65,'rgba(0,209,225,.09)'); glow.addColorStop(1,'rgba(0,180,210,0)');
  ctx.fillStyle=glow; ctx.fillRect(0,0,width,height);
  const a = frame*.003 + .6, ca=Math.cos(a), sa=Math.sin(a);
  const projected = points.map(([x,y,z]) => {
    const rx=x*ca+z*sa, rz=-x*sa+z*ca;
    const yy=y*.97-rz*.24, zz=y*.24+rz*.97;
    return [cx+rx*radius,cy+yy*radius,zz];
  });
  ctx.beginPath(); ctx.arc(cx,cy,radius,0,Math.PI*2); ctx.strokeStyle='rgba(44,225,237,.35)'; ctx.lineWidth=1; ctx.stroke();
  for (const [i,j] of edges) {
    const p=projected[i], q=projected[j], depth=(p[2]+q[2]+2)/4;
    ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]);
    ctx.strokeStyle='rgba(35,222,234,'+(.06+depth*.43)+')'; ctx.lineWidth=.7; ctx.stroke();
  }
  for (let i=0;i<projected.length;i++) {
    const [x,y,z]=projected[i], bright=z>0 && i%9===0;
    ctx.beginPath(); ctx.arc(x,y,bright?2.7:1.35,0,Math.PI*2);
    ctx.fillStyle='rgba(100,245,255,'+(.35+(z+1)*.3)+')';
    if(bright){ctx.shadowColor='#22e1e6';ctx.shadowBlur=12;} ctx.fill();ctx.shadowBlur=0;
  }
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.28);
  ctx.beginPath();ctx.ellipse(0,0,radius*1.38,radius*.29,0,0,Math.PI*2);
  ctx.strokeStyle='rgba(56,221,239,.48)';ctx.lineWidth=1.2;ctx.stroke();
  const orbit=frame*.008;ctx.beginPath();ctx.arc(Math.cos(orbit)*radius*1.38,Math.sin(orbit)*radius*.29,3,0,Math.PI*2);ctx.fillStyle='#b7ffff';ctx.fill();ctx.restore();
  for(let i=0;i<32;i++){
    const x=((i*97+31)%101)/101*width, y=((i*53+11)%103)/103*height;
    if(Math.hypot(x-cx,y-cy)<radius*1.15) continue;
    ctx.fillStyle='rgba(79,220,235,'+(.2+.2*Math.sin(frame*.02+i))+')';
    ctx.fillRect(x,y,2,2);
  }
}
function resizeGlobe(){
  const box=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
  width=box.width;height=box.height;canvas.width=width*dpr;canvas.height=height*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);drawGlobe();
}
function animate(){frame++;drawGlobe();animation=requestAnimationFrame(animate);}
new ResizeObserver(resizeGlobe).observe(canvas);
function motionChanged(){cancelAnimationFrame(animation);if(!reducedMotion.matches) animation=requestAnimationFrame(animate);else drawGlobe();}
reducedMotion.addEventListener('change',motionChanged);resizeGlobe();motionChanged();

// Compact, locally rendered technology marks.
const marks = {
  Python:'<path fill="#4584b6" d="M16 3c-8 0-8 4-8 4v5h9v2H5s-4 0-4 7 5 7 5 7h4v-6s0-5 5-5h8s5 0 5-5V7s0-4-12-4z"/><path fill="#ffd343" d="M16 29c8 0 8-4 8-4v-5h-9v-2h12s4 0 4-7h-3c0 5-5 8-9 8h-5s-5 0-5 5v1s0 4 7 4z"/><circle cx="12" cy="7" r="1.4" fill="white"/>',
  PostgreSQL:'<path fill="#477da6" stroke="#9ac9ed" d="M6 8Q8 2 16 4q9-3 12 5l-2 12-5 2-1 7-5-1 1-9-7 1z"/><path fill="none" stroke="white" stroke-width="1.5" d="M11 10q-2 8 5 10m6-11q4 7-1 13m-5-8 3 2"/>',
  FastAPI:'<circle cx="16" cy="16" r="15" fill="#009688"/><path fill="white" d="M18 3 8 18h7l-2 11 12-17h-8z"/>',
  LangChain:'<path d="M13 21l-3 3a5 5 0 0 1-7-7l7-7a5 5 0 0 1 7 0m2 1 3-3a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7 0M11 21l10-10" fill="none" stroke="#56d6a0" stroke-width="3" stroke-linecap="round"/>',
  LangGraph:'<path d="M7 24 16 8l10 15H7" fill="none" stroke="#b49aff" stroke-width="2"/><g fill="#b49aff"><circle cx="7" cy="24" r="4"/><circle cx="16" cy="8" r="4"/><circle cx="26" cy="23" r="4"/></g>',
  Docker:'<path fill="#2496ed" d="M2 15h24l4-3 1 5-4 2q-4 10-16 9Q3 27 2 15z"/><g fill="#66c5ff"><path d="M6 9h5v5H6zm6 0h5v5h-5zm6 0h5v5h-5zm-6-6h5v5h-5z"/></g>',
  AWS:'<text x="1" y="20" font-size="17" font-family="Arial" font-weight="bold" fill="#e7f2f7">aws</text><path d="M3 24q12 7 25-1" fill="none" stroke="#ffad35" stroke-width="2.5"/>',
  SQL:'<g fill="#388bc5" stroke="#9bdaf6" stroke-width="1.5"><path d="M5 8v16c0 6 22 6 22 0V8z"/><ellipse cx="16" cy="8" rx="11" ry="4"/></g><path d="M5 16q11 7 22 0" fill="none" stroke="#9bdaf6"/>',
  Pandas:'<g fill="#a69af5"><path d="M5 3h3v16H5zm7 8h3v18h-3zm7-8h3v16h-3zm7 13h3v13h-3z"/></g>',
  NumPy:'<path fill="#4ca5d8" d="m16 2 14 8-14 8L2 10z"/><path fill="#2979ad" d="M2 10v12l14 8V18z"/><path fill="#72c8ef" d="M30 10v12l-14 8V18z"/>',
  GitHub:'<circle cx="16" cy="16" r="14" fill="#dbe7ed"/><path fill="#17232c" d="M7 13l2-6 5 3h4l5-3 2 6q3 9-6 10v5h-6v-5Q4 22 7 13z"/>',
  Git:'<path fill="#f05032" d="m16 1 15 15-15 15L1 16z"/><path d="m10 8 12 12m-9-9v12" stroke="white" stroke-width="2"/><g fill="white"><circle cx="13" cy="11" r="2.5"/><circle cx="22" cy="20" r="2.5"/><circle cx="13" cy="23" r="2.5"/></g>'
};
const grid=document.querySelector('#skill-grid');
for(const [name,mark] of Object.entries(marks)){
  const item=document.createElement('div');item.className='skill';
  item.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true">'+mark+'</svg><span>'+name+'</span>';
  grid.append(item);
}
const commands={
  help:'Available commands: whoami, skills, projects, education, certifications, contact, clear',
  whoami:'Gadupudi Akshay Chowdary | Python Developer · AI & Data | Hyderabad',
  skills:Object.keys(marks).join(' · '),
  projects:'ResQNet — Agentic disaster management\nEmployee Salaries Management — Employee and salary records',
  education:'B.Tech IT (2025) · Diploma Civil (2022) · SSC (2019)',
  certifications:'NSIC Data Science Internship · Build with Codex · Data Science using Python · Welcome to ServiceNow · Flipkart GRiD 5.0 · Smart Coder',
  contact:'GitHub: https://github.com/akshay-1204'
};
const output=document.querySelector('#terminal-output');
document.querySelector('#terminal-form').addEventListener('submit',event=>{
  event.preventDefault();const input=document.querySelector('#command'), cmd=input.value.trim().toLowerCase();input.value='';
  if(!cmd)return;
  if(cmd==='clear'){output.replaceChildren();return;}
  const line=document.createElement('div');line.textContent='❯ '+cmd;output.append(line);
  const result=document.createElement('div');result.className='result'+(Object.hasOwn(commands,cmd)?'':' error');
  result.textContent=Object.hasOwn(commands,cmd)?commands[cmd]:'Command not found. Type help.';output.append(result);output.scrollTop=output.scrollHeight;
});
const menu=document.querySelector('.menu'), nav=document.querySelector('nav');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
nav.addEventListener('click',event=>{if(event.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}});
document.querySelector('#year').textContent=new Date().getFullYear();
