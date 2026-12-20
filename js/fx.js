// Fondo vivo (nieve de destellos con parallax), partículas, brillos que siguen el dedo,
// giroscopio/ratón, screen shake y vibración.
const isTouch = matchMedia('(pointer:coarse)').matches;
const MAXP = isTouch ? 380 : 700;

export const tilt = { x: 0, y: 0, tx: 0, ty: 0, gyro: false };
let bg, bgc, fxc, fg, W = 0, H = 0, dpr = 1;
const sprites = new Map();
const parts = [];
let dust = [], bokeh = [];
let last = 0, frame = 0, dimBg = false;
let trailT = 0;

// ---------- sprites ----------
function sprite(shape, color) {
  const k = shape + color; let s = sprites.get(k); if (s) return s;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); x.fillStyle = color;
  if (shape === 'dot') {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill();
  } else if (shape === 'powder') {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, color); g.addColorStop(0.55, color); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = 0.9; x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill();
  } else if (shape === 'spark') {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.25, color); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = 0.5; x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fill(); x.globalAlpha = 1;
    x.fillStyle = color; x.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 4 : 28; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 3, 0, 7); x.fill();
  } else if (shape === 'rect') {
    x.fillRect(-24, -12, 48, 24);
  } else if (shape === 'heart') {
    x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-34, -2, -22, -26, 0, -10); x.bezierCurveTo(22, -26, 34, -2, 0, 22); x.fill();
  } else if (shape === 'lips') {
    x.beginPath(); x.moveTo(-26, 2); x.bezierCurveTo(-18, -16, -6, -14, 0, -8); x.bezierCurveTo(6, -14, 18, -16, 26, 2); x.bezierCurveTo(14, 20, -14, 20, -26, 2); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-22, 3); x.quadraticCurveTo(0, 8, 22, 3); x.stroke();
  } else if (shape === 'flake') {
    x.strokeStyle = color; x.lineWidth = 3; x.lineCap = 'round';
    for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(-24, 0); x.lineTo(24, 0); x.stroke(); }
  }
  sprites.set(k, c); return c;
}

export const GOLDS = ['#fff3c4', '#f3d27a', '#e2b04a', '#ffe9a8', '#ffffff'];
export const ROSES = ['#f7c6cc', '#e99aa8', '#d8607a', '#f5dcd0', '#c9a0a0'];

// ---------- API de partículas ----------
function add(p) { if (parts.length < MAXP) parts.push(p); else parts[Math.floor(Math.random() * parts.length)] = p; }
export const fx = {
  tilt,
  burst(x, y, o = {}) {
    const { n = 24, colors = GOLDS, speed = 280, g = 380, life = 1.1, size = 11, shape = 'spark', spread = Math.PI * 2, dir = -Math.PI / 2, drag = 0.9 } = o;
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - 0.5) * spread, v = speed * (0.35 + Math.random() * 0.75);
      add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, drag, life: life * (0.6 + Math.random() * 0.6), age: 0, size: size * (0.5 + Math.random()), shape, color: colors[(Math.random() * colors.length) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, flip: Math.random() * 6 });
    }
  },
  powder(x, y, color = '#e99aa8', n = 18) { // polvo de maquillaje
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = 40 + Math.random() * 190;
      add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: -20, drag: 0.93, life: 0.8 + Math.random() * 0.7, age: 0, size: 14 + Math.random() * 22, shape: 'powder', color, rot: 0, vr: 0, alpha0: 0.75, grow: 1.6 });
    }
    this.burst(x, y, { n: 8, colors: GOLDS, speed: 220, g: 200, life: 0.8, size: 8 });
  },
  confetti(x, y, o = {}) {
    const cols = o.colors || ['#f3d27a', '#e2b04a', '#fff3c4', '#e99aa8', '#a3122f', '#f7c6cc', '#ffffff'];
    this.burst(x, y, { n: o.n || 90, colors: cols, shape: 'rect', speed: o.speed || 620, g: 620, life: 2.6, size: 9, spread: o.spread ?? Math.PI * 1.1, dir: o.dir ?? -Math.PI / 2, drag: 0.94 });
    this.burst(x, y, { n: Math.round((o.n || 90) / 3), colors: GOLDS, shape: 'spark', speed: o.speed || 520, g: 260, life: 1.6, size: 12, spread: o.spread ?? Math.PI * 1.1, dir: o.dir ?? -Math.PI / 2 });
  },
  rain(kind = 'heart', n = 40, colors = ['#d8607a', '#e99aa8', '#a3122f', '#f7c6cc']) {
    for (let i = 0; i < n; i++) add({ x: Math.random() * W, y: -30 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 40, vy: 80 + Math.random() * 160, g: 40, drag: 1, life: 6, age: 0, size: 16 + Math.random() * 18, shape: kind, color: colors[(Math.random() * colors.length) | 0], rot: (Math.random() - 0.5), vr: (Math.random() - 0.5) * 2 });
  },
  sparkle(x, y, n = 2) { this.burst(x, y, { n, colors: GOLDS, speed: 60, g: 90, life: 0.7, size: 8, spread: Math.PI * 2 }); },
  shake(el = document.getElementById('app'), amp = 7, ms = 320) {
    if (!el || !el.animate) return;
    const k = []; for (let i = 0; i <= 8; i++) { const d = (1 - i / 8) * amp; k.push({ transform: `translate(${(Math.random() - 0.5) * 2 * d}px,${(Math.random() - 0.5) * 2 * d}px)` }); }
    el.animate(k, { duration: ms, easing: 'linear' });
  },
  vibrate(p = 15) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} },
  flash(color = 'rgba(255,255,255,.7)', ms = 500) {
    const f = document.getElementById('flash'); if (!f) return;
    f.style.background = color; f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
  },
  dim(v) { dimBg = v; },
  get size() { return { W, H }; },
};

