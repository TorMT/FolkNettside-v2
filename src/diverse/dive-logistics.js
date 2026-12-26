import {diveDistanceKm,diveFeatureCountry,diveFeaturePoint} from "./dive-core.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";

const norwegianPoint=feature=>diveFeatureCountry(feature)==="Norge"?diveFeaturePoint(feature):null;

// --- Parking areas (43) and rest areas (39) from Statens vegvesen's national
// road database, NVDB (NLOD). WGS84 answers come as "latitude longitude".
export const PARKING_RADIUS_M=1000;
const ROAD_TYPES=[43,39];
export function diveParkingRequests(feature){
  const pt=norwegianPoint(feature);
  if(!pt)return [];
  const dLat=PARKING_RADIUS_M/111320,dLon=dLat/Math.cos(pt.lat*Math.PI/180);
  const box=[pt.lon-dLon,pt.lat-dLat,pt.lon+dLon,pt.lat+dLat].map(value=>value.toFixed(5)).join(",");
  return ROAD_TYPES.map(type=>({type,url:`https://nvdbapiles.atlas.vegvesen.no/vegobjekter/api/v4/vegobjekter/${type}?kartutsnitt=${box}&srid=4326&inkluder=lokasjon,egenskaper&antall=200`}));
}
export function parseDiveParking(data,type,origin){
  if(!Array.isArray(data?.objekter))throw new Error("NVDB answer not understood");
  return data.objekter.map(item=>{
    const match=/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/.exec(String(item?.lokasjon?.geometri?.wkt||""));
    if(!match)return null;
    const lat=Number(match[1]),lon=Number(match[2]),km=diveDistanceKm(origin,{lat,lon});
    if(km===null||km*1000>PARKING_RADIUS_M)return null;
    const prop=name=>item.egenskaper?.find(row=>row?.navn===name)?.verdi;
    const spaces=Number(prop("Antall parkeringsplasser små kjt."));
    return {id:`${type}-${item.id}`,lat,lon,distance:Math.round(km*1000),rest:type===39,
      name:String(prop("Navn")||item.lokasjon?.adresser?.[0]?.navn||"").slice(0,80),kind:type===39?"Rasteplass":String(prop("Type")||"Parkeringsområde").slice(0,80),
      spaces:Number.isFinite(spaces)&&spaces>0?spaces:null};
  }).filter(Boolean);
}
export async function fetchDiveParking(feature,fetchImpl=fetch){
  const origin=diveFeaturePoint(feature);
  const lists=await Promise.all(diveParkingRequests(feature).map(async({type,url})=>{
    const response=await fetchImpl(url,{cache:"default"});
    if(!response.ok)throw new Error(`NVDB HTTP ${response.status}`);
    return parseDiveParking(await response.json(),type,origin);
  }));
  return lists.flat().sort((a,b)=>a.distance-b.distance);
}
export const directionsUrl=({lat,lon})=>`https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lon}&travelmode=driving`;
export const parkingSearchUrl=({lat,lon})=>`https://www.google.com/maps/search/parkering/@${lat},${lon},15z`;

// --- High and low water from Kartverket (CC BY 4.0).
export function diveTideUrl(feature,now=Date.now()){
  const pt=norwegianPoint(feature);
  // Lakes, rivers and caves (Innland_km) have no tide.
  if(!pt||feature.properties?.Innland_km)return null;
  const stamp=time=>new Date(time).toISOString().slice(0,16);
  return `https://vannstand.kartverket.no/tideapi.php?${new URLSearchParams({lat:pt.lat.toFixed(4),lon:pt.lon.toFixed(4),fromtime:stamp(now),totime:stamp(now+30*36e5),
    datatype:"tab",refcode:"cd",lang:"en",interval:"60",dst:"0",tzone:"0",tide_request:"locationdata"})}`;
}
export function parseDiveTide(xml){
  const attribute=(tag,name)=>new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1]??null;
  return [...String(xml||"").matchAll(/<waterlevel\b[^>]*>/g)].map(([tag])=>({
    time:Date.parse(attribute(tag,"time")),level:Math.round(Number(attribute(tag,"value"))),high:attribute(tag,"flag")==="high"
  })).filter(row=>Number.isFinite(row.time)&&Number.isFinite(row.level));
}
export async function fetchDiveTide(feature,fetchImpl=fetch,now=Date.now()){
  const url=diveTideUrl(feature,now);
  if(!url)return [];
  const response=await fetchImpl(url,{cache:"default"});
  if(!response.ok)throw new Error(`Kartverket HTTP ${response.status}`);
  return parseDiveTide(await response.text());
}

