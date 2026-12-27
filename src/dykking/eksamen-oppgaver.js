// Calculation questions with round numbers. The same type and seed always give the same question,
// so the mistake bank can bring one back.
import {pressureAt,surfaceRate,minutesFor,turnPressure,maxDepth,oxygenPressure,blend} from "./dive-physics.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

export const TASK_TYPES={p2:["paadybde","forbruk","rest","tid","snu"],p3:["paadybde","forbruk","rest","tid","snu"],gass:["maksdybde","trykk","blanding"]};
const fmt=(value,digits=1)=>Number(value).toLocaleString("nb-NO",{maximumFractionDigits:digits});
const round=(value,digits)=>Math.round(value*10**digits)/10**digits;

function seeded(seed){
  let a=seed>>>0;
  return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
}
const pick=(random,list)=>list[Math.floor(random()*list.length)];
/** Every combination that gives whole bars and leaves a sensible rest in the cylinder. */
const dives=[];
for(const depth of [10,20,30])for(const cylinder of [10,12,15])for(const rate of [15,20,25])for(const minutes of [5,10,12,15,18,20,24,25,30])for(const start of [200,220]){
  const drop=rate*pressureAt(depth)*minutes/cylinder;
  if(Number.isInteger(drop)&&drop>=30&&start-drop>=60)dives.push({depth,cylinder,rate,minutes,start,drop,end:start-drop});
}
const times=[];
for(const depth of [10,20,30])for(const cylinder of [10,12,15])for(const rate of [15,20,25])for(const bar of [60,75,80,90,100,120,135,150]){
  const minutes=minutesFor({bar,cylinder,rate,depth});
  if(Number.isInteger(minutes)&&minutes>=6&&minutes<=60)times.push({depth,cylinder,rate,bar,minutes});
}

