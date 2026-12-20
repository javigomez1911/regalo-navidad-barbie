// Minijuego 4 — Rompecabezas deslizante (siempre con solución: se mezcla con movimientos legales)
import { CONFIG } from '../../config.js';
import { h, fmtTime } from '../ui.js';
import { A } from '../art.js';
import { randInt } from '../state.js';
import { sfx } from '../audio.js';
import { fx } from '../fx.js';

export default {
  id: 'puzzle', no: 4, title: 'Rompecabezas', product: 'blush',
  tagline: 'Reconstruye la foto antes de quedarte sin movimientos.',
  helpLabel: 'Congelar y ver foto',
  winText: 'Paciencia y buen ojo: imbatible.',
  get rules() {
    const c = CONFIG.games.puzzle;
    return [`Ordena la foto en <b>${c.size}×${c.size}</b>. Toca una ficha junto al hueco para deslizarla.`, `Máximo <b>${c.maxMoves} movimientos</b> y <b>${fmtTime(c.timeSeconds)}</b>.`, `La foto de referencia se ve solo <b>${c.previewSeconds} segundos</b>. ¡Memorízala!`, 'Cada ficha que se desliza cuenta un movimiento.'];
  },
  create(env) {
    const c = env.cfg, N = c.size, T = N * N;
    let grid = [], tiles = [], board, cell = 80, moves = 0, time = c.timeSeconds, state = 'wait', ref, frozen = false;
    const hud = env.hudEl;
    hud.innerHTML = `<div class="hud-cell"><span class="hud-l">Tiempo</span><b class="hud-v" data-t></b></div><div class="hud-bar"><i data-bar></i></div><div class="hud-cell"><span class="hud-l">Movimientos</span><b class="hud-v" data-m></b></div>`;
    const q = (s) => hud.querySelector(s);
    const paint = () => {
      q('[data-t]').textContent = fmtTime(time); q('[data-t]').classList.toggle('danger', time <= 15);
      q('[data-bar]').style.transform = `scaleX(${Math.max(0, time / c.timeSeconds)})`;
      const left = c.maxMoves - moves; q('[data-m]').textContent = `${left} / ${c.maxMoves}`; q('[data-m]').classList.toggle('danger', left <= 15);
    };
    const pos = (i) => ({ x: (i % N) * cell, y: Math.floor(i / N) * cell });
    const placeTiles = () => { grid.forEach((t, i) => { if (t === T - 1) return; const p = pos(i); tiles[t].style.transform = `translate(${p.x}px,${p.y}px)`; }); };
    const layout = () => {
      const { w, h: H } = env.size; const bs = Math.floor(Math.min(w - 12, H - 12)); cell = bs / N;
      board.style.width = board.style.height = bs + 'px'; board.style.setProperty('--cell', cell + 'px');
      tiles.forEach((t) => { if (t) { t.style.width = t.style.height = cell + 'px'; } }); placeTiles();
    };
    const blank = () => grid.indexOf(T - 1);
    const solved = () => grid.every((t, i) => t === i);

    function scramble() {
      grid = Array.from({ length: T }, (_, i) => i); let b = T - 1, prev = -1;
      for (let k = 0; k < c.scrambleMoves || solved(); k++) {
        const r = Math.floor(b / N), col = b % N, opts = [];
        if (r > 0) opts.push(b - N); if (r < N - 1) opts.push(b + N); if (col > 0) opts.push(b - 1); if (col < N - 1) opts.push(b + 1);
        const cand = opts.filter((o) => o !== prev); const pick = cand[randInt(cand.length)];
        [grid[b], grid[pick]] = [grid[pick], grid[b]]; prev = b; b = pick;
      }
    }

    function tapTile(i) {
      if (state !== 'play' || env.paused || frozen) return;
      const b = blank(); if (i === b) return; const r = Math.floor(i / N), col = i % N, br = Math.floor(b / N), bc = b % N;
      if (r !== br && col !== bc) { sfx.wrong(); const t = tiles[grid[i]]; t.classList.remove('nope'); void t.offsetWidth; t.classList.add('nope'); fx.vibrate(15); return; }
      const step = r === br ? (bc > col ? -1 : 1) : (br > r ? -N : N);
      const dist = r === br ? Math.abs(bc - col) : Math.abs(br - r);
      // desliza en cadena hacia el hueco
      let cur = b; while (cur !== i) { const from = cur + step; grid[cur] = grid[from]; cur = from; } grid[i] = T - 1;
      moves += dist; placeTiles(); sfx.flip(); fx.vibrate(6); paint();
      if (solved()) { finish(); return; }
      if (moves >= c.maxMoves) { state = 'end'; env.timeout(350, () => { state = 'play'; env.lose('Te quedaste sin movimientos.'); }); }
    }
    function finish() {
      state = 'done'; board.classList.add('solved'); { const lt = tiles[T - 1], p = pos(T - 1); lt.style.transform = `translate(${p.x}px,${p.y}px)`; lt.classList.add('show'); }
      const r = board.getBoundingClientRect(); sfx.sparkle(); fx.confetti(r.left + r.width / 2, r.top + r.height / 2, { n: 70 });
      env.timeout(700, () => { state = 'play'; env.win(`Lo resolviste con ${moves} movimientos.`); });
    }
    const showRef = (secs, label, onEnd) => {
      ref.innerHTML = ''; ref.append(h('img', { src: A.puzzle.src, alt: 'Referencia' }), h('div', { class: 'ref-label' }, label), h('div', { class: 'ref-ring' }, h('i', { style: { animationDuration: secs + 's' } })));
      ref.classList.add('show'); let done = false; const end = () => { if (done) return; done = true; ref.classList.remove('show'); onEnd(); };
      env.timeout(secs * 1000, end); ref.onclick = () => { if (label.includes('Tiempo congelado')) end(); };
    };

    return {
      mount(stage) {
        const wrap = h('div', { class: 'puz-wrap' }); board = h('div', { class: 'puz-board' }); ref = h('div', { class: 'puz-ref' }); wrap.append(board, ref); stage.append(wrap);
        for (let t = 0; t < T; t++) {
          const el = h('div', { class: 'ptile' + (t === T - 1 ? ' lasttile' : '') }, h('i', { class: 'pgloss' }), c.showNumbers ? h('span', { class: 'pnum' }, t + 1) : null);
          el.style.backgroundImage = `url("${A.puzzle.src}")`; el.style.backgroundSize = `${N * 100}% ${N * 100}%`;
          el.style.backgroundPosition = `${(t % N) / (N - 1) * 100}% ${Math.floor(t / N) / (N - 1) * 100}%`;
          el.addEventListener('pointerdown', () => tapTile(grid.indexOf(t)));
          tiles.push(el); board.append(el);
        }
        grid = Array.from({ length: T }, (_, i) => i); layout(); paint();
      },
      resize: layout,
      begin() {
        state = 'preview'; showRef(c.previewSeconds, 'Memoriza la foto', () => {
          sfx.shuffle(); scramble(); placeTiles(); board.classList.add('mixing'); setTimeout(() => board.classList.remove('mixing'), 800);
          env.timeout(800, () => { state = 'play'; });
        });
      },
      update(dt) { if (state !== 'play' || frozen) return; time -= dt; if (time <= 0) { time = 0; paint(); state = 'end'; env.timeout(10, () => { state = 'play'; env.lose('Se acabó el tiempo.'); }); return; } paint(); },
      useHelp() {
        if (state !== 'play' || frozen) return false; frozen = true;
        showRef(c.helpFreezeSeconds, `Tiempo congelado · toca para seguir`, () => { frozen = false; });
        return true;
      },
      stop() {}, destroy() {},
    };
  },
};