// ---------- giroscopio / ratón ----------
export async function enableGyro() {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return;
    }
    if (!('DeviceOrientationEvent' in window)) return;
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return; tilt.gyro = true;
      tilt.tx = Math.max(-1, Math.min(1, e.gamma / 28)); tilt.ty = Math.max(-1, Math.min(1, ((e.beta || 45) - 50) / 28));
    });
  } catch (e) {}
}
export function onShake(fn) {
  let lastT = 0, lx = 0, ly = 0, lz = 0;
  window.addEventListener('devicemotion', (e) => {
    const a = e.accelerationIncludingGravity; if (!a) return;
    const d = Math.abs(a.x - lx) + Math.abs(a.y - ly) + Math.abs(a.z - lz); lx = a.x; ly = a.y; lz = a.z;
    const n = Date.now(); if (d > 38 && n - lastT > 2500) { lastT = n; fn(); }
  });
}

// ---------- bucle ----------
export function initFx() {
  bgc = document.getElementById('bg'); fxc = document.getElementById('fx');
  bg = bgc.getContext('2d'); fg = fxc.getContext('2d');
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 2 : 2);
    W = window.innerWidth; H = window.innerHeight;
    for (const c of [bgc, fxc]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    seed();
  };
  const seed = () => {
    const n = isTouch ? 55 : 95;
    dust = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: 0.25 + Math.random() * 0.9, ph: Math.random() * 6.28, sp: 0.4 + Math.random(), kind: Math.random() < 0.28 ? 'spark' : 'dot', c: GOLDS[(Math.random() * 4) | 0] }));
    bokeh = Array.from({ length: 6 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 60 + Math.random() * 110, z: 0.2 + Math.random() * 0.4, ph: Math.random() * 6.28 }));
  };
  window.addEventListener('resize', resize); resize();
  window.addEventListener('pointermove', (e) => {
    if (!tilt.gyro) { tilt.tx = (e.clientX / W - 0.5) * 2; tilt.ty = (e.clientY / H - 0.5) * 2; }
    const now = performance.now();
    if ((e.pointerType === 'mouse' || e.buttons) && now - trailT > 38) { trailT = now; fx.sparkle(e.clientX, e.clientY, 1); }
  }, { passive: true });
  window.addEventListener('pointerdown', (e) => fx.burst(e.clientX, e.clientY, { n: 5, colors: GOLDS, speed: 90, g: 120, life: 0.6, size: 7 }), { passive: true });
  requestAnimationFrame(loop);
}

function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; frame++;
  tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06;
  if (frame % 2 === 0) { const r = document.documentElement.style; r.setProperty('--tx', tilt.x.toFixed(3)); r.setProperty('--ty', tilt.y.toFixed(3)); }
  // fondo
  bg.setTransform(dpr, 0, 0, dpr, 0, 0); bg.clearRect(0, 0, W, H);
  const A = dimBg ? 0.45 : 1;
  for (const b of bokeh) {
    const px = b.x + tilt.x * 40 * b.z, py = b.y + tilt.y * 30 * b.z + Math.sin(t / 3000 + b.ph) * 12;
    const g = bg.createRadialGradient(px, py, 0, px, py, b.r); g.addColorStop(0, `rgba(255,236,200,${0.28 * A})`); g.addColorStop(1, 'rgba(255,236,200,0)');
    bg.fillStyle = g; bg.beginPath(); bg.arc(px, py, b.r, 0, 7); bg.fill();
  }
  for (const d of dust) {
    d.y += 14 * d.z * d.sp * dt; d.x += Math.sin(t / 1800 * d.sp + d.ph) * 6 * dt;
    if (d.y > H + 20) { d.y = -20; d.x = Math.random() * W; }
    const px = ((d.x + tilt.x * 36 * d.z) % W + W) % W, py = d.y + tilt.y * 22 * d.z;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 700 * d.sp + d.ph));
    const s = (d.kind === 'spark' ? 15 : 9) * d.z;
    bg.globalAlpha = tw * A * (0.35 + d.z * 0.5);
    bg.drawImage(sprite(d.kind, d.c), px - s, py - s, s * 2, s * 2);
  }
  bg.globalAlpha = 1;
  // partículas
  fg.setTransform(dpr, 0, 0, dpr, 0, 0); fg.clearRect(0, 0, W, H);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.age += dt;
    if (p.age >= p.life || p.y > H + 60) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy += p.g * dt; p.vx *= Math.pow(p.drag, dt * 60); p.vy *= Math.pow(p.drag === 1 ? 1 : p.drag, dt * 60);
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const k = p.age / p.life, a = (p.alpha0 ?? 1) * (k < 0.15 ? k / 0.15 : 1 - Math.pow((k - 0.15) / 0.85, 1.6));
    let s = p.size * (p.grow ? 1 + (p.grow - 1) * k : 1);
    fg.globalAlpha = Math.max(0, a); fg.save(); fg.translate(p.x, p.y); fg.rotate(p.rot);
    if (p.shape === 'rect') fg.scale(1, Math.cos(p.age * 8 + p.flip));
    fg.drawImage(sprite(p.shape, p.color), -s, -s, s * 2, s * 2);
    fg.restore();
  }
  fg.globalAlpha = 1;
}
