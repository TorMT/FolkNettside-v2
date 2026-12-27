import test from "node:test";
import assert from "node:assert/strict";
import {pageDirection,canAnimate,createPageChanger,changeTogether,passClick,sameWords} from "../src/shell/transitions.js";

test("the direction of a page change means something",()=>{
  const cases=[
    [null,"/projects","none"],["/projects","/projects","none"],["","/portfolio","none"],
    ["/portfolio","/projects","in"],["/projects","/projects/dpv","in"],["/courses","/courses/3","in"],
    ["/projects/dpv","/projects","back"],["/about","/portfolio","back"],
    ["/projects","/courses","right"],["/about","/tools","left"],["/courses/3","/courses/4","right"],["/courses/4","/courses/3","left"],
    ["/projects/dpv","/projects/dykkelykt","fade"],["/settings/privacy","/settings/appearance","fade"],
    ["/tools","/engineering/cad","in"],["/engineering/cad","/tools","back"],["/engineering/hydro","/engineering/structure","none"]
  ];
  for(const [from,to,expected] of cases)assert.equal(pageDirection(from,to),expected,from+" → "+to);
});

function fakes({animate=false}={}){
  const calls={drawn:[],scrolls:[],transitions:0};
  const doc={hidden:false,documentElement:{dataset:{}},querySelector:()=>null,querySelectorAll:()=>[]};
  if(animate)doc.startViewTransition=()=>{calls.transitions++};
  const win={document:doc,scrollY:0,history:{},navigation:{currentEntry:{key:"a"}},matchMedia:()=>({matches:false}),
    addEventListener(){},scrollTo({top}){calls.scrolls.push(top);win.scrollY=top}};
  return {calls,doc,win};
}

test("without the View Transitions API the page is drawn at once",()=>{
  const {calls,win}=fakes();
  let path="/projects";
  const change=createPageChanger({route:()=>path,render:()=>calls.drawn.push(path),win});
  change();path="/projects/dpv";change();
  assert.deepEqual(calls.drawn,["/projects","/projects/dpv"]);
});

test("reduced motion and a hidden tab mean no movement",()=>{
  const {win,doc}=fakes({animate:true});
  assert.equal(canAnimate(win,doc),true);
  doc.documentElement.dataset.motion="reduced";assert.equal(canAnimate(win,doc),false);
  delete doc.documentElement.dataset.motion;doc.hidden=true;assert.equal(canAnimate(win,doc),false);
  doc.hidden=false;win.matchMedia=()=>({matches:true});assert.equal(canAnimate(win,doc),false);
  let ran=false;changeTogether(()=>{ran=true},"model-next");
  assert.equal(ran,true,"a change inside a page happens even without a document");
});

test("a new page starts at the top, and going back keeps its place",()=>{
  const {calls,win}=fakes();
  let path="/projects";
  const change=createPageChanger({route:()=>path,render(){},win});
  change();win.scrollY=900;
  path="/projects/dpv";win.navigation.currentEntry={key:"b"};change();
  win.scrollY=200;path="/projects";win.navigation.currentEntry={key:"a"};change();
  path="/projects/dpv";win.navigation.currentEntry={key:"b"};change();
  assert.deepEqual(calls.scrolls,[0,900,200]);
});

test("only the latest address is drawn when an earlier one is still downloading",async()=>{
  const {calls,win}=fakes();
  let path="/tools/python",finish;
  const change=createPageChanger({route:()=>path,render:()=>calls.drawn.push(path),win,
    prepare:wanted=>wanted==="/tools/python"?new Promise(resolve=>{finish=resolve}):null});
  const first=change();
  path="/spill";change();
  finish();await first;
  assert.deepEqual(calls.drawn,["/spill"]);
});

test("a click that the moving page swallowed reaches what is under the pointer",()=>{
  let skipped=0,clicked=0;
  const html={},link={closest:()=>({click:()=>clicked++})};
  const doc={documentElement:html,elementFromPoint:()=>link},transition={skipTransition:()=>skipped++};
  passClick({target:html,detail:1,clientX:1,clientY:1},transition,doc);
  passClick({target:link,detail:1},transition,doc);
  passClick({target:html,detail:0},transition,doc);
  assert.deepEqual([skipped,clicked],[1,1]);
});

test("without the Navigation API each step in the history gets its own key, so back keeps its place",()=>{
  const {calls,win}=fakes();
  delete win.navigation;
  let state=null,path="/projects";
  win.history={get state(){return state},replaceState(next){state=next}};
  const change=createPageChanger({route:()=>path,render(){},win});
  change();const list=state;win.scrollY=900;
  state=null;path="/projects/dpv";change();const detail=state;
  assert.notDeepEqual(list,detail);
  win.scrollY=200;state=list;path="/projects";change();
  assert.deepEqual(calls.scrolls,[0,900]);
});

test("without view transitions the new page is told which way to come in, but not after a swipe",()=>{
  const {win,doc}=fakes();
  let path="/projects",popped;
  win.addEventListener=(type,listener)=>{if(type==="popstate")popped=listener};
  const change=createPageChanger({route:()=>path,render(){},win});
  change();assert.equal(doc.documentElement.dataset.enter,undefined);
  path="/tools";change();assert.equal(doc.documentElement.dataset.enter,"right");
  delete doc.documentElement.dataset.enter;
  popped({hasUAVisualTransition:true});path="/projects";change();
  assert.equal(doc.documentElement.dataset.enter,undefined);
  doc.documentElement.dataset.motion="reduced";path="/tools";change();
  assert.equal(doc.documentElement.dataset.enter,undefined);
});

test("a card and its page are the same thing when one name begins with the other",()=>{
  assert.equal(sameWords("DPV (Underwater Scooter)","DPV"),true);
  assert.equal(sameWords("Dykkelykt","dykkelykt "),true);
  assert.equal(sameWords("Se prosjektet","DPV"),false);
  assert.equal(sameWords("","DPV"),false);
});
