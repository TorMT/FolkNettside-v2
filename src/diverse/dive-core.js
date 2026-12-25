import {diveLocale} from "./dive-i18n.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";
// Only these IDs belong to the original, locally curated Trondheim master.
// DKxxxx is a different external source, not an original record.
export function diveOriginalId(value){return /^(?:[DWXA]\d{3})$/.test(String(value||""));}

function text(value){return String(value??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}

export function diveFeatureLevel(feature){
  const raw=String(feature?.properties?.Kilde_nivå||"").toLowerCase();
  if(raw.includes("trimix")||raw.includes("teknisk")||raw.includes("technical")||raw.includes("cave")||raw.includes("grotte"))return "TECH";
  if(raw.includes("nivå 3")||raw.includes("niva 3")||/[23]\s*[–-]\s*3/.test(raw))return "P3";
  if(raw.includes("nivå 2")||raw.includes("niva 2"))return "P2";
  if(raw.includes("nivå 1")||raw.includes("niva 1"))return "P1";
  return "UNKNOWN";
}
export function diveFeatureKind(feature){
  const category=text(feature?.properties?.Kategori);
  return category.includes("vrak")||category.includes("lekter")||Boolean(feature?.properties?.Vrak_historie)?"wreck":"nature";
}
export function diveFeatureMaxDepth(feature){
  const raw=feature?.properties?.Dybde_max_m;
  if(raw===null||raw===undefined||raw==="")return null;
  const value=Number(raw);
  return Number.isFinite(value)?value:null;
}
export function diveFeatureQuality(feature){
  const raw=String(feature?.properties?.Datakvalitet||"").trim().toUpperCase();
  if(raw.startsWith("A"))return "A";
  if(raw.startsWith("B"))return "B";
  if(raw.startsWith("C"))return "C";
  return "UNKNOWN";
}

// Source texts mix singular, plural, remarks and stray ship facts. The filter
// needs one name per animal; the source text itself is shown unchanged.
const WILDLIFE_NAMES={
  krabber:"krabbe",nakensnegler:"nakensnegl",fiskestimer:"fiskestim",sjostjerner:"sjøstjerne",anemoner:"anemone",sjoanemoner:"anemone",
  svamper:"svamp",krakeboller:"kråkebolle",leppefisker:"leppefisk",flyndrer:"flyndre",sjopolser:"sjøpølse",taskekrabber:"taskekrabbe",
  murener:"murene",rokker:"rokke",reker:"reke",koraller:"korall",barrakuda:"barracuda",slangestjerner:"slangestjerne",kutlinger:"kutling",
  "langpiggete krakeboller":"langpigget kråkebolle",sjoliljer:"sjølilje",sjopunger:"sjøpung",medusahoder:"medusahode",pyntekrabber:"pyntekrabbe",
  sjonelliker:"sjønellik","sjotrær":"sjøtre",sjoroser:"sjørose",sjotre:"sjøtre",skater:"skate",skilpadder:"havskilpadde",tigerormer:"tigerorm",berggylte:"berggylt",
  dodmannshand:"dødningehånd","dodmannshand-korall":"dødningehånd"
};
const NOT_WILDLIFE=/^(bygget|frakteskip|dg omtaler|andre arter|lite data|ved mistet|samme fulgte|rikt biologisk|bunndyrsfauna|flyndre dokumentert|storre fisk)(\b|$)|^(fisk|rod|bunndyr)$/;
const foldName=value=>text(value).replace(/ø/g,"o");
export function normalizeWildlife(value){
  const name=String(value||"").replace(/\([^)]*\)?/g," ").replace(/^[\s:+.–-]+|[\s:+.–-]+$/g,"")
    .replace(/^(arter|mange|mye|sommer:|store)\s+/i,"").replace(/\s+(noen ganger|nevnt som mulig|omtalt .*)$/i,"").replace(/\s+/g," ").trim();
  if(name.length<3||NOT_WILDLIFE.test(foldName(name)))return null;
  return WILDLIFE_NAMES[foldName(name)]||name;
}

function splitWildlife(value){
  return String(value||"")
    .split(/[;,/]|\bog\b/gi)
    .map(item=>item.trim().replace(/^\d+[x×]?\s*/,""))
    .filter(item=>item.length>=3&&item.length<=42)
    .filter(item=>!["mye annet liv omtalt uten artsliste","godt nattdykk nevnt"].includes(text(item)))
    .map(normalizeWildlife).filter(Boolean);
}

