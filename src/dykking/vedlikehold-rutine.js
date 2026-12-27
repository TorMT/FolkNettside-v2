// The short routine right after a dive, with a box for each thing, and the longer lists.
const REG="dykking-vedlikehold-regulator",SMALL="dykking-vedlikehold-smaating";
const ASSEMBLED=["Flaske","Kran","Kranratt","Førstetrinn","DIN-skrue","Slange lang","Andretrinn","Slange kort","Reserve","Slange HP","Manometer","Beskytter"];
const SALTS=["Salt trinn","Salt kran","Salt munnstykke","Salt manometer"];
const SUIT=["Drakt","Sko","Halsmansjett","Mansjett H","Mansjett V","Lås bånd","Lås tenner","Glider","Ventil bryst","Ventil arm"];
const BASIN=["Balje","Vann","Computer","Skjerm","Maske","Maskeglass","Lykt","Lyktglass","Kniv","Knivskaft","Slire","Spole","SMB","Line"];
const gone=(part,at,to=[0,-.09,0])=>({part,at,to});

export const STEPS=[
  {id:"h1",name:"Skyll regulatoren mens den står på flaska",short:"Regulator",model:REG,have:[...ASSEMBLED,...SALTS,"Dusj"],done:"Regulatoren er skylt",
    in:[{part:"Dusj",from:[-.2,.05,0],at:[0,.8]}],out:SALTS.map((part,i)=>gone(part,[.15+i*.15,.55+i*.15])),hold:4,
    cam:{az:8,el:14,pad:1.04,fit:[...ASSEMBLED.slice(1),"Dusj"]},fx:{type:"vann",pos:[.08,.15,.12],dir:[-.3,-1,-.1],length:.45,spread:.09,speed:.8},
    tag:[{part:"Manometer",text:"Trykket står på"}],
    gjor:"La regulatoren stå på flaska med kranen åpen. Skyll førstetrinn, kran, munnstykker og manometer med ferskvann.",
    hvorfor:"Trykket inni holder vannet ute mens saltet løses opp.",feil:"Skru av regulatoren først og legge den i bløt uten tett støvhette."},
  {id:"h2",name:"Tørk støvhetta og sett den på",short:"Støvhette",model:REG,have:["Førstetrinn","DIN-skrue","O-ring","Filter","Klut","Dråpe"],done:"Støvhetta er tørr og på",
    out:[gone("Dråpe",[0,.3],[0,-.06,0]),{part:"Klut",at:[.3,.55],to:[-.08,.02,-.03]}],in:[{part:"Støvhette",from:[0,0,-.09],at:[.55,.85]}],spin:[{part:"Støvhette",axis:[0,0,1],turns:1,at:[.8,1]}],hold:4,
    cam:{az:128,el:18,d:.55,to:[0,-.07,.06]},tag:[{part:"Støvhette",text:"Tørr hette over inntaket"}],
    gjor:"Steng kranen, tøm trykket og skru av. Tørk støvhetta helt før du skrur den fast over inntaket.",
    hvorfor:"Fukt i inntaket kommer rett inn i førstetrinnet.",feil:"Blåse vann av hetta mot inntaket, eller sette på en våt hette."},
  {id:"h3",name:"Skyll vesten ute og inne",short:"Vest",model:"dykking-vedlikehold-vinge",have:["Vinge","Midtfelt","Vingeslange","Inflator","Ventil skulder","Ventil nede","Salt utenpå","Dusj"],done:"Vesten er skylt ute og inne",
    in:[{part:"Dusj",from:[-.18,0,0],at:[0,.8]}],out:[gone("Salt utenpå",[.3,1])],hold:3.6,
    cam:{az:14,el:8,pad:1.05},fx:{type:"vann",pos:[.02,.30,.17],dir:[-.05,-1,-.3],length:.4,spread:.1,speed:.8},
    gjor:"Skyll utsiden. Hell litt ferskvann inn gjennom inflatorslangen, rist, og tøm alt ut.",
    hvorfor:"Sjøvann kommer inn i blæra og etterlater salt.",feil:"Bare spyle utsiden."},
  {id:"h4",name:"Skyll drakt, glidelås og ventiler",short:"Drakt",model:"dykking-vedlikehold-drakt",have:[...SUIT,"Salt glidelås","Salt ventil","Salt mansjett","Dusj"],done:"Drakt, glidelås og ventiler er skylt",
    in:[{part:"Dusj",from:[.16,.1,0],at:[0,.3]}],out:[gone("Salt ventil",[.3,.8]),gone("Salt glidelås",[.45,1]),gone("Salt mansjett",[.6,1])],hold:4,
    cam:{az:0,el:4,pad:1,fit:SUIT},fx:{type:"vann",pos:[.24,.66,.22],dir:[-.45,-1,-.1],length:.7,spread:.08,speed:.7},
    gjor:"Skyll utsiden av drakta, glidelåsen og begge ventilene. Hold glidelåsen lukket og drakta tett.",
    hvorfor:"Salt i glidelås og ventiler gir slitasje og lekkasje.",feil:"Glemme ventilene."},
  {id:"h5",name:"Legg smådelene i balja",short:"Smådeler",model:SMALL,have:[...BASIN,"Salt"],done:"Smådelene har ligget i balja",
    out:[gone("Salt",[.3,1],[0,-.03,0])],grow:[],in:[{part:"SMB",from:[0,.1,0],at:[0,.35]},{part:"Line",from:[0,0,0],at:[.35,.5]}],hold:4,
    cam:{az:0,el:56,pad:1,fit:["Balje"]},tag:[{part:"Computer",text:"Trykk på knappene"},{part:"SMB",text:"SMB rullet ut"},{part:"Spole",text:"Line rullet ut"}],
    gjor:"Legg computer, maske, lykt, kniv, SMB og spole i lunkent ferskvann. Rull ut SMB og line, og trykk på knappene. Lykta skal være lukket.",
    hvorfor:"Salt blir liggende i spor, folder og det som er rullet opp.",feil:"Skylle SMB og spole sammenrullet."},
  {id:"h6",name:"Skyll flaska og heng opp resten",short:"Flaske",model:"dykking-vedlikehold-flaske",have:["Flaske","Kran","Kranratt","Sokk","Salt kran","Salt sokk","Dusj"],done:"Flaska er skylt, og resten henger i skygge",
    in:[{part:"Dusj",from:[.1,.05,0],at:[0,.5]}],out:[gone("Salt kran",[.3,.8]),gone("Salt sokk",[.5,1])],hold:3.6,
    cam:{az:0,el:8,pad:1.05,fit:["Flaske","Kran","Sokk","Dusj"]},fx:{type:"vann",pos:[.09,.31,.07],dir:[-.25,-1,-.2],length:.62,spread:.05,speed:.8},
    gjor:"Skyll kran, hals og bunnen rundt sokken. Heng drakt, vest og regulator i skygge.",
    hvorfor:"Saltvann blir stående mellom sokk og flaske, og sol skader utstyret.",feil:"La alt ligge i en tett bag til neste dag."}
];

