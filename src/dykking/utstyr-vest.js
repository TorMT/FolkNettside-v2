// The vest seen from the front. The wearer's left side is to the right in the picture.
import {VEST_BOX,VEST_PARTS} from "./utstyr-data.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

const n=value=>Math.round(value*10)/10;
/** Outline of the wing. k is how full it is, 0 to 1. */
export function wingPath(k,inset=0){
  const a=30*k-inset,b=10*k-inset;
  return `M240 ${168+inset}C204 ${166+inset} ${n(166-a)} 206 ${n(162-a)} 300C${n(159-a)} 402 ${n(172-a)} ${n(470+b)} 235 ${n(481+b)}C272 ${n(490+b)} 328 ${n(490+b)} 365 ${n(481+b)}C${n(428+a)} ${n(470+b)} ${n(441+a)} 402 ${n(438+a)} 300C${n(434+a)} 206 396 ${166+inset} 360 ${168+inset}C332 ${171+inset} 268 ${171+inset} 240 ${168+inset}Z`;
}
/** One half of the jacket; the other is its mirror image. */
export function jacketPath(k){
  const a=24*k;
  return `M250 158C222 160 200 176 194 214C190 250 ${n(176-a)} 296 ${n(174-a)} 368C${n(172-a)} 432 ${n(180-a)} 478 226 ${n(484+8*k)}C248 ${n(488+8*k)} 270 482 284 474L284 420C258 414 246 392 248 350C252 292 268 222 272 164C266 160 258 158 250 158Z`;
}

const hose=(part,d,width,extra="")=>`<g data-part="${part}" class="dy-utstyr-hose"><path class="dy-utstyr-rim" style="stroke-width:${width+5}" d="${d}"/><path class="dy-utstyr-core" style="stroke-width:${width}" d="${d}"/>${extra}</g>`;
const ring=(x,y)=>`<g transform="translate(${x} ${y})"><path class="dy-utstyr-metal" d="M-11-7H11C13 6 8 13 0 13S-13 6-11-7Z"/></g>`;
const strap=(d,width,part="")=>`<g${part?` data-part="${part}"`:""} class="dy-utstyr-strap"><path class="dy-utstyr-rim" style="stroke-width:${width+5}" d="${d}"/><path class="dy-utstyr-web" style="stroke-width:${width}" d="${d}"/></g>`;
const valve=(part,x,y,cord)=>`<g data-part="${part}"><path class="dy-utstyr-line" d="${cord}"/><circle class="dy-utstyr-gear" cx="${x}" cy="${y}" r="17"/><circle class="dy-utstyr-line" cx="${x}" cy="${y}" r="8"/></g>`;

const CORRUGATED="M350 174C388 146 440 172 452 232C458 260 456 276 459 296",SUPPLY="M321 132C345 188 335 300 372 345C398 380 438 376 446 328";
export const FLOW={fill:`${SUPPLY}C462 300 462 260 452 232C440 172 388 146 350 174`,mouth:"M502 446C492 420 468 340 459 296C456 276 458 260 452 232C440 172 388 146 350 174"};

