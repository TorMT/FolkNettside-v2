// Holes and seams: trilaminate, neoprene, crushed neoprene and the patch for a trip.
const only=(part,text,pos,show)=>({part,text,pos,show});
const BASE=["Matte","Rutenett","Stoff","Sting","Sømteip"];
const NEO=["Matte","Rutenett","Neopren V","Neopren H","Trikot V","Trikot H"];
const BRUSH=["Pensel bust","Pensel holk","Pensel skaft"],ROLL=["Rull hjul","Rull gaffel","Rull skaft","Hånd"];
const BOTTLE=["Sprit","Spritkork","Spritetikett"];
const together=(parts,move)=>parts.map(part=>({part,...move}));
const box=(x0,z0,x1,z1,h=.03)=>[[x0,0,z0],[x1,h,z1]];
const HOLE=box(-.115,-.065,.05,.085),WORK=box(-.15,-.09,.085,.14,.04),ALL=box(-.175,-.115,.165,.115),SEAM=box(.02,-.09,.15,.09);
const cam=(b,el=52,az=0)=>({az,el,box:b,pad:1.06});
/* The brush goes to and fro over the work, a little further each time. */
const strokes=(w,d,n=6)=>Array.from({length:n*2},(_,i)=>{const row=Math.floor(i/2)/(n-1)-.5,end=(i%2?1:-1)*(row%2?1:1);return [end*w/2,0,row*d]});
const paint=(w,d,at)=>BRUSH.map(part=>({part,points:strokes(w,d),at}));

