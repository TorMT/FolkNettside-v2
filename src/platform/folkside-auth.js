/**
 * Optional FolkNet account via Supabase Auth. This does NOT replace Google
 * Drive's existing OAuth token. The public publishable key has no privileges
 * on its own: all personal data remains protected by database/storage RLS.
 *
 * Session tokens are kept in localStorage while "Forbli innlogget" is ticked,
 * which is the default in Settings, and otherwise in sessionStorage for the tab.
 * The site does not store passwords, expose a service-role key, or interpret
 * a Google access token as a Supabase Auth identity.
 */
const CONFIG_URL="./data/folkside-auth.json";
const SESSION_KEY="folk:v2:supabase:session";
const authTimeout=()=>globalThis.AbortSignal?.timeout?.(10000);
const listeners=new Set();
const copyUser=user=>user?{id:String(user.id||""),email:String(user.email||"")}:null;
const CALLBACK_TYPES=new Set(["invite","recovery","signup","magiclink","email_change"]);
const SETUP_TYPES=new Set(["invite","recovery"]);
const MIN_NEW_PASSWORD=10;
let state={status:"loading",configured:null,user:null,error:"",passwordSetup:null};
let persistent=false,pendingCallback=null;
let auth=null,initPromise=null,refreshPromise=null,refreshRevision=-1,revision=0;

function publish(){
 const snapshot=getFolkAccountSnapshot();
 for(const fn of listeners)try{fn(snapshot)}catch{}
 if(typeof window!=="undefined")window.dispatchEvent(
   new CustomEvent("folk:account",{detail:snapshot}));
}
function patch(next){state={...state,...next};publish()}
function tabStore(){
 try{return globalThis.sessionStorage||null}catch{return null}
}
function deviceStore(){
 try{return globalThis.localStorage||null}catch{return null}
}
function parseStored(raw){
 try{
   const x=raw?JSON.parse(raw):null;
   return validSession(x)?x:null;
 }catch{return null}
}
function readStore(target){
 try{return parseStored(target?.getItem(SESSION_KEY))}catch{return null}
}
function fromStorage(){
 const tab=readStore(tabStore());
 if(tab){persistent=false;return tab}
 const device=readStore(deviceStore());
 persistent=!!device;
 return device;
}
function saveSession(session){
 const [use,other]=persistent?[deviceStore(),tabStore()]:[tabStore(),deviceStore()];
 // Each store may be disabled on its own; memory is the fallback.
 try{other?.removeItem(SESSION_KEY)}catch{}
 try{
   if(session)use?.setItem(SESSION_KEY,JSON.stringify(session));
   else use?.removeItem(SESSION_KEY);
 }catch{}
}
function validSession(session){
 return session&&typeof session.access_token==="string"&&
   session.access_token.length>=20&&
   typeof session.refresh_token==="string"&&session.refresh_token.length>=10&&
   Number.isFinite(session.expires_at)&&session.expires_at>0;
}
function normalizeConfig(value){
 if(!value||typeof value!=="object")return null;
 try{
   const url=new URL(String(value.url||""));
   if(url.origin!=="https://aeuouzkiyddfjtjfdosp.supabase.co"||
     url.pathname!=="/"||url.search||url.hash)return null;
   const key=String(value.publishableKey||"");
   if(!/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(key))return null;
   return {url:url.origin,publishableKey:key};
 }catch{return null}
}
export function validateFolkAuthConfig(value){return normalizeConfig(value)}
const emailValid=email=>typeof email==="string"&&
 /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())&&email.length<=254;
