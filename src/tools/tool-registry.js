export const TOOL_REGISTRY=[
  {
    id:"python-workbench",
    title:"Python workbench",
    short:"PY",
    route:"/tools/python",
    status:"prototype",
    parity:"partial",
    legacyUrl:"https://tormt.folk.ntnu.no/includes/kodeLesere/pyview.html",
    category:"Developer",
    summary:"Skriv og kjør Python i nettleseren, med utskrift, figurer og nedlasting av koden.",
    keywords:["python","pyodide","notebook","code","run","editor","plot"]
  },
  {
    id:"fluid",
    title:"Fluid properties",
    short:"FL",
    route:"/tools/fluid",
    status:"full",
    parity:"full",
    category:"Engineering",
    summary:"Raske overslag av tetthet, viskositet og varmeledning for vann og vanlige gasser.",
    keywords:["fluid","properties","density","viscosity","Prandtl","thermal","air","water"]
  },
  {
    id:"waves",
    newTool:true,
    title:"Waves and vibrations",
    short:"WV",
    route:"/tools/waves",
    status:"full",
    parity:"full",
    category:"Engineering",
    summary:"Lineær bølgeteori og svingning med én frihetsgrad.",
    keywords:["waves","airy","dispersion","vibration","sdof","resonance","damping","DLF"]
  },
  {
    id:"periodic",
    title:"Periodic table",
    short:"PT",
    route:"/tools/periodic",
    status:"full",
    parity:"full",
    category:"Chemistry",
    summary:"Periodesystemet med søk, filtre og fase ved valgt temperatur.",
    keywords:["periodic","elements","chemistry","crystal","atomic","material"]
  },
  {
    id:"coolprop",
    title:"CoolProp",
    short:"CP",
    route:"/tools/coolprop",
    status:"full",
    parity:"full",
    category:"Engineering",
    summary:"Stoffdata, prosesser, tabeller og diagrammer med CoolProp.",
    keywords:["coolprop","thermodynamics","fluid","properties","process","batch","diagram"]
  },
  {
    id:"crystal",
    title:"Crystal structures",
    short:"3D",
    route:"/tools/crystal",
    status:"full",
    parity:"full",
    category:"Chemistry",
    summary:"Bygg og mål krystaller i 3D, med hull, plan og gitterfeil.",
    keywords:["crystal","bcc","fcc","hcp","diamond","nacl","measurement","polyhedra","dopant","vacancy"]
  },
  {
    id:"chemdraw",
    title:"Chemical structure editor",
    short:"CH",
    route:"/tools/chemistry-editor",
    status:"full",
    parity:"full",
    category:"Chemistry",
    summary:"Tegn molekyler, og hent inn eller lagre MOL og SMILES.",
    keywords:["chemistry","molecule","mol","smiles","structure","editor"]
  },
  {
    id:"stl-advanced",
    title:"Advanced model inspector",
    short:"STL",
    route:"/tools/model-inspector",
    status:"full",
    parity:"full",
    category:"Engineering",
    summary:"Mål, finn tyngdepunkt og legg vannlinje på STL- og 3MF-modeller.",
    keywords:["stl","3d","hydro","measure","cg","cb","waterline","trim","heel","alignment"]
  },
  {
    id:"encrypted-resources",
    newTool:true,
    title:"Encrypted resources",
    short:"SEC",
    route:"/tools/vault",
    status:"prototype",
    parity:"partial",
    category:"Privacy",
    summary:"Lås en fil med passord før den legges ut, og åpne den igjen.",
    keywords:["encrypt","vault","protected","password","static","files","privacy"]
  },
  {
    id:"theme-creator",
    title:"Theme creator",
    short:"TH",
    route:"/settings/theme-studio/manual",
    status:"full",
    parity:"full",
    category:"Developer",
    summary:"Lag et fargetema selv og eksporter det.",
    keywords:["theme","css","colors","settings","developer"]
  },
  {
    id:"image-theme",
    title:"Image to theme",
    short:"IMG",
    route:"/settings/theme-studio/image",
    status:"full",
    parity:"full",
    category:"Developer",
    summary:"Hent fargene fra et bilde og lag et tema av dem.",
    keywords:["image","theme","palette","colors","json","css","export"]
  }
];

export function activeTools(){
  return TOOL_REGISTRY.filter(tool=>tool.route&&tool.status!=="planned");
}

export function visibleTools(){
  return TOOL_REGISTRY.filter(tool=>tool.route||tool.legacyUrl);
}

export function toolById(id){
  return TOOL_REGISTRY.find(tool=>tool.id===id)||null;
}

export function toolParityComplete(tool){
  return Boolean(tool)&&tool.parity==="full";
}

export function toolsNeedingParityReview(){
  return TOOL_REGISTRY.filter(tool=>tool.parity!=="full");
}
