// The yearly service: what is replaced and what is kept in the two stages of a regulator, and what that
// means for the diver. Explained so it can be understood, never done at home.
import {esc,reducedMotion} from "./dive-part.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadThree} from "./dykker3d.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {pressureArt,serviceArt} from "./vedlikehold-art.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createExploder} from "./vedlikehold-service-3d.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

export const WARNING="NB. Har du ikke opplæring, skal regulatoren til verksted eller til en i klubben som kan det. En regulator som er åpnet av en uten opplæring, kan svikte under vann.";
export const CATEGORIES={byttes:"Byttes ved service",sjekkes:"Kontrolleres, byttes ved behov",beholdes:"Beholdes"};

const p=(part,name,cat,off,gjor,hvorfor,merker,extra)=>({part,name,cat,off,gjor,hvorfor,merker,...extra});
const SHOP="Dette ser du sjelden selv. Verkstedet finner det når delen er ute.";
const METAL="Beholdes så lenge den er uten rust, groper og skader.";
const RINGS="Gummien eldes og får merker av å ligge klemt, også når den ser hel ut.";
const BUBBLES="Bobler fra en skjøt når trykket står på.";

export const STAGES=[
  {id:"forstetrinn",name:"Førstetrinn",title:"Førstetrinnet",intro:"Sitter på flaska og senker flasketrykket til mellomtrykk. Tegnet som et balansert membrantrinn, slik Apeks DST er bygd opp.",
    model:"dykking-service-forstetrinn",view:{az:0,el:14},parts:[
    p("Endekappe","Endekappe","beholdes",[-0.062,0.07,0],"Lukker fjærkammeret og holder miljømembranen.",METAL,SHOP),
    p("O-ring endekappe","O-ring i endekappen","byttes",[-0.043,0.07,0],"Tetter endekappen.",RINGS,BUBBLES),
    p("Miljømembran","Miljømembran","byttes",[-0.015,0.07,0],"Holder vann, salt og smuss ute av fjærkammeret.","Den er tynn gummi mot sjøen og byttes hver gang i settet for membrantrinn med miljøtetning.","Bulker, rifter eller salt og smuss under endekappen. Ikke alle førstetrinn har en.",{note:"Miljøtetning varierer mellom modeller."}),
    p("Overføringsstykke","Overføringsstykke","beholdes",[-0.005,0.07,0],"Fører vanntrykket fra miljømembranen inn til membranen.",METAL,SHOP),
    p("Justeringsskrue","Justeringsskrue","beholdes",[0.007,0.07,0],"Spenner fjæra. Verkstedet stiller mellomtrykket med den.",METAL,"Du skal aldri røre den. Feil mellomtrykk er en jobb for verkstedet."),
    p("Hovedfjær","Hovedfjær","beholdes",[0.021,0.07,0],"Trykker på membranen og bestemmer mellomtrykket sammen med vanntrykket.",METAL,"Mellomtrykk som ikke holder seg jevnt. Rust viser at vann har kommet inn."),
    p("Fjærholder","Membranplate (fjærholder)","beholdes",[0.035,0.07,0],"Fordeler kraften fra fjæra ut over membranen.",METAL,SHOP),
    p("Membranklemme","Membranklemme","beholdes",[0.073,0.07,0],"Skrus ned over kanten på membranen og holder den tett.",METAL,SHOP),
    p("Membran","Membran","byttes",[0.092,0.07,0],"Bøyer seg når trykket i slangene faller, og åpner ventilen gjennom løftepinnen.","Den bøyes ved hvert innpust og skiller mellomtrykket fra fjæra.","Ustabilt mellomtrykk eller bobler fra endekappen."),
    p("Løftepinne","Løftepinne","beholdes",[0.105,0.07,0],"Overfører bevegelsen fra membranen til ventilen inne i huset.","Beholdes når den er rett og glatt.",SHOP),
    p("Hus","Hus","beholdes",[-0.105,-0.03,0],"Holder alle delene og fordeler luften ut til uttakene.","Messing under krom. Varer lenge når det skylles og ikke får vann inni.","Grønt belegg eller flassende krom."),
    p("Høytrykkssete","Høytrykkssete","byttes",[-0.051,-0.03,0],"Den myke flaten som stenger for flasketrykket hver gang du slutter å puste inn.","Det tar imot det høyeste trykket og får et spor etter kanten det stenger mot.","Andretrinnet begynner å slippe luft, mellomtrykket kryper, og til slutt får du fri strøm."),
    p("Ventil","Ventil som setet sitter i","byttes",[-0.037,-0.03,0],"Bærer setet og flytter det fram og tilbake.","Følger med settet sammen med setet.","Det samme som for setet: kryp og susing.",{note:"Noen modeller bytter bare selve setet."}),
    p("O-ring ventil","O-ring på ventilen (dynamisk)","byttes",[-0.025,-0.03,0],"Tetter rundt en del som beveger seg ved hvert pust.","Den slites av bevegelsen.","Ujevnt mellomtrykk eller lekkasje."),
    p("Ventilfjær","Ventilfjær","beholdes",[-0.014,-0.03,0],"Skyver ventilen tilbake mot setet.",METAL,"Kryp i mellomtrykket. Rust viser at vann har kommet inn."),
    p("Krone","Krone","beholdes",[0.043,-0.03,0],"Ringen med uttakene. Den kan dreies, så slangene ligger pent.",METAL,"Går tregt, eller har grønt belegg i gjengene."),
    p("Trykkskive","Trykkskive","beholdes",[0.056,-0.03,0],"Lar kronen gli mot bolten.",METAL,"Kronen går tregt."),
    p("O-ring bolt","O-ringer på kronebolten","byttes",[0.083,-0.03,0],"Tetter mellom huset, kronen og bolten.",RINGS,BUBBLES),
    p("Kronebolt","Kronebolt","beholdes",[0.1,-0.03,0],"Holder kronen fast og lukker ventilkammeret.",METAL,SHOP),
    p("O-ring plugger","O-ringer på pluggene","byttes",[0.019,-0.115,0],"Tetter pluggene i uttak du ikke bruker.",RINGS,BUBBLES),
    p("Plugger","Plugger","beholdes",[0.089,-0.115,0],"Stenger uttakene du ikke bruker.",METAL,"Bobler rundt en plugg skyldes som regel o-ringen."),
    p("Filter","Filter","byttes",[-0.105,-0.096,0],"Stopper smuss og rustkorn fra flaska.","Det samler det du ikke vil ha inn i setet.","Tyngre pust, og salt eller grønt eller brunt belegg du kan se i inntaket."),
    p("O-ring DIN","O-ringer på DIN-koblingen","byttes",[-0.105,-0.092,0],"Den ytterste tetter mot kranen på flaska.",RINGS,"Susing mellom regulatoren og kranen når du åpner."),
    p("DIN-kobling","DIN-kobling","beholdes",[-0.105,-0.13,0],"Gjengene som går inn i kranen.",METAL,"Skadde gjenger eller trege omdreininger."),
    p("DIN-ratt","DIN-ratt","beholdes",[-0.105,-0.165,0],"Rattet du skrur med. På en bøylekobling sitter det en bøyle her i stedet.","Beholdes når det er helt.","Sprekker i rattet.")
  ]},
  {id:"andretrinn",name:"Andretrinn",title:"Andretrinnet",intro:"Sitter i munnen og senker mellomtrykket til trykket rundt deg. Tegnet etter oppbygningen i Apeks XTX50.",
    model:"dykking-service-andretrinn",view:{az:34,el:22},parts:[
    p("Hus","Hus","beholdes",[0,0,0],"Kammeret du puster fra.","Beholdes etter kontroll for sprekker.","Sprekker etter slag."),
    p("Membran","Membran","sjekkes",[0,0,.07],"Merker at du puster inn og trykker på armen.","Verkstedet ser etter hull, folder og stiv gummi, og bytter den ved behov.","Vann i pusten eller tung pust."),
    p("Frontdeksel","Frontdeksel","beholdes",[0,0,.125],"Beskytter membranen og slipper vannet inn mot den.","Beholdes når det er helt.","Sand bak dekselet eller sprekker."),
    p("Dusjknapp","Dusjknapp","beholdes",[0,0,.172],"Trykker membranen inn så luften strømmer, uten at du puster.","Beholdes når den går lett.","Den henger eller går tregt, ofte av salt."),
    p("Varmeveksler","Varmeveksler","beholdes",[-.082,0,0],"Ribber av metall som henter varme fra vannet, så ventilen ikke fryser så lett.","Beholdes etter rengjøring.","Salt eller grønt belegg mellom ribbene."),
    p("O-ring slange","O-ringer ved slangen","byttes",[-.15,.085,0],"Tetter der slangen går inn i andretrinnet.",RINGS,"Bobler ved slangen."),
    p("Krone","Ventilsete av metall (krone)","beholdes",[-.105,.085,0],"Den skarpe kanten lavtrykkssetet stenger mot.","Beholdes når kanten er uten hakk. Et hakk lager straks et nytt spor i setet.","Susing som kommer tilbake kort tid etter service."),
    p("Lavtrykkssete","Lavtrykkssete","byttes",[-.072,.085,0],"Den myke skiven som stenger for mellomtrykket mellom hvert innpust.","Den ligger presset mot en skarp kant og får et spor, også når regulatoren ligger ubrukt.","Andretrinnet suser eller siver luft, og kan gå over i fri strøm."),
    p("Ventil","Ventil som setet sitter i","beholdes",[-.048,.085,0],"Flytter setet når armen drar i den.","Beholdes etter kontroll.","Tregt innpust."),
    p("Ventilrør","Ventilrør","beholdes",[0,.085,0],"Røret hele ventilen ligger inni.","Beholdes etter kontroll og rengjøring.",SHOP),
    p("O-ring ventilrør","O-ringer på ventilrøret","byttes",[0,.128,0],"Tetter mellom ventilrøret og huset.",RINGS,BUBBLES),
    p("Fjær","Fjær","beholdes",[.052,.085,0],"Lukker ventilen når du slutter å puste inn.",METAL,"Susing, eller tyngre pust enn før."),
    p("Motvektssylinder","Motvektssylinder","beholdes",[.075,.085,0],"Bruker mellomtrykket til å hjelpe til, så det trengs mindre kraft å åpne.","Beholdes etter kontroll.",SHOP),
    p("O-ring ratt","O-ringer ved justerrattet (dynamiske)","byttes",[.108,.085,0],"Tetter rundt deler som skrus og beveger seg.","De slites av bevegelsen.","Bobler ved rattet."),
    p("Justerratt","Justerratt","beholdes",[.11,.085,0],"Gjør innpustet lettere eller tyngre under dykket.","Beholdes når det går jevnt.","Går tregt eller hakker."),
    p("Arm","Arm","beholdes",[0,.04,.04],"Vippen mellom membranen og ventilen.","Beholdes når den er rett.","Dusjen virker dårlig, eller innpustet kjennes rart."),
    p("Eksosventil","Eksosventil","sjekkes",[0,-.05,0],"Slipper utpusten ut uten å slippe vann inn.","Verkstedet ser at den ligger tett, og bytter den ved behov.","Vann i pusten, mest når du ligger på siden eller opp ned."),
    p("Eksosdeksel","Eksosdeksel","beholdes",[0,-.085,0],"Leder boblene bort fra masken.","Beholdes når det er helt.","Sprekker eller et deksel som sitter løst."),
    p("Munnstykke","Munnstykke","sjekkes",[-.13,-.035,0],"Det du biter i.","Byttes når det er bitt gjennom, stivt eller misfarget. Noen verksteder bytter det hver gang.","Vann i munnen, eller en bitetapp som er borte.",{note:"Hva som følger med, varierer mellom sett og verksteder."}),
    p("Strips","Strips","byttes",[-.13,-.078,0],"Holder munnstykket fast.","Den må klippes når munnstykket skal av, og manualen for XTX merker den som en del som byttes ved service.","Løst munnstykke. Sjekk den selv før dykk."),
    p("Sete nytt","Nytt sete","byttes",[0,0,0],"","","",{seat:true}),
    p("Sete nytt merke","Nytt sete, flaten","beholdes",[0,0,0],"","","",{seat:true}),
    p("Sete slitt","Slitt sete","byttes",[0,0,0],"","","",{seat:true}),
    p("Spor i sete","Spor i slitt sete","sjekkes",[0,0,0],"","","",{seat:true})
  ]}
];
const stageOf=id=>STAGES.find(stage=>stage.id===id)||STAGES[0];
const listed=stage=>stage.parts.filter(item=>!item.seat);

