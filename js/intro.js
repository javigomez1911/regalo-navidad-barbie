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

  // esfera de fotos en CSS 3D (puntos repartidos en espiral de Fibonacci)
  const N = 52, R = Math.min(innerWidth * 0.37, 172);
  const tw = R * 0.37, th = tw * 4 / 3;
  const sphere = h('div', { class: 'sphere' });
  const tiles = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, lat = Math.asin(y) * 180 / Math.PI, lon = (i * 137.508) % 360;
    const t = h('div', { class: 'stile' }, h('img', { src: PHOTOS[i % PHOTOS.length], alt: '', draggable: false }));
    t.style.cssText = `width:${tw}px;height:${th}px;margin:${-th / 2}px 0 0 ${-tw / 2}px`;
    t._lon = lon; t._lat = lat; t._d = Math.random() * 0.6; { const lo = lon * Math.PI / 180, la = lat * Math.PI / 180; t._v = [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)]; } sphere.append(t); tiles.push(t);
  }
  const place = (r) => tiles.forEach((t) => { t.style.transform = `rotateY(${t._lon}deg) rotateX(${-t._lat}deg) translateZ(${r}px)`; });
  place(0);
  const stageEl = h('div', { class: 'sphere-stage' }, sphere, h('i', { class: 'c-floor' }));
  const greet = h('div', { class: 'greet' }, h('div', { class: 'g1' }, 'Feliz Navidad,'), h('div', { class: 'g2' }, CONFIG.name));
  screen.append(dark, glow, rays, stageEl, greet, enter, skip);

  gsap.set([glow, rays, enter, stageEl, greet], { opacity: 0 });
  gsap.set(enter, { xPercent: -50, y: 20 }); enter.style.pointerEvents = 'none';

  const title = playTitle(screen);
  const starDust = setInterval(() => { if (stage === 'title') fx.sparkle(Math.random() * innerWidth, Math.random() * innerHeight * 0.8, 1); }, 220);

  // girar con el dedo / mouse (con inercia)
  const S = { ry: 0, rx: -14, vy: 0, vx: 0, auto: 0, drag: false, lx: 0, ly: 0 };
  stageEl.addEventListener('pointerdown', (e) => { S.drag = true; S.lx = e.clientX; S.ly = e.clientY; S.vy = S.vx = 0; stageEl.setPointerCapture(e.pointerId); });
  stageEl.addEventListener('pointermove', (e) => { if (!S.drag) return; const dx = e.clientX - S.lx, dy = e.clientY - S.ly; S.lx = e.clientX; S.ly = e.clientY; S.vy = dx * 0.5; S.vx = -dy * 0.3; S.ry += S.vy; S.rx = Math.max(-60, Math.min(60, S.rx + S.vx)); });
  ['pointerup', 'pointercancel'].forEach((ev) => stageEl.addEventListener(ev, () => { S.drag = false; }));
  const tick = (t, dt) => {
    if (stage !== 'sphere') return; const k = Math.min(0.05, dt / 1000) * 60;
    if (!S.drag) { S.ry += (S.vy + S.auto) * k; S.vy *= 0.95; S.rx += S.vx * k; S.vx *= 0.95; S.rx += (-14 - S.rx) * 0.02 * k; }
    sphere.style.transform = `rotateX(${S.rx}deg) rotateY(${S.ry}deg)`;
    // profundidad: las fotos del frente brillan y las de los bordes se atenúan
    const R2 = Math.PI / 180, sy = Math.sin(S.ry * R2), cy = Math.cos(S.ry * R2), sx = Math.sin(S.rx * R2), cx = Math.cos(S.rx * R2);
    for (const t of tiles) { const v = t._v, zy = -v[0] * sy + v[2] * cy, d = v[1] * sx + zy * cx, n = (d + 1) / 2; t.style.opacity = (0.12 + 0.88 * n * Math.sqrt(n)).toFixed(3); }
  };
  gsap.ticker.add(tick);

  async function showSphere() {
    if (skipped) return; stage = 'sphere'; clearInterval(starDust);
    fx.flash('rgba(255,236,170,.8)', 900); sfx.whoosh(); fx.vibrate(20);
    gsap.to(glow, { opacity: 1, duration: 1.4 }); gsap.to(rays, { opacity: 0.5, duration: 1.4 });
    S.vy = 14; S.auto = 0.28;
    gsap.set(stageEl, { opacity: 1, y: 30, scale: 0.8 });
    gsap.to(stageEl, { y: 0, scale: 1, duration: 2.4, ease: 'power3.out' });
    // las fotos "estallan" desde el centro hasta la superficie, en cascada
    tiles.forEach((t) => { const o = { r: 0 }; gsap.to(o, { r: R, duration: 1.6, delay: t._d, ease: 'back.out(1.5)', onUpdate: () => { t.style.transform = `rotateY(${t._lon}deg) rotateX(${-t._lat}deg) translateZ(${o.r}px)`; } }); });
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
