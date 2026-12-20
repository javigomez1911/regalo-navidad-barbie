// Minijuego 5 — Adivina la marca (el logotipo se va aclarando desde los píxeles)
import { CONFIG } from '../../config.js';
import { h, lerp, clamp } from '../ui.js';
import { shuffle } from '../state.js';
import { sfx } from '../audio.js';
import { fx } from '../fx.js';

// Estilos tipográficos aproximados (rótulos, no logotipos oficiales)
const ST = {
  didone: { font: '700 {s}px "Playfair Display", serif', up: true, track: 0.16 },
  thin: { font: '400 {s}px "Playfair Display", serif', up: true, track: 0.3 },
  sans: { font: '500 {s}px Jost, sans-serif', up: true, track: 0.3 },
  boldsans: { font: '500 {s}px Jost, sans-serif', up: true, track: 0.05 },
  italic: { font: 'italic 700 {s}px "Playfair Display", serif', up: false, track: 0.02 },
  script: { font: 'italic 500 {s}px "Cormorant Garamond", serif', up: false, track: 0.02 },
};
const BRANDS = [
  { n: 'Chanel', c: 'Moda y perfumes', st: 'didone', bg: '#ffffff', fg: '#111' },
  { n: 'Dior', c: 'Alta costura', st: 'thin', bg: '#ffffff', fg: '#1b1b1b' },
  { n: 'Gucci', c: 'Moda y bolsas', st: 'didone', bg: '#0f3b2a', fg: '#e8c872' },
  { n: 'Louis Vuitton', c: 'Equipaje y moda', st: 'sans', bg: '#8a5a2b', fg: '#f4dfae' },
  { n: 'Prada', c: 'Moda italiana', st: 'sans', bg: '#111', fg: '#fff' },
  { n: 'Hermès', c: 'Lujo francés', st: 'didone', bg: '#e8731c', fg: '#fff' },
  { n: 'Cartier', c: 'Joyería y relojes', st: 'italic', bg: '#a3122f', fg: '#f4dfae' },
  { n: 'Tiffany & Co.', c: 'Joyería', st: 'didone', bg: '#81d8d0', fg: '#fff' },
  { n: 'Bvlgari', c: 'Joyería', st: 'thin', bg: '#1a1a1a', fg: '#e8c872' },
  { n: 'Rolex', c: 'Relojes', st: 'italic', bg: '#0e5a38', fg: '#e8c872' },
  { n: 'Versace', c: 'Moda italiana', st: 'sans', bg: '#111', fg: '#e8c872' },
  { n: 'Fendi', c: 'Moda y bolsas', st: 'boldsans', bg: '#f1e2c0', fg: '#4a2e12' },
  { n: 'Givenchy', c: 'Alta costura', st: 'sans', bg: '#ffffff', fg: '#111' },
  { n: 'Valentino', c: 'Moda italiana', st: 'sans', bg: '#c4123b', fg: '#fff' },
  { n: 'Burberry', c: 'Moda británica', st: 'thin', bg: '#d8b98a', fg: '#1b1b1b' },
  { n: 'Yves Saint Laurent', c: 'Moda y belleza', st: 'thin', bg: '#ffffff', fg: '#111' },
  { n: 'Lancôme', c: 'Belleza', st: 'italic', bg: '#f6dde0', fg: '#8c1c3c' },
  { n: 'Estée Lauder', c: 'Belleza', st: 'italic', bg: '#10243f', fg: '#fff' },
  { n: 'MAC', c: 'Maquillaje', st: 'boldsans', bg: '#111', fg: '#fff' },
  { n: 'Sephora', c: 'Belleza', st: 'sans', bg: '#ffffff', fg: '#111' },
  { n: 'Pandora', c: 'Joyería', st: 'sans', bg: '#ffffff', fg: '#111' },
  { n: 'Swarovski', c: 'Cristales y joyería', st: 'thin', bg: '#ffffff', fg: '#1b1b1b' },
  { n: 'Victoria’s Secret', c: 'Lencería', st: 'script', bg: '#f6c3cc', fg: '#7a0f26' },
  { n: 'Carolina Herrera', c: 'Moda y perfumes', st: 'thin', bg: '#ffffff', fg: '#111' },
  { n: 'Michael Kors', c: 'Bolsas y moda', st: 'boldsans', bg: '#ffffff', fg: '#111' },
  { n: 'Coach', c: 'Bolsas', st: 'italic', bg: '#5a3a22', fg: '#f4dfae' },
  { n: 'Armani', c: 'Moda italiana', st: 'thin', bg: '#ffffff', fg: '#111' },
  { n: 'Zara', c: 'Moda', st: 'didone', bg: '#ffffff', fg: '#111' },
];
const W = 320, Hh = 150;

