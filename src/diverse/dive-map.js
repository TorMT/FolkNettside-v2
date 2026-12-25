import {fetchDiveBathymetry} from "./dive-bathymetry.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {loadDiveCatalog} from "./dive-catalog.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {mountDiveLog} from "./dive-log.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {diveCoordinateAssessment,diveDistanceKm,diveFeatureCountry,diveFeatureKind,diveFeatureLevel,diveFeatureMaxDepth,diveFeaturePoint,diveFeatureQuality,diveFeatureWildlife,diveNeighbours,divePlaceLabel,diveSourceUrls,diveStats,diveWildlifeIndex,filterDiveFeatures,sortDiveFeatures} from "./dive-core.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {diveFeaturesCSV,diveFeaturesGeoJSON,downloadDiveText} from "./dive-export.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {addDiveSpot,readDiveSpots,removeDiveSpot} from "./dive-own-spots.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {divePhotoSearchLinks,fetchDivePhotos} from "./dive-photos.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {fetchDiveSpecies} from "./dive-species.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {RESTRICTION_DISTANCE_M,diveConditionsUrl,diveRestrictionUrl,fetchDiveConditions,fetchDiveRestrictions,fetchDiveWind} from "./dive-conditions.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {PARKING_RADIUS_M,directionsUrl,diveDaylight,diveParkingRequests,diveShareUrl,diveTideUrl,fetchDiveParking,fetchDiveTide,parkingSearchUrl,readDiveFavourites,toggleDiveFavourite} from "./dive-logistics.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {diveMapLegendHTML,diveMarkerClass,diveMarkerHTML} from "./dive-marker-icons.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}
function ensureLeafletCSS(){
  if(document.querySelector('link[data-leaflet-css]'))return;
  const link=document.createElement("link");
  link.rel="stylesheet";
  link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  link.dataset.leafletCss="1";
  document.head.append(link);
}
function sourceLinks(properties){
  return diveSourceUrls(properties).map((url,index)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Source ${index+1}</a>`).join("");
}
// Depth as on a sea chart: tinted bands, with the documented range marked on top.
function depthScaleHTML(min,max){
  if(min===null&&max===null)return '<p class="dive-depth-none">No documented depth.</p>';
  const from=min??0,to=max??min,end=Math.max(40,Math.ceil(to/10)*10),at=value=>(100*value/end).toFixed(1);
  const step=end>80?20:10,ticks=[];
  for(let depth=0;depth<=end;depth+=step)ticks.push(`<span style="left:${at(depth)}%">${depth}</span>`);
  const label=max===null?`From ${from} m`:from===to?`${to} m`:min===null?`Down to ${to} m`:`${from}–${to} m`;
  return `<div class="dive-depth-scale"><strong>${label}</strong><div class="dive-depth-bar" style="--ten:${(1000/end).toFixed(2)}%" aria-hidden="true"><i style="left:${at(from===to?0:from)}%;width:${at(from===to?to:to-from)}%"></i></div><div class="dive-depth-ticks" aria-hidden="true">${ticks.join("")}</div></div>`;
}
// Standard sentences that an import put on hundreds of sites. They belong with the
// source information; shown as warnings they would teach people to skip the real ones.
const STANDARD_TEXT=/^(Få lokal vurdering av strøm|Strøm og sikkerhetsforhold ikke lokalt|Sjekk lokale strømforhold|Ingen særskilt fare|Dybde, nivå og adkomst er hentet fra Dykkepedias|Faktiske punktdata fra ekstern katalog)/;
const LEVEL_NAMES={P1:"Level 1",P2:"Level 2",P3:"Level 3",TECH:"Technical",UNKNOWN:"Unrated"};
function featureDetail(feature,{origin=null}={}){
  const p=feature.properties||{};
  const depthMin=p.Dybde_min_m!==null&&p.Dybde_min_m!==undefined&&p.Dybde_min_m!==""&&Number.isFinite(Number(p.Dybde_min_m))?Number(p.Dybde_min_m):null;
  const depthMax=diveFeatureMaxDepth(feature);
  const coordinate=diveCoordinateAssessment(feature),point=coordinate.point;
  const distance=origin&&point?diveDistanceKm(origin,point):null;
  const wildlife=diveFeatureWildlife(feature),level=diveFeatureLevel(feature),country=diveFeatureCountry(feature);
  const standard=text=>STANDARD_TEXT.test(String(text||"").trim());
  const caution=String(p.Strøm_fare_forbehold||""),notes=String(p.Notater||"");
  const fact=(name,value)=>value?`<div><dt>${name}</dt><dd>${value}</dd></div>`:"";
  const place=[divePlaceLabel(feature),country==="Norge"?"":country].filter((name,index,all)=>name&&all.indexOf(name)===index).join(", ");
  return `<article class="dive-detail">
    <header class="dive-detail-head"><h2 tabindex="-1">${esc(p.Navn||"Unnamed site")}</h2><p>${esc(place)}</p></header>
    <div class="dive-detail-meta"><span>${diveFeatureKind(feature)==="wreck"?"Wreck":"Nature dive"}</span><span>${LEVEL_NAMES[level]||esc(level)}</span>${distance===null?"":`<span>${distance.toFixed(1)} km away</span>`}</div>
    ${depthScaleHTML(depthMin,depthMax)}
    ${coordinate.status==="unverified"?`<p class="dive-notice">Unverified source coordinate. The site is left off the map and exports until someone confirms the position.</p>`:""}
    ${coordinate.status==="invalid"?`<p class="dive-notice">Invalid coordinates. The site is left off the map.</p>`:""}
    ${caution&&!standard(caution)?`<p class="dive-notice"><b>Conditions:</b> ${esc(caution)}</p>`:""}
    <dl class="dive-facts">${fact("Access",esc(p.Adkomst))}${fact("Bottom",esc(p.Bunn_terreng))}${fact("Wreck",esc(p.Vrak_historie))}${fact("Protection",esc(p.Vern_kulturminne))}${fact("Wildlife seen",esc(p.Observert_dyreliv))}${fact("Wildlife reported",esc(p.Mulig_rapportert_dyreliv))}${fact("Notes",standard(notes)?"":esc(notes))}${fact("World ranking",p.Global_rangering?`#${esc(p.Global_rangering)}, an editorial list and not a safety score`:"")}${fact("Seabed at the pin",Number.isFinite(p.Estimert_bunndyp_m)?`~${esc(p.Estimert_bunndyp_m)} m, model: ${esc(p.Dybdeestimat_kilde||"unspecified")}. Not a dive depth.`:"")}</dl>
    ${wildlife.length?`<div class="dive-wildlife-tags">${wildlife.slice(0,12).map(item=>`<span>${esc(item)}</span>`).join("")}</div>`:""}
    ${!depthMax&&point&&country==="Norge"?'<div class="dive-depth-estimate"><button class="btn" type="button" data-dive-depth-estimate>Estimate seabed depth at the pin</button><p data-dive-depth-result>From the EMODnet model. This is not the depth of the dive.</p></div>':""}
    <div class="dive-about-data">
      ${country==="Norge"?'<p class="dive-emergency"><b>Emergency in Norway</b> <a href="tel:113">113</a> medical, <a href="tel:120">120</a> at sea (VHF 16)</p>':""}
      <details><summary>Sources and data quality</summary>
        <dl class="dive-facts">${fact("Category",esc(p.Kategori))}${fact("Status",esc(p.Status))}${fact("Notes",standard(notes)?esc(notes):"")}${fact("Conditions",standard(caution)?esc(caution):"")}${fact("Quality",esc(p.Datakvalitet||"Not set"))}${fact("Checked",esc(p.verified_date||"Unknown"))}${fact("Licence",esc(p.Lisens))}</dl>
        <div class="dive-source-links">${sourceLinks(p)}</div>
      </details>
      <div class="dive-source-links dive-photo-links"><span>More pictures:</span>${divePhotoSearchLinks(feature).map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join("")}</div>
    </div>
  </article>`;
}

function photoGalleryHTML(photos){
  if(!photos.length)return '<p>No free photos found for this place. Try the Google links above.</p>';
  const wide=photos.some(photo=>photo.radius===10000);
  return `<div class="dive-photo-grid">${photos.map(photo=>`<figure><a href="${esc(photo.link)}" target="_blank" rel="noopener noreferrer"><img src="${esc(photo.thumb)}" alt="${esc(photo.title)}" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${photo.match==="name"?"Name match":"Nearby"} · ${esc(photo.author)} · ${esc(photo.license)}</figcaption></figure>`).join("")}</div>
    <p>Wikimedia Commons. Nearby photos show the area${wide?" within 10 km":""}, not necessarily the dive site; name matches can be another ship.</p>`;
}

const localTime=(time,day=false)=>new Intl.DateTimeFormat("nb-NO",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",...(day?{weekday:"short"}:{})}).format(time);
function parkingHTML(list,point){
  const links=`<p><a href="${esc(directionsUrl(point))}" target="_blank" rel="noopener noreferrer">Drive to the site</a> · <a href="${esc(parkingSearchUrl(point))}" target="_blank" rel="noopener noreferrer">Search parking in Google Maps</a></p>`;
  if(!list.length)return `<p>No parking or rest area registered within ${PARKING_RADIUS_M} m. There may still be somewhere to park.</p>${links}`;
  return `<ul class="dive-species-list">${list.slice(0,8).map(item=>`<li><a href="${esc(directionsUrl(item))}" target="_blank" rel="noopener noreferrer">${esc(item.kind)}${item.name?` · ${esc(item.name)}`:""}</a><span>${item.distance} m${item.spaces?` · ${item.spaces} spaces`:""}</span></li>`).join("")}</ul>${links}
    <p>Marked P on the map. Straight-line distance. Small, private and municipal places are often missing, and the register does not show fees or whether overnight or trailer parking is allowed: read the signs. Source: Statens vegvesen, NVDB (NLOD).</p>`;
}
function tideHTML(rows){
  if(!rows.length)return "<p>No tide table for this point.</p>";
  return `<ul class="dive-species-list">${rows.map(row=>`<li><span>${row.high?"High water":"Low water"} ${esc(localTime(row.time,true))}</span><span>${row.level} cm</span></li>`).join("")}</ul>
    <p>Norwegian time, above chart datum. Tide table without weather effects. Slack water in a strait can come well before or after high and low water: ask locally. Source: Kartverket (CC BY 4.0).</p>`;
}
function daylightHTML(point){
  const sun=diveDaylight(point);
  return `<p><b>Daylight today:</b> ${sun.state==="dark"?"the sun does not rise":sun.state==="light"?"the sun does not set":`${localTime(sun.sunrise)}–${localTime(sun.sunset)}`}</p>`;
}

function windHTML(wind){
  if(!wind)return "";
  return `<ul class="dive-conditions-list"><li><span>Wind</span><strong>${wind.now.speed} m/s from ${wind.now.from}</strong><span>strongest next 24 h: ${wind.strongest.speed} m/s from ${wind.strongest.from}, ${esc(localTime(wind.strongest.time,true))}</span></li></ul>`;
}

function conditionsHTML(data){
  if(!data)return "<p>MET Norway has no sea forecast for this point.</p>";
  const row=(label,item,unit)=>item?`<li><span>${label}</span><strong>${item.now??"–"} ${unit}</strong><span>next 24 h: ${item.min}–${item.max} ${unit}</span></li>`:"";
  return `<ul class="dive-conditions-list">${row("Surface temperature",data.temperature,"°C")}${row("Current",data.current,"m/s")}${row("Waves",data.waves,"m")}</ul>
    <p>Model forecast from <a href="https://www.met.no/" target="_blank" rel="noopener noreferrer">MET Norway</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>) for the nearest sea point. It does not resolve narrow straits, harbours or local tidal currents. Never use it to judge a tidal dive such as Saltstraumen.</p>`;
}
function restrictionsHTML(list){
  if(!list.length)return `<p>No access ban registered within ${RESTRICTION_DISTANCE_M} m of the map pin. Other local rules and signs still apply.</p>`;
  return `<ul class="dive-restriction-list">${list.map(item=>`<li><strong>${esc(item.name)}</strong> ${esc(item.type)}<br>${esc(item.rule)}${item.link?` <a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">Fact sheet</a>`:""}</li>`).join("")}</ul>
    <p>Within ${RESTRICTION_DISTANCE_M} m of the map pin. Dates are day.month. Some bans cover land only; read the fact sheet before you go. Source: Miljødirektoratet (NLOD 2.0).</p>`;
}

function speciesHTML({species,radius,partial}){
  const caveat="Records from GBIF, including Norwegian Artsobservasjoner, since 1980. They can be caught, washed ashore or misplaced, so a record is not a promise of a sighting.";
  if(!species.length)return `<p>No marine species recorded within ${radius} m of the map pin. That usually means nobody has reported any.</p>`;
  const row=item=>`<li><a href="https://www.gbif.org/species/${esc(item.key)}" target="_blank" rel="noopener noreferrer">${item.norwegian?`${esc(item.norwegian)} <i>${esc(item.name)}</i>`:`<i>${esc(item.name)}</i>`}</a><span>${item.count}×${item.lastYear?` · last ${item.lastYear}`:""}</span></li>`;
  const top=species.slice(0,12),rest=species.slice(12);
  return `<p>${species.length} species within ${radius} m of the map pin${partial?" (from a sample of the records)":""}.</p>
    <ul class="dive-species-list">${top.map(row).join("")}</ul>
    ${rest.length?`<details><summary>Show ${rest.length} more</summary><ul class="dive-species-list">${rest.map(row).join("")}</ul></details>`:""}
    <p>${caveat}</p>`;
}

// Kartverket's nautical raster chart (soundings and depth contours), Norway only.
const SEA_CHART_URL="https://cache.kartverket.no/v1/wmts/1.0.0/sjokartraster/default/webmercator/{z}/{y}/{x}.png";
const SEA_CHART_BOUNDS=[[57.6,3.7],[71.6,32]];

const EMPTY_DETAIL='<div class="dive-empty"><strong>Select a site</strong><span>Tap a marker on the map or a name in the list.</span></div>';
const ICONS={back:'<path d="m15 5-7 7 7 7"/>',filter:'<path d="M4 7h16M7 12h10M10 17h4"/>'};
const icon=name=>`<svg class="dive-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
export function diveMapHTML(){
  return `<main class="dive-page dive-app" data-view="list" data-sheet="half">
    <section class="dive-top" aria-label="Search">
      <div class="dive-title"><button class="dive-icon-button" type="button" data-go-diverse aria-label="Back to Diverse">${icon("back")}</button><h1>Dive map</h1></div>
      <div class="dive-search"><label><span class="dive-sr">Search dive sites</span><input id="dive-query" type="search" placeholder="Search dive sites" autocomplete="off" enterkeyhint="search"></label>
        <button class="dive-filter-toggle" id="dive-filter-toggle" type="button" aria-expanded="false" aria-controls="dive-filters">${icon("filter")}<span>Filters</span><b id="dive-more-count" hidden></b></button></div>
      <div class="dive-chips" role="group" aria-label="Quick filters">
        <button class="dive-chip" id="dive-locate" type="button" aria-describedby="dive-location-status">Near me</button>
        <button class="dive-chip" type="button" data-chip="dive-kind" data-value="wreck">Wrecks</button>
        <button class="dive-chip" type="button" data-chip="dive-entry" data-value="shore">Shore</button>
        <button class="dive-chip" type="button" data-chip="dive-entry" data-value="boat">Boat</button>
        <button class="dive-chip" type="button" data-chip="dive-saved" data-value="saved">Saved</button>
        <button class="dive-chip dive-chip-link" id="dive-log-open" type="button">My dive log</button>
      </div>
      <p class="dive-location-status" id="dive-location-status" role="status" aria-live="polite">Optional: location is requested only if you tap the button. Used locally for straight-line distances; not saved or exported.</p>
    </section>
    <section class="dive-filters" id="dive-filters" aria-label="Filters" hidden>
      <div class="dive-filter-grid">
        <label><span>Country</span><select id="dive-country"><option value="all">All countries</option></select></label>
        <label><span>County or area</span><select id="dive-region"><option value="all">All regions</option></select></label>
        <label><span>Type</span><select id="dive-kind"><option value="all">Any</option><option value="nature">Nature</option><option value="wreck">Wreck</option></select></label>
        <label><span>Entry</span><select id="dive-entry"><option value="all">Shore or boat</option><option value="shore">Shore dive</option><option value="boat">Boat dive</option></select></label>
        <label><span>Level</span><select id="dive-level"><option value="all">All</option><option>P1</option><option>P2</option><option>P3</option><option value="TECH">Technical</option><option value="UNKNOWN">Unrated</option></select></label>
        <label><span>Deepest point, up to (m)</span><input id="dive-depth" type="number" min="0" step="1" placeholder="m"></label>
        <label><span>Wildlife</span><select id="dive-wildlife"><option value="all">All species</option></select></label>
        <label><span>Show sites</span><select id="dive-wildlife-mode"><option value="include">With this species</option><option value="exclude">Without this species</option></select></label>
        <label><span>Saved</span><select id="dive-saved"><option value="all">All sites</option><option value="saved">My saved sites</option></select></label>
        <label><span>Data quality</span><select id="dive-quality"><option value="all">All</option><option value="A">A, strongest</option><option value="B">B, usable</option><option value="C">C, verify first</option></select></label>
        <label><span>Source</span><select id="dive-source"><option value="all">All sources</option><option value="original">Trondheim master</option><option value="local">Local guides / Dykkekart.no</option><option value="dykkepedia">Dykkepedia</option><option value="gbif">Divers' species records (GBIF)</option><option value="opendivemap">OpenDiveMap</option><option value="osm">OpenStreetMap / Dive Vibe</option><option value="atlas">World ranking</option></select></label>
      </div>
      <p class="dive-filter-note">Depths are what the sources report for a site. They are not dive plans. Positions can be approximate: check access, conditions and rules locally before you dive.</p>
      <div class="dive-export-actions"><span>Download this selection</span><button class="btn" type="button" id="dive-export-csv">CSV</button><button class="btn" type="button" id="dive-export-geojson">GeoJSON</button></div>
      <p class="dive-filter-note">OpenDiveMap and OpenStreetMap-derived data © contributors (ODbL 1.0). Each site lists its own sources.</p>
      <p class="dive-filter-note" id="dive-stats-more"></p>
      <div class="dive-filter-actions"><button class="btn" id="dive-reset" type="button">Clear filters</button><button class="btn primary" id="dive-filter-done" type="button">Show sites</button></div>
    </section>
    <div class="dive-map-panel"><div id="dive-map-canvas" aria-label="Dive sites map"></div><button class="btn dive-depth-toggle" id="dive-depth-toggle" type="button" aria-pressed="false" disabled>Depth chart</button>${diveMapLegendHTML()}<div id="dive-map-note" class="dive-map-note">Map loading…</div></div>
    <section class="dive-sheet" aria-label="Dive sites">
      <button class="dive-sheet-handle" id="dive-sheet-handle" type="button" aria-label="Resize the panel"><i aria-hidden="true"></i><span id="dive-sheet-label">Dive sites</span></button>
      <div class="dive-list-panel">
        <div class="dive-list-head"><div class="dive-stats" id="dive-stats" aria-live="polite">Loading dive sites…</div><label class="dive-sort"><span class="dive-sr">Sort by</span><select id="dive-sort"><option value="name">Sort: Name</option><option value="depth">Depth</option><option value="level">Level</option><option value="quality">Evidence quality</option><option value="nearest">Nearest me</option><option value="global">World ranking</option></select></label></div>
        <div id="dive-list" class="dive-list"></div>
      </div>
      <aside class="dive-side" aria-label="Site details"><button class="dive-back" type="button" data-dive-close>${icon("back")}All sites</button><div class="dive-inspector" id="dive-inspector">${EMPTY_DETAIL}</div></aside>
      <section class="dive-log-panel" aria-label="My dive log"><button class="dive-back" type="button" data-dive-close>${icon("back")}All sites</button><h2>My dive log</h2><div id="dive-log-root"></div></section>
    </section>
  </main>`;
}

export async function mountDiveMap(root,{dataUrl="./data/diving/trondheim-sites.geojson",onBack=()=>{},leaflet=null,geolocation=globalThis.navigator?.geolocation,storage=null,photoFetch=(...args)=>fetch(...args),speciesFetch=(...args)=>fetch(...args),conditionsFetch=(...args)=>fetch(...args),siteId=new URLSearchParams(globalThis.location?.search||"").get("dive")}={}){
  let disposed=false;
  let map=null;
  let layer=null;
  let dotLayer=null;
  let dotRenderer=null;
  let seaChart=null;
  let spotLayer=null;
  let parkLayer=null;
  let chartOn=false;
  try{storage??=globalThis.localStorage}catch{storage=null}
  let saved=readDiveFavourites(storage);
  // Every mapped site gets a light canvas dot; full SVG pins (DOM elements) are
  // drawn for the sites inside the current view, at most PIN_LIMIT at a time.
  const PIN_LIMIT=300;
  let mappedVisible=[];
  let locating=false;
  let locationRequestId=0;
  const state={query:"",level:"all",kind:"all",quality:"all",maxDepth:"",wildlife:"all",excludeWildlife:false,sort:"name",country:"Norge",region:"all",source:"all",pageSize:200,selected:null,origin:null,entry:"all",savedOnly:false,saved};
  const data=await loadDiveCatalog(dataUrl);
  const features=data.features||[];
  const diveLog=mountDiveLog(root.querySelector("#dive-log-root"));
  let currentVisible=features;
  const elements={
    query:root.querySelector("#dive-query"),country:root.querySelector("#dive-country"),region:root.querySelector("#dive-region"),source:root.querySelector("#dive-source"),level:root.querySelector("#dive-level"),kind:root.querySelector("#dive-kind"),quality:root.querySelector("#dive-quality"),
    depth:root.querySelector("#dive-depth"),wildlife:root.querySelector("#dive-wildlife"),wildlifeMode:root.querySelector("#dive-wildlife-mode"),sort:root.querySelector("#dive-sort"),entry:root.querySelector("#dive-entry"),saved:root.querySelector("#dive-saved"),locate:root.querySelector("#dive-locate"),stats:root.querySelector("#dive-stats"),
    list:root.querySelector("#dive-list"),inspector:root.querySelector("#dive-inspector"),map:root.querySelector("#dive-map-canvas"),
    note:root.querySelector("#dive-map-note"),depthToggle:root.querySelector("#dive-depth-toggle"),locationStatus:root.querySelector("#dive-location-status"),csv:root.querySelector("#dive-export-csv"),geojson:root.querySelector("#dive-export-geojson")
  };
  root.querySelector("[data-go-diverse]")?.addEventListener("click",onBack);
  // Layout: on a phone the list and details live in a sheet over the map; on a
  // computer they are columns beside it. data-view and data-sheet drive the CSS.
  const app=root.querySelector(".dive-app"),sheet=root.querySelector(".dive-sheet"),handle=root.querySelector("#dive-sheet-handle"),sheetLabel=root.querySelector("#dive-sheet-label");
  const filters=root.querySelector("#dive-filters"),filterToggle=root.querySelector("#dive-filter-toggle"),filterDone=root.querySelector("#dive-filter-done");
  const compact=()=>Boolean(globalThis.matchMedia?.("(max-width:760px)").matches);
  let listLabel="Dive sites",sizeWatch=null;
  const setSheet=size=>{if(app)app.dataset.sheet=size};
  const setView=(view,label)=>{
    if(!app)return;
    app.dataset.view=view;
    if(sheetLabel)sheetLabel.textContent=label||listLabel;
  };
  const setFilters=open=>{
    if(!filters)return;
    filters.hidden=!open;
    filterToggle?.setAttribute("aria-expanded",String(open));
    if(app)app.dataset.filters=open?"open":"";
  };
  const closeDetail=()=>{
    const last=state.selected;
    state.selected=null;
    parkLayer?.clearLayers();
    elements.inspector.innerHTML=EMPTY_DETAIL;
    setView("list");
    root.querySelectorAll(".dive-map-pin.is-selected").forEach(el=>el.classList.remove("is-selected"));
    const row=[...root.querySelectorAll("[data-dive-id]")].find(node=>node.dataset.diveId===last);
    row?.classList.remove("selected");
    row?.focus({preventScroll:compact()});
  };
  filterToggle?.addEventListener("click",()=>setFilters(filters.hidden));
  filterDone?.addEventListener("click",()=>{setFilters(false);filterToggle?.focus()});
  root.querySelectorAll("[data-dive-close]").forEach(button=>button.addEventListener("click",closeDetail));
  root.querySelector("#dive-log-open")?.addEventListener("click",()=>{setFilters(false);setView("log","My dive log");setSheet("full")});
  root.querySelectorAll("[data-chip]").forEach(chip=>chip.addEventListener("click",()=>{
    const field=root.querySelector(`#${chip.dataset.chip}`);
    field.value=field.value===chip.dataset.value?"all":chip.dataset.value;
    field.dispatchEvent(new Event("change",{bubbles:true}));
  }));
  app?.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||event.defaultPrevented)return;
    if(filters&&!filters.hidden){setFilters(false);filterToggle?.focus()}
    else if(app.dataset.view!=="list")closeDetail();
  });
  elements.query?.addEventListener("focus",()=>{if(compact()){setView("list");setSheet("full")}});
  const sheetSizes=()=>{
    const height=app.clientHeight,top=root.querySelector(".dive-top")?.offsetHeight||0;
    return {peek:64,half:Math.round(height*.44),full:height-top-14};
  };
  let drag=null;
  handle?.addEventListener("pointerdown",event=>{
    if(!compact())return;
    drag={y:event.clientY,height:sheet.offsetHeight,moved:false};
    handle.setPointerCapture?.(event.pointerId);
  });
  handle?.addEventListener("pointermove",event=>{
    if(!drag)return;
    const change=drag.y-event.clientY;
    if(Math.abs(change)>6)drag.moved=true;
    if(!drag.moved)return;
    const {peek,full}=sheetSizes();
    sheet.style.transition="none";
    sheet.style.height=`${Math.min(full,Math.max(peek,drag.height+change))}px`;
  });
  const endDrag=()=>{
    if(!drag)return;
    const {moved,height:before}=drag,height=sheet.offsetHeight;
    drag=null;
    sheet.style.transition=sheet.style.height="";
    if(!moved)return;
    handle.dataset.dragged="1";setTimeout(()=>delete handle.dataset.dragged,0);
    const sizes=sheetSizes(),order=["peek","half","full"];
    // A short flick still moves one step in the direction of the finger.
    let next=order.reduce((best,name)=>Math.abs(sizes[name]-height)<Math.abs(sizes[best]-height)?name:best);
    if(next===app.dataset.sheet&&Math.abs(height-before)>30)next=order[Math.min(2,Math.max(0,order.indexOf(next)+Math.sign(height-before)))];
    setSheet(next);
  };
  handle?.addEventListener("pointerup",endDrag);handle?.addEventListener("pointercancel",endDrag);
  handle?.addEventListener("click",()=>{if(!handle.dataset.dragged)setSheet(app.dataset.sheet==="half"?"full":"half")});
  // The part of the map that the search field and the sheet cover on a phone.
  const mapInsets=()=>{
    if(!app||!compact())return {top:0,bottom:0};
    return {top:(root.querySelector(".dive-top")?.offsetHeight||0)+10,bottom:Math.min(sheetSizes()[app.dataset.sheet]||0,sheetSizes().half)};
  };
  const centreOn=(point,zoom)=>{
    const {top,bottom}=mapInsets(),target=[point.lat,point.lon];
    if(!top&&!bottom||typeof map.project!=="function"){map.setView(target,zoom,{animate:true});return}
    map.setView(map.unproject(map.project(target,zoom).add([0,(bottom-top)/2]),zoom),zoom,{animate:true});
  };
  const countryCounts=new Map();
  for(const feature of features){const name=diveFeatureCountry(feature);countryCounts.set(name,(countryCounts.get(name)||0)+1);}
  const countryNames=[...countryCounts.keys()].sort((a,b)=>a==="Norge"?-1:b==="Norge"?1:a.localeCompare(b,"no"));
  elements.country?.insertAdjacentHTML("beforeend",
    countryNames.map(name=>`<option value="${esc(name)}">${esc(name)} (${countryCounts.get(name)})</option>`).join(""));
  if(elements.country)elements.country.value=countryCounts.has("Norge")?"Norge":"all";
  state.country=elements.country?.value||"all";
  const refreshRegions=()=>{
    if(!elements.region)return;
    const relevant=features.filter(f=>state.country==="all"||diveFeatureCountry(f)===state.country);
    if(state.country==="Norge"){
      const counties=new Map();
      for(const f of relevant){
        const p=f.properties||{},county=p.Fylke||"",row=counties.get(county)||{total:0,towns:new Map()};
        row.total++;
        if(p.Kommune)row.towns.set(p.Kommune,(row.towns.get(p.Kommune)||0)+1);
        counties.set(county,row);
      }
      const byName=([a],[b])=>!a-!b||a.localeCompare(b,"no");
      elements.region.innerHTML='<option value="all">All counties</option>'+[...counties].sort(byName).map(([county,row])=>
        `<optgroup label="${esc(county||"Other")}"><option value="f:${esc(county)}">${county?`All of ${esc(county)}`:"County not known"} (${row.total})</option>${
          [...row.towns].sort(byName).map(([town,count])=>`<option value="k:${esc(county)}|${esc(town)}">${esc(town)} (${count})</option>`).join("")}</optgroup>`).join("");
      elements.region.value="all";
      state.region="all";
      return;
    }
    const areas=[...new Set(relevant.map(f=>String(f.properties?.Område||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"no"));
    elements.region.innerHTML='<option value="all">All regions</option>'+
      areas.map(area=>`<option value="${esc(area)}">${esc(area)}</option>`).join("");
    elements.region.value="all";
    state.region="all";
  };
  refreshRegions();
  elements.country?.addEventListener("change",event=>{
    state.country=event.currentTarget.value;state.pageSize=200;refreshRegions();render();
  });
  elements.region?.addEventListener("change",event=>{
    state.region=event.currentTarget.value;state.pageSize=200;render();
  });
  elements.source?.addEventListener("change",event=>{
    state.source=event.currentTarget.value;state.pageSize=200;render();
  });


  const markers=new Map();
  const failedNote=data.failed?.length?` ${data.failed.length} sources unavailable.`:"";
  const drawParking=list=>{
    parkLayer?.clearLayers();
    if(!parkLayer)return;
    for(const item of list.slice(0,30)){
      window.L.marker([item.lat,item.lon],{icon:window.L.divIcon({className:"dive-parking-marker",html:"<span>P</span>",iconSize:[26,26],iconAnchor:[13,13]}),keyboard:true,title:`Parkering ${item.distance} m`})
        .bindPopup(`<strong>${esc(item.kind)}</strong><br>${item.name?`${esc(item.name)}<br>`:""}${item.distance} m from the dive site${item.spaces?` · ${item.spaces} spaces`:""}<br><a href="${esc(directionsUrl(item))}" target="_blank" rel="noopener noreferrer">Drive here</a>`).addTo(parkLayer);
    }
  };
  const addSiteTools=feature=>{
    const id=String(feature?.properties?.ID??""),bar=document.createElement("div");
    if(!id)return;
    bar.className="dive-site-tools";
    bar.innerHTML='<button class="btn" type="button" data-dive-save></button><button class="btn" type="button" data-dive-share>Copy link</button><button class="btn" type="button" data-dive-log>Log a dive</button>';
    const point=diveFeaturePoint(feature);
    if(point)bar.insertAdjacentHTML("afterbegin",`<a class="btn primary" href="${esc(directionsUrl(point))}" target="_blank" rel="noopener noreferrer">Directions</a>`);
    bar.querySelector("[data-dive-log]").addEventListener("click",()=>{setView("log","My dive log");setSheet("full")});
    const save=bar.querySelector("[data-dive-save]"),share=bar.querySelector("[data-dive-share]");
    const label=()=>{save.textContent=saved.has(id)?"★ Saved":"☆ Save";save.setAttribute("aria-pressed",String(saved.has(id)))};
    label();
    save.addEventListener("click",()=>{
      try{saved=state.saved=toggleDiveFavourite(storage,id);label();if(state.savedOnly)render({fit:false})}catch{save.textContent="This browser blocks saving"}
    });
    share.addEventListener("click",async()=>{
      const url=diveShareUrl(id,location.href);
      try{await navigator.clipboard.writeText(url);share.textContent="Link copied"}catch{prompt("Copy this link",url)}
    });
    elements.inspector.querySelector(".dive-depth-scale,.dive-depth-none")?.after(bar);
  };
  const selectFeature=(feature,{zoom=true}={})=>{
    state.selected=feature?.properties?.ID==null?null:String(feature.properties.ID);
    diveLog.selectSite(feature);
    elements.inspector.innerHTML=featureDetail(feature,{origin:state.origin});
    const gallery=document.createElement("section");
    gallery.className="dive-photos dive-gallery";
    gallery.innerHTML='<h3>Photos</h3><div role="status">Looking for photos…</div>';
    elements.inspector.querySelector(".dive-detail")?.append(gallery);
    const photoBox=gallery.lastElementChild;
    fetchDivePhotos(feature,photoFetch).then(photos=>{if(!disposed)photoBox.innerHTML=photoGalleryHTML(photos)})
      .catch(()=>{if(!disposed)photoBox.textContent="Photos are unavailable right now. Try the Google links above."});
    if(diveFeaturePoint(feature)){
      const section=document.createElement("section");
      section.className="dive-photos dive-species";
      section.innerHTML='<h3>Species recorded nearby</h3><div role="status">Looking for species records…</div>';
      gallery.before(section);
      const speciesBox=section.lastElementChild;
      fetchDiveSpecies(feature,speciesFetch).then(result=>{if(!disposed)speciesBox.innerHTML=speciesHTML(result)})
        .catch(()=>{if(!disposed)speciesBox.textContent="Species records are unavailable right now."});
    }
    const near=diveNeighbours(feature,features);
    if(near.length){
      const section=document.createElement("section");
      section.className="dive-photos dive-neighbours";
      section.innerHTML=`<h3>Other sites nearby</h3><ul class="dive-species-list">${near.map(({feature:other,km})=>
        `<li><button type="button" data-near="${esc(other.properties.ID)}">${esc(other.properties.Navn)}</button><span>${km<1?`${Math.round(km*1000)} m`:`${km.toFixed(1)} km`}${diveFeatureLevel(other)==="UNKNOWN"?"":`, ${esc((LEVEL_NAMES[diveFeatureLevel(other)]||"").toLowerCase())}`}</span></li>`).join("")}</ul>`;
      section.addEventListener("click",event=>{
        const id=event.target.closest?.("[data-near]")?.dataset.near,other=near.find(item=>String(item.feature.properties.ID)===id);
        if(other)selectFeature(other.feature);
      });
      gallery.before(section);
    }
    addSiteTools(feature);
    drawParking([]);
    if(diveParkingRequests(feature).length){
      const section=document.createElement("section"),id=state.selected;
      section.className="dive-photos dive-parking";
      section.innerHTML='<h3>Parking</h3><div role="status">Looking for parking…</div>';
      elements.inspector.querySelector(".dive-species")?.before(section);
      const box=section.lastElementChild,point=diveFeaturePoint(feature);
      fetchDiveParking(feature,conditionsFetch).then(list=>{if(!disposed){box.innerHTML=parkingHTML(list,point);if(state.selected===id)drawParking(list)}})
        .catch(()=>{if(!disposed)box.innerHTML=`<p>The parking register is unavailable right now. <a href="${esc(parkingSearchUrl(point))}" target="_blank" rel="noopener noreferrer">Search in Google Maps</a></p>`});
    }
    if(diveRestrictionUrl(feature)){
      const section=document.createElement("section");
      section.className="dive-photos dive-restrictions";
      section.innerHTML='<h3>Access bans in nature reserves</h3><div role="status">Checking…</div>';
      elements.inspector.querySelector(".dive-species")?.before(section);
      const box=section.lastElementChild;
      fetchDiveRestrictions(feature,conditionsFetch).then(list=>{if(!disposed){box.innerHTML=restrictionsHTML(list);section.classList.toggle("has-ban",list.length>0);if(list.length)elements.inspector.querySelector(".dive-site-tools")?.after(section)}})
        .catch(()=>{if(!disposed)box.textContent="Could not check access bans right now. Look the area up in Naturbase before you go."});
    }
    if(diveConditionsUrl(feature)){
      const inland=Boolean(feature.properties?.Innland_km);
      const section=document.createElement("section");
      section.className="dive-photos dive-conditions";
      section.innerHTML='<h3>Weather and sea</h3><div role="status"><button class="btn" type="button">Show weather and sea</button></div>';
      if(inland)section.querySelector("button").textContent="Show wind and daylight";
      elements.inspector.querySelector(".dive-species")?.before(section);
      const box=section.lastElementChild;
      box.querySelector("button").addEventListener("click",()=>{
        box.textContent="Asking MET Norway and Kartverket…";
        const part=(promise,html,failed)=>promise.then(html).catch(()=>`<p>${failed}</p>`);
        Promise.all([
          inland?"":part(fetchDiveConditions(feature,conditionsFetch),conditionsHTML,"The sea forecast is unavailable right now."),
          part(fetchDiveWind(feature,conditionsFetch),windHTML,"The wind forecast is unavailable right now."),
          diveTideUrl(feature)?part(fetchDiveTide(feature,conditionsFetch),tideHTML,"The tide table is unavailable right now."):""
        ]).then(([sea,wind,tide])=>{if(!disposed)box.innerHTML=(diveFeatureCountry(feature)==="Norge"?daylightHTML(diveFeaturePoint(feature)):"")+wind+sea+tide+(inland?`<p>${feature.properties.Innland_km} km from the sea: no tide or sea forecast here. Wind: MET Norway (CC BY 4.0).</p>`:"")});
      });
    }
    const estimate=elements.inspector.querySelector("[data-dive-depth-estimate]");
    estimate?.addEventListener("click",async()=>{
      const result=elements.inspector.querySelector("[data-dive-depth-result]");
      if(!result)return;
      estimate.disabled=true;
      result.textContent="Looking up approximate seabed elevation in EMODnet…";
      try{
        const sample=await fetchDiveBathymetry(feature);
        if(disposed||state.selected!==String(feature?.properties?.ID))return;
        result.textContent=sample.status==="model"
          ?`Estimated seabed depth at map coordinate: ~${sample.depth} m (EMODnet DTM cell mean${sample.spread!==null?`, cell range ${sample.spread} m`:""}). This is NOT a dive depth and may differ greatly from the nearby slope.`
          :sample.status==="land-or-dry"||sample.status==="shoreline"
            ?"The mapped GPS point is at/near land or too shallow for a reliable depth estimate. No depth assigned."
            :"No usable seabed depth at this map position; no estimate assigned.";
      }catch(error){
        if(disposed)return;
        result.textContent="Bathymetry lookup unavailable. No depth has been inferred; consult local nautical charts.";
      }finally{if(!disposed)estimate.disabled=false;}
    });
    // Read in the order you plan a dive; data provenance comes last.
    const article=elements.inspector.querySelector(".dive-detail");
    for(const part of [".dive-conditions",".dive-parking",".dive-restrictions",".dive-species",".dive-neighbours",".dive-gallery",".dive-about-data"]){
      const section=article?.querySelector(`:scope>${part}`);
      if(section)article.append(section);
    }
    setFilters(false);
    setView("detail",String(feature?.properties?.Navn||"Site"));
    if(app?.dataset.sheet!=="full"||zoom)setSheet("half");
    elements.inspector.scrollTop=0;
    article?.querySelector("h2")?.focus({preventScroll:true});
    root.querySelectorAll("[data-dive-id]").forEach(node=>node.classList.toggle("selected",node.dataset.diveId===state.selected));
    if(map&&state.selected&&!markers.has(state.selected))drawPins();
    const point=diveFeaturePoint(feature);
    map?.invalidateSize?.({pan:false}); // the details column has just taken some of the width
    if(map&&point&&(zoom||compact()))centreOn(point,zoom?Math.max(map.getZoom(),12):map.getZoom());
    elements.map?.querySelectorAll(".dive-map-pin").forEach(el=>el.classList.toggle("is-selected",el.closest(".leaflet-marker-icon")?.getAttribute("data-site-id")===state.selected));
  };

  // Own spots: tap the depth chart, read an approximate depth and save the point.
  const drawSpots=()=>{
    if(!spotLayer||typeof window.L.circleMarker!=="function")return;
    spotLayer.clearLayers();
    for(const spot of storage?readDiveSpots(storage):[]){
      const box=document.createElement("div");
      box.className="dive-spot-popup";
      box.innerHTML=`<strong>${esc(spot.name)}</strong><span>${spot.lat.toFixed(5)}, ${spot.lon.toFixed(5)}</span><span>${spot.depth===null?"Depth unknown":`Seabed ~${esc(spot.depth)} m (model)`}</span><button class="btn" type="button">Delete spot</button>`;
      box.querySelector("button").addEventListener("click",()=>{try{removeDiveSpot(storage,spot.id)}catch{}drawSpots()});
      window.L.circleMarker([spot.lat,spot.lon],{radius:9,weight:3,color:"#fff",fillColor:"#d9480f",fillOpacity:1,bubblingMouseEvents:false})
        .bindTooltip(`My spot: ${esc(spot.name)}`,{direction:"top"}).bindPopup(box).addTo(spotLayer);
    }
  };
  const openSpotForm=latlng=>{
    const lat=latlng.lat,lon=typeof latlng.wrap==="function"?latlng.wrap().lng:latlng.lng;
    const box=document.createElement("form");
    box.className="dive-spot-popup";
    box.innerHTML=`<strong>New spot</strong><span>${lat.toFixed(5)}, ${lon.toFixed(5)}</span><span data-spot-depth role="status">Looking up seabed depth…</span><label>Name<input name="spot" maxlength="80" required autocomplete="off"></label><button class="btn" type="submit">Save my spot</button><small>Saved only in this browser. Trust the chart soundings over the model.</small>`;
    let depth=null;
    const depthNode=box.querySelector("[data-spot-depth]");
    fetchDiveBathymetry({geometry:{type:"Point",coordinates:[lon,lat]},properties:{}}).then(sample=>{
      depth=sample.status==="model"?sample.depth:null;
      depthNode.textContent=depth===null?"No usable model depth here. Read the chart.":`Seabed ~${depth} m (EMODnet model, approximate)`;
    }).catch(()=>{depthNode.textContent="Depth lookup unavailable. Read the chart."});
    box.addEventListener("submit",event=>{
      event.preventDefault();
      try{
        if(!storage)throw new Error("This browser blocks local storage.");
        addDiveSpot(storage,{name:box.elements.spot.value,lat,lon,depth});
        map?.closePopup();drawSpots();
      }catch(error){depthNode.textContent=error?.message||"Could not save the spot."}
    });
    window.L.popup({maxWidth:260,autoPanPaddingTopLeft:[10,58],autoPanPaddingBottomRight:[10,10]}).setLatLng([lat,lon]).setContent(box).openOn(map);
  };
  elements.depthToggle?.addEventListener("click",()=>{
    if(!map||!seaChart)return;
    chartOn=!chartOn;
    if(chartOn)seaChart.addTo(map);else map.removeLayer(seaChart);
    elements.depthToggle.setAttribute("aria-pressed",String(chartOn));
    elements.depthToggle.title=chartOn?"Tap the map to read a depth and save your own spot":"";
    elements.depthToggle.textContent=chartOn?"Tap the map for depth":"Depth chart";
  });

  const makePin=feature=>{
    const {lat,lon}=diveFeaturePoint(feature);
    const marker=window.L.marker([lat,lon],{
      icon:window.L.divIcon({
        className:`dive-leaflet-marker ${diveMarkerClass(feature)}`,
        html:diveMarkerHTML(feature),iconSize:[36,42],iconAnchor:[18,40],popupAnchor:[0,-40]
      }),keyboard:true,riseOnHover:true,title:String(feature.properties?.Navn||"Dykkested")
    }).addTo(layer);
    marker.getElement?.()?.setAttribute("data-site-id",String(feature.properties?.ID||""));
    marker.bindTooltip(esc(feature.properties?.Navn||""),{direction:"top"});
    marker.on("click",()=>selectFeature(feature,{zoom:false}));
    return marker;
  };
  const drawDots=()=>{
    dotLayer?.clearLayers();
    if(!dotLayer||typeof window.L.circleMarker!=="function"||mappedVisible.length<=PIN_LIMIT)return;
    // A wider hit area so 4 px dots are tappable on a phone.
    dotRenderer??=window.L.canvas?.({tolerance:8})||null;
    for(const feature of mappedVisible){
      const {lat,lon}=diveFeaturePoint(feature),wreck=diveMarkerClass(feature).endsWith("wreck");
      window.L.circleMarker([lat,lon],{...(dotRenderer?{renderer:dotRenderer}:{}),radius:4,weight:1,color:"#ffffff",fillOpacity:.9,
        fillColor:wreck?"#79456b":"#14658a",bubblingMouseEvents:false})
        .bindTooltip(esc(feature.properties?.Navn||""),{direction:"top"})
        .on("click",()=>selectFeature(feature))
        .addTo(dotLayer);
    }
  };
  // Pins are added/removed incrementally so an open popup survives panning.
  const drawPins=()=>{
    if(!layer||!map)return;
    let wanted=mappedVisible;
    if(wanted.length>PIN_LIMIT){
      const view=typeof map.getBounds==="function"?map.getBounds().pad(.15):null;
      const inView=view?wanted.filter(feature=>{const {lat,lon}=diveFeaturePoint(feature);return view.contains([lat,lon])}):wanted;
      wanted=inView.length<=PIN_LIMIT?inView:[];
    }
    const ids=new Set(wanted.map(feature=>String(feature.properties?.ID)));
    if(state.selected){
      const chosen=mappedVisible.find(feature=>String(feature.properties?.ID)===state.selected);
      if(chosen&&!ids.has(state.selected)){wanted=[...wanted,chosen];ids.add(state.selected)}
    }
    for(const [id,marker] of markers){
      if(!ids.has(id)){layer.removeLayer?.(marker);markers.delete(id)}
    }
    for(const feature of wanted){
      const id=String(feature.properties?.ID);
      if(!markers.has(id))markers.set(id,makePin(feature));
    }
    if(state.selected){
      elements.map.querySelectorAll(".dive-map-pin").forEach(el=>
        el.classList.toggle("is-selected",
          el.closest(".leaflet-marker-icon")?.getAttribute("data-site-id")===state.selected));
    }
    if(elements.note){
      const pinned=Math.min(markers.size,mappedVisible.length);
      elements.note.textContent=mappedVisible.length<=PIN_LIMIT
        ?`${features.length} sourced records · all ${mappedVisible.length} mapped sites in this filter are shown.${failedNote}`
        :`${features.length} sourced records · ${mappedVisible.length} mapped sites shown as dots; ${pinned?`${pinned} with full markers in this view`:"zoom in for full markers"}.${failedNote}`;
    }
  };
  let quiet=false;
  const render=({fit=true}={})=>{
    if(quiet)return;
    const visible=sortDiveFeatures(filterDiveFeatures(features,state),state.sort,{origin:state.origin});
    currentVisible=visible;
    if(state.selected&&!visible.some(feature=>String(feature.properties?.ID)===state.selected)){
      parkLayer?.clearLayers();
      state.selected=null;
      elements.inspector.innerHTML=EMPTY_DETAIL;
      if(app?.dataset.view==="detail")setView("list");
    }
    const stats=diveStats(visible);
    const count=[...filters?.querySelectorAll("select:not(#dive-country),input")||[]].filter(field=>!["all","include",""].includes(field.value)).length,badge=root.querySelector("#dive-more-count");
    if(badge){badge.textContent=count||"";badge.hidden=!count}
    root.querySelectorAll("[data-chip]").forEach(chip=>chip.setAttribute("aria-pressed",String(root.querySelector(`#${chip.dataset.chip}`)?.value===chip.dataset.value)));
    if(filterDone)filterDone.textContent=stats.total===1?"Show 1 site":`Show ${stats.total} sites`;
    elements.stats.innerHTML=`<strong>${stats.total} ${stats.total===1?"site":"sites"}</strong><span>${stats.withCoordinates} on the map</span>`;
    const more=root.querySelector("#dive-stats-more");
    if(more)more.textContent=`This selection: ${stats.nature} nature dives and ${stats.wrecks} wrecks. ${stats.withDepth} have a documented depth and ${stats.withWildlife} list wildlife.${stats.unverifiedCoordinates?` ${stats.unverifiedCoordinates} unverified pins withheld from the map.`:""}`;
    listLabel=stats.total===1?"1 site":`${stats.total} sites`;
    if(app?.dataset.view==="list")setView("list");
    elements.list.innerHTML=visible.slice(0,state.pageSize).map(feature=>{
      const p=feature.properties||{},max=diveFeatureMaxDepth(feature),point=diveFeaturePoint(feature),level=diveFeatureLevel(feature);
      const distance=state.origin&&point?diveDistanceKm(state.origin,point):null;
      const facts=[diveMarkerClass(feature).endsWith("wreck")?"Wreck":"Nature",level==="UNKNOWN"?"":LEVEL_NAMES[level]||level,distance===null?"":`${distance.toFixed(1)} km`,p.Global_rangering?`World #${p.Global_rangering}`:"",
        point?"":diveCoordinateAssessment(feature).status==="unverified"?"position unverified":"not on the map"].filter(Boolean);
      const band=max===null?"none":max<=10?"10":max<=20?"20":max<=30?"30":"deep";
      return `<button class="dive-list-item ${state.selected===p.ID?"selected":""}" type="button" data-dive-id="${esc(p.ID)}">
        <span class="dive-sounding" data-band="${band}">${max===null?'<span class="dive-sr">Depth not documented</span><span aria-hidden="true">–</span>':`${Math.round(max)}<span class="dive-sr"> metres deep</span>`}</span>
        <span class="dive-list-text"><strong>${esc(p.Navn)}</strong><span>${esc(divePlaceLabel(feature))}</span><small>${facts.map(item=>`<span>${esc(item)}</span>`).join("")}</small></span>
      </button>`;
    }).join("")||'<div class="dive-empty"><strong>No sites match</strong><span>Remove a filter or search for something else.</span><button class="btn" type="button" data-dive-clear>Clear filters</button></div>';
    elements.list.querySelector("[data-dive-clear]")?.addEventListener("click",()=>root.querySelector("#dive-reset")?.click());
    if(visible.length>state.pageSize){
      elements.list.insertAdjacentHTML("beforeend",`<button class="btn" id="dive-more" type="button">Show ${Math.min(200,visible.length-state.pageSize)} more</button>`);
      elements.list.querySelector("#dive-more")?.addEventListener("click",()=>{state.pageSize+=200;render({fit:false})});
    }
    elements.list.querySelectorAll("[data-dive-id]").forEach(button=>{
      button.addEventListener("click",()=>selectFeature(visible.find(feature=>feature.properties?.ID===button.dataset.diveId)));
    });

    mappedVisible=visible.filter(feature=>diveFeaturePoint(feature));
    if(layer&&map){
      layer.clearLayers();markers.clear();
      drawDots();
      if(fit){
        let shown=mappedVisible.map(diveFeaturePoint);
        // The two Svalbard sites would otherwise shrink the mainland to a strip.
        if(state.country==="Norge"&&state.region==="all"&&!state.query&&shown.length>50)shown=shown.filter(point=>point.lat<72);
        // Near me: show the closest sites, not the whole country.
        if(state.origin&&state.sort==="nearest")shown=[state.origin,...shown.slice(0,8)];
        const {top,bottom}=mapInsets();
        if(shown.length>1)map.fitBounds(shown.map(({lat,lon})=>[lat,lon]),{paddingTopLeft:[24,top+24],paddingBottomRight:[24,bottom+24],maxZoom:12});
        else if(shown.length===1)centreOn(shown[0],12);
      }
      drawPins();
    }
  };

  for(const [element,key,event] of [
    [elements.query,"query","input"],[elements.level,"level","change"],[elements.kind,"kind","change"],[elements.quality,"quality","change"],
    [elements.depth,"maxDepth","input"],[elements.sort,"sort","change"],[elements.entry,"entry","change"],
    [elements.wildlife,"wildlife","change"]
  ]){
    element?.addEventListener(event,ev=>{state[key]=ev.currentTarget.value;render()});
  }
  elements.saved?.addEventListener("change",event=>{state.savedOnly=event.currentTarget.value==="saved";render()});
  root.querySelector("#dive-reset")?.addEventListener("click",()=>{
    quiet=true;
    for(const [name,value] of [["query",""],["depth",""],["source","all"],["level","all"],["kind","all"],["quality","all"],["wildlife","all"],["entry","all"],["saved","all"],["wildlifeMode","include"],["region","all"]]){
      const field=elements[name];
      if(!field||field.value===value)continue;
      field.value=value;
      field.dispatchEvent(new Event("input",{bubbles:true}));field.dispatchEvent(new Event("change",{bubbles:true}));
    }
    quiet=false;
    render();
  });
  elements.wildlifeMode?.addEventListener("change",event=>{
    state.excludeWildlife=event.currentTarget.value==="exclude";render();
  });
  // Geolocation is an explicit one-shot, per-mount action. Never request it
  // on page load, persist coordinates or attach them to CSV/GeoJSON exports.
  const setLocationButton=()=>{
    if(!elements.locate)return;
    elements.locate.disabled=locating;
    elements.locate.textContent=locating?"Finding location…":
      state.origin?"Clear my location":"Near me";
    elements.locate.setAttribute("aria-pressed",String(Boolean(state.origin)));
  };
  const locationMessage=message=>{
    if(elements.locationStatus){elements.locationStatus.textContent=message;elements.locationStatus.classList.add("is-active")}
  };
  elements.locate?.addEventListener("click",()=>{
    if(disposed||locating)return;
    if(state.origin){
      // Clear both the in-memory coordinates and any nearest-only display.
      locationRequestId++;
      state.origin=null;
      if(state.sort==="nearest"){
        state.sort="name";
        elements.sort.value="name";
      }
      setLocationButton();
      locationMessage("Location cleared from this view. No coordinates were saved.");
      render();
      return;
    }
    if(typeof geolocation?.getCurrentPosition!=="function"){
      locationMessage("Location unavailable in this browser. The dive list still works without it.");
      return;
    }
    const requestId=++locationRequestId;
    locating=true;
    setLocationButton();
    locationMessage("Requesting browser permission for a one-time approximate distance sort…");
    const finish=()=>{
      if(disposed||requestId!==locationRequestId)return false;
      locating=false;
      setLocationButton();
      return true;
    };
    const success=position=>{
      if(disposed||requestId!==locationRequestId)return;
      const candidate={lat:position?.coords?.latitude,lon:position?.coords?.longitude};
      if(diveDistanceKm(candidate,candidate)===null){
        finish();
        locationMessage("Browser returned an invalid position. The dive list is unchanged.");
        return;
      }
      state.origin={lat:Number(candidate.lat),lon:Number(candidate.lon)};
      state.sort="nearest";
      elements.sort.value="nearest";
      finish();
      const accuracy=Number(position?.coords?.accuracy);
      const estimated=Number.isFinite(accuracy)&&accuracy>=0
        ?` (browser accuracy about ±${Math.ceil(accuracy)} m)`:"";
      locationMessage("Sorted by straight-line distance"+estimated+
        ". Position stays in this page memory until you clear it or leave.");
      render();
    };
    const failure=error=>{
      if(!finish())return;
      const denied=error?.code===1;
      locationMessage(denied
        ?"Location permission declined. Dive sites remain available without location."
        :"Could not determine your location. Dive sites remain available without location.");
    };
    try{
      geolocation.getCurrentPosition(success,failure,{
        enableHighAccuracy:false,timeout:10000,maximumAge:0
      });
    }catch(error){failure(error)}
  });
  setLocationButton();

  const wildlifeChoices=diveWildlifeIndex(features);
  elements.wildlife?.insertAdjacentHTML("beforeend",
    wildlifeChoices.map(item=>`<option value="${esc(item.key)}">${esc(item.label)} (${item.count})</option>`).join(""));
  elements.csv?.addEventListener("click",()=>{
    downloadDiveText(diveFeaturesCSV(currentVisible),"world-dive-filtered.csv","text/csv;charset=utf-8");
  });
  elements.geojson?.addEventListener("click",()=>{
    const filters={query:state.query,country:state.country,region:state.region,source:state.source,level:state.level,kind:state.kind,quality:state.quality,maxDepth:state.maxDepth,sort:state.sort,wildlife:state.wildlife,excludeWildlife:state.excludeWildlife};
    downloadDiveText(
      diveFeaturesGeoJSON(currentVisible,{source:data.metadata?.source||null,sourceDate:data.metadata?.created||null,filters}),
      "world-dive-filtered.geojson","application/geo+json"
    );
  });

  render();

  try{
    ensureLeafletCSS();
    const module=leaflet||await import("https://esm.sh/leaflet@1.9.4?bundle");
    if(disposed)return ()=>{};
    window.L=module.default||module;
    map=window.L.map(elements.map,{zoomControl:true,preferCanvas:true});
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:18,attribution:'&copy; OpenStreetMap contributors'
    }).addTo(map);
    seaChart=window.L.tileLayer(SEA_CHART_URL,{maxZoom:18,bounds:SEA_CHART_BOUNDS,attribution:'Sea chart &copy; <a href="https://www.kartverket.no/">Kartverket</a> · not for navigation'});
    if(elements.depthToggle)elements.depthToggle.disabled=false;
    dotLayer=window.L.layerGroup().addTo(map);
    layer=window.L.layerGroup().addTo(map);
    render();
    spotLayer=window.L.layerGroup().addTo(map);
    parkLayer=window.L.layerGroup().addTo(map);
    drawSpots();
    map.on?.("click",event=>{
      if(disposed)return;
      if(chartOn)openSpotForm(event.latlng);
      else if(compact())setSheet("peek");
    });
    map.on?.("moveend",()=>{if(!disposed)drawPins()});
    setTimeout(()=>map?.invalidateSize(),0);
    if(typeof ResizeObserver==="function"){
      sizeWatch=new ResizeObserver(()=>map?.invalidateSize({pan:false}));
      sizeWatch.observe(elements.map);
    }
  }catch(error){
    elements.note.textContent="Interactive basemap unavailable; the searchable sourced location list still works.";
    elements.map.innerHTML=`<div class="dive-map-fallback">Map library could not load.<br><small>${esc(error?.message||error)}</small></div>`;
  }

  // A shared link (?dive=ID) opens that site, also outside the default country.
  const shared=siteId?features.find(feature=>String(feature.properties?.ID)===siteId||feature.properties?.Andre_ID?.includes(siteId)):null;
  if(shared){
    const country=diveFeatureCountry(shared);
    if(state.country!=="all"&&state.country!==country){state.country=country;if(elements.country)elements.country.value=country;refreshRegions();render()}
    selectFeature(shared);
  }

  return ()=>{
    disposed=true;
    locationRequestId++; // discard a delayed browser permission result
    locating=false;
    state.origin=null;
    diveLog.cleanup();
    sizeWatch?.disconnect();
    map?.remove();
    map=null;
    layer=null;
    dotLayer=null;
    dotRenderer=null;
    seaChart=null;
    spotLayer=null;
    parkLayer=null;
    markers.clear();
    if(window.L)delete window.L;
  };
}
