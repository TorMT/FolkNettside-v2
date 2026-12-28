// The last test after a repair, and the repair log. The log is kept in this browser only, and is
// printed on its own.
import {esc} from "./dive-part.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";

export const STORE="folk.dykk.draktlogg";
export const SUIT=[["eier","Eier"],["drakt","Drakt (merke og modell)"],["serie","Serienummer"]];
export const ENTRY=[["dato","Dato","date"],["sted","Hvor på drakta"],["skade","Hva var feil"],["gjort","Hva ble gjort","area"],["lim","Lim og materialer"],["herdet","Herdetid"],["test","Testet (land, grunt, dypt)"],["resultat","Resultat"],["av","Utført av"]];
const TESTS=[
  "Vent hele herdetiden som står på limet.",
  "Se og kjenn på skjøten: ingen løse kanter, bobler eller klissete felt.",
  "Tett åpningene, sett lett luft på og stryk såpevann over reparasjonen. Ingen bobler skal vokse.",
  "Prøv drakta på grunt vann med en makker, og kjenn etter fukt etterpå.",
  "Skriv det inn i loggen under, også når det ikke holdt."
];

const input=([name,label,type])=>`<label class="${type==="area"?"is-wide":""}"><span>${esc(label)}</span>${type==="area"?`<textarea name="${name}" rows="3"></textarea>`:`<input type="${type||"text"}" name="${name}" autocomplete="off">`}</label>`;
/** The entries as they are read and printed. */
export const rows=entries=>entries.length?entries.map((entry,i)=>`<li><dl>${ENTRY.filter(([name])=>entry[name]).map(([name,label])=>`<div><dt>${esc(label)}</dt><dd>${esc(entry[name])}</dd></div>`).join("")}</dl>
    <button type="button" class="dy-button" data-remove="${i}">Slett denne</button></li>`).join(""):`<li class="is-empty">Ingen reparasjoner ført ennå.</li>`;

export const html=()=>`<header class="dy-oppsett-intro"><h2>Lekkasjetest og logg</h2><p>Test før du stoler på reparasjonen, og skriv opp hva som ble gjort. Loggen lagres i denne nettleseren, og ikke noe annet sted.</p></header>
  <ol class="dy-drakt-test">${TESTS.map(text=>`<li>${esc(text)}</li>`).join("")}</ol>
  <form class="dy-drakt-form" data-suit aria-label="Drakta"><div class="dy-drakt-fields">${SUIT.map(input).join("")}</div></form>
  <form class="dy-drakt-form" data-entry aria-labelledby="dy-drakt-new"><h3 id="dy-drakt-new">Ny reparasjon</h3><div class="dy-drakt-fields">${ENTRY.map(input).join("")}</div>
    <p class="dy-drakt-buttons"><button type="submit" class="dy-button is-main">Legg i loggen</button></p></form>
  <section class="dy-drakt-log" aria-labelledby="dy-drakt-logh"><h3 id="dy-drakt-logh">Loggen</h3><ol data-log>${rows([])}</ol>
    <p class="dy-drakt-buttons"><button type="button" class="dy-button" data-print>Skriv ut</button><button type="button" class="dy-button" data-empty>Slett hele loggen</button></p>
    <p data-saved role="status"></p></section>`;
export const endHTML=()=>`<section class="dy-oppsett-end"><h3>Finner du fortsatt vann</h3><p>Gå tilbake til fanen «Finn lekkasjen». Finner du ikke feilen, eller kommer den igjen på samme sted, lever drakta til verksted.</p></section>`;
export const viewHTML=()=>`<div class="dy-oppsett-stage"><img alt="" src="./assets/scenes/dykking-drakt-lekk.webp"></div>`;

export function mount(page){
  const root=page.querySelector("[data-log]").closest("section").parentElement;
  const suit=root.querySelector("[data-suit]"),entry=root.querySelector("[data-entry]"),log=root.querySelector("[data-log]"),status=root.querySelector("[data-saved]");
  // Private windows and full stores can refuse; the log then only lasts as long as the page.
  let data={suit:{},entries:[]};
  try{const kept=JSON.parse(localStorage.getItem(STORE));if(kept)data={suit:kept.suit||{},entries:Array.isArray(kept.entries)?kept.entries:[]}}catch{}
  const save=text=>{try{localStorage.setItem(STORE,JSON.stringify(data));status.textContent=text}catch{status.textContent="Kunne ikke lagre. Skriv ut før du lukker siden."}};
  const show=()=>{log.innerHTML=rows(data.entries)};
  const values=form=>Object.fromEntries([...form.elements].filter(item=>item.name&&item.value).map(item=>[item.name,item.value]));
  for(const [name,value] of Object.entries(data.suit))if(suit.elements[name])suit.elements[name].value=value;
  show();
  const input=event=>{if(suit.contains(event.target)){data.suit=values(suit);save("Lagret i nettleseren.")}};
  const submit=event=>{
    event.preventDefault();
    if(event.target!==entry)return;
    const next=values(entry);
    if(!Object.keys(next).length){status.textContent="Fyll ut minst ett felt først.";return}
    data.entries.push(next);entry.reset();show();save("Lagt i loggen.");
  };
  const click=event=>{
    const remove=event.target.closest("[data-remove]");
    if(remove){if(confirm("Slette denne reparasjonen fra loggen?")){data.entries.splice(Number(remove.dataset.remove),1);show();save("Slettet.")}}
    else if(event.target.closest("[data-print]"))print();
    else if(event.target.closest("[data-empty]")&&confirm("Slette hele loggen og opplysningene om drakta?")){data={suit:{},entries:[]};suit.reset();entry.reset();show();save("Loggen er tom.")}
  };
  root.addEventListener("input",input);root.addEventListener("submit",submit);root.addEventListener("click",click);
  return ()=>{root.removeEventListener("input",input);root.removeEventListener("submit",submit);root.removeEventListener("click",click)};
}
