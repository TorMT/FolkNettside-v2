// The cut-through drawings of "Slik virker det": the two stages, diaphragm against piston, the gauges,
// two cylinders and the three ways to carry them. They show the principle, not any maker's part.
import {figure,word,leader,spring,arrow,INK,LINE} from "./figur-stil.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

const edge=`stroke="${LINE}" stroke-width="1.6"`;
const bubble=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#bfe6ff" fill-opacity=".18" stroke="#d8f0ff" stroke-width="1.4"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.22}" fill="#fff"/>`;

/** A first stage with a diaphragm, cut through, its middle at x=0. Water and spring over it, the valve under it. */
function diaphragm({fill,hatch}){
  return `
  <path d="M-62 56q0-12 12-12h100q12 0 12 12v176q0 16-16 16h-92q-16 0-16-16z" fill="${hatch("brass")}" ${edge}/>
  <path d="M-46 62h92v66h-92z" fill="${fill("water")}" ${edge}/>
  <path d="M-62 74h16v12h-16zM46 74h16v12H46zM-62 100h16v12h-16zM46 100h16v12H46z" fill="${fill("water")}"/>
  <path d="M-12 44h24v16h-24z" fill="${fill("dark")}" ${edge}/>
  ${spring(0,66,122,20,5,"#d5dfe4")}
  <path d="M-30 122h60v10h-60z" fill="${fill("steel")}" ${edge}/>
  <path d="M-46 136h92v44q0 6-6 6h-80q-6 0-6-6z" fill="${fill("air")}" ${edge}/>
  <path d="M-50 132Q-36 129 -28 133Q0 146 28 133Q36 129 50 132v6Q36 135 28 139Q0 153 -28 139Q-36 135 -50 138z" fill="#2a353c" ${edge}/>
  <path d="M-30 196h60v34q0 8-8 8h-44q-8 0-8-8z" fill="${fill("high")}" ${edge}/>
  <path d="M-6 186h12v12h-12z" fill="${fill("air")}"/>
  <path d="M-3.5 146h7v55h-7z" fill="${fill("steel",true)}" ${edge}/>
  <path d="M-30 196h23v6h-23zM7 196h23v6H7z" fill="${fill("dark")}" ${edge}/>
  <path d="M-10 201h20l-4 11h-12z" fill="${fill("red")}" ${edge}/>
  <path d="M-6 212h12v8h-12z" fill="${fill("steel",true)}" ${edge}/>
  ${spring(0,220,236,8,3,"#d5dfe4")}`;
}

const first=()=>figure("virk1","Snitt av første trinn med membran. Vann og en fjær trykker på membranen, en stift åpner ventilen, og luft går fra flasketrykk til mellomtrykk.",360,300,({fill,hatch})=>`
  <g transform="translate(176 6)">
    <path d="M-118 204h62v30h-62z" fill="${hatch("brass")}" ${edge}/><path d="M-120 212H-30v14h-90z" fill="${fill("high")}" ${edge}/>
    ${diaphragm({fill,hatch})}
    <path d="M60 146h40v36H60z" fill="${hatch("brass")}" ${edge}/><path d="M46 157h66v14H46z" fill="${fill("air")}" ${edge}/>
    <path d="M100 150q8 0 8 6v16q0 6-8 6z" fill="${fill("dark")}" ${edge}/>
    ${arrow("M-132 219H-106",[-104,219],0,"#fff")}${arrow("M0 232Q-22 222 -16 203",[-15.5,201],-80,"#ffe0bd",2.4)}${arrow("M10 182Q34 170 72 164",[76,164],-6,"#fff")}
  </g>
  ${leader("Vann",[8,74],[136,82])}${leader("Fjær",[8,108],[158,100])}${leader("Membran",[8,142],[138,139])}${leader("Stift",[8,176],[173,176])}
  ${leader("Ventil",[352,233],[186,212],"end")}${leader("Mellomtrykk",[352,126],[205,162],"end")}${leader("Flasketrykk",[8,273],[158,236])}
  ${word(8,203,"Fra flasken","start",14,"#ffb35c")}${word(352,208,"Til slangen","end",14,"#ffb35c")}`);

