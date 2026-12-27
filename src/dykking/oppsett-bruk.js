// The scenes of the dry suit check are those of the equipment guide: createBruk(T,canvas,id) with these ids.
export const BRUK_IDS=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
export const loadBruk=async()=>(await import("./bruk3d.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e")).createBruk;
