import {t} from "./dive-i18n.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";

// The visitor's own candidate spots. Stored only in this browser: never
// published, exported with the catalog or sent anywhere.
export const DIVE_SPOTS_KEY="folknettside.dive-own-spots.v1";
const MAX=500;
export function validDiveSpot(value){
  return Boolean(value)&&typeof value==="object"&&typeof value.id==="string"&&value.id.length>0&&value.id.length<=80&&
    typeof value.name==="string"&&value.name.trim().length>0&&value.name.length<=80&&
    Number.isFinite(value.lat)&&Math.abs(value.lat)<=90&&Number.isFinite(value.lon)&&Math.abs(value.lon)<=180&&
    (value.depth===null||(Number.isFinite(value.depth)&&value.depth>=0));
}
export function readDiveSpots(storage){
  try{
    const rows=JSON.parse(storage.getItem(DIVE_SPOTS_KEY)||"[]");
    return Array.isArray(rows)?rows.filter(validDiveSpot).slice(0,MAX):[];
  }catch{return []}
}
const write=(storage,rows)=>{storage.setItem(DIVE_SPOTS_KEY,JSON.stringify(rows));return rows};
export function addDiveSpot(storage,{name,lat,lon,depth=null},id=crypto.randomUUID()){
  const spot={id,name:String(name||"").trim().slice(0,80),lat:Number(lat),lon:Number(lon),depth:Number.isFinite(depth)?depth:null};
  if(!validDiveSpot(spot))throw new Error(t("Gi punktet et navn.","Give the spot a name."));
  const rows=readDiveSpots(storage);
  if(rows.length>=MAX)throw new Error(t("Du har lagret for mange punkter.","Too many saved spots."));
  return write(storage,[...rows,spot]);
}
export function removeDiveSpot(storage,id){return write(storage,readDiveSpots(storage).filter(row=>row.id!==id))}
