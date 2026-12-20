// Estado persistente y a prueba de recargas.
// - Se guarda en localStorage con una firma (hash). Si alguien lo edita a mano, la firma falla
//   y el estado pasa a "alterado": los juegos sin ganar quedan bloqueados y no hay giros.
// - La ficha se cobra al EMPEZAR cada intento, y el giro se decide y se guarda ANTES de animar.
import { CONFIG } from '../config.js';

const KEY = 'neceser-barbie-v1';
const SALT = 'ricardo♥barbie·2026·neceser';
export const IDS = ['memory', 'rain', 'simon', 'puzzle', 'brand', 'lips'];

function hash(str) { // cyrb53
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function fresh() {
  const games = {};
  IDS.forEach((id) => { games[id] = { left: CONFIG.attemptsPerGame, status: 'open', helps: 0, runs: 0, inRun: false }; });
  return { v: 1, t: Date.now(), games, spinsEarned: 0, spinsUsed: 0, history: [], flags: {}, tampered: false, finished: false };
}

function tamperedState() {
  const s = fresh();
  IDS.forEach((id) => { s.games[id].left = 0; s.games[id].status = 'locked'; });
  s.tampered = true;
  return s;
}

let mem = null; // respaldo si localStorage no existe

function read() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { raw = mem; }
  if (!raw) return null;
  try {
    const o = JSON.parse(raw);
    if (!o || !o.d || o.s !== hash(JSON.stringify(o.d) + SALT)) return 'bad';
    return o.d;
  } catch (e) { return 'bad'; }
}

export const store = {
  data: null,
  load() {
    let d = read();
    if (d === 'bad') d = tamperedState();
    if (!d) d = fresh();
    IDS.forEach((id) => { if (!d.games[id]) d.games[id] = { left: CONFIG.attemptsPerGame, status: 'open', helps: 0, runs: 0, inRun: false }; });
    // Una recarga a mitad de intento = ese intento ya estaba cobrado → se da por perdido.
    IDS.forEach((id) => {
      const g = d.games[id];
      if (g.inRun) { g.inRun = false; if (g.status === 'open' && g.left <= 0) g.status = 'locked'; }
    });
    this.data = d; this.save();
    return d;
  },
  save() {
    const d = this.data; d.t = Date.now();
    const raw = JSON.stringify({ d, s: hash(JSON.stringify(d) + SALT) });
    try { localStorage.setItem(KEY, raw); } catch (e) { mem = raw; }
  },
  reset() { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; this.data = fresh(); this.save(); },

  game(id) { return this.data.games[id]; },
  canPlay(id) { const g = this.game(id); return g.status === 'open' && g.left > 0 && !this.data.tampered; },
  startAttempt(id) {
    const g = this.game(id);
    if (!this.canPlay(id) || g.inRun) return false;
    g.left -= 1; g.runs += 1; g.inRun = true; this.save();
    return true;
  },
  finishAttempt(id, won) {
    const g = this.game(id); g.inRun = false;
    if (won) { g.status = 'won'; this.data.spinsEarned += 1; }
    else if (g.left <= 0) g.status = 'locked';
    this.save();
  },
  helpAvailable(id) { return this.game(id).helps < CONFIG.helpsPerGame; },
  useHelp(id) { const g = this.game(id); if (g.helps >= CONFIG.helpsPerGame) return false; g.helps++; this.save(); return true; },

  spinsAvailable() { return this.data.spinsEarned - this.data.spinsUsed; },
  pendingReveal() { return this.data.history.find((h) => !h.revealed) || null; },
  beginSpin(result) { // result ya decidido con crypto.getRandomValues
    if (this.spinsAvailable() <= 0 || this.pendingReveal()) return null;
    this.data.spinsUsed += 1;
    const entry = { ...result, at: Date.now(), revealed: false };
    this.data.history.push(entry); this.save();
    return entry;
  },
  markRevealed(entry) { entry.revealed = true; this.save(); },
  prizes() { return this.data.history.filter((h) => h.revealed && h.kind === 'prize'); },
  allResolved() { return IDS.every((id) => this.game(id).status !== 'open') && this.spinsAvailable() === 0 && !this.pendingReveal(); },
  wins() { return IDS.filter((id) => this.game(id).status === 'won').length; },
  flag(k, v) { if (v === undefined) return this.data.flags[k]; this.data.flags[k] = v; this.save(); },
};

// Aleatoriedad criptográfica
export function rand() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
export function randInt(n) { return Math.floor(rand() * n); }
export function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
