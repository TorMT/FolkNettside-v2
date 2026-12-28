// Every first stage with every second stage: no text, numbers or manual of one maker under another.
import test from "node:test";
import assert from "node:assert/strict";
import {guidesFor,guideHTML,textOf,pageHTML} from "../src/dykking/service.js";
import {MODELS,SECONDS,storedSecond} from "../src/dykking/service-modeller.js";

/* Who wrote each source code. The others (DAN, EIGA, CGA, EN ...) are nobody's manual. */
const MAKER={DST:"Apeks",DSTEK:"Apeks",TX40:"Apeks",XTX:"Apeks",BRUK:"Apeks",FSR:"Apeks",ATX:"Apeks",XL4:"Apeks",MK25:"Scubapro",MK17:"Scubapro",G260:"Scubapro",S600:"Scubapro",S600F:"Scubapro",POS:"Poseidon",ABY:"Mares",PRE:"Mares",ATO:"Atomic",LEG:"Aqualung",LEG2:"Aqualung",LEGUS:"Aqualung",CAL:"Aqualung"};
const codesIn=text=>[...String(text).matchAll(/\[([A-Z0-9]+)\]/g)].map(found=>found[1]).filter(code=>MAKER[code]);
const words=step=>Object.values(step.text||textOf(step.id)).flat().join(" ");
const all=Object.keys(MODELS).flatMap(model=>Object.keys(SECONDS).map(second=>[model,second]));

test("there are seven first stages and fourteen second stages, and a Scubapro one starts with the G260",()=>{
  assert.deepEqual(Object.keys(MODELS).sort(),["ds4","dst","fsr","legend","mk17","mk25","tek3"]);
  assert.deepEqual(Object.keys(SECONDS).sort(),["abyss","atomic","atx","calypso","cyklon","g260","jetstream","legend2","prestige","s600","xl4","xtx200","xtx40","xtx50"]);
  for(const model in MODELS)assert.equal(storedSecond(model),MODELS[model].brand==="Scubapro"?"g260":"xtx50",model);
});

test("no step, fault, stop or source of one maker shows without that maker's stage",()=>{
  for(const [model,second] of all){
    const first=MODELS[model],own=SECONDS[second],chosen=[first.brand,own.brand];
    for(const guide of guidesFor(model,second)){
      const at=`${model} ${second} ${guide.id}`,html=guideHTML(guide);
      assert.doesNotMatch(html,/undefined|NaN|\[object/,at);
      for(const step of guide.steps){
        const cited=codesIn(step.text?.kilde??textOf(step.id).kilde);
        for(const code of cited)assert.ok(chosen.includes(MAKER[code]),`${at} ${step.id}: ${code}`);
        if(step.maker)for(const code of cited)assert.equal(MAKER[code],step.maker,`${at} ${step.id}: ${code}`);
      }
      for(const row of guide.faults?guide.faultRows||[]:[])for(const code of codesIn(row[3]))assert.ok(chosen.includes(MAKER[code]),`${at}: ${row[0]} ${code}`);
      for(const line of [...guide.stopRows||[],...guide.unknown||[]])for(const code of codesIn(line))assert.ok(guide.id!=="vask"&&!guide.faults||chosen.includes(MAKER[code]),`${at}: ${line}`);
      const sources=html.match(/dy-service-sources[\s\S]*?<\/ul>/)?.[0]||"";
      for(const [,code] of sources.matchAll(/<b>([A-Z0-9]+)<\/b>/g))if(MAKER[code])assert.ok(chosen.includes(MAKER[code]),`${at}: source ${code}`);
      if(!chosen.includes("Apeks"))assert.doesNotMatch(guide.steps.filter(step=>step.id!=="V4").map(words).join(" "),/Apeks|AP\d{4}|XTX|TX40/,at);
      if(second==="g260")assert.doesNotMatch(guide.steps.map(words).join(" "),/XTX50|AP6209|AP0219/,at);
    }
  }
});

test("the wash tab has no Apeks numbers for a G260 or for another maker's first stage",()=>{
  for(const [model,second] of all){
    const first=MODELS[model];
    if(first.brand==="Apeks"&&second==="xtx50")continue;
    const vask=guidesFor(model,second).find(guide=>guide.id==="vask");
    for(const step of vask.steps.filter(step=>/^E/.test(step.id)))assert.doesNotMatch(words(step),/Apeks|AP\d{4}|TX40|\bbar\b|49 °C/,`${model} ${second} ${step.id}`);
    for(const step of vask.steps.filter(step=>/^E/.test(step.id)))assert.doesNotMatch(JSON.stringify([step.tag,step.have]),/UL tall|minutter| bar/,`${model} ${second} ${step.id}: picture`);
    const said=vask.steps.filter(step=>/^R/.test(step.id));
    assert.deepEqual([...new Set(said.map(step=>step.maker))],[...new Set([first.brand,SECONDS[second].brand])],`${model} ${second}`);
  }
});

test("each combination has the second stage's own tabs, tests and dealers",()=>{
  for(const [model,second] of all){
    const guides=guidesFor(model,second),tab=id=>guides.find(guide=>guide.id===id),name=SECONDS[second].name,at=`${model} ${second}`;
    assert.match(tab("demonter2").title,new RegExp(name),at);
    const ids=tab("sammen").steps.map(step=>step.id);
    // A second stage shows exactly the steps its own pack puts together; the XTX50 is the guide's own.
    const pack=SECONDS[second].pack;
    if(pack)assert.deepEqual(ids.filter(id=>/^D\d/.test(id)),pack.steps.montere,at);
    else assert.ok(ids.includes("D9")&&!ids.includes("D27"),at);
    else assert.ok(ids.includes("D9")&&!ids.includes("D27"),at);
    assert.equal(new Set(ids).size,ids.length,`${at}: ${ids}`);
    for(const guide of guides)assert.equal(new Set(guide.steps.map(step=>step.id)).size,guide.steps.length,`${at} ${guide.id}`);
    const shown=guideHTML(tab("sammen"))+guideHTML(tab("demonter1"));
    const kit={dst:"AP0241",tek3:"AP0241",ds4:"AP0241",fsr:"AP0241",mk25:"10.750.045",mk17:"10.117.045",legend:"129009"}[model];
    assert.ok(shown.includes(kit),`${at}: ${kit}`);
    assert.equal(guideHTML(tab("demonter2")).includes("11.261.045"),second==="g260",at);
  }
});
