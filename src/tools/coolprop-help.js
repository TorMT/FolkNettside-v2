export const COOLPROP_HELP=[
  {
    id:"overview",
    title:"Oversikt",
    description:"Hva verktøyet gjør",
    body:"Ett punkt regner ut én tilstand. Flere punkter regner ut mange rader på en gang. Prosess kobler tilstander sammen med steg der én størrelse holdes konstant. Alle data viser alle egenskapene for en tilstand. Verdiene regnes om til SI før de sendes til CoolProp.",
    extra:"For lærebokoppgaver i bar og °C velger du disse enhetene. CoolProp får likevel SI-verdier."
  },
  {
    id:"diagram",
    title:"Diagrammer",
    description:"Metningskurve og hjelpelinjer",
    body:"Diagrammet kan vise mettet væske og mettet damp, isotermer, isobarer, linjer for dampkvalitet og punktene du har regnet ut. Du kan velge log P-h, lineær P-h, T-s eller P-v.",
    extra:"Rull for å zoome, dra for å flytte, Nullstill går tilbake til startutsnittet og PNG lagrer det du ser."
  },
  {
    id:"phase",
    title:"Fase",
    description:"Hvordan fasen bestemmes",
    body:"Verktøyet bruker CoolProps egen faseberegning (PhaseSI eller PropsSI('Phase', ...)) og skiller mellom tofase, superkritisk, gass / overhetet damp og væske / underkjølt. Nær metning er P og T ikke alltid nok til å finne dampkvaliteten.",
    extra:"I tofaseområdet bruker du dampkvaliteten Q eller en annen uavhengig størrelse som H, S eller D."
  },
  {
    id:"units",
    title:"Enheter",
    description:"Viste enheter og SI",
    body:"CoolProp PropsSI regner med trykk i Pa, temperatur i K, H og U i J/kg og S, Cp og Cv i J/(kg·K). Verktøyet regner om til og fra enhetene du velger.",
    extra:"Å bytte enhet endrer ikke den fysiske tilstanden."
  },
  {
    id:"basis",
    title:"Tabellreferanse for luft",
    description:"H, U og S som i læreboka",
    body:"CoolProp bruker sitt eget nullpunkt. Valget for tabellreferanse legger en konstant til entalpi, indre energi og entropi for luft, slik at tilstanden ved 1000 K og 1 bar stemmer med tabell A-22. Omregningen går begge veier: H, U og S du skriver inn regnes tilbake før PropsSI, og svarene regnes om til tabellens nullpunkt.",
    extra:"Bare nullpunktet flyttes. ΔH, ΔU og ΔS er uendret. Uten valget brukes CoolProps eget nullpunkt. CoolProp regner fortsatt med reell gass, så det kan være små avvik fra tabellen borte fra kalibreringspunktet."
  },
  {
    id:"errors",
    title:"Vanlige feil",
    description:"Hvorfor du får N/A eller feilmelding",
    body:"Vanlige årsaker er feil valgt enhet, en tilstand utenfor stoffets gyldige område, temperatur under trippelpunktet, en egenskap som ikke finnes for tilstanden, eller P og T akkurat på metning.",
    extra:"Sjekk enhetene først, og bruk deretter to uavhengige størrelser som er fysisk mulige."
  }
];

export function searchCoolPropHelp(query=""){
  const q=String(query).trim().toLocaleLowerCase();
  if(!q)return [...COOLPROP_HELP];
  return COOLPROP_HELP.filter(topic=>
    [topic.title,topic.description,topic.body,topic.extra]
      .join(" ")
      .toLocaleLowerCase()
      .includes(q)
  );
}
