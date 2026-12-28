import {pageHead} from "../shell/page-parts.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
/** Bølger og svingninger: linear waves and a system with one degree of freedom. */
import {DEFAULTS,parseNumber,solveWave,solveSystem,solveHarmonic,timeResponse,timeWindow} from "./waves-core.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {num,scaled,length} from "./waves-format.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {mountWaveScene,mountChart,dlfSpec} from "./waves-view.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {getKaTeX} from "../vendor/katex.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

// The style sheet belongs to this page only, so it is fetched with the module.
if(typeof document!=="undefined"&&!document.querySelector("link[data-waves]"))await new Promise(done=>{
  const link=document.createElement("link");
  link.rel="stylesheet";link.href=new URL("../../assets/pages-waves.css",import.meta.url).href;link.dataset.waves="";
  link.onload=link.onerror=done;document.head.append(link);
});

const ROUTE="/tools/waves",TAU=2*Math.PI;
export const WAVE_DEFAULTS=Object.freeze({given:"T",x:"10",H:"2",d:"100",z:"0",rho:String(DEFAULTS.rho),g:"9,81"});
export const SYSTEM_DEFAULTS=Object.freeze({m:"500",mu:"kg",a:"350",k:"11,4",ku:"kN",damp:"xi",xi:"0,05",c:"",cu:"Ns",P:"2",Pu:"kN",load:"T",w:"4",u0:"0",v0:"0"});
const UNIT={kg:1,t:1e3,N:1,kN:1e3,MN:1e6,Ns:1,kNs:1e3};
export const WAVE_EXAMPLES=[
  ["Dønning i Nordsjøen",{given:"T",x:"14",H:"3",d:"100"}],
  ["Storm i Nordsjøen",{given:"T",x:"12",H:"9",d:"100",z:"-10"}],
  ["Bølge i slepetank",{given:"T",x:"1,5",H:"0,1",d:"5",rho:"1000"}],
  ["Inn mot land",{given:"T",x:"10",H:"1",d:"3"}]
];
export const SYSTEM_EXAMPLES=[
  ["Fortøyd bøye",{}],
  ["Resonans",{m:"1",mu:"t",a:"0",k:"40",P:"1",load:"beta",w:"1"}],
  ["Fri svingning",{m:"10",a:"0",k:"1",xi:"0,1",P:"0",u0:"0,05"}],
  ["Maskin på gummiføtter",{m:"200",a:"0",k:"200",xi:"0,1",P:"500",Pu:"N",load:"f",w:"25"}]
];

/** The state in the address: #/tools/waves?tab=s&m=500 … */
export function readHash(hash){
  const query=new URLSearchParams(String(hash).split("?")[1]||"");
  const tab=query.get("tab")==="svingninger"?"system":"wave",defaults=tab==="wave"?WAVE_DEFAULTS:SYSTEM_DEFAULTS;
  const state={wave:{...WAVE_DEFAULTS},system:{...SYSTEM_DEFAULTS}};
  for(const key of Object.keys(defaults))if(query.has(key))state[tab][key]=query.get(key).slice(0,24);
  const allowed={given:["T","L","f","w"],mu:["kg","t"],ku:["N","kN","MN"],damp:["xi","c"],cu:["Ns","kNs"],Pu:["N","kN"],load:["T","f","w","beta"]};
  for(const [key,values] of Object.entries(allowed)){
    const part=key in state.wave?"wave":"system";
    if(!values.includes(state[part][key]))state[part][key]=(part==="wave"?WAVE_DEFAULTS:SYSTEM_DEFAULTS)[key];
  }
  return {tab,...state};
}
export function writeHash(tab,values){
  const query=new URLSearchParams({tab:tab==="system"?"svingninger":"bolger",...values});
  return "#"+ROUTE+"?"+query.toString().replace(/%2C/g,",");
}

