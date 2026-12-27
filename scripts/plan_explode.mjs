#!/usr/bin/env node
/* Makes the plan of how each model comes apart, for the project pages and the front page.
 *
 *   node scripts/plan_explode.mjs              the models whose plan is missing or out of date
 *   node scripts/plan_explode.mjs --force      all of them
 *   node scripts/plan_explode.mjs dykkelykt    one build (or a part of the model's path)
 *
 * The plan lies beside the model: assets/builds/<slug>/explode.json, else <model>.explode.json.
 * import_3d_build.mjs runs this for the design it imports. */
import {checkExplode,longestSide} from "../src/model/explode-check.js";
import {createHash} from "node:crypto";
import {existsSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {planExplode,placeAt} from "../src/model/explode-plan.js";
import {planPath,projectScene} from "../src/projects/scene-config.js";
import {direction,matchParts} from "../src/projects/scene-assembly.js";

export const REPO=resolve(dirname(fileURLToPath(import.meta.url)),"..");
/** Raised when the planner changes so much that every stored plan should be made again. */
const MADE=1;

/** Every model a project scene or a build shows, with what decides its plan. */
export function sceneModels(repo=REPO){
  const data=JSON.parse(readFileSync(join(repo,"data/projects.json"),"utf8")),projects=Array.isArray(data)?data:data.projects;
  const found=new Map();
  const add=(model,details)=>{
    const path=model.replace(/^\.\//,"");
    if(!existsSync(join(repo,path)))return null;
    if(!found.has(path))found.set(path,{model:path,details:details.replace(/^\.\//,""),plan:planPath(model).replace(/^\.\//,""),up:"z",hide:new Set(),context:new Set()});
    return found.get(path);
  };
  const builds=join(repo,"assets/builds");
  for(const slug of existsSync(builds)?readdirSync(builds).sort():[])add(`./assets/builds/${slug}/model.glb`,`./assets/builds/${slug}/build.json`);
  for(const project of projects){
    const scene=projectScene(project),item=scene&&add(scene.model,scene.details);
    if(!item)continue;
    item.up=scene.up;
    for(const name of scene.hide)item.hide.add(name);
    for(const name of scene.context)item.context.add(name);
  }
  return [...found.values()].sort((a,b)=>a.model.localeCompare(b.model));
}

const detailsOf=(item,repo)=>item.details&&existsSync(join(repo,item.details))?JSON.parse(readFileSync(join(repo,item.details),"utf8")):null;
const movesOf=details=>(details?.build?.steps||[]).flatMap((step,index)=>(step?.moves||[]).flatMap(move=>{
  const dir=direction(move.from,"y");
  return Array.isArray(move.add)?[{add:move.add.map(String),on:(move.on||[]).map(String),dir,by:move.by,step:index}]:[];
}));

/** Changes when the model, its assembly steps or what stays still changes. */
export function inputHash(item,repo=REPO){
  return createHash("sha256").update(readFileSync(join(repo,item.model)))
    .update(JSON.stringify([MADE,movesOf(detailsOf(item,repo)),[...item.hide].sort(),[...item.context].sort()]))
    .digest("hex").slice(0,16);
}

/** The parts of a GLB, named as scene-engine.js names them, in the file's own coordinates. */
export async function readParts(path){
  globalThis.self??=globalThis;
  const {GLTFLoader,MeshoptDecoder,Vector3}=await import("../src/vendor/three/three-scene.min.js");
  const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
  const bytes=readFileSync(path);
  const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),"");
  gltf.scene.updateMatrixWorld(true);
  const parts=[],point=new Vector3();
  gltf.scene.traverse(node=>{
    if(!node.isMesh)return;
    let body="";
    for(let up=node;up&&!body;up=up.parent)body=up.userData?.body||"";
    const name=body||node.name||node.parent?.name||"",source=node.geometry.getAttribute("position");
    const positions=new Float32Array(source.count*3);
    for(let i=0;i<source.count;i++)point.fromBufferAttribute(source,i).applyMatrix4(node.matrixWorld).toArray(positions,i*3);
    parts.push({id:name,name,positions,index:node.geometry.index?.array});
  });
  return parts;
}

/** The plan of one model, as planExplode gives it. */
export async function planModel(item,repo=REPO,options={}){
  const details=detailsOf(item,repo),info=new Map((details?.bodies||[]).map(body=>[body.name,body]));
  const parts=(await readParts(join(repo,item.model))).filter(part=>!item.hide.has(part.name));
  for(const part of parts)part.label=info.get(part.name)?.label||"";
  const fixed=matchParts(parts,[...item.context]).map(i=>parts[i].id);
  const context=new Set(fixed),kin=name=>name.replace(/\[\d+\]$/,"");
  let held=[...fixed],plan;
  // Surroundings cannot give way. What would go through them on its way out stays where it is, with its like:
  // loose things in a magazine stay in it rather than float.
  for(let round=0;;round++){
    plan=planExplode(parts,{moves:movesOf(details),fixed:held,budget:14000,...options});
    if(!context.size||round>3)break;
    const hit=checkExplode(parts,null,{place:(id,value,out)=>placeAt(plan,id,value,out),grid:200,maxPoints:2500,
      samples:Object.values(plan.legs).flat().flatMap(leg=>[leg.from,leg.to]).filter(v=>v>0&&v<1),
      tolerance:longestSide(parts)*.0025,end:false}).collisions;
    const roots=new Set(hit.flatMap(found=>[found.a,found.b]).filter(id=>!context.has(id)).map(kin));
    if(!roots.size)break;
    held=[...new Set([...held,...parts.map(part=>part.id).filter(id=>roots.has(kin(id)))])];
  }
  return {parts,plan,fixed:held};
}

/** A plan as it is stored: only the parts that move, one row per leg. */
export function packPlan(plan,hash){
  const legs={};
  for(const [id,list] of Object.entries(plan.legs))if(list.length)legs[id]=list.map(leg=>[...leg.offset,leg.from,leg.to]);
  const {ms,...stats}=plan.stats;
  return JSON.stringify({version:1,hash,stats,stuck:plan.stuck,legs})+"\n";
}

/** Writes the plans that are missing or out of date. only: parts of model paths. */
export async function writePlans({repo=REPO,only=[],force=false,log=console.log}={}){
  for(const item of sceneModels(repo)){
    if(only.length&&!only.some(text=>item.model===text||item.model.split("/").includes(text)||item.model.endsWith(`/${text}.glb`)))continue;
    const hash=inputHash(item,repo),path=join(repo,item.plan);
    let old=null;
    try{old=JSON.parse(readFileSync(path,"utf8")).hash}catch{}
    if(!force&&old===hash)continue;
    const {plan}=await planModel(item,repo),text=packPlan(plan,hash),s=plan.stats;
    writeFileSync(path,text);
    log(`${item.model}: ${s.parts} deler, ${s.moved} flyttes, ${s.directions} retninger, ${plan.stuck.length} blir sittende, ${(s.ms/1000).toFixed(1)} s, ${(text.length/1024).toFixed(1)} kB${s.degraded?" (grovt)":""}`);
  }
}

if(import.meta.url===pathToFileURL(process.argv[1]||"").href){
  const args=process.argv.slice(2);
  await writePlans({force:args.includes("--force"),only:args.filter(arg=>!arg.startsWith("--"))});
}
