// "Resultado de la noche"
import { CONFIG } from '../config.js';
import { store, IDS } from './state.js';
import { sfx, audio } from './audio.js';
import { fx } from './fx.js';
import { productImg } from './art.js';
import { h, press, modal, wait, typewriter } from './ui.js';
import { shareCapture } from './bag.js';

export function createFinal(el, nav) {
  el.classList.add('final-screen');
  const wins = store.wins(), spins = store.data.spinsUsed, prizes = store.prizes(), perfect = wins === IDS.length;
  const countUp = (node, to, ms = 1100) => { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms); node.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; setTimeout(() => requestAnimationFrame(f), 600); };
  const stat = (label, val, total) => { const n = h('b', {}, '0'); const w = h('div', { class: 'stat' }, h('div', { class: 'stat-v' }, n, total ? h('small', {}, '/' + total) : null), h('span', {}, label)); countUp(n, val); return w; };

  const title = h('div', { class: 'fin-title' }, h('small', {}, 'Navidad ' + new Date().getFullYear()), h('h1', {}, 'Resultado de la noche'));
  const stats = h('div', { class: 'fin-stats' }, stat('Juegos ganados', wins, IDS.length), stat('Giros usados', spins), stat('Regalos', prizes.length));
  const msg = h('p', { class: 'fin-msg' });
  const list = h('div', { class: 'fin-prizes' });
  prizes.forEach((p, i) => list.append(h('div', { class: 'fin-prize', style: { '--i': i } }, h('div', { class: 'fp-img' }, productImg(p.key)), h('b', {}, p.name))));
  const actions = h('div', { class: 'fin-actions' });
  const letter = h('button', { class: 'btn big' }, '💌 Abrir la carta de ' + CONFIG.from);
  const shot = h('button', { class: 'btn ghost' }, '📸 Captura para ' + CONFIG.from);
  const back = h('button', { class: 'btn link' }, 'Volver al inicio');
  actions.append(letter, shot, back);
  el.append(title, stats, msg, list, actions);

  let text;
  if (perfect) text = `¡${IDS.length} de ${IDS.length}, ${CONFIG.name}! Eres una leyenda del maquillaje.`;
  else if (wins === 0) text = `Esta noche no hubo giros, ${CONFIG.name}, pero mira todo lo que brillaste. Lo importante es que lo intentaste con todo tu corazón.`;
  else if (!prizes.length) text = `Ganaste ${wins} ${wins === 1 ? 'juego' : 'juegos'}, ${CONFIG.name}. La ruleta no te dio premio esta vez, pero el mejor regalo ya lo tienes.`;
  else text = `${prizes.length} ${prizes.length === 1 ? 'regalo' : 'regalos'} y ${wins} ${wins === 1 ? 'juego ganado' : 'juegos ganados'}. ¡Qué noche, ${CONFIG.name}!`;
  msg.textContent = text;

  press(back, () => nav.hub()); press(shot, async () => { shot.disabled = true; try { await shareCapture(); } finally { shot.disabled = false; } });
  press(letter, openLetter);

  async function openLetter() {
    sfx.love(); const body = h('div', { class: 'letter-body' }); const p = h('div', { class: 'letter-text' });
    if (CONFIG.letterPhoto) body.append(h('img', { class: 'letter-photo', src: CONFIG.letterPhoto, alt: '' }));
    body.append(p);
    const m = modal({ cls: 'letter-card', body, actions: [{ label: 'Con todo mi amor ♥', primary: true, onClick: () => { fx.rain('heart', 40); sfx.love(); } }] });
    const t = CONFIG.finalLetter; let i = 0; p.textContent = '';
    const tick = () => { if (!document.body.contains(body)) return; i += 2; p.textContent = t.slice(0, i); if (i < t.length) setTimeout(tick, 22); else fx.rain('heart', 24); };
    tick();
  }

  // entrada espectacular
  audio.duck(0.6, 6); sfx.fanfare();
  setTimeout(() => { fx.confetti(innerWidth / 2, innerHeight * 0.3, { n: perfect ? 220 : 90 }); if (perfect) { setTimeout(() => fx.confetti(innerWidth * 0.2, innerHeight * 0.5, { n: 90, dir: -1.2, spread: 1 }), 300); setTimeout(() => fx.confetti(innerWidth * 0.8, innerHeight * 0.5, { n: 90, dir: -1.9, spread: 1 }), 500); setTimeout(() => fx.rain('heart', 40), 900); } }, 500);
  [title, stats, msg, ...list.children, actions].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(28px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 200 + i * 130, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  return { destroy() {} };
}
