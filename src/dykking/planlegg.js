// Planning the dive: one plan from the cylinder to the surface, own use, terms and lists.
import {partHTML,esc,num} from "./dive-part.js";
import {pressureAt} from "./dive-physics.js";
import {notePlan} from "./portal-progress.js";
import {slider,setSlider,cylinderSVG,drawLayers} from "./planlegg-felles.js";
import {plan,sample,ownRate,START_PLAN,STOP_DEPTH,STOP_MINUTES} from "./planlegg-model.js";

const CYLINDERS=[[10,"10 l"],[12,"12 l"],[15,"15 l"],[14,"2 × 7 l"],[24,"2 × 12 l"]];
const WHEN={2:"Halvparten brukes når dere kan gå opp hvor som helst underveis og likevel komme trygt i land eller til båten.",
  3:"Tredjedelen brukes når dere må tilbake til samme sted før oppstigningen, for eksempel på grunn av båttrafikk eller strøm. Den siste tredjedelen er ekstra margin."};
const KIND={ned:"Nedstigning",ut:"Langs bunnen, utover",tilbake:"Langs bunnen, tilbake",opp:"Oppstigning",stopp:"Sikkerhetsstopp"};

const TERMS=[
  ["Bunntid","Tiden fra du forlater overflaten til du begynner på oppstigningen. Slik regnes den i de fleste tabeller, men les forklaringen til din egen."],
  ["Oppstigningsfart","Hvor fort du går opp. Forbundets kurs bruker 9 meter i minuttet. Andre tabeller og computere kan ha en annen grense, og den gjelder da for dem."],
  ["Sikkerhetsstopp","Et stopp grunt som ikke er påkrevd. Det gir kroppen mer tid til å kvitte seg med nitrogen."],
  ["Dekompresjonsstopp","Et påkrevd stopp. Går du forbi det, øker faren for trykkfallssyke."],
  ["Gjentatt dykk","Et nytt dykk mens du fortsatt har ekstra nitrogen i kroppen fra det forrige. Da blir tiden du kan være nede kortere. Tabellen eller computeren tar hensyn til det."],
  ["Flyging etter dykk","Lavere trykk i flyet øker faren for trykkfallssyke. Vent minst 12 timer etter ett dykk uten stopp, minst 18 timer etter flere dykk eller flere dykkedager, og klart lenger etter dykk med dekompresjon. Computeren din kan kreve mer, og da gjelder den. Høye fjelloverganger teller også."]
];
const ALARM=["Hvor er dere, og hvordan finner ambulanse eller båt fram.","Hvem ringer, og har vedkommende telefon med dekning eller VHF.","113 for medisinsk nødhjelp. Kystradioen på VHF kanal 16 når dere er på sjøen.","Hvor oksygenet og førstehjelpsutstyret ligger, og hvem som kan bruke det.","Hvem som er dykkeleder og holder oversikt over hvem som er i vannet."];
const CHECK=["Krana er åpen, og dere har lest av trykket på begge.","Pust fra begge andretrinn mens du ser på manometeret. Nåla skal stå stille.","Vesten fylles og tømmes, og tørrdraktslangen er koblet til.","Vektene sitter, og makkeren vet hvordan de løsnes.","Stropper, maske, finner, kniv og computer er på plass.","Dere er enige om dybde, tid, snutrykk, minimumstrykk og tegn.","Dere er enige om hva dere gjør hvis dere mister hverandre."];

const READY=["Jeg er frisk, uten forkjølelse, og kan trykkutjevne.","Jeg er uthvilt.","Jeg har ikke drukket alkohol.","Medisiner jeg bruker, er avklart med lege.","Egenerklæringen min er gyldig.","Jeg er trygg på dette dykket."];

const bubbleDiver=`<g class="dy-planlegg-diver" data-diver><g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M-14 3C-22 4-28 8-35 8L-46 6" stroke="#fff" stroke-width="7"/><path d="M-45 6C-50 3-55 0-59 0C-57 5-56 10-58 15C-53 13-49 10-44 9Z" fill="#fff" stroke="#fff" stroke-width="2"/>
  <path d="M-16 1C-6-3 6-3 17-1" stroke="#fff" stroke-width="13"/><path d="M8 4C13 12 22 13 30 9" stroke="#fff" stroke-width="5"/>
  <path d="M-13-10C-4-12 6-12 12-10" stroke="#ffb35c" stroke-width="9"/></g>
  <path d="M19-1C19-6 23-9 27-8C31-7 33-4 32 0C31 4 28 6 24 5C21 4 19 2 19-1Z" fill="#fff"/><path d="M27-5H33C34-2 33 0 30 0H27Z" fill="#0c4a66"/></g>`;

