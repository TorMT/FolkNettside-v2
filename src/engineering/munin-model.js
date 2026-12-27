import {MUNIN_PARTS} from "./munin-parts.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

const hydroReason="Prøveberegning på to lukkede skrog. Modellen har 15 mm oppløsning, så tallene er omtrentlige.";

/** Shared engineering selector entry; reuses the approved CAD preview bytes. */
export const MUNIN_MODEL={
  id:"munin",label:"Munin · Njord",name:"Munin · Njord",
  format:"GLB",sourcePath:"./assets/models/munin-mobile-preview.glb",
  coordinateSystem:"z-up",partMetadata:MUNIN_PARTS,defaultHydro:false,
  source:{purpose:"Source-derived visual assembly; repaired closed hull meshes; exploratory hydrostatics"},
  componentRules:MUNIN_PARTS.map(part=>({
    match:`^${part.node}$`,semantic:part.semantic,viewerGroup:part.viewerGroup,
    hydro:part.semantic.role==="hull"
  })),
  analysisCapabilities:{
    model:{enabled:true,status:"sourced",reason:"Approved Munin STEP-derived preview with 130 source-grouped components."},
    hydro:{enabled:true,status:"exploratory · geometry checked",reason:hydroReason},
    structure:{enabled:false,status:"visual only",reason:"Modellen har ikke tverrsnitt eller materialer, så styrken kan ikke regnes ut."},
    resistance:{enabled:true,status:"exploratory",reason:hydroReason},
    propulsion:{enabled:true,status:"standard values",reason:"Standardverdier for T200, ikke målt på Munin."}
  },
  resistanceFromHull:{speedKnots:2,note:"Omtrentlig modell med 15 mm oppløsning."},
  thrusters:"t200",
  loadCase:{note:"Munins masse og tyngdepunkt er ikke oppgitt i modellen. Skriv inn det du veier. Bare de to skrogene gir oppdrift.",
    example:{mass:35,vcg:150,lcg:0,tcg:0}},
  // These are preview-coordinate waterline limits, not a vessel draft datum.
  hydro:{enabled:true,reason:hydroReason,
    note:"Omtrentlig modell med 15 mm oppløsning. Z = 0 ligger midt i modellen, og bunnen av skroget er på Z = −0,403 m. Fyll inn masse og tyngdepunkt for stabilitet. Bare de to skrogene gir oppdrift.",density:1025,defaultDraft:-.22,keelZ:-.403,minDraft:-.404,maxDraft:-.027}
};
