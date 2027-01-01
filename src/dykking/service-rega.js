// What the FSR, Legend and MK17 guides share: the tabs they make, and the scenes' bench. Each model has its
// own text (service-<x>-tekst.js) and scenes (service-<x>-scener.js).
import {SOURCES} from "./service-tekst.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {scene,tool,names,KIT,MANOMETER,up} from "./service-scener.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {esc} from "./dive-part.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

export const step=(navn,gjor,se,feil,kilde,merk)=>({navn,gjor,se,feil,kilde,merk});

/* ---------- the tabs ---------- */
/** `own` has: id, name, text, scenes(), tabs {start,demonter1,vask,sammen}, faults, stop, unknown, replaced, sources.
 *  `base` are the guides of the service page; only the record sheet is taken from them. */
export function guidesOf(base,own){
  Object.assign(SOURCES,own.sources);
  const glb=`dykking-service-${own.id}`,scenes=own.scenes(),sheet=base.find(guide=>guide.id==="skjema");
  const made=(id,section)=>{
    const text=own.text[id];
    return {id,name:text.navn,short:`${id} ${text.navn}`,section,text,...scenes[id]};
  };
  const parts={id:"Deler",name:"Byttes og beholdes",short:"Deler",...scenes.Deler,text:{navn:"Byttes og beholdes",
    gjor:"Delene ligger i den rekkefølgen de kommer ut. De røde byttes. Resten vaskes, kontrolleres og brukes igjen.",
    se:"En ny del ligger klar for hver som kastes.",feil:"Blande brukte og nye O-ringer.",kilde:own.replaced.kilde}};
  const common={model:glb,poster:glb,faultRows:own.faults,stopRows:own.stop,unknown:own.unknown,codes:Object.keys(own.sources),dealers:[]};
  const names_={start:"Før du begynner",demonter1:"Demontere",vask:"Vask og O2-rens",sammen:"Sette sammen og prøve"};
  const tabs=Object.entries(own.tabs).map(([id,{title,intro,ids,sections={},after}])=>({...common,id,name:names_[id],title,intro,after,
    steps:[...id==="demonter1"?[parts]:[],...ids.map(key=>made(key,sections[key]))],
    ...id==="demonter1"?{parts:own.id}:{},...id==="sammen"?{faults:true}:{}}));
  return [...tabs,{...sheet,...common,steps:[]}];
}
export function partsHTMLOf(own){
  const {byttes,beholdes,tekst}=own.replaced;
  return `<section class="dy-oppsett-end dy-service-parts"><h3>Deler i ${esc(own.name)}: byttes og beholdes</h3><p>${esc(tekst)}</p>
    <div>${[["byttes","Byttes",byttes],["beholdes","Beholdes når kontrollen er god",beholdes]].map(([cat,title,list])=>`<div class="is-${cat}"><h4>${title}</h4><ul>${list.map(name=>`<li>${esc(name)}</li>`).join("")}</ul></div>`).join("")}</div>
    <p>Er hus, plugg eller annet metall skadet, kommer det i tillegg til servicesettet. Bruk manualen for din modell og årgang.</p></section>`;
}

/* ---------- the bench ---------- */
const VISE=["Skrustikke","Skrustikke skrue"];
export const HANDLE=tool("Arbeidshåndtak",[.021,-.011,-.031],[0,-.35,-.94]);
export const gauge=tool(MANOMETER,[.021,.0245,0],up);
export const greased=(text,part)=>({part,text,kind:"fett"});
export const dry=(text,part)=>({part,text,kind:"torr"});
const BELOW={"Løsner mot klokka":"Mot klokka, sett nedenfra","Strammes med klokka":"Med klokka, sett nedenfra"};
export const fromBelow=made=>{made.tag[0]={...made.tag[0],text:BELOW[made.tag[0].text]};return made};

/** Lays parts on the mat: rows of [name, half width, half height], left to right, the middle of the mat first. */
export function layMat(rows){
  const out={};
  rows.forEach((row,r)=>{
    const gap=.008,wide=row.reduce((sum,[,w])=>sum+2*w+gap,-gap);
    let x=.01-wide/2;
    for(const [name,w,h] of row){out[name]=[Math.round((x+w)*1000)/1000,-.122+h,(rows.length>2?.03:.062)+r*.062];x+=2*w+gap}
  });
  return out;
}

