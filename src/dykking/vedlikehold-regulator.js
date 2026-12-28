// The regulator: washing, soaking, drying, storing and knowing when it must go to the workshop.
import {secondStageArt} from "./vedlikehold-art.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const ASSEMBLED=["Flaske","Kran","Kranratt","Førstetrinn","DIN-skrue","Slange lang","Andretrinn","Slange kort","Reserve","Slange HP","Manometer","Beskytter"];
const HUNG=["Krok","Heng førstetrinn","Heng slange lang","Heng andretrinn","Heng slange kort","Heng reserve","Heng slange HP","Heng manometer"];
const STORED=["Eske","Eske førstetrinn","Eske støvhette","Eske slange lang","Eske andretrinn","Eske slange kort","Eske reserve"];
const BATH=["Balje","Bad førstetrinn","Bad støvhette","Bad slange lang","Bad andretrinn","Bad slange kort","Bad reserve","Bad slange HP","Bad manometer"];
const OFF=[-.066,-.022,.027];
const back=OFF.map(v=>-v);
const soft={az:12,el:8,pad:1.08};

export const STEPS=[
  {id:"r1",name:"Ikke trykk på luftdusjen uten trykk",art:secondStageArt("dry"),
    gjor:"Er regulatoren av flaska, rører du ikke dusjknappen mens den er våt eller ligger i vann.",
    hvorfor:"Knappen åpner ventilen. Uten trykk innenfra kan vann gå opp slangen mot førstetrinnet.",
    feil:"Trykke på dusjen for å skylle innvendig."},
  {id:"r1b",name:"Med trykk går det bra",short:"Med trykk",art:secondStageArt("wet"),
    gjor:"Står regulatoren på en flaske med kranen åpen, kommer luften ut og holder vannet ute."},
  {id:"r2",name:"Legg den i bløt",short:"Bløtlegging",model:"dykking-vedlikehold-balje",have:[...BATH,"Vann","Bad salt","Klokke","Viser"],
    spin:[{part:"Viser",axis:[0,0,1],turns:1,at:[0,1]}],out:[{part:"Bad salt",to:[0,-.03,0],at:[.25,1]}],hold:4,
    cam:{az:0,el:52,pad:1.02,fit:["Balje","Klokke"]},tag:[{part:"Vann",text:"Lunkent ferskvann, høyst 50 °C"},{part:"Klokke",text:"Minst en time"}],
    gjor:"Legg hele regulatoren i lunkent ferskvann i minst en time, helst koblet til en flaske med trykk. Uten flaske må støvhetta sitte tett på.",
    hvorfor:"En rask skylling løser ikke alt saltet. Det trenger tid inne i munnstykker, knapper og koblinger.",
    sjekk:"Støvhetta er skrudd til, og ingenting trykker på dusjknappene.",feil:"Varmere vann enn 50 °C."},
  {id:"r3",name:"Skyv slangebeskytterne tilbake",short:"Slangebeskytter",model:"dykking-vedlikehold-regulator",have:[...ASSEMBLED,"Salt slange"],
    in:[{part:"Beskytter",from:back,at:[.1,.6]}],off:{Beskytter:OFF},hold:3.6,
    cam:{az:-10,el:28,pad:2.1,fit:["Førstetrinn","Beskytter"],shift:[-.04,0,0]},
    tag:[{part:"Beskytter",text:"Skyv beskytteren unna"},{part:"Salt slange",text:"Salt under"}],
    gjor:"Dra beskytteren bort fra koblingen. Skyll, og se på slangen under. Skyv den på plass igjen.",
    hvorfor:"Salt og smuss blir liggende under beskytteren, der du ellers aldri ser det.",
    sjekk:"Ingen blemmer, sprekker eller kutt, og koblingen er blank.",feil:"La beskytteren sitte i årevis, så en sprukket slange ikke oppdages."},
  {id:"r4",name:"Heng den til tørk",short:"Tørk",model:"dykking-vedlikehold-tork",have:[...HUNG,"Drypp"],
    in:[{part:"Drypp",from:[0,.09,0],at:[0,1]}],hold:3,cam:{az:0,el:4,pad:1.08},
    tag:[{part:"Heng førstetrinn",text:"Etter førstetrinnet"},{part:"Drypp",text:"Vannet renner ut"}],
    gjor:"Tørk av med en klut, og heng regulatoren etter førstetrinnet.",hvorfor:"Da renner vannet ut av andretrinnene.",
    sjekk:"Den henger i skygge, uten knekk på slangene.",feil:"Tørke i sol eller ved en ovn."},
  {id:"r5",name:"Legg den bort tørr",short:"Oppbevaring",model:"dykking-vedlikehold-tork",have:[...STORED,"Hake"],
    cam:{az:0,el:60,pad:1.05,fit:["Eske"]},tag:[{part:"Eske slange lang",end:.5,text:"Store, løse buer"}],
    gjor:"Legg den tørr i en ren eske eller pose, med slangene i store, løse buer. Aldri lagre den montert på flaska.",
    hvorfor:"Varme, sollys og ozon fra elektriske motorer skader materialene. Mange passer også på å unngå skarpe bøyer.",
    sjekk:"Ingenting tungt ligger oppå.",feil:"Lagre den i bunnen av en full bag."},
  {id:"r5b",name:"Ikke slik",short:"Knekk",model:"dykking-vedlikehold-tork",have:["Eske","Eske førstetrinn","Eske støvhette","Knekk slange","Eske andretrinn","Knekk merke"],
    glow:["Knekk merke"],cam:{az:0,el:60,pad:1.05,fit:["Eske"]},tag:[{part:"Knekk merke",text:"Knekk ved koblingen"}],
    gjor:"En slange som bøyes skarpt ved koblingen, slites akkurat der.",hvorfor:"Sprekken kommer under beskytteren og oppdages sent."},
  {id:"r6",name:"Se etter tegn på at den må til service",short:"Tegn på feil",model:"dykking-vedlikehold-regulator",have:ASSEMBLED,
    glow:["Slange lang","Slange kort","Førstetrinn","Andretrinn"],cam:{...soft},
    tag:[{part:"Slange lang",end:.55,text:"Blemmer eller kutt?"},{part:"Førstetrinn",text:"Skadet membran?"},{part:"Andretrinn",text:"Suser eller tung å puste i?"}],
    gjor:"Lever den inn hvis du ser blemmer eller kutt på slanger, skade på membranen i førstetrinnet, eller hvis den suser, fossblåser eller puster tyngre enn før. Ikke dykk med den før den er sjekket.",
    hvorfor:"Små feil utvikler seg.",sjekk:"Filteret i inntaket er rent, uten grønt eller brunt belegg.",feil:"Fortsette å dykke fordi den «bare bobler litt»."}
];
