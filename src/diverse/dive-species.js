import {diveFeaturePoint} from "./dive-core.js?v=c857da2f84fb258fd7cbe6790879d2ddc7255659";

// Species records near a site, read live from GBIF (which includes Norwegian
// Artsobservasjoner). Records are often trawl, shore or museum finds, not dives.
const API="https://api.gbif.org/v1/occurrence/search";
const PAGE=300;
const MAX_UNCERTAINTY_M=500;
export const DIVE_SPECIES_RADII=[500,1500];
// GBIF backbone keys, checked against /species/match on 2026-12-25.
const GROUPS=[
  // Cnidaria, Echinodermata, Mollusca, Porifera, Bryozoa, Malacostraca, Ascidiacea
  [43,50,52,105,53,229,356],
  // Fish: eels, herring, cod, sticklebacks, perch-like, flatfish, scorpionfish, anglerfish, salmonids, pipefish, sharks/rays
  [495,538,549,550,587,588,590,1305,1313,773,121]
];
const LAND_ORDERS=new Set(["Stylommatophora","Isopoda"]);
// Vulnerable cold-water corals: finds are not shown at site level.
const WITHHELD=new Set(["Desmophyllum pertusum","Lophelia pertusa","Madrepora oculata","Primnoa resedaeformis","Paragorgia arborea","Paramuricea placomus"]);
const NORWEGIAN={
  "Anarhichas lupus":"gråsteinbit","Anarhichas minor":"flekksteinbit","Gadus morhua":"torsk","Pollachius virens":"sei","Pollachius pollachius":"lyr","Melanogrammus aeglefinus":"hyse","Merlangius merlangus":"hvitting","Molva molva":"lange","Brosme brosme":"brosme","Hippoglossus hippoglossus":"kveite","Pleuronectes platessa":"rødspette","Platichthys flesus":"skrubbe","Limanda limanda":"sandflyndre","Microstomus kitt":"lomre","Scophthalmus maximus":"piggvar","Lophius piscatorius":"breiflabb","Cyclopterus lumpus":"rognkjeks","Labrus bergylta":"berggylt","Labrus mixtus":"blåstål/rødnebb","Symphodus melops":"grønngylt","Ctenolabrus rupestris":"bergnebb","Centrolabrus exoletus":"grasgylt","Myoxocephalus scorpius":"vanlig ulke","Taurulus bubalis":"dvergulke","Chelidonichthys lucerna":"rødknurr","Eutrigla gurnardus":"knurr","Sebastes norvegicus":"vanlig uer","Sebastes viviparus":"lusuer","Pholis gunnellus":"tangsprell","Zoarces viviparus":"ålekvabbe","Anguilla anguilla":"ål","Conger conger":"havål","Clupea harengus":"sild","Sprattus sprattus":"brisling","Scomber scombrus":"makrell","Salmo salar":"laks","Salmo trutta":"ørret","Gasterosteus aculeatus":"trepigget stingsild","Spinachia spinachia":"tangstikling","Syngnathus acus":"stor kantnål","Entelurus aequoreus":"stor havnål","Squalus acanthias":"pigghå","Scyliorhinus canicula":"småflekket rødhai","Galeus melastomus":"hågjel","Raja clavata":"piggskate","Gobiusculus flavescens":"tangkutling","Thorogobius ephippiatus":"leopardkutling",
  "Homarus gammarus":"hummer","Cancer pagurus":"taskekrabbe","Carcinus maenas":"strandkrabbe","Pagurus bernhardus":"eremittkreps","Munida rugosa":"trollhummer","Nephrops norvegicus":"sjøkreps","Lithodes maja":"trollkrabbe","Paralithodes camtschaticus":"kongekrabbe","Hyas araneus":"pyntekrabbe","Pandalus borealis":"dypvannsreke",
  "Mytilus edulis":"blåskjell","Modiolus modiolus":"oskjell","Pecten maximus":"stort kamskjell","Aequipecten opercularis":"harpeskjell","Ostrea edulis":"flatøsters","Magallana gigas":"stillehavsøsters","Arctica islandica":"kuskjell","Buccinum undatum":"kongsnegl","Patella vulgata":"albuesnegl","Littorina littorea":"storstrandsnegl","Eledone cirrhosa":"åttearmet blekksprut","Sepiola atlantica":"dvergblekksprut",
  "Asterias rubens":"vanlig korstroll","Marthasterias glacialis":"piggkorstroll","Henricia sanguinolenta":"blodsjøstjerne","Crossaster papposus":"piggsolstjerne","Solaster endeca":"glattsolstjerne","Echinus esculentus":"rød kråkebolle","Strongylocentrotus droebachiensis":"drøbakkråkebolle","Gracilechinus acutus":"langpigget kråkebolle","Parastichopus tremulus":"rødpølse","Cucumaria frondosa":"brunpølse","Ophiothrix fragilis":"hårslangestjerne",
  "Alcyonium digitatum":"dødningehånd","Metridium senile":"sjønellik","Actinia equina":"hestesjørose","Aurelia aurita":"glassmanet","Cyanea capillata":"brennmanet","Cyanea lamarckii":"blå brennmanet","Pennatula phosphorea":"vanlig sjøfjær","Virgularia mirabilis":"liten piperenser","Funiculina quadrangularis":"stor piperenser",
  "Ciona intestinalis":"grønnsekkdyr","Halichondria panicea":"brødsvamp"
};

