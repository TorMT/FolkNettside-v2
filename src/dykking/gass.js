// Nitrox and blending: the sums behind a fill, not a way to fill.
import {partHTML,stageHTML,bindTabs,figureHTML,mountFigure,esc,num} from "./dive-part.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {pressureAt} from "./dive-physics.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {slider,setSlider,cylinderSVG,drawLayers} from "./planlegg-felles.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {depthSums,fill} from "./gass-model.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {mountTank} from "./portal-tank.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {MOLECULES,TRIANGLE,LADDER,depthY} from "./gass-art.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

const GASES=[
  ["o2","Oksygen","O₂","Kroppen bruker den for å lage energi. For lite oksygen kan gi bevisstløshet uten forvarsel. For høyt trykk av oksygen kan gi oksygenforgiftning, med kramper som kommer uten sikkert varsel. Vanlige grenser er 1,4 bar under dykket og 1,6 bar i hvile på dekompresjonsstopp. Den får også ting til å brenne mye lettere."],
  ["n2","Nitrogen","N₂","Kroppen bruker den ikke, men tar den opp under trykk og må kvitte seg med den på vei opp. På dypet virker den bedøvende. Det kalles dybderus. Nitrox har mindre nitrogen enn luft."],
  ["he","Helium","He","En lett gass som er lett å puste og gir svært lite rus. Den brukes til å erstatte noe av nitrogenet i trimix. Den tas opp og skilles ut annerledes, så dykket må planlegges for den."],
  ["co2","Karbondioksid","CO₂","Kroppen lager den selv og puster den ut. Hardt arbeid, tung gass og en tung ventil kan få den til å hope seg opp. Det gir pustebehov og hodepine, og gjør dybderusen verre."],
  ["co","Karbonmonoksid","CO","Kommer fra eksos nær luftinntaket eller feil på kompressoren. Den fester seg til de røde blodcellene og hindrer dem i å frakte oksygen. Svært farlig, og du kan ikke regne med å merke den i tide."],
  ["ar","Argon","Ar","Brukes som draktgass fordi den isolerer bedre enn luft. Den skal aldri pustes: flasken har ikke oksygen. Merking og egne koblinger skal hindre forveksling."]
];
const FIRE=[
  {id:"o2",name:"Oksygen",text:"Jo høyere oksygentrykk, det vil si andel ganger trykk, jo lettere tar det fyr og jo kraftigere brenner det. Rent oksygen fra en full flaske er det verste tilfellet. En bransjeregel er at gass med over 40 prosent behandles som rent oksygen. Noen setter grensen så lavt som 22 prosent. Følg leverandøren av utstyret.",x:20,y:66},
  {id:"fuel",name:"Brennstoff",text:"Olje, fett, støv, spon og slitte pakninger kan brenne. Derfor skal flasker, kraner, slanger og førstetrinn som møter mye oksygen, være rengjort for det og bruke pakninger og smøring som tåler det.",x:79,y:66},
  {id:"heat",name:"Varme",text:"Gass som presses raskt inn i et lite rom, blir varm. Partikler som slår mot en bøy i høy fart, kan gi gnist. Derfor åpnes oksygen sakte og fylles sakte.",x:50,y:86}
];
const MIXES=[[21,"Luft"],[32,"EAN32"],[36,"EAN36"],[40,"EAN40"],[50,"EAN50"],[100,"Oksygen"]];
const buttons=(attr,items,chosen,label)=>`<div class="dy-planlegg-row" role="group" aria-label="${label}">${items.map(([value,name])=>`<button type="button" class="dy-button" data-${attr}="${value}" aria-pressed="${value===chosen}">${name}</button>`).join("")}</div>`;

const limits=label=>`<div class="dy-control"><span>Grense for oksygentrykk</span>${buttons("limit",[[1.4,"1,4 bar"],[1.6,"1,6 bar"]],1.4,label)}</div>`;

