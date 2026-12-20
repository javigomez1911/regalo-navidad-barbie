// Minijuego 3 — Simón de tonos
import { CONFIG } from '../../config.js';
import { h, lerp, clamp } from '../ui.js';
import { rand } from '../state.js';
import { sfx } from '../audio.js';
import { fx } from '../fx.js';

const padSvg = (color) => `<svg viewBox="0 0 80 160" class="lip-svg"><defs>
  <linearGradient id="g${color.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
  <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#9c6f22"/><stop offset=".3" stop-color="#fbefc4"/><stop offset=".6" stop-color="#e3bc6a"/><stop offset="1" stop-color="#8a5f1f"/></linearGradient></defs>
  <g class="bullet"><path d="M24 78V40q0-12 12-18l22 15q4 6 4 14v27z" fill="${color}"/><path d="M24 78V40q0-12 12-18l22 15q4 6 4 14v27z" fill="url(#g${color.slice(1)})"/></g>
  <rect x="20" y="76" width="40" height="22" rx="3" fill="url(#gold)"/>
  <rect x="18" y="96" width="44" height="58" rx="6" fill="#241216"/><rect x="18" y="96" width="44" height="6" fill="url(#gold)"/><rect x="24" y="106" width="5" height="42" rx="2.5" fill="#fff" opacity=".18"/></svg>`;

