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

/** Where the plan of how a model comes apart lies: made by scripts/plan_explode.mjs. */
export const planPath=model=>model.endsWith("/model.glb")?model.replace(/model\.glb$/,"explode.json"):model.replace(/\.glb$/,".explode.json");

const number=(value,fallback,low,high)=>Number.isFinite(value)?Math.min(high,Math.max(low,value)):fallback;
const text=value=>typeof value==="string"?value.trim():"";

const NAME=/^[^<>"']{1,80}$/;
const vector=value=>Array.isArray(value)&&value.length===3&&value.every(item=>Number.isFinite(item)&&Math.abs(item)<=1e5)?[...value]:null;
const names=value=>(Array.isArray(value)?value:[]).map(text).filter(item=>NAME.test(item)).slice(0,120);
/** "x", "-y", [x,y,z] in the drawing's axes, or "auto" for the part's own main axis. null when it is neither. */
function axis(value){
  if(value==="auto"||value===undefined||value===null)return "auto";
  const match=/^(-?)([xyz])$/.exec(String(value));
  if(match){const out=[0,0,0];out["xyz".indexOf(match[2])]=match[1]?-1:1;return out}
  const out=vector(value);
  return out&&Math.hypot(...out)>0?out:null;
}
/** The stretch of the cycle a step runs in, or null when it is not one. */
function span(raw){
  const from=raw.from===undefined?0:raw.from,to=raw.to===undefined?1:raw.to;
  return Number.isFinite(from)&&Number.isFinite(to)&&from>=0&&to<=1&&from<to?{from,to}:null;
}

/** One step of a working motion, or null when it is unknown or malformed. */
function motionStep(raw){
  if(!raw||typeof raw!=="object")return null;
  const parts=names(raw.parts),when=span(raw);
  if(!parts.length||!when)return null;
  const kinds=["turn","swing","move","advance","beam"].filter(kind=>raw[kind]!==undefined&&raw[kind]!==false);
  if(kinds.length!==1)return null;
  const [kind]=kinds,value=raw[kind],step={kind,parts,...when};
  // A pivot is a point in the drawing, or the name of the part the others turn about (a pin, a shaft).
  const pivot=vector(raw.pivot)||(NAME.test(text(raw.pivot))?text(raw.pivot):null);
  if(pivot)step.pivot=pivot;
  // "in": starts away and arrives. "stay": does not go back before the cycle starts over. "repeat": so many times a cycle.
  if(kind==="move"){
    step.move=vector(value);step.in=raw.in===true;step.stay=raw.stay===true;step.repeat=Math.round(number(raw.repeat,1,1,50));
    return step.move?step:null;
  }
  // Each part goes so many places along the list; "leave" is where the first ones go from there.
  if(kind==="advance"){
    step.places=value===true?1:value;step.leave=vector(raw.leave);
    return Number.isInteger(step.places)&&step.places>0&&step.places<=200?step:null;
  }
  // turn: [axis, turns a second]; swing: [axis, degrees]; beam: [axis, length in the drawing's unit].
  const [about,amount]=Array.isArray(value)?value:[],limit={turn:3,swing:360,beam:1e5}[kind];
  step.axis=axis(about);step.amount=amount;
  return step.axis&&Number.isFinite(amount)&&amount!==0&&Math.abs(amount)<=limit?step:null;
}

function motions(raw){
  return (Array.isArray(raw)?raw:[]).map(item=>({
    title:text(item?.title),note:text(item?.note),seconds:number(item?.seconds,5,1,30),
    view:Number.isFinite(item?.view?.yaw)?{yaw:number(item.view.yaw,0,-6.3,6.3),pitch:number(item.view.pitch,.3,-1.5,1.5)}:null,
    ghost:names(item?.ghost),mark:item?.mark===true?true:names(item?.mark),zoom:number(item?.zoom,0,0,4),
    steps:(Array.isArray(item?.steps)?item.steps:[]).map(motionStep).filter(Boolean)
  })).filter(item=>item.title&&item.steps.length);
}

/** Parts whose way out is given by hand instead of read from the model. */
function overrides(raw){
  return (Array.isArray(raw)?raw:[]).map(item=>{
    const parts=names(item?.parts),move=vector(item?.move),when=span(item||{});
    return parts.length&&move&&when?{parts,move,...when}:null;
  }).filter(Boolean);
}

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
    plan:planPath(model),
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
    motion:motions(raw.motion),
    assembly:overrides(raw.assembly),
    // Parts the project stands in: they stay, see-through, while the rest is taken apart or moves.
    context:names(raw.context),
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
