export const DIVERSE_MODULES=[
  {
    id:"bilder",
    title:"Bilder",
    short:"IMG",
    route:"/diverse/bilder",
    status:"native",
    access:"public",
    category:"Foto",
    summary:"Offentlig bildefeed fra Google Drive. Hver undermappe blir et album med eget navn og bildene vises i en karusell.",
    storage:"public-google-drive",
    sync:"scheduled-index"
  },
  {
    id:"dykking",
    title:"Dykking",
    short:"DYKK",
    route:"/dykking",
    status:"native",
    access:"public",
    category:"Outdoor",
    summary:"Samlesiden for dykking: kartet er ute, og utstyr, teknikk, øvelser og øving til eksamen er under arbeid.",
    legacyUrl:null,
    storage:"none",
    sync:"none"
  },
  {
    id:"diving",
    title:"Dykkekart",
    short:"DIVE",
    route:"/diverse/diving",
    status:"native",
    access:"public",
    category:"Outdoor",
    summary:"Offentlig dykkekart med kilder, dybder og fauna. Personlig dykkelogg med lokal og kryptert Drive-synk.",
    legacyUrl:null,
    storage:"local+encrypted-google-drive",
    sync:"site-google-session"
  },
  {
    id:"brewing",
    title:"Brygging",
    short:"BREW",
    route:"/diverse/brewing",
    status:"native",
    access:"optional",
    category:"Data",
    summary:"Brygging med hydrometer, logger, oppskrifter og kryptert personlig råvarelager. Google Drive bruker sidens felles innlogging.",
    legacyUrl:"https://tormt.folk.ntnu.no/diverse/Brygging/",
    storage:"local+google-drive",
    sync:"site-google-session"
  },
  {
    id:"njord",
    title:"Njord",
    short:"CAD",
    route:"/engineering",
    status:"superseded",
    access:"public",
    category:"Engineering",
    summary:"CAD- og hydrostatikkfunksjoner flyttes inn i Engineering Workspace i stedet for å leve som egen mini-app.",
    legacyUrl:"https://tormt.folk.ntnu.no/diverse/Njord/",
    storage:"local",
    sync:"optional-account"
  },
  {
    id:"sandalen",
    title:"Sandalen Gård",
    short:"SG",
    route:"/diverse/sandalen",
    status:"migration",
    access:"optional",
    category:"Operations",
    summary:"Native v2-hub for Sandalen-lenkene med SandalenTools bevart in-view til selve verktøyet har full v2-paritet.",
    legacyUrl:"https://tormt.folk.ntnu.no/diverse/SandalenG%C3%A5rd/",
    storage:"local",
    sync:"optional-account"
  },
  {
    id:"matpris",
    title:"Matprissøk",
    short:"PRICE",
    route:"/diverse/matpris",
    status:"migration",
    access:"public",
    category:"Utility",
    summary:"Rekonstruert native v2-klient for Kassalapp-søk, EAN-basert butikkprissammenligning og lokal handleliste; API-nøkkelen ligger kun i serverproxyen.",
    legacyUrl:null,
    storage:"local+server-proxy",
    sync:"none"
  },
  {
    id:"leseravnen",
    title:"LeseRavnen demo",
    short:"READ",
    route:null,
    status:"preserved",
    access:"public",
    category:"Prototype",
    summary:"Ekstern fullskjerm-demo for leseglede, fokus og progresjon. Åpnes direkte på GitHub Pages; testdata og apputvikling holdes helt adskilt fra FolkNettside v2.",
    legacyUrl:null,
    externalUrl:"https://tormt.github.io/LeseRavnen/",
    storage:"separate-external-demo",
    sync:"separate-demo"
  },
  {
    id:"dykkecomputer",
    title:"Dykkecomputer",
    short:"DC",
    route:null,
    status:"prototype",
    access:"public",
    category:"Prototype",
    summary:"Studentprosjekt: dykkecomputer for underarmen. Simulatoren kjører den ekte fastvaren (deko, gassplan, alarmer, sendere) i nettleseren, og mobilappen kobler til maskinvaren over Bluetooth. Ikke til ekte dykking.",
    legacyUrl:null,
    externalUrl:"./assets/demos/dykkecomputer/",
    storage:"browser-only-demo",
    sync:"none"
  },
  {
    id:"dpv",
    title:"DPV (Underwater Scooter)",
    short:"DPV",
    route:null,
    status:"prototype",
    access:"public",
    category:"Prototype",
    summary:"Studentprosjekt: billig undervannsscooter for dykkere med tek-fart, dimensjonert for 40 m. Startmodell i 3D med innmat, utregninger av trykkhus, oppdrift og trim, budsjett og logg. Ikke testet i vann.",
    legacyUrl:null,
    externalUrl:"./assets/demos/dpv/",
    storage:"browser-only-demo",
    sync:"none"
  },
  {
    id:"medisin",
    title:"MedisinTimer",
    short:"TIME",
    route:"/diverse/medisin",
    status:"migration",
    access:"optional",
    category:"Utility",
    summary:"Native v2-timere, dosehistorikk og nivåkurver med lokal + Google Drive-synk. Legacy kalkulatorer og delingskoder er bevart separat til paritet er bekreftet.",
    legacyUrl:"https://tormt.folk.ntnu.no/diverse/MedisinTimer/",
    storage:"local+google-drive",
    sync:"site-google-session"
  },
  {
    id:"laos",
    title:"LAOS",
    short:"LAOS",
    route:"/diverse/laos",
    status:"native",
    access:"public",
    category:"Archive",
    summary:"Alle tre originale LAOS-PDF-ene er overført til v2, med filintegritetstest og Courses-ressurser i samme oversikt.",
    legacyUrl:null,
    storage:"repository-files",
    sync:"none"
  },
  {
    id:"andrekok",
    title:"AndreKokSider",
    short:"KOK",
    route:"/diverse/andrekok",
    status:"native",
    access:"public",
    category:"Study",
    summary:"Folk-sider ved NTNU med studie, årskull og rating. Kjemisidene synkes fra perrur hver måned.",
    legacyUrl:null,
    storage:"versioned-catalog",
    sync:"monthly"
  }
];

export function diverseModule(id){
  return DIVERSE_MODULES.find(module=>module.id===id)||null;
}

export function nativeDiverseModules(){
  return DIVERSE_MODULES.filter(module=>module.route);
}
