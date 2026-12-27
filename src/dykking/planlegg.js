// Planning the dive: one plan from the cylinder to the surface, own use, terms and lists.
import {partHTML,stageHTML,bindTabs,esc,num,animate,reducedMotion} from "./dive-part.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {mountSwimmer,RIGHT,LEFT} from "./portal-scene.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {pressureAt} from "./dive-physics.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {notePlan} from "./portal-progress.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {slider,setSlider,cylinderSVG,drawLayers} from "./planlegg-felles.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {plan,sample,ownRate,START_PLAN,STOP_DEPTH,STOP_MINUTES} from "./planlegg-model.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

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

const cylinderButtons=p=>`<div class="dy-control"><span id="dy-planlegg-cyl">Flaske</span><div class="dy-planlegg-row" role="group" aria-labelledby="dy-planlegg-cyl">${CYLINDERS.map(([litres,name])=>`<button type="button" class="dy-button" data-cylinder="${litres}" aria-pressed="${litres===p.cylinder}">${name}</button>`).join("")}</div></div>`;

// The dive as the reader's numbers draw it.
const waterHTML=()=>`<div class="dy-planlegg-water" data-water>
      <svg data-profile role="img" aria-label="Snitt av dykket: ned, langs bunnen, snu og opp">
        <path data-sea fill="url(#dy-planlegg-sea)"/><defs><linearGradient id="dy-planlegg-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1481ad"/><stop offset=".55" stop-color="#0b4766"/><stop offset="1" stop-color="#051c2c"/></linearGradient></defs>
        <path data-surface fill="none" stroke="#bfe6f7" stroke-width="3" stroke-linecap="round"/>
        <path data-bed fill="#082433"/><path data-bed-line fill="none" stroke="#6f93a6" stroke-width="3" stroke-linecap="round"/>
        <g data-scale></g>
        <path data-route fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" stroke-linejoin="round"/>
        <path data-done fill="none" stroke="#ffb35c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <g data-marks></g>
      </svg>
      <div class="dy-planlegg-swimmer" data-swimmer aria-hidden="true"><img src="./assets/scenes/dykking-dykker.webp" alt="" decoding="async"><canvas></canvas></div>
      <div class="dy-planlegg-gauge"><svg viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="72" fill="#062230" stroke="#fff" stroke-width="4"/>
          <path data-red fill="none" stroke="#ff8d7a" stroke-width="10"/><path data-ticks stroke="#fff" stroke-width="4" stroke-linecap="round"/>
          <path data-needle d="M75 84L80 20L85 84Z" fill="#ffb35c" stroke="#ffb35c" stroke-width="3" stroke-linejoin="round"/><circle cx="80" cy="80" r="9" fill="#fff"/></svg>
        <p><strong data-bar></strong><span data-metres></span><span class="dy-planlegg-now" data-now></span></p></div>
      <p class="dy-planlegg-problem" data-dive-problem></p>
      <div class="dy-planlegg-time"><button type="button" class="dy-button" data-play aria-pressed="false">Pause</button>
        ${slider("time","Tid i dykket",{min:0,max:30,step:.1,value:0,unit:"min",digits:1})}</div>
    </div>`;

const list=items=>`<ul class="dy-planlegg-list">${items.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>`;
const shareButtons=`<div class="dy-control"><span id="dy-planlegg-share">Regel for når dere snur</span><div class="dy-planlegg-row" role="group" aria-labelledby="dy-planlegg-share"><button type="button" class="dy-button" data-share="2" aria-pressed="true">Halvparten</button><button type="button" class="dy-button" data-share="3" aria-pressed="false">Tredjedel</button></div></div>`;

