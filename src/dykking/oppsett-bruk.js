// The scenes of the dry suit check are those of the equipment guide: createBruk(T,canvas,id) with these ids.
export const BRUK_IDS=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
export const loadBruk=async()=>(await import("./bruk3d.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a")).createBruk;