export const MODEL="dykking-drakt-stoff";
export const TOOLS=["Lim og lapp som passer materialet i drakta","Isopropanol eller rensen limet oppgir, og en lofri klut","Fint sandpapir, saks, pensel og rulle","Maskeringsteip og tusj","Hansker og god lufting"];
export const STEPS=[
  {id:"h1",name:"Legg drakta flatt og finn merket",short:"Finn merket",section:"Trilaminat",have:[...BASE,"Hull","Merke"],in:[{part:"Merke",from:[0,.03,0],at:[.2,.6]}],cam:cam(ALL,50),
    tag:[only("Hull","Hullet",[-.035,.008,.012]),only("Sømteip","Søm med teip",[.083,.01,-.06])],
    gjor:"Vreng drakta og legg stedet glatt ut på et bord, med noe plant inni, så lagene ikke limes sammen. Reparer helst fra innsiden.",
    hvorfor:"Lappen sitter beskyttet på innsiden, og det synes ikke utenpå.",sjekk:"Drakta er helt tørr.",feil:"Lime over en fold.",kilde:"DUI DANT GAG",parts:"draktlapp"},
  {id:"h2",name:"Tre lag i ett stoff",short:"Lagene",have:[...BASE,"Lag ytter","Lag membran","Lag fôr"],
    in:[{part:"Lag ytter",from:[0,-.008,0],at:[0,.5]},{part:"Lag membran",from:[0,-.032,0],at:[.15,.65]},{part:"Lag fôr",from:[0,-.056,0],at:[.3,.8]}],hold:3.4,cam:{az:28,el:22,pad:1.1,box:[[-.15,0,-.075],[-.04,.07,-.015]]},
    tag:[only("Lag fôr","Innside: tynt stoff som beskytter",[-.07,.066,-.03]),only("Lag membran","Midten: tett film",[-.065,.039,-.025]),only("Lag ytter","Utside: slitesterkt stoff",[-.065,.012,-.02])],
    gjor:"Et trilaminat er tre lag limt sammen. Bare filmen i midten er vanntett. Den må du ikke slipe gjennom.",
    hvorfor:"Lim og lapp skal tette filmen rundt hullet.",sjekk:"Står det noe annet enn trilaminat i manualen, velg lim etter det.",feil:"Slipe stoffet hardt, så filmen blir skadet.",kilde:"GA DUI",parts:"draktlapp"},
  {id:"h3",name:"Rens rundt hullet",short:"Rens",have:[...BASE,"Hull","Merke","Klut",...BOTTLE],in:[{part:"Klut",from:[-.05,.04,.05],at:[0,.25]}],
    path:[{part:"Klut",points:[[0,0,0],[.035,0,.02],[-.03,0,.012],[.03,0,-.012],[-.028,0,-.02],[0,0,0]],at:[.25,1]}],hold:4,cam:cam(box(-.21,-.09,.06,.08,.09),42),
    tag:[only("Sprit","Isopropanol",[-.19,.095,-.05]),only("Klut","Rent felt, større enn lappen",[.008,.028,.012])],
    gjor:"Tørk feltet rent med isopropanol eller rensen limet ditt oppgir, godt utenfor der lappen kommer. Klipp bort løse tråder. La det dampe helt av.",
    hvorfor:"Salt, fett og gammel smuss gjør at limet slipper.",sjekk:"Kluten er ren etter siste drag.",feil:"Bruke aceton eller white spirit uten at limet eller drakta tillater det.",kilde:"GA NRSA",parts:"draktlim"},
  {id:"h4",name:"Matte bare der det tåler det",short:"Matte",have:[...BASE,"Hull","Merke","Matt felt","Sandpapir","Slipekloss"],
    in:[{part:"Matt felt",from:[0,0,0],at:[.7,.85]}],path:["Sandpapir","Slipekloss"].map(part=>({part,points:[[-.03,0,-.01],[.03,0,.008],[-.03,0,.012],[.025,0,-.012],[0,0,0]],at:[0,.75]})),hold:4,cam:cam(HOLE,46),
    tag:[only("Slipekloss","Lett hånd",[-.035,.035,.012])],
    gjor:"Gummi, gammel lim og teipflater rubbes lett matte med fint papir. Vanlig stoffside renses bare, med mindre limet ditt sier noe annet.",
    hvorfor:"Lim fester bedre på en matt flate, men sliper du for hardt, går filmen.",sjekk:"Flaten er matt, ikke lodden og ikke gjennomslitt.",feil:"Slipemaskin eller grovt papir.",kilde:"GA DUI NRS",parts:"draktlim"},
  {id:"h5",name:"Lite hull: fyll det med lim",short:"Fyll hullet",have:[...BASE,"Hull","Merke","Baktape","Fyllim","Tube","Tut"],
    in:[{part:"Baktape",from:[-.1,0,0],at:[0,.3]}],morph:[],wipe:[{part:"Fyllim",at:[.45,.95]}],path:["Tube","Tut"].map(part=>({part,points:[[0,0,0],[-.14,.012,-.125],[-.125,.012,-.125],[0,0,0]],at:[.3,1]})),hold:4.4,cam:cam(box(-.13,-.08,.13,.13,.05),48),
    tag:[only("Baktape","Teip under større hull",[-.065,.006,.012]),only("Fyllim","Limet 6 mm utenfor hullet",[-.025,.008,.006])],
    gjor:"Er hullet mindre enn omtrent 6 mm, holder det ofte med lim. Er det mer enn et nålestikk, sett teip på baksiden. Fyll hullet og dra limet omtrent 6 mm utenfor kanten. La det ligge vannrett til det er herdet.",
    hvorfor:"Et tynt, fleksibelt polyuretanlim blir en del av stoffet og tetter filmen.",sjekk:"Aquaseal FD oppgir omtrent 10 til 14 timer til full styrke. For annet lim: les på tuben.",feil:"Bevege eller henge opp drakta mens limet er bløtt.",kilde:"GA GAG NRSA",parts:"draktlim"},
  {id:"h6",name:"Større skade: klipp en rund lapp",short:"Lapp",have:[...BASE,"Rift","Merke","Lapp løs","Saks blad","Saks grep"],
    in:[{part:"Lapp løs",from:[0,.03,0],at:[0,.25]}],path:["Saks blad","Saks grep"].map(part=>({part,points:[[.07,.01,.03],[0,0,0],[-.012,0,-.03],[-.045,0,-.04],[0,.01,.02]],at:[.2,1]})),hold:4,cam:cam(box(-.155,-.03,.04,.2,.04),58),
    tag:[only("Lapp løs","Avrundede hjørner",[-.135,.006,.14]),only("Rift","Riften",[-.035,.009,.012])],
    gjor:"Klipp en lapp av samme slags stoff, minst 1,3 til 2 cm større enn skaden på alle sider. Rund av hjørnene. Lim gjerne riften sammen først.",
    hvorfor:"Et spisst hjørne tar tak i underdressen og løsner.",sjekk:"Lappen dekker merket med god margin.",feil:"Firkantet lapp med skarpe hjørner.",kilde:"NRSA DUI NEO",parts:"draktlapp"},
  {id:"h7",name:"Lim i tynne lag på begge flater",short:"Lim begge",have:[...BASE,"Rift","Lapp løs","Limfelt","Lim på lapp",...BRUSH],
    in:[{part:"Pensel skaft",from:[0,.06,0],at:[0,.1]}],wipe:[{part:"Limfelt",at:[.1,.55]},{part:"Lim på lapp",at:[.6,.98]}],
    path:BRUSH.map(part=>({part,points:[...strokes(.09,.06,4),[-.06,.004,.15],[-.1,.004,.145],[-.02,.004,.16],[-.1,.004,.17],[-.02,.004,.18],[-.04,.05,.17]],at:[.08,1]})),hold:5.5,cam:cam(box(-.155,-.06,.05,.2,.04),58),
    tag:[only("Limfelt","Litt større enn lappen",[.012,.008,-.02]),only("Lim på lapp","Baksiden av lappen",[-.13,.006,.165])],
    gjor:"Stryk et tynt, jevnt lag på drakta og på baksiden av lappen. Vent til det ikke lenger er vått, og stryk neste lag. DUI bruker to strøk på stoffdrakt med 5 minutter mellom. Følg tiden på ditt lim.",
    hvorfor:"Løsemiddelet må ut før flatene møtes. Tykke lag holder på det.",sjekk:"Limet er klebrig, men setter seg ikke på en knoke.",feil:"Ett tykt lag.",kilde:"DUI NRS B2402",parts:"draktlim"},
  {id:"h8",name:"Legg på fra én side og rull",short:"Rull",have:[...BASE,"Limfelt","Lapp",...ROLL],
    in:[{part:"Lapp",from:[-.06,.035,.09],at:[0,.3]},...together(ROLL,{from:[0,.09,0],at:[.3,.45]})],path:together(ROLL,{points:[[0,0,0],[.032,0,-.008],[-.03,0,-.008],[.034,0,.012],[-.03,0,.014],[0,0,0]],at:[.45,1]}),hold:5,cam:{az:-14,el:40,pad:1.05,box:box(-.11,-.07,.07,.08,.1)},
    tag:[only("Rull skaft","Fra midten og ut",[.02,.07,.012],[.45,1])],
    gjor:"Sett den ene kanten først og legg lappen ned uten å få luft under. Rull hardt fra midten og ut mot kantene.",verktoy:["Sømrulle, eller et rundt skrujernskaft"],
    hvorfor:"Kontaktlim får styrken av trykket. En luftboble er en lekkasje som venter.",sjekk:"Hele kanten ligger ned, uten bobler og folder.",feil:"Flytte lappen etter at den har tatt.",kilde:"DUI BSAC NEO",parts:"draktlapp"},
  {id:"h9",name:"Forsegl kanten",short:"Kanten",have:[...BASE,"Lapp","Kantlim",...BRUSH],
    in:together(BRUSH,{from:[0,.05,0],at:[0,.1]}),wipe:[{part:"Kantlim",at:[.1,.9]}],path:BRUSH.map(part=>({part,points:[[-.045,0,0],[-.03,0,-.035],[.035,0,-.035],[.055,0,0],[.04,0,.035],[-.03,0,.036],[-.05,0,.004]],at:[.1,.9]})),hold:4.6,cam:cam(HOLE,50),
    tag:[only("Kantlim","Tynt lim over kanten",[.008,.01,.044])],
    gjor:"Legg en tynn stripe fleksibelt polyuretanlim rundt hele lappen, halvt på lappen og halvt på drakta. La det herde vannrett.",
    hvorfor:"Kanten er det første som løfter seg.",sjekk:"Ingen åpninger i ringen. DUI: 20 til 30 minutter med deres lim og herder. Ellers: les på tuben.",feil:"Kle på drakta før kanten er herdet.",kilde:"DUI GA",parts:"draktlim"},
  {id:"h10",name:"Lekk søm: en streng lim langs stingene",short:"Søm",have:[...BASE,"Sømlim","Tube","Tut"],
    wipe:[{part:"Sømlim",at:[.2,.9]}],path:["Tube","Tut"].map(part=>({part,points:[[0,0,0],[-.023,.014,-.23],[-.023,.014,-.23],[-.023,.014,-.07],[0,0,0]],at:[0,1]})),hold:4.6,cam:cam(SEAM,44,-18),
    tag:[only("Sting","Stingene",[.069,.008,-.05]),only("Sømlim","Omtrent 1,5 mm tykt",[.073,.01,.03])],
    gjor:"Rens sømmen. Legg en streng lim omtrent 1,5 mm tykk som går minst 6 mm ut over sømkanten på hver side, og press det ned i stoffet.",
    hvorfor:"Vann kommer gjennom nålehullene når teip eller tetning svikter.",sjekk:"Strengen av lim er sammenhengende over hele det merkede stykket og litt til.",feil:"Fylle bare det ene hullet som boblet.",kilde:"GA DANT",parts:"draktlim"},
  {id:"h11",name:"Løs sømteip",short:"Teip",have:["Matte","Rutenett","Stoff","Sting","Løs teip"],morph:[{part:"Løs teip",from:0,to:1,at:[.2,.8]}],hold:3.4,cam:{az:-40,el:30,pad:1.1,box:box(.02,-.02,.13,.12,.035)},
    tag:[only("Løs teip","Teipen slipper",[.072,.022,.1])],
    gjor:"Et kort stykke løs teip kan forsegles med lim langs kanten og over enden. Slipper den over lengre strekk eller i kryss, skal ny teip varmes på, og det er en jobb for verksted.",
    hvorfor:"Ny teip må ha jevn varme og trykk. For mye varme ødelegger filmen.",sjekk:"Dra forsiktig i teipen på begge sider av skaden for å se hvor langt den er løs.",feil:"Legge gaffateip over.",kilde:"DUI SIG",parts:"tetningsteip"},
  {id:"h12",name:"Herd og prøv",short:"Herd",have:[...BASE,"Lapp","Kantlim","Bakepapir","Vekt","Ok"],in:[{part:"Bakepapir",from:[0,.04,0],at:[0,.25]},{part:"Vekt",from:[0,.09,0],at:[.25,.55]},{part:"Ok",from:[0,.03,0],at:[.8,1]}],hold:4,cam:cam(box(-.13,-.08,.08,.09,.08),34,-16),
    tag:[only("Vekt","Plan vekt på bakepapir",[-.035,.066,.012])],
    gjor:"La lappen ligge flatt under en vekt, med bakepapir imellom. Aquaseal uten herder trenger omtrent 12 timer, Aquaseal FD 10 til 14 timer. Prøv med såpevann før du dykker.",
    hvorfor:"Full styrke kommer lenge etter at det føles tørt.",sjekk:"Ingen bobler ved lekkasjetest, og lappen sitter når du drar lett i stoffet.",feil:"Teste samme kveld.",kilde:"NRSA GA B2402",parts:"draktlim"},

  {id:"n1",name:"Neopren: lim på begge sider av kuttet",short:"Lim i kuttet",section:"Neopren",have:[...NEO,"Kuttlim V","Kuttlim H","Neopenpensel bust","Neopenpensel holk","Neopenpensel skaft"],
    morph:["Neopren V","Neopren H","Trikot V","Trikot H","Kuttlim V","Kuttlim H"].map(part=>({part,from:1,to:1})),wipe:[{part:"Kuttlim V",at:[.1,.45]},{part:"Kuttlim H",at:[.55,.9]}],
    path:["Neopenpensel bust","Neopenpensel holk","Neopenpensel skaft"].map(part=>({part,points:[[-.008,0,-.075],[-.01,0,.04],[.02,.02,.04],[.024,0,-.07],[.026,0,.035],[.04,.05,.02]],at:[.05,1]})),hold:4.6,cam:{az:8,el:56,pad:1.05,box:box(-.09,-.095,.08,.095,.04)},
    tag:[only("Kuttlim V","Lim på selve snittflaten",[-.028,.012,-.01])],
    gjor:"Åpne kuttet, rens begge snittflatene og stryk neoprenlim på dem. La det tørke, og stryk ett lag til. NRS oppgir 5 minutter etter første strøk og 10 etter andre for Aquaseal NEO.",
    hvorfor:"Neopren limes kant mot kant med kontaktlim.",sjekk:"Limet er matt eller lett klebrig, ikke blankt og vått.",feil:"Bare lime oppå kuttet.",kilde:"NRSN NEO DUI",parts:"neoprenlim"},
  {id:"n2",name:"Press kantene sammen",short:"Press",have:[...NEO,"Fingre V","Fingre H","Skjøt"],
    morph:["Neopren V","Neopren H","Trikot V","Trikot H"].map(part=>({part,from:1,to:0,at:[.2,.75]})),
    in:[{part:"Fingre V",from:[-.04,.02,0],at:[.1,.75]},{part:"Fingre H",from:[.04,.02,0],at:[.1,.75]},{part:"Skjøt",from:[0,0,0],at:[.75,.85]}],tag:[only("Skjøt","Kantene i flukt",[-.012,.01,-.045])],hold:3.6,cam:{az:0,el:58,pad:1.02,box:box(-.15,-.11,.12,.11,.03)},
    gjor:"Møt kantene nøyaktig, fra den ene enden, og klem dem hardt sammen. Ikke strekk materialet.",
    hvorfor:"Kontaktlimet tar straks flatene møtes.",sjekk:"Overflaten ligger i flukt, uten trinn og glipper.",feil:"Legge kantene skjevt og dra dem på plass etterpå.",kilde:"NRSN NEO",parts:"neoprenlim"},
  {id:"n3",name:"Lapp over, og rull",short:"Neoprenlapp",have:[...NEO,"Neoprenlim","Neoprenlapp","Neorull hjul","Neorull gaffel","Neorull skaft"],
    wipe:[{part:"Neoprenlim",at:[0,.3]}],in:[{part:"Neoprenlapp",from:[0,.06,0],at:[.35,.55]},...["Neorull hjul","Neorull gaffel","Neorull skaft"].map(part=>({part,from:[0,.08,0],at:[.55,.65]}))],
    path:["Neorull hjul","Neorull gaffel","Neorull skaft"].map(part=>({part,points:[[0,0,0],[.02,0,-.04],[-.02,0,-.04],[.02,0,.04],[-.02,0,.04],[0,0,0]],at:[.65,1]})),hold:5,cam:{az:-12,el:46,pad:1.05,box:box(-.1,-.1,.1,.1,.07)},
    tag:[only("Neoprenlapp","Oval lapp over sømmen",[-.035,.014,-.04])],
    gjor:"Der det strekkes og slites, legg en lapp over: avrundet og omtrent 5 cm større enn riften. Lim begge flater, legg på og rull. Aquaseal NEO skal ha 24 timer før bruk.",
    hvorfor:"Kant mot kant alene tåler lite strekk.",sjekk:"Kanten på lappen lar seg ikke pirke opp.",feil:"Ta drakta i bruk samme dag.",kilde:"NRSN NEO",parts:"draktlapp"},
  {id:"n4",name:"Crushed neopren",short:"Crushed",section:"Crushed neopren",have:["Matte","Rutenett","Crushed V","Crushed H"],morph:["Crushed V","Crushed H"].map(part=>({part,from:1,to:0,at:[.3,.85]})),hold:3.4,cam:{az:20,el:40,pad:1.05,box:box(-.15,-.1,.14,.1,.03)},
    tag:[only("Crushed H","Sammenpresset neopren, knudrete overflate",[.06,.012,.04])],
    gjor:"Behandle kutt som på neopren: kant mot kant med neoprenlim, og lapp ved strekk. Puss ikke bort den knudrete overflaten utenfor limfeltet. Et lite hull kan fylles med fleksibelt polyuretanlim.",
    hvorfor:"Materialet er neopren som er presset tett, så det trekker mindre lim.",sjekk:"Spør produsenten hvilket lim som hører til din drakt.",feil:"Gå ut fra at alle limene til trilaminat virker.",note:"Det er ikke lest en egen anvisning for crushed neopren.",kilde:"NRSN DUI",parts:"neoprenlim"},

  {id:"t1",name:"Midlertidig lapp på tur",short:"Nødlapp",section:"På tur",have:[...BASE,"Rift","Nødlapp","Dekkpapir"],
    in:[{part:"Nødlapp",from:[0,.05,.03],at:[.15,.6]},{part:"Dekkpapir",from:[0,.05,.03],at:[.15,.6]}],out:[{part:"Dekkpapir",to:[.1,.05,0],at:[.65,1]}],hold:3.8,cam:cam(HOLE,44,-14),
    tag:[only("Nødlapp","Selvklebende reparasjonsteip",[-.055,.01,.012])],
    gjor:"Tørk og rens stedet. Klipp en lapp av selvklebende reparasjonsteip med runde hjørner, dra av halve papiret, rull den på og ta resten. Lapp begge sider når du kommer til.",
    verktoy:["Selvklebende reparasjonsteip for drakter","Spritserviett","Saks"],
    hvorfor:"Den holder en tur. Den er ingen reparasjon.",sjekk:"Se at den sitter etter hvert dykk. Ta den av og lim skikkelig hjemme.",feil:"Teip på våt drakt, og å la nødlappen bli sittende i sesongen.",kilde:"NRSF DANT",parts:"midlertidig-lapp"}
];
export const BLOCKS=[{title:"Velg lim etter materialet",text:"Bruk bare lim som er oppgitt for materialet ditt. Les blandingsforhold, brukstid, antall strøk, tørketid og herdetid på pakningen.",
  head:["Lim","Hva kilden oppgir"],rows:[
    ["Aquaseal eller Aquaseal FD (polyuretan)","Små hull, sømmer og lappekant. 10 til 14 timer til full styrke for FD. Herder i forholdet 1 til 3–4 gir omtrent 2 timer (Gear Aid)."],
    ["Aquaseal NEO (neoprenlim)","To strøk, 5 og 10 minutter, 24 timer før bruk (NRS)."],
    ["Bostik 2402 (to komponenter, gummi)","100 til 6 etter vekt, brukstid 6 til 8 timer, to tynne strøk, omtrent 48 timer herding og full styrke innen 7 døgn (databladet). Svært brannfarlig."]]}];