export const PAY=[
  ["Rense","Delene tas ut og vaskes, så salt og gammelt fett forsvinner."],
  ["Bytte","Slitedelene byttes med et servicesett, også dem som ser hele ut."],
  ["Måle","Verkstedet måler mellomtrykket, om det står stille, og hvor tungt det er å puste."],
  ["Prøve","Regulatoren tetthetsprøves og pustes på før du får den tilbake."]
];
export const ASK=["Be om å få de gamle slitedelene tilbake.","Be om et skjema med målte verdier: mellomtrykk og innpust, gjerne før og etter.","Spør hva som ble byttet, og om noe bør følges med på til neste gang."];
export const EARLY=["Den suser eller siver luft fra et andretrinn.","Mellomtrykket kryper.","Du ser bobler fra en skjøt eller en slange.","Den puster tyngre enn før, eller du får vann i pusten.","Det har kommet vann inn i førstetrinnet.","Du ser salt, rust eller grønt belegg i inntaket.","Den har ligget lenge ubrukt."];
const SOURCE="Delingen i byttes og beholdes bygger på Apeks sine servicemanualer for beslektede modeller (førstetrinnet TX40 og TX50, andretrinn i XTX-serien). Hva som ligger i settet, varierer mellom modeller og årganger. Verkstedet følger produsentens liste for din regulator.";

