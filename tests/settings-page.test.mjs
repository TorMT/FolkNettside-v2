import test from "node:test";
import assert from "node:assert/strict";
import {clearLocalStudyProgress,settingsPageHTML,SETTINGS_SECTIONS} from "../src/settings/settings-page.js";
import {readFileSync} from "node:fs";

function memoryStorage(entries={}){
  const data=new Map(Object.entries(entries));
  return {
    get length(){return data.size},
    key(index){return [...data.keys()][index]??null},
    getItem(key){return data.has(key)?data.get(key):null},
    setItem(key,value){data.set(key,String(value))},
    removeItem(key){data.delete(key)},
    dump(){return Object.fromEntries(data)}
  };
}

const settings={mode:"system",accent:"magenta",density:"comfortable",motion:"system",contrast:"standard"};

test("Settings renders every declared section as a real panel",()=>{
  for(const section of SETTINGS_SECTIONS){
    const html=settingsPageHTML({settings,section,stats:{semesters:1,courses:2,resources:3,models:2}});
    assert.match(html,new RegExp(`data-settings-panel="${section}"`));
    assert.match(html,new RegExp(`data-settings-section="${section}" class="active"`));
  }
});

test("Appearance exposes all persisted global preferences",()=>{
  const html=settingsPageHTML({settings,section:"appearance"});
  for(const key of ["mode","accent","density","motion","contrast"]){
    assert.match(html,new RegExp(`data-setting="${key}"`),key+" missing");
  }
});

test("Connections use one optional site-level Google session",()=>{
  const html=settingsPageHTML({settings,section:"connections",account:{status:"signed-out"}});
  assert.match(html,/Google \/ Drive/);
  assert.match(html,/CAD-import fra Fusion/);
  assert.match(html,/virker uten Autodesk-innlogging/);
  assert.match(html,/data-go="\/engineering\/cad"/);
  assert.match(html,/data-google-connect/);
  assert.match(html,/Brygging og dykkeloggen lagrer lokalt/);
});

test("Connections render signed-in Google identity without a second module login",()=>{
  const html=settingsPageHTML({settings,section:"connections",account:{status:"signed-in",profile:{name:"Test User",email:"test@example.com"}}});
  assert.match(html,/Tilkoblet/);
  assert.match(html,/Test User/);
  assert.match(html,/data-google-disconnect/);
  assert.doesNotMatch(html,/data-google-connect/);
});

test("Clear progress removes only quiz and video records",()=>{
  const storage=memoryStorage({
    "folk-v2-video:one":"{}",
    "folknet:quiz:two":"{}",
    "folk-v2-settings":"{\"mode\":\"dark\"}",
    "unrelated":"keep"
  });
  assert.equal(clearLocalStudyProgress(storage),2);
  assert.deepEqual(storage.dump(),{
    "folk-v2-settings":"{\"mode\":\"dark\"}",
    "unrelated":"keep"
  });
});

test("FolkNet admin login is invite-only in V2 and available on narrow screens",()=>{
  const signedOut=settingsPageHTML({settings,section:"connections",
    folkAccount:{status:"signed-out"}});
  assert.match(signedOut,/data-folk-auth-form/);
  assert.match(signedOut,/data-folk-login/);
  assert.match(signedOut,/data-folk-auth-error/);
  assert.match(signedOut,/role="alert" aria-live="assertive"/);
  assert.match(signedOut,/Nye kontoer kan ikke redigere fag/);
  assert.doesNotMatch(signedOut,/data-folk-signup/);
  const signedIn=settingsPageHTML({settings,section:"connections",
    folkAccount:{status:"signed-in",user:{id:"owner-id",email:"owner@example.org"}}});
  assert.match(signedIn,/href="#\/admin\/courses"/);
  assert.match(signedIn,/data-folk-signout/);
  assert.doesNotMatch(signedIn,/data-folk-signup/);
  const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
  assert.doesNotMatch(app,/data-folk-signup/);
});

test("sign-in errors are shown inline and passwords cleared on retry",()=>{
 const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/folkLoginPending/);
 assert.match(app,/feedback\.textContent=accountMessage\(error\?\.message/);
 assert.match(app,/password\.value=""/);
 assert.match(app,/buttons\.forEach\(button=>button\.disabled=false\)/);
});

test("Privacy & data exposes keyboard-accessible local progress backup controls",()=>{
 const html=settingsPageHTML({settings,section:"privacy"});
 assert.match(html,/id="settings-export-study-progress"/);
 assert.match(html,/<button[^>]*id="settings-choose-study-import"/);
 assert.match(html,/id="settings-import-study-progress"[^>]*type="file"/);
 assert.match(html,/ukryptert JSON-fil/);
 const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.match(app,/createStudyProgressBackup\(\)/);
 assert.match(app,/importStudyProgressBackup\(backup\)/);
 assert.match(app,/file\.size>2_500_000/);
 assert.match(app,/window\.confirm\("Hente inn denne kopien av quiz- og videofremdriften/);
});

test("FolkNet panel offers reset, remember-me, password change and invitation setup",()=>{
 const out=settingsPageHTML({settings,section:"connections",folkAccount:{status:"signed-out"}});
 assert.match(out,/data-folk-forgot/);
 assert.match(out,/data-folk-google/);
 assert.match(out,/type="checkbox" name="folk-remember" checked>/,"staying signed in is the default and can be turned off");
 const user={id:"owner-id",email:"o<b>@example.org"};
 const signedIn=settingsPageHTML({settings,section:"connections",folkAccount:{status:"signed-in",user}});
 assert.match(signedIn,/name="folk-current-password"/);
 assert.match(signedIn,/data-folk-role/);
 const setup=settingsPageHTML({settings,section:"connections",
   folkAccount:{status:"signed-in",user,passwordSetup:"invite"}});
 assert.match(setup,/data-folk-password-form/);
 assert.doesNotMatch(setup,/folk-current-password/);
 assert.doesNotMatch(setup,/o<b>/);
});
