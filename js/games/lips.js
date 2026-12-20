// Minijuego 6 — Labios perfectos (pinta con el dedo sin salirte del contorno)
import { CONFIG } from '../../config.js';
import { h, clamp, fmtTime } from '../ui.js';
import { A } from '../art.js';
import { rand } from '../state.js';
import { sfx } from '../audio.js';
import { fx } from '../fx.js';

const SHADES = [{ n: 'Cereza', c: '#b3122f' }, { n: 'Rosa', c: '#d8607a' }, { n: 'Coral', c: '#e0654f' }, { n: 'Ciruela', c: '#7a1a47' }, { n: 'Rojo rubí', c: '#c4123b' }];
function lipsPath(w) { // coordenadas unitarias → px
  const p = new Path2D(), s = (x, y) => [x * w, y * w];
  const m = (x, y) => p.moveTo(...s(x, y)), c = (a, b, c2, d, e, f) => p.bezierCurveTo(...s(a, b), ...s(c2, d), ...s(e, f));
  m(0, 0.28); c(0.12, 0.18, 0.26, 0.06, 0.36, 0.04); c(0.43, 0.03, 0.47, 0.10, 0.5, 0.12); c(0.53, 0.10, 0.57, 0.03, 0.64, 0.04); c(0.74, 0.06, 0.88, 0.18, 1, 0.28); c(0.86, 0.52, 0.68, 0.55, 0.5, 0.55); c(0.32, 0.55, 0.14, 0.52, 0, 0.28); p.closePath(); return p;
}

