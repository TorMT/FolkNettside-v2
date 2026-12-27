// #/dykking/rebreather: what a rebreather is and how it differs, with one figure in 3D.
import {partHTML,animate,reducedMotion,esc,num} from "./dive-part.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {createRebreatherScene,COLOURS,PERIOD} from "./rebreather-scene.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {MODES,PIECES,piecesIn,RELEASE,BREATHING,OXYGEN} from "./rebreather-data.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

// The still picture and the reduced-motion pose: the end of a breath out, with full counterlungs.
const STILL=PERIOD*.44;
const KEY=[["out","Utpust"],["co2","CO2"],["o2","Oksygen"],["air","Gass på vei inn (luft)"],["bubble","Bobler ut i vannet"]];
const TABLE=[["","Åpent","Halvlukket (SCR)","Lukket (CCR)"],
  ["Utpusten","Ut i vannet","Renses og brukes igjen","Renses og brukes igjen"],
  ["Påfyll","Alt du puster inn","En blanding, for eksempel nitrox","Oksygen for det du bruker"],
  ["Bobler","Hvert pust","Noen, jevnlig","Nesten ingen på jevn dybde"],
  ["Oksygenet i gassen","Gitt av flaska","Lavere enn i flaska, varierer med arbeidet","Styres etter sensorene"]];
const DANGERS=[
  ["For lite oksygen (hypoksi)","Du kan miste bevisstheten uten forvarsel, fordi det er CO2 og ikke mangel på oksygen som gir pustetrang."],
  ["For mye oksygen (hyperoksi)","Kan gi kramper under vann, og da er drukning en stor fare."],
  ["CO2 i løkka","Oppbrukt, feil pakket eller ødelagt kalkbeholder slipper CO2 forbi. Du kan ikke regne med å merke det i tide, og oksygensensorene viser det ikke."],
  ["Vann i kalken","Vann og kalk blir en etsende blanding som kan nå munnen. Løkka kan da ikke brukes."]];
const SOURCES=[["DAN, Alert Diver: Without Bubbles","https://dan.org/alert-diver/article/without-bubbles/"],
  ["DAN, Alert Diver: Rebreathers: Boon or Bane","https://dan.org/alert-diver/article/rebreathers-boon-or-bane/"],
  ["InDEPTH: CO2 in Rebreather Diving","https://indepthmag.com/co2-in-rebreather-diving/"],
  ["Wikipedia: Rebreather diving","https://en.wikipedia.org/wiki/Rebreather_diving"]];

function chartHTML(){
  const top=Math.max(...RELEASE.map(row=>row.open));
  const bar=(value,colour,text)=>`<p class="dy-rebreather-bar"><i style="width:${(value/top*66).toFixed(2)}%;background:${colour}"></i><span>${text}</span></p>`;
  return `<section class="dy-rebreather-chart" aria-labelledby="dy-rebreather-chart">
    <h2 id="dy-rebreather-chart">Så lite bruker kroppen</h2>
    <p>Liter gass i minuttet, regnet om til overflaten.</p>
    ${RELEASE.map(row=>`<div><h3>${row.depth} m, ${num(row.bar)} bar</h3>
      ${bar(row.open,COLOURS.air,`${num(row.open)} l slippes ut`)}${bar(row.used,COLOURS.o2,`${num(row.used)} l oksygen brukes`)}</div>`).join("")}
    <p>Regnestykket for åpent system: ${BREATHING} liter pust i minuttet ganger trykket. På 20 m blir det ${BREATHING} × ${num(RELEASE[1].bar)} = ${num(RELEASE[1].open)} liter. Kroppen bruker omtrent ${OXYGEN} liter oksygen i minuttet uansett dybde, så resten går ut i vannet.</p>
    <p>En lukket rebreather fyller bare på oksygenet som brukes. Derfor varer gassen mye lenger. Gass går likevel med til å fylle løkka på vei ned, og slippes ut på vei opp. En halvlukket ligger mellom de to. Tallene er et eksempel; forbruket øker når du jobber.</p>
  </section>`;
}

