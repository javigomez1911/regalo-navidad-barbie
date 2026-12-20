// Minijuego 2 — Lluvia de belleza
import { CONFIG } from '../../config.js';
import { h, lerp, clamp } from '../ui.js';
import { A, drawProduct, productImg, productName } from '../art.js';
import { rand, shuffle } from '../state.js';
import { sfx } from '../audio.js';
import { fx } from '../fx.js';

const POWDER = ['#e99aa8', '#f3d27a', '#d8607a', '#f5dcd0'];

function bagSprite(bw, bh, dpr) {
  const c = document.createElement('canvas'); c.width = Math.ceil((bw + 20) * dpr); c.height = Math.ceil((bh + 30) * dpr);
  const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(10, 22);
  const g = x.createLinearGradient(0, 0, bw, bh); g.addColorStop(0, '#f6c3cc'); g.addColorStop(0.5, '#e58fa3'); g.addColorStop(1, '#c4506d');
  x.shadowColor = 'rgba(74,27,42,.35)'; x.shadowBlur = 12; x.shadowOffsetY = 6;
  const body = new Path2D(); body.moveTo(6, 0); body.lineTo(bw - 6, 0); body.quadraticCurveTo(bw + 2, 4, bw - 2, bh * 0.55); body.quadraticCurveTo(bw - 4, bh, bw * 0.78, bh); body.lineTo(bw * 0.22, bh); body.quadraticCurveTo(4, bh, 2, bh * 0.55); body.quadraticCurveTo(-2, 4, 6, 0); body.closePath();
  x.fillStyle = g; x.fill(body);
  x.shadowColor = 'transparent';
  x.save(); x.clip(body);
  const sh = x.createLinearGradient(0, 0, bw, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.3, 'rgba(255,255,255,.45)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.12)');
  x.fillStyle = sh; x.fillRect(0, 0, bw, bh); x.restore();
  // cierre dorado
  const gg = x.createLinearGradient(0, 0, bw, 0); gg.addColorStop(0, '#b8862f'); gg.addColorStop(0.5, '#fbefc4'); gg.addColorStop(1, '#b8862f');
  x.fillStyle = gg; x.fillRect(4, -4, bw - 8, 9);
  x.fillStyle = '#8a5f1f'; for (let i = 8; i < bw - 8; i += 5) x.fillRect(i, -2, 2, 5);
  x.fillStyle = gg; x.beginPath(); x.arc(bw * 0.72, 0.5, 6, 0, 7); x.fill(); x.fillStyle = '#fff'; x.globalAlpha = 0.6; x.beginPath(); x.arc(bw * 0.72 - 1.5, -1, 2, 0, 7); x.fill(); x.globalAlpha = 1;
  // etiqueta
  x.fillStyle = gg; x.beginPath(); x.roundRect(bw / 2 - 13, bh * 0.4, 26, 26, 7); x.fill();
  x.fillStyle = '#6b3a14'; x.font = '700 17px "Playfair Display", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('B', bw / 2, bh * 0.4 + 14);
  // asa
  x.strokeStyle = gg; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(bw * 0.3, -6); x.quadraticCurveTo(bw / 2, -26, bw * 0.7, -6); x.stroke();
  return c;
}

