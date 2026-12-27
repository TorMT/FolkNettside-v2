import {folkRequestPasswordReset,folkSignInWithGoogle,folkUpdatePassword,getFolkAccountSnapshot} from "../platform/folkside-auth.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {forgetGoogleIdentity,showGoogleIdentityButton} from "../platform/google-identity.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {checkCourseAdmin} from "../platform/folk-course-admin.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {accountMessage} from "./messages.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

/** Google sign-in, password reset, password change and rights for the FolkNet account in Settings. */
export function bindFolkAccountPanel(root,{rerender=()=>{},googleEmail="",promptGoogle=false,
  signInWithGoogle=folkSignInWithGoogle,showGoogleButton=showGoogleIdentityButton,
  requestReset=folkRequestPasswordReset,updatePassword=folkUpdatePassword,
  checkAdmin=checkCourseAdmin,snapshot=getFolkAccountSnapshot}={}){
  const signIn=root.querySelector("[data-folk-auth-form]");
  const google=signIn?.querySelector("[data-folk-google]");
  if(google){
    const feedback=signIn.querySelector("[data-folk-auth-error]");
    const show=prompt=>showGoogleButton(google,{loginHint:googleEmail,prompt,
      onCredential:async proof=>{
        feedback.textContent="Logger inn …";
        try{
          await signInWithGoogle({...proof,
            remember:signIn.querySelector('[name="folk-remember"]')?.checked===true});
          rerender();
        }catch(error){
          if(!signIn.isConnected)return;
          feedback.textContent=accountMessage(error?.message||"Kunne ikke logge inn med Google.");
          // Each attempt needs a new one-time code.
          show(false).catch(()=>{});
        }
      }}).then(shown=>{google.hidden=!shown;return shown});
    show(promptGoogle).catch(()=>{google.hidden=true});
  }
  root.querySelector("[data-folk-signout]")?.addEventListener("click",forgetGoogleIdentity);
  signIn?.querySelector("[data-folk-forgot]")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const feedback=signIn.querySelector("[data-folk-auth-error]");
    const email=signIn.querySelector('[name="folk-email"]');
    if(!email.value.trim()||!email.checkValidity()){
      feedback.textContent="Skriv inn e-postadressen over, og trykk så «Glemt passord?».";
      email.focus();
      return;
    }
    button.disabled=true;
    feedback.textContent="Sender …";
    try{feedback.textContent=accountMessage(await requestReset({email:email.value}))}
    catch(error){feedback.textContent=accountMessage(error?.message||"Kunne ikke sende lenken.")}
    finally{button.disabled=false}
  });

  const form=root.querySelector("[data-folk-password-form]");
  form?.addEventListener("submit",async event=>{
    event.preventDefault();
    const field=name=>form.querySelector(`[name="${name}"]`);
    const feedback=form.querySelector("[data-folk-password-status]");
    const button=form.querySelector('[type="submit"]');
    if(button.disabled)return;
    const password=field("folk-new-password").value;
    if(password!==field("folk-new-password-2").value){
      feedback.textContent="De to nye passordene er ikke like.";
      return;
    }
    button.disabled=true;
    feedback.textContent="Lagrer …";
    try{
      await updatePassword({password,currentPassword:field("folk-current-password")?.value||""});
      form.reset();
      feedback.textContent="Passordet er lagret.";
      // The page after an invitation or reset only asks for the password.
      if(!field("folk-current-password"))rerender();
    }catch(error){
      feedback.textContent=accountMessage(error?.message||"Passordet ble ikke lagret.");
      if(snapshot().status!=="signed-in")rerender();
    }finally{button.disabled=false}
  });

  const role=root.querySelector("[data-folk-role]");
  if(role){
    checkAdmin().then(admin=>{
      if(!role.isConnected)return;
      if(admin){role.textContent="Kontoen kan endre fagnavn og beskrivelser.";return}
      role.textContent="Kontoen kan ikke redigere fag. Eieren av siden kan gi tilgang i Supabase med denne bruker-ID-en: ";
      const id=role.ownerDocument.createElement("code");
      id.textContent=snapshot().user?.id||"";
      role.append(id);
    }).catch(()=>{if(role.isConnected)role.textContent="Kunne ikke sjekke rettighetene akkurat nå."});
  }
}
