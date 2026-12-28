// Fins, instruments and lead: small drawings that show what happens.
import {num} from "./dive-part.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {linkTo} from "./portal-links.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {diverSVG,reachTo,toWorld} from "./teknikk-dykker.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {sea} from "./utstyr-diver.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {pressureAt} from "./dive-physics.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {courseError,gaugeAfter} from "./utstyr-logic.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const art=(box,body,cls="",label="")=>`<svg${cls?` class="${cls}"`:""} viewBox="${box}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true" focusable="false"'}>${body}</svg>`;
const G='class="dy-utstyr-gear"',L='class="dy-utstyr-line"',K='class="dy-utstyr-key"';

export const steps=(id,list)=>`<ol class="dy-utstyr-steps" data-dy-steps="${id}">${list.map(text=>`<li>${text}</li>`).join("")}</ol>`;
/** Lights the steps up to `step` (all earlier ones stay lit), or only that one. */
export function mark(root,id,step,only=false){
  root.querySelectorAll(`[data-dy-steps="${id}"] li`).forEach((item,i)=>item.classList.toggle("is-on",only?i===step:i<=step));
}

const button=(name,value,text,pressed)=>`<button type="button" class="dy-button" data-dy-${name}="${value}"${pressed===undefined?"":` aria-pressed="${pressed}"`}>${text}</button>`;
const row=(label,buttons)=>`<div class="dy-utstyr-row" role="group" aria-label="${label}">${buttons}</div>`;
const split=(drawing,side,wide="")=>`<div class="dy-utstyr-split${wide}"><div class="dy-utstyr-stage">${drawing}</div><div>${side}</div></div>`;
const scene=(name,box,label,body)=>art(box,body,`dy-utstyr-scene dy-utstyr-${name}`,label);

const LEAD_STEPS=["Grip spennen eller håndtaket med én hånd.","Trekk ut, og hold blyet klar av kroppen.","Slipp. Uten blyet får du mye oppdrift og kan stige fort."];
const COMPASS_STEPS=["Pek med streken på kompasset mot målet.","Trykk på Sett kurs. Da dreier du ringen så merkene står over nåla.","Svøm så nåla blir liggende mellom merkene."];

const finSVG=()=>scene("fin","0 0 320 160","Finne som bøyer seg i sparket og skyver vann bakover",`
  <path class="dy-utstyr-face" d="M320 44C290 46 262 58 240 62C228 66 230 92 244 94C268 92 296 92 320 96Z"/>
  <path class="dy-utstyr-gear" data-dy-blade d=""/><g data-dy-heel></g><g data-dy-wake></g>`);
const compassSVG=()=>scene("compass","0 0 240 240","Kompass sett ovenfra, med nål, kursring og strek i svømmeretningen",`
  <circle ${G} cx="120" cy="124" r="92"/>
  <g data-dy-card>${Array.from({length:12},(_,i)=>`<path ${L} d="M120 40V50" transform="rotate(${i*30} 120 124)"/>`).join("")}<path class="dy-utstyr-north" d="M120 58L134 124H106Z"/><path class="dy-utstyr-south" d="M120 190L134 124H106Z"/><circle ${G} cx="120" cy="124" r="8"/></g>
  <g data-dy-bezel hidden><path class="dy-utstyr-arrow" d="M106 30V56M134 30V56"/></g>
  <path class="dy-utstyr-arrow" d="M120 26V4M110 14L120 3L130 14"/>`);
const gaugeSVG=()=>{
  const at=(bar,r)=>{const a=(135+bar/300*270)*Math.PI/180;return `${(90+r*Math.cos(a)).toFixed(1)} ${(100+r*Math.sin(a)).toFixed(1)}`};
  return scene("gauge","0 0 360 200","Manometer og dykkecomputer",`
  <circle ${G} cx="90" cy="100" r="78"/><path class="dy-utstyr-low" d="M${at(0,62)}A62 62 0 0 1 ${at(50,62)}"/>
  ${Array.from({length:7},(_,i)=>`<path ${L} d="M${at(i*50,66)}L${at(i*50,74)}"/>`).join("")}
  <path class="dy-utstyr-metal" data-dy-needle d="M90 100H148"/><circle ${K} cx="90" cy="100" r="7"/><text class="dy-utstyr-readout is-small" data-dy-bar x="90" y="148"></text>
  <rect ${G} x="200" y="26" width="140" height="148" rx="24"/><text class="dy-utstyr-readout" data-dy-metres x="270" y="76"></text><text class="dy-utstyr-readout" data-dy-absolute x="270" y="116"></text><text class="dy-utstyr-readout" x="270" y="156">10 min</text>`);
};
const LEAD_DIVER={x:330,y:190};
const leadSVG=()=>scene("weights","0 0 600 400","Dykkeren tar tak i blybeltet, trekker det klar og slipper det, og stiger",`
  ${sea("dy-utstyr-sea-lead",0,0,600,400)}
  <path class="dy-utstyr-line" d="M0 30C50 22 80 38 130 30S210 22 260 30S340 38 390 30S470 22 520 30S580 38 600 30"/><g data-dy-diver></g>`);