export function pageHTML(){
  const p=START_PLAN;
  const tabs=[
    {id:"plan",label:"Plan",html:`<div class="dy-planlegg-key" data-key aria-live="polite"></div>
      ${cylinderButtons(p)}
      ${slider("start","Trykk før dykket",{min:40,max:300,step:5,value:p.start,unit:"bar"})}
      ${slider("rate","Ditt forbruk på overflaten",{min:10,max:40,value:p.rate,unit:"l/min"})}
      ${slider("depth","Dybde",{min:6,max:30,value:p.depth,unit:"m"})}`,
    below:`<section aria-labelledby="dy-planlegg-dive"><h2 id="dy-planlegg-dive">Dykket fra start til slutt</h2>
      <p>Dykket øverst på siden er tegnet ut fra tallene dine, med ${STOP_MINUTES} minutter sikkerhetsstopp på ${STOP_DEPTH} meter. Dra i tiden der for å følge trykket.</p>
      <div class="dy-planlegg-grid is-dive" data-dive><ol class="dy-planlegg-points" data-points></ol>
        <div class="dy-planlegg-meters">${cylinderSVG("dy-planlegg-live","Flaske med lufta som er igjen")}</div></div>
    </section>
    <section aria-labelledby="dy-planlegg-terms"><h2 id="dy-planlegg-terms">Ord du må kunne</h2>
      <dl class="dy-planlegg-terms">${TERMS.map(([term,text])=>`<div><dt>${term}</dt><dd>${text}</dd></div>`).join("")}</dl>
    </section>`},
    {id:"gass",label:"Gass",html:`${slider("divers","Dykkere som skal ha luft på vei opp",{min:1,max:3,value:p.divers,unit:""})}
      ${shareButtons}
      <p data-when></p>
      <details class="dy-planlegg-more"><summary>Antakelser for minimumstrykket</summary>
        ${slider("minutes","Minutter fra bunnen til overflaten, med problemløsing",{min:4,max:20,value:p.minutes,unit:"min"})}
        ${slider("ascentDepth","Snittdybde på vei opp",{min:3,max:30,value:p.ascentDepth,unit:"m"})}
        <p>Snittdybden følger halve dybden til du flytter den selv. Forbruket er ofte høyere når noe har gått galt. Øk det hvis du er i tvil.</p>
      </details>
      <p class="dy-planlegg-problem" data-problem role="status"></p>`,
    below:`<section aria-labelledby="dy-planlegg-air"><h2 id="dy-planlegg-air">Lufta i flaska</h2>
      <p>Tallene du starter med er eksempler. Bytt dem ut med dine egne. Her ser du hva hver del av lufta skal brukes til.</p>
      <h3>Slik er det regnet</h3><ol class="dy-planlegg-sums" data-sums></ol>
      <p>Regnestykket sier bare hvor lenge lufta rekker. Nitrogenet setter en egen grense for tiden. Finn den i tabellen eller computeren din, og bruk den korteste. 30 meter er grensen for CMAS P2.</p>
      <p><a class="dy-link" href="#/diverse/diving">Finn et sted på dykkekartet</a></p>
    </section>
    <section aria-labelledby="dy-planlegg-own"><h2 id="dy-planlegg-own">Finn ditt eget forbruk</h2>
      <p>Bruk et rolig dykk du har gjort, der du vet snittdybden. Forbruket varierer fra dag til dag, så mål flere ganger.</p>
      <div class="dy-planlegg-grid"><div>
        ${slider("ownStart","Trykk før",{min:50,max:300,step:5,value:200,unit:"bar"})}
        ${slider("ownEnd","Trykk etter",{min:0,max:300,step:5,value:80,unit:"bar"})}
        ${slider("ownMinutes","Tid under vann",{min:5,max:90,value:40,unit:"min"})}
        ${slider("ownDepth","Snittdybde",{min:2,max:30,value:10,unit:"m"})}
      </div><div aria-live="polite"><p class="dy-planlegg-big" data-own></p><p data-own-sum></p>
        <button type="button" class="dy-button" data-use>Bruk i planen</button><p data-used></p></div></div>
    </section>`},
    {id:"klar",label:"Klar til dykk",html:`<h2 id="dy-planlegg-ready">Er du klar?</h2>
      <p>Gå gjennom punktene før hver dykkedag. Ett nei betyr at du venter, eller spør lege eller dykkeleder.</p>
      <ul class="dy-planlegg-ready">${READY.map(text=>`<li><label><input type="checkbox"><span>${esc(text)}</span></label></li>`).join("")}</ul>`,
    below:`<section aria-labelledby="dy-planlegg-before"><h2 id="dy-planlegg-before">Før dere går i vannet</h2>
      <div class="dy-planlegg-grid"><div><h3>Alarmplan</h3>${list(ALARM)}</div><div><h3>Sjekk av makker</h3>${list(CHECK)}</div></div>
    </section>`}
  ];
  // The gas tab shows the cylinder in zones in place of the dive.
  const scene=`${waterHTML()}
    <div class="dy-planlegg-bottle" data-bottle hidden>
      ${cylinderSVG("dy-planlegg-main","Flaske delt i soner")}
      <ul class="dy-planlegg-zones" data-zones aria-live="polite"></ul>
    </div>`;
  return partHTML({id:"planlegg",title:"Planlegg dykket",body:"",stage:stageHTML({id:"planlegg",title:"Planlegg dykket",
    lead:"Sett inn dine egne tall, og se hvor mye luft som går til turen ut, turen tilbake og oppstigningen.",tabs,scene})});
}

const polar=(angle,r)=>{const a=(angle-90)*Math.PI/180;return `${(80+r*Math.cos(a)).toFixed(1)} ${(80+r*Math.sin(a)).toFixed(1)}`};
const gaugeAngle=bar=>-135+Math.max(0,Math.min(300,bar))*.9;
const arc=(from,to,r)=>`M${polar(from,r)}A${r} ${r} 0 ${to-from>180?1:0} 1 ${polar(to,r)}`;
const minutes=value=>`${num(Math.floor(value+1e-9))} min`;

