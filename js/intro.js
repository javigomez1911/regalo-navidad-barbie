// Mirror (tocador) reutilizable + intro cinemática
import { CONFIG } from '../config.js';
import { sfx } from './audio.js';
import { fx, GOLDS } from './fx.js';
import { h, wait, typewriter, press, tapper, toast } from './ui.js';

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

// ---------- Intro ----------
const BOW = `<g id="bow">
  <g class="tail tl" style="transform-origin:150px 120px"><path d="M146 120 L112 196 L132 188 L142 206 L156 128z" fill="url(#gd)"/></g>
  <g class="tail tr" style="transform-origin:150px 120px"><path d="M154 120 L188 196 L168 188 L158 206 L144 128z" fill="url(#gd2)"/></g>
  <g class="loop ll" style="transform-origin:150px 116px"><path d="M146 116 C100 62 54 80 66 112 C76 138 120 128 146 116z" fill="url(#gd)"/><path d="M142 114 C108 80 76 92 82 110" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="loop lr" style="transform-origin:150px 116px"><path d="M154 116 C200 62 246 80 234 112 C224 138 180 128 154 116z" fill="url(#gd2)"/><path d="M158 114 C192 80 224 92 218 110" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="knot" style="transform-origin:150px 118px"><rect x="138" y="104" width="24" height="26" rx="8" fill="url(#gd)"/><rect x="142" y="108" width="6" height="18" rx="3" fill="#fff" opacity=".5"/></g></g>`;

const GIFT_SVG = `<svg viewBox="0 0 300 330" class="gift-svg">
  <defs>
    <linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbefc4"/><stop offset=".35" stop-color="#e3bc6a"/><stop offset=".65" stop-color="#b8862f"/><stop offset="1" stop-color="#f3dc98"/></linearGradient>
    <linearGradient id="gd2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbefc4"/><stop offset=".4" stop-color="#d8ad57"/><stop offset=".7" stop-color="#a8782a"/><stop offset="1" stop-color="#efd78a"/></linearGradient>
    <linearGradient id="bx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9a9b5"/><stop offset=".6" stop-color="#cf6f88"/><stop offset="1" stop-color="#a8405f"/></linearGradient>
    <linearGradient id="lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2bcc6"/><stop offset=".6" stop-color="#d9788f"/><stop offset="1" stop-color="#b24a69"/></linearGradient>
    <radialGradient id="gl"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="150" cy="312" rx="110" ry="12" fill="#e3bc6a" opacity=".18"/>
  <g class="gbody"><rect x="52" y="168" width="196" height="136" rx="8" fill="url(#bx)"/><rect x="138" y="168" width="24" height="136" fill="url(#gd)" class="rib"/><rect x="52" y="168" width="196" height="8" fill="#000" opacity=".12"/></g>
  <g class="glid"><rect x="40" y="122" width="220" height="54" rx="8" fill="url(#lid)"/><rect x="138" y="122" width="24" height="54" fill="url(#gd)" class="rib"/><rect x="40" y="122" width="220" height="7" rx="3" fill="#fff" opacity=".35"/>
  ${BOW}</g></svg>`;

