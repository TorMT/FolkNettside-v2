// Socks, boots and knee pads.
const only=(part,text,pos,show)=>({part,text,pos,show});
const LEG=["Matte","Rutenett","Støtte","Bein"],SOCK=[...LEG,"Sokk","Sokkekant","Sokkesøm"],BOOT=["Matte","Rutenett","Skaft","Støvel","Støvelkant","Gummikant","Såle"],PADS=["Knebeskytter","Knerifler"];
const BRUSH=["Pensel bust","Pensel holk","Pensel skaft"],ROLL=["Rull hjul","Rull gaffel","Rull skaft"],SAND=["Sandpapir","Slipekloss"],UR=["Ur","Urmerker","Viser"];
const together=(parts,move)=>parts.map(part=>({part,...move}));
const box=(x0,x1,y0=-.07,y1=.14,z=.07)=>[[x0,y0,-z],[x1,y1,z]];
const cam=(b,el=24,az=-18)=>({az,el,box:b,pad:1.08});
const FOOT=cam(box(-.11,.14)),ANKLE=cam(box(-.08,.11,-.02,.12),36),KNEE=cam(box(-.28,-.08,-.06,.1),30,-14);
const stroke=[[-.01,0,-.012],[.012,0,-.006],[-.012,0,0],[.012,0,.006],[-.01,0,.012],[0,0,0]];
const knee=(x,y,z)=>[x,y,z];
/* The tools that work at the sock, moved to the knee. */
const AT=-.162-.022,UP=.017;
const onKnee=parts=>Object.fromEntries(parts.map(part=>[part,knee(AT,UP,0)]));

