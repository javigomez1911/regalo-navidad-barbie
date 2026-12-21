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
// ---------- Intro: título de polvo dorado → carrusel 3D de fotos → espejo con dedicatoria ----------
const PHOTOS = [1, 2, 3, 4, 5].map((n) => `assets/intro/${n}.webp`);

export async function playIntro(screen) {
  const { gsap } = window;
  let skipped = false, resolveEnter, stage = 'title';
  screen.classList.add('intro-screen'); screen.innerHTML = '';
  const dark = h('div', { class: 'intro-dark' }), glow = h('div', { class: 'intro-glow' }), rays = h('div', { class: 'intro-rays' });
  const mir = makeMirror(); const mirWrap = h('div', { class: 'intro-mirror' }, mir.el);
  const enter = h('button', { class: 'btn big enter-btn' }, 'Entrar');
  const skip = h('button', { class: 'skip' }, 'Saltar ›');

  // carrusel 3D
  const cardW = Math.min(innerWidth * 0.4, 190), cardH = cardW * 4 / 3;
  const N = PHOTOS.length, R = (cardW / 2) / Math.tan(Math.PI / N) * 1.32;
  const ring = h('div', { class: 'ring' });
  PHOTOS.forEach((src, i) => {
    const card = h('div', { class: 'pcard' }, h('div', { class: 'pface front' }, h('img', { src, alt: '', draggable: false })), h('div', { class: 'pface back' }, h('i', {}, '♥')));
    card.style.cssText = `width:${cardW}px;height:${cardH}px;margin:${-cardH / 2}px 0 0 ${-cardW / 2}px`;
    ring.append(card);
  });
  const cards = [...ring.children];
  const carousel = h('div', { class: 'carousel' }, ring, h('i', { class: 'c-floor' }));
  const greet = h('div', { class: 'greet' }, h('div', { class: 'g1' }, 'Feliz Navidad,'), h('div', { class: 'g2' }, CONFIG.name));
  const cont = h('button', { class: 'btn big cont-btn' }, 'Continuar ✦');
  screen.append(dark, glow, rays, carousel, greet, mirWrap, cont, enter, skip);

  const scale = 1;
  gsap.set([glow, rays, mirWrap, enter, cont, carousel, greet], { opacity: 0 });
  gsap.set(mirWrap, { xPercent: -50, yPercent: -50, rotateX: 75, scale: 0.4, y: 140, transformPerspective: 900, transformOrigin: '50% 100%' });
  gsap.set(enter, { xPercent: -50, y: 20 }); gsap.set(cont, { xPercent: -50, y: 20 }); enter.style.pointerEvents = 'none'; cont.style.pointerEvents = 'none';

  // título de partículas
  const title = playTitle(screen);
  const starDust = setInterval(() => { if (stage === 'title') fx.sparkle(Math.random() * innerWidth, Math.random() * innerHeight * 0.8, 1); }, 220);

  // arrastrar para girar
  const S = { base: 0, off: 0, speed: 0, drag: false, lx: 0 };
  carousel.addEventListener('pointerdown', (e) => { S.drag = true; S.lx = e.clientX; carousel.setPointerCapture(e.pointerId); });
  carousel.addEventListener('pointermove', (e) => { if (!S.drag) return; S.off += (e.clientX - S.lx) * 0.45; S.lx = e.clientX; });
  ['pointerup', 'pointercancel'].forEach((ev) => carousel.addEventListener(ev, () => { S.drag = false; }));
  const tick = (t, dt) => {
    if (stage !== 'carousel' && stage !== 'cont') return;
    S.base += S.speed * (dt / 1000);
    gsap.set(ring, { rotationY: S.base + S.off, rotationX: -7 });
    // el frente se ilumina
    const rot = ((S.base + S.off) % 360 + 360) % 360;
    cards.forEach((c, i) => { const a = ((i * 360 / N) + rot) % 360; const front = Math.cos(a * Math.PI / 180); c.style.filter = `brightness(${(0.55 + 0.45 * Math.max(0, front)).toFixed(2)})`; });
  };
  gsap.ticker.add(tick);

  async function showCarousel() {
    if (skipped) return; stage = 'carousel'; clearInterval(starDust);
    fx.flash('rgba(255,236,170,.8)', 900); sfx.whoosh(); fx.vibrate(20);
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * 360 / N}deg) translateZ(0px)`; });
    gsap.to(glow, { opacity: 1, duration: 1.4 }); gsap.to(rays, { opacity: 0.55, duration: 1.4 });
    const o = { r: 0 }; S.speed = 260; S.base = 0;
    gsap.set(carousel, { opacity: 1, y: 40, scale: 0.7 });
    gsap.to(carousel, { y: -innerHeight * 0.08, scale: 1, duration: 2.4, ease: 'power3.out' });
    gsap.to(o, { r: R, duration: 2.2, ease: 'back.out(1.25)', onUpdate: () => cards.forEach((c, i) => { c.style.transform = `rotateY(${i * 360 / N}deg) translateZ(${o.r}px)`; }) });
    gsap.to(S, { speed: 22, duration: 3.6, ease: 'power3.out' });
    const sp = setInterval(() => { if (stage === 'cont' || stage === 'carousel') { const r = carousel.getBoundingClientRect(); fx.sparkle(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 1); } else clearInterval(sp); }, 160);
    // saludo letra por letra
    const g1 = greet.querySelector('.g1'), g2 = greet.querySelector('.g2');
    [g1, g2].forEach((el) => { const t = el.textContent; el.innerHTML = [...t].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join(''); });
    gsap.set(greet, { opacity: 1 });
    gsap.set(greet.querySelectorAll('span'), { opacity: 0, y: 26, filter: 'blur(8px)' });
    gsap.to(greet.querySelectorAll('span'), { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.055, delay: 1.2 });
    await wait(3600); if (skipped) return; sfx.sparkle();
    gsap.to(cont, { opacity: 1, y: 0, duration: 0.8 }); cont.style.pointerEvents = 'auto'; stage = 'cont';
  }
  title.promise.then(showCarousel);

  async function showMirror() {
    if (skipped) return; cont.style.pointerEvents = 'none'; stage = 'mirror'; sfx.fanfare(); fx.confetti(innerWidth / 2, innerHeight * 0.4, { n: 120 });
    gsap.to([cont, greet], { opacity: 0, duration: 0.6 });
    gsap.to(carousel, { scale: 1.5, y: -innerHeight * 0.25, opacity: 0, duration: 1.1, ease: 'power2.in' });
    await wait(700); if (skipped) return;
    sfx.whoosh(); gsap.to(mirWrap, { opacity: 1, rotateX: 0, scale: 1, y: 0, duration: 1.3, ease: 'back.out(1.25)' });
    await wait(1200); if (skipped) return;
    mir.lightUp(60); await wait(26 * 60 + 200); if (skipped) return;
    fx.flash('rgba(255,243,196,.5)', 600); sfx.sparkle();
    mirWrap.style.pointerEvents = 'auto';
    const lines = CONFIG.dedication, wrap = mir.txt; wrap.innerHTML = '<div class="ded"></div>'; const ded = wrap.firstChild;
    tapper(wrap, CONFIG.eggs.dedicationTaps, () => { sfx.love(); toast(CONFIG.eggs.dedicationText, 4200); fx.rain('heart', 26); });
    for (let i = 0; i < lines.length; i++) { const ln = h('div', { class: 'ded-l' + (i === 0 ? ' first' : '') }); ded.append(ln); await typewriter(ln, lines[i], 62); if (skipped) return; await wait(350); }
    gsap.to(enter, { opacity: 1, y: 0, duration: 0.8, delay: 0.3 }); enter.style.pointerEvents = 'auto';
  }
  press(cont, showMirror);

  const done = new Promise((res) => { resolveEnter = res; });
  press(enter, () => { fx.flash('rgba(255,243,196,.9)', 800); sfx.fanfare(); fx.confetti(innerWidth / 2, innerHeight * 0.4, { n: 120 }); gsap.ticker.remove(tick); resolveEnter({ mirror: mir }); });
  press(skip, () => { skipped = true; title.cancel(); clearInterval(starDust); gsap.ticker.remove(tick); gsap.globalTimeline.clear(); resolveEnter({ mirror: mir, skipped: true }); });
  setTimeout(() => skip.classList.add('show'), 1200);
  return await done;
}
