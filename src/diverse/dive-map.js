import {fetchDiveBathymetry} from "./dive-bathymetry.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {loadDiveCatalog} from "./dive-catalog.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {mountDiveLog} from "./dive-log.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {diveCoordinateAssessment,diveCountryLabel,diveCountryLabels,diveDistanceKm,diveFeatureCountry,diveFeatureEntry,diveFeatureKind,diveFeatureLevel,diveFeatureMaxDepth,diveFeaturePoint,diveFeatureQuality,diveFeatureRegions,diveFeatureWildlife,diveNeighbours,diveNorwayDistricts,diveNorwayParts,diveSiteParking,divePartLabel,divePlaceLabel,divePlaceSuggestions,diveSourceUrls,diveStats,diveWildlifeIndex,filterDiveFeatures,sortDiveFeatures} from "./dive-core.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {diveFeaturesCSV,diveFeaturesGPX,diveFeaturesGeoJSON,downloadDiveText} from "./dive-export.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {addDiveSpot,readDiveSpots,removeDiveSpot} from "./dive-own-spots.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {divePhotoSearchLinks,fetchDivePhotos} from "./dive-photos.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {fetchDiveSpecies} from "./dive-species.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {RESTRICTION_DISTANCE_M,calmestDiveWindow,diveConditionsUrl,diveForecastHours,diveRestrictionUrl,fetchDiveConditions,fetchDiveRestrictions,fetchDiveWind} from "./dive-conditions.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {PARKING_RADIUS_M,directionsUrl,diveCorrectionUrl,diveDaylight,diveParkingRequests,divePositionText,diveShareUrl,diveShopSearchUrl,diveTideUrl,fetchDiveParking,fetchDiveTide,parkingSearchUrl,readDiveFavourites,toggleDiveFavourite} from "./dive-logistics.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {diveLanguage,diveLocale,num,saveDiveLanguage,t} from "./dive-i18n.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {diveMapLegendHTML,diveMarkerClass,diveMarkerHTML} from "./dive-marker-icons.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}
const WIND_SIDES=t({N:"nord",NE:"nordøst",E:"øst",SE:"sørøst",S:"sør",SW:"sørvest",W:"vest",NW:"nordvest"},{N:"north",NE:"north-east",E:"east",SE:"south-east",S:"south",SW:"south-west",W:"west",NW:"north-west"});
function ensureLeafletCSS(){
  if(document.querySelector('link[data-leaflet-css]'))return;
  const link=document.createElement("link");
  link.rel="stylesheet";
  link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  link.dataset.leafletCss="1";
  document.head.append(link);
}
function sourceLinks(properties){
  return diveSourceUrls(properties).map((url,index)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t(`Kilde ${index+1}`,`Source ${index+1}`)}</a>`).join("");
}
// Depth as on a sea chart: tinted bands, with the documented range marked on top.
function depthScaleHTML(min,max){
  if(min===null&&max===null)return `<p class="dive-depth-none">${t("Ingen kjent dybde.","No documented depth.")}</p>`;
  const from=min??0,to=max??min,end=Math.max(40,Math.ceil(to/10)*10),at=value=>(100*value/end).toFixed(1);
  const step=end>80?20:10,ticks=[];
  for(let depth=0;depth<=end;depth+=step)ticks.push(`<span style="left:${at(depth)}%">${depth}</span>`);
  const label=max===null?`${t(`Fra ${from} m`,`From ${from} m`)}`:from===to?`${to} m`:min===null?`${t(`Ned til ${to} m`,`Down to ${to} m`)}`:`${from}–${to} m`;
  return `<div class="dive-depth-scale"><strong>${label}</strong><div class="dive-depth-bar" style="--ten:${(1000/end).toFixed(2)}%" aria-hidden="true"><i style="left:${at(from===to?0:from)}%;width:${at(from===to?to:to-from)}%"></i></div><div class="dive-depth-ticks" aria-hidden="true">${ticks.join("")}</div></div>`;
}
// Standard sentences that an import put on hundreds of sites. They belong with the
// source information; shown as warnings they would teach people to skip the real ones.
const STANDARD_TEXT=/^(Få lokal vurdering av strøm|Strøm og sikkerhetsforhold ikke lokalt|Sjekk lokale strømforhold|Ingen særskilt fare|Dybde, nivå og adkomst er hentet fra Dykkepedias|Faktiske punktdata fra ekstern katalog)/;
const LEVEL_NAMES={P1:t("Nivå 1","Level 1"),P2:t("Nivå 2","Level 2"),P3:t("Nivå 3","Level 3"),TECH:t("Teknisk","Technical"),UNKNOWN:t("Uten nivå","Unrated")};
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
  const place=[divePlaceLabel(feature),country==="Norge"?"":diveCountryLabel(country)].filter((name,index,all)=>name&&all.indexOf(name)===index).join(", ");
  return `<article class="dive-detail">
    <header class="dive-detail-head"><h2 tabindex="-1">${esc(p.Navn||t("Sted uten navn","Unnamed site"))}</h2><p>${esc(place)}</p></header>
    <div class="dive-detail-meta"><span>${diveFeatureKind(feature)==="wreck"?t("Vrak","Wreck"):t("Naturdykk","Nature dive")}</span><span>${LEVEL_NAMES[level]||esc(level)}</span>${distance===null?"":`<span>${t(`${num(distance)} km unna`,`${num(distance)} km away`)}</span>`}</div>
    ${depthScaleHTML(depthMin,depthMax)}
    ${coordinate.status==="unverified"?`<p class="dive-notice">${t("Posisjonen er ikke bekreftet. Stedet vises ikke på kartet og tas ikke med i nedlastinger før noen har bekreftet den.","Unverified source coordinate. The site is left off the map and exports until someone confirms the position.")}</p>`:""}
    ${coordinate.status==="invalid"?`<p class="dive-notice">${t("Ugyldig posisjon. Stedet vises ikke på kartet.","Invalid coordinates. The site is left off the map.")}</p>`:""}
    ${caution&&!standard(caution)?`<p class="dive-notice"><b>${t("Forhold:","Conditions:")}</b> ${esc(caution)}</p>`:""}
    <dl class="dive-facts">${fact(t("Adkomst","Access"),esc(p.Adkomst))}${fact(t("Bunn","Bottom"),esc(p.Bunn_terreng))}${fact(t("Vrak","Wreck"),esc(p.Vrak_historie))}${fact(t("Vern","Protection"),esc(p.Vern_kulturminne))}${fact(t("Dyreliv sett","Wildlife seen"),esc(p.Observert_dyreliv))}${fact(t("Dyreliv omtalt","Wildlife reported"),esc(p.Mulig_rapportert_dyreliv))}${fact(t("Notater","Notes"),standard(notes)?"":esc(notes))}${fact(t("Verdensrangering","World ranking"),p.Global_rangering?`#${esc(p.Global_rangering)}${t(". Redaksjonell liste, ikke en sikkerhetsvurdering",", an editorial list and not a safety score")}`:"")}${fact(t("Bunn ved markøren","Seabed at the pin"),Number.isFinite(p.Estimert_bunndyp_m)?`~${esc(p.Estimert_bunndyp_m)} ${t(`m, modell: ${esc(p.Dybdeestimat_kilde||"ikke oppgitt")}. Ikke dybden på dykket.`,`m, model: ${esc(p.Dybdeestimat_kilde||"unspecified")}. Not a dive depth.`)}`:"")}</dl>
    ${wildlife.length?`<div class="dive-wildlife-tags">${wildlife.slice(0,12).map(item=>`<span>${esc(item)}</span>`).join("")}</div>`:""}
    ${!depthMax&&point&&country==="Norge"?`<div class="dive-depth-estimate"><button class="btn" type="button" data-dive-depth-estimate>${t("Anslå bunndybden ved markøren","Estimate seabed depth at the pin")}</button><p data-dive-depth-result>${t("Fra EMODnets havbunnsmodell. Det er ikke dybden på dykket.","From the EMODnet model. This is not the depth of the dive.")}</p></div>`:""}
    <div class="dive-about-data">
      ${country==="Norge"?`<p class="dive-emergency"><b>${t("Nødnummer","Emergency in Norway")}</b> <a href="tel:113">113</a> ${t("medisinsk nødhjelp,","medical,")} <a href="tel:120">120</a> ${t("på sjøen (VHF 16)","at sea (VHF 16)")}${point?`<br>${t("Kartposisjon:","Map position:")} <span class="dive-position">${divePositionText(point)}</span><br><small>${t("Kan være unøyaktig. Oppgi heller posisjonen fra telefonen eller båten hvis du har den.","It can be inaccurate. Give the position from your phone or boat instead if you have it.")}</small>`:""}</p>`:""}
      <details><summary>${t("Kilder og datakvalitet","Sources and data quality")}</summary>
        <dl class="dive-facts">${fact(t("Kategori","Category"),esc(p.Kategori))}${fact("Status",esc(p.Status))}${fact(t("Notater","Notes"),standard(notes)?esc(notes):"")}${fact(t("Forhold","Conditions"),standard(caution)?esc(caution):"")}${fact(t("Kvalitet","Quality"),esc(p.Datakvalitet||t("Ikke satt","Not set")))}${fact(t("Sjekket","Checked"),esc(p.verified_date||t("Ukjent","Unknown")))}${fact(t("Lisens","Licence"),esc(p.Lisens))}</dl>
        <div class="dive-source-links">${sourceLinks(p)}</div>
      </details>
      <p class="dive-correct"><a href="${esc(diveCorrectionUrl(feature,globalThis.location?.href||"https://tormt.github.io/FolkNettside-v2/"))}" target="_blank" rel="noopener noreferrer">${t("Foreslå en retting","Suggest a correction")}</a> ${t("(krever GitHub-konto)","(needs a GitHub account)")}</p>
      <div class="dive-source-links dive-photo-links"><span>${t("Flere bilder:","More pictures:")}</span>${divePhotoSearchLinks(feature).map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join("")}</div>
    </div>
  </article>`;
}

function photoGalleryHTML(photos){
  if(!photos.length)return `<p>${t("Fant ingen frie bilder herfra. Prøv Google-lenkene lenger ned.","No free photos found for this place. Try the Google links further down.")}</p>`;
  const wide=photos.some(photo=>photo.radius===10000);
  return `<div class="dive-photo-grid">${photos.map(photo=>`<figure><a href="${esc(photo.link)}" target="_blank" rel="noopener noreferrer"><img src="${esc(photo.thumb)}" alt="${esc(photo.title)}" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${photo.match==="name"?t("Treff på navn","Name match"):t("I nærheten","Nearby")} · ${esc(photo.author)} · ${esc(photo.license)}</figcaption></figure>`).join("")}</div>
    <p>${t(`Bilder fra Wikimedia Commons. «I nærheten» viser området${wide?" innen 10 km":""}, ikke nødvendigvis dykkestedet. Treff på navn kan være et annet skip.`,`Wikimedia Commons. Nearby photos show the area${wide?" within 10 km":""}, not necessarily the dive site; name matches can be another ship.`)}</p>`;
}

const localTime=(time,day=false)=>new Intl.DateTimeFormat(diveLocale,{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",...(day?{weekday:"short"}:{})}).format(time);
function parkingHTML(list,point){
  const links=`<p><a href="${esc(directionsUrl(point))}" target="_blank" rel="noopener noreferrer">${t("Kjør til stedet","Drive to the site")}</a> · <a href="${esc(parkingSearchUrl(point))}" target="_blank" rel="noopener noreferrer">${t("Søk etter parkering i Google Maps","Search parking in Google Maps")}</a> · <a href="${esc(diveShopSearchUrl(point))}" target="_blank" rel="noopener noreferrer">${t("Finn luftfylling og dykkersenter","Find air fills and dive centres")}</a></p>`;
  if(!list.length)return `<p>${t(`Ingen parkering eller rasteplass er registrert innen ${PARKING_RADIUS_M} m. Det kan likevel være mulig å parkere.`,`No parking or rest area registered within ${PARKING_RADIUS_M} m. There may still be somewhere to park.`)}</p>${links}`;
  return `<ul class="dive-species-list">${list.slice(0,8).map(item=>`<li><a href="${esc(directionsUrl(item))}" target="_blank" rel="noopener noreferrer">${esc(item.kind)}${item.name?` · ${esc(item.name)}`:""}</a><span>${item.distance} m${item.spaces?` · ${t(`${item.spaces} plasser`,`${item.spaces} spaces`)}`:""}</span></li>`).join("")}</ul>${links}
    <p>${t("Merket P på kartet. Avstand i luftlinje. Små, private og kommunale plasser mangler ofte, og registeret viser ikke avgift eller om du kan stå over natten eller med henger. Les skiltene. Kilde: Statens vegvesen, NVDB (NLOD).","Marked P on the map. Straight-line distance. Small, private and municipal places are often missing, and the register does not show fees or whether overnight or trailer parking is allowed: read the signs. Source: Statens vegvesen, NVDB (NLOD).")}</p>`;
}
function tideHTML(rows){
  if(!rows.length)return `<p>${t("Ingen tidevannstabell for dette punktet.","No tide table for this point.")}</p>`;
  return `<ul class="dive-species-list">${rows.map(row=>`<li><span>${row.high?t("Høyvann","High water"):t("Lavvann","Low water")} ${esc(localTime(row.time,true))}</span><span>${row.level} cm</span></li>`).join("")}</ul>
    <p>${t("Norsk tid, høyde over sjøkartnull. Tabellen tar ikke med virkningen av vær. I et sund kan strømmen snu lenge før eller etter høy- og lavvann, så spør lokalt. Kilde: Kartverket (CC BY 4.0).","Norwegian time, above chart datum. Tide table without weather effects. Slack water in a strait can come well before or after high and low water: ask locally. Source: Kartverket (CC BY 4.0).")}</p>`;
}
function daylightHTML(point){
  const sun=diveDaylight(point);
  return `<p><b>${t("Dagslys i dag:","Daylight today:")}</b> ${sun.state==="dark"?t("solen står ikke opp","the sun does not rise"):sun.state==="light"?t("solen går ikke ned","the sun does not set"):`${localTime(sun.sunrise)}–${localTime(sun.sunset)}`}</p>`;
}

function windHTML(wind){
  if(!wind)return "";
  return `<ul class="dive-conditions-list"><li><span>${t("Vind","Wind")}</span><strong>${t(`${num(wind.now.speed)} m/s fra ${WIND_SIDES[wind.now.from]}`,`${num(wind.now.speed)} m/s from ${WIND_SIDES[wind.now.from]}`)}</strong><span>${t(`sterkest neste døgn: ${num(wind.strongest.speed)} m/s fra ${WIND_SIDES[wind.strongest.from]},`,`strongest next 24 h: ${num(wind.strongest.speed)} m/s from ${WIND_SIDES[wind.strongest.from]},`)} ${esc(localTime(wind.strongest.time,true))}</span></li></ul>`;
}

// Every third hour for two days, plus the calmest daylight window.
function forecastHTML(hours,point){
  if(hours.length<4)return "";
  const light=time=>{const sun=diveDaylight(point,time);return sun.state==="light"||sun.state==="normal"&&time>=sun.sunrise&&time<=sun.sunset};
  const best=calmestDiveWindow(hours,light),cell=(value,unit)=>Number.isFinite(value)?`${num(value)}${unit?` ${unit}`:""}`:"–";
  const has=key=>hours.some(row=>Number.isFinite(row[key]));
  const columns=[["wind",t("Vind","Wind"),"m/s"],["waves",t("Bølger","Waves"),"m"],["current",t("Strøm","Current"),"m/s"],["temperature",t("Vann","Water"),"°C"]].filter(([key])=>has(key));
  return `${best?`<p class="dive-window"><b>${t("Roligst i dagslys:","Calmest in daylight:")}</b> ${esc(localTime(best.from,true))}–${esc(localTime(best.to))}, ${t("vind opptil","wind up to")} ${num(best.wind)} m/s${best.waves===null?"":`, ${t("bølger opptil","waves up to")} ${num(best.waves)} m`}. ${t("Tar ikke med strøm og sikt.","Current and visibility are not considered.")}</p>`:""}
    <details class="dive-hours"><summary>${t("Neste to døgn","Next two days")}</summary><table><thead><tr><th scope="col">${t("Tid","Time")}</th>${columns.map(([,name,unit])=>`<th scope="col">${name}<small> ${unit}</small></th>`).join("")}</tr></thead>
    <tbody>${hours.filter((row,index)=>index%3===0).map(row=>`<tr${light(row.time)?"":' class="is-dark"'}><th scope="row">${esc(localTime(row.time,true))}</th>${columns.map(([key])=>`<td>${cell(row[key])}</td>`).join("")}</tr>`).join("")}</tbody></table><p>${t("Norsk tid. Grå rader er i mørket.","Norwegian time. Grey rows are in the dark.")}</p></details>`;
}
function conditionsHTML(data){
  if(!data)return `<p>${t("Meteorologisk institutt har ikke havvarsel for dette punktet.","MET Norway has no sea forecast for this point.")}</p>`;
  const row=(label,item,unit)=>item?`<li><span>${label}</span><strong>${t(`${item.now===null?"–":num(item.now)} ${unit}`,`${item.now??"–"} ${unit}`)}</strong><span>${t(`neste døgn: ${num(item.min)}–${num(item.max)} ${unit}`,`next 24 h: ${item.min}–${item.max} ${unit}`)}</span></li>`:"";
  return `<ul class="dive-conditions-list">${row(t("Overflatetemperatur","Surface temperature"),data.temperature,"°C")}${row(t("Strøm","Current"),data.current,"m/s")}${row(t("Bølger","Waves"),data.waves,"m")}</ul>
    <p>${t("Modellvarsel fra","Model forecast from")} <a href="https://www.met.no/" target="_blank" rel="noopener noreferrer">${t("Meteorologisk institutt","MET Norway")}</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>) ${t("for nærmeste punkt i havet. Modellen får ikke med trange sund, havner eller lokal tidevannsstrøm. Bruk den aldri til å vurdere et strømdykk som Saltstraumen.","for the nearest sea point. It does not resolve narrow straits, harbours or local tidal currents. Never use it to judge a tidal dive such as Saltstraumen.")}</p>`;
}
function restrictionsHTML(list){
  if(!list.length)return `<p>${t(`Ingen ferdselsforbud er registrert innen ${RESTRICTION_DISTANCE_M} m fra markøren. Andre lokale regler og skilt gjelder fortsatt.`,`No access ban registered within ${RESTRICTION_DISTANCE_M} m of the map pin. Other local rules and signs still apply.`)}</p>`;
  return `<ul class="dive-restriction-list">${list.map(item=>`<li><strong>${esc(item.name)}</strong> ${esc(item.type)}<br>${esc(item.rule)}${item.link?` <a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">${t("Faktaark","Fact sheet")}</a>`:""}</li>`).join("")}</ul>
    <p>${t(`Innen ${RESTRICTION_DISTANCE_M} m fra markøren. Noen forbud gjelder bare på land. Les faktaarket før du drar. Kilde: Miljødirektoratet (NLOD 2.0).`,`Within ${RESTRICTION_DISTANCE_M} m of the map pin. Dates are day.month. Some bans cover land only; read the fact sheet before you go. Source: Miljødirektoratet (NLOD 2.0).`)}</p>`;
}

const range=({min,max})=>min===max?num(min):`${num(min)}–${num(max)}`;
function speciesHTML({species,radius,partial,depth}){
  const caveat=t("Funn fra GBIF, blant annet Artsobservasjoner, siden 1980. De kan være fisket opp, skylt i land eller feilplassert, så et funn er ingen garanti for at du ser arten.","Records from GBIF, including Norwegian Artsobservasjoner, since 1980. They can be caught, washed ashore or misplaced, so a record is not a promise of a sighting.");
  if(!species.length)return `<p>${t(`Ingen marine arter er registrert innen ${radius} m fra markøren. Det betyr som regel at ingen har meldt inn noe.`,`No marine species recorded within ${radius} m of the map pin. That usually means nobody has reported any.`)}</p>`;
  const row=item=>`<li><a href="https://www.gbif.org/species/${esc(item.key)}" target="_blank" rel="noopener noreferrer">${item.norwegian?`${esc(item.norwegian)} <i>${esc(item.name)}</i>`:`<i>${esc(item.name)}</i>`}</a><span>${item.count}×${item.lastYear?`${t(`, sist ${item.lastYear}`,`· last ${item.lastYear}`)}`:""}</span></li>`;
  const top=species.slice(0,12),rest=species.slice(12);
  return `<p>${t(`${species.length} ${species.length===1?"art":"arter"} innen ${radius} m fra markøren${partial?" (fra et utvalg av funnene)":""}.`,`${species.length} species within ${radius} m of the map pin${partial?" (from a sample of the records)":""}.`)}</p>${depth?`<p>${t(`Dybde oppgitt på ${depth.count} av funnene: ${range(depth)} m. Det er dybden på funnene, ikke på dykkestedet.`,`Depth noted on ${depth.count} of the finds: ${range(depth)} m. That is the depth of the finds, not of the site.`)}</p>`:""}
    <ul class="dive-species-list">${top.map(row).join("")}</ul>
    ${rest.length?`<details><summary>${t(`Vis ${rest.length} til`,`Show ${rest.length} more`)}</summary><ul class="dive-species-list">${rest.map(row).join("")}</ul></details>`:""}
    <p>${caveat}</p>`;
}

// Kartverket's nautical raster chart (soundings and depth contours), Norway only.
const SEA_CHART_URL="https://cache.kartverket.no/v1/wmts/1.0.0/sjokartraster/default/webmercator/{z}/{y}/{x}.png";
const SEA_CHART_BOUNDS=[[57.6,3.7],[71.6,32]];

const EMPTY_DETAIL=`<div class="dive-empty"><strong>${t("Velg et sted","Select a site")}</strong><span>${t("Trykk på en markør i kartet eller et navn i listen.","Tap a marker on the map or a name in the list.")}</span></div>`;
const ICONS={back:'<path d="m15 5-7 7 7 7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',place:'<path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.4"/>',filter:'<path d="M4 7h16M7 12h10M10 17h4"/>'};
const icon=name=>`<svg class="dive-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
export function diveMapHTML(){
  return `<main class="dive-page dive-app" lang="${diveLanguage}" data-view="list" data-sheet="half">
    <section class="dive-top" aria-label="${t("Søk","Search")}">
      <div class="dive-title"><button class="dive-icon-button" type="button" data-go-diverse aria-label="${t("Tilbake til Diverse","Back to Diverse")}">${icon("back")}</button><h1>${t("Dykkekart","Dive map")}</h1></div>
      <div class="dive-search"><label><span class="dive-sr">${t("Søk etter dykkesteder","Search dive sites")}</span><input id="dive-query" type="search" placeholder="${t("Søk etter sted eller region","Search for a site or region")}" autocomplete="off" enterkeyhint="search"></label>
        <button class="dive-filter-toggle" id="dive-filter-toggle" type="button" aria-expanded="false" aria-controls="dive-filters">${icon("filter")}<span>${t("Filtre","Filters")}</span><b id="dive-more-count" hidden></b></button></div>
      <div class="dive-chips" role="group" aria-label="${t("Hurtigfiltre","Quick filters")}">
        <button class="dive-chip" id="dive-locate" type="button" aria-describedby="dive-location-status">${t("Nær meg","Near me")}</button>
        <button class="dive-chip" type="button" data-chip="dive-kind" data-value="wreck">${t("Vrak","Wrecks")}</button>
        <button class="dive-chip" type="button" data-chip="dive-entry" data-value="shore">${t("Fra land","Shore")}</button>
        <button class="dive-chip" type="button" data-chip="dive-parking-filter" data-value="known">${t("Parkering","Parking")}</button>
        <button class="dive-chip" type="button" data-chip="dive-entry" data-value="boat">${t("Båt","Boat")}</button>
        <button class="dive-chip" type="button" data-chip="dive-saved" data-value="saved">${t("Lagret","Saved")}</button>
        <button class="dive-chip dive-chip-link" id="dive-log-open" type="button">${t("Min dykkelogg","My dive log")}</button>
        <button class="dive-chip dive-chip-link" id="dive-language" type="button" lang="${t("en","no")}">${t("English","Norsk")}</button>
      </div>
      <p class="dive-location-status" id="dive-location-status" role="status" aria-live="polite">${t("Valgfritt: Kartet spør om posisjonen din bare når du trykker på knappen. Den brukes til avstand i luftlinje og blir ikke lagret.","Optional: location is requested only if you tap the button. Used locally for straight-line distances; not saved or exported.")}</p>
    </section>
    <section class="dive-filters" id="dive-filters" aria-label="${t("Filtre","Filters")}" hidden>
      <div class="dive-filters-head"><h2>${t("Filtre","Filters")}</h2><button class="dive-icon-button" id="dive-filter-close" type="button" aria-label="${t("Lukk filtre","Close filters")}">${icon("close")}</button></div>
      <div class="dive-filter-grid">
        <label><span>${t("Land","Country")}</span><select id="dive-country"><option value="all">${t("Alle land","All countries")}</option></select></label>
        <label><span>${t("Fylke eller område","County or area")}</span><select id="dive-region"><option value="all">${t("Alle områder","All regions")}</option></select></label>
        <label><span>Type</span><select id="dive-kind"><option value="all">${t("Alle","Any")}</option><option value="nature">${t("Natur","Nature")}</option><option value="wreck">${t("Vrak","Wreck")}</option></select></label>
        <label><span>${t("Fra land eller båt","Entry")}</span><select id="dive-entry"><option value="all">${t("Begge","Shore or boat")}</option><option value="shore">${t("Dykk fra land","Shore dive")}</option><option value="boat">${t("Dykk fra båt","Boat dive")}</option></select></label>
        <label><span>${t("Parkering","Parking")}</span><select id="dive-parking-filter"><option value="all">${t("Alle steder","All sites")}</option><option value="known">${t("Landdykk med omtalt parkering","Shore dives with known parking")}</option></select></label>
        <label><span>${t("Nivå","Level")}</span><select id="dive-level"><option value="all">${t("Alle","All")}</option>${Object.entries(LEVEL_NAMES).map(([value,name])=>`<option value="${value}">${name}</option>`).join("")}</select></label>
        <label><span>${t("Dypeste punkt, høyst (m)","Deepest point, up to (m)")}</span><input id="dive-depth" type="number" min="0" step="1" placeholder="m"></label>
        <label><span>${t("Dyreliv","Wildlife")}</span><select id="dive-wildlife"><option value="all">${t("Alle arter","All species")}</option></select></label>
        <label><span>${t("Vis steder","Show sites")}</span><select id="dive-wildlife-mode"><option value="include">${t("Med denne arten","With this species")}</option><option value="exclude">${t("Uten denne arten","Without this species")}</option></select></label>
        <label><span>${t("Lagret","Saved")}</span><select id="dive-saved"><option value="all">${t("Alle steder","All sites")}</option><option value="saved">${t("Mine lagrede steder","My saved sites")}</option><option value="dived">${t("Steder jeg har logget","Sites in my dive log")}</option></select></label>
        <label><span>${t("Datakvalitet","Data quality")}</span><select id="dive-quality"><option value="all">${t("Alle","All")}</option><option value="A">${t("A, best","A, strongest")}</option><option value="B">${t("B, brukbar","B, usable")}</option><option value="C">${t("C, sjekk først","C, verify first")}</option></select></label>
        <label><span>${t("Kilde","Source")}</span><select id="dive-source"><option value="all">${t("Alle kilder","All sources")}</option><option value="original">${t("Trondheim-listen","Trondheim master")}</option><option value="local">${t("Lokale guider / Dykkekart.no","Local guides / Dykkekart.no")}</option><option value="dykkepedia">Dykkepedia</option><option value="gbif">${t("Dykkeres artsfunn (GBIF)","Divers' species records (GBIF)")}</option><option value="opendivemap">OpenDiveMap</option><option value="osm">OpenStreetMap / Dive Vibe</option><option value="atlas">${t("Verdensrangering","World ranking")}</option></select></label>
      </div>
      <p class="dive-filter-note">${t("Dybdene er det kildene oppgir for stedet, ikke en dykkeplan. Posisjoner kan være omtrentlige. Sjekk adkomst, forhold og regler lokalt før du dykker.","Depths are what the sources report for a site. They are not dive plans. Positions can be approximate: check access, conditions and rules locally before you dive.")}</p>
      <div class="dive-export-actions"><span>${t("Last ned utvalget","Download this selection")}</span><button class="btn" type="button" id="dive-export-gpx">GPX</button><button class="btn" type="button" id="dive-export-csv">CSV</button><button class="btn" type="button" id="dive-export-geojson">GeoJSON</button></div>
      <p class="dive-filter-note">${t("Data fra OpenDiveMap og OpenStreetMap © bidragsyterne (ODbL 1.0). Hvert sted viser sine egne kilder.","OpenDiveMap and OpenStreetMap-derived data © contributors (ODbL 1.0). Each site lists its own sources.")}</p>
      <p class="dive-filter-note" id="dive-stats-more"></p>
      <div class="dive-filter-actions"><button class="btn" id="dive-reset" type="button">${t("Nullstill filtre","Clear filters")}</button><button class="btn primary" id="dive-filter-done" type="button">${t("Vis steder","Show sites")}</button></div>
    </section>
    <div class="dive-map-panel"><div id="dive-map-canvas" aria-label="${t("Kart over dykkesteder","Dive sites map")}"></div><button class="btn dive-depth-toggle" id="dive-depth-toggle" type="button" aria-pressed="false" disabled>${t("Sjøkart","Depth chart")}</button>${diveMapLegendHTML()}<div id="dive-map-note" class="dive-map-note">${t("Laster kartet…","Map loading…")}</div></div>
    <section class="dive-sheet" aria-label="${t("Dykkesteder","Dive sites")}">
      <button class="dive-sheet-handle" id="dive-sheet-handle" type="button" aria-label="${t("Endre størrelse på panelet","Resize the panel")}"><i aria-hidden="true"></i><span id="dive-sheet-label">${t("Dykkesteder","Dive sites")}</span></button>
      <div class="dive-list-panel">
        <div class="dive-list-head"><div class="dive-stats" id="dive-stats" aria-live="polite">${t("Laster dykkesteder…","Loading dive sites…")}</div><label class="dive-sort"><span class="dive-sr">${t("Sorter etter","Sort by")}</span><select id="dive-sort"><option value="name">${t("Sorter: Navn","Sort: Name")}</option><option value="depth">${t("Dybde","Depth")}</option><option value="level">${t("Nivå","Level")}</option><option value="quality">${t("Datakvalitet","Evidence quality")}</option><option value="nearest">${t("Nærmest meg","Nearest me")}</option><option value="global">${t("Verdensrangering","World ranking")}</option></select></label></div>
        <div id="dive-places" class="dive-places"></div>
        <div id="dive-list" class="dive-list"></div>
      </div>
      <aside class="dive-side" aria-label="${t("Om stedet","Site details")}"><button class="dive-back" type="button" data-dive-close>${icon("back")}${t("Alle steder","All sites")}</button><div class="dive-inspector" id="dive-inspector">${EMPTY_DETAIL}</div></aside>
      <section class="dive-log-panel" aria-label="${t("Min dykkelogg","My dive log")}"><button class="dive-back" type="button" data-dive-close>${icon("back")}${t("Alle steder","All sites")}</button><h2>${t("Min dykkelogg","My dive log")}</h2><div id="dive-log-root"></div></section>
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
  const state={query:"",level:"all",kind:"all",quality:"all",maxDepth:"",wildlife:"all",excludeWildlife:false,sort:"name",country:"Norge",region:"all",source:"all",pageSize:200,selected:null,origin:null,entry:"all",parking:"all",savedOnly:false,saved};
  // "Saved" filters on the favourites or on the sites in the visitor's own log.
  let dived=new Map(),logReady=false;
  const applySaved=()=>{
    const choice=root.querySelector("#dive-saved")?.value||"all";
    state.savedOnly=choice!=="all";
    state.saved=choice==="dived"?new Set(dived.keys()):saved;
  };
  const showDived=()=>{
    const head=root.querySelector("#dive-inspector .dive-detail-head"),rows=dived.get(state.selected);
    head?.querySelector(".dive-dived")?.remove();
    if(head&&rows)head.insertAdjacentHTML("beforeend",`<p class="dive-dived">${t(`Du har logget ${rows.length} dykk her, sist`,`You have logged ${rows.length} ${rows.length===1?"dive":"dives"} here, last on`)} ${esc(new Date(rows[0].divedAt).toLocaleDateString(diveLocale))}.</p>`);
  };
  const data=await loadDiveCatalog(dataUrl);
  const features=data.features||[];
  diveCountryLabels(features);
  const diveLog=mountDiveLog(root.querySelector("#dive-log-root"),{onChange:rows=>{
    dived=new Map();
    for(const row of rows)if(row.siteId)dived.set(row.siteId,[...(dived.get(row.siteId)||[]),row]);
    applySaved();
    logReady&&render({fit:false});
    showDived();
  }});
  logReady=true;
  let currentVisible=features;
  const elements={
    query:root.querySelector("#dive-query"),country:root.querySelector("#dive-country"),region:root.querySelector("#dive-region"),source:root.querySelector("#dive-source"),level:root.querySelector("#dive-level"),kind:root.querySelector("#dive-kind"),quality:root.querySelector("#dive-quality"),
    depth:root.querySelector("#dive-depth"),wildlife:root.querySelector("#dive-wildlife"),wildlifeMode:root.querySelector("#dive-wildlife-mode"),sort:root.querySelector("#dive-sort"),entry:root.querySelector("#dive-entry"),parking:root.querySelector("#dive-parking-filter"),saved:root.querySelector("#dive-saved"),locate:root.querySelector("#dive-locate"),stats:root.querySelector("#dive-stats"),
    list:root.querySelector("#dive-list"),inspector:root.querySelector("#dive-inspector"),map:root.querySelector("#dive-map-canvas"),
    note:root.querySelector("#dive-map-note"),depthToggle:root.querySelector("#dive-depth-toggle"),locationStatus:root.querySelector("#dive-location-status"),csv:root.querySelector("#dive-export-csv"),geojson:root.querySelector("#dive-export-geojson")
  };
  root.querySelector("[data-go-diverse]")?.addEventListener("click",onBack);
  root.querySelector("#dive-language")?.addEventListener("click",()=>{saveDiveLanguage(t("en","no"));location.reload()});
  // Layout: on a phone the list and details live in a sheet over the map; on a
  // computer they are columns beside it. data-view and data-sheet drive the CSS.
  const app=root.querySelector(".dive-app"),sheet=root.querySelector(".dive-sheet"),handle=root.querySelector("#dive-sheet-handle"),sheetLabel=root.querySelector("#dive-sheet-label");
  const filters=root.querySelector("#dive-filters"),filterToggle=root.querySelector("#dive-filter-toggle"),filterDone=root.querySelector("#dive-filter-done");
  const compact=()=>Boolean(globalThis.matchMedia?.("(max-width:760px)").matches);
  let listLabel=t("Dykkesteder","Dive sites"),sizeWatch=null,leaving=false,replaying=false;
  const mountedHash=globalThis.location?.hash,browser=globalThis.history;
  const setSheet=size=>{if(app)app.dataset.sheet=size};
  const setView=(view,label)=>{
    if(!app)return;
    app.dataset.view=view;
    if(sheetLabel)sheetLabel.textContent=label||listLabel;
  };
  const setFilters=open=>{
    if(!filters||filters.hidden===!open)return;
    filters.hidden=!open;
    filterToggle?.setAttribute("aria-expanded",String(open));
    if(app)app.dataset.filters=open?"open":"";
    // On a phone the filters cover the page, so they are a step for the back button too.
    if(replaying||!browser?.pushState)return;
    if(open&&compact())browser.pushState({dive:{view:"filters",depth:(browser.state?.dive?.depth||0)+1}},"",location.href);
    else if(!open&&browser.state?.dive?.view==="filters")browser.back();
  };
  // The phone's back button closes an open site instead of leaving the map, and
  // the address bar always holds a link to the open site.
  const siteById=id=>features.find(feature=>String(feature.properties?.ID)===id||feature.properties?.Andre_ID?.includes(id));
  const siteUrl=id=>{
    const url=new URL(location.href);
    if(id)url.searchParams.set("dive",id);else url.searchParams.delete("dive");
    return url.href;
  };
  const remember=(view,id)=>{
    if(replaying||!browser?.pushState||!app)return;
    const now=browser.state?.dive||{depth:0},next={dive:{view,depth:now.depth}};
    // Moving from site to site is one step; the list and the log are others.
    if(app.dataset.view===view){browser.replaceState(next,"",siteUrl(id));return}
    next.dive.depth++;
    browser.pushState(next,"",siteUrl(id));
  };
  const forget=()=>{
    if(replaying||!browser?.pushState)return;
    const depth=browser.state?.dive?.depth||0;
    if(depth){leaving=true;browser.go(-depth)}else browser.replaceState(null,"",siteUrl(null));
  };
  const onHistory=()=>{
    if(disposed||location.hash!==mountedHash)return;
    if(leaving){leaving=false;browser.replaceState(null,"",siteUrl(null));return}
    const id=new URLSearchParams(location.search).get("dive"),view=browser.state?.dive?.view;
    replaying=true;
    try{
      setFilters(view==="filters");
      if(view==="filters")return;
      if(view==="log")openLog();
      else if(id){
        const feature=siteById(id);
        if(feature&&state.selected===String(feature.properties.ID))setView("detail",String(feature.properties.Navn||t("Dykkested","Site")));
        else if(feature)selectFeature(feature);
      }else if(app.dataset.view!=="list")closeDetail();
    }finally{replaying=false}
  };
  const openLog=()=>{map?.closePopup?.();setFilters(false);remember("log",state.selected);setView("log",t("Min dykkelogg","My dive log"));setSheet("full")};
  const closeDetail=()=>{
    map?.closePopup?.();
    forget();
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
  root.querySelector("#dive-filter-close")?.addEventListener("click",()=>{setFilters(false);filterToggle?.focus()});
  // On a computer the filters cover only the list, so a click beside them closes them.
  const closeBeside=event=>{
    if(filters&&!filters.hidden&&!compact()&&!event.target.closest?.(".dive-filters,.dive-top"))setFilters(false);
  };
  document.addEventListener("pointerdown",closeBeside);
  filterDone?.addEventListener("click",()=>{setFilters(false);filterToggle?.focus()});
  root.querySelectorAll("[data-dive-close]").forEach(button=>button.addEventListener("click",closeDetail));
  root.querySelector("#dive-log-open")?.addEventListener("click",openLog);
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
  const countryNames=[...countryCounts.keys()].sort((a,b)=>a==="Norge"?-1:b==="Norge"?1:diveCountryLabel(a).localeCompare(diveCountryLabel(b),"nb"));
  elements.country?.insertAdjacentHTML("beforeend",
    countryNames.map(name=>`<option value="${esc(name)}">${esc(diveCountryLabel(name))} (${countryCounts.get(name)})</option>`).join(""));
  if(elements.country)elements.country.value=countryCounts.has("Norge")?"Norge":"all";
  state.country=elements.country?.value||"all";
  const homeCountry=state.country;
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
      elements.region.innerHTML=`<option value="all">${t("Alle fylker","All counties")}</option>`+
        `<optgroup label="${t("Landsdeler","Parts of Norway")}">${diveNorwayParts.map(part=>[part,relevant.filter(f=>diveFeatureRegions(f).includes(`l:${part}`)).length]).filter(([,count])=>count).map(([part,count])=>`<option value="l:${esc(part)}">${esc(divePartLabel(part))} (${count})</option>`).join("")}</optgroup>`+
        `<optgroup label="${t("Regioner","Districts")}">${diveNorwayDistricts.map(name=>[name,relevant.filter(f=>diveFeatureRegions(f).includes(`d:${name}`)).length]).filter(([,count])=>count).map(([name,count])=>`<option value="d:${esc(name)}">${esc(name)} (${count})</option>`).join("")}</optgroup>`+
        [...counties].sort(byName).map(([county,row])=>
        `<optgroup label="${esc(county||t("Annet","Other"))}"><option value="f:${esc(county)}">${county?`${t(`Hele ${esc(county)}`,`All of ${esc(county)}`)}`:t("Ukjent fylke","County not known")} (${row.total})</option>${
          [...row.towns].sort(byName).map(([town,count])=>`<option value="k:${esc(county)}|${esc(town)}">${esc(town)} (${count})</option>`).join("")}</optgroup>`).join("");
      elements.region.value="all";
      state.region="all";
      return;
    }
    const areas=[...new Set(relevant.map(f=>String(f.properties?.Område||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"no"));
    elements.region.innerHTML=`<option value="all">${t("Alle områder","All regions")}</option>`+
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
  const failedNote=data.failed?.length?` ${data.failed.length} ${t("kilder er utilgjengelige.","sources unavailable.")}`:"";
  const drawParking=list=>{
    parkLayer?.clearLayers();
    if(!parkLayer)return;
    for(const item of list.slice(0,30)){
      window.L.marker([item.lat,item.lon],{icon:window.L.divIcon({className:"dive-parking-marker",html:"<span>P</span>",iconSize:[26,26],iconAnchor:[13,13]}),keyboard:true,title:`${t("Parkering","Parking")} ${item.distance} m`})
        .bindPopup(`<strong>${esc(item.kind)}</strong><br>${item.name?`${esc(item.name)}<br>`:""}${item.distance} ${t("m fra dykkestedet","m from the dive site")}${item.spaces?` · ${t(`${item.spaces} plasser`,`${item.spaces} spaces`)}`:""}<br><a href="${esc(directionsUrl(item))}" target="_blank" rel="noopener noreferrer">${t("Kjør hit","Drive here")}</a>`).addTo(parkLayer);
    }
  };
  // The parking answer comes right under the depth: first what the sources say,
  // then the closest registered area once the road register has answered.
  const showParking=(feature,list=null)=>{
    const entry=diveFeatureEntry(feature),told=diveSiteParking(feature),head=elements.inspector.querySelector(".dive-site-tools");
    if(!head||(entry.boat&&!entry.shore)||(!entry.shore&&!told))return;
    const near=list?.[0],lines=[];
    if(told){
      const label=told.status==="known"?t("Parkering","Parking"):t("Begrenset parkering","Limited parking");
      lines.push(`<span>${told.text?`${label}: ${esc(told.text)}`:told.status==="known"?t("Parkering ved stedet","Parking at the site"):label}</span>`);
    }
    if(near)lines.push(`<a href="${esc(directionsUrl(near))}" target="_blank" rel="noopener noreferrer">${t(`Nærmeste registrerte plass er ${near.distance} m unna`,`Closest registered parking is ${near.distance} m away`)}</a>`);
    else if(!told&&list)lines.push(`<span>${t("Parkering er ikke omtalt eller registrert. Sjekk før du drar.","No parking is mentioned or registered. Check before you go.")}</span>`);
    if(!lines.length)return;
    elements.inspector.querySelector(".dive-park-line")?.remove();
    head.insertAdjacentHTML("afterend",`<div class="dive-park-line"><b class="dive-pin-park" aria-hidden="true">P</b><div>${lines.join("")}</div></div>`);
  };
  const addSiteTools=feature=>{
    const id=String(feature?.properties?.ID??""),bar=document.createElement("div");
    if(!id)return;
    bar.className="dive-site-tools";
    bar.innerHTML=`<button class="btn" type="button" data-dive-save></button><button class="btn" type="button" data-dive-share>${t("Kopier lenke","Copy link")}</button><button class="btn" type="button" data-dive-log>${t("Loggfør dykk","Log a dive")}</button>`;
    const point=diveFeaturePoint(feature);
    if(point)bar.insertAdjacentHTML("afterbegin",`<a class="btn primary" href="${esc(directionsUrl(point))}" target="_blank" rel="noopener noreferrer">${t("Veibeskrivelse","Directions")}</a>`);
    bar.querySelector("[data-dive-log]").addEventListener("click",openLog);
    const save=bar.querySelector("[data-dive-save]"),share=bar.querySelector("[data-dive-share]");
    const label=()=>{save.textContent=saved.has(id)?t("★ Lagret","★ Saved"):t("☆ Lagre","☆ Save");save.setAttribute("aria-pressed",String(saved.has(id)))};
    label();
    save.addEventListener("click",()=>{
      try{saved=toggleDiveFavourite(storage,id);applySaved();label();if(state.savedOnly)render({fit:false})}catch{save.textContent=t("Nettleseren blokkerer lagring","This browser blocks saving");setTimeout(label,3500)}
    });
    share.addEventListener("click",async()=>{
      const url=diveShareUrl(id,location.href);
      try{await navigator.clipboard.writeText(url);share.textContent=t("Lenken er kopiert","Link copied");setTimeout(()=>{share.textContent=t("Kopier lenke","Copy link")},2500)}catch{prompt(t("Kopier denne lenken","Copy this link"),url)}
    });
    elements.inspector.querySelector(".dive-depth-scale,.dive-depth-none")?.after(bar);
  };
  const selectFeature=(feature,{zoom=true}={})=>{
    state.selected=feature?.properties?.ID==null?null:String(feature.properties.ID);
    map?.closePopup?.();
    diveLog.selectSite(feature);
    elements.inspector.innerHTML=featureDetail(feature,{origin:state.origin});
    const gallery=document.createElement("section");
    gallery.className="dive-photos dive-gallery";
    gallery.innerHTML=`<h3>${t("Bilder","Photos")}</h3><div role="status">${t("Leter etter bilder…","Looking for photos…")}</div>`;
    elements.inspector.querySelector(".dive-detail")?.append(gallery);
    const photoBox=gallery.lastElementChild;
    fetchDivePhotos(feature,photoFetch).then(photos=>{if(!disposed)photoBox.innerHTML=photoGalleryHTML(photos)})
      .catch(()=>{if(!disposed)photoBox.textContent=t("Bildene er ikke tilgjengelige nå. Prøv Google-lenkene lenger ned.","Photos are unavailable right now. Try the Google links further down.")});
    if(diveFeaturePoint(feature)){
      const section=document.createElement("section");
      section.className="dive-photos dive-species";
      section.innerHTML=`<h3>${t("Arter registrert i nærheten","Species recorded nearby")}</h3><div role="status">${t("Leter etter artsfunn…","Looking for species records…")}</div>`;
      gallery.before(section);
      const speciesBox=section.lastElementChild;
      fetchDiveSpecies(feature,speciesFetch).then(result=>{if(!disposed)speciesBox.innerHTML=speciesHTML(result)})
        .catch(()=>{if(!disposed)speciesBox.textContent=t("Artsfunnene er ikke tilgjengelige nå.","Species records are unavailable right now.")});
    }
    const near=diveNeighbours(feature,features);
    if(near.length){
      const section=document.createElement("section");
      section.className="dive-photos dive-neighbours";
      section.innerHTML=`<h3>${t("Andre steder i nærheten","Other sites nearby")}</h3><ul class="dive-species-list">${near.map(({feature:other,km})=>
        `<li><button type="button" data-near="${esc(other.properties.ID)}">${esc(other.properties.Navn)}</button><span>${km<1?`${Math.round(km*1000)} m`:`${num(km)} km`}${diveFeatureLevel(other)==="UNKNOWN"?"":`, ${esc((LEVEL_NAMES[diveFeatureLevel(other)]||"").toLowerCase())}`}</span></li>`).join("")}</ul>`;
      section.addEventListener("click",event=>{
        const id=event.target.closest?.("[data-near]")?.dataset.near,other=near.find(item=>String(item.feature.properties.ID)===id);
        if(other)selectFeature(other.feature);
      });
      gallery.before(section);
    }
    addSiteTools(feature);
    showDived();
    showParking(feature);
    drawParking([]);
    if(diveParkingRequests(feature).length){
      const section=document.createElement("section"),id=state.selected;
      section.className="dive-photos dive-parking";
      section.innerHTML=`<h3>${t("Parkering og luft","Parking and air")}</h3><div role="status">${t("Leter etter parkering…","Looking for parking…")}</div>`;
      elements.inspector.querySelector(".dive-species")?.before(section);
      const box=section.lastElementChild,point=diveFeaturePoint(feature);
      fetchDiveParking(feature,conditionsFetch).then(list=>{if(!disposed){box.innerHTML=parkingHTML(list,point);if(state.selected===id){drawParking(list);showParking(feature,list)}}})
        .catch(()=>{if(!disposed)box.innerHTML=`<p>${t("Parkeringsregisteret er ikke tilgjengelig nå.","The parking register is unavailable right now.")} <a href="${esc(parkingSearchUrl(point))}" target="_blank" rel="noopener noreferrer">${t("Søk i Google Maps","Search in Google Maps")}</a></p>`});
    }
    if(diveRestrictionUrl(feature)){
      const section=document.createElement("section");
      section.className="dive-photos dive-restrictions";
      section.innerHTML=`<h3>${t("Ferdselsforbud i verneområder","Access bans in nature reserves")}</h3><div role="status">${t("Sjekker…","Checking…")}</div>`;
      elements.inspector.querySelector(".dive-species")?.before(section);
      const box=section.lastElementChild;
      fetchDiveRestrictions(feature,conditionsFetch).then(list=>{if(!disposed){box.innerHTML=restrictionsHTML(list);section.classList.toggle("has-ban",list.length>0);if(list.length)elements.inspector.querySelector(".dive-site-tools")?.after(section)}})
        .catch(()=>{if(!disposed)box.textContent=t("Fikk ikke sjekket ferdselsforbud nå. Slå opp området i Naturbase før du drar.","Could not check access bans right now. Look the area up in Naturbase before you go.")});
    }
    if(diveConditionsUrl(feature)){
      const inland=Boolean(feature.properties?.Innland_km);
      const section=document.createElement("section");
      section.className="dive-photos dive-conditions";
      section.innerHTML=`<h3>${t("Vær og sjø","Weather and sea")}</h3><div role="status"><button class="btn" type="button">${t("Vis vær og sjø","Show weather and sea")}</button></div>`;
      if(inland)section.querySelector("button").textContent=t("Vis vind og dagslys","Show wind and daylight");
      elements.inspector.querySelector(".dive-species")?.before(section);
      const box=section.lastElementChild;
      box.querySelector("button").addEventListener("click",()=>{
        box.textContent=t("Henter fra Meteorologisk institutt og Kartverket…","Asking MET Norway and Kartverket…");
        let seaHours=null,windHours=null;
        const part=(promise,html,failed)=>promise.then(html).catch(()=>`<p>${failed}</p>`);
        Promise.all([
          inland?"":part(fetchDiveConditions(feature,conditionsFetch).then(data=>{seaHours=data?.hours;return data}),conditionsHTML,t("Havvarselet er ikke tilgjengelig nå.","The sea forecast is unavailable right now.")),
          part(fetchDiveWind(feature,conditionsFetch).then(data=>{windHours=data?.hours;return data}),windHTML,t("Vindvarselet er ikke tilgjengelig nå.","The wind forecast is unavailable right now.")),
          diveTideUrl(feature)?part(fetchDiveTide(feature,conditionsFetch),tideHTML,t("Tidevannstabellen er ikke tilgjengelig nå.","The tide table is unavailable right now.")):""
        ]).then(([sea,wind,tide])=>{if(!disposed)box.innerHTML=(diveFeatureCountry(feature)==="Norge"?daylightHTML(diveFeaturePoint(feature)):"")+wind+sea+forecastHTML(diveForecastHours(seaHours,windHours),diveFeaturePoint(feature))+tide+(inland?`<p>${t(`${num(feature.properties.Innland_km)} km fra sjøen, så her er det verken tidevann eller havvarsel. Vind: Meteorologisk institutt (CC BY 4.0).`,`${feature.properties.Innland_km} km from the sea: no tide or sea forecast here. Wind: MET Norway (CC BY 4.0).`)}</p>`:"")});
      });
    }
    const estimate=elements.inspector.querySelector("[data-dive-depth-estimate]");
    estimate?.addEventListener("click",async()=>{
      const result=elements.inspector.querySelector("[data-dive-depth-result]");
      if(!result)return;
      estimate.disabled=true;
      result.textContent=t("Slår opp omtrentlig bunndybde hos EMODnet…","Looking up approximate seabed elevation in EMODnet…");
      try{
        const sample=await fetchDiveBathymetry(feature);
        if(disposed||state.selected!==String(feature?.properties?.ID))return;
        result.textContent=sample.status==="model"
          ?`${t(`Anslått bunndybde ved markøren: ca. ${num(sample.depth)} m (snitt i en rute i EMODnets modell${sample.spread!==null?`, ${num(sample.spread)} m forskjell innen ruten`:""}). Dette er ikke dybden på dykket, og skråningen ved siden av kan være mye dypere eller grunnere.`,`Estimated seabed depth at map coordinate: ~${sample.depth} m (EMODnet DTM cell mean${sample.spread!==null?`, cell range ${sample.spread} m`:""}). This is NOT a dive depth and may differ greatly from the nearby slope.`)}`
          :sample.status==="land-or-dry"||sample.status==="shoreline"
            ?t("Markøren ligger på eller ved land, eller det er for grunt til et pålitelig anslag.","The mapped GPS point is at/near land or too shallow for a reliable depth estimate. No depth assigned.")
            :t("Modellen har ingen brukbar dybde her.","No usable seabed depth at this map position; no estimate assigned.");
      }catch(error){
        if(disposed)return;
        result.textContent=t("Dybdeoppslaget er ikke tilgjengelig nå. Bruk sjøkartet.","Bathymetry lookup unavailable. No depth has been inferred; consult local nautical charts.");
      }finally{if(!disposed)estimate.disabled=false;}
    });
    // Read in the order you plan a dive; data provenance comes last.
    const article=elements.inspector.querySelector(".dive-detail");
    for(const part of [".dive-conditions",".dive-parking",".dive-restrictions",".dive-species",".dive-neighbours",".dive-gallery",".dive-about-data"]){
      const section=article?.querySelector(`:scope>${part}`);
      if(section)article.append(section);
    }
    setFilters(false);
    remember("detail",state.selected);
    setView("detail",String(feature?.properties?.Navn||t("Dykkested","Site")));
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
      box.innerHTML=`<strong>${esc(spot.name)}</strong><span>${spot.lat.toFixed(5)}, ${spot.lon.toFixed(5)}</span><span>${spot.depth===null?t("Ukjent dybde","Depth unknown"):`${t(`Bunn ca. ${num(spot.depth)} m (modell)`,`Seabed ~${esc(spot.depth)} m (model)`)}`}</span><button class="btn" type="button">${t("Slett punktet","Delete spot")}</button>`;
      box.querySelector("button").addEventListener("click",()=>{try{removeDiveSpot(storage,spot.id)}catch{}drawSpots()});
      window.L.circleMarker([spot.lat,spot.lon],{radius:9,weight:3,color:"#fff",fillColor:"#d9480f",fillOpacity:1,bubblingMouseEvents:false})
        .bindTooltip(`${t("Mitt punkt:","My spot:")} ${esc(spot.name)}`,{direction:"top"}).bindPopup(box).addTo(spotLayer);
    }
  };
  const openSpotForm=latlng=>{
    const lat=latlng.lat,lon=typeof latlng.wrap==="function"?latlng.wrap().lng:latlng.lng;
    const box=document.createElement("form");
    box.className="dive-spot-popup";
    box.innerHTML=`<strong>${t("Nytt punkt","New spot")}</strong><span>${lat.toFixed(5)}, ${lon.toFixed(5)}</span><span data-spot-depth role="status">${t("Slår opp bunndybde…","Looking up seabed depth…")}</span><label>${t("Navn","Name")}<input name="spot" maxlength="80" required autocomplete="off"></label><button class="btn" type="submit">${t("Lagre punktet","Save my spot")}</button><small>${t("Lagres bare i denne nettleseren. Stol mer på tallene i sjøkartet enn på modellen.","Saved only in this browser. Trust the chart soundings over the model.")}</small>`;
    let depth=null;
    const depthNode=box.querySelector("[data-spot-depth]");
    fetchDiveBathymetry({geometry:{type:"Point",coordinates:[lon,lat]},properties:{}}).then(sample=>{
      depth=sample.status==="model"?sample.depth:null;
      depthNode.textContent=depth===null?t("Modellen har ingen brukbar dybde her. Les av sjøkartet.","No usable model depth here. Read the chart."):`${t(`Bunn ca. ${num(depth)} m (EMODnets modell)`,`Seabed ~${depth} m (EMODnet model, approximate)`)}`;
    }).catch(()=>{depthNode.textContent=t("Dybdeoppslaget er ikke tilgjengelig nå. Les av sjøkartet.","Depth lookup unavailable. Read the chart.")});
    box.addEventListener("submit",event=>{
      event.preventDefault();
      try{
        if(!storage)throw new Error(t("Nettleseren blokkerer lagring.","This browser blocks local storage."));
        addDiveSpot(storage,{name:box.elements.spot.value,lat,lon,depth});
        map?.closePopup();drawSpots();
      }catch(error){depthNode.textContent=error?.message||t("Fikk ikke lagret punktet.","Could not save the spot.")}
    });
    window.L.popup({maxWidth:260,autoPanPaddingTopLeft:[10,58],autoPanPaddingBottomRight:[10,10]}).setLatLng([lat,lon]).setContent(box).openOn(map);
  };
  elements.depthToggle?.addEventListener("click",()=>{
    if(!map||!seaChart)return;
    chartOn=!chartOn;
    if(!chartOn)map.closePopup?.();
    if(chartOn)seaChart.addTo(map);else map.removeLayer(seaChart);
    elements.depthToggle.setAttribute("aria-pressed",String(chartOn));
    elements.depthToggle.title=chartOn?t("Trykk i kartet for å lese av en dybde og lagre et eget punkt","Tap the map to read a depth and save your own spot"):"";
    elements.depthToggle.textContent=chartOn?t("Trykk i kartet for dybde","Tap the map for depth"):t("Sjøkart","Depth chart");
  });

  const makePin=feature=>{
    const {lat,lon}=diveFeaturePoint(feature);
    const marker=window.L.marker([lat,lon],{
      icon:window.L.divIcon({
        className:`dive-leaflet-marker ${diveMarkerClass(feature)}`,
        html:diveMarkerHTML(feature),iconSize:[36,42],iconAnchor:[18,40],popupAnchor:[0,-40]
      }),keyboard:true,riseOnHover:true,title:String(feature.properties?.Navn||t("Dykkested","Site"))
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
        ?`${t(`Viser alle ${mappedVisible.length} steder i utvalget som har posisjon.${failedNote}`,`${features.length} sourced records · all ${mappedVisible.length} mapped sites in this filter are shown.${failedNote}`)}`
        :`${t(`${mappedVisible.length} steder vises som prikker. ${pinned?`${pinned} har full markør i dette utsnittet`:"Zoom inn for å se fulle markører"}.${failedNote}`,`${features.length} sourced records · ${mappedVisible.length} mapped sites shown as dots; ${pinned?`${pinned} with full markers in this view`:"zoom in for full markers"}.${failedNote}`)}`;
    }
  };
  let quiet=false;
  // Typing a place offers it as an area; the chosen area stays visible with a way out.
  const KINDS={country:t("Land","Country"),part:t("Landsdel","Part of Norway"),county:t("Fylke","County"),district:t("Region","District"),town:t("Kommune","Municipality"),area:t("Område","Area")};
  const setPlace=(country,region)=>{
    quiet=true;
    elements.country.value=country;state.country=country;refreshRegions();
    elements.region.value=region;state.region=region;
    elements.query.value="";state.query="";state.pageSize=200;
    quiet=false;
    elements.query.blur();setView("list");setSheet("half");
    render();
    elements.list.scrollTop=0;
  };
  const drawPlaces=()=>{
    const box=root.querySelector("#dive-places");
    if(!box)return;
    const found=divePlaceSuggestions(features,state.query),region=state.region.split("|").pop().replace(/^[ldfk]:/,"");
    const chosen=state.region!=="all"?(state.region.startsWith("l:")?divePartLabel(region):region||t("Ukjent fylke","County not known")):state.country==="all"?t("Alle land","All countries"):state.country!==homeCountry?diveCountryLabel(state.country):"";
    box.innerHTML=(chosen?`<button class="dive-place-chosen" type="button" data-place-clear aria-label="${t("Fjern området","Clear the area")} ${esc(chosen)}">${esc(chosen)}${icon("close")}</button>`:"")+
      found.map((row,index)=>`<button class="dive-place" type="button" data-place="${index}">${icon("place")}<span><strong>${esc(row.name)}</strong><small>${KINDS[row.kind]}${row.within&&row.within!==row.name?`, ${esc(row.within)}`:""}${row.country==="Norge"||row.kind==="country"?"":`, ${esc(diveCountryLabel(row.country))}`}</small></span><span>${row.count} ${row.count===1?t("sted","site"):t("steder","sites")}</span></button>`).join("");
    box.querySelector("[data-place-clear]")?.addEventListener("click",()=>setPlace(homeCountry,"all"));
    box.querySelectorAll("[data-place]").forEach(button=>button.addEventListener("click",()=>{const row=found[Number(button.dataset.place)];setPlace(row.country,row.region)}));
  };
  const render=({fit=true}={})=>{
    if(quiet)return;
    const visible=sortDiveFeatures(filterDiveFeatures(features,state),state.sort,{origin:state.origin});
    currentVisible=visible;
    if(state.selected&&!visible.some(feature=>String(feature.properties?.ID)===state.selected)){
      parkLayer?.clearLayers();
      state.selected=null;
      elements.inspector.innerHTML=EMPTY_DETAIL;
      if(app?.dataset.view==="detail"){forget();setView("list")}
    }
    const stats=diveStats(visible);
    const count=[...filters?.querySelectorAll("select:not(#dive-country),input")||[]].filter(field=>!["all","include",""].includes(field.value)).length,badge=root.querySelector("#dive-more-count");
    if(badge){badge.textContent=count||"";badge.hidden=!count}
    root.querySelectorAll("[data-chip]").forEach(chip=>chip.setAttribute("aria-pressed",String(root.querySelector(`#${chip.dataset.chip}`)?.value===chip.dataset.value)));
    if(filterDone)filterDone.textContent=stats.total===1?t("Vis 1 sted","Show 1 site"):`${t(`Vis ${stats.total} steder`,`Show ${stats.total} sites`)}`;
    elements.stats.innerHTML=`<strong>${stats.total} ${stats.total===1?t("sted","site"):t("steder","sites")}</strong><span>${stats.withCoordinates} ${t("på kartet","on the map")}</span>`;
    const more=root.querySelector("#dive-stats-more");
    if(more)more.textContent=`${t(`Utvalget har ${stats.nature} naturdykk og ${stats.wrecks} vrak. ${stats.withDepth} har kjent dybde, og ${stats.withWildlife} har opplysninger om dyreliv.${stats.unverifiedCoordinates?` ${stats.unverifiedCoordinates} med ubekreftet posisjon er holdt utenfor kartet.`:""}`,`This selection: ${stats.nature} nature dives and ${stats.wrecks} wrecks. ${stats.withDepth} have a documented depth and ${stats.withWildlife} list wildlife.${stats.unverifiedCoordinates?` ${stats.unverifiedCoordinates} unverified pins withheld from the map.`:""}`)}`;
    listLabel=stats.total===1?t("1 sted","1 site"):`${t(`${stats.total} steder`,`${stats.total} sites`)}`;
    if(app?.dataset.view==="list")setView("list");
    drawPlaces();
    elements.list.innerHTML=visible.slice(0,state.pageSize).map(feature=>{
      const p=feature.properties||{},max=diveFeatureMaxDepth(feature),point=diveFeaturePoint(feature),level=diveFeatureLevel(feature);
      const distance=state.origin&&point?diveDistanceKm(state.origin,point):null;
      const facts=[diveMarkerClass(feature).endsWith("wreck")?t("Vrak","Wreck"):t("Natur","Nature"),level==="UNKNOWN"?"":LEVEL_NAMES[level]||level,diveSiteParking(feature)?.status==="known"?t("P Parkering","P Parking"):"",distance===null?"":`${num(distance)} km`,dived.has(String(p.ID))?t("Logget","Logged"):"",p.Global_rangering?`${t(`Nr. ${p.Global_rangering} i verden`,`World #${p.Global_rangering}`)}`:"",
        point?"":diveCoordinateAssessment(feature).status==="unverified"?t("posisjon ikke bekreftet","position unverified"):t("ikke på kartet","not on the map")].filter(Boolean);
      const band=max===null?"none":max<=10?"10":max<=20?"20":max<=30?"30":"deep";
      return `<button class="dive-list-item ${state.selected===p.ID?"selected":""}" type="button" data-dive-id="${esc(p.ID)}">
        <span class="dive-sounding" data-band="${band}">${max===null?`<span class="dive-sr">${t("Ukjent dybde","Depth unknown")}</span><span aria-hidden="true">–</span>`:`${Math.round(max)}<span class="dive-sr"> ${t("meter dypt","metres deep")}</span>`}</span>
        <span class="dive-list-text"><strong>${esc(p.Navn)}</strong><span>${esc(divePlaceLabel(feature))}</span><small>${facts.map(item=>`<span>${esc(item)}</span>`).join("")}</small></span>
      </button>`;
    }).join("")||`<div class="dive-empty"><strong>${t("Ingen steder passer","No sites match")}</strong><span>${t("Fjern et filter eller søk etter noe annet.","Remove a filter or search for something else.")}</span><button class="btn" type="button" data-dive-clear>${t("Nullstill filtre","Clear filters")}</button></div>`;
    elements.list.querySelector("[data-dive-clear]")?.addEventListener("click",()=>root.querySelector("#dive-reset")?.click());
    if(visible.length>state.pageSize){
      elements.list.insertAdjacentHTML("beforeend",`<button class="btn" id="dive-more" type="button">${t(`Vis ${Math.min(200,visible.length-state.pageSize)} til`,`Show ${Math.min(200,visible.length-state.pageSize)} more`)}</button>`);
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
    [elements.depth,"maxDepth","input"],[elements.sort,"sort","change"],[elements.entry,"entry","change"],[elements.parking,"parking","change"],
    [elements.wildlife,"wildlife","change"]
  ]){
    element?.addEventListener(event,ev=>{state[key]=ev.currentTarget.value;render()});
  }
  elements.saved?.addEventListener("change",event=>{applySaved();render()});
  root.querySelector("#dive-reset")?.addEventListener("click",()=>{
    quiet=true;
    for(const [name,value] of [["query",""],["depth",""],["source","all"],["level","all"],["kind","all"],["quality","all"],["wildlife","all"],["entry","all"],["parking","all"],["saved","all"],["wildlifeMode","include"],["region","all"]]){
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
    elements.locate.textContent=locating?t("Finner posisjon…","Finding location…"):
      state.origin?t("Fjern posisjonen","Clear my location"):t("Nær meg","Near me");
    elements.locate.setAttribute("aria-pressed",String(Boolean(state.origin)));
  };
  // The message lies over the map on a phone: it leaves by itself or at a tap.
  let messageTimer=null;
  const hideMessage=()=>elements.locationStatus?.classList.remove("is-active");
  const locationMessage=message=>{
    clearTimeout(messageTimer);
    if(!elements.locationStatus)return;
    elements.locationStatus.textContent=message;
    elements.locationStatus.classList.add("is-active");
    if(!locating)messageTimer=setTimeout(hideMessage,6000);
  };
  elements.locationStatus?.addEventListener("click",hideMessage);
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
      locationMessage(t("Posisjonen er fjernet. Ingenting ble lagret.","Location cleared from this view. No coordinates were saved."));
      render();
      return;
    }
    if(typeof geolocation?.getCurrentPosition!=="function"){
      locationMessage(t("Nettleseren gir ikke posisjon. Listen virker fortsatt uten.","Location unavailable in this browser. The dive list still works without it."));
      return;
    }
    const requestId=++locationRequestId;
    locating=true;
    setLocationButton();
    locationMessage(t("Nettleseren spør om du vil dele posisjonen din…","Requesting browser permission for a one-time approximate distance sort…"));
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
        locationMessage(t("Nettleseren ga en ugyldig posisjon. Listen er uendret.","Browser returned an invalid position. The dive list is unchanged."));
        return;
      }
      state.origin={lat:Number(candidate.lat),lon:Number(candidate.lon)};
      state.sort="nearest";
      elements.sort.value="nearest";
      finish();
      const accuracy=Number(position?.coords?.accuracy);
      const estimated=Number.isFinite(accuracy)&&accuracy>=0
        ?` ${t(`(nøyaktighet ca. ±${Math.ceil(accuracy)} m)`,`(browser accuracy about ±${Math.ceil(accuracy)} m)`)}`:"";
      locationMessage(t("Sortert etter avstand i luftlinje","Sorted by straight-line distance")+estimated+
        t(". Posisjonen glemmes når du fjerner den eller forlater siden.",". Position stays in this page memory until you clear it or leave."));
      render();
    };
    const failure=error=>{
      if(!finish())return;
      const denied=error?.code===1;
      locationMessage(denied
        ?t("Du delte ikke posisjonen. Kartet virker fortsatt uten.","Location permission declined. Dive sites remain available without location.")
        :t("Fant ikke posisjonen din. Kartet virker fortsatt uten.","Could not determine your location. Dive sites remain available without location."));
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
  root.querySelector("#dive-export-gpx")?.addEventListener("click",()=>downloadDiveText(diveFeaturesGPX(currentVisible),t("dykkesteder.gpx","dive-sites.gpx"),"application/gpx+xml"));
  elements.csv?.addEventListener("click",()=>{
    downloadDiveText(diveFeaturesCSV(currentVisible),`${t("dykkesteder","world-dive-filtered")}.csv`,"text/csv;charset=utf-8");
  });
  elements.geojson?.addEventListener("click",()=>{
    const filters={query:state.query,country:state.country,region:state.region,source:state.source,level:state.level,kind:state.kind,quality:state.quality,maxDepth:state.maxDepth,sort:state.sort,wildlife:state.wildlife,excludeWildlife:state.excludeWildlife};
    downloadDiveText(
      diveFeaturesGeoJSON(currentVisible,{source:data.metadata?.source||null,sourceDate:data.metadata?.created||null,filters}),
      `${t("dykkesteder","world-dive-filtered")}.geojson`,"application/geo+json"
    );
  });

  render();

  try{
    ensureLeafletCSS();
    const module=leaflet||await import("https://esm.sh/leaflet@1.9.4?bundle");
    if(disposed)return ()=>{};
    window.L=module.default||module;
    map=window.L.map(elements.map,{zoomControl:true,preferCanvas:true});
    for(const [name,label] of [["in",t("Zoom inn","Zoom in")],["out",t("Zoom ut","Zoom out")]]){
      const button=elements.map.querySelector(`.leaflet-control-zoom-${name}`);
      if(button){button.title=label;button.setAttribute("aria-label",label)}
    }
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:18,attribution:'&copy; OpenStreetMap contributors'
    }).addTo(map);
    seaChart=window.L.tileLayer(SEA_CHART_URL,{maxZoom:18,bounds:SEA_CHART_BOUNDS,attribution:`${t("Sjøkart &copy;","Sea chart &copy;")} <a href="https://www.kartverket.no/">Kartverket</a>${t(", ikke til navigasjon","· not for navigation")}`});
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
    elements.note.textContent=t("Kartet er ikke tilgjengelig nå. Listen og søket virker fortsatt.","Interactive basemap unavailable; the searchable sourced location list still works.");
    elements.map.innerHTML=`<div class="dive-map-fallback">${t("Kartet kunne ikke lastes.","Map library could not load.")}<br><small>${esc(error?.message||error)}</small></div>`;
  }

  // A shared link (?dive=ID) opens that site, also outside the default country.
  globalThis.addEventListener?.("popstate",onHistory);
  const shared=siteId?siteById(siteId):null;
  if(shared){
    const country=diveFeatureCountry(shared);
    if(state.country!=="all"&&state.country!==country){state.country=country;if(elements.country)elements.country.value=country;refreshRegions();render()}
    replaying=true;
    try{selectFeature(shared)}finally{replaying=false}
  }

  return ()=>{
    disposed=true;
    clearTimeout(messageTimer);document.removeEventListener("pointerdown",closeBeside);
    globalThis.removeEventListener?.("popstate",onHistory);
    if(browser?.replaceState&&location.search.includes("dive="))browser.replaceState(null,"",siteUrl(null));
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
