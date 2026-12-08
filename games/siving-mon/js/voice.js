// Stemmer og omgivelseslyd (V19 fase 6), laget med Web Audio, uten lydfiler.
// - Voice: hver person har sin egen «stemme» mens teksten skrives (tonehøyde og klang fra navnet, som pipene i
//   Pokémon). Navneskiltet over dialogboksen får en farge fra navnet. Kjente folk har håndvalgte stemmer.
// - Ambience: vind (styrke fra vindfeltet i js/wind.js), regn i regnvær, fuglekvitter om dagen og sirisser om natta.
//   Bare utendørs, og etter innstillingen «Omgivelser».
const VOICE_FIXED = {
  'Sverre Steen': { f: 150, wave: 'triangle' }, Fadder: { f: 330, wave: 'square' }, Rivalen: { f: 290, wave: 'sawtooth' },
  Mamma: { f: 420, wave: 'sine' }, Labassistent: { f: 380, wave: 'square' }, Utsikt: null, Infoskjerm: { f: 600, wave: 'square', robot: true },
};
const voiceHash = t => { let h = 2166136261; for (const ch of String(t)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const Voice = {
  ctx: null, last: 0, n: 0,
  audio() {
    if (this.ctx) return this.ctx.state === 'suspended' ? (this.ctx.resume(), this.ctx) : this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { this.ctx = new AC(); } catch { return null; } return this.ctx;
  },
  on() { const c = typeof Settings !== 'undefined' ? Settings.cfg : {}; return !c.muted && c.voice !== false && (typeof Sound === 'undefined' || Sound.unlocked) && !document.hidden; },
  color(name) { const h = voiceHash(name); return `hsl(${h % 360} 70% 62%)`; },
  profile(name) {
    if (name && name in VOICE_FIXED) return VOICE_FIXED[name];
    if (!name) return { f: 360, wave: 'square', soft: true };
    const h = voiceHash(name); return { f: 190 + h % 330, wave: ['square', 'triangle', 'sawtooth'][h % 3] };
  },
  // Et pip per synlige bokstav, maks hvert 55. ms, ikke for mellomrom og tegnsetting
  letter(name, ch) {
    if (!ch || /[\s.,!?;:«»"'()…–-]/.test(ch) || !this.on()) return;
    const now = performance.now(); if (now - this.last < 55) return;
    const p = this.profile(name); if (!p) return;
    const ctx = this.audio(); if (!ctx) return;
    this.last = now; this.n++;
    const vol = (Settings.cfg.sfx ?? 0.6) * (p.soft ? 0.05 : 0.08), t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = p.wave; const vowel = 'aeiouyæøå'.includes(ch.toLowerCase());
    o.frequency.setValueAtTime(p.f * (vowel ? 1.12 : 1) * (1 + ((this.n * 7) % 5 - 2) * 0.025), t);
    if (p.robot) o.frequency.setValueAtTime(p.f * (this.n % 2 ? 1 : 1.5), t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.06);
  },
};

const Ambience = {
  nodes: null, nextChirp: 0, nextCricket: 0,
  level() { const c = Settings.cfg; return c.muted || document.hidden ? 0 : (c.amb ?? 0.5) * (c.sfx ?? 0.6); },
  build(ctx) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = b * 3.5; }   // brunaktig støy
    const src = (type, freq, q) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(); return { f, g }; };
    const wbuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), wd = wbuf.getChannelData(0);
    for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;                                                              // hvit støy til regn
    const rs = ctx.createBufferSource(); rs.buffer = wbuf; rs.loop = true; const rf = ctx.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 1800;
    const rg = ctx.createGain(); rg.gain.value = 0; rs.connect(rf); rf.connect(rg); rg.connect(ctx.destination); rs.start();
    this.nodes = { wind: src('bandpass', 420, 0.8), rain: { g: rg } };
  },
  chirp(ctx, vol) {   // et lite fuglekvitter: to-tre raske glidetoner
    const t0 = ctx.currentTime, base = 2600 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) { const t = t0 + i * 0.11, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * .4), t + 0.07);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.1); }
  },
  cricket(ctx, vol) {
    const t0 = ctx.currentTime;
    for (let i = 0; i < 6; i++) { const t = t0 + i * 0.045, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 4600;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.linearRampToValueAtTime(0, t + 0.025);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.03); }
  },
  tick() {
    if (typeof Sound === 'undefined' || !Sound.unlocked || !game.save) return;
    const ctx = Voice.audio(); if (!ctx) return;
    if (!this.nodes) this.build(ctx);
    const m = typeof curMap === 'function' ? curMap() : null, outdoor = !!m && (m.id === 'trondheim' || m.outdoor), L = this.level();
    const w = outdoor && typeof windAt === 'function' ? windAt(game.save.x, game.save.y) : 0;
    let kind = 'clear'; try { kind = currentWeather().kind; } catch { }
    const wet = ['rain', 'sleet', 'thunder'].includes(kind), h = typeof osloNow === 'function' ? osloNow().hour : 12, night = h >= 21 || h < 6;
    const now = ctx.currentTime, set = (g, v) => g.gain.setTargetAtTime(v, now, 0.6);
    set(this.nodes.wind.g, outdoor ? L * (0.05 + 0.18 * Math.min(1.5, w)) : 0);
    this.nodes.wind.f.frequency.setTargetAtTime(300 + 260 * Math.min(1.5, w), now, 0.8);
    set(this.nodes.rain.g, outdoor && wet ? L * (kind === 'thunder' ? 0.12 : 0.07) : 0);
    const p = performance.now();
    if (outdoor && !night && !wet && L > 0 && p > this.nextChirp) { this.nextChirp = p + 2500 + Math.random() * 6500; this.chirp(ctx, L * 0.05); }
    if (outdoor && night && L > 0 && p > this.nextCricket) { this.nextCricket = p + 700 + Math.random() * 1500; this.cricket(ctx, L * 0.025); }
  },
};
setInterval(() => { try { Ambience.tick(); } catch (e) { /* lyd er pynt, aldri en grunn til å krasje */ } }, 250);
document.addEventListener('visibilitychange', () => { if (Voice.ctx) document.hidden ? Voice.ctx.suspend() : Voice.ctx.resume(); });
