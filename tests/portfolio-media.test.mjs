import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {projectImageURL,projectModelURL,renderProjectCard,renderProjectDetail}
 from "../src/components/project-card.js";

const projects=JSON.parse(readFileSync(new URL("../data/projects.json",import.meta.url),"utf8"));

test("every project image and file is checked in, so the retired NTNU portfolio is not needed",()=>{
 assert.ok(projects.length>=7);
 assert.equal(new Set(projects.map(p=>p.slug)).size,projects.length);
 let sourceBacked=0,unillustrated=0;
 for(const p of projects){
   const src=p.coverImage||p.gallery?.[0]?.src;
   if(!src){
     unillustrated++;
     assert.match(renderProjectCard(p),/project-art-mark/,
       p.slug+" must have a visible honest placeholder instead of a fabricated image");
     continue;
   }
   const url=projectImageURL(src);
   assert.ok(url,p.slug+" has an image that is not checked in");
   assert.ok(existsSync(new URL("../"+url.slice(2),import.meta.url)),p.slug+" image must be checked in: "+url);
   assert.ok(p.coverAlt||p.gallery?.[0]?.alt);
   assert.ok(p.coverAlt||p.gallery?.[0]?.caption);
   sourceBacked++;
 }
 assert.ok(sourceBacked>=7,"Must retain original source-backed project media");
 assert.ok(unillustrated>=0);
 assert.doesNotMatch(JSON.stringify(projects),/diverse\/portfolio/);
 for(const file of projects.flatMap(p=>p.files||[]))assert.ok(existsSync(new URL("../"+file.url.slice(2),import.meta.url)),"missing "+file.url);
});

test("project cards are accessible native anchors with real image and navigable route",()=>{
 const project=projects.find(item=>item.slug==="equipment-mount-fixture");
 assert.ok(project,"Documented dive computer mount should still exist");
 const card=renderProjectCard(project);
 assert.match(card,/^<a class="project-row project-row-link"/);
 assert.match(card,/href="#\/projects\/equipment-mount-fixture"/);
 assert.match(card,/class="project-card-image"/);
 assert.match(card,/loading="lazy" decoding="async"/);
 assert.match(card,/alt="[^"]+"/);
 assert.match(card,/data-project-image="card"/);
 assert.match(card,/data-project-image-fallback hidden role="img"/);
 assert.match(card,/Bilde utilgjengelig/);
 assert.doesNotMatch(card,/project-art-mark/);
 const detail=renderProjectDetail(project);
 assert.match(detail,/class="project-gallery"/);
 assert.match(detail,/data-project-image="gallery"/);
 assert.match(detail,/data-project-image-fallback hidden role="img"/);
 assert.match(detail,/Prosjektbildet kunne ikke lastes/);
 assert.match(detail,/Project log|Prosjektrapport/);
 assert.match(detail,/dive-computer-mount\.pdf/);
});

test("pitch-drive full model is local, present, sandboxed and isolated from remote-image fallback",()=>{
 const project=projects.find(item=>item.slug==="pitch-drive-wind-turbine");
 assert.ok(project,"Pitch-drive project must be in the portfolio");
 assert.equal(projectModelURL(project.modelURL),"./assets/pitch-drive/planetgirdrift-3d.html");
 assert.ok(existsSync(new URL("../assets/pitch-drive/planetgirdrift-3d.html",import.meta.url)),
   "Embedded 3D model asset must exist in the deployed repository");
 const detail=renderProjectDetail(project);
 assert.match(detail,/href="\.\/assets\/pitch-drive\/planetgirdrift-3d\.html" target="_blank" rel="noopener noreferrer">Full modell/);
 assert.match(detail,/<section class="project-model" aria-label="Interaktiv pitch drive-modell">/);
 assert.match(detail,/<iframe class="project-model-frame" src="\.\/assets\/pitch-drive\/planetgirdrift-3d\.html"/);
 assert.match(detail,/loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer"/);
 assert.match(detail,/Ringgir\/pinjong har tannforhold 125\/25 = 5:1/);
 assert.doesNotMatch(detail,/sandbox="[^"]*allow-same-origin/);
 assert.doesNotMatch(renderProjectDetail(projects.find(p=>p.slug==="equipment-mount-fixture")),/class="project-model"/);
 assert.match(renderProjectDetail(projects.find(p=>p.slug==="equipment-mount-fixture")) ,/data-project-image-fallback hidden/);
 for(const untrusted of ["javascript:alert(1)","//evil.invalid/attack",
   "https://evil.invalid/model.html","./assets/pitch-drive/planetgirdrift-3d.html?next=evil",
   "./assets/pitch-drive/../private.html","./assets/pitch-drive/planetgirdrift-3d.html#unsafe",null])
   assert.equal(projectModelURL(untrusted),"");
 const malicious={...project,modelURL:"javascript:alert(1)",modelNote:"<script>alert(1)</script>"};
 const unsafe=renderProjectDetail(malicious);
 assert.doesNotMatch(unsafe,/class="project-model"|Full modell|<script>|javascript:/);
});

