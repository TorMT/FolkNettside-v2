// Technique: buoyancy, trim, the four kicks and changed conditions, all drawn with the same diver.
import {partHTML,animate,reducedMotion,num,esc} from "./dive-part.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
import {volumeAt} from "./dive-physics.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
import {anchors,diverSVG,pose,project,toWorld} from "./teknikk-dykker.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
import {KICKS,phaseAt,phaseMiddle,anglesAt,loop} from "./teknikk-spark.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
import {NEED_LEAD,POSES,airToHover,balance,drift,driftState,fill,netLift,swing,trimAngles} from "./teknikk-fysikk.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";

const n=v=>Math.round(v*10)/10;
const scene=(name,label,box="-290 -170 560 340")=>`<svg class="dy-teknikk-scene" viewBox="${box}" role="img" aria-label="${esc(label)}" data-t="${name}"></svg>`;
const slider=(name,label,min,max,step,value)=>`<label class="dy-control"><span>${label} <output data-out="${name}"></output></span><input type="range" data-in="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const button=(data,text,extra="")=>`<button type="button" class="dy-button" ${data} ${extra}>${text}</button>`;
const START={lead:9,depth:10,breath:0};

const CONDITIONS=[
  {id:"deep",name:"Dypdykk",label:"Dykker som holder dybden ved en line",points:[
    "Gassen går fortere. Ha nok til at to kommer opp, og avtal trykket før dykket.",
    "Dybderus: på 30 m merker de fleste noe til det. Du husker og tenker dårligere.",
    "Det er mindre å gå på for tid og dybde. Lag en plan, også for om dykket blir lengre.",
    "Øv på å holde dybden i fritt vann før du trenger det."]},
  {id:"current",name:"Strøm",label:"Dykker som flutrer i strøm med markeringsbøye",points:[
    "Planlegg så du slipper å svømme mot strømmen.",
    "Ha beredskap på overflaten og markeringsbøye med deg.",
    "Strømmen kan snu, være ulik på ulike dybder og gå opp eller ned.",
    "Spør dykkere som kjenner stedet."]},
  {id:"night",name:"Natt",label:"Dykker med lykt i mørkt vann",points:[
    "Bruk mest lyssignaler, og beveg lyset rolig.",
    "Ikke lys makkeren i ansiktet.",
    "Ha med reservelykt.",
    "Dykkeflagget må være belyst."]},
  {id:"wreck",name:"Vrak",label:"Dykker som holder avstand over et vrak",points:[
    "Gå gjerne ned og opp langs en line.",
    "Les om vraket og lag en plan for hvor dere skal.",
    "Deler kan være løse. Vær varsom, og ikke gå inn i vraket uten opplæring.",
    "Se opp for garn og snøre. Spark rolig så sikten holder seg."]}
];

export function pageHTML(){
  return partHTML({id:"teknikk",title:"Teknikk",lead:"Avveining, balanse, trim og beinspark. Flytt på skyverne og se hva dykkeren gjør.",body:`
    <section aria-labelledby="dy-t-buoy"><h2 id="dy-t-buoy">Oppdrift</h2>
      <p>Du står stille når oppdriften er like stor som vekten. I dette eksempelet er ${NEED_LEAD} kg bly riktig. Har du mer, må luft i vesten bære resten.</p>
      <div class="dy-teknikk-lab"><div class="dy-teknikk-stick">${scene("buoy","Dykker med luft i vesten og dybdeskala")}<p class="dy-teknikk-state" data-t="state" role="status"></p></div>
        <div>${slider("lead","Bly",4,13,.5,START.lead)}${slider("depth","Dybde",0,30,.5,START.depth)}${slider("breath","Pust",-1.5,1.5,.1,START.breath)}
          <div class="dy-teknikk-row">${button('data-act="fill"',"Fyll litt")}${button('data-act="vent"',"Slipp ut litt")}${button('data-act="hover"',"Finn balansen")}</div>
          <div class="dy-teknikk-row">${button('data-act="free"',"La dykkeren flyte fritt",'aria-pressed="false"')}</div>
          <p data-t="vest"></p></div></div>
      <h3>Hvorfor for mye bly gjør deg urolig</h3>
      <div class="dy-teknikk-swing" data-t="swing"></div>
      <p class="dy-teknikk-small">Modellen regner 1 liter fortrengt vann som 1 kg oppdrift. Den ser bort fra at drakten trykkes sammen og at flasken blir lettere når du bruker gass. Velg bly så du kan holde deg nede med lite gass igjen.</p>
    </section>
    <section aria-labelledby="dy-t-trim"><h2 id="dy-t-trim">Balanse og trim</h2>
      <p>Tyngdepunktet er der vekten samler seg. Oppdriftspunktet er der løftet samler seg. Kroppen dreier til oppdriftspunktet står rett over tyngdepunktet.</p>
      <div class="dy-teknikk-lab"><div class="dy-teknikk-stick">${scene("trim","Dykker som vipper til tyngdepunkt og oppdriftspunkt står over hverandre","-290 -270 580 540")}
          <p class="dy-teknikk-key"><span class="is-b">Oppdriftspunkt</span><span class="is-g">Tyngdepunkt</span></p></div>
        <div><div class="dy-teknikk-row">${button('data-pose="standing"',"Stående",'aria-pressed="false"')}${button('data-pose="level"',"Vannrett",'aria-pressed="false"')}${button('data-pose="own"',"Prøv selv",'aria-pressed="true"')}</div>
          ${slider("arms","Armer",0,100,5,10)}${slider("knees","Knær",0,110,5,65)}${slider("head","Hode",0,60,5,30)}
          <p data-t="trimtext" aria-live="polite"></p>
          <p class="dy-teknikk-small">Forenklet: avstanden mellom punktene er tegnet større enn den er. Hvor vekter og flaske sitter, og hvilken drakt du har, betyr også mye. Prøv deg fram i vannet med rolige bevegelser.</p></div></div>
    </section>
    <section aria-labelledby="dy-t-kick"><h2 id="dy-t-kick">Beinspark</h2>
      <p>God avveining og trim gjør sparkene mye lettere.</p>
      <div class="dy-teknikk-row">${KICKS.map(k=>button(`data-kick="${k.id}"`,k.name,'aria-pressed="false"')).join("")}</div>
      <div class="dy-teknikk-lab"><div class="dy-teknikk-stick">${scene("kick","Dykker som sparker")}</div>
        <div><h3 data-t="kickname"></h3><p data-t="kicklead"></p>
          <div class="dy-teknikk-row" role="group" aria-label="Synsvinkel">${button('data-view="side"',"Fra siden")}${button('data-view="top"',"Ovenfra")}</div>
          <div class="dy-teknikk-row" role="group" aria-label="Faser" data-t="phases"></div>
          <p class="dy-teknikk-phase" data-t="phasetext"></p>
          <div class="dy-teknikk-row">${button('data-act="pause"',"Pause")}</div>
          ${slider("speed","Fart på visningen",.2,1.4,.1,.8)}
          <p><strong>Virvler det opp bunnen?</strong> <span data-t="silt"></span></p></div></div>
    </section>
    <section aria-labelledby="dy-t-cond"><h2 id="dy-t-cond">Når forholdene endrer seg</h2>
      <div class="dy-teknikk-row">${button('data-act="still"',"Stans bevegelsen",'aria-pressed="false"')}</div>
      <div class="dy-teknikk-cards">${CONDITIONS.map(c=>`<article>${scene(c.id,c.label)}<h3>${c.name}</h3><ul>${c.points.map(p=>`<li>${p}</li>`).join("")}</ul></article>`).join("")}</div>
    </section>`});
}

// ---- Drawings ----
// Streaks in the water; where they are tells which way the diver is going.
const water=(offset,dir="x")=>`<path class="dy-teknikk-water" d="${Array.from({length:14},(_,i)=>{
  if(dir==="x")return `M${n(((i*97+offset)%620+620)%620-320)} ${(i*67%320)-160}h26`;
  return `M${(i*131%500)-270} ${n(((i*53+offset)%360+360)%360-180)}v18`;
}).join("")}"/>`;

