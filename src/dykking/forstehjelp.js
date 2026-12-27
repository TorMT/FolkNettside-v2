// #/dykking/forstehjelp: the emergency choices first, then resuscitation, oxygen, diving injuries and the
// rest. Everything reads without the scene; one WebGL scene moves to whichever section is on screen.
import {partHTML,esc,reducedMotion} from "./dive-part.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as D from "./forstehjelp-data.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

const CHOICES=[["hlr","Puster ikke"],["syk","Puster, men er syk etter dykk"],["vann","Panikk eller nesten-drukning i vannet"]];
const call=()=>`<a class="dy-forstehjelp-call" href="tel:113">Ring 113</a>`;
const items=list=>`<ul>${list.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>`;
const link=([id,text])=>`<button type="button" class="dy-forstehjelp-link" data-go-part="${id}">${esc(text)}</button>`;
const bigSteps=list=>`<ol class="dy-forstehjelp-big">${list.map(step=>`<li><strong>${esc(step.name)}</strong><span>${esc(step.text)}</span>${step.link?link(step.link):""}</li>`).join("")}</ol>`;

/** A guide whose steps drive the scene: the list, then the slot the scene moves into. */
function guideHTML(id,steps,label){
  return `<div class="dy-forstehjelp-guide" data-guide="${id}">
    <ol class="dy-forstehjelp-steps">${steps.map((step,i)=>`<li><button type="button" data-step="${i}" aria-pressed="${i===0}"><strong>${esc(step.name)}</strong></button><p>${esc(step.text)}</p></li>`).join("")}</ol>
    <div class="dy-forstehjelp-show">
      <div class="dy-forstehjelp-slot" data-slot="${id}" role="img" aria-label="${esc(label)}"></div>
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

export function pageHTML(){
  return partHTML({id:"forstehjelp",title:"Førstehjelp",lead:"",stage:`<header class="dy-forstehjelp-top">
      <h1>Førstehjelp</h1>${call()}
      <div class="dy-forstehjelp-choices">${CHOICES.map(([id,text])=>`<button type="button" data-choice="${id}"${id==="hlr"?"":' aria-expanded="false"'}>${esc(text)}</button>`).join("")}</div>
    </header>`,body:`
    <div class="dy-forstehjelp-panel" id="dy-forstehjelp-syk" data-panel="syk" hidden><h2 tabindex="-1">Syk etter dykk</h2>${call()}${bigSteps(D.SYK)}</div>
    <div class="dy-forstehjelp-panel" id="dy-forstehjelp-vann" data-panel="vann" hidden><h2 tabindex="-1">I vannet</h2>${call()}${bigSteps(D.VANN)}</div>
    <section id="dy-forstehjelp-hlr"><h2 tabindex="-1">HLR på voksen</h2>${call()}
      <p>Trykk på et steg for å se det på en øvingsdukke.</p>${metronome}${guideHTML("hlr",D.HLR_STEPS,"Animasjon av hjerte- og lungeredning på øvingsdukke")}</section>
    <section id="dy-forstehjelp-sideleie"><h2 tabindex="-1">Sideleie</h2>
      <p>Til en som ikke reagerer, men puster normalt. Kan nakken være skadet, hold hodet rett og dra haken godt fram.</p>${guideHTML("side",D.SIDE_STEPS,"Animasjon av stabilt sideleie")}</section>
    <section id="dy-forstehjelp-oksygen"><h2 tabindex="-1">Oksygenkofferten</h2>
      <p>Nødoksygen er førstehjelpen ved alle dykkeskader. Lær kofferten på et kurs før du trenger den.</p>
      <div class="dy-forstehjelp-tabs" role="group" aria-label="Velg guide">${[["kit","Hva er hva"],["flow","Reservoarmaske"],["demand","Demandventil"]].map(([id,text],i)=>`<button type="button" data-o2="${id}" aria-pressed="${i===0}">${text}</button>`).join("")}</div>
      <div data-o2-body="kit">${guideHTML("kit",D.KIT,"Delene i oksygenkofferten")}</div>
      <div data-o2-body="flow" hidden>${guideHTML("flow",D.FLOW_STEPS,"Animasjon av oksygen med reservoarmaske")}</div>
      <div data-o2-body="demand" hidden>${guideHTML("demand",D.DEMAND_STEPS,"Animasjon av oksygen med demandventil")}</div>
      <p>${esc(D.MASK_NOTE)}</p>${calculator}</section>
    <section id="dy-forstehjelp-trykk"><h2 tabindex="-1">Trykkfallssyke og lungesprekk</h2>
      <p>Mistenk det ved alle plager det første døgnet etter dykk, også om computer og tabell var fulgt. Førstehjelpen er den samme for begge.</p>
      <div class="dy-forstehjelp-cols"><div><h3>Trykkfallssyke</h3>${items(D.SIGNS)}</div><div><h3>Lungesprekk</h3>${items(D.LUNG)}</div></div>
      <h3>Gjør dette</h3>${bigSteps(D.SYK)}
      <p>Drikke kan gis til en som er helt våken og ikke kvalm. Ikke til en i sjokk.</p>
      <h3>Dette sier du til 113 og dykkelegen</h3>${items(D.SAY)}
      <h3>Enkel sjekk av nervesystemet</h3>
      <p>Skriv ned klokkeslett og svar, og gjenta senere. Ikke utsett transporten for å bli ferdig.</p>
      <ol class="dy-forstehjelp-neuro">${D.NEURO.map(([name,text],i)=>`<li><label><input type="checkbox" data-neuro="${i}"><span><strong>${esc(name)}.</strong> ${esc(text)}</span></label></li>`).join("")}</ol></section>
    <section id="dy-forstehjelp-annet"><h2 tabindex="-1">Annet du bør kunne</h2>
      ${D.BASICS.map(item=>`<details class="dy-forstehjelp-more" id="dy-forstehjelp-${item.id}"><summary>${esc(item.name)}</summary>${item.call?`<p class="dy-forstehjelp-warn">${esc(item.call)}</p>`:""}${items(item.list)}</details>`).join("")}
      <p>Har du stått i en alvorlig hendelse, kan du få oppfølging på telefon <a href="tel:02415">02415</a>.</p></section>
    <section id="dy-forstehjelp-alarm"><h2 tabindex="-1">Alarmkort</h2>
      <p>Fyll ut før dykket. Det lagres bare i denne nettleseren.</p>
      <form class="dy-forstehjelp-card" data-card>
        <p class="dy-forstehjelp-print">Nødnummer 113. Si «dykkerulykke» og be om dykkelege.</p>
        ${D.CARD.map(([id,name])=>`<label>${esc(name)}<input name="${id}" autocomplete="off"></label>`).join("")}
        <div><button type="button" data-print>Skriv ut kortet</button> <button type="reset">Tøm kortet</button></div>
      </form></section>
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
  const frameOf=id=>{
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
        making||=import("./forstehjelp-3d.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75").then(({createScene})=>createScene(canvas,{labels:stage.querySelector("[data-tags]"),names:D.KIT}));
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
  const seen=new Map();
  const watcher=new IntersectionObserver(entries=>{
    for(const entry of entries)seen.set(entry.target.dataset.slot,entry.isIntersecting?entry.intersectionRatio:0);
    const best=[...seen].sort((a,b)=>b[1]-a[1])[0];
    if(best&&best[1]>.05&&!(seen.get(shown)>=best[1]))place(best[0]);
  },{threshold:[0,.1,.3,.6,.9,1]});
  all("[data-slot]").forEach(slot=>watcher.observe(slot));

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

  function choose(id,{move=true}={}){
    for(const panel of all("[data-panel]"))panel.hidden=panel.dataset.panel!==id;
    for(const button of all("[data-choice][aria-expanded]"))button.setAttribute("aria-expanded",String(button.dataset.choice===id));
    goPart(id,move);
  }
  function goPart(id,move=true){
    const target=one(`#dy-forstehjelp-${id}`);
    if(!target)return;
    if(target.matches("[data-panel]"))target.hidden=false;
    if(target.matches("details"))target.open=true;
    if(!move)return;
    target.scrollIntoView({block:"start"});
    target.querySelector("h2,summary")?.focus({preventScroll:true});
  }
  const onClick=event=>{
    const button=event.target.closest("button");
    if(!button)return;
    const d=button.dataset,guide=button.closest("[data-guide]")?.dataset.guide;
    if(d.choice)choose(d.choice);
    else if(d.goPart){const id=d.goPart;if(id==="syk"||id==="vann")choose(id);else goPart(id)}
    else if(guide&&(d.step!==undefined||d.move)){
      step(guide,d.move?at[guide]+Number(d.move):Number(d.step));
      if(shown===guide)scene();else place(guide);
      // On a phone the scene is under the list, so bring it into view when a step is picked.
      if(d.step!==undefined&&matchMedia("(max-width: 860px)").matches)one(`[data-slot="${guide}"]`).scrollIntoView({block:"start"});
    }else if(d.o2){
      for(const other of all("[data-o2]"))other.setAttribute("aria-pressed",String(other===button));
      for(const body of all("[data-o2-body]"))body.hidden=body.dataset.o2Body!==d.o2;
      place(d.o2);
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
  if(del==="syk"||del==="vann")choose(del,{move:false});
  else if(del)goPart(del,false);

  return ()=>{
    dead=true;stopBeat();watcher.disconnect();removeEventListener("resize",resize);page.removeEventListener("click",onClick);
    document.body.classList.remove("dy-forstehjelp-printing");
    audio?.close();engine?.dispose();
  };
}
