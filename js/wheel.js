// La ruleta de premios: 14 segmentos, física creíble, pegs, puntero flexible, suspenso y rebote.
import { CONFIG } from '../config.js';
import { store, rand } from './state.js';
import { sfx, audio } from './audio.js';
import { fx, GOLDS } from './fx.js';
import { A, drawProduct, productImg } from './art.js';
import { h, press, modal, wait, clamp, animateTo } from './ui.js';
import { createGift } from './giftreveal.js';

const TAU = Math.PI * 2;
export const dev = { force: null };

// ---- segmentos (orden fijo y bonito: los "sin premio" repartidos de forma pareja) ----
export function buildSegments() {
  const W = CONFIG.wheel, prizes = W.prizes, blanks = W.blanks, P = prizes.length, B = blanks.length, total = P + B;
  const slots = new Array(total).fill(null);
  for (let j = 0; j < B; j++) slots[Math.floor((j + 0.5) * total / B)] = { kind: 'blank', ...blanks[j] };
  let pi = 0; for (let i = 0; i < total; i++) if (!slots[i]) slots[i] = { kind: 'prize', ...prizes[pi++] };
  const blankP = clamp(W.blankChancePercent, 0, 95) / 100, sumW = prizes.reduce((a, p) => a + p.weight, 0);
  slots.forEach((s) => { s.p = s.kind === 'blank' ? blankP / B : (1 - blankP) * (s.weight / sumW); });
  return slots;
}
function pickSegment(segs) { // crypto.getRandomValues, ANTES de animar
  if (dev.force != null && segs[dev.force]) return dev.force;
  let r = rand(), acc = 0; for (let i = 0; i < segs.length; i++) { acc += segs[i].p; if (r < acc) return i; }
  return segs.length - 1;
}

