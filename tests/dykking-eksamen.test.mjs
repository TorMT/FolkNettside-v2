import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {normalizeQuiz} from "../src/viewers/quiz-core.js";
import {recordQuizChoice} from "../src/viewers/quiz-mistake-bank.js";
import {pressureAt,maxDepth,oxygenPressure,blend,turnPressure} from "../src/dykking/dive-physics.js";
import {makeTask,makeTasks,TASK_TYPES} from "../src/dykking/eksamen-oppgaver.js";
import {examRound,practiceRound,mistakeRound,resourceFor,readProgress,noteAnswer} from "../src/dykking/eksamen-runde.js";
import {pageHTML,STUDY} from "../src/dykking/eksamen.js";

const load=set=>JSON.parse(readFileSync(new URL(`../data/dykking/eksamen-${set}.json`,import.meta.url)));
const P2=load("p2"),P3=load("p3"),GAS=load("gass");
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}};

test("every question is complete and unique",()=>{
  const all=[...P2.questions,...P3.questions,...GAS.questions];
  for(const data of [P2,P3,GAS]){
    assert.equal(normalizeQuiz(data).questions.length,data.questions.length);
    const places=[0,1,2,3].map(i=>data.questions.filter(q=>q.answer===i).length);
    assert.ok(Math.max(...places)-Math.min(...places)<=1,String(places));
    for(const q of data.questions){
      assert.equal(q.choices.length,4,q.id);
      assert.equal(new Set(q.choices.map(c=>c.trim().toLowerCase())).size,4,q.id);
      assert.equal(q.optionExplanations.length,4,q.id);
      assert.ok(q.explanation&&q.optionExplanations.every(Boolean),q.id);
      assert.ok(data.chapters.some(c=>c.id===q.chapter),q.id);
    }
  }
  assert.equal(new Set(all.map(q=>q.id)).size,all.length);
  assert.equal(new Set(all.map(q=>q.prompt.toLowerCase())).size,all.length);
});

test("enough questions in every theme",()=>{
  const count=id=>P2.questions.filter(q=>q.chapter===id).length;
  for(const [id,least] of Object.entries({utstyr:15,teknikk:15,luft:15,tabell:10,praktisk:15,forstehjelp:10}))assert.ok(count(id)>=least,id);
  assert.ok(P2.questions.length>=80);
  assert.ok(GAS.questions.length>=30);
});

// The sums are done again here, without the text of the question.
const EXPECTED={
  paadybde:p=>p.rate*pressureAt(p.depth),
  forbruk:p=>(p.start-p.end)*p.cylinder/p.minutes/pressureAt(p.depth),
  rest:p=>p.start-p.rate*pressureAt(p.depth)*p.minutes/p.cylinder,
  tid:p=>p.bar*p.cylinder/(p.rate*pressureAt(p.depth)),
  snu:p=>turnPressure(p).turn,
  maksdybde:p=>maxDepth(p.percent/100,p.limit),
  trykk:p=>oxygenPressure(p.percent/100,p.depth),
  blanding:p=>Math.round(blend({target:p.percent/100,end:p.end}).oxygen)
};
test("500 sums have one right answer that follows the physics",()=>{
  const types=Object.values(TASK_TYPES).flat(),places=[0,0,0,0];
  for(let seed=0;seed<500;seed++){
    const type=types[seed%types.length],{params,question}=makeTask(type,seed*7919+13);
    const numbers=question.choices.map(c=>Number(c.match(/^[\d\s ,]+?(?= [a-z])/)[0].replace(/[\s ]/g,"").replace(",",".")));
    const expected=EXPECTED[type](params);
    assert.equal(new Set(question.choices).size,4,question.prompt);
    assert.ok(numbers.every(n=>n>0),question.choices.join());
    assert.deepEqual(numbers.flatMap((n,i)=>Math.abs(n-expected)<.051?[i]:[]),[question.answer],`${type} ${question.prompt} ${question.choices}`);
    assert.equal(normalizeQuiz({questions:[question]}).questions.length,1);
    assert.deepEqual(makeTask(type,seed*7919+13).question,question);
    places[question.answer]++;
  }
  assert.ok(Math.min(...places)>90,String(places));
});