function need(values,key,name,{empty}={}){
  const value=parseNumber(values[key]);
  if(value===null){
    if(empty!==undefined)return empty;
    throw Object.assign(Error("Fyll inn "+name+"."),{field:key});
  }
  if(Number.isNaN(value))throw Object.assign(Error(name[0].toUpperCase()+name.slice(1)+" er ikke et tall."),{field:key});
  return value;
}
const GIVEN={T:["Periode T","s","perioden T"],L:["Bølgelengde λ","m","bølgelengden λ"],f:["Frekvens f","Hz","frekvensen f"],w:["Vinkelfrekvens ω","rad/s","vinkelfrekvensen ω"]};

export function computeWave(values){
  return solveWave({given:values.given,value:need(values,"x",GIVEN[values.given][2]),height:need(values,"H","bølgehøyden H"),
    depth:need(values,"d","vanndypet d",{empty:Infinity}),z:need(values,"z","z",{empty:0}),
    rho:need(values,"rho","tettheten ρ",{empty:DEFAULTS.rho}),g:need(values,"g","tyngdeakselerasjonen g",{empty:DEFAULTS.g})});
}
export function computeSystem(values){
  const mass=need(values,"m","massen m")*UNIT[values.mu],added=need(values,"a","tilleggsmassen a",{empty:0})*UNIT[values.mu];
  const stiffness=need(values,"k","stivheten k")*UNIT[values.ku];
  const damping=values.damp==="c"?{c:need(values,"c","dempingen c",{empty:0})*UNIT[values.cu]}:{xi:need(values,"xi","dempingsforholdet ξ",{empty:0})};
  const system=solveSystem({mass,added,stiffness,...damping});
  const load=need(values,"P","lasten P0",{empty:0})*UNIT[values.Pu];
  if(load<0)throw Object.assign(Error("Lasten P0 kan ikke være negativ."),{field:"P"});
  let harmonic=null;
  // The load frequency only matters when there is a load, but DLF is useful without one too.
  const raw=need(values,"w","lastfrekvensen",load?{}:{empty:null});
  if(raw!==null){
    if(!(raw>0))throw Object.assign(Error("Lastfrekvensen må være større enn null."),{field:"w"});
    const omega=values.load==="T"?TAU/raw:values.load==="f"?TAU*raw:values.load==="beta"?raw*system.omega0:raw;
    harmonic=solveHarmonic(system,{load,omega});
  }
  const u0=need(values,"u0","startutslaget u₀",{empty:0}),v0=need(values,"v0","startfarten u̇₀",{empty:0});
  return {system,harmonic,u0,v0};
}