function normalizeAuthSession(response,prior=null){
 if(!response||typeof response!=="object"||
   typeof response.access_token!=="string"||
   typeof response.refresh_token!=="string"||
   !Number.isFinite(response.expires_in)||response.expires_in<=0||
   !response.user?.id)
   throw Error("Supabase returned no usable session; verify your email before signing in.");
 return {
   access_token:response.access_token,
   refresh_token:response.refresh_token,
   expires_at:Math.floor(Date.now()/1000)+response.expires_in,
   user:copyUser(response.user),
   // An unfinished invitation or reset survives a refresh of the same account.
   ...(prior?.setup&&prior.user?.id===String(response.user.id)?{setup:prior.setup}:{})
 };
}
function clearLocal(){
 auth&& (auth.session=null);
 saveSession(null);
 patch({status:auth?"signed-out":"unavailable",user:null,error:"",passwordSetup:null});
}
function requestPath(path,{method="GET",body,token,signal}={}){
 if(!auth)throw Error("FolkNet account is not configured.");
 return {url:auth.config.url+"/auth/v1/"+path,
   options:{
     method,cache:"no-store",redirect:"error",signal:signal||authTimeout(),
     headers:{"apikey":auth.config.publishableKey,
       "Accept":"application/json",
       ...(body?{"Content-Type":"application/json"}:{}),
       ...(token?{"Authorization":"Bearer "+token}:{})},
     ...(body?{body:JSON.stringify(body)}:{})
   }};
}
async function request(path,args={}){
 const {url,options}=requestPath(path,args);
 let response;
 // Called bare: browsers reject fetch when it is invoked as an object method.
 const {fetchImpl}=auth;
 try{response=await fetchImpl(url,options)}
 catch(error){
   const failure=error?.name==="TimeoutError"||error?.name==="AbortError"?
     Error("FolkNet connection timed out. Please try again."):
     Error("Could not reach FolkNet. Check the connection and try again.");
   failure.transient=true;
   throw failure;
 }
 const result=await response.json().catch(()=>null);
 if(!response.ok){
   const error=new Error(
     response.status===429?"Too many requests. Try again later.":
     String(result?.msg||result?.error_description||result?.message||
       result?.error||"Supabase authentication failed").slice(0,240));
   error.status=response.status;
   error.code=String(result?.error_code||"");
   error.transient=response.status===429||response.status>=500;
   throw error;
 }
 return result;
}
function setSession(session){
 if(!validSession(session))throw Error("Invalid Supabase session");
 auth.session=session;saveSession(session);
 patch({status:"signed-in",user:copyUser(session.user),error:"",
   passwordSetup:SETUP_TYPES.has(session.setup)?session.setup:null});
}
function rememberError(e){patch({error:String(e?.message||e).slice(0,240)})}
export function getFolkAccountSnapshot(){
 return {...state,user:copyUser(state.user),hasSession:state.status==="signed-in"};
}
export function subscribeFolkAccount(listener){
 if(typeof listener!=="function")return()=>{};
 listeners.add(listener);return()=>listeners.delete(listener);
}
/**
 * Read the tokens or the error that Supabase puts in the address after an
 * invitation, password-reset or confirmation link. Ordinary routes give null.
 */
