// The words and numbers of #/dykking/forstehjelp. This may be read in an emergency: change nothing here
// without a source. Sources are listed in SOURCES and were read 27 December 2026.

export const HLR={rate:110,low:100,high:120,depth:[5,6],push:30,breaths:2,drowning:5,check:10};

/** Each step: a short order in big letters, a line or two under it, and the pose of the scene. */
export const HLR_STEPS=[
  {id:"trygt",name:"Sjekk om personen svarer",text:"Pass på deg selv først. Rop, og rist forsiktig i personen.",scene:"svar"},
  {id:"ring",name:"Ring 113 på høyttaler",text:"Svarer personen ikke, ring med en gang. Operatøren hjelper deg videre. Be noen hente hjertestarter.",scene:"ring"},
  {id:"luftvei",name:"Løft haken, hodet litt bakover",text:"Personen ligger på ryggen på hardt underlag. Løft haken fram i et underbitt og bøy hodet litt bakover. Hold grepet.",scene:"luftvei"},
  {id:"pust",name:"Se, lytt og kjenn",text:"Legg kinnet tett ved munn og nese, og se mot brystet. Bruk inntil 10 sekunder. Gisping, snorking og hikst er ikke normal pust. Er personen kraftig nedkjølt, kan du bruke opptil ett minutt.",scene:"pust"},
  {id:"drukning",name:"Drukning: 5 innblåsninger først",text:"Har personen vært under vann: hold for nesen og blås fem ganger, til brystet hever seg hver gang. Gå så til trykkene. Puster personen normalt, hopper du over dette og bruker sideleie.",scene:"blas"},
  {id:"trykk",name:"30 trykk midt på brystet",text:"Hendene oppå hverandre, strake armer. Trykk 5–6 cm ned, 100–120 ganger i minuttet. Slipp brystet helt opp mellom hvert trykk.",scene:"trykk"},
  {id:"blas",name:"2 innblåsninger",text:"Løft haken igjen, hold for nesen og blås rolig til brystet hever seg. Bruk lommemaske eller pusteduk hvis du har. Får du det ikke til, eller vil du ikke: trykk uten stans.",scene:"blas"},
  {id:"starter",name:"Hjertestarter: slå på og lytt",text:"Fortsett med trykk mens den kobles til. Klebeelektrodene settes på bar hud: én under høyre kragebein, én på venstre side under armhulen. Ingen berører personen når den analyserer eller gir støt. La ikke oksygen strømme fritt ved brystet da.",scene:"starter"},
  {id:"fortsett",name:"Ikke stopp",text:"Veksle 30 og 2. Bytt gjerne mellom to runder når dere blir slitne. Fortsett til helsepersonell tar over, eller personen viser sikre tegn til liv og puster normalt. Da: sideleie, og la hjertestarteren sitte på.",scene:"trykk"}
];

/** The other two ways in from the top of the page. */
export const SYK=[
  {name:"Ring 113. Si «dykkerulykke»",text:"Be om å få snakke med nærmeste dykkelege. Ring også om du bare er bekymret."},
  {name:"La dykkeren ligge flatt og i ro",text:"Ikke la personen gå rundt eller bære utstyr. Ved oppkast eller bevisstløshet: sideleie."},
  {name:"Gi 100 % oksygen",text:"Bruk maske, så mye og så lenge det går, til helsepersonell tar over. Symptomene kan gå over og komme tilbake.",link:["oksygen","Slik bruker du oksygenet"]},
  {name:"Hold varm, og følg med på pusten",text:"Slutter personen å puste normalt: start HLR.",link:["hlr","HLR"]},
  {name:"Aldri ned i vannet igjen",text:"Ikke forsøk å behandle med et nytt dykk. Ikke fly. Skriv ned klokkeslett, og la dykkecomputeren følge personen."}
];
export const VANN=[
  {name:"Ikke bli neste offer",text:"Rop på hjelp og ring 113. Svøm ikke ut uten livredningstrening."},
  {name:"Snakk, rekk ut, kast",text:"Rop hva personen skal gjøre. Rekk ut en stang eller båtshake hvis det er under fem meter. Kast livbøye, vest eller noe annet som flyter."},
  {name:"Svøm bare med noe som flyter",text:"Bare med trening, og hold flytemidlet mellom dere. En som har panikk, kan dra deg under."},
  {name:"Få personen opp, helst liggende",text:"Løft vannrett hvis dere klarer det."},
  {name:"Puster ikke normalt?",text:"5 innblåsninger, så 30 trykk og 2 innblåsninger.",link:["hlr","HLR"]},
  {name:"Puster normalt?",text:"Sideleie hvis personen ikke er våken. Hold varm, og gå ikke fra personen.",link:["sideleie","Sideleie"]},
  {name:"Alle som har druknet skal vurderes av helsepersonell",text:"De fleste skal på sykehus, også om de virker friske. Spør 113."}
];

