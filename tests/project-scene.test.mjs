import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {projectScene,findPart,sceneLabels,sceneRotation} from "../src/projects/scene-config.js";
import {projectFiles,renderProjectSceneSection} from "../src/projects/project-scene.js";
import {projectLogURL,renderProjectDetail} from "../src/components/project-card.js";

const projects=JSON.parse(readFileSync(new URL("../data/projects.json",import.meta.url),"utf8"));
const withScene=projects.filter(projectScene);
const exists=path=>existsSync(new URL("../"+path.slice(2),import.meta.url));

/** Names of the parts in a checked-in GLB: node names and the body each node belongs to. */
function partNames(path){
  const file=readFileSync(new URL("../"+path.slice(2),import.meta.url));
  const json=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString("utf8"));
  return (json.nodes||[]).flatMap(node=>[node.extras?.body,node.name]).filter(Boolean);
}

test("every project with a 3D model has a scene whose files and named parts exist",()=>{
  assert.deepEqual(withScene.map(p=>p.slug).sort(),["dpv","dykkecomputer","dykkelykt","korkemagasin","nattoptikk","siderkjoler","sta-plate","vanningsanlegg"]);
  for(const project of withScene){
    const scene=projectScene(project);
    assert.ok(exists(scene.model),project.slug+" model");
    if(scene.details)assert.ok(exists(scene.details),project.slug+" details");
    assert.ok(exists(scene.poster),project.slug+" poster");
    const bodies=scene.details?JSON.parse(readFileSync(new URL("../"+scene.details.slice(2),import.meta.url),"utf8")).bodies:partNames(scene.model).map(name=>({name}));
    assert.ok(scene.features.length>=3,project.slug+" features");
    for(const item of [...scene.labels,...scene.features])assert.ok(findPart(bodies,item.part)>=0,`${project.slug}: no part "${item.part}"`);
  }
});

test("a new project that links to an imported build gets a scene without more setup",()=>{
  const scene=projectScene({slug:"ny",links:[{url:"./assets/builds/index.html?modell=ny-ting"}]});
  assert.equal(scene.model,"./assets/builds/ny-ting/model.glb");
  assert.equal(scene.details,"./assets/builds/ny-ting/build.json");
  assert.equal(projectScene({slug:"ny",scene:false,links:[{url:"./assets/builds/index.html?modell=ny-ting"}]}),null);
  assert.equal(projectScene({slug:"program"}),null);
  const labels=sceneLabels([{name:"a",label:"Skrue",size:.1},{name:"b",label:"Hus",size:4},{name:"c",label:"Skrue",size:.1},{name:"d",label:"",size:9}],[]);
  assert.deepEqual(labels,[{index:1,label:"Hus"},{index:0,label:"Skrue"}]);
});

test("scene data cannot point outside the checked-in models or inject markup",()=>{
  for(const model of ["https://evil.invalid/x.glb","./assets/models/../x.glb","javascript:alert(1)"])assert.equal(projectScene({slug:"x",scene:{model}}),null);
  const bad={slug:"x",title:"<script>alert(1)</script>",summary:"<b>",log:[{date:"<i>",title:"<script>",result:"<script>"}],next:["<script>"],
    links:[{url:"javascript:alert(1)",label:"<script>"}],
    scene:{build:"dykkelykt",accent:'"><script>',background:"red;x",poster:"//evil",lead:"<script>",features:[{title:"<script>",text:"<script>",part:'"><script>'}]}};
  const html=renderProjectSceneSection(bad,{projects:[bad]});
  assert.ok(html);
  assert.doesNotMatch(html,/<script>|javascript:|<b>|<i>|red;x|evil/);
});

test("the scene keeps the log, what remains and every file of the project",()=>{
  for(const project of withScene){
    const html=renderProjectSceneSection(project,{projects})+renderProjectDetail(project,{scene:"<section></section>"});
    const plain=renderProjectDetail(project);
    for(const [,href] of plain.matchAll(/href="([^"]+)"/g))if(href!=="#/portfolio")assert.ok(html.includes(`href="${href}"`),`${project.slug} lost ${href}`);
    const escaped=value=>value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
    for(const item of project.log||[])assert.ok(html.includes(escaped(item.title)),project.slug+" log: "+item.title);
    for(const item of project.next||[])assert.ok(html.includes(escaped(item)),project.slug+" next: "+item);
    assert.equal((html.match(/<h1/g)||[]).length,1);
  }
});

test("the full log opens at its heading, and NTNU links can be left out",()=>{
  assert.equal(projectLogURL("./assets/demos/dykkecomputer/index.html#logg"),"./assets/demos/dykkecomputer/index.html#logg");
  assert.equal(projectLogURL("./assets/demos/x/y.html#z"),"");
  assert.equal(projectLogURL(null),"");
  const project=projects.find(p=>p.slug==="equipment-mount-fixture");
  assert.ok(projectFiles(project).some(item=>item.href.startsWith("https://")));
  assert.ok(projectFiles(project,{external:false}).every(item=>!item.href.startsWith("https://")));
});

test("a project with a model joins the front page rotation when it is ready for prototype",()=>{
  assert.deepEqual(sceneRotation(projects).map(p=>p.slug).sort(),["dpv","dykkecomputer","nattoptikk","sta-plate","vanningsanlegg"]);
  const project={slug:"ny",status:"Pågående · konsept",links:[{url:"./assets/builds/index.html?modell=ny-ting"}]};
  assert.equal(sceneRotation([project]).length,0);
  assert.equal(sceneRotation([{...project,status:"Klar til prototype · ikke bygget"}]).length,1);
  assert.equal(sceneRotation([{...project,status:"Klar til prototype",scrapped:["Fordi"]}]).length,0);
  assert.equal(sceneRotation([{...project,status:"Klar til prototype",scene:{rotation:false}}]).length,0);
  assert.equal(sceneRotation([{slug:"program",status:"Klar til prototype"}]).length,0);
});
