import {plainError} from "../../platform/plain-error.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {getGoogleSessionSnapshot,subscribeGoogleSession} from "../../platform/google-session.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {
  readAccountVault,writeAccountVault,encryptAccountVault,decryptAccountVault,
  validateAccountVaultFolder
} from "../../platform/account-vault-sync.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {
  validateIngredient,parseIngredientArchive,ingredientId,validateInventory,newInventory,
  importInventory,upsertInventory,deleteInventory,mergeInventory,visibleInventory
} from "./inventory-model.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
export {validateIngredient,parseIngredientArchive} from "./inventory-model.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";

const STORAGE="folk-v2-brewing-ingredients-v1";
const PURPOSE="brew-inventory";
const html=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const accountId=()=>{const s=getGoogleSessionSnapshot();return s.status==="signed-in"&&s.profile?.sub?s.profile.sub:""};
const storageKey=sub=>STORAGE+(sub?":"+sub:"");
const folderKey=sub=>"folk-v2:brew-inventory-folder:"+sub;

export function mountBrewingIngredients(root){
 if(!root)return()=>{};
 let disposed=false,sub=accountId(),key=storageKey(sub),backup=newInventory(),passphrase=null;
 let busy=false,pending=false,timer=null;
 root.innerHTML='<h2>Råvarelager</h2>'+
 '<p class="muted">Lagres i denne nettleseren, og holdes adskilt for hver konto du logger inn med.</p>'+
 '<form id="brew-ingredient-form" class="dv-fields">'+
 '<label class="form-field">Råvare<input required maxlength="100" name="name" placeholder="f.eks. pilsnermalt"></label>'+
 '<label class="form-field">Mengde<input required min="0" step="any" type="number" name="quantity"></label>'+
 '<label class="form-field">Enhet<select name="unit"><option>kg</option><option>g</option><option>L</option><option>mL</option><option value="pcs">stk</option></select></label>'+
 '<button class="btn primary" type="submit">Lagre</button></form>'+
 '<p id="brew-inventory-message" class="dv-note" aria-live="polite"></p>'+
 '<div id="brew-inventory-list"></div>'+
 '<details class="dv-more"><summary>Sikkerhetskopi</summary><div class="dv-row">'+
 '<button class="btn" type="button" id="brew-inventory-export">Last ned JSON (ukryptert)</button>'+
 '<button class="btn" type="button" id="brew-inventory-export-secure">Last ned kryptert</button>'+
 '<label class="btn">Importer fil<input id="brew-inventory-import" type="file" accept=".json" hidden></label></div>'+
 '<p class="dv-note">Kryptert nedlasting og import bruker passfrasen under Google Drive.</p></details>'+
 '<details class="dv-more medisin-sync-panel"><summary>Synkroniser med Google Drive</summary>'+
 '<p id="brew-inventory-cloud-state"></p>'+
 '<p class="dv-note">Valgfritt. Listen krypteres før opplasting. Bruk samme mappe og passfrase på alle enheter. Passfrasen lagres ikke. Bare råvarelisten synkroniseres, ikke bryggeloggene.</p>'+
 '<div class="dv-fields"><label class="form-field">Passfrase<input type="password" id="brew-inventory-password" minlength="12" autocomplete="new-password" placeholder="Minst 12 tegn"></label>'+
 '<label class="form-field">Drive-mappe-ID (valgfritt)<input type="text" id="brew-inventory-folder" autocomplete="off" spellcheck="false" placeholder="Tomt = Min disk"></label></div>'+
 '<div class="dv-row"><button class="btn" type="button" id="brew-inventory-folder-save">Lagre mappe</button>'+
 '<button class="btn" type="button" id="brew-inventory-cloud">Lås opp og synkroniser</button>'+
 '<button class="btn" type="button" id="brew-inventory-cloud-disable">Lås og stopp synk</button></div></details>';
 const msg=root.querySelector("#brew-inventory-message");
 const state=root.querySelector("#brew-inventory-cloud-state");
 const passInput=root.querySelector("#brew-inventory-password");
 const folderInput=root.querySelector("#brew-inventory-folder");
 const notify=t=>{if(!disposed)msg.textContent=t};
 const getFolder=()=>{
   try{return sub?validateAccountVaultFolder(localStorage.getItem(folderKey(sub))):null}
   catch{return null}
 };
 const readLocal=()=>{
   try{
     const raw=localStorage.getItem(key);
     return raw?importInventory(JSON.parse(raw)):newInventory();
   }catch(error){
     notify("Det lagrede lageret kan ikke leses. "+plainError(error)+" Det er ikke overskrevet.");
     return null;
   }
 };
 const saveLocal=value=>{
   validateInventory(value);
   localStorage.setItem(key,JSON.stringify(value));
   backup=value;render();
 };
 const render=()=>{
   const list=root.querySelector("#brew-inventory-list");
   if(!backup){list.textContent="Kan ikke lese lageret. Gjenopprett de opprinnelige dataene før du endrer noe.";return}
   const rows=visibleInventory(backup);
   list.innerHTML=rows.length?'<table><thead><tr><th>Råvare</th><th>Mengde</th><th></th></tr></thead><tbody>'+
     rows.map(item=>'<tr><td>'+html(item.name)+'</td><td>'+html(item.quantity)+' '+html(item.unit==="pcs"?"stk":item.unit)+
       '</td><td><button type="button" class="btn" data-ingredient-remove="'+html(item.id)+'">Fjern</button></td></tr>').join("")+
     '</tbody></table>':"<p class=\"muted\">Ingen råvarer er registrert ennå.</p>";
   const signedIn=Boolean(sub);
   state.textContent=signedIn?(passphrase?"Låst opp i denne fanen · "+getGoogleSessionSnapshot().profile?.email:
     "Innlogget. Synkronisering er av til du slår den på."):"Logg inn under Innstillinger for å bruke Drive.";
   root.querySelector("#brew-inventory-cloud").disabled=!signedIn||busy||!backup;
   root.querySelector("#brew-inventory-folder-save").disabled=!signedIn||busy;
   root.querySelector("#brew-inventory-cloud-disable").disabled=!passphrase;
   folderInput.disabled=!signedIn||busy;
 };
 function schedule(){
   if(!passphrase||!sub||!backup)return;
   clearTimeout(timer);
   timer=setTimeout(()=>{void syncCloud()},900);
 }
 function apply(next){
   try{saveLocal(next);notify("Lagret på denne enheten.");schedule()}
   catch(error){notify("Kunne ikke lagre. "+plainError(error))}
 }
 async function syncCloud(){
   if(busy){pending=true;return}
   if(!sub||!passphrase||!backup||disposed)return;
   const currentSub=sub,currentPass=passphrase,folderId=getFolder();
   busy=true;render();state.textContent="Leser og slår sammen lageret i Drive …";
   try{
     const remote=await readAccountVault(currentSub,PURPOSE,currentPass,{folderId});
     if(disposed||sub!==currentSub||passphrase!==currentPass)return;
     const local=readLocal();
     if(!local)throw new Error("Lokale data kan ikke leses, så de kan ikke slås sammen trygt");
     const merged=remote?mergeInventory(local,validateInventory(remote.data)):local;
     saveLocal(merged);
     if(merged.entries.length&&(!remote||JSON.stringify(merged.entries)!==JSON.stringify(remote.data.entries))){
       await writeAccountVault(currentSub,PURPOSE,currentPass,merged,{
         folderId,expectedRevision:remote?.revision||null});
     }
     notify("Lageret er synkronisert med Drive.");
   }catch(error){
     notify("Synkroniseringen feilet. "+plainError(error)+" Dataene på enheten er beholdt, og ingenting ble overskrevet.");
     if(/Cannot unlock|Unsupported or mismatched/.test(error.message)){passphrase=null;passInput.value=""}
   }finally{
     busy=false;
     if(!disposed){render();if(pending){pending=false;queueMicrotask(()=>{void syncCloud()})}}
   }
 }
 function download(payload,name){
   const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
   const a=document.createElement("a");a.href=url;a.download=name;a.click();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 root.querySelector("#brew-ingredient-form").addEventListener("submit",e=>{
   e.preventDefault();if(!backup)return;
   try{apply(upsertInventory(backup,Object.fromEntries(new FormData(e.currentTarget))));e.currentTarget.reset()}
   catch(error){notify(plainError(error))}
 });
 root.querySelector("#brew-inventory-list").addEventListener("click",e=>{
   const button=e.target.closest("[data-ingredient-remove]");
   if(!button||!backup||!confirm("Fjerne denne råvaren?"))return;
   try{apply(deleteInventory(backup,button.dataset.ingredientRemove))}
   catch(error){notify(plainError(error))}
 });
 root.querySelector("#brew-inventory-export").addEventListener("click",()=>{
   if(!backup)return;download(backup,"brewing-ingredients.json");notify("Ukryptert JSON lastet ned. Oppbevar den trygt.");
 });
 root.querySelector("#brew-inventory-export-secure").addEventListener("click",async()=>{
   if(!backup)return;
   const password=passphrase||passInput.value;
   try{
     download(await encryptAccountVault(PURPOSE,backup,password),"brewing-ingredients.enc.json");
     notify("Kryptert kopi lastet ned. Ta vare på passfrasen et annet sted.");
   }catch(error){notify("Kryptering feilet. "+plainError(error))}
 });
 const importInput=root.querySelector("#brew-inventory-import");
 importInput.addEventListener("change",async()=>{
   const file=importInput.files?.[0];if(!file)return;
   try{
     if(!backup)throw Error("Lageret på enheten kan ikke leses");
     if(file.size>750_000)throw Error("Filen er større enn 750 KB");
     const value=JSON.parse(await file.text());
     const decrypted=value?.format==="folk-v2-private-vault"?
       await decryptAccountVault(PURPOSE,value,passphrase||passInput.value):value;
     const imported=importInventory(decrypted);
     if(!confirm("Slå filen sammen med lageret ditt? Nyeste oppføring gjelder."))return;
     apply(mergeInventory(backup,imported));notify("Lageret er slått sammen. Ingenting fjernes med mindre det er slettet senere.");
   }catch(error){notify("Import feilet. "+plainError(error))}
   finally{importInput.value=""}
 });
 root.querySelector("#brew-inventory-folder-save").addEventListener("click",()=>{
   if(!sub||busy)return;
   try{
     const folder=validateAccountVaultFolder(folderInput.value.trim());
     if(folder)localStorage.setItem(folderKey(sub),folder);
     else localStorage.removeItem(folderKey(sub));
     notify("Drive-mappen er lagret for denne kontoen på denne enheten.");
   }catch(error){notify(plainError(error))}
 });
 root.querySelector("#brew-inventory-cloud").addEventListener("click",()=>{
   if(!sub||busy||!backup)return;
   if(!passphrase){
     const password=passInput.value;
     if(password.length<12||password.length>1024){notify("Passfrasen må ha 12–1024 tegn.");return}
     if(!confirm("Slå på kryptert synkronisering av råvarelageret til Google Drive for denne kontoen?"))return;
     passphrase=password;passInput.value="";
   }
   void syncCloud();
 });
 root.querySelector("#brew-inventory-cloud-disable").addEventListener("click",()=>{
   clearTimeout(timer);pending=false;passphrase=null;passInput.value="";
   notify("Synkroniseringen er låst i denne fanen. Filer i Drive er ikke slettet.");render();
 });
 const unsubscribe=subscribeGoogleSession(()=>{
   const next=accountId();
   if(next===sub)return;
   clearTimeout(timer);pending=false;passphrase=null;passInput.value="";
   sub=next;key=storageKey(sub);backup=readLocal();
   folderInput.value=getFolder()||"";notify("Viser lageret for kontoen du bruker nå.");render();
 });
 backup=readLocal();folderInput.value=getFolder()||"";render();
 return ()=>{disposed=true;passphrase=null;clearTimeout(timer);unsubscribe()};
}
