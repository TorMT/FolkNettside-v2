// The neck seal: glued latex, neoprene that folds in, silicone on a ring system, and trimming.
const only=(part,text,pos,show)=>({part,text,pos,show});
const SUIT=["Matte","Rutenett","Skuldre","Halslinning","Skuldersømmer"],PLATE=[...SUIT,"Plate"];
const BRUSH=["Pensel bust","Pensel holk","Pensel skaft"],ROLL=["Rull hjul","Rull gaffel","Rull skaft"],UR=["Ur","Urmerker","Viser"],SAKS=["Saks blad","Saks grep"],TOOL=["Verktøy","Verktøy grep"];
const together=(parts,move)=>parts.map(part=>({part,...move}));
/* Moves for a tool that goes round a circle of radius r, from where it stands at the front. */
const circle=(r,from=0,to=1,n=24)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)*Math.PI*2;return [Math.sin(a)*r,0,(Math.cos(a)-1)*r]});
const box=(x=.13,y0=-.05,y1=.1,z=.11)=>[[-x,y0,-z],[x,y1,z]];
const cam=(b=box(),el=34,az=-20)=>({az,el,box:b,pad:1.08});

export const MODEL="dykking-drakt-hals";
export const TOOLS=["Ny mansjett, eller ringsystemets mansjett i riktig størrelse","Flat plate eller ring til å holde halsåpningen plan","Lim og rens for materialet, pensel, rulle og sandpapir","Tusj, saks og klut","Hansker og god lufting"];
export const WARNING="En for stram halsmansjett kan trykke på halspulsårene. Får du svimmelhet, forvirring, synsforstyrrelser eller blir blek, ta drakta av. Halsen er vanskeligere å lime enn håndleddet.";
export const STEPS=[
  {id:"k1",name:"Vreng overdelen og støtt åpningen",short:"Plate",section:"Halsmansjett i lateks, limt",have:[...PLATE],in:[{part:"Plate",from:[0,-.01,.2],at:[.15,.8]}],hold:3.4,cam:cam(box(.19,-.09,.04,.13),44),
    tag:[only("Plate","Flat plate eller ring under åpningen",[0,-.004,.05],[.8,1]),only("Halslinning","Halsåpningen",[.05,.001,-.048])],
    gjor:"Vreng overdelen og sett en flat ring eller plate i halsåpningen, så skjøten ligger plan. Ta av den gamle mansjetten på samme måte som på håndleddet.",hvorfor:"Halsen er en bred, buet skjøt som må holdes plan.",sjekk:"Ingen rynker i stoffet rundt åpningen.",feil:"Lime med skuldrene hengende fritt.",kilde:"NRS DUI",parts:"mansjettform"},
  {id:"k2",name:"Legg på prøve og merk fire punkter",short:"Merk",have:[...PLATE,"Mansjett","Merker"],in:[{part:"Mansjett",from:[0,.13,0],at:[0,.55]},{part:"Merker",from:[0,0,0],at:[.7,.8]}],hold:3.4,cam:cam(box(.13,-.04,.12,.11),40),
    tag:[only("Merker","Klokken 12, 3, 6 og 9",[0,.005,.103]),only("Mansjett","Vid kant mot drakta, smal mot halsen",[-.03,.075,.048])],
    gjor:"Legg den nye mansjetten på plass tørt. Se at den vender riktig vei, og merk klokken 12, 3, 6 og 9 på både mansjett og drakt.",hvorfor:"Merkene gjør at den havner sentrert når limet først tar.",sjekk:"Lik overlapp hele veien rundt.",feil:"Mansjetten sitter forskjøvet og strammer skjevt.",kilde:"DUI SIG",parts:"halsmansjett-lateks"},
  {id:"k3",name:"Matte og rense begge flater",short:"Matte",have:[...PLATE,"Matt felt","Merker","Sandpapir","Slipekloss"],
    in:[{part:"Matt felt",from:[0,0,0],at:[.7,.85]}],path:together(["Sandpapir","Slipekloss"],{points:circle(.087,-.22,.22).concat(circle(.087,.22,0)),at:[0,.8]}),hold:4,cam:cam(box(.12,-.02,.04,.11),46),
    tag:[only("Matt felt","Matt felt, like bredt som overlappen",[-.07,.003,.052])],
    gjor:"Puss limflaten på drakta og på mansjetten forsiktig matt. Tørk av med rensen limet oppgir, og la det dampe av.",hvorfor:"Lim fester dårlig på glatte og fete flater.",sjekk:"Ingen blanke flekker igjen.",feil:"Pusse utenfor limfeltet.",kilde:"NRS DUI",parts:"draktlim"},
  {id:"k4",name:"Lim begge flater, tynt",short:"Lim",have:[...PLATE,"Matt felt","Merker","Mansjett","Lim krage","Lim mansjett",...BRUSH,"Tube","Tut"],off:{Mansjett:[0,.13,0],"Lim mansjett":[0,.13,0]},
    wipe:[{part:"Lim krage",at:[.05,.55]},{part:"Lim mansjett",at:[.6,.95]}],path:together(BRUSH,{points:circle(.087,0,1,36),at:[.05,.55]}),hold:4.4,cam:cam(box(.14,-.04,.19,.12),32),
    tag:[only("Lim krage","Lim på drakta",[-.075,.002,.048]),only("Lim mansjett","Lim under kanten på mansjetten",[.08,.131,.038],[.9,1])],
    gjor:"Stryk tynne, jevne lag på drakta og på undersiden av mansjetten. La hvert strøk tørke så lenge limet krever.",hvorfor:"Tynne lag slipper ut løsemiddelet og blir sterke.",sjekk:"Hele feltet er dekket.",feil:"Tykt lag som fortsatt er vått inni.",note:"DUI bruker tre strøk av sitt eget lim på mansjetter. Antall og tid står på ditt lim.",kilde:"NRS DUI",parts:"draktlim"},
  {id:"k5",name:"Senk den rett ned etter merkene",short:"Legg på",have:[...PLATE,"Merker","Mansjett","Lim krage"],in:[{part:"Mansjett",from:[0,.11,0],at:[.1,.85]}],hold:3.6,cam:cam(box(.13,-.04,.12,.11),30),
    tag:[only("Merker","Treff alle fire merkene",[0,.005,.104])],
    gjor:"Vent til limet er klart. Sett ned ved klokken 12 først, så 6, 3 og 9, og fyll til slutt mellomrommene.",hvorfor:"Fire faste punkter fordeler gummien likt.",sjekk:"Ingen folder og ingen bulker.",feil:"Starte på ett sted og dra gummien rundt, så folden samler seg til slutt.",kilde:"DUI SIG",parts:"halsmansjett-lateks"},
  {id:"k6",name:"Rull hele veien rundt",short:"Rull",have:[...PLATE,"Mansjett",...ROLL],path:together(ROLL,{points:circle(.089,0,1,36),at:[.05,.95]}),hold:4,cam:cam(box(.14,-.02,.1,.12),40),
    tag:[only("Rull hjul","Hardt trykk mot platen",[0,.018,.09],[0,.05])],
    gjor:"Rull hardt med små drag fra innerkanten og ut, hele veien rundt.",hvorfor:"Trykket gir kontakt og presser ut luften.",sjekk:"Ytterkanten ligger ned overalt.",feil:"Hoppe over stykket du ikke ser godt.",kilde:"NRS DUI",parts:"draktrulle"},
  {id:"k7",name:"Forsegl, la herde og test",short:"Herd",have:[...PLATE,"Mansjett","Herdet kant",...UR],spin:[{part:"Viser",axis:[0,0,1],turns:3,at:[0,.8]}],in:[{part:"Herdet kant",from:[0,0,0],at:[.7,.85]}],hold:4,cam:cam([[-.13,-.09,-.11],[.21,.11,.14]],30),
    tag:[only("Ur","Full styrke tar tid",[.17,-.015,.125]),only("Herdet kant","Forseglet kant",[-.07,.005,.068])],
    gjor:"Forsegl kanten hvis limet sier det, og la drakta ligge i ro til limet er ferdig herdet. Test tettheten på land og så på grunt vann.",hvorfor:"En halsskjøt som slipper under vann, fyller drakta fort.",sjekk:"NRS oppgir for Aquaseal med Cotol minst 4 timer før belastning, uten Cotol 8 til 12 timer, og 24 timer for forseglet kant.",feil:"Henge drakta etter mansjetten mens limet herder.",kilde:"NRS DUI",parts:"draktlim"},

  {id:"p1",name:"Brett neoprenmansjetten innover",short:"Neopren: brett",section:"Halsmansjett i neopren",have:[...SUIT,"Neopren snitt","Halsform"],morph:[{part:"Neopren snitt",from:1,to:0,at:[.15,.85]}],hold:3.8,cam:cam(box(.11,-.03,.13,.08),14,0),
    tag:[only("Neopren snitt","Minst 5 cm brettet inn",[-.056,.06,0],[.85,1]),only("Halsform","Halsen",[0,.1,.05])],
    gjor:"Brett toppen av mansjetten inn og ned mot halsen, minst 5 cm. Figuren viser halve mansjetten.",hvorfor:"Det er bretten som ligger an mot huden og tetter.",sjekk:"Bretten er like dyp hele veien rundt.",feil:"For lite brettet inn, så vannet går rett forbi.",kilde:"NDN",parts:"halsmansjett-neopren"},
  {id:"p2",name:"Ingen folder og ikke noe hår",short:"Neopren: sjekk",have:[...SUIT,"Neopren","Halsform"],cam:cam(box(.11,-.03,.11,.09),30,-10),tag:[only("Neopren","Glatt hele veien, også bak",[-.045,.072,.038])],
    gjor:"Kjenn rundt hele halsen at bretten ligger glatt, uten folder, hår eller hettekant imellom. Få en makker til å se bak.",hvorfor:"Hver fold er en vei inn for vannet.",sjekk:"Makkeren ser en jevn kant.",feil:"Hetta stukket inn under mansjetten.",note:"Skal en neoprenmansjett byttes og den er sydd og teipet, lever drakta til verksted.",kilde:"NDN",parts:"halsmansjett-neopren"},

  {id:"q1",name:"Ta ut låseringen",short:"Ring: av",section:"Silikonmansjett i ringsystem (Si Tech Quick Neck)",have:[...SUIT,"Halsring","Silikonmansjett","Låsering"],
    out:[{part:"Låsering",to:[0,.11,0],at:[.2,.6]},{part:"Silikonmansjett",to:[0,.12,0],at:[.5,1]}],hold:3.6,cam:cam(box(.12,-.01,.2,.1),24),tag:[only("Halsring","Ringen i drakta",[-.095,.012,.03]),only("Låsering","Låseringen",[.085,.12,.02],[.7,1])],
    gjor:"Hold i mansjetten, bøy ringen i drakta litt opp og dra til låseringen løsner.",hvorfor:"Systemet byttes uten lim. Drakta må ha halsringen fra før.",sjekk:"Se etter sand og skade i sporet.",feil:"Spisse negler i silikonen.",note:"Neck Tite fra samme produsent åpnes med verktøy.",kilde:"QN NT",parts:"ringsystem-hals"},
  {id:"q2",name:"Legg i den nye mansjetten",short:"Ring: ny",have:[...SUIT,"Halsring","Silikonmansjett","Låsering"],in:[{part:"Silikonmansjett",from:[0,.12,0],at:[0,.45]},{part:"Låsering",from:[0,.17,0],at:[.45,.9]}],off:{"Låsering":[0,.05,0]},hold:4,cam:cam(box(.12,-.01,.2,.1),24),
    tag:[only("Låsering","Låseringen inni, over sporet",[.085,.06,.02],[.9,1]),only("Halsring","Sporet i halsringen",[-.09,.008,.035])],
    gjor:"Legg låseringen inni mansjetten og brett omtrent 1,5 cm over ringen. Legg det på halsringen med låseringen over sporet.",hvorfor:"Låseringen klemmer mansjetten fast i sporet.",sjekk:"Riktig størrelse, og ikke vrengt.",feil:"Feil størrelse, eller vrengt mansjett.",kilde:"QN",parts:"silikonmansjett"},
  {id:"q3",name:"Trykk låseringen ned rundt hele",short:"Ring: klikk",have:[...SUIT,"Halsring","Silikonmansjett","Låsering",...TOOL],path:together(TOOL,{points:circle(.087,0,1,36),at:[.3,.95]}),in:[{part:"Låsering",from:[0,.03,0],at:[0,.3]}],hold:4,cam:cam(box(.13,-.01,.1,.14),36),
    tag:[only("Verktøy","Trykk på flatt underlag",[0,.02,.09],[0,.3])],
    gjor:"Sett ringen på et flatt underlag og trykk låseringen ned i sporet med verktøyet. Dra forsiktig i mansjetten etterpå.",hvorfor:"Et lite stykke utenfor sporet kan løsne når du kler på deg.",sjekk:"Kanten utenfor sporet er jevn, 1,5 til 2 cm, hele veien. Se over ringen før hvert dykk.",feil:"Pakke drakta så ringen blir vridd. Pakk den flatt, og bruk talkum på silikonen.",kilde:"QN NT",parts:"ringsystem-hals"},

  {id:"tr1",name:"Prøv før du klipper",short:"Trim: prøv",section:"Trimme en ny mansjett",have:[...SUIT,"Mansjett","Riller","Halsform","Hode"],glow:["Riller"],cam:cam(box(.11,-.04,.2,.09),14,-24),
    tag:[only("Riller","Trimlinjene",[-.04,.072,.042]),only("Hode","La den sitte noen minutter",[0,.19,.05])],
    gjor:"Ta på mansjetten og la den sitte noen minutter. Trim bare hvis den er for stram.",hvorfor:"Det du klipper bort, kan du ikke sette på igjen.",sjekk:"Snu på hodet og bøy deg. Du skal puste og svelge uten trykk.",feil:"Trimme før første prøve.",kilde:"SANTIM DANN",parts:"halsmansjett-lateks"},
  {id:"tr2",name:"Klipp én ring om gangen",short:"Trim: klipp",have:[...PLATE,"Trimmet mansjett","Avklipp","Riller",...SAKS],in:together(SAKS,{from:[0,.06,.06],at:[0,.2]}),path:together(SAKS,{points:circle(.0567,0,.45),at:[.25,.7]}),out:[{part:"Avklipp",to:[0,.07,0],at:[.72,1]}],hold:3.6,cam:cam(box(.13,-.03,.16,.1),24),
    tag:[only("Avklipp","Én ring, omtrent 5 mm",[-.045,.149,.033],[.9,1])],
    gjor:"Klipp langs én rille med skarp saks, i lange og jevne klipp. Prøv igjen før du tar neste ring.",hvorfor:"Et hakk i kanten blir starten på en rift.",sjekk:"Kanten er glatt hele veien rundt.",feil:"Klippe flere ringer på en gang.",note:"Santi oppgir én ring på 5 mm om gangen. Silikon trimmes med skarp saks langs trimlinjene. Følg produsenten.",kilde:"SANTIM SIS NRS",parts:"halsmansjett-lateks"},
  {id:"tr3",name:"For stram hals er farlig",short:"For stram",have:[...SUIT,"Mansjett","Halsform","Hode"],cam:cam(box(.11,-.04,.2,.09),10,0),tag:[only("Mansjett","Trykk mot halspulsårene",[-.055,.075,.02])],
    gjor:"Blir du svimmel eller uvel, få mansjetten vekk fra halsen med en gang. Prøv en trimmet mansjett på land før du dykker med den.",hvorfor:"Trykk mot halsen kan senke puls og blodtrykk. DAN nevner svimmelhet, forvirring, synsforstyrrelser, blekhet og besvimelse.",sjekk:"Ingen røde, dype merker eller trykk i hodet etter prøven.",feil:"Regne med at den gir seg i vannet.",kilde:"DANN",parts:"halsmansjett-lateks"}
];
export const BLOCKS=[
  {title:"Lateks, neopren eller silikon",head:["Type","Bytte","Stell"],rows:[["Lateks, limt","Lim over en plate. Kan trimmes.","Skyll, tørk, unna sol og olje. Sprekker med alderen."],["Neopren","Ofte sydd og teipet. Verksted.","Brettes inn i bruk."],["Silikon med ring","Byttes uten lim og verktøy i mange systemer.","Kan ikke limes eller lappes. Unna negler og ringer."]]},
  {title:"Lim en ring inn i drakta",text:"Å sette inn halsring i en drakt som ikke har det, krever varmeaktivert lim, varme og teip over skjøten. Si Tech beskriver det for verksteder og drevne brukere. Lever det til verksted om du er i tvil."}
];
