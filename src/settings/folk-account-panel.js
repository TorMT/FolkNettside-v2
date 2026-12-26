import {folkRequestPasswordReset,folkUpdatePassword,getFolkAccountSnapshot} from "../platform/folkside-auth.js?v=5bf68d5cae274d23b481bd585e0f648d713d21a7";
import {checkCourseAdmin} from "../platform/folk-course-admin.js?v=5bf68d5cae274d23b481bd585e0f648d713d21a7";

/** Password reset, password change and rights for the FolkNet account in Settings. */
export function bindFolkAccountPanel(root,{rerender=()=>{},
  requestReset=folkRequestPasswordReset,updatePassword=folkUpdatePassword,
  checkAdmin=checkCourseAdmin,snapshot=getFolkAccountSnapshot}={}){
  const signIn=root.querySelector("[data-folk-auth-form]");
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