const list=items=>`<ul class="dy-oppsett-after">${items.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>`;
const detail=(stage,part)=>{
  const item=stage.parts.find(entry=>entry.part===part);
  if(!item)return `<p>Trykk på en del i bildet, eller velg den i listen under.</p>`;
  return `<p class="dy-service-kind is-${item.cat}">${esc(CATEGORIES[item.cat])}</p><h3>${esc(item.name)}</h3>
    <p class="dy-oppsett-do">${esc(item.gjor)}</p>
    <p><strong>${item.cat==="byttes"?"Hvorfor den byttes":item.cat==="beholdes"?"Hvorfor den beholdes":"Hvorfor den kontrolleres"}</strong> ${esc(item.hvorfor)}</p>
    <p class="dy-oppsett-wrong"><strong>Dette merker du når den er slitt</strong> ${esc(item.merker)}</p>
    ${item.note?`<p class="dy-oppsett-why">${esc(item.note)}</p>`:""}
    <p><button type="button" class="dy-button" data-whole>Vis hele</button></p>`;
};
const partList=(stage,filter)=>Object.entries(CATEGORIES).filter(([cat])=>filter==="alt"||(filter==="byttes"?cat==="byttes":cat!=="byttes")).map(([cat,title])=>{
  const items=listed(stage).filter(item=>item.cat===cat);
  return items.length?`<h4 class="dy-service-kind is-${cat}">${esc(title)}</h4><ul class="dy-service-parts">${items.map(item=>`<li><button type="button" data-part="${esc(item.part)}" aria-pressed="false">${esc(item.name)}</button></li>`).join("")}</ul>`:"";
}).join("");
const toggle=(attr,items,now)=>items.map(([id,name])=>`<button type="button" class="dy-button" ${attr}="${id}" aria-pressed="${id===now}">${esc(name)}</button>`).join("");
const figure=(art,title,text,extra="")=>`<figure class="dy-service-figure">${art}<figcaption><strong>${esc(title)}</strong> ${esc(text)}</figcaption>${extra}</figure>`;

