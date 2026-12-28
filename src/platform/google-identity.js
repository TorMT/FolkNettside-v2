import {loadGoogleSessionConfig,loadScriptOnce,GOOGLE_GIS_SRC} from "./google-session.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

const hex=bytes=>[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,"0")).join("");

/** Google signs the hash; the account server gets the original and compares. */
export async function createNoncePair(crypto=globalThis.crypto){
  const nonce=hex(crypto.getRandomValues(new Uint8Array(32)));
  const hashed=hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(nonce)));
  return {nonce,hashed};
}

/**
 * Show Google's own button in host. It proves who the user is and gives no
 * Drive access; that stays with google-session.js. With prompt, Google also
 * offers the account in loginHint at once.
 */
export async function showGoogleIdentityButton(host,{onCredential,loginHint="",prompt=false}={}){
  const config=await loadGoogleSessionConfig();
  if(!config)return false;
  await loadScriptOnce(GOOGLE_GIS_SRC,()=>!!globalThis.google?.accounts?.id);
  const {nonce,hashed}=await createNoncePair();
  const identity=globalThis.google?.accounts?.id;
  if(!identity||!host.isConnected)return false;
  identity.initialize({
    client_id:config.clientId,
    nonce:hashed,
    auto_select:prompt,
    ...(loginHint?{login_hint:loginHint}:{}),
    callback:response=>{
      if(response?.credential)onCredential({credential:response.credential,nonce});
    }
  });
  host.replaceChildren();
  identity.renderButton(host,{type:"standard",theme:"outline",size:"large",
    text:"continue_with",locale:"en",
    width:Math.max(200,Math.min(400,Math.floor(host.clientWidth)||280))});
  if(prompt)identity.prompt();
  return true;
}

/** After signing out, Google must not sign the same account straight in again. */
export function forgetGoogleIdentity(){
  try{
    globalThis.google?.accounts?.id?.cancel();
    globalThis.google?.accounts?.id?.disableAutoSelect();
  }catch{}
}
