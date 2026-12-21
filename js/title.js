// Título cinematográfico: el polvo dorado se arremolina y forma "Feliz Navidad, Barbie".
import { CONFIG } from '../config.js';
import { sfx } from './audio.js';

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function playTitle(host) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  const cv = document.createElement('canvas'); cv.className = 'title-canvas';
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
  host.append(cv); const ctx = cv.getContext('2d');

  // --- texto (capa de máscara) ---
  const l1 = 'Feliz Navidad,', l2 = CONFIG.name;
  const s1 = Math.min(W * 0.125, 76), s2 = Math.min(W * 0.3, 190);
  const cx = W / 2, cy = H * 0.46;
  const mk = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(dpr, dpr); return [c, x]; };
  const [mask, mx] = mk();
  const drawText = (x, fill) => {
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fill;
    x.font = `italic 500 ${s1}px "Bodoni Moda", serif`; x.fillText(l1, cx, cy - s2 * 0.55);
    let fs = s2; x.font = `700 ${fs}px "Bodoni Moda", serif`; while (x.measureText(l2).width > W * 0.9 && fs > 30) { fs -= 4; x.font = `700 ${fs}px "Bodoni Moda", serif`; }
    x.fillText(l2, cx, cy + s2 * 0.32);
  };
  drawText(mx, '#fff');
  // --- puntos objetivo ---
  const step = Math.max(2, Math.round(3.2 * dpr)); const img = mx.getImageData(0, 0, mask.width, mask.height).data; const pts = [];
  for (let y = 0; y < mask.height; y += step) for (let x = 0; x < mask.width; x += step) if (img[(y * mask.width + x) * 4 + 3] > 140) pts.push([x / dpr, y / dpr]);
  while (pts.length > 3200) pts.splice(Math.floor(Math.random() * pts.length), 1);
  const P = pts.map(([tx, ty], i) => {
    const a = Math.random() * 6.283, r = Math.max(W, H) * (0.5 + Math.random() * 0.6);
    return { tx, ty, sx: cx + Math.cos(a) * r, sy: cy + Math.sin(a) * r * 0.9, d: Math.random() * 1.0 + (tx / W) * 0.5, sp: (Math.random() - 0.5) * 2.4, sz: 0.8 + Math.random() * 1.7, tw: Math.random() * 6.28, vx: 0, vy: 0 };
  });
  // capa de texto dorado con brillo
  const [layer, lx] = mk();
  const grad = lx.createLinearGradient(0, cy - s2, 0, cy + s2 * 0.7); grad.addColorStop(0, '#fff3c4'); grad.addColorStop(0.45, '#e9c46f'); grad.addColorStop(0.7, '#b8862f'); grad.addColorStop(1, '#f3dc98');
  const [txt, tx2] = mk(); drawText(tx2, grad);

  const TOTAL = 6.6; let t0 = 0, raf = 0, done = false, resolve; let sfxA = 0, sfxB = 0, sfxC = 0;
  const bursts = [];
  const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); cv.style.transition = 'opacity .5s'; cv.style.opacity = '0'; setTimeout(() => cv.remove(), 600); resolve(); };
  const promise = new Promise((r) => { resolve = r; });

  function frame(now) {
    if (done) return; if (!t0) t0 = now; const t = (now - t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.scale(dpr, dpr);
    if (t > 0.35 && !sfxA) { sfxA = 1; sfx.sparkle(); }
    if (t > 2.55 && !sfxB) { sfxB = 1; sfx.whoosh(); }
    if (t > 3.0 && !sfxC) { sfxC = 1; sfx.win(); }
    const form = (t - 0.4) / 2.3;            // formación
    const solid = ease((t - 2.5) / 0.9);     // texto sólido aparece
    const out = t > 5.3 ? easeIO((t - 5.3) / 1.2) : 0; // disolución
    // halo detrás del texto
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, W * 0.8); halo.addColorStop(0, `rgba(255,214,120,${0.16 * solid * (1 - out)})`); halo.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
    // línea de luz inicial
    const lineA = Math.min(1, t / 0.6) * (1 - ease((t - 1.6) / 0.8));
    if (lineA > 0.01) { const w = W * 0.76 * ease(t / 0.9); const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, 'rgba(255,230,160,0)'); g.addColorStop(0.5, `rgba(255,243,196,${lineA})`); g.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = g; ctx.fillRect(cx - w / 2, cy - 1, w, 2); }
    // texto sólido con barrido de luz
    if (solid > 0.01) {
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, layer.width, layer.height); lx.drawImage(txt, 0, 0);
      const sweep = ((t - 2.7) / 1.5); lx.globalCompositeOperation = 'source-atop'; lx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sweep > 0 && sweep < 1.2) { const sx = -W * 0.3 + sweep * W * 1.6; const sg = lx.createLinearGradient(sx - 90, cy - 120, sx + 90, cy + 120); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); lx.fillStyle = sg; lx.fillRect(0, 0, W, H); }
      lx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.globalAlpha = solid * (1 - out); ctx.shadowColor = 'rgba(255,200,100,.55)'; ctx.shadowBlur = 24; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0); ctx.restore(); ctx.scale(1, 1);
    }
    // partículas
    ctx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      let x, y, a;
      if (out > 0) { p.vy += 0.0; x = p.tx + Math.sin(p.tw + t) * 6 + (p.tx - cx) * out * 0.8; y = p.ty - out * (60 + p.sz * 80) + (p.ty - cy) * out * 0.4; a = (1 - out) * 0.9; }
      else {
        const k = ease((form - p.d * 0.45) / 0.55);
        const ang = (1 - k) * p.sp * 3.2; const dx = p.sx - cx, dy = p.sy - cy;
        const bx = cx + (dx * Math.cos(ang) - dy * Math.sin(ang)), by = cy + (dx * Math.sin(ang) + dy * Math.cos(ang));
        x = bx + (p.tx - bx) * k; y = by + (p.ty - by) * k; a = Math.min(1, k * 1.4) * (0.45 + 0.55 * Math.abs(Math.sin(p.tw + t * 5))) * (1 - solid * 0.55);
      }
      if (a <= 0.01) continue; ctx.globalAlpha = a; ctx.fillStyle = p.sz > 1.9 ? '#fff6d6' : '#f1c964'; ctx.beginPath(); ctx.arc(x, y, p.sz, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // destellos en forma de cruz sobre el texto
    if (solid > 0.5 && out === 0 && Math.random() < 0.35) { const q = P[(Math.random() * P.length) | 0]; if (q) bursts.push({ x: q.tx, y: q.ty, a: 0, life: 0.55 + Math.random() * 0.4, r: 8 + Math.random() * 14, t: t }); }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i], k = (t - b.t) / b.life; if (k >= 1) { bursts.splice(i, 1); continue; }
      const s = Math.sin(k * Math.PI); ctx.globalAlpha = s; ctx.strokeStyle = '#fff6d6'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(b.x - b.r * s, b.y); ctx.lineTo(b.x + b.r * s, b.y); ctx.moveTo(b.x, b.y - b.r * s); ctx.lineTo(b.x, b.y + b.r * s); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (t >= TOTAL) { finish(); return; }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return { promise, cancel: () => { done = true; cancelAnimationFrame(raf); cv.remove(); } };
}
