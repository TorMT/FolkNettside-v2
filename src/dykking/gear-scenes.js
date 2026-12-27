// The 3D scenes on the equipment page: which model, what each part does, and how to show it.
// part: the start of a mesh name in the GLB. The model turns the part towards the reader; still keeps the angle of the view.
// keep: the other parts stay as they are when one is lit; without it they turn into an x-ray.
// go: another scene that shows the part closer. jump: a drawing further down the page. drill3d: the 3D drill that replaces a drawing.
// drill: the training session that uses the part. swell: how full the wing gets. bubbles: the part the gas leaves from. try: the drawing further down the page.
const view=(yaw,scale=.95,extra={})=>({pitch:.12,yaw,scale,mobileScale:.95,light:.95,...extra});

export const GEAR_SCENES=[
  {id:"dykker",name:"Hele dykkeren",title:"Hele dykkeren",model:"dykking-dykker",view:view(.9,1,{pitch:.3,mobileScale:.94}),keep:true,rows:true,person:true,follow:.3,fit:.62,to:"valve",toText:"Finn ventilen som ligger høyest",
    lead:"Dra i dykkeren for å snu ham rundt. Trykk på en del for å se hva den gjør.",
    parts:[
      {part:"Maske",drill:"grunnferdigheter",name:"Masken",go:"maske",text:"Gir luft foran øynene, så du ser skarpt. Nesa er med, så du kan blåse vann ut og trykkutjevne."},
      {part:"Pusteventil",drill:"gass",name:"Pusteventilen",go:"pusteventil",text:"Gir deg luft med samme trykk som vannet rundt deg, når du puster inn."},
      {part:"Førstetrinn",name:"Førstetrinnet",go:"pusteventil",text:"Sitter på flaskekranen og senker trykket før gassen går ut i slangene."},
      {part:"Flaske",drill:"trim",name:"Flasken",go:"dobbeltsett",text:"Gassen du puster. Flasken sitter midt på ryggen, og høyden påvirker hvordan du ligger i vannet."},
      {part:"Vinge",name:"Vingen",go:"vest",text:"Den oppblåsbare delen av vesten. Luft inn gir oppdrift, luft ut gjør deg tyngre."},
      {part:"Inflator",name:"Inflatoren",go:"vest",text:"Fyller og tømmer vingen. Henger på venstre side av brystet."},
      {part:"Drakt",drill:"pust",name:"Tørrdrakten",jump:"suit",jumpText:"Prøv ventilene på drakten",text:"Holder deg tørr. Gassen inni varmer og hindrer at drakten klemmer, men må ut igjen på vei opp."},
      {part:"Innventil",name:"Innventilen",jump:"suit",jumpText:"Prøv ventilene på drakten",text:"På brystet. Slipper gass inn i drakten når du går dypere."},
      {part:"Utventil",drill:"pust",name:"Utventilen",jump:"suit",jumpText:"Prøv ventilene på drakten",text:"På venstre overarm. Løft armen så ventilen ligger høyest, og gassen går ut."},
      {part:"Computer",name:"Computeren",go:"instrumenter",text:"På armen, der du kan se den mens du ligger flatt. Viser dybde, tid og hvor lenge du kan bli."},
      {part:"Lykt",name:"Lykta",go:"instrumenter",text:"Gir fargene tilbake nede i dypet, og brukes til signaler til makkeren."},
      {part:"Finner",drill:"frosk",name:"Finnene",go:"maske",text:"Bøyde knær holder finnene over kroppen, så du ikke virvler opp bunnen."}
    ]},
  {id:"vest",name:"Vest",title:"Vesten",model:"dykking-vest",view:view(.5,.86,{pitch:.2}),keep:true,to:"valve",toText:"Finn ventilen som ligger høyest",
    lead:"Vesten bærer flasken og holder deg flytende eller nøytral. Trykk på en del og se hva som skjer.",
    parts:[
      {part:"Inflatorknapp",drill:"opp-ned",name:"Inflatorknappen",swell:1.22,
        text:"Slipper luft fra flasken inn i vingen, så du får mer oppdrift. Bruk korte trykk, og vent litt mellom dem. Lufta utvider seg når du stiger."},
      {part:"Tømmeknapp",drill:"opp-ned",name:"Tømmeknappen",swell:.8,bubbles:"Munnstykke",
        text:"Åpner slangen så lufta kan gå ut. Løft enden av slangen over skulderen først, for lufta går bare oppover."},
      {part:"Munnstykke",name:"Munnstykket",swell:1.12,
        text:"Her kan du blåse opp vesten med munnen. Hold tømmeknappen inne mens du blåser, og slipp den før du tar munnen bort."},
      {part:"Skulderventil",drill:"opp-ned",name:"Skulderventilen",swell:.82,bubbles:"Skulderventil",
        text:"Dra i snora, så går lufta ut øverst. Virker når skulderen er det høyeste punktet på vingen. Plasseringen varierer mellom vester."},
      {part:"Bunnventil",drill:"opp-ned",name:"Bunnventilen",swell:.82,bubbles:"Bunnventil",
        text:"Brukes når du ligger vannrett eller med hodet ned, for da er ventilen høyest. Står du oppreist, kommer det ingen luft."},
      {part:"Lavtrykksslange",name:"Lavtrykksslangen",
        text:"Fører luft fra førstetrinnet til inflatoren. Fyller vesten seg av seg selv, kobler du fra slangen og tømmer vesten."},
      {part:"D-ringer",name:"D-ringene",
        text:"Feste for lykt, bøye og manometer. Fest utstyret tett inntil kroppen, så det ikke slepes i bunnen."},
      {part:"Skrittstropp",name:"Skrittstroppen",
        text:"Går mellom beina og hindrer at vesten kryper opp mot hodet når den er full."},
      {part:"Vektlommer",drill:"trim",name:"Vektlommene",
        text:"Bly som kan slippes med ett drag i håndtaket. Vis makkeren hvordan det virker før dere går i vannet."}
    ]},
  {id:"pusteventil",name:"Pusteventil",title:"Pusteventilen",model:"dykking-pusteventil",view:view(1.15,.86,{pitch:.15}),apart:.55,to:"reg",toText:"Se ventilen åpne og lukke",
    lead:"To trinn senker trykket fra flasken til det trykket du trenger på dybden.",
    parts:[
      {part:"Førstetrinn",name:"Førstetrinnet",text:"Senker flasketrykket til et mellomtrykk, omtrent 6 til 12 bar over trykket rundt deg."},
      {part:"DIN-kobling",name:"DIN-koblingen",text:"Skrus inn i kranen. O-ringen i enden tetter, så se at den er hel før du monterer."},
      {part:"Membran",name:"Membranen",text:"Skiller vannet fra lufta i huset. Når du puster inn, bøyes den innover og trykker på hevarmen."},
      {part:"Hevarm",name:"Hevarmen",text:"Membranen trykker hevarmen ned, og den åpner ventilen. Slutter du å suge, går den tilbake."},
      {part:"Ventilsete",name:"Ventilsetet",text:"Her stenges mellomtrykket ute. Er setet slitt, lekker ventilen små bobler."},
      {part:"Luftedusj",name:"Luftedusjen",text:"Trykker membranen inn med fingeren. Brukes for å blåse vann ut av ventilen."},
      {part:"Utåndingsventil",name:"Utåndingsventilen",text:"En myk flapp som slipper utpusten ut og holder vannet ute."},
      {part:"Manometer",drill:"gass",name:"Manometeret",text:"Viser trykket i flasken. Les av ofte, og si fra til makkeren når du når snutrykket."}
    ]},
  {id:"dobbeltsett",name:"Dobbeltsett",title:"Dobbeltsettet",model:"dykking-dobbeltsett",view:view(3.45,.8,{pitch:.25}),keep:true,to:"twin",toText:"Steng kraner og prøv en lekkasje",
    lead:"To flasker med felles gass og en kran som kan skille dem. Krever egen opplæring.",
    parts:[
      {part:"Isolator",name:"Isolatoren",text:"Er åpen under dykket, så begge flaskene tømmes likt. Stenges den, mister du bare gassen på den siden som lekker."},
      {part:"Høyre kran",name:"Høyre kran",text:"Stenger høyre førstetrinn, som vanligvis går til hovedventilen. Gassen i begge flaskene er fortsatt tilgjengelig fra venstre side."},
      {part:"Venstre kran",name:"Venstre kran",text:"Stenger venstre førstetrinn, som vanligvis går til reserven."},
      {part:"Manifold",name:"Manifolden",text:"Røret som binder flaskene sammen. Trykket blir likt i begge så lenge isolatoren er åpen."},
      {part:"Flaskebånd",name:"Flaskebåndene",text:"Holder flaskene parallelle, så manifolden ikke blir utsatt for vridning."}
    ]},
  {id:"boye",name:"Bøye",title:"Bøye og spole",model:"dykking-boye",view:view(.6,.84,{pitch:.2}),keep:true,drill3d:"smb",toText:"Skyt opp bøya i 3D",
    lead:"Overflatebøyen (SMB) viser båter hvor du er, og gir deg en snor å holde dybden etter.",
    parts:[
      {part:"Bøye",drill:"opp-ned",name:"Bøya",text:"Sendes opp fra dybden med litt luft i. Lufta utvider seg på vei opp, så du trenger ikke fylle den helt."},
      {part:"Overtrykksventil",name:"Overtrykksventilen",text:"Slipper ut overskuddet når lufta utvider seg, så bøya ikke sprekker."},
      {part:"Fylleåpning",name:"Fylleåpningen",text:"Her slipper du inn luft fra ventilen eller utpusten. Hold bøya unna kroppen og utstyret."},
      {part:"Spole",name:"Spolen",text:"Skal løpe fritt når bøya går opp. Hold i spolen, aldri i snora, og fest den ikke i deg selv mens den løper."},
      {part:"Dobbeltkrok",name:"Dobbeltkroken",text:"Låser snora på spolen når bøya er oppe."}
    ]},
  {id:"maske",name:"Maske og finner",title:"Maske og finner",model:"dykking-maske-finner",view:view(.25,.86,{pitch:.1}),keep:true,still:true,drill3d:"maske",toText:"Tøm masken i 3D",
    lead:"Masken gir luft foran øynene. Finnene gjør beina til motor.",
    parts:[
      {part:"Glass",drill:"grunnferdigheter",name:"Glasset",text:"Herdet glass. En ny maske må renses for silikonfilm før første dykk, ellers dugger den."},
      {part:"Skjørt",name:"Skjørtet",text:"Mykt silikon som tetter mot huden. Hår under kanten gir lekkasje."},
      {part:"Finneblad",drill:"flutter",name:"Finnebladet",text:"Bøyer seg i sparket og skyver vannet bakover."},
      {part:"Fjærstropp",name:"Fjærstroppen",text:"Holder hælen på plass, og er lett å ta av med hansker."}
    ]},
  {id:"instrumenter",name:"Instrumenter",title:"Computer, kompass og lykt",model:"dykking-instrumenter",view:view(.3,1,{pitch:.2}),keep:true,still:true,to:"instruments",toText:"Dra i dybden og les av",
    lead:"Instrumentene viser hvor dypt, hvor lenge og hvilken vei. Lykta gir farger og signaler.",
    parts:[
      {part:"Computer",name:"Computeren",text:"Måler dybde og tid, og regner ut hvor lenge du kan bli. Hver dykker har sin egen, og dere følger den strengeste."},
      {part:"Kompassrose",name:"Kompassrosen",text:"Dreies til kursen du skal holde. Hold kompasset vannrett og unna magneter og metall."},
      {part:"Nål",name:"Kompassnåla",text:"Peker mot magnetisk nord. Hold kroppen på linje med kompasset, og sikt mot noe foran deg."},
      {part:"Bryter",name:"Bryteren",text:"Skal kunne brukes med tykke hansker. Slå på lykta før du går ned, og ha en i reserve når det er mørkt."},
      {part:"Lyktehode",name:"Lyktehodet",text:"Smal stråle når langt og egner seg til signaler, for eksempel en rolig sirkel for OK. Bred stråle lyser opp det nære. Unngå å lyse makkeren i øynene."}
    ]}
];

export const gearScene=id=>GEAR_SCENES.find(item=>item.id===id)||GEAR_SCENES[0];
