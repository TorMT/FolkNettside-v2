// Felles stil (V19 fase 1): pikselikoner, myke overganger og lyd på markørbevegelse.
// Ikonene er 16 × 16-rutenett (tegn = farge i PIX_PAL, . = gjennomsiktig), tegnet én gang til et lerret og hurtiglagret som bilde.
const PIX_PAL = {"k": "#10151f", "w": "#ffffff", "l": "#cbd5e1", "g": "#64748b", "d": "#334155", "r": "#ef4444", "R": "#991b1b", "o": "#f97316", "O": "#c2410c", "y": "#facc15", "Y": "#a16207", "b": "#38bdf8", "B": "#1d4ed8", "n": "#22c55e", "N": "#15803d", "p": "#a855f7", "P": "#6b21a8", "c": "#f9a8d4", "t": "#d6a76e", "T": "#8b5a2b", "s": "#fcd9b6"};
const PIX_ICONS = {
  party: ["................", ".....kkkkkk.....", "...kkbbbbbbkk...", "..kbbbbbbbbbbk..", "..kbwwbbbbwwbk..", ".kbbwkbbbbwkbbk.", ".kbbbbbbbbbbbbk.", ".kbbbbbkkbbbbbk.", ".kcbbbbbbbbbbck.", ".kbbbbbbbbbbbbk.", "..kbbbbbbbbbbk..", "..kBbbbbbbbbBk..", "...kkBbbbbBkk...", "....kbk..kbk....", "....kk....kk....", "................"],
  dex: ["................", "..kkkkkkkkkkkk..", "..kRrrrrrrrrrk..", "..kRrrwwwwrrrk..", "..kRrwkkkkwrrk..", "..kRrrwwwwrrrk..", "..kRrrrrrrrrrk..", "..kRrryyyyrrrk..", "..kRrrrrrrrrrk..", "..kRrrrrrrrrrk..", "..kRrrrrrrrrrk..", "..kRrrrrrrrrrk..", "..kRwwwwwwwwwk..", "..kRlllllllllk..", "..kkkkkkkkkkkk..", "................"],
  quests: ["................", "...kkkkkkkkkk...", "..ktttttttttTk..", "..kTkkkkkkkkTk..", "...kwwwwwwwwk...", "...kwggggggwk...", "...kwwwwwwwwk...", "...kwggggwwwk...", "...kwwwwwwwwk...", "...kwgggggwwk...", "...kwwwwwwwwk...", "...kwggwwrrwk...", "..kkkkkkkkkkkk..", "..ktttttttttTk..", "...kkkkkkkkkk...", "................"],
  bag: ["................", "......kkkk......", ".....kk..kk.....", "....kooooook....", "...kooooooook...", "..kooooooooook..", "..koYYYYYYYYok..", "..koYyyyyyyYok..", "..koYYYYYYYYok..", "..kooooooooook..", "..koookkkkoook..", "..kooookyooook..", "..kooooooooook..", "..kOooooooooOk..", "...kkkkkkkkkk...", "................"],
  card: ["................", "................", ".kkkkkkkkkkkkkk.", ".kBBBBBBBBBBBBk.", ".kBBBBBBBBBBBBk.", ".kwwwwwwwwwwwwk.", ".kwkkkkwwggggwk.", ".kwkssskwwwwwwk.", ".kwkskskwggggwk.", ".kwkssskwwwwwwk.", ".kwkBBBkwgggwwk.", ".kwkkkkkwwwwwwk.", ".kwwwwwwwwwwwwk.", ".kkkkkkkkkkkkkk.", "................", "................"],
  net: ["................", ".....kkkkkk.....", "...kkbbnnbbkk...", "..kbbnnnnbbbbk..", "..kbnnnnnbbnbk..", ".kbbbnnnbbnnnbk.", ".kbbbbnbbbnnnbk.", ".kbbbbbbbbbnbbk.", ".kbnnbbbbbbbbbk.", ".kbnnnbbbbbbbbk.", "..kbnnnbbbbnbk..", "..kbbnnbbbnnbk..", "...kkbbbbbbkk...", ".....kkkkkk.....", "................", "................"],
  wardrobe: ["................", "....kkk..kkk....", "..kkrrrkkrrrkk..", ".krrrrrwwrrrrrk.", "krrrrrrwwrrrrrrk", "krrkrrrrrrrrkrrk", ".kk.krrrrrrk.kk.", "....krrrrrrk....", "....krrrrrrk....", "....krrrrrrk....", "....krrrrrrk....", "....krrrrrrk....", "....kRRRRRRk....", "....kkkkkkkk....", "................", "................"],
  ach: ["................", "..kkkkkkkkkkkk..", ".kykwyyyyyyYkyk.", "kyykwyyyyyyYkyyk", "ky.kwyyyyyyYk.yk", "kyykwyyyyyyYkyyk", ".kkkyyyyyyyYkkk.", "....kyyyyyyk....", ".....kyyyyk.....", "......kyyk......", "......kYYk......", ".....kyyyyk.....", "....kTTTTTTk....", "....kTyyyyTk....", "....kkkkkkkk....", "................"],
  safe: ["................", ".....kkkkkk.....", "...kkwwwwwwkk...", "..kwwwwrwwwwwk..", ".kwwwwrrwwwwwwk.", ".kwwwwrrrwwwwwk.", ".kwwwwrrkwwwwwk.", ".kwwwwwkkwwwwwk.", ".kwwwwwkggwwwwk.", ".kwwwwwwggwwwwk.", ".kwwwwwwgwwwwwk.", "..kwwwwwwwwwwk..", "...kkwwwwwwkk...", ".....kkkkkk.....", "................", "................"],
  map: ["................", "................", ".kkkkkkkkkkkkkk.", ".knnnkbbbbkttnk.", ".knnnkbbbbktttk.", ".knnkbbbbbkttnk.", ".knnkbbbbkkttnk.", ".kknbbbbbknntnk.", ".kttnbbbbknnnnk.", ".kttnnbbbknrnnk.", ".ktttnbbkknnnnk.", ".kttttnbknnnnnk.", ".kkkkkkkkkkkkkk.", "................", "................", "................"],
  sound: ["................", "......kkkk......", "..kk..kllk..kk..", ".kllkkllllkkllk.", ".kllllllllllllk.", "..kllllggllllk..", "kkklllgkkglllkkk", "kllllgk..kgllllk", "kllllgk..kgllllk", "kkklllgkkglllkkk", "..kllllggllllk..", ".kllllllllllllk.", ".kllkkllllkkllk.", "..kk..kllk..kk..", "......kkkk......", "................"],
  save: ["................", ".kkkkkkkkkkkkkk.", ".kBBkllllllkBBk.", ".kBBkllldllkBBk.", ".kBBkllldllkBBk.", ".kBBkkkkkkkkBBk.", ".kBBBBBBBBBBBBk.", ".kBBwwwwwwwwBBk.", ".kBBwggggggwBBk.", ".kBBwwwwwwwwBBk.", ".kBBwggggggwBBk.", ".kBBwwwwwwwwBBk.", ".kBBwwwwwwwwBBk.", ".kkkkkkkkkkkkkk.", "................", "................"],
  dev: ["................", "..........kkk...", ".........kllk...", "........kllk.kk.", "........kllkklk.", ".......kllllllk.", "......kllllllk..", ".....kllllkkk...", "....kllllk......", "...kllllk.......", "..kllllk........", ".kllllk.........", ".klllk..........", ".kkkk...........", "................", "................"],
  home: ["................", ".......kk.......", "......krrk......", ".....krrrrk.....", "....krrrrrrk....", "...krrrrrrrrk...", "..krrrrrrrrrrk..", ".kRRRRRRRRRRRRk.", "..kttttttttttk..", "..ktbbtttkkktk..", "..ktbbttkTTktk..", "..kttttkTTTktk..", "..kttttkTyTktk..", "..kttttkTTTktk..", "..kkkkkkkkkkkk..", "................"],
  v10esc: ["................", "....kkkkkkkk....", "....kTTTTTTk....", "....kTttttTk....", "....kTttttTk....", "....kTttttTk....", "....kTtttyTk.kk.", "....kTttttTkknk.", "....kTttttTknnnk", "....kTttttTkknk.", "....kTttttTk.kk.", "....kTttttTk....", "....kTTTTTTk....", "...kkkkkkkkkk...", "................", "................"],
  v10photo: ["................", "................", "......kkkk......", ".kkkkkggggkkkkk.", ".kddddddddddddk.", ".kddddkkkkddddk.", ".kdddkbbbbkdddk.", ".kddkbBwbbbkddk.", ".kddkbBbbbbkddk.", ".kddkbbbbbBkddk.", ".kdddkbbbBkdddk.", ".kddddkkkkddrdk.", ".kddddddddddddk.", ".kkkkkkkkkkkkkk.", "................", "................"],
  v10ngp: ["................", ".....kkkkkk.....", "...kknnnnnnkk...", "..knnkkkkkknnk..", "..knk......knk..", ".knk......kkkkk.", ".knk.......knk..", ".knk........k...", "...k........knk.", "..knk.......knk.", ".kkkkk......knk.", "..knk......knk..", "..knnkkkkkknnk..", "...kknnnnnnkk...", ".....kkkkkk.....", "................"],
  bus: ["................", "..kkkkkkkkkkkk..", ".kRRRRRRRRRRRRk.", ".kRbbbkbbbkbbRk.", ".kRbbbkbbbkbbRk.", ".kRbbbkbbbkbbRk.", ".kRRRRRRRRRRRRk.", ".kRrrrrrrrrrrRk.", ".kRyrrrrrrrryRk.", ".kRrrrrrrrrrrRk.", ".kkkkkkkkkkkkkk.", "..kdk......kdk..", "..kkk......kkk..", "................", "................", "................"],
  phone: ["................", "....kkkkkkkk....", "....kddkkddk....", "....kbbbbbbk....", "....kbBbbbbk....", "....kbbbbBbk....", "....kbbbbbbk....", "....kbBbbbbk....", "....kbbbbbbk....", "....kbbbbbbk....", "....kbbbbbbk....", "....kddddddk....", "....kddkkddk....", "....kkkkkkkk....", "................", "................"],
};
const PIX_CACHE = {};
function pixIcon(key) {
  if (PIX_CACHE[key]) return PIX_CACHE[key];
  const rows = PIX_ICONS[key]; if (!rows || typeof document === 'undefined') return '';
  const c = document.createElement('canvas'); c.width = 16; c.height = 16; const x = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (PIX_PAL[ch]) { x.fillStyle = PIX_PAL[ch]; x.fillRect(i, y, 1, 1); } }));
  return (PIX_CACHE[key] = c.toDataURL());
}
const pixImg = (key, size = 32) => PIX_ICONS[key] ? `<img class="pix" src="${pixIcon(key)}" width="${size}" height="${size}" alt="">` : '';

// Kort, myk klikkelyd når markøren flytter seg (Web Audio, ingen fil). Følger lydinnstillingene.
const UIFX = {
  ctx: null, last: 0,
  tick(pitch = 1) {
    try {
      const cfg = typeof Settings !== 'undefined' ? Settings.cfg : {};
      if (cfg.muted || cfg.sfx === 0 || cfg.sfx === false) return;
      const now = performance.now(); if (now - this.last < 35) return; this.last = now;
      const A = this.ctx || (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (A.state === 'suspended') A.resume();
      const o = A.createOscillator(), g = A.createGain(), t = A.currentTime, vol = 0.05 * (typeof cfg.sfx === 'number' ? cfg.sfx : 1);
      o.type = 'square'; o.frequency.setValueAtTime(880 * pitch, t); o.frequency.exponentialRampToValueAtTime(1320 * pitch, t + 0.03);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g).connect(A.destination); o.start(t); o.stop(t + 0.06);
    } catch (e) { /* lyd er pynt */ }
  },
};
