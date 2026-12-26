import {validateHydroModel} from "../model/hull-surface-validator.js";
import {analyzeModelDocument} from "../hydro/hydrostatics.js";
import {componentGroupTree} from "../model/component-groups.js";
import {norwegianMessage} from "../engineering/messages.js";
import {identifiedThrusterIntakes,manualThrusterAtComponent,modelThrusterCandidates} from "../model/thruster-intake.js";

const AXES=[
 ["1,0,0","+X"],["-1,0,0","−X"],["0,1,0","+Y"],["0,-1,0","−Y"],["0,0,1","+Z"],["0,0,-1","−Z"]
];
function elem(tag,cls,text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=text;
 return node;
}
function button(text,handler,cls="btn"){
 const node=elem("button",cls,text);node.type="button";
 node.addEventListener("click",handler);return node;
}
/** UI-only hierarchy and per-part inspection for any source CAD format.
 * The original ModelDocument is neither modified nor replaced by this UI.
 */
export function mountAssemblyInspector(host,model,scene,{updateWaterline=()=>{}}={}){
 const overrides={},selected=new Set(),manualFlow=new Map();
 let solo=false,playing=false;
 host.innerHTML='<section class="assembly-inspector">'+
   '<h3>Deler og grupper</h3>'+
   '<p class="muted">Deler med like navn samles i grupper (for eksempel Skrog → Fremre/Bakre). Åpne en gruppe for å velge enkeltdeler.</p>'+
   '<div data-cad-group-tree class="cad-group-tree" role="tree" aria-label="Delene i modellen"></div>'+
   '<p data-cad-selected class="muted" aria-live="polite">Velg en gruppe eller en del</p>'+
   '<div class="model-viewer-actions cad-group-actions">'+
     '<button type="button" data-cad-focus>Sentrer valgte</button>'+
     '<button type="button" data-cad-solo>Vis bare valgte</button>'+
     '<button type="button" data-cad-show>Vis alle</button>'+
   '</div>'+
   '<label class="model-viewer-label">Trekk valgte deler fra hverandre (bare visning)'+
     '<input data-cad-group-explode type="range" min="0" max="3" step=".05" value="0"></label>'+
   '<label class="model-viewer-label">Gruppenavn (for eksempel Skrog / Fremre)'+
     '<input type="text" data-cad-group-path maxlength="140" placeholder="Thruster / Fremre"></label>'+
   '<button type="button" data-cad-assign class="btn">Flytt valgte til gruppen</button>'+
   '<p class="muted">Grupperingen gjelder bare visningen her. Filen endres ikke.</p>'+
   '</section><section class="assembly-inspector">'+
   '<h3>Hydrostatikk av valgte deler</h3>'+
   '<p class="muted">Velg de lukkede skrogdelene, ikke maskineriet. Det regnes på den opprinnelige geometrien.</p>'+
   '<label class="model-viewer-label">Vannlinjens høyde Z (m)'+
     '<input data-cad-hydro-z type="number" step=".1" value="0"></label>'+
   '<button class="btn" type="button" data-cad-hydro-run>Kontroller og regn ut</button>'+
   '<p data-cad-hydro-result role="status" aria-live="polite">Velg skrogdeler og trykk på knappen.</p>'+
   '</section><section class="assembly-inspector">'+
   '<h3>Thrustere og vannstrøm</h3>'+
   '<p class="muted">Velg en thruster. Ringene går inn mot inntaket og pilen viser veien gjennom propellen. Dette viser bare retningen; det er ingen strømningsberegning.</p>'+
   '<label class="model-viewer-label">Skyveakse'+
     '<select data-cad-thrust-axis></select></label>'+
   '<label class="model-viewer-label">Propelldiameter (m)'+
     '<input data-cad-thrust-dia type="number" value="1" min=".01" max="200" step=".1"></label>'+
   '<div class="model-viewer-actions">'+
     '<button type="button" data-cad-thrust-mark>Merk valgte som thruster</button>'+
     '<button type="button" data-cad-thrust-play>Spill av ringene</button>'+
     '<button type="button" data-cad-thrust-clear>Fjern merkene</button>'+
   '</div><p data-cad-thrust-status role="status" aria-live="polite">Velg deler å merke.</p>'+
   '</section>';
 const $=selector=>host.querySelector(selector);
 const tree=$("[data-cad-group-tree]"),summary=$("[data-cad-selected]");
 const status=$("[data-cad-thrust-status]");
 const selectAxis=$("[data-cad-thrust-axis]");
 for(const [value,label] of AXES){
   const opt=elem("option",null,label);opt.value=value;selectAxis.append(opt);
 }
 const candidates=new Set(modelThrusterCandidates(model).map(c=>c.id));
 const synced=identifiedThrusterIntakes(model);
 function syncFlow(){
   const descriptors=new Map(synced.map(item=>[item.id,item]));
   for(const item of manualFlow.values())descriptors.set(item.id,item);
   const count=scene.actions.setThrusterFlows([...descriptors.values()]);
   scene.actions.playThrusterFlows(playing);
   status.textContent=count+" thrustere merket · pilene viser antatt vannretning.";
 }
 function choose(ids,label,{componentId=null}={}){
   selected.clear();
   for(const id of ids)selected.add(id);
   summary.textContent=label+" · "+selected.size+(selected.size===1?" del":" deler");
   $("[data-cad-group-explode]").value="0";
   scene.actions.setScopedExplode({ids:[],amount:0});
   if(componentId)scene.selectById(componentId);
   tree.querySelectorAll("[aria-selected]").forEach(node=>
     node.setAttribute("aria-selected",String(node.dataset.groupSelect===label)));
   $("[data-cad-group-path]").value="";
 }
 function renderTree(){
   tree.replaceChildren();
   const assembly=componentGroupTree(model,overrides);
   const renderLeaf=(item,parent)=>{
     const key=elem("button","cad-component-leaf","◦  "+item.name);
     key.type="button";key.dataset.groupSelect=item.name;
     key.setAttribute("role","treeitem");key.setAttribute("aria-selected","false");
     key.addEventListener("click",()=>choose([item.id],item.name,{componentId:item.id}));
     parent.append(key);
   };
   const renderGroup=(group,parent)=>{
     const details=elem("details","cad-group-node");
     details.open=group.path.split("/").length<2;
     const head=elem("summary","cad-group-header");
     const label=button("▣ "+group.name+" ("+group.ids.length+")",event=>{
       event.stopPropagation();choose(group.ids,group.path);
     },"cad-group-select");
     label.dataset.groupSelect=group.path;
     label.setAttribute("role","treeitem");label.setAttribute("aria-selected","false");
     head.append(label);details.append(head);
     const children=elem("div","cad-group-children");
     for(const sub of group.groups)renderGroup(sub,children);
     for(const component of group.components)renderLeaf(component,children);
     details.append(children);parent.append(details);
   };
   for(const group of assembly.groups)renderGroup(group,tree);
   for(const component of assembly.components)renderLeaf(component,tree);
   if(!assembly.total)tree.append(elem("p","muted","Fant ingen deler med geometri i filen."));
 }
 function resetScene(){
   solo=false;scene.actions.setIsolation(null);
   scene.actions.setScopedExplode({ids:[],amount:0});
   $("[data-cad-group-explode]").value="0";
   selected.clear();
   summary.textContent="Alle deler vises";
   updateWaterline();
 }
 renderTree();
 $("[data-cad-focus]").addEventListener("click",()=>{
   if(selected.size)scene.actions.focusComponents([...selected]);
 });
 $("[data-cad-solo]").addEventListener("click",()=>{
   if(!selected.size){summary.textContent="Velg en del eller gruppe først";return}
   solo=true;scene.actions.setIsolation([...selected]);
   scene.actions.focusComponents([...selected]);updateWaterline();
 });
 $("[data-cad-show]").addEventListener("click",resetScene);
 $("[data-cad-group-explode]").addEventListener("input",event=>{
   scene.actions.setScopedExplode({ids:[...selected],amount:Number(event.currentTarget.value)});
   updateWaterline();
 });
 $("[data-cad-assign]").addEventListener("click",()=>{
   const path=$("[data-cad-group-path]").value.trim();
   if(!selected.size||!path){summary.textContent="Velg deler og skriv et gruppenavn";return}
   for(const id of selected)overrides[id]=path;
   renderTree();summary.textContent=selected.size+(selected.size===1?" del":" deler")+" flyttet til "+path;
 });
  $("[data-cad-hydro-run]").addEventListener("click",()=>{
    const report=$("[data-cad-hydro-result]");
    if(!selected.size){report.textContent="Velg skrogdelene først";return}
    const included=new Set(selected);
    const chosen=model.components.filter(component=>included.has(component.id)&&component.geometry);
    const triangles=chosen.reduce((sum,component)=>{
      const g=component.geometry;
      return sum+((g.indices?.length??g.positions.length/3)/3);
    },0);
    if(triangles>100000){
      report.textContent="Stor modell ("+Math.round(triangles)+" trekanter). Bruk Hydro under Engineering, så ikke nettleseren låser seg.";
      return;
    }
    try{
      const include=component=>included.has(component.id);
      const preflight=validateHydroModel(model,{include});
      if(!preflight.passed){
        report.textContent="Kan ikke regne på modellen: "+preflight.errors.slice(0,4).map(norwegianMessage).join("; ")+
          (preflight.errors.length>4?" (og flere feil)":"");
        return;
      }
      const waterline=Number($("[data-cad-hydro-z]").value);
      if(!Number.isFinite(waterline))throw Error("Skriv inn en vannlinje");
      const result=analyzeModelDocument(model,waterline,{include});
      report.textContent="Bare fra geometrien: volum "+result.volume.toFixed(5)+
        " m³; oppdriftssenter ("+result.centerOfBuoyancy.map(n=>n.toFixed(3)).join(", ")+
        ") m; vannlinjeareal "+result.waterplane.area.toFixed(4)+
        " m². Må kontrolleres mot andre beregninger, og skroget må være helt tett.";
    }catch(error){
      report.textContent="Kunne ikke regne: "+norwegianMessage(error);
    }
  });
 $("[data-cad-thrust-mark]").addEventListener("click",()=>{
   if(!selected.size){status.textContent="Velg en gruppe eller del først";return}
   const axis=selectAxis.value.split(",").map(Number);
   const diameter=Number($("[data-cad-thrust-dia]").value);
   if(!(diameter>0&&diameter<=200)){status.textContent="Skriv propelldiameteren i meter";return}
   let count=0;
   for(const id of selected){
     try{
       manualFlow.set(id,manualThrusterAtComponent(model,id,{thrustAxis:axis,diameter}));
       count++;
     }catch(error){status.textContent=String(error.message||error)}
   }
   syncFlow();
   status.textContent=count+(count===1?" del":" deler")+" merket · filen er ikke endret.";
 });
 $("[data-cad-thrust-play]").addEventListener("click",event=>{
   playing=!playing;
   const actual=scene.actions.playThrusterFlows(playing);
   playing=actual;
   event.currentTarget.textContent=playing?"Sett ringene på pause":"Spill av ringene";
 });
 $("[data-cad-thrust-clear]").addEventListener("click",()=>{
   manualFlow.clear();playing=false;
   scene.actions.playThrusterFlows(false);
   $("[data-cad-thrust-play]").textContent="Spill av ringene";
   scene.actions.setThrusterFlows([]);
   status.textContent="Merkene er fjernet.";
 });
 // Metadata is used only when the source defines an unambiguous orientation.
 if(synced.length)syncFlow();
 return {
   get selectedIds(){return [...selected]},
   get groupPaths(){return componentGroupTree(model,overrides)},
   dispose(){
     playing=false;scene.actions.playThrusterFlows(false);
     scene.actions.setThrusterFlows([]);
     host.replaceChildren();
   }
 };
}
