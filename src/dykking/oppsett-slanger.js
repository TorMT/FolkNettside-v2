// Guide 4: where each hose goes, and what is what. One entry is one step: the hose lights up from its
// port to its end while the others fade.
const ALL=["Slange lang","Slange kort","Slange HP","Slange HP H","Slange HP V","Slange vinge","Slange drakt"];
const view={
  front:{az:-20,el:10},back:{az:165,el:18},left:{az:62,el:10},right:{az:-62,el:10},frontLeft:{az:30,el:10},top:{az:175,el:58}
};
/** A step that lights one hose. `ends` are the words at the port and at the far end. */
const hose=(id,name,part,ends,cam,text,extra={})=>({id,name,...text,have:"all",body:true,flow:[{part,at:[.05,1]}],
  ghost:ALL.filter(other=>other!==part),tag:[{part,end:0,text:ends[0]},{part,end:1,text:ends[1]}],cam:{pad:1,...view[cam]},hold:3.6,...extra});

const SINGLE=[
  hose("enkel-hoved","Hovedregulatoren","Slange lang",["Lavtrykksport, høyre side","Munnen"],"front",
    {gjor:"Fra en lavtrykksport på høyre side, over høyre skulder og til munnen fra høyre. Omtrent 75 cm.",hvorfor:"Kort og ryddig vei.",sjekk:"Snu hodet helt til venstre uten at munnstykket drar.",feil:"For kort slange drar i kjeven. For lang står ut i en bue."}),
  hose("enkel-reserve","Reserven","Slange kort",["Lavtrykksport, høyre side","Holder på brystet"],"front",
    {gjor:"Fra en lavtrykksport på høyre side, under høyre arm og fram til en holder på brystet. Omtrent 1 meter.",hvorfor:"Makkeren ser den og får den lett løs. Mange bruker heller lang slange (long hose) og reserve i halsstrikk. Velg Dobbeltsett over for å se den veien.",sjekk:"Den gule delen sitter i trekanten på brystet og løsner med ett drag.",feil:"Den klemmes under armen eller henger ned."}),
  hose("enkel-inflator","Inflatorslangen","Slange vinge",["Lavtrykksport, venstre side","Inflatoren"],"frontLeft",
    {gjor:"Fra en lavtrykksport på venstre side, over venstre skulder og langs den rillede slangen ned til inflatoren. Omtrent 60 cm, tilpasset vingen.",hvorfor:"Den følger inflatoren og lager ingen egen løkke.",sjekk:"Du kan løfte inflatoren over hodet uten at slangen strammer.",feil:"Slangen går utenpå alt og hekter seg."}),
  hose("enkel-mano","Manometeret","Slange HP",["Høytrykksport (HP), venstre side","Venstre hofte"],"left",
    {gjor:"Fra en høytrykksport på venstre side, under venstre arm og til D-ringen på venstre hofte. 60 til 80 cm.",hvorfor:"Du leser det uten å løsne noe langt, og det sleper ikke.",sjekk:"Klips av, les og klips på med venstre hånd.",feil:"For lang slange henger i en løkke under magen."}),
  hose("enkel-drakt","Draktslangen","Slange drakt",["Lavtrykksport, venstre side","Ventilen på brystet"],"left",
    {gjor:"Fra en lavtrykksport på venstre side, under venstre arm og under skulderreimet til ventilen på brystet. Omtrent 70 cm.",hvorfor:"Slangen ligger inntil kroppen og kan nås.",sjekk:"Koble av og på med én hånd og hansker.",feil:"For stram når du strekker deg, eller klemt under flasken."})
];
const TWIN=[
  hose("dobbel-lang","Den lange slangen (long hose)","Slange lang",["Start: høyre førstetrinn","Munnen"],"front",
    {gjor:"Fra høyre trinn ned langs høyre side, under lyktebeholderen eller inn i midjereimet, skrått over brystet til venstre skulder, bak nakken og til munnen. 2,1 meter.",hvorfor:"Den kan gis bort i full lengde.",sjekk:"Løft den av over hodet. Ingenting ligger oppå den.",feil:"Slangen ligger under skulderreim, inflator eller kabel og henger fast. Uten noe på hofta blir det ofte en løkke, så bruk midjereimet."}),
  hose("dobbel-kort","Den korte reserveslangen","Slange kort",["Start: venstre førstetrinn","Strikken under haka"],"front",
    {gjor:"Fra venstre trinn bak nakken, over høyre skulder og ned til halsstrikken. Omtrent 56 cm.",hvorfor:"Reserven ligger alltid under haka.",sjekk:"Snu hodet og se opp med reserven i munnen.",feil:"Slangen er for stram når du snur hodet, eller ført under klipset til den lange."}),
  hose("dobbel-inflator","Slangen til vingen","Slange vinge",["Start: høyre førstetrinn","Inflatoren"],"back",
    {gjor:"Fra høyre trinn bak nakken til venstre skulder og ned langs den rillede slangen.",hvorfor:"Vingen og regulatoren du puster i får gass fra samme kran.",sjekk:"Inflatoren kan løftes høyt uten at det strammer.",feil:"Slangen legges utenpå den lange slangen."}),
  hose("dobbel-mano","Manometeret","Slange HP",["Start: HP, venstre førstetrinn","Venstre hofte"],"left",
    {gjor:"Fra en høytrykksport på venstre trinn ned langs venstre flaske, under venstre arm til venstre hofte. Omtrent 60 cm.",hvorfor:"Kort vei og lett å lese.",sjekk:"Venstre hånd finner det uten at du ser.",feil:"Slangen klemmes mellom flaske og plate, eller står i en løkke bak albuen."}),
  hose("dobbel-drakt","Draktslangen","Slange drakt",["Start: venstre førstetrinn","Ventilen på brystet"],"left",
    {gjor:"Fra venstre trinn bak venstre skulder, ned til omtrent midt mellom armhulen og midjereimet, fram under armen og under skulderreimet til ventilen på brystet.",hvorfor:"Vingen får gass fra høyre side. Én stengt kran tar da ikke både vinge og drakt.",sjekk:"Med hansker: dra hylsen, koble av og på. Armene kan løftes uten at det strammer.",feil:"Koblet til høyre trinn mister du gass til både vinge og drakt om den kranen stenges."}),
  {id:"dobbel-kobling",name:"Koble av og på under vann",gjor:"Øv grunt med instruktør: finn hylsen på draktslangen, dra den bort fra ventilen og ta slangen av. Sett den på til det klikker, og trykk kort.",
    hvorfor:"Henger innblåsningen, stopper du gassen ved å koble fra. La så tømmeventilen på armen stå åpen og høyest.",sjekk:"Du klarer det uten å se.",feil:"Du drar i slangen i stedet for hylsen.",
    have:"all",body:true,glow:["Draktkobling"],arrow:{from:[.04,-.2,.27],to:[.04,-.2,.42]},tag:[{part:"Draktkobling",text:"Dra i hylsen"}],cam:{az:35,el:8,d:1.5,to:[.03,-.17,.16]}},
  {id:"dobbel-argon",name:"Egen flaske til drakten",gjor:"Noen har en liten flaske med argon eller luft til drakten, med eget førstetrinn og kort slange til brystet.",
    hvorfor:"Drakten får gass uten å bruke pustegassen, noe enkelte gassblandinger krever.",sjekk:"Førstetrinnet har overtrykksventil, og flasken er tydelig merket. Gassen skal aldri pustes.",feil:"Et trinn uten overtrykksventil, så slangen kan sprekke ved feil.",
    have:"all",props:[{shape:"capsule",size:[.045,.24],pos:[.25,-.27,-.07],color:0x7fe0a8,name:"argon"}],tag:[{part:"argon",text:"Liten draktflaske"}],cam:{az:145,el:12,pad:1.05}}
];
const SIDE=[
  hose("side-lang","Den lange slangen (long hose)","Slange lang",["Start: høyre flaske","Munnen"],"front",
    {gjor:"Fra høyre førstetrinn ned langs flasken under gummistrikkene, opp over brystet, bak nakken og til munnen. 2,1 meter.",hvorfor:"Den ligger ryddig på flasken og kan gis bort.",sjekk:"Hele lengden kommer fri over hodet.",feil:"Løkker nederst på flasken, eller halsstrikken lagt utenpå."}),
  hose("side-hals","Halsslangen","Slange kort",["Start: venstre flaske","Strikken under haka"],"front",
    {gjor:"Fra venstre førstetrinn opp bak venstre skulder, rundt nakken og til strikken under haka. Omtrent 79 til 86 cm.",hvorfor:"Den er alltid lett å finne.",sjekk:"Snu hodet begge veier. Slangen tåler at flasken flyttes litt fram.",feil:"For stram når flasken klipses av og skyves fram."}),
  hose("side-inflator","Slangen til vingen","Slange vinge",["Start: venstre flaske","Inflatoren"],"left",
    {gjor:"Fra venstre førstetrinn under venstre arm til slangen på vingen. Hvor inflatoren sitter, varierer mellom seler.",hvorfor:"Ingenting henger ned.",sjekk:"Du når og kan bruke inflatoren med venstre hånd.",feil:"Slangen klemmes under flasken."}),
  hose("side-mano-h","Manometeret på høyre flaske","Slange HP H",["HP, høyre førstetrinn","Manometer"],"right",
    {gjor:"En kort slange på omtrent 15 cm. Manometeret blir stående ved førstetrinnet.",hvorfor:"Ingenting henger ned.",sjekk:"Du ser skiven ved å se ned i armhulen.",feil:"Skiven peker inn mot kroppen og kan ikke leses."}),
  hose("side-mano-v","Manometeret på venstre flaske","Slange HP V",["HP, venstre førstetrinn","Manometer"],"left",
    {gjor:"Lik den høyre. Flaskene henger ikke sammen, så du må lese begge.",sjekk:"Begge skivene kan leses."}),
  hose("side-drakt","Draktslangen","Slange drakt",["Start: venstre flaske","Ventilen på brystet"],"left",
    {gjor:"Fra venstre førstetrinn under venstre arm til ventilen på brystet, ofte under selen. Mange henter heller inflator og drakt fra hver sin flaske, så følg kurset.",hvorfor:"Kort vei.",sjekk:"Kan kobles av og på med flasken festet, og følger med når flasken flyttes.",feil:"Slangen glemmes når flasken tas av, og drar i drakten."})
];