function buoySVG(state,clock,calm){
  const net=netLift(state),move=driftState(net),lift=Math.max(-3,Math.min(3,net));
  const bob=-lift*14+(calm?0:Math.sin(clock*1.3)*2),x=250,here=n(state.depth*10-150);
  const arrow=move==="still"?"":`<path class="dy-teknikk-arrow" d="${move==="up"?"M-215 30V-40M-233 -20L-215 -42L-197 -20":"M-215 -30V40M-233 20L-215 42L-197 20"}"/>`;
  const depths=[0,10,20,30];
  return water(move==="still"?0:clock*lift*40,"y")+`<path class="dy-teknikk-scale" d="M${x} -150V150${depths.map(d=>`M${x-7} ${d*10-150}h14`).join("")}"/>
    ${depths.map(d=>`<text class="dy-teknikk-num" x="${x-16}" y="${d*10-142}">${d} m</text>`).join("")}<circle class="dy-teknikk-here" cx="${x}" cy="${here}" r="9"/>${arrow}
    <g transform="translate(-34 ${n(bob)}) scale(.78)">${diverSVG(trimAngles({arms:5,knees:80,head:40}),{air:volumeAt(state.air,state.depth)})}</g>`;
}
function trimSVG(state,angle){
  const {g,b}=balance(state),turn=angle*Math.PI/180,c=Math.cos(turn),s=Math.sin(turn);
  const bx=n((b[0]-g[0])*c-(b[1]-g[1])*s),by=n((b[0]-g[0])*s+(b[1]-g[1])*c);
  return `<path class="dy-teknikk-level" d="M-290 0H290"/><g transform="rotate(${n(angle)}) translate(${n(-g[0])} ${n(-g[1])})">${diverSVG(trimAngles(state),{air:4})}</g>
    <path class="dy-teknikk-plumb" d="M0 0L${bx} ${by}"/><g class="dy-teknikk-g"><circle r="11"/><path d="M-11 0H11M0 -11V11"/></g>
    <g class="dy-teknikk-b" transform="translate(${bx} ${by})"><circle r="11"/><path d="M0 6V-6M-5 -1L0 -6L5 -1"/></g>`;
}
function pushMarks(kick,u,view){
  const power=loop(kick.thrust,u);
  if(power<.06)return "";
  const legs=pose(anglesAt(kick,u)).legs,flow=(u*kick.seconds*1.6)%1;
  // In the flutter kick only the leg on its way down is pushing.
  const working=kick.id==="flutter"?[legs[phaseAt(kick,u)]]:legs;
  return working.map((leg,i)=>{
    const tip=project(view,[0,1,2].map(j=>leg.ankle[j]+leg.foot[j]*70));
    const dx=kick.push[0],dy=view==="side"?kick.push[1]:kick.id==="flutter"?0:i?-.3:.3;
    const turn=n(Math.atan2(dy,dx)*180/Math.PI);
    return [0,1,2].map(step=>{
      const far=26+(step+flow)*24;
      return `<path class="dy-teknikk-push" opacity="${n(Math.max(0,Math.min(1,power)*(1-(step+flow)/3.4)))}" transform="translate(${n(tip[0]+dx*far)} ${n(tip[1]+dy*far)}) rotate(${turn}) scale(${n(.8+step*.25)})" d="M-5 -15Q10 0 -5 15"/>`;
    }).join("");
  }).join("");
}
function bottomSVG(kick,u){
  const floor=`<path class="dy-teknikk-floor" d="M-290 148C-220 140 -160 154 -90 147S60 142 130 150S220 143 270 148V170H-290Z"/>`;
  if(kick.id!=="flutter")return floor;
  return floor+[0,.5].map(shift=>{
    const age=((u+shift-.1)%1+1)%1,size=10+age*34;
    return `<g class="dy-teknikk-silt" opacity="${n(Math.max(0,.75-age))}"><circle cx="${n(-200-age*55)}" cy="${n(146-age*16)}" r="${n(size*.7)}"/><circle cx="${n(-170-age*50)}" cy="${n(148-age*8)}" r="${n(size*.5)}"/><circle cx="${n(-230-age*50)}" cy="${n(150-age*6)}" r="${n(size*.55)}"/></g>`;
  }).join("");
}
const kickSVG=(kick,u,view,travel)=>water(-travel)+(view==="side"?bottomSVG(kick,u):"")+
  `<g transform="translate(14 0) scale(.93)">${pushMarks(kick,u,view)}${diverSVG(anglesAt(kick,u),{view,air:3})}</g>`;

