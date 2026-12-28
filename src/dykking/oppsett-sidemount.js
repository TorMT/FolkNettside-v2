// Guide 3: two separate cylinders along the sides. H is the diver's right (-X in the model).
import {from} from "./oppsett-enkel.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

const HARNESS=["Sele","Ryggplate","Bakstykke","Vinge","Strikk rygg","Inflator"];
const side=s=>[`Flaske ${s}`,`Kran ${s}`,`Bånd ${s}`,`Karabin ${s}`,`Halssnor ${s}`];
const reg=s=>[`Førstetrinn ${s}`,`Slange HP ${s}`,`Manometer ${s}`];
const HOSES=["Slange lang","Andretrinn","Slange kort","Reserve","Strikk","Slange vinge","Slange drakt"];
const wheel=(s,dir)=>({around:`Kran ${s}`,at:[s==="H"?-.352:.352,-.028,.078],axis:[1,0,0],radius:.05,dir});

export const PARTS=[
  {name:"To flasker",short:"Flasker",looks:"Ofte med speilvendte kraner, en høyre og en venstre.",parts:["Flaske H","Kran H","Flaske V","Kran V"]},
  {name:"Sele og vinge",short:"Sele",looks:"Skulderreimer, midjereim og en luftpose lavt på ryggen.",parts:["Sele","Ryggplate","Bakstykke","Vinge","Inflator"]},
  {name:"To strikker (bungee)",short:"Strikk",looks:"Tykk elastisk snor fra ryggen og fram under armene.",parts:["Strikk rygg"]},
  {name:"Bånd og karabin nederst",short:"Bånd",looks:"Sitter nede på hver flaske og klipses til hofta.",parts:["Bånd H","Karabin H","Bånd V","Karabin V"]},
  {name:"Karabin ved halsen",short:"Hals",looks:"En karabin i en snorløkke rundt hver flaskehals.",parts:["Halssnor H","Halssnor V"]},
  {name:"To førstetrinn",short:"Førstetrinn",looks:"Ett på hver flaske, gjerne med dreibar topp.",parts:["Førstetrinn H","Førstetrinn V"]},
  {name:"Lang slange med regulator",short:"Lang slange",looks:"Omtrent 2,1 meter. Til høyre flaske.",parts:["Slange lang","Andretrinn"]},
  {name:"Halsslange med regulator",short:"Halsslange",looks:"Omtrent 79 til 86 cm, med strikk rundt halsen. Til venstre flaske.",parts:["Slange kort","Reserve","Strikk"]},
  {name:"To små manometre",short:"Manometre",looks:"På korte slanger på omtrent 15 cm.",parts:["Slange HP H","Manometer H","Slange HP V","Manometer V"]},
  {name:"Slange til vingen og til drakten",short:"Slanger",looks:"Fra venstre førstetrinn. Draktslangen trengs bare med tørrdrakt.",parts:["Slange vinge","Slange drakt"]}
];