export function pageHTML(){
  return partHTML({id:"rebreather",title:"Rebreather",
    lead:"En rebreather er et pusteapparat som tar vare på utpusten, fjerner CO2 og fyller på oksygen. Du puster den samme gassen rundt og rundt.",
    body:`<div class="dy-rebreather-top">
    <section class="dy-rebreather-figure" aria-label="Slik går gassen">
      <div class="dy-rebreather-modes" role="group" aria-label="Type system">${MODES.map(([id,name])=>`<button type="button" class="dy-button" data-mode="${id}" aria-pressed="${id==="ccr"}">${esc(name)}</button>`).join("")}</div>
      <p class="dy-rebreather-mode" data-mode-text aria-live="polite">${esc(MODES[2][2])}</p>
      <div class="dy-rebreather-stage" data-stage>
        <img data-still src="./assets/scenes/dykking-rebreather.webp" alt="En lukket rebreather på en dykker: munnstykke øverst, en motlunge på hver side, kalkbeholder og to flasker bak." width="640" height="780" decoding="async">
        <canvas tabindex="0" aria-label="3D-figur av gassen i systemet. Dra eller bruk piltastene for å snu." hidden></canvas>
        <div class="dy-rebreather-tags" data-tags aria-hidden="true"></div>
        <p class="dy-rebreather-breath" data-breath aria-hidden="true" hidden></p>
        <button type="button" class="dy-rebreather-pause" data-pause aria-pressed="false" hidden>Pause</button>
      </div>
      <ul class="dy-rebreather-key" aria-label="Fargene">${KEY.map(([id,name])=>`<li><i style="background:${COLOURS[id]}"></i>${name}</li>`).join("")}</ul>
      <div class="dy-rebreather-pieces" data-pieces role="group" aria-label="Delene"></div>
      <div class="dy-rebreather-explain" data-explain aria-live="polite"></div>
    </section>
    ${chartHTML()}
    </div>
    <section><h2>Forskjellen</h2>
      <table class="dy-rebreather-table"><thead><tr>${TABLE[0].map(cell=>cell?`<th scope="col">${cell}</th>`:"<td></td>").join("")}</tr></thead>
      <tbody>${TABLE.slice(1).map(row=>`<tr><th scope="row">${row[0]}</th>${row.slice(1).map((cell,i)=>`<td data-label="${TABLE[0][i+1]}">${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></section>
    <section><h2>Hva du får</h2>
      <p>Gassen du puster er varm og fuktig, fordi den har vært i lungene og gjennom kalken. Det kommer få eller ingen bobler, så du er stillere og fisken kommer nærmere. Og en liten mengde gass varer mye lenger, særlig dypt.</p></section>
    <section><h2>Det som er farlig</h2>
      <dl class="dy-rebreather-dangers">${DANGERS.map(([name,text])=>`<div><dt>${name}</dt><dd>${text}</dd></div>`).join("")}</dl></section>
    <section><h2>Bailout og kurs</h2>
      <p>Bailout er en egen vei til å puste hvis løkka svikter, vanligvis en flaske med åpent system som er stor nok til å få deg helt opp. Flere av feilene over kan ikke rettes under vann, og da går dykkeren over på bailout og avbryter.</p>
      <p>En rebreather krever eget kurs, og kurset gjelder den modellen du lærer på. Modellene bygges og betjenes ulikt. Denne siden forklarer prinsippet og er ikke en bruksanvisning.</p>
      <h3>Kilder</h3>
      <ul class="dy-rebreather-sources">${SOURCES.map(([name,href])=>`<li><a class="dy-link" href="${href}" target="_blank" rel="noopener">${name}</a></li>`).join("")}</ul></section>`});
}

export function mount(root,{del=""}={}){
  const find=name=>root.querySelector(`[data-${name}]`);
  const stage=find("stage"),canvas=stage.querySelector("canvas"),still=find("still"),pause=find("pause"),breathText=find("breath");
  let mode="ccr",picked="",view=null,loop=null,dead=false,watcher=null,paused=false;
  const redraw=()=>{if(!view)return;if(reducedMotion())view.settle();if(reducedMotion()||paused)loop?.redraw()};
  function explain(){
    const piece=PIECES.find(item=>item.id===picked);
    find("explain").innerHTML=piece?`<h3>${esc(piece.name)}</h3><p>${esc(piece.text)}</p>`:"<p>Trykk på en del for å se nærmere på den.</p>";
    for(const button of root.querySelectorAll("[data-piece]"))button.setAttribute("aria-pressed",String(button.dataset.piece===picked));
  }
  function show(id){
    picked=picked===id?"":id;view?.show(picked);
    if(paused&&view)view.settle();
    explain();redraw();
  }
  function setMode(value){
    mode=value;picked="";view?.setMode(mode);view?.show("");
    for(const button of root.querySelectorAll("[data-mode]"))button.setAttribute("aria-pressed",String(button.dataset.mode===mode));
    find("mode-text").textContent=MODES.find(([id])=>id===mode)[2];
    find("pieces").innerHTML=piecesIn(mode).map(piece=>`<button type="button" data-piece="${piece.id}" aria-pressed="false">${esc(piece.name)}</button>`).join("");
    // The still picture only shows the closed loop.
    still.style.visibility=mode==="ccr"?"":"hidden";
    explain();redraw();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    if(button.dataset.mode)setMode(button.dataset.mode);
    else if(button.dataset.piece)show(button.dataset.piece);
    else if(button===pause){paused=!paused;loop?.setPaused(paused);pause.setAttribute("aria-pressed",String(paused));pause.textContent=paused?"Spill":"Pause"}
  };
  const keys=event=>{
    const turn={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,6],ArrowDown:[0,-6]}[event.key];
    if(turn&&view){event.preventDefault();view.turn(...turn)}
  };
  root.addEventListener("click",click);canvas.addEventListener("keydown",keys);
  setMode("ccr");
  if(PIECES.some(piece=>piece.id===del&&piece.modes.includes(mode)))show(del);

  canvas.hidden=false;
  createRebreatherScene(canvas,{labels:find("tags"),onPick:show,changed:out=>{const text=out?"Utpust":"Innpust";if(breathText.textContent!==text)breathText.textContent=text}}).then(made=>{
    if(dead)return made.dispose();
    view=made;view.setMode(mode);view.show(picked);view.onTurn=redraw;
    stage.classList.add("is-live");still.hidden=true;breathText.hidden=false;pause.hidden=reducedMotion();
    watcher=new ResizeObserver(()=>{view.resize();loop?.redraw()});watcher.observe(canvas);
    loop=animate(stage,time=>view.draw(time),{still:STILL});loop.setPaused(paused);
  }).catch(error=>{console.warn("Rebreather 3D:",error);canvas.hidden=true});

  return ()=>{dead=true;loop?.stop();watcher?.disconnect();view?.dispose();root.removeEventListener("click",click);canvas.removeEventListener("keydown",keys)};
}
