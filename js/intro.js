// Mirror (tocador) reutilizable + intro cinemática
import { CONFIG } from '../config.js';
import { sfx } from './audio.js';
import { fx, GOLDS, tilt } from './fx.js';
import { h, wait, typewriter, press, tapper, toast } from './ui.js';
import { playTitle } from './title.js';

// ---------- Espejo con bombillas ----------
export function makeMirror() {
  const NS = 'http://www.w3.org/2000/svg';
  const d = 'M12 190V92C12 40 70 8 150 8s138 32 138 84v98z';
  const el = h('div', { class: 'mirror' });
  el.innerHTML = `<svg viewBox="0 0 300 198" class="mirror-svg" aria-hidden="true"><defs>
    <linearGradient id="mf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbefc4"/><stop offset=".3" stop-color="#e3bc6a"/><stop offset=".55" stop-color="#a8782a"/><stop offset=".8" stop-color="#f3dc98"/><stop offset="1" stop-color="#c9993d"/></linearGradient>
    <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7f3"/><stop offset=".55" stop-color="#f8dedb"/><stop offset="1" stop-color="#eebdc2"/></linearGradient>
    <radialGradient id="bglow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd978" stop-opacity=".5"/><stop offset="1" stop-color="#ffd978" stop-opacity="0"/></radialGradient><clipPath id="mc"><path d="${d}" transform="translate(150 99) scale(.9 .88) translate(-150 -99)"/></clipPath></defs>
    <path d="${d}" fill="url(#mf)"/>
    <path d="${d}" transform="translate(150 99) scale(.9 .88) translate(-150 -99)" fill="url(#mg)"/>
    <g clip-path="url(#mc)"><rect class="mirror-glint" x="-60" y="-20" width="46" height="260" fill="#fff" opacity=".5" transform="rotate(18 150 100)"/><rect class="mirror-glint2" x="30" y="-20" width="14" height="260" fill="#fff" opacity=".35" transform="rotate(18 150 100)"/></g>
    <path class="mirror-rim" d="${d}" fill="none" stroke="#fff3c4" stroke-width="1.4" opacity=".7" transform="translate(150 99) scale(.9 .88) translate(-150 -99)"/>
    <g class="bulbs"></g></svg><div class="mirror-txt"></div>`;
  const path = document.createElementNS(NS, 'path'); path.setAttribute('d', d.replace('z', ''));
  const total = path.getTotalLength(), bulbsG = el.querySelector('.bulbs'), bulbs = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const p = path.getPointAtLength(total * (0.035 + 0.93 * i / (n - 1)));
    const x = p.x + (p.x < 150 ? 6.5 : -6.5), y = p.y + (p.y < 70 ? 6 : 0);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'bulb');
    const gl = document.createElementNS(NS, 'circle'); gl.setAttribute('class', 'glow'); gl.setAttribute('cx', x.toFixed(1)); gl.setAttribute('cy', y.toFixed(1)); gl.setAttribute('r', 13);
    const co = document.createElementNS(NS, 'circle'); co.setAttribute('class', 'core'); co.setAttribute('cx', x.toFixed(1)); co.setAttribute('cy', y.toFixed(1)); co.setAttribute('r', 4.4);
    g.append(gl, co); bulbsG.append(g); bulbs.push(g);
  }
  const txt = el.querySelector('.mirror-txt');
  return {
    el, txt, bulbs,
    async lightUp(ms = 70) { for (let i = 0; i < bulbs.length; i++) { bulbs[i].classList.add('on'); if (i % 2 === 0) sfx.bulb(i / 2); await wait(ms); } },
    allOn() { bulbs.forEach((b) => b.classList.add('on')); },
    setText(html) { txt.innerHTML = html; },
  };
}

// ---------- Intro 3D ----------
// ---------- Intro: título de polvo dorado → esfera 3D de fotos → Entrar ----------
const PHOTOS = [1, 2, 3, 4, 5].map((n) => `assets/intro/${n}.webp`);