function drawBrand(ctx, b) {
  const st = ST[b.st]; ctx.fillStyle = b.bg; ctx.fillRect(0, 0, W, Hh);
  const text = st.up ? b.n.toUpperCase() : b.n;
  let size = 56; const tw = (s) => { ctx.font = st.font.replace('{s}', s); let t = 0; for (const ch of text) t += ctx.measureText(ch).width + s * st.track; return t - s * st.track; };
  while (tw(size) > W * 0.84 && size > 12) size -= 1;
  ctx.font = st.font.replace('{s}', size); ctx.fillStyle = b.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let x = (W - tw(size)) / 2; for (const ch of text) { ctx.fillText(ch, x, Hh / 2 + size * 0.04); x += ctx.measureText(ch).width + size * st.track; }
  ctx.strokeStyle = b.fg; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.strokeRect(8.5, 8.5, W - 17, Hh - 17); ctx.globalAlpha = 1;
}

export default {
  id: 'brand', no: 5, title: 'Adivina la marca', product: 'gem',
  tagline: 'Descubre la marca antes de que se aclare.',
  helpLabel: 'Quitar 2 opciones',
  winText: 'Tienes ojo de experta en lujo.',
  get rules() {
    const c = CONFIG.games.brand;
    return [`Adivina <b>${c.needed} de ${c.rounds}</b> marcas de lujo.`, 'La imagen empieza <b>pixelada</b> y se va aclarando sola.', `Puedes fallar hasta <b>${c.rounds - c.needed}</b> ${c.rounds - c.needed === 1 ? 'vez' : 'veces'}.`, 'Moda, joyería, relojes y belleza.'];
  },
  create(env) {
    const c = env.cfg;
    let list = [], round = 0, ok = 0, bad = 0, t = 0, cur = null, locked = true, view, vctx, off, octx, lastBlock = -1, opts, chip, wrapEl, optEls = [], T = c.roundSeconds;
    const hud = env.hudEl;
    hud.innerHTML = `<div class="hud-cell"><span class="hud-l">Ronda</span><b class="hud-v" data-r></b></div><div class="hud-cell"><span class="hud-l">Aciertos</span><b class="hud-v" data-o></b></div><div class="hud-bar"><i data-bar></i></div><div class="hud-cell"><span class="hud-l">Fallos</span><b class="hud-v" data-b></b></div>`;
    const q = (s) => hud.querySelector(s);
    const paint = () => { q('[data-r]').textContent = `${Math.min(round + 1, c.rounds)}/${c.rounds}`; q('[data-o]').textContent = `${ok}/${c.needed}`; q('[data-b]').textContent = `${bad}/${c.rounds - c.needed + 1}`; };

    function next() {
      if (round >= c.rounds) { env.lose('Se acabaron las marcas.'); return; }
      cur = list[round]; t = 0; lastBlock = -1; locked = false;
      const others = shuffle(BRANDS.filter((b) => b.n !== cur.n)).slice(0, 3);
      const choices = shuffle([cur, ...others]);
      chip.textContent = cur.c;
      optEls.forEach((el, i) => { el.textContent = choices[i].n; el.dataset.n = choices[i].n; el.className = 'brand-opt'; el.disabled = false; });
      octx.clearRect(0, 0, W, Hh); drawBrand(octx, cur); draw.px = null; paint(); wrapEl.classList.remove('good', 'bad');
    }
    function answer(el) {
      if (locked || env.paused) return; locked = true;
      const right = el.dataset.n === cur.n;
      optEls.forEach((o) => { o.disabled = true; if (o.dataset.n === cur.n) o.classList.add('right'); });
      lastBlock = -2; t = T; // revela la marca completa
      if (right) { ok++; sfx.match(ok); fx.vibrate(15); el.classList.add('right'); wrapEl.classList.add('good'); const r = wrapEl.getBoundingClientRect(); fx.confetti(r.left + r.width / 2, r.top + r.height / 2, { n: 30, speed: 380 }); }
      else { bad++; el.classList.add('wrong'); sfx.wrong(); fx.vibrate(50); wrapEl.classList.add('bad'); env.shake(5, 260); }
      round++; paint();
      if (ok >= c.needed) { env.timeout(900, () => env.win()); return; }
      if (bad > c.rounds - c.needed) { env.timeout(1100, () => env.lose('Demasiados fallos.')); return; }
      env.timeout(1100, next);
    }
    function draw() {
      const k = clamp(t / T, 0, 1), block = k >= 1 ? 1 : Math.max(1, Math.round(c.startBlock * Math.pow(1 - k, 1.7)));
      if (block === lastBlock) return; lastBlock = block;
      vctx.imageSmoothingEnabled = false;
      if (block <= 1) { vctx.drawImage(off, 0, 0); return; }
      if (!draw.px || draw.src !== cur) { draw.px = octx.getImageData(0, 0, W, Hh).data; draw.src = cur; }
      const px = draw.px; vctx.clearRect(0, 0, W, Hh);
      for (let by = 0; by < Hh; by += block) for (let bx = 0; bx < W; bx += block) {
        let r = 0, g = 0, bl = 0, n = 0;
        for (let y = by; y < Math.min(Hh, by + block); y += 2) for (let x = bx; x < Math.min(W, bx + block); x += 2) { const i = (y * W + x) * 4; r += px[i]; g += px[i + 1]; bl += px[i + 2]; n++; }
        vctx.fillStyle = `rgb(${(r / n) | 0},${(g / n) | 0},${(bl / n) | 0})`; vctx.fillRect(bx, by, block, block);
      }
    }
    return {
      mount(stage) {
        wrapEl = h('div', { class: 'brand-card' }); chip = h('div', { class: 'brand-chip' });
        view = h('canvas', { class: 'brand-view', width: W, height: Hh }); vctx = view.getContext('2d');
        off = document.createElement('canvas'); off.width = W; off.height = Hh; octx = off.getContext('2d', { willReadFrequently: true });
        wrapEl.append(chip, view);
        opts = h('div', { class: 'brand-opts' });
        for (let i = 0; i < 4; i++) { const b = h('button', { class: 'brand-opt' }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); answer(b); }); optEls.push(b); opts.append(b); }
        stage.append(h('div', { class: 'brand-wrap' }, wrapEl, opts));
        list = shuffle(BRANDS).slice(0, c.rounds); paint();
        cur = list[0]; chip.textContent = cur.c; octx.clearRect(0, 0, W, Hh); drawBrand(octx, cur); draw.px = null; t = 0; draw();
        optEls.forEach((o, i) => { o.textContent = '…'; o.disabled = true; });
      },
      begin() { next(); },
      update(dt) { if (locked) return; t += dt; q('[data-bar]').style.transform = `scaleX(${clamp(1 - t / T, 0, 1)})`; if (t >= T) { locked = true; bad++; sfx.wrong(); wrapEl.classList.add('bad'); optEls.forEach((o) => { o.disabled = true; if (o.dataset.n === cur.n) o.classList.add('right'); }); round++; lastBlock = -2; paint(); if (bad > c.rounds - c.needed) { env.timeout(1200, () => env.lose('Se acabó el tiempo en demasiadas marcas.')); } else env.timeout(1300, next); } },
      render() { if (cur) draw(); },
      useHelp() { if (locked || !cur) return false; const wrong = optEls.filter((o) => o.dataset.n !== cur.n && !o.disabled); shuffle(wrong).slice(0, c.helpRemove).forEach((o) => { o.disabled = true; o.classList.add('gone'); }); return true; },
      stop() { locked = true; }, destroy() {},
    };
  },
};
