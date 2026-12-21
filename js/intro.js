// Mirror (tocador) reutilizable + intro cinemática
import { CONFIG } from '../config.js';
import { sfx } from './audio.js';
import { fx, GOLDS, tilt } from './fx.js';
import { h, wait, typewriter, press, tapper, toast } from './ui.js';
import { A } from './art.js';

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
const BOW = `<g id="bow">
  <g class="tail tl" style="transform-origin:150px 120px"><path d="M146 120 L112 196 L132 188 L142 206 L156 128z" fill="url(#gd)"/></g>
  <g class="tail tr" style="transform-origin:150px 120px"><path d="M154 120 L188 196 L168 188 L158 206 L144 128z" fill="url(#gd2)"/></g>
  <g class="loop ll" style="transform-origin:150px 116px"><path d="M146 116 C100 62 54 80 66 112 C76 138 120 128 146 116z" fill="url(#gd)"/><path d="M142 114 C108 80 76 92 82 110" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="loop lr" style="transform-origin:150px 116px"><path d="M154 116 C200 62 246 80 234 112 C224 138 180 128 154 116z" fill="url(#gd2)"/><path d="M158 114 C192 80 224 92 218 110" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="knot" style="transform-origin:150px 118px"><rect x="138" y="104" width="24" height="26" rx="8" fill="url(#gd)"/><rect x="142" y="108" width="6" height="18" rx="3" fill="#fff" opacity=".5"/></g></g>`;
const BOW_SVG = `<svg viewBox="40 50 220 170" class="bow-svg"><defs>
  <linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbefc4"/><stop offset=".35" stop-color="#e3bc6a"/><stop offset=".65" stop-color="#b8862f"/><stop offset="1" stop-color="#f3dc98"/></linearGradient>
  <linearGradient id="gd2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbefc4"/><stop offset=".4" stop-color="#d8ad57"/><stop offset=".7" stop-color="#a8782a"/><stop offset="1" stop-color="#efd78a"/></linearGradient></defs>${BOW}</svg>`;

const S = 176, HH = 120, LH = 42, LS = S + 16;
const RB = '<i class="rb"></i>';
function build3D() {
  const walls = [0, 90, 180, -90].map((a, k) => `<div class="wallPos" style="transform:rotateY(${a}deg) translateZ(${S / 2}px)"><div class="wallFold" data-k="${k}"><div class="face wall w${k}">${RB}</div></div></div>`).join('');
  const lidSides = [0, 90, 180, -90].map((a, k) => `<div class="lidSide" style="transform:rotateY(${a}deg) translateZ(${LS / 2}px)"><div class="face lid-s w${k}">${RB}</div></div>`).join('');
  return `<div class="rig"><div class="cube">
    <div class="floor3d" style="transform:translateY(${HH / 2}px) rotateX(90deg)"></div>${walls}
    <div class="lid3d"><div class="lidTop" style="transform:translateY(${-LH / 2}px) rotateX(90deg)"><div class="face lid-t"><i class="rb h"></i><i class="rb v"></i></div></div>${lidSides}
      <div class="bow3d">${BOW_SVG}</div></div></div></div>`;
}