/* ---------- Results as rows: [name, number, unit, note] ---------- */
const REGIME={deep:["Dypt vann","d/λ > 0,5"],intermediate:["Middels dyp","0,05 < d/λ < 0,5"],shallow:["Grunt vann","d/λ < 0,05"]};
export function waveGroups(r){
  const depthNote=Number.isFinite(r.depth)?"d/λ = "+num(r.depth/r.wavelength,3)+" · kd = "+num(r.kd,3):"uendelig dyp";
  return [
    {id:"main",title:"Bølgen",big:true,rows:[
      ["Bølgelengde λ",num(r.wavelength),"m"],["Periode T",num(r.period),"s"],["Fasefart c",num(r.phaseSpeed),"m/s"],["Gruppefart c_g",num(r.groupSpeed),"m/s"]]},
    {id:"more",rows:[
      ["Frekvens f",num(r.frequency),"Hz"],["Vinkelfrekvens ω",num(r.omega),"rad/s"],["Bølgetall k",num(r.k),"rad/m"],
      ["Steilhet H/λ",num(r.steepness,3),"","grense "+num(r.steepnessLimit,3)],["Dybde",REGIME[r.regime][0],"",depthNote]]},
    {id:"kin",title:"I vannet ved z = "+num(r.z).replace("-","−")+" m",note:"Største verdier gjennom en periode.",rows:[
      ["Horisontal fart u",num(r.u),"m/s"],["Vertikal fart w",num(r.w),"m/s"],["Horisontal akselerasjon",num(r.ax),"m/s²"],
      ["Vertikal akselerasjon",num(r.az),"m/s²"],["Dynamisk trykk p_d",...scaled(r.pressure,"Pa")]]},
    {id:"energy",title:"Energi",rows:[["Energi per m² flate E",...scaled(r.energy,"J/m²")],["Energifluks P",...scaled(r.flux,"W/m"),"per meter bølgekam"]]}
  ];
}
export function systemGroups({system:s,harmonic:h}){
  const damped=s.xi<1?[["Dempet ω_d",num(s.omegaD),"rad/s"],["Dempet periode T_d",num(s.periodD),"s"],["Logaritmisk dekrement δ",num(s.decrement),""]]
    :[["Dempet ω_d","–","",s.xi>1?"overkritisk dempet: svinger ikke":"kritisk dempet: svinger ikke"]];
  const groups=[
    {id:"main",title:"Systemet",big:true,rows:[
      ["Egenperiode T₀",num(s.period0),"s"],["Egenfrekvens ω₀",num(s.omega0),"rad/s","f₀ = "+num(s.frequency0)+" Hz"],
      ["Dempingsforhold ξ",num(s.xi,3),""],["Kritisk demping c_cr",...scaled(s.critical,"Ns/m"),"c = "+scaled(s.c,"Ns/m").join(" ")]]},
    {id:"more",rows:[...damped,["Total masse m + a",num(s.total),"kg"]]}
  ];
  if(h)groups.push({id:"load",title:"Harmonisk last",big:true,rows:[
    ["Frekvensforhold β",num(h.beta),"","ω = "+num(h.omega)+" rad/s"],
    ["DLF",num(h.dlf),"",h.peak?"størst "+num(h.peak.dlf)+" ved β = "+num(h.peak.beta,3):""],
    ["Fase θ",num(h.phase*180/Math.PI,3)+"°","","utslaget kommer etter lasten"],
    ...(h.load?[["Amplitude",...(Number.isFinite(h.amplitude)?length(h.amplitude):["∞",""]),"statisk "+length(h.static).join(" ")],
      ["Kraft til underlaget",...scaled(h.transmitted,"N"),Number.isFinite(h.transmitted)?num(h.transmitted/h.load,3)+" · P₀":""]]:[])]});
  return groups;
}
export function resultsText(title,groups,inputs,link){
  return [title,...inputs,"",...groups.flatMap(group=>[...(group.title?[group.title]:[]),
    ...group.rows.map(([name,value,unit,note])=>"  "+name+": "+value+(unit?" "+unit:"")+(note?" ("+note+")":""))]),...(link?["",link]:[])].join("\n");
}

