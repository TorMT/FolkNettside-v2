// The buoyancy vest or wing: rinsed outside and in, emptied through every valve and stored with air.
const WING=["Vinge","Midtfelt","Vingeslange","Inflator","Ventil skulder","Ventil nede"];

export const STEPS=[
  {id:"b1",name:"Skyll utsiden",short:"Utsiden",have:[...WING,"Salt utenpå","Dusj"],in:[{part:"Dusj",from:[-.18,0,0],at:[0,.8]}],out:[{part:"Salt utenpå",to:[0,-.09,0],at:[.3,1]}],hold:3.6,
    cam:{az:14,el:8,pad:1.05},fx:{type:"vann",pos:[.02,.30,.17],dir:[-.05,-1,-.3],length:.4,spread:.1,speed:.8},
    gjor:"Skyll med rolig stråle, mest rundt ventiler og blylommer. Ta ut blyet og dra glidelåsene noen ganger.",hvorfor:"Lunkent vann løser salt bedre.",feil:"La blyet ligge i lommene."},
  {id:"b2",name:"Skyll innsiden",short:"Innsiden",have:[...WING,"Vann inni","Salt inni"],ghost:["Vinge","Midtfelt"],
    in:[{part:"Vann inni",from:[0,.12,0],at:[0,.6]}],out:[{part:"Salt inni",to:[0,-.02,0],at:[.6,1]}],hold:4,
    cam:{az:0,el:4,pad:1.08},tag:[{part:"Vann inni",text:"Ferskvann i blæra"},{part:"Inflator",text:"Fyll gjennom inflatoren"}],
    gjor:"Tøm vesten. Hell ferskvann inn gjennom inflatorslangen til den er delvis full, blås i litt luft og rist.",hvorfor:"Saltet ligger inne i blæra.",feil:"Fylle den helt opp, eller sprøyte silikon eller kjemikalier inn."},
  {id:"b3",name:"Tøm gjennom alle ventilene",short:"Tøm",have:[...WING,"Vann inni"],ghost:["Vinge","Midtfelt"],glow:["Ventil skulder","Ventil nede","Inflator"],
    out:[{part:"Vann inni",to:[-.04,-.2,0],at:[.2,1]}],hold:3.4,cam:{az:0,el:4,pad:1.1,fit:WING},
    tag:[{part:"Ventil skulder",text:"Skulderventil"},{part:"Ventil nede",text:"Nedre ventil"},{part:"Inflator",text:"Inflator"}],
    gjor:"Snu vesten og tøm ut vannet gjennom inflatoren og hver tømmeventil etter tur. Trykk begge knappene på inflatoren mens du skyller den.",
    hvorfor:"Da blir også ventilsetene skylt.",feil:"Skru ut ventilene for å vaske dem.",note:"Antall ventiler og hvor de sitter, varierer."},
  {id:"b4",name:"Tørk og lagre med luft i",short:"Lagre",have:[...WING,"Luft inni"],ghost:["Vinge"],in:[{part:"Luft inni",from:[0,0,0],at:[.1,.3]}],
    cam:{az:0,el:4,pad:1.1,fit:WING},tag:[{part:"Luft inni",text:"Litt luft holder veggene fra hverandre"}],
    gjor:"Blås den delvis opp og heng den i skygge i et kjølig rom. Se etter en dag eller to om det fortsatt står vann i den.",
    hvorfor:"Luften hindrer at veggene i blæra klistrer seg sammen.",feil:"Lagre den flatklemt, eller i bagasjerommet."}
];