/** The parts of the oxygen kit, in the order they are numbered in the picture. */
export const KIT=[
  {id:"Flaske",name:"Oksygenflaske",text:"Hvit. Inneholder ren oksygen under høyt trykk."},
  {id:"Kran",name:"Kran",text:"Åpner og stenger flaska. Åpnes sakte."},
  {id:"Regulator",name:"Reduksjonsventil",text:"Senker det høye trykket. Har ett uttak med jevn strøm og ett til demandventilen."},
  {id:"Manometer",name:"Manometer",text:"Viser hvor mange bar det er igjen."},
  {id:"Flowvelger",name:"Flowvelger",text:"Ratt som stiller antall liter i minuttet."},
  {id:"Slange",name:"Slange",text:"Fører oksygenet fra uttaket til maska."},
  {id:"Reservoarmaske",name:"Reservoarmaske",text:"Maske med pose under. Posen samler oksygen mellom hvert pust. Strømmer hele tiden."},
  {id:"Demandventil",name:"Demandventil med maske",text:"Gir oksygen bare når personen puster inn, som en dykkerregulator."},
  {id:"Lommemaske",name:"Lommemaske",text:"Til innblåsninger. Har enveisventil, og ofte en inngang for oksygenslange."}
];

const SAFE={name:"Se at det er trygt",text:"Ingen røyk, flammer eller gnister. Ingen olje, fett eller fet krem på hender, ansikt eller utstyr. Luft godt, også i båt.",look:["Flaske"]};
const OPEN={name:"Åpne krana sakte",text:"Vri rolig opp, minst en halv omdreining. Les trykket på manometeret. Bruk aldri verktøy, og steng om det lekker.",look:["Kran","Manometer"]};
export const FLOW_STEPS=[
  {...SAFE,o2:{}},
  {...OPEN,o2:{open:1}},
  {name:"Still 15 liter i minuttet",text:"Sett slangen fra maska på uttaket, og vri flowvelgeren til 15. Kjenn eller hør at det strømmer.",look:["Flowvelger","Slange"],o2:{open:1,flow:1,hose:1}},
  {name:"Fyll posen",text:"Hold en finger over ventilen inne i maska til posen er omtrent to tredeler full.",look:["Reservoarmaske"],o2:{open:1,flow:1,hose:1,bag:1}},
  {name:"Sett på maska",text:"Over nese og munn, strikken bak hodet. Klem nesebøylen så den sitter tett. Si hva du gjør.",look:["Reservoarmaske"],o2:{open:1,flow:1,hose:1,bag:1,on:1}},
  {name:"Se at posen beveger seg",text:"Den skal krympe litt ved innpust og fylles igjen. Den skal ikke klappe helt sammen. Gjør den det, sjekk kran, slange og flow.",look:["Reservoarmaske","Manometer"],o2:{open:1,flow:1,hose:1,bag:1,on:1,breathe:1}},
  {name:"Fortsett uten pauser",text:"Til helsepersonell tar over, eller flaska er tom. Følg med på trykket og på personen.",look:["Manometer"],o2:{open:1,flow:1,hose:1,bag:1,on:1,breathe:1}}
];
export const DEMAND_STEPS=[
  {...SAFE,o2:{demand:1}},
  {name:"Bare til en våken som puster selv",text:"Demandventilen gir ingenting uten et eget innpust. Puster personen ikke: HLR. Puster personen svakt: bruk reservoarmaske.",look:["Demandventil"],o2:{demand:1}},
  {...OPEN,o2:{demand:1,open:1}},
  {name:"Sett maska tett",text:"Over nese og munn. La gjerne personen holde den selv. Slipper den inn luft, får personen mindre oksygen.",look:["Demandventil"],o2:{demand:1,open:1,hose:1,on:1}},
  {name:"Lytt etter suset",text:"Det skal suse ved hvert innpust og være stille imellom. Hører du ikke noe, sjekk tettingen og krana.",look:["Demandventil","Manometer"],o2:{demand:1,open:1,hose:1,on:1,breathe:1}},
  {name:"Klarer ikke personen å åpne ventilen?",text:"Bytt til reservoarmaske med 10–15 liter i minuttet.",look:["Reservoarmaske"],o2:{open:1,flow:1,hose:1,bag:1,on:1,breathe:1}}
];
export const MASK_NOTE="Innblåsninger med oksygen: sett slangen på inngangen på lommemaska, still 15 liter i minuttet og blås som vanlig gjennom maska.";

