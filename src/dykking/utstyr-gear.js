// Mask and fins, marker buoy, torch, instruments and lead: small drawings that show what happens.
import {num} from "./dive-part.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";
import {pressureAt} from "./dive-physics.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";
import {smbState,courseError,gaugeAfter} from "./utstyr-logic.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";

const art=(box,body,cls="",label="")=>`<svg${cls?` class="${cls}"`:""} viewBox="${box}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true" focusable="false"'}>${body}</svg>`;
const icon=body=>art("0 0 80 60",body);
const G='class="dy-utstyr-gear"',L='class="dy-utstyr-line"',K='class="dy-utstyr-key"';

export const LIBRARY=[
  {to:"vest",name:"Vest",icon:icon(`<path ${G} d="M24 8C12 10 10 26 14 44C18 56 30 56 34 50H46C50 56 62 56 66 44C70 26 68 10 56 8C50 8 50 20 40 20S30 8 24 8Z"/><path ${L} d="M56 14C74 14 72 30 70 36"/><circle ${K} cx="70" cy="40" r="4"/>`)},
  {to:"reg",name:"Pusteventil",icon:icon(`<circle ${G} cx="44" cy="30" r="21"/><circle ${L} cx="44" cy="30" r="10"/><path ${G} d="M23 22H12V40H24"/><path ${L} d="M44 51C40 60 20 58 6 52"/>`)},
  {to:"suit",name:"Tørrdrakt",icon:icon(`<circle ${G} cx="40" cy="9" r="7"/><path ${G} d="M30 18H50L62 36L56 40L50 30V42L54 58H44L40 44L36 58H26L30 42V30L24 40L18 36Z"/><circle ${K} cx="40" cy="28" r="4"/>`)},
  {to:"twin",name:"Flaske og kraner",icon:icon(`<rect ${G} x="17" y="16" width="19" height="42" rx="8"/><rect ${G} x="44" y="16" width="19" height="42" rx="8"/><path ${L} d="M26 16V8H54V16"/><rect ${K} x="35" y="4" width="10" height="9" rx="3"/>`)},
  {to:"mask",name:"Maske og føtter",icon:icon(`<path ${G} d="M6 10H38C40 22 34 28 28 26L22 20L16 26C8 28 4 22 6 10Z"/><path ${G} d="M44 24C50 18 58 22 60 30L76 52C68 58 54 58 48 54Z"/><path ${L} d="M52 34L60 50"/>`)},
  {to:"smb",name:"Bøye og spole",icon:icon(`<path ${K} d="M32 20C28 2 52 2 48 20C46 26 34 26 32 20Z"/><path ${L} d="M40 25C36 34 44 38 40 45"/><ellipse ${G} cx="40" cy="51" rx="13" ry="7"/>`)},
  {to:"torch",name:"Lykt",icon:icon(`<path class="dy-utstyr-beam" d="M46 24L78 8V52L46 36Z"/><path ${G} d="M8 24H30L38 19H46V41H38L30 36H8C4 36 4 24 8 24Z"/>`)},
  {to:"instruments",name:"Instrumenter",icon:icon(`<circle ${G} cx="24" cy="30" r="18"/><path ${L} d="M24 30L32 22"/><rect ${G} x="50" y="12" width="24" height="36" rx="6"/><path ${L} d="M56 24H68M56 36H64"/>`)},
  {to:"lead",name:"Bly",icon:icon(`<path ${L} d="M4 30H76"/><rect ${G} x="14" y="20" width="18" height="24" rx="4"/><rect ${G} x="48" y="20" width="18" height="24" rx="4"/><rect ${K} x="36" y="24" width="8" height="12" rx="2"/>`)}
];

export const steps=(id,list)=>`<ol class="dy-utstyr-steps" data-dy-steps="${id}">${list.map(text=>`<li>${text}</li>`).join("")}</ol>`;
/** Lights the steps up to `step` (all earlier ones stay lit), or only that one. */
export function mark(root,id,step,only=false){
  root.querySelectorAll(`[data-dy-steps="${id}"] li`).forEach((item,i)=>item.classList.toggle("is-on",only?i===step:i<=step));
}

