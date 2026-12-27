// Guide 7: how it works. Drawings for the insides of the regulator, the models for the valves.
import {linkTo} from "./portal-links.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {esc} from "./dive-part.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";

const AIR="#ffb35c",HIGH="#e07b2a",WATER="#7cc4f0",PALE="#d5e8f0";
const stroke=`fill="none" stroke="${PALE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
const word=(x,y,text,anchor="middle")=>`<text x="${x}" y="${y}" fill="#fff" font-size="15" font-weight="600" text-anchor="${anchor}">${text}</text>`;
const svg=(label,body)=>`<svg viewBox="0 0 360 300" role="img" aria-label="${label}">${body}</svg>`;

const FIRST=svg("Snitt av første trinn: høyt trykk fra flasken, en liten ventil og mellomtrykk til slangene",
  `<path d="M60 90q0-22 22-22h196q22 0 22 22v130q0 22-22 22H82q-22 0-22-22z" ${stroke}/>
  <path d="M70 160h90v70H82q-12 0-12-12z" fill="${HIGH}"/><path d="M170 80h108q12 0 12 12v126q0 12-12 12H170z" fill="${AIR}" opacity=".8"/>
  <path d="M165 68v70m0 30v74" ${stroke}/><path d="M150 153q15-12 30 0" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M70 80h85v66H70z" fill="${WATER}" opacity=".55"/><path d="M70 148q42 18 85 0" ${stroke}/>
  <path d="M22 195h48M300 150h40" stroke="${AIR}" stroke-width="12" stroke-linecap="round"/>
  ${word(112,110,"Vann")}${word(112,205,"Flasketrykk")}${word(232,160,"Mellomtrykk")}${word(20,268,"Fra flasken","start")}${word(340,268,"Til slangene","end")}`);
const SECOND=svg("Snitt av andre trinn: membran, arm, ventil, munnstykke og utåndingsventil",
  `<path d="M90 60q110-30 170 40t-10 140q-90 40-160-20z" fill="${AIR}" opacity=".3"/><path d="M90 60q110-30 170 40t-10 140q-90 40-160-20z" ${stroke}/>
  <path d="M94 66q42 75-4 150" stroke="${WATER}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M118 140l92 40" ${stroke}/><circle cx="214" cy="182" r="9" fill="#fff"/>
  <path d="M340 190H232" stroke="${AIR}" stroke-width="16" stroke-linecap="round"/><path d="M222 170v36" ${stroke}/>
  <path d="M256 100q50-14 82 6v34q-40-10-78 4" ${stroke}/>
  <path d="M150 248q18 16 38 4" ${stroke}/><g fill="${PALE}" opacity=".8"><circle cx="150" cy="272" r="7"/><circle cx="132" cy="286" r="5"/><circle cx="170" cy="284" r="4"/></g>
  ${word(40,42,"Membran","start")}${word(184,140,"Arm")}${word(312,224,"Ventil")}${word(338,58,"Munnstykke","end")}${word(218,284,"Utpust","start")}`);
const piston=svg("To første trinn side om side: ett med membran og ett med stempel",
  `<g transform="translate(14 0)"><path d="M10 70h140v160H10z" ${stroke}/><path d="M14 74h132v70H14z" fill="${WATER}" opacity=".5"/><path d="M14 146q66 32 132 0v80H14z" fill="${AIR}" opacity=".8"/><path d="M14 146q66 32 132 0" ${stroke}/><path d="M80 162v40" ${stroke}/>${word(80,262,"Membran")}</g>
  <g transform="translate(196 0)"><path d="M10 70h140v160H10z" ${stroke}/><path d="M14 74h132v60H14z" fill="${WATER}" opacity=".5"/><path d="M14 150h132v76H14z" fill="${AIR}" opacity=".8"/><path d="M14 134h132v16H14z" fill="${PALE}"/><path d="M72 150v54h16v-54" ${stroke}/>${word(80,262,"Stempel")}</g>`);
const needle=(x,angle,text)=>`<g transform="translate(${x} 150)"><path d="M-62 30a70 70 0 1 1 124 0" ${stroke}/><path d="M0 0L${Math.round(58*Math.sin(angle))} ${-Math.round(58*Math.cos(angle))}" stroke="${AIR}" stroke-width="6" stroke-linecap="round"/><circle r="8" fill="#fff"/>${word(0,70,text)}</g>`;
const balanced=svg("Mellomtrykket når flaskene tømmes: i et balansert trinn står nålen, i et ubalansert flytter den seg",
  `${needle(95,.25,"Balansert")}${needle(265,-.75,"Ubalansert")}${word(180,40,"Mellomtrykk når flasken er nesten tom")}${word(265,252,"Nålen har flyttet seg")}${word(95,252,"Nålen står der den sto")}`);
const tank=(x,fill,name,bar)=>`<path d="M${x} 90q0-24 30-24t30 24v140q0 8-8 8h-44q-8 0-8-8z" ${stroke}/><path d="M${x+4} ${232-fill}h52v${fill}h-52z" fill="${AIR}" opacity=".8"/>${word(x+30,262,name)}${word(x+30,284,bar)}`;
const two=svg("Koblede flasker har samme trykk, sidemountflasker har hvert sitt",
  `<path d="M54 66V44h70v22" ${stroke}/>${tank(24,110,"12 l","200 bar")}${tank(94,110,"12 l","200 bar")}${tank(206,126,"12 l","220 bar")}${tank(276,84,"12 l","150 bar")}
  ${word(89,24,"Manifold")}${word(271,24,"Sidemount")}`);
const choose=svg("Enkelflaske, dobbeltsett og sidemount sett bakfra",
  [[60,"Enkel",`<path d="M42 90q0-18 18-18t18 18v100q0 8-8 8H50q-8 0-8-8z"`],[180,"Dobbel",`<path d="M146 90q0-18 16-18t16 18v100q0 8-8 8h-16q-8 0-8-8zM182 90q0-18 16-18t16 18v100q0 8-8 8h-16q-8 0-8-8zM162 72V60h36v12"`],[300,"Sidemount",`<path d="M250 100q0-16 12-16t12 16v110q0 8-8 8h-8q-8 0-8-8zM326 100q0-16 12-16t12 16v110q0 8-8 8h-8q-8 0-8-8z"`]]
  .map(([x,name,path])=>`<circle cx="${x}" cy="44" r="18" ${stroke}/><path d="M${x-30} 210v-106q0-30 30-30t30 30v106" ${stroke} opacity=".45"/>${path} fill="${AIR}" opacity=".85"/>${word(x,262,name)}`).join(""));

const TABLE=`<table class="dy-oppsett-table"><thead><tr><th scope="col">Oppsett</th><th scope="col">Passer til</th><th scope="col">Ulempe</th></tr></thead><tbody>
  ${[["Enkeltflaske","De fleste sportsdykk","Én kran og ett førstetrinn"],["Dobbeltsett","Lengre og dypere dykk, med kurs","Tungt, og kranene må trenes på"],["Sidemount","Trange steder, bære én flaske om gangen, avlaste ryggen","Mer å stille inn, regulatorbytte og to trykk å følge"]]
    .map(row=>`<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td></tr>`).join("")}</tbody></table>`;

const SUPPLY=["Slange lang","Andretrinn","Slange vinge"];
export const STEPS=[
  {id:"trinn1",name:"Første trinn",gjor:"Førstetrinnet senker det høye flasketrykket til et mellomtrykk i slangene.",hvorfor:"Mellomtrykket følger trykket rundt deg, og holder seg jevnt selv om flasketrykket faller.",feil:"Å tro at luften går rett fra flasken til munnen.",art:FIRST,
    more:`<p><a class="dy-link" href="${linkTo("utstyr","reg")}">Se pusteventilen arbeide</a></p>`},
  {id:"trinn2",name:"Andre trinn",gjor:"Når du puster inn, trekkes membranen innover, dytter på en arm og åpner ventilen. Når du slutter, lukker den.",hvorfor:"Du får luft bare når du ber om den, med samme trykk som vannet rundt. Luftknappen trykker på den samme membranen.",feil:"Fri strøm er at luften renner uten at du puster, for eksempel når knappen står inne.",art:SECOND},
  {id:"membran",name:"Membran eller stempel",gjor:"Førstetrinn finnes med en myk membran eller med et stempel som glir. Begge gjør samme jobb.",hvorfor:"Et membrantrinn holder vannet unna mekanikken, og mange velger det derfor i kaldt vann.",feil:"Å tro at én type alltid er best.",art:piston},
  {id:"balansert",name:"Balansert trinn",gjor:"Et balansert førstetrinn holder mellomtrykket likt selv om flasken tømmes.",hvorfor:"Pusten blir jevnere gjennom hele dykket og i ulike dyp.",feil:"Å tro at balansert handler om balansen din i vannet.",art:balanced},
  {id:"to-trinn",name:"Hvorfor to førstetrinn",gjor:"Slutter det ene trinnet å virke eller må stenges, puster du fortsatt fra det andre.",hvorfor:"En ekstra regulator på samme førstetrinn (octopus) er ikke en uavhengig reserve: stenges kranen, mister du begge.",
    model:"dykking-dobbel",have:"all",ghost:SUPPLY,flow:[{part:"Slange kort",at:[0,.7]},{part:"Slange HP",at:[0,.7]}],tag:[{part:"Andretrinn",text:"Mistet gassen"},{part:"Reserve",text:"Virker"}],cam:{az:-15,el:16,pad:1.05}},
  {id:"isolasjon",name:"Isolasjonskranen",gjor:"Kranen i midten deler settet i to halvdeler. Åpen tømmes begge flaskene sammen. Lekker det på den ene siden, kan den stenges så den andre flasken beholder gassen.",hvorfor:"Hva du gjør ved en bestemt lekkasje, lærer du på kurs.",feil:"Å dykke med den stengt. Manometeret viser da bare venstre flaske.",
    model:"dykking-dobbel",have:"all",glow:["Isolasjonskran","Manifold"],arrow:{around:"Isolasjonskran",at:[0,.168,-.108],axis:[0,1,0],radius:.05,dir:1},fx:{type:"bobler",pos:[-.115,.11,-.1],length:.18},tag:[{part:"x",pos:[-.115,.11,-.1],text:"Lekkasje"},{part:"Isolasjonskran",text:"Stenges"}],cam:{az:180,el:26,fit:["Manifold","Kran H","Kran V","Flaske H","Flaske V"],pad:1.05}},
  {id:"trykk",name:"Trykk i to flasker",gjor:"Med åpen manifold har flaskene samme trykk. På sidemount tømmes de hver for seg.",hvorfor:"To flasker på 12 liter ved 200 bar rommer til sammen 2 × 12 × 200 = 4800 liter gass ved overflatetrykk, regnet som ideell gass.",feil:"Å legge sammen bar. Det er fortsatt 200 bar, men dobbelt volum.",art:two},
  {id:"velge",name:"Velge oppsett",gjor:"Tenk gjennom hva slags dykking du gjør, hvor mye gass du trenger, hvordan du bærer utstyret og hvilke kurs du har.",hvorfor:"Mer utstyr gir mer å holde orden på, og er ikke tryggere uten trening.",feil:"Å kjøpe dobbeltsett før du har god kontroll på dybde og trim med én flaske.",art:choose,more:TABLE}
];