/** The diver and the belt at p: grip, pull clear, let go. */
function leadMarkup(p){
  const pull=Math.min(1,Math.max(0,(p-.15)/.25)),fall=Math.max(0,(p-.45)/.55),rise=-fall*80;
  const grip=Math.min(1,p/.15),hand=[20+70*(1-grip)+10*pull,24+16*(1-grip)+44*pull];
  const at={...LEAD_DIVER,y:LEAD_DIVER.y+rise},angles={head:30,arms:[reachTo(...(fall>.1?[50,70]:hand)),{arm:50,elbow:50}]};
  const [bx,by]=toWorld([10*pull,44*pull],LEAD_DIVER);
  const belt=`<g transform="translate(${bx} ${by+(p<.45?0:fall*fall*260)}) rotate(${fall*50} 20 0)"><path class="dy-utstyr-rim" style="stroke-width:11;fill:none" d="M20 -22V26"/><path class="dy-utstyr-core" style="stroke-width:6;fill:none" d="M20 -22V26"/><rect class="dy-utstyr-key" x="6" y="-22" width="30" height="21" rx="5"/><rect class="dy-utstyr-key" x="6" y="6" width="30" height="21" rx="5"/><rect class="dy-utstyr-key" x="12" y="26" width="17" height="11" rx="2"/></g>`;
  // The belt is drawn here, so the diver's own is taken out.
  const body=diverSVG(angles,at).replace(/<g data-part="weights">.*?<\/g>/,"");
  const near=body.lastIndexOf('<g data-part="arm">');
  return body.slice(0,near)+`</g>${belt}<g transform="translate(${at.x} ${at.y})">`+body.slice(near);
}
export function gearHTML(section){
  return section("fins","Finner",`Bladet bøyer seg i sparket og skyver vann bakover, så du går framover. <a class="dy-link" href="${linkTo("teknikk","kick")}">Se sparkene under Teknikk</a>`,split(finSVG(),
      `${row("Type finne",button("fin","open","Åpen hæl",true)+button("fin","full","Helfot",false))}${row("Spark",button("kick","1","Spark"))}<p data-dy-fin-text></p>`))+
    section("instruments","Les av og sett kurs","Dra i dybden og se hvor fort manometeret faller. Pek deretter ut en kurs på kompasset.",split(gaugeSVG(),
      `<label class="dy-control">Dybde <output data-dy-gauge-out></output><input type="range" min="0" max="30" value="10" data-dy-gauge></label><p data-dy-gauge-text></p>`)+
      split(compassSVG(),`<label class="dy-control">Du peker mot <output data-dy-heading-out></output><input type="range" min="0" max="355" step="5" value="40" data-dy-heading></label>${row("Kompass",button("course","1","Sett kurs"))}<p class="dy-utstyr-answer" data-dy-compass-text aria-live="polite"></p>${steps("compass",COMPASS_STEPS)}`))+
    section("lead","Bly","Blyet skal oppveie oppdriften fra deg og drakten. Det bæres på belte eller i lommer og må kunne løses ut raskt. Både du og makkeren skal vite hvordan.",split(leadSVG(),
      `${row("Blybelte",button("drop","1","Løs ut beltet")+button("drop","0","Sett på igjen"))}${steps("lead",LEAD_STEPS)}<p>Å kaste blyet er en nødløsning, for eksempel for å holde deg flytende i overflata.</p>`," is-wide"));
}

