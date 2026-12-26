import {folkRequestPasswordReset,folkSignInWithGoogle,folkUpdatePassword,getFolkAccountSnapshot} from "../platform/folkside-auth.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";
import {forgetGoogleIdentity,showGoogleIdentityButton} from "../platform/google-identity.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";
import {checkCourseAdmin} from "../platform/folk-course-admin.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";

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
        feedback.textContent="Signing in…";
        try{
          await signInWithGoogle({...proof,
            remember:signIn.querySelector('[name="folk-remember"]')?.checked===true});
          rerender();
        }catch(error){
          if(!signIn.isConnected)return;
          feedback.textContent=String(error?.message||"Google sign-in failed.");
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
      feedback.textContent="Enter your email above, then press Forgot password.";
      email.focus();
      return;
    }
    button.disabled=true;
    feedback.textContent="Sending…";
    try{feedback.textContent=await requestReset({email:email.value})}
    catch(error){feedback.textContent=String(error?.message||"Could not send the link.")}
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
      feedback.textContent="The two new passwords are not the same.";
      return;
    }
    button.disabled=true;
    feedback.textContent="Saving…";
    try{
      await updatePassword({password,currentPassword:field("folk-current-password")?.value||""});
      form.reset();
      feedback.textContent="Password saved.";
      // The page after an invitation or reset only asks for the password.
      if(!field("folk-current-password"))rerender();
    }catch(error){
      feedback.textContent=String(error?.message||"The password was not saved.");
      if(snapshot().status!=="signed-in")rerender();
    }finally{button.disabled=false}
  });

  const role=root.querySelector("[data-folk-role]");
  if(role){
    checkAdmin().then(admin=>{
      if(!role.isConnected)return;
      if(admin){role.textContent="This account can edit course names and descriptions.";return}
      role.textContent="This account cannot edit courses. The site owner gives access in Supabase with this user ID: ";
      const id=role.ownerDocument.createElement("code");
      id.textContent=snapshot().user?.id||"";
      role.append(id);
    }).catch(()=>{if(role.isConnected)role.textContent="Could not check the rights right now."});
  }
}