const WAVE_FORMULAS=[
  ["Dispersjon (løses for k eller ω)",String.raw`\omega^2 = gk\tanh kd`],
  ["Bølgelengde, periode, frekvens",String.raw`\lambda=\frac{2\pi}{k},\quad T=\frac{2\pi}{\omega},\quad f=\frac1T`],
  ["Fasefart og gruppefart",String.raw`c=\frac{\omega}{k},\quad c_g=\frac c2\left(1+\frac{2kd}{\sinh 2kd}\right)`],
  ["Dypt og grunt vann",String.raw`\lambda_{\text{dypt}}=\frac{gT^2}{2\pi},\quad c_{\text{grunt}}=\sqrt{gd}`],
  ["Fart, amplituder ved z",String.raw`u=\frac H2\,\omega\frac{\cosh k(z+d)}{\sinh kd},\quad w=\frac H2\,\omega\frac{\sinh k(z+d)}{\sinh kd}`],
  ["Akselerasjon",String.raw`a_x=\omega u,\quad a_z=\omega w`],
  ["Dynamisk trykk",String.raw`p_d=\rho g\frac H2\frac{\cosh k(z+d)}{\cosh kd}`],
  ["Energi og energifluks",String.raw`E=\tfrac18\rho gH^2,\quad P=Ec_g`],
  ["Når lineær teori svikter",String.raw`\left(\tfrac H\lambda\right)_{\max}=0{,}142\tanh kd,\quad \left(\tfrac Hd\right)_{\max}=0{,}78,\quad U_r=\frac{H\lambda^2}{d^3}>26`]
];
const SYSTEM_FORMULAS=[
  ["Bevegelsesligning",String.raw`(m+a)\,\ddot u+c\,\dot u+ku=P_0\sin\omega t`],
  ["Egenfrekvens og egenperiode",String.raw`\omega_0=\sqrt{\frac{k}{m+a}},\quad T_0=\frac{2\pi}{\omega_0},\quad f_0=\frac{1}{T_0}`],
  ["Demping",String.raw`c_{cr}=2(m+a)\,\omega_0,\quad \xi=\frac{c}{c_{cr}}`],
  ["Dempet svingning",String.raw`\omega_d=\omega_0\sqrt{1-\xi^2},\quad \delta=\ln\frac{u_n}{u_{n+1}}=\frac{2\pi\xi}{\sqrt{1-\xi^2}}`],
  ["Dynamisk lastfaktor",String.raw`\beta=\frac{\omega}{\omega_0},\quad \mathrm{DLF}=\frac{1}{\sqrt{(1-\beta^2)^2+(2\xi\beta)^2}}`],
  ["Fase (utslaget ligger etter lasten)",String.raw`\tan\theta=\frac{2\xi\beta}{1-\beta^2},\quad 0\le\theta\le\pi`],
  ["Stasjonær amplitude",String.raw`U=\frac{P_0}{k}\,\mathrm{DLF}`],
  ["Kraft til underlaget (fjær og demper)",String.raw`F_T=P_0\,\mathrm{DLF}\sqrt{1+(2\xi\beta)^2}`],
  ["Utslag over tid, underkritisk demping",String.raw`u(t)=e^{-\xi\omega_0 t}(A\cos\omega_d t+B\sin\omega_d t)+U\sin(\omega t-\theta)`],
  ["Konstanter fra startverdiene",String.raw`A=u_0+U\sin\theta,\quad B=\frac{\dot u_0-U\omega\cos\theta+\xi\omega_0 A}{\omega_d}`]
];

/* ---------- The page ---------- */
const esc=value=>String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const label=name=>esc(name).replace(/_(cr|cg|g|d)\b/g,"<sub>$1</sub>");
const options=(list,current)=>list.map(([value,text])=>`<option value="${value}" ${value===current?"selected":""}>${text}</option>`).join("");
const input=(key,value,aria)=>`<input data-key="${key}" value="${esc(value)}" type="text" inputmode="${["z","u0","v0"].includes(key)?"text":"decimal"}" autocomplete="off" spellcheck="false"${aria?` aria-label="${aria}"`:""}>`;
const field=(title,control,extra="")=>`<label class="wv-field ${extra}"><span>${title}</span>${control}</label>`;
const unitField=(title,key,value,unitKey,units,unit)=>`<div class="wv-field"><span>${title}</span><div class="wv-pair">${input(key,value,title.replace(/<[^>]+>/g,""))}<select data-key="${unitKey}" aria-label="Enhet for ${title.replace(/<[^>]+>/g,"")}">${options(units,unit)}</select></div></div>`;
const formulas=id=>`<details class="wv-formulas" data-formulas="${id}"><summary>Formler bak tallene</summary><div></div></details>`;
const examples=list=>`<div class="wv-examples"><span>Eksempler</span><div>${list.map(([name],i)=>`<button type="button" class="btn" data-example="${i}">${name}</button>`).join("")}</div></div>`;
const actions=`<div class="wv-actions"><button type="button" class="btn" data-copy>Kopier resultatene</button><button type="button" class="btn" data-reset>Nullstill</button><span role="status" data-copy-status></span></div>`;

