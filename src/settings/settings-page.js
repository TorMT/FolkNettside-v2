import {readSpaceMouseSettings} from "../model/spacemouse-settings.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {accountMessage} from "./messages.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {pageHead,stateMessage} from "../shell/page-parts.js?v=71310071537ab16ed64798d79eac7598647afd19";
const SECTIONS=[
  ["appearance","Utseende"],
  ["connections","Konto og tilkoblinger"],
  ["courses","Fag"],
  ["engineering","Engineering"],
  ["offline","Uten nett"],
  ["privacy","Personvern og data"],
  ["advanced","Avansert"]
];

// Swatch colours show the accents themselves, so they are not theme variables.
const ACCENTS={
  sunset:["#e07a2f","Oransje"],
  magenta:["#b3157a","Rosa"],
  teal:["#0b6e72","Turkis"],
  blue:["#1f57c9","Blå"],
  amber:["#8f5a00","Rav"],
  graphite:["#394d5b","Grafitt"]
};

const CHOICES={
  mode:[["system","Følg systemet"],["light","Lyst"],["dark","Mørkt"]],
  density:[["comfortable","Luftig"],["compact","Tett"]],
  motion:[["system","Følg systemet"],["reduced","Redusert"]],
  contrast:[["standard","Vanlig"],["high","Høy"]]
};

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}

function segment(key,current,label){
  return `<div class="segment" role="group" aria-label="${label}">${CHOICES[key].map(([value,text])=>`<button type="button" data-setting="${key}" data-value="${value}" class="${current===value?"active":""}" aria-pressed="${current===value}">${text}</button>`).join("")}</div>`;
}

function settingRow(title,description,control,attributes=""){
  return `<div class="setting-row"${attributes}><div><strong>${title}</strong>${description?`<small>${description}</small>`:""}</div><div class="setting-control">${control}</div></div>`;
}

function appearanceHTML(settings){
  const swatches=`<div class="swatches" role="group" aria-label="Aksentfarge">${Object.entries(ACCENTS).map(([key,[color,name]])=>`<button type="button" class="swatch ${settings.accent===key?"active":""}" data-setting="accent" data-value="${key}" style="--swatch:${color}" title="${name}" aria-label="${name}" aria-pressed="${settings.accent===key}"></button>`).join("")}</div>`;
  return `
    <h2>Utseende</h2>
    <p class="muted">Gjelder hele siden og lagres i denne nettleseren.</p>
    <div class="settings-card">
      ${settingRow("Fargemodus","Lys eller mørk bakgrunn.",segment("mode",settings.mode,"Fargemodus"))}
      ${settingRow("Aksentfarge","Fargen på knapper og lenker.",swatches)}
      ${settingRow("Tetthet","Hvor mye luft det er i arbeidsflatene.",segment("density",settings.density,"Tetthet"))}
      ${settingRow("Bevegelse","Redusert slår av animasjoner som ikke trengs.",segment("motion",settings.motion,"Bevegelse"))}
      ${settingRow("Kontrast","Høy gir tydeligere tekst og kanter.",segment("contrast",settings.contrast,"Kontrast"))}
      ${settingRow("Temaverksted","Lag et fargetema selv, eller hent fargene fra et bilde.",'<div class="settings-shortcuts"><button type="button" class="btn" data-go="/settings/theme-studio/manual">Velg farger</button><button type="button" class="btn" data-go="/settings/theme-studio/image">Fra bilde</button></div>')}
    </div>`;
}

function passwordFields(email){
  // The hidden address lets password managers save the password for the right account.
  return `<input type="email" autocomplete="username" value="${esc(email)}" readonly hidden>
    <label>Nytt passord <input type="password" name="folk-new-password" required minlength="10"
      autocomplete="new-password"></label>
    <label>Gjenta nytt passord <input type="password" name="folk-new-password-2" required minlength="10"
      autocomplete="new-password"></label>
    <small>Minst 10 tegn.</small>`;
}