export const SIGNS=["Uvanlig trett, hodepine","Nummen, prikker eller nedsatt følelse","Svak i armer eller bein, lammelse","Svimmel, ustø, kvalm eller kaster opp",
  "Smerter i ledd","Kløe eller flekkete utslett","Tungt å puste","Forvirret, oppfører seg rart, bevisstløs"];
export const LUNG=["Kommer ofte rett etter en rask oppstigning, særlig om pusten ble holdt","Brystsmerter, blodig skum fra munnen","Synsforstyrrelser, lammelser, kramper eller bevisstløshet"];
export const SAY=["Hvor dere er","Hvilke plager, og når de startet","Dato og klokkeslett for dykket","Største dybde, varighet og hvilken gass",
  "Om det var trøbbel: utligning, anstrengelse, kulde eller ukontrollert oppstigning","Om computeren varslet noe","Hva dere har gjort, og når oksygenet startet"];
export const NEURO=[
  ["Vet hvem og hvor","Spør om navn, alder, hvor dere er og hvilken dag det er."],
  ["Øyne","La personen telle fingrene dine og følge hånden din med blikket. Er pupillene like store?"],
  ["Ansikt","Smil, spiss munnen og bit tennene sammen. Er begge sider like? Kjennes berøring likt?"],
  ["Hørsel","Gni fingrene ved hvert øre."],
  ["Svelg og tunge","Svelg. Rekk tunga rett ut."],
  ["Kraft","Løft skuldrene og dytt imot med armer og bein, mens du holder igjen. Er sidene like sterke?"],
  ["Følelse","Med lukkede øyne: kjennes lett berøring likt på begge sider, ovenfra og ned?"],
  ["Balanse","Bare hvis personen er i form til det, og du står klar til å ta imot: gå hæl mot tå, stå med samlede bein og lukkede øyne."]
];

export const SIDE_STEPS=[
  {name:"Kne ved siden av",text:"Legg armen nærmest deg ut til siden.",side:{arm:1}},
  {name:"Hånden til kinnet",text:"Ta armen på den andre siden over mot deg, og hold håndbaken mot kinnet.",side:{arm:1,cheek:1}},
  {name:"Løft det andre kneet",text:"Beinet lengst fra deg bøyes så kneet står opp.",side:{arm:1,cheek:1,knee:1}},
  {name:"Rull mot deg",text:"Dra i kneet. Støtt hodet med hånden din.",side:{arm:1,cheek:1,knee:1,roll:1}},
  {name:"Åpne luftveien",text:"Bøy hodet bakover, med munnen vendt ned. La kneet ligge ut som støtte. Dekk til, og følg med på pusten hele tiden.",side:{arm:1,cheek:1,knee:1,roll:1,head:1}}
];