export function pageHTML(){
  const tabs=[
    {id:"fylling",label:"Fylling",html:`
      ${slider("target","Ønsket oksygenandel",{min:21,max:100,value:32,unit:"%"})}
      ${slider("end","Ønsket sluttrykk",{min:50,max:300,step:5,value:200,unit:"bar"})}
      ${slider("rest","Rest i flaska",{min:0,max:250,step:5,value:0,unit:"bar"})}
      ${slider("restO2","Oksygen i resten, analysert",{min:21,max:100,value:32,unit:"%"})}
      <p class="dy-gass-alert" data-fill-alert role="status"></p>
      ${limits("Grense for oksygentrykk ved fyllingen")}`,
    below:`<section aria-labelledby="dy-gass-blend"><h2 id="dy-gass-blend">Deltrykksblanding på papiret</h2>
      <p>Flaska kan ha en rest fra før. Så regner man ut hvor mye rent oksygen som mangler, og resten opp til sluttrykket er luft. Skyverne og flaska står øverst på siden.</p>
      <ol class="dy-planlegg-sums" data-fill-sums></ol>
      <p>Regnestykket går ut fra en ideell gass og lik temperatur hele veien. En varm flaske viser høyere trykk enn den har når den er kald. Derfor er det analysen etterpå som gjelder.</p>
    </section>`},
    {id:"dybde",label:"Hvor dypt",html:`
      <dl class="dy-gass-numbers" aria-live="polite">
        <div><dt>Maksdybde</dt><dd data-max></dd></div><div><dt>Oksygentrykk på dybden</dt><dd data-po2></dd></div><div><dt>Ekvivalent luftdybde</dt><dd data-eadv></dd></div></dl>
      <p class="dy-gass-alert" data-depth-alert role="status"></p>
      ${buttons("mix",MIXES,32,"Vanlige blandinger")}
      ${slider("o2","Oksygen i blandingen",{min:21,max:100,value:32,unit:"%"})}
      ${limits("Grense for oksygentrykk")}
      ${slider("look","Dybde du ser på",{min:0,max:70,value:20,unit:"m"})}`,
    below:`<section aria-labelledby="dy-gass-depth"><h2 id="dy-gass-depth">Hvor dypt</h2>
      <p>Velg blanding og grense. Det grønne feltet viser dybdene der oksygentrykket holder seg innenfor grensen.</p>
      <ol class="dy-planlegg-sums" data-depth-sums></ol>
      <p>Maksdybden gjelder bare oksygenet. Sertifikatet, nitrogenet og planen kan sette en grunnere grense. For CMAS P2 er grensen 30 meter.</p>
    </section>`},
    {id:"merking",label:"Merking",html:`
      ${slider("measured","Målt oksygenandel",{min:21,max:100,step:.1,value:31.8,unit:"%",digits:1})}
      <label class="dy-control"><span>Dato for analysen</span><input type="date" data-in="date"></label>
      <label class="dy-control"><span>Analysert av</span><input type="text" data-in="who" maxlength="24" autocomplete="off" placeholder="Initialer"></label>`,
    below:`<section aria-labelledby="dy-gass-mark"><h2 id="dy-gass-mark">Analyse og merking</h2>
      <p>Den som blander, analyserer før flaska leveres ut. Du analyserer selv når du tar imot den, og fører det i fylleloggen. Analysatoren kalibreres vanligvis mot vanlig luft. Målecellen eldes, og en sliten celle kan vise for lite oksygen i rike blandinger.</p>
      <p>Det du skriver her blir ikke lagret eller sendt noe sted. Grensen for oksygentrykk er den du valgte under «Hvor dypt». Maksdybden på lappen regnes av den målte andelen.</p>
    </section>`},
    {id:"gassene",label:"Gassene",html:`<section aria-labelledby="dy-gass-gases"><h2 id="dy-gass-gases">Gassene</h2>
      ${buttons("gas",GASES.map(([id,name])=>[id,name]),"o2","Velg gass")}
      <div class="dy-gass-gas" aria-live="polite" data-gas-text></div></section>`},
    {id:"brann",label:"Brann",html:`<section aria-labelledby="dy-gass-fire"><h2 id="dy-gass-fire">Branntrekanten</h2>
      <p>Brann trenger oksygen, noe som kan brenne og nok varme. Trykk på en side.</p>
      <div class="dy-explain" data-fire-text aria-live="polite"></div></section>`}
  ];
  // One scene, with a view for each tab.
  const scene=`<div class="dy-gass-water" data-view="fylling">
      <div class="dy-gass-flask" data-flask>${cylinderSVG("dy-gass-fill","Flaske fylt i lag")}<canvas aria-hidden="true"></canvas></div>
      <div class="dy-gass-limit" data-limit-line><p data-limit-text></p></div>
      <div class="dy-gass-foot">
        <ul class="dy-planlegg-zones" data-zones aria-live="polite"></ul>
        <p class="dy-gass-rich" data-rich role="status"></p>
      </div>
    </div>
    <div class="dy-gass-view dy-gass-scale" data-view="dybde" hidden>${LADDER}<p>Grønn linje er maksdybden. Den blå pilen er ekvivalent luftdybde, altså dybden der vanlig luft gir samme nitrogentrykk.</p></div>
    <div class="dy-gass-view dy-gass-label" data-view="merking" hidden>${cylinderSVG("dy-gass-marked","Flaske med merkelapp")}
      <dl><div><dt>Oksygen</dt><dd data-tag-o2></dd></div><div><dt>Maksdybde</dt><dd data-tag-max></dd></div><div><dt>Dato</dt><dd data-tag-date></dd></div><div><dt>Analysert av</dt><dd data-tag-who></dd></div></dl></div>
    <div class="dy-gass-view dy-gass-molecule" data-view="gassene" data-molecule hidden></div>
    <div class="dy-gass-view dy-gass-fire" data-view="brann" hidden>${figureHTML({id:"fire",label:"Branntrekanten",svg:TRIANGLE,points:FIRE})}</div>`;
  const warning=`<div class="dy-gass-warning" role="note"><p><strong>Siden forklarer regnestykkene. Den er ikke en framgangsmåte for å fylle.</strong></p><p>Å blande gass krever blenderkurs, et godkjent anlegg og analyse av gassen. Å dykke på nitrox krever eget sertifikat.</p></div>`;
  return partHTML({id:"gass",title:"Nitrox og gassblanding",body:"",stage:stageHTML({id:"gass",title:"Nitrox og gassblanding",
    lead:"Endre blandingen og se flaska fylles, og hvor dypt den kan brukes.",actions:warning,tabs,scene})});
}

