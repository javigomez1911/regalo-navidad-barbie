// Modo de prueba oculto: solo se carga con ?dev=1
import { store, IDS } from './state.js';
import { dev as wheelDev, buildSegments } from './wheel.js';
import { h } from './ui.js';

export function initDev(nav) {
  const segs = buildSegments();
  const btn = h('button', { class: 'dev-fab' }, 'DEV');
  const panel = h('div', { class: 'dev-panel' });
  const row = (label, fn) => { const b = h('button', { class: 'dev-b' }, label); b.addEventListener('click', () => { fn(); render(); }); return b; };
  function render() {
    panel.innerHTML = ''; const d = store.data;
    panel.append(h('div', { class: 'dev-t' }, `Giros: ${store.spinsAvailable()} · Premios: ${store.prizes().length}`));
    IDS.forEach((id) => { const g = d.games[id]; panel.append(row(`${id}: ${g.status} (${g.left})  ▸ ganar`, () => { g.status = 'won'; g.left = Math.max(g.left, 0); d.spinsEarned++; store.save(); nav.hub(); })); });
    panel.append(row('Bloquear todos los juegos sin ganar', () => { IDS.forEach((id) => { const g = d.games[id]; if (g.status === 'open') { g.status = 'locked'; g.left = 0; } }); store.save(); nav.hub(); }));
    panel.append(row('+1 giro', () => { d.spinsEarned++; store.save(); }));
    const sel = h('select', { class: 'dev-sel' }, h('option', { value: '' }, 'Resultado: aleatorio'), ...segs.map((s, i) => h('option', { value: i }, `${i}: ${s.kind === 'prize' ? s.name : '— ' + s.text}`)));
    sel.value = wheelDev.force == null ? '' : wheelDev.force; sel.addEventListener('change', () => { wheelDev.force = sel.value === '' ? null : +sel.value; });
    panel.append(sel);
    panel.append(row('Ir a la ruleta', () => nav.wheel()), row('Ir al resultado', () => nav.final()), row('Ver mi tocador', () => nav.bag()));
    panel.append(row('⟲ RESETEAR TODO', () => { store.reset(); nav.hub(); }));
  }
  btn.addEventListener('click', () => { panel.classList.toggle('open'); render(); });
  document.body.append(btn, panel);
  window.__neceser = { store, wheelDev, nav };
}