test("a test round holds 40 different questions from all themes",()=>{
  for(const [set,data] of [["p2",P2],["p3",P3],["gass",GAS]]){
    const round=examRound(set,data);
    assert.equal(round.length,40);
    assert.equal(new Set(round.map(q=>q.prompt)).size,40);
    assert.equal(new Set(round.map(q=>q.chapter)).size,data.chapters.length+1);
  }
  assert.equal(makeTasks("gass",10).length,10);
});

test("practice, mistakes and progress",()=>{
  const storage=memory(),first=P2.questions[0],sum=makeTask("rest",42).question;
  assert.ok(practiceRound("p2",P2,"utstyr").every(q=>q.chapter==="utstyr"));
  for(const q of [first,sum])recordQuizChoice(resourceFor("p2"),normalizeQuiz({questions:[q]}).questions[0],(q.answer+1)%4,storage);
  assert.deepEqual(mistakeRound("p2",P2,storage).map(q=>q.id).sort(),[sum.id,first.id].sort());
  const progress=readProgress(storage);
  noteAnswer(progress,"p2",first,true,storage);noteAnswer(progress,"p2",sum,false,storage);
  assert.equal(readProgress(storage).p2.right[first.id],1);
  assert.deepEqual(readProgress(storage).p2.sums,[0,1]);
  const broken={getItem(){throw new Error("no")},setItem(){throw new Error("no")}};
  assert.doesNotThrow(()=>noteAnswer(readProgress(broken),"p2",first,true,broken));
});

test("P3 has 60 questions in the same shape, sorted into its themes",()=>{
  assert.equal(P3.questions.length,60);
  assert.deepEqual(P3.chapters.map(c=>c.id),["dykkeledelse","planlegging","ulykke","redning","dybde","gassplan","navigasjon","natt","laere"]);
  for(const q of P3.questions){
    assert.match(q.id,new RegExp(`^p3-${q.chapter}-\\d{2}$`));
    assert.equal(Object.keys(q).join(),"id,chapter,prompt,choices,answer,explanation,optionExplanations");
  }
  // A right answer that stands out by its form would be guessed: no full stops, and seldom the longest.
  for(const q of P3.questions)assert.ok(q.choices.every(c=>!c.trim().endsWith(".")),q.id);
  const longest=P3.questions.filter(q=>q.choices[q.answer].length===Math.max(...q.choices.map(c=>c.length))).length;
  assert.ok(longest<=P3.questions.length*0.27,String(longest));
});

test("the page says the questions are for practice",()=>{
  assert.match(pageHTML(),/ikke den ekte prøven/);
});

test("every 3D figure belongs to a question and shows a part that is in the model",async()=>{
  const {FIGURE_OF}=await import("../src/dykking/eksamen-figur.js"),{GEAR_SCENES}=await import("../src/dykking/gear-scenes.js");
  const ids=new Set([...P2.questions,...GAS.questions].map(q=>q.id));
  for(const [id,[sceneId,part]] of Object.entries(FIGURE_OF)){
    assert.ok(ids.has(id),id);
    const scene=GEAR_SCENES.find(item=>item.id===sceneId);
    const glb=readFileSync(new URL(`../assets/models/${scene.model}.glb`,import.meta.url));
    const names=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString()).nodes.map(node=>node.extras?.body||node.name);
    assert.ok(!part||names.some(name=>name.startsWith(part)),`${id}: ${sceneId} ${part}`);
  }
});

test("every theme of a result has somewhere to go and read",()=>{
  for(const [set,data] of [["p2",P2],["p3",P3],["gass",GAS]])
    for(const theme of [...data.chapters.map(c=>c.id),"regning"])assert.ok(STUDY[set][theme]?.length,`${set} ${theme}`);
});
