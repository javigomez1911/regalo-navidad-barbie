// Gift Reveal — fancy-ui (https://github.com/RamaHerbin/fancy-ui), vía 21st.dev (@rama/fancy-gift-reveal).
// MIT License, Copyright (c) 2025 RamaHerbin. Portado de React a JavaScript normal: misma estructura de
// elementos, mismas variables CSS y mismos tiempos; la animación la hace css/gift-reveal.css.
import { h } from './ui.js';

const T = { micro: 80, fast: 150, base: 300, exit: 200, entrance: 600 };
const OPEN = [
  ['anticipate', 0, T.base + T.fast], ['untie', T.base, T.entrance], ['lid', T.base * 3, T.entrance + T.base],
  ['burst', T.base * 3 + T.fast, T.entrance + T.base], ['reveal', T.base * 4, T.entrance + T.base],
];
const CLOSE = [['reveal', 0, T.exit], ['burst', 0, T.exit], ['lid', T.fast, T.base + T.fast], ['untie', T.base + T.fast, T.base], ['anticipate', 0, 0]];
const REDUCED = ['anticipate', 'untie', 'lid', 'burst', 'reveal'].map((n) => [n, 0, T.base]);

function vars({ color, ribbonColor, glowColor, size, speed = 1, reduced = false }) {
  const v = { '--gr-color': color, '--gr-ribbon': ribbonColor, '--gr-glow': glowColor, '--gr-size': size + 'px' };
  for (const dir of ['open', 'close']) {
    const k = dir === 'open' ? 'o' : 'c', src = reduced ? REDUCED : dir === 'open' ? OPEN : CLOSE; let total = 0;
    for (const [name, start, dur] of src) { const s = Math.round(start / speed), d = Math.round(dur / speed); v[`--gr-${k}-${name}-delay`] = s + 'ms'; v[`--gr-${k}-${name}-dur`] = d + 'ms'; total = Math.max(total, s + d); }
    v[`--gr-${k}-total`] = total + 'ms';
  }
  return v;
}
const sp = (cls, ...kids) => h('span', { class: cls }, ...kids);
const wall = (side) => sp(`gr-wall gr-wall--${side}`, sp('gr-face gr-face--out', sp('gr-band gr-band--v'), sp('gr-shade'), sp('gr-sheen')), sp('gr-face gr-face--in', sp('gr-shade'), sp('gr-inlight')));
const lidSide = (side) => sp(`gr-face gr-face--out gr-lid-side gr-lid-side--${side}`, sp('gr-band gr-band--v'), sp('gr-shade'), sp('gr-sheen'));

export function createGift({ content, size = 160, color = '#26324d', ribbonColor = '#e9d6ad', glowColor = '#ffd28a', speed = 1, label = 'Abrir', once = true, onOpen } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = h('div', { class: 'ft-gift-reveal', 'data-trigger': 'click' });
  if (reduced) root.dataset.motion = 'reduced';
  for (const [k, val] of Object.entries(vars({ color, ribbonColor, glowColor, size, speed, reduced }))) root.style.setProperty(k, val);
  const btn = h('button', { type: 'button', class: 'gr-button', 'aria-expanded': 'false', 'aria-label': label },
    sp('gr-groundglow'), sp('gr-shadow'),
    sp('gr-box', sp('gr-camera', sp('gr-sinker', sp('gr-wiggle',
      sp('gr-body', wall('back'), wall('left'), sp('gr-face gr-floor', sp('gr-inlight')), wall('right'), wall('front')),
      sp('gr-lid-hint', sp('gr-lid-lift', sp('gr-lid', sp('gr-face gr-lid-under'), lidSide('back'), lidSide('left'), lidSide('right'), lidSide('front'),
        sp('gr-face gr-face--out gr-lid-top', ...['n', 's', 'w', 'e'].map((a) => sp(`gr-band gr-band--${a}`)), sp('gr-sheen')))))
    )))),
    sp('gr-bow', sp('gr-bow-wiggle', sp('gr-bow-hint', sp('gr-bow-shadow'), sp('gr-tail gr-tail--l'), sp('gr-tail gr-tail--r'), sp('gr-loop gr-loop--l'), sp('gr-loop gr-loop--r'), sp('gr-knot')))));
  const burst = sp('gr-burst', sp('gr-column'), sp('gr-bloom'), sp('gr-flash'), sp('gr-motes', ...[0, 1, 2, 3, 4, 5, 6, 7].map(() => sp('gr-mote'))));
  burst.setAttribute('aria-hidden', 'true');
  const box = h('div', { class: 'gr-content', 'aria-hidden': 'true' }, content);
  root.append(sp('gr-spill'), btn, burst, h('div', { class: 'gr-emerge' }, box));
  let isOpen = false;
  const api = {
    el: root,
    get open() { return isOpen; },
    openIt() {
      if (isOpen) return; isOpen = true;
      root.dataset.animate = ''; root.dataset.open = ''; btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-disabled', 'true'); box.removeAttribute('aria-hidden');
      onOpen && onOpen();
    },
  };
  btn.addEventListener('click', () => api.openIt());
  return api;
}