function connectionsHTML(account={},folkAccount={}){
  const signedIn=account?.status==="signed-in";
  const connecting=account?.status==="connecting"||account?.status==="loading";
  const unavailable=account?.status==="unavailable";
  const profile=account?.profile||{};
  const accountLabel=profile.name||profile.email||"Google-konto";
  const googleControl=signedIn
    ? `<span class="settings-status ready">Tilkoblet</span><button type="button" class="btn" data-google-disconnect>Logg ut</button>`
    : `<span class="settings-status ${unavailable?"planned":""}">${connecting?"Laster …":unavailable?"Ikke tilgjengelig":"Ikke innlogget"}</span><button type="button" class="btn" data-google-connect ${connecting?"disabled":""}>Logg inn med Google</button>`;
  const folkSigned=folkAccount?.status==="signed-in";
  const folkBusy=folkAccount?.status==="loading"||folkAccount?.status==="connecting";
  const folkSetup=folkSigned&&folkAccount.passwordSetup;
  const folkDescription=folkSetup
    ? "Du har fulgt en lenke for "+esc(folkAccount.user?.email||"denne kontoen")+
      ". Velg et passord for å fullføre."
    : folkSigned
    ? "Innlogget som "+esc(folkAccount.user?.email||"bruker")+
      ". Dette er en egen konto, atskilt fra Google Drive."
    : "Valgfri privat konto med lagring i Supabase. Google Drive kobles til for seg, og ingenting flyttes automatisk.";
  const folkControl=folkSetup
    ? `<form data-folk-password-form class="folk-auth-form" autocomplete="on">
         ${passwordFields(folkAccount.user?.email)}
         <div class="settings-connection-actions">
           <button class="btn primary" type="submit">Lagre passord</button>
           <button type="button" class="btn" data-folk-signout>Avbryt</button></div>
         <div class="settings-feedback" data-folk-password-status role="alert"></div>
       </form>`
    : folkSigned
    ? `<span class="settings-status ready">Tilkoblet</span>
        <a class="btn" href="#/admin/courses">Administrer fag</a>
        <button type="button" class="btn" data-folk-signout>Logg ut av FolkNet</button>`
    : `<form data-folk-auth-form class="folk-auth-form" autocomplete="on">
         <div class="folk-auth-google" data-folk-google></div>
         <label>E-post <input type="email" name="folk-email" required maxlength="254"
           autocomplete="email" placeholder="navn@eksempel.no"></label>
         <label>Passord <input type="password" name="folk-password" required minlength="6"
           autocomplete="current-password"></label>
         <label class="folk-auth-check"><input type="checkbox" name="folk-remember" checked>
           <span>Forbli innlogget på denne enheten</span></label>
         <div class="settings-connection-actions">
          <button class="btn primary" type="submit" data-folk-login ${folkBusy?"disabled":""}>Logg inn</button>
          <button class="btn" type="button" data-folk-forgot>Glemt passord?</button>
         </div>
         <div class="settings-feedback" data-folk-auth-error role="alert" aria-live="assertive"></div>
         <small>Med Google brukes FolkNet-kontoen med samme e-post, eller det lages en ny. Nye kontoer kan ikke redigere fag. Google-knappen hentes fra Google når denne siden åpnes.</small>
       </form>`;
  const googleDescription=signedIn
    ? `${esc(accountLabel)}${profile.email&&profile.email!==accountLabel?` · ${esc(profile.email)}`:""}. Den samme innloggingen brukes i Brygging og dykkeloggen. Du er innlogget på denne enheten til du logger ut.`
    : "Valgfri innlogging. Brygging og dykkeloggen lagrer lokalt og ber aldri om Google-innlogging på egen hånd.";
  const signedRows=folkSigned?`
      ${!folkSetup?`${settingRow("Redigering av fag",'<span data-folk-role role="status">Sjekker …</span>',"")}
        <div class="setting-row"><div><strong>Passord</strong>
        <small>Når du bytter passord, logges de andre enhetene dine ut. Har du ikke passord ennå? Logg ut og velg Glemt passord.</small></div>
        <details class="folk-password-change"><summary class="btn">Bytt passord</summary>
        <form data-folk-password-form class="folk-auth-form" autocomplete="on">
          <label>Nåværende passord <input type="password" name="folk-current-password" required
            autocomplete="current-password"></label>
          ${passwordFields(folkAccount.user?.email)}
          <div class="settings-connection-actions"><button class="btn" type="submit">Lagre passord</button></div>
          <div class="settings-feedback" data-folk-password-status role="alert"></div>
        </form></details></div>`:""}
      ${settingRow("Kopi av utseendet","Bare fargemodus, farger, tetthet og kontrast. Du lagrer og henter selv, og blir spurt før noe overskrives.",
        '<button class="btn" type="button" data-folk-backup>Lagre i skyen</button><button class="btn" type="button" data-folk-restore>Hent fra skyen</button>')}
      <div class="settings-feedback" data-folk-backup-status role="status" aria-live="polite"></div>
      <details class="settings-more"><summary>Sjekk kontoen</summary>
      ${settingRow("Test den private lagringen","Kontrollerer at tjeneren kjenner igjen kontoen din. Ingen filer lastes opp, og ingenting endres.",
        '<button class="btn" type="button" data-folk-probe>Test tilkoblingen</button>')}
      <div class="settings-feedback" data-folk-probe-result role="status" aria-live="polite"></div>
      ${settingRow("Innloggingsmetoder","Viser om Google er koblet til FolkNet-kontoen. Dette er ikke tilkoblingen til Google Drive, og ingen kontoer slås sammen.",
        '<button class="btn" type="button" data-folk-identities>Vis metoder</button>')}
      <div class="settings-feedback" data-folk-identities-result role="status" aria-live="polite"></div>
      </details>`:"";
  return `
    <h2>Konto og tilkoblinger</h2>
    <p class="muted">Du kan bruke siden, verktøyene og fagene uten å logge inn. Innlogging trengs bare for funksjoner som lagrer på en konto.</p>
    ${account?.error?`<div class="settings-note"><strong>Google</strong><span>${esc(accountMessage(account.error))}</span></div>`:""}
    ${folkAccount?.error?`<div class="settings-note"><strong>FolkNet-konto</strong><span>${esc(accountMessage(folkAccount.error))}</span></div>`:""}
    <div class="settings-card">
      ${settingRow("Google / Drive",googleDescription,googleControl)}
      <div class="setting-row${folkSigned&&!folkSetup?"":" has-form"}"><div><strong>FolkNet-konto</strong>
        <small>${folkDescription}</small></div><div class="setting-control">${folkControl}</div></div>
      ${signedRows}
      ${settingRow("CAD-import fra Fusion","Eksport fra Fusion virker uten Autodesk-innlogging: installer skriptet én gang, og hent så inn ZIP-filen i CAD. Vil du bla i Autodesk-skyen, må en Autodesk-konto settes opp for seg.",'<button type="button" class="btn" data-go="/engineering/cad">Åpne CAD</button>')}
    </div>
    <div class="settings-note"><strong>Hva innloggingen gjør</strong><span>Innlogging gir tilgang til privat lagring. Den henter ikke inn gamle data fra Drive og kobler ikke til Autodesk av seg selv. Du er innlogget på enheten til du logger ut. Logg ut når du er ferdig på en delt maskin. Google Drive kan åpne et lite vindu et øyeblikk når tilgangen må fornyes, omtrent hver time.</span></div>`;
}
function coursesHTML(stats){
  return `
    <h2>Fag</h2>
    <p class="muted">${Number(stats.courses)||0} fag og ${Number(stats.resources)||0} filer fordelt på ${Number(stats.semesters)||0} semestre.</p>
    <div class="settings-card">
      ${settingRow("Fagnavn og filer","En godkjent FolkNet-administrator kan endre visningsnavn uten å flytte NTNU-filer. Krever innlogging og rettigheter.",'<a class="btn" href="#/admin/courses">Rediger fag</a>')}
    </div>`;
}