export default {
  id: 'rain', no: 2, title: 'Lluvia de belleza', product: 'brushes',
  tagline: 'Atrapa solo lo que pide la lista.',
  helpLabel: 'Vida extra',
  winText: 'Tienes reflejos de profesional.',
  get rules() {
    const c = CONFIG.games.rain;
    return [`Atrapa <b>${c.goal}</b> productos de la <b>lista</b>. Cambia cada ${c.listChangeSeconds} s.`, 'Arrastra el tocador (o usa ← →).', `Esquiva <b>frascos rotos</b> y productos fuera de lista: cada error te quita <b>1 de ${c.lives} vidas</b>.`, 'A la mitad llega el <b>viento</b>…'];
  },
  create(env) {
    const c = env.cfg;
    let canvas, ctx, W = 360, H = 520, dpr = 1, S = 1, bag, bagC, bx = 180, targetX = 180, bvx = 0, bagBounce = 0;
    let items = [], list = [], listT = c.listChangeSeconds, spawnAcc = 0.5, caught = 0, lives = c.lives, combo = 0, t = 0, wind = 0, windPh = rand() * 6, state = 'wait', hitFlash = 0, streaks = [];
    const keys = { l: false, r: false };
    const hud = env.hudEl;
    hud.innerHTML = `<div class="hud-cell rain-list-cell"><span class="hud-l">Atrapa</span><div class="rain-list" data-list></div></div>
      <div class="hud-cell"><span class="hud-l">Vidas</span><b class="hud-v hearts" data-lives></b></div>
      <div class="hud-cell"><span class="hud-l">Meta</span><b class="hud-v" data-n></b></div>
      <div class="hud-bar thin"><i data-lt></i></div>
      <div class="hud-wind" data-wind><span></span></div>`;
    const q = (s) => hud.querySelector(s);
    const keysAll = Object.keys(CONFIG.products);
    const paint = () => {
      q('[data-lives]').innerHTML = Array.from({ length: Math.max(lives, c.lives) }, (_, i) => `<i class="heart ${i < lives ? 'on' : ''}"></i>`).join('');
      q('[data-n]').textContent = `${caught}/${c.goal}`;
      q('[data-lt]').style.transform = `scaleX(${clamp(listT / c.listChangeSeconds, 0, 1)})`;
    };
    const paintList = (flash) => {
      const el = q('[data-list]'); el.innerHTML = '';
      list.forEach((k) => { const w = h('div', { class: 'rl-item' }, productImg(k), h('span', {}, productName(k))); el.append(w); });
      if (flash) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    };
    const newList = () => {
      const prev = list.slice(); let nl;
      do { nl = shuffle(keysAll).slice(0, c.listSize); } while (prev.length && nl.filter((k) => prev.includes(k)).length > c.listSize - 1);
      list = nl; listT = c.listChangeSeconds; paintList(prev.length > 0);
      if (prev.length) { sfx.sparkle(); fx.vibrate(12); }
    };
    const resizeCanvas = () => {
      const s = env.size; W = Math.max(200, s.w); H = Math.max(200, s.h); dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      S = clamp(W / 390, 0.8, 1.35); bag = { w: 104 * S, h: 70 * S };
      bagC = bagSprite(bag.w, bag.h, dpr); bx = clamp(bx, bag.w / 2, W - bag.w / 2); targetX = bx;
    };
    const onPtr = (e) => { const r = canvas.getBoundingClientRect(); targetX = clamp(e.clientX - r.left, bag.w / 2, W - bag.w / 2); };
    const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = true; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = true; };
    const ku = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = false; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = false; };

    function spawn() {
      const p = caught / c.goal, r = rand();
      const broken = r < c.brokenShare, isTarget = !broken && r < c.brokenShare + c.targetShare * (1 - c.brokenShare);
      let key = 'broken';
      if (!broken) { const pool = isTarget ? list : keysAll.filter((k) => !list.includes(k)); key = pool[Math.floor(rand() * pool.length)]; }
      const size = (44 + rand() * 12) * S;
      items.push({ key, x: size / 2 + rand() * (W - size), y: -size, vy: lerp(c.fallSpeedStart, c.fallSpeedEnd, p) * (0.85 + rand() * 0.3) * (H / 560 > 1 ? 1 : 0.95 + H / 11000), size, rot: (rand() - 0.5) * 0.6, vr: (rand() - 0.5) * 1.6, broken });
    }

    function hurt(it, why) {
      lives--; combo = 0; hitFlash = 1; sfx.crash(); fx.vibrate([60, 40, 90]); env.shake(8, 340); paint();
      fx.burst(innerRect().x + bx, innerRect().y + H - bag.h, { n: 14, colors: ['#a3122f', '#7a1230', '#cfe6df'], shape: 'rect', speed: 260, g: 700, life: 0.9 });
      popText(bx, H - bag.h - 24, why, 'bad');
      if (lives <= 0) env.timeout(450, () => env.lose(it.broken ? 'Un frasco roto acabó con tus vidas.' : 'Atrapaste productos que no estaban en la lista.'));
    }
    const innerRect = () => { const r = canvas.getBoundingClientRect(); return { x: r.left, y: r.top }; };
    const texts = [];
    function popText(x, y, s, cls) { texts.push({ x, y, s, cls, a: 0 }); }

    return {
      mount(stage) {
        canvas = h('canvas', { class: 'rain-canvas' }); stage.append(canvas); ctx = canvas.getContext('2d'); resizeCanvas(); newList(); paint();
        canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); onPtr(e); });
        canvas.addEventListener('pointermove', onPtr);
        window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
        for (let i = 0; i < 18; i++) streaks.push({ x: rand() * W, y: rand() * H, l: 20 + rand() * 40, s: 0.5 + rand() });
      },
      resize() { resizeCanvas(); },
      begin() { state = 'play'; t = 0; },
      update(dt) {
        if (state !== 'play') return; t += dt;
        const p = caught / c.goal;
        // viento
        if (p >= c.windStartAtProgress) { const k = clamp((p - c.windStartAtProgress) / 0.1, 0, 1); wind = Math.sin(t * 0.55 + windPh) * c.windStrength * k + Math.sin(t * 1.7) * 18 * k; }
        else wind = 0;
        const wEl = q('[data-wind]'); wEl.classList.toggle('on', Math.abs(wind) > 8); wEl.style.setProperty('--w', (wind / c.windStrength).toFixed(2));
        // lista
        listT -= dt; if (listT <= 0) newList(); q('[data-lt]').style.transform = `scaleX(${clamp(listT / c.listChangeSeconds, 0, 1)})`;
        // bolsa
        let kx = 0; if (keys.l) kx -= 1; if (keys.r) kx += 1; if (kx) targetX = clamp(targetX + kx * 560 * dt, bag.w / 2, W - bag.w / 2);
        const nx = bx + (targetX - bx) * Math.min(1, dt * 16); bvx = (nx - bx) / dt; bx = nx; bagBounce = Math.max(0, bagBounce - dt * 4);
        // spawn
        spawnAcc += lerp(c.spawnPerSecStart, c.spawnPerSecEnd, p) * dt; while (spawnAcc >= 1) { spawnAcc -= 1; spawn(); }
        // items
        const rimY = H - bag.h - 10 + 2;
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i]; it.y += it.vy * dt; it.x += wind * dt * (0.8 + 20 / it.size); it.rot += it.vr * dt;
          if (it.x < -it.size) it.x = W + it.size * 0.5; else if (it.x > W + it.size) it.x = -it.size * 0.5;
          const r = it.size * 0.42;
          if (it.vy > 0 && it.y + r * 0.7 >= rimY && it.y - r <= rimY + bag.h * 0.55 && Math.abs(it.x - bx) < bag.w * 0.5 + r * 0.2) {
            items.splice(i, 1); const gx = innerRect().x + it.x, gy = innerRect().y + rimY; bagBounce = 1;
            if (it.broken) hurt(it, 'Frasco roto');
            else if (list.includes(it.key)) {
              caught++; combo++; sfx.catch(combo); fx.vibrate(10); fx.powder(gx, gy, POWDER[caught % POWDER.length], 9); paint();
              if (combo >= 3 && combo % 3 === 0) popText(bx, rimY - 30, `Racha x${combo}`, 'good');
              if (caught >= c.goal) { env.win(); return; }
            } else hurt(it, 'No estaba en la lista');
            continue;
          }
          if (it.y > H + it.size) items.splice(i, 1);
        }
        for (const s of streaks) { s.x += wind * dt * 2.2 * s.s; s.y += 40 * dt * s.s; if (s.x > W + 60) s.x = -60; if (s.x < -60) s.x = W + 60; if (s.y > H) s.y = -10; }
        hitFlash = Math.max(0, hitFlash - dt * 2.5);
      },
      render(dt) {
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        if (Math.abs(wind) > 8) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; for (const s of streaks) { ctx.globalAlpha = Math.min(1, Math.abs(wind) / 60) * 0.55; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.sign(wind) * s.l, s.y + 2); ctx.stroke(); } ctx.globalAlpha = 1; }
        for (const it of items) {
          if (it.broken) { ctx.save(); ctx.shadowColor = 'rgba(163,18,47,.5)'; ctx.shadowBlur = 10; drawProduct(ctx, 'broken', it.x, it.y, it.size * 1.05, it.rot); ctx.restore(); }
          else drawProduct(ctx, it.key, it.x, it.y, it.size, it.rot);
        }
        // tocador
        const lean = clamp(bvx / 1800, -0.25, 0.25), sq = 1 + Math.sin(bagBounce * Math.PI) * 0.08;
        ctx.save(); ctx.translate(bx, H - bag.h / 2 - 10); ctx.rotate(lean); ctx.scale(1 / sq, sq);
        ctx.drawImage(bagC, -bag.w / 2 - 10, -bag.h / 2 - 22, bagC.width / dpr, bagC.height / dpr); ctx.restore();
        // textos flotantes
        for (let i = texts.length - 1; i >= 0; i--) { const tx = texts[i]; tx.a += (dt || 0.016); if (tx.a > 1.1) { texts.splice(i, 1); continue; } ctx.globalAlpha = 1 - tx.a / 1.1; ctx.font = '600 15px Jost, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = tx.cls === 'bad' ? '#a3122f' : '#a8782a'; ctx.fillText(tx.s, clamp(tx.x, 60, W - 60), tx.y - tx.a * 40); ctx.globalAlpha = 1; }
        if (hitFlash > 0) { ctx.fillStyle = `rgba(163,18,47,${hitFlash * 0.22})`; ctx.fillRect(0, 0, W, H); }
      },
      useHelp() { if (state !== 'play') return false; lives += c.helpExtraLives; sfx.love(); paint(); popText(bx, H - bag.h - 20, '+1 vida ♥', 'good'); fx.burst(innerRect().x + bx, innerRect().y + H - bag.h, { n: 30, colors: ['#e99aa8', '#d8607a', '#fff3c4'], shape: 'heart', speed: 260, g: 100, size: 10 }); return true; },
      stop() { state = 'end'; },
      destroy() { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); },
    };
  },
};