export const BLOCKS=[
  {id:"tur",title:"Etter turen, samme kveld eller dagen etter",checks:["Legg regulatoren i lunkent ferskvann, høyst 50 °C, i minst en time, helst under trykk.",
    "Skyll vesten inne en gang til og la den tørke delvis oppblåst.","Vreng tørrdrakta etter behov og tørk begge sider.","Vask lateksmansjetter med lunkent såpevann, skyll og tørk.",
    "Ta sokken av flaska hvis det har vært sjøvann under den.","Tørk alt helt før det pakkes ned."]},
  {id:"sesong",title:"Hver sesong",checks:["Se over slanger og koblinger med slangebeskytterne skjøvet tilbake.","Let etter hull i tørrdrakta.","Se på mansjettene: sprekker, klissete gummi og tapt elastisitet.",
    "Se på glidelåsen og o-ringene på tørrhanskene.","Voks eller smør glidelåsen slik produsenten sier.","Ta av sokken og se etter rust.","Sjekk o-ringer og batteri i lykt og computer."]},
  {id:"aar",title:"Hvert år",checks:["Regulatoren til service hos et autorisert verksted, også når den ikke har vært brukt. Følg intervallet i bruksanvisningen.",
    "Vesten til kontroll av inflator, ventiler og blære.","Ventilene i tørrdrakta til service.","Grundig vask av vesten med rensemiddel for dykkeutstyr.","Se på stempelet på flaska og bestill kontroll i god tid."]},
  {title:"Dette gjør du aldri",head:["Aldri","Hvorfor"],rows:[["Løsemidler, bensin eller olje på utstyret","De skader gummi og plast."],["Klor","Det tærer på materialene. Skyll godt etter basseng."],
    ["Tørketrommel eller vaskemaskin","Varme og slag skader tetninger."],["Tørke eller lagre i sol og varme","Gummien eldes fortere."],["Spray fra boks på regulator eller inni vesten","Drivgassen kan skade plast og gummi."],
    ["Smøre andre steder enn produsenten viser","Feil middel samler skitt eller skader tetningen."],["Åpne regulator eller kran selv","Det krever opplæring. Lever til verksted."]]}
];
