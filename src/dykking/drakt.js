// Repair of the dry suit: finding the leak and fixing it, the page of Vedlikehold and Oppsett with
// the steps and 3D scenes of the drakt-*.js files.
import {esc} from "./dive-part.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {guidePageHTML,mountGuidePage} from "./oppsett-mal.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as finn from "./drakt-finn.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as hull from "./drakt-hull.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as hand from "./drakt-mansjett.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as hals from "./drakt-hals.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as zip from "./drakt-glidelas.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as valves from "./drakt-ventil.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as gloves from "./drakt-hansker.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as feet from "./drakt-sokk.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import * as logg from "./drakt-logg.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {SOURCES} from "./drakt-kilder.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {dealersHTML} from "./deler.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const LEAD="Finn lekkasjen, reparer den og prøv drakta. Ett steg av gangen, med bilder du kan snu.";
export const NOTES=[
  "Løsemidler i lim og rens er brannfarlige og helsefarlige: jobb ute eller med god lufting, bruk hansker, ingen flammer eller gnister, og les sikkerhetsdatabladet.",
  "Prøv alltid drakta på grunt vann etter en reparasjon.",
  "Produsentens anvisning for drakta og limet gjelder foran denne siden, og eget arbeid kan påvirke garantien."
];

const tab=(id,name,title,intro,part,extra={})=>({id,name,title,intro,tools:part.TOOLS,model:part.MODEL,poster:part.MODEL,
  steps:part.STEPS.map(step=>({studio:true,...step})),blocks:part.BLOCKS,warning:part.WARNING,...extra});
export const GUIDES=[
  tab("finn","Finn lekkasjen","Finn lekkasjen","Tett, blås opp, såpe og merk. Vit hva slags feil det er før du åpner limet.",finn),
  tab("hull","Hull og sømmer","Hull og sømmer","Rens, lim, lapp og rull. Trilaminat først, så neopren og nødlappen på tur.",hull),
  tab("hand","Håndmansjett","Håndmansjett","Limt lateks over en form, trimming, og ringsystemet med silikon.",hand),
  tab("hals","Halsmansjett","Halsmansjett","Lateks som limes, neopren som brettes inn, silikon med ring, og trimming.",hals),
  tab("glidelas","Glidelås","Glidelås","Tilstand, voks, hvordan tennene tetter, og bytte steg for steg.",zip),
  tab("ventil","Ventiler","Ventiler","Innventil og utventil i snitt, og hvordan du tar dem av, skyller, sjekker og setter på.",valves),
  tab("hansker","Tørrhansker","Tørrhansker og ringer","Ringene, utjevningen, på og av, og en hanske som ryker.",gloves),
  tab("sokker","Sokker og kne","Sokker, støvler og knebeskyttere","Små hull, løs såle og forsterkning på knærne.",feet),
  // Its own view: what to check, and a form that is kept and printed.
  {id:"logg",name:"Test og logg",title:"Lekkasjetest og reparasjonslogg",custom:logg,steps:[]}
];
export const guideOf=id=>GUIDES.find(guide=>guide.id===id)||GUIDES[0];

const line=(cls,label,text)=>text?`<p class="dy-oppsett-${cls}">${label?`<strong>${label}</strong> `:""}${esc(text)}</p>`:"";
/** The sources a step names, by their short names. */
const sourceNames=codes=>codes.split(" ").map(code=>SOURCES[code]?.[0]||code).join(", ");
function stepHTML(step,i){
  return `<article class="dy-oppsett-step" data-step="${i}"${step.parts?` data-parts="${esc(step.parts)}"`:""} aria-labelledby="dy-drakt-h${i}">
    <h3 id="dy-drakt-h${i}"><b>${i+1}</b> ${esc(step.name)}</h3>
    ${line("do","",step.gjor)}
    ${step.verktoy?`<p class="dy-drakt-tools"><strong>Til dette</strong> ${esc(step.verktoy.join(" · "))}</p>`:""}
    ${line("check","Sjekk",step.sjekk)}${line("wrong","Vanlig feil",step.feil)}${line("why","",step.hvorfor)}${line("why","",step.note)}
    ${step.kilde?`<p class="dy-drakt-from">Kilde: ${esc(sourceNames(step.kilde))}</p>`:""}
  </article>`;
}
const list=items=>`<ul class="dy-oppsett-after">${items.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>`;
function blockHTML(block){
  const table=block.rows?`<table class="dy-oppsett-table"><thead><tr>${block.head.map(text=>`<th scope="col">${esc(text)}</th>`).join("")}</tr></thead><tbody>${block.rows.map(row=>`<tr>${row.map((text,i)=>i?`<td>${esc(text)}</td>`:`<th scope="row">${esc(text)}</th>`).join("")}</tr>`).join("")}</tbody></table>`:"";
  return `<section class="dy-oppsett-end"><h3>${esc(block.title)}</h3>${block.text?`<p>${esc(block.text)}</p>`:""}${block.list?list(block.list):""}${table}</section>`;
}
export function sourcesOf(guide){
  const codes=[...new Set(guide.steps.flatMap(step=>step.kilde?step.kilde.split(" "):[]))];
  return `<section class="dy-oppsett-end dy-drakt-sources"><h3>Kilder</h3><p>Tall for tørketid og herding gjelder bare det limet kilden nevner. Ellers gjelder det som står på ditt lim.</p>
    <ul>${codes.map(code=>`<li><a href="${esc(SOURCES[code][1])}" target="_blank" rel="noopener">${esc(SOURCES[code][0])}</a></li>`).join("")}</ul></section>`;
}
const BACK=`<section class="dy-oppsett-end"><h3>Hører sammen med</h3>
  <p><a class="dy-link" href="#/dykking/vedlikehold?del=drakt">Stell av tørrdrakta etter dykket</a></p>
  <p><a class="dy-link" href="#/dykking/utstyr?del=suit">Slik virker tørrdrakten</a></p></section>`;
const stepsHTML=guide=>`<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p>${guide.warning?`<p class="dy-drakt-warning">${esc(guide.warning)}</p>`:""}
    ${guide.tools?`<p class="dy-drakt-need">Dette trenger du</p>${list(guide.tools)}`:""}</header>
  ${guide.steps.map((step,i)=>`${step.section?`<h3 class="dy-oppsett-section">${esc(step.section)}</h3>`:""}${stepHTML(step,i)}`).join("")}`;
const endHTML=guide=>`${(guide.blocks||[]).map(blockHTML).join("")}${dealersHTML(guide.steps.map(step=>step.parts))}${sourcesOf(guide)}${BACK}`;
export const guideHTML=guide=>guide.custom?guide.custom.html()+guide.custom.endHTML():stepsHTML(guide)+endHTML(guide);
const render=guide=>({main:stepsHTML(guide),end:endHTML(guide)});

export function pageHTML(del=""){
  return guidePageHTML({id:"drakt",title:"Draktreparasjon",lead:LEAD,notes:NOTES,guides:GUIDES,guide:guideOf(del),render});
}
export function mount(root,{del=""}={}){
  return mountGuidePage(root,{id:"drakt",del,guides:GUIDES,guideOf,render});
}