export function diveFeatureWildlife(feature){
  const p=feature?.properties||{};
  const values=[
    ...splitWildlife(p.Observert_dyreliv),
    ...splitWildlife(p.Mulig_rapportert_dyreliv)
  ];
  const seen=new Set();
  return values.filter(item=>{
    const key=text(item);
    if(!key||seen.has(key))return false;
    seen.add(key);
    return true;
  });
}

export function diveWildlifeIndex(features,{minCount=1}={}){
  const counts=new Map();
  for(const feature of features||[]){
    for(const name of diveFeatureWildlife(feature)){
      const key=text(name);
      const entry=counts.get(key)||{key,label:name,count:0};
      entry.count+=1;
      if(name.length<entry.label.length)entry.label=name;
      counts.set(key,entry);
    }
  }
  return [...counts.values()]
    .filter(item=>item.count>=minCount)
    .sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,"no"));
}

export function diveDistanceKm(a,b){
  if([a?.lat,a?.lon,b?.lat,b?.lon].some(value=>value===null||value===undefined||value===""))return null;
  const lat1=Number(a.lat),lon1=Number(a.lon),lat2=Number(b.lat),lon2=Number(b.lon);
  if(![lat1,lon1,lat2,lon2].every(Number.isFinite)||Math.abs(lat1)>90||Math.abs(lat2)>90||Math.abs(lon1)>180||Math.abs(lon2)>180)return null;
  const rad=Math.PI/180,R=6371;
  const dLat=(lat2-lat1)*rad,dLon=(lon2-lon1)*rad;
  const h=Math.sin(dLat/2)**2+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));
}

// The canonical research master is preserved. A recorded position is NOT
// treated as a verified map pin if its source notes explicitly disallow use.
// Keep records with unknown positions searchable but never invent coordinates.
const coordinateCaveat=/verifiser posisjon lokalt før bruk|ikke bruk koordinatet|eksakt plassering ikke etablert/i;
export function diveCoordinateAssessment(feature){
  const geometry=feature?.geometry;
  if(geometry===null||geometry===undefined)return {status:"missing",point:null};
  if(geometry.type!=="Point"||!Array.isArray(geometry.coordinates)||
    geometry.coordinates.length!==2)return {status:"invalid",point:null};
  const [lon,lat]=geometry.coordinates;
  if(typeof lon!=="number"||typeof lat!=="number"||
    !Number.isFinite(lon)||!Number.isFinite(lat)||
    Math.abs(lat)>90||Math.abs(lon)>180||
    (lat===0&&lon===0))return {status:"invalid",point:null};
  const p=feature?.properties||{};
  // An inconsistent duplicated position field must not silently override the
  // authoritative GeoJSON geometry or be shown as a verified point.
  if(p.Lat!==null&&p.Lat!==undefined&&p.Lon!==null&&p.Lon!==undefined){
    const otherLat=Number(p.Lat),otherLon=Number(p.Lon);
    if(!Number.isFinite(otherLat)||!Number.isFinite(otherLon)||
      Math.abs(otherLat-lat)>1e-6||Math.abs(otherLon-lon)>1e-6)
      return {status:"invalid",point:null};
  }
  if(coordinateCaveat.test(String(p.Notater||"")))
    return {status:"unverified",point:null};
  return {status:"mapped",point:{lat,lon}};
}
export function diveFeaturePoint(feature){
  return diveCoordinateAssessment(feature).point;
}

export function diveSourceUrls(properties){
  const urls=Array.isArray(properties?.source_urls)?properties.source_urls:[];
  return urls.filter(value=>{
    if(typeof value!=="string")return false;
    try{
      const url=new URL(value);
      return (url.protocol==="https:"||url.protocol==="http:")&&
        Boolean(url.hostname)&&!url.username&&!url.password;
    }catch{return false}
  });
}

// The sources spell some countries in several ways.
const COUNTRY_NAMES={"usa":"United States","türkiye":"Turkey","curacao":"Curaçao","antigua and barbuda":"Antigua & Barbuda",
  "trinidad and tobago":"Trinidad & Tobago","saint kitts and nevis":"St. Kitts & Nevis","federated states of micronesia":"Micronesia"};
