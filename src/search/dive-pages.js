// The diving pages in the site search. Written by hand and small, because the search loads with the front
// page and the diving modules do not.
const page=(label,text,part,words,del="")=>({label,text,route:`/dykking/${part}${del?`?del=${del}`:""}`,keywords:[`dykking dykk ${words}`]});
export const DIVE_PAGES=[
  page("Dykkeutstyr","Hva hver del er, og hva den gjør","utstyr","utstyr regulator vest vinge bcd maske finner smb bøye lykt computer"),
  page("Sett sammen enkelflaske","Bakplate, vinge og regulator, steg for steg","oppsett","oppsett vanlig setup singel single flaske backplate","enkel"),
  page("Sett sammen dobbeltsett","To flasker med manifold, steg for steg","oppsett","oppsett setup twinset doble flasker tek manifold","dobbel"),
  page("Sett sammen sidemount","Flasker langs sidene, steg for steg","oppsett","oppsett setup side mount tek","sidemount"),
  page("Slangeføring på enkelflaske","Hvor hver slange går","oppsett","slanger hose routing vanlig setup reserve octopus","slanger-enkel"),
  page("Lang slange på dobbeltsett","Slik legges long hose og halsreserve","oppsett","long hose longhose slangeføring slanger hose routing hogarth dir necklace","slanger-dobbel"),
  page("Lang slange på sidemount","Slik legges long hose og halsslange","oppsett","long hose longhose slangeføring slanger hose routing","slanger-sidemount"),
  page("Hvor dykkeutstyret bør sitte","Lykt, kniv, bøye og manometer","oppsett","plassering lykt kniv smb spool","plassering"),
  page("Passer tørrdrakten","Prøv om drakta er stor nok","oppsett","tørrdrakt drysuit størrelse","drakt"),
  page("Vedlikehold av dykkeutstyr","Skyll, tørk, lagre og kontroller","vedlikehold","skylling lagring maintenance"),
  page("Service på regulator","Sju førstetrinn og fjorten andretrinn fra hverandre og sammen igjen","service","regulator service overhaling oksygenvask o2 apeks dst tek3 ds4 fsr xtx50 scubapro mk25 mk17 g260 s600 aqualung legend lx calypso titan atx atx50 atx200 xtx200 xtx100 xtx40 xtx20 xl4 mares abyss prestige poseidon cyklon jetstream atomic b2 t2 z2 3d-print stl verktøy 1. trinn 2. trinn"),
  page("Reparasjon av tørrdrakt","Lekkasje, mansjetter, glidelås og hansker","drakt","tørrdrakt drysuit lim mansjett glidelås hull tørrhansker"),
  page("Reservedeler til dykkeutstyr","Servicesett, slanger og butikker, med handleliste","reservedeler","deler servicesett o-ring kjøpe butikk"),
  page("Dykketeknikk","Trim, spark og oppdrift","teknikk","trim frog kick spark oppdrift buoyancy"),
  page("Dykkeøvelser","P1, P2 og P3 med animasjoner","ovelser","øvelser drills p1 p2 p3 redning maske"),
  page("Planlegg dykket","Gass, dybde og tid","planlegg","plan gassplan sac luftforbruk"),
  page("Øv til dykkeeksamen","Oppgaver med fasit","eksamen","eksamen teori prøve p1 p2 p3"),
  page("Førstehjelp ved dykking","Oksygen, HLR og trykkfallssyke","forstehjelp","førstehjelp nødoksygen hlr trykkfallssyke dcs"),
  page("Nitrox og gassblanding","MOD, EAD og blanding","gass","nitrox trimix ean mod"),
  page("Rebreather","Slik virker sløyfa","rebreather","ccr rebreather kalk scrubber")
];