export function createWheelScreen(el, nav) {
  el.classList.add('wheel-screen');
  const segs = buildSegments(), N = segs.length, seg = TAU / N;
  const head = h('header', { class: 'g-head' });
  const back = h('button', { class: 'icon-btn', 'aria-label': 'Volver' }, '‹');
  const spinsPill = h('div', { class: 'spins-pill' });
  head.append(back, h('div', { class: 'g-title' }, h('small', {}, 'Navidad 2026'), h('b', {}, 'Ruleta de premios')), spinsPill);
  const stage = h('div', { class: 'wheel-stage' });
  const box = h('div', { class: 'wheel-box' }); const canvas = h('canvas'); box.append(canvas); stage.append(box);
  const info = h('div', { class: 'wheel-info' });
  const spinBtn = h('button', { class: 'btn big spin-btn' });
  const row = h('div', { class: 'wheel-row' });
  const btnHub = h('button', { class: 'btn ghost small' }, 'Inicio');
  const btnBag = h('button', { class: 'btn ghost small bag-btn' }, 'Mi tocador');
  row.append(btnHub, btnBag);
  el.append(head, stage, info, spinBtn, row);
  const ctx = canvas.getContext('2d');

  let S = 340, dpr = 1, R, cx, cy, rd, frameC, discC, topC;
  let theta = Math.random() * TAU, spinning = false, alive = true, raf = 0, last = 0, tClock = 0;
  let pa = 0, pv = 0, lastPeg = Math.floor(theta / seg), speed = 0, prevTheta = theta, glow = 0, glowSeg = -1, bulbMode = 'idle', flashT = 0;

  // ---------------- dibujo estático ----------------
  const gold = (x, a, b) => { const g = x.createLinearGradient(a, a, b, b); g.addColorStop(0, '#fbefc4'); g.addColorStop(0.3, '#e3bc6a'); g.addColorStop(0.55, '#b8862f'); g.addColorStop(0.78, '#f3dc98'); g.addColorStop(1, '#c9993d'); return g; };
  function buildCaches() {
    const box0 = stage.getBoundingClientRect();
    S = Math.floor(Math.min(box0.width - 8, box0.height - 4, 440)); if (S < 200) S = 280;
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(S * dpr); canvas.style.width = canvas.style.height = S + 'px';
    box.style.width = box.style.height = S + 'px';
    R = S * 0.44; cx = S / 2; cy = S / 2 + S * 0.025; rd = R * 0.855;
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = Math.round(S * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; };
    // marco: sombra, base, aro de oro y terciopelo cereza
    let [c1, x] = mk(); frameC = c1;
    x.save(); x.shadowColor = 'rgba(74,27,42,.45)'; x.shadowBlur = S * 0.03; x.shadowOffsetY = S * 0.01; x.fillStyle = '#7a1230'; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); x.restore();
    x.fillStyle = gold(x, cx - R, cx + R); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
    const vel = x.createRadialGradient(cx, cy, rd, cx, cy, R * 0.97); vel.addColorStop(0, '#5e0a20'); vel.addColorStop(0.7, '#a3122f'); vel.addColorStop(1, '#7a0f26');
    x.fillStyle = vel; x.beginPath(); x.arc(cx, cy, R * 0.955, 0, TAU); x.fill();
    x.strokeStyle = gold(x, cx - R, cx + R); x.lineWidth = S * 0.012; x.beginPath(); x.arc(cx, cy, rd * 1.03, 0, TAU); x.stroke();
    // disco giratorio
    let [c2, y] = mk(); discC = c2; drawDisc(y);
    // capa superior: cubo central
    let [c3, z] = mk(); topC = c3;
    const hr = R * 0.17; z.save(); z.shadowColor = 'rgba(74,27,42,.5)'; z.shadowBlur = 10; z.shadowOffsetY = 3; z.fillStyle = gold(z, cx - hr, cx + hr); z.beginPath(); z.arc(cx, cy, hr, 0, TAU); z.fill(); z.restore();
    z.fillStyle = '#fff3d0'; z.beginPath(); z.arc(cx, cy, hr * 0.82, 0, TAU); z.fill();
    const hg = z.createRadialGradient(cx - hr * 0.3, cy - hr * 0.3, 1, cx, cy, hr * 0.8); hg.addColorStop(0, '#fff'); hg.addColorStop(1, '#e8c47a'); z.fillStyle = hg; z.beginPath(); z.arc(cx, cy, hr * 0.8, 0, TAU); z.fill();
    z.fillStyle = '#a3122f'; z.font = `italic 700 ${hr * 1.25}px "Bodoni Moda", serif`; z.textAlign = 'center'; z.textBaseline = 'middle'; z.fillText('B', cx, cy + hr * 0.06);
  }
  function drawDisc(x) {
    x.save(); x.translate(cx, cy);
    for (let i = 0; i < N; i++) {
      const s = segs[i], a0 = -Math.PI / 2 + i * seg, a1 = a0 + seg;
      const base = s.kind === 'blank' ? '#e2b4bb' : (i % 2 ? '#f9e1db' : '#f6e6c4');
      const g = x.createRadialGradient(0, 0, rd * 0.15, 0, 0, rd); g.addColorStop(0, shade(base, 0.9)); g.addColorStop(0.6, base); g.addColorStop(1, shade(base, 0.93));
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, rd, a0, a1); x.closePath(); x.fill();
    }
    // divisores dorados
    x.strokeStyle = '#c9993d'; x.lineWidth = S * 0.006;
    for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i * seg; x.beginPath(); x.moveTo(Math.cos(a) * R * 0.17, Math.sin(a) * R * 0.17); x.lineTo(Math.cos(a) * rd, Math.sin(a) * rd); x.stroke(); }
    // contenido: medallón circular limpio por segmento (producto contenido dentro, sin texto)
    for (let i = 0; i < N; i++) {
      const s = segs[i], am = -Math.PI / 2 + (i + 0.5) * seg;
      x.save(); x.rotate(am + Math.PI / 2); // eje "arriba" = hacia afuera
      const cy0 = -rd * 0.7, r = Math.min(rd * 0.215, rd * 0.7 * Math.sin(seg / 2) - S * 0.005);
      x.save(); x.shadowColor = 'rgba(74,27,42,.3)'; x.shadowBlur = S * 0.012; x.shadowOffsetY = S * 0.004;
      x.fillStyle = s.kind === 'prize' ? '#fffaf3' : '#f9e9ec'; x.beginPath(); x.arc(0, cy0, r, 0, TAU); x.fill(); x.restore();
      if (s.kind === 'prize') {
        const img = A.img[s.key];
        x.save(); x.beginPath(); x.arc(0, cy0, r - S * 0.004, 0, TAU); x.clip();
        if (img) {
          const ar = img.naturalWidth / img.naturalHeight, cut = A.cut[s.key];
          let w, hh; if (cut) { const k = r * 1.55; if (ar > 1) { w = k; hh = k / ar; } else { hh = k; w = k * ar; } } else { const k = r * 2.05; if (ar > 1) { hh = k; w = k * ar; } else { w = k; hh = k / ar; } }
          x.drawImage(img, -w / 2, cy0 - hh / 2, w, hh);
        }
        x.restore();
      } else {
        x.fillStyle = '#b8456a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${r * 1.15}px "Bodoni Moda", serif`; x.fillText('♥', 0, cy0 + r * 0.06);
      }
      x.lineWidth = S * 0.0055; x.strokeStyle = gold(x, -r, r); x.beginPath(); x.arc(0, cy0, r, 0, TAU); x.stroke();
      // estrellita decorativa hacia el centro
      x.fillStyle = 'rgba(184,134,47,.75)'; x.font = `${S * 0.03}px "Bodoni Moda", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✦', 0, -rd * 0.36);
      x.restore();
    }
    // pegs
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + i * seg; const px = Math.cos(a) * rd * 0.985, py = Math.sin(a) * rd * 0.985, pr = S * 0.0125;
      x.fillStyle = gold(x, px - pr, px + pr); x.beginPath(); x.arc(px, py, pr, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.35, 0, TAU); x.fill();
    }
    // brillo satinado
    const sh = x.createLinearGradient(-rd, -rd, rd, rd); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(74,27,42,.1)');
    x.fillStyle = sh; x.beginPath(); x.arc(0, 0, rd, 0, TAU); x.fill();
    x.restore();
  }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const r = Math.min(255, Math.round((n >> 16) * k)), g = Math.min(255, Math.round(((n >> 8) & 255) * k)), b = Math.min(255, Math.round((n & 255) * k)); return `rgb(${r},${g},${b})`; };
  const shortName = (n) => (n.length > 13 ? n.split(' ')[0] : n);

  // ---------------- cuadro ----------------
  function frame(t) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; tClock += dt;
    // velocidad y pegs
    speed = Math.abs(theta - prevTheta) / dt / seg; prevTheta = theta; // pegs por segundo
    const pegI = Math.floor(theta / seg);
    if (pegI !== lastPeg) { if (spinning) { sfx.tick(speed); if (speed < 12) fx.vibrate(6); } lastPeg = pegI; }
    // puntero flexible
    const u = ((theta / seg) % 1 + 1) % 1, w = 0.3, maxA = 0.62, push = u > 1 - w ? maxA * (u - (1 - w)) / w : 0;
    if (push > pa) { pa = push; pv = 0; } else { pv += (-520 * pa - 17 * pv) * dt; pa += pv * dt; if (pa < 0) { pa = 0; pv *= -0.25; } }
    glow = Math.max(0, glow - dt * 0.4);
    render();
  }
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S, S);
    ctx.drawImage(frameC, 0, 0, S, S);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(theta); ctx.translate(-cx, -cy); ctx.drawImage(discC, 0, 0, S, S); ctx.restore();
    // segmento ganador resaltado
    if (glowSeg >= 0 && glow > 0) {
      const a0 = -Math.PI / 2 + glowSeg * seg + theta, pulse = 0.5 + 0.5 * Math.sin(tClock * 9);
      ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = Math.min(1, glow * 1.4) * (0.35 + 0.3 * pulse);
      ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rd, a0, a0 + seg); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = Math.min(1, glow * 1.4); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = S * 0.012; ctx.stroke(); ctx.restore();
    }
    ctx.drawImage(topC, 0, 0, S, S);
    // bombillas
    const nb = 28;
    for (let i = 0; i < nb; i++) {
      const a = -Math.PI / 2 + (i / nb) * TAU, r = R * 0.955 * 0.985 - 0; const bx = cx + Math.cos(a) * R * 0.925, by = cy + Math.sin(a) * R * 0.925;
      let on;
      if (bulbMode === 'spin') on = ((i + Math.floor(tClock * 14)) % 3) === 0;
      else if (bulbMode === 'win') on = Math.floor(tClock * 7) % 2 === 0;
      else on = (i % 2) === (Math.floor(tClock * 1.8) % 2);
      const br = S * 0.0155;
      if (on) { const g = ctx.createRadialGradient(bx, by, 0, bx, by, br * 3); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.35, 'rgba(255,214,120,.45)'); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, br * 3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = on ? '#fffbe6' : '#c99a58'; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(122,18,48,.5)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // puntero
    ctx.save(); const px = cx, py = cy - R * 1.0 + R * 0.04; ctx.translate(px, py); ctx.rotate(-pa);
    const tip = (cy - rd * 0.98) - py; // y relativo de la punta
    ctx.shadowColor = 'rgba(74,27,42,.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = gold(ctx, -S * 0.04, S * 0.04); ctx.beginPath(); ctx.moveTo(-S * 0.034, -S * 0.012); ctx.quadraticCurveTo(-S * 0.04, tip * 0.45, 0, tip + S * 0.012); ctx.quadraticCurveTo(S * 0.04, tip * 0.45, S * 0.034, -S * 0.012); ctx.arc(0, -S * 0.012, S * 0.034, 0, -Math.PI, true); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.fillStyle = '#a3122f'; ctx.beginPath(); ctx.arc(0, S * 0.004, S * 0.017, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-S * 0.005, -S * 0.001, S * 0.005, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------------- giro ----------------
  const easeOut = (s, p) => 1 - Math.pow(1 - s, p);
  async function doSpin() {
    if (spinning || store.spinsAvailable() <= 0 || store.pendingReveal()) return;
    const idx = pickSegment(segs), s = segs[idx];
    const entry = store.beginSpin({ kind: s.kind, key: s.key || null, name: s.kind === 'prize' ? s.name : s.text, sub: s.sub || null, seg: idx });
    if (!entry) return;
    refreshUI(); spinning = true; bulbMode = 'spin'; glow = 0;
    audio.duck(0.35, CONFIG.wheel.spinSeconds + 3); sfx.whoosh(); fx.vibrate([20, 30, 20]);
    // posición final: cerca del borde del segmento siguiente (suspenso)
    const tease = rand() < 0.5, fFinal = tease ? 0.07 + rand() * 0.06 : 0.2 + rand() * 0.55, fPeak = Math.max(0.012, fFinal - (0.045 + rand() * 0.04));
    const norm = (v) => ((v % TAU) + TAU) % TAU;
    const need = norm(-(idx + fPeak) * seg - theta); const turns = 5 + Math.floor(rand() * 2);
    const th0 = theta, thPeak = th0 + need + turns * TAU, thFinal = -(idx + fFinal) * seg + (thPeak - (-(idx + fPeak) * seg));
    const T = CONFIG.wheel.spinSeconds, t1 = 0.95, p = 2.7, T2 = T - t1;
    const om = (thPeak - th0) / (t1 / 2 + T2 / p), D = om * T2 / p, th1 = th0 + om * t1 / 2;
    const bounceT = 0.6, t0 = performance.now();
    await new Promise((res) => {
      const step = () => {
        if (!alive) return res(); const t = (performance.now() - t0) / 1000;
        if (t < t1) theta = th0 + om * t * t / (2 * t1);
        else if (t < T) theta = th1 + D * easeOut((t - t1) / T2, p);
        else if (t < T + bounceT) { const b = (t - T) / bounceT; theta = thPeak + (thFinal - thPeak) * easeOut(b, 3); }
        else { theta = thFinal; return res(); }
        requestAnimationFrame(step);
      }; step();
    });
    if (!alive) return;
    spinning = false; theta = thFinal; sfx.thud(); fx.vibrate(25);
    await reveal(entry, idx);
  }

  async function reveal(entry, idx, quick = false) {
    const s = segs[idx]; glowSeg = idx; glow = 1.4; bulbMode = s.kind === 'prize' ? 'win' : 'idle';
    if (!quick) await wait(s.kind === 'prize' ? 900 : 600);
    if (!alive) return;
    if (s.kind === 'prize') {
      audio.duck(0.4, 5); sfx.fanfare(); fx.vibrate([40, 40, 40, 40, 160]); fx.flash('rgba(255,243,196,.75)', 800);
      box.classList.add('zoom'); const r = canvas.getBoundingClientRect();
      fx.confetti(r.left + r.width / 2, r.top + r.height * 0.3, { n: 150 });
      setTimeout(() => { fx.confetti(r.left + r.width * 0.2, r.top + r.height * 0.5, { n: 70, dir: -1.2, spread: 1.2 }); fx.confetti(r.left + r.width * 0.8, r.top + r.height * 0.5, { n: 70, dir: -1.9, spread: 1.2 }); }, 260);
      await wait(quick ? 300 : 1700);
      prizeCard(entry, s);
    } else {
      sfx.gentle(); fx.vibrate(40); await wait(quick ? 200 : 700);
      blankCard(entry, s);
    }
  }

  function prizeCard(entry, s) {
    const img = productImg(s.key, 'prize-img');
    const rays = h('div', { class: 'rays' });
    const info = h('div', { class: 'prize-body' }, rays, h('div', { class: 'prize-photo' }, img), h('div', { class: 'prize-cap' }, 'Tu regalo de Navidad, ' + CONFIG.name), h('div', { class: 'prize-name' }, s.name));
    const hint = h('div', { class: 'gift-hint' }, 'Toca el regalo ✦');
    const gift = createGift({ content: info, size: Math.min(136, innerWidth * 0.33), color: '#c9577a', ribbonColor: '#f3dc98', glowColor: '#ffd28a', label: 'Abrir el regalo', onOpen: () => { hint.remove(); sfx.whoosh(); fx.vibrate([20, 40, 20]); setTimeout(() => { sfx.fanfare(); fx.confetti(innerWidth / 2, innerHeight * 0.38, { n: 120 }); m.el.classList.add('opened'); }, 1500); } });
    const body = h('div', { class: 'gift-stage' }, gift.el, hint);
    setTimeout(() => { if (!gift.open) gift.openIt(); }, 3800);
    const m = modal({
      cls: 'prize-card', body, actions: [{
        label: 'Guardar en mi tocador', primary: true, close: false, onClick: (api) => {
          const from = img.getBoundingClientRect(), to = btnBag.getBoundingClientRect();
          const fly = img.cloneNode(); fly.className = 'fly-img'; Object.assign(fly.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
          document.body.append(fly); api.close(); sfx.sparkle();
          fly.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px,${to.top + to.height / 2 - from.top - from.height / 2}px) scale(.12)`, opacity: 0.2 }], { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => {
            fly.remove(); btnBag.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 400 }); fx.burst(to.left + to.width / 2, to.top, { n: 16, speed: 200 }); sfx.match(2);
          });
          store.markRevealed(entry); afterReveal();
        },
      }],
    });
    sfx.win();
  }
  function blankCard(entry, s) {
    fx.rain('heart', 14);
    const body = h('div', { class: 'blank-body' }, h('div', { class: 'blank-ico' }, '✦'), h('div', { class: 'blank-t' }, s.text), h('div', { class: 'blank-s' }, s.sub || ''), h('p', { class: 'blank-note' }, 'Esta vez no hubo regalo, pero hay mucho amor. Brillas igual, ' + CONFIG.name + '.'));
    modal({ cls: 'blank-card', body, actions: [{ label: 'Seguir', primary: true, onClick: () => { store.markRevealed(entry); afterReveal(); } }] });
  }
  function afterReveal() {
    glow = 0; glowSeg = -1; box.classList.remove('zoom'); bulbMode = 'idle'; audio.musicLevel(1); refreshUI();
    if (store.allResolved()) setTimeout(() => nav.final(), 900);
  }

  function refreshUI() {
    const n = store.spinsAvailable(), pend = !!store.pendingReveal();
    spinsPill.innerHTML = `<b>${n}</b> ${n === 1 ? 'giro' : 'giros'}`;
    spinBtn.disabled = n <= 0 || pend || spinning; spinBtn.classList.toggle('pulse', n > 0 && !pend && !spinning);
    spinBtn.textContent = n > 0 ? 'GIRAR' : 'Sin giros';
    const wins = store.wins(), g = store.data.games; const open = Object.values(g).filter((x) => x.status === 'open').length;
    info.innerHTML = n > 0 ? `Tienes <b>${n}</b> ${n === 1 ? 'giro' : 'giros'} esperándote. ¡Mucha suerte, ${CONFIG.name}!` : (open > 0 ? 'Gana un minijuego para conseguir otro giro.' : 'Se acabaron los giros de esta noche ✦');
    const k = store.prizes().length; btnBag.innerHTML = `Mi tocador${k ? ` <i class="badge">${k}</i>` : ''}`;
    if (store.allResolved()) { btnHub.textContent = 'Resultado de la noche'; } else btnHub.textContent = 'Inicio';
  }

  // easter egg: tocar el centro de la ruleta
  let hubTaps = 0, hubT = 0;
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect(); const dx = e.clientX - r.left - cx * r.width / S, dy = e.clientY - r.top - cy * r.height / S;
    if (Math.hypot(dx, dy) < R * 0.2 * r.width / S && !spinning) { const n = Date.now(); if (n - hubT > 2500) hubTaps = 0; hubT = n; if (++hubTaps >= CONFIG.eggs.hubWheelTaps) { hubTaps = 0; sfx.love(); import('./ui.js').then((u) => u.toast(CONFIG.eggs.hubWheelText)); fx.rain('lips', 12); } }
  });

  press(spinBtn, doSpin, { silent: true });
  press(back, () => nav.hub()); press(btnHub, () => (store.allResolved() ? nav.final() : nav.hub())); press(btnBag, () => nav.bag());

  // arranque
  const ro = new ResizeObserver(() => { buildCaches(); render(); }); ro.observe(stage);
  buildCaches(); refreshUI(); raf = requestAnimationFrame(frame);
  const pend = store.pendingReveal();
  if (pend) { // recarga a mitad de giro: se muestra el resultado ya decidido
    spinning = false; theta = -(pend.seg + 0.5) * seg; setTimeout(() => reveal(pend, pend.seg, true), 500);
  }
  return {
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); },
    forceSpin: doSpin,
  };
}
