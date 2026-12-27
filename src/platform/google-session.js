export const GOOGLE_GIS_SRC="https://accounts.google.com/gsi/client";
const USERINFO_URL="https://openidconnect.googleapis.com/v1/userinfo";
const STATIC_CONFIG="./data/google-auth.json";
const DRIVE_SCOPE="https://www.googleapis.com/auth/drive.file";
const IDENTITY_SCOPES=["openid","email","profile"];

/* Who is signed in is kept on the device until sign-out. The Drive token lasts
   about an hour and stays in the tab, so a reload does not need a new one. */
const PROFILE_KEY="folk:v2:google:profile";
const TOKEN_KEY="folk:v2:google:token";

const listeners=new Set();
let tokenClient=null;
let configPromise=null;
let accessPromise=null;
let identityRefreshPromise=null;
let sessionRevision=0;
let rejectPendingToken=null;
let failPendingToken=null;
let tokenNeedsCheck=false;
let state={
  status:"signed-out",
  configured:null,
  config:null,
  profile:null,
  accessToken:"",
  accessTokenExpiresAt:0,
  error:""
};

function cloneState(){
  return {
    status:state.status,
    configured:state.configured,
    profile:state.profile?{...state.profile}:null,
    error:state.error,
    hasFreshToken:hasFreshToken()
  };
}

function emit(){
  const snapshot=cloneState();
  for(const listener of listeners){
    try{listener(snapshot)}catch{}
  }
  globalThis.dispatchEvent?.(new CustomEvent("folk-google-session",{detail:snapshot}));
}

function setState(patch){
  state={...state,...patch};
  emit();
}

function storage(name){
  try{return globalThis[name]||null}catch{return null}
}

function readJSON(target,key){
  try{return JSON.parse(target?.getItem(key)||"null")}catch{return null}
}

function writeJSON(target,key,value){
  try{
    if(value)target?.setItem(key,JSON.stringify(value));
    else target?.removeItem(key);
  }catch{ /* Storage may be off; the session then lasts until reload. */ }
}

function cleanProfile(value){
  if(typeof value?.sub!=="string"||!value.sub.trim()||value.sub.length>255)return null;
  return {sub:value.sub,name:String(value.name||""),email:String(value.email||""),picture:String(value.picture||"")};
}

function rememberSession(){
  writeJSON(storage("localStorage"),PROFILE_KEY,state.profile);
  writeJSON(storage("sessionStorage"),TOKEN_KEY,state.profile&&hasFreshToken()?
    {sub:state.profile.sub,accessToken:state.accessToken,expiresAt:state.accessTokenExpiresAt}:null);
}

function restoreSession(){
  if(state.profile)return;
  const profile=cleanProfile(readJSON(storage("localStorage"),PROFILE_KEY));
  if(!profile)return;
  const token=readJSON(storage("sessionStorage"),TOKEN_KEY);
  const usable=token?.sub===profile.sub&&typeof token.accessToken==="string"&&Number.isFinite(token.expiresAt);
  tokenNeedsCheck=usable;
  setState({status:"signed-in",profile,error:"",
    accessToken:usable?token.accessToken:"",accessTokenExpiresAt:usable?token.expiresAt:0});
}

/** Signing out, or changing account, in one tab applies to the others. */
function followOtherTabs(event){
  if(event.key!==PROFILE_KEY&&event.key!==null)return;
  const profile=cleanProfile(readJSON(storage("localStorage"),PROFILE_KEY));
  if((profile?.sub||"")===(state.profile?.sub||""))return;
  sessionRevision++;
  rejectPendingToken?.();
  accessPromise=null;
  identityRefreshPromise=null;
  tokenNeedsCheck=false;
  writeJSON(storage("sessionStorage"),TOKEN_KEY,null);
  setState({status:profile?"signed-in":"signed-out",profile,error:"",accessToken:"",accessTokenExpiresAt:0});
}

/** The window or the network failed; that says nothing about the account. */
function temporary(message){
  const error=new Error(message);
  error.temporary=true;
  return error;
}

function hasFreshToken(){
  return !!state.accessToken&&Date.now()<(state.accessTokenExpiresAt-60000);
}

function normalizedConfig(value){
  if(!value||typeof value!=="object")return null;
  const clientId=String(value.clientId||"").trim();
  if(!clientId)return null;
  // Only request the scopes V2 actually needs. A legacy backend or a
  // accidentally broadened config must never expand browser permissions.
  const scopes=new Set([...IDENTITY_SCOPES,DRIVE_SCOPE]);
  return {
    ...value,
    clientId,
    scope:[...scopes].join(" ")
  };
}

