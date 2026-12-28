// Guide 7: how it works. Drawings for the insides of the regulator, the models for the valves.
import {linkTo} from "./portal-links.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {esc} from "./dive-part.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {ART} from "./oppsett-virker-art.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

const TABLE=`<table class="dy-oppsett-table"><thead><tr><th scope="col">Oppsett</th><th scope="col">Passer til</th><th scope="col">Ulempe</th></tr></thead><tbody>
  ${[["Enkeltflaske","De fleste sportsdykk","Én kran og ett førstetrinn"],["Dobbeltsett","Lengre og dypere dykk, med kurs","Tungt, og kranene må trenes på"],["Sidemount","Trange steder, bære én flaske om gangen, avlaste ryggen","Mer å stille inn, regulatorbytte og to trykk å følge"]]
    .map(row=>`<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td><td>${esc(row[2])}</td></tr>`).join("")}</tbody></table>`;

const SUPPLY=["Slange lang","Andretrinn","Slange vinge"];
export const STEPS=[
  {id:"trinn1",name:"Første trinn",gjor:"Førstetrinnet senker det høye flasketrykket til et mellomtrykk i slangene.",hvorfor:"Mellomtrykket følger trykket rundt deg, og holder seg jevnt selv om flasketrykket faller.",feil:"Å tro at luften går rett fra flasken til munnen.",art:ART.first,
    more:`<p><a class="dy-link" href="${linkTo("utstyr","reg")}">Se pusteventilen arbeide</a></p>`},
  {id:"trinn2",name:"Andre trinn",gjor:"Når du puster inn, trekkes membranen innover, dytter på en arm og åpner ventilen. Når du slutter, lukker den.",hvorfor:"Du får luft bare når du ber om den, med samme trykk som vannet rundt. Luftknappen trykker på den samme membranen.",feil:"Fri strøm er at luften renner uten at du puster, for eksempel når knappen står inne.",art:ART.second},
  {id:"membran",name:"Membran eller stempel",gjor:"Førstetrinn finnes med en myk membran eller med et stempel som glir. Begge gjør samme jobb.",hvorfor:"Et membrantrinn holder vannet unna mekanikken, og mange velger det derfor i kaldt vann.",feil:"Å tro at én type alltid er best.",art:ART.kinds},
  {id:"balansert",name:"Balansert trinn",gjor:"Et balansert førstetrinn holder mellomtrykket likt selv om flasken tømmes.",hvorfor:"Pusten blir jevnere gjennom hele dykket og i ulike dyp.",feil:"Å tro at balansert handler om balansen din i vannet.",art:ART.balanced},
  {id:"to-trinn",name:"Hvorfor to førstetrinn",gjor:"Slutter det ene trinnet å virke eller må stenges, puster du fortsatt fra det andre.",hvorfor:"En ekstra regulator på samme førstetrinn (octopus) er ikke en uavhengig reserve: stenges kranen, mister du begge.",
    model:"dykking-dobbel",have:"all",ghost:SUPPLY,flow:[{part:"Slange kort",at:[0,.7]},{part:"Slange HP",at:[0,.7]}],tag:[{part:"Andretrinn",text:"Mistet gassen"},{part:"Reserve",text:"Virker"}],cam:{az:-15,el:16,pad:1.05}},
  {id:"isolasjon",name:"Isolasjonskranen",gjor:"Kranen i midten deler settet i to halvdeler. Åpen tømmes begge flaskene sammen. Lekker det på den ene siden, kan den stenges så den andre flasken beholder gassen.",hvorfor:"Hva du gjør ved en bestemt lekkasje, lærer du på kurs.",feil:"Å dykke med den stengt. Manometeret viser da bare venstre flaske.",
    model:"dykking-dobbel",have:"all",glow:["Isolasjonskran","Manifold"],arrow:{around:"Isolasjonskran",at:[0,.168,-.108],axis:[0,1,0],radius:.05,dir:1},fx:{type:"bobler",pos:[-.115,.11,-.1],length:.18},tag:[{part:"x",pos:[-.115,.11,-.1],text:"Lekkasje"},{part:"Isolasjonskran",text:"Stenges"}],cam:{az:180,el:26,fit:["Manifold","Kran H","Kran V","Flaske H","Flaske V"],pad:1.05}},
  {id:"trykk",name:"Trykk i to flasker",gjor:"Med åpen manifold har flaskene samme trykk. På sidemount tømmes de hver for seg.",hvorfor:"To flasker på 12 liter ved 200 bar rommer til sammen 2 × 12 × 200 = 4800 liter gass ved overflatetrykk, regnet som ideell gass.",feil:"Å legge sammen bar. Det er fortsatt 200 bar, men dobbelt volum.",art:ART.two},
  {id:"velge",name:"Velge oppsett",gjor:"Tenk gjennom hva slags dykking du gjør, hvor mye gass du trenger, hvordan du bærer utstyret og hvilke kurs du har.",hvorfor:"Mer utstyr gir mer å holde orden på, og er ikke tryggere uten trening.",feil:"Å kjøpe dobbeltsett før du har god kontroll på dybde og trim med én flaske.",art:ART.choose,more:TABLE}
];