export const leadPath=(at,to)=>`M${at[0]} ${at[1]}L${to[0]} ${to[1]}`;
export function vestSVG(){
  const {x,y,width,height}=VEST_BOX;
  const side=d=>`<path class="dy-utstyr-bladder" data-dy-jacket d="${d}"/><path class="dy-utstyr-gas" data-dy-jacket d="${d}"/>`;
  return `<svg class="dy-utstyr-vest" viewBox="${x} ${y} ${width} ${height}" role="img" aria-label="Dykkervest sett forfra, med inflatorslange på dykkerens venstre side">
    <g class="dy-utstyr-wingonly"><path class="dy-utstyr-bladder" data-dy-wing d="${wingPath(.4)}"/><path class="dy-utstyr-gas" data-dy-wing d="${wingPath(.4)}"/><path class="dy-utstyr-seam" data-dy-seam d="${wingPath(.4,13)}"/></g>
    <path class="dy-utstyr-body" d="M278 118C279 140 273 150 260 156C230 164 204 172 196 198C190 222 200 252 208 292C216 334 228 382 228 420C228 456 214 492 214 542C214 582 222 624 226 656H285C288 616 292 576 300 556C308 576 312 616 315 656H374C378 624 386 582 386 542C386 492 372 456 372 420C372 382 384 334 392 292C400 252 410 222 404 198C396 172 370 164 340 156C327 150 321 140 322 118Z"/>
    <path class="dy-utstyr-body" d="M300 32C326 32 342 54 341 82C340 112 322 134 300 134S260 112 259 82C258 54 274 32 300 32Z"/>
    <g class="dy-utstyr-jacketonly">${side(jacketPath(.4))}<g transform="matrix(-1 0 0 1 600 0)">${side(jacketPath(.4))}</g>
      <path class="dy-utstyr-line" d="M196 392C212 386 232 388 240 398M404 392C388 386 368 388 360 398"/>
      ${strap("M262 252C284 260 316 260 338 252",12)}
      <g data-part="crotch">${strap("M248 438C280 448 320 448 352 438",46)}<rect class="dy-utstyr-gear" x="284" y="426" width="32" height="28" rx="7"/></g></g>
    <g class="dy-utstyr-wingonly">
      ${strap("M300 450C302 488 299 522 300 556",17,"crotch")}
      ${strap("M260 160C241 200 243 310 248 436",20)}${strap("M340 160C359 200 357 310 352 436",20)}
      ${strap("M229 438C262 452 338 452 371 438",26)}<rect class="dy-utstyr-gear" x="281" y="434" width="38" height="27" rx="7"/></g>
    <g data-part="dring">${ring(247,250)}${ring(354,212)}${ring(234,440)}</g>
    <g data-part="weight"><path class="dy-utstyr-gear" d="M206 458C220 453 238 455 250 460L247 496C236 504 218 503 209 496Z"/><path class="dy-utstyr-gear" d="M394 458C380 453 362 455 350 460L353 496C364 504 382 503 391 496Z"/><path class="dy-utstyr-line" d="M214 470L243 473M386 470L357 473"/></g>
    ${valve("shoulder",188,197,"M186 214C176 236 182 256 176 274")}${valve("bottom",188,455,"M182 471C170 490 178 508 170 526")}
    ${hose("deflate",CORRUGATED,22,`<path class="dy-utstyr-ridge" d="${CORRUGATED}"/>`)}
    ${hose("hose",SUPPLY,7)}
    <g transform="translate(459 292) rotate(-16)">
      <g data-part="mouth"><path class="dy-utstyr-gear" d="M-10 128H10L12 146C13 160-13 160-12 146Z"/><path class="dy-utstyr-line" d="M-7 147H7"/></g>
      <path class="dy-utstyr-gear" d="M-12 0H12C20 4 22 16 21 30L19 114C18 128 12 132 0 132S-18 128-19 114L-21 30C-22 16-20 4-12 0Z"/>
      <rect data-part="inflate" class="dy-utstyr-key" x="-27" y="42" width="15" height="30" rx="7"/>
      <rect data-part="deflate" class="dy-utstyr-key" x="12" y="86" width="15" height="28" rx="7"/>
    </g>
    <path class="dy-utstyr-flow" data-dy-flow d="${FLOW.fill}"/>
    <g data-dy-bubbles></g>
    ${VEST_PARTS.map(part=>`<g data-part="${part.id}" data-dy-lead="${part.id}"><path class="dy-utstyr-lead" d="${leadPath(part.at,part.to)}"/><circle class="dy-utstyr-dot" cx="${part.to[0]}" cy="${part.to[1]}" r="6"/></g>`).join("")}
  </svg>`;
}