function conditionSVG(id,time){
  const sway=Math.sin(time*.9),relaxed=trimAngles({arms:5,knees:85,head:40});
  // The diver, and where the near hand ends up in the drawing.
  const diver=(angles,place)=>({svg:diverSVG(angles,{air:3,...place}),hand:toWorld(anchors(angles).hands[0],place).map(n)});
  if(id==="deep"){
    const d=diver(relaxed,{x:-20,y:n(18+sway*6),scale:.82});
    return `<path class="dy-teknikk-rope" d="M${d.hand[0]} -170V170"/><path class="dy-teknikk-scale" d="${[-100,0,100].map(y=>`M${n(d.hand[0]-14)} ${y}h28`).join("")}"/>${d.svg}`+
      [0,1,2].map(i=>{const age=(time*.25+i/3)%1;return `<circle class="dy-teknikk-bubble" cx="${n(96+Math.sin(age*9+i)*7)}" cy="${n(10-age*170)}" r="${n(4+age*6)}"/>`}).join("");
  }
  if(id==="current"){
    const d=diver(anglesAt(KICKS[2],time/1.8),{y:n(34+sway*4),scale:.82}),[x,y]=d.hand;
    return water(-time*110)+`<path class="dy-teknikk-rope" d="M${x} ${y}C${n(x-10)} ${n(y-50)} 100 -60 108 -106"/><path class="dy-teknikk-buoy" d="M90 -106C84 -132 92 -160 108 -160S130 -132 124 -106Q108 -98 90 -106Z"/>${d.svg}`;
  }
  if(id==="night"){
    const d=diver(relaxed,{x:-40,y:n(sway*4),scale:.82}),[x,y]=d.hand;
    return `<rect class="dy-teknikk-dark" x="-290" y="-170" width="580" height="340"/><g transform="translate(${x} ${y}) rotate(${n(sway*6)})"><path class="dy-teknikk-beam" d="M26 -7L170 -80Q196 0 170 84L26 7Z"/></g>${d.svg}
      <g transform="translate(${x} ${y}) rotate(${n(sway*6)})"><path class="dy-teknikk-lamp" d="M-8 -5H12L24 -10Q29 0 24 10L12 5H-8Q-11 0 -8 -5Z"/></g>`;
  }
  const d=diver(relaxed,{y:n(-44+sway*5),scale:.7});
  return `<path class="dy-teknikk-wreck" d="M-236 160C-226 128 -214 104 -196 84C-150 96 -100 88 -62 94L-48 112L-30 98L-14 118L8 104C50 112 110 98 186 62C182 104 166 140 140 168Z"/>
    <path class="dy-teknikk-rail" d="M-140 90L-156 36M-153 46L-118 60M42 104L66 38M64 46L30 54"/>
    <path class="dy-teknikk-hole" d="M-150 118a11 11 0 1 0 .1 0M-100 122a11 11 0 1 0 .1 0M60 128a11 11 0 1 0 .1 0M110 116a11 11 0 1 0 .1 0"/>
    <path class="dy-teknikk-net" d="M42 100C90 118 120 130 130 160M64 52C90 90 130 100 176 74M70 110L96 80M96 130L126 90M118 150L156 82"/>
    <path class="dy-teknikk-floor" d="M-290 152C-180 142 -60 164 60 150S220 144 280 152V170H-290Z"/>${d.svg}`;
}

