// Texts and positions for the equipment page. Positions are in the units of the vest drawing.
export const VEST_BOX={x:80,y:20,width:510,height:640};
// `at` is where the number sits, `to` is the spot on the part that its line ends in.

export const VEST_PARTS=[
  {id:"inflate",name:"Inflatorknappen",at:[398,398],to:[446,348],action:"fill",
    text:"Slipper luft fra flasken inn i vesten. Du hører et sus, vesten blir større, og du blir lettere. Bruk korte trykk og vent litt mellom dem. Brukes for å bli nøytral nede og for å flyte godt i overflaten."},
  {id:"deflate",name:"Tømmeknappen",at:[560,350],to:[508,381],action:"deflate",
    text:"Åpner slangen så luften kan gå ut. Det virker bare når enden av slangen holdes høyere enn luften i vesten. Løft den over skulderen. Du blir tyngre. Brukes ved nedstigning og for å slippe ut luft på vei opp."},
  {id:"mouth",name:"Munnstykket",at:[560,478],to:[505,447],action:"mouth",
    text:"Du kan blåse opp vesten med munnen: blås i munnstykket mens du holder tømmeknappen inne, og slipp knappen før du tar munnen bort. Brukes i overflaten eller hvis inflatoren ikke virker."},
  {id:"shoulder",name:"Skulderventilen",at:[116,148],to:[180,190],action:"shoulder",
    text:"Du drar i snoren, og luft går ut øverst på vesten. Virker når skuldrene er det høyeste på deg. Brukes når du står oppreist eller ligger med overkroppen løftet. Plasseringen varierer mellom vester."},
  {id:"bottom",name:"Bunnventilen",at:[112,418],to:[180,449],action:"bottom",
    text:"Sitter nede på vesten. Du drar i snoren, og luft går ut hvis nedre del av vesten ligger høyest, altså når du ligger vannrett eller med hodet ned. Står du oppreist, kommer det ingen luft. Boblene i tegningen viser hvor den går ut."},
  {id:"hose",name:"Lavtrykksslangen",at:[420,82],to:[327,162],action:"fill",
    text:"Fører luft med mellomtrykk fra førstetrinnet til inflatoren. Kobles på med en hurtigkobling. Kontroller før dykket at den sitter. Henger knappen seg så vesten fylles av seg selv, kan du koble fra slangen mens du tømmer."},
  {id:"dring",name:"D-ringene",at:[112,270],to:[236,252],
    text:"Festepunkter for lykt, bøye, manometer og annet utstyr. Heng tingene tett inntil kroppen, så de ikke slepes i bunnen eller henger seg fast."},
  {id:"crotch",name:"Skrittstroppen",at:[168,566],to:[294,526],
    jacket:{name:"Magebåndet",to:[262,440],text:"Jakkevester har vanligvis ikke skrittstropp. Et bredt bånd rundt magen og et spenne over brystet holder vesten på plass. Stram så vesten ikke glir opp når den er full."},
    text:"Går mellom beina og holder vesten nede. Uten den kan vingevesten krype opp mot hodet når den er fylt i overflaten."},
  {id:"weight",name:"Vektene",at:[500,548],to:[378,488],
    text:"Bly i lommer på vesten eller på eget belte. De må kunne løses ut raskt med én hånd, og makkeren bør vite hvordan. Riktig mengde bly gjør at du trenger lite luft i vesten."}
];

/** The point as it is shown for a vest type, with position in per cent of the drawing. */
export function vestPoint(part,type){
  const shown=type==="jacket"&&part.jacket?{...part,...part.jacket}:part,{x,y,width,height}=VEST_BOX;
  return {id:part.id,action:part.action,at:shown.at,to:shown.to,name:shown.name,text:shown.text,x:(shown.at[0]-x)/width*100,y:(shown.at[1]-y)/height*100};
}

export const VALVE_TEXT={
  inflator:{name:"Inflatorslangen",yes:"Luften går ut. Skuldrene ligger høyest, og enden av slangen kan løftes over luften.",
    no:"Ingen luft ut. Luften ligger ikke ved skulderen, der slangen går ut av vesten. Løft overkroppen."},
  shoulder:{name:"Skulderventilen",yes:"Luften går ut. Ventilen sitter der luften har samlet seg.",
    no:"Ingen luft ut. Skulderen er ikke høyest. Løft overkroppen, eller bruk bunnventilen."},
  bottom:{name:"Bunnventilen",yes:"Luften går ut. Nedre del av vesten ligger høyt nok til at luften når ventilen.",
    no:"Ingen luft ut. Luften har steget opp mot skuldrene, bort fra ventilen. Legg deg flatere, eller bruk en av ventilene øverst."}
};
export const AIR_TEXT={top:"Luften ligger øverst, ved skuldrene.",back:"Luften ligger langs ryggen.",bottom:"Luften ligger nederst i vesten, mot hofta."};
