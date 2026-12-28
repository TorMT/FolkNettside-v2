// The zipper: its condition, care, how it seals, and replacing it step by step.
const only=(part,text,pos,show)=>({part,text,pos,show});
const SUIT=["Matte","Rutenett","Stoff V","Stoff H","Kant","Sting"];
const ZIP=["Bånd","Tenner","Endestopp","Glider","Trekk"],SHELL=["Bånd","Endestopp","Glider","Trekk"];
const BRUSH=["Pensel bust","Pensel holk","Pensel skaft"],ROLL=["Rull hjul","Rull gaffel","Rull skaft"],GUN=["Føner","Føner munn","Føner grep"],SAKS=["Saks blad","Saks grep"],SAND=["Sandpapir","Slipekloss"],UR=["Ur","Urmerker","Viser"];
const CUT=["Matte","Rutenett","Snitt bånd V","Snitt bånd H","Snitt vev V","Snitt vev H","Snitt tann V","Snitt tann H"];
const LEFT=["Snitt bånd V","Snitt vev V","Snitt tann V"],RIGHT=["Snitt bånd H","Snitt vev H","Snitt tann H"];
const together=(parts,move)=>parts.map(part=>({part,...move}));
const apart=(parts,move)=>Object.fromEntries(parts.map(part=>[part,move]));
const shape=(parts,from,to,at=[0,1])=>together(parts,{from,to,at});
/* The brush goes to and fro across the glue on both sides, moving along in short lengths. */
const stroke=(x0,x1,n=10)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,0,i%2?.004:-.004]);
const box=(x0=-.17,x1=.17,y1=.03,z=.075)=>[[x0,-.008,-z],[x1,y1,z]];
const cam=(b=box(),el=44,az=-14)=>({az,el,box:b,pad:1.06});
const FLAT=cam(),CLOSE=cam(box(-.085,.055,.04,.05),40,-24),HIGH=cam(box(-.17,.17,.11,.07),24,-20),SEC={az:-84,el:9,box:[[-.02,.022,-.066],[.02,.108,.066]],pad:1.02};