const BUILD={
  paadybde(random){
    const rate=pick(random,[14,15,16,18,20,22,25]),depth=pick(random,[10,20,30]),p=pressureAt(depth);
    return {params:{rate,depth},unit:"liter i minuttet",value:rate*p,
      prompt:`Du bruker ${rate} liter i minuttet i overflaten. Hvor mye bruker du i minuttet på ${depth} meter, med samme arbeid?`,
      explanation:`Trykket på ${depth} meter er ${p} bar. ${rate} × ${p} = ${fmt(rate*p)} liter i minuttet.`,
      wrong:[[rate*depth/10,"Her er trykket fra lufta over vannet glemt."],[rate/p,"Her er det delt på trykket. Forbruket øker med dybden, så du skal gange."],[rate,"Dette er forbruket i overflaten."],[rate*(p+1),"Her er det regnet med ett bar for mye."]]};
  },
  forbruk(random){
    const d=pick(random,dives),p=pressureAt(d.depth),value=surfaceRate({start:d.start,end:d.end,cylinder:d.cylinder,minutes:d.minutes,depth:d.depth});
    return {params:d,unit:"liter i minuttet",value,
      prompt:`Trykket i en ${d.cylinder}-liters flaske falt fra ${d.start} til ${d.end} bar mens du var ${d.minutes} minutter på ${d.depth} meter. Hva er forbruket ditt omregnet til overflaten?`,
      explanation:`${d.drop} bar × ${d.cylinder} liter = ${d.drop*d.cylinder} liter. Delt på ${d.minutes} minutter og ${p} bar blir det ${fmt(value)} liter i minuttet.`,
      wrong:[[value*p,"Dette er forbruket på dybden. Du må også dele på trykket der."],[d.drop*d.cylinder/d.minutes/(d.depth/10),"Her er trykket fra lufta over vannet glemt."],[d.drop/d.minutes/p,"Her er bar brukt som om det var liter. Gang trykkfallet med flaskestørrelsen."],[value*2,"Dette er dobbelt så mye som trykkfallet viser."]]};
  },
  rest(random){
    const d=pick(random,dives),p=pressureAt(d.depth);
    return {params:d,unit:"bar",value:d.end,
      prompt:`Du har ${d.start} bar på en ${d.cylinder}-liters flaske og bruker ${d.rate} liter i minuttet i overflaten. Hva viser manometeret etter ${d.minutes} minutter på ${d.depth} meter? Se bort fra ned- og oppstigning.`,
      explanation:`${d.rate} × ${p} bar × ${d.minutes} min = ${d.rate*p*d.minutes} liter. Det er ${d.drop} bar på ${d.cylinder} liter, så du har ${d.end} bar igjen.`,
      wrong:[[d.start-d.rate*d.minutes/d.cylinder,"Her er trykket på dybden glemt."],[d.start-d.rate*(d.depth/10)*d.minutes/d.cylinder,"Her er trykket fra lufta over vannet glemt."],[d.drop,"Dette er trykket du har brukt, ikke det som er igjen."],[d.end-20,"Dette stemmer ikke med forbruket. Regn liter brukt og del på flaskestørrelsen."]]};
  },
  tid(random){
    const d=pick(random,times),p=pressureAt(d.depth);
    return {params:d,unit:"minutter",value:d.minutes,
      prompt:`Du kan bruke ${d.bar} bar av en ${d.cylinder}-liters flaske. Hvor lenge rekker det på ${d.depth} meter når du bruker ${d.rate} liter i minuttet i overflaten?`,
      explanation:`${d.bar} bar × ${d.cylinder} liter = ${d.bar*d.cylinder} liter. På ${d.depth} meter bruker du ${d.rate*p} liter i minuttet, så det rekker i ${d.minutes} minutter.`,
      wrong:[[d.minutes*p,"Her er trykket på dybden glemt."],[d.bar/(d.rate*p),"Her er bar brukt som om det var liter. Gang først med flaskestørrelsen."],[d.bar*d.cylinder/(d.rate*d.depth/10),"Her er trykket fra lufta over vannet glemt."],[d.minutes/2,"Dette er bare halve tiden."]]};
  },
  snu(random){
    const start=pick(random,[200,210,220,230]),minimum=pick(random,[50,60,70,80]),share=pick(random,[2,3]);
    const {usable,turn}=turnPressure({start,minimum,share}),name=share===2?"halvparten":"en tredel";
    return {params:{start,minimum,share},unit:"bar",value:turn,
      prompt:`Du starter med ${start} bar og har minimumstrykk ${minimum} bar. Dere snur når ${name} av tilgjengelig gass er brukt. Hva er snutrykket, rundet opp til nærmeste 5 bar?`,
      explanation:`Tilgjengelig er ${start} − ${minimum} = ${usable} bar. Snutrykket blir ${start} − ${usable}/${share}, rundet opp til ${turn} bar.`,
      wrong:[[Math.ceil((start-start/share)/5)*5,"Her er minimumstrykket ikke trukket fra før delingen."],[Math.ceil(usable/share/5)*5,"Dette er gassen du kan bruke ut, ikke tallet manometeret skal vise."],[Math.ceil((minimum+usable/share/2)/5)*5,"Så lavt gir ikke nok gass til hjemturen."],[turn-15,"Her snur dere for sent."],[turn+25,"Dette tallet følger ikke av regelen."]]};
  },
  maksdybde(random){
    const percent=pick(random,[28,30,32,34,36,38,40]),limit=pick(random,[1.4,1.6]),o2=percent/100,value=maxDepth(o2,limit);
    return {params:{percent,limit},unit:"meter",value,digits:0,
      prompt:`Hva er maksdybden for nitrox med ${percent} % oksygen når grensen er ${fmt(limit)} bar oksygen? Rund ned til hele meter.`,
      explanation:`${fmt(limit)} / ${fmt(o2,2)} = ${fmt(limit/o2,2)} bar totalt. Trekk fra 1 bar og gang med 10: ${value} meter.`,
      wrong:[[Math.floor(limit/o2*10),"Her er trykket fra lufta over vannet ikke trukket fra."],[maxDepth(o2,limit===1.4?1.6:1.4),"Her er den andre oksygengrensen brukt."],[maxDepth(.21,limit),"Dette er regnet med luft, ikke med blandingen."],[Math.floor(limit/o2),"Dette er trykket i bar, ikke dybden i meter."]]};
  },
  trykk(random){
    const percent=pick(random,[28,32,36,40]),depth=pick(random,[10,15,20,25,30]),o2=percent/100,p=pressureAt(depth),value=oxygenPressure(o2,depth);
    return {params:{percent,depth},unit:"bar",value,digits:2,
      prompt:`Hva er deltrykket av oksygen når du puster nitrox med ${percent} % oksygen på ${depth} meter?`,
      explanation:`Trykket er ${fmt(p)} bar. ${fmt(o2,2)} × ${fmt(p)} = ${fmt(value,2)} bar oksygen.`,
      wrong:[[o2*depth/10,"Her er trykket fra lufta over vannet glemt."],[oxygenPressure(.21,depth),"Dette er oksygentrykket i luft."],[(1-o2)*p,"Dette er deltrykket av nitrogen."],[o2*(p+1),"Her er det regnet med ett bar for mye."]]};
  },
  blanding(random){
    const percent=pick(random,[32,36,40,50]),end=pick(random,[150,180,200,220,230]),o2=percent/100,value=Math.round(blend({target:o2,end}).oxygen);
    return {params:{percent,end},unit:"bar oksygen",value,digits:0,
      prompt:`En tom flaske skal fylles til ${end} bar med ${percent} % oksygen ved å fylle oksygen og toppe med luft. Omtrent hvor mye oksygen fylles først?`,
      explanation:`(${fmt(o2,2)} − 0,21) / 0,79 × ${end} = ${value} bar, rundet til hele bar. Gassen må analyseres etterpå.`,
      wrong:[[o2*end,"Her er lufta som fylles etterpå regnet som uten oksygen."],[(o2-.21)*end,"Her mangler delingen på 0,79."],[(1-o2)*end,"Dette er nitrogentrykket i den ferdige blandingen."],[value+25,"Så mye gir en rikere blanding enn bestilt."]]};
  }
};