const end=(title,body)=>`<section class="dy-oppsett-end"><h3>${title}</h3>${body}</section>`;
/** The text beside the scene: the stage, the chosen part and the lists by colour. */
export function html(){
  const stage=STAGES[0];
  return `<div class="dy-service"><header class="dy-oppsett-intro"><h2>Årlig service: hva byttes og hva beholdes</h2>
      <p>Lever regulatoren til et autorisert verksted så ofte bruksanvisningen sier, vanligvis en gang i året.</p>
      <p class="dy-vedlikehold-warning">${esc(WARNING)}</p>
      <p class="dy-service-link"><a class="dy-link" href="#/dykking/service">Har du opplæring? Åpne serviceguiden</a></p></header>
      <p class="dy-service-legend"><span class="is-byttes">Oransje byttes</span><span class="is-sjekkes">Lyseblå kontrolleres</span><span class="is-beholdes">Metall og mørkt beholdes</span></p>
      <h3 data-stage-title>${esc(stage.title)}</h3><p data-stage-intro>${esc(stage.intro)}</p>
      <section class="dy-service-detail" data-detail aria-live="polite">${detail(stage,"")}</section>
      <div data-parts>${partList(stage,"alt")}</div>
      ${end("Slitt sete mot nytt",`<p>Det nye setet er glatt. Det slitte har fått et spor etter kanten det stenger mot, og et hakk der luften siver forbi.</p>
        <p><button type="button" class="dy-button" data-seat aria-pressed="false">Se setene nært</button></p>`)}</div>`;
}
/** What holds for both stages, under the first screen. */
export function endHTML(){
  return `${end("Hva du betaler for",`<dl class="dy-service-pay">${PAY.map(([name,text])=>`<dt>${name}</dt><dd>${esc(text)}</dd>`).join("")}</dl>
      ${figure(serviceArt(),"Rekkefølgen i grove trekk:","måle, ta fra hverandre, rense, bytte slitedeler, sette sammen, stille inn og teste.")}`)}
    ${end("Hvorfor to trinn",`${figure(pressureArt(false),"Trykket går ned i to trinn.","Først til et jevnt mellomtrykk i slangene, så til trykket rundt deg.")}
      ${figure(pressureArt(true),"Når mellomtrykket kryper.","Stenger ikke setet i førstetrinnet helt, stiger trykket i slangen til andretrinnet slipper ut luft.")}`)}
    ${end("Dette kan du be om",list(ASK))}
    ${end("Lever den inn før tiden hvis",`${list(EARLY)}<p>Ikke dykk med den før den er sjekket.</p>`)}
    <p class="dy-service-source">${esc(SOURCE)}</p>`;
}
/** The scene and its controls. */
export function viewHTML(){
  const stage=STAGES[0];
  return `<div class="dy-oppsett-stage" data-service-stage>
      <img data-service-poster alt="" src="./assets/scenes/${stage.model}.webp">
      <canvas tabindex="0" role="img" aria-label="Regulatoren tatt fra hverandre. Trykk på en del, dra for å snu, eller bruk piltastene."></canvas>
      <p class="dy-service-seats" data-seat-names hidden><span>Nytt</span><span>Slitt: spor og hakk</span></p>
      <p class="dy-oppsett-status" data-service-status role="status"></p>
    </div>
    <div class="dy-service-controls">
      <div role="group" aria-label="Velg trinn">${toggle("data-stage-id",STAGES.map(item=>[item.id,item.name]),stage.id)}</div>
      <div role="group" aria-label="Vis deler">${toggle("data-filter",[["alt","Alt"],["byttes","Byttes"],["beholdes","Beholdes"]],"alt")}</div>
      <label>Trekk fra hverandre <input type="range" min="0" max="100" value="100" data-apart></label>
    </div>`;
}

