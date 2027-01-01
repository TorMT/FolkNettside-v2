// The tab "Skriv ut verktøy" of the service guide: the reader measures, the tool changes, and STL, 3MF and a
// readme are made in the browser. Numbers and the accepted notice are kept in this browser only.
import {esc,reducedMotion} from "./dive-part.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadThree} from "./dykker3d.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createMontering} from "./montering.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {useThree,inspect,stl,threeMF,zip} from "./service-verktoy-mesh.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {defaults,valid,solids} from "./service-verktoy-former.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {TOOLS,toolOf} from "./service-verktoy-liste.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {SECONDS,storedModel,storedSecond} from "./service-modeller.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {sceneFor,modelFor,measured,usable} from "./service-verktoy-scene.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const STORE="folk.dykk.utskrift";
export const NOTICE=[
  "For deg som har opplæring og kunnskap til å gjøre service på regulatoren. Bruk verktøyet på eget ansvar.",
  "Produsentene godtar bare service utført av egne opplærte teknikere. Gjør du det selv, ryker garantien.",
  "Bruk aldri makt. Er du i tvil, lever regulatoren inn."
];
export const NOT_PRINTED=[
  ["Plugger, adaptere og manometerkobling","De får mellomtrykk eller flasketrykk. Skrevet plast har lag som kan sprekke, og bitene kan bli prosjektiler."],
  ["Slanger og slangekoblinger","Samme grunn. Bruk bare deler laget og merket for trykket."],
  ["Håndtak eller adapter som bærer regulatoren under trykk","Ryker det mens flasken står på, slynges regulatoren av gårde."],
  ["Unbrako og fastnøkler til bolter og koblinger","Plasten vris eller glipper og runder av hullet. Stålverktøy er billig."],
  ["Momentnøkkel og adaptere til den","Tallet i manualen forutsetter et stivt verktøy. Plast fjærer og gir feil moment."],
  ["Noe som skal inn i oksygenren sone uten rens","Plast rett fra skriver har fett fra dyse og fingre, og porer som holder på det. Den er ikke oksygenren."]
];
const VIEWS=[["mal","Mål her"],["solo","Verktøyet"],["prove","Prøvebit"],["bruk","I bruk"]];
const nb=(v,d=1)=>Number(v).toLocaleString("nb-NO",{maximumFractionDigits:d});

/* ---------- what is remembered ---------- */
// Private windows and full stores can refuse; the numbers then only last as long as the page.
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}};
const write=data=>{try{localStorage.setItem(STORE,JSON.stringify(data))}catch{}};

/* ---------- the files ---------- */
export function readme(tool,values,clearance,part){
  const p=valid(tool,values),own=defaults(tool);
  const name=part==="prove"?"prøvebit":"hele verktøyet";
  return [`${tool.mark}  ${tool.name} (${name})`,"",...NOTICE,"",
    "Mål brukt i filene:",...tool.fields.map(f=>`  ${f.label}: ${nb(p[f.key])}${p[f.key]===own[f.key]?"  (eksempel, ikke målt)":""}`),
    `  Klaring på hver side: ${nb(clearance,2)} mm`,"",
    "Utskrift:",`  Materiale: ${tool.print.material}`,`  Innstillinger: ${tool.print.settings}`,`  Retning: ${tool.print.lie}`,`  Støtte: ${tool.print.support}`,
    "  Filene er i millimeter. Ikke skaler dem.","",
    "Skriv ut prøvebiten først. Passer den ikke, mål på nytt eller endre klaringen.","",
    `Tåler: ${tool.strength}`,`Bruk ekte verktøy når: ${tool.real}`,"",
    "Skal ikke skrives ut:",...NOT_PRINTED.map(([what,why])=>`  ${what}. ${why}`),"",
    "Formene er tegnet for denne siden og er ikke produsentens tegninger. Ingen garanti for passform eller styrke."].join("\r\n");
}
/** The zip to download: STL and 3MF of each solid, and the readme. */
export function bundle(tool,values,clearance,part){
  const base=`${tool.mark}-${tool.id}${part==="prove"?"-provebit":""}`;
  const files=[["LESMEG.txt","﻿"+readme(tool,values,clearance,part)]];
  for(const [suffix,mesh] of solids(tool,values,clearance,part)){
    const name=suffix&&suffix!=="prove"?`${base}-${suffix}`:base;
    files.push([`${name}.stl`,stl(mesh,`${tool.mark} eget ansvar`)],[`${name}.3mf`,threeMF(mesh)]);
  }
  return {name:`${base}.zip`,data:zip(files)};
}
/** Volume in cm³ and the longest side in mm, of the largest plate. */
export function facts(tool,values,clearance,part){
  const list=solids(tool,values,clearance,part).map(([,mesh])=>inspect(mesh));
  return {cm3:list.reduce((sum,r)=>sum+r.volume,0)/1000,plates:list.length,
    size:list.reduce((big,r)=>r.size.map((v,i)=>Math.max(v,big[i])),[0,0,0])};
}