const second=()=>figure("virk2","Snitt av andre trinn. Innpust trekker membranen inn, den trykker på armen, og ventilen åpner. Utpust går ut gjennom ventilen nederst.",360,300,({fill,hatch})=>`
  <path d="M95 50Q72 150 95 250h18q70 10 112-28q22-20 24-44V128q-6-52-56-72q-36-14-98-6z" fill="${hatch("dark")}" ${edge}/>
  <path d="M106 64Q90 150 106 236q62 8 100-24q26-22 26-62q0-42-28-64q-34-28-98-22z" fill="#14232c" ${edge}/>
  <path d="M106 64Q90 150 106 236q62 8 100-24q26-22 26-62q0-42-28-64q-34-28-98-22z" fill="${fill("air")}" opacity=".16"/>
  <path d="M95 50Q70 62 66 90q-14 60 0 120q4 28 29 40" fill="none" stroke="${LINE}" stroke-width="13"/><path d="M95 50Q70 62 66 90q-14 60 0 120q4 28 29 40" fill="none" stroke="#5b6d77" stroke-width="10"/>
  <path d="M64 122q-20 4-20 28t20 28z" fill="${fill("red")}" ${edge}/>
  <path d="M102 58q-6 10-2 20q30 72 0 144q-4 10 2 20l8-4q-4-8 0-16q34-74 0-152q-4-8 0-16z" fill="#2f3d45" ${edge}/>
  <path d="M121 134q10 16 0 32" fill="none" stroke="#e8f4fa" stroke-width="7"/>
  <path d="M243 98q30-10 62-4q18 2 22 14l-4 10q-30-8-78 4z" fill="${fill("dark")}" ${edge}/><path d="M247 146q42-12 76-2l4 12q-6 12-24 12q-28-4-56 6z" fill="${fill("dark")}" ${edge}/>
  <path d="M168 183h70q6 0 6 6v26q0 6-6 6h-70q-6 0-6-6v-26q0-6 6-6z" fill="${hatch("steel")}" ${edge}/>
  <path d="M168 193h184v18H168z" fill="${fill("air")}" ${edge}/>
  <path d="M240 186h22v32h-22z" fill="${fill("steel")}" ${edge}/>
  <path d="M322 189h30v26h-30z" fill="${fill("dark")}" ${edge}/>
  <path d="M170 193h9v18h-9z" fill="${fill("red")}" ${edge}/>
  ${spring(194,193,212,7,3,"#d5dfe4")}
  <path d="M127 151L178 184L172 196" fill="none" stroke="${LINE}" stroke-width="8"/><path d="M127 151L178 184L172 196" fill="none" stroke="#cbd8de" stroke-width="5"/>
  <circle cx="176" cy="183" r="5" fill="${fill("steel")}" ${edge}/>
  <path d="M140 231h44l-4 18h-36z" fill="${fill("dark")}" ${edge}/><path d="M146 232q16 14 32 0" fill="none" stroke="#e8f4fa" stroke-width="3.4"/>
  ${bubble(150,266,8)}${bubble(172,280,6)}${bubble(134,284,5)}
  ${arrow("M162 176Q150 120 236 120",[240,120],0,"#fff")}
  ${leader("Membran",[8,28],[108,82])}${leader("Luftknapp",[8,268],[55,174])}${leader("Arm",[196,44],[152,167],"middle")}
  ${leader("Ventil",[222,262],[176,208])}${leader("Munnstykke",[352,72],[304,102],"end")}${leader("Fra slangen",[352,248],[294,206],"end")}${word(188,294,"Utpust","start",14,"#d8f0ff")}`);