/** `groups` are what comes out, in order: {key:[items of service-scener]}. */
/* `open` cuts the body in every step; else it stays whole while the plugs sit on it. */
export function bench({id,parts,cuts,mat,groups,open=false}){
  const glb=`dykking-service-${id}`,model=glb+KIT,order=Object.keys(groups);
  const BENCH={"Matte":[.005,-.127,.02]},box=[[-.15,-.118,0],[.16,.042,.14]];
  const spec={model,parts:[...parts,...VISE],cuts,bench:BENCH,box};
  const laid=keys=>Object.fromEntries(keys.flatMap(key=>groups[key].flatMap(item=>[item.parts||[]].flat())).map(name=>[name,mat[name]]));
  /* The plugs stand out of the body, so it is only cut open together with them when they are off. */
  const made=(options,lying)=>({cut:open||lying.includes("plugs")?true:cuts.filter(name=>name!=="Hus"&&!laid(lying)[name]),...options});
  const gone=key=>order.slice(0,order.indexOf(key));
  const first=({gone:off=[],doing=[],tools=[],cut,...options}={})=>scene(spec,{place:laid([...off,...doing]),items:doing.flatMap(key=>groups[key]),tools:[...tools,HANDLE],...made(cut===undefined?{}:{cut},off),...options});
  const back=(left,doing,{tools=[],...options}={})=>scene(spec,{place:laid([...left,...doing]),items:doing.flatMap(key=>[...groups[key]].reverse()),way:-1,tools:[...tools,HANDLE],...made({},left),...options});
  const gaugeOn=(tag,cam={},extra={})=>first({cut:false,tools:[gauge],cam:{el:10,box:[[-.11,-.07,-.02],[.11,.14,.05]],...cam},tag,...extra});
  /* The whole stage under water in the clear bowl. */
  const inWater=tag=>scene({...spec,parts,model:`${glb}+dykking-service-vask${KIT}`,bench:{}},{cut:false,keep:["Balje","Balje vann"],cam:{el:12,box:[[-.11,-.124,-.02],[.11,.095,.05]],pad:1.02},
    tag,extra:{fx:{type:"bobler",pos:[.044,.014,0],length:.05,spread:.006,size:.3,n:30}}});
  /* Washing things from the DST guide, with parts of this stage in them. */
  const wash=(where,{keep=[],tag=[],fx,ghost,green=[],box:view=[[-.12,-.13,-.01],[.19,-.02,.13]],el=30}={})=>({
    model:`${glb}+dykking-service-vask${KIT}`,have:names([...Object.keys(where),...keep,"Matte"]),place:{"Matte":[.01,-.125,.075],...where},tag,fx,ghost,green,studio:true,
    cam:{az:0,el,pad:1.02,min:.2,box:view}});
  /* Every tool, side by side, numbered. */
  const tools=layout=>({model,have:[],studio:true,layout,cam:{az:0,el:6,pad:1.05}});
  /* Every part on the mat, the ones that are replaced lit red. */
  const mats=(red,tag,extra={})=>scene({...spec,parts},{place:mat,cut:false,red,without:["Høytrykksluft","Mellomtrykksluft"],cam:{el:58,box:[[-.15,-.127,-.07],[.17,-.07,.16]],pad:1.02},tag,...extra});
  return {glb,model,spec,order,laid,gone,first,back,gaugeOn,inWater,wash,tools,mats};
}
/* Washing: the tub and the rinsing bowl, and where parts stand in them. */
export const ULTRA=["UL kar","UL front","UL kant","UL kurv","UL vann","UL overflate","UL panel","UL skjerm","UL tall"];
export const BUBBLES={type:"bobler",within:[[-.056,-.109,.022],[.056,-.092,.094]],top:-.067,size:.22,n:170,speed:.5};
export const TUB={box:[[-.08,-.121,0],[.08,-.05,.135]]};