const button=(name,value,text,pressed)=>`<button type="button" class="dy-button" data-dy-${name}="${value}"${pressed===undefined?"":` aria-pressed="${pressed}"`}>${text}</button>`;
const row=(label,buttons)=>`<div class="dy-utstyr-row" role="group" aria-label="${label}">${buttons}</div>`;
const item=(id,title,lead,drawing,side)=>`<article id="dy-utstyr-${id}"><h3 tabindex="-1">${title}</h3><p>${lead}</p><div class="dy-utstyr-split"><div class="dy-utstyr-stage">${drawing}</div><div>${side}</div></div></article>`;
const scene=(name,box,label,body)=>art(box,body,`dy-utstyr-scene dy-utstyr-${name}`,label);

const MASK_STEPS=["Vann har kommet inn i masken.","Hold øverst på rammen mot panna.","Se litt opp.","Blås rolig ut gjennom nesa. Luften fyller masken ovenfra og skyver vannet ut nederst."];
const SMB_TEXT=["Slipp litt luft inn i bøya mens snora kan løpe fritt.","Slipp bøya. Hold spolen, ikke snora.","Trykket faller på vei opp, så luften tar større plass. Overskuddet går ut nederst.","I overflata reiser bøya seg når du holder snora stram."];
const LEAD_STEPS=["Grip spennen eller håndtaket med én hånd.","Trekk ut, og hold blyet klar av kroppen.","Slipp. Uten blyet får du mye oppdrift og kan stige fort."];
const COMPASS_STEPS=["Pek med streken på kompasset mot målet.","Trykk på Sett kurs. Da dreier du ringen så merkene står over nåla.","Svøm så nåla blir liggende mellom merkene."];

const maskSVG=()=>scene("mask","0 0 320 260","Ansikt i profil med dykkermaske som tømmes for vann",`
  <path class="dy-utstyr-face" d="M40 260C46 200 40 60 120 36C180 20 214 56 214 98C214 112 210 118 214 128L236 158C238 164 232 168 218 168C220 178 214 182 214 186C220 192 216 200 208 202C210 224 196 232 170 230C160 232 160 246 162 260Z"/>
  <clipPath id="dy-utstyr-maskclip"><path d="M206 84H250C270 92 272 150 254 172L212 176C202 150 202 110 206 84Z"/></clipPath>
  <g clip-path="url(#dy-utstyr-maskclip)"><rect class="dy-utstyr-wet" data-dy-water x="190" y="120" width="90" height="70"/></g>
  <path class="dy-utstyr-glass" d="M206 84H250C270 92 272 150 254 172L212 176C202 150 202 110 206 84Z"/>
  <path class="dy-utstyr-rim" style="stroke-width:12" d="M206 110C170 104 120 106 62 118"/><path class="dy-utstyr-core" style="stroke-width:7" d="M206 110C170 104 120 106 62 118"/>
  <g data-dy-hand><path class="dy-utstyr-rim" style="stroke-width:25;fill:none" d="M316 250C312 180 300 110 270 88"/><path class="dy-utstyr-limb" style="stroke-width:20;fill:none" d="M316 250C312 180 300 110 270 88"/><path class="dy-utstyr-rim" style="stroke-width:12;fill:none" d="M272 86C262 76 252 74 238 80"/><path class="dy-utstyr-limb" style="stroke-width:7;fill:none" d="M272 86C262 76 252 74 238 80"/></g>
  <g data-dy-bubbles></g>`);
const finSVG=()=>scene("fin","0 0 320 160","Svømmefot som bøyer seg i sparket og skyver vann bakover",`
  <path class="dy-utstyr-face" d="M320 44C290 46 262 58 240 62C228 66 230 92 244 94C268 92 296 92 320 96Z"/>
  <path class="dy-utstyr-gear" data-dy-blade d=""/><g data-dy-heel></g><g data-dy-wake></g>`);