export function diveFeatureCountry(feature){
  const country=String(feature?.properties?.Land||"Norge").trim();
  return /^(norge|norway)$/i.test(country)?"Norge":COUNTRY_NAMES[country.toLowerCase()]||country||"Ukjent";
}
// The records use English country names; show them in the page language when the browser can.
const countryCodes=new Map();
export function diveCountryLabels(features){
  let names=null;
  try{names=new Intl.DisplayNames([diveLocale],{type:"region",fallback:"none"})}catch{}
  for(const feature of features){
    const code=String(feature?.properties?.Landkode||"").toUpperCase(),country=diveFeatureCountry(feature);
    if(/^[A-Z]{2}$/.test(code)&&!countryCodes.has(country))countryCodes.set(country,names?.of(code)||country);
  }
}
export const diveCountryLabel=country=>countryCodes.get(country)||country;
// "Kommune, Fylke" for Norwegian sites; the source's own area otherwise.
export function divePlaceLabel(feature){
  const p=feature?.properties||{};
  return [p.Kommune,p.Fylke].filter((name,i,all)=>name&&all.indexOf(name)===i).join(", ")||String(p.Område||"");
}
// Region choices are the source's area name, and in Norway also "f:Fylke" and "k:Fylke|Kommune".
export const diveFeatureRegions=feature=>{
  const p=feature?.properties||{};
  if(diveFeatureCountry(feature)!=="Norge")return [String(p.Område||"")];
  return [String(p.Område||""),`f:${p.Fylke||""}`,p.Kommune?`k:${p.Fylke}|${p.Kommune}`:""];
};
export function diveFeatureSource(feature){
  const p=feature?.properties||{},id=String(p.ID||feature?.id||""),ids=String(p.Kilde_IDer||"").toLowerCase();
  if(ids.includes("pingvin")||ids.includes("scarsbrook")||ids.includes("dykkekart")||ids.includes("reefradar")||id.startsWith("LC"))return "local";
  if(id.startsWith("GB"))return "gbif";
  if(ids.includes("opendivemap")||id.startsWith("OD"))return "opendivemap";
  if(ids.includes("openstreetmap")||id.startsWith("OS"))return "osm";
  if(ids.includes("underwateratlas")||id.startsWith("GL"))return "atlas";
  if(diveOriginalId(id))return "original";
  return "dykkepedia";
}
// How you get to the water, read from the source's own words. Most records say
// nothing, so "unknown" is common and never treated as shore. Where to park says
// nothing about entry, so that clause is left out.
export function diveFeatureEntry(feature){
  const p=feature?.properties||{},hay=` ${String(p.Adkomst??"").replace(/parkering:.*/i,"")} ${p.Kategori??""} `.toLowerCase();
  return {shore:/landdykk|fra land|\bland\b|\bbil\b|strand|\bkai\b|brygge|shore|beach/.test(hay),boat:/(?<![a-zæøå])båt(?!hav|ramp)|\bboat\b/.test(hay)};
}
// The closest other mapped sites, for a second dive or a plan B.
export function diveNeighbours(feature,features,{maxKm=10,limit=5}={}){
  const origin=diveFeaturePoint(feature);
  if(!origin)return [];
  return features.filter(other=>other!==feature&&other.properties?.ID!==feature.properties?.ID)
    .map(other=>({feature:other,km:diveDistanceKm(origin,diveFeaturePoint(other))}))
    .filter(item=>item.km!==null&&item.km<=maxKm).sort((a,b)=>a.km-b.km).slice(0,limit);
}
export function filterDiveFeatures(features,{query="",level="all",kind="all",quality="all",maxDepth="",wildlife="all",excludeWildlife=false,country="all",region="all",source="all",entry="all",savedOnly=false,saved=null}={}){
  const q=text(query).trim();
  const depthLimit=maxDepth===""?null:Number(maxDepth);
  const wildlifeKey=text(wildlife);
  return (features||[]).filter(feature=>{
    const p=feature.properties||{};
    if(country!=="all"&&diveFeatureCountry(feature)!==country)return false;
    if(region!=="all"&&!diveFeatureRegions(feature).includes(region))return false;
    if(source!=="all"){
      const ids=String(p.Kilde_IDer||"").toLowerCase(),id=String(p.ID||feature?.id||"");
      if(source==="original"&&!diveOriginalId(id))return false;
      if(source==="local"&&!/pingvin|scarsbrook|dykkekart|reefradar/.test(ids))return false;
      if(source==="gbif"&&!/(^|;)gbif(;|$)/.test(ids))return false;
      if(source==="opendivemap"&&!ids.includes("opendivemap")&&!id.startsWith("OD"))return false;
      if(source==="osm"&&!ids.includes("openstreetmap")&&!id.startsWith("OS"))return false;
      if(source==="atlas"&&!ids.includes("underwateratlas")&&!id.startsWith("GL"))return false;
      if(source==="dykkepedia"&&!ids.includes("dykkepedia")&&!id.startsWith("NO"))return false;
    }
    if(savedOnly&&!saved?.has(String(p.ID)))return false;
    if(entry!=="all"&&!diveFeatureEntry(feature)[entry])return false;
    if(level!=="all"&&diveFeatureLevel(feature)!==level)return false;
    if(kind!=="all"&&diveFeatureKind(feature)!==kind)return false;
    if(quality!=="all"&&diveFeatureQuality(feature)!==quality)return false;
    const depth=diveFeatureMaxDepth(feature);
    if(Number.isFinite(depthLimit)&&depthLimit>=0&&(depth===null||depth>depthLimit))return false;
    if(wildlife!=="all"){
      const matches=diveFeatureWildlife(feature).some(name=>text(name).includes(wildlifeKey));
      if(excludeWildlife?matches:!matches)return false;
    }
    if(q){
      const hay=text([p.Navn,p.Alternative_navn,p.Land,p.Område,p.Kommune,p.Fylke,p.Kategori,p.Status,p.Kilde_IDer,p.Observert_dyreliv,p.Mulig_rapportert_dyreliv,p.Vrak_historie,p.Notater].join(" "));
      if(!hay.includes(q))return false;
    }
    return true;
  });
}

