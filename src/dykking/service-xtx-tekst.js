// The text of the Apeks XTX200/XTX100 and XTX40/XTX20. They share the manual (AP6209 issue 4, 2006) and the
// procedure with the XTX50, so the steps are the XTX50's own, with what differs written over them.
import {TEXT,FAULTS} from "./service-tekst.js";

const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});
const IDS=["B3","F3",...Array.from({length:17},(_,i)=>`D${i+1}`)];
/* The torques and pressures of the XTX50 carry the edition in the guide, as they do there. */
const EDITION={
  B3:{se:"1,0–1,5 tommer vannsøyle (2,5–3,7 mbar) ved mellomtrykk 9,5 ±0,5 bar (AP6209 utg. 4). Høyt tall: lav arm, stram fjær, lavt mellomtrykk. Lavt tall eller susing: høy arm, slitt sete."},
  F3:{gjor:"Mål åpningsmotstanden. Pust så rolig og så dypt."},
  D15:{gjor:"Nye O-ringer i begge ender av mutteren, skru på og trekk til 5 Nm (AP6209 utg. 4) mens du holder varmeveksleren. Med ca. 200 bar, justerskruen helt ute og venturi på «+»: trykk dusjen med XTX-verktøyets side «ingen luft», så siden «luft»."}
};
const base=changes=>Object.fromEntries(IDS.map(id=>[id,{...TEXT[id],...EDITION[id],...changes[id]}]));

const virker=()=>step("Slik virker et balansert 2. trinn","Luft fra 1. trinn går gjennom metallsetet og presser mot gummisetet på ventilen. Når du puster inn, går membranen inn og trykker armen ned. Armen drar ventilen bort fra setet, og luften strømmer ut. Slipper du, skyver fjæra ventilen tilbake.",
  "Kanalen gjennom ventilen: det samme trykket kommer inn i balansekammeret bak den. Da skyver det omtrent like mye begge veier, og fjæra kan være lett.",
  "Tro at fjæra alene holder mot mellomtrykket.","[XTX] s. 22, 24 (delene). Forklaringen av balanseringen er allment kjent teori.","Tegningen er skåret gjennom og bevegelsen er overdrevet.");
const parts=(name,note)=>step(`Delene i ${name}`,"Legg delene i den rekkefølgen de kommer ut. Gummisetet og O-ringene i rødt byttes. Resten vaskes, kontrolleres og brukes igjen.",
  "Settet AP0219 ligger klart, en ny del for hver som kastes.","Blande gamle og nye O-ringer.","[XTX] s. 22, 24.",note);

/* ---------- XTX200 / XTX100 ---------- */
const METAL="XTX200 har blank krom og XTX100 sateng. Ellers er de like, og arbeidet er det samme som på XTX50.";
export const TEXT200={
  ...base({
    D3:{gjor:"Skru av frontdekselet med XTX-verktøyet, mot klokka. Dekselet har et innlegg av metall. Løft ut membranskiven (5) og membranen (6), og klem ut dusjknappen med fjær fra dekselet.",feil:"Verktøyet glipper og skader dekselet eller innlegget. Trykk det godt inn mens du vrir."},
    D4:{merk:`Varmeveksler AP5013 og ventilrør AP6216 (XTX200), AP5013/S og AP6216/S (XTX100). ${METAL}`}
  }),
  Virker:virker(),Deler:parts("XTX200 og XTX100",METAL)
};