export async function loadScriptOnce(src,ready){
  if(ready?.())return;
  const existing=document.querySelector(`script[data-folk-google-gis="${src}"]`);
  if(existing){
    await new Promise((resolve,reject)=>{
      if(ready?.())return resolve();
      existing.addEventListener("load",resolve,{once:true});
      existing.addEventListener("error",()=>reject(new Error("Google Identity Services could not be loaded.")),{once:true});
    });
    return;
  }
  await new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src=src;
    script.async=true;
    script.dataset.folkGoogleGis=src;
    script.onload=resolve;
    script.onerror=()=>reject(new Error("Google Identity Services could not be loaded."));
    document.head.append(script);
  });
}

export async function loadGoogleSessionConfig({force=false}={}){
  if(state.config&&!force)return state.config;
  if(configPromise&&!force)return configPromise;
  configPromise=(async()=>{
    setState({status:state.profile?"signed-in":"loading",error:""});
    try{
      let raw=globalThis.__FOLK_GOOGLE_AUTH_CONFIG__||null;
      if(!raw){
        // A public browser OAuth client ID must belong to this V2 deployment.
        // Never auto-discover V1 /includes/ endpoints on NTNU staging: that
        // would silently couple accounts, scopes and origins across versions.
        for(const path of [STATIC_CONFIG]){
          try{
            const response=await fetch(path,{cache:"no-store",headers:{"Accept":"application/json"}});
            if(!response.ok)continue;
            const payload=await response.json();
            raw=payload?.googleDriveAuth||payload?.google||payload;
            if(raw?.clientId)break;
          }catch{ /* Optional configuration not present on this origin. */ }
        }
      }
      const config=normalizedConfig(raw);
      if(!config)throw new Error("Google sign-in is not configured on this deployment.");
      state.config=config;
      state.configured=true;
      setState({status:state.profile?"signed-in":"signed-out",configured:true,error:""});
      return config;
    }catch(error){
      state.config=null;
      state.configured=false;
      setState({status:state.profile?"signed-in":"unavailable",configured:false,error:String(error?.message||error)});
      return null;
    }finally{
      configPromise=null;
    }
  })();
  return configPromise;
}

async function ensureGoogleIdentity(){
  const config=state.config||await loadGoogleSessionConfig({force:state.configured===false});
  if(!config)throw new Error(state.error||"Google sign-in is unavailable.");
  await loadScriptOnce(GOOGLE_GIS_SRC,()=>!!globalThis.google?.accounts?.oauth2);
  if(!globalThis.google?.accounts?.oauth2)throw new Error("Google Identity Services is unavailable.");
  if(!tokenClient){
    tokenClient=globalThis.google.accounts.oauth2.initTokenClient({
      client_id:config.clientId,
      scope:config.scope,
      callback:()=>{},
      // Without this, a closed or blocked window left the page waiting 90 seconds.
      error_callback:error=>failPendingToken?.(temporary(
        error?.type==="popup_closed"?"The Google window was closed before sign-in finished.":
        error?.type==="popup_failed_to_open"?"The browser blocked the Google window. Allow pop-ups for this site and try again.":
        "Google sign-in failed. Try again."))
    });
  }
  return config;
}

async function requestToken(prompt,loginHint=""){
  const revision=sessionRevision;
  if(accessPromise)return accessPromise;
  const pending=(async()=>{
    await ensureGoogleIdentity();
    if(revision!==sessionRevision)throw new Error("Google authentication was cancelled.");
    return new Promise((resolve,reject)=>{
      let settled=false;
      const finish=(error,token)=>{
        if(settled)return;
        settled=true;
        clearTimeout(timeout);
        if(rejectPendingToken===cancel)rejectPendingToken=null;
        if(failPendingToken===finish)failPendingToken=null;
        if(error)reject(error);
        else resolve(token);
      };
      const cancel=()=>finish(new Error("Google authentication was cancelled."));
      rejectPendingToken=cancel;
      failPendingToken=finish;
      const timeout=setTimeout(()=>finish(temporary("Google authentication timed out. Try signing in again.")),90000);
      tokenClient.callback=response=>{
        if(revision!==sessionRevision){
          finish(new Error("Google account changed during authentication."));
          return;
        }
        if(response?.error){
          finish(new Error(response.error_description||response.error));
          return;
        }
        if(!response?.access_token){
          finish(new Error("Google returned no access token."));
          return;
        }
        // Stage issued credentials until Google userinfo verifies the subject.
        // No other caller may use an unverified token for Drive operations.
        finish(null,{
          accessToken:response.access_token,
          expiresAt:Date.now()+Math.max(1,Number(response.expires_in)||3600)*1000
        });
      };
      try{tokenClient.requestAccessToken({prompt,...(loginHint?{login_hint:loginHint}:{})})}
      catch(error){finish(error)}
    });
  })();
  accessPromise=pending;
  try{return await pending}
  finally{if(accessPromise===pending)accessPromise=null}
}