export const MODEL="dykking-drakt-glidelas";
export const TOOLS=["Ny glidelås, riktig lengde og type for drakta","Lim for materialet, rens og sandpapir","Hårføner, saks, pensel, rulle eller rundt skaft og tusj","38 mm gummiteip til innsiden","En form eller flate å jobbe over, hansker og god lufting"];
export const WARNING="Dette er normalt en verkstedjobb. Glidelåsen er en av de dyreste delene av drakta, skjøten må være helt tett, og feil kan gi stor lekkasje, kulde og tap av oppdrift under vann. En skjevt limt lås kan også gjøre drakta vanskeligere å reparere etterpå.";
export const STEPS=[
  {id:"g1",name:"Se tann for tann",short:"Se etter skade",section:"Tilstand og stell",have:[...SUIT,...SHELL,"Skadde tenner","Rift","Salt","Lupe","Lupeglass"],in:together(["Lupe","Lupeglass"],{from:[-.12,0,0],at:[0,.8]}),hold:4,cam:FLAT,
    tag:[only("Skadde tenner","Bøyde tenner",[-.036,.009,-.008]),only("Skadde tenner","Tenner mangler",[.043,.006,.004]),only("Rift","Frynset bånd",[.03,.003,.019])],
    gjor:"Dra låsen ut og se tann for tann og langs båndet. Skjeve eller manglende tenner, sprekker, frynser, knekk og en glider som hugger, er varsler.",hvorfor:"En skadet lås tetter ikke, og den kan gå fra litt fukt til åpen lekkasje.",sjekk:"Salt og sand kan skylles bort. Skader kan ikke.",feil:"Tvinge en glider som står fast.",kilde:"YKK SEA",parts:"glidelas-messing"},
  {id:"g2",name:"Bekreft at det er låsen",short:"Såpetest",have:[...SUIT,...ZIP,"Såpeskum","Lekkbobler"],in:[{part:"Såpeskum",from:[0,.04,0],at:[0,.3]},{part:"Lekkbobler",from:[0,-.01,0],at:[.4,1]}],hold:3.6,cam:CLOSE,
    tag:[only("Lekkbobler","Her lekker det",[.012,.022,.001],[.8,1])],
    gjor:"Lukk låsen, sett lett luft på drakta og stryk såpevann over låsen. Bobler viser hvor den lekker.",hvorfor:"Vått på brystet kan også komme fra en ventil eller en mansjett.",sjekk:"Se også ved begge endestoppene.",feil:"Anta at det er låsen.",kilde:"DANT",parts:"lekkasjetester"},
  {id:"g3",name:"Messinglås: rens og voks utenpå",short:"Voks",have:[...SUIT,...ZIP,"Voks","Voksstripe"],path:[{part:"Voks",points:[[0,0,0],[.19,0,0],[.02,0,0],[.21,0,0]],at:[.05,.85]}],in:[{part:"Voksstripe",from:[0,0,0],at:[.6,.7]}],hold:3.4,cam:FLAT,
    tag:[only("Voks","Tynt, utenpå, lukket lås",[-.11,.028,0],[0,.05])],
    gjor:"Er det bare skitt eller manglende voks: skyll, tørk, lukk låsen og stryk tynt med voks utenpå tennene. Test igjen.",hvorfor:"Ofte er det nok. Tykke klumper og spray samler sand som sliter på tennene.",sjekk:"Glideren går lett, uten å hugge.",feil:"Voks på innsiden, eller mye voks.",kilde:"YKK",parts:"glidelasvoks"},
  {id:"g4",name:"Plastlås: annet stell",short:"Plastlås",have:[...SUIT,"Bånd","Endestopp","Plasttenner","Plastglider","Plasttrekk","Børste","Børstehår","Salt"],path:together(["Børste","Børstehår"],{points:[[0,0,0],[.06,0,0],[.03,0,0],[.11,0,0],[.08,0,0],[.17,0,0]],at:[.05,.9]}),out:[{part:"Salt",to:[0,0,.06],at:[.3,.85]}],hold:3.6,cam:FLAT,
    tag:[only("Plasttenner","Plastlås, tette ledd",[.05,.006,0]),only("Børstehår","Myk børste og mildt såpevann",[-.09,.012,0],[0,.05])],
    gjor:"Rengjør med mildt såpevann og en myk børste, og tørk. Smør bare endestoppene, med middelet produsenten oppgir, og tørk bort overskuddet.",hvorfor:"Feil smøring kan skade tetteleppene.",sjekk:"Ingen sand mellom leddene.",feil:"Voks, spray eller løsemidler på en plastlås.",kilde:"SAN",parts:"glidelas-plast"},
  {id:"g5",name:"Skadet lås: ikke dykk med den",short:"Skadet",have:[...SUIT,...SHELL,"Skadde tenner","Rift"],glow:["Rift"],cam:CLOSE,tag:[only("Rift","Ikke teip, lim eller tettemasse",[.012,.004,.018])],
    gjor:"Er tenner eller bånd skadet, dykker du ikke i drakta før den er reparert.",hvorfor:"Det finnes ingen trygg nødreparasjon av en tett glidelås.",sjekk:"Merk drakta, så ingen andre tar den i bruk.",feil:"Teip, lim eller tettemasse over en skadet lås.",kilde:"YKK",parts:"glidelas-messing"},

  {id:"s1",name:"Slik tetter tennene",short:"Snittet",section:"Slik tetter låsen (snitt, forstørret)",have:[...CUT,"Vann","Luft"],
    in:[...together(LEFT,{from:[0,0,-.03],at:[.05,.6]}),...together(RIGHT,{from:[0,0,.03],at:[.05,.6]}),{part:"Vann",from:[0,.04,0],at:[.65,.9]},{part:"Luft",from:[0,-.03,0],at:[.65,.9]}],hold:4,cam:SEC,
    tag:[only("Snitt tann V","Tann: klemme av metall",[0,.079,-.022]),only("Snitt bånd H","Gummierte kanter presses sammen",[0,.062,.004]),only("Vann","Vannet stopper her",[0,.105,.034]),only("Luft","Luften blir inne",[0,.018,-.022])],
    gjor:"Hver tann klemmer rundt kanten på et gummiert bånd. Når glideren drar tennene sammen, presses de to gummikantene tett mot hverandre over hele lengden.",hvorfor:"Tettheten ligger i gummien. Tennene holder trykket på den.",sjekk:"Lukk alltid helt til endestoppet.",note:"Snittet er forenklet og viser prinsippet.",parts:"glidelas-messing"},
  {id:"s2",name:"Én svak tann åpner en kanal",short:"Lekk",have:[...CUT,"Lekkstråle"],off:{...apart(RIGHT,[0,0,.009]),"Lekkstråle":[0,0,.0045]},path:[{part:"Lekkstråle",points:[[0,0,0],[0,-.03,0],[0,-.06,0]],at:[.2,.9]}],hold:3.4,cam:SEC,
    tag:[only("Snitt tann H","Bøyd eller manglende tann",[0,.079,.03])],
    gjor:"Mangler en tann eller er den bøyd, klemmes ikke kantene sammen akkurat der, og vannet går gjennom.",hvorfor:"Én feil er nok til at drakta lekker.",feil:"Tro at en liten skade tetter seg under trykk.",parts:"glidelas-messing"},

  {id:"b1",name:"Varm, og løsne den gamle",short:"Løsne",section:"Bytte glidelås steg for steg",have:[...SUIT,...ZIP,"Gammelt lim",...GUN],
    in:together(GUN,{from:[-.04,.06,.03],at:[0,.15]}),path:together(GUN,{points:[[0,0,0],[.2,0,0],[.08,0,0],[.24,0,0]],at:[.15,.6]}),out:together(ZIP,{to:[0,.075,0],at:[.6,1]}),morph:shape(ZIP,0,1,[.55,1]),hold:4,cam:HIGH,
    tag:[only("Føner munn","Lun varme, litt om gangen",[-.065,.04,.02],[.1,.55]),only("Gammelt lim","Gammelt lim",[.04,.002,.02],[.85,1])],
    gjor:"Varm limet forsiktig med hårføner og løsne låsen litt om gangen. Sprett eventuelle sømmer først.",hvorfor:"Varmen mykner limet, så stoffet ikke rives.",sjekk:"Stoffet er helt, uten avrevne belegg.",feil:"Rive hardt, eller varme så stoffet tar skade.",kilde:"BSAC",parts:"glidelas-messing"},
  {id:"b2",name:"Sitter båndet fast: skjær ut tennene",short:"Skjær ut",have:[...SUIT,...ZIP,...SAKS],in:together(SAKS,{from:[0,.05,.05],at:[0,.2]}),path:together(SAKS,{points:[[0,0,0],[.12,0,0],[.24,0,0]],at:[.2,.75]}),out:together(["Tenner","Endestopp","Glider","Trekk"],{to:[0,.07,0],at:[.75,1]}),hold:3.6,cam:HIGH,
    tag:[only("Bånd","Det gamle båndet blir liggende",[.05,.001,-.018],[.85,1])],
    gjor:"Går det ikke å løsne båndet uten å skade drakta, kan du skjære ut tennene og lime den nye låsen oppå det gamle båndet.",hvorfor:"Det er bedre å bygge på et fast bånd enn å rive i stoffet.",sjekk:"Det gamle båndet sitter fast overalt.",feil:"Skjære i draktstoffet.",kilde:"BSAC",parts:"glidelas-messing"},
  {id:"b3",name:"Puss og rens skjøteflaten",short:"Puss",have:[...SUIT,"Gammelt lim","Matt felt",...SAND],in:[{part:"Matt felt",from:[0,0,0],at:[.7,.8]}],path:together(SAND,{points:[[0,0,0],[.05,0,0],[.02,0,-.04],[.14,0,-.04],[.1,0,0],[.19,0,0]],at:[0,.75]}),out:[{part:"Gammelt lim",to:[0,-.004,0],at:[.7,.8]}],hold:4,cam:FLAT,
    tag:[only("Matt felt","Jevnt, matt og rent",[.06,.002,-.02],[.85,1])],
    gjor:"Puss drakta der låsen skal ligge, og puss endene så de er glatte. Tørk av med løsemiddelet limet oppgir.",hvorfor:"Rester og glans gir svake punkter, mest i endene.",sjekk:"Ingen klumper av gammelt lim.",feil:"Pusse hull i stoffet.",kilde:"BSAC",parts:"draktlim"},
  {id:"b4",name:"Merk midten og prøv den nye",short:"Merk",have:[...SUIT,...ZIP,"Matt felt","Midtmerke"],off:apart(ZIP,[0,.05,0]),in:[...together(ZIP,{from:[0,.06,0],at:[0,.6]}),{part:"Midtmerke",from:[0,0,0],at:[.7,.8]}],hold:3.4,cam:cam(box(-.17,.17,.07,.075),34,-16),
    tag:[only("Midtmerke","Midten av åpningen",[0,.002,.04])],
    gjor:"Merk midten på åpningen og midten på den nye låsen, og hold den over for å se at lengden stemmer.",hvorfor:"Legger du fra merket, blir det ikke strekk i den ene enden.",sjekk:"Endestoppene treffer begge endene.",feil:"Måle bare fra den ene enden.",kilde:"BSAC",parts:"glidelas-messing"},
  {id:"b5",name:"Tre tynne strøk på låsen",short:"Lim låsen",have:[...SUIT,...ZIP,"Matt felt","Midtmerke","Lim lås",...BRUSH,...UR],off:apart([...ZIP,"Lim lås",...BRUSH],[0,.06,0]),
    wipe:[{part:"Lim lås",at:[.05,.8]}],path:together(BRUSH,{points:stroke(0,.2),at:[.05,.8]}),spin:[{part:"Viser",axis:[0,0,1],turns:1,at:[.3,1]}],hold:4,cam:cam(box(-.17,.23,.11,.11),38,-14),
    tag:[only("Lim lås","Limsiden, vist opp",[.09,.062,.02],[.85,1])],
    gjor:"Stryk tre tynne strøk på båndet. La hvert strøk bli berøringstørt før neste.",hvorfor:"Tynne lag blir sterke og sitter jevnt.",sjekk:"Hele bredden er dekket, uten dammer.",feil:"Ett tykt strøk.",note:"BSAC oppgir ingen tider. Les dem på limet ditt.",kilde:"BSAC",parts:"draktlim"},
  {id:"b6",name:"Tre strøk på drakta, i korte lengder",short:"Lim drakta",have:[...SUIT,"Matt felt","Midtmerke","Lim drakt",...BRUSH,"Tube","Tut"],wipe:[{part:"Lim drakt",at:[.05,.9]}],path:together(BRUSH,{points:stroke(0,.23,14),at:[.05,.9]}),hold:4,cam:FLAT,
    tag:[only("Lim drakt","En kort lengde om gangen",[-.11,.002,-.02],[.9,1])],
    gjor:"Stryk limet på drakta i korte lengder, tre strøk, med tørk mellom hvert.",hvorfor:"Korte lengder gjør at du rekker å jobbe mens limet er riktig.",sjekk:"Ingen bare felt nær endene.",feil:"Lime hele åpningen og så få dårlig tid.",kilde:"BSAC",parts:"draktlim"},
  {id:"b7",name:"Legg an fra én ende",short:"Legg an",have:[...SUIT,...ZIP,"Matt felt","Midtmerke","Lim drakt"],morph:shape(ZIP,1,1),in:together(ZIP,{from:[0,.06,0],at:[.1,.8]}),hold:3.6,cam:HIGH,
    tag:[only("Endestopp","Først denne enden",[-.155,.008,0],[.85,1])],
    gjor:"Sett den ene enden nøyaktig på plass, og hold resten løftet. Ikke press før den sitter riktig.",hvorfor:"Kontaktlim tar med en gang, og kan knapt flyttes etterpå.",sjekk:"Enden er midt i åpningen og rett.",feil:"Legge hele låsen ned på en gang.",kilde:"BSAC",parts:"glidelas-messing"},
  {id:"b8",name:"Senk den gradvis",short:"Senk",have:[...SUIT,...ZIP,"Lim drakt","Midtmerke"],morph:shape(ZIP,1,0,[.1,.9]),hold:3.6,cam:HIGH,tag:[only("Midtmerke","Merket skal møte merket",[0,.002,.033])],
    gjor:"Brett resten tilbake og senk låsen gradvis ned langs åpningen. Se at den ligger midt hele veien og at midtmerkene treffer.",hvorfor:"Slik unngår du folder og skjevheter.",sjekk:"Lik avstand til stoffkanten på begge sider.",feil:"Strekke båndet så det drar seg sammen etterpå.",kilde:"BSAC",parts:"glidelas-messing"},
  {id:"b9",name:"Press fra midten og ut",short:"Press",have:[...SUIT,...ZIP,...ROLL],path:together(ROLL,{points:[[0,0,0],[.15,0,0],[0,0,0],[-.15,0,0],[0,0,0],[0,0,-.04],[.15,0,-.04],[-.15,0,-.04],[0,0,-.04]],at:[0,.95]}),hold:4,cam:cam(box(-.17,.17,.09,.075),40),
    tag:[only("Rull hjul","Rundt skaft eller rulle",[0,.02,.02],[0,.02])],
    gjor:"Press hardt med et rundt skaft eller en rulle, fra midten og ut mot endene, på begge sider av tennene.",hvorfor:"Trykket gir kontakt og presser ut luft.",sjekk:"Kantene ligger ned helt ut i endene.",feil:"Rulle over selve tennene.",kilde:"BSAC",parts:"draktrulle"},
  {id:"b10",name:"Teip over skjøten fra innsiden",short:"Teip",have:[...SUIT,...ZIP,"Teip V","Teip H"],in:[{part:"Teip V",from:[0,.04,-.03],at:[.05,.5]},{part:"Teip H",from:[0,.04,.03],at:[.45,.9]}],hold:3.4,cam:FLAT,
    tag:[only("Teip H","38 mm gummiteip",[.05,.004,.03],[.9,1])],
    gjor:"Legg 38 mm gummiteip over hver side av skjøten, med tre tynne strøk lim på samme måte.",hvorfor:"Teipen dekker overgangen mellom bånd og drakt.",sjekk:"Teipen ligger uten bobler og går forbi begge endene.",feil:"Teip som går inn over tennene.",kilde:"BSAC",parts:"sometape"},
  {id:"b11",name:"Fjern tråder før du vokser",short:"Tråder",have:[...SUIT,...ZIP,"Teip V","Teip H","Tråder",...SAKS],path:together(SAKS,{points:[[0,0,0],[.11,0,0],[.22,0,0]],at:[.1,.7]}),out:[{part:"Tråder",to:[0,.02,0],at:[.7,.9]}],hold:3.4,cam:CLOSE,
    tag:[only("Tråder","Lo og løse tråder",[-.033,.008,.01],[0,.6])],
    gjor:"Klipp av lo og tråder, og brenn forsiktig bort det som står igjen, før noe voks kommer på.",hvorfor:"Tråder i tennene gjør at låsen ikke lukker tett.",sjekk:"Dra glideren sakte og se at ingenting fanges.",feil:"Brenne tråder etter at låsen er vokset, eller med løsemiddeldamp i rommet.",kilde:"BSAC",parts:"glidelas-messing"},
  {id:"b12",name:"La det herde, og test",short:"Test",have:[...SUIT,...ZIP,"Teip V","Teip H","Såpeskum",...UR],spin:[{part:"Viser",axis:[0,0,1],turns:3,at:[0,.6]}],in:[{part:"Såpeskum",from:[0,.04,0],at:[.65,.95]}],hold:4,cam:cam(box(-.17,.23,.05,.11),38,-12),
    tag:[only("Ur","Full herdetid",[.2,.03,.1]),only("Såpeskum","Ingen bobler som vokser",[0,.012,0],[.9,1])],
    gjor:"La drakta ligge i ro hele herdetiden. Trykktest den, eller få verkstedet til å gjøre det, og prøv på grunt vann før et vanlig dykk.",hvorfor:"Feil viser seg ofte i endene.",sjekk:"Såp begge endestoppene spesielt godt.",feil:"Første prøve på et dypt eller kaldt dykk.",kilde:"BSAC DANT",parts:"lekkasjetester"}
];
export const BLOCKS=[
  {title:"Kan du gjøre det selv?",text:"Britiske dykkere har en veiledning som regner det som noe som kan læres. Da må du ha limt mansjetter med godt resultat, ha en form å jobbe over, riktig lim og god lufting, og tåle at drakta må til verksted hvis det ikke går. Gjør det ikke på en drakt med garanti, på en tynn pustende drakt uten erfaring, eller på en plastlås med egen monteringsmåte. Stegene over følger den veiledningen. Den oppgir ingen tider, så les dem på limet."},
  {title:"Slik gjør verkstedet det",list:["Varmer og tar ut","Sliper og renser","Merker midten","Limer i tynne lag","Legger ny lås fra midten","Ruller og teiper inni"],text:"Det gamle limet løsnes med varme, eventuelle sømmer sprettes, og den nye låsen limes inn uten spenninger. Be om trykktest før du henter drakta."}
];