// What is what. The ports sit at the same places on the first stage as in the models.
const STAGE=["Førstetrinn","DIN-skrue","O-ring"];
const onStage=(id,name,text,extra)=>({id,name,...text,have:"all",ghost:ALL,cam:{az:8,el:28,fit:STAGE,pad:2.1},...extra});
const WHAT=[
  onStage("hp","Høytrykksport (HP)",{section:"Hva er hva",gjor:"Finn bokstavene HP på førstetrinnet. Her står fullt flasketrykk, og bare manometer eller trykksender skal hit.",hvorfor:"Gjengen er større enn på lavtrykksportene, så slangene ikke skal kunne byttes.",sjekk:"Porten er merket HP.",feil:"Noen prøver å få en annen slange i porten med makt eller overgang."},
    {glow:["Førstetrinn"],tag:[{part:"a",pos:[-.035,.101,-.039],text:"HP"},{part:"b",pos:[.035,.101,-.039],text:"HP"}]}),
  onStage("lp","Lavtrykksport (LP)",{gjor:"Tell portene på kronen nederst. Regulatorer, inflator og drakt får mellomtrykk herfra.",sjekk:"Gjengen er mindre enn på HP, og porten er ikke merket HP.",feil:"En lavtrykksslange settes i en HP-port. Den kan sprekke når kranen åpnes."},
    {glow:["Førstetrinn"],tag:[{part:"a",pos:[-.027,.05,-.017],text:"LP"},{part:"b",pos:[-.025,.05,-.043],text:"LP"},{part:"c",pos:[.027,.05,-.017],text:"LP"},{part:"d",pos:[.025,.05,-.043],text:"LP"}]}),
  {id:"regslange",name:"Regulatorslange",gjor:"Går fra en lavtrykksport til munnstykket og er skrudd fast i begge ender.",hvorfor:"Den skal ikke kunne kobles fra ved et uhell.",sjekk:"Ingen hurtigkobling i noen ende.",feil:"Den forveksles med en inflatorslange. Den koblingen gir for lite gass til å puste gjennom.",
    have:"all",glow:["Slange lang","Andretrinn"],ghost:ALL.filter(name=>name!=="Slange lang"),tag:[{part:"Slange lang",end:0,text:"Skrudd i førstetrinnet"},{part:"Slange lang",end:1,text:"Skrudd i regulatoren"}],body:true,cam:{az:-35,el:12,pad:1}},
  {id:"infslange",name:"Inflatorslange",gjor:"Har gjengemutter mot førstetrinnet og en kort hylse som skyves tilbake i den løse enden.",hvorfor:"Den må kunne kobles fra raskt hvis knappen henger.",sjekk:"Gjenge i én ende, hurtigkobling i den andre.",feil:"Den byttes med draktslangen, og koblingen passer dårlig eller slipper.",
    have:"all",glow:["Slange vinge","Inflator"],ghost:ALL.filter(name=>name!=="Slange vinge"),tag:[{part:"Slange vinge",end:1,text:"Hurtigkobling"}],body:true,cam:{az:35,el:12,pad:1}},
  {id:"draktslange",name:"Draktslange",gjor:"Ser nesten lik ut som slangen til vingen, men hylsen passer nippelen på brystventilen.",hvorfor:"Ventiler har ulike koblinger.",sjekk:"Prøv den på din egen drakt før dykket. Den klikker og kan dreie, men ikke dras av.",feil:"Feil type kobling, eller de to slangene forveksles.",
    have:"all",glow:["Slange drakt","Draktkobling"],ghost:ALL.filter(name=>name!=="Slange drakt"),tag:[{part:"Draktkobling",text:"Til brystventilen"}],body:true,cam:{az:38,el:10,pad:1}},
  {id:"manoslange",name:"Manometerslange",gjor:"Går fra en HP-port til den runde måleren med glass. Den er den eneste slangen med fullt flasketrykk. Slanger skrus i med nøkkel og hel o-ring. La verkstedet eller instruktøren vise det.",sjekk:"Gjengen mot førstetrinnet er større enn på de andre, og slangen ender i et manometer.",feil:"Slangen bøyes skarpt ved endene og blir skadet.",
    have:"all",glow:["Slange HP","Manometer"],ghost:ALL.filter(name=>name!=="Slange HP"),tag:[{part:"Slange HP",end:0,text:"HP-port"},{part:"Manometer",text:"Måler"}],body:true,cam:{az:55,el:12,pad:1}}
];

export const RULE="Slangen går korteste rolige vei, ingen løkke står ut fra kroppen, og du kan snu hodet til begge sider. Ta på alt med drakten på, se til høyre, venstre og opp, strekk armene, og la makkeren se etter løkker og klem bakfra og fra siden. Lengdene passer ikke alle kropper.";
export const SETUPS=[
  {id:"enkel",name:"Enkelflaske",model:"dykking-enkel",steps:SINGLE},
  {id:"dobbel",name:"Dobbeltsett",model:"dykking-dobbel",steps:TWIN},
  {id:"sidemount",name:"Sidemount",model:"dykking-sidemount",steps:SIDE}
];
// The ports and the hose types are shown on the single set, whatever setup is chosen above.
export const stepsFor=setup=>[...setup.steps.map(step=>({...step,model:setup.model,more:`<button type="button" class="dy-button dy-oppsett-show" data-show="">Vis veien</button>`})),
  ...WHAT.map(step=>({...step,model:"dykking-enkel"}))];