async function loadProfile(token){
  let response;
  try{
    response=await fetch(USERINFO_URL,{
      headers:{Authorization:`Bearer ${token}`},cache:"no-store",
      redirect:"error",signal:globalThis.AbortSignal?.timeout?.(10000)
    });
  }catch{throw temporary("Could not reach Google. Check the connection and try again.")}
  if(!response.ok){
    const message="Google identity verification failed (HTTP "+response.status+").";
    throw response.status===429||response.status>=500?temporary(message):new Error(message);
  }
  const profile=cleanProfile(await response.json());
  if(!profile)throw Error("Google did not return a verified account ID. Sign in again.");
  return profile;
}

export async function connectGoogleSession(){
  const revision=sessionRevision;
  setState({status:"connecting",error:""});
  try{
    await loadGoogleSessionConfig({force:state.configured===false});
    const issued=await requestToken("select_account");
    const profile=await loadProfile(issued.accessToken);
    if(revision!==sessionRevision)throw new Error("Google sign-in was cancelled.");
    setState({status:"signed-in",profile,error:"",configured:true,
      accessToken:issued.accessToken,accessTokenExpiresAt:issued.expiresAt});
    tokenNeedsCheck=false;
    rememberSession();
    return cloneState();
  }catch(error){
    if(revision===sessionRevision)
      setState({status:"signed-out",profile:null,accessToken:"",accessTokenExpiresAt:0,error:String(error?.message||error)});
    throw error;
  }
}

export async function getGoogleAccessToken({interactive=false}={}){
  if(hasFreshToken()&&!tokenNeedsCheck)return state.accessToken;
  if(state.status!=="signed-in"){
    if(interactive){
      await connectGoogleSession();
      return state.accessToken;
    }
    const error=new Error("Sign in from Account & connections before using Google Drive.");
    error.code="AUTH_REQUIRED";
    throw error;
  }
  if(identityRefreshPromise)return identityRefreshPromise;
  const revision=sessionRevision;
  const originalSub=state.profile?.sub;
  const pending=(async()=>{
    try{
      if(hasFreshToken()&&tokenNeedsCheck){
        // Kept from before a reload: Google must confirm it still belongs here.
        const kept=state.accessToken;
        const owner=await loadProfile(kept).catch(error=>{if(error.temporary)throw error;return null});
        if(revision!==sessionRevision)throw Error("Google session changed during refresh.");
        tokenNeedsCheck=false;
        if(owner?.sub===originalSub)return kept;
        setState({accessToken:"",accessTokenExpiresAt:0});
      }
      const issued=await requestToken("",state.profile?.email);
      const verified=await loadProfile(issued.accessToken);
      if(revision!==sessionRevision)throw Error("Google session changed during refresh.");
      if(!originalSub||verified.sub!==originalSub)
        throw Error("Google account changed. Sign in again before using Drive.");
      setState({status:"signed-in",profile:verified,error:"",
        accessToken:issued.accessToken,accessTokenExpiresAt:issued.expiresAt});
      tokenNeedsCheck=false;
      rememberSession();
      return issued.accessToken;
    }catch(error){
      if(revision===sessionRevision&&!error.temporary){
        // Do not keep an unverified or possibly switched Drive account alive.
        disconnectGoogleSession();
        setState({error:String(error?.message||error)});
      }
      throw error;
    }
  })();
  identityRefreshPromise=pending;
  try{return await pending}
  finally{if(identityRefreshPromise===pending)identityRefreshPromise=null}
}

export function disconnectGoogleSession(){
  sessionRevision++;
  rejectPendingToken?.();
  accessPromise=null;
  identityRefreshPromise=null;
  const token=state.accessToken;
  try{
    if(token&&globalThis.google?.accounts?.oauth2?.revoke)globalThis.google.accounts.oauth2.revoke(token,()=>{});
  }catch{}
  state.accessToken="";
  state.accessTokenExpiresAt=0;
  state.profile=null;
  tokenNeedsCheck=false;
  rememberSession();
  setState({status:"signed-out",error:""});
}

export function getGoogleSessionSnapshot(){
  return cloneState();
}

export function isGoogleSignedIn(){
  return state.status==="signed-in";
}

export function subscribeGoogleSession(listener){
  if(typeof listener!=="function")return()=>{};
  listeners.add(listener);
  return()=>listeners.delete(listener);
}

export function initGoogleSession(){
  if(typeof window!=="undefined"){
    window.FolkGoogleSession={
      snapshot:getGoogleSessionSnapshot,
      isSignedIn:isGoogleSignedIn,
      getAccessToken:getGoogleAccessToken,
      connect:connectGoogleSession,
      disconnect:disconnectGoogleSession,
      subscribe:subscribeGoogleSession,
      loadConfig:loadGoogleSessionConfig
    };
    restoreSession();
    window.addEventListener?.("storage",followOtherTabs);
    queueMicrotask(()=>loadGoogleSessionConfig().catch(()=>{}));
  }
  return getGoogleSessionSnapshot();
}
