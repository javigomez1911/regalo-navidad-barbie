// "Mi tocador": lo ganado + captura para compartir con Ricardo.
import { CONFIG } from '../config.js';
import { store } from './state.js';
import { sfx } from './audio.js';
import { fx } from './fx.js';
import { A, productImg, drawProduct } from './art.js';
import { h, press, toast } from './ui.js';

export function createBag(el, nav) {
  el.classList.add('bag-screen');
  const prizes = store.prizes();
  const head = h('header', { class: 'g-head' });
  const back = h('button', { class: 'icon-btn', 'aria-label': 'Volver' }, '‹');
  head.append(back, h('div', { class: 'g-title' }, h('small', {}, `Regalos de ${CONFIG.from}`), h('b', {}, 'Mi tocador')), h('div', { class: 'spins-pill' }, `<b>${prizes.length}</b>`.replace(/<\/?b>/g, '') + ' ✦'));
  const list = h('div', { class: 'bag-list' });
  if (!prizes.length) list.append(h('div', { class: 'bag-empty' }, h('div', { class: 'be-ico' }, '👜'), h('p', {}, 'Tu tocador está esperando su primer regalo.'), h('small', {}, 'Gana un minijuego y gira la ruleta.')));
  prizes.forEach((p, i) => {
    const c = h('div', { class: 'bag-item', style: { '--i': i } }, h('div', { class: 'bi-img' }, productImg(p.key)), h('div', { class: 'bi-t' }, p.name), h('small', {}, 'Regalo de Navidad ✦'));
    list.append(c);
  });
  const foot = h('div', { class: 'bag-foot' });
  const shot = h('button', { class: 'btn big' }, '📸 Tomar captura para ' + CONFIG.from);
  const sub = h('p', { class: 'bag-note' }, 'Se crea una imagen con tus premios para que se la mandes por mensaje.');
  const hubB = h('button', { class: 'btn link' }, store.allResolved() ? 'Resultado de la noche' : 'Volver al inicio');
  foot.append(shot, sub, hubB);
  el.append(head, list, foot);
  press(back, () => nav.hub()); press(hubB, () => (store.allResolved() ? nav.final() : nav.hub()));
  press(shot, async () => { shot.disabled = true; try { await shareCapture(); } finally { shot.disabled = false; } });
  if (prizes.length) setTimeout(() => { const r = list.getBoundingClientRect(); fx.sparkle(r.left + r.width / 2, r.top + 40, 6); }, 400);
  return { destroy() {} };
}

// Imagen vertical con los premios
export async function makeCaptureBlob() {
  const prizes = store.prizes(); const W = 1080, rows = Math.max(1, Math.ceil(prizes.length / 2)), Hh = Math.max(1500, 520 + rows * 520 + 260);
  const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, W, Hh); bg.addColorStop(0, '#fdf0ea'); bg.addColorStop(1, '#efc2c4'); x.fillStyle = bg; x.fillRect(0, 0, W, Hh);
  x.fillStyle = 'rgba(227,188,106,.18)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(Math.random() * W, Math.random() * Hh, 2 + Math.random() * 5, 0, 7); x.fill(); }
  const gold = x.createLinearGradient(0, 0, W, 0); gold.addColorStop(0, '#b8862f'); gold.addColorStop(0.5, '#f3dc98'); gold.addColorStop(1, '#b8862f');
  x.textAlign = 'center'; x.fillStyle = '#a8782a'; x.font = '500 38px Jost, sans-serif'; x.fillText('NAVIDAD ' + new Date().getFullYear(), W / 2, 110);
  x.fillStyle = '#4a1b2a'; x.font = 'italic 700 92px "Playfair Display", serif'; x.fillText('El Tocador de', W / 2, 230); x.fillStyle = '#a3122f'; x.font = 'italic 700 150px "Playfair Display", serif'; x.fillText(CONFIG.name, W / 2, 380);
  x.strokeStyle = gold; x.lineWidth = 4; x.beginPath(); x.moveTo(W * 0.3, 430); x.lineTo(W * 0.7, 430); x.stroke();
  x.fillStyle = '#7a3a4c'; x.font = '500 40px Jost, sans-serif'; x.fillText(prizes.length ? 'Mis regalos de la noche' : 'Esta noche brillé igual ✦', W / 2, 500);
  prizes.forEach((p, i) => {
    const col = i % 2, row = Math.floor(i / 2), cx = col ? W * 0.74 : W * 0.26, cy = 700 + row * 520;
    x.save(); x.shadowColor = 'rgba(74,27,42,.2)'; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.roundRect(cx - 230, cy - 230, 460, 470, 48); x.fill(); x.restore();
    x.strokeStyle = gold; x.lineWidth = 3; x.beginPath(); x.roundRect(cx - 230, cy - 230, 460, 470, 48); x.stroke();
    drawProduct(x, p.key, cx, cy - 20, 330);
    x.fillStyle = '#4a1b2a'; x.font = '700 44px "Playfair Display", serif'; x.fillText(p.name, cx, cy + 205);
  });
  x.fillStyle = '#7a3a4c'; x.font = 'italic 500 40px "Cormorant Garamond", serif'; x.fillText(`Para ${CONFIG.from}: ¡mira lo que gané!  ♥`, W / 2, Hh - 100);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}

export async function shareCapture() {
  const blob = await makeCaptureBlob(); const file = new File([blob], 'mi-tocador-barbie.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Mi tocador', text: `¡Mira lo que gané en el tocador, ${CONFIG.from}! 💋` }); sfx.sparkle(); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mi-tocador-barbie.png'; document.body.append(a); a.click(); a.remove();
  toast('Captura guardada. Mándasela a ' + CONFIG.from + ' 💌', 3500);
}
