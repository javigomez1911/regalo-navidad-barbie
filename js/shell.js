// Marco común de todos los minijuegos: instrucciones, 3-2-1, pausa, fichas, ayuda, victoria y derrota.
import { CONFIG } from '../config.js';
import { store } from './state.js';
import { sfx, audio } from './audio.js';
import { fx, GOLDS } from './fx.js';
import { A, productImg } from './art.js';
import { h, press, coins, wait, bigMessage } from './ui.js';

export function createGameScreen(el, def, nav) {
  const id = def.id;
  el.classList.add('game-screen', 'g-' + id);
  const head = h('header', { class: 'g-head' });
  const btnPause = h('button', { class: 'icon-btn', 'aria-label': 'Pausa' }, h('span', { class: 'ico-pause' }));
  const btnBack = h('button', { class: 'icon-btn', 'aria-label': 'Volver' }, '‹');
  const title = h('div', { class: 'g-title' }, h('small', {}, `Minijuego ${def.no} de 6`), h("b", {}, def.title));
  const coinsEl = h('div', { class: 'g-coins', title: 'Fichas' });
  head.append(btnBack, title, coinsEl);
  const hud = h('div', { class: 'g-hud' });
  const stage = h('div', { class: 'g-stage' });
  const foot = h('footer', { class: 'g-foot' });
  const btnHelp = h('button', { class: 'btn ghost help-btn' }, h('span', { class: 'help-ico' }, '✦'), h('span', { class: 'help-txt' }, def.helpLabel));
  foot.append(btnPause, btnHelp);
  const overlay = h('div', { class: 'g-overlay' });
  el.append(head, hud, stage, foot, overlay);

  let inst = null, phase = 'intro', paused = false, clock = 0, timers = [], raf = 0, last = 0, alive = true, ro = null;
  const refreshCoins = () => { const g = store.game(id); coinsEl.innerHTML = coins(g.left, CONFIG.attemptsPerGame); };
  const refreshHelp = () => {
    const can = store.helpAvailable(id) && phase === 'play';
    btnHelp.disabled = !can; btnHelp.classList.toggle('used', !store.helpAvailable(id));
    btnHelp.querySelector('.help-txt').textContent = store.helpAvailable(id) ? def.helpLabel : 'Ayuda usada';
  };

  const env = {
    cfg: CONFIG.games[id], stage, hudEl: hud, id, A, fx, sfx,
    get paused() { return paused; }, get playing() { return phase === 'play' && !paused; },
    get size() { const r = stage.getBoundingClientRect(); return { w: r.width, h: r.height }; },
    timeout(ms, fn) { const t = { at: clock + ms / 1000, fn }; timers.push(t); return t; },
    clear(t) { timers = timers.filter((x) => x !== t); },
    win(info) { if (phase !== 'play') return; endGame(true, info); },
    lose(reason) { if (phase !== 'play') return; endGame(false, reason); },
    shake(a, ms) { fx.shake(undefined, a, ms); },
  };

  function build() {
    stage.innerHTML = ''; hud.innerHTML = ''; timers = []; clock = 0;
    inst = def.create(env); inst.mount(stage);
    if (ro) ro.disconnect();
    ro = new ResizeObserver(() => inst.resize && inst.resize(env.size)); ro.observe(stage);
    refreshHelp();
  }

  function frame(t) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (phase === 'play' && !paused) {
      clock += dt;
      for (const tm of timers.slice()) if (tm.at <= clock) { timers = timers.filter((x) => x !== tm); tm.fn(); }
      inst.update && inst.update(dt);
    }
    if (inst && inst.render) inst.render(dt);
  }

  function showOverlay(node, cls = '') {
    overlay.className = 'g-overlay show ' + cls; overlay.innerHTML = ''; overlay.append(node);
  }
  const hideOverlay = () => { overlay.className = 'g-overlay'; overlay.innerHTML = ''; };

  function introCard() {
    phase = 'intro'; paused = false; build(); refreshCoins(); refreshHelp();
    const g = store.game(id);
    const card = h('div', { class: 'ov-card intro-card' },
      h('div', { class: 'ov-prod' }, productImg(def.product)),
      h('h2', {}, def.title), h('p', { class: 'ov-sub' }, def.tagline),
      h('ul', { class: 'rules' }, def.rules.map((r) => h('li', { html: r }))),
      h('div', { class: 'ov-note', html: `Tienes <b>${g.left}</b> ${g.left === 1 ? 'ficha' : 'fichas'}. La ficha se usa <b>al empezar</b>, aunque salgas o recargues.` }),
      (() => { const b = h('button', { class: 'btn big' }, 'Empezar'); press(b, startRun); return b; })(),
      (() => { const b = h('button', { class: 'btn link' }, 'Volver al inicio'); press(b, () => nav.hub()); return b; })());
    showOverlay(card);
  }

  async function startRun() {
    if (!store.startAttempt(id)) { nav.hub(); return; }
    refreshCoins(); phase = 'count';
    const wrap = h('div', { class: 'count-wrap' });
    showOverlay(wrap, 'clear');
    const n = CONFIG.countdownSeconds;
    for (let i = n; i >= 1; i--) {
      wrap.innerHTML = `<div class="count-n">${i}</div>`; sfx.count(i); fx.vibrate(10); await wait(800); if (!alive) return;
    }
    wrap.innerHTML = '<div class="count-n go">¡Brilla!</div>'; sfx.count(0);
    const r = stage.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30, speed: 420, spread: 6.3, life: 0.9 });
    await wait(450); if (!alive) return;
    hideOverlay(); phase = 'play'; refreshHelp();
    inst.begin && inst.begin();
  }

  function pause() {
    if (phase !== 'play' || paused) return;
    paused = true; inst.pause && inst.pause(); audio.musicLevel(0.8);
    const card = h('div', { class: 'ov-card' }, h('h2', {}, 'En pausa'), h('p', { class: 'ov-sub' }, 'El tiempo está congelado. Respira, Barbie ✦'),
      (() => { const b = h('button', { class: 'btn big' }, 'Seguir jugando'); press(b, resume); return b; })(),
      (() => { const b = h('button', { class: 'btn link' }, 'Salir (cuenta como intento perdido)'); press(b, () => { paused = false; endGame(false, 'Saliste del juego'); }); return b; })());
    showOverlay(card, 'blur');
  }
  function resume() { paused = false; inst.resume && inst.resume(); hideOverlay(); }

  function endGame(won, info) {
    if (phase === 'end') return; phase = 'end'; paused = false;
    inst.stop && inst.stop(); refreshHelp();
    store.finishAttempt(id, won); refreshCoins();
    const g = store.game(id);
    if (won) {
      sfx.win(); fx.vibrate([30, 50, 30, 50, 120]); fx.flash('rgba(255,243,196,.8)', 700);
      const r = stage.getBoundingClientRect(); const cx = innerWidth / 2;
      fx.confetti(cx, r.top + r.height * 0.4, { n: 130 }); setTimeout(() => fx.confetti(cx * 0.4, r.top + r.height * 0.5, { n: 60, dir: -1.2, spread: 1 }), 220); setTimeout(() => fx.confetti(cx * 1.6, r.top + r.height * 0.5, { n: 60, dir: -1.9, spread: 1 }), 380);
      setTimeout(() => {
        const card = h('div', { class: 'ov-card win-card' },
          h('div', { class: 'win-burst' }), h('div', { class: 'win-spin' }, h('span', {}, '+1'), h('small', {}, 'giro')),
          h('h2', {}, '¡Lo lograste!'), h('p', { class: 'ov-sub' }, def.winText + (info ? ` ${info}` : '')),
          h('p', { class: 'ov-note' }, 'Ganaste un giro en la ruleta de premios.'),
          (() => { const b = h('button', { class: 'btn big' }, 'Ir a la ruleta'); press(b, () => nav.wheel()); return b; })(),
          (() => { const b = h('button', { class: 'btn link' }, 'Volver al inicio'); press(b, () => nav.hub()); return b; })());
        showOverlay(card, 'win');
      }, 900);
    } else {
      sfx.lose(); fx.vibrate([60, 40, 140]); fx.shake(undefined, 9, 420);
      setTimeout(() => {
        const locked = g.status === 'locked';
        const card = h('div', { class: 'ov-card lose-card' }, h('div', { class: 'lose-ico' }, locked ? '🔒' : '💔'),
          h('h2', {}, locked ? 'Este juego se cerró' : 'Uy, casi'),
          h('p', { class: 'ov-sub' }, info || ''),
          h('p', { class: 'ov-note', html: locked ? 'Se acabaron las fichas. No pasa nada, mi amor: aún te quedan los otros juegos ✦' : `Te quedan <b>${g.left}</b> ${g.left === 1 ? 'ficha' : 'fichas'}. Respira y vuelve con todo.` }),
          locked ? null : (() => { const b = h('button', { class: 'btn big' }, 'Intentarlo otra vez'); press(b, introCard); return b; })(),
          (() => { const b = h('button', { class: locked ? 'btn big' : 'btn link' }, 'Volver al inicio'); press(b, () => nav.hub()); return b; })());
        showOverlay(card, 'lose');
      }, 700);
    }
  }

  press(btnPause, pause, { silent: false });
  press(btnBack, () => {
    if (phase === 'play') pause(); else if (phase === 'end' || phase === 'intro') nav.hub();
  });
  press(btnHelp, () => {
    if (phase !== 'play' || paused || !store.helpAvailable(id)) return;
    if (inst.useHelp && inst.useHelp()) { store.useHelp(id); sfx.help(); refreshHelp(); bigMessage('Ayuda activada ✦', '', 1300); }
  }, { silent: true });
  document.addEventListener('visibilitychange', onVis); function onVis() { if (document.hidden) pause(); }

  introCard(); raf = requestAnimationFrame(frame);
  return {
    destroy() { alive = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); ro && ro.disconnect(); inst && inst.destroy && inst.destroy(); },
    pause,
  };
}