export function parseFolkAuthCallback(hash="",search=""){
 const fragment=new URLSearchParams(String(hash).replace(/^#\/?/,""));
 if(fragment.has("access_token")||fragment.has("refresh_token")){
   const type=fragment.get("type")||"";
   const access_token=fragment.get("access_token")||"";
   const refresh_token=fragment.get("refresh_token")||"";
   const expires=Number(fragment.get("expires_in"));
   if(!CALLBACK_TYPES.has(type)||access_token.length<20||refresh_token.length<10)
     return {kind:"error",message:"This sign-in link is incomplete. Ask for a new one."};
   return {kind:"session",type,access_token,refresh_token,
     expires_in:Number.isFinite(expires)&&expires>0?Math.min(expires,86400):3600};
 }
 for(const params of [fragment,new URLSearchParams(String(search))]){
   if(!params.has("error")||!(params.has("error_code")||params.has("error_description")))continue;
   return {kind:"error",message:params.get("error_code")==="otp_expired"?
     "This link has expired or has already been used. Ask for a new one below.":
     "The sign-in link was rejected. Ask for a new one below."};
 }
 return null;
}
/** Must run before routing and analytics, so tokens never stay in the address. */
export function consumeFolkAuthCallback({location=globalThis.location,history=globalThis.history}={}){
 const found=parseFolkAuthCallback(location?.hash,location?.search);
 if(!found)return false;
 pendingCallback=found;
 const query=new URLSearchParams(location.search||"");
 for(const key of ["error","error_code","error_description"])query.delete(key);
 const rest=query.toString();
 history.replaceState(null,"",location.pathname+(rest?"?"+rest:"")+"#/settings/connections");
 return true;
}
async function acceptCallback(callback,myRevision){
 // The address is untrusted: only an identity confirmed by the server counts.
 const user=await request("user",{token:callback.access_token});
 if(myRevision!==revision)return;
 persistent=false;
 setSession({...normalizeAuthSession({...callback,user}),
   ...(SETUP_TYPES.has(callback.type)?{setup:callback.type}:{})});
}
let watchingDevice=false;
/** Tabs that share a "keep me signed in" session follow each other. */
function watchDeviceSession(){
 if(watchingDevice||typeof window==="undefined"||!window.addEventListener)return;
 watchingDevice=true;
 window.addEventListener("storage",event=>{
   if(event.key!==SESSION_KEY||!persistent||!auth?.session)return;
   const next=parseStored(event.newValue);
   if(!next||next.user?.id!==auth.session.user?.id){
     revision++;refreshPromise=null;refreshRevision=-1;
     auth.session=null;
     patch({status:"signed-out",user:null,error:"",passwordSetup:null});
   }else auth.session=next;
 });
}
export async function initializeFolkAccount({configLoader=null,fetchImpl=fetch}={}){
 if(initPromise)return initPromise;
 const startedAtRevision=revision;
 const pending=(async()=>{
   try{
     const raw=configLoader?await configLoader():
       await fetchImpl(CONFIG_URL,{cache:"no-store",redirect:"error",signal:authTimeout(),headers:{Accept:"application/json"}})
         .then(r=>r.ok?r.json():null);
     // Sign-out or a newer account operation during the fetch must prevent
     // restoring a cached identity even if the response eventually arrives.
     if(startedAtRevision!==revision)return getFolkAccountSnapshot();
     const config=normalizeConfig(raw);
     if(!config)throw Error("FolkNet account configuration unavailable.");
     auth={config,fetchImpl,session:fromStorage()};
     watchDeviceSession();
     const callback=pendingCallback;pendingCallback=null;
     if(callback?.kind==="session"){
       patch({configured:true,status:"connecting",error:"",user:null});
       try{await acceptCallback(callback,startedAtRevision);return getFolkAccountSnapshot()}
       catch(e){
         if(startedAtRevision!==revision)return getFolkAccountSnapshot();
         if(!auth.session){
           patch({status:"signed-out",error:e.transient?
             "Could not check the link. Open it again from the email.":
             "This link has expired or has already been used. Ask for a new one below."});
           return getFolkAccountSnapshot();
         }
       }
     }
     patch({configured:true,status:auth.session?"connecting":"signed-out",
       error:"",user:null});
     if(auth.session){
       // Rejected sessions are cleared and network failures are reported there.
       try{await getFolkAccessToken({forceRefresh:true})}catch{}
     }
     if(callback?.kind==="error"&&startedAtRevision===revision)
       patch({error:callback.message});
     return getFolkAccountSnapshot();
   }catch(e){
     if(startedAtRevision!==revision)return getFolkAccountSnapshot();
     auth=null;patch({status:"unavailable",configured:false,error:String(e.message||e)});
     return getFolkAccountSnapshot();
   }
 })();
 initPromise=pending;
 try{return await pending}
 finally{
   // Only a failed initialization is retryable. Successful client setup is
   // intentionally retained; duplicate callers share the same pending work.
   if(initPromise===pending&&!auth)initPromise=null;
 }
}
export async function folkSignIn({email,password,remember=false}={}){
 if(!auth)await initializeFolkAccount();
 if(!auth)throw Error("FolkNet account is unavailable");
 if(!emailValid(email)||typeof password!=="string"||password.length<6)
   throw Error("Enter a valid email and password.");
 return startSession("password",{email:email.trim(),password},remember);
}
/**
 * Sign in with an ID token from Google's button. The server checks Google's
 * signature, the client ID and the nonce, and uses the account that already
 * has the verified email, with the rights that account has.
 */
export async function folkSignInWithGoogle({credential,nonce,remember=false}={}){
 if(!auth)await initializeFolkAccount();
 if(!auth)throw Error("FolkNet account is unavailable");
 if(typeof credential!=="string"||credential.split(".").length!==3||!nonce)
   throw Error("Google returned no usable sign-in. Try again.");
 return startSession("id_token",{provider:"google",id_token:credential,nonce},remember);
}
async function startSession(grant,body,remember){
 // Reject all previous in-flight refreshes and remove prior credentials
 // before a deliberate account switch. Failed logins must not leave a
 // different user's bearer token available to private cloud callers.
 const myRevision=++revision;
 refreshPromise=null;refreshRevision=-1;
 if(auth.session)clearLocal();
 patch({status:"connecting",error:""});
 try{
   const result=await request("token?grant_type="+grant,{method:"POST",body});
   if(myRevision!==revision)throw Error("Sign-in cancelled");
   persistent=remember===true;
   setSession(normalizeAuthSession(result));
   return getFolkAccountSnapshot();
 }catch(error){
   if(myRevision===revision)patch({status:"signed-out",error:error.message,user:null});
   throw error;
 }
}
export async function folkSignUp({email,password}={}){
 if(!auth)await initializeFolkAccount();
 if(!auth)throw Error("FolkNet account is unavailable");
 if(!emailValid(email)||typeof password!=="string"||password.length<10)
   throw Error("Use a valid email and a password of at least 10 characters.");
 try{
   const result=await request("signup",{method:"POST",body:{
     email:email.trim(),password}});
   // Supabase usually requires email verification before sign in.
   if(result?.access_token&&result?.refresh_token&&result?.user?.id)
     setSession(normalizeAuthSession(result));
   else patch({status:"signed-out",user:null,error:"Check your email for the confirmation link, then sign in."});
   return getFolkAccountSnapshot();
 }catch(error){rememberError(error);throw error}
}
/** Always gives the same answer, so it cannot reveal which addresses have accounts. */
export async function folkRequestPasswordReset({email,redirectTo}={}){
 if(!auth)await initializeFolkAccount();
 if(!auth)throw Error("FolkNet account is unavailable");
 if(!emailValid(email))throw Error("Enter your email first.");
 const target=redirectTo||(globalThis.location?
   location.origin+location.pathname:"");
 await request("recover"+(target?"?redirect_to="+encodeURIComponent(target):""),
   {method:"POST",body:{email:email.trim()}});
 return "If there is an account for this address, a link to choose a new password is on its way.";
}
/**
 * Set a new password. After an invitation or reset link the link itself is the
 * proof; otherwise the current password is checked by the server first.
 */
export async function folkUpdatePassword({password,currentPassword=""}={}){
 const session=auth?.session;
 if(!session)throw Error("Sign in to your FolkNet account first.");
 if(typeof password!=="string"||password.length<MIN_NEW_PASSWORD)
   throw Error("Use at least "+MIN_NEW_PASSWORD+" characters in the new password.");
 const myRevision=revision;
 const unchanged=()=>{if(myRevision!==revision)throw Error("Account changed. The password was not updated here.")};
 if(!SETUP_TYPES.has(session.setup)){
   if(!currentPassword)throw Error("Enter your current password.");
   let verified;
   try{
     verified=await request("token?grant_type=password",{method:"POST",
       body:{email:session.user.email,password:currentPassword}});
   }catch(error){
     if(error.status===400)throw Error("The current password is wrong.");
     throw error;
   }
   unchanged();
   if(verified?.user?.id!==session.user.id)throw Error("Account identity verification failed.");
   setSession(normalizeAuthSession(verified));
 }
 const token=await getFolkAccessToken();
 unchanged();
 await request("user",{method:"PUT",token,body:{password}});
 unchanged();
 const {setup,...finished}=auth.session;
 setSession(finished);
 // A changed password should also end sessions on other devices.
 try{await request("logout?scope=others",{method:"POST",token})}catch{}
 return getFolkAccountSnapshot();
}
/** Refresh tokens are single-use, so tabs sharing one must take turns. */
function withDeviceLock(work){
 const locks=globalThis.navigator?.locks;
 return persistent&&locks?.request?locks.request(SESSION_KEY,work):work();
}
export async function getFolkAccessToken({forceRefresh=false}={}){
 if(!auth?.session)throw Error("Sign in to your FolkNet account first.");
 let session=auth.session;
 if(!forceRefresh&&Date.now()/1000<session.expires_at-90)
   return session.access_token;
 const myRevision=revision;
 if(refreshPromise&&refreshRevision===myRevision)return refreshPromise;
 const pending=(async()=>{
   const refresh=async()=>{
     if(persistent){
       // Another tab may have renewed the shared session while this one waited.
       const latest=readStore(deviceStore());
       if(latest?.user?.id===session.user?.id&&latest.refresh_token!==session.refresh_token){
         session=latest;
         if(Date.now()/1000<latest.expires_at-90){
           if(myRevision!==revision)throw Error("Session changed during refresh");
           setSession(latest);
           return latest.access_token;
         }
       }
     }
     const result=await request("token?grant_type=refresh_token",{
       method:"POST",body:{refresh_token:session.refresh_token}});
     if(myRevision!==revision)throw Error("Session changed during refresh");
     const updated=normalizeAuthSession(result,session);
     setSession(updated);
     return updated.access_token;
   };
   try{return await withDeviceLock(refresh)}
   catch(error){
     if(myRevision!==revision)throw error;
     if(error.transient){
       // Offline or a server fault says nothing about the session. Keep it, but
       // use the old token only while it is still valid; the server decides.
       if(Date.now()/1000<session.expires_at-5){
         if(state.status!=="signed-in")setSession(session);
         return session.access_token;
       }
       if(state.status!=="signed-in")patch({status:"signed-out",user:null,
         error:"Could not reach FolkNet. Your sign-in is kept; reload the page to try again."});
       throw error;
     }
     // Never keep a rejected or revoked bearer session.
     clearLocal();rememberError(error);
     throw error;
   }
 })();
 refreshPromise=pending;refreshRevision=myRevision;
 try{return await pending}
 finally{
   if(refreshPromise===pending){refreshPromise=null;refreshRevision=-1}
 }
}
export async function getFolkAccountUser(){
 const token=await getFolkAccessToken();
 const result=await request("user",{token});
 if(!result?.id||result.id!==auth.session?.user?.id)
   throw Error("Account identity verification failed.");
 return copyUser(result);
}
/** Read verified provider identities from the authenticated Supabase user.
 *  This is not a Google Drive token, login or an account-linking action.
 */
export async function getFolkLinkedProviders(){
 const token=await getFolkAccessToken();
 const result=await request("user",{token});
 if(!result?.id||result.id!==auth?.session?.user?.id)
   throw Error("Account identity verification failed.");
 if(!Array.isArray(result.identities))
   return {available:false,providers:[],googleLinked:false};
 const providers=[...new Set(result.identities
   .filter(x=>x&&typeof x==="object"&&
     ["email","google"].includes(x.provider))
   .map(x=>x.provider))].sort();
 return {available:true,providers,googleLinked:providers.includes("google")};
}

export async function folkSignOut(){
 revision++;refreshPromise=null;refreshRevision=-1;
 const token=auth?.session?.access_token;
 // Clear locally first regardless of network availability.
 clearLocal();
 if(!token)return;
 try{await request("logout",{method:"POST",token})}catch{}
}
export function resetFolkAccountForTests(){
 revision++;auth=null;initPromise=null;refreshPromise=null;refreshRevision=-1;
 saveSession(null);
 persistent=false;pendingCallback=null;
 state={status:"loading",configured:null,user:null,error:"",passwordSetup:null};
 listeners.clear();
}