/** The flow-through piston: the head between the outlet and the water, the hollow shaft down to the seat. */
const piston=({fill,hatch})=>`
  <path d="M-62 56q0-12 12-12h100q12 0 12 12v176q0 16-16 16h-92q-16 0-16-16z" fill="${hatch("brass")}" ${edge}/>
  <path d="M-46 58h92v42h-92z" fill="${fill("air")}" ${edge}/>
  <path d="M46 70h24v14H46z" fill="${fill("air")}" ${edge}/>
  <path d="M-46 112h92v68h-92z" fill="${fill("water")}" ${edge}/>
  <path d="M-62 128h16v12h-16zM46 128h16v12H46zM-62 156h16v12h-16zM46 156h16v12H46z" fill="${fill("water")}"/>
  ${spring(0,118,174,24,5,"#d5dfe4")}
  <path d="M-30 196h60v34q0 8-8 8h-44q-8 0-8-8z" fill="${fill("high")}" ${edge}/>
  <path d="M-30 180h19v16h-19zM11 180h19v16H11z" fill="${hatch("brass")}" ${edge}/>
  <path d="M-46 100h92v12H11v100h-8V106h-6v106h-8V112h-35z" fill="${fill("steel")}" ${edge}/>
  <path d="M-3 100h6v112h-6z" fill="${fill("air")}"/>
  <circle cx="-44" cy="106" r="4" fill="#0e1418"/><circle cx="44" cy="106" r="4" fill="#0e1418"/><circle cx="-14" cy="188" r="3.6" fill="#0e1418"/><circle cx="14" cy="188" r="3.6" fill="#0e1418"/>
  <path d="M-16 218h32v9h-32z" fill="${fill("red")}" ${edge}/><path d="M-9 227h18v11H-9z" fill="${fill("steel")}" ${edge}/>`;

const kinds=()=>figure("virk3","To første trinn i snitt ved siden av hverandre. Til venstre skiller en membran vannet fra luften, til høyre et stempel med hult skaft.",360,300,({fill,hatch})=>`
  <g transform="translate(92 6) scale(.9)">${diaphragm({fill,hatch})}<path d="M-92 212h62v14h-62z" fill="${fill("high")}" ${edge}/></g>
  <g transform="translate(268 6) scale(.9)">${piston({fill,hatch})}<path d="M-92 212h62v14h-62z" fill="${fill("high")}" ${edge}/></g>
  ${word(92,26,"Membran","middle",17)}${word(268,26,"Stempel","middle",17)}
  <g stroke="${INK}" stroke-width="1" opacity=".65" fill="none"><path d="M92 252V139M268 252V190"/></g>
  <circle cx="92" cy="137" r="2.6" fill="${INK}"/><circle cx="268" cy="188" r="2.6" fill="${INK}"/>
  ${word(92,268,"Myk membran")}${word(268,268,"Stempel med hult skaft")}
  <g transform="translate(78 284)"><rect width="14" height="14" rx="3" fill="#4f9fd0"/>${word(20,12,"Vann","start",13)}<rect x="72" width="14" height="14" rx="3" fill="#f5ab5b"/>${word(92,12,"Mellomtrykk","start",13)}</g>`);

