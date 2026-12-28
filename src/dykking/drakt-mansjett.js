// The wrist seal: a latex cuff glued over a former, trimming it, and the ring system with silicone.
const only=(part,text,pos,show)=>({part,text,pos,show});
const BASE=["Matte","Rutenett","Krakk","Erme","Ermekant","Ermesøm"];
const CONE=[...BASE,"Kon","Kon teip"];
const REST=[...CONE,"Gammel rest"];
const BRUSH=["Pensel bust","Pensel holk","Pensel skaft"],ROLL=["Rull hjul","Rull gaffel","Rull skaft","Rullehånd"];
const GUN=["Føner","Føner munn","Føner grep"],SAKS=["Saks blad","Saks grep"],UR=["Ur","Urmerker","Viser"];
const together=(parts,move)=>parts.map(part=>({part,...move}));
const shape=(part,from,to,at=[0,1])=>({part,from,to,at});
const box=(x0,x1,y1=.075,z=.065)=>[[x0,-.055,-z],[x1,y1,z]];
const cam=(b,el=24,az=-16)=>({az,el,box:b,pad:1.08});
const NEAR=cam(box(-.085,.11)),WORK=cam(box(-.075,.07,.105),30),WIDE=cam([[-.11,-.078,-.075],[.17,.09,.11]],28);
const tick=at=>({part:"Viser",axis:[0,0,1],turns:1,at});
/* The brush goes round over the top of the two glued bands. */
const stroke=Array.from({length:13},(_,i)=>[i%2?.012:-.01,-.004*(i%2),(i/12-.5)*.05]);

