// A damaged zipper: how to see it, what you can do, and what the workshop does.
const ZIP=["Stoff","Bånd","Endestopp","Glider"],SUIT=["Drakt","Sko","Halsmansjett","Mansjett H","Mansjett V","Lås bånd","Lås tenner","Glider","Ventil bryst","Ventil arm"];
const flat={az:-12,el:50,pad:1.02,fit:["Stoff"]};
const only=(part,text)=>({part,text});

/** The six stages of the workshop job, drawn small. */
function stagesArt(){
  const names=["Varmer og tar ut","Sliper og renser","Merker midten","Limer i tynne lag","Legger ny lås fra midten","Ruller og teiper inni"];
  const zip=(colour,dash="")=>`<rect x="-42" y="-6" width="84" height="12" rx="3" fill="${colour}" ${dash}/>`;
  const icons=[
    `${zip("#c2a262")}<path d="M-20,-34 q8,10 0,20 M0,-34 q8,10 0,20 M20,-34 q8,10 0,20" stroke="#ffb35c" stroke-width="4" fill="none"/>`,
    `${zip("#2f5568")}<rect x="-6" y="-30" width="34" height="18" rx="4" fill="#9a5a2e"/><path d="M-30,-22 h16" stroke="#e8f4fa" stroke-width="4"/>`,
    `${zip("#2f5568")}<path d="M0,-26 V26" stroke="#7fe0a8" stroke-width="5"/>`,
    `${zip("#2f5568")}<path d="M-40,-3 H40 M-40,3 H40" stroke="#e0a84a" stroke-width="3"/><path d="M24,-34 L6,-10" stroke="#8a6b4a" stroke-width="8"/>`,
    `<g transform="translate(0 -14)">${zip("#c2a262")}</g><path d="M0,4 V24 M-8,16 L0,26 L8,16" stroke="#ffb35c" stroke-width="5" fill="none"/>`,
    `${zip("#c2a262")}<circle cx="-8" cy="-18" r="12" fill="none" stroke="#b9c8d0" stroke-width="6"/><path d="M-42,18 H42" stroke="#9ba3a8" stroke-width="9"/>`
  ];
  return `<svg viewBox="0 0 400 290" role="img" aria-label="Seks steg når verkstedet bytter glidelås" font-family="system-ui,sans-serif">${icons.map((icon,i)=>{
    const x=70+(i%3)*130,y=70+Math.floor(i/3)*140;
    return `<g transform="translate(${x} ${y})">${icon}</g><text x="${x}" y="${y+50}" fill="#ffb35c" text-anchor="middle" font-size="16">${i+1}</text><text x="${x}" y="${y+70}" fill="#e8f4fa" text-anchor="middle" font-size="12">${names[i]}</text>`;
  }).join("")}</svg>`;
}

export const WARNING="Dette er normalt en verkstedjobb. Glidelåsen er en av de dyreste delene av drakta, skjøten må være helt tett, og feil kan gi stor lekkasje, kulde og tap av oppdrift under vann. En skjevt limt lås kan også gjøre drakta vanskeligere å reparere etterpå.";
export const STEPS=[
  {id:"bz1",name:"Se om glidelåsen er ferdig",short:"Se etter skade",have:["Stoff","Bånd","Endestopp","Glider","Skadde tenner","Bøyd","Mangler","Rift","Salt","Lupe"],in:[{part:"Lupe",from:[-.18,0,0],at:[0,.8]}],hold:4,cam:{...flat},
    tag:[only("Bøyd","Bøyd tann"),only("Mangler","Tenner mangler"),only("Rift","Sprukket og frynset bånd")],
    gjor:"Dra den ut og se tann for tann og langs båndet. Skjeve eller manglende tenner, sprekker, frynser, knekk og en glider som hugger, er varsler. Salt og sand kan skylles bort, skader kan ikke.",hvorfor:"En skadet lås tetter ikke, og den kan gå fra litt fukt til åpen lekkasje.",feil:"Tvinge en glider som står fast."},
  {id:"bz2",name:"Bekreft lekkasjen",short:"Såpetest",have:[...ZIP,"Tenner","Skum","Lekkbobler"],in:[{part:"Skum",from:[0,.05,0],at:[0,.3]},{part:"Lekkbobler",from:[0,-.04,0],at:[.4,1]}],hold:3.6,cam:{...flat,el:36},
    tag:[only("Lekkbobler","Her lekker det")],
    gjor:"Lukk låsen, sett lett luft på drakta og stryk såpevann over låsen. Bobler viser hvor den lekker.",hvorfor:"Vått på brystet kan også komme fra en ventil eller en mansjett.",feil:"Anta at det er låsen."},
  {id:"bz3",name:"Bare skitt: rens, smør og test",short:"Skitt",have:[...ZIP,"Tenner","Voks","Hake"],in:[{part:"Voks",from:[-.27,0,0],at:[0,.6]},{part:"Hake",from:[0,.05,0],at:[.7,1]}],hold:3.4,cam:{...flat},
    gjor:"Er det bare skitt eller manglende voks, rengjør og smør som under Tørrdrakt, og test igjen.",hvorfor:"Ofte er det nok."},
  {id:"bz3b",name:"Skadet: ikke dykk med den",short:"Skadet",have:[...ZIP,"Skadde tenner","Rift","Teip","Kryss"],in:[{part:"Teip",from:[0,.08,0],at:[0,.5]},{part:"Kryss",from:[0,.05,0],at:[.6,1]}],hold:3,cam:{...flat},
    tag:[only("Kryss","Ikke teip, lim eller tettemasse")],
    gjor:"Er tenner eller bånd skadet, dykker du ikke i drakta før den er reparert.",hvorfor:"Det finnes ingen trygg nødreparasjon av en tett glidelås.",feil:"Teip, lim eller tettemasse over en skadet lås."},
  {id:"bz4",name:"Slik gjør verkstedet det",short:"Verkstedet",art:stagesArt(),
    gjor:"Verkstedet løsner det gamle limet med varme, spretter eventuelle sømmer, tar ut låsen, sliper og renser. Så merker de midten, legger tynne limlag, setter inn ny lås uten spenninger, ruller den fast og teiper skjøten på innsiden.",
    hvorfor:"Skjøten må sitte på millimeteren og ha jevnt trykk hele veien, mest i endene.",feil:"Legge flatene sammen før de er siktet inn. Kontaktlim kan knapt flyttes etterpå."},
  {id:"bz5",name:"Test før du stoler på den",short:"Test",model:"dykking-vedlikehold-drakt",have:[...SUIT],glow:["Lås tenner","Lås bånd"],cam:{az:0,el:6,pad:1.05,fit:SUIT},tag:[only("Lås tenner","Ny lås")],
    gjor:"Be om trykktest før du henter drakta, og prøv selv på grunt vann før et vanlig dykk.",hvorfor:"Feil viser seg ofte i endene.",feil:"Første prøve på et dypt eller kaldt dykk."}
];
export const BLOCKS=[
  {title:"Kan du gjøre det selv?",text:"Britiske dykkere har en veiledning som regner det som noe som kan læres. Da må du ha limt mansjetter med godt resultat, ha en form å jobbe over, riktig lim og god lufting, og tåle at drakta må til verksted hvis det ikke går. Gjør det ikke på en drakt med garanti, på en tynn pustende drakt uten erfaring, eller på en plastlås med egen monteringsmåte. Denne siden er ingen oppskrift."}
];
