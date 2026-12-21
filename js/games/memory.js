// Minijuego 1 — Memoria glam
import { CONFIG } from '../../config.js';
import { h, fmtTime } from '../ui.js';
import { productImg, productName } from '../art.js';
import { shuffle } from '../state.js';
import { sfx } from '../audio.js';
import { fx } from '../fx.js';

const POWDER = ['#e99aa8', '#f3d27a', '#d8607a', '#f5dcd0', '#c9a0a0'];

export default {
  id: 'memory', no: 1, title: 'Memoria glam', product: 'palette',
  tagline: 'Encuentra los pares antes de que se acabe el tiempo.',
  helpLabel: 'Revelar todo',
  winText: 'Tu memoria es de otro nivel.',
  get rules() {
    const c = CONFIG.games.memory;
    return [`Encuentra <b>${c.pairs} pares</b> en <b>${c.timeSeconds} s</b>.`, (c.maxErrors ? `Máximo <b>${c.maxErrors} errores</b>.` : 'Puedes equivocarte las veces que quieras.'), `Cada <b>${c.shuffleEveryPairs} pares</b> las cartas restantes se <b>barajan</b>.`, `Cuidado con el <b>frasco roto</b>: te quita ${c.trapPenaltySeconds} s.`];
  },
  create(env) {
    const c = env.cfg;
    let cards = [], slots = [], first = null, busy = true, state = 'wait', time = c.timeSeconds, errors = 0, pairs = 0, root, board, lay = { cw: 60, ch: 80, gx: 8, gy: 8, ox: 0, oy: 0 };
    const hud = env.hudEl;
    hud.innerHTML = `<div class="hud-cell"><span class="hud-l">Tiempo</span><b class="hud-v" data-t></b></div>
      <div class="hud-bar"><i data-bar></i></div>
      <div class="hud-cell"><span class="hud-l">Errores</span><b class="hud-v" data-e></b></div>
      <div class="hud-cell"><span class="hud-l">Pares</span><b class="hud-v" data-p></b></div>`;
    const q = (s) => hud.querySelector(s);
    const paintHud = () => {
      q('[data-t]').textContent = fmtTime(time); q('[data-t]').classList.toggle('danger', time <= 10);
      q('[data-bar]').style.transform = `scaleX(${Math.max(0, time / c.timeSeconds)})`;
      q('[data-e]').textContent = c.maxErrors ? `${errors}/${c.maxErrors}` : `${errors}`; q('[data-p]').textContent = `${pairs}/${c.pairs}`;
    };
    const COLS = 5, ROWS = 5;
    const slotPos = (s) => ({ x: lay.ox + (s % COLS) * (lay.cw + lay.gx), y: lay.oy + Math.floor(s / COLS) * (lay.ch + lay.gy) });
    const place = (cd) => { const p = slotPos(cd.slot); cd.el.style.transform = `translate(${p.x}px,${p.y}px)`; };
    const layout = () => {
      const { w, h: H } = env.size; const pad = 4;
      lay.gx = lay.gy = Math.max(5, Math.min(10, w * 0.02));
      lay.cw = (w - pad * 2 - lay.gx * (COLS - 1)) / COLS;
      lay.ch = Math.min((H - pad * 2 - lay.gy * (ROWS - 1)) / ROWS, lay.cw * 1.38);
      lay.ox = pad; lay.oy = Math.max(pad, (H - (lay.ch * ROWS + lay.gy * (ROWS - 1))) / 2);
      board.style.setProperty('--cw', lay.cw + 'px'); board.style.setProperty('--ch', lay.ch + 'px');
      cards.forEach(place);
    };
    const setUp = (cd, up) => { cd.up = up; cd.el.classList.toggle('up', up); };

    function mount(stage) {
      root = stage; board = h('div', { class: 'mboard' }); stage.append(board);
      const keys = shuffle(Object.keys(CONFIG.products)).slice(0, c.pairs);
      const deck = shuffle([...keys, ...keys, 'broken']);
      deck.forEach((key, i) => {
        const trap = key === 'broken';
        const el = h('div', { class: 'mcard' + (trap ? ' trap' : '') },
          h('div', { class: 'mc-in' },
            h('div', { class: 'mc-face back' }, h('div', { class: 'mc-mono' }, 'B')),
            h('div', { class: 'mc-face front' }, productImg(key), h('span', { class: 'mc-name' }, trap ? '¡Roto!' : productName(key)))));
        const cd = { key, trap, el, slot: i, up: false, matched: false };
        el.addEventListener('pointerdown', () => flip(cd));
        cards.push(cd); board.append(el);
      });
      layout(); paintHud();
    }

    function flip(cd) {
      if (state !== 'play' || busy || env.paused || cd.up || cd.matched) return;
      setUp(cd, true); sfx.flip(); fx.vibrate(8);
      if (cd.trap) {
        busy = true; time = Math.max(0, time - c.trapPenaltySeconds); sfx.crash(); fx.vibrate([40, 30, 80]); env.shake(8, 380);
        const r = cd.el.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 18, colors: ['#9fc2b8', '#cfe6df', '#fff', '#7a1230'], shape: 'rect', speed: 300, g: 700, life: 1 });
        const pen = h('div', { class: 'float-txt bad' }, `−${c.trapPenaltySeconds} s`); cd.el.append(pen); setTimeout(() => pen.remove(), 1100);
        cd.el.classList.add('hit'); paintHud();
        env.timeout(950, () => { setUp(cd, false); cd.el.classList.remove('hit'); busy = false; });
        return;
      }
      if (!first) { first = cd; return; }
      const a = first, b = cd; first = null; busy = true;
      if (a.key === b.key) {
        env.timeout(380, () => {
          [a, b].forEach((x) => { x.matched = true; x.el.classList.add('matched'); const r = x.el.getBoundingClientRect(); fx.powder(r.left + r.width / 2, r.top + r.height / 2, POWDER[(Math.random() * POWDER.length) | 0], 10); });
          sfx.match(pairs); fx.vibrate(18); pairs++; paintHud();
          if (pairs >= c.pairs) { env.win(`Terminaste con ${fmtTime(time)} de sobra.`); return; }
          if (pairs % c.shuffleEveryPairs === 0) env.timeout(450, reshuffle); else busy = false;
        });
      } else {
        errors++; paintHud(); sfx.wrong(); fx.vibrate(40); env.shake(4, 220); a.el.classList.add('bad'); b.el.classList.add('bad');
        if (c.maxErrors && errors >= c.maxErrors) { env.timeout(500, () => env.lose('Demasiados errores seguidos.')); return; }
        env.timeout(c.mismatchShowMs, () => { setUp(a, false); setUp(b, false); a.el.classList.remove('bad'); b.el.classList.remove('bad'); busy = false; });
      }
    }

    function reshuffle() {
      busy = true; sfx.shuffle();
      const live = cards.filter((x) => !x.matched);
      const sl = shuffle(live.map((x) => x.slot));
      live.forEach((x, i) => { x.slot = sl[i]; x.el.classList.add('shuf'); place(x); });
      const m = h('div', { class: 'float-msg' }, '¡Barajadas!'); root.append(m); setTimeout(() => m.remove(), 1200);
      env.timeout(800, () => { live.forEach((x) => x.el.classList.remove('shuf')); busy = false; });
    }

    function reveal(secs, freeze) {
      busy = true; const live = cards.filter((x) => !x.matched && !x.up);
      live.forEach((x) => setUp(x, true)); sfx.sparkle();
      state = freeze ? 'frozen' : state;
      env.timeout(secs * 1000, () => { live.forEach((x) => setUp(x, false)); busy = false; state = 'play'; });
    }

    return {
      mount, resize: layout,
      begin() { state = 'preview'; busy = true; cards.forEach((x) => setUp(x, true)); sfx.sparkle(); env.timeout(c.previewSeconds * 1000, () => { cards.forEach((x) => setUp(x, false)); state = 'play'; busy = false; }); },
      update(dt) { if (state !== 'play') return; time -= dt; if (time <= 0) { time = 0; paintHud(); env.lose('Se acabó el tiempo.'); return; } paintHud(); },
      useHelp() { if (state !== 'play' || busy) return false; reveal(c.helpRevealSeconds, true); return true; },
      stop() { state = 'end'; },
      destroy() {},
    };
  },
};
