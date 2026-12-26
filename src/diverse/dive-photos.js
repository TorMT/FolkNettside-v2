import {t} from "./dive-i18n.js?v=7bda34799bc3bbf533a3fe3cf02f6203369b2e36";
import {diveFeatureKind,diveFeaturePoint} from "./dive-core.js?v=7bda34799bc3bbf533a3fe3cf02f6203369b2e36";

// Freely licensed photos from Wikimedia Commons can be shown inline. Google does
// not allow its image results to be embedded, so those open as an ordinary search.
const API="https://commons.wikimedia.org/w/api.php";
const LIMIT=6;
const cleanName=feature=>String(feature?.properties?.Navn||"").replace(/\([^)]*\)/g," ").split("/")[0].replace(/\s+/g," ").trim();
const plain=value=>String(value||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&[a-z#0-9]+;/gi," ").replace(/\s+/g," ").trim();
const safeURL=value=>{try{const url=new URL(value);return url.protocol==="https:"&&/(^|\.)wikimedia\.org$/.test(url.hostname)?url.href:null}catch{return null}};

export function divePhotoSearchLinks(feature){
  const p=feature?.properties||{},point=diveFeaturePoint(feature);
  const query=[cleanName(feature),String(p.Område||"").replace(/[/]/g," "),diveFeatureKind(feature)==="wreck"?"vrak":"dykking"].filter(Boolean).join(" ");
  const links=[{label:t("Google Bilder","Google Images"),url:`https://www.google.com/search?udm=2&q=${encodeURIComponent(query)}`}];
  if(point)links.push({label:t("Området i Google Maps","Area in Google Maps"),url:`https://www.google.com/maps/@?api=1&map_action=map&center=${point.lat}%2C${point.lon}&zoom=15&basemap=satellite`});
  return links;
}
function apiURL(params){
  return `${API}?${new URLSearchParams({action:"query",format:"json",origin:"*",prop:"imageinfo",iiprop:"url|extmetadata|mime",iiurlwidth:"320",...params})}`;
}
export function divePhotoRequests(feature){
  const point=diveFeaturePoint(feature),name=cleanName(feature),requests=[];
  // Name matches are only reliable for wrecks; site names such as "Garten" are too generic.
  if(name.length>=4&&diveFeatureKind(feature)==="wreck")
    requests.push({match:"name",url:apiURL({generator:"search",gsrnamespace:"6",gsrlimit:"4",gsrsearch:`"${name.replace(/"/g,"")}" (wreck OR shipwreck OR vrak OR ship OR skip)`})});
  if(point)for(const radius of [2500,10000])
    requests.push({match:"nearby",radius,url:apiURL({generator:"geosearch",ggsnamespace:"6",ggsprimary:"all",ggslimit:"8",ggsradius:String(radius),ggscoord:`${point.lat}|${point.lon}`})});
  return requests;
}
export function parseDivePhotos(data,request={}){
  return Object.values(data?.query?.pages||{}).sort((a,b)=>(a.index??0)-(b.index??0)).map(page=>{
    const info=page.imageinfo?.[0],meta=info?.extmetadata||{};
    const thumb=safeURL(info?.thumburl),link=safeURL(info?.descriptionurl);
    if(!thumb||!link||!/^image\/(jpeg|png|webp)$/.test(info.mime||""))return null;
    return {id:String(page.pageid),thumb,link,title:String(page.title||"").replace(/^File:/,"").replace(/\.\w+$/,"").replace(/_/g," "),
      author:plain(meta.Artist?.value).slice(0,80)||t("Ukjent fotograf","Unknown author"),license:plain(meta.LicenseShortName?.value).slice(0,40)||t("Se kilden","See source"),
      match:request.match||"nearby",radius:request.radius||null};
  }).filter(Boolean);
}
export async function fetchDivePhotos(feature,fetchImpl=fetch){
  const photos=new Map();let failures=0;
  const requests=divePhotoRequests(feature);
  for(const request of requests){
    // The wide radius is only a fallback when nothing was found close by.
    if(request.radius===10000&&[...photos.values()].some(photo=>photo.match==="nearby"))continue;
    try{
      const response=await fetchImpl(request.url,{cache:"default"});
      if(!response.ok)throw new Error(`Commons HTTP ${response.status}`);
      for(const photo of parseDivePhotos(await response.json(),request))if(!photos.has(photo.id))photos.set(photo.id,photo);
    }catch{failures++}
  }
  if(failures&&!photos.size)throw new Error("Photo lookup unavailable");
  return [...photos.values()].slice(0,LIMIT);
}
