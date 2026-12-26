import {encryptVault} from "../viewers/vault-core.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
function downloadBlob(blob,filename){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),800);
}
export function staticVaultPageHTML(){
 return `<main class="tool-page vault-tool-page"><p class="crumbs"><a href="#/tools">Verktøy</a></p>
 <header class="tool-intro"><div><h1>Krypter en fil</h1>
 <p>Lås en fil med passord før du legger den ut. Krypteringen skjer i nettleseren, og verken filen eller passordet sendes noe sted.</p></div></header>
 <form id="vault-encrypt-form" class="vault-form">
 <label>Fil (høyst 25 MiB)<input id="vault-source" type="file" required></label>
 <label>Passord (minst 20 tegn)<input id="vault-passphrase" type="password"
 autocomplete="new-password" minlength="20" maxlength="512" required></label>
 <label>Gjenta passordet<input id="vault-confirm" type="password"
 autocomplete="new-password" minlength="20" maxlength="512" required></label>
 <button type="submit" class="btn primary">Krypter filen</button>
 <p id="vault-encrypt-status" role="status" aria-live="polite"></p>
 </form>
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
    downloadBlob(new Blob([JSON.stringify(result)+"\n"],{type:"application/json"}),"protected-resource.vault.json");
    status.textContent="Den krypterte filen er lastet ned. Ikke legg originalen ut.";
  }catch(error){if(!disposed)status.textContent="Kunne ikke kryptere filen ("+String(error?.message||error)+")"}
  finally{button.disabled=false}
 };
 form.addEventListener("submit",onSubmit);
 return ()=>{disposed=true;form.removeEventListener("submit",onSubmit);form.reset()};
}