export const MODEL="dykking-drakt-sokk";
export const TOOLS=["Lim og lapp som passer materialet i sokken, støvelen eller knebeskytteren","Rensen limet oppgir, lofri klut og fint sandpapir","Pensel, rulle, tusj, strikk eller vekt","Hansker og god lufting"];
export const WARNING="Vi har ikke lest noen produsentoppskrift for å bytte sokker, støvler eller knebeskyttere. Stegene her gjelder små reparasjoner etter anvisningen på limet. Bytte av sokk eller støvel er en verkstedjobb.";
export const STEPS=[
  {id:"u1",name:"Finn hullet i sokken",short:"Finn hullet",section:"Sokker",have:[...SOCK,"Hull","Dråper"],in:[{part:"Dråper",from:[0,-.02,0],at:[.3,.9]}],hold:3.2,cam:ANKLE,
    tag:[only("Hull","Hullet",[.015,.052,.002]),only("Sokk","Fast sokk",[.07,.03,.046])],
    gjor:"Vreng benet. Fyll sokken med litt vann, eller blås den opp og stryk såpevann utenpå. Merk hullet når det er funnet, og la sokken tørke helt.",hvorfor:"Et lite hull er nok til at foten blir våt og kald.",sjekk:"Se spesielt på hæl, tå og sømmene.",feil:"Lime før sokken er tørr.",kilde:"DANT",parts:"sokker"},
  {id:"u2",name:"Matte og rens rundt hullet",short:"Matte",have:[...SOCK,"Hull","Matt felt",...SAND],in:[{part:"Matt felt",from:[0,0,0],at:[.7,.82]}],path:together(SAND,{points:stroke,at:[0,.75]}),hold:3.4,cam:ANKLE,tag:[only("Matt felt","Litt større enn lappen",[.004,.047,.022],[.85,1])],
    gjor:"Puss lett rundt hullet hvis materialet tåler det, og tørk av med rensen limet oppgir.",hvorfor:"Limet fester bedre på en ren og matt flate.",sjekk:"Flaten er tørr og fri for sand.",feil:"Slipe seg gjennom belegget.",kilde:"NRSA",parts:"draktlim"},
  {id:"u3",name:"Lim, og legg på en avrundet lapp",short:"Lapp",have:[...SOCK,"Matt felt","Lim","Lapp",...BRUSH,"Tube","Tut"],wipe:[{part:"Lim",at:[.05,.45]}],path:together(BRUSH,{points:stroke,at:[.05,.45]}),
    in:[{part:"Lapp",from:[0,.06,0],at:[.6,.9]}],out:together(BRUSH,{to:[-.03,.09,0],at:[.48,.6]}),hold:4.2,cam:ANKLE,tag:[only("Lapp","Runde hjørner, minst 1,3 cm ut fra hullet",[.015,.054,.01],[.9,1])],
    gjor:"Stryk lim i et tynt lag, vent så lenge limet krever, og legg på en lapp med runde hjørner. Et nålestikk kan ofte bare fylles med lim.",hvorfor:"Runde hjørner løsner ikke så lett i støvelen.",sjekk:"Ingen luft under lappen.",feil:"Firkantet lapp med skarpe hjørner.",kilde:"NRSA NEO",parts:"draktlapp"},
  {id:"u4",name:"Rull lappen godt ned",short:"Rull",have:[...SOCK,"Lapp",...ROLL],path:together(ROLL,{points:[[0,0,0],[.012,0,0],[-.012,0,0],[.01,0,0],[0,0,0]],at:[0,.9]}),hold:3,cam:ANKLE,tag:[only("Rull hjul","Press fra midten og ut",[.015,.068,0],[0,.05])],
    gjor:"Rull fra midten og ut til kanten ligger helt ned. La den herde så lenge limet krever.",hvorfor:"Trykket avgjør om skjøten holder.",sjekk:"Kanten løfter seg ikke når du bøyer sokken.",feil:"Ta på støvelen før limet er herdet.",kilde:"NRSA",parts:"draktrulle"},
  {id:"u5",name:"Sokkesømmen: en tynn streng lim",short:"Sømlim",have:[...SOCK,"Sømlim","Tube","Tut"],wipe:[{part:"Sømlim",at:[.1,.85]}],hold:3.6,cam:cam(box(.0,.14,-.04,.13),18,-6),tag:[only("Sømlim","Minst 6 mm ut på hver side",[.096,.06,.038],[.85,1])],
    gjor:"Lekker sømmen rundt foten, rens den og legg en jevn streng med draktlim over hele den svake strekningen.",hvorfor:"Sømmen i foten får mye slitasje.",sjekk:"Ingen avbrudd i strengen.",feil:"Bare en klatt der du så den første boblen.",kilde:"GA",parts:"draktlim"},

  {id:"st1",name:"Løs såle på støvelen",short:"Løs såle",section:"Støvler",have:[...BOOT,"Glipe"],morph:[{part:"Såle",from:0,to:1,at:[.2,.7]}],glow:["Glipe"],hold:3.4,cam:{az:-14,el:10,box:[[-.03,-.078,0],[.17,.015,.055]],pad:1.08},
    tag:[only("Glipe","Glipe i sålefestet",[.075,-.065,.05],[.6,1]),only("Såle","Sålen",[.14,-.07,.042]),only("Gummikant","Gummikant",[.012,-.05,.048])],
    gjor:"Bøy sålen forsiktig og se etter glipper. Skyll ut sand og tørk helt.",hvorfor:"En liten glipe fanger sand og blir større.",sjekk:"Se hele veien rundt, mest ved tåa og hælen.",feil:"Lime oppå sand.",parts:"stovler"},
  {id:"st2",name:"Lim, press og hold",short:"Lim sålen",have:[...BOOT,"Sålelim","Strikk","Tube","Tut",...UR],morph:[{part:"Såle",from:1,to:0,at:[.45,.6]}],wipe:[{part:"Sålelim",at:[.05,.45]}],in:[{part:"Strikk",from:[0,.09,0],at:[.55,.85]}],spin:[{part:"Viser",axis:[0,0,1],turns:2,at:[.6,1]}],hold:4,cam:cam(box(-.11,.19,-.078,.13,.11),16,-20),
    tag:[only("Strikk","Jevnt press til limet har herdet",[.098,-.02,.052],[.85,1])],
    gjor:"Stryk lim for gummi eller neopren på begge flater, vent som limet krever, press sammen og hold trykket med strikk eller tape til det har herdet.",hvorfor:"Uten jevnt press tar limet bare flekkvis.",sjekk:"Ingen åpning når du bøyer sålen etter herding.",feil:"Bruke et lim som ikke er oppgitt for gummi.",note:"Er selve støvelen revet, eller lekker den fast sydde støvelen, lever drakta til verksted.",kilde:"NRSA",parts:"stovellim"},

  {id:"kn1",name:"Knebeskytteren slipper i kanten",short:"Løs kant",section:"Knebeskyttere",have:[...LEG,...PADS],morph:together(PADS,{from:0,to:1,at:[.2,.7]}),hold:3.4,cam:KNEE,tag:[only("Knebeskytter","Løft forsiktig og se under",[-.135,.092,-.038],[.8,1])],
    gjor:"Løft kanten så langt den slipper av seg selv. Ikke riv. Se om stoffet under er slitt eller har hull.",hvorfor:"Vann og sand under beskytteren sliter hull uten at du ser det.",sjekk:"Lekkasjetest kneet før du limer igjen.",feil:"Rive av hele beskytteren.",parts:"knebeskyttere"},
  {id:"kn2",name:"Rens, lim begge og press",short:"Lim tilbake",have:[...LEG,...PADS,"Knelim",...BRUSH,"Tube","Tut"],off:{...onKnee(BRUSH)},morph:together(PADS,{from:1,to:0,at:[.65,.95]}),wipe:[{part:"Knelim",at:[.05,.5]}],path:together(BRUSH,{points:stroke,at:[.05,.5]}),out:together(BRUSH,{to:[0,.1,0],at:[.55,.68]}),hold:4.4,cam:KNEE,
    gjor:"Puss og rens begge flater, stryk tynt lim på begge, vent som limet krever, og legg kanten ned fra innerst og ut.",hvorfor:"Limes den fra innerst, presses luften ut foran.",sjekk:"Hele kanten ligger ned.",feil:"Fylle glipen med en tykk klump.",parts:"draktlim"},
  {id:"kn3",name:"Vekt på til det har herdet",short:"Vekt",have:[...LEG,...PADS,"Vekt",...UR],in:[{part:"Vekt",from:[0,.07,0],at:[.1,.5]}],spin:[{part:"Viser",axis:[0,0,1],turns:2,at:[.5,1]}],hold:3.6,cam:cam(box(-.28,.18,-.078,.14,.11),22,-10),tag:[only("Vekt","Jevnt press",[-.162,.108,.02],[.8,1])],
    gjor:"Legg noe flatt og tungt på, med bakepapir mellom så det ikke limer seg fast. La det ligge hele herdetiden.",hvorfor:"Limet trenger ro og trykk.",sjekk:"NRS oppgir for Aquaseal 12 timer under vekt. Andre lim har andre tider.",feil:"Bøye kneet for tidlig.",kilde:"NRSA",parts:"draktlim"},
  {id:"kn4",name:"Ny forsterkning over slitasje",short:"Forsterk",have:[...LEG,...PADS,"Omriss"],off:Object.fromEntries(PADS.map(part=>[part,[0,.07,0]])),in:[...together(PADS,{from:[0,.05,0],at:[0,.3]}),{part:"Omriss",from:[0,0,0],at:[.4,.5]}],path:together(PADS,{points:[[0,0,0],[0,0,0],[0,-.07,0]],at:[0,1]}),hold:3.8,cam:KNEE,
    tag:[only("Omriss","Tegn omrisset først",[-.243,.072,.03],[.5,.75])],
    gjor:"Hold den nye beskytteren på plass og tegn rundt den. Matte og lim innenfor streken, lim baksiden, legg på og rull.",hvorfor:"Da havner den riktig, og du limer ikke utenfor.",sjekk:"Prøv å sitte på kne med drakta på før du limer.",feil:"Lime en stiv lapp over en fold.",parts:"knebeskyttere"}
];