export default {
  id: 'simon', no: 3, title: 'Simón de tonos', product: 'lipstick',
  tagline: 'Escucha, mira y repite la secuencia.',
  helpLabel: 'Repetir despacio',
  winText: 'Oído y ojo de maquillista.',
  get rules() {
    const c = CONFIG.games.simon;
    return [`Repite <b>${c.goal} pasos seguidos</b> sin equivocarte.`, 'Cada labial tiene su <b>color y su nota</b>.', 'La secuencia se acelera.', `Desde el paso <b>${c.similarFromStep}</b> aparecen <b>tonos casi idénticos</b>.`];
  },
  create(env) {
    const c = env.cfg, tones = CONFIG.simonTones;
    let seq = [], round = 0, idx = 0, phase = 'wait', pads = [], idle = 0, unlocked = false, board, dots, status;
    const hud = env.hudEl;
    hud.innerHTML = `<div class="hud-cell"><span class="hud-l">Paso</span><b class="hud-v" data-r>0/${c.goal}</b></div><div class="simon-dots" data-dots></div><div class="hud-cell"><span class="hud-l">Estado</span><b class="hud-v" data-s>—</b></div><div class="hud-bar thin"><i data-idle></i></div>`;
    const q = (s) => hud.querySelector(s);
    const setStatus = (t) => { q('[data-s]').textContent = t; };
    const paintRound = () => { q('[data-r]').textContent = `${round}/${c.goal}`; dots.forEach((d, i) => d.classList.toggle('on', i < round)); };

    function genSeq() {
      const out = [];
      for (let i = 0; i < c.goal; i++) out.push(i + 1 < c.similarFromStep ? Math.floor(rand() * 4) : (rand() < 0.5 ? 4 + Math.floor(rand() * 2) : Math.floor(rand() * 4)));
      // garantiza varios tonos parecidos (y a veces pegados a su gemelo) a partir del paso indicado
      const late = []; for (let i = c.similarFromStep - 1; i < c.goal; i++) late.push(i);
      const need = Math.min(3, late.length); let cnt = late.filter((i) => out[i] >= 4).length;
      while (cnt < need) { const i = late[Math.floor(rand() * late.length)]; if (out[i] < 4) { out[i] = 4 + Math.floor(rand() * 2); cnt++; } }
      const k = late[Math.floor(rand() * late.length)]; if (k > 0 && out[k] >= 4) out[k - 1] = tones[out[k]].similarTo ?? out[k - 1];
      return out;
    }
    const lightPad = (i, ms) => { const p = pads[i]; p.classList.add('lit'); sfx.pad(i, ms); const r = p.getBoundingClientRect(); fx.powder(r.left + r.width / 2, r.top + r.height * 0.3, tones[i].color, 6); setTimeout(() => p.classList.remove('lit'), Math.max(120, ms * 0.8)); };
    const stepMs = () => lerp(c.stepMsStart, c.stepMsEnd, clamp((round - 1) / Math.max(1, c.goal - 1), 0, 1));

    function playSeq(factor = 1) {
      phase = 'show'; idx = 0; setStatus('Observa…'); board.classList.add('locked'); q('[data-idle]').style.transform = 'scaleX(0)';
      const ms = stepMs() * factor; let t = 500;
      for (let i = 0; i < round; i++) { const pad = seq[i]; env.timeout(t, () => lightPad(pad, ms)); t += ms; }
      env.timeout(t + 150, () => { phase = 'input'; idle = 0; idx = 0; board.classList.remove('locked'); setStatus('Tu turno'); sfx.soft(); });
    }
    function nextRound() {
      round++; paintRound();
      if (round === c.similarFromStep && !unlocked) {
        unlocked = true; setStatus('¡Tonos nuevos!'); sfx.sparkle(); fx.vibrate([20, 30, 20]);
        pads.slice(4).forEach((p) => { p.classList.remove('hidden'); p.classList.add('reveal'); const r = p.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 18, speed: 240, spread: 6.3 }); });
        const m = h('div', { class: 'float-msg' }, 'Ojo: tonos casi iguales'); board.parentElement.append(m); setTimeout(() => m.remove(), 1800);
        env.timeout(1500, () => playSeq());
      } else env.timeout(round === 1 ? 300 : 650, () => playSeq());
    }
    function tap(i) {
      if (phase !== 'input' || env.paused) return;
      idle = 0; q('[data-idle]').style.transform = 'scaleX(0)';
      if (i === seq[idx]) {
        lightPad(i, 260); fx.vibrate(10); idx++;
        if (idx >= round) {
          phase = 'between';
          if (round >= c.goal) { env.timeout(350, () => env.win('Los 10 pasos, sin un solo error.')); return; }
          setStatus('¡Bien!'); sfx.match(round); const r = pads[i].getBoundingClientRect(); fx.confetti(r.left + r.width / 2, r.top, { n: 14, speed: 300 });
          env.timeout(600, nextRound);
        }
      } else {
        phase = 'fail'; sfx.wrong(); fx.vibrate([60, 40, 110]); env.shake(7, 320); pads[i].classList.add('bad'); setStatus('Ese no era');
        const good = pads[seq[idx]]; env.timeout(450, () => { good.classList.add('hint'); sfx.pad(seq[idx], 500); });
        env.timeout(1700, () => env.lose(`Era el tono “${tones[seq[idx]].name}”.`));
      }
    }

    return {
      mount(stage) {
        board = h('div', { class: 'simon-board locked' }); const wrap = h('div', { class: 'simon-wrap' }, board); stage.append(wrap);
        tones.forEach((t, i) => {
          const b = h('button', { class: 'spad' + (i >= 4 ? ' hidden' : ''), style: { '--tone': t.color }, 'aria-label': t.name, html: padSvg(t.color) + `<span class="spad-name">${i >= 4 && false ? '' : t.name}</span>` });
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(i); });
          pads.push(b); board.append(b);
        });
        dots = []; const dEl = q('[data-dots]'); for (let i = 0; i < c.goal; i++) { const d = h('i', { class: 'sdot' }); dots.push(d); dEl.append(d); }
      },
      begin() { seq = genSeq(); round = 0; nextRound(); },
      update(dt) {
        if (phase === 'input') { idle += dt * 1000; q('[data-idle]').style.transform = `scaleX(${clamp(idle / c.inputTimeoutMs, 0, 1)})`; if (idle > c.inputTimeoutMs) { phase = 'fail'; env.lose('Te quedaste pensando demasiado.'); } }
      },
      useHelp() { if (phase !== 'input') return false; env.clear && 0; playSeq(c.helpSlowFactor); return true; },
      stop() { phase = 'end'; },
      destroy() {},
    };
  },
};
