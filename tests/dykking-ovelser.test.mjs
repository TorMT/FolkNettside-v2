import test from "node:test";
import assert from "node:assert/strict";
import {SESSIONS,SOURCE} from "../src/dykking/ovelser-data.js";
import {figureFor} from "../src/dykking/ovelser-figures.js";
import {pageHTML,readDone,writeDone,today} from "../src/dykking/ovelser.js";

const memory=(initial=null)=>{
  const store=new Map(initial===null?[]:[["folknettside.dykking-ovelser",initial]]);
  return {getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),store};
};
const blocked={getItem(){throw new Error("denied")},setItem(){throw new Error("denied")}};

test("eight sessions, in order, each complete",()=>{
  assert.equal(SESSIONS.length,8);
  assert.deepEqual(SESSIONS.map(s=>s.title),[
    "Pust og ventiler","Opp og ned i fritt vann","Balanse sidelengs","Trim",
    "Flutterspark","Froskespark","Fem grunnferdigheter","Gassdeling og signaler"]);
  for(const s of SESSIONS){
    for(const key of ["title","depth","goal","before","place","warmup","picture"])
      assert.ok(s[key]?.trim(),`${s.id}.${key} is filled`);
    assert.ok(s.steps.length>=2&&s.steps.length<=4,`${s.id} has 2 to 4 steps`);
    assert.equal(s.mistakes.length,3,`${s.id} has 3 mistakes`);
    for(const m of s.mistakes)assert.ok(m.feil.trim()&&m.gjor.trim(),`${s.id} mistake filled`);
    assert.equal(s.questions.length,3,`${s.id} has 3 questions`);
    assert.ok(figureFor(s.id),`${s.id} has a drawing`);
  }
});

test("text is plain: no exclamation marks, dashes or emoji",()=>{
  const text=JSON.stringify(SESSIONS);
  assert.doesNotMatch(text,/[!–—]/);
  assert.doesNotMatch(text,/\p{Extended_Pictographic}/u);
});

test("the original is linked once, at the top of the page",()=>{
  const html=pageHTML();
  assert.equal(html.split(SOURCE.url).length-1,1);
  assert.match(html,/Øktplaner fra Norges Dykkeforbund/);
});

test("each session is a button with aria-expanded, closed at first",()=>{
  const html=pageHTML();
  assert.equal((html.match(/class="dy-ov-toggle"[^>]*aria-expanded="false"/g)||[]).length,8);
  assert.equal((html.match(/<svg/g)||[]).length,8);
  assert.match(html,/class="dy-button dy-ov-print"/);
});

test("drawings set their shape at any time, including 0 seconds",()=>{
  const touched=[];
  const root={querySelector:()=>({setAttribute:(k,v)=>touched.push(v),getAttribute:()=>null})};
  for(const s of SESSIONS)for(const t of [0,1.3,7.7,12.5])assert.doesNotThrow(()=>figureFor(s.id).draw(root,t),`${s.id} at ${t}`);
  assert.ok(touched.every(v=>typeof v==="string"||typeof v==="number"));
  assert.ok(!touched.some(v=>/NaN/.test(String(v))),"no NaN in drawing values");
});

test("the record ignores broken, foreign and odd data",()=>{
  assert.deepEqual(readDone(memory(null)),{});
  assert.deepEqual(readDone(memory("{ødelagt")),{});
  assert.deepEqual(readDone(memory("[]")),{});
  assert.deepEqual(readDone(memory("null")),{});
  assert.deepEqual(readDone(memory(JSON.stringify({pust:"2026-12-26",ukjent:"2026-12-26",trim:42,gass:"ikke dato",flutter:"2026-13-45"}))),{pust:"2026-12-26"});
  assert.deepEqual(readDone(blocked),{});
  assert.deepEqual(readDone(undefined),{});
});

test("saving tolerates blocked storage and reports it",()=>{
  const m=memory();
  assert.equal(writeDone({pust:"2026-12-26"},m),true);
  assert.deepEqual(readDone(m),{pust:"2026-12-26"});
  assert.equal(writeDone({pust:"2026-12-26"},blocked),false);
  assert.equal(writeDone({pust:"2026-12-26"},undefined),false);
});

test("today is a local date string",()=>{
  assert.equal(today(new Date(2026,11,26,23,30)),"2026-12-26");
  assert.equal(today(new Date(2027,0,1,0,5)),"2027-01-01");
});
