import {getGoogleSessionSnapshot,subscribeGoogleSession} from "../platform/google-session.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";
import {readAccountVault,writeAccountVault,encryptAccountVault,decryptAccountVault,validateAccountVaultFolder} from "../platform/account-vault-sync.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";
import {addDiveEntry,createDiveEntry,deleteDiveEntry,diveLogStats,mergeDiveLogs,newDiveLog,validateDiveLog,visibleDiveEntries} from "./dive-log-model.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";
import {reconcileDiveLogLocalWrite} from "./dive-log-local-sync.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";

import {diveLocale,num,t} from "./dive-i18n.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";

const PURPOSE="dive-log";
const STORAGE="folk-v2-dive-log-v1";
const html=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const accountId=()=>{const s=getGoogleSessionSnapshot();return s.status==="signed-in"&&s.profile?.sub?s.profile.sub:""};
const keyFor=sub=>STORAGE+(sub?":"+sub:"");
const folderFor=sub=>"folk-v2:dive-log-folder:"+sub;
// The shared model and vault throw English errors; say the common ones in Norwegian.
const ERRORS=[[/^Invalid dive fields|^Invalid date/,"Sjekk dato, dybde og varighet."],[/^Unsupported dive log backup|^Invalid dive log entry|^Duplicate|JSON/,"Filen er ikke en gyldig dykkelogg."],
  [/exceeds size limit|too large/,"Loggen er for stor."],[/^Passphrase must/,t("Passordfrasen må ha 12–1024 tegn.","Passphrase must contain 12–1024 characters.")],[/^Cannot unlock/,"Feil passordfrase eller skadet fil. Ingenting i Drive er overskrevet."],
  [/^Unsupported or mismatched|^Invalid (private|encrypted)/,"Filen er ikke en kryptert dykkelogg."],[/^Drive data changed|^Drive vault was removed/,"Filen i Drive ble endret underveis. Synkroniser på nytt."],
  [/^Google account/,"Du er logget ut eller har byttet konto. Ingenting ble skrevet til Drive."],[/^Multiple Drive vaults/,"Det ligger flere dykkelogger i Drive-mappen. Fjern duplikatene først."],
  [/^Invalid Drive folder/,"Ugyldig ID for Drive-mappe."],[/removed in another tab/,"Dykkeloggen ble fjernet i en annen fane. Last siden på nytt."],[/cannot be read/,`${t("Loggen kan ikke leses","Local records unreadable")}, så lagring er stoppet.`]];