export async function playIntro(screen) {
  const { gsap } = window;
  let skipped = false, resolveEnter, opened = false;
  screen.classList.add('intro-screen'); screen.innerHTML = '';
  const dark = h('div', { class: 'intro-dark' }), glow = h('div', { class: 'intro-glow' }), rays = h('div', { class: 'intro-rays' });
  const beam = h('div', { class: 'intro-beam' });
  const scene = h('div', { class: 'scene3d', html: build3D() });
  const orbit = h('div', { class: 'orbit' });
  const hint = h('div', { class: 'intro-hint' }, 'Toca el moño ✦');
  const to = h('div', { class: 'intro-for' }, `Para ${CONFIG.name}`);
  const mir = makeMirror(); const mirWrap = h('div', { class: 'intro-mirror' }, mir.el);
  const enter = h('button', { class: 'btn big enter-btn' }, 'Entrar');
  const skip = h('button', { class: 'skip' }, 'Saltar ›');
  screen.append(dark, glow, rays, beam, scene, orbit, to, mirWrap, hint, enter, skip);
  scene.style.setProperty('--S', S + 'px'); scene.style.setProperty('--H', HH + 'px'); scene.style.setProperty('--LH', LH + 'px'); scene.style.setProperty('--LS', LS + 'px');

  const q = (s) => scene.querySelector(s), qa = (s) => [...scene.querySelectorAll(s)];
  const rig = q('.rig'), lid = q('.lid3d'), bow = q('.bow3d'), folds = qa('.wallFold'), floor = q('.floor3d');
  const scale = Math.min(1.25, Math.max(0.8, Math.min(innerWidth / 390, innerHeight / 800)));
  gsap.set(scene, { scale, opacity: 0 }); gsap.set(lid, { y: -(HH / 2 + LH / 2) }); gsap.set(rig, { rotationX: -20, rotationY: -26 });
  gsap.set([glow, rays, mirWrap, enter, hint, to, beam], { opacity: 0 });
  gsap.set(mirWrap, { xPercent: -50, yPercent: -50, rotateX: 75, scale: 0.4, y: 140, transformPerspective: 900, transformOrigin: '50% 100%' });
  gsap.set(enter, { xPercent: -50, y: 20 }); enter.style.pointerEvents = 'none';
  gsap.set(beam, { xPercent: -50, transformOrigin: '50% 100%', scaleY: 0 });

  // ---- prólogo cinematográfico: línea de luz → "Feliz Navidad" → el regalo cae ----
  let ready = false;
  const PRO = 4.6;
  const pro = h('div', { class: 'prologue' }, h('i', { class: 'pro-line' }), h('div', { class: 'pro-t1' }, 'Feliz'), h('div', { class: 'pro-t2' }, 'Navidad'), h('div', { class: 'pro-t3' }, 'Para ti, ' + CONFIG.name + ' ♥'));
  screen.append(pro);
  const pl = pro.querySelector('.pro-line'), t1 = pro.querySelector('.pro-t1'), t2 = pro.querySelector('.pro-t2'), t3 = pro.querySelector('.pro-t3');
  gsap.set([t1, t2, t3], { opacity: 0 }); gsap.set(pl, { scaleX: 0, opacity: 0 });
  const ptl = gsap.timeline({ delay: 0.5 });
  ptl.add(() => { sfx.sparkle(); }, 0).to(pl, { opacity: 1, scaleX: 1, duration: 1.1, ease: 'power3.inOut' }, 0)
    .fromTo(t1, { opacity: 0, y: 18, letterSpacing: '1.2em', filter: 'blur(10px)' }, { opacity: 1, y: 0, letterSpacing: '0.5em', filter: 'blur(0px)', duration: 1.5, ease: 'power3.out' }, 0.5)
    .fromTo(t2, { opacity: 0, scale: 1.35, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.3, ease: 'power3.out' }, 0.95)
    .add(() => { pro.classList.add('shine'); sfx.whoosh(); const r = t2.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 46, speed: 260, spread: 6.3, g: 30, life: 1.4, size: 10 }); }, 1.9)
    .to(t3, { opacity: 1, duration: 1, ease: 'power1.out' }, 2.3)
    .to(pl, { scaleX: 0, opacity: 0, duration: 0.8, ease: 'power2.in' }, 3.0)
    .to([t1, t2, t3], { opacity: 0, y: -26, filter: 'blur(8px)', duration: 0.9, ease: 'power2.in', stagger: 0.06 }, 3.1)
    .add(() => pro.remove(), 4.2);
  const starDust = setInterval(() => { if (!ready) fx.sparkle(Math.random() * innerWidth, Math.random() * innerHeight * 0.8, 1); }, 140);
  gsap.set(glow, { opacity: 0 });

  function appear() {
    if (skipped) return; ready = true; clearInterval(starDust); hint.classList.add('on');
    fx.flash('rgba(255,236,170,.95)', 1100); sfx.sparkle();
    const cx0 = innerWidth / 2, cy0 = innerHeight * 0.44;
    for (let i = 0; i < 40; i++) setTimeout(() => { const a = Math.random() * 6.28, r = 160 + Math.random() * 140; fx.burst(cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r, { n: 1, colors: ['#f3d27a', '#fff3c4'], speed: 10, g: 0, life: 0.9, size: 9 }); }, i * 28);
    // el regalo cae desde arriba con rebote y sombra
    gsap.set(scene, { y: -innerHeight * 0.7, opacity: 1, scale, rotation: -6 });
    gsap.timeline().to(glow, { opacity: 1, duration: 1.2 }, 0)
      .to(scene, { y: 0, rotation: 0, duration: 1.5, ease: 'bounce.out' }, 0.1)
      .add(() => { sfx.thud(); fx.vibrate(25); fx.burst(cx0, cy0 + 90, { n: 22, colors: ['#fff3c4', '#e3bc6a'], speed: 200, g: 60, life: 1, size: 12, spread: 3 }); }, 0.62)
      .to(to, { opacity: 1, duration: 1 }, 1.2).to(hint, { opacity: 1, duration: 0.8 }, 2);
  }
  gsap.delayedCall(PRO, appear);
  const idleTick = () => { if (!opened) gsap.set(rig, { rotationY: -26 + Math.sin(performance.now() / 1300) * 12 + tilt.x * 14, rotationX: -20 + tilt.y * 6 }); };
  gsap.ticker.add(idleTick);
  const sparkTimer = setInterval(() => { const r = scene.getBoundingClientRect(); fx.sparkle(r.left + Math.random() * r.width, r.top + Math.random() * r.height * 0.8, 1); }, 330);

  async function openGift() {
    if (opened || !ready) return; opened = true; clearInterval(sparkTimer); gsap.ticker.remove(idleTick); hint.remove();
    const br = bow.getBoundingClientRect(), bx = br.left + br.width / 2, by = br.top + br.height / 2;
    sfx.sparkle(); fx.vibrate([15, 30, 15]);
    const cur = { y: rig._gsap ? rig._gsap.y : 0 };
    const tl = gsap.timeline();
    const bq = (s) => bow.querySelector(s);
    // 1) el moño se desata
    tl.add(() => { sfx.zip(); fx.burst(bx, by, { n: 34, speed: 280, spread: 6.3, life: 1.1 }); })
      .to(rig, { rotationY: -18, rotationX: -22, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(bq('.tail.tl'), { rotation: -55, x: -40, y: 50, duration: 0.9, ease: 'power2.in' }, 0)
      .to(bq('.tail.tr'), { rotation: 55, x: 40, y: 50, duration: 0.9, ease: 'power2.in' }, 0.05)
      .to(bq('.loop.ll'), { rotation: -35, scaleX: 0.1, x: 14, duration: 0.7, ease: 'power2.in' }, 0.2)
      .to(bq('.loop.lr'), { rotation: 35, scaleX: 0.1, x: -14, duration: 0.7, ease: 'power2.in' }, 0.2)
      .to(bq('.knot'), { scale: 1.6, opacity: 0, duration: 0.4 }, 0.85)
      .to(bow, { y: -30, opacity: 0, duration: 0.5, ease: 'power1.in' }, 1.0)
      .to(qa('.rb'), { scaleX: 0, scaleY: 0, duration: 0.7, stagger: 0.04, ease: 'power2.in', transformOrigin: '50% 50%' }, 0.7)
      // 2) la tapa sale volando y sale la luz
      .add(() => { sfx.whoosh(); fx.flash('rgba(255,243,196,.8)', 800); fx.vibrate(30); }, 1.7)
      .to(lid, { y: -(HH / 2 + LH / 2) - 330, rotationX: -50, rotationZ: -26, z: 260, opacity: 0, duration: 1.15, ease: 'power3.out' }, 1.7)
      .to(floor, { background: 'radial-gradient(circle,#fffbe0,#ffe08a 50%,#e3bc6a)', duration: 0.6 }, 1.7)
      .to(beam, { opacity: 1, scaleY: 1, duration: 0.9, ease: 'power2.out' }, 1.8)
      .to(rays, { opacity: 0.9, scale: 1.15, duration: 1 }, 1.8)
      .to(rig, { rotationX: -30, rotationY: -12, y: 20, duration: 1.4, ease: 'power2.inOut' }, 1.7);
    // 3) las paredes caen hacia afuera
    [0, 1, 3, 2].forEach((k, n) => tl.to(folds[k], { rotationX: -92, duration: 0.85, ease: 'back.out(1.35)' }, 2.1 + n * 0.16)
      .add(() => { sfx.thud(); fx.vibrate(18); const r = scene.getBoundingClientRect(); fx.burst(r.left + r.width / 2 + (k === 1 ? 70 : k === 3 ? -70 : 0), r.top + r.height * 0.62, { n: 12, colors: ['#fff3c4', '#e3bc6a', '#f7c6cc'], speed: 160, g: 80, life: 0.9, size: 12 }); }, 2.5 + n * 0.16));
    await wait(3000); if (skipped) return;
    // 4) los productos salen volando y giran alrededor
    sfx.sparkle(); sfx.fanfare();
    const keys = CONFIG.wheel.prizes.slice(0, 8).map((p) => p.key);
    const sr = scene.getBoundingClientRect(), ocx = sr.left + sr.width / 2, ocy = sr.top + sr.height * 0.55;
    const items = keys.map((k, i) => { const im = h('div', { class: 'orb-img' }, h('img', { src: A.src[k], alt: '' })); orbit.append(im); gsap.set(im, { x: ocx, y: ocy, xPercent: -50, yPercent: -50, scale: 0, opacity: 0 }); return { im, a: (i / keys.length) * 6.283, r: 0 }; });
    const O = { t: 0, rad: 0, lift: 0, conv: 0 };
    const orbitTick = (time, dt) => {
      const dts = Math.min(0.05, dt / 1000); O.t += dts;
      items.forEach((it, i) => {
        const a = it.a + O.t * (1.25 + O.rad * 0.002), rr = (1 - O.conv) * O.rad * (0.9 + 0.12 * Math.sin(i * 2));
        const x = ocx + Math.cos(a) * rr * 1.25, y = ocy - O.lift * (1 - O.conv) + Math.sin(a) * rr * 0.42 - Math.cos(a) * 6, depth = (Math.sin(a) + 1) / 2;
        gsap.set(it.im, { x, y, scale: (0.35 + depth * 0.55) * (1 - O.conv * 0.7), opacity: Math.min(1, O.rad / 60) * (1 - O.conv), zIndex: Math.round(depth * 10) });
        if (Math.random() < 0.25) fx.sparkle(x, y, 1);
      });
    };
    gsap.ticker.add(orbitTick);
    const t2 = gsap.timeline();
    t2.to(O, { rad: Math.min(innerWidth * 0.36, 150), lift: 150, duration: 1.6, ease: 'power2.out' })
      .to(O, { lift: 190, duration: 1.4, ease: 'sine.inOut' }, '>-0.2')
      .add(() => { sfx.whoosh(); }, '>')
      .to(O, { conv: 1, duration: 0.75, ease: 'power3.in' })
      .add(() => { gsap.ticker.remove(orbitTick); orbit.innerHTML = ''; fx.flash('rgba(255,243,196,.95)', 900); fx.confetti(ocx, ocy - 120, { n: 110 }); sfx.win(); }, '>')
      .to(scene, { y: 120, opacity: 0, duration: 0.9, ease: 'power2.in' }, '<')
      .to([beam, rays], { opacity: 0.4, duration: 0.8 }, '<');
    await wait(5100); if (skipped) return;
    // 5) se despliega el tocador con sus luces
    gsap.to(to, { opacity: 0, duration: 0.8 }); sfx.whoosh(); gsap.to(mirWrap, { opacity: 1, rotateX: 0, scale: 1, y: 0, duration: 1.3, ease: 'back.out(1.25)' });
    gsap.to(rays, { opacity: 0.55, duration: 1 }); await wait(1200); if (skipped) return;
    mir.lightUp(60); await wait(26 * 60 + 200); if (skipped) return;
    fx.flash('rgba(255,243,196,.5)', 600); sfx.sparkle();
    mirWrap.style.pointerEvents = 'auto';
    const lines = CONFIG.dedication, wrap = mir.txt; wrap.innerHTML = '<div class="ded"></div>'; const ded = wrap.firstChild;
    tapper(wrap, CONFIG.eggs.dedicationTaps, () => { sfx.love(); toast(CONFIG.eggs.dedicationText, 4200); fx.rain('heart', 26); });
    for (let i = 0; i < lines.length; i++) { const ln = h('div', { class: 'ded-l' + (i === 0 ? ' first' : '') }); ded.append(ln); await typewriter(ln, lines[i], 62); if (skipped) return; await wait(350); }
    gsap.to(enter, { opacity: 1, y: 0, duration: 0.8, delay: 0.3 }); enter.style.pointerEvents = 'auto';
  }

  // el moño es el botón; también vale tocar la caja
  bow.style.cursor = 'pointer';
  [bow, q('.cube')].forEach((el) => el.addEventListener('click', openGift));
  const done = new Promise((res) => { resolveEnter = res; });
  press(enter, () => { fx.flash('rgba(255,243,196,.9)', 800); sfx.fanfare(); fx.confetti(innerWidth / 2, innerHeight * 0.4, { n: 120 }); resolveEnter({ mirror: mir }); });
  press(skip, () => { skipped = true; clearInterval(starDust); clearInterval(sparkTimer); gsap.ticker.remove(idleTick); gsap.globalTimeline.clear(); resolveEnter({ mirror: mir, skipped: true }); });
  setTimeout(() => skip.classList.add('show'), 1200);
  return await done;
}
