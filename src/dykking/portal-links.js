// Where one page of the diving section points into another. A link is #/dykking/<page>?del=<piece>.
import {esc} from "./dive-part.js";

export const linkTo=(part,del="")=>`#/dykking/${part}${del?`?del=${del}`:""}`;

/** The order to learn in: what comes after each page, and why. */
export const NEXT={
  utstyr:{part:"teknikk",name:"Teknikk",why:"Nå vet du hva delene gjør. Se hvordan kroppen og utstyret virker sammen i vannet."},
  teknikk:{part:"ovelser",name:"Øvelser",why:"Det du har prøvd på skjermen, må øves rolig i vannet."},
  ovelser:{part:"planlegg",name:"Planlegg dykket",why:"Ferdighetene trenger en plan som sier hvor lenge lufta rekker."},
  planlegg:{part:"eksamen",name:"Øv til eksamen",why:"Sjekk at utstyr, teknikk og planlegging sitter før teoriprøven."},
  eksamen:{part:"gass",name:"Nitrox og gassblanding",why:"Når du kan luft, kan du se hva som endrer seg med mer oksygen i flaska."},
  gass:{href:"#/diverse/diving",name:"Dykkekartet",why:"Finn stedet for neste dykk, og loggfør det etterpå."}
};
export function nextHTML(part){
  const next=NEXT[part];
  return next?`<nav class="dy-next" aria-label="Neste steg"><p>${esc(next.why)}</p><a href="${next.href||linkTo(next.part)}">Neste: ${esc(next.name)}</a></nav>`:"";
}
