// The scenes of the dry suit check are made elsewhere, as createBruk(T,canvas,id) with these ids.
// Set SOURCE to that module when it is in place; until then the check shows a still picture.
const SOURCE="";
export const BRUK_IDS=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
export const loadBruk=async()=>SOURCE?(await import(SOURCE)).createBruk:null;
