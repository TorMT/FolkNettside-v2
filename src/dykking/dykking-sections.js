// The parts of the diving section, from the surface and down. A part without a
// route is planned: docs/DYKKING_PLAN.md says what it will hold.
// show and turn: the part of the 3D diver that lights up, and the angle it is seen from.
export const DIVE_SECTIONS=[
  {id:"kart",short:"Kart",depth:0,show:"",turn:0.9,title:"Dykkekart",route:"/diverse/diving",action:"Åpne kartet",
    lead:"Finn et sted, se dybde, parkering, vær og tidevann, og loggfør dykket etterpå.",
    points:["Steder i hele Norge og ute i verden","Landdykk med parkering er merket P","Egen dykkelogg i nettleseren"]},
  {id:"utstyr",short:"Utstyr",depth:5,show:"Vinge",turn:-2.5,title:"Utstyret",part:"utstyr",route:"/dykking/utstyr",action:"Prøv utstyret",
    lead:"Trykk på en vest, en ventil eller en drakt og se hva hver del gjør mens gassen strømmer.",
    points:["Hele dykkeren og vesten i 3D","Pusteventilen: første og andre trinn","Tørrdrakt, flaske, bøye (SMB) og spole"]},
  {id:"oppsett",short:"Oppsett",depth:8,show:"Flaske",turn:2.2,title:"Sett sammen utstyret",part:"oppsett",route:"/dykking/oppsett",action:"Åpne oppsett",
    lead:"Enkelflaske, dobbeltsett og sidemount satt sammen ett steg av gangen, med bilder du kan snu.",
    points:["Hva hver del og slange er","Hvor ting bør sitte","Sjekk at tørrdrakten passer"]},
  {id:"vedlikehold",short:"Vedlikehold",depth:9,show:"Vinge",turn:-2.2,title:"Ta vare på utstyret",part:"vedlikehold",route:"/dykking/vedlikehold",action:"Åpne vedlikehold",
    lead:"Hva du gjør etter dykket, og hvordan du steller hver del så den varer og virker.",
    points:["Hurtigrutine du kan krysse av","Regulator, vest, flaske og drakt","Når utstyret skal til verksted"]},
  {id:"teknikk",short:"Teknikk",depth:10,show:"Finner",turn:1,title:"Teknikk",part:"teknikk",route:"/dykking/teknikk",action:"Styr dykkeren",
    lead:"Pust, balanse, trim og beinspark forklart med en dykker du kan styre selv.",
    points:["Oppdrift: endre bly, dybde og pust","Trim: flytt armer, bein og hode","Froskespark, flutterspark og baklengs"]},
  {id:"ovelser",short:"Øvelser",depth:15,show:"Pusteventil",turn:0.55,title:"Øvelser",part:"ovelser",route:"/dykking/ovelser",action:"Se øvelsene",
    lead:"Korte økter å ta med i vannet, fra oppdrift på bunnen til å lede et dypt dykk.",
    points:["Tre nivåer: P1, P2 og P3","Lag for wetnotes og utskrift","Animerte øvelser, steg for steg","Kryss av det du har øvd på"]},
  {id:"planlegging",short:"Planlegg",depth:20,show:"Computer",turn:0.75,title:"Planlegg dykket",part:"planlegg",route:"/dykking/planlegg",action:"Planlegg et dykk",
    lead:"Regn ut luftforbruk, minimumstrykk og snutrykk, og se hvorfor svaret blir som det blir.",
    points:["Forbruk på overflaten og i dybden","Når dere må snu, og når dere må opp","Alarmplan og dykkeleder"]},
  {id:"eksamen",short:"Eksamen",depth:25,show:"Maske",turn:0.3,title:"Øv til eksamen",part:"eksamen",route:"/dykking/eksamen",action:"Start øvingen",
    lead:"Egne spørsmål med forklaring på hvert svar, sortert etter tema.",
    points:["CMAS P2: utstyr, teknikk, luft, tabell og redning","Regneoppgaver med nye tall hver gang","Feil du gjør, kommer igjen til de sitter"]},
  {id:"forstehjelp",short:"Førstehjelp",depth:28,show:"Maske",turn:-0.6,title:"Førstehjelp",part:"forstehjelp",route:"/dykking/forstehjelp",action:"Åpne førstehjelp",
    lead:"Ring 113, HLR, oksygen og trykkfallssyke, i korte steg som kan leses på brygga.",
    points:["HLR med takt og animasjon","Oksygenkofferten steg for steg","Alarmkort til utskrift"]},
  {id:"gass",short:"Nitrox",depth:30,show:"Flaske",turn:2.55,title:"Nitrox og gassblanding",part:"gass",route:"/dykking/gass",action:"Åpne nitrox",
    lead:"Gassene, grensene og regnestykkene bak nitrox, for deg som går blenderkurs.",
    points:["Maksdybde og oksygentrykk","Deltrykksblanding, trinn for trinn på papiret","Brannfare, rent utstyr og analyse"]},
  {id:"rebreather",short:"Rebreather",depth:35,show:"Flaske",turn:3.14,title:"Rebreather",part:"rebreather",route:"/dykking/rebreather",action:"Se hvordan den virker",
    lead:"Pusten går i ring i stedet for ut i vannet. Se hva som skiller den fra vanlig utstyr.",
    points:["Gassen rundt i løkka, i 3D","Åpent, halvlukket og lukket system","Farene, bailout og kurs"]}
];

/** Pressure in bar and what is left of one litre of surface air at a depth in metres. */
export function waterAt(depth){
  const metres=Math.max(0,Number(depth)||0),pressure=1+metres/10;
  return {pressure,litres:1/pressure};
}

/** The depth between two section positions, from how far down the page the reader is. */
export function depthAtScroll(line,stops){
  if(!stops.length)return 0;
  if(line<=stops[0].top)return stops[0].depth;
  for(let i=1;i<stops.length;i++){
    const from=stops[i-1],to=stops[i];
    if(line<to.top)return from.depth+(to.depth-from.depth)*(line-from.top)/Math.max(1,to.top-from.top);
  }
  return stops.at(-1).depth;
}

/** The pages under /dykking. A page is src/dykking/<part>.js with pageHTML() and mount(root), and assets/dykking-<part>.css. */
export const DIVE_PARTS=DIVE_SECTIONS.map(item=>item.part).filter(Boolean);
