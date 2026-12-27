// Text and numbers of the rebreather page. No renderer here, so the tests can read it.
import {pressureAt} from "./dive-physics.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

export const MODES=[["open","Åpent system","Du puster inn fra flaska og ut i vannet. Hele pusten blir til bobler."],
  ["scr","Halvlukket (SCR)","Pusten går i ring, men en ferdig blanding fylles på jevnlig. Det som blir for mye, slippes ut som bobler."],
  ["ccr","Lukket (CCR)","Pusten går i ring. Bare oksygenet du bruker, fylles på. På jevn dybde kommer det ingen bobler."]];

/** The parts the reader can press: meshes that light up, the modes they are in, and where the camera goes. */
export const PIECES=[
  {id:"munnstykke",name:"Munnstykket",meshes:["Munnstykke","Vrider","Ventil ut","Ventil inn"],modes:["scr","ccr"],to:[0,.3,.2],d:.55,
    text:"To enveisventiler sørger for at gassen bare går én vei rundt, og vrideren stenger løkka når munnstykket er ute av munnen."},
  {id:"utpust",name:"Utpustslangen",meshes:["Utpustslange"],modes:["scr","ccr"],to:[-.14,.25,.14],d:.75,
    text:"Utpusten går hit, med mindre oksygen enn før og med CO2 fra kroppen."},
  {id:"utpustlunge",name:"Utpustlungen",meshes:["Utpustlunge","Utpustsøm","Overtrykksventil"],modes:["scr","ccr"],to:[-.18,0,.15],d:.85,
    text:"En myk pose som tar imot utpusten, så pusten har et sted å gå; blir det for mye gass, slipper en ventil den ut."},
  {id:"kalk",name:"Kalkbeholderen",meshes:["Kalkbeholder","Kalk","Rister","Beholderringer"],modes:["scr","ccr"],to:[0,-.18,-.12],d:.8,
    text:"Kalken binder CO2 i en kjemisk reaksjon som gir varme, og den blir brukt opp."},
  {id:"oksygen",name:"Oksygenet",meshes:["Oksygenflaske","Oksygenventil","Oksygenslange","Magnetventil"],modes:["ccr"],to:[-.16,-.17,-.14],d:1,az:-35,
    text:"En liten flaske med rent oksygen, der en ventil slipper inn omtrent det kroppen har brukt."},
  {id:"nitrox",name:"Gasstilførselen",meshes:["Oksygenflaske","Oksygenventil","Oksygenslange","Magnetventil"],modes:["scr"],to:[-.16,-.17,-.14],d:1,az:-35,
    text:"En flaske med nitrox fyller på løkka jevnlig, enten i en fast mengde eller i takt med pusten."},
  {id:"sensorer",name:"Sensorene",meshes:["Sensorer","Sensorflater","Lokk","Lokkring"],modes:["ccr"],to:[0,.01,-.1],d:.5,az:20,el:28,
    text:"Vanligvis tre sensorer måler oksygenet, så en som viser feil, kan avsløres av de andre; de måler ikke CO2."},
  {id:"innpustlunge",name:"Innpustlungen",meshes:["Innpustlunge","Innpustsøm"],modes:["scr","ccr"],to:[.18,0,.15],d:.85,
    text:"Den rensede gassen samles her til neste innpust."},
  {id:"innpust",name:"Innpustslangen",meshes:["Innpustslange"],modes:["scr","ccr"],to:[.14,.25,.14],d:.75,
    text:"Gassen går tilbake til munnen, varm og fuktig etter turen gjennom kalken."},
  {id:"fortynner",name:"Fortynneren",meshes:["Fortynnerflaske","Fortynnerventil","Fortynnerslange"],modes:["ccr"],to:[.18,-.2,-.1],d:1,az:35,
    text:"En flaske med for eksempel luft, som fyller løkka når den presses sammen nedover og tynner ut oksygenet."},
  {id:"flaske",name:"Flaska",meshes:["Fortynnerflaske","Fortynnerventil"],modes:["open"],to:[.22,-.34,-.15],d:1,az:35,
    text:"All gassen du puster, kommer herfra."},
  {id:"andretrinn",name:"Andretrinnet",meshes:["Andretrinn","Pusteslange"],modes:["open"],to:[0,.3,.2],d:.6,
    text:"Gir gass når du puster inn, og sender utpusten rett ut i vannet."}
];
export const piecesIn=mode=>PIECES.filter(piece=>piece.modes.includes(mode));

/** Meshes that are only there in some modes. Anything not listed is always there. */
const LOOP=["Munnstykke","Vrider","Ventil ut","Ventil inn","Utpustslange","Utpustkoblinger","Innpustslange","Innpustkoblinger","Utpustlunge","Utpustsøm",
  "Innpustlunge","Innpustsøm","Overtrykksventil","Slange til kalken","Slange fra kalken","Kalkbeholder","Beholderringer","Rister","Kalk","Lokk","Lokkring",
  "Oksygenflaske","Oksygenventil","Oksygenslange","Magnetventil"];
export const ONLY_IN={...Object.fromEntries(LOOP.map(name=>[name,["scr","ccr"]])),Sensorer:["ccr"],Sensorflater:["ccr"],Fortynnerslange:["ccr"],
  Fortynnerflaske:["open","ccr"],Fortynnerventil:["open","ccr"],Andretrinn:["open"],Pusteslange:["open"]};
export const shownIn=(name,mode)=>!ONLY_IN[name]||ONLY_IN[name].includes(mode);

// Round numbers for the example: a calm diver.
export const BREATHING=20,OXYGEN=1;
/** Litres a minute, counted at the surface: what open circuit lets out at a depth, and what the body uses. */
export const RELEASE=[10,20,30].map(depth=>({depth,bar:pressureAt(depth),open:BREATHING*pressureAt(depth),used:OXYGEN}));
