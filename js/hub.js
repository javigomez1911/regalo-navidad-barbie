// El tocador: menú principal con el espejo, los minijuegos y la ruleta.
import { CONFIG } from '../config.js';
import { store, IDS } from './state.js';
import { sfx } from './audio.js';
import { fx } from './fx.js';
import { productImg } from './art.js';
import { h, press, coins, toast, tapper, wait, animateTo } from './ui.js';
import { makeMirror } from './intro.js';
import memory from './games/memory.js';
import rain from './games/rain.js';
import simon from './games/simon.js';
import puzzle from './games/puzzle.js';
import brand from './games/brand.js';
import lips from './games/lips.js';

export const GAMES = { memory, rain, simon, puzzle, brand, lips };
const ICONS = { memory: 'palette', rain: 'brushes', simon: 'lipstick', puzzle: 'blush', brand: 'gem', lips: 'lips' };
const G = CONFIG.games;
const BLURB = { memory: `${G.memory.pairs} pares · ${G.memory.timeSeconds} s`, rain: 'Atrapa lo de la lista', simon: `${G.simon.goal} tonos seguidos`, puzzle: 'Foto 4×4', brand: 'Marcas de lujo', lips: 'Pulso de artista' };

export function createHub(el, nav, { mirror, instant } = {}) {
  el.classList.add('hub');
  const bow = h('button', { class: 'hub-bow', 'aria-label': 'Un moño' }, '🎀');
  const slot = h('div', { class: 'mirror-slot' });
  const intro = h('p', { class: 'hub-sub' }, 'Cada juego que ganes es un giro en la ruleta. Pierde las 3 fichas y se cierra.');
  const grid = h('div', { class: 'games-grid' });
  const actions = h('div', { class: 'hub-actions' });
  const foot = h('div', { class: 'hub-foot' });
  el.append(bow, slot, intro, grid, actions, foot);

  // Espejo (reutiliza el de la intro, con FLIP)
  const m = mirror || makeMirror();
  const html = `<div class="mt-small">El Tocador de</div><div class="mt-name">${CONFIG.name}</div><div class="mt-year">${CONFIG.tagline}</div>`;
  const first = mirror ? m.el.getBoundingClientRect() : null;
  slot.append(m.el); m.el.classList.remove('in-intro');
  if (first) {
    m.txt.style.opacity = 0;
    const last = m.el.getBoundingClientRect();
    const dx = first.left + first.width / 2 - (last.left + last.width / 2), dy = first.top + first.height / 2 - (last.top + last.height / 2), sc = first.width / last.width;
    m.el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc})` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
    setTimeout(() => { m.setText(html); m.txt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }); m.txt.style.opacity = 1; }, 500);
  } else { m.setText(html); m.allOn(); }
  tapper(m.el, CONFIG.eggs.mirrorTaps, () => { sfx.love(); toast(CONFIG.eggs.mirrorText, 4200); fx.rain('lips', 22); fx.vibrate([20, 30, 20]); });
  press(bow, () => { sfx.love(); toast(CONFIG.eggs.bowText, 3200); bow.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg) scale(1.4)' }, { transform: 'rotate(720deg)' }], { duration: 900, easing: 'ease-in-out' }); const r = bow.getBoundingClientRect(); fx.burst(r.left + 14, r.top + 14, { n: 26, colors: ['#e99aa8', '#d8607a', '#fff3c4'], shape: 'heart', speed: 260, g: 160 }); }, { silent: true });

  // Tarjetas de juego
  const d = store.data;
  if (d.tampered) intro.textContent = 'Se detectaron cambios manuales en el progreso: el tocador quedó bloqueado. (Ricardo puede reiniciarlo.)';
  IDS.forEach((id, i) => {
    const def = GAMES[id], g = store.game(id), st = g.status;
    const card = h('button', { class: `gcard ${st}`, style: { '--i': i } },
      h('span', { class: 'gc-no' }, '0' + def.no),
      h('div', { class: 'gc-img' }, productImg(ICONS[id])),
      h('b', { class: 'gc-t' }, def.title), h('small', { class: 'gc-s' }, BLURB[id]),
      h('div', { class: 'gc-foot', html: st === 'won' ? '<span class="tag won">✓ Ganado · +1 giro</span>' : st === 'locked' ? '<span class="tag lock">🔒 Cerrado</span>' : coins(g.left, CONFIG.attemptsPerGame) + '<span class="tag play">Jugar</span>' }));
    // easter egg: mantener presionada una ficha
    let lp = 0; const coinsEl = card.querySelector('.coins');
    if (coinsEl) { coinsEl.addEventListener('pointerdown', () => { lp = setTimeout(() => { sfx.love(); toast(CONFIG.eggs.tokenLongPress, 3500); fx.rain('lips', 8); lp = -1; }, 900); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => coinsEl.addEventListener(e, () => clearTimeout(lp))); }
    card.addEventListener('click', () => {
      if (lp === -1) { lp = 0; return; }
      if (st === 'won') { sfx.soft(); toast('Este juego ya lo ganaste ✦ Tu giro te espera en la ruleta.'); return; }
      if (st === 'locked') { sfx.wrong(); toast('Este juego se cerró 🔒 Ya no quedan fichas.'); return; }
      sfx.click(); nav.game(id);
    });
    grid.append(card);
  });

  // Acciones
  const n = store.spinsAvailable(), done = store.allResolved();
  const wheelBtn = h('button', { class: 'btn big wheel-cta' + (n > 0 ? ' pulse' : ''), html: n > 0 ? `Girar la ruleta <i class="badge">${n}</i>` : 'Ruleta de premios' });
  press(wheelBtn, () => nav.wheel());
  const bagBtn = h('button', { class: 'btn ghost', html: `Mi tocador${store.prizes().length ? ` <i class="badge">${store.prizes().length}</i>` : ''}` }); press(bagBtn, () => nav.bag());
  actions.append(wheelBtn, bagBtn);
  if (done) { const fin = h('button', { class: 'btn finish-cta' }, '✦ Resultado de la noche ✦'); press(fin, () => nav.final()); actions.prepend(fin); }
  else if (store.wins() + IDS.filter((id) => store.game(id).status === 'locked').length === IDS.length && n === 0) { /* ya resuelto pero con giros */ }

  const replay = h('button', { class: 'btn link tiny' }, 'Ver la intro otra vez'); press(replay, () => nav.intro());
  foot.append(replay);

  // entrada escalonada
  if (!instant) {
    [...grid.children, actions, intro].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(26px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 500 + i * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  }
  return { destroy() {} };
}
