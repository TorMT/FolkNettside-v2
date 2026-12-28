// Where one page of the diving section points into another. A link is #/dykking/<page>?del=<piece>.
import {esc} from "./dive-part.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {ALL_SESSIONS} from "./ovelser-data.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {sectionOf} from "./dykking-sections.js?v=71310071537ab16ed64798d79eac7598647afd19";

export const linkTo=(part,del="")=>`#/dykking/${part}${del?`?del=${del}`:""}`;

/** The order to learn in: what comes after each page, and why. */
export const NEXT={
  utstyr:{part:"oppsett",name:"Oppsett",why:"Nå vet du hva delene gjør. Se hvordan de settes sammen, og hvor de skal sitte."},
  oppsett:{part:"vedlikehold",name:"Vedlikehold",why:"Utstyret er satt sammen. Se hvordan det holdes i orden mellom dykkene."},
  vedlikehold:{part:"teknikk",name:"Teknikk",why:"Når utstyret er i orden, kan du se hvordan kroppen og utstyret virker sammen i vannet."},
  service:{part:"teknikk",name:"Teknikk",why:"Regulatoren er prøvd og loggført. Tilbake til vannet: se hvordan kropp og utstyr virker sammen."},
  reservedeler:{part:"vedlikehold",name:"Vedlikehold",why:"Delen er bestilt. Se hvordan du steller den, så den varer."},
  drakt:{part:"teknikk",name:"Teknikk",why:"Drakta er tett og prøvd. Tilbake til vannet: se hvordan kropp og utstyr virker sammen."},
  teknikk:{part:"ovelser",name:"Øvelser",why:"Det du har prøvd på skjermen, må øves rolig i vannet."},
  ovelser:{part:"planlegg",name:"Planlegg dykket",why:"Ferdighetene trenger en plan som sier hvor lenge lufta rekker."},
  planlegg:{part:"eksamen",name:"Øv til eksamen",why:"Sjekk at utstyr, teknikk og planlegging sitter før teoriprøven."},
  eksamen:{part:"forstehjelp",name:"Førstehjelp",why:"Alle som dykker bør kunne hjelpe når noe går galt."},
  forstehjelp:{part:"gass",name:"Nitrox og gassblanding",why:"Rent oksygen kjenner du nå. Se hva mer oksygen i dykkeflaska endrer."},
  gass:{part:"rebreather",name:"Rebreather",why:"Etter gassene kan du se et apparat som puster den samme gassen om igjen."},
  rebreather:{href:"#/diverse/diving",name:"Dykkekartet",why:"Finn stedet for neste dykk, og loggfør det etterpå."}
};
/** «Videre» at the bottom of a page: the next step with its reason, then the two after it. */
export function nextHTML(part){
  const next=NEXT[part];
  if(!next)return "";
  const items=[{href:next.href||linkTo(next.part),name:`Neste: ${next.name}`,text:next.why}];
  let at=next.part||"kart";
  while(items.length<3){
    const then=NEXT[at]||{part:"utstyr"},section=sectionOf(then.part||"kart");
    items.push({href:then.href||linkTo(then.part),name:then.name||section.short,text:section.line});
    at=then.part||"kart";
  }
  return `<nav class="next-pages dy-more" aria-label="Videre"><h2>Videre</h2><ul>${items.map(item=>`<li><a href="${item.href}"><strong>${esc(item.name)}</strong><span>${esc(item.text)}</span></a></li>`).join("")}</ul></nav>`;
}

export const linkHTML=(part,del,text,cls="dy-link")=>`<a class="${cls}" href="${linkTo(part,del)}">${esc(text)}</a>`;
/** A link to one training session, by its id. */
export const drillHTML=(id,cls)=>{const session=ALL_SESSIONS.find(item=>item.id===id);return session?linkHTML("ovelser",id,`Øv på det: ${session.title}`,cls):""};

