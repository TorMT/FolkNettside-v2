// Dry gloves: the rings, the equalisation tube, putting them on, a torn glove and the repair.
export const MODEL="dykking-drakt-hansker";
export const TOOLS=["Hanskesystemet og ringene som passer drakta","O-ringer i riktig størrelse, og smøringen produsenten oppgir","Lofri klut","Lim for hanskematerialet, om du skal lappe"];
const HULL=["Erme","Myk ring","Stiv ring","Mansjett"],GLOVE=["Hanskering","O-ring","Spennring","Hanske"];
const only=(part,text)=>({part,text});
const cam=(fit,extra)=>({az:-22,el:20,pad:1.08,fit,...extra});

export const STEPS=[
  {id:"c1",name:"Sett ringen i ermet",short:"Ring i ermet",have:[...HULL],in:[{part:"Stiv ring",from:[.13,0,0],at:[.15,.8]},{part:"Mansjett",from:[.13,0,0],at:[.15,.8]}],hold:3.4,
    cam:cam(["Myk ring","Stiv ring","Mansjett"],{pad:1.7,shift:[.02,0,0]}),tag:[only("Myk ring","Blir sittende i drakta"),only("Stiv ring","Ny ring, med mansjetten i")],
    sjekk:"Mansjetten ligger rett i den stive ringen, uten folder.",kilde:"QCS ANT",parts:"ringsystem-handledd",gjor:"Bytt den stive ringen foran i ermet med ringen som hører til hanskesystemet, med mansjetten i. Den myke ringen som er limt i drakta, blir sittende.",hvorfor:"Da får du en løs hanske som låses til drakta, og mansjetten tetter fortsatt.",feil:"Fjerne den limte ringen, eller dykke uten mansjett der systemet krever det.",note:"Noen systemer klemmer i stedet en ring rett inn i ermet."},
  {id:"c2",name:"Sett hansken på hanskeringen",short:"Hanske på ring",have:[...GLOVE],
    in:[{part:"Spennring",from:[.2,.09,0],at:[.4,.9]},{part:"Hanske",from:[.16,0,0],at:[0,.6]},{part:"O-ring",from:[-.05,0,0],at:[.2,.5]}],hold:4,cam:cam(GLOVE,{az:-10,pad:1.2}),
    tag:[only("Hanskering","Hanskering"),only("Spennring","Låsering"),only("Hanske","Hanske")],
    sjekk:"Trekk i hansken. Ingenting skal flytte seg.",kilde:"KUB ANT",parts:"torrhansker",gjor:"Legg låseringen inni hansken, brett kanten over og press den ned i hanskeringen uten folder. Dra hardt i hanske og ring for å prøve.",hvorfor:"En fold lekker, og en løs hanske kan gå av under vann.",feil:"Hoppe over strekkprøven, eller bruke feil ringtykkelse til hanskestoffet.",note:"Noen systemer bruker o-ringer og en dekkring i stedet."},
  {id:"c3",name:"Sjekk o-ringer og spor",short:"O-ring",have:["Hanskering","O-ring","Sandkorn","Vanndråpe"],in:[{part:"Sandkorn",from:[0,.04,0],at:[.2,.45]},{part:"Vanndråpe",from:[-.03,.02,.02],at:[.55,1]}],hold:3.4,
    cam:{az:-58,el:22,d:.48,to:[.03,.03,0]},tag:[only("O-ring","O-ringen"),only("Sandkorn","Ett sandkorn er nok")],
    sjekk:"O-ringen er hel, myk og ligger rett i sporet.",kilde:"KUB ULT",parts:"o-ringer",gjor:"Tørk bort sand og hår og se etter kutt. Smør bare o-ringen tynt med det produsenten oppgir, og hold smøringen unna mansjetten.",hvorfor:"Ett sandkorn kan gi lekkasje.",feil:"Fett overalt, eller en gammel o-ring."},
  {id:"c4",name:"Legg utjevningsslangen",short:"Utjevning",have:["Erme","Stiv ring","Mansjett","Håndledd","Hånd","Hanske","Utjevningsslange","Luft"],ghost:["Erme","Hanske","Mansjett","Stiv ring"],
    in:[{part:"Utjevningsslange",from:[.12,0,0],at:[0,.45]},{part:"Luft",from:[-.09,0,0],at:[.45,1]}],hold:4,cam:{az:0,el:28,pad:1.05,fit:["Utjevningsslange","Hånd"]},
    tag:[only("Utjevningsslange","Slangen går forbi mansjetten"),only("Luft","Luft fra drakta til hansken")],
    sjekk:"Kjenn at enden stikker fram på begge sider av mansjetten.",kilde:"KUB SEA",parts:"torrhansker",gjor:"Tre den lille slangen gjennom mansjetten, så den ligger mot håndleddet og når inn i drakta og ut i hansken.",hvorfor:"Luft må kunne gå fra drakta til hansken. Ellers klemmer hansken hardere jo dypere du er.",feil:"Glemme slangen, eller la enden ligge under mansjetten.",note:"Noen bruker en snor i stedet for slange."},
  {id:"c5",name:"Ta på",have:[...HULL,...GLOVE,"Underhanske","Lås merke"],ghost:["Hanske"],
    in:[{part:"Underhanske",from:[.16,0,0],at:[0,.35]},{part:"Hanske",from:[.22,0,0],at:[.4,.85]},{part:"Hanskering",from:[.22,0,0],at:[.4,.85]},{part:"O-ring",from:[.22,0,0],at:[.4,.85]},{part:"Spennring",from:[.22,0,0],at:[.4,.85]}],hold:4.6,
    cam:{az:-8,el:28,pad:1.05,fit:["Stiv ring","Hanske"],shift:[.02,0,0]},tag:[only("Underhanske","Underhansken først"),only("Lås merke","Merkene mot hverandre")],
    sjekk:"Merkene står mot hverandre, og ringen er helt i lås.",kilde:"ANT VIR",parts:"torrhansker",gjor:"Underhansken først, og hånden gjennom mansjetten. Sjekk slangen. Sett ringene rett mot hverandre og lås til det ikke går lenger.",hvorfor:"Skjeve ringer låser ikke.",feil:"Underhansken kommer i klem i o-ringen eller ringen.",note:"Noen systemer klikkes, andre vris til stopp."},
  {id:"c6",name:"Sjekk tetningen",short:"Sjekk",have:[...HULL,...GLOVE],arrow:{around:"Hanskering",axis:[1,0,0],dir:1,radius:.085},cam:{az:-28,el:20,pad:1.1,fit:["Stiv ring","Hanske"]},
    sjekk:"Ingen underhanske eller slange stikker ut mellom ringene.",kilde:"ANT VIR",parts:"lekkasjetester",gjor:"Se rundt hele ringen at den sitter jevnt, dra i hansken, og prøv på grunt vann først.",hvorfor:"Feil skal finnes mens det er lett å gå opp.",feil:"Første prøve på dypet."},
  {id:"c7",name:"Ta av",have:[...HULL,...GLOVE],in:GLOVE.map(part=>({part,from:[-.12,0,0],at:[.3,1]})),off:Object.fromEntries(GLOVE.map(part=>[part,[.12,0,0]])),arrow:{around:"Stiv ring",axis:[1,0,0],dir:-1,radius:.085},hold:3.4,cam:{az:-18,el:20,pad:1.15,fit:["Stiv ring","Hanske"],shift:[.06,0,0]},
    sjekk:"Se at o-ringen ble sittende.",kilde:"ANT VIR",parts:"torrhansker",gjor:"Hold ringen på draktsiden, knytt neven og lås opp slik manualen sier. Noen vrir hånden mens de dytter fram, andre vrir låseringen tilbake.",hvorfor:"Da drar du ikke hansken eller mansjetten ut av ringene.",feil:"Rive i hanskefingrene."},
  {id:"c8",name:"Hvis hansken ryker",short:"Hull",have:[...HULL,...GLOVE,"Hull","Bobler","Reservehanske"],in:[{part:"Bobler",from:[0,-.04,0],at:[0,1]}],hold:3,cam:{az:-10,el:20,pad:1.05,fit:["Stiv ring","Hanske","Reservehanske","Bobler"]},
    tag:[only("Hull","Hull"),only("Reservehanske","Reservehanske på land")],
    sjekk:"Reservehansken passer på ringen din.",parts:"torrhansker",gjor:"Vis tegn til makkeren, hold armen lavt så luften ikke går ut gjennom hullet, og avslutt dykket kontrollert. Ha reservehanske eller våthanske på land.",hvorfor:"Vann kan gå fra hansken inn i drakta, og hånden blir fort kald. Mansjetten begrenser lekkasjen.",feil:"Fortsette dykket, eller løfte armen så drakta tømmes for luft.",note:"Dette må du øve på i et kurs."},
  {id:"c9",name:"Underhansker",have:["Hanske","Underhanske","Hånd","Stiv ring","Mansjett"],ghost:["Hanske"],cam:{az:0,el:60,pad:1.05,fit:["Hanske"]},tag:[only("Underhanske","Underhanske med luft rundt")],
    sjekk:"Du kan fortsatt kjenne knapper og spenner.",parts:"underhansker",gjor:"Velg underhansker med god plass i fingrene og uten tykke sømmer. Heng dem til tørk etter dykket.",hvorfor:"Trange eller våte underhansker gir kalde hender.",feil:"Så tykke at du ikke får betjent ventiler og spenner."},
  {id:"c10",name:"Stell og finn hull",short:"Stell",have:["Hanske","Hull","Stråle"],in:[{part:"Stråle",from:[0,0,0],at:[.3,.4]}],cam:{az:-10,el:24,pad:1.15,fit:["Hanske","Stråle"]},tag:[only("Stråle","Strålen viser hullet")],
    sjekk:"Fyll hansken med vann og se etter stråler. Tørk den godt før du limer.",kilde:"DANT KUB",parts:"torrhansker",gjor:"Skyll ringer og hansker etter dykket og tørk hanskene med vrangen ut. Ta ringene fra hverandre før lagring. Let etter hull ved å fylle hansken med vann.",hvorfor:"Salt og gammelt fett kan låse ringene.",feil:"Lagre dem koblet sammen."},
  {id:"c11",name:"Lapp et lite hull",short:"Lapp",have:["Hanske","Hull"],cam:{az:-24,el:40,pad:1.3,fit:["Hanske"]},tag:[only("Hull","Lim begge sider")],
    sjekk:"Ingen bobler når hansken fylles med luft og holdes under vann.",kilde:"DANT",parts:"draktlim",
    gjor:"Et lite hull kan limes hvis hanskeprodusenten tillater det. Tørk og rens, vreng hansken, og lim hullet fra begge sider med lim for materialet.",hvorfor:"Lim på begge sider tåler bevegelsen bedre.",feil:"Lime en våt hanske, eller dykke før limet er herdet.",note:"Er hansken stiv, sprukken eller revet ved fingrene, bytt den."}
];
export const BLOCKS=[
  {title:"Fire måter å feste hansken på",text:"Deler fra ulike systemer passer som regel ikke sammen. Finn manualen for ditt.",head:["System","Slik virker det"],
    rows:[["Ringer som klikker (Si Tech Antares)","Stiv ring i ermet med vanlig mansjett og egen ring i hansken. De trykkes sammen."],["Ringer som vris (Si Tech Virgo)","Ringene settes sammen og vris til stopp."],
      ["Ringer med o-ring (Kubi, Waterproof Ultima)","Ring i ermet og ring i hansken, med o-ring mellom. De trykkes sammen."],["Hansker rett på","Ingen ringer. Hansken er fast eller trekkes tett over håndleddet."]]}
];