const explain=error=>{const text=String(error?.message||error);if(diveLocale!=="nb-NO")return text;return ERRORS.find(([pattern])=>pattern.test(text))?.[1]||text};
function download(data,filename){
  const href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=href;a.download=filename;a.click();
  setTimeout(()=>URL.revokeObjectURL(href),1000);
}
export function mountDiveLog(root,{onChange=()=>{}}={}){
 if(!root)return{selectSite(){},cleanup(){}};
 let disposed=false,sub=accountId(),key=keyFor(sub),backup=newDiveLog(),password=null;
 let unreadableLocalRaw=null,recoveryExported=false,lastSeenRaw=null,removedExternally=false;
 let busy=false,pending=false,timer=null;
 root.innerHTML=`<p>${t("Dykkene dine lagres bare i denne nettleseren, adskilt for hver Google-konto. Du kan velge kryptert kopi i Google Drive.","Personal dive records are stored locally per Google account. Cloud synchronization is optional and encrypted; public map data is never modified.")}</p>`+
 '<form id="dive-log-form" class="medisin-form">'+
 '<div class="medisin-form-grid">'+
 `<label>${t("Dykkested","Site")}<input name="siteName" required maxlength="160" placeholder="${t("Dykkested","Dive site")}"></label>`+
 '<input type="hidden" name="siteId">'+
 `<label>${t("Dato og tid","Date/time")}<input name="divedAt" type="datetime-local" required></label>`+
 `<label>${t("Største dybde (m)","Maximum depth (m)")}<input name="maxDepthM" type="number" min="0" max="500" step="any" required></label>`+
 `<label>${t("Varighet (minutter)","Duration (minutes)")}<input name="durationMinutes" type="number" min="1" max="1440" step="any" required></label>`+
 `<label>${t("Sikt (m), valgfritt","Visibility (m), optional")}<input name="visibilityM" type="number" min="0" max="100" step="any"></label>`+
 `<label>${t("Vanntemperatur (°C), valgfritt","Water temperature (°C), optional")}<input name="waterTempC" type="number" min="-3" max="45" step="any"></label>`+
 `<label>${t("Makker, valgfritt","Buddy, optional")}<input name="buddy" maxlength="160" autocomplete="off"></label></div>`+
 `<label>${t("Notater","Notes")}<input name="notes" maxlength="2000" placeholder="${t("Forhold, utstyr, observasjoner…","Conditions, equipment, observations…")}"></label>`+
 `<button class="btn primary" type="submit">${t("Lagre dykket","Save dive")}</button></form>`+
 '<section id="dive-log-recovery" class="medisin-panel" hidden role="alert">'+
 `<strong>${t("Dykkeloggen kan ikke leses","Local dive log cannot be read")}</strong>`+
 `<p>${t("Lagring, import og synkronisering er stoppet for å beskytte det som ligger der. Ingenting er slettet.","Saving, importing and cloud sync are blocked to protect the existing records. No local history has been erased.")}</p>`+
 `<p>${t("Last ned originalteksten først. Filen er ikke kryptert og kan inneholde private opplysninger. Sjekk at den er lagret før du starter på nytt på denne enheten.","Download the original unreadable text first. This export is unencrypted and may contain private information. Confirm that the file is saved before resetting this device profile.")}</p>`+
 '<div class="medisin-buttons">'+
 `<button class="btn" type="button" id="dive-log-recovery-export">${t("Last ned originalteksten","Download original unreadable text")}</button>`+
 `<button class="btn" type="button" id="dive-log-recovery-reset" disabled>${t("Start med tom logg","Start empty local profile after backup")}</button></div></section>`+
 '<dl id="dive-log-stats" class="dive-log-stats" hidden></dl><div id="dive-log-list"></div>'+
 '<div class="medisin-buttons">'+
 `<button class="btn" type="button" id="dive-log-export">${t("Last ned logg (ikke kryptert)","Export JSON (unencrypted)")}</button>`+
 `<button class="btn" type="button" id="dive-log-export-secure">${t("Last ned kryptert","Export encrypted")}</button>`+
 `<label class="btn">${t("Hent logg fra fil","Import JSON or encrypted")}<input id="dive-log-import" type="file" accept=".json" hidden></label></div>`+
 `<div class="medisin-sync-panel"><div><strong>${t("Kryptert kopi i Google Drive","Encrypted Google Drive backup")}</strong><p id="dive-log-cloud-state"></p>`+
 `<small>${t("Bruk samme passordfrase og mappe på alle enheter. Loggen synkroniseres først når du låser opp. Loggen i nettleseren og den vanlige filen er ikke kryptert.","Use one passphrase and the same folder on all devices. You must explicitly unlock to sync. Local browser storage and plain JSON export are not encrypted.")}</small></div>`+
 '<div class="medisin-buttons">'+
 `<label>${t("Passordfrase","Passphrase")}<input id="dive-log-password" type="password" minlength="12" autocomplete="new-password" placeholder="${t("Minst 12 tegn","At least 12 characters")}"></label>`+
 `<label>${t("ID for Drive-mappe (valgfritt)","Drive folder ID (optional)")}<input id="dive-log-folder" type="text" autocomplete="off" spellcheck="false" placeholder="${t("Tomt = Min disk","Blank = My Drive")}"></label>`+
 `<button class="btn" type="button" id="dive-log-save-folder">${t("Lagre mappe","Save folder")}</button>`+
 `<button class="btn" type="button" id="dive-log-sync">${t("Lås opp og synkroniser","Unlock / sync")}</button>`+
 `<button class="btn" type="button" id="dive-log-lock">${t("Lås og stopp synkronisering","Lock / stop sync")}</button></div></div>`+
 '<p id="dive-log-message" aria-live="polite"></p>';
 const message=root.querySelector("#dive-log-message");
 const state=root.querySelector("#dive-log-cloud-state");
 const passInput=root.querySelector("#dive-log-password");
 const folderInput=root.querySelector("#dive-log-folder");
 const form=root.querySelector("#dive-log-form");
 const notify=t=>{if(!disposed)message.textContent=t};
 const folder=()=>{
   try{return sub?validateAccountVaultFolder(localStorage.getItem(folderFor(sub))):null}
   catch{return null}
 };
 const readLocal=()=>{
   let raw=null;
   try{
     raw=localStorage.getItem(key);
     // A missing key after previously loading records is an external reset,
     // not evidence that an empty profile should be silently resurrected.
     if(raw===null&&lastSeenRaw!==null){
       removedExternally=true;backup=null;
       notify(t("Dykkeloggen ble fjernet i en annen fane. Last siden på nytt før du lagrer eller synkroniserer.","Dive log was removed in another tab. Reload before saving or syncing."));
       return null;
     }
     const valid=raw===null?newDiveLog():validateDiveLog(JSON.parse(raw));
     lastSeenRaw=raw;removedExternally=false;
     unreadableLocalRaw=null;recoveryExported=false;
     return valid;
   }catch{
     unreadableLocalRaw=raw;recoveryExported=false;backup=null;
     notify(t("Dykkeloggen kan ikke leses. Lagring og synkronisering er stoppet, og originalen er uendret.","Local dive log cannot be read. Saving and sync are blocked; the original data is unchanged."));
     return null;
   }
 };
 const saveLocal=value=>{
   if(!backup)throw Error(t("Dykkeloggen er utilgjengelig, så lagring er stoppet","Local dive log unavailable; saving is blocked"));
   let raw=null,merged;
   try{
     raw=localStorage.getItem(key);
     merged=reconcileDiveLogLocalWrite(value,raw,{previouslySeenRaw:lastSeenRaw});
   }catch(error){
     if(raw===null&&lastSeenRaw!==null){
       removedExternally=true;password=null;passInput.value="";
       clearTimeout(timer);pending=false;backup=null;render();
     }else if(raw!==null){
       try{validateDiveLog(JSON.parse(raw))}
       catch{
         unreadableLocalRaw=raw;recoveryExported=false;backup=null;render();
       }
     }
     throw error;
   }
   const serialized=JSON.stringify(merged);
   localStorage.setItem(key,serialized);
   lastSeenRaw=serialized;
   backup=merged;render();
   return merged;
 };
 const render=()=>{
   const list=root.querySelector("#dive-log-list");
   const recovery=root.querySelector("#dive-log-recovery");
   recovery.hidden=Boolean(backup)||removedExternally;
   root.querySelector("#dive-log-recovery-export").disabled=Boolean(backup)||unreadableLocalRaw===null;
   root.querySelector("#dive-log-recovery-reset").disabled=Boolean(backup)||!recoveryExported||unreadableLocalRaw===null;
   for(const id of ["#dive-log-form button[type=submit]","#dive-log-export",
                    "#dive-log-export-secure","#dive-log-import"]){
     root.querySelector(id).disabled=!backup;
   }
   root.querySelector("#dive-log-sync").disabled=!sub||busy||!backup;
   root.querySelector("#dive-log-save-folder").disabled=!sub||busy||!backup;
   root.querySelector("#dive-log-lock").disabled=!password;
   folderInput.disabled=!sub||busy||!backup;
   if(!backup){
     root.querySelector("#dive-log-stats").hidden=true;onChange([]);
     list.textContent=removedExternally
       ?t("En annen fane fjernet dykkeloggen. Last siden på nytt før du endrer noe.","Another tab removed this dive-log profile. Reload the page before making changes.")
       :t("Loggen kan ikke leses. Last ned originalteksten før du starter på nytt.","Stored data cannot be read. Download the original text before choosing to reset.");
     state.textContent=removedExternally
       ?t("Loggen ble endret i en annen fane. Synkronisering er stoppet.","Local profile changed in another tab · synchronization blocked.")
       :t("Loggen kan ikke leses. Synkronisering er stoppet.","Local dive log unreadable · cloud synchronization blocked.");
     return;
   }
   const rows=visibleDiveEntries(backup),stats=diveLogStats(rows),box=root.querySelector("#dive-log-stats");
   box.hidden=!rows.length;
   box.innerHTML=[[t("Dykk","Dives"),stats.dives],[t("Steder","Sites"),stats.sites],[t("Tid under vann","Time under water"),stats.minutes<60?stats.minutes+" min":Math.floor(stats.minutes/60)+t(" t "," h ")+stats.minutes%60+" min"],
     [t("Dypest","Deepest"),num(stats.deepest)+" m"]].map(([name,value])=>"<div><dt>"+name+"</dt><dd>"+value+"</dd></div>").join("");
   onChange(rows);
   list.innerHTML=rows.length?'<ul class="medisin-history">'+rows.map(row=>
     '<li class="medisin-history-item"><span><strong>'+html(row.siteName)+'</strong> · '+
     html(new Date(row.divedAt).toLocaleDateString(diveLocale))+' · '+html(row.maxDepthM)+' m · '+
     html(row.durationMinutes)+' min'+(row.visibilityM===undefined?'':' · '+t('sikt ','visibility ')+num(row.visibilityM)+' m')+
     (row.waterTempC===undefined?'':' · '+num(row.waterTempC)+' °C')+(row.buddy?' · '+t('med ','with ')+html(row.buddy):'')+(row.notes?' · '+html(row.notes):'')+
     '</span><button class="btn" type="button" data-dive-log-delete="'+html(row.id)+`">${t("Slett","Delete")}</button></li>`).join("")+
     '</ul>':`<p class='muted'>${t("Ingen dykk er lagret ennå.","No saved dives in this storage profile.")}</p>`;
   state.textContent=!sub?t("Du er ikke logget inn. Logg inn under Innstillinger hvis du vil ha kopi i Drive.","Guest log · sign in in Settings for optional Drive sync."):
     password?t("Låst opp i denne fanen. Kryptert synkronisering er på.","Unlocked for this tab · encrypted sync enabled."):
       t("Du er logget inn. Synkronisering er av til du låser opp.","Signed in · cloud data locked until you opt in.");
 };
 function schedule(){
   if(!sub||!password||!backup)return;
   clearTimeout(timer);timer=setTimeout(()=>{void syncCloud()},900);
 }
 function apply(value){
   try{saveLocal(value);notify(t("Loggen er lagret i nettleseren.","Dive saved locally."));schedule();return true}
   catch(error){notify(`${t("Lagring mislyktes:","Save failed:")} `+explain(error));return false}
 }
 async function syncCloud(){
   if(busy){pending=true;return}
   if(disposed||!sub||!password||!backup)return;
   const account=sub,secret=password,folderId=folder();
   busy=true;render();state.textContent=t("Henter og slår sammen loggen fra Drive…","Reading and merging encrypted Drive dive log…");
   try{
     const remote=await readAccountVault(account,PURPOSE,secret,{folderId});
     if(disposed||sub!==account||password!==secret)return;
     const local=readLocal();
     if(!local)throw Error(t("Loggen kan ikke leses, så synkronisering er stoppet","Local log unreadable; sync blocked"));
     const combined=remote?mergeDiveLogs(local,validateDiveLog(remote.data)):local;
     const persisted=saveLocal(combined);
     if(persisted.entries.length&&(!remote||JSON.stringify(persisted.entries)!==JSON.stringify(remote.data.entries))){
       await writeAccountVault(account,PURPOSE,secret,persisted,{folderId,expectedRevision:remote?.revision||null});
     }
     notify(t("Dykkeloggen er synkronisert med Drive.","Encrypted Drive dive log synchronized."));
   }catch(error){
     notify(t("Synkronisering mislyktes: ","Sync failed: ")+explain(error));
     if(/Cannot unlock|Unsupported or mismatched/.test(error.message)){password=null;passInput.value=""}
   }finally{
     busy=false;
     if(!disposed){render();if(pending){pending=false;queueMicrotask(()=>{void syncCloud()})}}
   }
 }
 form.addEventListener("submit",event=>{
   event.preventDefault();
   if(!backup)return;
   try{
     if(apply(addDiveEntry(backup,createDiveEntry(Object.fromEntries(new FormData(form)))))){
       form.reset();
     }
   }catch(error){notify(explain(error))}
 });
 root.querySelector("#dive-log-list").addEventListener("click",event=>{
   const button=event.target.closest("[data-dive-log-delete]");
   if(!button||!backup||!confirm(t("Vil du slette dette dykket fra loggen?","Delete this private dive log record?")))return;
   try{apply(deleteDiveEntry(backup,button.dataset.diveLogDelete))}
   catch(error){notify(explain(error))}
 });
 root.querySelector("#dive-log-export").addEventListener("click",()=>{
   if(!backup)return;
   download(backup,"folk-dive-log.json");notify(t("Loggen er lastet ned. Filen er ikke kryptert, så ta vare på den.","Plain JSON downloaded; keep the file private."));
 });
 root.querySelector("#dive-log-export-secure").addEventListener("click",async()=>{
   if(!backup)return;
   try{
     download(await encryptAccountVault(PURPOSE,backup,password||passInput.value),"folk-dive-log.enc.json");
     notify(t("Den krypterte kopien er lastet ned. Passordfrasen kan ikke gjenopprettes.","Encrypted offline backup saved. The passphrase cannot be recovered."));
   }catch(error){notify(`${t("Kryptert nedlasting mislyktes:","Encrypted export failed:")} `+explain(error))}
 });
 // Recovery is local, explicit and does not remove any encrypted Drive file.
 root.querySelector("#dive-log-recovery-export").addEventListener("click",()=>{
   if(backup||unreadableLocalRaw===null)return;
   const href=URL.createObjectURL(new Blob([unreadableLocalRaw],
     {type:"text/plain;charset=utf-8"}));
   const a=document.createElement("a");
   a.href=href;a.download="folk-dive-log-unreadable-original.txt";a.click();
   setTimeout(()=>URL.revokeObjectURL(href),1000);
   recoveryExported=true;render();
   notify(t("Nedlastingen er startet. Sjekk at originalen er lagret før du starter på nytt.","Download started. Check that the unencrypted original is saved before resetting."));
 });
 root.querySelector("#dive-log-recovery-reset").addEventListener("click",()=>{
   if(backup||!recoveryExported||unreadableLocalRaw===null)return;
   if(!confirm(t("Har du lagret originalfilen? Loggen på denne enheten blir tømt. Den krypterte kopien i Drive blir ikke slettet.","Have you saved the original unreadable file? Reset only this local dive-log profile? Encrypted Drive data will not be deleted.")))return;
   try{
     // Another tab may have edited the value since the backup action.
     // Never remove bytes that are different from the exported snapshot.
     if(localStorage.getItem(key)!==unreadableLocalRaw){
       backup=readLocal();render();
       notify(t("Loggen er endret siden du lastet den ned. Last ned originalen på nytt først.","Local data changed since export. Recheck and export the current original before resetting."));
       return;
     }
     localStorage.removeItem(key);
     password=null;passInput.value="";clearTimeout(timer);pending=false;
     lastSeenRaw=null;removedExternally=false;
     backup=readLocal();render();
     notify(t("Loggen er tom og klar til bruk. Kopien i Drive er ikke endret.","Empty local dive-log profile opened after confirmation. Encrypted Drive data was not changed."));
   }catch{
     notify(t("Fikk ikke tømt loggen. Ingenting er bevisst overskrevet.","Could not reset local storage. Existing data was not deliberately replaced."));
   }
 });
 const fileInput=root.querySelector("#dive-log-import");
 fileInput.addEventListener("change",async()=>{
   const file=fileInput.files?.[0];if(!file)return;
   try{
     if(!backup)throw Error(t("Loggen kan ikke leses","Local records unreadable"));
     if(file.size>3_000_000)throw Error(t("Filen er for stor","File too large"));
     const parsed=JSON.parse(await file.text());
     const decoded=parsed?.format==="folk-v2-private-vault"?
       await decryptAccountVault(PURPOSE,parsed,password||passInput.value):parsed;
     const imported=validateDiveLog(decoded);
     if(!confirm(t("Vil du slå sammen dykkene fra filen med loggen her?","Merge imported dives with this local account?")))return;
     if(apply(mergeDiveLogs(backup,imported)))
       notify(t("Dykkene er slått sammen. Ingen eldre dykk er fjernet.","Dive-log records merged without dropping older independent entries."));
   }catch(error){notify(`${t("Import mislyktes:","Import failed:")} `+explain(error))}
   finally{fileInput.value=""}
 });
 root.querySelector("#dive-log-save-folder").addEventListener("click",()=>{
   if(!sub||busy)return;
   try{
     const id=validateAccountVaultFolder(folderInput.value.trim());
     if(id)localStorage.setItem(folderFor(sub),id);
     else localStorage.removeItem(folderFor(sub));
     notify(t("Mappen er lagret for denne Google-kontoen på denne enheten.","Dive-log folder saved for this Google account on this device."));
   }catch(error){notify(explain(error))}
 });
 root.querySelector("#dive-log-sync").addEventListener("click",()=>{
   if(!sub||!backup||busy)return;
   if(!password){
     const value=passInput.value;
     if(value.length<12||value.length>1024){notify(t("Passordfrasen må ha 12–1024 tegn.","Passphrase must contain 12–1024 characters."));return}
     if(!confirm(t("Vil du slå på kryptert synkronisering av dykkeloggen for denne kontoen?","Enable encrypted Drive synchronization of your personal dive log for this account?")))return;
     password=value;passInput.value="";
   }
   void syncCloud();
 });
 root.querySelector("#dive-log-lock").addEventListener("click",()=>{
   password=null;passInput.value="";clearTimeout(timer);pending=false;
   render();notify(t("Loggen er låst i denne fanen. Filene i Drive er ikke slettet.","Dive log locked for this tab; Drive files were not deleted."));
 });
 const unsubscribe=subscribeGoogleSession(()=>{
   const next=accountId();if(next===sub)return;
   clearTimeout(timer);pending=false;password=null;passInput.value="";
   sub=next;key=keyFor(sub);lastSeenRaw=null;removedExternally=false;
   backup=readLocal();folderInput.value=folder()||"";
   render();notify(t("Viser nå loggen for denne kontoen.","Dive log switched to the current storage profile."));
 });
 const onOtherTabChange=event=>{
   if(disposed||event.key!==key||event.storageArea!==localStorage)return;
   if(event.newValue===null&&lastSeenRaw!==null){
     removedExternally=true;backup=null;password=null;passInput.value="";
     clearTimeout(timer);pending=false;
     render();notify(t("Dykkeloggen ble fjernet i en annen fane. Last siden på nytt før du lagrer eller synkroniserer.","Dive log was removed in another tab. Reload before saving or syncing."));
     return;
   }
   backup=readLocal();render();
   if(backup)notify(t("Loggen ble oppdatert fra en annen fane.","Dive log updated from another browser tab."));
 };
 window.addEventListener("storage",onOtherTabChange);
 backup=readLocal();folderInput.value=folder()||"";render();
 return {
   selectSite(feature){
     const name=feature?.properties?.Navn;
     if(typeof name!=="string")return;
     form.elements.siteName.value=name;
     form.elements.siteId.value=String(feature.properties?.ID||"");
   },
   cleanup(){
     disposed=true;password=null;clearTimeout(timer);
     window.removeEventListener("storage",onOtherTabChange);
     unsubscribe();
   }
 };
}
