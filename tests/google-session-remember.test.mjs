import test from "node:test";
import assert from "node:assert/strict";
const base=new URL("../src/platform/google-session.js",import.meta.url).href;
const PROFILE="folk:v2:google:profile",TOKEN="folk:v2:google:token";
const owner={sub:"owner-sub",name:"Tor",email:"tor@example.invalid",picture:""};
const storage=()=>{const map=new Map();return{map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
const until=async check=>{for(let i=0;i<40&&!check();i++)await new Promise(r=>setTimeout(r,0));assert.ok(check())};
async function run(tag,work){
  const g={client:null,requests:[],profile:owner,status:200,offline:false,listeners:{}};
  const local=storage(),tab=storage();
  const values={
    window:{addEventListener:(name,fn)=>{g.listeners[name]=fn}},localStorage:local,sessionStorage:tab,
    __FOLK_GOOGLE_AUTH_CONFIG__:{clientId:"1234-client.apps.googleusercontent.com"},
    google:{accounts:{oauth2:{revoke(){},initTokenClient:options=>g.client={...options,requestAccessToken(o){g.requests.push(o)}}}}},
    fetch:async()=>{if(g.offline)throw TypeError("Failed to fetch");return {ok:g.status===200,status:g.status,json:async()=>g.profile}}
  };
  const saved=Object.keys(values).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);
  for(const [k,value] of Object.entries(values))Object.defineProperty(globalThis,k,{value,configurable:true,writable:true});
  let page=0;
  const load=async()=>{const m=await import(base+"?remember="+tag+page++);m.initGoogleSession();await new Promise(r=>setTimeout(r,0));return m};
  try{await work({g,local,tab,load})}
  finally{for(const [k,d] of saved)d?Object.defineProperty(globalThis,k,d):delete globalThis[k]}
}
async function signIn(session,g,expires_in=3600){
  const pending=session.connectGoogleSession();
  await until(()=>g.requests.length===1);
  g.client.callback({access_token:"first-token",expires_in});
  await pending;
}

test("a reload keeps the Google sign-in and reuses a confirmed token",()=>run("reload",async({g,local,load})=>{
  await signIn(await load(),g);
  assert.doesNotMatch(local.map.get(PROFILE),/first-token/,"the token never goes to device storage");
  const again=await load();
  assert.equal(again.getGoogleSessionSnapshot().profile.sub,"owner-sub");
  assert.equal(await again.getGoogleAccessToken(),"first-token");
  assert.equal(g.requests.length,1,"no new Google window");
  g.status=401;
  const revoked=await load();
  const pending=revoked.getGoogleAccessToken();
  await until(()=>g.requests.length===2);
  g.status=200;
  g.client.callback({access_token:"second-token",expires_in:3600});
  assert.equal(await pending,"second-token");
}));
test("a new tab knows the account and renews for the same email",()=>run("newtab",async({g,tab,load})=>{
  await signIn(await load(),g);
  tab.map.clear();
  const session=await load();
  assert.equal(session.isGoogleSignedIn(),true);
  const pending=session.getGoogleAccessToken();
  await until(()=>g.requests.length===2);
  assert.deepEqual(g.requests[1],{prompt:"",login_hint:"tor@example.invalid"});
  g.client.callback({access_token:"new-token",expires_in:3600});
  assert.equal(await pending,"new-token");
}));
test("a blocked window or lost network keeps the sign-in; another account ends it",()=>run("keep",async({g,local,tab,load})=>{
  await signIn(await load(),g);
  g.offline=true;
  const offline=await load();
  await assert.rejects(offline.getGoogleAccessToken(),/Could not reach Google/);
  assert.equal(offline.isGoogleSignedIn(),true);
  g.offline=false;tab.map.clear();
  const session=await load();
  let pending=session.getGoogleAccessToken();
  await until(()=>g.requests.length===2);
  g.client.error_callback({type:"popup_failed_to_open"});
  await assert.rejects(pending,/blocked/);
  assert.equal(session.isGoogleSignedIn(),true);
  assert.ok(local.map.has(PROFILE));
  g.profile={sub:"someone-else"};
  pending=session.getGoogleAccessToken();
  await until(()=>g.requests.length===3);
  g.client.callback({access_token:"wrong",expires_in:3600});
  await assert.rejects(pending,/account changed/);
  assert.equal(session.isGoogleSignedIn(),false);
  assert.equal(local.map.size+tab.map.size,0);
}));
test("signing out forgets the account here and in other tabs",()=>run("out",async({g,local,tab,load})=>{
  const first=await load();
  await signIn(first,g);
  const followFirst=g.listeners.storage;
  const second=await load();
  second.disconnectGoogleSession();
  assert.equal(local.map.size+tab.map.size,0);
  followFirst({key:PROFILE});
  assert.equal(first.isGoogleSignedIn(),false);
  assert.equal(first.getGoogleSessionSnapshot().hasFreshToken,false);
  local.map.set(PROFILE,'{"sub":5}');
  assert.equal((await load()).isGoogleSignedIn(),false);
}));