/** One question in the format quiz-core takes, and the numbers it was made from. */
export function makeTask(type,seed){
  if(!BUILD[type])throw new Error("Unknown task type");
  const random=seeded(seed),task=BUILD[type](random),digits=task.digits??1;
  const value=round(task.value,digits),used=new Set([fmt(value,digits)]),others=[];
  const add=(candidate,why)=>{
    const number=round(candidate,digits),text=fmt(number,digits);
    if(others.length<3&&number>0&&Number.isFinite(number)&&!used.has(text)){used.add(text);others.push({number,why})}
  };
  for(const [candidate,why] of task.wrong)add(candidate,why);
  // Two mistakes can land on the same number; fill up with plain slips.
  for(let step=1;others.length<3;step++)add(value*(1+step/4),"Regn en gang til, ett ledd om gangen.");
  const answer=Math.floor(random()*4);
  const options=[...others];options.splice(answer,0,{number:value,why:"Dette er riktig."});
  return {
    params:task.params,value,
    question:{id:`calc-${type}-${seed}`,chapter:"regning",prompt:task.prompt,choices:options.map(o=>`${fmt(o.number,digits)} ${task.unit}`),
      answer,explanation:task.explanation,optionExplanations:options.map(o=>o.why)}
  };
}
/** `count` questions that take turns between the types of a set, without the same text twice. */
export function makeTasks(set,count,random=Math.random){
  const types=TASK_TYPES[set],seen=new Set(),out=[],first=Math.floor(random()*types.length);
  for(let tries=0;out.length<count&&tries<count*30;tries++){
    const {question}=makeTask(types[(first+out.length)%types.length],Math.floor(random()*1e9));
    if(!seen.has(question.prompt)){seen.add(question.prompt);out.push(question)}
  }
  return out;
}
