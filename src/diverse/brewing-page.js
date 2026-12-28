import {pageHead} from "../shell/page-parts.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {plainError} from "../platform/plain-error.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {mountBrewingIngredients} from "./brewing/inventory.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {brewingEndpoint,loadBrewingServiceConfig} from "./brewing/backend-config.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {folkBrewingFetch,LEGACY_READ_BASE,NTNU_READ_BASE} from "./brewing/legacy-read-client.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
const LEGACY_BREWING_URL="https://tormt.folk.ntnu.no/diverse/Brygging/";
const MODULES=[
  "./src/diverse/brewing/legacy/hydrometer-filter.js",
  "./src/diverse/brewing/legacy/hydrometer-intelligence.js",
  "./src/diverse/brewing/legacy/hydrometer-render.js",
  "./src/diverse/brewing/legacy/google-drive-sync.js",
  "./src/diverse/brewing/legacy/brewing-log-tools.js",
  "./src/diverse/brewing/legacy/brewing-log-viewer.js",
  "./src/diverse/brewing/legacy/recipe-engine.js",
  "./src/diverse/brewing/legacy/sandalen-tools-viewer.js",
  "./src/diverse/brewing/legacy/brewing-app.js"
];

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}

function driveControls(account){
  if(account?.status!=="signed-in")return "";
  return `<details class="dv-more brewing-drive-panel" data-google-auth-only>
    <summary>Google Drive</summary>
    <p class="muted">Bruker Google-kontoen du allerede er logget inn med her.</p>
    <span class="info-pill" id="driveAuthPill">Google Drive: konto koblet</span>
    <div class="dv-fields">
      <label class="form-field"><span>Standardmappe i Drive</span><input id="driveRootUrlInput" type="url" placeholder="Lenke til Drive-mappe"></label>
      <button class="btn action-btn" id="saveStorageConfigBtn" type="button">Lagre lagringsoppsett</button>
      <button class="btn action-btn" id="openDriveLibraryBtn" type="button">Åpne Drive-biblioteket</button>
    </div>
  </details>`;
}

