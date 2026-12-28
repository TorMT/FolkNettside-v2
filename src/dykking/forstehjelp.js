// #/dykking/forstehjelp: the emergency number and the three choices first, then one tab for each thing
// to do. Everything reads without the scene; one WebGL scene moves to the tab that is shown.
import {partHTML,stageHTML,bindTabs,esc,reducedMotion} from "./dive-part.js?v=26aac752a8980b550002c8b2546956192624adba";
import * as D from "./forstehjelp-data.js?v=26aac752a8980b550002c8b2546956192624adba";

const CHOICES=[["hlr","Puster ikke"],["syk","Puster, men er syk etter dykk"],["vann","Panikk eller nesten-drukning i vannet"]];
const call=()=>`<a class="dy-forstehjelp-call" href="tel:113">Ring 113</a>`;
const items=list=>`<ul>${list.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>`;
const link=([id,text])=>`<button type="button" class="dy-forstehjelp-link" data-go-part="${id}">${esc(text)}</button>`;
const bigSteps=list=>`<ol class="dy-forstehjelp-big">${list.map(step=>`<li><strong>${esc(step.name)}</strong><span>${esc(step.text)}</span>${step.link?link(step.link):""}</li>`).join("")}</ol>`;

const slotHTML=(id,label)=>`<div class="dy-forstehjelp-slot" data-slot="${id}" role="img" aria-label="${esc(label)}"></div>`;

/** A guide whose steps drive the scene: heading and list, then the slot the scene moves into. */
function guideHTML(id,steps,label,head=""){
  return `<div class="dy-forstehjelp-guide" data-guide="${id}">
    <div>${head}<ol class="dy-forstehjelp-steps">${steps.map((step,i)=>`<li><button type="button" data-step="${i}" aria-pressed="${i===0}"><strong>${esc(step.name)}</strong></button><p>${esc(step.text)}</p></li>`).join("")}</ol></div>
    <div class="dy-forstehjelp-show">
      ${slotHTML(id,label)}
      <div class="dy-forstehjelp-controls"><button type="button" data-move="-1">Forrige</button><p data-where></p><button type="button" data-move="1">Neste</button></div>
      <p class="dy-forstehjelp-now" aria-hidden="true" data-now></p>
    </div></div>`;
}

const metronome=`<div class="dy-forstehjelp-beat">
  <span class="dy-forstehjelp-light" aria-hidden="true" data-light></span>
  <p><strong data-count>${D.HLR.rate} i minuttet</strong></p>
  <button type="button" data-beat aria-pressed="false">Start takten</button>
  <button type="button" data-sound aria-pressed="false">Lyd av</button>
</div>`;

const calculator=`<form class="dy-forstehjelp-calc" data-calc>
  <h3>Hvor lenge varer flaska?</h3>
  <label>Størrelse i liter <input name="size" type="number" inputmode="decimal" min="0" step="0.1" value="2"></label>
  <label>Trykk i bar <input name="bar" type="number" inputmode="numeric" min="0" step="1" value="200"></label>
  <label>Liter i minuttet <input name="flow" type="number" inputmode="numeric" min="1" step="1" value="15"></label>
  <p role="status" data-minutes></p>
  <p class="dy-forstehjelp-soft">Regnestykket er størrelse × trykk ÷ flow. Med demandventil varer flaska lenger, fordi den bare gir ved innpust.</p>
</form>`;

// "I vannet" has no tab of its own to begin with; its choice at the top opens it.
const TABS=[["hlr","HLR"],["sideleie","Sideleie"],["oksygen","Oksygen"],["syk","Syk etter dykk"],["vann","I vannet"],["annet","Grunnleggende"],["alarm","Alarmkort"]];