test("untrusted image URLs and project links cannot inject HTML or link schemes",()=>{
 for(const value of ["javascript:alert(1)","https://evil.example/x.png",
   "https://tormt.folk.ntnu.no/private/example.png","https://tormt.folk.ntnu.no/diverse/portfolio/screenshots/code-viewer.png",
   "https://tormt.folk.ntnu.no/diverse/portfolio/screenshots/../secret.png"])
  assert.equal(projectImageURL(value),"",value);
 const bad={...projects[0],title:"<script>alert(1)</script>",
   coverImage:"javascript:alert(1)",
   gallery:[{src:"javascript:alert(1)",alt:"<img>"}],files:[]};
 assert.doesNotMatch(renderProjectCard(bad),/<script>|href="javascript:|src="javascript:/);
 assert.doesNotMatch(renderProjectDetail(bad),/<script>|href="javascript:|src="javascript:/);
});

test("current dive computer project: badge, local links, sandboxed simulator embed and log",async()=>{
 const {projectEmbedURL,projectLocalFileURL}=await import("../src/components/project-card.js");
 const project=projects.find(item=>item.slug==="dykkecomputer");
 assert.ok(project&&project.current===true,"dive computer must be listed as a current project");
 const card=renderProjectCard(project);
 assert.match(card,/project-row-current/);
 assert.match(card,/class="project-current-badge">Pågående</);
 const detail=renderProjectDetail(project);
 assert.match(detail,/class="project-current-badge">Pågående</);
 assert.match(detail,/<iframe class="project-model-frame project-embed-frame" src="\.\/assets\/demos\/dykkecomputer\/simulator\.html"/);
 assert.match(detail,/loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer"/);
 assert.doesNotMatch(detail,/sandbox="[^"]*allow-same-origin/);
 assert.match(detail,/class="ps-log"/);
 assert.match(detail,/href="\.\/assets\/demos\/dykkecomputer\/index\.html"/);
 assert.match(detail,/Neste steg/);
 for(const item of [...project.links.filter(l=>!l.url.startsWith("#/")),{url:project.logUrl},...project.embeds.map(e=>({url:e.src})),...project.gallery.map(g=>({url:g.src}))])
   assert.ok(existsSync(new URL("../"+item.url.slice(2),import.meta.url)),"missing "+item.url);
 for(const bad of ["javascript:alert(1)","./assets/demos/dykkecomputer/../../secret.html",
   "./assets/demos/dykkecomputer/simulator.html?x=1","https://evil.invalid/simulator.html","./assets/demos/dykkecomputer/app.html",null]){
   assert.equal(projectEmbedURL(bad),"",String(bad));
 }
 for(const bad of ["javascript:alert(1)","./assets/demos/x/../y.html","./assets/demos/x/y.html#z","//evil.invalid/a.zip"])
   assert.equal(projectLocalFileURL(bad),"",bad);
 const unsafe=renderProjectDetail({...project,embeds:[{src:"javascript:alert(1)",title:"<script>"}],links:[{url:"javascript:alert(1)",label:"x"}],log:[{date:"<b>",title:"<script>alert(1)</script>"}]});
 assert.doesNotMatch(unsafe,/<script>|javascript:/);
});

test("dive computer opens its checked-in 3D model in the CAD workbench",async()=>{
 const {projectModelRoute}=await import("../src/components/project-card.js");
 const project=projects.find(p=>p.slug==="dykkecomputer");
 const link=project.links.find(l=>l.url.startsWith("#/"));
 assert.equal(projectModelRoute(link.url),"#/engineering/cad/dykkecomputer");
 assert.match(renderProjectDetail(project),/href="#\/engineering\/cad\/dykkecomputer">3D-modell \(sprengbar\)</);
 for(const bad of ["#/engineering/cad/../x","javascript:alert(1)","#/engineering/cad/x?y=1","https://evil.invalid/#/engineering/cad/x"])
   assert.equal(projectModelRoute(bad),"");
 assert.ok(existsSync(new URL("../assets/models/dykkecomputer-revb3.glb",import.meta.url)));
 const {DIVE_PARTS}=await import("../src/engineering/dive-parts.js");
 assert.equal(DIVE_PARTS.length,120);
 assert.equal(new Set(DIVE_PARTS.map(p=>p.node)).size,120);
});

