// The service record: what was measured before and after, what was replaced, when and by whom. Kept in
// this browser only, and printed on its own.
import {esc} from "./dive-part.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {ART} from "./service-art.js?v=71310071537ab16ed64798d79eac7598647afd19";

const STORE="folk.dykk.serviceskjema";
export const FIELDS=[["eier","Eier"],["modell","Modell"],["serie","Serienummer"],["dato","Dato","date"],["tekniker","Tekniker (hvem)"],["kontrollor","Kontrollør"],["sett","Settnummer"],["flaske","Flasketrykk"]];
export const MEASURED=[["mt","Mellomtrykk"],["kryp","Kryp"],["motstand","Åpningsmotstand"]];
const AFTER=[["byttet","Deler byttet","area"],["moment","Moment brukt og manualutgave","area"],["boble","Bobletest"],["puste","Pusteprøve"],
  ["o2","Oksygenrens (ja eller nei)"],["o2middel","Middel"],["o2metode","Metode"],["o2kontroll","Kontroller"],["neste","Neste service","date"]];

const input=([name,label,type])=>`<label class="${type==="area"?"is-wide":""}"><span>${esc(label)}</span>${type==="area"?`<textarea name="${name}" rows="3"></textarea>`:`<input type="${type||"text"}" name="${name}" autocomplete="off">`}</label>`;
let end=()=>"";
export const setEnd=fn=>{end=fn};
export const html=()=>`<header class="dy-oppsett-intro"><h2>Serviceskjema</h2><p>Fyll ut alle feltene. Skjemaet lagres i denne nettleseren, og ikke noe annet sted. Skriv det ut og gi det til eieren.</p></header>
  <form class="dy-service-form" data-record>
    <div class="dy-service-fields">${FIELDS.map(input).join("")}</div>
    <table class="dy-service-measured"><caption>Målt før og etter</caption><thead><tr><th scope="col">Måling</th><th scope="col">Før</th><th scope="col">Etter</th></tr></thead>
      <tbody>${MEASURED.map(([name,label])=>`<tr><th scope="row">${label}</th>${[["for","før"],["etter","etter"]].map(([key,word])=>`<td><input name="${name}-${key}" aria-label="${label} ${word}" autocomplete="off"></td>`).join("")}</tr>`).join("")}</tbody></table>
    <div class="dy-service-fields">${AFTER.map(input).join("")}</div>
    <p class="dy-service-buttons"><button type="button" class="dy-button is-main" data-print>Skriv ut</button><button type="button" class="dy-button" data-empty>Tøm skjemaet</button></p>
    <p data-saved role="status"></p>
  </form>`;
export const endHTML=()=>end();
export const viewHTML=()=>`<div class="dy-oppsett-stage"><div class="dy-oppsett-art">${ART.still}</div></div>`;

export function mount(page){
  const form=page.querySelector("[data-record]"),status=form.querySelector("[data-saved]");
  // Private windows and full stores can refuse; the form then only lasts as long as the page.
  const read=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}};
  for(const [name,value] of Object.entries(read()))if(form.elements[name])form.elements[name].value=value;
  const save=()=>{
    const data=Object.fromEntries([...form.elements].filter(item=>item.name&&item.value).map(item=>[item.name,item.value]));
    try{localStorage.setItem(STORE,JSON.stringify(data));status.textContent="Lagret i nettleseren."}catch{status.textContent="Kunne ikke lagre. Skriv ut før du lukker siden."}
  };
  const click=event=>{
    if(event.target.closest("[data-print]"))print();
    else if(event.target.closest("[data-empty]")&&confirm("Tømme hele skjemaet?")){form.reset();save()}
  };
  const submit=event=>event.preventDefault();
  form.addEventListener("input",save);form.addEventListener("click",click);form.addEventListener("submit",submit);
  return ()=>{form.removeEventListener("input",save);form.removeEventListener("click",click);form.removeEventListener("submit",submit)};
}
