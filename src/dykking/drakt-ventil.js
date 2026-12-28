// The valves: how inlet and exhaust work, cut in half, and taking them off, rinsing and fitting them.
const only=(part,text,pos,show)=>({part,text,pos,show});
const together=(parts,move)=>parts.map(part=>({part,...move}));
const apart=(parts,move)=>Object.fromEntries(parts.map(part=>[part,move]));
const GROUND=["Matte","Rutenett"];
const HOLD=[...GROUND,"Stoff snitt","Skive snitt","Mutter snitt"];
const IN=[...HOLD,"Innhus snitt","Sete","Stempel","Knapp snitt","Fjær inn","O-ring snitt","Nippel snitt"];
const OUT=[...HOLD,"Uthus snitt","Nav","Membran snitt","Plate","Fjær ut","Lokk snitt"];
const FULL_IN=["Innhus","Knapp","Nippel"],FULL_OUT=["Uthus","Membran","Lokk","Lokkmerke"];
const press=(at,back)=>together(["Knapp snitt","Stempel"],{points:back?[[0,0,0],[0,-.0075,0]]:[[0,0,0],[0,-.0075,0],[0,-.0075,0],[0,0,0]],at});
const SECTION={az:0,el:12,box:[[-.085,-.03,-.01],[.085,.07,.01]],pad:1.06};
const cam=(b,el=26,az=-22)=>({az,el,box:b,pad:1.08});
const BIG=[[-.11,-.03,-.05],[.1,.075,.05]],TALL=[[-.11,-.08,-.05],[.1,.11,.05]];

