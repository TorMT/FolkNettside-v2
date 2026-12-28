// The equipment page: what each part does, shown in drawings the reader can work.
import {partHTML,stageHTML,bindTabs,figureHTML,mountFigure,animate,reducedMotion,num,esc} from "./dive-part.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {gearStageHTML,gearViewHTML,mountGearStage} from "./gear-stage.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {GEAR_SCENES} from "./gear-scenes.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {noteGear,noteVisit} from "./portal-progress.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {drillHTML,linkTo} from "./portal-links.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {pressureAt,volumeAt} from "./dive-physics.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {airPlace,valveWorks,twinset,VALVES} from "./utstyr-logic.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {VEST_PARTS,vestPoint,VALVE_TEXT,AIR_TEXT} from "./utstyr-data.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {vestSVG,wingPath,jacketPath,leadPath,FLOW} from "./utstyr-vest.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {diverSceneSVG,diverMarkup,badgeMarkup,valveAt} from "./utstyr-diver.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {steps,mark,gearHTML,mountGear} from "./utstyr-gear.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {groupHTML,groupMoreHTML,packsHTML,guideNoteHTML,sceneHTML,mountGuide} from "./utstyrsguide.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {GROUPS} from "./utstyrsguide-data.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {secondStageSVG,firstStageSVG,drysuitSVG,suitPath,twinsetSVG} from "./utstyr-art.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const button=(name,value,text,pressed)=>`<button type="button" class="dy-button" data-dy-${name}="${value}"${pressed===undefined?"":` aria-pressed="${pressed}"`}>${text}</button>`;
const row=(label,buttons)=>`<div class="dy-utstyr-row" role="group" aria-label="${label}">${buttons}</div>`;
// A drawing stays closed until it is opened from the part it belongs to.
const section=(id,title,lead,body)=>`<section class="dy-utstyr-panel dy-utstyr-${id}-part" id="dy-utstyr-${id}" data-dy-panel="${id}" aria-labelledby="dy-utstyr-${id}-title" hidden><div class="dy-utstyr-head"><h2 id="dy-utstyr-${id}-title" tabindex="-1">${title}</h2><button type="button" class="dy-button" data-dy-close aria-label="Lukk ${title}">Lukk</button></div><p>${lead}</p>${body}</section>`;
/** The drawings, the 3D scenes they are opened from, and what the button says. */
export const DRAWINGS=[["valve","Finn ventilen som ligger høyest",["dykker","vest"]],["vest","Vingevest eller jakkevest",["vest"]],["reg","Se ventilen åpne og lukke",["pusteventil"]],
  ["suit","Prøv tørrdrakten",["dykker"]],["lead","Løs ut blyet",["dykker","vest"]],["twin","Steng kraner",["dobbeltsett"]],
  ["fins","Spark med finnene",["maske"]],["instruments","Les av og sett kurs",["instrumenter"]]];
const menuHTML=`<nav class="dy-utstyr-menu" aria-label="Prøv selv"><h2>Prøv selv</h2><div class="dy-utstyr-row">${DRAWINGS.map(([id,name,scenes])=>`<button type="button" class="dy-button" data-dy-draw="${id}" data-scenes="${scenes.join(" ")}" aria-controls="dy-utstyr-${id}" aria-expanded="false"${scenes.includes("dykker")?"":" hidden"}>${name}</button>`).join("")}${
  // What the 3D training shows better has no drawing here.
  GEAR_SCENES.filter(scene=>scene.drill3d).map(scene=>`<a class="dy-button dy-utstyr-go" data-scenes="${scene.id}" href="${linkTo("ovelser",scene.drill3d)}" hidden>${scene.toText}</a>`).join("")}</div></nav>`;
const split=(drawing,side)=>`<div class="dy-utstyr-split"><div class="dy-utstyr-stage">${drawing}</div><div>${side}</div></div>`;
const pause='<button type="button" class="dy-button" data-dy-pause aria-pressed="false" hidden>Pause</button>';

