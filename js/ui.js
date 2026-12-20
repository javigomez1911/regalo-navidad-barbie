import { sfx } from './audio.js';
import { fx } from './fx.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}

export function coins(left, total, extraClass = '') {
  return `<span class="coins ${extraClass}" aria-label="${left} de ${total} fichas">${Array.from({ length: total }, (_, i) => `<i class="coin ${i < left ? 'on' : ''}"></i>`).join('')}</span>`;
}

// Botón con sonido + brillo satinado que sigue al dedo
export function press(el, fn, { silent = false } = {}) {
  el.addEventListener('click', (e) => { if (el.disabled || el.classList.contains('disabled')) return; if (!silent) sfx.click(); fn(e); });
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); }, { passive: true });
  return el;
}

export function modal({ title, body, actions = [], cls = '', dismiss = false }) {
  const back = h('div', { class: 'modal-back' });
  const card = h('div', { class: 'modal-card ' + cls, role: 'dialog' });
  if (title) card.append(h('h2', { class: 'modal-title' }, title));
  const content = h('div', { class: 'modal-body' }); if (typeof body === 'string') content.innerHTML = body; else if (body) content.append(body);
  card.append(content);
  const row = h('div', { class: 'modal-actions' });
  const api = {
    el: card, back,
    close() { back.classList.remove('in'); setTimeout(() => back.remove(), 320); },
  };
  actions.forEach((a) => {
    const b = h('button', { class: 'btn ' + (a.cls || (a.primary ? '' : 'ghost')) }, a.label);
    press(b, () => { if (a.close !== false) api.close(); a.onClick && a.onClick(api); });
    row.append(b);
  });
  if (actions.length) card.append(row);
  back.append(card); document.getElementById('modals').append(back);
  requestAnimationFrame(() => back.classList.add('in'));
  if (dismiss) back.addEventListener('click', (e) => { if (e.target === back) api.close(); });
  return api;
}

export function toast(text, ms = 2600) {
  const t = h('div', { class: 'toast' }, text);
  document.getElementById('toasts').append(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, ms);
}

// Escritura tipo máquina con destellos
export async function typewriter(el, text, speed = 55) {
  el.textContent = '';
  for (const ch of text) {
    el.textContent += ch;
    if (ch.trim()) { if (Math.random() < 0.35) sfx.soft(); const r = el.getBoundingClientRect(); fx.sparkle(r.right - 4 - Math.random() * 6, r.top + r.height * 0.6, 1); }
    await wait(speed + (ch === ',' || ch === '.' ? 220 : 0));
  }
}

// Contador de toques repetidos (easter eggs)
export function tapper(el, n, cb, windowMs = 2500) {
  let c = 0, t0 = 0;
  el.addEventListener('click', () => {
    const now = Date.now(); if (now - t0 > windowMs) c = 0; t0 = now; c++;
    if (c >= n) { c = 0; cb(); }
  });
}

export function animateTo(el, from, to, opts) { return el.animate([from, to], { fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)', ...opts }).finished; }

export function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

export function bigMessage(text, sub = '', ms = 2200) {
  const m = h('div', { class: 'big-msg' }, h('div', { class: 'big-msg-t' }, text), sub ? h('div', { class: 'big-msg-s' }, sub) : null);
  document.getElementById('toasts').append(m);
  requestAnimationFrame(() => m.classList.add('in'));
  setTimeout(() => { m.classList.remove('in'); setTimeout(() => m.remove(), 500); }, ms);
}