export function sortDiveFeatures(features,mode="name",{origin=null}={}){
  const list=[...(features||[])];
  if(mode==="global")return list.sort((a,b)=>(a.properties?.Global_rangering??Infinity)-(b.properties?.Global_rangering??Infinity)||String(a.properties?.Navn||"").localeCompare(String(b.properties?.Navn||""),"no"));
  if(mode==="depth")return list.sort((a,b)=>(diveFeatureMaxDepth(a)??Infinity)-(diveFeatureMaxDepth(b)??Infinity)||String(a.properties?.Navn||"").localeCompare(String(b.properties?.Navn||""),"no"));
  if(mode==="level"){
    const rank={P1:1,P2:2,P3:3,TECH:4,UNKNOWN:5};
    return list.sort((a,b)=>rank[diveFeatureLevel(a)]-rank[diveFeatureLevel(b)]||String(a.properties?.Navn||"").localeCompare(String(b.properties?.Navn||""),"no"));
  }
  if(mode==="quality"){
    const rank={A:1,B:2,C:3,UNKNOWN:4};
    return list.sort((a,b)=>rank[diveFeatureQuality(a)]-rank[diveFeatureQuality(b)]||String(a.properties?.Navn||"").localeCompare(String(b.properties?.Navn||""),"no"));
  }
  if(mode==="nearest"&&origin){
    return list.sort((a,b)=>{
      const da=diveDistanceKm(origin,diveFeaturePoint(a));
      const db=diveDistanceKm(origin,diveFeaturePoint(b));
      return (da??Infinity)-(db??Infinity)||String(a.properties?.Navn||"").localeCompare(String(b.properties?.Navn||""),"no");
    });
  }
  return list.sort((a,b)=>String(a.properties?.Navn||"").localeCompare(String(b.properties?.Navn||""),"no"));
}

export function diveStats(features){
  const list=features||[];
  return {
    total:list.length,
    wrecks:list.filter(f=>diveFeatureKind(f)==="wreck").length,
    nature:list.filter(f=>diveFeatureKind(f)==="nature").length,
    withDepth:list.filter(f=>diveFeatureMaxDepth(f)!==null).length,
    withCoordinates:list.filter(f=>diveFeaturePoint(f)!==null).length,
    unverifiedCoordinates:list.filter(f=>diveCoordinateAssessment(f).status==="unverified").length,
    withWildlife:list.filter(f=>diveFeatureWildlife(f).length>0).length
  };
}