test("current DPV project: badge, local links, log and checked-in 3D model in the CAD workbench",async()=>{
 const {projectModelRoute}=await import("../src/components/project-card.js");
 const project=projects.find(item=>item.slug==="dpv");
 assert.ok(project&&project.current===true,"DPV must be listed as a current project");
 assert.match(renderProjectCard(project),/class="project-current-badge">Klar til demo</);
 const detail=renderProjectDetail(project);
 assert.match(detail,/class="ps-log"/);
 assert.match(detail,/href="\.\/assets\/demos\/dpv\/index\.html"/);
 assert.match(detail,/href="#\/engineering\/cad\/dpv">3D-modell \(sprengbar\)</);
 assert.match(detail,/href="\.\/assets\/demos\/dpv\/dpv-reva2-step\.zip" download/);
 assert.match(detail,/Neste steg/);
 const link=project.links.find(l=>l.url.startsWith("#/"));
 assert.equal(projectModelRoute(link.url),"#/engineering/cad/dpv");
 for(const item of [...project.links.filter(l=>!l.url.startsWith("#/")),{url:project.logUrl},...project.gallery.map(g=>({url:g.src}))])
   assert.ok(existsSync(new URL("../"+item.url.slice(2),import.meta.url)),"missing "+item.url);
 assert.ok(existsSync(new URL("../assets/models/dpv-reva2.glb",import.meta.url)));
 const {DPV_PARTS}=await import("../src/engineering/dpv-parts.js");
 assert.equal(DPV_PARTS.length,32);
 assert.equal(new Set(DPV_PARTS.map(p=>p.node)).size,32);
 assert.ok(DPV_PARTS.every(p=>p.node.startsWith("dpv-")&&p.label&&p.viewerGroup));
});

test("dive light is an ongoing project with checked-in page, sketch and 3D package",()=>{
 const project=projects.find(p=>p.slug==="dykkelykt");
 assert.ok(project,"dive light project card must exist");
 assert.equal(project.current,true);
 for(const file of ["index.html","dykkelykt-reva0-3d.zip","img/startdesign-snitt.png","img/reva0-3d-snitt.png","dykkelykt-reva5-3d.zip","img/reva5-oversikt.png","img/reva5-snitt.png","dykkelykt-reva6-3d.zip","img/reva6-oversikt.png","img/reva6-snitt.png","img/reva6-sikringskort.png","dykkelykt-reva9-3d.zip","img/reva9-oversikt.png","img/reva9-snitt.png","img/reva9-snitt-hode.png","img/reva9-bryterkort.png"])
   assert.ok(existsSync(new URL(`../assets/demos/dykkelykt/${file}`,import.meta.url)),"missing: "+file);
 const card=renderProjectCard(project);
 assert.match(card,/project-row-current/);
 assert.match(card,/href="#\/projects\/dykkelykt"/);
 const detail=renderProjectDetail(project);
 assert.match(detail,/href="\.\/assets\/demos\/dykkelykt\/index\.html"/);
 assert.match(detail,/href="\.\/assets\/demos\/dykkelykt\/dykkelykt-reva9-3d\.zip"/);
});

test("STA plate is an active project with page, 3D viewers, taco data and stress images",()=>{
 const project=projects.find(p=>p.slug==="sta-plate");
 assert.ok(project,"STA plate project card must exist");
 assert.equal(project.current,true);
 const base="../assets/demos/sta-plate/";
 for(const file of ["index.html","sta-modell3d.js","taco3d.js","sta-plate-v04.glb","taco-oppsett.glb","taco-profiler.json",
   "img/v04-samlet.jpg","img/v04-deler.jpg","img/gd-forhandsvisning-topp.jpg","img/gd-forhandsvisning-skra.jpg",
   "img/sf-a-web.jpg","img/sf-b-langsribber.jpg","img/sf-c-tverrribber.jpg","img/sf-d-hoyere.jpg","img/sf-e-avfaset.jpg","img/sf-f-endelig.jpg"])
   assert.ok(existsSync(new URL(base+file,import.meta.url)),"missing: "+file);
 for(const g of project.gallery) assert.ok(existsSync(new URL("../"+g.src.slice(2),import.meta.url)),"missing "+g.src);
 const page=readFileSync(new URL(base+"index.html",import.meta.url),"utf8");
 for(const m of page.matchAll(/(?:src|href)="((?:img\/)?[\w.-]+\.(?:jpg|png|glb|json|js))"/g))
   assert.ok(existsSync(new URL(base+m[1],import.meta.url)),"page references missing "+m[1]);
 const prof=JSON.parse(readFileSync(new URL(base+"taco-profiler.json",import.meta.url),"utf8"));
 assert.deepEqual(Object.keys(prof).sort(),["D12","single","v02","v03","v04"]);
 assert.ok(prof.single.mean>prof.v02.mean&&prof.v02.mean>prof.v04.mean&&prof.v04.mean>prof.D12.mean);
 const card=renderProjectCard(project);
 assert.match(card,/project-row-current/);
 assert.match(card,/href="#\/projects\/sta-plate"/);
 const detail=renderProjectDetail(project);
 assert.match(detail,/href="\.\/assets\/demos\/sta-plate\/index\.html"/);
});

