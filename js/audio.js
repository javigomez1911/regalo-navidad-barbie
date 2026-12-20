// Audio 100% WebAudio: efectos + música de caja musical generativa. Silencio hasta el primer toque.
import { CONFIG } from '../config.js';

let ctx = null, master, sfxBus, musicBus, reverb, wet;
let muted = false;
try { muted = localStorage.getItem('neceser-muted') === '1' || CONFIG.music.startMuted; } catch (e) {}
const listeners = new Set();

function makeImpulse(sec = 2.2, decay = 2.6) {
  const rate = ctx.sampleRate, len = Math.floor(rate * sec);
  const buf = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

export const audio = {
  get ready() { return !!ctx; },
  get muted() { return muted; },
  onMute(fn) { listeners.add(fn); },
  init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = CONFIG.sfxVolume; sfxBus.connect(comp);
    musicBus = ctx.createGain(); musicBus.gain.value = CONFIG.music.volume * 0.5; musicBus.connect(comp);
    reverb = ctx.createConvolver(); reverb.buffer = makeImpulse();
    wet = ctx.createGain(); wet.gain.value = 0.5; reverb.connect(wet); wet.connect(comp);
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return; document.hidden ? ctx.suspend() : (!muted && ctx.resume());
    });
    startMusic();
  },
  setMuted(m) {
    muted = m; try { localStorage.setItem('neceser-muted', m ? '1' : '0'); } catch (e) {}
    if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05); }
    listeners.forEach((f) => f(m));
  },
  toggle() { this.setMuted(!muted); },
  duck(v = 0.25, secs = 1.2) { if (!ctx) return; const t = ctx.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setTargetAtTime(CONFIG.music.volume * 0.5 * v, t, 0.1); musicBus.gain.setTargetAtTime(CONFIG.music.volume * 0.5, t + secs, 0.6); },
  musicLevel(v) { if (ctx) musicBus.gain.setTargetAtTime(CONFIG.music.volume * 0.5 * v, ctx.currentTime, 0.4); },
};

// ----- bloques básicos -----
function tone({ f = 440, type = 'sine', dur = 0.3, vol = 0.3, at = 0, slide = 0, attack = 0.005, rev = 0.25, bus }) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus || sfxBus);
  if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(reverb); }
  o.start(t); o.stop(t + dur + 0.05);
}
function noise({ dur = 0.2, vol = 0.2, at = 0, hp = 800, lp = 8000, rev = 0.1 }) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at, len = Math.floor(ctx.sampleRate * dur);
  const b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = b;
  const f1 = ctx.createBiquadFilter(); f1.type = 'highpass'; f1.frequency.value = hp;
  const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f1); f1.connect(f2); f2.connect(g); g.connect(sfxBus);
  if (rev) { const r = ctx.createGain(); r.gain.value = rev; g.connect(r); r.connect(reverb); }
  s.start(t);
}
const bell = (f, at = 0, vol = 0.22, dur = 1.1, bus) => { // timbre de campanita
  tone({ f, type: 'sine', dur, vol, at, rev: 0.45, bus });
  tone({ f: f * 2.76, type: 'sine', dur: dur * 0.5, vol: vol * 0.35, at, rev: 0.4, bus });
  tone({ f: f * 5.4, type: 'sine', dur: dur * 0.25, vol: vol * 0.12, at, rev: 0.3, bus });
};

