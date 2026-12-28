// Practice for the theory test: choose a set, answer one question at a time, see what is left to learn.
import {partHTML,stageHTML,esc} from "./dive-part.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {normalizeQuiz,createQuizAttempt,answerQuestion,answerMatches,quizScore} from "../viewers/quiz-core.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {recordQuizChoice,clearMistakeBank} from "../viewers/quiz-mistake-bank.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {explainHTML,linkHTML} from "./portal-links.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {FIGURE_OF,figureBoxHTML,createFigures} from "./eksamen-figur.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {SETS,CALC,EXAM_SIZE,GOAL,resourceFor,themesOf,practiceRound,examRound,mistakeRound,themeResults,readProgress,noteAnswer,clearProgress} from "./eksamen-runde.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const MODES={ove:["Øving","Svar og forklaring med en gang."],prove:["Prøve",`${EXAM_SIZE} spørsmål fra alle tema. Resultatet kommer til slutt.`]};

// Where each theme is taught: [page, piece, link text].
const AIR=["planlegg","air","Lufta i flaska"],LEAD=["ovelser","p3","Øktene på P3"];
export const STUDY={
  p2:{utstyr:[["utstyr","","Utstyret"]],teknikk:[["teknikk","","Teknikk"],["ovelser","","Øvelser"]],luft:[AIR],tabell:[["planlegg","terms","Ord du må kunne"]],
    praktisk:[["planlegg","before","Før dere går i vannet"]],forstehjelp:[["forstehjelp","","Førstehjelp"]],regning:[AIR]},
  p3:{dykkeledelse:[LEAD],planlegging:[["planlegg","before","Før dere går i vannet"]],ulykke:[["forstehjelp","","Førstehjelp"]],redning:[["ovelser","p3-dyp-heving","Øvelsen i heving"]],
    dybde:[["teknikk","deep","Dypdykk"]],gassplan:[AIR],navigasjon:[["ovelser","p3-navigasjon","Øvelsen i navigasjon"]],natt:[["teknikk","night","Nattdykk"]],laere:[LEAD],regning:[AIR]},
  gass:{dykk:[["gass","depth","Hvor dypt"]],kompatibel:[["gass","fire","Branntrekanten"]],blanding:[["gass","blend","Deltrykksblanding"]],analyse:[["gass","mark","Analyse og merking"]],regning:[["gass","depth","Hvor dypt"]]}
};

export function pageHTML(){
  return partHTML({id:"eksamen",title:"Øv til eksamen",body:"",stage:stageHTML({id:"eksamen",title:"Øv til eksamen",
    lead:"Spørsmål til teoriprøven for CMAS P2, CMAS P3 og til nitrox og gassblanding. De er laget for øving og er ikke den ekte prøven.",
    tabs:[{id:"runde",label:"Øving",html:'<div class="dy-eksamen-app" data-dy-eksamen><p>Henter spørsmålene.</p></div>',below:'<section class="dy-eksamen-under" data-dy-under hidden></section>'}],
    scene:'<div class="dy-eksamen-scene" data-dy-scene></div>'})});
}

// A round left for a page that explains an answer is still there on the way back.
let kept=null;