test("door hinge plate project has checked-in photos and STL download",()=>{
 const project=projects.find(p=>p.slug==="festeplate-dor");
 assert.ok(project,"hinge plate project card must exist");
 for(const file of ["festeplate-stl.zip","img/montert.jpg","img/sprukket.jpg","img/printing.jpg"])
   assert.ok(existsSync(new URL(`../assets/demos/festeplate/${file}`,import.meta.url)),"missing: "+file);
 for(const g of project.gallery) assert.ok(projectImageURL(g.src),"gallery image rejected: "+g.src);
 const detail=renderProjectDetail(project);
 assert.match(detail,/href="\.\/assets\/demos\/festeplate\/festeplate-stl\.zip" download/);
});

test("night optics embeds the look-through simulator as a self-contained page",()=>{
 const project=projects.find(p=>p.slug==="nattoptikk");
 assert.ok(project,"nattoptikk project card must exist");
 const src="./assets/demos/nattoptikk/simulator.html";
 assert.equal(project.embeds?.[0]?.src,src);
 assert.ok(existsSync(new URL("../assets/demos/nattoptikk/simulator.html",import.meta.url)));
 assert.ok(existsSync(new URL("../assets/demos/nattoptikk/se-gjennom.html",import.meta.url)),"old link must keep working");
 const page=readFileSync(new URL("../assets/demos/nattoptikk/simulator.html",import.meta.url),"utf8");
 assert.doesNotMatch(page,/(?:src|href)\s*=\s*["']https?:/i,"simulator must not load external resources");
 assert.doesNotMatch(page,/@import|fonts\.googleapis|localStorage|sessionStorage|indexedDB|document\.cookie/,"simulator must run in a scripts-only sandbox");
 const detail=renderProjectDetail(project);
 assert.match(detail,/<iframe class="project-model-frame project-embed-frame" src="\.\/assets\/demos\/nattoptikk\/simulator\.html"/);
 assert.match(detail,/sandbox="allow-scripts"/);
});

test("the badge of a current project follows a status that opens with Klar til",async()=>{
 const {currentProjectLabel}=await import("../src/components/project-card.js");
 for(const project of projects.filter(item=>item.current===true)){
   const ready=/^Klar til /.test(project.status);
   const label=currentProjectLabel(project);
   assert.equal(label,ready?project.status.split("·")[0].trim():"Pågående",project.slug);
   // The list and the page say the same, from the first part of the status.
   const lead=project.status.split("·")[0].trim(),short=/prototype/.test(label)?"Klar til prototype":/demo/.test(label)?"Klar til demo":label;
   const badge=ready?short:lead[0].toUpperCase()+lead.slice(1);
   for(const html of [renderProjectCard(project),renderProjectDetail(project)])
     assert.ok(html.includes(`class="project-current-badge">${badge}<`),project.slug);
   if(ready)assert.doesNotMatch(renderProjectCard(project)+renderProjectDetail(project).split("</header>")[0],/Pågående/,project.slug);
 }
 assert.equal(currentProjectLabel({status:"Klar til prototype"}),"");
 assert.equal(currentProjectLabel({current:true}),"Pågående");
 const unsafe={...projects[0],current:true,status:"Klar til <script>alert(1)</script>"};
 assert.doesNotMatch(renderProjectCard(unsafe)+renderProjectDetail(unsafe),/<script>/);
});

test("the pitch drive model is one file that needs no outside host",async()=>{
 const {readFile}=await import("node:fs/promises");
 const page=await readFile(new URL("../assets/pitch-drive/planetgirdrift-3d.html",import.meta.url),"utf8");
 assert.doesNotMatch(page,/<script[^>]+src=/);
 assert.match(page,/THREE\.OrbitControls\s*=/);
});
