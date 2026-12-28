// Where to get the parts the service and dry suit guides name. Seen in search results 28.12.2026, so a shop can
// have changed since. Prices are left out: they go out of date. A key is the `parts` of a step, or a service part.
import {esc} from "./dive-part.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

export const SEEN="28.12.2026";
const DS="Dykkesport",BD="Bare Dykk",FV="Frivannsliv",FU="Fue",NE="Nemo",SF="SF-1 (Tyskland)",VA="Varuste (Finland)";
const at=(shop,url)=>[shop,url];
const LIM="https://www.dykkesport.no/product/draktvedlikehold/",FV_DRAKT="https://frivannsliv.no/collections/draktdeler-og-lim/draktdeler+dykking",FUE_DRAKT="https://fue.no/kategori/drakter/drakter-vedlikehold/",BD_MANSJETT="https://baredykk.no/dykkebutikkens/vedlikehold/mansjetter/",DS_MANSJETT="https://www.dykkesport.no/product-category/apparatdykking/reservedeler-og-tilbehor/mansjett/",DS_VENTIL="https://www.dykkesport.no/product-category/apparatdykking/reservedeler-og-tilbehor/draktventil/",DS_HANSKE="https://www.dykkesport.no/product-category/apparatdykking/bekledning-dykking/torrhansker/";

