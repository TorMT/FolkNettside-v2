import {MUNIN_PARTS} from "./munin-parts.js?v=15ff45ea217f45537b182451c3a263971802f14c";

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
    resistance:{enabled:false,status:"not configured",reason:"Modellen mangler kontrollert våt flate og metode for motstand."},
    propulsion:{enabled:false,status:"identity only",reason:"T200-thrusterne er med i modellen, men ikke skyvekraften deres."}
  },
  // These are preview-coordinate waterline limits, not a vessel draft datum.
  hydro:{enabled:true,reason:hydroReason,
    note:"Omtrentlig modell med 15 mm oppløsning. Z = 0 ligger midt i modellen, og bunnen av skroget er på Z = −0,403 m. Fyll inn masse og tyngdepunkt for stabilitet. Bare de to skrogene gir oppdrift.",density:1025,defaultDraft:-.22,minDraft:-.404,maxDraft:-.027}
};