/** A pressure gauge; `from` is where the needle stood with a full cylinder, `to` where it stands now. */
function gauge(fill,x,from,to){
  const at=(deg,r)=>[(Math.sin(deg*Math.PI/180)*r).toFixed(1),(-Math.cos(deg*Math.PI/180)*r).toFixed(1)];
  const ticks=[...Array(21)].map((_,i)=>{const deg=-125+i*12.5,[a,b]=at(deg,i%4?55:51),[c,d]=at(deg,61);return `<path d="M${a} ${b}L${c} ${d}" stroke="#25323a" stroke-width="${i%4?1.2:2.4}"/>`}).join("");
  const needle=(deg,colour,more="")=>{const [a,b]=at(deg,52),[c,d]=at(deg+90,4.5),[e,f]=at(deg-90,4.5);return `<path d="M${c} ${d}L${a} ${b}L${e} ${f}Z" fill="${colour}" ${more}/>`};
  return `<g transform="translate(${x} 146)">
    <circle r="76" fill="${fill("steel")}" ${edge}/><circle r="68" fill="${fill("dark")}"/><circle r="65" fill="${fill("paint")}"/>${ticks}
    ${needle(from,"none",`stroke="#6b7a83" stroke-width="1.6" stroke-dasharray="4 3"`)}${needle(to,"#e8761f",edge)}
    <circle r="8" fill="${fill("steel")}" ${edge}/>${word(0,40,"mellomtrykk","middle",11,"#41525b")}
    <path d="M-52 -40Q-30 -66 6 -64" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/></g>`;
}
const balanced=()=>figure("virk4","Mellomtrykket når flasken tømmes. I et balansert trinn står nålen der den sto, i et ubalansert har den flyttet seg.",360,300,({fill})=>`
  ${word(180,26,"Flasken er nesten tom")}
  <g transform="translate(152 34)"><rect x="0" y="6" width="56" height="18" rx="9" fill="${fill("paint")}" ${edge}/><rect x="2" y="8" width="9" height="14" rx="4" fill="${fill("air")}"/><path d="M56 11h7v8h-7z" fill="${fill("brass")}" ${edge}/></g>
  ${gauge(fill,92,28,28)}${gauge(fill,268,28,-34)}
  ${arrow("M281 113Q268 104 251 111",[249,112],155,"#e8761f")}
  ${word(92,244,"Balansert","middle",17)}${word(92,264,"Nålen står der den sto","middle",13)}
  ${word(268,244,"Ubalansert","middle",17)}${word(268,264,"Nålen har flyttet seg","middle",13)}
  <path d="M96 288h22" stroke="${INK}" stroke-width="1.8" stroke-dasharray="4 3"/>${word(126,292,"Slik den sto med full flaske","start",12,"#b7c8d1",500)}`);

const CYL="M0 26C0 10 8 2 18 0V-6h14v6c10 2 18 10 18 26v138q0 10-10 10H10Q0 174 0 164z";
/** A standing cylinder, cut open in a window that shows how full it is. */
function cylinder(fill,x,y,share){
  const top=34+(1-share)*122;
  return `<g transform="translate(${x} ${y})"><path d="${CYL}" fill="${fill("paint",true)}" ${edge}/>
    <path d="M12 34h26q4 0 4 4v114q0 4-4 4H12q-4 0-4-4V38q0-4 4-4z" fill="#14232c" ${edge}/>
    <path d="M9 ${top}H41V152q0 3-3 3H12q-3 0-3-3z" fill="${fill("air")}"/><path d="M9 ${top}H41" stroke="#fff" stroke-width="2"/>
    <path d="M5 30V160" stroke="#fff" stroke-width="2.4" opacity=".7"/></g>`;
}
const valve=(fill,x,y,side)=>`<g transform="translate(${x} ${y})"><path d="M-9 -22h18v18h-18z" fill="${fill("steel",true)}" ${edge}/><path d="M${side*9} -18h${side*9}v10h${-side*9}z" fill="${fill("dark")}" ${edge}/></g>`;
const two=()=>figure("virk5","Flasker koblet med manifold har samme trykk, 200 bar i begge. Sidemountflasker tømmes hver for seg, her 220 og 150 bar.",360,300,({fill})=>`
  ${word(90,24,"Med manifold","middle",17)}${word(272,24,"Sidemount","middle",17)}
  <path d="M55 70H125v13H55z" fill="${fill("steel")}" ${edge}/><path d="M83 60h14v12H83z" fill="${fill("steel",true)}" ${edge}/><path d="M80 48h20v13H80z" fill="${fill("dark")}" ${edge}/><path d="M85 49v11M90 49v11M95 49v11" stroke="#8ea1ab" stroke-width="1.4"/>
  ${valve(fill,55,92,-1)}${valve(fill,125,92,1)}${cylinder(fill,30,94,.66)}${cylinder(fill,100,94,.66)}
  ${valve(fill,237,92,1)}${valve(fill,307,92,-1)}${cylinder(fill,212,94,.73)}${cylinder(fill,282,94,.5)}
  <path d="M180 40V276" stroke="${INK}" stroke-width="1" opacity=".25"/>
  ${[[55,"200"],[125,"200"],[237,"220"],[307,"150"]].map(([x,bar])=>word(x,284,`${bar} bar`)+word(x,298,"12 liter","middle",12,"#b7c8d1",500)).join("")}`);