const POUCH_SVG = `<svg viewBox="0 0 300 190" class="pouch-svg">
  <defs><linearGradient id="pb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c3cc"/><stop offset=".55" stop-color="#e58fa3"/><stop offset="1" stop-color="#b94867"/></linearGradient>
  <linearGradient id="pg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c6f22"/><stop offset=".4" stop-color="#fbefc4"/><stop offset="1" stop-color="#b8862f"/></linearGradient></defs>
  <ellipse cx="150" cy="176" rx="110" ry="9" fill="#4a1b2a" opacity=".25"/>
  <path d="M14 96 Q14 52 60 50 H240 Q286 52 286 96 V140 Q286 176 246 176 H54 Q14 176 14 140z" fill="url(#pb)"/>
  <ellipse class="mouth" cx="150" cy="62" rx="120" ry="16" fill="#3a0f1d"/>
  <path d="M24 66 Q150 40 276 66" stroke="url(#pg)" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path class="zip" d="M24 66 Q150 40 276 66" stroke="#6b3a14" stroke-width="5" fill="none" stroke-dasharray="2 3.5" pathLength="100" stroke-dashoffset="0"/>
  <g class="pull"><circle cx="30" cy="66" r="9" fill="url(#pg)"/><path d="M30 74 v14" stroke="url(#pg)" stroke-width="4"/><circle cx="30" cy="92" r="4" fill="url(#pg)"/></g>
  <rect x="124" y="108" width="52" height="34" rx="8" fill="url(#pg)"/><text x="150" y="133" text-anchor="middle" font-family="Playfair Display" font-style="italic" font-size="26" fill="#a3122f" font-weight="700">B</text>
  <path d="M30 100 Q60 70 120 76" stroke="#fff" stroke-opacity=".45" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;

export async function playIntro(screen, { onSkip } = {}) {
  const { gsap } = window;
  let skipped = false; let resolveEnter;
  screen.classList.add('intro-screen'); screen.innerHTML = '';
  const dark = h('div', { class: 'intro-dark' });
  const glow = h('div', { class: 'intro-glow' }); const rays = h('div', { class: 'intro-rays' });
  const gift = h('div', { class: 'gift', html: GIFT_SVG });
  const pouch = h('div', { class: 'pouch', html: POUCH_SVG });
  const hint = h('div', { class: 'intro-hint' }, 'Toca el moño ✦');
  const to = h('div', { class: 'intro-for' }, `Para ${CONFIG.name}`);
  const mir = makeMirror(); const mirWrap = h('div', { class: 'intro-mirror' }, mir.el);
  const enter = h('button', { class: 'btn big enter-btn' }, 'Entrar');
  const skip = h('button', { class: 'skip' }, 'Saltar ›');
  screen.append(dark, glow, rays, to, gift, pouch, mirWrap, hint, enter, skip);

  const q = (s) => gift.querySelector(s);
  const tl0 = gsap.timeline();
  gsap.set([gift, pouch, mirWrap], { xPercent: -50, yPercent: -50 });
  gsap.set(enter, { xPercent: -50 });
  gsap.set([glow, rays, pouch, mirWrap, enter, hint, to], { opacity: 0 });
  gsap.set(gift, { opacity: 0, scale: 0.7, y: 40 });
  gsap.set(mirWrap, { rotateX: 75, scale: 0.4, y: 120, transformPerspective: 900, transformOrigin: '50% 100%' });
  gsap.set(pouch, { y: 40, scale: 0.7 });
  // destello inicial
  fx.flash('rgba(255,236,170,.95)', 1100); sfx.sparkle();
  tl0.to(glow, { opacity: 1, duration: 1.2 }, 0).to(gift, { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: 'back.out(1.5)' }, 0.2)
    .to(to, { opacity: 1, duration: 1 }, 0.9).to(hint, { opacity: 1, duration: 0.8 }, 1.6);
  gsap.to(gift, { y: -8, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.6 });
  gsap.to(q('.tail.tl'), { rotation: 3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to(q('.tail.tr'), { rotation: -3, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  const sparkTimer = setInterval(() => { const r = gift.getBoundingClientRect(); fx.sparkle(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 1); }, 380);

  let opened = false;
  async function openGift() {
    if (opened) return; opened = true; gsap.killTweensOf(gift); clearInterval(sparkTimer);
    const bowEl = q('#bow'), r = bowEl.getBoundingClientRect(); const bx = r.left + r.width / 2, by = r.top + r.height / 2;
    sfx.sparkle(); fx.vibrate([15, 30, 15]); hint.remove();
    const tl = gsap.timeline();
    // el moño se desata
    tl.add(() => { sfx.zip(); fx.burst(bx, by, { n: 30, speed: 260, spread: 6.3, life: 1.1 }); })
      .to(q('.tail.tl'), { rotation: -50, x: -60, y: 70, opacity: 0, duration: 0.9, ease: 'power2.in' }, 0)
      .to(q('.tail.tr'), { rotation: 50, x: 60, y: 70, opacity: 0, duration: 0.9, ease: 'power2.in' }, 0.05)
      .to(q('.loop.ll'), { rotation: -30, scaleX: 0.15, x: 10, duration: 0.7, ease: 'power2.in' }, 0.2)
      .to(q('.loop.lr'), { rotation: 30, scaleX: 0.15, x: -10, duration: 0.7, ease: 'power2.in' }, 0.2)
      .to(q('.knot'), { scale: 1.5, opacity: 0, duration: 0.4, ease: 'power2.out' }, 0.8)
      .to(gift.querySelectorAll('.rib'), { opacity: 0, scaleX: 0, transformOrigin: '50% 50%', duration: 0.5 }, 0.9)
      .add(() => { sfx.whoosh(); fx.flash('rgba(255,243,196,.7)', 700); fx.vibrate(30); }, 1.35)
      .to(q('.glid'), { y: -190, rotation: -16, x: -30, opacity: 0, duration: 0.9, ease: 'power3.out' }, 1.35)
      .to(rays, { opacity: 1, scale: 1.2, duration: 0.8 }, 1.4)
      .add(() => { const rr = gift.getBoundingClientRect(); fx.confetti(rr.left + rr.width / 2, rr.top + rr.height * 0.5, { n: 110 }); }, 1.45)
      .to(q('.gbody'), { y: 80, opacity: 0, duration: 0.9, ease: 'power2.in' }, 2.1)
      .to(gift, { opacity: 0, duration: 0.5 }, 2.6)
      .to(pouch, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }, 2.1);
    await wait(3300); if (skipped) return;
    // se abre el cierre
    sfx.zip(); const pull = pouch.querySelector('.pull'), zip = pouch.querySelector('.zip'), mouth = pouch.querySelector('.mouth');
    gsap.to(pull, { x: 246, y: 0, duration: 0.7, ease: 'power1.inOut' });
    gsap.to(zip, { attr: { 'stroke-dashoffset': -100 }, duration: 0.7, ease: 'power1.inOut' });
    gsap.fromTo(mouth, { scaleY: 0.1, transformOrigin: '50% 50%' }, { scaleY: 1, duration: 0.7 });
    await wait(900); if (skipped) return;
    // se despliega el tocador
    sfx.whoosh(); gsap.to(mirWrap, { opacity: 1, rotateX: 0, scale: 1, y: 0, duration: 1.2, ease: 'back.out(1.25)' });
    gsap.to(pouch, { y: 150, opacity: 0, duration: 1.1, ease: 'power2.in', delay: 0.5 });
    gsap.to(rays, { opacity: 0.55, duration: 1 }); await wait(1100); if (skipped) return;
    mir.lightUp(60); await wait(26 * 60 + 200); if (skipped) return;
    fx.flash('rgba(255,243,196,.5)', 600); sfx.sparkle();
    mirWrap.style.pointerEvents = 'auto';
    const lines = CONFIG.dedication, wrap = mir.txt; wrap.innerHTML = '<div class="ded"></div>';
    const ded = wrap.firstChild; ded.classList.add('typing');
    // dedicatoria con easter egg (varios toques)
    tapper(wrap, CONFIG.eggs.dedicationTaps, () => { sfx.love(); toast(CONFIG.eggs.dedicationText, 4200); fx.rain('heart', 26); });
    for (let i = 0; i < lines.length; i++) { const ln = h('div', { class: 'ded-l' + (i === 0 ? ' first' : '') }); ded.append(ln); await typewriter(ln, lines[i], 62); if (skipped) return; await wait(350); }
    gsap.to(enter, { opacity: 1, y: 0, duration: 0.8, delay: 0.3 }); enter.style.pointerEvents = 'auto';
  }

  press(gift, openGift, { silent: true });
  gift.addEventListener('pointerdown', () => { if (!opened) { gsap.to(gift, { scale: 1.04, duration: 0.15, yoyo: true, repeat: 1 }); } });
  gsap.set(enter, { y: 20 }); enter.style.pointerEvents = 'none';
  const done = new Promise((res) => { resolveEnter = res; });
  press(enter, () => { fx.flash('rgba(255,243,196,.9)', 800); sfx.fanfare(); fx.confetti(innerWidth / 2, innerHeight * 0.4, { n: 120 }); clearInterval(sparkTimer); resolveEnter({ mirror: mir }); });
  press(skip, () => { skipped = true; clearInterval(sparkTimer); gsap.globalTimeline.clear(); resolveEnter({ mirror: mir, skipped: true }); });
  setTimeout(() => skip.classList.add('show'), 1200);
  const result = await done;
  return result;
}