export function diveSpeciesRequests(feature,radius){
  const point=diveFeaturePoint(feature);
  if(!point)return [];
  return GROUPS.map(keys=>{
    const params=new URLSearchParams({geoDistance:`${point.lat},${point.lon},${radius}m`,year:"1980,2100",hasGeospatialIssue:"false",limit:String(PAGE)});
    for(const key of keys)params.append("taxonKey",String(key));
    return `${API}?${params}`;
  });
}
export function groupDiveSpecies(records){
  const species=new Map();
  for(const record of records||[]){
    const name=String(record?.species||"").trim(),key=Number(record?.speciesKey);
    if(!name||!Number.isInteger(key)||key<=0||WITHHELD.has(name)||LAND_ORDERS.has(record.order)||record.occurrenceStatus==="ABSENT")continue;
    if(Number(record.coordinateUncertaintyInMeters)>MAX_UNCERTAINTY_M)continue;
    const year=/^\d{4}/.exec(String(record.eventDate||record.year||""))?.[0]||null;
    const item=species.get(key)||{key,name,norwegian:NORWEGIAN[name]||null,count:0,lastYear:null};
    item.count++;
    if(year&&(!item.lastYear||Number(year)>item.lastYear))item.lastYear=Number(year);
    species.set(key,item);
  }
  return [...species.values()].sort((a,b)=>b.count-a.count||(b.lastYear||0)-(a.lastYear||0)||a.name.localeCompare(b.name));
}
// Depths that observers noted. They say where an animal was seen, never how deep
// the site is: beside a wreck at 90 m the only find can be at 5 m on the shore.
export function diveFindDepths(records){
  const depths=(records||[]).filter(record=>!(Number(record?.coordinateUncertaintyInMeters)>MAX_UNCERTAINTY_M)&&record?.occurrenceStatus!=="ABSENT")
    .map(record=>record?.depth).filter(value=>typeof value==="number"&&value>=1&&value<=70);
  return depths.length>=3?{count:depths.length,min:Math.min(...depths),max:Math.max(...depths)}:null;
}
export async function fetchDiveSpecies(feature,fetchImpl=fetch){
  let result={species:[],radius:DIVE_SPECIES_RADII[0],partial:false};
  for(const radius of DIVE_SPECIES_RADII){
    const pages=await Promise.all(diveSpeciesRequests(feature,radius).map(async url=>{
      const response=await fetchImpl(url,{cache:"default"});
      if(!response.ok)throw new Error(`GBIF HTTP ${response.status}`);
      return response.json();
    }));
    const records=pages.flatMap(page=>page?.results||[]);
    result={radius,species:groupDiveSpecies(records),depth:diveFindDepths(records),partial:pages.some(page=>page?.endOfRecords===false)};
    // The wide radius is only a fallback when nothing was recorded close by.
    if(result.species.length)break;
  }
  return result;
}