const smbSVG=()=>scene("buoy","0 0 320 360","Overflatebøye som slippes fra dykkeren, stiger og reiser seg i overflata",`
  <path class="dy-utstyr-water" d="M0 112H320V360H0Z"/><path class="dy-utstyr-line" d="M0 112C40 106 60 118 100 112S160 106 200 112S280 118 320 112"/>
  <path class="dy-utstyr-rope" data-dy-line d=""/>
  <path class="dy-utstyr-rim" style="stroke-width:15;fill:none" d="M40 330C26 334 18 328 10 314"/><path class="dy-utstyr-limb" style="stroke-width:10;fill:none" d="M40 330C26 334 18 328 10 314"/><path class="dy-utstyr-gear" d="M12 316L0 288C10 284 20 290 22 300L16 316Z"/><circle class="dy-utstyr-face" cx="74" cy="304" r="17"/><path class="dy-utstyr-face" d="M26 330C50 312 96 316 116 332C104 350 50 352 26 330Z"/><path class="dy-utstyr-rim" style="stroke-width:14;fill:none" d="M100 330C128 336 140 330 154 318"/><path class="dy-utstyr-limb" style="stroke-width:9;fill:none" d="M100 330C128 336 140 330 154 318"/>
  <circle class="dy-utstyr-gear" cx="160" cy="316" r="15"/><circle class="dy-utstyr-line" cx="160" cy="316" r="5"/>
  <g data-dy-buoy><path class="dy-utstyr-bladder" data-dy-bag d=""/></g><g data-dy-bubbles></g>`);
const torchSVG=()=>scene("torch","0 0 360 220","Dykkelykt som lyser på en bergvegg",`
  <path class="dy-utstyr-face" d="M306 0C292 40 320 70 302 108C290 140 316 180 300 220H360V0Z"/>
  <path class="dy-utstyr-beam" data-dy-cone d=""/><ellipse class="dy-utstyr-beam" data-dy-spot cx="304" cy="110" rx="9" ry="20"/>
  <path ${G} d="M24 98H70L90 88H108V132H90L70 122H24C14 122 14 98 24 98Z"/><path ${L} d="M36 98V122M48 98V122"/>`);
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
const leadSVG=()=>scene("lead","0 0 320 260","Dykker med blybelte som løses ut",`
  <path class="dy-utstyr-line" d="M0 24C40 18 60 30 100 24S160 18 200 24S280 30 320 24"/><path class="dy-utstyr-water" d="M0 24H320V260H0Z"/>
  <g data-dy-diver><path class="dy-utstyr-face" d="M160 56C174 56 184 66 184 80S174 104 160 104S136 94 136 80S146 56 160 56ZM134 108C146 104 174 104 186 108C194 130 186 154 182 170L190 222H170L160 184L150 222H130L138 170C134 154 126 130 134 108Z"/>
  <path class="dy-utstyr-rim" style="stroke-width:17;fill:none" d="M136 116C116 132 112 154 114 176M184 116C204 132 208 154 206 176"/><path class="dy-utstyr-limb" style="stroke-width:12;fill:none" d="M136 116C116 132 112 154 114 176M184 116C204 132 208 154 206 176"/></g><g data-dy-belt><path class="dy-utstyr-rim" style="stroke-width:14;fill:none" d="M136 158C150 166 170 166 184 158"/><path class="dy-utstyr-core" style="stroke-width:9;fill:none" d="M136 158C150 166 170 166 184 158"/><rect ${G} x="132" y="150" width="17" height="24" rx="4"/><rect ${G} x="171" y="150" width="17" height="24" rx="4"/><rect ${K} x="154" y="156" width="12" height="13" rx="3"/></g>`);