export function mountGear({one,listen,press,choose,loop,calm}){
  const root=one(".dy-page-body"),find=name=>one(`[data-dy-${name}]`);
  const bubble=(x,y,r)=>`<circle class="dy-utstyr-bubble" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`;
  /** A movement that runs once from 0 to 1 when asked. With reduced motion it shows the end at once. */
  const sequence=(element,seconds,draw)=>{
    let p=0,running=false,player;
    player=loop(element,(time,delta)=>{if(running){p=Math.min(1,p+delta/seconds);if(p===1)running=false}draw(p,time,running)});
    return {play(){p=calm?1:0;running=!calm;player.redraw()},reset(){p=0;running=false;player.redraw()}};
  };

  // Fin: the blade lags behind the foot, which is what pushes the water.
  let kind="open";
  const fin=sequence(one(".dy-utstyr-fin"),2.4,(p,time,running)=>{
    const bend=running?Math.sin(p*Math.PI*4)*30:0;
    find("blade").setAttribute("d",`M250 58C200 ${60+bend*.2} 120 ${50+bend*.6} 34 ${36+bend}C22 ${62+bend} 22 ${94+bend} 34 ${120+bend}C120 ${106+bend*.6} 200 ${96+bend*.2} 250 98C262 92 262 64 250 58Z`);
    find("heel").innerHTML=kind==="open"?'<path class="dy-utstyr-gear" d="M228 57C248 54 262 58 266 66V92C258 100 244 100 228 98C236 86 236 70 228 57Z"/><path class="dy-utstyr-rim" style="stroke-width:11;fill:none" d="M250 62C284 58 302 72 296 94"/><path class="dy-utstyr-core" style="stroke-width:6;fill:none" d="M250 62C284 58 302 72 296 94"/>':'<path class="dy-utstyr-gear" d="M230 56C262 52 298 48 308 60C312 76 308 90 298 96C272 102 248 100 230 98Z"/>';
    find("wake").innerHTML=running?Array.from({length:5},(_,i)=>{const t=(time*1.4+i/5)%1;return bubble(60-t*50,78+Math.sin(i*3)*34,3+t*3)}).join(""):"";
  });
  const setFin=value=>{
    kind=value;choose("fin",value);
    find("fin-text").textContent=value==="open"?"Åpen hæl har stropp bak og brukes med støvler, slik som til tørrdrakt.":"Helfot dekker hælen og brukes med bare føtter eller tynne sokker, mest i varmt vann.";
    fin.reset();
  };
  setFin("open");press("fin",setFin);press("kick",()=>fin.play());

  // Pressure gauge and computer: the same ten minutes cost more gas deeper down.
  const depth=find("gauge");
  const gauge=()=>{
    const metres=Number(depth.value),bar=gaugeAfter({start:200,cylinder:12,rate:20,depth:metres,minutes:10});
    find("needle").setAttribute("transform",`rotate(${135+bar/300*270} 90 100)`);
    find("bar").textContent=`${num(bar)} bar`;find("metres").textContent=`${metres} m`;find("absolute").textContent=`${num(pressureAt(metres),1)} bar`;
    find("gauge-out").textContent=`${metres} m`;
    find("gauge-text").textContent=`Eksempel: 12 liter flaske, 200 bar og et forbruk på 20 liter i minuttet ved overflaten. Etter 10 minutter på ${metres} m viser manometeret omtrent ${num(bar)} bar.`;
  };
  gauge();listen(depth,"input",gauge);

  // Compass: the needle keeps pointing north while the diver and the housing turn.
  const heading=find("heading");
  let course=null;
  const compass=()=>{
    const to=Number(heading.value),off=course===null?0:courseError(to,course);
    find("card").setAttribute("transform",`rotate(${-to} 120 124)`);
    const bezel=find("bezel");bezel.toggleAttribute("hidden",course===null);
    if(course!==null)bezel.setAttribute("transform",`rotate(${-course} 120 124)`);
    find("heading-out").textContent=`${to}°`;
    find("compass-text").textContent=course===null?"Ingen kurs er satt.":off===0?`Du holder kursen ${course}°.`:`Du er ${Math.abs(off)}° til ${off>0?"høyre":"venstre"} for kursen. Drei mot ${off>0?"venstre":"høyre"}.`;
    mark(root,"compass",course===null?0:2,true);
  };
  compass();listen(heading,"input",compass);press("course",()=>{course=Number(heading.value);compass()});

  // Weight belt.
  const lead=sequence(one(".dy-utstyr-weights"),4,p=>{
    find("diver").innerHTML=leadMarkup(p);
    mark(root,"lead",p===0?-1:p<.15?0:p<.45?1:2);
  });
  press("drop",value=>value==="1"?lead.play():lead.reset());
}