const PENT = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 784.0, 880.0];
export const sfx = {
  click() { tone({ f: 880, type: 'triangle', dur: 0.09, vol: 0.12, rev: 0.1 }); },
  soft() { tone({ f: 640, type: 'sine', dur: 0.12, vol: 0.1 }); },
  flip() { noise({ dur: 0.07, vol: 0.13, hp: 2500 }); tone({ f: 520, type: 'triangle', dur: 0.07, vol: 0.07, slide: 1.5 }); },
  match(i = 0) { bell(PENT[(4 + i) % PENT.length] * 1.0, 0, 0.2); bell(PENT[(7 + i) % PENT.length], 0.09, 0.18); noise({ dur: 0.25, vol: 0.06, hp: 5000, at: 0.02 }); },
  wrong() { tone({ f: 196, type: 'sawtooth', dur: 0.28, vol: 0.1, slide: 0.7, rev: 0.1 }); tone({ f: 185, type: 'sawtooth', dur: 0.3, vol: 0.08, slide: 0.7, at: 0.05 }); },
  crash() { noise({ dur: 0.45, vol: 0.28, hp: 1500, lp: 9000 }); tone({ f: 130, type: 'square', dur: 0.3, vol: 0.1, slide: 0.4 }); },
  catch(i = 0) { bell(PENT[(i * 2) % 8 + 2], 0, 0.18, 0.7); },
  pop() { tone({ f: 700, type: 'sine', dur: 0.08, vol: 0.18, slide: 1.8 }); noise({ dur: 0.08, vol: 0.06, hp: 3500 }); },
  shuffle() { for (let i = 0; i < 6; i++) noise({ dur: 0.06, vol: 0.09, hp: 2000, at: i * 0.05 }); tone({ f: 330, dur: 0.4, type: 'triangle', vol: 0.06, slide: 2 }); },
  pad(i, ms = 400) { const f = CONFIG.simonTones[i].note; const d = Math.max(0.18, ms / 1000 * 0.9); tone({ f, type: 'triangle', dur: d + 0.15, vol: 0.26, rev: 0.4 }); tone({ f: f * 2, type: 'sine', dur: d, vol: 0.08 }); },
  tick(speed = 1) { tone({ f: 1500 + Math.min(900, speed * 50), type: 'square', dur: 0.025, vol: 0.05 + Math.min(0.07, speed * 0.003), rev: 0 }); noise({ dur: 0.02, vol: 0.04, hp: 3000, rev: 0 }); },
  whoosh() { noise({ dur: 0.7, vol: 0.12, hp: 400, lp: 3000, rev: 0.3 }); },
  count(n) { tone({ f: n === 0 ? 880 : 523, type: 'triangle', dur: n === 0 ? 0.5 : 0.18, vol: 0.2, rev: 0.3 }); if (n === 0) tone({ f: 1318, type: 'sine', dur: 0.5, vol: 0.1, at: 0.02 }); },
  bulb(i = 0) { tone({ f: 1200 + i * 90, type: 'sine', dur: 0.12, vol: 0.07, rev: 0.3 }); },
  sparkle() { for (let i = 0; i < 5; i++) tone({ f: 1500 + Math.random() * 2500, type: 'sine', dur: 0.25, vol: 0.05, at: i * 0.045, rev: 0.5 }); },
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => bell(f, i * 0.11, 0.22, 1.4)); noise({ dur: 1, vol: 0.05, hp: 6000, at: 0.3 }); },
  lose() { [392, 349.23, 311.13, 261.63].forEach((f, i) => tone({ f, type: 'triangle', dur: 0.5, vol: 0.14, at: i * 0.2, rev: 0.4, slide: 0.97 })); },
  gentle() { [523.25, 493.88, 440].forEach((f, i) => bell(f, i * 0.22, 0.14, 1.2)); },
  fanfare() { [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => bell(f, i * 0.09, 0.2, 2)); tone({ f: 130.8, type: 'sawtooth', dur: 1.6, vol: 0.08, rev: 0.5 }); },
  help() { [880, 1174.66, 1567.98].forEach((f, i) => bell(f, i * 0.07, 0.14, 0.8)); },
  zip() { for (let i = 0; i < 22; i++) tone({ f: 1800 + i * 40, type: 'square', dur: 0.02, vol: 0.04, at: i * 0.025, rev: 0 }); },
  love() { [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => bell(f, i * 0.12, 0.16, 1.5)); },
  thud() { tone({ f: 90, type: 'sine', dur: 0.25, vol: 0.3, slide: 0.5, rev: 0 }); },
};

// ----- música: caja musical generativa -----
const CHORDS = [ // Dmaj7 – Bm7 – Gmaj7 – A7sus (en Re mayor)
  [146.83, 220, 277.18, 369.99, 554.37],
  [123.47, 185, 246.94, 369.99, 493.88],
  [98, 196, 246.94, 369.99, 587.33],
  [110, 220, 277.18, 329.63, 554.37],
];
const MEL = [ // frases de villancico suave, grados sobre la escala de Re
  [587.33, 554.37, 493.88, 440, 493.88, 554.37, 587.33, 0],
  [659.25, 587.33, 554.37, 493.88, 554.37, 587.33, 659.25, 0],
  [493.88, 587.33, 739.99, 659.25, 587.33, 554.37, 493.88, 0],
  [554.37, 659.25, 554.37, 493.88, 440, 493.88, 554.37, 587.33],
];
function startMusic() {
  const bpm = 78, eighth = 60 / bpm / 2;
  let step = 0, next = ctx.currentTime + 0.2;
  const sched = () => {
    if (!ctx) return;
    while (next < ctx.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % 4, s = step % 8, ch = CHORDS[bar];
      const dt = next - ctx.currentTime;
      // arpegio
      const arp = [0, 2, 3, 4, 3, 2, 1, 2][s];
      musicNote(ch[arp] * (s % 2 ? 1 : 1), dt, 0.5, 0.12);
      if (s === 0) musicNote(ch[0] / 2, dt, 2.2, 0.16, 'triangle');
      // melodía cada 2 compases
      if ((Math.floor(step / 8)) % 2 === 1 || bar === 3) { const m = MEL[bar][s]; if (m) musicNote(m, dt, 1.0, 0.1); }
      step++; next += eighth;
    }
  };
  setInterval(sched, 120); sched();
}
function musicNote(f, at, dur, vol, type = 'sine') {
  if (!ctx) return;
  tone({ f, type, dur, vol, at, rev: 0.55, bus: musicBus, attack: 0.008 });
  if (type === 'sine') tone({ f: f * 2.76, type: 'sine', dur: dur * 0.3, vol: vol * 0.25, at, rev: 0.5, bus: musicBus });
}