/* ---------- XTX40 / XTX20 ---------- */
const KEY="unbrako, se manualen";
const SPACER="XTX40 har varmeveksler med ribber (AP5002). XTX20 har en glatt avstandsring (AP5003) på samme sted.";
export const TEXT40={
  ...base({
    B3:{se:"1,0–1,5 tommer vannsøyle (2,5–3,7 mbar) ved mellomtrykk 9,5 ±0,5 bar (AP6209 utg. 4). Høyt tall: lav arm, lavt mellomtrykk. Lavt tall eller susing: høy arm, slitt sete."},
    D1:{merk:"XTX40 og XTX20 har små T-stykker på eksosen (AP6219)."},
    D4:{gjor:`Skru av varmeveksleren eller avstandsringen. Skru justerskruen (35) mot klokka til den stopper (${KEY}), hold armen (23) inn mot røret, og trekk ventilrøret (20) ut av huset. Ta ut blindstykket (10) og venturispaken.`,merk:SPACER},
    D5:{navn:"Fjærpinne og justerskrue",gjor:`Skru justerskruen én omdreining med klokka med unbrako gjennom enden, så fjærpinnen (22) slipper, og ta pinnen ut. Faller den ikke ut, skyv den delvis ut med en 1/16" pinne av tre eller plast og trekk den ut. Skru ut justerskruen.`,se:"O-ringen (34). Pinnen er lett å miste.",merk:"Ingen ratt og ingen egen fjærjustering på XTX40 og XTX20."},
    D11:{navn:"Justerskrue og pinne",gjor:`Skru inn justerskruen med ny O-ring (34) til pinnehullene står overens (${KEY}), sett i pinnen, og skru litt tilbake så den låses.`},
    D12:{merk:SPACER},
    D15:{gjor:`Nye O-ringer i begge ender av mutteren, skru på og trekk til 5 Nm (AP6209 utg. 4) mens du holder varmeveksleren eller avstandsringen. Med ca. 200 bar, justerskruen skrudd ut (${KEY}) og venturi på «+»: trykk dusjen med XTX-verktøyets side «ingen luft», så siden «luft».`},
    D16:{gjor:`Still med justerskruen gjennom enden (${KEY}) til 1,0–1,5 tommer vannsøyle (2,5–3,7 mbar) ved mellomtrykk 9,5 ±0,5 bar og ca. 200 bar i flasken. Mot klokka gir lettere pust, med klokka tyngre.`,merk:"Dykkeren kan ikke justere dette i vannet. Innstillingen gjøres på benken."},
    F3:{merk:"XTX40 og XTX20 står ikke oppført for kaldt vann i manualen (s. 3)."}
  }),
  Virker:virker(),Deler:parts("XTX40 og XTX20",`Delene manualen merker for bytte (s. 24): O-ringer 9, 11, 19, 31 og 34, og gummisetet 29. ${SPACER}`)
};

/* ---------- common ---------- */
export const FAULT_ROWS=FAULTS.filter(row=>row[3].includes("XTX")).map(row=>[...row.slice(0,3),row[3].replace(/\[DST\][^;]*; /g,"")]);
export const STOP_ROWS=["Riper eller hakk i metallsetet eller på eksosflaten i 2. trinnet. [XTX] s. 17."];
export const KIT="Servicesettet for 2. trinn er AP0219.";
/* The tools of the XTX50 in the list of A4, and the hex keys for the XTX40. */
const TOOL=/XTX-verktøy|Seteverktøy|O-ringverktøy|Trepinne|Momentnøkkel|11\/16/;
export const TOOLS200=TEXT.A4.se.filter(line=>TOOL.test(line));
export const TOOLS40=[...TOOLS200,"Unbrako 5 mm (AT37) eller 6 mm (AT38) til justerskruen: manualen sier ikke hvilken, prøv den som passer uten slark."];
export const UNKNOWN200=["XTX200 / XTX100: manualen er lest for det som skiller dem fra XTX50. Hvilke delnummer den merker for bytte, er ikke kontrollert: rødt i 3D-en følger delingen for XTX50."];
export const UNKNOWN40=["XTX40 / XTX20: manualen sier ikke hvilken unbrako (5 eller 6 mm) som går til justerskruen.",
  "Om stripsen på munnstykket er merket for bytte på XTX40 / XTX20, er ikke bekreftet.",
  "Hvilke O-ringer i tegningen som har nummer 9 og 11, er tolket fra plasseringen. Se sprengskissen (s. 24)."];
