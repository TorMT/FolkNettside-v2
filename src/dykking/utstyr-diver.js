// A diver from the side, drawn lying flat with the head to the right; the group is rotated by the slider.
import {airPlace,FLAT} from "./utstyr-logic.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";

/** Where each valve lets gas out, in the diver's own units (x towards the head, y towards the belly). */
export const VALVE_AT={inflator:[72,-22],shoulder:[36,-48],bottom:[-52,-44]};
export const turn=([x,y],angle)=>{const a=-angle*Math.PI/180;return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]};

const limb=(d,width)=>`<path class="dy-utstyr-rim" style="stroke-width:${width+5}" d="${d}"/><path class="dy-utstyr-limb" style="stroke-width:${width}" d="${d}"/>`;

export function diverSVG(){
  return `<svg class="dy-utstyr-diver" viewBox="-210 -190 420 380" role="img" aria-label="Dykker sett fra siden. Luften i vesten ligger på det høyeste stedet.">
    <g data-dy-body>
      <g class="dy-utstyr-far">${limb("M-52 2C-78-2-100-2-112-4C-120-18-128-32-134-42",20)}<path class="dy-utstyr-gear" d="M-128-50L-188-74C-197-66-197-52-190-44L-134-36Z"/></g>
      ${limb("M-56 10C-80 18-98 20-112 18C-124 8-134-8-142-20",24)}<path class="dy-utstyr-gear" d="M-137-30L-196-46C-204-36-202-20-194-12L-140-13Z"/><path class="dy-utstyr-line" d="M-148-22L-188-30"/>
      <path class="dy-utstyr-body" d="M-62-14C-40-24 30-26 58-18C76-12 80 14 62 24C40 34 8 26-20 26C-40 26-54 30-64 20C-74 10-74-8-62-14Z"/>
      <circle class="dy-utstyr-body" cx="96" cy="-4" r="23"/><path class="dy-utstyr-gear" d="M107-16C118-17 122-10 121-2C120 5 113 6 107 4Z"/>
      <rect class="dy-utstyr-gear" x="-60" y="-80" width="108" height="30" rx="15"/><path class="dy-utstyr-line" d="M48-65H60M60-73V-57M-34-80V-50M22-80V-50"/>
      <path class="dy-utstyr-bladder" d="M-52-50C-34-56 26-56 44-50C62-44 60-24 42-20C18-15-26-17-48-22C-68-28-68-44-52-50Z"/>
      <path class="dy-utstyr-gas is-full" data-dy-pocket d=""/>
      <path class="dy-utstyr-rim" style="stroke-width:13" d="M44-42C72-44 86-14 68 20"/><path class="dy-utstyr-core" style="stroke-width:8" d="M44-42C72-44 86-14 68 20"/>
      ${limb("M36 4C40 30 52 44 68 42C82 40 94 36 108 30",16)}
      <circle class="dy-utstyr-valve" data-valve="shoulder" cx="36" cy="-48" r="8"/><circle class="dy-utstyr-valve" data-valve="bottom" cx="-52" cy="-44" r="8"/><circle class="dy-utstyr-valve" data-valve="inflator" cx="72" cy="-22" r="8"/>
    </g>
    <g data-dy-bubbles></g>
  </svg>`;
}

/** The gas pocket for an angle and an amount from 0 to 1. */
export function pocket(angle,amount){
  const lean=Math.max(-1,Math.min(1,angle/(FLAT*2))),flat=airPlace(angle)==="back";
  const centre=30*lean,half=(flat?48:26)*Math.sqrt(amount),thick=(flat?11:18)*Math.sqrt(amount),y=-36;
  return amount<.03?"":`M${centre-half} ${y}C${centre-half} ${y-thick} ${centre+half} ${y-thick} ${centre+half} ${y}C${centre+half} ${y+thick} ${centre-half} ${y+thick} ${centre-half} ${y}Z`;
}
