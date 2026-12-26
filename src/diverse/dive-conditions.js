import {diveFeatureCountry,diveFeaturePoint} from "./dive-core.js?v=0f72fd757d7071649bc13fafc1f37e9228d350d3";

// Sea forecast from MET Norway (CC BY 4.0). Asked for one site at a time, on a
// tap, with at most four decimals, as their terms ask of small web pages.
export function diveConditionsUrl(feature){
  const pt=diveFeaturePoint(feature);
  if(!pt||pt.lat<50||pt.lat>82||pt.lon< -15||pt.lon>40)return null;
  const cut=value=>Math.trunc(value*1e4)/1e4;
  return `https://api.met.no/weatherapi/oceanforecast/2.0/complete?lat=${cut(pt.lat)}&lon=${cut(pt.lon)}`;
}
const range=(rows,key)=>{
  const values=rows.map(row=>row[key]).filter(value=>typeof value==="number"&&Number.isFinite(value));
  return values.length?{now:typeof rows[0][key]==="number"?rows[0][key]:null,min:Math.min(...values),max:Math.max(...values)}:null;
};
// Hourly values for the next two days, kept apart from the 24 h summary.
const hoursFrom=(data,now,pick)=>(data?.properties?.timeseries||[]).map(item=>({time:Date.parse(item?.time),...pick(item?.data?.instant?.details||{})}))
  .filter(row=>row.time>=now-36e5&&row.time<=now+48*36e5);
export function diveForecastHours(sea,wind){
  const rows=new Map();
  for(const row of [...(wind||[]),...(sea||[])])rows.set(row.time,{...rows.get(row.time),...row});
  return [...rows.values()].sort((a,b)=>a.time-b.time);
}
// The calmest three hours in daylight, judged on wind and waves alone. It says
// nothing about current or visibility, and is no advice that diving is safe.
export function calmestDiveWindow(hours,isLight){
  let best=null;
  for(let i=0;i+2<hours.length;i++){
    const part=hours.slice(i,i+3);
    if(part[2].time-part[0].time!==2*36e5||!isLight(part[0].time)||!isLight(part[2].time+36e5)||!part.every(row=>Number.isFinite(row.wind)))continue;
    const wind=Math.max(...part.map(row=>row.wind)),known=part.every(row=>Number.isFinite(row.waves)),waves=known?Math.max(...part.map(row=>row.waves)):null;
    const score=wind/10+(waves??0);
    if(!best||score<best.score-1e-9)best={score,wind,waves,from:part[0].time,to:part[2].time+36e5};
  }
  return best;
}
export function parseDiveConditions(data,now=Date.now()){
  // Only 24 hours: later steps can come from a coarser model with other values.
  const rows=(data?.properties?.timeseries||[])
    .map(item=>({time:Date.parse(item?.time),...item?.data?.instant?.details}))
    .filter(row=>Number.isFinite(row.time)&&row.time>=now-36e5&&row.time<=now+24*36e5);
  if(!rows.length)return null;
  const result={
    temperature:range(rows,"sea_water_temperature"),current:range(rows,"sea_water_speed"),
    waves:range(rows,"sea_surface_wave_height"),updated:data.properties.meta?.updated_at||null
  };
  if(!result.temperature&&!result.current&&!result.waves)return null;
  result.hours=hoursFrom(data,now,d=>({waves:d.sea_surface_wave_height,current:d.sea_water_speed,temperature:d.sea_water_temperature}));
  return result;
}
export async function fetchDiveConditions(feature,fetchImpl=fetch,now=Date.now()){
  const url=diveConditionsUrl(feature);
  if(!url)return null;
  const response=await fetchImpl(url,{cache:"default"});
  // MET answers 422 for points outside the sea model, for example lakes.
  if(response.status===422)return null;
  if(!response.ok)throw new Error(`MET HTTP ${response.status}`);
  return parseDiveConditions(await response.json(),now);
}

// Wind from the same service. Direction is where the wind comes from.
export function parseDiveWind(data,now=Date.now()){
  const rows=(data?.properties?.timeseries||[]).map(item=>({time:Date.parse(item?.time),speed:item?.data?.instant?.details?.wind_speed,from:item?.data?.instant?.details?.wind_from_direction}))
    .filter(row=>row.time>=now-36e5&&row.time<=now+24*36e5&&Number.isFinite(row.speed)&&Number.isFinite(row.from));
  if(!rows.length)return null;
  const side=row=>({speed:row.speed,time:row.time,from:["N","NE","E","SE","S","SW","W","NW"][Math.round(row.from/45)%8]});
  return {now:side(rows[0]),strongest:side(rows.reduce((top,row)=>row.speed>top.speed?row:top)),
    hours:hoursFrom(data,now,d=>({wind:d.wind_speed,from:d.wind_from_direction}))};
}
export async function fetchDiveWind(feature,fetchImpl=fetch,now=Date.now()){
  const url=diveConditionsUrl(feature)?.replace("oceanforecast/2.0/complete","locationforecast/2.0/compact");
  if(!url)return null;
  const response=await fetchImpl(url,{cache:"default"});
  if(!response.ok)throw new Error(`MET HTTP ${response.status}`);
  return parseDiveWind(await response.json(),now);
}

// Access bans in nature reserves, from Miljødirektoratet (NLOD 2.0).
export const RESTRICTION_DISTANCE_M=100;
export function diveRestrictionUrl(feature){
  const pt=diveFeaturePoint(feature);
  if(!pt||diveFeatureCountry(feature)!=="Norge")return null;
  return `https://kart3.miljodirektoratet.no/arcgis/rest/services/vern_restriksjonsomraader/MapServer/0/query?${new URLSearchParams({
    geometry:`${pt.lon},${pt.lat}`,geometryType:"esriGeometryPoint",inSR:"4326",distance:String(RESTRICTION_DISTANCE_M),units:"esriSRUnit_Meter",
    spatialRel:"esriSpatialRelIntersects",outFields:"navn,verneform,restriksjoner_beskrivelse,faktaark",returnGeometry:"false",f:"json"})}`;
}
const factSheet=value=>{try{const url=new URL(value);return url.protocol==="https:"&&url.hostname==="faktaark.naturbase.no"?url.href:null}catch{return null}};
export async function fetchDiveRestrictions(feature,fetchImpl=fetch){
  const url=diveRestrictionUrl(feature);
  if(!url)return [];
  const response=await fetchImpl(url,{cache:"default"});
  if(!response.ok)throw new Error(`Miljødirektoratet HTTP ${response.status}`);
  const data=await response.json();
  // ArcGIS reports errors with HTTP 200, so an error must not look like "none".
  if(data?.error||!Array.isArray(data?.features))throw new Error("Miljødirektoratet lookup failed");
  return data.features.map(({attributes:a={}})=>({name:String(a.navn||"Uten navn"),type:String(a.verneform||""),
    rule:String(a.restriksjoner_beskrivelse||"Ferdselsforbud"),link:factSheet(a.faktaark)}));
}
