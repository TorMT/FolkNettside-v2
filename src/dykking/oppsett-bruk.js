// The scenes of the dry suit check are those of the equipment guide: createBruk(T,canvas,id) with these ids.
export const BRUK_IDS=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
export const loadBruk=async()=>(await import("./bruk3d.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0")).createBruk;