export function mount(root){
  const app=root.querySelector("[data-dy-eksamen]"),page=root.querySelector(".dy-page-eksamen"),stage=page.querySelector("[data-dy-stage]");
  const scene=page.querySelector("[data-dy-scene]"),under=page.querySelector("[data-dy-under]");
  let storage=null;
  try{storage=globalThis.localStorage}catch{}
  const progress=readProgress(storage),banks={};
  const choice={set:"p2",mode:"ove",theme:"all"};
  let round=null,alive=true;
  const figures=createFigures();
  // What stands beside the choices before a round: the equipment of the theme.
  const START={all:"dykker",utstyr:"vest",teknikk:"dykker",luft:"pusteventil",tabell:"instrumenter",praktisk:"boye",forstehjelp:"dykker",regning:"pusteventil"};

  // state is "start", "round" or "result"; figure stands to the right, more goes under the first screen.
  const show=(state,html,{figure="",more="",focus=true}={})=>{
    for(const name of ["start","round","result"])stage.classList.toggle(`is-${name}`,name===state);
    app.innerHTML=html;
    under.innerHTML=more;under.hidden=!more;
    scene.innerHTML=figure;
    figures.show(scene.querySelector("[data-figur]"));
    if(!focus)return;
    app.querySelector("[data-focus]")?.focus({preventScroll:true});
    // On a phone the model stands above the question, and both should be in view.
    const top=scene.offsetParent&&scene.firstElementChild?.offsetParent?scene:app;
    if(top.getBoundingClientRect().top<40)top.scrollIntoView({block:"start"});
  };
  const pressed=(name,value,label,note="")=>`<button type="button" class="dy-button" data-${name}="${esc(value)}" aria-pressed="${choice[name]===value}">${esc(label)}${note}</button>`;

  function progressRow(theme){
    const data=banks[choice.set],own=progress[choice.set];
    const sums=theme.id===CALC.id;
    const total=sums?own.sums[1]:data.questions.filter(q=>q.chapter===theme.id).length;
    const right=sums?own.sums[0]:data.questions.filter(q=>q.chapter===theme.id&&own.right[q.id]===1).length;
    const text=sums?(total?`${right} av ${total} svar riktige`:"Ikke prøvd"):`${right} av ${total} riktige`;
    return `<li><span>${esc(theme.title)}</span><span>${text}</span><span class="dy-eksamen-bar" aria-hidden="true"><i style="width:${total?right/total*100:0}%"></i></span></li>`;
  }
  function start(focus=false){
    round=null;
    const data=banks[choice.set],themes=themesOf(data),wrong=mistakeRound(choice.set,data,storage).length;
    if(choice.theme!=="all"&&!themes.some(t=>t.id===choice.theme))choice.theme="all";
    show("start",`<section class="dy-eksamen-start">
      <h2 class="dy-eksamen-hidden" tabindex="-1" data-focus>Velg hva du vil øve på</h2>
      <div class="dy-tabs" role="group" aria-label="Spørsmål">${Object.entries(SETS).map(([id,name])=>`<button type="button" data-set="${id}" aria-pressed="${choice.set===id}">${esc(name)}</button>`).join("")}</div>
      <fieldset><legend>Måte</legend><div class="dy-eksamen-row">${Object.entries(MODES).map(([id,[name]])=>pressed("mode",id,name)).join("")}</div><p>${MODES[choice.mode][1]}</p></fieldset>
      ${choice.mode==="ove"?`<fieldset><legend>Tema</legend><div class="dy-eksamen-row">${[{id:"all",title:"Alle tema"},...themes].map(t=>pressed("theme",t.id,t.title)).join("")}</div></fieldset>`:""}
      <div class="dy-eksamen-row"><button type="button" class="dy-button is-main dy-eksamen-go" data-act="start">${choice.mode==="prove"?"Start prøven":"Start øvingen"}</button>
      ${wrong?`<button type="button" class="dy-button" data-act="mistakes">Øv på feilene dine (${wrong})</button>`:""}</div>
    </section>`,{focus,
      figure:figureBoxHTML(choice.set==="gass"?"vest":START[choice.mode==="ove"?choice.theme:"all"]||"dykker"),
      more:`<div class="dy-eksamen-progress"><h2>Framgang, ${esc(SETS[choice.set])}</h2>
      <p>Et spørsmål teller som riktig når du svarte riktig sist du fikk det. Framgangen lagres bare i denne nettleseren.</p>
      <ul>${themes.map(progressRow).join("")}</ul>
      <button type="button" class="dy-button" data-act="clear">Nullstill framgangen</button></div>`});
  }

  function begin(questions,mode){
    if(!questions.length)return start(true);
    const quiz=normalizeQuiz({title:SETS[choice.set],questions});
    round={set:choice.set,mode,quiz,attempt:createQuizAttempt(quiz),at:0,picked:null};
    question();
  }
  function question(){
    const {quiz,at,mode}=round,item=quiz.questions[at],data=banks[round.set];
    const theme=themesOf(data).find(t=>t.id===item.chapter)?.title||"";
    // A question about no particular thing keeps the equipment of its theme beside it.
    const figure=FIGURE_OF[item.id]||[round.set==="gass"?"vest":START[item.chapter]||"dykker"];
    show("round",`<section class="dy-eksamen-card">
      <p class="dy-eksamen-count"><span>Spørsmål ${at+1} av ${quiz.questions.length}</span><span>${esc(theme)}</span></p>
      <div class="dy-eksamen-bar" aria-hidden="true"><i style="width:${at/quiz.questions.length*100}%"></i></div>
      <h2 tabindex="-1" data-focus>${esc(item.prompt)}</h2>
      <ol class="dy-eksamen-choices">${item.choices.map((text,i)=>`<li><button type="button" data-choice="${i}" aria-pressed="false"><b>${i+1}</b><span>${esc(text)}</span><em></em></button></li>`).join("")}</ol>
      <div class="dy-eksamen-feedback" aria-live="polite"></div>
      <div class="dy-eksamen-row"><button type="button" class="dy-button is-main" data-act="next" disabled>${at+1===quiz.questions.length?"Se resultatet":"Neste"}</button>
        <button type="button" class="dy-button" data-act="stop">Avslutt</button></div>
      <p class="dy-eksamen-keys">Tastene 1 til 4 velger svar. Enter går videre.${mode==="prove"?" Du kan bytte svar før du går videre.":""}</p>
    </section>`,{figure:figureBoxHTML(...figure)});
  }
  function commit(value){
    const {at,quiz,set}=round,item=quiz.questions[at];
    round.attempt=answerQuestion(quiz,round.attempt,at,value);
    recordQuizChoice(resourceFor(set),item,value,storage);
    noteAnswer(progress,set,item,answerMatches(item,value),storage);
  }
  function pick(value){
    const item=round?.quiz.questions[round.at];
    if(!item||value<0||value>=item.choices.length)return;
    if(round.mode==="ove"&&round.picked!==null)return;
    round.picked=value;
    const buttons=[...app.querySelectorAll("[data-choice]")],next=app.querySelector('[data-act="next"]');
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===value)));
    next.disabled=false;
    if(round.mode==="prove")return;
    commit(value);figures.light();
    const right=value===item.answer;
    buttons.forEach((button,i)=>{
      button.setAttribute("aria-disabled","true");
      if(i===item.answer){button.classList.add("is-right");button.querySelector("em").textContent="Riktig svar"}
      else if(i===value){button.classList.add("is-wrong");button.querySelector("em").textContent="Ditt svar"}
    });
    app.querySelector(".dy-eksamen-feedback").innerHTML=`<h3>${right?"Riktig":"Ikke riktig"}</h3>
      ${right?"":`<p>${esc(item.optionExplanations[value])}</p>`}<p>${esc(item.explanation)}</p>${right?"":explainHTML(item.id)}
      <details><summary>Om de andre svarene</summary><ul>${item.choices.map((text,i)=>i===item.answer?"":`<li><strong>${esc(text)}</strong> ${esc(item.optionExplanations[i])}</li>`).join("")}</ul></details>`;
    next.focus({preventScroll:true});
    next.scrollIntoView({block:"nearest"});
  }
  function next(){
    if(!round||round.picked===null)return;
    if(round.mode==="prove")commit(round.picked);
    round.picked=null;
    if(++round.at<round.quiz.questions.length)question();else result();
  }
  function result(){
    const {quiz,attempt,set,mode}=round,score=quizScore(quiz,attempt);
    const themes=themeResults(quiz,attempt,themesOf(banks[set]));
    const missed=quiz.questions.flatMap((q,i)=>answerMatches(q,attempt.answers[i])?[]:[{q,given:attempt.answers[i]}]);
    round=null;
    const goal=mode!=="prove"?"":score.correct*100>=GOAL*score.total?`Du er over målet på ${GOAL} %.`:`Målet er ${GOAL} %. Øv på temaene med flest feil.`;
    // The weakest themes first: what is under the goal, with a way to practise it and to read about it.
    const weak=themes.filter(t=>t.percent<GOAL).sort((a,b)=>a.percent-b.percent);
    const practise=weak.length?`<h3>Dette bør du øve på</h3><ul class="dy-eksamen-weak">${weak.map(t=>`<li><p><strong>${esc(t.title)}</strong> <span>${t.correct} av ${t.total}</span></p>
        <p><button type="button" class="dy-button" data-practise="${esc(t.id)}">Øv på temaet</button>${(STUDY[set][t.id]||[]).map(([part,del,name])=>linkHTML(part,del,name)).join("")}</p></li>`).join("")}</ul>`
      :`<p>Du har minst ${GOAL} % riktig i alle temaene i denne runden.</p>`;
    show("result",`<section class="dy-eksamen-result">
      <h2 tabindex="-1" data-focus>${score.correct} av ${score.total} riktige, ${score.percent} %</h2>
      ${goal?`<p>${goal} Et øvingsresultat sier ikke om du er klar til å dykke.</p>`:""}
      ${practise}
      <div class="dy-eksamen-row"><button type="button" class="dy-button is-main" data-act="home">Tilbake til valgene</button>
      ${missed.length?'<button type="button" class="dy-button" data-act="mistakes">Øv på feilene dine</button>':""}</div>
    </section>`,{figure:figureBoxHTML(set==="gass"?"vest":START[weak[0]?.id]||"dykker"),
      more:`<div class="dy-eksamen-themes"><h2>Temaene</h2><ul>${themes.map(t=>`<li><span>${esc(t.title)}</span><span>${t.correct} av ${t.total}</span><span class="dy-eksamen-bar" aria-hidden="true"><i style="width:${t.percent}%"></i></span></li>`).join("")}</ul></div>
    ${missed.length?`<div class="dy-eksamen-missed"><h2>Dette svarte du feil på</h2>${missed.map(({q,given})=>`<article>
      <h3>${esc(q.prompt)}</h3><p>Ditt svar: ${esc(q.choices[given]??"ikke besvart")}</p><p><strong>Riktig: ${esc(q.choices[q.answer])}</strong></p><p>${esc(q.explanation)}</p>${explainHTML(q.id)}</article>`).join("")}</div>`:""}`});
  }

  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button||!page.contains(button))return;
    const {set,mode,theme,practise,choice:picked,act}=button.dataset;
    if(picked!==undefined)return pick(Number(picked));
    const name=set?"set":mode?"mode":theme?"theme":null;
    if(name){
      choice[name]=set||mode||theme;start();
      return app.querySelector(`[data-${name}="${choice[name]}"]`)?.focus({preventScroll:true});
    }
    const data=banks[choice.set];
    if(practise){choice.mode="ove";choice.theme=practise;return begin(practiceRound(choice.set,data,practise,progress[choice.set].right),"ove")}
    if(act==="start")begin(choice.mode==="prove"?examRound(choice.set,data):practiceRound(choice.set,data,choice.theme,progress[choice.set].right),choice.mode);
    else if(act==="mistakes")begin(mistakeRound(choice.set,data,storage),"ove");
    else if(act==="next")next();
    else if(act==="stop"||act==="home")start(true);
    else if(act==="clear"&&globalThis.confirm("Nullstille framgang og feil for dette settet?")){
      clearProgress(progress,choice.set,storage);clearMistakeBank(resourceFor(choice.set),storage);start(true);
    }
  };
  const keys=event=>{
    if(!round||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
    if(/^[1-4]$/.test(event.key)){event.preventDefault();pick(Number(event.key)-1);return}
    if(event.key!=="Enter")return;
    // A focused button handles Enter itself, except the answer already chosen in a test.
    const control=event.target.closest?.("button,a,summary,input,select,textarea");
    if(control&&!(round.mode==="prove"&&Number(control.dataset.choice)===round.picked))return;
    event.preventDefault();next();
  };
  page.addEventListener("click",click);document.addEventListener("keydown",keys);

  Promise.all(Object.keys(SETS).map(async set=>{
    const response=await fetch(`./${resourceFor(set).path}`);
    if(!response.ok)throw new Error(String(response.status));
    banks[set]=await response.json();
  })).then(()=>{
    if(!alive)return;
    const back=kept;kept=null;
    if(!back)return start();
    ({round}=back);Object.assign(choice,back.choice);
    // An answer already given is counted, so go on to the next question.
    if(round.mode==="ove"&&round.picked!==null){round.picked=null;if(++round.at>=round.quiz.questions.length)return result()}
    round.picked=null;question();
  }).catch(()=>{
    if(alive)app.innerHTML="<p>Klarte ikke å hente spørsmålene. Sjekk nettet og last siden på nytt.</p>";
  });
  return ()=>{if(round)kept={round,choice:{...choice}};alive=false;figures.stop();page.removeEventListener("click",click);document.removeEventListener("keydown",keys)};
}
