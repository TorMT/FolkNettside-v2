// The calculation core reports in English. These are the messages a visitor can meet on the Engineering
// pages, in Norwegian. A message that is not here is shown as it is, so nothing is ever hidden.
const RULES=[
  [/^No hydrostatic geometry selected.*/,"Velg flatene av skroget som ligger i vannet."],
  [/([\d\s,.]+) open boundary edges/,"$1 åpne kanter"],
  [/([\d\s,.]+) non-manifold edges/,"$1 kanter med mer enn to flater"],
  [/([\d\s,.]+) degenerate triangles/,"$1 trekanter uten areal"],
  [/([\d\s,.]+) inconsistently oriented edges/,"$1 kanter der flatene vender hver sin vei"],
  [/Outward signed volume must be positive and non-zero/,"skroget vender innover eller har ikke volum"],
  [/No usable surface triangles/,"ingen flater som kan brukes"],
  [/Geometry has no measurable extent/,"modellen har ingen størrelse"],
  [/Non-finite vertex coordinates/,"modellen har ugyldige punkter"],
  [/^Finite-difference dV\/dT differs from average waterplane area over ([^;]+);.*$/s,"Volumet og vannlinjearealet passer ikke helt sammen fra $1. Det er vanlig der skroget har knekk."],
  [/^Geometry preflight is not vessel certification.*/,"Kontrollen gjelder bare formen på modellen."],
  [/^Displacement decreased between (.+) and (.+)$/,"Volumet minker fra $1 til $2. Sjekk skroget."],
  [/^(?:Area load|Dekkslast) line (\d+).*/s,"Dekkslast på linje $1: skriv t/m², x0, x1, y0, y1 og z."],
  [/^Point weight line (\d+).*/s,"Punktlast på linje $1: skriv masse, x, y og z."],
  [/^Area (?:load )?(\d+).*(?:outside the beam span|must be positive).*/s,"Dekkslast $1 er ugyldig eller ligger utenfor skipet."],
  [/^Point weight (\d+) is outside the beam span.*/s,"Punktlast $1 ligger utenfor skipet."],
  [/^Combined mass must be positive.*/s,"Samlet masse må være større enn null."],
  [/^Hull (?:baseline )?mass must be positive.*/s,"Skriv inn skrogmassen. Den må være større enn null."],
  [/^Hull girder needs .*/s,"Skriv inn E, I og avstand c som positive tall, og velg 2–50 elementer."],
  [/^Uniform beam hull weight requires baseline hull CG at mid-span.*/s,"For et flytende skip med jevn skrogmasse må tyngdepunktet ligge midt på skipet. Bruk tabellen for skrogmasse ellers."],
  [/^Floating reference blocked:.*/s,"Skipet er ikke i likevekt. Juster masse, tyngdepunkt eller dypgang, eller velg opplagere som tar opp kreftene."],
  [/^Floating equilibrium failed.*/s,"Skipet er ikke i likevekt, så det flytende tilfellet kan ikke regnes."],
  [/^Pressure-to-beam requires passing.*/s,"Trykket må stemme med volumet før det kan brukes på bjelken."],
  [/^Non-negligible horizontal pressure force.*/s,"Trykket gir en kraft forover eller sidelengs, og det kan ikke bjelken ta med."],
  [/^Target volume (\S+) m\^3 is outside.*/s,"Skroget kan ikke fortrenge $1 m³. Velg et mindre deplasement."],
  [/^Hydro draft solver did not converge.*/s,"Fant ikke dypgangen. Prøv et annet deplasement."],
  [/^Hydro \w+ equilibrium did not converge.*/s,"Fant ingen likevekt innenfor vinklene som ble prøvd."],
  [/bracket|sign change/i,"Fant ingen likevekt innenfor vinklene som ble prøvd."],
  [/^Hydro numerical consistency blocked.*/s,"Volumet øker ikke jevnt med dypgangen. Sjekk skroget."],
  [/^Hydro preflight blocked.*/s,"Skroget besto ikke kontrollen."],
  [/^Section row (\d+).*/s,"Feil i tverrsnittet på linje $1."],
  [/^SAC needs hull geometry|^No selected hull geometry for SAC/,"Velg flatene av skroget først."],
  [/^SAC preview exceeds.*/s,"Modellen har for mange trekanter til å lage kurven."],
  [/^Wave period.*/s,"Perioden må være mellom 0 og 1000 sekunder."],
  [/^Wave height.*/s,"Bølgehøyden må være mellom 0 og 100 meter."],
  [/^Water depth must be positive/,"Vanndypet må være større enn null."],
  [/^diameter must be positive/,"Diameteren må være større enn null."],
  [/^thrust must be non-negative/,"Skyvekraften kan ikke være negativ."],
  [/^inflowSpeed must be non-negative/,"Innstrømningen kan ikke være negativ."],
  [/^speed must be non-negative/,"Farten kan ikke være negativ."],
  [/.*truncated or corrupt.*/s,"Filen er avkuttet eller ødelagt (truncated or corrupt)."],
  [/^Longest dimension reads as (.+) with units set to (\w+)\..*$/s,"Modellen blir $1 lang med enheten $2. Prøv en annen enhet hvis det er feil."]
];
export function norwegianMessage(value){
  let text=String(value?.message||value||"");
  for(const [pattern,answer] of RULES){
    const next=text.replace(pattern,answer);
    if(next!==text){text=next;if(pattern.source.startsWith("^"))break}
  }
  return text;
}