function spaceMousePreferencesHTML(){
  const config=readSpaceMouseSettings();
  const number=(key,label,min,max,step=.05)=>
    '<label class="spacemouse-pref"><span>'+label+'</span><input type="range" data-spacemouse-setting="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+config[key]+'"><output data-spacemouse-output="'+key+'">'+config[key]+'</output></label>';
  const check=(key,label)=>
    '<label class="spacemouse-pref spacemouse-toggle"><input type="checkbox" data-spacemouse-setting="'+key+'" '+(config[key]?"checked":"")+'><span>'+label+'</span></label>';
  return `<div class="settings-card spacemouse-settings-card">
    <div class="spacemouse-settings-title"><div><strong>3Dconnexion SpaceMouse</strong>
      <small>Gjelder CAD, KISSsoft og modellvisningen. Lagres bare i denne nettleseren.</small></div>
      <button class="btn" type="button" data-spacemouse-reset>Tilbake til standard</button></div>
    <p class="muted">Oppfører seg omtrent som i Fusion. Nettsiden bruker WebHID og kan ikke lese driverprofilen fra Fusion, så fart og retning på aksene er tilnærminger. Driveren kan også snu en akse.</p>
    <div class="spacemouse-fields">
      <label class="spacemouse-pref"><span>Navigasjon</span>
        <select data-spacemouse-setting="navigation"><option value="object" ${config.navigation==="object"?"selected":""}>Modellen (som Fusion)</option><option value="camera" ${config.navigation==="camera"?"selected":""}>Kameraet (motsatt)</option></select>
      </label>
      ${number("sensitivity","Følsomhet",.2,2,.1)}
      ${number("panSpeed","Fart for panorering og zoom",.2,2,.1)}
      ${number("rotationSpeed","Fart for rotasjon",.2,2,.1)}
      ${number("deadzone","Dødsone",0,.35,.01)}
      ${check("panZoom","Panorering og zoom")}
      ${check("rotation","Rotasjon")}
      ${check("roll","Rulling av kameraet")}
      </div><details class="settings-more"><summary>Snu akser</summary><div class="spacemouse-fields">
      ${check("invertPanX","Snu venstre og høyre")}
      ${check("invertPanY","Snu opp og ned")}
      ${check("invertZoom","Snu zoom (skyv og trekk)")}
      ${check("invertTilt","Snu vipping")}
      ${check("invertSpin","Snu spinn")}
      ${check("invertRoll","Snu rulling")}
    </div></details>
    <p class="settings-feedback" data-spacemouse-feedback role="status">Endringene virker med en gang. Du må fortsatt trykke «Koble til» i visningen for å gi tilgang.</p>
  </div>`;
}
function engineeringHTML(){
  return `
    <h2>Engineering</h2>
    <p class="muted">Tall vises bare når modellen har det beregningen krever. Mangler det data eller kontroll, stoppes beregningen i stedet for å gjette.</p>
    <div class="settings-card">
      ${settingRow("Enheter og eksport","Analysene bruker SI-enheter. En eksportert sak (JSON) tar med modellkilde, status, metode, inndata, resultater og forutsetninger.","")}
    </div>
    ${spaceMousePreferencesHTML()}`;
}