const list=items=>`<ul class="dy-planlegg-list">${items.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>`;

export function pageHTML(){
  const p=START_PLAN;
  return partHTML({id:"planlegg",title:"Planlegg dykket",lead:"Sett inn flaska, trykket og ditt eget forbruk. Da ser du hvor mye luft som går til turen ut, turen tilbake og oppstigningen.",body:`
  <section aria-labelledby="dy-planlegg-ready"><h2 id="dy-planlegg-ready">Er du klar?</h2>
    <p>Gå gjennom punktene før hver dykkedag. Ett nei betyr at du venter, eller spør lege eller dykkeleder.</p>
    <ul class="dy-planlegg-ready">${READY.map(text=>`<li><label><input type="checkbox"><span>${esc(text)}</span></label></li>`).join("")}</ul>
  </section>
  <section aria-labelledby="dy-planlegg-air"><h2 id="dy-planlegg-air">Lufta i flaska</h2>
    <p>Tallene du starter med er eksempler. Bytt dem ut med dine egne.</p>
    <div class="dy-planlegg-grid">
      <div>
        <div class="dy-control"><span id="dy-planlegg-cyl">Flaske</span><div class="dy-planlegg-row" role="group" aria-labelledby="dy-planlegg-cyl">${CYLINDERS.map(([litres,name])=>`<button type="button" class="dy-button" data-cylinder="${litres}" aria-pressed="${litres===p.cylinder}">${name}</button>`).join("")}</div></div>
        ${slider("start","Trykk før dykket",{min:40,max:300,step:5,value:p.start,unit:"bar"})}
        ${slider("rate","Ditt forbruk på overflaten",{min:10,max:40,value:p.rate,unit:"l/min"})}
        ${slider("depth","Dybde",{min:6,max:30,value:p.depth,unit:"m"})}
        ${slider("divers","Dykkere som skal ha luft på vei opp",{min:1,max:3,value:p.divers,unit:""})}
        <details class="dy-planlegg-more"><summary>Antakelser for minimumstrykket</summary>
          ${slider("minutes","Minutter fra bunnen til overflaten, med problemløsing",{min:4,max:20,value:p.minutes,unit:"min"})}
          ${slider("ascentDepth","Snittdybde på vei opp",{min:3,max:30,value:p.ascentDepth,unit:"m"})}
          <p>Snittdybden følger halve dybden til du flytter den selv. Forbruket er ofte høyere når noe har gått galt. Øk det hvis du er i tvil.</p>
        </details>
        <div class="dy-control"><span id="dy-planlegg-share">Regel for når dere snur</span><div class="dy-planlegg-row" role="group" aria-labelledby="dy-planlegg-share"><button type="button" class="dy-button" data-share="2" aria-pressed="true">Halvparten</button><button type="button" class="dy-button" data-share="3" aria-pressed="false">Tredjedel</button></div></div>
        <p data-when></p>
      </div>
      <div class="dy-planlegg-bottle">
        ${cylinderSVG("dy-planlegg-main","Flaske delt i soner")}
        <ul class="dy-planlegg-zones" data-zones aria-live="polite"></ul>
      </div>
    </div>
    <p class="dy-planlegg-problem" data-problem role="status"></p>
    <h3>Slik er det regnet</h3><ol class="dy-planlegg-sums" data-sums></ol>
    <p>Regnestykket sier bare hvor lenge lufta rekker. Nitrogenet setter en egen grense for tiden. Finn den i tabellen eller computeren din, og bruk den korteste. 30 meter er grensen for CMAS P2.</p>
    <p><a class="dy-link" href="#/diverse/diving">Finn et sted på dykkekartet</a></p>
  </section>
  <section aria-labelledby="dy-planlegg-dive"><h2 id="dy-planlegg-dive">Dykket fra start til slutt</h2>
    <p>Dra i tiden og følg trykket. Dykket er tegnet ut fra tallene over, med ${STOP_MINUTES} minutter sikkerhetsstopp på ${STOP_DEPTH} meter.</p>
    <div data-dive>
      <div class="dy-planlegg-grid is-dive">
        <div><div class="dy-planlegg-profile">
            <svg viewBox="0 0 480 300" role="img" aria-label="Snitt av dykket: ned, langs bunnen, snu og opp">
              <path d="M0 26Q20 18 40 26T80 26T120 26T160 26T200 26T240 26T280 26T320 26T360 26T400 26T440 26T480 26" fill="none" stroke="#9fd4ee" stroke-width="3" stroke-linecap="round"/>
              <path data-bed fill="#0a3145"/><path data-bed-line fill="none" stroke="#6f93a6" stroke-width="3" stroke-linecap="round"/>
              <path data-route fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" stroke-linejoin="round"/>
              <path data-done fill="none" stroke="#ffb35c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <g data-marks></g>${bubbleDiver}
            </svg>
          </div>
          ${slider("time","Tid i dykket",{min:0,max:30,step:.1,value:0,unit:"min",digits:1})}
          <p class="dy-planlegg-now" data-now aria-live="polite"></p>
        </div>
        <div class="dy-planlegg-meters">
          <div class="dy-planlegg-gauge"><svg viewBox="0 0 160 160" aria-hidden="true">
              <circle cx="80" cy="80" r="72" fill="#062230" stroke="#fff" stroke-width="3"/>
              <path data-red fill="none" stroke="#ff8d7a" stroke-width="8"/><path data-ticks stroke="#fff" stroke-width="3" stroke-linecap="round"/>
              <path data-needle d="M76 84L80 22L84 84Z" fill="#ffb35c" stroke="#ffb35c" stroke-width="2" stroke-linejoin="round"/><circle cx="80" cy="80" r="8" fill="#fff"/>
              <g fill="#d5e8f0" font-size="14" text-anchor="middle"><text x="45" y="120">0</text><text x="39" y="66">100</text><text x="121" y="66">200</text><text x="115" y="120">300</text></g></svg>
            <p><strong data-bar></strong></p></div>
          ${cylinderSVG("dy-planlegg-live","Flaske med lufta som er igjen")}
        </div>
      </div>
      <ol class="dy-planlegg-points" data-points></ol>
    </div>
    <p class="dy-planlegg-problem" data-dive-problem></p>
  </section>
  <section aria-labelledby="dy-planlegg-own"><h2 id="dy-planlegg-own">Finn ditt eget forbruk</h2>
    <p>Bruk et rolig dykk du har gjort, der du vet snittdybden. Forbruket varierer fra dag til dag, så mål flere ganger.</p>
    <div class="dy-planlegg-grid"><div>
      ${slider("ownStart","Trykk før",{min:50,max:300,step:5,value:200,unit:"bar"})}
      ${slider("ownEnd","Trykk etter",{min:0,max:300,step:5,value:80,unit:"bar"})}
      ${slider("ownMinutes","Tid under vann",{min:5,max:90,value:40,unit:"min"})}
      ${slider("ownDepth","Snittdybde",{min:2,max:30,value:10,unit:"m"})}
    </div><div aria-live="polite"><p class="dy-planlegg-big" data-own></p><p data-own-sum></p>
      <button type="button" class="dy-button is-main" data-use>Bruk i planen</button><p data-used></p></div></div>
  </section>
  <section aria-labelledby="dy-planlegg-terms"><h2 id="dy-planlegg-terms">Ord du må kunne</h2>
    <dl class="dy-planlegg-terms">${TERMS.map(([term,text])=>`<div><dt>${term}</dt><dd>${text}</dd></div>`).join("")}</dl>
  </section>
  <section aria-labelledby="dy-planlegg-before"><h2 id="dy-planlegg-before">Før dere går i vannet</h2>
    <div class="dy-planlegg-grid"><div><h3>Alarmplan</h3>${list(ALARM)}</div><div><h3>Sjekk av makker</h3>${list(CHECK)}</div></div>
  </section>`});
}