const VEST_DRILLS={inflate:"opp-ned",deflate:"opp-ned",shoulder:"opp-ned",bottom:"opp-ned",weight:"trim"};

const BREATH={
  in:["Du suger. Trykket i huset faller, og membranen bøyes inn.","Membranen trykker på hevarmen.","Hevarmen drar pluggen fra setet.","Luften strømmer til munnen."],
  out:["Utpusten øker trykket, og membranen går tilbake.","Hevarmen slippes fri.","Fjæra trykker pluggen mot setet.","Utåndingsluften går ut gjennom flappen nederst."]
};

export function pageHTML(){
  const points=VEST_PARTS.map(part=>vestPoint(part,"wing"));
  const body=
    section("vest","Vingevest eller jakkevest","Jakkevesten har luft rundt livet, vingen bare på ryggen. Bytt vest, og trykk på et tall. Dykkeren vises forfra, så dykkerens venstre side er til høyre.",
      row("Type vest",button("vest","wing","Vingevest",true)+button("vest","jacket","Jakkevest",false))+
      figureHTML({id:"utstyr-vest",label:"Delene på vesten",svg:vestSVG(),points})+
      row("Vis igjen",button("replay","1","Vis bevegelsen igjen")))+
    section("valve","Finn ventilen som ligger høyest","Luft stiger. Vipp dykkeren, og prøv ventilene. Bare en ventil som ligger ved luften kan slippe den ut.",
      split(diverSceneSVG(),`<label class="dy-control">Stilling <output data-dy-angle-out></output><input type="range" min="-60" max="90" step="5" value="90" data-dy-angle></label>
        <p data-dy-air-text></p>${row("Prøv en ventil",VALVES.map(id=>button("try",id,`${VALVES.indexOf(id)+1}. ${VALVE_TEXT[id].name}`)).join(""))}
        <p class="dy-utstyr-answer" data-dy-answer aria-live="polite">Velg en ventil.</p>`))+
    section("reg","Pusteventilen","Førstetrinnet på flasken senker trykket til et mellomtrykk. Andretrinnet i munnen gir deg luft med samme trykk som vannet rundt deg, når du trenger den.",
      `<h3>Andretrinnet</h3>${split(secondStageSVG(),`${row("Pust",button("breath","in","Pust inn")+button("breath","out","Pust ut"))}
        <p class="dy-utstyr-answer" data-dy-breath-text aria-live="polite"></p>
        ${steps("breath",BREATH.in)}
        <h3>Ventiltype og feil</h3>${row("Ventiltype",button("design","down","Medstrøms",true)+button("design","up","Motstrøms",false))}
        ${row("Feil",button("fail","1","Førstetrinnet gir for høyt trykk",false)+pause)}
        <p data-dy-design-text></p>`)}
      <h3>Førstetrinnet</h3>${split(firstStageSVG(),`${row("Førstetrinn",button("balance","yes","Balansert",true)+button("balance","no","Ubalansert",false))}
        <p data-dy-balance-text aria-live="polite"></p><p>Flasketrykket går inn til venstre. Ut til høyre går mellomtrykket, omtrent 6–12 bar over trykket rundt deg.</p>`)}`)+
    section("suit","Tørrdrakt","Gass inn i drakten hindrer at den klemmer og holder deg varm. Den utvider seg på vei opp og må ut igjen.",
      split(drysuitSVG(),`${row("Ventilene",button("inlet","1","Trykk på innventilen")+button("lift","1","Løft venstre arm",false)+button("dump","1","Slipp ut luft"))}
        ${steps("suit",["Du går ned, og drakten klemmer.","Trykk på innventilen, så gass går inn.","På vei opp utvider gassen seg. Løft armen.","Gassen går ut gjennom utventilen."])}
        <p class="dy-utstyr-answer" data-dy-suit-text aria-live="polite">Innventilen sitter på brystet. Utventilen sitter på venstre overarm.</p>
        <p>Utventilen må ligge høyest for at luften skal nå den. Løft armen, og løft skulderen litt. Holder du armen ned, blir luften værende. Mange har ventilen litt åpen, slik at den slipper ut av seg selv når armen løftes.</p>`)+
      `<h3>Neopren eller skall</h3><label class="dy-control">Dybde <output data-dy-depth-out></output><input type="range" min="0" max="30" value="0" data-dy-depth></label>
      <div class="dy-utstyr-cloth"><figure><svg viewBox="0 0 240 110" role="img" aria-label="Snitt av neopren med gassbobler som presses sammen"><g data-dy-neo></g></svg><figcaption data-dy-neo-text></figcaption></figure>
      <figure><svg viewBox="0 0 240 110" role="img" aria-label="Snitt av skallstoff, like tykt på alle dyp"><rect class="dy-utstyr-gear" x="10" y="47" width="220" height="16" rx="4"/><path class="dy-utstyr-line" d="M20 55H220"/></svg><figcaption>Skall: like tykt på alle dyp. Stoffet gir lite varme, så du kler deg godt under.</figcaption></figure></div>
      <p>Neopren varmer godt selv, men mister tykkelse og oppdrift i dybden. Det tapet må du kompensere med gass. Gassen inne i drakten presses også sammen, uansett draktype.</p>`)+
    section("twin","Flaske og kraner","En enkeltflaske har én kran. Den åpnes før dykket, og du kontrollerer med manometeret og ved å puste at gassen kommer. Et dobbeltsett er to flasker med en kran på hver og en isolator mellom. Steng og åpne kranene, velg en lekkasje og se hva som fortsatt har gass. Dobbeltsett krever egen opplæring.",
      split(twinsetSVG(),`${row("Kraner",[["left","Venstre kran"],["iso","Isolator"],["right","Høyre kran"]].map(([id,name])=>button("knob",id,`${name}: <span>åpen</span>`,true)).join(""))}
        <label class="dy-control">Lekkasje<select class="dy-utstyr-select" data-dy-leak><option value="none">Ingen</option><option value="post-left">Ved venstre førstetrinn</option><option value="post-right">Ved høyre førstetrinn</option><option value="neck-left">I halsen på venstre flaske</option></select></label>
        <p class="dy-utstyr-answer" data-dy-twin-text aria-live="polite"></p>
        <p>Her går høyre side til hovedpusteventilen og venstre til reserven. Slanger til vest, drakt og manometer er utelatt.</p>`))+
    gearHTML(section);
  const stage=stageHTML({id:"utstyr",title:"Utstyret",lead:"Hva hver ting er, hvorfor du har den og hvor den sitter.",
    tabs:[{id:"dykker",label:"Hele dykkeren",html:gearStageHTML(),below:menuHTML+body},
      ...GROUPS.map(group=>({id:group.id,label:group.name,html:groupHTML(group),below:groupMoreHTML(group)})),
      {id:"pakker",label:"Huskelister",html:packsHTML()}],
    scene:`<div class="dy-utstyr-sticky">${gearViewHTML()}${sceneHTML()}</div>`});
  return partHTML({id:"utstyr",title:"Utstyret",lead:"",body:guideNoteHTML(),stage});
}