/** A diver from behind, head at y=0: fins, legs, trunk with arms, hood. */
const diver=fill=>`
  <path d="M-21 162l-9 44q10 9 21 1l3-46zM21 162l9 44q-10 9-21 1l-3-46z" fill="${fill("dark")}" ${edge}/>
  <path d="M-19 98q19 8 38 0l1 26q0 20-3 42h-12l-3-36h-4l-3 36h-12q-3-22-3-42z" fill="${fill("suit")}" ${edge}/>
  <path d="M-13 24q13 6 26 0q18 2 24 14l12 50q2 8-5 10q-7 1-9-6l-13-40l-6 30q0 12 2 20q-18 8-36 0q2-8 2-20l-6-30l-13 40q-2 7-9 6q-7-2-5-10l12-50q6-12 24-14z" fill="${fill("suit")}" ${edge}/>
  <path d="M-12 8q0-14 12-14t12 14q0 12-4 17q-8 4-16 0q-4-5-4-17z" fill="${fill("dark")}" ${edge}/><path d="M-12 6h24" stroke="#55646d" stroke-width="4"/>`;
const tank=(fill,x,y,w,h)=>`<path d="M${x-w/2} ${y+w*.55}q0-${w*.55} ${w/2}-${w*.55}t${w/2} ${w*.55}v${h-w*.55-4}q0 4-4 4h${8-w}q-4 0-4-4z" fill="${fill("paint",true)}" ${edge}/><path d="M${x-3} ${y-8}h6v9h-6z" fill="${fill("steel",true)}" ${edge}/>`;
const hose=d=>`<path d="${d}" fill="none" stroke="${LINE}" stroke-width="5"/><path d="${d}" fill="none" stroke="#3c4b54" stroke-width="3"/>`;
const wing=(fill,w)=>`<path d="M0 30q${w} 0 ${w} 30t-6 48q-6 14-${w-6} 14t-${w-6}-14q-6-18-6-48t${w}-30z" fill="${fill("dark")}" ${edge}/>`;
const choose=()=>figure("virk6","Tre dykkere sett bakfra: enkeltflaske på ryggen, dobbeltsett med manifold, og sidemount med en flaske langs hver side.",360,300,({fill})=>`
  <g transform="translate(60 40)">${diver(fill)}${wing(fill,25)}${tank(fill,0,38,24,92)}<path d="M-13 58h26M-13 104h26" stroke="#20282e" stroke-width="6"/>${hose("M-3 33q-24 0-22 36")}${hose("M3 33q26 0 30 40")}</g>
  <g transform="translate(180 40)">${diver(fill)}${wing(fill,29)}${tank(fill,-12.5,38,22,90)}${tank(fill,12.5,38,22,90)}<path d="M-12 33h24" stroke="${LINE}" stroke-width="8"/><path d="M-12 33h24" stroke="#c3d0d7" stroke-width="5"/><circle cy="27" r="5" fill="${fill("dark")}" ${edge}/>${hose("M-15 30q-18 4-14 40")}${hose("M15 30q20 4 18 42")}</g>
  <g transform="translate(300 40)">${diver(fill)}${wing(fill,15)}${tank(fill,-27,56,17,100)}${tank(fill,27,56,17,100)}<path d="M-24 76l14 6M24 76l-14 6M-25 142l12-10M25 142l-12-10" stroke="#e8a35c" stroke-width="2.6"/>${hose("M-27 50q4-18 20-24")}${hose("M27 50q-4-18-20-24")}</g>
  ${[[60,"Enkel"],[180,"Dobbel"],[300,"Sidemount"]].map(([x,name])=>word(x,278,name,"middle",17)).join("")}`);

export const ART={first:first(),second:second(),kinds:kinds(),balanced:balanced(),two:two(),choose:choose()};
