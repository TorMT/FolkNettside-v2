// The cylinder: the boot, rust, the valve, how it is stored and the stamp that says when it was checked.
const BARE=["Flaske","Kran","Kranratt"],BOOTED=[...BARE,"Sokk"];
const OFF=[0,-.17,0];
const front={az:0,el:8,pad:1.1};

export const STEPS=[
  {id:"f1",name:"Ta av sokken",short:"Sokken av",have:[...BARE,"Salt sokk"],in:[{part:"Sokk",from:[0,.17,0],at:[.15,.85]}],off:{Sokk:OFF},hold:3.2,
    cam:{...front,fit:[...BOOTED],shift:[0,-.07,0],pad:1.2},tag:[{part:"Salt sokk",text:"Salt og vann under sokken"},{part:"Sokk",text:"Dra den av nedover"}],
    gjor:"Legg flaska støtt, eller få en til å holde den. Dra av sokken.",
    hvorfor:"Saltvann blir liggende mellom sokken og flaska, og der ruster den.",
    feil:"Aldri ta den av.",note:"Sitter sokken svært hardt, kan verkstedet ta den av. Noen flasker har rund bunn og kan ikke stå uten sokk."},
  {id:"f1b",name:"Skyll flaske og sokk",short:"Skyll",have:[...BOOTED,"Dusj"],off:{Sokk:OFF},
    in:[{part:"Dusj",from:[.1,.06,0],at:[0,.4]}],out:[{part:"Salt sokk",to:[0,-.08,0],at:[.35,1]}],hold:3.6,
    cam:{...front,fit:[...BOOTED,"Dusj"],shift:[0,-.06,0]},fx:{type:"vann",pos:[.09,.31,.07],dir:[-.25,-1,-.2],length:.62,spread:.05,speed:.8},
    gjor:"Skyll bunnen, kranen og halsen med ferskvann. Skyll sokken innvendig også.",sjekk:"Ingen hvite korn igjen, verken på flaska eller i sokken."},
  {id:"f2",name:"Se etter rust, og tørk",short:"Rust",have:[...BARE,"Rust"],glow:["Rust"],
    cam:{az:12,el:4,d:.85,to:[0,-.28,0]},tag:[{part:"Rust",text:"Rust, groper eller dype riper?"}],
    gjor:"Se på bunnen og rundt halsen. Rust, groper eller dype riper viser du til fyllestasjonen. Tørk helt før sokken settes på igjen.",
    hvorfor:"Skader i godset må vurderes av en kontrollør.",feil:"Pusse og male over uten å få den sett på."},
  {id:"f3",name:"Stell kranen",short:"Kran",have:[...BARE,"Salt kran"],out:[{part:"Salt kran",to:[0,-.05,0],at:[.4,1]}],hold:3,
    cam:{az:18,el:14,d:.62,to:[0,.31,0]},fx:{type:"vann",pos:[-.02,.42,.05],dir:[0,-1,0],length:.14,to:.9},
    arrow:{around:"Kranratt",axis:[1,0,0],dir:1,radius:.045},tag:[{part:"Kranratt",text:"Aldri tving et tregt ratt"}],
    gjor:"Skyll rundt kranrattet og uttaket. Blås kort og svakt fra kranen, bort fra ansiktet, før du monterer regulatoren.",
    hvorfor:"Salt og vann i uttaket kan bli med inn i førstetrinnet.",feil:"Stramme kranen hardt igjen, eller tvinge et ratt som går tregt."},
  {id:"f4",name:"La det stå litt trykk i den",short:"Litt trykk",have:[...BARE,"Trykk inne"],ghost:["Flaske"],glow:["Trykk inne"],
    cam:{...front},tag:[{part:"Trykk inne",text:"Trykket holder fukten ute"}],
    gjor:"Tøm aldri flaska helt. Lukk kranen mens det er igjen litt trykk.",hvorfor:"Da kommer det ikke fuktig luft inn."},
  {id:"f4b",name:"Ikke tom og åpen",short:"Tom og åpen",have:[...BARE,"Fukt","Rust inni"],ghost:["Flaske"],
    in:[{part:"Fukt",from:[0,.5,0],at:[0,.7]},{part:"Rust inni",from:[0,0,0],at:[.7,1]}],spin:[{part:"Kranratt",axis:[1,0,0],turns:1,at:[0,.3]}],hold:3.4,
    cam:{...front},tag:[{part:"Fukt",text:"Fukt går inn"},{part:"Rust inni",text:"Rust på innsiden"}],
    gjor:"En tom flaske med åpen kran tar inn fuktig luft.",hvorfor:"Rust inni ser du ikke selv."},
  {id:"f4c",name:"Sett den stående og sikret",short:"Lagring",have:[...BOOTED,"Vegg","Stropp"],in:[{part:"Stropp",from:[0,.12,.1],at:[.1,.7]}],
    cam:{az:18,el:10,pad:1.05,fit:["Flaske","Vegg","Kran"]},tag:[{part:"Stropp",text:"Stropp mot veggen"}],
    gjor:"Sett flaska stående og sikret, på et tørt og kjølig sted.",feil:"Lagre den løs, så den kan velte."},
  {id:"f5",name:"Les stempelet",short:"Stempel",have:[...BOOTED,"Stempel","Lupe","Lupeglass"],in:[{part:"Lupe",from:[.12,-.08,.05],at:[0,.7]},{part:"Lupeglass",from:[.12,-.08,.05],at:[0,.7]}],hold:3,
    cam:{az:0,el:28,d:.66,to:[0,.2,0]},tag:[{part:"Stempel",text:"Stempelet på skulderen"}],
    gjor:"Finn stempelet på skulderen av flaska og les datoen for siste kontroll. Er du i tvil om den er gyldig, spør fyllestasjonen.",
    hvorfor:"Flasker til dykking skal til periodisk kontroll. Fyllestasjonen kan si om din er gyldig.",feil:"Regne med frister du har lest fra et annet land."}
];
