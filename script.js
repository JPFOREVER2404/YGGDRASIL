// PERSONALISE THESE TWO PASSWORDS BEFORE PUBLISHING.
// Important: GitHub Pages is static hosting. These are a convenience gate,
// not secure authentication. Anyone who can inspect this file can find them.
const ACCESS_CODES = {
  prashant: "CHANGE-PRASHANT-PASSWORD",
  jyoti: "CHANGE-JYOTI-PASSWORD"
};

// Start date and time: 24 April 2026, 5:45 PM India time (UTC+05:30).
const START = new Date("2026-04-24T01:33:00+05:30");

const $ = (id) => document.getElementById(id);
const vaultScreen = $("vaultScreen");
const mainScreen = $("mainScreen");
const passInput = $("passcode");
const message = $("vaultMessage");

$("togglePass").addEventListener("click", () => {
  passInput.type = passInput.type === "password" ? "text" : "password";
});
$("unlockBtn").addEventListener("click", unlock);
passInput.addEventListener("keydown", e => { if (e.key === "Enter") unlock(); });

function unlock() {
  const person = $("person").value;
  if (passInput.value === ACCESS_CODES[person]) {
    message.textContent = "Welcome in. Your story is waiting.";
    try { $("soundEffect").currentTime = 0; $("soundEffect").play().catch(()=>{}); } catch(e) {}
    vaultScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");
    startParticles();
    updateCounter();
    drawTree();
  } else {
    message.textContent = "That key doesn't match. Please try again.";
    passInput.value = "";
    passInput.focus();
  }
}

document.querySelectorAll("[data-page], [data-goto]").forEach(btn => {
  btn.addEventListener("click", () => showPage(btn.dataset.page || btn.dataset.goto));
});
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("hidden", p.id !== id));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.page === id));
  if (id === "treePage") drawTree();
}

function calendarParts(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let anchor = new Date(from); anchor.setFullYear(from.getFullYear() + years);
  if (anchor > to) { years--; anchor = new Date(from); anchor.setFullYear(from.getFullYear() + years); }
  let months = (to.getFullYear()-anchor.getFullYear())*12 + to.getMonth()-anchor.getMonth();
  let monthAnchor = new Date(anchor); monthAnchor.setMonth(anchor.getMonth()+months);
  if (monthAnchor > to) { months--; monthAnchor = new Date(anchor); monthAnchor.setMonth(anchor.getMonth()+months); }
  const remaining = Math.max(0, to - monthAnchor);
  const totalDays = Math.floor(remaining / 86400000);
  return {years, months, weeks:Math.floor(totalDays/7), days:totalDays%7,
    hours:Math.floor((remaining%86400000)/3600000),
    minutes:Math.floor((remaining%3600000)/60000),
    seconds:Math.floor((remaining%60000)/1000),
    millis:remaining%1000};
}
function updateCounter() {
  const now = new Date();
  const p = calendarParts(START, now);
  Object.entries(p).forEach(([k,v]) => { $(k).textContent = k==="millis" ? String(v).padStart(3,"0") : (["hours","minutes","seconds"].includes(k) ? String(v).padStart(2,"0") : v); });
  requestAnimationFrame(() => setTimeout(updateCounter, 45));
}

// Ambient particles: subtle warm-gold dust, not cartoon confetti.
let particleCtx, particles = [], particleFrame;
function startParticles() {
  const canvas = $("particles"); particleCtx = canvas.getContext("2d");
  const resize = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; particleCtx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); };
  resize(); addEventListener("resize", resize);
  particles = Array.from({length:48},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.4+Math.random()*1.5,s:.15+Math.random()*.45,a:.12+Math.random()*.42}));
  function frame(){
    particleCtx.clearRect(0,0,innerWidth,innerHeight);
    particles.forEach(p=>{p.y+=p.s;p.x+=Math.sin(p.y*.008)*.12;if(p.y>innerHeight+5){p.y=-5;p.x=Math.random()*innerWidth;}
      particleCtx.beginPath();particleCtx.arc(p.x,p.y,p.r,0,Math.PI*2);particleCtx.fillStyle=`rgba(218,185,128,${p.a})`;particleCtx.fill();});
    particleFrame=requestAnimationFrame(frame);
  } cancelAnimationFrame(particleFrame); frame();
}