export const STEPS=[
  {id:"deler",name:"Dette trenger du",gjor:"Legg alt utover og se at ingenting mangler. Tallene i bildet er de samme som i listen. Gummistrikker på flaskene holder slangene inntil.",
    have:[],aside:true,layout:PARTS,cam:{az:0,el:0,pad:1.06},hold:1},
  {id:"rigg",name:"Rigg flaskene",gjor:"Sett båndet tre til fire fingerbredder over der den runde bunnen slutter, med karabinen i en kort snor på siden motsatt håndhjulet. Legg en løkke med karabin rundt flaskehalsen.",
    hvorfor:"Båndets plass og snorens lengde bestemmer hvordan flasken ligger i vannet. Dette er et utgangspunkt for stålflasker som justeres i vann.",sjekk:"Flaskene er rigget speilvendt, og karabinene sitter like høyt.",feil:"For lang snor gir hengende bunn. For kort gir bunn i været.",
    have:["Flaske H","Kran H","Flaske V","Kran V"],in:[...from(["Bånd H","Karabin H","Bånd V","Karabin V"],[0,-.3,0],[0,.6]),...from(["Halssnor H","Halssnor V"],[0,.2,0],[.45,1])],
    glow:["Karabin H","Karabin V"],tag:[{part:"Bånd V",text:"Bånd"},{part:"Karabin V",text:"Karabin nederst"},{part:"Halssnor V",text:"Løkke rundt halsen"}],cam:{az:0,el:8,pad:1.05}},
  {id:"trinn",name:"Skru på førstetrinn og slanger",gjor:"Skru ett førstetrinn på hver flaske for hånd. Høyre får lang slange og manometer. Venstre får halsslange, manometer og slange til vingen.",
    hvorfor:"Med to helt atskilte systemer har du en regulator igjen om det ene svikter.",sjekk:"Den lange sitter på høyre flaske, og du kan lese begge manometre.",feil:"Slangene havner på feil flaske og går på tvers av kroppen.",
    have:["prev"],in:[...from(["Førstetrinn H"],[-.1,.08,.1],[0,.3]),...from(["Førstetrinn V"],[.1,.08,.1],[0,.3])],
    grow:[{part:"Slange lang",carry:"Andretrinn",at:[.3,.9]},{part:"Slange kort",carry:"Reserve",at:[.3,.75]},{part:"Slange HP H",carry:"Manometer H",at:[.3,.55]},{part:"Slange HP V",carry:"Manometer V",at:[.3,.55]}],
    tag:[{part:"Andretrinn",text:"Lang slange, fra høyre"},{part:"Reserve",text:"Halsslange, fra venstre"},{part:"Manometer H",text:"Manometer"},{part:"Manometer V",text:"Manometer"}],hold:3.4,cam:{az:0,el:12,pad:1.05}},
  {id:"apne",name:"Åpne og test hver for seg",gjor:"Åpne én kran sakte med manometeret vendt bort, pust i den regulatoren og les trykket. Gjør det samme med den andre.",
    hvorfor:"Flaskene henger ikke sammen og kan ha ulikt trykk.",sjekk:"Begge manometre viser trykk, og nålene står stille når du puster.",feil:"Du leser bare det ene manometeret.",
    have:["prev"],arrow:[wheel("H",-1),wheel("V",1)],flow:[{part:"Slange lang",at:[0,.45]},{part:"Slange HP H",at:[0,.3]},{part:"Slange kort",at:[.5,.95]},{part:"Slange HP V",at:[.5,.8]}],
    tag:[{part:"Manometer H",text:"Høyre: les trykket"},{part:"Manometer V",text:"Venstre: les trykket"}],hold:4,cam:{az:0,el:18,pad:1.05}},
  {id:"sele",name:"Ta på selen",gjor:"Ta på selen, stram midjen og se at begge strikkene kommer fritt fram under armene.",
    hvorfor:"Strikken skal gå rett fra festet på ryggen til kranen.",sjekk:"Strikkene er ikke i kryss, ikke klemt under reimer og ikke slitt.",feil:"Slitt eller feil montert strikk, så flasken kan løsne fra selen.",
    have:[],in:from(HARNESS,[0,0,-.35],[0,.7]),glow:["Strikk rygg"],body:"forward",tag:[{part:"Strikk rygg",text:"Strikk"},{part:"Vinge",text:"Vinge"}],cam:{az:145,el:16,pad:1.1}},
  {id:"nederst",name:"Klips venstre flaske nederst",gjor:"Løft venstre flaske inntil venstre side og klips den nederste karabinen på D-ringen ved hofta.",
    hvorfor:"Hofta bærer vekten mens du ordner toppen.",sjekk:"Karabinen er lukket rundt D-ringen og ingenting annet.",feil:"Karabinen tar tak i en slange eller et reim.",
    have:["prev"],in:from([...side("V"),...reg("V")],[.3,0,.05],[0,.7]),glow:["Karabin V"],body:"forward",tag:[{part:"Karabin V",text:"Til D-ringen ved hofta"}],cam:{az:42,el:8,pad:1.05}},
  {id:"strikk",name:"Trekk strikken over kranen",gjor:"Trekk løkken på strikken rundt håndhjulet, så toppen av flasken dras inn i armhulen. Halskarabinen settes på skulder-D-ringen slik kurset lærer.",
    hvorfor:"Strikken holder flaskehalsen tett inntil kroppen.",sjekk:"Kranen ligger i armhulen, flasken kan ikke lett vris, og håndhjulet peker ut og litt ned.",feil:"For lang strikk lar toppen henge. For kort gnager i armhulen.",
    have:["prev"],glow:["Strikk rygg"],arrow:wheel("V",1),body:"forward",tag:[{part:"Kran V",text:"Strikken rundt håndhjulet"},{part:"Halssnor V",text:"Halskarabin"}],cam:{az:24,el:22,fit:["Kran V","Halssnor V","Førstetrinn V"],pad:2.2}},
  {id:"hoyre",name:"Heng på høyre flaske",gjor:"Gjør det samme på høyre side: nederste karabin først, så strikken over kranen.",
    hvorfor:"Lik rigging gir jevn balanse.",sjekk:"Forfra er kranene like høyt. Fra siden følger flaskene overkroppen.",feil:"Flaskene henger ulikt, og du ruller.",
    have:["prev"],in:from([...side("H"),...reg("H")],[-.3,0,.05],[0,.7]),body:"forward",tag:[{part:"Kran H",text:"Like høyt"},{part:"Kran V",text:"Like høyt"}],cam:{az:0,el:4,pad:1.05}},
  {id:"slanger",name:"Før slangene",gjor:"Legg først venstre regulator i strikken rundt halsen. Før så den lange fra høyre ned langs flasken under gummistrikkene, opp over brystet, bak nakken og til munnen. Slangen til vingen går fra venstre.",
    hvorfor:"Du skal alltid vite hvilken flaske du puster fra, og kunne gi bort den lange.",sjekk:"Den lange kommer fri over hodet og ligger ytterst i nakken.",feil:"Halsstrikken legges over den lange slangen, så den sitter fast.",
    have:["prev"],grow:[{part:"Slange kort",carry:"Reserve",at:[0,.3]},{part:"Slange lang",carry:"Andretrinn",at:[.3,.75]},{part:"Slange vinge",at:[.7,.95]},{part:"Slange drakt",at:[.75,1]}],
    in:from(["Strikk"],[0,0,.15],[.1,.3]),body:"forward",tag:[{part:"Andretrinn",text:"Lang slange"},{part:"Reserve",text:"Under haka"}],hold:4,cam:{az:-14,el:14,pad:1.05}},
  {id:"bytt",name:"Bytt regulator underveis",gjor:"Pust en stund fra den ene, bytt til den andre og les begge manometre. Bytt hver gang trykket har falt så mye som planen sier.",
    hvorfor:"Flaskene blir omtrent like lette, og du har gass igjen på begge sider.",sjekk:"Forskjellen holder seg innenfor det dere har avtalt, for eksempel 30 bar.",feil:"Du glemmer å bytte, ruller mot den tunge siden og har lite igjen om den fulle siden svikter.",
    have:["prev"],glow:["Andretrinn","Reserve","Manometer H","Manometer V"],body:"forward",tag:[{part:"Andretrinn",text:"Høyre"},{part:"Reserve",text:"Venstre"}],cam:{az:0,el:12,pad:1.05}},
  {id:"flytt",name:"Flytt karabinen når flasken blir lett",gjor:"Aluminiumflasker kan få oppdrift i bunnen mot slutten av dykket. Da flytter mange karabinen til en D-ring lenger fram, hvis kurset lærer det.",
    hvorfor:"Ellers peker bunnen opp.",sjekk:"Flaskene ligger fortsatt langs kroppen.",feil:"Flaskene står ut og tar borti ting.",
    have:["prev"],glow:["Karabin V","Karabin H"],arrow:{from:[.19,-.47,.04],to:[.19,-.45,.24]},body:"forward",tag:[{part:"Karabin V",text:"Flyttes framover"}],cam:{az:62,el:6,pad:1.05}}
];

export const CHECKS=["Begge kraner er åpne, og begge manometre lest.","Begge karabiner er lukket nederst, og begge strikker ligger over kranene.",
  "Den lange slangen er fri, og halsregulatoren ligger under haka.","Begge regulatorer gir luft, og inflatoren virker.",
  "Balansen er prøvd i vann. Følg håndboken til selen for hvor fulle flaskene skal være når du prøver."];
export const AFTER=["Løsne halskarabin og strikk, så den nederste karabinen, én flaske om gangen.","Steng, tøm, skru av førstetrinnene og sett på hetter.",
  "Skyll regulatorer, sele, vinge, karabiner og strikker i ferskvann. Bytt strikk som er slitt."];
export const BOX=["Håndhjulene ut eller inn?","Med speilvendte kraner kan begge håndhjul peke ut og litt ned. Da når og ser du dem lett. Noen vender dem inn for å beskytte dem. Vi viser ut."];
