import {diveCoordinateAssessment,diveSourceUrls} from "./dive-core.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";

function publicDiveFeature(feature){
  // Never silently turn source-disclaimed or invalid coordinates into
  // navigation-ready points in CSV/GeoJSON exports.
  const safe=JSON.parse(JSON.stringify(feature));
  const assessment=diveCoordinateAssessment(feature);
  safe.properties=safe.properties||{};
  safe.properties.source_urls=diveSourceUrls(safe.properties);
  if(assessment.status!=="mapped"){
    safe.geometry=null;
    safe.properties.Lat=null;
    safe.properties.Lon=null;
    safe.properties.location_status=assessment.status;
  }
  return safe;
}

function csvCell(value){
  if(value===null||value===undefined)return "";
  let text=Array.isArray(value)?value.join(" | "):String(value);
  // Reject spreadsheet formula execution when exported CSV is opened in Excel.
  // Numeric data (including legitimate negative numbers) is unaffected.
  if(typeof value!=="number"&&/^\s*[=+@-]/.test(text))text="'"+text;
  return /[",\n\r]/.test(text)?`"${text.replace(/"/g,'""')}"`:text;
}

export function diveFeaturesCSV(features=[]){
  const header=[
    "id","name","country","area","category","status","lat","lon","depth_min_m","depth_max_m",
    "source_level","data_quality","access","bottom_terrain","conditions_caveat",
    "observed_wildlife","reported_possible_wildlife","wreck_history","protection",
    "source_ids","source_urls","verified_date","global_rank","license"
  ];
  const rows=(features||[]).map(feature=>{
    const safe=publicDiveFeature(feature);
    const p=safe.properties||{};
    const coords=safe.geometry?.type==="Point"?safe.geometry.coordinates:[null,null];
    return [
      p.ID||feature?.id||"",p.Navn,p.Land||"Norge",p.Område,p.Kategori,p.Status,
      coords?.[1]??"",coords?.[0]??"",p.Dybde_min_m,p.Dybde_max_m,p.Kilde_nivå,p.Datakvalitet,
      p.Adkomst,p.Bunn_terreng,p.Strøm_fare_forbehold,p.Observert_dyreliv,p.Mulig_rapportert_dyreliv,
      p.Vrak_historie,p.Vern_kulturminne,p.Kilde_IDer,p.source_urls,p.verified_date,p.Global_rangering,p.Lisens
    ].map(csvCell).join(",");
  });
  return [header.join(","),...rows].join("\n")+"\n";
}

// Waypoints for a chart plotter or GPS. Only sites with a usable position.
export function diveFeaturesGPX(features=[]){
  const xml=value=>String(value??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
  const points=(features||[]).flatMap(feature=>{
    const {point}=diveCoordinateAssessment(feature),p=feature.properties||{};
    if(!point)return [];
    const depth=[p.Dybde_min_m,p.Dybde_max_m].filter(value=>value!==null&&value!==undefined&&value!=="").join("–");
    return `  <wpt lat="${point.lat}" lon="${point.lon}"><name>${xml(p.Navn)}</name><desc>${xml([p.Kategori,depth&&`${depth} m`,"Omtrentlig posisjon"].filter(Boolean).join(", "))}</desc><type>${xml(p.Kategori)}</type></wpt>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="FolkNettside" xmlns="http://www.topografix.com/GPX/1/1">\n${points.join("\n")}\n</gpx>\n`;
}

export function diveFeaturesGeoJSON(features=[],metadata={}){
  // Export only documented filter/source metadata. GPS origin is intentionally
  // excluded even if a caller accidentally includes it in an input object.
  const filters={};
  for(const key of ["query","country","region","source","level","kind","quality","maxDepth","sort","wildlife","excludeWildlife"]){
    if(Object.hasOwn(metadata.filters||{},key))filters[key]=metadata.filters[key];
  }
  return JSON.stringify({
    type:"FeatureCollection",
    metadata:{
      exportedAt:new Date().toISOString(),
      source:metadata.source??null,
      sourceDate:metadata.sourceDate??null,
      filters,
      publicExport:true,
      records:(features||[]).length
    },
    features:(features||[]).map(publicDiveFeature)
  },null,2)+"\n";
}

export function downloadDiveText(text,filename,type){
  const blob=new Blob([text],{type});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=filename;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),0);
}