export function mount(root){
  const page=root.querySelector(".dy-page-teknikk"),calm=reducedMotion();
  const find=name=>page.querySelector(`[data-t="${name}"]`),input=name=>page.querySelector(`[data-in="${name}"]`);
  const out=(name,text)=>{page.querySelector(`[data-out="${name}"]`).textContent=text;input(name).setAttribute("aria-valuetext",text)};
  const press=(selector,wanted,key)=>{for(const b of page.querySelectorAll(selector))b.setAttribute("aria-pressed",String(b.dataset[key]===wanted))};
  const loops=[];

  // Buoyancy
  const buoy={...START,air:airToHover(START)};
  let free=false,clock=0;
  const buoyText=()=>{
    const net=netLift(buoy),move=driftState(net),depth=Math.max(3,buoy.depth);
    out("lead",`${num(buoy.lead,1)} kg`);out("depth",`${num(buoy.depth,1)} m`);
    out("breath",Math.abs(buoy.breath)<.05?"vanlig":`${num(Math.abs(buoy.breath),1)} liter ${buoy.breath>0?"inn":"ut"}`);
    const text={up:`Stiger. ${num(net,1)} kg for lett.`,down:`Synker. ${num(-net,1)} kg for tung.`,still:"Står stille."}[move];
    // The live region is only rewritten when the words change.
    if(find("state").textContent!==text)find("state").textContent=text;
    find("vest").innerHTML=`Luft i vesten: <strong>${num(volumeAt(buoy.air,buoy.depth),1)} liter</strong> på ${num(buoy.depth,0)} m.${buoy.depth>=3?` Tre meter høyere fyller den samme luften ${num(volumeAt(buoy.air,buoy.depth-3),1)} liter.`:""}`;
    const row=(name,lead)=>{const s=swing({lead,depth});return `<div><span>${name}</span><i style="--w:${n(Math.min(100,s.change/3*100))}%"></i><strong>+${num(s.change,1)} kg</strong></div>`};
    const excess=Math.max(0,buoy.lead-NEED_LEAD),s=swing({lead:buoy.lead,depth});
    find("swing").innerHTML=`<p>${excess?`Med ${num(excess,1)} kg for mye bly trenger du ${num(s.here,1)} liter i vesten på ${num(depth,0)} m. Stiger du 3 m, vokser det til ${num(s.above,1)} liter, og det drar deg videre oppover.`:"Uten ekstra bly er det ingen luft i vesten som kan vokse når du stiger."} Jo mer luft i vesten, jo mer må du fylle og slippe.</p>
      <p>Ekstra oppdrift etter 3 m stigning fra ${num(depth,0)} m:</p>${row("2 kg for mye",NEED_LEAD+2)}${row("6 kg for mye",NEED_LEAD+6)}${row("Ditt valg",buoy.lead)}`;
  };
  const drawBuoy=()=>{find("buoy").innerHTML=buoySVG(buoy,clock,calm)};
  const showBuoy=()=>{buoyText();drawBuoy()};
  loops.push(animate(find("buoy"),(time,delta)=>{
    clock=time;
    if(free&&delta){
      const next=drift(buoy,delta);
      if(next.depth!==buoy.depth){Object.assign(buoy,next);input("depth").value=buoy.depth;buoyText()}
    }
    drawBuoy();
  }));
  buoyText();

  // Trim
  const trim={arms:10,knees:65,head:30};
  let angle=balance(trim).angle,mode="own";
  const drawTrim=()=>{find("trim").innerHTML=trimSVG(trim,angle)};
  const showTrim=()=>{
    out("arms",trim.arms<25?"frem":trim.arms>75?"langs siden":"halvveis");out("knees",`bøyd ${trim.knees}°`);out("head",`løftet ${trim.head}°`);
    const target=balance(trim).angle,tilt=Math.round(Math.abs(target));
    const where=tilt<8?"Dykkeren blir liggende vannrett.":target<0?`Beina synker. Dykkeren stopper ${tilt}° fra vannrett med hodet øverst.`:`Hodet synker. Dykkeren stopper ${tilt}° fra vannrett med beina øverst.`;
    const why=mode==="level"?"Armene frem og knærne bøyd flytter vekt mot hodet, så punktene havner over hverandre mens kroppen ligger flatt."
      :mode==="standing"?"Armene langs siden og strake bein flytter vekt mot føttene. Luften i vesten renner opp mot skuldrene og vipper enda mer."
      :"Armer frem og bøyde knær flytter vekt mot hodet, og beina løftes. Hodet veier lite her, men betyr mye for strømlinjen.";
    find("trimtext").textContent=`${where} ${why}`;
    press("[data-pose]",mode,"pose");
    if(calm)angle=target;
    drawTrim();
  };
  loops.push(animate(find("trim"),(time,delta)=>{
    const target=balance(trim).angle;
    if(!delta||Math.abs(target-angle)<.01)return;
    angle+=(target-angle)*Math.min(1,delta*1.6);drawTrim();
  }));
  showTrim();

  // Kicks
  let kick=KICKS[0],view=kick.view,u=phaseMiddle(kick,1),travel=0,paused=false,shown=-1;
  const drawKick=()=>{
    find("kick").innerHTML=kickSVG(kick,u,view,travel);
    const phase=phaseAt(kick,u);
    if(phase!==shown){shown=phase;find("phasetext").textContent=kick.phases[phase].text;press("[data-phase]",String(phase),"phase")}
  };
  const kickLoop=animate(find("kick"),(time,delta)=>{
    const step=delta*Number(input("speed").value);
    u=(u+step/kick.seconds)%1;
    // The water passes faster after a push and slows during the glide.
    travel+=step*kick.direction*(20+110*loop(kick.glide,u));
    drawKick();
  });
  loops.push(kickLoop);
  const setPaused=value=>{paused=value;kickLoop.setPaused(value);page.querySelector('[data-act="pause"]').textContent=value?"Spill av":"Pause"};
  const chooseKick=id=>{
    kick=KICKS.find(k=>k.id===id);view=kick.view;u=calm||paused?phaseMiddle(kick,1):0;shown=-1;
    find("kickname").textContent=kick.name;find("kicklead").textContent=kick.lead;find("silt").textContent=kick.silt;
    find("phases").innerHTML=kick.phases.map((p,i)=>button(`data-phase="${i}"`,p.name,'aria-pressed="false"')).join("");
    press("[data-kick]",id,"kick");press("[data-view]",view,"view");drawKick();
  };
  const showSpeed=()=>out("speed",`${num(Number(input("speed").value),1)}×`);
  chooseKick(kick.id);showSpeed();

  // Conditions
  const stills=CONDITIONS.map(c=>{
    const element=find(c.id),run=animate(element,time=>{element.innerHTML=conditionSVG(c.id,time)},{still:.45});
    loops.push(run);return run;
  });
  if(calm)for(const b of page.querySelectorAll('[data-act="pause"],[data-act="still"],[data-act="free"],[data-in="speed"]'))(b.closest("label")||b.parentElement).hidden=true;

  const click=event=>{
    const target=event.target.closest?.("button");
    if(!target)return;
    const {act,pose:wanted,kick:id,view:side,phase}=target.dataset;
    if(id)chooseKick(id);
    else if(side){view=side;press("[data-view]",view,"view");drawKick()}
    else if(phase!==undefined){u=phaseMiddle(kick,Number(phase));if(!calm)setPaused(true);drawKick()}
    else if(wanted){
      mode=wanted;
      if(POSES[wanted]){Object.assign(trim,POSES[wanted]);for(const key in trim)input(key).value=trim[key]}
      else input("arms").focus();
      showTrim();
    }
    else if(act==="fill"||act==="vent"){buoy.air=fill(buoy.air,act==="fill"?.5:-.5,buoy.depth);showBuoy()}
    else if(act==="hover"){buoy.air=airToHover(buoy);buoy.breath=0;input("breath").value=0;showBuoy()}
    else if(act==="free"){free=!free;target.setAttribute("aria-pressed",String(free));target.textContent=free?"Hold dybden":"La dykkeren flyte fritt"}
    else if(act==="pause")setPaused(!paused);
    else if(act==="still"){
      const on=target.getAttribute("aria-pressed")!=="true";
      target.setAttribute("aria-pressed",String(on));target.textContent=on?"Start bevegelsen":"Stans bevegelsen";
      for(const run of stills)run.setPaused(on);
    }
  };
  const change=event=>{
    const name=event.target.dataset?.in;
    if(!name)return;
    const value=Number(event.target.value);
    if(name==="speed")showSpeed();
    else if(name in trim){trim[name]=value;mode="own";showTrim()}
    else{
      buoy[name]=value;
      if(name==="depth")buoy.air=fill(buoy.air,0,value);
      showBuoy();
    }
  };
  page.addEventListener("click",click);page.addEventListener("input",change);
  return ()=>{page.removeEventListener("click",click);page.removeEventListener("input",change);for(const run of loops)run.stop()};
}
