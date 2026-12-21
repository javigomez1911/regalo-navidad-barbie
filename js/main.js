import { CONFIG } from '../config.js';
import { store } from './state.js';
import { audio, sfx } from './audio.js';
import { initFx, fx, enableGyro, onShake } from './fx.js';
import { preload } from './art.js';
import { $, h, wait, toast, press } from './ui.js';

// ---- sin zoom accidental (pellizco, doble toque, ctrl+rueda, atajos de teclado) ----
['gesturestart', 'gesturechange', 'gestureend'].forEach((e) => document.addEventListener(e, (ev) => ev.preventDefault(), { passive: false }));
document.addEventListener('touchmove', (ev) => { if (ev.touches.length > 1 || (ev.scale && ev.scale !== 1)) ev.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', (ev) => ev.preventDefault(), { passive: false });
window.addEventListener('wheel', (ev) => { if (ev.ctrlKey) ev.preventDefault(); }, { passive: false });
window.addEventListener('keydown', (ev) => { if ((ev.ctrlKey || ev.metaKey) && ['+', '-', '=', '_', '0'].includes(ev.key)) ev.preventDefault(); });

import { playIntro } from './intro.js';
import { createHub, GAMES } from './hub.js';
import { createGameScreen } from './shell.js';
import { createWheelScreen } from './wheel.js';
import { createBag } from './bag.js';
import { createFinal } from './final.js';

const params = new URLSearchParams(location.search);
export const DEV = params.get('dev') === '1';

store.load();
initFx();
const ui = $('#ui');
let current = null;

function go(builder, { outMs = 320, dim = false } = {}) {
  const el = h('section', { class: 'screen' }); ui.append(el);
  const old = current; current = { el, api: null };
  fx.dim(dim);
  current.api = builder(el);
  el.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  if (old) {
    old.el.style.pointerEvents = 'none';
    old.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: outMs, fill: 'forwards' }).finished.then(() => { old.api && old.api.destroy && old.api.destroy(); old.el.remove(); });
  }
  return current;
}

export const nav = {
  hub(opts = {}) { go((el) => createHub(el, nav, opts)); },
  game(id) { go((el) => createGameScreen(el, GAMES[id], nav), { dim: true }); },
  wheel() { go((el) => createWheelScreen(el, nav), { dim: true }); },
  bag() { go((el) => createBag(el, nav)); },
  final() { go((el) => createFinal(el, nav)); },
  async intro() {
    const c = go((el) => { el.classList.add('intro-host'); return {}; }, { outMs: 400 });
    const res = await playIntro(c.el);
    store.flag('introSeen', true);
    go((el) => createHub(el, nav, { mirror: res.mirror }), { outMs: 1000 });
  },
};

// ---------- pantalla de inicio / precarga ----------
const start = $('#start'), startBtn = $('#start-btn'), bar = $('#start-bar');
$('#start-title').textContent = CONFIG.title;
(async () => {
  await Promise.all([preload((p) => { bar.style.transform = `scaleX(${p})`; }), document.fonts ? Promise.all(['700 20px "Bodoni Moda"','italic 700 20px "Bodoni Moda"','400 20px "Bodoni Moda"','italic 500 20px "Bodoni Moda"','400 20px Outfit','500 20px Outfit'].map((f) => document.fonts.load(f).catch(() => {}))) : null]);
  startBtn.disabled = false; startBtn.textContent = 'Toca para comenzar'; start.classList.add('ready');
})();
press(startBtn, async () => {
  audio.init(); enableGyro(); sfx.sparkle();
  start.classList.add('leave'); setTimeout(() => start.remove(), 900);
  const pend = store.pendingReveal();
  if (pend) nav.wheel();
  else if (!store.flag('introSeen') || params.get('intro') === '1') nav.intro();
  else nav.hub({ instant: false });
}, { silent: true });

// ---------- global: silenciar, easter eggs ----------
const muteBtn = $('#mute');
const paintMute = () => { muteBtn.classList.toggle('off', audio.muted); muteBtn.setAttribute('aria-pressed', audio.muted); };
audio.onMute(paintMute); paintMute();
muteBtn.addEventListener('click', () => { audio.init(); audio.toggle(); if (!audio.muted) sfx.click(); });

let typed = '';
window.addEventListener('keydown', (e) => {
  if (e.key.length !== 1) return; typed = (typed + e.key.toLowerCase()).slice(-8);
  if (typed.replace(/\s/g, '').endsWith(CONFIG.eggs.typedWord)) { typed = ''; sfx.love(); toast(CONFIG.eggs.typedText, 3500); fx.rain('heart', 30); }
});
onShake(() => { sfx.sparkle(); toast(CONFIG.eggs.shakeText, 3000); fx.rain('flake', 40, ['#ffffff', '#f3d27a', '#fff3c4']); });

document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
let lastTouch = 0; document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastTouch < 300) e.preventDefault(); lastTouch = n; }, { passive: false });

if (DEV) import('./dev.js').then((m) => m.initDev(nav));
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !DEV) navigator.serviceWorker.register('sw.js').catch(() => {});