const polar=(angle,r)=>{const a=(angle-90)*Math.PI/180;return `${(80+r*Math.cos(a)).toFixed(1)} ${(80+r*Math.sin(a)).toFixed(1)}`};
const gaugeAngle=bar=>-135+Math.max(0,Math.min(300,bar))*.9;
const arc=(from,to,r)=>`M${polar(from,r)}A${r} ${r} 0 ${to-from>180?1:0} 1 ${polar(to,r)}`;
const minutes=value=>`${num(Math.floor(value+1e-9))} min`;

export function mount(root){
  const find=selector=>root.querySelector(selector),data=name=>find(`[data-${name}]`);
  const state={...START_PLAN};
  const main=find(".dy-planlegg-bottle .dy-tank"),live=find(".dy-planlegg-meters .dy-tank");
  let result,follows=true;
  data("red").setAttribute("d",arc(gaugeAngle(0),gaugeAngle(50),68));
  data("ticks").setAttribute("d",[0,50,100,150,200,250,300].map(bar=>`M${polar(gaugeAngle(bar),60)}L${polar(gaugeAngle(bar),68)}`).join(""));

  const layers=()=>{
    const low=Math.min(state.start,result.minimum.use);
    return [{from:0,to:low,fill:"hatch"},{from:low,to:low+result.extra,fill:"#ffe0bd"},{from:low+result.extra,to:low+result.extra+result.back,fill:"#cf7f34"},{from:state.start-result.out,to:state.start,fill:"#ffb35c"}];
  };
  // x is time and y is depth, so the line is the dive as a logbook draws it.
  const x=time=>34+time/result.total*420,y=depth=>26+depth/30*236;
  const route=until=>{
    let path=`M${x(0)} ${y(0)}`;
    for(const leg of result.legs){
      if(until<leg.t0)break;
      const end=Math.min(until,leg.t1);path+=`L${x(end).toFixed(1)} ${y(sample(result,end).depth).toFixed(1)}`;
    }
    return path;
  };
  const drawTime=()=>{
    const time=setSlider(root,"time"),now=sample(result,time),px=x(time),py=y(now.depth);
    data("done").setAttribute("d",route(time));
    data("diver").setAttribute("transform",`translate(${Math.max(46,Math.min(442,px)).toFixed(1)} ${Math.max(18,py-4).toFixed(1)}) scale(1.15)`);
    data("needle").setAttribute("transform",`rotate(${gaugeAngle(now.bar).toFixed(1)} 80 80)`);
    data("bar").textContent=`${num(Math.max(0,now.bar))} bar`;
    drawLayers(live,layers(),{used:now.bar});
    const what=time>=result.total-.05?"Oppe":KIND[now.kind];
    data("now").textContent=`${what}. ${num(now.depth)} m, ${num(Math.max(0,now.bar))} bar igjen.`;
    find('[data-in="time"]').setAttribute("aria-valuetext",`${num(time,1)} minutter. ${what}, ${num(now.depth)} meter, ${num(Math.max(0,now.bar))} bar`);
  };
  const drawDive=()=>{
    const box=data("dive"),note=data("dive-problem");
    box.hidden=!result.legs;note.textContent=result.legs?"":"Uten nok luft i planen over er det ikke noe dykk å tegne.";
    if(!result.legs)return;
    const bed=y(state.depth)+16;
    const ground=`M0 ${bed-18}C24 ${bed-6} 40 ${bed} 70 ${bed+3}C130 ${bed+8} 190 ${bed-3} 260 ${bed+2}C330 ${bed+7} 400 ${bed-2} 480 ${bed+4}`;
    data("bed").setAttribute("d",`${ground}V300H0Z`);data("bed-line").setAttribute("d",ground);
    data("route").setAttribute("d",route(result.total));
    const marks=[[result.turnTime,"Snu"],[result.leaveTime,"Start oppstigningen"],[result.total,"Oppe"]];
    data("marks").innerHTML=marks.map(([time],i)=>{const at=sample(result,time);return `<g transform="translate(${x(time).toFixed(1)} ${y(at.depth).toFixed(1)})"><circle r="11" fill="#062230" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${i+1}</text></g>`}).join("");
    data("points").innerHTML=marks.map(([time,name])=>`<li><strong>${name}</strong> etter ${minutes(time)}, med ${num(sample(result,time).bar)} bar${name==="Snu"?` (snutrykket er ${result.turn} bar)`:""}.</li>`).join("");
    const input=find('[data-in="time"]');input.max=(Math.ceil(result.total*10)/10).toFixed(1);
    drawTime();
  };
  const draw=()=>{
    for(const name of ["start","rate","depth","divers","minutes"])state[name]=setSlider(root,name);
    if(follows)setSlider(root,"ascentDepth",Math.max(3,Math.round(state.depth/2)));
    state.ascentDepth=setSlider(root,"ascentDepth");
    result=plan(state);
    const {minimum,turn,usable,part,out,back,extra}=result,{start,cylinder,rate,divers,share}=state;
    data("when").textContent=WHEN[share];
    drawLayers(main,layers());
    main.setAttribute("aria-label",`Flaske med ${start} bar. Minimumstrykk ${minimum.use} bar, snutrykk ${turn} bar.`);
    const zone=(colour,name,bar,note)=>`<li><i style="background:${colour}"></i><span><strong>${name}: ${num(bar)} bar</strong>${note}</span></li>`;
    data("zones").innerHTML=(usable>0?zone("#ffb35c","Ut",out,`Fra ${start} ned til ${turn} bar`)+zone("#cf7f34","Tilbake",back,`Samme vei hjem`)+(extra>0?zone("#ffe0bd","Ekstra margin",extra,"Røres ikke uten grunn"):""):"")
      +zone("repeating-linear-gradient(45deg,#ffb35c 0 4px,#5a4a3a 4px 8px)",`Minimumstrykk${divers>1?` for ${divers}`:""}`,minimum.use,usable>0?"Oppstigningen starter senest her":`Flaska har bare ${start} bar`);
    const warning=result.legs&&result.ascentMinutes>state.minutes?` Den tegnede oppstigningen med stopp tar ${num(result.ascentMinutes,1)} minutter, men du har bare regnet med ${state.minutes}. Øk tiden under antakelsene.`:"";
    data("problem").textContent=result.problem+warning;
    const lines=[
      `<strong>Minimumstrykk.</strong> ${num(rate)} l/min × ${divers} × ${num(pressureAt(state.ascentDepth),1)} bar × ${state.minutes} min = ${num(minimum.litres)} liter. ${num(minimum.litres)} liter / ${cylinder} l = ${num(minimum.bar,1)} bar. Det rundes opp til nærmeste 5, og aldri under 50: <strong>${minimum.use} bar</strong>.`];
    if(usable>0){
      lines.push(`<strong>Luft til dykket.</strong> ${start} bar − ${minimum.use} bar = ${usable} bar.`,
        `<strong>Snutrykk.</strong> ${usable} bar / ${share} = ${num(part,1)} bar. ${start} bar − ${num(part,1)} bar, rundet opp til nærmeste 5: <strong>${turn} bar</strong>.`,
        `<strong>Tid ut.</strong> ${out} bar × ${cylinder} l = ${num(out*cylinder)} liter. På ${state.depth} m bruker du ${num(rate)} × ${num(pressureAt(state.depth),1)} = ${num(rate*pressureAt(state.depth))} l/min.${result.legs?` Med nedstigningen snur du etter omtrent ${minutes(result.turnTime)}.`:""}`);
    }
    data("sums").innerHTML=lines.map(line=>`<li>${line}</li>`).join("");
    drawDive();
  };
  let used=null;
  const drawOwn=()=>{
    const [start,end,time,depth]=["ownStart","ownEnd","ownMinutes","ownDepth"].map(name=>setSlider(root,name));
    const {rate,problem}=ownRate({start,end,cylinder:state.cylinder,minutes:time,depth});
    used=rate;data("use").disabled=rate===null;data("used").textContent="";
    data("own").textContent=rate===null?problem:`${num(rate,1)} liter i minuttet på overflaten`;
    data("own-sum").textContent=rate===null?"":`(${start} − ${end}) bar × ${state.cylinder} l / ${time} min / ${num(pressureAt(depth),1)} bar = ${num(rate,1)} l/min. Flaska er den du har valgt i planen (${state.cylinder} l).`;
  };

  const input=event=>{
    const name=event.target.dataset.in;
    if(!name)return;
    if(name==="time")drawTime();
    else if(name.startsWith("own"))drawOwn();
    else{if(name==="ascentDepth")follows=false;draw();if(result.legs)notePlan()}
  };
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    const {cylinder,share}=button.dataset;
    if(cylinder||share){
      const key=cylinder?"cylinder":"share";state[key]=Number(cylinder||share);
      for(const other of root.querySelectorAll(`[data-${key}]`))other.setAttribute("aria-pressed",String(other===button));
      draw();if(cylinder)drawOwn();
      if(result.legs)notePlan();
    }else if("use" in button.dataset&&used!==null){
      const value=Math.max(10,Math.min(40,Math.round(used)));
      setSlider(root,"rate",value);draw();
      data("used").textContent=`Planen bruker nå ${value} l/min${value!==Math.round(used)?", som er så langt skyveren går":""}.`;
    }
  };
  root.addEventListener("input",input);root.addEventListener("click",click);
  draw();drawOwn();
  return ()=>{root.removeEventListener("input",input);root.removeEventListener("click",click)};
}