export const MODEL="dykking-drakt-ventil";
export const TOOLS=["Lunkent ferskvann og en bøtte","Verktøyet til mutteren, om ventilen har det","Lofri klut og myk børste","Smøring som ventilprodusenten oppgir, til o-ringer"];
export const WARNING="Ventiler skal til service, produsenten sier ofte hvert år. Åpne ikke ventilen lenger inn enn manualen viser.";
export const STEPS=[
  {id:"v1",name:"Innventilen i ro",short:"Inn: lukket",section:"Slik virker de (snitt)",have:[...IN],cam:SECTION,
    tag:[only("Knapp snitt","Knapp",[.012,.058,0]),only("Fjær inn","Fjæren holder knappen oppe",[.012,.03,0]),only("Sete","Sete med tetning",[.0093,.0128,0]),only("Nippel snitt","Slange fra førstetrinnet",[-.058,.036,0]),only("Mutter snitt","Mutter på innsiden",[.035,-.012,0])],
    gjor:"Gass fra flaska står i nippelen. Et lite stempel holdes lukket mot setet av fjæren og av gasstrykket.",hvorfor:"Lekker det her, fylles drakta av seg selv.",sjekk:"Drakta skal ikke bli større når slangen er koblet til og du ikke trykker.",kilde:"SVM",parts:"innventil"},
  {id:"v2",name:"Trykk, og gassen går inn",short:"Inn: åpen",have:[...IN,"Gass"],path:press([.1,.9]),morph:[{part:"Fjær inn",from:0,to:1,at:[.1,.3]}],in:[{part:"Gass",from:[0,0,0],at:[.3,.4]}],hold:3.6,cam:SECTION,
    tag:[only("Gass","Gass inn i drakta",[.012,-.03,.004],[.4,1])],
    gjor:"Når du trykker på knappen, går stempelet ned fra setet, og gassen strømmer gjennom ventilen og inn i drakta. Slipper du, lukker fjæren.",hvorfor:"Korte trykk gir kontroll over oppdriften.",sjekk:"Knappen går tilbake av seg selv, uten å henge.",feil:"Holde knappen inne lenge.",kilde:"SVM",parts:"innventil"},
  {id:"v3",name:"Utventilen holder på luften",short:"Ut: lukket",have:[...OUT],cam:SECTION,
    tag:[only("Lokk snitt","Lokket strammer fjæren",[.04,.042,0]),only("Fjær ut","Fjær",[.0155,.027,0]),only("Membran snitt","Membranen tetter",[.024,.01,0]),only("Nav","Hull inn til drakta",[-.008,.004,0])],
    gjor:"En myk membran ligger mot setet og holdes der av en fjær. Vann utenfra trykker den bare fastere.",hvorfor:"Membranen er det som slipper luft ut, men ikke vann inn.",sjekk:"Sand, salt eller hår under membranen gir lekkasje.",kilde:"SVM DANT",parts:"utventil"},
  {id:"v4",name:"Luften løfter membranen",short:"Ut: åpen",have:[...OUT,"Luft ut"],morph:[{part:"Membran snitt",from:0,to:1,at:[.15,.55]},{part:"Fjær ut",from:0,to:1,at:[.15,.55]}],path:[{part:"Plate",points:[[0,0,0],[0,.0065,0]],at:[.15,.55]}],in:[{part:"Luft ut",from:[0,0,0],at:[.45,.55]}],hold:3.8,cam:SECTION,
    tag:[only("Luft ut","Luften går ut",[.012,.066,.004],[.6,1]),only("Membran snitt","Membranen løftet",[.012,.018,0],[.7,1])],
    gjor:"Blir trykket inne stort nok til å overvinne fjæren, løfter membranen seg og luften går ut gjennom lokket. Trykker du på lokket, åpnes den for hånd.",hvorfor:"Lokket bestemmer hvor mye luft drakta holder på før den slipper.",sjekk:"Armen med ventilen må være høyest for at luften skal nå fram.",kilde:"SVM",parts:"utventil"},

  {id:"v5",name:"Test innventilen under vann",short:"Test",section:"Finn feilen, skyll og sjekk",have:[...GROUND,"Stoff",...FULL_IN,"Slange","Bobler","Vann"],in:[{part:"Bobler",from:[0,-.03,0],at:[.3,1]}],hold:3.4,cam:cam(TALL,20),
    tag:[only("Bobler","Bobler: smuss eller skade",[0,.095,.01],[.8,1]),only("Slange","Slangen tilkoblet",[-.085,.029,0])],
    gjor:"Senk ventilen under vann med slangen koblet til og trykk på. Kommer det bobler uten at du trykker, er det smuss eller skade i ventilen.",hvorfor:"En sakte lekkasje høres ikke i en støyende bil.",sjekk:"Utventilen testes med drakta blåst lett opp og såpevann rundt.",kilde:"DANT",parts:"innventil"},
  {id:"v6",name:"Bløtlegg, trykk og skyll",short:"Skyll",have:[...GROUND,"Stoff",...FULL_IN,"Vann"],path:[{part:"Knapp",points:[[0,0,0],[0,-.0075,0],[0,0,0],[0,-.0075,0],[0,0,0],[0,-.0075,0],[0,0,0]],at:[.1,.9]},{part:"Vann",points:[[0,.02,0],[0,-.012,0],[0,.02,0],[0,-.012,0]],at:[0,1]}],hold:3.6,cam:cam(TALL,20),
    tag:[only("Vann","Lunkent ferskvann",[.035,.1,.02])],
    gjor:"Legg ventilen i lunkent ferskvann, trykk på knappen flere ganger og skyll. Gjør det samme med utventilen, og vri lokket fram og tilbake.",hvorfor:"Saltkrystaller og sand setter seg i fjær og sete.",sjekk:"Knappen og lokket går lett.",feil:"Spyle med høytrykk, eller spraye olje inn i ventilen.",kilde:"DANT SVM",parts:"innventil"},
  {id:"v7",name:"Skru løs mutteren på innsiden",short:"Ta av",section:"Ta av og sett på",have:[...GROUND,"Stoff",...FULL_OUT,"Skive","Mutter"],spin:[{part:"Mutter",axis:[0,1,0],turns:2,at:[0,.55]}],path:[{part:"Mutter",points:[[0,0,0],[0,-.045,0]],at:[.3,.75]},{part:"Skive",points:[[0,0,0],[0,-.022,0]],at:[.55,.9]}],hold:3.8,cam:cam(TALL,8),
    tag:[only("Mutter","Mutteren inni drakta",[.043,-.055,0],[.8,1]),only("Skive","Glideskive",[-.043,-.028,0],[.9,1])],
    gjor:"Hold i ventilhuset utenfra og skru mutteren på innsiden, for hånd eller med verktøyet som hører til. Ta vare på glideskiven, og hold delene fra hver ventil for seg.",hvorfor:"Mutrene til inn- og utventil kan være ulike.",sjekk:"Se at stoffet rundt hullet er helt.",feil:"Bruke tang på lokket, eller blande mutrene.",kilde:"SVM",parts:"ventilverktoy"},
  {id:"v8",name:"Se over o-ring og membran",short:"O-ring",have:[...GROUND,"Stoff",...FULL_OUT,"O-ring","Skive","Sand"],off:{...apart(["Uthus"],[0,.035,0]),Membran:[0,.075,0],Lokk:[0,.11,0],Lokkmerke:[0,.11,0],"O-ring":[0,.02,0],Sand:[0,.075,0]},
    cam:cam([[-.08,-.025,-.05],[.08,.165,.05]],18),tag:[only("O-ring","O-ring: hel og myk",[-.0195,.0,0]),only("Membran","Membran: hel, uten sand",[.02,.086,.01])],
    gjor:"Se på o-ringen mellom ventil og drakt, og på membranen så langt manualen lar deg komme. Sprekk, flat side eller grop betyr ny del.",hvorfor:"En o-ring på noen kroner kan gi et vått dykk.",sjekk:"Ren flate på begge sider av o-ringen.",feil:"Smøre med noe som ikke er oppgitt.",note:"Figuren viser delene spredt. Ventilen din kan ha flere.",kilde:"SVM",parts:"o-ringer"},
  {id:"v9",name:"Sett på, riktig vei, for hånd",short:"Sett på",have:[...GROUND,"Stoff",...FULL_IN,"Skive","Mutter"],in:[...together(FULL_IN,{from:[0,.07,0],at:[0,.4]}),{part:"Skive",from:[0,-.045,0],at:[.35,.55]},{part:"Mutter",from:[0,-.065,0],at:[.5,.8]}],spin:[{part:"Mutter",axis:[0,1,0],turns:2,at:[.55,.95]}],hold:4,cam:cam(TALL,12),
    tag:[only("Nippel","Vend nippelen mot slangen",[-.055,.036,0],[.95,1]),only("Mutter","Stram mot ventilhuset",[.043,-.011,0],[.95,1])],
    gjor:"Sett huset gjennom hullet utenfra, legg glideskiven mot drakta på innsiden og skru til mutteren. Vri innventilen så nippelen peker dit slangen kommer fra, før du strammer.",hvorfor:"Glideskiven lar mutteren gå rundt uten å dra stoffet med seg.",sjekk:"Ventilen kan ikke vris for hånd, og stoffet ligger glatt.",feil:"Stramme hardt. Det kan ødelegge ventilen eller stoffet.",kilde:"SVM",parts:"innventil"},
  {id:"v10",name:"Utventilen: vri lokket til stopp først",short:"Lokket",have:[...GROUND,"Stoff",...FULL_OUT],spin:together(["Lokk","Lokkmerke"],{axis:[0,1,0],turns:-1,at:[.1,.8]}),hold:3.4,cam:cam(BIG,32),
    tag:[only("Lokk","Med klokka til stopp før montering",[-.035,.047,.02])],
    gjor:"Vri lokket på utventilen med klokka til det stopper før du monterer. Sett den på overarmen og skru mutteren til for hånd, på samme måte.",hvorfor:"Da drar du ikke i fjæren mens du skrur.",sjekk:"Lokket går lett hele veien etterpå.",feil:"Skru ventilen fast ved å holde i lokket.",kilde:"SVM",parts:"utventil"},
  {id:"v11",name:"Test før dykket",short:"Ferdig",have:[...GROUND,"Stoff",...FULL_OUT,"Bobler"],in:[{part:"Bobler",from:[0,-.02,0],at:[.3,1]}],hold:3,cam:cam(TALL,24),tag:[only("Bobler","Bobler ved kanten: skru til eller ny o-ring",[0,.095,.01],[.8,1])],
    gjor:"Blås drakta lett opp, stryk såpevann rundt begge ventilene og se etter bobler. Prøv så på grunt vann at du både får luft inn og ut.",hvorfor:"Feilen skal finnes før du er dypt.",sjekk:"Ingen bobler, og ventilene virker med hanskene på.",feil:"Første prøve på dypt vann.",kilde:"DANT SVM",parts:"lekkasjetester"}
];