export default {
  id: 'lips', no: 6, title: 'Labios perfectos', product: 'lips',
  tagline: 'Pinta los labios sin salirte del contorno.',
  helpLabel: 'Borrar el exceso',
  winText: 'Pulso de maquillista profesional.',
  get rules() {
    const c = CONFIG.games.lips;
    return [`Pinta con el dedo hasta cubrir el <b>${Math.round(c.coverage * 100)}%</b> de los labios.`, 'Intenta <b>no salirte</b> del contorno dorado.', `Tienes <b>${c.timeSeconds} s</b>.`, 'Si te sales demasiado, se arruga el maquillaje.'];
  },
  create(env) {
    const c = env.cfg;
    let cv, ctx, paintC, pctx, W = 360, H = 480, dpr = 1, S = 1, lw = 300, ox = 0, oy = 0, path, cell = 5, gw = 0, gh = 0, gx0 = 0, gy0 = 0, st, painted, insideTotal = 1, inP = 0, spillP = 0;
    let state = 'wait', time = c.timeSeconds, drawing = false, lx = 0, ly = 0, px = -99, py = -99, shade = SHADES[Math.floor(rand() * SHADES.length)], strokeT = 0, sparkT = 0;
    const hud = env.hudEl;
    hud.innerHTML = `<div class="hud-cell"><span class="hud-l">Tiempo</span><b class="hud-v" data-t></b></div><div class="hud-cell wide"><span class="hud-l">Cubierto</span><div class="meter"><i data-cov></i><u data-goal></u></div></div><div class="hud-cell wide"><span class="hud-l">Exceso</span><div class="meter spill"><i data-sp></i></div></div>`;
    const q = (s) => hud.querySelector(s);
    const cov = () => inP / insideTotal, spill = () => spillP / insideTotal;
    const paintHud = () => { q('[data-t]').textContent = fmtTime(time); q('[data-t]').classList.toggle('danger', time <= 8); q('[data-cov]').style.width = Math.min(100, cov() * 100) + '%'; q('[data-sp]').style.width = Math.min(100, spill() / c.maxSpill * 100) + '%'; q('[data-goal]').style.left = c.coverage * 100 + '%'; };

    function setup() {
      const s = env.size; W = Math.max(240, s.w); H = Math.max(300, s.h); dpr = Math.min(2, devicePixelRatio || 1); S = clamp(W / 390, 0.8, 1.4);
      for (const k of [cv, paintC]) { k.width = Math.round(W * dpr); k.height = Math.round(H * dpr); }
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      lw = Math.min(W - 36, 340); ox = (W - lw) / 2; oy = Math.max(30, (H - lw * 0.55) / 2 - 20);
      path = lipsPath(lw);
      // rejilla de medición
      const pad = 22; gx0 = ox - pad; gy0 = oy - pad; gw = Math.ceil((lw + pad * 2) / cell); gh = Math.ceil((lw * 0.55 + pad * 2) / cell);
      st = new Uint8Array(gw * gh); painted = new Uint8Array(gw * gh); insideTotal = 0; inP = 0; spillP = 0;
      const m = document.createElement('canvas').getContext('2d'); m.lineWidth = 12;
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const x = gx0 + (i + 0.5) * cell - ox, y = gy0 + (j + 0.5) * cell - oy;
        if (m.isPointInPath(path, x, y)) { st[j * gw + i] = 2; insideTotal++; } else if (m.isPointInStroke(path, x, y)) st[j * gw + i] = 1; else st[j * gw + i] = 0;
      }
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0); pctx.clearRect(0, 0, W, H);
    }
    function mark(x, y, r) {
      const i0 = Math.max(0, Math.floor((x - r - gx0) / cell)), i1 = Math.min(gw - 1, Math.floor((x + r - gx0) / cell)), j0 = Math.max(0, Math.floor((y - r - gy0) / cell)), j1 = Math.min(gh - 1, Math.floor((y + r - gy0) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const cx = gx0 + (i + 0.5) * cell - x, cy = gy0 + (j + 0.5) * cell - y; if (cx * cx + cy * cy > r * r) continue;
        const k = j * gw + i; if (painted[k]) continue; painted[k] = 1; if (st[k] === 2) inP++; else if (st[k] === 0) spillP++;
      }
      // celdas fuera de la rejilla cuentan como exceso
      if (x - r < gx0 || x + r > gx0 + gw * cell || y - r < gy0 || y + r > gy0 + gh * cell) spillP += 0.4;
    }
    function stroke(x0, y0, x1, y1) {
      const r = c.brush * S; pctx.strokeStyle = shade.c; pctx.lineWidth = r * 2; pctx.lineCap = pctx.lineJoin = 'round'; pctx.beginPath(); pctx.moveTo(x0, y0); pctx.lineTo(x1, y1); pctx.stroke();
      const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 3)); for (let i = 0; i <= n; i++) mark(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r);
      const now = performance.now(); if (now - sparkT > 90) { sparkT = now; const rc = cv.getBoundingClientRect(); fx.burst(rc.left + x1, rc.top + y1, { n: 1, colors: ['#fff3c4', shade.c], speed: 50, g: 60, life: 0.5, size: 6 }); }
      check();
    }
    function check() {
      if (state !== 'play') return; paintHud();
      if (spill() > c.maxSpill) { state = 'end'; sfx.crash(); env.timeout(300, () => env.lose('Te saliste demasiado del contorno.')); return; }
      if (cov() >= c.coverage) { state = 'end'; sfx.sparkle(); env.timeout(250, () => env.win(`Cubriste el ${Math.round(cov() * 100)}% con pulso firme.`)); }
    }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

    return {
      mount(stage) {
        cv = h('canvas', { class: 'lips-canvas' }); paintC = document.createElement('canvas'); ctx = cv.getContext('2d'); pctx = paintC.getContext('2d'); stage.append(cv); setup(); paintHud();
        cv.addEventListener('pointerdown', (e) => { if (state !== 'play') return; cv.setPointerCapture(e.pointerId); drawing = true;[lx, ly] = pos(e); px = lx; py = ly; stroke(lx, ly, lx + 0.01, ly); sfx.soft(); });
        cv.addEventListener('pointermove', (e) => { const [x, y] = pos(e); px = x; py = y; if (!drawing || state !== 'play') return; stroke(lx, ly, x, y); lx = x; ly = y; });
        ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => { drawing = false; }));
      },
      resize() { if (state === 'play') return; setup(); },
      begin() { state = 'play'; },
      update(dt) { if (state !== 'play') return; time -= dt; if (time <= 0) { time = 0; paintHud(); state = 'end'; env.lose(`Cubriste el ${Math.round(cov() * 100)}%: faltó un poquito.`); return; } paintHud(); },
      render() {
        if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        ctx.save(); ctx.translate(ox, oy);
        // labios sin pintar (con volumen)
        const g = ctx.createLinearGradient(0, 0, 0, lw * 0.55); g.addColorStop(0, '#efb9b2'); g.addColorStop(1, '#d9908f');
        ctx.save(); ctx.shadowColor = 'rgba(74,27,42,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = g; ctx.fill(path); ctx.restore();
        ctx.restore();
        ctx.drawImage(paintC, 0, 0, W, H);
        ctx.save(); ctx.translate(ox, oy);
        // brillo
        ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(lw * 0.3, lw * 0.1, lw * 0.1, lw * 0.018, -0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(lw * 0.58, lw * 0.43, lw * 0.12, lw * 0.015, 0.05, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        // línea de la boca y contorno
        ctx.strokeStyle = 'rgba(122,15,38,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, lw * 0.28); ctx.bezierCurveTo(lw * 0.3, lw * 0.34, lw * 0.7, lw * 0.34, lw, lw * 0.28); ctx.stroke();
        ctx.setLineDash([7, 6]); ctx.lineDashOffset = -performance.now() / 60; ctx.strokeStyle = '#d8ad57'; ctx.lineWidth = 2.5; ctx.stroke(path); ctx.setLineDash([]);
        ctx.restore();
        // labial (cursor)
        if (px > -50) { ctx.save(); ctx.translate(px + 18 * S, py - 40 * S); ctx.rotate(0.45); const r = c.brush * S; ctx.fillStyle = '#241216'; ctx.beginPath(); ctx.roundRect(-r * 0.7, 6, r * 1.4, r * 2.2, 3); ctx.fill(); ctx.fillStyle = '#e3bc6a'; ctx.fillRect(-r * 0.78, 0, r * 1.56, 9); ctx.fillStyle = shade.c; ctx.beginPath(); ctx.moveTo(-r * 0.62, 0); ctx.lineTo(-r * 0.62, -r * 1.3); ctx.lineTo(r * 0.62, -r * 1.9); ctx.lineTo(r * 0.62, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.font = 'italic 500 18px "Cormorant Garamond", serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(122,58,76,.9)'; ctx.fillText(`Tono: ${shade.n}`, W / 2, oy + lw * 0.55 + 46);
      },
      useHelp() {
        if (state !== 'play') return false;
        pctx.save(); pctx.setTransform(dpr, 0, 0, dpr, 0, 0); pctx.globalCompositeOperation = 'destination-in'; pctx.translate(ox, oy); pctx.fill(path); pctx.lineWidth = 12; pctx.strokeStyle = '#000'; pctx.stroke(path); pctx.restore();
        for (let k = 0; k < st.length; k++) if (st[k] === 0 && painted[k]) painted[k] = 0; spillP = 0; paintHud(); fx.burst(cv.getBoundingClientRect().left + W / 2, cv.getBoundingClientRect().top + oy, { n: 24, speed: 240, spread: 6.3 }); return true;
      },
      stop() { state = 'end'; drawing = false; }, destroy() {},
    };
  },
};