export function mount(holder){
  const one=name=>holder.querySelector(`[data-${name}]`);
  const box=one("service-stage"),slider=one("apart"),status=one("service-status"),poster=one("service-poster");
  let stage=STAGES[0],filter="alt",selected="",seat=false,engine=null,run=0,drag=null,dead=false;
  const state=()=>({apart:slider.value/100,filter,selected,seat});
  const mark=()=>{
    for(const button of holder.querySelectorAll("button[data-part]"))button.setAttribute("aria-pressed",String(button.dataset.part===selected));
    for(const button of holder.querySelectorAll("[data-filter]"))button.setAttribute("aria-pressed",String(button.dataset.filter===filter));
    for(const button of holder.querySelectorAll("[data-stage-id]"))button.setAttribute("aria-pressed",String(button.dataset.stageId===stage.id));
    one("seat-names").hidden=!seat;
    one("seat").setAttribute("aria-pressed",String(seat));one("seat").textContent=seat?"Tilbake til delene":"Se setene nært";
  };
  const refresh=()=>{mark();engine?.set(state())};
  function select(part){
    selected=part;seat=false;
    one("detail").innerHTML=detail(stage,part);
    refresh();
    // On a phone the text is below the picture: bring it into view.
    if(part&&matchMedia("(max-width: 860px)").matches)one("detail").scrollIntoView({block:"start",behavior:reducedMotion()?"auto":"smooth"});
  }
  async function load(){
    const mine=++run;engine?.dispose();engine=null;box.classList.remove("is-live");
    poster.hidden=false;poster.src=`./assets/scenes/${stage.model}.webp`;status.textContent="Laster 3D-modellen …";
    try{
      const T=await loadThree();
      if(mine!==run||dead)return;
      const old=box.querySelector("canvas"),canvas=box.dataset.used?old.cloneNode():old;
      if(canvas!==old)old.replaceWith(canvas);
      box.dataset.used="1";
      const made=createExploder(T,canvas,{url:new URL(`../../assets/models/${stage.model}.glb`,import.meta.url).href,parts:stage.parts,view:stage.view,onPick:select,still:reducedMotion()});
      engine=made;await made.ready;
      if(mine!==run)return;
      made.set(state());made.resize();
      status.textContent="";poster.hidden=true;box.classList.add("is-live");
    }catch(error){
      if(mine!==run)return;
      console.warn("3D scene unavailable",error);
      status.textContent="3D-bildet kan ikke vises her. Teksten sier det samme.";
    }
  }
  function choose(id){
    stage=stageOf(id);selected="";seat=false;
    one("stage-title").textContent=stage.title;one("stage-intro").textContent=stage.intro;
    one("detail").innerHTML=detail(stage,"");one("parts").innerHTML=partList(stage,filter);
    mark();load();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    const {stageId,filter:next,part}=button.dataset;
    if(stageId&&stageId!==stage.id)choose(stageId);
    else if(next){filter=next;selected="";seat=false;one("detail").innerHTML=detail(stage,"");one("parts").innerHTML=partList(stage,filter);refresh()}
    else if(part)select(part===selected?"":part);
    else if(button.hasAttribute("data-whole"))select("");
    else if(button.hasAttribute("data-seat")){
      seat=!seat;selected="";one("detail").innerHTML=detail(stage,"");
      // Both close-up seats are in the second stage's model.
      if(seat&&stage.id!=="andretrinn"){choose("andretrinn");seat=true}
      refresh();
    }
  };
  const input=event=>{if(event.target===slider){selected="";seat=false;one("detail").innerHTML=detail(stage,"");refresh()}};
  const down=event=>{
    if(event.button||!event.target.closest?.("canvas"))return;
    drag={x:event.clientX,y:event.clientY,far:0};event.target.setPointerCapture?.(event.pointerId);
  };
  const move=event=>{
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    drag={x:event.clientX,y:event.clientY,far:drag.far+Math.abs(dx)+Math.abs(dy)};
    if(drag.far>6)engine?.turn(dx,event.pointerType==="touch"?0:dy);
  };
  const up=event=>{if(drag&&drag.far<=6&&event.type==="pointerup")engine?.pick(event.clientX,event.clientY);drag=null};
  const keys=event=>{
    if(!event.target.matches?.("canvas"))return;
    const turn={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[event.key];
    if(turn){event.preventDefault();engine?.turn(...turn)}
  };
  const events={click,input,pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,keydown:keys};
  for(const [name,handler] of Object.entries(events))holder.addEventListener(name,handler);
  const sizes=globalThis.ResizeObserver?new ResizeObserver(()=>engine?.resize()):null;
  sizes?.observe(box);
  load();
  return ()=>{
    dead=true;run++;engine?.dispose();engine=null;sizes?.disconnect();
    for(const [name,handler] of Object.entries(events))holder.removeEventListener(name,handler);
  };
}
