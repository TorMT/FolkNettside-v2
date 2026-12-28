import {pageHead} from "../shell/page-parts.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {fileFieldHTML} from "./file-field.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {decryptVault,encryptVault,safeVaultMime} from "../viewers/vault-core.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
function downloadBlob(blob,filename){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),800);
}
export function staticVaultPageHTML(){
 return `<main class="section tool-page vault-tool-page" id="main" tabindex="-1">
 ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Krypter en fil",lead:"Lås en fil med passord før du legger den ut. Krypteringen skjer i nettleseren, og verken filen eller passordet sendes noe sted."})}
 <form id="vault-encrypt-form" class="vault-form">
 ${fileFieldHTML({id:"vault-source",label:"Fil (høyst 25 MiB)",required:true})}
 <label>Passord (minst 20 tegn)<input id="vault-passphrase" type="password"
 autocomplete="new-password" minlength="20" maxlength="512" required></label>
 <label>Gjenta passordet<input id="vault-confirm" type="password"
 autocomplete="new-password" minlength="20" maxlength="512" required></label>
 <button type="submit" class="btn primary">Krypter filen</button>
 <p id="vault-encrypt-status" role="status" aria-live="polite"></p>
 </form>
 <section class="vault-open"><h2>Åpne en kryptert fil</h2>
 <form id="vault-decrypt-form" class="vault-form">
 ${fileFieldHTML({id:"vault-locked",label:"Kryptert fil (.vault.json)",accept:".json,application/json",required:true})}
 <label>Passord<input id="vault-unlock-passphrase" type="password" autocomplete="current-password" maxlength="512" required></label>
 <button type="submit" class="btn">Lås opp og last ned</button>
 <p id="vault-decrypt-status" role="status" aria-live="polite"></p>
 </form></section>
 <section class="vault-notes"><h2>Når du deler filen</h2>
 <p>Du får lastet ned en <code>.vault.json</code>-fil. Legg bare den i den offentlige fagmappen og kjør SiteUpdater.
 Behold originalen for deg selv og send passordet en annen vei. De som får det, åpner filen i fagvisningen.</p>
 <p><strong>Begrensninger:</strong> Den krypterte filen er offentlig, så svake passord kan gjettes uten at noen merker det.
 Du kan ikke trekke tilbake et passord du har delt, se hvem som har åpnet filen eller hindre at innholdet kopieres videre.
 Svært sensitive dokumenter skal ikke legges ut.</p></section></main>`;
}
export function bindStaticVaultPage(root){
 const form=root.querySelector("#vault-encrypt-form"),status=root.querySelector("#vault-encrypt-status");
 if(!form)return ()=>{};
 let disposed=false;
 const onSubmit=async event=>{
  event.preventDefault();
  const button=form.querySelector('[type="submit"]'),file=form.querySelector("#vault-source").files?.[0];
  const password=form.querySelector("#vault-passphrase"),confirm=form.querySelector("#vault-confirm");
  const phrase=password.value;
  password.value="";const match=confirm.value;confirm.value="";
  if(!file){status.textContent="Velg en fil først";return}
  if(!file.size){status.textContent="Filen er tom";return}
  if(phrase!==match){status.textContent="Passordene er ikke like";return}
  if(file.size>25*1024*1024){status.textContent="Filen er større enn 25 MiB";return}
  button.disabled=true;status.textContent="Krypterer …";
  try{
    const result=await encryptVault(await file.arrayBuffer(),phrase,{mime:file.type});
    if(disposed)return;
    // Only the extension is kept, so the opened file gets its type back without revealing its name.
    const extension=/\.([a-z0-9]{1,8})$/i.exec(file.name||"")?.[1];
    if(extension)result.ext=extension.toLowerCase();
    downloadBlob(new Blob([JSON.stringify(result)+"\n"],{type:"application/json"}),"protected-resource.vault.json");
    status.textContent="Den krypterte filen er lastet ned. Ikke legg originalen ut.";
  }catch(error){if(!disposed)status.textContent="Kunne ikke kryptere filen ("+String(error?.message||error)+")"}
  finally{button.disabled=false}
 };
 form.addEventListener("submit",onSubmit);
 const unlockForm=root.querySelector("#vault-decrypt-form"),unlockStatus=root.querySelector("#vault-decrypt-status");
 const onUnlock=async event=>{
  event.preventDefault();
  const button=unlockForm.querySelector('[type="submit"]'),file=unlockForm.querySelector("#vault-locked").files?.[0];
  const field=unlockForm.querySelector("#vault-unlock-passphrase");
  const phrase=field.value;field.value="";
  if(!file){unlockStatus.textContent="Velg en fil først";return}
  if(file.size>37*1024*1024){unlockStatus.textContent="Filen er for stor";return}
  button.disabled=true;unlockStatus.textContent="Låser opp …";
  try{
    let envelope;
    try{envelope=JSON.parse(await file.text())}catch{throw new Error("Dette er ikke en kryptert fil av riktig type")}
    const bytes=await decryptVault(envelope,phrase);
    if(disposed)return;
    const extension=String(envelope.ext||"").replace(/[^a-z0-9]/gi,"").slice(0,8);
    downloadBlob(new Blob([bytes],{type:safeVaultMime(envelope)}),"opplast-fil"+(extension?"."+extension:""));
    unlockStatus.textContent="Låst opp og lastet ned.";
  }catch(error){if(!disposed)unlockStatus.textContent=String(error?.message||error)}
  finally{button.disabled=false}
 };
 unlockForm?.addEventListener("submit",onUnlock);
 return ()=>{disposed=true;form.removeEventListener("submit",onSubmit);unlockForm?.removeEventListener("submit",onUnlock);form.reset();unlockForm?.reset()};
}
