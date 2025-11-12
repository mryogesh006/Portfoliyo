/* ===== Animated Theme (auto color change) =====
   We shift the global --hue continuously and
   also allow a button to “jump” hues on click. */
const rootStyle = document.documentElement.style;
let hue = 210;
let autoHue = true;

function tickHue(){
  if(autoHue){
    hue = (hue + 0.15) % 360;                // slow smooth shift
    rootStyle.setProperty('--hue', hue.toFixed(2));
  }
  requestAnimationFrame(tickHue);
}
tickHue();

document.getElementById('themeBtn').addEventListener('click', ()=>{
  hue = (hue + 40) % 360;                    // jump hue on click
  rootStyle.setProperty('--hue', hue.toFixed(2));
  autoHue = true;                            // keep auto on
});

/* ===== Cursor runner (ball follows) ===== */
const dot = document.getElementById('cursor-dot');
let mx = window.innerWidth/2, my = window.innerHeight/2;
let dx = mx, dy = my;
const followSpeed = 0.18;

window.addEventListener('mousemove', (e)=>{
  mx = e.clientX; my = e.clientY;
});
function animateCursor(){
  dx += (mx - dx) * followSpeed;
  dy += (my - dy) * followSpeed;
  dot.style.left = dx + 'px';
  dot.style.top  = dy + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

/* ===== Background Graph (Canvas Network) ===== */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d', { alpha: true });
let W, H, nodes, edges;

function resize(){
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
  initGraph();
}
window.addEventListener('resize', resize);
resize();

function initGraph(){
  const n = Math.floor((W*H)/25000) + 30; // density based on screen size
  nodes = Array.from({length:n}, ()=>({
    x: Math.random()*W,
    y: Math.random()*H,
    vx: (Math.random()-.5)*0.4,
    vy: (Math.random()-.5)*0.4
  }));
}

function step(){
  ctx.clearRect(0,0,W,H);

  // subtle gradient
  const grd = ctx.createLinearGradient(0,0,W,H);
  grd.addColorStop(0, `hsla(${hue},85%,55%,.08)`);
  grd.addColorStop(1, `hsla(${(hue+80)%360},85%,50%,.08)`);
  ctx.fillStyle = grd;
  ctx.fillRect(0,0,W,H);

  // move + draw nodes
  ctx.lineWidth = 1;
  for(let i=0;i<nodes.length;i++){
    const a = nodes[i];
    a.x += a.vx; a.y += a.vy;

    // bounce
    if(a.x < 0 || a.x > W) a.vx *= -1;
    if(a.y < 0 || a.y > H) a.vy *= -1;

    // attract slightly to mouse
    const dxm = dx - a.x, dym = dy - a.y;
    const distm = Math.hypot(dxm, dym);
    if(distm < 160){
      a.vx -= dxm * 0.00003;
      a.vy -= dym * 0.00003;
    }

    // node point
    ctx.beginPath();
    ctx.fillStyle = `hsla(${hue},85%,70%,.55)`;
    ctx.arc(a.x, a.y, 1.4, 0, Math.PI*2);
    ctx.fill();
  }

  // connect near nodes
  for(let i=0;i<nodes.length;i++){
    for(let j=i+1;j<nodes.length;j++){
      const a = nodes[i], b = nodes[j];
      const dx = a.x-b.x, dy = a.y-b.y;
      const d = Math.hypot(dx,dy);
      if(d < 120){
        const alpha = 1 - (d/120);
        ctx.strokeStyle = `hsla(${(hue+40)%360},85%,60%,${alpha*.25})`;
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
      }
    }
  }

  requestAnimationFrame(step);
}
step();

/* ===== Reveal on Scroll ===== */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('in'); }
  });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ===== Contact Form (demo) ===== */
document.getElementById('contactForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  alert('Thanks! Your message will be processed here.');
});

/* ===== Year ===== */
document.getElementById('year').textContent = new Date().getFullYear();
