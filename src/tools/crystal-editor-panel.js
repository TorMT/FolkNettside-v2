import {MANUAL_ATOMS} from "./crystal-analysis.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";

function option(value,label,current){
  return "<option value=\""+value+"\""+(String(value)===String(current)?" selected":"")+">"+label+"</option>";
}

function group(title,body){
  return '<details class="cx-group"><summary>'+title+'</summary><div class="cx-group-body">'+body+'</div></details>';
}
function select(id,label,options,current){
  return '<label class="field"><span>'+label+'</span><select id="'+id+'">'+options.map(function(item){return option(item[0],item[1],current)}).join("")+'</select></label>';
}
function number(id,label,value,step,min){
  return '<label class="field"><span>'+label+'</span><input id="'+id+'" type="number" step="'+step+'"'+(min?' min="'+min+'"':'')+' value="'+value+'"></label>';
}

export function crystalEditorPanelHTML(state={}){
  const manualAtom=state.manualAtom||"fe";
  const atom=MANUAL_ATOMS[manualAtom]||MANUAL_ATOMS.custom;
  return group("Feil og egne atomer",
      select("crystal-edit-mode","Hva vil du gjøre?",[
        ["none","Bare rotere"],["dopant","Bytte ut et atom (doping)"],["vacancy","Fjerne et atom (vakans)"],
        ["interstitial","Sette inn interstitielt atom"],["electron","Markere et elektron"],["hole","Markere et elektronhull"],["manual","Sette inn eget atom"]
      ],state.editMode||"none")+
      select("crystal-manual-atom","Atomtype",Object.entries(MANUAL_ATOMS).map(function(entry){return [entry[0],entry[1].label]}),manualAtom)+
      '<p class="cx-label">Posisjon</p><div class="cx-three">'+
        number("crystal-x","X",Number(state.placeX??.5),"0.05")+
        number("crystal-y","Y",Number(state.placeY??.5),"0.05")+
        number("crystal-z","Z",Number(state.placeZ??.5),"0.05")+
      '</div>'+
      '<div class="cx-two">'+
        number("crystal-radius","Radius",Number(state.manualRadius||atom.radius),"0.01","0.02")+
        '<label class="field"><span>Farge</span><input id="crystal-color" type="color" value="'+(state.manualColor||atom.color)+'"></label>'+
      '</div>'+
      '<div class="cx-actions"><button class="btn primary" id="crystal-add-edit">Utfør</button><button class="btn" id="crystal-undo-edit">Angre siste</button><button class="btn" id="crystal-clear-edits">Fjern alle endringer</button></div>'+
      '<p class="cx-note">Ved doping og vakans kan du også trykke rett på et atom i figuren. Ellers brukes posisjonen over.</p>')+
    group("Plan og Miller-indekser",
      select("crystal-plane-family","Vis plan",[["none","Ingen"],["close","Tettpakkede plan"],["miller","Eget plan (h k l)"]],state.planeFamily||"none")+
      '<div class="cx-three">'+
        number("crystal-h","h",Number(state.h??1),"1")+
        number("crystal-k","k",Number(state.k??0),"1")+
        number("crystal-l","l",Number(state.l??0),"1")+
      '</div>')+
    group("Analyse",'<div id="crystal-analysis" class="crystal-analysis"></div>');
}

export function readCrystalEditorState(root,state={}){
  return {
    ...state,
    visibility:root.querySelector("#crystal-visibility")?.value||"both",
    editMode:root.querySelector("#crystal-edit-mode")?.value||"none",
    manualAtom:root.querySelector("#crystal-manual-atom")?.value||"fe",
    placeX:Number(root.querySelector("#crystal-x")?.value)||0,
    placeY:Number(root.querySelector("#crystal-y")?.value)||0,
    placeZ:Number(root.querySelector("#crystal-z")?.value)||0,
    manualRadius:Number(root.querySelector("#crystal-radius")?.value)||.12,
    manualColor:root.querySelector("#crystal-color")?.value||"#e58ad8",
    planeFamily:root.querySelector("#crystal-plane-family")?.value||"none",
    h:Number(root.querySelector("#crystal-h")?.value)||0,
    k:Number(root.querySelector("#crystal-k")?.value)||0,
    l:Number(root.querySelector("#crystal-l")?.value)||0
  };
}

export function editFromState(state,baseIndex=null){
  const mode=state.editMode||"none";
  if(mode==="none")return null;
  const target=[Number(state.placeX)||0,Number(state.placeY)||0,Number(state.placeZ)||0];
  const maxDistance=Math.max(.05,.35*(Number(state.a)||1));
  if(mode==="vacancy")return {type:"vacancy",baseIndex,target,maxDistance};
  if(mode==="dopant"){
    const atom=MANUAL_ATOMS[state.manualAtom]||MANUAL_ATOMS.custom;
    return {type:"dopant",baseIndex,target,maxDistance,species:atom.species};
  }
  const atom=MANUAL_ATOMS[state.manualAtom]||MANUAL_ATOMS.custom;
  const pos=target;
  if(mode==="electron"||mode==="hole")return {type:mode,pos};
  if(mode==="manual"||mode==="interstitial")return {type:mode,pos,atomType:state.manualAtom,species:atom.species,radius:Number(state.manualRadius)||atom.radius,color:state.manualColor||atom.color};
  return null;
}