export function gearHTML(section){
  return section("more","Annet utstyr","Prøv hver figur. Ferdighetene læres i vann med instruktør.",
    item("mask","Maske","Masken gir luft foran øynene så du ser klart. Vann i den tømmer du med luft fra nesa.",maskSVG(),
      `${row("Maske",button("mask","clear","Tøm masken")+button("mask","fill","Slipp inn vann"))}${steps("mask",MASK_STEPS)}`)+
    item("fins","Svømmeføtter","Bladet bøyer seg i sparket og skyver vann bakover, så du går framover. Sparkene finner du under Teknikk.",finSVG(),
      `${row("Type svømmefot",button("fin","open","Åpen hæl",true)+button("fin","full","Helfot",false))}${row("Spark",button("kick","1","Spark"))}<p data-dy-fin-text></p>`)+
    item("smb","Bøye og spole","Overflatebøyen (SMB) viser båten hvor du er og gir en referanse på vei opp i åpent vann.",smbSVG(),
      `${row("Bøye",button("launch","1","Skyt opp bøya"))}<p class="dy-utstyr-answer" data-dy-smb-text></p>${steps("smb",SMB_TEXT)}<p>Eksemplet starter på 15 m. Oppskyting øves med instruktør, så snora ikke henger seg i deg.</p>`)+
    item("torch","Lykt","Lykta viser farger og sprekker, og du kan gi signaler med den. Unngå å lyse makkeren i øynene. Ved nattdykk har du med reservelykt.",torchSVG(),
      `${row("Stråle",button("beam","narrow","Smal stråle",true)+button("beam","wide","Bred stråle",false))}${row("Signal",button("signal","1","Gi OK-signal"))}<p data-dy-torch-text aria-live="polite"></p>`)+
    item("instruments","Instrumenter","Manometeret viser gassen som er igjen. Computeren, eller en bunntidsmåler med tabell, viser dybde og tid. Kompasset holder retningen.",gaugeSVG(),
      `<label class="dy-control">Dybde <output data-dy-gauge-out></output><input type="range" min="0" max="30" value="10" data-dy-gauge></label><p data-dy-gauge-text></p>`)+
    `<div class="dy-utstyr-split"><div class="dy-utstyr-stage">${compassSVG()}</div><div><label class="dy-control">Du peker mot <output data-dy-heading-out></output><input type="range" min="0" max="355" step="5" value="40" data-dy-heading></label>${row("Kompass",button("course","1","Sett kurs"))}<p class="dy-utstyr-answer" data-dy-compass-text aria-live="polite"></p>${steps("compass",COMPASS_STEPS)}</div></div>`+
    item("lead","Bly","Blyet skal oppveie oppdriften fra deg og drakten. Det bæres på belte eller i lommer og må kunne løses ut raskt. Både du og makkeren skal vite hvordan.",leadSVG(),
      `${row("Blybelte",button("drop","1","Løs ut beltet")+button("drop","0","Sett på igjen"))}${steps("lead",LEAD_STEPS)}<p>Å kaste blyet er en nødløsning, for eksempel for å holde deg flytende i overflata.</p>`));
}