export const BASICS=[
  {id:"kulde",name:"Nedkjøling",call:"Ring 113 for råd.",list:["Få personen i le, og av med vått tøy.","Pakk inn vind- og damptett, også fra bakken.","Varme flasker kan brukes, ikke rett mot huden.","Er personen svært kald: håndter skånsomt, helst liggende.","Skjelving som stopper og sløvhet er alvorlig.","Varm, gjerne søt drikke bare til en som er våken."]},
  {id:"blod",name:"Blødning",call:"Ring 113 ved stor blødning, eller om den ikke stopper.",list:["Trykk hardt rett på såret med tøy eller hånden.","La personen ligge, og hev den blødende delen om du kan.","Legg en stram bandasje. Blør det gjennom, legg en ny utenpå.","Ikke dra ut noe som sitter fast.","Hold personen varm."]},
  {id:"kutt",name:"Kutt og skrubbsår",list:["Små sår: trykk rent tøy mot i 5–10 minutter.","Skyll skrubbsår med lunkent vann.","Lege hvis kuttet er over 1–2 cm og spriker mer enn 3–4 mm, eller du er i tvil. Legevakt: 116 117."]},
  {id:"manet",name:"Brennmanet og piggstikk",call:"Ring 113 ved pustevansker, bevisstløshet eller sterke smerter som ikke gir seg.",list:["Hold personen i ro.","Skyll med sjøvann, ikke ferskvann.","Fjern tråder med hanske, pinsett eller en skrape.","Stikk av pigg: hold stedet i varmt, ikke skåldende vann (42–45 grader), og kom til lege."]},
  {id:"ore",name:"Øre og bihule",call:"Svimmelhet, nummenhet eller svakhet etter dykk: ring 113 og si «dykkerulykke».",list:["Trykkskade i øre og bihule går som regel over av seg selv på noen dager.","Kontakt fastlege eller legevakt ved plager som ikke gir seg."]},
  {id:"varme",name:"Heteslag og lite drikke",call:"Varm hud og forvirring: ring 113.",list:["Inn i skyggen, og av med drakt og klær.","Kjøl med vann og vift.","Drikke bare til en som er våken og ikke kaster opp."]},
  {id:"sjokk",name:"Sirkulasjonssjokk",call:"Ring 113.",list:["Tegn: kald, klam og blek hud, rask og svak puls, uro eller sløvhet.","Legg personen flatt på ryggen, gjerne med beina høyt.","Er det etter et dykk: hold beina nede, og følg stegene for «Puster, men er syk etter dykk».","Hold varm. Ikke gi drikke.","Ved oppkast: legg på siden.","Puster personen ikke: HLR."]}
];

export const CARD=[["sted","Dykkested"],["posisjon","Posisjon (breddegrad og lengdegrad)"],["mote","Møtepunkt for ambulanse"],["telefon","Telefon på stedet"],["leder","Dykkeleder"],["oksygen","Her ligger oksygenet"],["starter","Nærmeste hjertestarter"],["dato","Dato"]];

export const SOURCES=[
  ["Norsk Resuscitasjonsråd: HLR til voksne 2026","https://nrr.org/images/retningslinjer/hlr_til_voksne.pdf"],
  ["Helsenorge: hjerte- og lungeredning","https://www.helsenorge.no/forstehjelp/hjerte-og-lungeredning/"],
  ["Helsenorge: bevisstløshet og sideleie","https://www.helsenorge.no/forstehjelp/forstehjelp-ved-bevisstloshet/"],
  ["Helsenorge: nedkjøling","https://www.helsenorge.no/forstehjelp/forstehjelp-ved-nedkjoling/"],
  ["Helsenorge: blødning og sår","https://www.helsenorge.no/forstehjelp/forstehjelp-ved-blodninger"],
  ["Røde Kors: nye retningslinjer for HLR","https://www.rodekors.no/forstehjelp/aktuelle-saker/2026/hlr-retningslinjer-2026/"],
  ["Redningsselskapet: redde en som drukner","https://rs.no/sikker-til-sjos/slik-redder-du-en-som-holder-pa-a-drukne/"],
  ["Helse Bergen: dykkeskader 2024","https://fellesinnhold.fnsp.nhn.no/48fe94/contentassets/991f0fe0e915450f9084ad56479fd2dd/dykkeskadeplakaten_2024_2.pdf"],
  ["DAN: oksygenutstyr","https://dan.org/alert-diver/article/understanding-oxygen-kit-components/"],
  ["DAN: nevrologisk sjekk","https://dan.org/health-medicine/health-resources/diseases-conditions/on-site-neurological-examination/"],
  ["DAN: rekompresjon i vann","https://dan.org/health-medicine/health-resources/diseases-conditions/in-water-recompression/"],
  ["American Red Cross: nødoksygen","https://www.redcross.org/content/dam/redcross/training-services/no-index/AdministeringEmergencyOxygenFactandSkill.pdf"],
  ["Air Liquide: medisinsk oksygen, preparatomtale","https://no.airliquide.com/statics/2025-08/NO_GOX_SPC.pdf"],
  ["NHI: drukning, trykkfallssyke, barotraumer, sjokk, heteslag, brennmanet","https://nhi.no/forstehjelp"]
];

/** Minutes a cylinder lasts: litres × bar ÷ litres a minute, rounded down. */
export const minutes=(size,bar,flow)=>size>0&&bar>0&&flow>0?Math.floor(size*bar/flow):0;