// Procedural cinematic tree illustration on canvas; no external 3D library required.
function drawTree(){
  const canvas=$("treeCanvas"); if(!canvas || canvas.clientWidth===0) return;
  const dpr=Math.min(devicePixelRatio||1,2), w=canvas.clientWidth, h=canvas.clientHeight;
  canvas.width=w*dpr;canvas.height=h*dpr;
  const c=canvas.getContext("2d");c.scale(dpr,dpr);
  const glow=c.createRadialGradient(w/2,h*.49,5,w/2,h*.49,h*.62);
  glow.addColorStop(0,"rgba(190,139,66,.22)");glow.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  // trunk and branches use layered strokes to create depth and metallic highlights
  function branch(x,y,len,angle,width,depth){
    if(depth<=0||len<3)return;
    const ex=x+Math.cos(angle)*len, ey=y+Math.sin(angle)*len;
    c.lineCap="round";
    c.strokeStyle=`rgba(${depth<3?"220,184,119":"115,83,45"},${.38+depth*.055})`;
    c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(angle-.12)*len*.52,y+Math.sin(angle-.12)*len*.52,ex,ey);c.stroke();
    c.strokeStyle="rgba(244,211,151,.18)";c.lineWidth=Math.max(.5,width*.22);c.beginPath();c.moveTo(x-width*.15,y);c.lineTo(ex,ey);c.stroke();
    const spread=.42+Math.random()*.13;
    branch(ex,ey,len*(.69+Math.random()*.08),angle-spread,width*.69,depth-1);
    branch(ex,ey,len*(.68+Math.random()*.08),angle+spread,width*.67,depth-1);
    if(depth>3 && Math.random()>.25) branch(ex,ey,len*.55,angle+(Math.random()-.5)*.35,width*.5,depth-2);
  }
  const baseY=h*.83;
  branch(w/2,baseY,Math.min(w,h)*.22,-Math.PI/2,Math.max(5,w*.018),9);
  // roots
  for(let i=0;i<9;i++){const dir=(i-4)/4; c.beginPath();c.moveTo(w/2,baseY);c.quadraticCurveTo(w/2+dir*w*.13,baseY+18,w/2+dir*w*.25,baseY+30+Math.random()*12);c.strokeStyle="rgba(166,122,66,.45)";c.lineWidth=2+Math.random()*3;c.stroke();}
  // small gold leaf lights
  for(let i=0;i<175;i++){
    const x=w*.12+Math.random()*w*.76, y=h*.08+Math.random()*h*.56;
    const dx=(x-w/2)/(w*.43), dy=(y-h*.36)/(h*.38);
    if(dx*dx+dy*dy<1.1){
      const r=.5+Math.random()*1.8;c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle=`rgba(232,195,127,${.25+Math.random()*.55})`;c.shadowColor="#d9ae67";c.shadowBlur=5;c.fill();c.shadowBlur=0;
    }
  }
  const ground=c.createLinearGradient(0,baseY,0,h);ground.addColorStop(0,"rgba(169,119,54,.12)");ground.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=ground;c.fillRect(0,baseY,w,h-baseY);
}

// Music starts only after the visitor presses the music control (browser autoplay rules).
let musicOn=false;
$("musicBtn").addEventListener("click", async()=>{
  const audio=$("backgroundMusic");
  if(!musicOn){try{await audio.play();musicOn=true;$("musicLabel").textContent="MUSIC ON";}catch(e){$("musicLabel").textContent="ADD MUSIC FILE";}}
  else{audio.pause();musicOn=false;$("musicLabel").textContent="MUSIC OFF";}
});