export function mount(root,{del=""}={}){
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
  // x is time and y is depth, so the line is the dive as a logbook draws it. The gauge stands above the surface.
  const water=data("water"),swimmer=data("swimmer"),diver=mountSwimmer(swimmer);
  let width=600,height=500,top=120;
  const x=time=>56+time/result.total*(width-112),y=depth=>top+depth/30*(height-top-140);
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
    const half=swimmer.offsetWidth/2;
    swimmer.style.transform=`translate(${(Math.max(half,Math.min(width-half,px))-half).toFixed(1)}px,${(py-swimmer.offsetHeight/2).toFixed(1)}px)`;
    diver.face(time>=result.turnTime&&time<result.total-.05?LEFT:RIGHT);
    data("metres").textContent=`${num(now.depth)} m`;
    data("needle").setAttribute("transform",`rotate(${gaugeAngle(now.bar).toFixed(1)} 80 80)`);
    data("bar").textContent=`${num(Math.max(0,now.bar))} bar`;
    drawLayers(live,layers(),{used:now.bar});
    const what=time>=result.total-.05?"Oppe":KIND[now.kind];
    data("now").textContent=what;
    find('[data-in="time"]').setAttribute("aria-valuetext",`${num(time,1)} minutter. ${what}, ${num(now.depth)} meter, ${num(Math.max(0,now.bar))} bar`);
  };
  const drawWater=()=>{
    width=water.clientWidth||width;height=water.clientHeight||height;top=width<520?128:160;
    data("profile").setAttribute("viewBox",`0 0 ${width} ${height}`);
    const wave=`M0 ${top}${Array.from({length:Math.ceil(width/80)},(_,i)=>`Q${i*80+20} ${top-7} ${i*80+40} ${top}T${i*80+80} ${top}`).join("")}`;
    data("surface").setAttribute("d",wave);data("sea").setAttribute("d",`${wave}V${height}H0Z`);
    data("scale").innerHTML=[10,20,30].map(metres=>`<path d="M0 ${y(metres)}H${width}" stroke="#fff" stroke-opacity=".12" stroke-width="2"/><text x="36" y="${y(metres)-6}" fill="#b9d6e3" font-size="14">${metres} m</text>`).join("");
  };
  const drawDive=()=>{
    const note=data("dive-problem");
    drawWater();
    data("dive").hidden=!result.legs;swimmer.hidden=!result.legs;
    note.textContent=result.legs?"":"Uten nok luft til dykket er det ikke noe dykk å tegne.";
    if(!result.legs){
      for(const name of ["route","done","bed","bed-line"])data(name).setAttribute("d","");
      data("marks").innerHTML="";data("now").textContent="";data("metres").textContent="";
      data("bar").textContent=`${num(state.start)} bar`;data("needle").setAttribute("transform",`rotate(${gaugeAngle(state.start)} 80 80)`);
      return;
    }
    const bed=y(state.depth)+Math.min(46,(height-top)/9);
    let ground=`M0 ${bed-10}`;
    for(let from=0,i=0;from<width;from+=120,i++)ground+=`Q${from+60} ${bed+(i%2?-12:14)} ${from+120} ${bed+(i%2?6:-4)}`;
    data("bed").setAttribute("d",`${ground}V${height}H0Z`);data("bed-line").setAttribute("d",ground);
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
    data("key").innerHTML=result.legs?`<p><span>Snu på</span> <strong>${turn} bar</strong></p><p><span>Minimumstrykk</span> <strong>${minimum.use} bar</strong></p>`:`<p class="dy-planlegg-problem">${esc(result.problem)}</p>`;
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

  // The dive plays in a calm loop until the reader takes the time slider or presses pause.
  const play=data("play"),calm=reducedMotion();
  let playing=!calm,clock=0;
  const setPlaying=value=>{playing=value;play.textContent=value?"Pause":"Spill av";play.setAttribute("aria-pressed",String(!value));if(value)clock=Number(find('[data-in="time"]').value)};
  const loop=animate(water,(t,delta)=>{
    if(!playing||!result?.legs||!delta)return;
    clock=clock>=result.total?0:clock+delta*result.total/26;
    find('[data-in="time"]').value=Math.min(clock,result.total);drawTime();
  });
  const sizes=new ResizeObserver(()=>{if(result)drawDive()});
  sizes.observe(water);
  if(calm)play.hidden=true;

  const input=event=>{
    const name=event.target.dataset.in;
    if(!name)return;
    if(name==="time"){setPlaying(false);drawTime()}
    else if(name.startsWith("own"))drawOwn();
    else{if(name==="ascentDepth")follows=false;draw();if(result.legs)notePlan()}
  };
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    if(button===play)return setPlaying(!playing);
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
  const tabs=bindTabs(root,{del,onChange:id=>{water.hidden=id==="gass";data("bottle").hidden=id!=="gass"}});
  return ()=>{tabs.destroy();loop.stop();sizes.disconnect();diver.stop();root.removeEventListener("input",input);root.removeEventListener("click",click)};
}

