// The parts page (reservedeler.js): one entry per part, with what to check before ordering. Shops for the
// parts the guides name are in deler.js; the rest are here. Seen in search results 28.12.2026, without prices.
import {PARTS} from "./deler.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {SCENES} from "./service-scener.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {GUIDES as DRAKT} from "./drakt.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";

const at=(shop,url)=>[shop,url];
const DOBBEL="dykking-dobbel",SMALL="dykking-vedlikehold-smaating",FINS="dykking-maske-finner",TANK="dykking-vedlikehold-flaske";
const FUE_BCD="https://fue.no/kategori/bcd-systemer/bcd-systemer-reservedeler/",FUE_KRAN="https://fue.no/kategori/flasker_og_kraner/flasker_og_kraner-kraner/flasker_og_kraner-kraner-tilbehor_og_reservedeler/",
  BD_SLANGE="https://baredykk.no/dykkebutikkens/regulatorer/slanger/",NEMO_SLANGE="https://nemo.no/product-category/dykkerutstyr/pusteventiler/slanger/",DU_LP="https://www.dykkerutstyr.no/collections/lavtrykk",BD_HARD="https://baredykk.no/dykkebutikkens/dykkerutstyr/diverse/klips-spenner/",
  DS_RES="https://www.dykkesport.no/product-category/apparatdykking/reservedeler-og-tilbehor/",SCUBASUPPORT="https://www.scubasupport.nl/us/regulators-and-accessories/service-kits/scubapro/";

/** The whole double set stands dim, the part lights up. */
const rig=(glow,cam)=>({model:DOBBEL,studio:false,have:"all",glow,cam});
const step=(id,scene={})=>{const found=DRAKT.flatMap(guide=>guide.steps.map(item=>({model:guide.model,...item}))).find(item=>item.id===id);const {name,short,section,gjor,hvorfor,sjekk,feil,note,kilde,parts,verktoy,...rest}=found;return {...rest,...scene}};
const shop=key=>({name:PARTS[key].name,shops:PARTS[key].shops,note:PARTS[key].note});
/* What every kit has: rings and a filter, laid out. Used for a model that has no 3D of its own. */
const RINGS={model:"dykking-service-forstetrinn",have:["Filter","O-ring plugger","O-ring DIN","O-ring bolt","O-ring ventil"],glow:["Filter","O-ring DIN","O-ring bolt","O-ring ventil","O-ring plugger"],studio:true,off:{"O-ring DIN":[-.03,.05,.02],"Filter":[-.02,.06,.03]},cam:{az:24,el:20,pad:1.2},tag:[{part:"Filter",text:"Filter og O-ringer"}]};
const guide=(href,text)=>({href,text});

