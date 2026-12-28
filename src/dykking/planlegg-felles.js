// Shared by the pages "planlegg" and "gass": sliders, sums and a cylinder drawn in layers.
import {esc,num} from "./dive-part.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

export const slider=(name,label,{min,max,step=1,value,unit="",digits=0})=>
  `<label class="dy-control"><span>${esc(label)} <output data-out="${name}">${num(value,digits)} ${unit}</output></span><input type="range" data-in="${name}" data-unit="${unit}" data-digits="${digits}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
/** Keeps the number beside a slider in step with it. */
export function setSlider(root,name,value){
  const input=root.querySelector(`[data-in="${name}"]`);
  if(value!==undefined)input.value=value;
  root.querySelector(`[data-out="${name}"]`).textContent=`${num(Number(input.value),Number(input.dataset.digits))} ${input.dataset.unit}`;
  return Number(input.value);
}

const TOP=84,BOTTOM=404,FULL=300;
const level=bar=>BOTTOM-Math.max(0,Math.min(FULL,bar))/FULL*(BOTTOM-TOP);
const BODY="M82 62C82 72 74 74 64 78C46 86 40 102 40 122V386C40 402 52 410 68 410H132C148 410 160 402 160 386V122C160 102 154 86 136 78C126 74 118 72 118 62Z";
export function cylinderSVG(id,label){
  return `<svg class="dy-tank" viewBox="0 0 200 420" role="img" aria-label="${esc(label)}">
    <defs><clipPath id="${id}-clip"><path d="${BODY}"/></clipPath>
      <pattern id="${id}-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12" stroke="#ffb35c" stroke-width="5"/></pattern></defs>
    <g clip-path="url(#${id}-clip)" data-layers data-hatch="url(#${id}-hatch)"></g>
    <g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${BODY}"/>
      <path d="M86 62V40C86 36 89 34 93 34H107C111 34 114 36 114 40V62M86 46H70M70 36C64 36 62 40 62 46C62 52 64 56 70 56ZM100 34V22M84 18C92 24 108 24 116 18"/></g>
  </svg>`;
}
/** Layers from the bottom up: {from,to,fill} in bar. "hatch" hatches the layer. `used` dims all above that pressure. */
export function drawLayers(svg,layers,{used}={}){
  const group=svg.querySelector("[data-layers]"),rect=(from,to,fill,extra="")=>`<rect x="30" width="140" y="${level(to).toFixed(1)}" height="${Math.max(0,level(from)-level(to)).toFixed(1)}" fill="${fill}" ${extra}/>`;
  group.innerHTML=layers.filter(layer=>layer.to>layer.from).map(layer=>
    (layer.fill==="hatch"?rect(layer.from,layer.to,"rgb(255 179 92/.3)")+rect(layer.from,layer.to,group.dataset.hatch):rect(layer.from,layer.to,layer.fill))
    +`<path d="M30 ${level(layer.to).toFixed(1)}H170" stroke="#062230" stroke-width="3"/>`).join("")
    +(used===undefined?"":rect(used,FULL+30,"#0a3a54",'opacity=".86"')+`<path d="M30 ${level(used).toFixed(1)}H170" stroke="#fff" stroke-width="3"/>`);
}