function waveForm(v){
  return `<form class="wv-form" novalidate autocomplete="off">
    <div class="wv-fields">
      ${field("Jeg kjenner",`<select data-key="given">${options(Object.entries(GIVEN).map(([key,[title]])=>[key,title]),v.given)}</select>`)}
      ${field(`<b data-given-name>${GIVEN[v.given][0]}</b> (<b data-given-unit>${GIVEN[v.given][1]}</b>)`,input("x",v.x))}
      ${field("Bølgehøyde H (m)",input("H",v.H))}
      ${field("Vanndyp d (m)",`${input("d",v.d).replace("<input",'<input placeholder="Dypt vann"')}`)}
      ${field("Punkt i vannet z (m)",input("z",v.z))}
    </div>
    <p class="wv-hint">Tomt vanndyp betyr dypt vann. z = 0 er stille vann, negativ nedover.</p>
    <details class="wv-water"><summary>Vann og tyngde</summary><div class="wv-fields">
      ${field("Tetthet ρ (kg/m³)",input("rho",v.rho))}${field("Tyngde g (m/s²)",input("g",v.g))}
    </div></details>
    ${examples(WAVE_EXAMPLES)}
  </form>`;
}
function systemForm(v){
  return `<form class="wv-form" novalidate autocomplete="off">
    <div class="wv-fields">
      ${unitField("Masse m","m",v.m,"mu",[["kg","kg"],["t","t"]],v.mu)}
      ${field("Tilleggsmasse a (<b data-mass-unit>"+v.mu+"</b>)",input("a",v.a))}
    </div>
    <p class="wv-hint">I sjøen følger noe vann med bevegelsen, så konstruksjonen svinger som om den var tyngre og får lengre egenperiode.</p>
    <div class="wv-fields">
      ${unitField("Stivhet k","k",v.k,"ku",[["N","N/m"],["kN","kN/m"],["MN","MN/m"]],v.ku)}
      ${field("Demping gitt som",`<select data-key="damp">${options([["xi","Forhold ξ"],["c","Koeffisient c"]],v.damp)}</select>`)}
      <div data-damp="xi" ${v.damp==="xi"?"":"hidden"}>${field("Dempingsforhold ξ",input("xi",v.xi))}</div>
      <div data-damp="c" ${v.damp==="c"?"":"hidden"}>${unitField("Demping c","c",v.c,"cu",[["Ns","Ns/m"],["kNs","kNs/m"]],v.cu)}</div>
    </div>
    <h2>Last og start</h2>
    <div class="wv-fields">
      ${unitField("Last P₀","P",v.P,"Pu",[["N","N"],["kN","kN"]],v.Pu)}
      <div class="wv-field"><span>Lastens frekvens</span><div class="wv-pair">${input("w",v.w,"Lastens frekvens")}<select data-key="load" aria-label="Lastfrekvensen er gitt som">${options([["T","T (s)"],["f","f (Hz)"],["w","ω (rad/s)"],["beta","β"]],v.load)}</select></div></div>
      ${field("Startutslag u₀ (m)",input("u0",v.u0))}
      ${field("Startfart u̇₀ (m/s)",input("v0",v.v0))}
    </div>
    ${examples(SYSTEM_EXAMPLES)}
  </form>`;
}

export function wavesToolHTML(state=readHash(globalThis.location?.hash||"")){
  const tab=(id,key,title)=>`<button type="button" role="tab" id="wv-tab-${key}" aria-controls="wv-panel-${key}" aria-selected="${state.tab===key}" tabindex="${state.tab===key?0:-1}" class="${state.tab===key?"active":""}" data-tab="${key}">${title}</button>`;
  return `<main class="section tool-page waves-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Bølger og svingninger",
      lead:"Lineær bølgeteori og svingning med én frihetsgrad. Tallene oppdateres mens du skriver."})}
    <div class="coolprop-tabs tabs" role="tablist" aria-label="Velg beregning">${tab("b","wave","Bølger")}${tab("s","system","Svingninger")}</div>
    <section class="wv-panel" id="wv-panel-wave" role="tabpanel" aria-labelledby="wv-tab-wave" data-panel="wave" ${state.tab==="wave"?"":"hidden"}>
      ${waveForm(state.wave)}
      <div class="wv-output">
        <p class="wv-error" role="alert" hidden></p>
        <div class="wv-result">
          <div class="wv-warnings" aria-live="polite"></div>
          <div data-group="main"></div>
          <figure class="wv-scene">
            <canvas data-scene role="img"></canvas>
            <figcaption><button type="button" class="btn" data-play>Pause</button><span data-caption></span></figcaption>
          </figure>
          <div data-group="more"></div><div data-group="kin"></div><div data-group="energy"></div>
          ${formulas("wave")}${actions}
        </div>
      </div>
    </section>
    <section class="wv-panel" id="wv-panel-system" role="tabpanel" aria-labelledby="wv-tab-system" data-panel="system" ${state.tab==="system"?"":"hidden"}>
      ${systemForm(state.system)}
      <div class="wv-output">
        <p class="wv-error" role="alert" hidden></p>
        <div class="wv-result">
          <div data-group="main"></div><div data-group="more"></div><div data-group="load"></div>
          <figure class="wv-chart" data-figure="time"><h2>Utslag over tid</h2><canvas data-time role="img"></canvas><figcaption data-time-caption></figcaption></figure>
          <figure class="wv-chart" data-figure="dlf"><h2>Dynamisk lastfaktor</h2><canvas data-dlf role="img"></canvas><figcaption data-dlf-caption></figcaption></figure>
          ${formulas("system")}${actions}
        </div>
      </div>
    </section>
  </main>`;
}