export const TABS=[
  {id:"regulator",name:"Regulator",title:"Servicesett til regulator",intro:"Et servicesett har delene som byttes hver gang: O-ringer, seter, membran og filter. Nummeret følger modellen, ikke merket.",model:"dykking-service-forstetrinn",
    warning:"Pusteventilen holder deg i live. Delene er for den med opplæring, og eget arbeid gjør at garantien faller bort.",
    items:[
      {id:"apeks1",...shop("apeks1"),nr:"AP0241",passer:"Se etter modellnavnet på huset og nummeret i sprengskissen.",link:guide("#/dykking/service?del=demonter1","Slik tas 1. trinn fra hverandre"),scene:{model:SCENES.Deler.model,...SCENES.Deler}},
      {id:"mk25",scene:RINGS,name:"Servicesett Scubapro MK25 og MK20",nr:"10.750.045",passer:"Selges for MK20 og MK25. EVO og nitroxutgaven kan ha eget sett.",shops:[at("Scuba Support (Nederland)","https://www.scubasupport.nl/us/scubapro-service-kit-scubapro-mk25-af-sa-t-1075004.html"),at("DiveDepo","https://www.divedepo.com/repair-kits-19"),at("DiveShop4U","https://www.diveshop4u.eu/eng/catalog/1/36/313/2640")]},
      {id:"mk17",scene:RINGS,name:"Servicesett Scubapro MK17",nr:"10.117.045",passer:"Selges for MK17 og MK19. Nitroxutgaven av MK17 EVO har et annet nummer.",shops:[at("Scuba Support (Nederland)","https://www.scubasupport.nl/us/scubapro-service-kit-scubapro-mk17-19-10117045.html"),at("Divestock","https://www.divestock.com/scubapro-repair-kit-for-mk17-19"),at("DiveDepo","https://www.divedepo.com/repair-kits/23-scubapro-repair-kit-mk1719-1st-stage")]},
      {id:"legend",scene:RINGS,name:"Servicesett Aqualung Legend",nr:"900014 (USA), 129009 (Frankrike)",passer:"Legend og LX med DIN eller bøyle. Utgaver med ACD har andre deler.",note:"Vi fant ingen europeisk nettbutikk med settet. Spør en Aqualung-forhandler.",shops:[at("Silent Explorers","https://www.silentexplorers.com/online-store/Aqua-Lung-US-Divers-Regulator-Service-Kits-&-Parts-c26212333")]},
      {id:"apeks2",...shop("apeks2"),nr:"AP0219",passer:"Serie og årgang: XTX fra 2013 trenger et annet frontverktøy enn de eldre.",link:guide("#/dykking/service?del=demonter2","Slik tas 2. trinn fra hverandre"),scene:{model:"dykking-service-andretrinn",have:["Hus","Membran","Ventilrør","Krone","Lavtrykkssete","Ventil","Fjær","Motvektssylinder","Justerratt","Arm","Eksosventil","Eksosdeksel","Munnstykke","Strips","O-ring slange","O-ring ventilrør","O-ring ratt"],glow:["Membran","Lavtrykkssete","Eksosventil","O-ring slange","O-ring ventilrør","O-ring ratt"],studio:true,off:{"Membran":[-.075,.03,.03],"Eksosventil":[0,-.05,.01],"O-ring slange":[-.05,0,0],"Lavtrykkssete":[.03,.06,.02],"O-ring ratt":[.03,0,0],"O-ring ventilrør":[.02,.05,0]},cam:{az:28,el:14,pad:1.15}}},
      {id:"g260",scene:RINGS,name:"Servicesett Scubapro G260",nr:"11.261.045",passer:"Selges for G250V og G260.",shops:[at("Scuba Support (via verkstedet)","https://www.scubasupport.nl/us/service-kit-scubapro-g250v-g260.html"),at("DiveDepo","https://www.divedepo.com/repair-kits-19")]},
      {id:"dinring",name:"O-ring til DIN-koblingen",nr:"2-111",passer:"Den ytterste ringen på regulatoren. Ha alltid to i lommen.",shops:[at("Fue","https://fue.no/produkter/scubapro-2-111-o-ring-din/")],link:guide("#/dykking/vedlikehold","Sjekk O-ringen før dykket"),scene:{model:"dykking-service-forstetrinn",have:["Hus","Krone","Endekappe","Membranklemme","Plugger","DIN-kobling","DIN-ratt"],glow:["O-ring DIN"],studio:true,off:{"O-ring DIN":[0,-.022,0]},cam:{az:26,el:-16,pad:1.15}}},
      {id:"munnstykke",name:"Munnstykke og strips",passer:"De fleste passer de fleste, men sjekk formen på røret.",shops:[at("Dykkesport",DS_RES),at("Nemo","https://nemo.no/product-category/dykkerutstyr/pusteventiler/tilbehor-pusteventiler/")],scene:{model:"dykking-service-andretrinn",have:["Hus","Frontdeksel","Dusjknapp","Varmeveksler","Justerratt","Eksosdeksel","Munnstykke","Strips"],glow:["Munnstykke","Strips"],studio:true,cam:{az:150,el:10,pad:1.1}}},
      {id:"o2fett",...shop("o2fett"),passer:"Tåler oksygen. Bare en tynn film på O-ringer, aldri på silikon.",link:guide("#/dykking/service?del=vask","Vask og smøring"),scene:{model:"dykking-service-verktoy",have:["Fettube"],glow:["Fettube"],studio:true,cam:{az:30,el:20,pad:1.4}}},
      {id:"verktoy1",...shop("verktoy1"),passer:"Mål hullene i endekappen før du kjøper. Du kan også skrive ut enkle verktøy.",link:guide("#/dykking/service?del=utskrift","Skriv ut verktøy"),scene:{model:SCENES.A4.model,...SCENES.A4}},
      {id:"verktoy2",...shop("verktoy2")}
    ]},
  {id:"slanger",name:"Slanger",title:"Slanger og koblinger",intro:"Bytt slangen når den har sprekker, buler, rust ved koblingen eller blir stiv. Mål den gamle før du bestiller.",model:DOBBEL,
    items:[
      {id:"lang",name:"Lang slange til hovedventilen",nr:"3/8\" UNF mot 1. trinn på de fleste",passer:"210 cm når den føres under noe på beltet, 150 cm når den ikke gjør det.",shops:[at("Bare Dykk",BD_SLANGE),at("Nemo",NEMO_SLANGE),at("Dykkerutstyr.no",DU_LP)],link:guide("#/dykking/oppsett?del=slanger","Slik legges slangene"),scene:rig(["Slange lang"],{to:[0,.02,.05],az:0,el:4,d:2.5})},
      {id:"kort",name:"Kort slange til reserven",passer:"Rundt 56 cm er vanlig på halsreserve. Mål på deg selv med hodet snudd.",shops:[at("Bare Dykk",BD_SLANGE),at("Nemo",NEMO_SLANGE),at("Dykkerutstyr.no",DU_LP)],scene:rig(["Slange kort","Reserve"],{to:[0,.12,.05],az:12,el:6,d:1.7})},
      {id:"hp",name:"HP-slange til manometer",nr:"7/16\" UNF på de fleste",passer:"Høytrykk: bare slanger merket HP. Bytt også den lille spindelen med to O-ringer når det lekker ved manometeret.",shops:[at("Bare Dykk",BD_SLANGE),at("Nemo",NEMO_SLANGE)],scene:rig(["Slange HP","Manometer"],{to:[.12,-.1,.05],az:35,el:4,d:2})},
      {id:"vingeslange",name:"Inflatorslange til vinge eller vest",passer:"Lengde og type nippel. Prøv koblingen med hansker på.",shops:[at("Bare Dykk",BD_SLANGE),at("Dykkesport","https://www.dykkesport.no/product/lavtrykksslang-til-bcd-og-drakt/"),at("Dykkerlappen","https://dykkerlappen.no/shop/inflatorslange-multiving-intl-nippel-80og-90cm/")],scene:rig(["Slange vinge","Inflator"],{to:[.08,.05,.08],az:25,el:6,d:1.7})},
      {id:"draktslange",name:"Slange til tørrdrakta",nr:"INT'L eller CEJN",passer:"Koblingen må være lik nippelen på innventilen.",shops:[at("Dykkesport","https://www.dykkesport.no/product/lavtrykksslang-til-bcd-og-drakt/"),at("Dykkerlappen","https://dykkerlappen.no/shop/inflatorslange-multiving-intl-nippel-80og-90cm/"),at("Nemo",NEMO_SLANGE)],link:guide("#/dykking/drakt?del=ventil","Ventilene på drakta"),scene:rig(["Slange drakt","Draktkobling"],{to:[.05,.05,.08],az:20,el:4,d:1.8})}
    ]},
  {id:"vinge",name:"Vinge og sele",title:"Vinge, vest og sele",intro:"Smådelene som slites på en vinge: inflator, slange, ventil, webbing og karabiner.",model:DOBBEL,
    items:[
      {id:"inflator",name:"Inflator",passer:"Diameter på slangen og type nippel. Merkets egen passer alltid.",shops:[at("Fue",FUE_BCD),at("Bare Dykk","https://baredykk.no/produkt/agir-inflator/")],link:guide("#/dykking/vedlikehold?del=vinge","Stell av vinge og inflator"),scene:rig(["Inflator"],{to:"Inflator",az:25,el:8,d:.9})},
      {id:"korrugert",name:"Korrugert slange til inflatoren",passer:"Lengde og feste mot vingen. Bytt strips samtidig.",shops:[at("Fue",FUE_BCD)],scene:rig(["Vingeslange"],{to:"Vingeslange",az:25,el:8,d:1.2})},
      {id:"opv",name:"Overtrykksventil og pakninger",passer:"Ventilen må være laget for vingen din: gjenger og åpningstrykk varierer.",shops:[at("Fue",FUE_BCD)],scene:{model:"dykking-vedlikehold-vinge",have:["Vinge","Midtfelt","Vingeslange","Inflator","Ventil skulder","Ventil nede"],glow:["Ventil nede","Ventil skulder"],studio:true,cam:{az:24,el:10,pad:1.1}}},
      {id:"webbing",name:"Webbing, spenne og D-ringer",nr:"50 mm til sele, 40 mm til mange skrittstropper",passer:"Mål bredden, og kjøp rikelig lengde. Brenn enden så den ikke rakner.",shops:[at("Bare Dykk",BD_HARD),at("Fue",FUE_BCD)],link:guide("#/dykking/oppsett","Sett opp bakplate og sele"),scene:rig(["Harness","D-ring H","D-ring V","D-ring hofte","Skrittstropp","Spenne"],{to:[0,-.15,.05],az:20,el:6,d:2.2})},
      {id:"karabin",name:"Karabiner",passer:"Rustfritt, og stor nok til å brukes med hansker.",shops:[at("Bare Dykk",BD_HARD),at("Fue","https://fue.no/kategori/bcd-systemer/page/3/"),at("Lister dykkerskole","https://www.listerds.no/prodotto/double-end-bolt-snap-bolt-snapp-d-ringosv/")],scene:rig(["Karabin manometer","Karabin lang"],{to:"Karabin lang",az:-18,el:6,d:1.1})}
    ]},
  {id:"flaske",name:"Flaske og kran",title:"Flaske, kran og manifold",intro:"O-ringer og ratt kan mange bytte selv på tom flaske. Alt som gjelder selve kranen, hører til hos den som kontrollerer flasker.",model:TANK,
    warning:"Skru aldri på en kran med trykk i flaska. Tøm den først, helt.",
    items:[
      {id:"halsring",name:"O-ring mellom kran og flaske",nr:"M25x2 på de fleste nyere, M18x1,5 på små",passer:"Les gjengene på flaska. Bland aldri gjenger som nesten passer.",shops:[at("Havsport","https://dykkershop.no/product-category/flasker-kraner/tilbehor-1-flasker-kraner/"),at("Aquashoppen (Danmark)","https://aquashoppen.dk/katalog/dykning/dykkerflasker-ventiler/reservedele")],scene:{model:TANK,have:["Flaske","Kran","Kranratt"],glow:["Kran"],studio:true,cam:{to:"Kran",az:30,el:12,d:.9}}},
      {id:"ratt",name:"Kranratt og mutter",passer:"Form på spindelen. Gummiratt knuser ikke om det slår mot noe.",shops:[at("Fue",FUE_KRAN),at("Havsport","https://dykkershop.no/product-category/flasker-kraner/tilbehor-1-flasker-kraner/")],scene:{model:TANK,have:["Flaske","Kran","Kranratt"],glow:["Kranratt"],studio:true,cam:{to:"Kranratt",az:50,el:10,d:.8}}},
      {id:"insats",name:"Innsats fra DIN til bøyle",passer:"Bare for 200/232 bar. Skrus inn med unbrako på trykkløs kran.",shops:[at("Dykk.no","https://www.dykk.no/adapter-overgang-din-200-5-8-yoke-sukkerbit-"),at("Fue",FUE_KRAN)],scene:{model:TANK,have:["Flaske","Kran","Kranratt"],glow:["Kran"],studio:true,cam:{to:"Kran",az:-10,el:6,d:.6}}},
      {id:"kransett",name:"Servicesett til kran og manifold",nr:"AP0149 på Apeks manifold",passer:"Merket på kranen. Dette er en jobb for verksted eller den som har kurs.",shops:[at("Scuba Support (Nederland)","https://www.scubasupport.nl/nl/cilinders-accessoires/fleskraan-onderdelen/")],link:guide("#/dykking/utstyr?del=twin","Slik virker kranene"),scene:rig(["Manifold","Kran H","Kran V","Isolasjonskran"],{to:"Isolasjonskran",az:180,el:14,d:1.5})}
    ]},
  {id:"drakt",name:"Tørrdrakt",title:"Deler til tørrdrakta",intro:"Finn feilen før du bestiller. Mål håndledd, hals og lås på drakta di, ikke på størrelsen i nakken.",model:"dykking-drakt-mansjett",
    items:[]},
  {id:"maske",name:"Maske og finner",title:"Maske, finner og lykt",intro:"Stropper ryker når de er strukket. Ha en av hver i reservesettet.",model:FINS,
    items:[
      {id:"maskestropp",name:"Maskestropp",passer:"Bredde og spenne. Neoprenstropp drar ikke i håret.",shops:[at("Dykkesport",DS_RES),at("Frivannsliv","https://frivannsliv.no/collections/tilbehor-til-dykkermaske"),at("Bare Dykk","https://baredykk.no/dykkebutikkens/masker-snorkel-finner/tilbehor-abc-utstyr/")],scene:{model:FINS,have:["Ramme","Skjørt","Glass","Skjørtekant","Reim"],glow:["Reim"],studio:true,cam:{az:140,el:14,pad:1.1}}},
      {id:"finnestropp",name:"Finnestropp",passer:"Festet er ulikt fra merke til merke. Mål den gamle fra feste til feste.",shops:[at("Bare Dykk","https://baredykk.no/dykkebutikkens/masker-snorkel-finner/tilbehor-abc-utstyr/"),at("Nemo (Twin Jet)","https://nemo.no/product/scubapro-springstrap-twinjet-par/"),at("Havsport (Dive Rite)","https://dykkershop.no/produkt/finnestropp-large-med-pull-tab-stk/")],scene:{model:FINS,have:["Finneblad","Sidelister","Fotlomme","Fjærstropp","Helgrep","Kantlist"],glow:["Fjærstropp"],studio:true,cam:{az:35,el:26,pad:1.1}}},
      {id:"lyktring",name:"O-ringer til lykt og kamerahus",passer:"Bestill fra produsenten av lykten. Feil hardhet eller tykkelse lekker.",note:"Vi fant ingen butikk som har for alle. Spør der lykten er kjøpt.",shops:[],link:guide("#/dykking/vedlikehold","Stell av lykt"),scene:{model:SMALL,have:["Lykt hus","Lykthode","O-ring"],glow:["O-ring"],studio:true,cam:{az:30,el:14,pad:1.15}}}
    ]}
];
const suit=(key,id,passer,del,text,scene)=>({id:key,...shop(key),note:"",passer,link:guide(`#/dykking/drakt?del=${del}`,text),scene:id&&step(id,scene)});
export const SUIT_KEYS=[["lateksmansjett","hand"],["halsmansjett-lateks","hals"],["silikonmansjett","hand"],["ringsystem-handledd","hand"],["torrhansker","hansker"],["innventil","ventil"],["utventil","ventil"],["glidelas-messing","glidelas"],["glidelasvoks","glidelas"],["draktlim","hull"],["draktlapp","hull"],["sokker","sokker"]];
const SUIT_TEXT={
  lateksmansjett:"Omkrets på håndleddet, og konisk eller flaskehals.","halsmansjett-lateks":"Omkrets på halsen, og på åpningen i drakta.",silikonmansjett:"Merke og størrelse på ringen, for eksempel Si Tech QCS eller Quick Neck. Silikon kan ikke limes.",
  "ringsystem-handledd":"Glove Lock QCP kan settes rett på en lateksmansjett. Hånden skal gjennom ringen. Prøv størrelsen først.",torrhansker:"Hanske og ring må være samme system.",innventil:"Nippelen: INT'L eller CEJN, og hullet i drakta.",utventil:"Hullet i drakta, og om du vil ha automatisk.",
  "glidelas-messing":"Lengde på tannrekka, type og retning. Bytte er en jobb for verksted.",glidelasvoks:"Metall og plast skal ha hvert sitt.",draktlim:"Aquasure til hull og søm, kontaktlim med herder til mansjetter og lapper.",draktlapp:"Samme stoff som drakta. Spør produsenten først; Varuste har lapp til Ursuit.",sokker:"Skostørrelse, og lateks eller neopren."
};
const suitTab=TABS.find(tab=>tab.id==="drakt");
suitTab.items=SUIT_KEYS.map(([key,del])=>{
  const steps=DRAKT.find(item=>item.id===del).steps,found=steps.filter(item=>item.parts===key),show=found[Math.floor(found.length/2)];
  return suit(key,show?.id,SUIT_TEXT[key],del,"Slik bytter du",{});
});
export const ALL=TABS.flatMap(tab=>tab.items.map(item=>({...item,tab:tab.id})));
