// The rest of the bag: wetsuit, boots, mask, fins, computer, torch, knife, spool and buoy.
const only=(part,text)=>({part,text});

export const STEPS=[
  {id:"x1",name:"Våtdrakt",have:["Våtdrakt","Bred henger","Våtdrypp"],in:[{part:"Våtdrypp",from:[0,.2,0],at:[0,1]}],hold:3,cam:{az:14,el:4,pad:1.02},
    tag:[only("Bred henger","Bred henger i skygge")],
    gjor:"Skyll i ferskvann, gjerne med såpe for våtdrakt. Tørk med vrangen ut på bred henger.",hvorfor:"Salt og svette gir slitasje og lukt.",feil:"Vaskemaskin, sterke vaskemidler og sol.",note:"Smør glidelåsen bare hvis produsenten sier det."},
  {id:"x2",name:"Sko, hansker og hette",short:"Sko",have:["Sko","Stativ","Skosand"],in:[{part:"Skosand",from:[0,.16,0],at:[0,1]}],hold:3,cam:{az:28,el:12,pad:1.1},
    tag:[only("Sko","Åpningen ned")],
    gjor:"Skyll inn og ut, vreng det som lar seg vrenge, og tørk med åpningen ned.",hvorfor:"Salt, sand og bakterier blir liggende inni.",feil:"Tørke på en panelovn."},
  {id:"x3",name:"Maske og snorkel",short:"Maske",have:["Maske","Maskeglass","Maskeboks"],in:[{part:"Maske",from:[0,.14,0],at:[.2,.8]},{part:"Maskeglass",from:[0,.14,0],at:[.2,.8]}],hold:3,
    cam:{az:14,el:42,pad:1.1,fit:["Maskeboks","Maske"]},tag:[only("Maskeboks","Maskeboksen")],
    gjor:"Skyll, desinfiser med et skånsomt middel ved behov, tørk og legg masken i boksen.",hvorfor:"Masken ligger mot ansiktet, og glass og skjørt må ikke klemmes.",feil:"La den ligge i sola eller i bunnen av bagen."},
  {id:"x4",name:"Finner",have:["Finner","Fotlommer","Finnesand","Dusj"],in:[{part:"Dusj",from:[-.2,0,0],at:[0,.8]}],out:[{part:"Finnesand",to:[0,0,.1],at:[.3,1]}],hold:3.6,
    cam:{az:0,el:56,pad:1.2,fit:["Finner","Fotlommer"]},fx:{type:"vann",pos:[.1,.15,.2],dir:[-.45,-1,0],length:.2,spread:.08},tag:[only("Fotlommer","Spenner og stropper")],
    gjor:"Skyll spenner og stropper, og lagre finnene flatt uten noe tungt oppå.",hvorfor:"Klemte blader kan bli skjeve.",feil:"La det ligge sand i spennen."},
  {id:"x5",name:"Computer",have:["Computer","Skjerm","Kontaktbelegg"],out:[{part:"Kontaktbelegg",to:[0,-.04,0],at:[.35,1]}],hold:3,
    cam:{az:24,el:52,d:.55,to:[-.17,-.055,-.08]},tag:[only("Kontaktbelegg","Belegg på ladekontaktene"),only("Skjerm","Computeren")],
    gjor:"Skyll godt og trykk på knappene i vannet. Tørk, og sjekk batteriet. Ladekontaktene skal være rene og tørre før du lader.",
    hvorfor:"Salt på metallkontakter gir korrosjon.",feil:"Lade mens kontaktene er våte.",note:"Lading og batteribytte varierer."},
  {id:"x6",name:"Lykter og o-ringer",short:"Lykt",have:["Lykt hus","O-ring"],in:[{part:"Lykthode",from:[-.09,0,0],at:[0,.01]}],off:{Lykthode:[.075,0,0]},glow:["O-ring"],
    cam:{az:-18,el:18,pad:1.15,fit:["Lykt hus","Lykthode","O-ring"],shift:[.03,0,0]},tag:[only("O-ring","O-ringen"),only("Lykthode","Lykthodet skrudd av")],
    gjor:"Skyll lykta lukket, tørk den helt, og åpne den så. Se på o-ringen og flaten den tetter mot. Fjern hår og sand, og smør tynt bare med det produsenten oppgir.",
    hvorfor:"Ett sandkorn over tetningen er nok til lekkasje.",feil:"Åpne en våt lykt, pirke ut o-ringen med metallspiss eller bruke mye fett."},
  {id:"x6b",name:"Et hår er nok",short:"Lekkasje",have:["Lykt hus","O-ring","Hår","Sand","Vanndråpe"],in:[{part:"Hår",from:[0,.05,0],at:[0,.3]},{part:"Vanndråpe",from:[.02,.03,.02],at:[.45,1]}],hold:3,
    cam:{az:-8,el:22,d:.34,to:[.026,.025,0]},tag:[only("Hår","Hår over tetningen"),only("Vanndråpe","Vannet følger håret inn")],
    gjor:"Ligger det et hår eller et sandkorn over o-ringen, finner vannet veien inn."},
  {id:"x7",name:"Kniv",have:["Knivskaft","Slire"],in:[{part:"Kniv",from:[.13,0,0],at:[0,.01]},{part:"Knivskaft",from:[.13,0,0],at:[0,.01]}],off:{Kniv:[-.12,0,0],Knivskaft:[-.12,0,0]},
    cam:{az:0,el:54,pad:1.15,fit:["Kniv","Knivskaft","Slire"],shift:[-.06,0,0]},tag:[only("Slire","Slira tørkes for seg")],
    gjor:"Skyll, ta kniven ut av slira og tørk begge. Se etter rust, og at låsen holder.",hvorfor:"Vann i slira holder bladet fuktig.",feil:"Lagre den våt i slira."},
  {id:"x8",name:"Spole, snelle og SMB",short:"Spole og SMB",have:["Balje","Vann","Spole","SMB","Line"],grow:[],in:[{part:"SMB",from:[0,.1,0],at:[0,.4]},{part:"Line",from:[0,0,0],at:[.45,.55]}],
    cam:{az:0,el:56,pad:1,fit:["Balje"]},tag:[only("Spole","Lina rullet ut"),only("SMB","SMB fylles og tømmes")],
    gjor:"Rull ut lina, skyll og tørk før du ruller inn. Skyll SMB inni og gjennom ventilen, og heng den opp.",hvorfor:"Salt blir liggende i det som er rullet opp.",feil:"Lagre dem sammenrullet og våte."}
];
