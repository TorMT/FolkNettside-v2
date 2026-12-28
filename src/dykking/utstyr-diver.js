// The valve game: the shared diver, tilted by the slider, with a vest large enough to show where the gas is.
import {diverSVG,toWorld} from "./teknikk-dykker.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {FLAT,VALVES} from "./utstyr-logic.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

/** Where each valve lets gas out, in the diver's own units (x towards the head, y towards the belly). */
export const VALVE_AT={inflator:[124,4],shoulder:[100,-48],bottom:[32,-36]};
// The numbers sit outside the body and turn with it.
const BADGE_AT={inflator:[180,56],shoulder:[134,-112],bottom:[-4,-112]};

// Turned about the middle of the body, so it stays in the frame at every angle.
const placing=angle=>{const [x,y]=toWorld([-40,0],{rotate:-angle});return {x:-x,y:-y,rotate:-angle}};
export const valveAt=(angle,id)=>toWorld(VALVE_AT[id],placing(angle));

/** Light from the surface, behind the drawings that play in open water. */
export const sea=(id,x,y,width,height)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1783ad"/><stop offset="1" stop-color="#083650"/></linearGradient></defs>
  <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="url(#${id})"/>
  ${[.14,.42,.7].map((at,i)=>`<path fill="#fff" opacity="${.09-i*.015}" d="M${x+width*at} ${y}h${width*.09}l${width*(.02+i*.03)} ${height}h${-width*.2}Z"/>`).join("")}`;

export function diverSceneSVG(){
  return `<svg class="dy-utstyr-scene dy-utstyr-diver" viewBox="-275 -275 550 550" role="img" aria-label="Dykker sett fra siden med vest og tre ventiler. Luften i vesten ligger på det høyeste stedet.">
    ${sea("dy-utstyr-sea-valve",-275,-275,550,550)}
    <path class="dy-utstyr-line" opacity=".6" d="M-275 -250C-210 -262 -160 -238 -95 -250S20 -262 85 -250S210 -238 275 -250"/>
    <g data-dy-body></g><g data-dy-badges></g><g data-dy-bubbles></g>
  </svg>`;
}

/** The gas pocket for an angle and an amount from 0 to 1, in the diver's own units. */
function pocket(angle,amount){
  const lean=Math.max(-1,Math.min(1,angle/(FLAT*2))),flat=1-Math.abs(lean);
  const centre=68+24*lean,half=(20+22*flat)*Math.sqrt(amount),thick=(22-9*flat)*Math.sqrt(amount),y=-33;
  return amount<.03?"":`M${centre-half} ${y}C${centre-half} ${y-thick} ${centre+half} ${y-thick} ${centre+half} ${y}C${centre+half} ${y+thick} ${centre-half} ${y+thick} ${centre-half} ${y}Z`;
}

export function diverMarkup(angle,amount,chosen){
  const at=placing(angle),[x,y]=[at.x,at.y];
  return `${diverSVG(undefined,{...at,air:0,hose:false})}
    <g transform="translate(${x} ${y}) rotate(${-angle})">
      <path class="dy-utstyr-bladder" d="M22 -34C22 -62 40 -64 66 -64S116 -60 116 -34S100 -10 70 -10S22 -12 22 -34Z"/>
      <path class="dy-utstyr-gas is-full" d="${pocket(angle,amount)}"/>
      <path class="dy-utstyr-rim" style="stroke-width:11" d="M106 -34C132 -36 138 -16 124 4"/><path class="dy-utstyr-core" style="stroke-width:6" d="M106 -34C132 -36 138 -16 124 4"/>
      ${VALVES.map(id=>`<circle class="dy-utstyr-valve${id===chosen?" is-on":""}" cx="${VALVE_AT[id][0]}" cy="${VALVE_AT[id][1]}" r="9"/>`).join("")}
    </g>`;
}
export function badgeMarkup(angle,chosen){
  return VALVES.map((id,i)=>{
    const [x,y]=valveAt(angle,id),[bx,by]=toWorld(BADGE_AT[id],placing(angle));
    return `<g class="dy-utstyr-mark${id===chosen?" is-on":""}"><path class="dy-utstyr-lead" d="M${bx} ${by}L${x} ${y}"/><circle cx="${bx}" cy="${by}" r="20"/><text x="${bx}" y="${by+9}">${i+1}</text></g>`;
  }).join("");
}
