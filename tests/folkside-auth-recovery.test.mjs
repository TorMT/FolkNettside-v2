import test from "node:test";
import assert from "node:assert/strict";
import {
 initializeFolkAccount,folkSignInWithGoogle,getFolkAccountSnapshot,folkSignIn,folkSignOut,getFolkAccessToken,
 parseFolkAuthCallback,consumeFolkAuthCallback,folkRequestPasswordReset,folkUpdatePassword,
 resetFolkAccountForTests
} from "../src/platform/folkside-auth.js";
const config={url:"https://aeuouzkiyddfjtjfdosp.supabase.co",publishableKey:"sb_publishable_"+"A".repeat(32)};
const KEY="folk:v2:supabase:session";
const user={id:"11111111-2222-3333-4444-555555555555",email:"test@example.org"};
const session={access_token:"access-"+"x".repeat(30),refresh_token:"refresh-"+"x".repeat(30),expires_in:3600,user};
const reply=(data,status=200)=>({ok:status<300,status,json:async()=>data});
const storage=()=>{const map=new Map();return{map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
const link=type=>`#access_token=${session.access_token}&refresh_token=${session.refresh_token}&expires_in=3600&token_type=bearer&type=${type}`;
async function run(work){
 const saved=["sessionStorage","localStorage"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);
 const tab=storage(),device=storage();
 Object.defineProperty(globalThis,"sessionStorage",{value:tab,configurable:true,writable:true});
 Object.defineProperty(globalThis,"localStorage",{value:device,configurable:true,writable:true});
 resetFolkAccountForTests();
 try{await work({tab,device})}
 finally{
   resetFolkAccountForTests();
   for(const [k,d] of saved)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];
 }
}
const start=fetchImpl=>initializeFolkAccount({configLoader:async()=>config,fetchImpl});
function open(hash,search=""){
 let address;
 const found=consumeFolkAuthCallback({location:{hash,search,pathname:"/FolkNettside-v2/"},
   history:{replaceState:(_s,_t,url)=>{address=url}}});
 return {found,address};
}

test("ordinary routes are never read as account links",()=>{
 for(const hash of ["","#/portfolio","#/settings/connections","#/viewer/3/TMA4100/2"])
   assert.equal(parseFolkAuthCallback(hash),null);
 assert.equal(parseFolkAuthCallback("#/diverse/matpris","?q=error"),null);
 assert.equal(parseFolkAuthCallback(link("unknown")).kind,"error");
 assert.equal(parseFolkAuthCallback("#access_token=short&type=invite").kind,"error");
});
test("an invitation link signs in, clears the address and asks for a password",()=>run(async({tab})=>{
 const calls=[];
 const {found,address}=open(link("invite"),"?dive=NO1");
 assert.equal(found,true);
 assert.equal(address,"/FolkNettside-v2/?dive=NO1#/settings/connections");
 const state=await start(async(url,options)=>{calls.push([options.method,url.split("/auth/v1/")[1],options.body]);
   return reply(url.endsWith("/user")?user:{});});
 assert.equal(state.status,"signed-in");
 assert.equal(state.passwordSetup,"invite");
 await assert.rejects(folkUpdatePassword({password:"short"}),/at least 10/);
 const done=await folkUpdatePassword({password:"a-long-new-password"});
 assert.equal(done.passwordSetup,null);
 assert.deepEqual(calls.map(c=>c.slice(0,2)),[["GET","user"],["PUT","user"],["POST","logout?scope=others"]]);
 assert.equal(JSON.parse(tab.map.get(KEY)).setup,undefined);
}));
test("a forged or used link gives no session and explains why",()=>run(async()=>{
 open(link("recovery"));
 const state=await start(async()=>reply({message:"bad jwt"},403));
 assert.equal(state.status,"signed-out");
 assert.match(state.error,/expired or has already been used/);
 resetFolkAccountForTests();
 open("#error=access_denied&error_code=otp_expired&error_description=%3Cimg%3E");
 const expired=await start(async()=>{throw Error("no request expected")});
 assert.match(expired.error,/expired/);
 assert.doesNotMatch(expired.error,/img/);
}));
test("unfinished password setup survives a page reload",()=>run(async({tab})=>{
 tab.setItem(KEY,JSON.stringify({...session,expires_at:Date.now()/1000+3600,setup:"recovery"}));
 const state=await start(async()=>reply(session));
 assert.equal(state.passwordSetup,"recovery");
}));
test("changing a password verifies the current one with the server",()=>run(async()=>{
 const sent=[];
 await start(async(url,options)=>{
   sent.push(options.method+" "+url.split("/auth/v1/")[1]);
   if(url.includes("grant_type=password"))
     return JSON.parse(options.body).password==="right-password"?reply(session):reply({message:"Invalid login credentials"},400);
   return reply({});
 });
 await folkSignIn({email:user.email,password:"right-password"});
 await assert.rejects(folkUpdatePassword({password:"a-long-new-password"}),/current password/);
 await assert.rejects(folkUpdatePassword({password:"a-long-new-password",currentPassword:"wrong"}),/current password is wrong/);
 assert.equal(getFolkAccountSnapshot().status,"signed-in");
 assert.equal(sent.includes("PUT user"),false);
 await folkUpdatePassword({password:"a-long-new-password",currentPassword:"right-password"});
 assert.equal(sent.includes("PUT user"),true);
}));
test("reset requests use the site address and give a neutral answer",()=>run(async()=>{
 let sent;
 await start(async(url,options)=>{sent={url,body:JSON.parse(options.body)};return reply({})});
 await assert.rejects(folkRequestPasswordReset({email:"nope"}),/email/);
 const message=await folkRequestPasswordReset({email:" a@example.org ",redirectTo:"https://tormt.github.io/FolkNettside-v2/"});
 assert.match(message,/^If there is an account/);
 assert.match(sent.url,/recover\?redirect_to=https%3A%2F%2Ftormt\.github\.io%2FFolkNettside-v2%2F$/);
 assert.deepEqual(sent.body,{email:"a@example.org"});
}));
test("sessions stay in the tab unless the user asks to stay signed in",()=>run(async({tab,device})=>{
 await start(async()=>reply(session));
 await folkSignIn({email:user.email,password:"abcdefghij"});
 assert.equal(tab.map.size,1);assert.equal(device.map.size,0);
 await folkSignIn({email:user.email,password:"abcdefghij",remember:true});
 assert.equal(tab.map.size,0);assert.equal(device.map.size,1);
 await folkSignOut();
 assert.equal(tab.map.size+device.map.size,0);
}));
test("being offline keeps the session, a rejection removes it",()=>run(async({device})=>{
 const put=seconds=>device.setItem(KEY,JSON.stringify({...session,expires_at:Date.now()/1000+seconds}));
 const offline=async()=>{throw TypeError("Failed to fetch")};
 put(600);
 assert.equal((await start(offline)).status,"signed-in");
 device.map.clear();resetFolkAccountForTests();put(-10);
 const expired=await start(offline);
 assert.equal(expired.status,"signed-out");
 assert.match(expired.error,/sign-in is kept/);
 assert.equal(device.map.size,1);
 await assert.rejects(getFolkAccessToken(),/Could not reach/);
 resetFolkAccountForTests();put(600);
 assert.equal((await start(async()=>reply({message:"revoked"},400))).status,"signed-out");
 assert.equal(device.map.size,0);
}));
test("a shared session renewed by another tab is reused, not refreshed twice",()=>run(async({device})=>{
 let refreshes=0;
 await start(async url=>{if(url.includes("refresh_token"))refreshes++;return reply({...session,expires_in:30})});
 await folkSignIn({email:user.email,password:"abcdefghij",remember:true});
 device.setItem(KEY,JSON.stringify({...session,access_token:"other-tab-"+"y".repeat(30),
   refresh_token:"other-tab-"+"r".repeat(30),expires_at:Date.now()/1000+3600}));
 assert.match(await getFolkAccessToken(),/^other-tab-/);
 assert.equal(refreshes,0);
}));
test("fetch is called the way browsers require, never as an object method",()=>run(async()=>{
 const strict=function(){
   if(this!==undefined&&this!==globalThis)throw TypeError("Illegal invocation");
   return Promise.resolve(reply(session));
 };
 await start(strict);
 assert.equal((await folkSignIn({email:user.email,password:"abcdefghij"})).status,"signed-in");
 const {loadPublicCourseLabels}=await import("../src/platform/folk-course-admin.js");
 const rows=await loadPublicCourseLabels({configLoader:async()=>config,fetchImpl:function(){
   if(this!==undefined&&this!==globalThis)throw TypeError("Illegal invocation");
   return Promise.resolve(reply([]));
 }});
 assert.deepEqual(rows,[]);
}));
test("Google sign-in sends Google's proof and the original one-time code",()=>run(async({device})=>{
 let sent;
 await start(async(url,options)=>{sent={url,body:JSON.parse(options.body)};return reply(session)});
 await assert.rejects(folkSignInWithGoogle({credential:"not-a-token",nonce:"n"}),/no usable/);
 await assert.rejects(folkSignInWithGoogle({credential:"a.b.c"}),/no usable/);
 const state=await folkSignInWithGoogle({credential:"a.b.c",nonce:"raw-code",remember:true});
 assert.equal(state.user.id,user.id);
 assert.match(sent.url,/token\?grant_type=id_token$/);
 assert.deepEqual(sent.body,{provider:"google",id_token:"a.b.c",nonce:"raw-code"});
 assert.equal(device.map.size,1);
 const {createNoncePair}=await import("../src/platform/google-identity.js");
 const {createHash}=await import("node:crypto");
 const pair=await createNoncePair();
 assert.equal(pair.hashed,createHash("sha256").update(pair.nonce).digest("hex"));
}));