/* ---------- the page ---------- */
const fieldHTML=(tool,field,value,own)=>`<label class="dy-service-vk-field" for="dy-vk-${field.key}">
    <span>${esc(field.label)}${field.measured?" (mm)":""}${own?"":`<em data-example="${field.key}">${field.measured?"eksempel, mål selv":"forslag"}</em>`}</span>
    <input id="dy-vk-${field.key}" type="number" inputmode="decimal" data-field="${field.key}" min="${field.min}" max="${field.max}" step="${field.step}" value="${value}" aria-describedby="dy-vk-how-${field.key}">
    <small id="dy-vk-how-${field.key}">${esc(field.how)} Fra ${nb(field.min)} til ${nb(field.max)}.</small>
  </label>`;
/* The steps of the first tools are those of the DST and the XTX50. With another regulator chosen the numbers
   mean something else, so the button becomes a link that chooses the right one. */
const stepHTML=(tool,step,tab)=>{
  const model=storedModel(),second=storedSecond(model),first=tab==="demonter1";
  const needs=tool.second||(/^D/.test(step)?"xtx50":/^C/.test(step)?"dst":"");
  if(!needs||needs===second||needs===model&&(first||tab==="sammen"))return `<button type="button" class="dy-button" data-to="${tab}" data-to-step="${step}">${step}</button>`;
  return `<a class="dy-button" href="#/dykking/service?del=${tab}&modell=${needs}">${step} på ${esc(needs==="dst"?"DST":SECONDS[needs].name)}</a>`;
};
const optionsHTML=chosen=>{
  const own=storedSecond(storedModel()),option=t=>`<option value="${t.id}"${t===chosen?" selected":""}>${t.mark} ${esc(t.name)}</option>`;
  const ids=[...new Set(TOOLS.map(t=>t.second).filter(Boolean))].sort((a,b)=>(b===own)-(a===own));
  const group=(label,list)=>`<optgroup label="${esc(label)}">${list.map(option).join("")}</optgroup>`;
  const theirs=ids.map(id=>[id,group([id,...own!==id&&TOOLS.some(t=>t.second===id&&t.others?.includes(own))?[own]:[]].map(x=>`${SECONDS[x].brand} ${SECONDS[x].name}`).join(", "),TOOLS.filter(t=>t.second===id))]);
  return theirs.filter(([id])=>id===own).map(([,h])=>h).join("")+group("Til flere regulatorer",TOOLS.filter(t=>!t.second))+theirs.filter(([id])=>id!==own).map(([,h])=>h).join("");
};
/** The tool last used, or one for the regulator the page is about. */
const firstTool=id=>id?toolOf(id):TOOLS.find(t=>t.second===storedSecond(storedModel()))||TOOLS[0];
export function toolHTML(tool,saved={},clearance=.2){
  const p=valid(tool,saved),set=key=>saved[key]!==undefined&&saved[key]!=="";
  const group=(title,list)=>list.length?`<fieldset><legend>${title}</legend>${list.map(f=>fieldHTML(tool,f,set(f.key)?saved[f.key]:p[f.key],set(f.key))).join("")}</fieldset>`:"";
  return `<h3>${esc(tool.mark)} ${esc(tool.name)}</h3>
    <p>${esc(tool.does)}${tool.fits?` ${esc(tool.fits)}`:""}</p>
    <p class="dy-service-vk-steps">Brukes i ${tool.steps.map(([step,tab])=>stepHTML(tool,step,tab)).join(" ")}</p>
    ${group("Mål på din regulator",tool.fields.filter(f=>f.measured))}
    ${group("Slik vil du ha det",tool.fields.filter(f=>!f.measured))}
    <label class="dy-service-vk-field" for="dy-vk-clearance"><span>Klaring for utskrift på hver side (mm)</span>
      <input id="dy-vk-clearance" type="number" inputmode="decimal" data-clearance min="0" max="0.6" step="0.05" value="${clearance}">
      <small>0,2 passer de fleste skrivere. Øk hvis prøvebiten er trang.</small></label>
    <dl class="dy-service-vk-print">${[["Materiale",tool.print.material],["Innstillinger",tool.print.settings],["Retning",tool.print.lie],["Støtte",tool.print.support],
      ["Tåler",tool.strength],["Ekte verktøy",tool.real]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}
export const html=()=>{
  const data=read(),tool=firstTool(data.tool);
  return `<header class="dy-oppsett-intro"><h2>Skriv ut verktøy</h2><p>Noen av verktøyene kan skrives ut i plast. Vi kjenner ikke de nøyaktige målene på produsentens verktøy, så du måler på din egen regulator. Verktøyet formes etter tallene dine.</p></header>
  <div class="dy-service-vk" data-vk>
    <div class="dy-service-vk-notice"><p>${NOTICE.map(esc).join(" ")}</p>
      <label><input type="checkbox" data-accept${data.accepted?" checked":""}><span>Jeg har lest dette og tar ansvaret selv</span></label></div>
    <label class="dy-service-vk-field" for="dy-vk-tool"><span>Verktøy</span>
      <select id="dy-vk-tool" data-tool>${optionsHTML(tool)}</select></label>
    <div data-body>${toolHTML(tool,data.values?.[tool.id],data.clearance??.2)}</div>
    <div class="dy-service-vk-get">
      <p>Skriv ut prøvebiten først. Den tar noen minutter og viser om målene stemmer.</p>
      <p class="dy-service-buttons"><button type="button" class="dy-button" data-get="prove">Last ned prøvebit</button>
        <button type="button" class="dy-button is-main" data-get="hel">Last ned verktøyet</button></p>
      <p data-info role="status"></p>
    </div>
  </div>`;
};
export const endHTML=()=>`<section class="dy-oppsett-end dy-service-vk-not"><h3>Skal ikke skrives ut</h3>
    <table class="dy-oppsett-table"><thead><tr><th scope="col">Hva</th><th scope="col">Hvorfor</th></tr></thead>
    <tbody>${NOT_PRINTED.map(([what,why])=>`<tr><th scope="row">${esc(what)}</th><td>${esc(why)}</td></tr>`).join("")}</tbody></table></section>
  <section class="dy-oppsett-end"><h3>Slik gjør du</h3><ol class="dy-oppsett-after">
    <li>Mål på din egen regulator. Trykk i et felt, så viser bildet hvor skyvelæret settes. Delen i bildet er forenklet.</li>
    <li>Skriv ut prøvebiten og prøv den på den trykkløse regulatoren.</li>
    <li>Passer den uten å tvinge, skriv ut hele verktøyet med samme mål.</li>
    <li>Kast verktøy som har sprekker, hvite bøyemerker eller slitte tapper.</li>
    <li>Plasten er ikke oksygenren. Hold den unna rensede deler.</li></ol></section>`;
export const viewHTML=()=>`<div class="dy-oppsett-stage" data-vk-stage>
    <canvas tabindex="0" role="img" aria-label="3D-bilde av verktøyet. Dra eller bruk piltastene for å snu."></canvas>
    <div class="dy-oppsett-tags" data-vk-tags aria-hidden="true"></div>
    <p class="dy-oppsett-status" data-vk-status role="status"></p>
  </div>
  <div class="dy-oppsett-controls dy-service-controls" role="group" aria-label="Hva bildet viser">
    ${VIEWS.map(([id,label])=>`<button type="button" class="dy-button" data-view-as="${id}" aria-pressed="${id==="solo"}">${label}</button>`).join("")}
  </div>`;

export function mount(page){
  const one=name=>page.querySelector(`[data-${name}]`);
  const box=one("vk"),stage=one("vk-stage");
  const data={values:{},clearance:.2,...read()};
  let tool=firstTool(data.tool),view="solo",key="",engine=null,model="",run=0,T=null,timer=0,drag=null,gone=false;
  const values=()=>data.values[tool.id]||{};
  const clearance=()=>Math.min(.6,Math.max(0,Number(String(data.clearance).replace(",","."))||0));
  const firstKey=()=>tool.fields.find(f=>measured(tool,f.key))?.key||"";

  async function show({fresh=true}={}){
    const mine=++run,status=one("vk-status");
    for(const button of page.querySelectorAll("[data-view-as]")){
      button.setAttribute("aria-pressed",String(button.dataset.viewAs===view));
      if(button.dataset.viewAs==="mal")button.disabled=!firstKey();
      if(button.dataset.viewAs==="bruk")button.disabled=!usable(tool);
    }
    try{
      T||=await loadThree();useThree(T);
      if(gone||mine!==run)return;
      info();
      const wanted=modelFor(tool,view,key);
      if(wanted!==model){
        engine?.dispose();engine=null;model=wanted;
        status.textContent="Laster 3D-modellen …";
        // A canvas whose context has been given up cannot be used again.
        const old=stage.querySelector("canvas"),canvas=old.cloneNode();old.replaceWith(canvas);
        engine=createMontering(T,canvas,{url:wanted.split("+").map(name=>new URL(`../../assets/models/${name}.glb`,import.meta.url).href),labels:one("vk-tags")});
      }
      await engine.ready;
      if(gone||mine!==run)return;
      engine.resize();
      engine.show(sceneFor(T,engine,{tool,view,values:values(),clearance:clearance(),key}),{instant:!fresh||reducedMotion()});
      status.textContent="";stage.classList.add("is-live");
    }catch(error){
      if(gone||mine!==run)return;
      console.warn("Tool scene unavailable",error);
      status.textContent="3D-bildet kan ikke vises her. Nedlastingen virker likevel.";
    }
  }
  function info(){
    if(!T)return;
    const whole=facts(tool,values(),clearance(),"hel"),test=facts(tool,values(),clearance(),"prove");
    const own=tool.fields.filter(f=>f.measured&&(values()[f.key]??"")==="").length;
    one("info").textContent=`Verktøyet: ${nb(whole.size[0],0)} × ${nb(whole.size[1],0)} × ${nb(whole.size[2],0)} mm${whole.plates>1?` i ${whole.plates} plater`:""}, høyst ${nb(whole.cm3*1.27,0)} g. Prøvebiten: ${nb(Math.max(1,test.cm3*1.27),0)} g.${own?` ${own} mål er fortsatt eksempeltall.`:""}${Math.max(...whole.size)>220?" Lengre enn 220 mm: sjekk at det får plass på skriveren.":""}`;
  }
  const lock=()=>{for(const button of page.querySelectorAll("[data-get]"))button.disabled=!one("accept").checked};
  const save=()=>write(data);
  function download(part){
    if(!one("accept").checked||!T)return;
    const {name,data:bytes}=bundle(tool,values(),clearance(),part);
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([bytes],{type:"application/zip"}));link.download=name;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),4000);
    one("info").textContent=`${name} er lastet ned, med STL, 3MF og LESMEG.`;
  }
  const later=()=>{clearTimeout(timer);timer=setTimeout(()=>show({fresh:false}),220)};

  const input=event=>{
    const field=event.target.dataset?.field;
    if(field){
      (data.values[tool.id]||={})[field]=event.target.value;save();
      page.querySelector(`[data-example="${field}"]`)?.remove();
      // Half-typed numbers are left alone; the limits are applied to what the tool is made from.
      if(view==="bruk")view=measured(tool,field)?"mal":"solo";
      if(view==="mal"&&measured(tool,field))key=field;
      later();
    }else if("clearance" in event.target.dataset){data.clearance=event.target.value;save();later()}
  };
  const change=event=>{
    const target=event.target;
    if("accept" in target.dataset){data.accepted=target.checked;save();lock()}
    else if("tool" in target.dataset){
      tool=toolOf(target.value);data.tool=tool.id;save();view="solo";key=firstKey();
      one("body").innerHTML=toolHTML(tool,values(),data.clearance);
      show();
    }else if(target.dataset.field&&target.value!==""){
      // Leaving the field shows the number that is actually used.
      const used=valid(tool,values())[target.dataset.field];
      target.value=used;data.values[tool.id][target.dataset.field]=String(used);save();
    }
  };
  const focus=event=>{
    const field=event.target.dataset?.field;
    if(!field||!measured(tool,field))return;
    if(view==="mal"&&key===field)return;
    view="mal";key=field;show();
  };
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    if(button.dataset.viewAs){view=button.dataset.viewAs;if(view==="mal")key||=firstKey();show()}
    else if(button.dataset.get)download(button.dataset.get);
    else if(button.dataset.to){
      const tab=page.querySelector(`[data-dy-tab="${button.dataset.to}"]`),step=button.dataset.toStep;
      tab.click();
      const found=[...page.querySelectorAll(`#dy-panel-service-${button.dataset.to} .dy-oppsett-step h3 b`)].find(b=>b.textContent===step);
      found?.closest("article").scrollIntoView({block:"start"});
    }
  };
  const down=event=>{if(!event.button&&event.target.matches?.("canvas")&&stage.contains(event.target)){drag={x:event.clientX,y:event.clientY};event.target.setPointerCapture?.(event.pointerId)}};
  const move=event=>{if(drag){engine?.turn(event.clientX-drag.x,event.pointerType==="touch"?0:event.clientY-drag.y);drag={x:event.clientX,y:event.clientY}}};
  const up=()=>{drag=null};
  const keys=event=>{
    if(!stage.contains(event.target))return;
    const turn={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[event.key];
    if(turn){event.preventDefault();engine?.turn(...turn)}
  };
  const events={input,change,focusin:focus,click,pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,keydown:keys};
  for(const [name,handler] of Object.entries(events))page.addEventListener(name,handler);
  const sizes=globalThis.ResizeObserver?new ResizeObserver(()=>engine?.resize()):null;
  sizes?.observe(stage);
  key=firstKey();lock();show();
  return ()=>{
    gone=true;run++;clearTimeout(timer);sizes?.disconnect();engine?.dispose();engine=null;
    for(const [name,handler] of Object.entries(events))page.removeEventListener(name,handler);
    one("vk-tags")?.replaceChildren();
  };
}
