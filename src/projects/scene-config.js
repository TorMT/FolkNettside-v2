// Which 3D scene a project page shows. Everything comes from data/projects.json:
//
//   "scene": {"build": "dykkelykt"}                    a design imported with import_3d_build.mjs
//   "scene": {"model": "./assets/models/x.glb"}        any other checked-in GLB
//
// Without "scene", the first Build it / Try it page the project links to is used, so a new
// imported design gets the 3D page by itself. "scene": false turns it off.
const SLUG=/^[a-z0-9][a-z0-9-]{0,60}$/;
const MODEL=/^\.\/assets\/(?:models|builds\/[a-z0-9][a-z0-9-]*|demos\/[a-z0-9][a-z0-9-]*)\/[a-z0-9][a-z0-9-]*\.glb$/;
const POSTER=/^\.\/assets\/scenes\/[a-z0-9][a-z0-9-]*\.webp$/;
const BUILD_PAGE=/^\.\/assets\/builds\/index\.html\?modell=([a-z0-9][a-z0-9-]*)$/;
const HEX=/^#[0-9a-f]{6}$/i;
/** Accents that stay readable (at least 7:1) on the dark backgrounds below. */
const ACCENTS=["#ff9a4d","#b3aeff","#c3d86c","#ffd76a","#86baff","#6be0a4","#ff8f7f","#5fe0d0"];
const BACKGROUND="#07090c";

const number=(value,fallback,low,high)=>Number.isFinite(value)?Math.min(high,Math.max(low,value)):fallback;
const text=value=>typeof value==="string"?value.trim():"";

function linkedBuild(project){
  for(const item of [...(project.models||[]),...(project.links||[])]){
    const match=BUILD_PAGE.exec(String(item?.url??""));
    if(match)return match[1];
  }
  return "";
}

/** The checked scene of a project, or null when it has none. */
export function projectScene(project){
  if(!project||project.scene===false)return null;
  const raw=project.scene&&typeof project.scene==="object"?project.scene:{};
  const build=SLUG.test(raw.build||"")?raw.build:raw.model?"":linkedBuild(project);
  const model=MODEL.test(raw.model||"")?raw.model:build?`./assets/builds/${build}/model.glb`:"";
  if(!model)return null;
  const view=raw.view||{},hash=[...String(project.slug||"")].reduce((sum,char)=>sum+char.charCodeAt(0),0);
  return {
    model,
    details:build?`./assets/builds/${build}/build.json`:"",
    poster:POSTER.test(raw.poster||"")?raw.poster:"",
    accent:HEX.test(raw.accent||"")?raw.accent:ACCENTS[hash%ACCENTS.length],
    background:HEX.test(raw.background||"")?raw.background:BACKGROUND,
    up:raw.up==="y"?"y":"z",
    lead:text(raw.lead),
    view:{
      pitch:number(view.pitch,.3,-1.5,1.5),yaw:number(view.yaw,.55,-6.3,6.3),
      scale:number(view.scale,.9,.2,2),mobileScale:number(view.mobileScale,1,.2,2),
      light:number(view.light,.75,.1,2)
    },
    hide:(raw.hide||[]).map(text).filter(Boolean),
    labels:(raw.labels||[]).map(item=>({part:text(item?.part),label:text(item?.label)})).filter(item=>item.part&&item.label),
    features:(raw.features||[]).map(item=>({title:text(item?.title),text:text(item?.text),part:text(item?.part)})).filter(item=>item.title&&item.text)
  };
}

/** Index of the part a name points to: exact body name first, then the start of a name or label. */
export function findPart(parts,wanted){
  const exact=parts.findIndex(part=>part.name===wanted);
  if(exact>=0)return exact;
  const starts=parts.findIndex(part=>part.name.startsWith(wanted)||(part.label||"").startsWith(wanted));
  return starts;
}

/** Labels for the pulled-apart view: the ones in the data, or the largest parts with a readable name. */
export function sceneLabels(parts,labels,limit=7){
  if(labels.length)return labels.map(item=>({index:findPart(parts,item.part),label:item.label})).filter(item=>item.index>=0);
  const seen=new Set();
  return parts.map((part,index)=>({index,label:part.label||"",size:part.size||0}))
    .filter(item=>item.label).sort((a,b)=>b.size-a.size)
    .filter(item=>!seen.has(item.label)&&seen.add(item.label))
    .slice(0,limit).map(({index,label})=>({index,label}));
}

/**
 * The projects whose model takes turns on the front page. A project joins by itself when its status
 * opens with "Klar til" (prototype, demo, produksjon). "rotation" in its scene set to true or false
 * overrides that. Scrapped projects never take part.
 */
export function sceneRotation(projects){
  return projects.filter(project=>{
    if(!projectScene(project)||(Array.isArray(project.scrapped)&&project.scrapped.length))return false;
    const choice=project.scene?.rotation;
    return typeof choice==="boolean"?choice:/^klar til\s+\S/i.test(text(project.status));
  });
}