const bubbles=(at,time,count=7,rise=110)=>Array.from({length:count},(_,i)=>{
  const t=(time*.8+i/count)%1;
  return `<circle class="dy-utstyr-bubble" cx="${(at[0]+Math.sin(i*2.4+t*7)*9).toFixed(1)}" cy="${(at[1]-t*rise).toFixed(1)}" r="${(3+(i%3)*2+t*2).toFixed(1)}" opacity="${(1-t*.8).toFixed(2)}"/>`;
}).join("");
const towards=(value,target,step)=>value<target?Math.min(target,value+step):Math.max(target,value-step);

export function mount(root,{del=""}={}){
  const calm=reducedMotion(),cleanups=[],one=selector=>root.querySelector(selector),all=selector=>[...root.querySelectorAll(selector)];
  const listen=(target,type,handler)=>{target.addEventListener(type,handler);cleanups.push(()=>target.removeEventListener(type,handler))};
  const press=(name,handler)=>all(`[data-dy-${name}]`).forEach(element=>listen(element,"click",()=>handler(element.getAttribute(`data-dy-${name}`),element)));
  const choose=(name,value)=>all(`[data-dy-${name}]`).forEach(element=>element.setAttribute("aria-pressed",String(element.getAttribute(`data-dy-${name}`)===value)));
  const loop=(element,draw,options)=>{const player=animate(element,draw,options);cleanups.push(()=>player.stop());return player};

  vest();valves();regulator();suit();twin();
  mountGear({one,listen,press,choose,loop,calm});
  const panels=all("[data-dy-panel]"),menu=all("[data-dy-draw]");
  const open=(id,move=true)=>{
    for(const panel of panels)panel.hidden=panel.dataset.dyPanel!==id;
    for(const item of menu)item.setAttribute("aria-expanded",String(item.dataset.dyDraw===id));
    const panel=id&&one(`#dy-utstyr-${id}`);
    if(!panel||!move)return;
    noteVisit("utstyr",id,panel.querySelector("h2").textContent);
    panel.scrollIntoView({behavior:calm?"auto":"smooth",block:"start"});panel.querySelector("h2").focus({preventScroll:true});
  };
  const offer=scene=>{for(const item of all(".dy-utstyr-menu [data-scenes]"))item.hidden=!item.dataset.scenes.split(" ").includes(scene)};
  // Old links to a drawing that is gone open the equipment it belonged to.
  const piece={smb:"boye",mask:"maske"}[del]||del;
  const linked=DRAWINGS.find(([id])=>id===del),start=linked?linked[2].at(-1):GEAR_SCENES.some(item=>item.id===piece)?piece:"";
  if(start){offer(start);open(linked?del:"",false)}
  press("draw",(id,element)=>{
    if(element.getAttribute("aria-expanded")==="true")open("");else open(id);
  });
  press("close",()=>{const from=menu.find(item=>item.getAttribute("aria-expanded")==="true");open("");from?.focus()});
  const gear=mountGearStage(root,{start,onJump:id=>open(id),onUse:scene=>{
    noteGear(scene.id);offer(scene.id);
    // A drawing from another piece of equipment is put away when the reader moves on.
    const shown=menu.find(item=>item.getAttribute("aria-expanded")==="true");
    if(shown&&shown.hidden)open("",false);
  }});
  cleanups.push(gear.destroy);
  pieces(gear);
  return ()=>cleanups.splice(0).forEach(done=>done());

  /** The tabs, and the chosen piece within a group. */
  function pieces(gear){
    const guide=mountGuide(root,{calm}),stage=one("[data-dy-stage]"),chosen=new Map(GROUPS.map(group=>[group.id,group.items[0].id]));
    cleanups.push(guide.destroy);
    // A link to a piece of the guide wins over the drawing or model that shares its name.
    const home=linked?null:GROUPS.find(group=>group.items.some(item=>item.id===del));
    if(home)chosen.set(home.id,del);
    const centre=button=>{const row=button.closest("ul,[role=tablist]");row.scrollLeft+=button.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-button.offsetWidth)/2};
    const pick=(group,id)=>{
      chosen.set(group.id,id);
      for(const item of group.items)one(`#dy-g-${item.id}`).hidden=item.id!==id;
      for(const item of group.items){const button=one(`[data-dyg-go="${item.id}"]`);if(item.id===id){button.setAttribute("aria-current","true");centre(button)}else button.removeAttribute("aria-current")}
      guide.show(id);
    };
    const change=tab=>{
      const group=GROUPS.find(item=>item.id===tab),diver=tab==="dykker";
      stage.classList.toggle("is-wide",tab==="pakker");
      one("[data-dg-view]").hidden=!diver;
      if(diver)gear.start();else gear.stop();
      if(group)pick(group,chosen.get(tab));else guide.show("");
      const button=one(`[data-dy-tab="${tab}"]`);if(button)centre(button);
    };
    for(const group of GROUPS)for(const item of group.items){
      const button=one(`[data-dyg-go="${item.id}"]`);
      listen(button,"click",()=>{
        pick(group,item.id);
        globalThis.history?.replaceState(history.state,"",`#/dykking/utstyr?del=${item.id}`);
        noteVisit("utstyr",item.id,item.name);
      });
      listen(button,"keydown",event=>{
        const step={ArrowRight:1,ArrowLeft:-1}[event.key];
        if(!step)return;
        event.preventDefault();
        const next=group.items[(group.items.indexOf(item)+step+group.items.length)%group.items.length],to=one(`[data-dyg-go="${next.id}"]`);
        to.focus();to.click();
      });
    }
    const tab=linked||start&&!home?"dykker":home?.id||(del==="pakker"||GROUPS.some(group=>group.id===del)?del:"");
    const tabs=bindTabs(root,{del:tab,onChange:change});
    cleanups.push(tabs.destroy);
  }

  function vest(){
    const drawing=one(".dy-utstyr-vest"),figure=drawing.closest(".dy-figure"),flow=drawing.querySelector("[data-dy-flow]"),bubbleLayer=drawing.querySelector("[data-dy-bubbles]");
    const points=VEST_PARTS.map(part=>vestPoint(part,"wing"));
    let type="wing",level=.35,target=.35,action="",left=0,player,current="inflate";
    const out={deflate:[508,383],shoulder:[188,197],bottom:[188,455]};
    const draw=(time,delta)=>{
      level=towards(level,target,delta*.3);left=Math.max(0,left-delta);
      for(const path of drawing.querySelectorAll("[data-dy-wing]"))path.setAttribute("d",wingPath(level));
      drawing.querySelector("[data-dy-seam]").setAttribute("d",wingPath(level,13));
      // Two halves of the jacket, each drawn as outline and gas.
      for(const path of drawing.querySelectorAll("[data-dy-jacket]"))path.setAttribute("d",jacketPath(level));
      for(const path of drawing.querySelectorAll(".dy-utstyr-gas"))path.style.opacity=(.08+level*.5).toFixed(2);
      const filling=left>0&&FLOW[action];
      flow.classList.toggle("is-on",Boolean(filling));flow.style.strokeDashoffset=String(-time*90);
      bubbleLayer.innerHTML=left>0&&out[action]?bubbles(out[action],time):"";
    };
    const play=kind=>{
      action=kind||"";left=kind?3:0;
      // Each press starts from a state where the change is easy to see.
      const fills=kind==="fill"||kind==="mouth";
      level=kind?(fills?.1:.9):.35;target=kind?(fills?(kind==="mouth"?.7:1):.05):.35;
      if(calm)level=target;
      player?.redraw();
    };
    const api=mountFigure(root,"utstyr-vest",points,{start:null,onSelect:point=>{
      current=point.id;play(point.action);
      figure.querySelector(".dy-explain").insertAdjacentHTML("beforeend",drillHTML(VEST_DRILLS[point.id]));
    }});
    cleanups.push(api.destroy);
    const setType=value=>{
      type=value;choose("vest",value);figure.classList.toggle("is-jacket",value==="jacket");
      for(const point of points){
        Object.assign(point,vestPoint(VEST_PARTS.find(part=>part.id===point.id),value));
        const spot=figure.querySelector(`[data-dy-point="${point.id}"]`);
        spot.style.left=`${point.x}%`;spot.style.top=`${point.y}%`;spot.setAttribute("aria-label",point.name);
        const lead=drawing.querySelector(`[data-dy-lead="${point.id}"]`),dot=lead.querySelector("circle");
        lead.querySelector("path").setAttribute("d",leadPath(point.at,point.to));
        dot.setAttribute("cx",point.to[0]);dot.setAttribute("cy",point.to[1]);
      }
      api.select(current);
    };
    player=loop(drawing,draw);
    setType(type);
    press("vest",setType);press("replay",()=>api.select(current));
  }

  function valves(){
    const drawing=one(".dy-utstyr-diver"),slider=one("[data-dy-angle]"),answer=one("[data-dy-answer]");
    let angle=90,shown=90,amount=1,target=1,venting="",left=0,player;
    // The body and the pocket swing towards the slider, so the gas is seen to travel.
    const draw=(time,delta)=>{
      shown=calm?angle:towards(shown,angle,delta*(30+Math.abs(angle-shown)*4));
      amount=towards(amount,target,delta*.45);left=Math.max(0,left-delta);
      drawing.querySelector("[data-dy-body]").innerHTML=diverMarkup(shown,amount,venting);
      drawing.querySelector("[data-dy-badges]").innerHTML=badgeMarkup(shown,venting);
      drawing.querySelector("[data-dy-bubbles]").innerHTML=left>0?bubbles(valveAt(shown,venting),time,8,150):"";
    };
    const set=()=>{
      angle=Number(slider.value);amount=target=1;left=0;venting="";choose("try","");
      one("[data-dy-angle-out]").textContent=angle===90?"oppreist":angle===0?"vannrett":angle>0?`hodet opp, ${angle}°`:`hodet ned, ${-angle}°`;
      one("[data-dy-air-text]").textContent=AIR_TEXT[airPlace(angle)];answer.textContent="Velg en ventil.";answer.dataset.state="";
      player?.redraw();
    };
    player=loop(drawing,draw);set();
    listen(slider,"input",set);
    press("try",id=>{
      const works=valveWorks(id,angle);shown=angle;
      choose("try",id);venting=id;amount=1;left=works?2.6:0;target=works?.15:1;
      if(calm)amount=target;
      answer.textContent=VALVE_TEXT[id][works?"yes":"no"];answer.dataset.state=works?"yes":"no";
      player.redraw();
    });
  }

  function regulator(){
    const drawing=one(".dy-utstyr-second"),find=name=>drawing.querySelector(`[data-dy-${name}]`),stop=one("[data-dy-pause]");
    let design="down",failed=false,breath="",shown="in",open=0,out=0,left=0,player,paused=false;
    const flows=()=>failed?design==="down":breath==="in"&&left>0;
    const draw=(time,delta)=>{
      left=Math.max(0,left-delta);
      // The four steps light up one after the other.
      const step=failed||!breath?-1:calm?3:Math.min(3,Math.floor((2.4-left)/.5));
      mark(root,"breath",step);
      for(const badge of drawing.querySelectorAll("[data-mark]"))badge.classList.toggle("is-on",Number(badge.dataset.mark)<=step);
      open=towards(open,flows()?1:0,delta*2.5);out=towards(out,!failed&&breath==="out"&&left>0?1:0,delta*3);
      const bend=392-(!failed&&breath==="in"?open*30:0)+out*10;
      find("diaphragm").setAttribute("d",`M392 70C${bend} 140 ${bend} 236 392 306`);
      const centre=392+(bend-392)*.75;
      find("lever").setAttribute("d",`M${centre} 188L246 240L${232+(design==="down"?1:-1)*open*12} 272`);
      // Downstream: the plug sits after the seat and moves with the flow. Upstream: before it, moving against.
      const x=design==="down"?188+open*16:175-open*16;
      find("plug").setAttribute("d",`M${x} 260h11v24h-11Z`);find("stem").setAttribute("d",`M${x+5} 272H232`);
      find("exhaust").setAttribute("d",`M228 310Q264 ${308+out*40} 298 ${310+out*14}`);
      const flow=find("flow");flow.classList.toggle("is-on",open>.3);flow.style.strokeDashoffset=String(-time*110);
      const burst=failed&&design==="up";
      find("bubbles").innerHTML=(out>.3?bubbles([268,350],time,5,-4):"")+(burst?bubbles([96,252],time,6,120):"")+(burst?'<path class="dy-utstyr-key" d="M86 244H106V254H86Z"/>':"");
    };
    const texts=()=>{
      if(breath)shown=breath;
      root.querySelectorAll('[data-dy-steps="breath"] li').forEach((item,i)=>item.textContent=BREATH[shown][i]);
      one("[data-dy-breath-text]").textContent=failed
        ?(design==="down"?"Fri strøm: trykket skyver pluggen opp, og luften strømmer til du gjør noe. Det bruser, men du har fortsatt luft. Pust av strømmen, gi tegn til makkeren og avslutt dykket."
          :"Trykket holder pluggen mot setet, så ventilen stenger. Uten en overtrykksventil ville slangen kunne sprenge. Her åpner overtrykksventilen på slangen.")
        :breath==="in"?"Du suger. Membranen bøyes inn, hevarmen åpner ventilen, og luft strømmer til munnstykket."
        :breath==="out"?"Membranen går tilbake, fjæra stenger ventilen, og utåndingen går ut gjennom flappen nederst.":"Trykk på Pust inn eller Pust ut.";
      one("[data-dy-design-text]").textContent=design==="down"
        ?"Medstrøms: pluggen åpner samme vei som luften vil. Ved feil gir den fri strøm. Dette er det vanlige."
        :"Motstrøms: pluggen åpner mot luftstrømmen. Ved for høyt trykk kan den bli stengt, og derfor trengs en overtrykksventil.";
    };
    const change=()=>{paused=false;stop.hidden=!failed||calm;stop.textContent="Pause";stop.setAttribute("aria-pressed","false");player.setPaused(false);if(calm){open=flows()?1:0;out=!failed&&breath==="out"?1:0}texts();player.redraw()};
    player=loop(drawing,draw);texts();
    press("breath",value=>{breath=value;left=2.4;failed=false;choose("breath",value);one("[data-dy-fail]").setAttribute("aria-pressed","false");change()});
    press("design",value=>{design=value;open=0;choose("design",value);change()});
    press("fail",(value,element)=>{failed=!failed;breath="";left=0;element.setAttribute("aria-pressed",String(failed));choose("breath","");change()});
    listen(stop,"click",()=>{paused=!paused;player.setPaused(paused);stop.textContent=paused?"Start":"Pause";stop.setAttribute("aria-pressed",String(paused))});
    const balance=value=>{
      choose("balance",value);
      one("[data-dy-balance-text]").textContent=value==="yes"
        ?"Balansert: mellomtrykket holder seg nesten likt selv om flasken tømmes. Pustemotstanden er jevn, også dypt og med mye luftbruk."
        :"Ubalansert: flasketrykket virker inn på ventilen, så mellomtrykket endrer seg når flasken tømmes. Enklere bygget, men pustingen kan bli tyngre.";
    };
    balance("yes");press("balance",balance);
  }

  function suit(){
    const drawing=one(".dy-utstyr-suit"),note=one("[data-dy-suit-text]"),depth=one("[data-dy-depth]");
    let level=.4,target=.4,up=false,action="",left=0,player;
    const draw=(time,delta)=>{
      level=towards(level,target,delta*.4);left=Math.max(0,left-delta);
      drawing.querySelector("[data-dy-torso]").setAttribute("d",suitPath(level));
      for(const arm of drawing.querySelectorAll("[data-dy-arm]"))arm.style.display=(arm.dataset.dyArm==="up")===up?"":"none";
      drawing.querySelector("[data-dy-bubbles]").innerHTML=left<=0?"":action==="dump"?bubbles([310,120],time,6,100):`<circle class="dy-utstyr-pulse" cx="200" cy="170" r="${24+(time*30)%20}"/>`;
    };
    const act=(kind,goal,text,seconds,step)=>{action=kind;target=goal;left=seconds;note.textContent=text;mark(root,"suit",step,true);if(calm)level=goal;player.redraw()};
    player=loop(drawing,draw);
    press("inlet",()=>act("inlet",1,"Gass går inn i drakten. Den klemmer mindre, og du får mer oppdrift. Gi korte trykk.",1.6,1));
    press("lift",(value,element)=>{up=!up;element.setAttribute("aria-pressed",String(up));act("",target,up?"Armen er løftet. Utventilen ligger nå høyest.":"Armen er nede. Utventilen ligger lavere enn luften.",0,up?2:-1)});
    press("dump",()=>up?act("dump",.1,"Luften går ut gjennom utventilen, og oppdriften minker.",2.4,3):act("",level,"Ingen luft ut. Løft armen så utventilen kommer høyest.",0,2));
    const layers=()=>{
      const metres=Number(depth.value),part=volumeAt(1,metres),gas=62*part,height=18+gas,y=55-height/2;
      one("[data-dy-depth-out]").textContent=`${metres} m, ${num(pressureAt(metres),1)} bar`;
      one("[data-dy-neo]").innerHTML=`<rect class="dy-utstyr-gear" x="10" y="${y}" width="220" height="${height}" rx="8"/>`+
        Array.from({length:18},(_,i)=>`<circle class="dy-utstyr-cell" cx="${24+i*11.3}" cy="${55+(i%3-1)*height*.22}" r="${(9*Math.sqrt(part)).toFixed(1)}"/>`).join("");
      one("[data-dy-neo-text]").textContent=`Neopren: gassboblene i stoffet har omtrent ${num(part*100)} % av volumet de hadde i overflaten.`;
    };
    layers();listen(depth,"input",layers);
  }

  function twin(){
    const drawing=one(".dy-utstyr-twin"),leak=one("[data-dy-leak]"),note=one("[data-dy-twin-text]"),state={left:true,iso:true,right:true};
    const show=()=>{
      const {draining,gas}=twinset(state,leak.value);
      for(const [id,open] of Object.entries(state)){
        const knob=one(`[data-dy-knob="${id}"]`);knob.setAttribute("aria-pressed",String(open));knob.querySelector("span").textContent=open?"åpen":"stengt";
        drawing.querySelector(`[data-valve="${id}"]`).classList.toggle("is-shut",!open);
      }
      for(const side of ["left","right"]){
        drawing.querySelector(`[data-cyl="${side}"]`).classList.toggle("is-draining",draining[side]);
        drawing.querySelector(`[data-reg="${side}"]`).classList.toggle("has-gas",gas[side]);
        drawing.querySelector(`[data-hose="${side}"]`).classList.toggle("is-dead",!gas[side]);
      }
      const stopped=(leak.value==="post-left"&&!state.left)||(leak.value==="post-right"&&!state.right);
      for(const mark of drawing.querySelectorAll("[data-leak]"))mark.style.display=mark.dataset.leak===leak.value&&!stopped?"":"none";
      const have=[gas.right&&"hovedpusteventilen",gas.left&&"reserven"].filter(Boolean);
      const losing=draining.left&&draining.right?"Begge flaskene taper gass og blir tomme.":draining.left?"Bare venstre flaske taper gass.":draining.right?"Bare høyre flaske taper gass.":stopped?"Lekkasjen er stoppet, og all gassen er i behold.":"";
      note.textContent=`${losing} ${have.length===2?"Begge pusteventilene har gass.":have.length?`Bare ${have[0]} har gass.`:"Ingen av pusteventilene har gass."}`.trim();
    };
    press("knob",id=>{state[id]=!state[id];show()});listen(leak,"change",show);show();
  }
}
