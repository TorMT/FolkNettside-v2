import {getGoogleSessionSnapshot,subscribeGoogleSession} from "../platform/google-session.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";
import {readAccountVault,writeAccountVault,encryptAccountVault,decryptAccountVault,validateAccountVaultFolder} from "../platform/account-vault-sync.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";
import {addDiveEntry,createDiveEntry,deleteDiveEntry,mergeDiveLogs,newDiveLog,validateDiveLog,visibleDiveEntries} from "./dive-log-model.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";
import {reconcileDiveLogLocalWrite} from "./dive-log-local-sync.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";

const PURPOSE="dive-log";
const STORAGE="folk-v2-dive-log-v1";
const html=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const accountId=()=>{const s=getGoogleSessionSnapshot();return s.status==="signed-in"&&s.profile?.sub?s.profile.sub:""};
const keyFor=sub=>STORAGE+(sub?":"+sub:"");
const folderFor=sub=>"folk-v2:dive-log-folder:"+sub;
// The shared model and vault throw English errors; say the common ones in Norwegian.
const ERRORS=[[/^Invalid dive fields|^Invalid date/,"Sjekk dato, dybde og varighet."],[/^Unsupported dive log backup|^Invalid dive log entry|^Duplicate|JSON/,"Filen er ikke en gyldig dykkelogg."],
  [/exceeds size limit|too large/,"Loggen er for stor."],[/^Passphrase must/,"Passordfrasen må ha 12–1024 tegn."],[/^Cannot unlock/,"Feil passordfrase eller skadet fil. Ingenting i Drive er overskrevet."],
  [/^Unsupported or mismatched|^Invalid (private|encrypted)/,"Filen er ikke en kryptert dykkelogg."],[/^Drive data changed|^Drive vault was removed/,"Filen i Drive ble endret underveis. Synkroniser på nytt."],
  [/^Google account/,"Du er logget ut eller har byttet konto. Ingenting ble skrevet til Drive."],[/^Multiple Drive vaults/,"Det ligger flere dykkelogger i Drive-mappen. Fjern duplikatene først."],
  [/^Invalid Drive folder/,"Ugyldig ID for Drive-mappe."],[/removed in another tab/,"Dykkeloggen ble fjernet i en annen fane. Last siden på nytt."],[/cannot be read/,"Loggen kan ikke leses, så lagring er stoppet."]];