export function mountGear({one,listen,press,choose,loop,calm}){
  const root=one(".dy-utstyr-more-part"),find=name=>one(`[data-dy-${name}]`);
  const bubble=(x,y,r)=>`<circle class="dy-utstyr-bubble" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`;
  /** A movement that runs once from 0 to 1 when asked. With reduced motion it shows the end at once. */
  const sequence=(element,seconds,draw)=>{
    let p=0,running=false,player;
    player=loop(element,(time,delta)=>{if(running){p=Math.min(1,p+delta/seconds);if(p===1)running=false}draw(p,time,running)});
    return {play(){p=calm?1:0;running=!calm;player.redraw()},reset(){p=0;running=false;player.redraw()}};
  };

  // Mask: the water line drops from the top as air takes its place.

  const mask=sequence(one(".dy-utstyr-mask"),4,(p,time,running)=>{
    const out=Math.max(0,(p-.5)/.5);
    find("water").setAttribute("y",String(120+out*60));
    find("hand").style.opacity=p>.2?"1":"0";
    one(".dy-utstyr-mask [data-dy-bubbles]").innerHTML=running&&out>0?Array.from({length:6},(_,i)=>{const t=(time+i/6)%1;return bubble(236+Math.sin(i*2)*8+t*26,176-t*120,3+t*4)}).join(""):"";
    mark(root,"mask",p===0?0:p<.3?1:p<.5?2:3);
  });
  press("mask",value=>{value==="clear"?mask.play():mask.reset()});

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

  // Marker buoy.
  const smb=sequence(one(".dy-utstyr-buoy"),8,(p,time,running)=>{
    const state=smbState(p),lying=1-state.upright,size=Math.sqrt(state.size/2);
    const x=186+state.rise*30,y=296-state.rise*180,wide=8+20*size,tall=34+58*size;
    find("bag").setAttribute("d",`M${-wide*.6} 0C${-wide*1.3} ${-tall*.4} ${-wide} ${-tall} 0 ${-tall}S${wide*1.3} ${-tall*.4} ${wide*.6} 0C${wide*.2} 5 ${-wide*.2} 5 ${-wide*.6} 0Z`);
    find("bag").classList.toggle("is-orange",state.fill>.2);
    // Under way the buoy trails a little; on a tight line at the surface it stands.
    const lean=state.rise>.98?lying*55:state.rise*14;
    find("buoy").setAttribute("transform",`translate(${x} ${y+(state.rise>.98?state.upright*6:0)}) rotate(${lean})`);
    find("line").setAttribute("d",`M160 302C${150+lying*30} ${(302+y)/2+40*lying} ${x-24*lying} ${(302+y)/2} ${x} ${y+4}`);
    one(".dy-utstyr-buoy [data-dy-bubbles]").innerHTML=running&&state.spills&&state.rise<1?Array.from({length:4},(_,i)=>{const t=(time*1.3+i/4)%1;return bubble(x-12+i*6,y+14+t*30,3)}).join(""):running&&p<.2?bubble(x-6,y+18-(time*40%18),4):"";
    find("smb-text").textContent=p===0?"Trykk på knappen og følg bøya.":`Dybde ${num(state.depth)} m. Luften tar ${num(state.gas,1)} ganger så stor plass som på 15 m.`;
    mark(root,"smb",p===0?-1:state.step);
  });
  press("launch",()=>smb.play());

  // Torch.
  let beam="narrow",signalled=false;
  const torch=sequence(one(".dy-utstyr-torch"),2.4,(p,time,running)=>{
    const rx=beam==="narrow"?10:30,ry=beam==="narrow"?18:88,turnBy=running?p*Math.PI*4:0;
    const x=304+(running?Math.sin(turnBy)*6:0),y=110+(running?(1-Math.cos(turnBy))*34-(beam==="narrow"?34:0):0);
    find("cone").setAttribute("d",`M108 96L${x} ${y-ry}V${y+ry}L108 124Z`);
    Object.entries({cx:x,cy:y,rx,ry}).forEach(([key,value])=>find("spot").setAttribute(key,String(value)));
    find("spot").style.opacity=beam==="narrow"?"1":".6";find("cone").style.opacity=beam==="narrow"?"1":".6";
  });
  const torchText=()=>find("torch-text").textContent=signalled?"Rolig sirkel med lyset betyr OK. Makkeren svarer på samme måte.":beam==="narrow"?"En smal stråle når langt og egner seg til signaler.":"En bred stråle lyser opp det nære, men rekker kortere. For mye strølys kan forstyrre makkeren.";
  press("beam",value=>{beam=value;signalled=false;choose("beam",value);torchText();torch.reset()});
  press("signal",()=>{signalled=true;torchText();torch.play()});torchText();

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
  const lead=sequence(one(".dy-utstyr-lead"),3,p=>{
    const fall=Math.max(0,(p-.3)/.7);
    find("belt").setAttribute("transform",`translate(${Math.min(1,p/.3)*36} ${fall*fall*120})`);
    find("diver").setAttribute("transform",`translate(0 ${-fall*34})`);
    mark(root,"lead",p===0?-1:p<.15?0:p<.4?1:2);
  });
  press("drop",value=>value==="1"?lead.play():lead.reset());
}
