// The scenes of the dry suit check are those of the equipment guide: createBruk(T,canvas,id) with these ids.
export const BRUK_IDS=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
export const loadBruk=async()=>(await import("./bruk3d.js?v=4765c12418da706e530dab12d03c74bd8ec75cae")).createBruk;