const explain=error=>{const text=String(error?.message||error);return ERRORS.find(([pattern])=>pattern.test(text))?.[1]||text};
function download(data,filename){
  const href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=href;a.download=filename;a.click();
  setTimeout(()=>URL.revokeObjectURL(href),1000);
}
export function mountDiveLog(root){
 if(!root)return{selectSite(){},cleanup(){}};
 let disposed=false,sub=accountId(),key=keyFor(sub),backup=newDiveLog(),password=null;
 let unreadableLocalRaw=null,recoveryExported=false,lastSeenRaw=null,removedExternally=false;
 let busy=false,pending=false,timer=null;
 root.innerHTML='<p>Dykkene dine lagres bare i denne nettleseren, adskilt for hver Google-konto. Du kan velge kryptert kopi i Google Drive.</p>'+
 '<form id="dive-log-form" class="medisin-form">'+
 '<div class="medisin-form-grid">'+
 '<label>Dykkested<input name="siteName" required maxlength="160" placeholder="Dykkested"></label>'+
 '<input type="hidden" name="siteId">'+
 '<label>Dato og tid<input name="divedAt" type="datetime-local" required></label>'+
 '<label>Største dybde (m)<input name="maxDepthM" type="number" min="0" max="500" step="any" required></label>'+
 '<label>Varighet (minutter)<input name="durationMinutes" type="number" min="1" max="1440" step="any" required></label></div>'+
 '<label>Notater<input name="notes" maxlength="2000" placeholder="Forhold, utstyr, observasjoner…"></label>'+
 '<button class="btn primary" type="submit">Lagre dykket</button></form>'+
 '<section id="dive-log-recovery" class="medisin-panel" hidden role="alert">'+
 '<strong>Dykkeloggen kan ikke leses</strong>'+
 '<p>Lagring, import og synkronisering er stoppet for å beskytte det som ligger der. Ingenting er slettet.</p>'+
 '<p>Last ned originalteksten først. Filen er ikke kryptert og kan inneholde private opplysninger. Sjekk at den er lagret før du starter på nytt på denne enheten.</p>'+
 '<div class="medisin-buttons">'+
 '<button class="btn" type="button" id="dive-log-recovery-export">Last ned originalteksten</button>'+
 '<button class="btn" type="button" id="dive-log-recovery-reset" disabled>Start med tom logg</button></div></section>'+
 '<div id="dive-log-list"></div>'+
 '<div class="medisin-buttons">'+
 '<button class="btn" type="button" id="dive-log-export">Last ned logg (ikke kryptert)</button>'+
 '<button class="btn" type="button" id="dive-log-export-secure">Last ned kryptert</button>'+
 '<label class="btn">Hent logg fra fil<input id="dive-log-import" type="file" accept=".json" hidden></label></div>'+
 '<div class="medisin-sync-panel"><div><strong>Kryptert kopi i Google Drive</strong><p id="dive-log-cloud-state"></p>'+
 '<small>Bruk samme passordfrase og mappe på alle enheter. Loggen synkroniseres først når du låser opp. Loggen i nettleseren og den vanlige filen er ikke kryptert.</small></div>'+
 '<div class="medisin-buttons">'+
 '<label>Passordfrase<input id="dive-log-password" type="password" minlength="12" autocomplete="new-password" placeholder="Minst 12 tegn"></label>'+
 '<label>ID for Drive-mappe (valgfritt)<input id="dive-log-folder" type="text" autocomplete="off" spellcheck="false" placeholder="Tomt = Min disk"></label>'+
 '<button class="btn" type="button" id="dive-log-save-folder">Lagre mappe</button>'+
 '<button class="btn" type="button" id="dive-log-sync">Lås opp og synkroniser</button>'+
 '<button class="btn" type="button" id="dive-log-lock">Lås og stopp synkronisering</button></div></div>'+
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
       notify("Dykkeloggen ble fjernet i en annen fane. Last siden på nytt før du lagrer eller synkroniserer.");
       return null;
     }
     const valid=raw===null?newDiveLog():validateDiveLog(JSON.parse(raw));
     lastSeenRaw=raw;removedExternally=false;
     unreadableLocalRaw=null;recoveryExported=false;
     return valid;
   }catch{
     unreadableLocalRaw=raw;recoveryExported=false;backup=null;
     notify("Dykkeloggen kan ikke leses. Lagring og synkronisering er stoppet, og originalen er uendret.");
     return null;
   }
 };
 const saveLocal=value=>{
   if(!backup)throw Error("Dykkeloggen er utilgjengelig, så lagring er stoppet");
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
     list.textContent=removedExternally
       ?"En annen fane fjernet dykkeloggen. Last siden på nytt før du endrer noe."
       :"Loggen kan ikke leses. Last ned originalteksten før du starter på nytt.";
     state.textContent=removedExternally
       ?"Loggen ble endret i en annen fane. Synkronisering er stoppet."
       :"Loggen kan ikke leses. Synkronisering er stoppet.";
     return;
   }
   const rows=visibleDiveEntries(backup);
   list.innerHTML=rows.length?'<ul class="medisin-history">'+rows.map(row=>
     '<li class="medisin-history-item"><span><strong>'+html(row.siteName)+'</strong> · '+
     html(new Date(row.divedAt).toLocaleDateString("nb-NO"))+' · '+html(row.maxDepthM)+' m · '+
     html(row.durationMinutes)+' min'+(row.notes?' · '+html(row.notes):'')+
     '</span><button class="btn" type="button" data-dive-log-delete="'+html(row.id)+'">Slett</button></li>').join("")+
     '</ul>':"<p class='muted'>Ingen dykk er lagret ennå.</p>";
   state.textContent=!sub?"Du er ikke logget inn. Logg inn under Innstillinger hvis du vil ha kopi i Drive.":
     password?"Låst opp i denne fanen. Kryptert synkronisering er på.":
       "Du er logget inn. Synkronisering er av til du låser opp.";
 };
 function schedule(){
   if(!sub||!password||!backup)return;
   clearTimeout(timer);timer=setTimeout(()=>{void syncCloud()},900);
 }
 function apply(value){
   try{saveLocal(value);notify("Loggen er lagret i nettleseren.");schedule();return true}
   catch(error){notify("Lagring mislyktes: "+explain(error));return false}
 }
 async function syncCloud(){
   if(busy){pending=true;return}
   if(disposed||!sub||!password||!backup)return;
   const account=sub,secret=password,folderId=folder();
   busy=true;render();state.textContent="Henter og slår sammen loggen fra Drive…";
   try{
     const remote=await readAccountVault(account,PURPOSE,secret,{folderId});
     if(disposed||sub!==account||password!==secret)return;
     const local=readLocal();
     if(!local)throw Error("Loggen kan ikke leses, så synkronisering er stoppet");
     const combined=remote?mergeDiveLogs(local,validateDiveLog(remote.data)):local;
     const persisted=saveLocal(combined);
     if(persisted.entries.length&&(!remote||JSON.stringify(persisted.entries)!==JSON.stringify(remote.data.entries))){
       await writeAccountVault(account,PURPOSE,secret,persisted,{folderId,expectedRevision:remote?.revision||null});
     }
     notify("Dykkeloggen er synkronisert med Drive.");
   }catch(error){
     notify("Synkronisering mislyktes: "+explain(error));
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
   if(!button||!backup||!confirm("Vil du slette dette dykket fra loggen?"))return;
   try{apply(deleteDiveEntry(backup,button.dataset.diveLogDelete))}
   catch(error){notify(explain(error))}
 });
 root.querySelector("#dive-log-export").addEventListener("click",()=>{
   if(!backup)return;
   download(backup,"folk-dive-log.json");notify("Loggen er lastet ned. Filen er ikke kryptert, så ta vare på den.");
 });
 root.querySelector("#dive-log-export-secure").addEventListener("click",async()=>{
   if(!backup)return;
   try{
     download(await encryptAccountVault(PURPOSE,backup,password||passInput.value),"folk-dive-log.enc.json");
     notify("Den krypterte kopien er lastet ned. Passordfrasen kan ikke gjenopprettes.");
   }catch(error){notify("Kryptert nedlasting mislyktes: "+explain(error))}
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
   notify("Nedlastingen er startet. Sjekk at originalen er lagret før du starter på nytt.");
 });
 root.querySelector("#dive-log-recovery-reset").addEventListener("click",()=>{
   if(backup||!recoveryExported||unreadableLocalRaw===null)return;
   if(!confirm("Har du lagret originalfilen? Loggen på denne enheten blir tømt. Den krypterte kopien i Drive blir ikke slettet."))return;
   try{
     // Another tab may have edited the value since the backup action.
     // Never remove bytes that are different from the exported snapshot.
     if(localStorage.getItem(key)!==unreadableLocalRaw){
       backup=readLocal();render();
       notify("Loggen er endret siden du lastet den ned. Last ned originalen på nytt først.");
       return;
     }
     localStorage.removeItem(key);
     password=null;passInput.value="";clearTimeout(timer);pending=false;
     lastSeenRaw=null;removedExternally=false;
     backup=readLocal();render();
     notify("Loggen er tom og klar til bruk. Kopien i Drive er ikke endret.");
   }catch{
     notify("Fikk ikke tømt loggen. Ingenting er bevisst overskrevet.");
   }
 });
 const fileInput=root.querySelector("#dive-log-import");
 fileInput.addEventListener("change",async()=>{
   const file=fileInput.files?.[0];if(!file)return;
   try{
     if(!backup)throw Error("Loggen kan ikke leses");
     if(file.size>3_000_000)throw Error("Filen er for stor");
     const parsed=JSON.parse(await file.text());
     const decoded=parsed?.format==="folk-v2-private-vault"?
       await decryptAccountVault(PURPOSE,parsed,password||passInput.value):parsed;
     const imported=validateDiveLog(decoded);
     if(!confirm("Vil du slå sammen dykkene fra filen med loggen her?"))return;
     if(apply(mergeDiveLogs(backup,imported)))
       notify("Dykkene er slått sammen. Ingen eldre dykk er fjernet.");
   }catch(error){notify("Import mislyktes: "+explain(error))}
   finally{fileInput.value=""}
 });
 root.querySelector("#dive-log-save-folder").addEventListener("click",()=>{
   if(!sub||busy)return;
   try{
     const id=validateAccountVaultFolder(folderInput.value.trim());
     if(id)localStorage.setItem(folderFor(sub),id);
     else localStorage.removeItem(folderFor(sub));
     notify("Mappen er lagret for denne Google-kontoen på denne enheten.");
   }catch(error){notify(explain(error))}
 });
 root.querySelector("#dive-log-sync").addEventListener("click",()=>{
   if(!sub||!backup||busy)return;
   if(!password){
     const value=passInput.value;
     if(value.length<12||value.length>1024){notify("Passordfrasen må ha 12–1024 tegn.");return}
     if(!confirm("Vil du slå på kryptert synkronisering av dykkeloggen for denne kontoen?"))return;
     password=value;passInput.value="";
   }
   void syncCloud();
 });
 root.querySelector("#dive-log-lock").addEventListener("click",()=>{
   password=null;passInput.value="";clearTimeout(timer);pending=false;
   render();notify("Loggen er låst i denne fanen. Filene i Drive er ikke slettet.");
 });
 const unsubscribe=subscribeGoogleSession(()=>{
   const next=accountId();if(next===sub)return;
   clearTimeout(timer);pending=false;password=null;passInput.value="";
   sub=next;key=keyFor(sub);lastSeenRaw=null;removedExternally=false;
   backup=readLocal();folderInput.value=folder()||"";
   render();notify("Viser nå loggen for denne kontoen.");
 });
 const onOtherTabChange=event=>{
   if(disposed||event.key!==key||event.storageArea!==localStorage)return;
   if(event.newValue===null&&lastSeenRaw!==null){
     removedExternally=true;backup=null;password=null;passInput.value="";
     clearTimeout(timer);pending=false;
     render();notify("Dykkeloggen ble fjernet i en annen fane. Last siden på nytt før du lagrer eller synkroniserer.");
     return;
   }
   backup=readLocal();render();
   if(backup)notify("Loggen ble oppdatert fra en annen fane.");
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
