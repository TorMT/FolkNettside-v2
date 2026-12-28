// Which questions a round holds, and what is remembered about them.
import {quizScore} from "../viewers/quiz-core.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {readMistakeBank,mistakeQuestions} from "../viewers/quiz-mistake-bank.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {makeTask,makeTasks} from "./eksamen-oppgaver.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

export const SETS={p2:"CMAS P2",p3:"CMAS P3",gass:"Nitrox"};
export const EXAM_SIZE=40,EXAM_TASKS=8,GOAL=80;
export const CALC={id:"regning",title:"Regneoppgaver"};
export const resourceFor=set=>({path:`data/dykking/eksamen-${set}.json`});
export const themesOf=data=>[...data.chapters,CALC];

export function shuffle(list,random=Math.random){
  const out=[...list];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out;
}
/** Practice: one theme or all, with questions not yet answered right first. */
export function practiceRound(set,data,theme,known={},random=Math.random){
  if(theme===CALC.id)return makeTasks(set,10,random);
  const pool=data.questions.filter(q=>theme==="all"||q.chapter===theme);
  const order=shuffle(pool,random).sort((a,b)=>(known[a.id]===1)-(known[b.id]===1));
  return theme==="all"?shuffle([...order,...makeTasks(set,10,random)],random):order;
}
/** 40 questions: 8 sums, and the rest shared between the themes by their size. */
export function examRound(set,data,random=Math.random){
  const want=EXAM_SIZE-EXAM_TASKS,total=data.questions.length;
  const parts=data.chapters.map(chapter=>{
    const pool=shuffle(data.questions.filter(q=>q.chapter===chapter.id),random),share=want*pool.length/total;
    return {pool,count:Math.floor(share),rest:share%1};
  });
  let left=want-parts.reduce((sum,part)=>sum+part.count,0);
  for(const part of [...parts].sort((a,b)=>b.rest-a.rest))if(left-->0)part.count++;
  return [...parts.flatMap(part=>part.pool.slice(0,part.count)),...makeTasks(set,EXAM_TASKS,random)];
}
/** The questions in the mistake bank, the sums made again from their number. */
export function mistakeRound(set,data,storage,random=Math.random){
  const resource=resourceFor(set),sums=[];
  for(const {key} of readMistakeBank(resource,storage)){
    const match=/^calc-([a-z]+)-(\d+):/.exec(key);
    if(!match)continue;
    try{sums.push(makeTask(match[1],Number(match[2])).question)}catch{}
  }
  return shuffle(mistakeQuestions({questions:[...data.questions,...sums]},resource,storage),random);
}
/** Right answers per theme in a finished or half finished round. */
export function themeResults(quiz,attempt,themes){
  return themes.map(theme=>{
    const at=quiz.questions.flatMap((q,i)=>q.chapter===theme.id?[i]:[]);
    return {...theme,...quizScore({questions:at.map(i=>quiz.questions[i])},{answers:at.map(i=>attempt.answers[i])})};
  }).filter(theme=>theme.total);
}

const KEY="folknet:dykking:eksamen:v1";
export function readProgress(storage){
  const empty={p2:{right:{},sums:[0,0]},p3:{right:{},sums:[0,0]},gass:{right:{},sums:[0,0]}};
  try{
    const saved=JSON.parse(storage?.getItem(KEY)||"null");
    for(const set of Object.keys(empty)){
      if(saved?.[set]?.right)empty[set].right=saved[set].right;
      if(Array.isArray(saved?.[set]?.sums))empty[set].sums=saved[set].sums.map(n=>Number(n)||0);
    }
  }catch{}
  return empty;
}
export function noteAnswer(progress,set,question,correct,storage){
  const own=progress[set];
  if(question.chapter===CALC.id){own.sums[1]++;if(correct)own.sums[0]++}
  else own.right[question.id]=correct?1:0;
  try{storage?.setItem(KEY,JSON.stringify(progress))}catch{}
}
export function clearProgress(progress,set,storage){
  progress[set]={right:{},sums:[0,0]};
  try{storage?.setItem(KEY,JSON.stringify(progress))}catch{}
}
