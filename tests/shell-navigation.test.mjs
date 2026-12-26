import test from "node:test";
import assert from "node:assert/strict";
import {PRIMARY_NAV,SECONDARY_NAV,renderTopShell} from "../src/shell/navigation.js";

test("header and phone menu share the same entries, and search is an action",()=>{
  const html=renderTopShell("projects"),[header,menu]=html.split('<nav class="site-menu"');
  for(const item of PRIMARY_NAV){
    assert.ok(header.includes(`data-go="${item.route}"`),item.route);
    assert.ok(menu.includes(`data-go="${item.route}"`),item.route);
  }
  for(const item of SECONDARY_NAV)assert.ok(menu.includes(`data-go="${item.route}"`),item.route);
  assert.ok(PRIMARY_NAV.length<=6,"the phone menu must stay short");
  assert.match(html,/<button type="button" class="icon-btn" data-search-open/);
  assert.match(html,/data-go="\/settings\/connections"/);
});

test("the current page is announced, also for pages that belong under another entry",()=>{
  const current=active=>[...renderTopShell(active).matchAll(/data-go="([^"]+)" class="active" aria-current="page"/g)].map(m=>m[1]);
  assert.deepEqual(current("courses"),["/courses","/courses"]);
  assert.deepEqual(current("engineering"),["/tools","/tools"]);
  assert.deepEqual(current("cv"),["/about","/about","/cv"]);
  assert.deepEqual(current("portfolio"),[]);
});

test("shell account chip reflects FolkNet and Google sessions",()=>{
  const folkAccount={status:"signed-in",user:{email:"cloud@example.org"}},account={status:"signed-in",profile:{name:"Test User"}};
  assert.match(renderTopShell("projects",{account}),/account-chip signed-in[^]*Test User/);
  assert.match(renderTopShell("projects",{folkAccount}),/account-chip signed-in[^]*cloud@example\.org/);
  assert.match(renderTopShell("projects",{folkAccount,account}),/FolkNet \+ Drive/);
  const guest=renderTopShell("projects");
  assert.match(guest,/Logg inn/);
  assert.doesNotMatch(guest,/account-chip signed-in/);
});

test("account chip escapes untrusted identity text",()=>{
  const html=renderTopShell("projects",{folkAccount:{status:"signed-in",user:{email:'<img src=x onerror="alert(1)">'}}});
  assert.doesNotMatch(html,/<img/);
  assert.match(html,/&lt;img/);
});

test("brand is a native button, and the menu button controls the menu",()=>{
  const html=renderTopShell("courses");
  assert.match(html,/<button type="button" class="brand" id="home" aria-label="FolkNettside, til forsiden">/);
  assert.match(html,/aria-controls="mobile-more-menu" aria-expanded="false"/);
  assert.match(html,/id="mobile-more-menu" aria-label="Meny" hidden/);
});

test("SPA exposes keyboard bypass without stealing the hash-router URL",()=>{
  const html=renderTopShell("projects");
  assert.match(html,/class="skip-to-content" data-skip-content/);
  assert.doesNotMatch(html,/href="#main"/);
  assert.ok(html.indexOf("data-skip-content")<html.indexOf("<header"),"Bypass control must precede the navigation for keyboard order");
});
