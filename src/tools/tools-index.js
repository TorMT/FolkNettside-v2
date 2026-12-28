import {TOOL_REGISTRY} from "./tool-registry.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {hubHTML} from "../shell/hub-page.js?v=71310071537ab16ed64798d79eac7598647afd19";

/** Everything on the Verktøy page, in Norwegian. A tool in TOOL_REGISTRY must be in one of the groups. */
export const TOOL_GROUPS=[
  {name:"Skip og konstruksjon",items:[
    {title:"Engineering",text:"Velg et fartøy eller åpne ditt eget skrog.",route:"/engineering",keywords:["engineering","model"]},
    {title:"Hydrostatikk",text:"Oppdrift, stabilitet og GZ-kurve.",route:"/engineering/hydro",keywords:["hydro","stability","munin","gunnerus","dypgang"]},
    {title:"Styrke",text:"Rammer, bøyning og global bjelke.",route:"/engineering/structure",keywords:["structure","fem","girder"]},
    {title:"Motstand",text:"Friksjon og motstand mot fart.",route:"/engineering/resistance",keywords:["resistance","ittc"]},
    {title:"Propulsjon",text:"Skyvekraft og virkningsgrad for propell.",route:"/engineering/propulsion",keywords:["propulsion","propell","thrust"]}]},
  {name:"Modeller og filer",items:[
    {title:"CAD",text:"Åpne STEP, STL og Fusion-filer.",route:"/engineering/cad",keywords:["step","iges","fusion","f3z","munin"]},
    {title:"Modellinspektør",text:"Mål, tyngdepunkt og vannlinje på STL og 3MF.",route:"/tools/model-inspector"},
    {title:"Kretskort",text:"Se Gerber-filer lag for lag.",route:"/engineering/gerber",keywords:["gerber","pcb","kicad"]},
    {title:"Tannhjul",text:"Les KISSsoft-filer og se girene i 3D.",route:"/engineering/kisssoft",keywords:["kisssoft","gear","gir"]}]},
  {name:"Beregning",items:[
    {title:"Bølger og svingninger",text:"Bølgelengde, partikkelfart, egenperiode og resonans.",route:"/tools/waves",courses:/marin[\s-]*(dynamikk|hydro)/i,
      keywords:["bølge","bølger","bølgelengde","svingning","svingninger","egenperiode","egenfrekvens","resonans","dispersjon","demping","airy"]},
    {title:"Termodynamikk",text:"Stoffdata, prosesser og diagrammer med CoolProp.",route:"/tools/coolprop"},
    {title:"Fluidegenskaper",text:"Tetthet, viskositet og varmeledning.",route:"/tools/fluid"},
    {title:"Python",text:"Skriv og kjør Python i nettleseren.",route:"/tools/python"}]},
  {name:"Kjemi",items:[
    {title:"Krystallstrukturer",text:"Bygg og mål krystaller i 3D.",route:"/tools/crystal"},
    {title:"Periodesystem",text:"Søk og filtrer på egenskaper.",route:"/tools/periodic"},
    {title:"Molekyltegner",text:"Tegn strukturer og eksporter dem.",route:"/tools/chemistry-editor"}]},
  {name:"For nettsiden",items:[
    {title:"Lag et tema",text:"Velg farger og eksporter temaet.",route:"/settings/theme-studio/manual"},
    {title:"Tema fra bilde",text:"Hent fargene fra et bilde.",route:"/settings/theme-studio/image"},
    {title:"Krypter en fil",text:"Lås en fil med passord før den legges ut.",route:"/tools/vault"},
    {title:"Bruk uten nett",text:"Lagre verktøyene på telefonen.",route:"/settings/offline",keywords:["offline","last ned","app","installer"]}]}
];

/** Tool entries for the search: the names on the page, found by the English words too. */
export function searchableTools(allows=()=>true){
  return TOOL_GROUPS.flatMap(group=>group.items.filter(item=>allows(item.route)).map(item=>{
    const tool=TOOL_REGISTRY.find(entry=>entry.route===item.route);
    return {id:tool?.id||item.route,title:item.title,category:group.name,route:item.route,summary:item.text,
      keywords:[...(item.keywords||[]),...(tool?[tool.title,...(tool.keywords||[])]:[])]};
  }));
}

/** Quiet links from a course page to the tools made for that subject. */
export function courseToolLinks(course){
  const name=`${course?.code||""} ${course?.title||""}`;
  return TOOL_GROUPS.flatMap(group=>group.items).filter(item=>item.courses?.test(name))
    .map(item=>`<a class="btn" href="#${item.route}">${item.title}</a>`).join("");
}

export function toolsPageHTML({allows=()=>true,scene=null}={}){
  const old=TOOL_REGISTRY.filter(tool=>tool.legacyUrl&&allows(tool.route)&&allows("/diverse"));
  const groups=TOOL_GROUPS.map(({name,items})=>({name,items:items.filter(item=>allows(item.route)).flatMap(item=>{
    // A tool that is not fully moved keeps the link to its old version.
    const legacy=old.find(tool=>tool.route===item.route);
    return legacy?[item,{title:item.title+", gammel versjon",text:"Har noen funksjoner den nye mangler.",href:legacy.legacyUrl}]:[item];
  })})).filter(group=>group.items.length);
  return hubHTML({title:"Verktøy",note:"Beregninger og modeller som kjører rett i nettleseren.",groups,scene,className:"tools-hub"});
}