const depthText=value=>value.toLocaleString("nb-NO",{maximumFractionDigits:1});

export function mount(root,{del=""}={}){
  const data=name=>root.querySelector(`[data-${name}]`),field=name=>root.querySelector(`[data-in="${name}"]`);
  let limit=1.4;
  // The words of the chosen side stand with the tab, beside the large drawing.
  const figure=mountFigure(root,"fire",FIRE,{onSelect:point=>{data("fire-text").innerHTML=`<h3>${esc(point.name)}</h3><p>${esc(point.text)}</p>`}});
  const flask=data("flask"),glass=mountTank(flask.querySelector("canvas"),{ready:()=>flask.classList.add("is-live")});
  const tank=flask.querySelector(".dy-tank"),marked=root.querySelector(".dy-gass-label .dy-tank");
  const today=new Date();
  field("date").value=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const press=(attr,value)=>{for(const button of root.querySelectorAll(`[data-${attr}]`))button.setAttribute("aria-pressed",String(button.getAttribute(`data-${attr}`)===String(value)))};

  const drawGas=id=>{
    const [,name,formula,text]=GASES.find(gas=>gas[0]===id);
    data("molecule").innerHTML=MOLECULES[id];
    data("gas-text").innerHTML=`<h3>${esc(name)} <span>${formula}</span></h3><p>${esc(text)}</p>`;
  };
  const drawDepth=()=>{
    const o2=setSlider(root,"o2"),depth=setSlider(root,"look"),{max,oxygen,air}=depthSums({o2,limit,depth}),over=depth>max,share=num(o2/100,2);
    press("mix",o2);press("limit",limit);
    data("max").textContent=`${max} m`;data("po2").textContent=`${num(oxygen,2)} bar`;data("eadv").textContent=o2===100?"Ingen nitrogen":`${depthText(air)} m`;
    data("depth-alert").textContent=over?`${depth} m er under maksdybden for denne blandingen. Oksygentrykket er høyere enn ${num(limit,1)} bar.`:"";
    data("allowed").setAttribute("d",`M60 30H200V${depthY(max).toFixed(1)}H60Z`);
    data("mod").setAttribute("transform",`translate(0 ${depthY(max).toFixed(1)})`);data("mod-text").textContent=`Maks ${max} m`;data("mod-text").setAttribute("y",max<10?24:-9);
    data("me").setAttribute("transform",`translate(0 ${depthY(depth).toFixed(1)})`);
    data("ead").setAttribute("transform",`translate(0 ${depthY(air).toFixed(1)})`);data("ead").style.display=o2===100?"none":"";
    data("ladder").setAttribute("aria-label",`Dybdeskala til 70 meter. Maksdybde ${max} meter. Du ser på ${depth} meter.`);
    data("depth-sums").innerHTML=[
      `<strong>Maksdybde.</strong> (${num(limit,1)} / ${share} − 1) × 10 = ${num((limit/(o2/100)-1)*10,1)} m, rundet ned til <strong>${max} m</strong>.`,
      `<strong>Oksygentrykk på ${depth} m.</strong> ${share} × ${num(pressureAt(depth),1)} bar = ${num(oxygen,2)} bar.`,
      o2===100?"":`<strong>Ekvivalent luftdybde.</strong> ${num(1-o2/100,2)} / 0,79 × (${depth} + 10) − 10 = ${depthText(air)} m${air===0?" (aldri under 0)":""}.`
    ].filter(Boolean).map(line=>`<li>${line}</li>`).join("");
    drawTag();
  };
  const drawFill=()=>{
    const [target,end,rest,restO2]=["target","end","rest","restO2"].map(name=>setSlider(root,name));
    const result=fill({target,end,rest,restO2}),ok=result.kind==="ok";
    field("restO2").disabled=rest===0;
    const layers=[{from:0,to:rest,fill:"#8aa5b5"}];
    if(ok)layers.push({from:rest,to:rest+result.oxygen,fill:"#7fe0a8"},{from:rest+result.oxygen,to:end,fill:"#ffb35c"});
    drawLayers(tank,layers);
    glass.set([{bar:rest,colour:"#8aa5b5"},{bar:ok?result.oxygen:0,colour:"#7fe0a8"},{bar:ok?result.air:0,colour:"#ffb35c"}]);
    drawLimit();
    const zone=(colour,name,note)=>`<li><i style="background:${colour}"></i><span><strong>${name}</strong>${note}</span></li>`;
    data("zones").innerHTML=(rest?zone("#8aa5b5",`Rest: ${rest} bar`,`${restO2} % oksygen`):"")
      +(ok?zone("#7fe0a8",`Oksygen: ${num(result.oxygen,1)} bar`,`Manometeret viser da ${num(rest+result.oxygen,1)} bar`)+zone("#ffb35c",`Luft: ${num(result.air,1)} bar`,`Opp til ${end} bar`):zone("transparent","Ingen fylling","Se forklaringen under"));
    tank.setAttribute("aria-label",ok?`Flaske med ${rest} bar rest, ${num(result.oxygen,1)} bar oksygen og ${num(result.air,1)} bar luft.`:`Flaske med ${rest} bar rest.`);
    const most=result.most===null?" Med denne blandingen i resten går det ikke uansett trykk.":` Med ${restO2} % i resten går det bare hvis resten er høyst ${result.most} bar.`;
    data("rich").textContent=ok&&target>40?"Over 40 % oksygen. Utstyret må være rengjort for oksygen.":"";
    const notes={ok:"",
      full:`Resten er ${rest} bar og ønsket sluttrykk ${end} bar. Det er ikke plass til å fylle noe.`,
      rich:`Blandingen går ikke ved å fylle på. Resten har allerede mer oksygen enn den ferdige flaska skal ha, selv om det bare fylles luft.${most}`,
      lean:`Blandingen går ikke ved å fylle på. Det mangler mer oksygen enn det er plass til mellom ${rest} og ${end} bar.${most}`};
    data("fill-alert").textContent=notes[result.kind];
    const lines=[];
    if(result.kind!=="full"){
      const value=percent=>num(percent/100,2);
      lines.push(`<strong>Oksygen som må til.</strong> ((${value(target)} − 0,21) × ${end} − (${value(restO2)} − 0,21) × ${rest}) / 0,79 = <strong>${num(result.oxygen,1)} bar</strong>${result.oxygen<0?". Et negativt tall betyr at det er for mye oksygen fra før":""}.`);
      if(ok)lines.push(`<strong>Luft til slutt.</strong> ${end} − ${rest} − ${num(result.oxygen,1)} = ${num(result.air,1)} bar.`,
        `<strong>Kontroll.</strong> ${rest?`${rest} × ${value(restO2)} + `:""}${num(result.oxygen,1)} + ${num(result.air,1)} × 0,21, delt på ${end}, gir ${num(result.result,1)} % oksygen.`);
      if(result.rule)lines.push(`<strong>Tommelfingerregel.</strong> For EAN${target} er oksygenet omtrent ${result.rule.percent} % av trykket som fylles på: ${result.rule.percent} % av ${result.rule.of} bar = ${num(result.rule.bar,1)} bar.`);
    }
    data("fill-sums").innerHTML=lines.map(line=>`<li>${line}</li>`).join("");
  };
  // The depth limit of the mix being made, as a line across the water: 0 m at the top, 70 m at the bottom.
  function drawLimit(){
    const target=Number(field("target").value),{max}=depthSums({o2:target,limit,depth:0});
    // 0 to 70 m from the surface down to the foot of the cylinder, above the list of gases.
    data("limit-line").style.top=`${8+Math.min(70,max)/70*58}%`;
    data("limit-text").innerHTML=`<strong>Maks ${max} m</strong>${target}\u00a0% ved ${num(limit,1)}\u00a0bar`;
  }
  function drawTag(){
    const measured=setSlider(root,"measured"),date=field("date").value;
    data("tag-o2").textContent=`${num(measured,1)} %`;
    data("tag-max").textContent=`${depthSums({o2:measured,limit,depth:0}).max} m ved ${num(limit,1)} bar`;
    data("tag-date").textContent=date?date.split("-").reverse().join("."):"Mangler";
    data("tag-who").textContent=field("who").value.trim()||"Mangler";
  }

  // One mix on the page: the fill at the top and "Hvor dypt" follow each other.
  const share=(from,to)=>setSlider(root,to,field(from).value);
  const input=event=>{
    const name=event.target.dataset.in;
    if(name==="o2"){share("o2","target");drawDepth();drawFill()}
    else if(name==="look")drawDepth();
    else if(name==="target"){share("target","o2");drawFill();drawDepth()}
    else if(["end","rest","restO2"].includes(name))drawFill();
    else if(name)drawTag();
  };
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    if(button.dataset.gas){press("gas",button.dataset.gas);drawGas(button.dataset.gas)}
    else if(button.dataset.mix){setSlider(root,"o2",button.dataset.mix);share("o2","target");drawDepth();drawFill()}
    else if(button.dataset.limit){limit=Number(button.dataset.limit);drawDepth();drawLimit()}
  };
  root.addEventListener("input",input);root.addEventListener("click",click);
  drawLayers(marked,[{from:0,to:220,fill:"rgb(127 224 168/.35)"}]);
  drawGas("o2");drawFill();drawDepth();
  const tabs=bindTabs(root,{del,onChange:id=>{for(const view of root.querySelectorAll("[data-view]"))view.hidden=view.dataset.view!==id}});
  return ()=>{tabs.destroy();glass.stop();root.removeEventListener("input",input);root.removeEventListener("click",click);figure.destroy()};
}
