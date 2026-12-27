import test from "node:test";
import assert from "node:assert/strict";
import {safeProperty} from "../src/viewers/quiz-figure.js";
import {normalizeQuiz,quizImageURL} from "../src/viewers/quiz-core.js";

test("a drawing keeps only harmless properties",()=>{
 assert.equal(safeProperty("fill","var(--accent)"),"var(--accent)");
 assert.equal(safeProperty("marker-end",'url("#a")',"q1-"),"url(#q1-a)");
 assert.equal(safeProperty("id","a","q1-"),"q1-a");
 for(const [name,value] of [["onclick","x()"],["href","https://x.no"],["fill","url(https://x.no/a)"],["fill","url(#a) url(//x)"],["stroke","javascript:1"],["style","fill:red"],["fill","\\75rl(//x)"]])
   assert.equal(safeProperty(name,value),null,name+"="+value);
});

test("a question may hold a drawing or code, also in the old image field",()=>{
 const quiz=normalizeQuiz({questions:[
   {text:"a",options:["1","2"],answer:[0],svg:"<svg/>"},
   {text:"b",options:["1","2"],answer:[0],code:"print(1)\n\n"},
   {text:"c",options:["1","2"],answer:[0],image:"<svg viewBox='0 0 1 1'></svg>"},
   {text:"d",options:["1","2"],answer:[0],image:"quiz/bilder/a.png"}]}).questions;
 assert.equal(quiz[0].svg,"<svg/>");
 assert.deepEqual([quiz[1].code,quiz[1].codeLanguage],["print(1)","python"]);
 assert.match(quiz[2].svg,/^<svg/);
 assert.deepEqual([quiz[3].svg,quiz[3].code],["",""]);
});

test("svg files beside the quiz are shown",()=>{
 const resource={path:"https://tormt.folk.ntnu.no/semestre/1/genkjemi/quiz/quiz.json"};
 assert.equal(quizImageURL(resource,"quiz/media/formulas.svg"),"https://tormt.folk.ntnu.no/semestre/1/genkjemi/quiz/media/formulas.svg");
});