function groupHTML(group){
  if(!group)return "";
  return `<section class="wv-group${group.big?" wv-big":""}">${group.title?`<h2>${label(group.title)}</h2>`:""}${group.note?`<p class="wv-hint">${group.note}</p>`:""}<dl>${group.rows.map(([name,value,unit,note])=>
    `<div><dt>${label(name)}</dt><dd><strong class="${/^[^\d−∞–]/.test(value)?"wv-word":""}">${esc(value)}</strong>${unit?` <span>${esc(unit)}</span>`:""}${note?`<small>${esc(note)}</small>`:""}</dd></div>`).join("")}</dl></section>`;
}

let current=null;
export function mountWaves(app){
  current?.();
  const root=app.querySelector(".waves-page");
  const state=readHash(location.hash);
  // app.js draws the page from the address, so the fields already hold these values.
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let playing=!reduced.matches,timer=0,last={};
  const panel=key=>root.querySelector(`[data-panel="${key}"]`);
  const $=(key,query)=>panel(key).querySelector(query);
  const scene=mountWaveScene($("wave","[data-scene]"),{onCaption:text=>{$("wave","[data-caption]").textContent=text}});
  const timeChart=mountChart($("system","[data-time]")),dlfChart=mountChart($("system","[data-dlf]"));
  const playButton=$("wave","[data-play]");
  const play=next=>{playing=next;playButton.textContent=playing?"Pause":"Spill av";scene.setPlaying(playing)};
  play(playing);

  function fail(key,error){
    const box=$(key,".wv-error");
    box.textContent=error.message;box.hidden=false;$(key,".wv-result").hidden=true;
    if(error.field)$(key,`[data-key="${error.field}"]`)?.setAttribute("aria-invalid","true");
  }
  function ok(key,groups){
    $(key,".wv-error").hidden=true;$(key,".wv-result").hidden=false;
    for(const host of panel(key).querySelectorAll("[data-group]"))host.innerHTML=groupHTML(groups.find(group=>group.id===host.dataset.group));
  }
  function update(key){
    for(const node of panel(key).querySelectorAll("[aria-invalid]"))node.removeAttribute("aria-invalid");
    last[key]=null;
    try{
      if(key==="wave"){
        const result=computeWave(state.wave),groups=waveGroups(result);
        ok(key,groups);
        $(key,".wv-warnings").innerHTML=result.warnings.map(w=>`<p class="${w.level}">${esc(w.text)}</p>`).join("");
        $(key,"[data-scene]").setAttribute("aria-label",`Bølge med lengde ${num(result.wavelength)} m og høyde ${num(result.height)} m, med banene vannpartiklene går i`);
        scene.set(result);
        last[key]={groups,title:"Bølge (lineær teori)",inputs:[`${GIVEN[result.given][0]} = ${state.wave.x} ${GIVEN[result.given][1]}`,
          `H = ${num(result.height)} m, d = ${Number.isFinite(result.depth)?num(result.depth)+" m":"dypt vann"}, z = ${num(result.z)} m`,`ρ = ${num(result.rho)} kg/m³, g = ${num(result.g)} m/s²`,...result.warnings.map(w=>"Obs: "+w.text)]};
      }else{
        const result=computeSystem(state.system),groups=systemGroups(result);
        ok(key,groups);
        drawTime(result);drawDlf(result);
        const s=result.system;
        last[key]={groups,title:"Svingning med én frihetsgrad",inputs:[`m = ${num(s.mass)} kg, a = ${num(s.added)} kg, k = ${num(s.stiffness)} N/m, c = ${num(s.c)} Ns/m`,
          `P₀ = ${num(result.harmonic?.load||0)} N${result.harmonic?`, ω = ${num(result.harmonic.omega)} rad/s`:""}, u₀ = ${num(result.u0)} m, u̇₀ = ${num(result.v0)} m/s`]};
      }
    }catch(error){fail(key,error)}
  }
  function drawTime({system,harmonic,u0,v0}){
    const figure=$("system",'[data-figure="time"]'),load=harmonic?.load||0;
    figure.hidden=!load&&!u0&&!v0;
    if(figure.hidden)return;
    const window_=timeWindow(system,{load,omega:harmonic?.omega}),response=timeResponse(system,{load,omega:harmonic?.omega,u0,v0});
    const times=Array.from({length:window_.points+1},(_,i)=>window_.span*i/window_.points);
    const values=times.map(response.total),peak=values.reduce((top,value)=>Math.max(top,Math.abs(value)),0)||1;
    const [factor,unit]=peak<1?[1000,"mm"]:[1,"m"],top=peak*factor*1.12;
    const points=list=>list.map((value,i)=>[times[i],value*factor]);
    const steady=load&&!response.resonant;
    timeChart.set({x:[0,window_.span],y:[-top,top],xLabel:"t (s)",yLabel:"u ("+unit+")",series:[
      ...(steady?[{points:points(times.map(response.steady)),color:"--ink-3",width:1,dash:[5,4]}]:[]),
      {points:points(values),color:"--accent",width:2}]});
    const text=response.resonant?"Resonans uten demping: utslaget vokser så lenge lasten virker.":steady?"Heltrukken: hele svaret fra start. Stiplet: det stasjonære svaret.":"Fri svingning fra startverdiene.";
    $("system","[data-time-caption]").textContent=text;
    $("system","[data-time]").setAttribute("aria-label",`Utslag over ${num(window_.span,3)} sekunder, største utslag ${length(peak).join(" ")}`);
  }
  function drawDlf({system,harmonic}){
    const figure=$("system",'[data-figure="dlf"]');
    figure.hidden=!harmonic;
    if(!harmonic)return;
    dlfChart.set(dlfSpec(harmonic.beta,system.xi,harmonic.dlf));
    $("system","[data-dlf-caption]").textContent="Punktet viser β = "+num(harmonic.beta,3)+" og DLF = "+num(harmonic.dlf,3)+" for ξ = "+num(system.xi,3)+".";
    $("system","[data-dlf]").setAttribute("aria-label",`DLF mot β. Nå: β ${num(harmonic.beta,3)}, DLF ${num(harmonic.dlf,3)}`);
  }

  const address=()=>writeHash(state.tab,state[state.tab]);
  function saveAddress(){
    clearTimeout(timer);
    timer=setTimeout(()=>{if(root.isConnected&&location.hash.startsWith("#"+ROUTE))history.replaceState(history.state,"",location.pathname+location.search+address())},250);
  }
  function redraw(key){
    const holder=document.createElement("div");
    holder.innerHTML=key==="wave"?waveForm(state.wave):systemForm(state.system);
    const form=panel(key).querySelector("form"),next=holder.firstElementChild;
    // The fields are replaced in place, so the buttons the visitor is using stay put.
    for(const node of form.querySelectorAll("[data-key]"))node.value=next.querySelector(`[data-key="${node.dataset.key}"]`).value;
    dependent(key);update(key);saveAddress();
  }
  function dependent(key){
    if(key==="wave"){
      const [name,unit]=GIVEN[state.wave.given];
      $(key,"[data-given-name]").textContent=name;$(key,"[data-given-unit]").textContent=unit;
    }else{
      $(key,"[data-mass-unit]").textContent=state.system.mu;
      for(const node of panel(key).querySelectorAll("[data-damp]"))node.hidden=node.dataset.damp!==state.system.damp;
    }
  }
  function changed(event){
    const node=event.target.closest("[data-key]");
    if(!node)return;
    const key=node.closest("[data-panel]").dataset.panel,name=node.dataset.key,values=state[key];
    if(values[name]===node.value)return;
    // Switching what is known keeps the same wave: the number is converted.
    if(name==="given"){
      try{
        const wave=computeWave(values);
        values.x=num({T:wave.period,L:wave.wavelength,f:wave.frequency,w:wave.omega}[node.value],6).replace(/\s/g,"");
        $(key,'[data-key="x"]').value=values.x;
      }catch{/* The number stays as typed. */}
    }
    values[name]=node.value;
    dependent(key);update(key);saveAddress();
  }
  function select(tab,focus){
    state.tab=tab;
    for(const button of root.querySelectorAll("[data-tab]")){
      const on=button.dataset.tab===tab;
      button.classList.toggle("active",on);button.setAttribute("aria-selected",String(on));button.tabIndex=on?0:-1;
      if(on&&focus)button.focus();
    }
    for(const node of root.querySelectorAll("[data-panel]"))node.hidden=node.dataset.panel!==tab;
    update(tab);saveAddress();
  }
  async function renderFormulas(details){
    const host=details.querySelector("div");
    if(!details.open||host.childElementCount)return;
    const list=details.dataset.formulas==="wave"?WAVE_FORMULAS:SYSTEM_FORMULAS;
    host.innerHTML=list.map(([name,tex])=>`<div><p>${name}</p><div data-tex="${esc(tex)}">${esc(tex)}</div></div>`).join("");
    try{
      const katex=await getKaTeX();
      for(const node of host.querySelectorAll("[data-tex]"))katex.render(node.dataset.tex,node,{displayMode:true,throwOnError:false});
    }catch{/* The formulas stay readable as LaTeX source. */}
  }

  root.addEventListener("input",changed);
  root.addEventListener("change",changed);
  root.addEventListener("submit",event=>event.preventDefault());
  for(const details of root.querySelectorAll("[data-formulas]"))details.addEventListener("toggle",()=>renderFormulas(details));
  root.addEventListener("click",async event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.dataset.tab)return select(button.dataset.tab);
    if(button.hasAttribute("data-play"))return play(!playing);
    const key=button.closest("[data-panel]")?.dataset.panel;
    if(!key)return;
    const defaults=key==="wave"?WAVE_DEFAULTS:SYSTEM_DEFAULTS;
    if(button.dataset.example!==undefined){
      state[key]={...defaults,...(key==="wave"?WAVE_EXAMPLES:SYSTEM_EXAMPLES)[button.dataset.example][1]};
      return redraw(key);
    }
    if(button.hasAttribute("data-reset")){state[key]={...defaults};return redraw(key)}
    if(button.hasAttribute("data-copy")&&last[key]){
      const status=$(key,"[data-copy-status]");
      const link=location.origin+location.pathname+location.search+address();
      try{await navigator.clipboard.writeText(resultsText(last[key].title,last[key].groups,last[key].inputs,link));status.textContent="Kopiert, med lenke til utregningen."}
      catch{status.textContent="Nettleseren tillot ikke kopiering."}
    }
  });
  root.querySelector('[role="tablist"]').addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    select(event.key==="Home"?"wave":event.key==="End"?"system":state.tab==="wave"?"system":"wave",true);
  });
  const motion=()=>play(!reduced.matches);
  reduced.addEventListener("change",motion);
  // Both panels are filled, so switching tab shows results at once.
  update("wave");update("system");

  const dispose=()=>{
    clearTimeout(timer);reduced.removeEventListener("change",motion);window.removeEventListener("hashchange",leave);
    scene.dispose();timeChart.dispose();dlfChart.dispose();current=null;
  };
  const leave=()=>dispose();
  window.addEventListener("hashchange",leave);
  current=dispose;
  return dispose;
}