// --- Sunrise and sunset, computed locally (accurate to a few minutes).
export function diveDaylight({lat,lon},now=Date.now()){
  const rad=Math.PI/180,day=Math.round(now/864e5-10957.5-.0009+lon/360);
  const noon=day+.0009-lon/360,M=(357.5291+.98560028*noon)%360;
  const C=1.9148*Math.sin(M*rad)+.02*Math.sin(2*M*rad)+.0003*Math.sin(3*M*rad),L=(M+C+282.9372)%360;
  const transit=noon+.0053*Math.sin(M*rad)-.0069*Math.sin(2*L*rad);
  const dec=Math.asin(Math.sin(L*rad)*Math.sin(23.44*rad));
  const cos=(Math.sin(-.833*rad)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec));
  if(cos>1)return {state:"dark"};
  if(cos< -1)return {state:"light"};
  const half=Math.acos(cos)/rad/360,time=value=>Math.round((value+10957.5)*864e5);
  return {state:"normal",sunrise:time(transit-half),sunset:time(transit+half)};
}

// Degrees and decimal minutes, the form a rescue centre and a chart plotter use.
export function divePositionText({lat,lon}){
  const part=(value,width,signs)=>{
    const total=Math.round(Math.abs(value)*6e4),degrees=Math.floor(total/6e4);
    return `${String(degrees).padStart(width,"0")}° ${((total-degrees*6e4)/1e3).toFixed(3).padStart(6,"0")}′ ${value<0?signs[1]:signs[0]}`;
  };
  return `${part(lat,2,"NS")}, ${part(lon,3,"EW")}`;
}
export const diveShopSearchUrl=({lat,lon})=>`https://www.google.com/maps/search/${encodeURIComponent("dykkersenter")}/@${lat},${lon},10z`;
const REPOSITORY="https://github.com/TorMT/FolkNettside-v2";
export function diveCorrectionUrl(feature,href){
  const p=feature?.properties||{},id=String(p.ID||"");
  return `${REPOSITORY}/issues/new?${new URLSearchParams({title:`Dykkekart: ${String(p.Navn||"").slice(0,120)} (${id})`,
    body:`${diveShareUrl(id,href)}\n\nHva er feil eller mangler (dybde, posisjon, adkomst ...)?\n\n\nHvor har du det fra?\n`})}`;
}

// --- Saved sites. Only in this browser, never sent anywhere.
export const DIVE_FAVOURITES_KEY="folknettside.dive-favourites.v1";
export function readDiveFavourites(storage){
  try{const rows=JSON.parse(storage?.getItem(DIVE_FAVOURITES_KEY)||"[]");return new Set(Array.isArray(rows)?rows.filter(id=>typeof id==="string"&&id.length<=80):[])}catch{return new Set()}
}
export function toggleDiveFavourite(storage,id){
  const saved=readDiveFavourites(storage);
  if(!saved.delete(id))saved.add(id);
  storage.setItem(DIVE_FAVOURITES_KEY,JSON.stringify([...saved]));
  return saved;
}
export function diveShareUrl(id,href){
  const url=new URL(href);
  url.search="";url.searchParams.set("dive",id);url.hash="#/diverse/diving";
  return url.href;
}