export const PARTS={
  /* regulator */
  apeks1:{name:"Servicesett 1. trinn, Apeks AP0241",note:"Selges for membranstyrte 1. trinn, blant dem DST, DS4 og TEK3. Bekreft nummeret for din modell og årgang.",shops:[at(SF,"https://www.sf-1.eu/service-kits-Apeks"),at("Diving-store (EU)","https://diving-store.eu/en/zestawy-serwisowe/654-apeks-service-kit-1nd-stage-dst-replacement.html"),at("Momodive (Italia)","https://www.momodive.it/en/regulator-accessories/2599-apeks-1-stage-regulator-service-kit-ap0241.html")]},
  apeks2:{name:"Servicesett 2. trinn, Apeks AP0219",note:"Selges for TX, ATX og XTX. Bekreft nummeret for din modell.",shops:[at(SF,"https://www.sf-1.eu/RS135111_1"),at("Momodive (Italia)","https://www.momodive.it/en/regulator-accessories/2600-apeks-2-stage-regulator-service-kit-ap0219.html")]},
  verktoy1:{name:"Verktøy til 1. trinn",note:"Hakenøkkel, holder til skrustikke og mellomtrykksmanometer. Kontroller mål mot din regulator.",shops:[at(SF,"https://www.sf-1.eu/10040_1"),at(`${SF}, sett`,"https://www.sf-1.eu/REG-TOOLSET_1")]},
  xl4:{name:"Servicesett 2. trinn, Apeks RS135111",note:"Universalsettet for 2. trinn. Bekreft nummeret for din modell.",shops:[at(SF,"https://www.sf-1.eu/RS135111_1")]},
  verktoy2:{name:"Verktøy til 2. trinn",note:"Justeringsverktøy og frontverktøy. SF-1 har frontverktøyet for XTX fra 2013; eldre XTX trenger et annet.",shops:[at(SF,"https://www.sf-1.eu/10009_1"),at(`${SF}, front`,"https://www.sf-1.eu/RG911126_1")]},
  mk25:{name:"Servicesett Scubapro MK25 og MK20",nr:"10.750.045",shops:[at("Scuba Support (Nederland)","https://www.scubasupport.nl/us/scubapro-service-kit-scubapro-mk25-af-sa-t-1075004.html"),at("DiveDepo","https://www.divedepo.com/repair-kits-19"),at("DiveShop4U","https://www.diveshop4u.eu/eng/catalog/1/36/313/2640")]},
  mk17:{name:"Servicesett Scubapro MK17",nr:"10.117.045",shops:[at("Scuba Support (Nederland)","https://www.scubasupport.nl/us/scubapro-service-kit-scubapro-mk17-19-10117045.html"),at("Divestock","https://www.divestock.com/scubapro-repair-kit-for-mk17-19"),at("DiveDepo","https://www.divedepo.com/repair-kits/23-scubapro-repair-kit-mk1719-1st-stage")]},
  legend:{name:"Servicesett Aqualung Legend",nr:"900014 (USA), 129009 (Frankrike)",note:"Vi fant ingen europeisk nettbutikk med settet. Spør en Aqualung-forhandler.",shops:[at("Silent Explorers","https://www.silentexplorers.com/online-store/Aqua-Lung-US-Divers-Regulator-Service-Kits-&-Parts-c26212333")]},
  g260:{name:"Servicesett Scubapro G260",nr:"11.261.045",shops:[at("Scuba Support (via verkstedet)","https://www.scubasupport.nl/us/service-kit-scubapro-g250v-g260.html"),at("DiveDepo","https://www.divedepo.com/repair-kits-19")]},
  o2fett:{name:"Christo-Lube MCG-111",note:"Liten boks holder lenge.",shops:[at(FU,"https://fue.no/produkter/christo-lube-mcg-1111-2-oz-in-jar/"),at("Dykkerlappen","https://dykkerlappen.no/shop/christo-lube-mcg111-tube-57-g/"),at("Dykk.no","https://www.dykk.no/christolube-grease-2-oz-tube-62-gr"),at(FV,"https://frivannsliv.no/products/christo-lube-mcg111-tube-57-g")]},
  /* dry suit */
  draktlim:{name:"Draktlim (Aquasure og kontaktlim)",note:"Aquasure til hull og søm. Kontaktlim med herder (Aquabond, SC4000) til mansjetter og lapper. Følg limets egen anvisning.",shops:[at(DS,LIM),at(FU,FUE_DRAKT),at(FV,FV_DRAKT)]},
  draktlapp:{name:"Lapp til trilaminat",note:"Spør draktprodusenten først: lappen bør være samme stoff. Varuste selger lapp og teip til Ursuit.",shops:[at(VA,"https://varuste.net/en/p67460/seam-tape"),at("Ollyskins (Storbritannia)","https://www.ollyskins.com/products/ollyskins-1230-trilaminate-drysuit-wader-repair-kit")]},
  sometape:{name:"Sømteip",note:"Smelteteip krever varme. Teip til å lime finnes også.",shops:[at(VA,"https://varuste.net/en/p67460/seam-tape")]},
  neoprenlim:{name:"Neoprenlim",note:"Black Witch er en vanlig type.",shops:[at(FV,FV_DRAKT)]},
  lateksmansjett:{name:"Håndmansjett i lateks",note:"Velg konisk eller flaskehals, og riktig størrelse.",shops:[at(FV,FV_DRAKT),at(FU,FUE_DRAKT),at(DS,DS_MANSJETT),at(BD,BD_MANSJETT)]},
  "halsmansjett-lateks":{name:"Halsmansjett i lateks",shops:[at(DS,"https://www.dykkesport.no/product/lateks-hals-til-paliming/"),at(NE,"https://shop.nemo.no/product/lateks-halsmansjett/"),at(BD,BD_MANSJETT),at(FV,FV_DRAKT)]},
  "halsmansjett-neopren":{name:"Halsmansjett i neopren",shops:[at(FU,FUE_DRAKT),at(FV,FV_DRAKT)]},
  silikonmansjett:{name:"Silikonmansjett til ringsystem",note:"Må passe ringen din, for eksempel Si Tech QCS eller Quick Neck.",shops:[at(DS,DS_MANSJETT),at(FU,FUE_DRAKT),at(BD,BD_MANSJETT)]},
  "ringsystem-hals":{name:"Ringsystem til hals",shops:[at(DS,"https://www.dykkesport.no/product-category/apparatdykking/reservedeler-og-tilbehor/")]},
  "ringsystem-handledd":{name:"Ringsystem til håndledd",note:"Glove Lock QCP kan settes rett på en lateksmansjett.",shops:[at("Dykk.no","https://www.dykk.no/glove-lock-montasje-sett-for-torrhanske-si-tech"),at(DS,"https://www.dykkesport.no/merke/si-tech/")]},
  torrhansker:{name:"Tørrhansker",note:"Hanske og ring må være samme system.",shops:[at(DS,DS_HANSKE)]},
  innventil:{name:"Innventil",note:"Velg riktig slangekobling (INT'L eller CEJN).",shops:[at(DS,DS_VENTIL)]},
  utventil:{name:"Utventil",shops:[at(DS,DS_VENTIL)]},
  "glidelas-messing":{name:"Glidelås, metall",note:"Mål lengden på tannrekken og kontroller typen før du bestiller.",shops:[at(FV,FV_DRAKT)]},
  "glidelas-plast":{name:"Glidelås, plast",shops:[at(FV,FV_DRAKT)]},
  glidelasvoks:{name:"Glidelåsvoks",note:"Metall og plast trenger ulikt middel.",shops:[at(BD,"https://baredykk.no/dykkebutikkens/vedlikehold/"),at(NE,"https://shop.nemo.no/product/lateks-halsmansjett/")]},
  sokker:{name:"Lateksokker",shops:[at(FV,FV_DRAKT)]}
};
/* Keys of the steps that no shop was found for. */
export const NO_SHOP={
  legend2:"servicesett Aqualung Legend LX 2. trinn, 900012",
  cyklon:"servicesett Poseidon 3551 til Cyklon 2. trinn (spør en Poseidon-forhandler)",
  jetstream:"servicesett Poseidon 3424 til Jetstream 2. trinn (spør en Poseidon-forhandler)",
  draktrulle:"sømrulle (byggevare eller hobby)",mansjettform:"form til mansjett (rør, flaske eller kon)",lekkasjetester:"såpevann og plugger",tetningsteip:"tetningsteip","midlertidig-lapp":"midlertidig lapp","o-ringer":"O-ringer til ringsystemet (fra produsenten)",knebeskyttere:"knebeskyttere (fra draktprodusenten)",stovler:"støvler (fra draktprodusenten)",stovellim:"støvellim",underhansker:"underhansker",ventilverktoy:"nøkkel til ventilen (fra ventilprodusenten)"
};

