// Carga de imágenes de producto: foto real en assets/prizes/<key>.webp,
// y si no existe, una ilustración vectorial de respaldo (para reemplazar, solo sube la foto con ese nombre).
import { CONFIG } from '../config.js';

const GOLD = `<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbefc4"/><stop offset=".35" stop-color="#e3bc6a"/><stop offset=".6" stop-color="#b8862f"/><stop offset=".8" stop-color="#f3dc98"/><stop offset="1" stop-color="#c9993d"/></linearGradient>`;
const GOLDV = `<linearGradient id="gv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8862f"/><stop offset=".3" stop-color="#fbefc4"/><stop offset=".55" stop-color="#e3bc6a"/><stop offset="1" stop-color="#9c6f22"/></linearGradient>`;
const wrap = (inner, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${GOLD}${GOLDV}${defs}<radialGradient id="sh"><stop offset="0" stop-color="#4a1b2a" stop-opacity=".28"/><stop offset="1" stop-color="#4a1b2a" stop-opacity="0"/></radialGradient></defs><ellipse cx="100" cy="184" rx="64" ry="9" fill="url(#sh)"/>${inner}</svg>`;
const lin = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c || a}"/></linearGradient>`;
const shine = (x, y, w, h, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" opacity=".45"/>`;

const ART = {
  lipstick: wrap(`
    <rect x="76" y="116" width="48" height="64" rx="6" fill="url(#gv)"/><rect x="76" y="116" width="48" height="10" rx="3" fill="#2a0f17"/>${shine(82, 130, 6, 44)}
    <rect x="80" y="96" width="40" height="22" rx="3" fill="url(#gd)"/>
    <path d="M84 98V58q0-14 14-22l18 14q4 8 4 16v32z" fill="url(#lp)"/><path d="M90 92V62q2-10 10-14" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    `<linearGradient id="lp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d4284a"/><stop offset=".5" stop-color="#a3122f"/><stop offset="1" stop-color="#6b0a1f"/></linearGradient>`),
  gloss: wrap(`
    <rect x="82" y="26" width="36" height="46" rx="8" fill="url(#gd)"/><rect x="86" y="30" width="6" height="38" rx="3" fill="#fff" opacity=".5"/>
    <path d="M78 72h44l4 14v84q0 10-10 10H84q-10 0-10-10V86z" fill="url(#gl)" stroke="#e99aa8" stroke-width="2"/>
    <path d="M84 96h32v70q0 6-6 6H90q-6 0-6-6z" fill="#d8607a" opacity=".55"/>${shine(84, 92, 7, 70)}
    <circle cx="112" cy="86" r="3" fill="#fff" opacity=".8"/>`,
    `<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9ee"/><stop offset="1" stop-color="#f4b6c4"/></linearGradient>`),
  blush: wrap(`
    <ellipse cx="100" cy="120" rx="68" ry="54" fill="url(#gd)"/><ellipse cx="100" cy="116" rx="62" ry="48" fill="#f7e4dd"/>
    <ellipse cx="100" cy="116" rx="50" ry="38" fill="url(#bp)"/><ellipse cx="100" cy="116" rx="50" ry="38" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 5"/>
    <path d="M62 100q18-22 50-20" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M52 56q48-34 96 0l-6 14q-42-26-84 0z" fill="url(#gd)" opacity=".9"/>`,
    `<radialGradient id="bp" cx=".4" cy=".35"><stop offset="0" stop-color="#f6a5b4"/><stop offset=".7" stop-color="#e0708a"/><stop offset="1" stop-color="#c04a68"/></radialGradient>`),
  powder: wrap(`
    <rect x="30" y="66" width="140" height="108" rx="26" fill="url(#gd)"/><rect x="38" y="74" width="124" height="92" rx="20" fill="#fbeee6"/>
    <rect x="48" y="84" width="104" height="72" rx="14" fill="url(#pw)"/>
    <circle cx="100" cy="120" r="26" fill="#fff6ef" stroke="#e8c9b4" stroke-width="2"/>
    ${[[88, 112], [100, 106], [112, 114], [92, 128], [106, 130], [116, 126], [98, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#e8c9b4"/>`).join('')}
    <rect x="30" y="66" width="140" height="14" rx="7" fill="#fff" opacity=".3"/>`,
    `<linearGradient id="pw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d2bd"/><stop offset="1" stop-color="#e2b99f"/></linearGradient>`),
  foundation: wrap(`
    <rect x="94" y="22" width="12" height="30" rx="4" fill="url(#gd)"/><path d="M106 26h26q6 0 6 6v2h-32z" fill="url(#gd)"/>
    <rect x="86" y="50" width="28" height="26" rx="4" fill="url(#gv)"/>
    <rect x="66" y="74" width="68" height="104" rx="16" fill="#f7efe6" stroke="#e8d6c4" stroke-width="2"/><rect x="72" y="92" width="56" height="80" rx="10" fill="url(#fl)"/>${shine(74, 82, 7, 88)}
    <rect x="80" y="118" width="40" height="22" rx="3" fill="#fff" opacity=".75"/><rect x="86" y="124" width="28" height="3" fill="#b8862f"/><rect x="90" y="131" width="20" height="2" fill="#b8862f" opacity=".6"/>`,
    `<linearGradient id="fl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9c4a0"/><stop offset="1" stop-color="#cf9c72"/></linearGradient>`),
  concealer: wrap(`
    <g transform="rotate(14 100 110)"><rect x="90" y="20" width="20" height="26" rx="5" fill="#3a2a2a"/><rect x="86" y="44" width="28" height="14" rx="3" fill="url(#gd)"/>
    <rect x="84" y="58" width="32" height="112" rx="10" fill="#fdf3ea" stroke="#ead4c2" stroke-width="2"/><rect x="84" y="140" width="32" height="30" rx="10" fill="url(#gd)"/>
    <rect x="92" y="78" width="16" height="3" fill="#b8862f"/><rect x="94" y="86" width="12" height="2" fill="#b8862f" opacity=".6"/>${shine(88, 64, 5, 70)}</g>
    <ellipse cx="52" cy="160" rx="22" ry="8" fill="#e4b78f" opacity=".85"/>`),
  mascara: wrap(`
    <rect x="86" y="30" width="28" height="60" rx="8" fill="#241216"/><rect x="86" y="82" width="28" height="12" fill="url(#gd)"/>
    <rect x="82" y="92" width="36" height="86" rx="12" fill="#2f171d"/><rect x="82" y="92" width="36" height="86" rx="12" fill="none" stroke="url(#gd)" stroke-width="2"/>${shine(88, 100, 5, 70)}
    <rect x="90" y="124" width="20" height="3" fill="#e3bc6a"/><rect x="93" y="132" width="14" height="2" fill="#e3bc6a" opacity=".6"/>
    <g transform="rotate(-24 150 70)"><rect x="147" y="26" width="6" height="70" rx="3" fill="#2f171d"/>${Array.from({ length: 12 }, (_, i) => `<path d="M150 ${28 + i * 3}l-8 -3M150 ${28 + i * 3}l8 -3" stroke="#241216" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>`),
  eyeliner: wrap(`
    <g transform="rotate(-38 100 100)"><rect x="90" y="18" width="20" height="26" rx="2" fill="#1d0f12"/><path d="M90 44h20l-3 18H93z" fill="#d9b48a"/><path d="M96 62h8l-2 8h-4z" fill="#1d0f12"/>
    <rect x="88" y="70" width="24" height="10" fill="url(#gd)"/><rect x="88" y="80" width="24" height="96" rx="4" fill="#2b171c"/><rect x="88" y="80" width="24" height="96" rx="4" fill="none" stroke="#e3bc6a" stroke-opacity=".6"/>${shine(92, 86, 4, 84, 2)}
    <rect x="94" y="120" width="12" height="2.5" fill="#e3bc6a"/></g>`),
  palette: wrap(`
    <rect x="22" y="46" width="156" height="128" rx="16" fill="url(#gd)"/><rect x="30" y="54" width="140" height="112" rx="10" fill="#3a1c24"/>
    ${(() => { const cs = ['#f5d9c6', '#e9b9a8', '#d08c86', '#8e4a52', '#f0cf9a', '#d9a35a', '#a4682f', '#5a3a2a', '#f3c9d4', '#d77a96', '#9c3f66', '#4a2540']; return cs.map((c, i) => `<circle cx="${52 + (i % 4) * 32}" cy="${78 + Math.floor(i / 4) * 34}" r="13" fill="${c}"/><circle cx="${52 + (i % 4) * 32 - 4}" cy="${78 + Math.floor(i / 4) * 34 - 4}" r="4" fill="#fff" opacity=".35"/>`).join(''); })()}`),
  highlighter: wrap(`
    <circle cx="100" cy="112" r="68" fill="url(#gd)"/><circle cx="100" cy="112" r="58" fill="#fff3dc"/><circle cx="100" cy="112" r="48" fill="url(#hl)"/>
    ${[[80, 96, 5], [118, 92, 4], [100, 126, 6], [124, 118, 3], [76, 126, 3]].map(([x, y, s]) => `<path d="M${x} ${y - s * 2}l${s * .5} ${s * 1.5} ${s * 1.5} ${s * .5}-${s * 1.5} ${s * .5}-${s * .5} ${s * 1.5}-${s * .5}-${s * 1.5}-${s * 1.5}-${s * .5} ${s * 1.5}-${s * .5}z" fill="#fff"/>`).join('')}
    <path d="M60 90q16-26 48-28" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    `<radialGradient id="hl" cx=".4" cy=".35"><stop offset="0" stop-color="#fff6d6"/><stop offset=".6" stop-color="#f0cd82"/><stop offset="1" stop-color="#d9a64e"/></radialGradient>`),
  brushes: wrap(`
    ${[[-24, '#d8607a', 0], [0, '#e3bc6a', 1], [24, '#f2c9c6', 2]].map(([r, c, k]) => `<g transform="rotate(${r} 100 178)"><rect x="94" y="${74 + k * 6}" width="12" height="${100 - k * 6}" rx="6" fill="${c}"/><rect x="92" y="${58 + k * 6}" width="16" height="22" fill="url(#gv)"/><path d="M92 ${60 + k * 6}q-8-20 0-36 8-6 16 0 8 16 0 36z" fill="${['#f5c8cf', '#f7e3d6', '#d9a7a7'][k]}"/></g>`).join('')}`),
  spray: wrap(`
    <rect x="92" y="14" width="26" height="14" rx="3" fill="url(#gd)"/><rect x="82" y="26" width="34" height="14" rx="4" fill="url(#gd)"/><circle cx="76" cy="32" r="4" fill="url(#gd)"/>
    <rect x="76" y="38" width="48" height="26" rx="6" fill="url(#gv)"/><rect x="68" y="62" width="64" height="116" rx="14" fill="url(#sp)" stroke="#f2b5c3" stroke-width="2"/>${shine(74, 70, 7, 100)}
    <rect x="78" y="100" width="44" height="40" rx="4" fill="#fff" opacity=".8"/><rect x="84" y="108" width="32" height="4" fill="#b8862f"/><rect x="88" y="118" width="24" height="3" fill="#b8862f" opacity=".6"/><rect x="90" y="126" width="20" height="3" fill="#b8862f" opacity=".4"/>
    <g fill="#fff" opacity=".8"><circle cx="64" cy="26" r="2"/><circle cx="56" cy="22" r="1.6"/><circle cx="58" cy="32" r="1.6"/></g>`,
    `<linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffeef2"/><stop offset="1" stop-color="#f5bccb"/></linearGradient>`),
  remover: wrap(`
    <rect x="90" y="22" width="20" height="16" rx="4" fill="url(#gd)"/><rect x="94" y="36" width="12" height="18" fill="url(#gv)"/>
    <path d="M70 66q0-12 14-14h32q14 2 14 14v100q0 12-12 12H82q-12 0-12-12z" fill="url(#rm)" stroke="#f1b5c3" stroke-width="2"/>${shine(76, 72, 7, 96)}
    <path d="M74 112q26-8 52 0v52q0 8-8 8H82q-8 0-8-8z" fill="#f8c5d1" opacity=".7"/><circle cx="100" cy="132" r="14" fill="#fff" opacity=".85"/><path d="M100 124c4 5 6 8 0 14-6-6-4-9 0-14z" fill="#d8607a"/>
    <circle cx="160" cy="166" r="18" fill="#fff" stroke="#e9d4cc" stroke-width="2"/><circle cx="160" cy="166" r="11" fill="none" stroke="#f0e2dc" stroke-width="2" stroke-dasharray="2 3"/>`,
    `<linearGradient id="rm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0f4"/><stop offset="1" stop-color="#f6c6d2"/></linearGradient>`),
  gem: wrap(`
    <path d="M56 78h88l30 30-74 76L26 108z" fill="url(#gm)"/><path d="M26 108h148L100 184z" fill="#9ed8e6" opacity=".55"/>
    <path d="M56 78l-30 30h148l-30-30M80 78l-18 30 38 76 38-76-18-30M100 78l-20 30M100 78l20 30M62 108l38 76M138 108l-38 76" fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".8" stroke-linejoin="round"/>
    <path d="M60 90l14-8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M158 60l4-14 4 14 14 4-14 4-4 14-4-14-14-4z" fill="#fff"/><path d="M44 52l3-9 3 9 9 3-9 3-3 9-3-9-9-3z" fill="#fff" opacity=".8"/>`,
    `<linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fcff"/><stop offset=".5" stop-color="#bfe8f2"/><stop offset="1" stop-color="#7fc4d8"/></linearGradient>`),
  lips: wrap(`
    <path d="M24 98C46 76 70 60 90 58c6-1 7 6 10 8 3-2 4-9 10-8 20 2 44 18 66 40-22 40-50 52-76 52S46 138 24 98z" fill="url(#lq)"/>
    <path d="M24 98c52 14 100 14 152 0" stroke="#7a0f26" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M60 78q18-12 34-10M110 130q22 8 40-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/>`,
    `<linearGradient id="lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4284a"/><stop offset="1" stop-color="#a3122f"/></linearGradient>`),
  broken: wrap(`
    <path d="M64 168V108q0-14 12-20l8-30h32l8 30q12 6 12 20v60q0 10-10 10H74q-10 0-10-10z" fill="url(#br)" stroke="#6f8a82" stroke-width="2.5"/>
    <path d="M84 58l6 14 10-18 8 20 8-16" fill="#2a0f17"/><path d="M84 58h32l-4 18-8-12-8 14-6-10z" fill="url(#br)" stroke="#6f8a82"/>
    <path d="M100 96l-10 22 14 10-12 24 10 14M118 110l-12 16" stroke="#3b2a30" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M70 140h60v28q0 6-6 6H76q-6 0-6-6z" fill="#7a1230" opacity=".75"/>
    <path d="M132 120l14 4 4 18M52 130l-12 8" stroke="#6f8a82" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="#7a1230"><path d="M146 150q6 10 0 14-6-4 0-14z"/><circle cx="40" cy="166" r="3"/></g>
    <path d="M148 80l10-12M156 96l14-4M46 92l-12-8" stroke="#a3122f" stroke-width="3" stroke-linecap="round"/>
    <path d="M26 40l148 140" stroke="#a3122f" stroke-width="9" stroke-linecap="round" opacity="0"/>`,
    `<linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f3ee"/><stop offset="1" stop-color="#a9c4bb"/></linearGradient>`),
};

export const A = { img: {}, src: {}, photo: {}, cut: {}, ready: false };
const ARTONLY = ['broken', 'gem', 'lips'];
export const ALL_KEYS = [...Object.keys(CONFIG.products), ...ARTONLY];
export const artUrl = (k) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ART[k] || ART.lipstick);

function loadImg(src) {
  return new Promise((res) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
function detectAlpha(img) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; return d[3] < 40 && d[(15 * 16 + 15) * 4 + 3] < 40;
  } catch (e) { return false; }
}

export async function preload(onProgress) {
  let done = 0;
  let have = null; // assets/prizes/manifest.json lista las fotos existentes (evita 404 en consola)
  try { const r = await fetch('assets/prizes/manifest.json'); if (r.ok) have = await r.json(); } catch (e) {}
  await Promise.all(ALL_KEYS.map(async (k) => {
    let img = null, photo = false;
    if (!ARTONLY.includes(k) && (!have || have.prizes.includes(k))) { img = await loadImg(`assets/prizes/${k}.webp`); photo = !!img; }
    if (!img) img = await loadImg(artUrl(k));
    A.img[k] = img; A.src[k] = photo ? `assets/prizes/${k}.webp` : artUrl(k); A.photo[k] = photo; A.cut[k] = detectAlpha(img) || !photo;
    onProgress && onProgress(++done / ALL_KEYS.length);
  }));
  A.puzzle = (!have || have.puzzle) ? await loadImg('assets/games/puzzle.webp') : null;
  if (!A.puzzle) A.puzzle = A.img.palette; // respaldo
  A.ready = true;
}

// Dibuja un producto centrado en canvas, con recorte redondeado si es foto sin recorte.
export function drawProduct(ctx, key, cx, cy, size, rot = 0, alpha = 1) {
  const img = A.img[key]; if (!img) return;
  const r = img.naturalWidth / img.naturalHeight; let w = size, h = size;
  if (r > 1) h = size / r; else w = size * r;
  ctx.save(); ctx.translate(cx, cy); if (rot) ctx.rotate(rot); ctx.globalAlpha = alpha;
  if (!A.cut[key]) { // foto con fondo: recorte redondeado + marco
    const rr = Math.min(w, h) * 0.16;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, rr); ctx.save(); ctx.clip(); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
    ctx.lineWidth = Math.max(1.5, size * 0.04); ctx.strokeStyle = '#e8c36f'; ctx.stroke();
  } else ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

// <img> para el DOM
export function productImg(key, cls = '') {
  const i = new Image(); i.src = A.src[key] || artUrl(key); i.alt = CONFIG.products[key]?.name || ''; i.draggable = false;
  i.className = 'prod ' + cls + (A.photo[key] && !A.cut[key] ? ' framed' : '');
  return i;
}
export const productName = (k) => CONFIG.products[k]?.name || k;
