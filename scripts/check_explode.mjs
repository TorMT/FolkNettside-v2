// How much parts go through each other when a model is taken apart, for every model in the repo.
//   node scripts/check_explode.mjs [--layout scene|cad|plan] [--model text] [--limit seconds] [--out report.md] [--json out.json]
import {writeFileSync} from "node:fs";
import {modelList,sceneLayout,cadLayout,plannedLayout} from "./explode_models.mjs";
import {checkExplode,longestSide} from "../src/model/explode-check.js";

const args=Object.fromEntries(process.argv.slice(2).join(" ").split("--").filter(Boolean).map(item=>{const [key,...rest]=item.trim().split(" ");return [key,rest.join(" ")||true]}));
const layouts={scene:sceneLayout,cad:cadLayout,plan:plannedLayout};
const wanted=args.layout?String(args.layout).split(","):Object.keys(layouts);
const limit=Number(args.limit||300)*1000;
const results=[];
for(const layout of wanted)for(const model of modelList()){
  if(args.model&&!model.path.includes(args.model))continue;
  const started=Date.now(),laid=layouts[layout](model);
  if(!laid){console.log(`${layout} ${model.id}: no stored plan`);continue}
  const {parts,place,breaks,unknown=[],stuck=[]}=laid;
  const r=checkExplode(parts,null,{place,tolerance:args.tolerance?Number(args.tolerance)*longestSide(parts):undefined,samples:breaks.filter(v=>v>0&&v<1),grid:500,deadline:limit});
  const row={layout,model:model.id,uses:model.uses,seconds:(Date.now()-started)/1000,parts:r.parts,complete:r.complete,
    colliding:r.collisions.length,worst:r.worst/r.longest*100,growth:r.travel.growth,
    overlapping:r.apartAtEnd.overlaps.length,together:r.apartAtEnd.together.length,unknown,stuck:stuck.length,
    examples:r.collisions.slice(0,4).map(c=>({a:c.names[0],b:c.names[1],depth:c.depth/r.longest*100,value:c.value}))};
  results.push(row);
  console.log(`${layout} ${row.model}: ${row.parts} parts, ${row.colliding} colliding pairs, worst ${row.worst.toFixed(2)} %, `+
    `open: ${row.overlapping} overlapping, ${row.together} still together${r.complete?"":" (stopped at the time limit)"}${unknown.length?", "+unknown.length+" names without a match":""}${stuck.length?", "+stuck.length+" stuck":""} [${row.seconds.toFixed(0)} s]`);
}
if(args.json)writeFileSync(args.json,JSON.stringify(results,null,1));
if(args.out){
  const names={plan:"Stored plans (scripts/plan_explode.mjs, slider 0–100 %)",scene:"Project scene today (src/projects/scene-assembly.js, slider 0–100 %)",cad:"CAD viewer today (src/model/explode-layout.js, slider 0–2)"};
  let text="# Parts going through each other when models are taken apart\n\n"+
    "Made by `node scripts/check_explode.mjs`. Depth is how much farther a part gets into another than in the assembled model, "+
    "in percent of the model's longest side; up to 0.2 % does not count. \"Open\" is the slider at the end.\n";
  for(const layout of wanted){
    const rows=results.filter(r=>r.layout===layout);
    text+=`\n## ${names[layout]}\n\n| model | parts | colliding pairs | worst depth % | overlapping when open | still together when open |\n|---|---|---|---|---|---|\n`;
    for(const r of rows)text+=`| ${r.model}${r.complete?"":" *"} | ${r.parts} | ${r.colliding} | ${r.worst.toFixed(2)} | ${r.overlapping} | ${r.together} |\n`;
    if(rows.some(r=>!r.complete))text+="\n\\* stopped at the time limit: the real numbers are at least this high.\n";
    text+="\n";
    for(const r of rows)if(r.examples.length)text+=`- **${r.model}** (${r.uses.join(", ")}): `+
      r.examples.map(e=>`${e.a} × ${e.b} ${e.depth.toFixed(1)} % at ${Math.round(e.value*100)} %`).join("; ")+"\n";
  }
  writeFileSync(args.out,text);
}