export function pageHTML(){
  const panels={
    hlr:`<section id="dy-forstehjelp-hlr">${guideHTML("hlr",D.HLR_STEPS,"Animasjon av hjerte- og lungeredning på øvingsdukke",
      `<h2 tabindex="-1">HLR på voksen</h2><p>Trykk på et steg for å se det på en øvingsdukke.</p>${metronome}`)}</section>`,
    sideleie:`<section id="dy-forstehjelp-sideleie">${guideHTML("side",D.SIDE_STEPS,"Animasjon av stabilt sideleie",
      `<h2 tabindex="-1">Sideleie</h2><p>Til en som ikke reagerer, men puster normalt. Kan nakken være skadet, hold hodet rett og dra haken godt fram.</p>`)}</section>`,
    oksygen:`<section id="dy-forstehjelp-oksygen"><h2 tabindex="-1">Oksygenkofferten</h2>
      <p>Nødoksygen er førstehjelpen ved alle dykkeskader. Lær kofferten på et kurs før du trenger den.</p>
      <div class="dy-forstehjelp-tabs" role="group" aria-label="Velg guide">${[["kit","Hva er hva"],["flow","Reservoarmaske"],["demand","Demandventil"]].map(([id,text],i)=>`<button type="button" data-o2="${id}" aria-pressed="${i===0}">${text}</button>`).join("")}</div>
      <div data-o2-body="kit">${guideHTML("kit",D.KIT,"Delene i oksygenkofferten")}</div>
      <div data-o2-body="flow" hidden>${guideHTML("flow",D.FLOW_STEPS,"Animasjon av oksygen med reservoarmaske")}</div>
      <div data-o2-body="demand" hidden>${guideHTML("demand",D.DEMAND_STEPS,"Animasjon av oksygen med demandventil")}</div>
      <p>${esc(D.MASK_NOTE)}</p>${calculator}</section>`,
    syk:`<section id="dy-forstehjelp-syk" class="dy-forstehjelp-guide">
      <div><h2 tabindex="-1">Syk etter dykk</h2>${bigSteps(D.SYK)}</div>
      <div class="dy-forstehjelp-show">${slotHTML("syk","Animasjon av en liggende person som får oksygen")}</div></section>
    <section id="dy-forstehjelp-trykk"><h2 tabindex="-1">Trykkfallssyke og lungesprekk</h2>
      <p>Mistenk det ved alle plager det første døgnet etter dykk, også om computer og tabell var fulgt. Førstehjelpen er den samme for begge.</p>
      <div class="dy-forstehjelp-cols"><div><h3>Trykkfallssyke</h3>${items(D.SIGNS)}</div><div><h3>Lungesprekk</h3>${items(D.LUNG)}</div></div>
      <h3>Gjør dette</h3>${bigSteps(D.SYK)}
      <p>Drikke kan gis til en som er helt våken og ikke kvalm. Ikke til en i sjokk.</p>
      <h3>Dette sier du til 113 og dykkelegen</h3>${items(D.SAY)}
      <h3>Enkel sjekk av nervesystemet</h3>
      <p>Skriv ned klokkeslett og svar, og gjenta senere. Ikke utsett transporten for å bli ferdig.</p>
      <ol class="dy-forstehjelp-neuro">${D.NEURO.map(([name,text],i)=>`<li><label><input type="checkbox" data-neuro="${i}"><span><strong>${esc(name)}.</strong> ${esc(text)}</span></label></li>`).join("")}</ol></section>`,
    vann:`<section id="dy-forstehjelp-vann" class="dy-forstehjelp-guide">
      <div><h2 tabindex="-1">I vannet</h2>${bigSteps(D.VANN)}</div>
      <div class="dy-forstehjelp-show">${slotHTML("vann","Animasjon av det du gjør når personen er oppe")}
        <div class="dy-forstehjelp-tabs" role="group" aria-label="Når personen er oppe">${[["blas",D.VANN[4].name],["side",D.VANN[5].name]].map(([id,text],i)=>`<button type="button" data-up="${id}" aria-pressed="${i===0}">${esc(text)}</button>`).join("")}</div></div></section>`,
    annet:`<section id="dy-forstehjelp-annet"><h2 tabindex="-1">Annet du bør kunne</h2>
      ${D.BASICS.map(item=>`<details class="dy-forstehjelp-more" id="dy-forstehjelp-${item.id}"><summary>${esc(item.name)}</summary>${item.call?`<p class="dy-forstehjelp-warn">${esc(item.call)}</p>`:""}${items(item.list)}</details>`).join("")}
      <p>Har du stått i en alvorlig hendelse, kan du få oppfølging på telefon <a href="tel:02415">02415</a>.</p></section>`,
    alarm:`<section id="dy-forstehjelp-alarm"><h2 tabindex="-1">Alarmkort</h2>
      <p>Fyll ut før dykket. Det lagres bare i denne nettleseren.</p>
      <form class="dy-forstehjelp-card" data-card>
        <p class="dy-forstehjelp-print">Nødnummer 113. Si «dykkerulykke» og be om dykkelege.</p>
        ${D.CARD.map(([id,name])=>`<label>${esc(name)}<input name="${id}" autocomplete="off"></label>`).join("")}
        <div><button type="button" data-print>Skriv ut kortet</button> <button type="reset">Tøm kortet</button></div>
      </form></section>`};
  const stage=stageHTML({id:"forstehjelp",title:"Førstehjelp",
    actions:`<div class="dy-forstehjelp-top">${call()}
      <div class="dy-forstehjelp-choices">${CHOICES.map(([id,text])=>`<button type="button" data-choice="${id}" aria-pressed="false">${esc(text)}</button>`).join("")}</div></div>`,
    tabs:TABS.map(([id,label])=>({id,label,html:panels[id]}))});
  return partHTML({id:"forstehjelp",title:"Førstehjelp",stage,body:`
    <a class="dy-forstehjelp-call dy-forstehjelp-float" href="tel:113" data-float hidden>Ring 113</a>
    <section id="dy-forstehjelp-kilder"><h2>Kilder</h2>
      <p>Siden erstatter ikke førstehjelpskurs eller oksygenkurs. Rådene fra 113 går foran det som står her. Kildene ble lest 27. desember 2026. Har du åpnet siden med nett, finnes teksten også uten nett etterpå.</p>
      <ul class="dy-forstehjelp-sources">${D.SOURCES.map(([name,url])=>`<li><a href="${esc(url)}" rel="noopener" target="_blank">${esc(name)}</a></li>`).join("")}</ul></section>`});
}

