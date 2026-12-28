// The wash tab when it may not speak for one maker: a general wash without any maker's numbers, then what
// the maker of each stage says (service-modeller.js puts them together).
const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const OWN="Vanlig verkstedpraksis, ikke fra en produsent.";

/* Replaces the steps of the DST guide that lean on Apeks' manuals. The others are general already. */
export const GENERAL={
  E1:step("Sorter","Kast delene som byttes. Skill metall fra gummi og plast, og hold delene fra 1. og 2. trinn hver for seg.","Bare metall går i kjemisk bad.","Gummi, plast eller silikon i ultralyd eller syre.",`[EIGA]; vanlig verkstedpraksis.`),
  E2:step("Grovvask","Vask i lunkent vann med mild såpe og myk børste. Børst ikke tetningskanter.","Fett og salt borte fra spor og gjenger.","Stålbørste.",OWN),
  E3:step("Ultralyd eller bad","Bruk et middel som tåler forkrommet messing og stål, med konsentrasjon, temperatur og tid fra databladet. Står det noe annet under «Det produsenten sier», gjelder det.",
    "Belegget er borte og kromen hel.","Saltsyre, eller for lang tid i syre.",OWN),
  E4:step("Skyll og tørk","Skyll godt i lunkent ferskvann med en gang, og blås tørt med ren, filtrert luft på lavt trykk eller la lufttørke.","Ikke vann i blindhull og gjenger.","La rensemiddelet tørke inn.",`[EIGA] 7.1.`),
  E12:step("O-ringer og fett","Bruk nye O-ringer fra delesettet, og fettet produsenten oppgir, i en veldig tynn hinne. Egen ren boks til oksygen.","Settet passer din modell og årgang.","Silikonfett eller petroleumsprodukter. Velge O-ring etter farge.",`[DGX].`),
  E14:step("Hva som ødelegger renheten","Vask på nytt hvis regulatoren har vært brukt med vanlig pusteluft, åpnet, fått feil fett eller du er i tvil.","Gassen den får må være så ren som produsenten krever.","Fylle med vanlig kompressorluft og så bruke rent oksygen.","[DAN]."),
  E15:step("Hvor mye oksygen","Grensen settes av produsenten, for hver modell og utgave. Les stegene under «Det produsenten sier», og regn det laveste som gjelder for hele regulatoren.",
    "I Europa gjelder egen kobling (M26, EN 144-3) over 22 % oksygen. Regn en standard DIN-regulator som en luftregulator til noe annet er bekreftet.","Tro at oksygenvask gjør en luftregulator godkjent for oksygen.","[EN]; [DIVERNET]."),
  E17:step("Ikke rent oksygen selv om den er vasket","La være hvis den ikke er merket og godkjent for det, hvis den har vært brukt på luft siden rensen, hvis rensen ikke er loggført, eller hvis en kontroll feilet. Åpne alltid kranen sakte.",
    "Logg, merking og kobling stemmer.","Dele regulator mellom luft og dekogass.","[WIL]; [BSEE].")
};

/** What the second stage's maker says. */
export const SECOND_SAYS={
  xtx50:step("Det Apeks sier om XTX50","Metalldelene kan gå i ultralyd med et egnet middel, for eksempel Biox. Gummidelene skal ikke i ultralyd eller syre. Fra fabrikken tåler den opptil 40 % oksygen, og opptil 100 % bare når den er renset, smurt og montert etter manualen og får hyperfiltrert gass.",
    "At gass og rens oppfyller det manualen krever.","Regne en vanlig vask som oksygenrens.","[XTX] s. 20."),
  g260:step("Det Scubapro sier om G260","Prosedyren har ingen vaskeoppskrift og sier ikke hvor mye oksygen 2. trinnet tåler. Den smører O-ringene med Christo-Lube MCG111, men ikke O-ringen til strømningsvingen. Ta strømningsbryteren av før vask.",
    "Spør Scubapro-forhandleren om oksygengrensen, og få svaret skriftlig.","Regne 2. trinnet som godkjent for oksygen fordi det er vasket.","[G260] s. 4–10.")
};
