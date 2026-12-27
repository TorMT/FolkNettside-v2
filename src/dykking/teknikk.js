// Technique: buoyancy, trim, the four kicks and changed conditions, all with one diver in one sea.
import {partHTML,reducedMotion,num} from "./dive-part.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {volumeAt,pressureAt} from "./dive-physics.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {KICKS,loop,phaseAt,phaseMiddle} from "./teknikk-spark.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {NEED_LEAD,POSES,TASK,airToHover,balance,drift,driftState,fill,holdTask,netLift,swing} from "./teknikk-fysikk.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {buoySVG,trimSVG,kickSVG,conditionSVG} from "./teknikk-tegning.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

const n=v=>Math.round(v*10)/10;
const slider=(name,label,min,max,step,value)=>`<label class="dy-control"><span>${label} <output data-out="${name}"></output></span><input type="range" data-in="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const button=(data,text,extra="")=>`<button type="button" class="dy-button" ${data} ${extra}>${text}</button>`;
const START={lead:9,depth:10,breath:0},TIPPED={arms:80,knees:10,head:10};
const TABS=[["buoy","Oppdrift"],["trim","Trim"],["kick","Spark"]];
const VIEWS=[["side","Fra siden"],["back","Bakfra"],["top","Ovenfra"]];

const CONDITIONS=[
  {id:"deep",name:"Dypdykk",points:[
    "Gassen går fortere. Ha nok til at to kommer opp, og avtal trykket før dykket.",
    "Dybderus: på 30 m merker de fleste noe til det. Du husker og tenker dårligere.",
    "Det er mindre å gå på for tid og dybde. Lag en plan, også for om dykket blir lengre.",
    "Øv på å holde dybden i fritt vann før du trenger det."],
    extra:`<p>Vannet tar det røde lyset først. Gå ned og se på den røde bøya, og tenn lykta.</p><div data-3d>${slider("deep","Dybde",0,30,1,3)}</div><div class="dy-teknikk-row" data-3d>${button('data-act="torch"',"Tenn lykta",'aria-pressed="false"')}</div>`},
  {id:"current",name:"Strøm",points:[
    "Planlegg så du slipper å svømme mot strømmen.",
    "Ha beredskap på overflaten og markeringsbøye med deg.",
    "Strømmen kan snu, være ulik på ulike dybder og gå opp eller ned.",
    "Spør dykkere som kjenner stedet."],
    extra:`<p>Start mot strømmen. Da får du hjelp på vei tilbake, når du har brukt mest gass og er mest sliten. Se hvor fort bunnen glir forbi med samme spark.</p><div class="dy-teknikk-row">${button('data-way="against"',"Ut mot strømmen",'aria-pressed="true"')}${button('data-way="with"',"Hjem med strømmen",'aria-pressed="false"')}</div>`},
  {id:"night",name:"Natt",points:[
    "Bruk mest lyssignaler, og beveg lyset rolig.",
    "Ikke lys makkeren i ansiktet.",
    "Ha med reservelykt.",
    "Dykkeflagget må være belyst."],
    extra:`<div class="dy-teknikk-row" data-3d>${button('data-act="torch"',"Tenn lykta",'aria-pressed="false"')}</div>`},
  {id:"wreck",name:"Vrak",points:[
    "Gå gjerne ned og opp langs en line.",
    "Les om vraket og lag en plan for hvor dere skal.",
    "Deler kan være løse. Vær varsom, og ikke gå inn i vraket uten opplæring.",
    "Se opp for garn og snøre. Spark rolig så sikten holder seg."],extra:""}
];

export function pageHTML(){
  return partHTML({id:"teknikk",title:"Teknikk",lead:"Du styrer dykkeren. Dra i bildet for å se rundt.",body:`
    <div class="dy-teknikk-world" data-t="world">
      <div class="dy-teknikk-stage" data-t="stage">
        <svg class="dy-teknikk-drawing" data-t="drawing" viewBox="-290 -270 580 540" role="img" aria-label="Tegning av dykkeren"></svg>
        <canvas data-t="canvas" tabindex="0" role="img" aria-label="Dykkeren i 3D. Dra eller bruk piltastene for å se rundt."></canvas>
        <span class="dy-teknikk-force is-up" data-t="uplabel" hidden>Løft</span><span class="dy-teknikk-force" data-t="downlabel" hidden>Vekt</span>
        <div class="dy-teknikk-hud"><p data-t="state" role="status"></p>
          <p class="dy-teknikk-key" data-t="key" hidden><span class="is-b">Oppdriftspunkt</span><span class="is-g">Tyngdepunkt</span></p></div>
      </div>
      <div class="dy-teknikk-column">
        <section class="dy-teknikk-lab" data-mode="lab" aria-label="Øv på teknikk">
          <div class="dy-teknikk-tabs" role="tablist" aria-label="Velg teknikk">${TABS.map(([id,name],i)=>`<button type="button" role="tab" id="dy-t-tab-${id}" aria-controls="dy-t-${id}" aria-selected="${!i}" tabindex="${i?-1:0}" data-tab="${id}">${name}</button>`).join("")}</div>

          <div role="tabpanel" id="dy-t-buoy" aria-labelledby="dy-t-tab-buoy">
            <p>Du står stille når oppdriften er like stor som vekten. Her er ${NEED_LEAD} kg bly riktig. Har du mer, må luft i vesten bære resten.</p>
            <div class="dy-teknikk-task"><h2>Oppgave</h2><p>Bli liggende i ro på ${TASK.depth} meter i ${TASK.seconds} sekunder.</p>
              <div class="dy-teknikk-row">${button('data-act="task"',"Start oppgaven",'aria-pressed="false"')}</div>
              <progress data-t="held" max="${TASK.seconds}" value="0" hidden aria-label="Sekunder i ro"></progress><p data-t="task" role="status"></p></div>
            <div class="dy-teknikk-row">${button('data-act="fill"',"Fyll litt")}${button('data-act="vent"',"Slipp ut litt")}${button('data-act="hover"',"Finn balansen")}</div>
            ${slider("breath","Pust",-1.5,1.5,.1,START.breath)}${slider("lead","Bly",4,13,.5,START.lead)}${slider("depth","Dybde",0,30,.5,START.depth)}
            <p data-t="vest"></p>
            <h3>Hvorfor for mye bly gjør deg urolig</h3>
            <div class="dy-teknikk-swing" data-t="swing"></div>
            <p class="dy-teknikk-small">Modellen regner 1 liter fortrengt vann som 1 kg oppdrift. Den ser bort fra at drakten trykkes sammen og at flasken blir lettere når du bruker gass. Velg bly så du kan holde deg nede med lite gass igjen.</p>
          </div>

          <div role="tabpanel" id="dy-t-trim" aria-labelledby="dy-t-tab-trim" hidden>
            <p>Tyngdepunktet er der vekten samler seg. Oppdriftspunktet er der løftet samler seg. Kroppen dreier til oppdriftspunktet står rett over tyngdepunktet.</p>
            <div class="dy-teknikk-task"><h2>Oppgave</h2><p>Få dykkeren til å ligge vannrett.</p><p data-t="trimtask" role="status"></p></div>
            ${slider("arms","Armer",0,100,5,TIPPED.arms)}${slider("knees","Knær",0,110,5,TIPPED.knees)}${slider("head","Hode",0,60,5,TIPPED.head)}
            <div class="dy-teknikk-row">${button('data-pose="standing"',"Stående",'aria-pressed="false"')}${button('data-pose="level"',"Vannrett",'aria-pressed="false"')}${button('data-pose="own"',"Prøv selv",'aria-pressed="true"')}</div>
            <p data-t="trimtext" aria-live="polite"></p>
            <p class="dy-teknikk-small">Forenklet: avstanden mellom punktene er tegnet større enn den er. Hvor vekter og flaske sitter, og hvilken drakt du har, betyr også mye. Prøv deg fram i vannet med rolige bevegelser.</p>
          </div>

          <div role="tabpanel" id="dy-t-kick" aria-labelledby="dy-t-tab-kick" hidden>
            <p>God avveining og trim gjør sparkene mye lettere.</p>
            <div class="dy-teknikk-row">${KICKS.map(k=>button(`data-kick="${k.id}"`,k.name,'aria-pressed="false"')).join("")}</div>
            <h2 data-t="kickname"></h2><p data-t="kicklead"></p>
            <div class="dy-teknikk-row" role="group" aria-label="Synsvinkel">${VIEWS.map(([id,name])=>button(`data-view="${id}"`,name,'aria-pressed="false"')).join("")}</div>
            <div class="dy-teknikk-row" role="group" aria-label="Faser" data-t="phases"></div>
            <p class="dy-teknikk-phase" data-t="phasetext"></p>
            <div class="dy-teknikk-row" data-t="motion">${button('data-act="pause"',"Pause")}</div>
            ${slider("speed","Fart på visningen",.2,1.4,.1,.8)}
            <p><strong>Virvler det opp bunnen?</strong> <span data-t="silt"></span></p>
          </div>
        </section>
        ${CONDITIONS.map(c=>`<section class="dy-teknikk-cond" id="dy-t-${c.id}" data-mode="${c.id}" aria-labelledby="dy-t-${c.id}-h"><h2 id="dy-t-${c.id}-h">${c.name}</h2>${c.extra}<ul>${c.points.map(p=>`<li>${p}</li>`).join("")}</ul></section>`).join("")}
      </div>
    </div>`});
}

export function mount(root,{del=""}={}){
  const page=root.querySelector(".dy-page-teknikk"),calm=reducedMotion();
  const find=name=>page.querySelector(`[data-t="${name}"]`),input=name=>page.querySelector(`[data-in="${name}"]`),act=name=>page.querySelector(`[data-act="${name}"]`);
  const out=(name,text)=>{page.querySelector(`[data-out="${name}"]`).textContent=text;input(name).setAttribute("aria-valuetext",text)};
  const press=(selector,wanted,key)=>{for(const b of page.querySelectorAll(selector))b.setAttribute("aria-pressed",String(b.dataset[key]===wanted))};
  // Live regions are only rewritten when the words change.
  const say=(name,text)=>{const element=find(name);if(element.textContent!==text)element.textContent=text};
  const narrow=matchMedia("(max-width: 760px)"),world=find("world"),stage=find("stage"),drawing=find("drawing"),canvas=find("canvas");

  let tab="buoy",mode="buoy",view=null,stopped=false,clock=0,last=0,frame=0,timer=0,visible=true;
  const buoy={...START,air:airToHover(START)};
  let task=false,held=0,done=false;
  const trim={...TIPPED};let posture="own";
  let kick=KICKS[0],side=kick.view,u=phaseMiddle(kick,1),travel=0,paused=false,shown=-1;
  let torch=false,way="against",deep=3;

  // ---- What the scene and the drawing are given ----
  const still=i=>phaseMiddle(kick,i)+(kick.id==="flutter"?.13:0);
  const sceneState=()=>{
    const net=netLift(buoy);
    const flow=mode==="buoy"?[0,driftState(net)==="still"?0:-Math.max(-1,Math.min(1,net*.4)),0]
      :mode==="kick"?[0,0,-kick.direction*.35]:mode==="current"?[0,0,way==="against"?-1.45:.35]:[0,0,0];
    return {mode,torch,flow,way,
      buoy:{depth:buoy.depth,litres:volumeAt(buoy.air,buoy.depth),extra:buoy.lead-NEED_LEAD,breath:buoy.breath,lift:net},
      trim:{...trim,...balance(trim)},ground:mode==="kick"?-kick.direction*(paused||calm?0:.12+.45*loop(kick.glide,u))*Number(input("speed").value):mode==="current"?(way==="against"?-.15:1.6):null,kick:{kick,u,view:side,moving:!paused&&!calm},deep,swim:{kick:KICKS[2],u:calm?.13:clock/1.8%1},
      line:mode==="buoy"||mode==="deep",target:mode==="buoy"&&task?TASK.depth:null,inside:Math.abs(buoy.depth-TASK.depth)<=TASK.slack};
  };
  let angle=balance(trim).angle;
  function draw(delta=0){
    if(view?.render(sceneState(),{clock,delta:calm?0:delta})){
      const points=view.labels();
      for(const [key,name] of [["up","uplabel"],["down","downlabel"]]){
        const element=find(name),at=points[key];element.hidden=!at;
        if(at)element.style.transform=`translate(${n(at[0]+10)}px,${n(at[1]-12)}px)`;
      }
      return;
    }
    if(view)return;
    const target=balance(trim).angle;
    angle=calm||!delta?target:angle+(target-angle)*Math.min(1,delta*1.6);
    drawing.setAttribute("viewBox",mode==="trim"?"-290 -270 580 540":"-290 -170 560 340");
    drawing.innerHTML=mode==="buoy"?buoySVG(buoy,clock,calm):mode==="trim"?trimSVG(trim,angle):mode==="kick"?kickSVG(kick,u,side==="side"?"side":"top",travel):conditionSVG(mode,calm?.45:clock);
  }

  function hud(){
    let text="";
    if(mode!=="trim")find("state").classList.remove("is-done");
    if(mode==="buoy"){
      const net=netLift(buoy),move=driftState(net);
      text=`${num(buoy.depth,1)} m. `+{up:`Stiger. ${num(net,1)} kg for lett.`,down:`Synker. ${num(-net,1)} kg for tung.`,still:"Står stille."}[move];
    }else if(mode==="trim"){
      const tilt=Math.round(Math.abs(balance(trim).angle));
      text=tilt<8?"Vannrett":`${tilt}° fra vannrett`;
    }else if(mode==="kick")text=`${kick.name}: ${kick.phases[phaseAt(kick,u)].name.toLowerCase()}`;
    else if(mode==="deep")text=`${num(deep)} m, ${num(pressureAt(deep),1)} bar${torch?", med lykt":", uten lykt"}`;
    else if(mode==="current")text=way==="against"?"Mot strømmen: bunnen glir sakte forbi.":"Med strømmen: det går fort over bunnen.";
    else if(mode==="night")text=torch?"Lykta lyser.":"Uten lykt ser du nesten ingenting.";
    else text="Hold avstand til vraket.";
    say("state",text);
    find("key").hidden=mode!=="trim";
  }

  // ---- Buoyancy ----
  function buoyText(){
    const depth=Math.max(3,buoy.depth);
    out("lead",`${num(buoy.lead,1)} kg`);out("depth",`${num(buoy.depth,1)} m`);
    out("breath",Math.abs(buoy.breath)<.05?"vanlig":`${num(Math.abs(buoy.breath),1)} liter ${buoy.breath>0?"inn":"ut"}`);
    find("vest").innerHTML=`Luft i vesten: <strong>${num(volumeAt(buoy.air,buoy.depth),1)} liter</strong> på ${num(buoy.depth,0)} m.${buoy.depth>=3?` Tre meter høyere fyller den samme luften ${num(volumeAt(buoy.air,buoy.depth-3),1)} liter.`:""}`;
    const row=(name,lead)=>{const s=swing({lead,depth});return `<div><span>${name}</span><i style="--w:${n(Math.min(100,s.change/3*100))}%"></i><strong>+${num(s.change,1)} kg</strong></div>`};
    const excess=Math.max(0,buoy.lead-NEED_LEAD),s=swing({lead:buoy.lead,depth});
    find("swing").innerHTML=`<p>${excess?`Med ${num(excess,1)} kg for mye bly trenger du ${num(s.here,1)} liter i vesten på ${num(depth,0)} m. Stiger du 3 m, vokser det til ${num(s.above,1)} liter, og det drar deg videre oppover.`:"Uten ekstra bly er det ingen luft i vesten som kan vokse når du stiger."} Jo mer luft i vesten, jo mer må du fylle og slippe.</p>
      <p>Ekstra oppdrift etter 3 m stigning fra ${num(depth,0)} m:</p>${row("2 kg for mye",NEED_LEAD+2)}${row("6 kg for mye",NEED_LEAD+6)}${row("Ditt valg",buoy.lead)}`;
  }
  function setTask(on){
    task=on;held=0;done=false;
    const b=act("task");b.setAttribute("aria-pressed",String(on));b.textContent=on?"Avslutt oppgaven":"Start oppgaven";
    input("depth").disabled=act("hover").disabled=on;find("held").hidden=!on;find("held").value=0;
    if(on){Object.assign(buoy,{depth:12,breath:0});buoy.air=airToHover(buoy);input("depth").value=12;input("breath").value=0;buoyText()}
    say("task",on?"Du starter på 12 m. Gi vesten litt luft, og slipp ut igjen før farten tar deg.":"");
  }
  function float(delta){
    const next=drift(buoy,delta);
    if(next.depth!==buoy.depth){Object.assign(buoy,next);input("depth").value=buoy.depth;buoyText()}
    if(!task||done)return;
    const before=held;
    held=holdTask(held,{depth:buoy.depth,net:netLift(buoy)},delta);find("held").value=held;
    if(held>=TASK.seconds){done=true;say("task","Du klarte det: i ro på 8 meter i 10 sekunder.")}
    else if(held>0)say("task","Der ja. Hold deg i ro.");
    else if(before>0)say("task","Du gled ut. Finn roen igjen.");
  }

  // ---- Trim ----
  function showTrim(){
    out("arms",trim.arms<25?"frem":trim.arms>75?"langs siden":"halvveis");out("knees",`bøyd ${trim.knees}°`);out("head",`løftet ${trim.head}°`);
    const target=balance(trim).angle,tilt=Math.round(Math.abs(target));
    const where=tilt<8?"Dykkeren blir liggende vannrett.":target<0?`Beina synker. Dykkeren stopper ${tilt}° fra vannrett med hodet øverst.`:`Hodet synker. Dykkeren stopper ${tilt}° fra vannrett med beina øverst.`;
    const why=posture==="level"?"Armene frem og knærne bøyd flytter vekt mot hodet, så punktene havner over hverandre mens kroppen ligger flatt."
      :posture==="standing"?"Armene langs siden og strake bein flytter vekt mot føttene. Luften i vesten renner opp mot skuldrene og vipper enda mer."
      :"Armer frem og bøyde knær flytter vekt mot hodet, og beina løftes. Hodet veier lite her, men betyr mye for strømlinjen.";
    find("trimtext").textContent=`${where} ${why}`;
    say("trimtask",tilt>=8?"":posture==="own"?"Du klarte det: dykkeren ligger vannrett.":"Slik ser det ut. Trykk Prøv selv og finn det selv.");
    if(tilt<8&&posture==="own")find("state").classList.add("is-done");else find("state").classList.remove("is-done");
    press("[data-pose]",posture,"pose");
  }

  // ---- Kicks ----
  function showPhase(){
    const phase=phaseAt(kick,u);
    if(phase!==shown){shown=phase;find("phasetext").textContent=kick.phases[phase].text;press("[data-phase]",String(phase),"phase")}
  }
  const setPaused=value=>{paused=value;act("pause").textContent=value?"Spill av":"Pause"};
  function chooseKick(id){
    kick=KICKS.find(k=>k.id===id);side=kick.view;u=calm||paused?still(1):0;shown=-1;
    find("kickname").textContent=kick.name;find("kicklead").textContent=kick.lead;find("silt").textContent=kick.silt;
    find("phases").innerHTML=kick.phases.map((p,i)=>button(`data-phase="${i}"`,p.name,'aria-pressed="false"')).join("");
    press("[data-kick]",id,"kick");press("[data-view]",side,"view");showPhase();
  }
  const showSpeed=()=>out("speed",`${num(Number(input("speed").value),1)}×`);

  // ---- The one loop ----
  function tick(delta){
    clock+=delta;
    if(mode==="buoy")float(delta);
    if(mode==="kick"&&!paused&&!calm){
      const step=delta*Number(input("speed").value);
      u=(u+step/kick.seconds)%1;travel+=step*kick.direction*60;showPhase();
    }
  }
  const run=now=>{
    frame=0;
    const delta=last?Math.min(.05,(now-last)/1000):0;last=now;
    tick(delta);hud();draw(delta);queue();
  };
  const queue=()=>{if(!stopped&&!calm&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(run)};
  const wake=()=>{last=0;queue()};
  const refresh=()=>{hud();if(calm||!visible)draw()};
  // Without motion there are no frames, but a diver that is out of balance still moves.
  if(calm)timer=setInterval(()=>{
    if(mode!=="buoy"||!visible||document.hidden||driftState(netLift(buoy))==="still"&&!(task&&!done))return;
    tick(.25);refresh();
  },250);
  const watcher=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;wake()});
  watcher.observe(stage);document.addEventListener("visibilitychange",wake);

  // ---- Which part of the page is being read ----
  const sections=[...page.querySelectorAll("[data-mode]")];
  const setMode=wanted=>{
    const next=wanted==="lab"?tab:wanted;
    if(next===mode)return;
    mode=next;torch=false;press('[data-act="torch"]',"","act");
    for(const b of page.querySelectorAll('[data-act="torch"]'))b.textContent="Tenn lykta";
    for(const name of ["uplabel","downlabel"])find(name).hidden=true;
    refresh();
  };
  const follow=()=>{
    const line=innerHeight*(narrow.matches?.8:.55);
    setMode((sections.findLast(s=>s.getBoundingClientRect().top<line)||sections[0]).dataset.mode);
  };
  function chooseTab(id,focus){
    tab=id;
    for(const b of page.querySelectorAll("[data-tab]")){
      const on=b.dataset.tab===id;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;
      page.querySelector(`#dy-t-${b.dataset.tab}`).hidden=!on;
      if(on&&focus)b.focus();
    }
    setMode("lab");
  }

  const click=event=>{
    const target=event.target.closest?.("button");
    if(!target)return;
    const {act:what,pose:wanted,kick:id,view:angleName,phase,tab:picked,way:direction}=target.dataset;
    const section=target.closest("[data-mode]");
    if(picked)return chooseTab(picked);
    if(section)setMode(section.dataset.mode);
    if(id)chooseKick(id);
    else if(angleName){side=angleName;press("[data-view]",side,"view")}
    else if(phase!==undefined){u=still(Number(phase));if(!calm)setPaused(true);showPhase()}
    else if(wanted){
      posture=wanted;
      if(POSES[wanted]){Object.assign(trim,POSES[wanted]);for(const key in trim)input(key).value=trim[key]}
      else{Object.assign(trim,TIPPED);for(const key in trim)input(key).value=trim[key]}
      showTrim();
    }
    else if(direction){way=direction;press("[data-way]",way,"way")}
    else if(what==="fill"||what==="vent"){buoy.air=fill(buoy.air,what==="fill"?.3:-.3,buoy.depth);if(what==="vent")view?.vent();buoyText()}
    else if(what==="hover"){buoy.air=airToHover(buoy);buoy.breath=0;input("breath").value=0;buoyText()}
    else if(what==="task")setTask(!task);
    else if(what==="torch"){torch=!torch;target.setAttribute("aria-pressed",String(torch));target.textContent=torch?"Slukk lykta":"Tenn lykta"}
    else if(what==="pause")setPaused(!paused);
    refresh();
  };
  const change=event=>{
    const name=event.target.dataset?.in;
    if(!name)return;
    const value=Number(event.target.value);
    if(name==="speed")return showSpeed();
    setMode(event.target.closest("[data-mode]").dataset.mode);
    if(name==="deep"){deep=value;out("deep",`${num(deep)} m`)}
    else if(name in trim){trim[name]=value;posture="own";showTrim()}
    else{
      buoy[name]=value;
      if(name==="depth")buoy.air=fill(buoy.air,0,value);
      buoyText();
    }
    refresh();
  };
  const keys=event=>{
    const at=TABS.findIndex(([id])=>id===event.target.dataset?.tab),step={ArrowRight:1,ArrowLeft:-1}[event.key];
    if(at<0||!step)return;
    event.preventDefault();chooseTab(TABS[(at+step+TABS.length)%TABS.length][0],true);
  };
  let scrolled=0;
  const scroll=()=>{scrolled||=requestAnimationFrame(()=>{scrolled=0;follow()})};
  const resize=()=>{if(calm||!visible)draw()};
  page.addEventListener("click",click);page.addEventListener("input",change);page.addEventListener("keydown",keys);
  addEventListener("scroll",scroll,{passive:true});addEventListener("resize",resize);

  // A link may name one of the tabs, #/dykking/teknikk?del=trim.
  if(TABS.some(([id])=>id===del))chooseTab(del);
  buoyText();showTrim();chooseKick(kick.id);showSpeed();out("deep",`${num(deep)} m`);
  if(calm){find("motion").hidden=true;input("speed").closest("label").hidden=true}
  hud();draw();wake();

  // The drawing stays until the 3D picture is ready, and for good if it never is.
  import("./teknikk-scene.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75").then(async module=>{
    if(stopped)return;
    const created=await module.createStage(canvas,{shift:()=>narrow.matches?0:.19,lost:()=>{view?.dispose();view=null;stage.classList.remove("is-live");draw()}});
    if(stopped)return created.dispose();
    view=created;view.onDrag=()=>{if(calm)draw()};
    stage.classList.add("is-live");draw();
  }).catch(error=>{if(!stopped){console.warn("3D scene unavailable",error);stage.classList.add("is-flat")}});

  return ()=>{
    stopped=true;cancelAnimationFrame(frame);cancelAnimationFrame(scrolled);clearInterval(timer);watcher.disconnect();
    document.removeEventListener("visibilitychange",wake);removeEventListener("scroll",scroll);removeEventListener("resize",resize);
    page.removeEventListener("click",click);page.removeEventListener("input",change);page.removeEventListener("keydown",keys);
    view?.dispose();view=null;
  };
}