function offlineHTML(){
  return `
    <h2>Lagre for bruk uten nett</h2>
    <p class="muted">Velg hva du vil ha med deg. Filene lagres bare i denne nettleseren, og kan slettes her.</p>
    <div data-offline-panel>${stateMessage({kind:"loading",text:"Laster …"})}</div>`;
}

function privacyHTML(){
  return `
    <h2>Personvern og data</h2>
    <p class="muted">Valgene dine lagres lokalt i denne nettleseren. Du trenger ingen konto.</p>
    <div class="settings-card">
      <div class="setting-row"><div><strong>Statistikk med Google Analytics (valgfritt)</strong><small>Velg full statistikk med informasjonskapsler, eller begrensede målesignaler til Google uten informasjonskapsler. Også begrenset statistikk kontakter Google og kan sende opplysninger om enheten og nettverket. «Ingen statistikk» stopper videre måling av sidevisninger. Private sider og helserelaterte sider holdes utenfor målingen.</small><small data-analytics-status role="status">Av som standard</small></div><div class="settings-connection-actions setting-control" role="group" aria-label="Valg for statistikk"><button class="btn" data-analytics-choice="granted" type="button">Full statistikk</button><button class="btn" data-analytics-choice="limited" type="button">Begrenset, uten kapsler</button><button class="btn" data-analytics-choice="denied" type="button">Ingen statistikk</button></div></div>
      <!-- data-tool-legacy: the employer view (?proff) removes this school row -->
      <div class="setting-row" data-tool-legacy><div><strong>Studiefremdrift</strong><small>Quizforsøk og hvor langt du har sett i videoer. Last ned en sikkerhetskopi (ukryptert JSON-fil) før du bytter nettleser. Import slår sammen nyere oppføringer uten å slette det du har. Mangler en oppføring dato, beholdes den lokale.</small></div><div class="settings-connection-actions setting-control">
        <button class="btn" type="button" id="settings-export-study-progress">Last ned kopi</button>
        <button class="btn" type="button" id="settings-choose-study-import">Hent inn kopi</button>
        <input id="settings-import-study-progress" type="file" accept=".json,application/json" aria-label="Velg sikkerhetskopi av studiefremdrift (JSON)" hidden>
        <button class="btn" type="button" id="settings-clear-study-progress">Slett fremdrift</button>
      </div></div>
      ${settingRow("Utseende","Lagres lokalt, så siden ser lik ut neste gang du kommer.",'<span class="settings-status ready">Lokalt</span>')}
    </div>
    <div class="settings-feedback" id="settings-feedback" aria-live="polite"></div>`;
}