export function brewingPageHTML({account={}}={}){
  const signedIn=account?.status==="signed-in";
  const accountName=signedIn?(account?.profile?.name||account?.profile?.email||"Google-konto"):"";
  return `<main class="section dv brewing-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/diverse",label:"Diverse"},crumbAttributes:"data-brewing-back",title:"Brygging",lead:"Følg gjæringen med hydrometer, og finn logger, oppskrifter og råvarer."})}
    ${signedIn?`<p class="dv-note">Innlogget som ${esc(accountName)}</p>`:""}

    <div class="brew-shell">
      <div class="view-row dv-tabs tabs" id="viewTabs" role="tablist" aria-label="Deler av bryggesiden">
        <button class="view-tab active" data-view="hydrometer" type="button">Hydrometer</button>
        <button class="view-tab" data-view="logs" type="button">Logger</button>
        <button class="view-tab" data-view="recipes" type="button">Oppskrifter</button>
        <button class="view-tab" data-view="raw-materials" type="button">Råvarer</button>
        <button class="view-tab" data-view="tools" type="button">Verktøy</button>
      </div>
      <div class="brewing-runtime-note" id="brewing-backend-note" role="status">Laster …</div>

      <section class="view-panel active" data-view="hydrometer">
        <div class="device-list" id="deviceList" aria-label="Hydrometere"><div class="loading">Henter hydrometerdata …</div></div>
        <div class="panel-top"><div><h2 id="deviceTitle">Hydrometer</h2><p id="deviceSubtitle">Velg et hydrometer for å se gjæringen.</p></div></div>
        <div class="alert-stack" id="alertStack"></div>
        <div class="metrics-grid" id="metricsGrid"></div>

        <div class="hydrometer-controls" id="hydrometerControls">
          <div class="toolbar-row dv-chips" id="rangeRow" role="group" aria-label="Tidsvindu">
            ${["1","3","7","14","30","60","max"].map(days=>`<button class="range-btn ${days==="max"?"active":""}" data-days="${days}" type="button">${days==="max"?"Alt":days+" d"}</button>`).join("")}
            <button class="btn action-btn" id="refreshBtn" type="button">Hent på nytt</button>
          </div>
          <details class="dv-more"><summary>Velg datoer</summary>
            <div class="dv-fields date-filter-group">
              <label class="form-field"><span>Fra</span><input id="fromDateInput" type="date"></label>
              <label class="form-field"><span>Til</span><input id="toDateInput" type="date"></label>
              <button class="btn action-btn" id="clearDateBtn" type="button">Nullstill datoer</button>
            </div>
          </details>
        </div>

        <div class="chart-grid" id="chartGrid"></div>
        <article class="fermentation-log" id="fermentationLog"><h3>Gjæringslogg</h3><p>Venter på målinger.</p></article>
        <details class="dv-more"><summary>Næringsinnhold (anslag)</summary><div class="beer-overview-grid" id="beerOverviewGrid"></div></details>
        <details class="dv-more"><summary>Om hydrometeret og dataene</summary>
          <div class="pill-row" id="devicePills"></div>
          <div class="meta-row">
            <span class="meta-chip" id="accountPill">Konto: --</span>
            <span class="meta-chip" id="updatedPill">Oppdatert: --</span>
            <span class="meta-chip" id="sourcePill">Datakilde: --</span>
            <span class="meta-chip" id="windowPill">Tidsvindu: --</span>
          </div>
          <div class="stat-grid" id="topStats"></div>
        </details>
      </section>

      <section class="view-panel" data-view="logs">
        <div class="split-shell">
          <aside class="sidebar-card">
            <div class="panel-top"><h2>Bryggelogger</h2><button class="btn action-btn" id="refreshLogsBtn" type="button">Oppdater</button></div>
            <div class="stack-list" id="brewLogList"><div class="loading">Laster logger …</div></div>
          </aside>
          <section class="content-grid">
            <article class="panel-card">
              <div class="panel-top"><div><h2 id="brewLogTitle">Velg en bryggelogg</h2><p id="brewLogSubtitle">Innholdet i loggen vises her.</p></div></div>
              <div class="pill-row" id="brewLogPills"></div>
              ${signedIn?`<details class="dv-more brewing-log-drive" data-google-auth-only><summary>Drive-mappe for denne loggen</summary>
                <div class="dv-fields">
                  <label class="form-field"><span>Mappe for loggen (valgfritt)</span><input id="logDriveUrlInput" type="url" placeholder="Lenke til Drive-mappe"></label>
                  <button class="btn action-btn" id="saveLogDriveBtn" type="button">Koble valgt logg til Drive</button>
                  <button class="btn action-btn" id="syncSelectedDriveBtn" type="button">Synkroniser valgt logg</button>
                </div>
              </details>`:""}
              <div class="detail-text" id="brewLogText"><div class="empty-state">Ingen logg er valgt.</div></div>
              <div class="gallery-head"><h3>Bilder</h3><span id="brewLogImageMeta">Ingen bilder lastet.</span></div>
              <div class="image-grid" id="brewLogImages"></div>
            </article>
            <details class="dv-more"><summary>Lagre gjæringen som ny logg</summary>
              <div class="dv-fields brewing-export-grid">
                <label class="form-field"><span>Hydrometer</span><select id="exportDeviceSelect"><option>Laster …</option></select></label>
                <label class="form-field"><span>Navn på brygget</span><input id="batchNameInput" type="text"></label>
                <label class="form-field"><span>Lagres</span><select id="storageModeSelect"><option value="local">Lokalt</option>${signedIn?'<option value="hybrid">Lokalt og Drive</option><option value="google-drive">Google Drive</option>':""}</select></label>
                <button class="btn action-btn primary" id="downloadLogBtn" type="button">Lagre bryggelogg</button>
              </div>
              <p class="dv-note" id="exportHintPill">Eksportmappe: --</p>
              <p class="dv-note" id="storageHintPill">Lagringsmodus: Lokal</p>
              <p class="dv-note" id="logStorageOptions">Lagring på bryggeserveren er alltid tilgjengelig.</p>
            </details>
            ${driveControls(account)}
          </section>
        </div>
      </section>

      <section class="view-panel" data-view="recipes">
        <form class="dv-fields brewing-recipe-search" onsubmit="return false">
          <label class="form-field"><span>Malt du har</span><input id="recipeMaltInput" type="text" placeholder="f.eks. pilsnermalt 5 kg"></label>
          <label class="form-field"><span>Humle du har</span><input id="recipeHopInput" type="text" placeholder="f.eks. Saaz 100 g"></label>
          <label class="form-field"><span>Annen ingrediens</span><input id="recipeIngredientInput" type="text" placeholder="gjær, tilsetning …"></label>
          <label class="form-field"><span>Volum (L)</span><input id="recipeVolumeInput" type="number" min="1" step="1" value="20"></label>
          <button class="btn action-btn primary" id="searchRecipesBtn" type="button">Søk oppskrifter</button>
        </form>
        <p class="dv-note" id="recipeSearchMeta"></p>
        <div class="split-shell">
          <aside class="sidebar-card">
            <div class="panel-top"><h2>Oppskrifter</h2><button class="btn action-btn" id="refreshRecipesBtn" type="button">Oppdater</button></div>
            <div class="stack-list" id="recipeList"><div class="loading">Laster oppskrifter …</div></div>
          </aside>
          <section class="content-grid">
            <article class="panel-card">
              <div class="panel-top"><div><h2 id="recipeTitle">Velg en oppskrift</h2><p id="recipeSubtitle">Ingredienser og steg vises her.</p></div></div>
              <div class="pill-row" id="recipePills"></div>
              <div class="recipe-detail" id="recipeText"><div class="empty-state">Ingen oppskrift er valgt.</div></div>
              <div class="reference-grid" id="referenceList"></div>
              <p class="dv-note" id="referenceMeta"></p>
            </article>
            <details class="dv-more"><summary>Kilder og mal</summary>
              <div class="provider-pills" id="recipeProviderPills"></div>
              <button class="btn action-btn" id="downloadRecipeTemplateBtn" type="button">Last ned oppskriftsmal</button>
            </details>
          </section>
        </div>
      </section>

      <section class="view-panel" data-view="raw-materials"><article id="brew-local-inventory"></article></section>

      <section class="view-panel" data-view="tools">
        <div class="panel-top"><div><h2>SandalenTools</h2><p>Bryggekalkulatorene fra Sandalen Gård.</p></div><button class="btn action-btn primary" id="openToolsBtn" type="button">Åpne verktøy</button></div>
        <div class="tools-slot" id="toolsViewerSlot"></div>
      </section>
    </div>
    <p class="dv-note dv-foot"><a href="${LEGACY_BREWING_URL}" target="_blank" rel="noopener">Den gamle bryggesiden</a></p>
  </main>`;
}

