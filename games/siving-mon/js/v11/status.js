// V11-status (pakken «Siving-Mon V11 Tillegg», data/status.json): søvn som ny primærstatus og det nye angrepet
// Nattforelesning. Reglene ligger i rules.js (importørens v11_status()); her registreres data som brukes av dem.
// Ingen arts- eller angreps-ID endres; angrepet læres bare ved level-opp eller på RAPIDO, aldri automatisk.
(() => {
  STATUS.sleep = { name: 'sover', short: 'SØV', color: '#94a3b8' };
  MOVES.v11_nattforelesning = { id: 'v11_nattforelesning', name: 'Nattforelesning', type: 'PSYKISK', power: 0, acc: 80, pp: 10, category: 'status', priority: 0, target: 'enemy',
    critRate: 0, effect: { kind: 'status', value: 'sleep', chance: 1 }, description: 'Får motstanderen til å sovne i to handlingsmuligheter.' };
  for (const [id, lvl] of [[901, 22], [903, 25], [905, 20], [1201, 23]]) {
    const sp = SPECIES[id];
    if (!sp || sp.learn.some(([, mv]) => mv === 'v11_nattforelesning')) continue;
    sp.learn.push([lvl, 'v11_nattforelesning']);
    sp.learn.sort((a, b) => a[0] - b[0]);      // stabil sortering: eksisterende rekkefølge på samme level beholdes
  }
  if (typeof SIVING_ANIMATIONS !== 'undefined') SIVING_ANIMATIONS.moves.v11_nattforelesning = { effect: 'sleep', travel: 'pulse', target: 'enemy', hits: 1,
    durationMs: 720, hitAt: [400], actorClip: 'idle', targetClip: 'idle', tint: null, category: 'status' };
})();