function advancedHTML(){
  return `
    <h2>Avansert</h2>
    <div class="settings-card">
      ${settingRow("Temaverksted","Lag et fargetema og eksporter det som CSS, JavaScript eller JSON.",'<button type="button" class="btn" data-go="/settings/theme-studio/manual">Åpne temaverkstedet</button>')}
    </div>`;
}

export function settingsPageHTML({settings,section="appearance",stats={},account={},folkAccount={}}={}){
  const active=SECTIONS.some(([id])=>id===section)?section:"appearance";
  const bodies={
    appearance:()=>appearanceHTML(settings||{}),
    connections:()=>connectionsHTML(account||{},folkAccount||{}),
    courses:()=>coursesHTML(stats),
    engineering:engineeringHTML,
    offline:offlineHTML,
    privacy:privacyHTML,
    advanced:advancedHTML
  };
  return `<main class="section settings">
    ${pageHead({title:"Innstillinger"})}
    <nav class="settings-side tabs" aria-label="Innstillinger">
      ${SECTIONS.map(([id,label])=>`<button type="button" data-settings-section="${id}" class="${id===active?"active":""}"${id===active?' aria-current="page"':""}>${label}</button>`).join("")}
    </nav>
    <section class="settings-main" data-settings-panel="${active}">${bodies[active]()}</section>
  </main>`;
}

export function clearLocalStudyProgress(storage=globalThis.localStorage){
  const prefixes=["folk-v2-video:","folknet:quiz:"];
  let removed=0;
  try{
    const keys=[];
    for(let i=0;i<(storage?.length||0);i++){
      const key=storage.key(i);
      if(key&&prefixes.some(prefix=>key.startsWith(prefix)))keys.push(key);
    }
    for(const key of keys){storage.removeItem(key);removed++}
  }catch{}
  return removed;
}

export const SETTINGS_SECTIONS=SECTIONS.map(([id])=>id);