// The deploy stamps this module with ?v=<build>. The plain scripts get the same stamp, so a
// visitor never runs last week's analysis under today's page.
export const versioned=(src,own=import.meta.url)=>src+new URL(own).search;

function loadScript(file){
  const src=versioned(file);
  return new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src=src;
    script.async=false;
    script.dataset.brewingModule="1";
    script.onload=()=>resolve(script);
    script.onerror=()=>reject(new Error("Kunne ikke laste "+src));
    document.head.append(script);
  });
}

export async function mountBrewing(root,{account={},onBack=()=>{}}={}){
  let disposed=false;
  const scripts=[];
  const cleanupInventory=mountBrewingIngredients(root.querySelector("#brew-local-inventory"));
  root.querySelector("[data-brewing-back]")?.addEventListener("click",onBack);
  const note=root.querySelector("#brewing-backend-note");
  // The caller only gets the cleanup function once this async mount has finished, so
  // `disposed` cannot become true while the modules are still loading. Leaving the page
  // in that window is detected by the page's own markup having been replaced.
  const pageElement=root.querySelector("#brew-local-inventory")||note;
  const left=()=>disposed||(pageElement?!pageElement.isConnected:false);
  const settings=await loadBrewingServiceConfig();
  if(left()){cleanupInventory?.();return()=>{};}
  // Legacy module adapters now resolve services only within the actual V2
  // deployment base. Never discover root-relative PHP on the V1 NTNU site.
  const endpoint=(service,file)=>brewingEndpoint(settings,service,file);
  const ntnuRead=settings?.ntnuReadProxy?.enabled===true&&
    settings.ntnuReadProxy.base===NTNU_READ_BASE;
  const legacyRead=!ntnuRead&&settings?.legacyReadProxy?.enabled===true&&
    settings.legacyReadProxy.base===LEGACY_READ_BASE;
  // Anything that arrives proves the server is there, also if the first check timed out.
  let arrived=false;
  const readyNote=()=>{
    if(disposed||!note)return;
    note.textContent=ntnuRead||legacyRead?"Bare lesing: du kan se dataene, men ikke lagre herfra.":"";
    note.dataset.kind="ready";
  };
  const backendFetch=async(url,options)=>{
    const response=await folkBrewingFetch(url,options);
    if(response.ok&&(response.headers.get("content-type")||"").includes("json")){
      arrived=true;
      if(note?.dataset.kind==="preview")readyNote();
    }
    return response;
  };
  globalThis.FolkBrewingEndpoint=endpoint;
  globalThis.FolkBrewingFetch=backendFetch;
  globalThis.FolkPlainError=plainError;
  globalThis.FolkBrewingPrivateProxy=legacyRead;
  if(legacyRead||ntnuRead){
    for(const id of ["downloadLogBtn","saveStorageConfigBtn","saveLogDriveBtn",
      "syncSelectedDriveBtn"]){
      const button=root.querySelector("#"+id);
      if(button){button.disabled=true;button.title="Her kan du bare lese, ikke lagre";}
    }
    const maxButton=root.querySelector('[data-days="max"]');
    if(maxButton)maxButton.textContent="60 d (maks)";
  }
  const raptEndpoint=endpoint("rapt","dashboard.php");
  if(note){
    note.textContent=raptEndpoint
      ?(ntnuRead?"Her kan du lese data fra NTNU, men ikke lagre.":legacyRead?"Du må logge inn som eier for å lese bryggedata. Du kan ikke lagre herfra.":"Kobler til bryggeserveren …")
      :"Hydrometer, logger og oppskrifter er ikke tilgjengelige her. Råvarelageret virker som vanlig.";
    note.dataset.kind=raptEndpoint?"loading":"preview";
  }

  try{
    for(const src of MODULES){
      if(left())break;
      scripts.push(await loadScript(src));
    }
    if(left()){
      cleanupInventory?.();
      scripts.forEach(script=>script.remove());
      return()=>{};
    }
    if(note&&raptEndpoint){
      note.textContent="Kobler til bryggeserveren …";
      note.dataset.kind="loading";
      try{
        const response=await backendFetch(raptEndpoint+"?days=1",{method:"GET",cache:"no-store",signal:AbortSignal.timeout(20000)});
        const type=response.headers.get("content-type")||"";
        if(!response.ok||!type.includes("json"))throw new Error("Uventet svar");
        const payload=await response.json();
        if(!payload||typeof payload!=="object"||Array.isArray(payload))throw new Error("Uventet svar");
        readyNote();
      }catch(error){
        if(arrived)readyNote();
        else if(!disposed){note.textContent="Får ikke kontakt med bryggeserveren akkurat nå. Råvarelageret virker fortsatt."+(/logg inn/i.test(String(error.message))?" Du må logge inn som eier for å lese bryggedata.":"");note.dataset.kind="preview";}
      }
    }
  }catch(error){
    if(note){
      note.textContent="Kunne ikke laste bryggesiden. Last siden på nytt.";
      note.dataset.kind="error";
    }
  }

  return ()=>{
    disposed=true;
    cleanupInventory?.();
    scripts.forEach(script=>script.remove());
    if(globalThis.FolkBrewingEndpoint===endpoint)delete globalThis.FolkBrewingEndpoint;
    if(globalThis.FolkBrewingFetch===backendFetch)delete globalThis.FolkBrewingFetch;
    if(legacyRead)delete globalThis.FolkBrewingPrivateProxy;
    for(const key of ["FolkPlainError","BrewingApp","BrewingHydrometerFilter","HydrometerIntelligence","BrewingHydrometerRender","BrewingGoogleDrive","BrewingLogTools","BrewingLogViewer","BrewingRecipeEngine","BrewingSandalenTools"]){
      try{delete window[key]}catch{}
    }
  };
}

export {LEGACY_BREWING_URL};