export const MODEL="dykking-drakt-mansjett";
export const TOOLS=["Ny mansjett i riktig størrelse","Lim som er oppgitt for materialet, og rensen limet krever","Kon eller annen glatt, rund form, og glatt teip","Fint sandpapir, pensel, rulle, saks og klut","Hårføner, hansker og god lufting"];
export const WARNING="Limte mansjetter kan byttes hjemme av en nøye person, men en dårlig liming gir et vått dykk. Er du i tvil, lever drakta til verksted. Sjekk om garantien gjelder etter eget arbeid.";
export const STEPS=[
  {id:"m1",name:"Prøv og merk den nye",short:"Prøv og merk",section:"Håndmansjett i lateks, limt",have:[...CONE.filter(p=>p!=="Kon"&&p!=="Kon teip"),"Ny mansjett","Merker","Overlapp"],
    in:[{part:"Ny mansjett",from:[.1,0,0],at:[.05,.6]},{part:"Merker",from:[0,0,0],at:[.65,.72]},{part:"Overlapp",from:[0,0,0],at:[.75,.85]}],hold:3.4,cam:NEAR,
    tag:[only("Overlapp","Overlapp, omtrent 2,5 cm",[-.016,.056,.008]),only("Ny mansjett","Ny mansjett",[.08,.033,.012])],
    gjor:"Hold den nye mansjetten mot den gamle og merk hvor langt de skal overlappe. Sjekk at størrelsen passer deg.",hvorfor:"Da havner den rett, og limflaten blir bred nok.",sjekk:"Merkene viser både kanten og retningen.",feil:"Lime først og oppdage at den sitter skjevt.",kilde:"NRS SEA",parts:"lateksmansjett"},
  {id:"m2",name:"Sett en form inni ermet",short:"Form",have:[...CONE,"Gammel rest","Gammel front","Sprekker"],ghost:["Erme","Gammel rest","Gammel front"],
    in:together(["Kon","Kon teip"],{from:[.2,0,0],at:[.1,.8]}),hold:3.4,cam:cam(box(-.16,.19,.08),24,-12),tag:[only("Kon","Form pakket i glatt teip",[.13,.033,.008]),only("Sprekker","Sprukken lateks",[.05,.047,.012])],
    gjor:"Sett en kon eller en annen glatt, rund form inn i ermet, så skjøten ligger stram uten folder. Dekk formen med glatt teip så den ikke limer seg fast.",hvorfor:"Du kan ikke lime eller rulle jevnt på slapp gummi.",sjekk:"Ingen rynker der limet skal.",feil:"For liten form, så det blir rynker. En veldig spiss kon gjør at mansjetten sklir.",kilde:"NRS",parts:"mansjettform"},
  {id:"m3",name:"Varm, og ta av den gamle",short:"Ta av",have:[...REST,"Gammel front","Sprekker","Klippelinje",...GUN,...SAKS],
    in:[...together(GUN,{from:[.05,.05,.03],at:[0,.2]}),...together(SAKS,{from:[0,.08,.04],at:[.3,.55]})],path:together(GUN,{points:[[0,0,0],[-.04,0,-.02],[0,0,.012],[-.035,0,0],[0,0,0]],at:[.2,.55]}),
    out:[...together(["Gammel front","Sprekker"],{to:[.15,-.01,0],at:[.62,1]}),...together(GUN,{to:[.06,.06,.04],at:[.5,.7]})],hold:4,cam:cam(box(-.07,.15,.12),28),
    tag:[only("Klippelinje","Behold en ring på drakta",[.0175,.052,.008]),only("Føner munn","Lun varme, i bevegelse",[.03,.07,.02],[0,.5])],
    gjor:"Varm forsiktig med en hårføner og trekk den gamle mansjetten av, eller klipp den ned til en smal rest hvis den sitter godt. NRS beholder omtrent 2,5 cm av god gammel lateks. Ikke skjær i draktstoffet.",hvorfor:"Ny liming trenger et fast og rent underlag.",sjekk:"Resten sitter helt fast og er ikke klissete eller sprukken.",feil:"Skjære gjennom ermet, eller lime oppå sprukken og klissete gummi.",note:"Noen lar en rest sitte, andre fjerner alt. Er resten dårlig, skal den bort.",kilde:"NRS DUI",parts:"lateksmansjett"},
  {id:"m4",name:"Matte begge limflatene",short:"Matte",have:[...REST,"Matt felt","Sandpapir","Slipekloss"],
    in:[{part:"Matt felt",from:[0,0,0],at:[.6,.75]}],path:together(["Sandpapir","Slipekloss"],{points:[[0,0,0],[.008,-.001,.014],[-.006,0,-.014],[.006,-.001,.012],[-.008,0,-.01],[0,0,0]],at:[0,.8]}),hold:3.4,cam:cam(box(-.075,.07,.095),34),
    tag:[only("Slipekloss","Fint papir, korn 150 til 180",[-.012,.082,0]),only("Matt felt","Matt, ikke blank",[-.02,.04,.036])],
    gjor:"Puss limflaten på drakta og på den nye mansjetten forsiktig til glansen er borte.",hvorfor:"Lim fester dårlig på glatt gummi.",sjekk:"Hele flaten er jevnt matt.",feil:"Pusse hull i lateksen, eller pusse utenfor limfeltet.",kilde:"NRS DUI",parts:"draktlim"},
  {id:"m5",name:"Rens, og ikke ta på flatene",short:"Rens",have:[...REST,"Matt felt","Klut","Flaske","Flaskekork"],
    path:[{part:"Klut",points:[[0,0,0],[.012,-.001,.018],[-.008,-.001,-.018],[.008,0,.01],[0,0,0]],at:[0,.8]}],hold:3.4,cam:cam([[-.14,-.078,-.06],[.07,.08,.12]],30),
    tag:[only("Flaske","Rensen limet oppgir",[-.1,0,.09]),only("Klut","Lofri klut",[-.012,.054,0])],
    gjor:"Tørk begge flatene rene med middelet limet krever, og la det dampe helt av. Ikke ta på flatene etterpå.",hvorfor:"Støv og fett fra fingrene gir dårlig feste.",sjekk:"Flatene er tørre og fri for støv.",feil:"Lime mens løsemiddelet fortsatt ligger på.",kilde:"NRS",parts:"draktlim"},
  {id:"m6",name:"Træ på den nye, og brett den tilbake",short:"Brett tilbake",have:[...REST,"Matt felt","Ny mansjett","Hånd V","Hånd H"],
    in:[{part:"Ny mansjett",from:[.11,0,0],at:[0,.4]},...together(["Hånd V","Hånd H"],{from:[.08,0,0],at:[0,.4]})],morph:[shape("Ny mansjett",0,2,[.5,.95])],hold:3.8,cam:cam(box(-.09,.11,.09,.11),32,-24),
    tag:[only("Ny mansjett","Limsiden vender ut",[.022,.054,0],[.85,1])],
    gjor:"Træ mansjetten på formen til merkene treffer. Brett den delen som skal limes, tilbake over seg selv, så innsiden vender ut.",hvorfor:"Da kan du lime begge flatene, og mansjetten ligger allerede rett i forhold til ermet.",sjekk:"Bretten er like bred hele veien rundt.",feil:"Snu mansjetten etter merking.",kilde:"NRS",parts:"lateksmansjett"},
  {id:"m7",name:"Lim i tynne lag på begge flater",short:"Lim",have:[...REST,"Matt felt","Ny mansjett","Lim erme","Lim mansjett",...BRUSH,"Tube","Tut"],morph:[shape("Ny mansjett",2,2)],
    wipe:[{part:"Lim erme",at:[.15,.6]},{part:"Lim mansjett",at:[.5,.95]}],path:together(BRUSH,{points:stroke,at:[.1,.95]}),hold:4.4,cam:cam([[-.085,-.078,-.07],[.08,.105,.12]],36,-22),
    tag:[only("Lim erme","Tynt lag på drakta",[-.016,.038,.038]),only("Lim mansjett","Tynt lag på mansjetten",[.026,.04,.038])],
    gjor:"Teip av der limet ikke skal. Stryk et tynt, jevnt lag på begge flater, rundt hele veien.",hvorfor:"Tykke lag holder på løsemiddelet og blir svake.",sjekk:"Ingen bare flekker og ingen dammer.",feil:"Ett tykt lag.",note:"Antall strøk står på limet. DUI bruker tre strøk av sitt eget lim på mansjetter. Noen lim brukes i ett lag.",kilde:"NRS DUI",parts:"draktlim"},
  {id:"m8",name:"Vent til limet er klart",short:"Tørk",have:[...REST,"Matt felt","Ny mansjett","Lim erme","Lim mansjett",...UR],morph:[shape("Ny mansjett",2,2)],spin:[tick([0,.85])],hold:3.4,cam:cam([[-.085,-.078,-.07],[.17,.09,.1]],30,-14),
    tag:[only("Ur","Tiden står på limet",[.13,-.012,.072])],
    gjor:"La hvert strøk tørke så lenge limet ditt krever før neste strøk og før flatene legges sammen. NRS venter til limet er klebrig, omtrent 30 minutter med Aquaseal og Cotol. DUI venter 10 og 5 minutter mellom strøkene av sitt lim.",hvorfor:"Legges flatene sammen for vått, blir løsemiddelet stengt inne.",sjekk:"Limet er klissete, men følger ikke med fingeren utenfor limfeltet.",feil:"Gjette på tiden fra et annet lim.",kilde:"NRS DUI",parts:"draktlim"},
  {id:"m9",name:"Brett ned kant for kant",short:"Legg på",have:[...REST,"Ny mansjett","Lim erme","Hånd V","Hånd H"],morph:[shape("Ny mansjett",2,0,[.1,.85])],
    path:together(["Hånd V","Hånd H"],{points:[[0,0,0],[.004,.003,0],[-.014,0,0],[-.03,0,0]],at:[.1,.85]}),hold:3.6,cam:cam(box(-.09,.09,.09,.11),32,-24),
    tag:[only("Ny mansjett","Litt om gangen, rundt hele veien",[-.012,.054,0],[.8,1])],
    gjor:"Brett mansjetten ned over limflaten litt om gangen, og arbeid rundt. Den skal ligge rett fra første forsøk.",hvorfor:"Kontaktlim tar med en gang, og en flyttet skjøt blir svak.",sjekk:"Kanten følger merkene, uten folder og luft.",feil:"Strekke mansjetten ujevnt, eller flytte den etter at limet har tatt.",kilde:"NRS SEA",parts:"lateksmansjett"},
  {id:"m10",name:"Rull hardt fra midten og ut",short:"Rull",have:[...REST,"Ny mansjett",...ROLL],
    path:together(ROLL,{points:[[0,0,0],[-.012,0,0],[.012,0,0],[-.01,0,0],[.008,0,0],[0,0,0]],at:[0,.9]}),hold:3.2,cam:cam(box(-.075,.11,.13),28,-18),tag:[only("Rull hjul","Hardt trykk, små drag",[-.012,.054,.006])],
    gjor:"Rull hele skjøten mot formen, fra midten og ut mot kantene. Vri ermet på formen så du kommer til rundt.",hvorfor:"Trykket gir kontakt og presser ut luften.",sjekk:"Kanten ligger ned hele veien rundt.",feil:"Trykke bare med fingrene.",kilde:"NRS DUI",parts:"draktrulle"},
  {id:"m11",name:"En fold er en lekkasje",short:"Fold",have:[...BASE,"Kon","Ny mansjett","Fold","Dråpe"],glow:["Fold"],in:[{part:"Dråpe",from:[-.03,.012,-.006],at:[.2,.9]}],cam:{az:-24,el:42,pad:1.1,box:[[-.05,.02,-.035],[.025,.07,.03]]},tag:[only("Fold","Folden blir en kanal",[-.012,.059,-.002])],
    gjor:"Ligger det en fold i limfugen, finner vannet veien gjennom den. Skjøten må opp og limes på nytt.",hvorfor:"Vannet trenger bare en smal kanal.",sjekk:"Se i skrått lys langs hele kanten.",feil:"Smøre lim utenpå folden og håpe.",kilde:"NRS",parts:"draktlim"},
  {id:"m12",name:"La det herde, og forsegl kanten",short:"Herd",have:[...BASE,"Kon","Ny mansjett","Strikk","Tettemasse",...UR],spin:[{part:"Viser",axis:[0,0,1],turns:3,at:[0,.8]}],
    in:[{part:"Strikk",from:[.07,0,0],at:[0,.3]},{part:"Tettemasse",from:[0,0,0],at:[.7,.85]}],hold:4,cam:cam([[-.085,-.078,-.07],[.17,.09,.1]],30,-14),
    tag:[only("Ur","Full styrke tar tid",[.13,-.012,.072]),only("Tettemasse","Forsegl kanten",[-.027,.047,.028]),only("Strikk","Strikk holder den på plass",[.055,.044,.012])],
    gjor:"La ermet ligge i ro på formen så lenge limet krever. Forsegl kanten med en tynn stripe lim hvis limet eller drakta sier det, og dryss talkum på klissete rester.",hvorfor:"Full styrke kommer lenge etter at det føles tørt.",sjekk:"NRS oppgir for Aquaseal med Cotol minst 4 timer før belastning, uten Cotol 8 til 12 timer, og 24 timer for forseglet kant.",feil:"Prøve drakta samme kveld.",kilde:"NRS DUI GA",parts:"draktlim"},
  {id:"m13",name:"Lekkasjetest på land",short:"Test",have:[...BASE,"Ny mansjett","Bobler"],in:[{part:"Bobler",from:[0,-.012,0],at:[.3,1]}],hold:3,cam:cam(box(-.085,.11),30,-20),tag:[only("Bobler","Voksende bobler: ikke tett",[-.003,.056,.018])],
    gjor:"Når limet er ferdig herdet, tett åpningene, sett lett luft på og stryk såpevann på skjøten. Ingen bobler skal vokse.",hvorfor:"Feilen skal finnes på land.",sjekk:"Se hele veien rundt, også undersiden.",feil:"Blåse drakta hardt opp.",kilde:"DANT DUI",parts:"lekkasjetester"},
  {id:"m14",name:"Prøv før du klipper",short:"Prøv",section:"Trimme en ny lateksmansjett",have:[...BASE,"Ny mansjett","Riller"],glow:["Riller"],cam:cam(box(-.07,.12),22,-12),tag:[only("Riller","Ringene i mansjetten",[.085,.036,.012])],
    gjor:"Ta på mansjetten og la den sitte noen minutter. Trim bare hvis den er for stram.",hvorfor:"Det du klipper bort, kan du ikke sette på igjen.",sjekk:"Stemmer ikke blodomløpet i hånden etter noen minutter, er den for stram.",feil:"Trimme ut fra gjetning.",kilde:"SANTIM",parts:"lateksmansjett"},
  {id:"m15",name:"Klipp én ring om gangen",short:"Klipp",have:[...CONE,"Trimmet mansjett","Avklipp","Riller",...SAKS],
    in:together(SAKS,{from:[0,.08,.05],at:[0,.3]}),path:together(SAKS,{points:[[.0685,0,0],[.0685,-.006,.02],[.0685,-.003,.008],[.0685,0,0]],at:[.3,.7]}),out:[{part:"Avklipp",to:[.06,-.02,0],at:[.7,1]}],hold:3.4,cam:cam(box(-.04,.17,.11),28,-20),
    tag:[only("Avklipp","Én ring",[.092,.04,.012]),only("Saks blad","Skarp saks, lange klipp",[.085,.05,0],[.3,.7])],
    gjor:"Legg mansjetten over formen og klipp mellom to riller i én sammenhengende, jevn linje. Prøv igjen før du tar neste ring.",hvorfor:"Et lite hakk blir lett til en rift.",sjekk:"Kjenn langs kanten. Den skal være helt glatt.",feil:"Hakkete snitt med sløv saks.",note:"Ikke alle mansjetter kan trimmes. Følg produsenten. Trimming kan påvirke garantien.",kilde:"NRS SANTIM",parts:"lateksmansjett"},
  {id:"r1",name:"Ta ut den stive ringen",short:"Ring: ut",section:"Ringsystem med silikonmansjett (Si Tech QCS Oval)",have:[...BASE,"Myk ring","Stiv ring","Silikonmansjett"],
    in:together(["Stiv ring","Silikonmansjett"],{from:[-.085,0,0],at:[.2,.9]}),off:{"Stiv ring":[.085,0,0],Silikonmansjett:[.085,0,0]},hold:3.4,cam:cam(box(-.06,.2,.08),22,-30),
    tag:[only("Myk ring","Myk ring i ermet",[.008,.06,0]),only("Stiv ring","Stiv ring med mansjett",[.105,.055,0],[.6,1])],
    gjor:"Press den myke ringen i ermet opp og bort fra den stive ringen foran med tomlene, og press bakkanten inn.",hvorfor:"Den stive ringen holder mansjetten fast i ermeringen. Systemet byttes uten lim.",sjekk:"Se etter sand og riper på begge ringene.",feil:"Rive i mansjetten med negler.",note:"Figuren viser runde ringer. I dette systemet er de ovale.",kilde:"QCS",parts:"ringsystem-handledd"},
  {id:"r2",name:"Tre ny mansjett gjennom ringen",short:"Ring: ny",have:[...BASE,"Myk ring","Stiv ring","Silikonmansjett"],off:{"Stiv ring":[.085,0,0],Silikonmansjett:[.085,0,0]},
    in:[{part:"Silikonmansjett",from:[.08,0,0],at:[0,.4]}],morph:[shape("Silikonmansjett",1,0,[.5,.95])],hold:3.8,cam:cam(box(.03,.22,.075),24,-34),
    tag:[only("Silikonmansjett","Brett omtrent 1,5 cm bakover",[.107,.055,.01],[.85,1]),only("Stiv ring","Stiv ring",[.103,0,.053])],
    gjor:"Tre mansjetten gjennom den stive ringen og brett omtrent 1,5 cm bakover over den.",hvorfor:"Bretten er det som klemmes fast mellom ringene og tetter.",sjekk:"Bretten er jevn hele veien rundt, uten vridning.",feil:"Vrengt mansjett. På silikon skal den matte siden ligge mot huden.",kilde:"QCS SIS",parts:"silikonmansjett"},
  {id:"r3",name:"Klem ringen inn i ermet",short:"Ring: inn",have:[...BASE,"Myk ring","Stiv ring","Silikonmansjett"],
    in:together(["Stiv ring","Silikonmansjett"],{from:[.085,0,0],at:[.1,.8]}),hold:3.4,cam:cam(box(-.06,.19,.08),22,-30),tag:[only("Stiv ring","Jevnt inn hele veien",[.022,.055,0])],
    gjor:"Klem den stive ringen inn i ermet uten at gummien glir ut eller kommer i klem.",hvorfor:"Ligger den i klem eller utenfor sporet, lekker den.",sjekk:"Kanten ligger likt rundt, og ingen silikon stikker ut.",feil:"For tynn mansjett, eller ringen satt i med feil retning.",note:"Ringens retning avhenger av drakta. Les manualen.",kilde:"QCS",parts:"ringsystem-handledd"},
  {id:"r4",name:"Dra og kjenn at den sitter",short:"Ring: prøv",have:[...BASE,"Myk ring","Stiv ring","Silikonmansjett","Håndledd","Draghånd"],
    path:together(["Draghånd","Silikonmansjett"],{points:[[0,0,0],[.006,0,0],[0,0,0],[.006,0,0],[0,0,0]],at:[.1,.9]}),hold:3,cam:cam(box(-.06,.17,.09),18,-14),
    tag:[only("Draghånd","Forsiktig drag utover",[.106,.05,.008])],
    gjor:"Dra forsiktig i mansjetten bort fra drakta, se at den tetter, og prøv på grunt vann før et vanlig dykk.",hvorfor:"Løsner en mansjett, fylles drakta fort.",sjekk:"Ringen rører seg ikke i ermet når du drar.",feil:"Første prøve på et dypt dykk.",note:"Silikon kan ikke limes eller lappes. En revet silikonmansjett byttes.",kilde:"QCS DANT SIS",parts:"silikonmansjett"}
];
export const BLOCKS=[
  {title:"Les dette på limet før du starter",text:"Bruk bare lim som er oppgitt for materialet i både mansjett og drakt. Tall varierer mellom lim, så les dem på ditt eget.",head:["Les av","Hvorfor"],
    rows:[["Blandingsforhold, hvis det er to komponenter","Feil blanding herder ikke som den skal."],["Brukstid etter blanding","Gammel blanding må kastes."],["Antall strøk og tørketid mellom","Løsemiddelet må ut."],
      ["Når flatene skal legges sammen","For tidlig eller for sent gir dårlig feste."],["Tid før bruk og før full styrke","Limet tåler ikke strekk før det."],["Temperatur og luftfuktighet","Det endrer herdingen."],["Verneutstyr og lufting","Løsemidler er helsefarlige. Følg sikkerhetsdatabladet."]]},
  {title:"Andre ringsystemer",text:"Glidende ringer og andre hurtigbytte har egne ringer og egen rekkefølge. Følg manualen for ditt system. Å lime en ring inn i en drakt som ikke har det, er en jobb for et verksted."},
  {title:"Revet mansjett på tur",text:"En selvklebende lapp på begge sider av riften kan redde dagen. Rund av hjørnene, rens med sprit og rull lappen på. Den er midlertidig. Bytt mansjetten hjemme."}
];
