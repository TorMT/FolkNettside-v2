// The other drawings: regulator, dry suit, twin set and the small pieces.

const tube=(d,width,id="")=>`<g${id?` ${id}`:""}><path class="dy-utstyr-rim" style="stroke-width:${width+5}" d="${d}"/><path class="dy-utstyr-core" style="stroke-width:${width}" d="${d}"/></g>`;
const svg=(cls,box,label,body)=>`<svg class="${cls}" viewBox="${box}" role="img" aria-label="${label}">${body}</svg>`;

export const AIR_PATH="M60 272H196C240 272 262 236 250 190C238 146 190 130 80 130";
export function secondStageSVG(){
  return svg("dy-utstyr-second","40 40 500 320","Snitt gjennom andretrinnet: slange inn, ventilsete, hevarm, membran, munnstykke og utåndingsventil",`
    <path class="dy-utstyr-water" d="M392 70C452 80 486 130 486 188S452 296 392 306Z"/>
    <path class="dy-utstyr-case" d="M170 100C190 74 230 66 290 66H392C452 76 490 126 490 188S452 300 392 310H300M226 310H190C174 310 168 302 168 290M168 254V166M168 106V100"/>
    <path class="dy-utstyr-line" d="M490 160H470M490 188H466M490 216H470"/>
    <path class="dy-utstyr-case" d="M168 106H112C92 100 84 100 70 102V170C84 172 92 172 112 166H168"/>
    <path class="dy-utstyr-case" d="M60 254H184M60 290H168"/>
    <path class="dy-utstyr-case" d="M186 254V262M186 290V282"/>
    <path class="dy-utstyr-diaphragm" data-dy-diaphragm d="M392 70C392 140 392 236 392 306"/>
    <path class="dy-utstyr-metal" data-dy-lever d="M388 188L246 240L232 272"/><circle class="dy-utstyr-gear" cx="246" cy="240" r="7"/>
    <g data-dy-poppet><path class="dy-utstyr-metal" data-dy-stem d="M190 272H232"/><path class="dy-utstyr-key" data-dy-plug d="M188 260H199V284H188Z"/></g>
    <path class="dy-utstyr-metal" data-dy-spring d="M232 272L238 263L246 281L254 263L262 281L268 272H286"/>
    <path class="dy-utstyr-line" d="M290 262V282"/>
    <path class="dy-utstyr-flap" data-dy-exhaust d="M228 310Q264 308 298 310"/>
    <path class="dy-utstyr-flow" data-dy-flow d="${AIR_PATH}"/>
    ${[[420,104],[316,190],[193,232],[128,136]].map(([x,y],i)=>`<g class="dy-utstyr-mark" data-mark="${i}"><circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y+9}">${i+1}</text></g>`).join("")}
    <g data-dy-bubbles></g>`);
}
export function firstStageSVG(){
  return svg("dy-utstyr-first","0 0 500 170","Førstetrinnet: høyt trykk inn fra flasken og mellomtrykk ut i slangen",`
    <path class="dy-utstyr-gear" d="M20 40C20 24 34 18 60 18S100 24 100 40V170H20Z"/>
    ${tube("M100 62H178",22)}
    <path class="dy-utstyr-gear" d="M186 30H288C300 30 308 40 308 52V104C308 116 300 124 288 124H186C176 124 170 116 170 104V52C170 40 176 30 186 30Z"/>
    <circle class="dy-utstyr-line" cx="238" cy="77" r="24"/>
    ${tube("M308 62C370 60 390 120 480 108",11)}
    <path class="dy-utstyr-flow is-on" d="M40 96V62H238"/><path class="dy-utstyr-flow is-thin is-on" d="M238 62H308C370 60 390 120 480 108"/>`);
}

export function drysuitSVG(){
  const arm=(part,d)=>`<g ${part}><path class="dy-utstyr-rim" style="stroke-width:47" d="${d}"/><path class="dy-utstyr-limb" style="stroke-width:42" d="${d}"/></g>`;
  return svg("dy-utstyr-suit","0 0 400 440","Tørrdrakt sett forfra med innventil på brystet og utventil på venstre overarm",`
    ${arm("","M150 140C116 168 98 214 90 266")}<circle class="dy-utstyr-body" cx="87" cy="290" r="15"/>
    <g data-dy-arm="down">${arm("","M250 140C284 168 302 214 310 266")}<circle class="dy-utstyr-body" cx="313" cy="290" r="15"/><g data-part="exhaust"><circle class="dy-utstyr-gear" cx="284" cy="176" r="15"/><circle class="dy-utstyr-key" cx="284" cy="176" r="6"/></g></g>
    <g data-dy-arm="up">${arm("","M250 140C300 150 326 114 328 62")}<circle class="dy-utstyr-body" cx="328" cy="36" r="15"/><g data-part="exhaust"><circle class="dy-utstyr-gear" cx="310" cy="128" r="15"/><circle class="dy-utstyr-key" cx="310" cy="128" r="6"/></g></g>
    <path class="dy-utstyr-body" data-dy-torso d=""/>
    <circle class="dy-utstyr-body" cx="200" cy="72" r="34"/><path class="dy-utstyr-line" d="M180 110C192 120 208 120 220 110"/><path class="dy-utstyr-seam" d="M160 160L244 256"/>
    <g data-part="inlet"><circle class="dy-utstyr-gear" cx="200" cy="170" r="18"/><circle class="dy-utstyr-key" cx="200" cy="170" r="8"/></g>
    ${tube("M164 116C146 150 156 192 180 182",6)}
    <g data-dy-bubbles></g>`);
}
/** Torso and legs of the suit; k is how much gas is in it. */
export function suitPath(k){
  const a=14*k;
  return `M168 112C150 118 142 132 146 156C${150-a} 190 ${158-a} 230 ${156-a} 262C${150-a} 310 ${146-a} 360 148 404L138 424C140 434 176 434 184 424L186 404C190 360 194 320 200 296C206 320 210 360 214 404L216 424C224 434 260 434 262 424L252 404C${254+a} 360 ${250+a} 310 ${244+a} 262C${242+a} 230 ${250+a} 190 254 156C258 132 250 118 232 112C214 122 186 122 168 112Z`;
}

export function twinsetSVG(){
  const tank=x=>`<path class="dy-utstyr-gear" d="M${x} 130C${x} 108 ${x+14} 96 ${x+36} 94V80H${x+68}V94C${x+90} 96 ${x+104} 108 ${x+104} 130V372C${x+104} 388 ${x+92} 396 ${x+76} 396H${x+28}C${x+12} 396 ${x} 388 ${x} 372Z"/>`;
  const knob=(id,x,y,side)=>`<g data-valve="${id}" transform="translate(${x} ${y})${side}"><rect class="dy-utstyr-knob" x="-16" y="-14" width="32" height="28" rx="8"/><path class="dy-utstyr-line" d="M-7-14V14M3-14V14"/></g>`;
  return svg("dy-utstyr-twin","0 0 500 410","Dobbeltsett sett bakfra: to flasker, en kran på hver og isolator mellom dem",`
    <g data-cyl="left">${tank(108)}</g><g data-cyl="right">${tank(288)}</g>
    <path class="dy-utstyr-web" style="stroke-width:20;stroke-linecap:butt" d="M108 190H392M108 320H392"/>
    ${tube("M160 70H340",14)}
    ${knob("iso",250,70,"")}
    <path class="dy-utstyr-gear" d="M146 46H174V82H146ZM326 46H354V82H326Z"/>
    ${knob("left",118,62,"")}${knob("right",382,62,"")}
    ${tube("M160 46C160 4 40 12 46 110C50 160 70 190 64 230",9,'data-hose="left"')}
    ${tube("M340 46C340 4 460 12 454 110C450 160 430 190 436 230",9,'data-hose="right"')}
    <g data-reg="left"><circle class="dy-utstyr-reg" cx="64" cy="256" r="28"/><circle class="dy-utstyr-line" cx="64" cy="256" r="13"/></g>
    <g data-reg="right"><circle class="dy-utstyr-reg" cx="436" cy="256" r="28"/><circle class="dy-utstyr-line" cx="436" cy="256" r="13"/></g>
    <g data-leak="post-left"><path class="dy-utstyr-leak" d="M140 34l-14-10M146 26l-6-16M134 46l-18 0"/></g>
    <g data-leak="post-right"><path class="dy-utstyr-leak" d="M360 34l14-10M354 26l6-16M366 46l18 0"/></g>
    <g data-leak="neck-left"><path class="dy-utstyr-leak" d="M138 92l-20-6M140 102l-18 8M136 82l-14-14"/></g>`);
}

