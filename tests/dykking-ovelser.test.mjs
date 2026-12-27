import test from "node:test";
import assert from "node:assert/strict";
import {SESSIONS,SOURCE,LEVELS,ALL_SESSIONS,SHOTS} from "../src/dykking/ovelser-data.js";
import {EXPERIENCE_DIVES} from "../src/dykking/ovelser-p2.js";
import {noteLevel,readPortal,progressOf,trainingOf} from "../src/dykking/portal-progress.js";
import {SESSION_DRILLS} from "../src/dykking/driller.js";
import {existsSync} from "node:fs";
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
  assert.equal((html.match(/class="dy-ov-toggle"[^>]*aria-expanded="false"/g)||[]).length,26);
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

const DRILL_IDS=["pust","linje","smb","stjerne","trim","flutter","frosk","ventil","maske","gassdeling","fristrom","vestfyll",
  "loft","buddysjekk","slep","kompass","sok","beredskap","lag"];

test("P2 and P3 have nine complete sessions each, with plain text",()=>{
  assert.deepEqual(LEVELS.map(level=>[level.id,level.sessions.length]),[["p1",8],["p2",9],["p3",9]]);
  assert.equal(new Set(ALL_SESSIONS.map(s=>s.id)).size,26);
  for(const level of LEVELS.slice(1))for(const s of level.sessions){
    assert.match(s.id,new RegExp(`^${level.id}-`));
    for(const key of ["title","depth","goal","before","place","warmup","picture"])assert.ok(s[key]?.trim(),`${s.id}.${key}`);
    assert.equal(s.steps.length,4,s.id);assert.equal(s.mistakes.length,2,s.id);assert.equal(s.questions.length,3,s.id);
  }
  assert.doesNotMatch(JSON.stringify([ALL_SESSIONS,EXPERIENCE_DIVES,LEVELS]),/[!–—*`]|\p{Extended_Pictographic}/u);
});

test("rescue, deep and decompression sessions say they need an instructor",()=>{
  const marked=ALL_SESSIONS.filter(s=>s.instructor).map(s=>s.id);
  for(const id of ["p2-heving","p2-tau","p2-dyp","p3-savnet","p3-dyp-heving","p3-deko","p3-leddyk"])assert.ok(marked.includes(id),id);
  // Said twice: in the index and at the top of the open session.
  assert.equal((pageHTML().match(/class="dy-ov-instr">Bare med instruktør/g)||[]).length,marked.length*2);
});

test("each session names drills, and P1 names the ones it shows today",()=>{
  for(const s of ALL_SESSIONS)for(const id of s.drills)assert.ok(DRILL_IDS.includes(id),`${s.id} ${id}`);
  for(const s of SESSIONS)assert.deepEqual(s.drills,SESSION_DRILLS[s.id]);
  assert.match(pageHTML(),/data-dy-drill="p2-smb" data-dy-drills="smb,linje"/);
});

test("every new session has a picture to fall back on, and a drill to take its own from",()=>{
  assert.deepEqual(Object.keys(SHOTS),ALL_SESSIONS.slice(8).map(s=>s.id));
  for(const [id,shot] of Object.entries(SHOTS)){
    assert.ok(existsSync(new URL(`../assets/scenes/ovelse-${shot.near}.webp`,import.meta.url)),id);
    assert.ok(ALL_SESSIONS.find(s=>s.id===id).drills.includes(shot.drill),id);
  }
});

test("the level is chosen, remembered and counted on its own",()=>{
  const m=memory();
  assert.equal(readPortal(m).level,"");
  assert.equal(trainingOf(m).started,false);
  noteLevel("p9",m);noteLevel("p2",m);
  assert.equal(readPortal(m).level,"p2");
  m.setItem("folknettside.dykking-ovelser",'{"p2-buddysjekk":"2026-12-27","pust":"2026-12-27"}');
  assert.equal(progressOf(m).ovelser.text,"1 av 9 økter på P2 øvd på");
  assert.equal(trainingOf(m).next.id,"p2-problem");
  assert.equal(Object.keys(readDone(m)).length,2);
  assert.match(pageHTML("p3"),/id="dy-panel-ovelser-p2"[^>]*hidden/);
  assert.doesNotMatch(pageHTML("p3"),/id="dy-panel-ovelser-p3"[^>]*hidden/);
});

test("the course requirements are the ones from NDF, with a link",()=>{
  const html=pageHTML("p2");
  for(const text of ["minst 15 år","minst 20 loggførte dykk","minst 18 år","minst 60 loggførte dykk, der 40 er etter P2",
    "https://ndf.no/utdanning/sportsdykking/cmas-p2","https://ndf.no/utdanning/sportsdykking/cmas-p3","ikke NDFs øktplaner"])
    assert.ok(html.includes(text),text);
});

test("every row in the index has a view of its own, closed, with the drill and a way back",()=>{
  const html=pageHTML();
  for(const s of ALL_SESSIONS){
    assert.ok(html.includes(`aria-controls="dy-ov-${s.id}-panel"`),s.id);
    assert.match(html,new RegExp(`id="dy-ov-${s.id}-panel"[^>]*data-session="${s.id}" hidden`));
  }
  assert.equal((html.match(/class="dy-ov-back"/g)||[]).length,26);
});