export async function playIntro(screen) {
  const { gsap } = window;
  let skipped = false, resolveEnter, stage = 'title';
  screen.classList.add('intro-screen'); screen.innerHTML = '';
  const dark = h('div', { class: 'intro-dark' }), glow = h('div', { class: 'intro-glow' }), rays = h('div', { class: 'intro-rays' });
  const enter = h('button', { class: 'btn big enter-btn' }, 'Entrar ✦');
  const skip = h('button', { class: 'skip' }, 'Saltar ›');

  // ---- esfera de fotos (traducción fiel de "Globe Image Sphere", 21st.dev / systra-tools) ----
  // 56 hojas repartidas en espiral de Fibonacci; cada una "de pie" sobre la esfera:
  // rotateY(lon) rotateX(-lat) translateZ(radio). La profundidad se calcula por fotograma y va a la opacidad.
  const RADIUS = 272, WIDTH = 64, HEIGHT = 86, TEMPO = 7, TILT_START = -14, COUNT = 56;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5)), RAD = Math.PI / 180;
  const mass = Math.min(1.15, innerWidth / 520);
  const sphere = h('div', { class: 'sphere' });
  const places = [];
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), ang = GOLDEN * i;
    const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    const lon = Math.atan2(x, z) * 180 / Math.PI, lat = Math.asin(y) * 180 / Math.PI;
    const el = h('div', { class: 'stile' }, h('img', { src: PHOTOS[i % PHOTOS.length], alt: '', draggable: false }));
    el.style.cssText = `width:${WIDTH}px;height:${HEIGHT}px;left:${-WIDTH / 2}px;top:${-HEIGHT / 2}px;transform:rotateY(${lon}deg) rotateX(${-lat}deg) translateZ(${RADIUS}px)`;
    sphere.append(el); places.push({ el, x, y, z });
  }
  sphere.style.transform = `rotateX(${TILT_START}deg) rotateY(-25deg)`;
  const scaler = h('div', { class: 'sphere-scale' }, sphere); scaler.style.transform = `scale(${mass})`;
  const stageEl = h('div', { class: 'sphere-stage' }, scaler);
  const greet = h('div', { class: 'greet' }, h('div', { class: 'g1' }, 'Feliz Navidad,'), h('div', { class: 'g2' }, CONFIG.name));
  screen.append(dark, glow, rays, stageEl, greet, enter, skip);

  gsap.set([glow, rays, enter, stageEl, greet], { opacity: 0 });
  gsap.set(enter, { xPercent: -50, y: 20 }); enter.style.pointerEvents = 'none';

  const title = playTitle(screen);
  const starDust = setInterval(() => { if (stage === 'title') fx.sparkle(Math.random() * innerWidth, Math.random() * innerHeight * 0.8, 1); }, 220);

  // girar: arrastrar gira y inclina (tope ±52°); al soltar sigue con inercia hasta el ritmo base
  const S = { turn: -25, tilt: TILT_START, swing: 0, drag: false, mx: 0, my: 0, mt: 0 };
  stageEl.addEventListener('pointerdown', (e) => { S.drag = true; S.mx = e.clientX; S.my = e.clientY; S.mt = performance.now(); stageEl.setPointerCapture(e.pointerId); stageEl.classList.add('grab'); });
  stageEl.addEventListener('pointermove', (e) => { if (!S.drag) return; const dx = e.clientX - S.mx, dy = e.clientY - S.my, dt = Math.max(8, performance.now() - S.mt); S.turn += dx * 0.32; S.tilt = Math.max(-52, Math.min(52, S.tilt - dy * 0.22)); S.swing = (dx * 0.32 * 1000) / dt; S.mx = e.clientX; S.my = e.clientY; S.mt = performance.now(); });
  const release = () => { S.drag = false; stageEl.classList.remove('grab'); S.swing = Math.max(-900, Math.min(900, S.swing)); };
  ['pointerup', 'pointercancel'].forEach((ev) => stageEl.addEventListener(ev, release));
  const tick = (t, delta) => {
    if (stage !== 'sphere') return; const dt = Math.min(delta, 50) / 1000;
    if (!S.drag) {
      if (Math.abs(S.swing) > TEMPO) { S.turn += S.swing * dt; S.swing += (TEMPO - S.swing) * Math.min(1, dt * 1.6); }
      else { S.turn += TEMPO * dt; S.swing = TEMPO; }
    }
    sphere.style.transform = `rotateX(${S.tilt}deg) rotateY(${S.turn}deg)`;
    const sy = Math.sin(S.turn * RAD), cy = Math.cos(S.turn * RAD), sx = Math.sin(S.tilt * RAD), cx = Math.cos(S.tilt * RAD);
    for (const p of places) { const depth = p.y * sx + (-p.x * sy + p.z * cy) * cx, n = (depth + 1) / 2; p.el.style.opacity = (0.07 + 0.93 * n * Math.sqrt(n)).toFixed(3); }
  };
  gsap.ticker.add(tick);

  async function showSphere() {
    if (skipped) return; stage = 'sphere'; clearInterval(starDust);
    fx.flash('rgba(255,236,170,.8)', 900); sfx.whoosh(); fx.vibrate(20);
    gsap.to(glow, { opacity: 1, duration: 1.4 }); gsap.to(rays, { opacity: 0.5, duration: 1.4 });
    S.swing = 240; // arranca con un giro rápido que se asienta solo
    gsap.fromTo(stageEl, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out' });
    const sp = setInterval(() => { if (stage !== 'sphere') return clearInterval(sp); const r = stageEl.getBoundingClientRect(); fx.sparkle(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 1); }, 150);
    const g1 = greet.querySelector('.g1'), g2 = greet.querySelector('.g2');
    [g1, g2].forEach((el) => { const t = el.textContent; el.innerHTML = [...t].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join(''); });
    gsap.set(greet, { opacity: 1 });
    gsap.set(greet.querySelectorAll('span'), { opacity: 0, y: 26, filter: 'blur(8px)' });
    gsap.to(greet.querySelectorAll('span'), { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.055, delay: 1.3 });
    await wait(3600); if (skipped) return; sfx.sparkle();
    gsap.to(enter, { opacity: 1, y: 0, duration: 0.8 }); enter.style.pointerEvents = 'auto';
  }
  title.promise.then(showSphere);

  const done = new Promise((res) => { resolveEnter = res; });
  press(enter, () => { fx.flash('rgba(255,243,196,.9)', 800); sfx.fanfare(); fx.confetti(innerWidth / 2, innerHeight * 0.4, { n: 120 }); stage = 'out'; gsap.ticker.remove(tick); resolveEnter({}); });
  press(skip, () => { skipped = true; title.cancel(); clearInterval(starDust); gsap.ticker.remove(tick); gsap.globalTimeline.clear(); resolveEnter({ skipped: true }); });
  setTimeout(() => skip.classList.add('show'), 1200);
  return await done;
}