const CARD_KEY="folknettside.dykking.alarmkort";
const GUIDES={hlr:D.HLR_STEPS,side:D.SIDE_STEPS,kit:D.KIT,flow:D.FLOW_STEPS,demand:D.DEMAND_STEPS};

export function mount(root,{del=""}={}){
  const page=root.querySelector(".dy-page"),one=sel=>page.querySelector(sel),all=sel=>[...page.querySelectorAll(sel)];
  const at=Object.fromEntries(Object.keys(GUIDES).map(id=>[id,0]));
  let dead=false,engine=null,making=null,shown="",timer=0,audio=null,sound=false,beats=0;

  // ---- The one scene: it lives in the slot of the guide that is most on screen. ----
  const stage=document.createElement("div");
  stage.className="dy-forstehjelp-stage";
  stage.innerHTML='<canvas tabindex="0" aria-label="3D-bilde. Dra eller bruk piltastene for å snu."></canvas><div class="dy-forstehjelp-tags" data-tags aria-hidden="true"></div><p role="status" data-status></p>';
  const status=stage.querySelector("[data-status]"),canvas=stage.querySelector("canvas");
  let afterWater="blas";
  const frameOf=id=>{
    // The two tabs without a step list: lying flat on oxygen, and what comes after the water.
    if(id==="syk")return {kind:"o2",...D.FLOW_STEPS.at(-1).o2,look:[]};
    if(id==="vann")return afterWater==="side"?{kind:"side",...D.SIDE_STEPS.at(-1).side}:{kind:"hlr",pose:"blas"};
    const step=GUIDES[id][at[id]];
    if(id==="hlr")return {kind:"hlr",pose:step.scene};
    if(id==="side")return {kind:"side",...step.side};
    if(id==="kit")return {kind:"kit",look:[step.id]};
    return {kind:"o2",look:step.look,...step.o2};
  };
  async function scene(){
    if(!shown)return;
    try{
      if(!engine){
        status.textContent="Laster 3D-bildet …";
        making||=import("./forstehjelp-3d.js?v=26aac752a8980b550002c8b2546956192624adba").then(({createScene})=>createScene(canvas,{labels:stage.querySelector("[data-tags]"),names:D.KIT}));
        const made=await making;
        if(dead){made.dispose();return}
        engine=made;status.textContent="";stage.classList.add("is-live");
      }
      engine.show(frameOf(shown),{instant:reducedMotion()});
    }catch(error){
      console.warn("3D scene unavailable",error);
      status.textContent="3D-bildet kan ikke vises her. Teksten sier det samme.";
    }
  }
  function place(id){
    if(id===shown)return;
    shown=id;
    if(!id)return;
    one(`[data-slot="${id}"]`).append(stage);
    engine?.resize();scene();
  }
  function step(id,index){
    const steps=GUIDES[id];
    at[id]=Math.max(0,Math.min(steps.length-1,index));
    const guide=one(`[data-guide="${id}"]`);
    for(const button of guide.querySelectorAll("[data-step]"))button.setAttribute("aria-pressed",String(Number(button.dataset.step)===at[id]));
    guide.querySelector("[data-where]").textContent=`${at[id]+1} av ${steps.length}`;
    const now=steps[at[id]],title=document.createElement("strong");
    title.textContent=now.name;
    guide.querySelector("[data-now]").replaceChildren(title," ",now.text);
    const [prev,next]=guide.querySelectorAll("[data-move]");
    prev.disabled=at[id]===0;next.disabled=at[id]===steps.length-1;
  }
  Object.keys(GUIDES).forEach(id=>step(id,0));
  // ---- The beat for the compressions. Silent until asked for. ----
  const light=one("[data-light]"),count=one("[data-count]"),beatButton=one("[data-beat]"),soundButton=one("[data-sound]");
  const rest=`${D.HLR.rate} i minuttet`;
  function click(accent){
    if(!sound||!audio)return;
    const tone=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    tone.frequency.value=accent?1320:880;gain.gain.setValueAtTime(.4,now);gain.gain.exponentialRampToValueAtTime(.001,now+.07);
    tone.connect(gain).connect(audio.destination);tone.start(now);tone.stop(now+.08);
  }
  function stopBeat(){clearInterval(timer);timer=0;beats=0;light.classList.remove("is-on");count.textContent=rest;beatButton.textContent="Start takten";beatButton.setAttribute("aria-pressed","false")}
  function startBeat(){
    beatButton.textContent="Stopp takten";beatButton.setAttribute("aria-pressed","true");
    const tick=()=>{
      const n=beats++%D.HLR.push+1;
      count.textContent=`Trykk ${n} av ${D.HLR.push}${n===D.HLR.push?", så 2 innblåsninger":""}`;
      light.classList.add("is-on");setTimeout(()=>light.classList.remove("is-on"),130);click(n===1);
      // Room for the two breaths before the next round.
      if(n===D.HLR.push){clearInterval(timer);timer=setTimeout(()=>{if(!dead){tick();timer=setInterval(tick,60000/D.HLR.rate)}},4000)}
    };
    tick();timer=setInterval(tick,60000/D.HLR.rate);
  }

  // ---- Alarm card, kept in this browser only. ----
  const card=one("[data-card]");
  try{const kept=JSON.parse(localStorage.getItem(CARD_KEY)||"{}");for(const [id] of D.CARD)if(typeof kept[id]==="string")card.elements[id].value=kept[id]}catch{/* storage may be closed */}
  const keep=()=>{try{localStorage.setItem(CARD_KEY,JSON.stringify(Object.fromEntries(D.CARD.map(([id])=>[id,card.elements[id].value]))))}catch{/* storage may be closed */}};
  const calc=one("[data-calc]");
  const count_=()=>{
    const read=name=>Number(String(calc.elements[name].value).replace(",","."));
    const time=D.minutes(read("size"),read("bar"),read("flow"));
    one("[data-minutes]").textContent=time?`Omtrent ${time} minutter. Skaff mer før den går tom.`:"Fyll inn alle tre tallene.";
  };
  count_();

  let o2="kit",tabs=null;
  const slotOf=tab=>({hlr:"hlr",sideleie:"side",oksygen:o2,syk:"syk",vann:"vann"})[tab]||"";
  // A piece of a tab, or a tab: open it, and move the reader and the focus there.
  function goPart(id,move=true){
    const target=one(`#dy-forstehjelp-${id}`);
    if(!target)return;
    const tab=target.closest("[data-dy-of]")?.dataset.dyOf;
    if(tab&&tab!==tabs.tab)tabs.select(tab);
    if(target.matches("details"))target.open=true;
    if(!move)return;
    target.scrollIntoView({block:"start"});
    target.querySelector("h2,summary")?.focus({preventScroll:true});
  }
  const onClick=event=>{
    const button=event.target.closest("button");
    if(!button)return;
    const d=button.dataset,guide=button.closest("[data-guide]")?.dataset.guide;
    if(d.choice){tabs.select(d.choice);goPart(d.choice)}
    else if(d.goPart)goPart(d.goPart);
    else if(d.up){
      afterWater=d.up;
      for(const other of all("[data-up]"))other.setAttribute("aria-pressed",String(other===button));
      scene();
    }
    else if(guide&&(d.step!==undefined||d.move)){
      step(guide,d.move?at[guide]+Number(d.move):Number(d.step));
      if(shown===guide)scene();else place(guide);
      // On a phone the scene is under the list, so bring it into view when a step is picked.
      if(d.step!==undefined&&matchMedia("(max-width: 860px)").matches)one(`[data-slot="${guide}"]`).scrollIntoView({block:"start"});
    }else if(d.o2){
      for(const other of all("[data-o2]"))other.setAttribute("aria-pressed",String(other===button));
      for(const body of all("[data-o2-body]"))body.hidden=body.dataset.o2Body!==d.o2;
      o2=d.o2;place(o2);
    }else if("beat" in d){if(timer)stopBeat();else startBeat()}
    else if("sound" in d){
      sound=!sound;
      if(sound){const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(Context){audio||=new Context();audio.resume()}}
      soundButton.textContent=sound?"Lyd på":"Lyd av";soundButton.setAttribute("aria-pressed",String(sound));
    }else if("print" in d){
      document.body.classList.add("dy-forstehjelp-printing");
      addEventListener("afterprint",()=>document.body.classList.remove("dy-forstehjelp-printing"),{once:true});
      print();
    }
  };
  let drag=null;
  const down=event=>{drag={x:event.clientX,y:event.clientY}};
  const moveDrag=event=>{if(drag&&engine){engine.turn(event.clientX-drag.x,event.clientY-drag.y);down(event)}};
  const up=()=>{drag=null};
  const keys=event=>{
    const way={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[event.key];
    if(way&&engine){event.preventDefault();engine.turn(...way)}
  };
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",moveDrag);
  canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("keydown",keys);
  page.addEventListener("click",onClick);
  card.addEventListener("input",keep);
  card.addEventListener("reset",()=>setTimeout(keep));
  card.addEventListener("submit",event=>event.preventDefault());
  calc.addEventListener("input",count_);calc.addEventListener("submit",event=>event.preventDefault());
  const resize=()=>engine?.resize();
  addEventListener("resize",resize);
  // First aid always opens on the same tab: nobody should land on the alarm card in an emergency.
  tabs=bindTabs(root,{del,remember:false,onChange:id=>{
    for(const button of all("[data-choice]"))button.setAttribute("aria-pressed",String(button.dataset.choice===id));
    if(id!=="hlr")stopBeat();
    place(slotOf(id));
  }});
  // At the first view no choice is made yet, so none is marked.
  if(!del)for(const button of all("[data-choice]"))button.setAttribute("aria-pressed","false");
  if(del)goPart(del,false);
  // One "Ring 113" in sight at all times: the one at the top, or the one that stays when it has scrolled away.
  const float=one("[data-float]");
  const calls=new IntersectionObserver(entries=>{float.hidden=entries.at(-1).isIntersecting},{rootMargin:"-58px 0px 0px 0px"});
  calls.observe(one(".dy-forstehjelp-top .dy-forstehjelp-call"));

  return ()=>{
    dead=true;stopBeat();calls.disconnect();tabs.destroy();removeEventListener("resize",resize);page.removeEventListener("click",onClick);
    document.body.classList.remove("dy-forstehjelp-printing");
    audio?.close();engine?.dispose();
  };
}