/** The part section at the end of a guide. */
export function dealersHTML(keys,intro=""){
  const own=[...new Set(keys)],rows=own.filter(key=>PARTS[key]),none=own.filter(key=>NO_SHOP[key]);
  if(!rows.length)return "";
  return `<section class="dy-oppsett-end dy-deler"><h3>Hvor du får delene</h3><p>${esc(intro||"Spør først der drakta er kjøpt, eller hos produsenten.")}</p>
    <dl>${rows.map(key=>`<div><dt>${esc(PARTS[key].name)}${PARTS[key].nr?`, ${esc(PARTS[key].nr)}`:""}</dt><dd>${PARTS[key].shops.map(([shop,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(shop)}</a>`).join("")}${PARTS[key].note?`<p>${esc(PARTS[key].note)}</p>`:""}</dd></div>`).join("")}</dl>
    ${none.length?`<p>Ikke funnet i en bestemt butikk: ${esc(none.map(key=>NO_SHOP[key]).join(", "))}.</p>`:""}
    <p>Funnet i nettsøk ${SEEN}. Lager og utvalg kan være endret. Vi har ingen avtale med butikkene.</p></section>`;
}
export const SERVICE_INTRO="Spør dykkerbutikken din først: mange selger servicesett bare til verksteder eller folk med kurs. SF-1 skriver at settet er for autorisert service.";
export const SERVICE_PARTS={demonter1:["apeks1","verktoy1"],demonter2:["apeks2","verktoy2"],vask:["o2fett"],sammen:["apeks1","apeks2","o2fett","verktoy1"]};
