import {validateHydroModel} from "../model/hull-surface-validator.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
import {analyzeModelDocument} from "../hydro/hydrostatics.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
import {componentGroupTree} from "../model/component-groups.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
import {identifiedThrusterIntakes,manualThrusterAtComponent,modelThrusterCandidates} from "../model/thruster-intake.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";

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
 host.innerHTML='<details class="assembly-inspector model-viewer-group"><summary>Deler og grupper</summary>'+
   '<p class="muted">Deler med like navn er samlet i grupper (f.eks. Skrog → Fremre/Bakre). Åpne en gruppe for å velge enkeltdeler.</p>'+
   '<div data-cad-group-tree class="cad-group-tree" role="tree" aria-label="Deler i modellen"></div>'+
   '<p data-cad-selected class="muted" aria-live="polite">Velg en gruppe eller del</p>'+
   '<div class="model-viewer-actions cad-group-actions">'+
     '<button type="button" data-cad-focus>Vis valgte</button>'+
     '<button type="button" data-cad-solo>Bare valgte</button>'+
     '<button type="button" data-cad-show>Vis alle</button>'+
   '</div>'+
   '<label class="model-viewer-label">Trekk valgte deler fra hverandre (bare visning)'+
     '<input data-cad-group-explode type="range" min="0" max="3" step=".05" value="0"></label>'+
   '<label class="model-viewer-label">Gruppe (f.eks. Skrog / Fremre)'+
     '<input type="text" data-cad-group-path maxlength="140" placeholder="Thruster / Fremre"></label>'+
   '<button type="button" data-cad-assign class="btn">Legg valgte i gruppen</button>'+
   '<p class="muted">Egne grupper gjelder bare denne visningen. CAD-filen endres ikke.</p>'+
   '</details><details class="assembly-inspector model-viewer-group"><summary>Hydrostatikk for valgte deler</summary>'+
   '<p class="muted">Velg lukkede skrogdeler, ikke hele maskineriet. Det regnes på den opprinnelige geometrien, ikke på visningen med delene trukket fra hverandre.</p>'+
   '<label class="model-viewer-label">Vannlinje Z (m), stille vann'+
     '<input data-cad-hydro-z type="number" step=".1" value="0"></label>'+
   '<button class="btn" type="button" data-cad-hydro-run>Kontroller og regn ut</button>'+
   '<p data-cad-hydro-result role="status" aria-live="polite">Velg skrogdeler og trykk Kontroller og regn ut.</p>'+
   '</details><details class="assembly-inspector model-viewer-group"><summary>Thrustere</summary>'+
   '<p class="muted">Velg en thruster eller gruppe. Ringene går mot innløpet, og pilen går gjennom propellen og ut. Dette viser bare retningen, det er ingen strømningsberegning.</p>'+
   '<label class="model-viewer-label">Skyveretning'+
     '<select data-cad-thrust-axis></select></label>'+
   '<label class="model-viewer-label">Propelldiameter (m)'+
     '<input data-cad-thrust-dia type="number" value="1" min=".01" max="200" step=".1"></label>'+
   '<div class="model-viewer-actions">'+
     '<button type="button" data-cad-thrust-mark>Merk valgte som thruster</button>'+
     '<button type="button" data-cad-thrust-play>Start ringene</button>'+
     '<button type="button" data-cad-thrust-clear>Fjern merker</button>'+
   '</div><p data-cad-thrust-status role="status" aria-live="polite">Velg deler som skal merkes.</p>'+
   '</details>';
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
   status.textContent=count+" thrustere merket. Pilene viser antatt vannretning.";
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
   if(!assembly.total)tree.append(elem("p","muted","Fant ingen 3D-deler i denne filen."));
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
   if(!selected.size||!path){summary.textContent="Velg deler og skriv inn et gruppenavn";return}
   for(const id of selected)overrides[id]=path;
   renderTree();summary.textContent=selected.size+(selected.size===1?" del":" deler")+" lagt i "+path;
 });
  $("[data-cad-hydro-run]").addEventListener("click",()=>{
    const report=$("[data-cad-hydro-result]");
    if(!selected.size){report.textContent="Velg skrogdeler først";return}
    const included=new Set(selected);
    const chosen=model.components.filter(component=>included.has(component.id)&&component.geometry);
    const triangles=chosen.reduce((sum,component)=>{
      const g=component.geometry;
      return sum+((g.indices?.length??g.positions.length/3)/3);
    },0);
    if(triangles>100000){
      report.textContent="Stor modell ("+Math.round(triangles)+" trekanter). Bruk Hydrostatikk under Engineering, så nettleseren ikke henger.";
      return;
    }
    try{
      const include=component=>included.has(component.id);
      const preflight=validateHydroModel(model,{include});
      if(!preflight.passed){
        report.textContent="Kan ikke regne, geometrien har feil: "+preflight.errors.slice(0,4).join("; ")+
          (preflight.errors.length>4?" (flere feil ikke vist)":"");
        return;
      }
      const waterline=Number($("[data-cad-hydro-z]").value);
      if(!Number.isFinite(waterline))throw Error("Skriv inn en vannlinje");
      const result=analyzeModelDocument(model,waterline,{include});
      report.textContent="Fra geometrien alene: volum "+result.volume.toFixed(5)+
        " m³, oppdriftssenter ("+result.centerOfBuoyancy.map(n=>n.toFixed(3)).join(", ")+
        ") m, vannlinjeareal "+result.waterplane.area.toFixed(4)+
        " m². Krever et komplett, vanntett skrog og må kontrolleres på annen måte.";
    }catch(error){
      report.textContent="Kunne ikke regne ut: "+String(error?.message||error);
    }
  });
 $("[data-cad-thrust-mark]").addEventListener("click",()=>{
   if(!selected.size){status.textContent="Velg en gruppe eller del først";return}
   const axis=selectAxis.value.split(",").map(Number);
   const diameter=Number($("[data-cad-thrust-dia]").value);
   if(!(diameter>0&&diameter<=200)){status.textContent="Skriv inn en gyldig propelldiameter i meter";return}
   let count=0;
   for(const id of selected){
     try{
       manualFlow.set(id,manualThrusterAtComponent(model,id,{thrustAxis:axis,diameter}));
       count++;
     }catch(error){status.textContent=String(error.message||error)}
   }
   syncFlow();
   status.textContent=count+(count===1?" del":" deler")+" merket. CAD-filen er ikke endret.";
 });
 $("[data-cad-thrust-play]").addEventListener("click",event=>{
   playing=!playing;
   const actual=scene.actions.playThrusterFlows(playing);
   playing=actual;
   event.currentTarget.textContent=playing?"Stopp ringene":"Start ringene";
 });
 $("[data-cad-thrust-clear]").addEventListener("click",()=>{
   manualFlow.clear();playing=false;
   scene.actions.playThrusterFlows(false);
   $("[data-cad-thrust-play]").textContent="Start ringene";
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
