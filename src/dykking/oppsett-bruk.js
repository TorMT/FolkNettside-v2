// The scenes of the dry suit check are those of the equipment guide: createBruk(T,canvas,id) with these ids.
export const BRUK_IDS=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
export const loadBruk=async()=>(await import("./bruk3d.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896")).createBruk;
