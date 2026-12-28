import {decryptVault,safeVaultMime,assertVaultEnvelope} from "../vault-core.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
import {escapeHTML} from "../utils.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";

const VAULT_ERRORS=[[/Unable to unlock/,"Kunne ikke låse opp: feil passfrase, eller filen er skadet."],
  [/Secure browser context/,"Låsen virker bare over en sikker tilkobling (HTTPS)."],
  [/Passphrase required/,"Skriv inn passfrasen."],[/./,"Filen er skadet eller i et format som ikke støttes."]];
const norwegianVaultError=error=>VAULT_ERRORS.find(([pattern])=>pattern.test(String(error?.message||error)))[1];

/** Static host vault: even knowing this URL reveals ciphertext only. */
export async function render(container,resource){
 const uri=resource.url||resource.path;
 const parsed=new URL(uri,location.href);
 if(parsed.origin!==location.origin)throw Error("Krypterte filer må ligge på dette nettstedet.");
 const response=await fetch(parsed,{cache:"no-store"});
 if(!response.ok)throw Error("Kunne ikke hente den krypterte filen (HTTP "+response.status+").");
 const vault=await response.json();
 assertVaultEnvelope(vault);
 const status=document.createElement("p");status.setAttribute("role","status");
 const section=document.createElement("section");section.className="vault-view";
 section.innerHTML=`<h2>Kryptert fil</h2>
   <p>Filen er kryptert før den ble lagt ut, og låses opp bare i din nettleser.
   Et svakt passord kan likevel gjettes; ikke bruk dette til svært sensitive opplysninger.</p>
   <form class="vault-form">
     <label>Passord <input type="password" required autocomplete="off" minlength="20" maxlength="512"></label>
     <button class="btn primary" type="submit">Lås opp</button>
   </form><div class="vault-preview"></div>`;
 section.insertBefore(status,section.querySelector(".vault-preview"));
 container.replaceChildren(section);
 const form=section.querySelector("form"),secret=form.querySelector("input"),preview=section.querySelector(".vault-preview");
 let activeURL=null,disposed=false;
 const clear=()=>{if(activeURL)URL.revokeObjectURL(activeURL);activeURL=null;preview.replaceChildren()};
 form.addEventListener("submit",async event=>{
   event.preventDefault();
   const phrase=secret.value;secret.value=""; // Never keep submitted phrase in the DOM.
   const submit=form.querySelector("button");submit.disabled=true;
   clear();status.textContent="Lager nøkkelen i nettleseren …";
   try{
     const bytes=await decryptVault(vault,phrase);
     if(disposed)return;
     const mime=safeVaultMime(vault);
     const blob=new Blob([bytes],{type:mime});
     activeURL=URL.createObjectURL(blob);
     status.textContent="Låst opp. Innholdet lastes ikke opp noe sted.";
     if(mime.startsWith("image/")){
       const img=document.createElement("img");
       img.src=activeURL;img.alt="Dekryptert forhåndsvisning";
       img.style.cssText="display:block;max-width:100%;max-height:78vh;margin:12px auto";
       preview.append(img);
     }else if(mime.startsWith("text/")||mime==="application/json"){
       const pre=document.createElement("pre");
       pre.className="code-view";pre.textContent=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
       preview.append(pre);
     }else if(mime==="application/pdf"){
       const frame=document.createElement("iframe");
       frame.title="Dekryptert PDF";frame.src=activeURL;
       frame.style.cssText="width:100%;height:70vh;border:0";
       preview.append(frame);
     }
     const dl=document.createElement("a");dl.className="btn";
     dl.href=activeURL;// "rapport.pdf.vault.json" unlocks to "rapport.pdf".
     dl.download=String(resource.name||"").replace(/\.vault\.json$/i,"")+(vault.ext?"."+String(vault.ext).replace(/[^a-z0-9]/gi,""):"")||"opplast-fil";
     dl.textContent="Lagre den dekrypterte filen";
     preview.append(dl);
   }catch(error){if(!disposed)status.textContent=norwegianVaultError(error)}
   finally{submit.disabled=false}
 });
 return {info:"Kryptert fil",cleanup:()=>{disposed=true;secret.value="";clear()}};
}