/** The figures that belong to a training session: [page, piece, name]. */
export const FIGURES={
  pust:[["teknikk","buoy","Oppdrift"],["utstyr","suit","Ventilene på drakten"]],
  "opp-ned":[["utstyr","valve","Ventilen som ligger høyest"]],
  balanse:[["teknikk","trim","Balanse og trim"]],
  trim:[["teknikk","trim","Balanse og trim"]],
  flutter:[["teknikk","kick","Beinspark"]],
  frosk:[["teknikk","kick","Beinspark"]],
  grunnferdigheter:[["utstyr","reg","Pusteventilen"]],
  gass:[["utstyr","reg","Pusteventilen"]],
  "p2-buddysjekk":[["planlegg","before","Før dere går i vannet"]],
  "p2-problem":[["utstyr","valve","Ventilene på vesten"]],
  "p2-rigg":[["utstyr","lead","Vektene"]],
  "p2-gassdeling":[["utstyr","reg","Pusteventilen"]],
  "p2-smb":[["teknikk","buoy","Oppdrift"]],
  "p2-navigasjon":[["teknikk","kick","Beinspark"]],
  "p2-heving":[["utstyr","vest","Vesten"]],
  "p2-dyp":[["teknikk","deep","Dypdykk"],["planlegg","air","Lufta i flaska"]],
  "p3-plan":[["planlegg","before","Før dere går i vannet"]],
  "p3-overflate":[["planlegg","before","Alarmplan og dykkeleder"]],
  "p3-navigasjon":[["teknikk","current","Strøm"]],
  "p3-dyp-heving":[["utstyr","vest","Vesten"]],
  "p3-deko":[["teknikk","deep","Dypdykk"]],
  "p3-leddyk":[["planlegg","air","Lufta i flaska"]]
};

const AT={valve:["utstyr","Ventilen som ligger høyest"],vest:["utstyr","Vesten"],reg:["utstyr","Pusteventilen"],suit:["utstyr","Tørrdrakten"],twin:["utstyr","Flaske og kraner"],
  instruments:["utstyr","Instrumentene"],instrumenter:["utstyr","Lykt og instrumenter"],smb:["ovelser","Bøye og spole i 3D"],
  buoy:["teknikk","Oppdrift"],trim:["teknikk","Balanse og trim"],kick:["teknikk","Beinspark"],deep:["teknikk","Dypdykk"],current:["teknikk","Strøm"],night:["teknikk","Natt"],wreck:["teknikk","Vrak"],
  air:["planlegg","Lufta i flaska"],own:["planlegg","Ditt eget forbruk"],terms:["planlegg","Ord du må kunne"],before:["planlegg","Før dere går i vannet"],
  gases:["gass","Gassene"],depth:["gass","Hvor dypt"],blend:["gass","Deltrykksblanding"],fire:["gass","Branntrekanten"],mark:["gass","Analyse og merking"]};
// Which piece of which page explains a question. A question with no page that explains it is left out.
const numbered=(prefix,pieces)=>Object.entries(pieces).flatMap(([piece,numbers])=>numbers.map(number=>[`${prefix}-${String(number).padStart(2,"0")}`,piece]));
export const EXPLAINS=Object.fromEntries([
  ...numbered("p2-utstyr",{valve:[1],vest:[2],reg:[3,4,5],suit:[8,9,10],twin:[11,12],instruments:[13],smb:[14],instrumenter:[15]}),
  ...numbered("p2-teknikk",{buoy:[1,2,3,4],trim:[5,6,10],kick:[7,8,9],current:[11],night:[12],wreck:[13],instruments:[14],smb:[15]}),
  ...numbered("p2-luft",{air:[4,6,7,8,9,10],own:[5,15],deep:[11],gases:[12,14]}),
  ...numbered("p2-tabell",{terms:[1,2,6,7]}),
  ...numbered("p2-praktisk",{before:[6,7,8]}),
  ...numbered("p2-forstehjelp",{before:[2]}),
  ...numbered("gass-dykk",{gases:[1],depth:[2,3,4,5],mark:[6]}),
  ...numbered("gass-kompatibel",{fire:[1,2,3,4,6,8]}),
  ...numbered("gass-blanding",{blend:[1,4,5],fire:[3]}),
  ...numbered("gass-analyse",{mark:[1,2,3,4,5,6],gases:[8,9]})
]);
const SUMS={paadybde:"air",forbruk:"air",rest:"air",tid:"air",snu:"air",maksdybde:"depth",trykk:"depth",blanding:"blend"};
/** Where a question is explained, as a link, or "". */
export function explainHTML(id){
  const piece=EXPLAINS[id]||SUMS[/^calc-([a-z]+)-/.exec(id)?.[1]];
  return piece?linkHTML(AT[piece][0],piece,`Les mer: ${AT[piece][1]}`):"";
}
