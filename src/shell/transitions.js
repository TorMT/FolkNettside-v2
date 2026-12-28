// One movement for every page change, with the View Transitions API. A browser without it only brings the
// new page in (data-enter); with reduced motion nothing moves. The look is in assets/motion.css.
import {PRIMARY_NAV,SECONDARY_NAV} from "./navigation.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {isStartRoute} from "./start-route.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

const ORDER=[...PRIMARY_NAV,...SECONDARY_NAV].map(item=>item.id);
/** Addresses that belong under a menu entry with another name. */
const UNDER={engineering:"tools",cv:"about",contact:"about",study:"courses",admin:"courses","mobile-preview":"settings"};
const segments=path=>isStartRoute(path)?[]:String(path).split("/").filter(Boolean);
const section=parts=>UNDER[parts[0]]||parts[0]||"";
const depth=parts=>parts.length+(parts[0]==="engineering"?1:0);
const workspace=path=>/^\/engineering\/(?:model|hydro|structure|resistance|propulsion)$/i.test(path);

/** What a page change means: "in" (deeper), "back" (out), "left" or "right" (to another part of the
 * menu or a neighbouring number), "fade" (between equals) or "none". */
export function pageDirection(from,to){
  if(from===null||from===undefined)return "none";
  const a=segments(from),b=segments(to);
  if(a.join("/")===b.join("/")||(workspace(from)&&workspace(to)))return "none";
  if(!a.length)return "in";
  if(!b.length)return "back";
  if(section(a)!==section(b))return ORDER.indexOf(section(b))>ORDER.indexOf(section(a))?"right":"left";
  if(depth(a)!==depth(b))return depth(b)>depth(a)?"in":"back";
  const x=Number(a.at(-1)),y=Number(b.at(-1));
  return Number.isFinite(x)&&Number.isFinite(y)?(y>x?"right":"left"):"fade";
}

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Inside a frame pages change at once: while a page moves, the browser counts the scroll bar in its width,
// and whoever embeds or measures it would see it too wide. data-transitions on the frame turns the movement on.
const embedded=win=>Boolean(win.top)&&win.top!==win&&!win.frameElement?.hasAttribute("data-transitions");
function canMove(win,doc){
  return !embedded(win)&&!doc.hidden&&doc.documentElement.dataset.motion!=="reduced"&&!win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
export function canAnimate(win=globalThis,doc=win.document){
  return typeof doc?.startViewTransition==="function"&&canMove(win,doc);
}

// Pictures and headings that are the same thing on both pages grow from one place into the other.
const named=[];
function name(element,value){
  if(!element)return;
  element.style.viewTransitionName=value;named.push(element);
  // A heading is as wide as its words while it moves, so that it does not stretch.
  if(value==="title"||value==="heading")element.classList.add("vt-title");
}
function clearNames(){
  for(const element of named.splice(0)){element.style.viewTransitionName="";element.classList.remove("vt-title")}
  for(const element of globalThis.document?.querySelectorAll(".vt-poster,.vt-leaving")||[])element.classList.remove("vt-poster","vt-leaving");
}
function inView(element){
  const box=element?.getBoundingClientRect();
  return !!box&&box.width>0&&box.height>0&&box.bottom>0&&box.top<innerHeight&&box.right>0&&box.left<innerWidth;
}
const words=element=>String(element?.textContent||"").trim().toLowerCase();
// A card says "DPV (Underwater Scooter)" where the page says "DPV": still the same thing.
export const sameWords=(a,b)=>{const x=words({textContent:a}),y=words({textContent:b});return !!x&&!!y&&(x.startsWith(y)||y.startsWith(x))};
/** The links on the page that lead to `path`, with their picture and title. */
function linkParts(doc,path){
  const links=[...doc.querySelectorAll("#app main a[href]")].filter(link=>link.getAttribute("href")==="#"+path);
  const picture=links.flatMap(link=>[...link.querySelectorAll("img")]).find(inView)||null;
  // A heading inside a link before a link that is only words.
  const title=links.map(link=>link.querySelector("h2,h3,strong")).find(inView)||links.find(link=>!link.children.length&&inView(link))||null;
  // On the front page the model itself stands for its project.
  const model=!picture&&path.startsWith("/projects/")&&links.some(link=>link.closest("[data-home]"));
  return {picture:model?doc.querySelector("[data-home-poster]:not([hidden])"):picture,title};
}
/** The large picture and the heading of the page that is shown. */
function pageParts(doc){
  const picture=[...doc.querySelectorAll("#app main :is(.ps-poster,.project-gallery-item img)")].find(inView)||null;
  const title=doc.querySelector("#app main h1");
  return {picture,title:inView(title)?title:null};
}
/** The model behind the front page or behind an overview page. */
function modelPart(doc){
  const home=doc.querySelector("#app .home");
  return home?home.querySelector(home.classList.contains("has-3d")?".ps-canvas":".ps-poster:not([hidden])"):doc.querySelector("#app .hub-model");
}
function mark(doc,{picture,title}){
  const model=modelPart(doc);
  if(model&&model!==picture&&!(picture&&model.closest("[data-home]"))){
    // The still picture stays while it lands, also when the live model becomes ready meanwhile.
    if(model.matches(".home .ps-poster"))model.closest(".home").classList.add("vt-poster");
    name(model,"model");
  }
  if(picture){
    // While the page changes, the still picture stands in for the live model.
    const stage=picture.closest(".ps,.home");
    stage?.classList.add("vt-poster");
    name(picture,"hero");
    doc.documentElement.dataset.hero=picture.matches(".ps-poster,.project-art-scene img")?"model":"photo";
  }
  name(title,"title");
}
// The first time a page is shown, its rows and groups come in one after another.
function firstLook(doc,seen,path){
  if(seen.has(path))return;
  seen.add(path);
  const main=doc.querySelector("#app main");
  if(!main?.classList)return;
  main.classList.add("vt-first");
  setTimeout(()=>main.classList.remove("vt-first"),1200);
}

// While the page moves, the browser cannot tell what is under the pointer and gives the click to <html>.
// The movement then ends at once and the click goes to what the visitor pointed at.
export function passClick(event,transition,doc){
  if(event.target!==doc.documentElement||!event.detail)return;
  transition.skipTransition();
  const target=doc.elementFromPoint(event.clientX,event.clientY);
  target?.closest('a[href],button,summary,label,input,select,textarea,[role="button"],[role="tab"]')?.click();
}

let pageTicket=0,pagePending=false,partTicket=0,running=0,current=null,listening=false;
function start(doc,kind,update){
  if(!listening&&doc.addEventListener){
    listening=true;
    doc.addEventListener("click",event=>{if(current)passClick(event,current,doc)},true);
  }
  const root=doc.documentElement,mine=++running;
  root.dataset.nav=kind;
  const transition=doc.startViewTransition(update);
  current=transition;
  // A newer change skips the older one; that is not an error.
  transition.ready?.catch(()=>{});
  transition.updateCallbackDone?.catch(error=>console.error(error));
  const done=()=>{if(mine!==running)return;current=null;delete root.dataset.nav;delete root.dataset.hero;delete root.dataset.shared;delete root.dataset.twin;clearNames()};
  transition.finished.then(done,done);
  return transition;
}

/** A change inside a page, such as the next model on the front page. */
export function changeTogether(update,kind){
  const mine=++partTicket;
  if(pagePending||!canAnimate())return update();
  start(document,kind,async()=>{if(mine===partTicket)await update()});
}

// Without the View Transitions API the new page still comes in from the right side (assets/motion.css).
let entering=0;
function enter(doc,direction){
  const root=doc.documentElement;
  clearTimeout(entering);
  delete root.dataset.enter;
  root.dataset.enter=direction;
  entering=setTimeout(()=>delete root.dataset.enter,700);
}

/**
 * Wraps the router: call the returned function on every address change.
 * `prepare(path)` returns a promise when something must be downloaded before the page can be drawn.
 */
export function createPageChanger({route,render,prepare=()=>null,win=window,doc=win.document}){
  // Each step in the history gets a key, so that its scroll position can be kept. Where the browser has no
  // Navigation API (older Safari and Firefox) the key is written into the state of the step itself.
  const entries=new Map(),pages=new Map(),seen=new Set();
  let shown=null,shownKey=null,steps=0,swiped=false;
  const entryKey=()=>{
    if(win.navigation)return win.navigation.currentEntry?.key??null;
    const state=win.history?.state;
    if(state?.folkEntry)return state.folkEntry;
    if(!win.history?.replaceState)return null;
    const folkEntry=Date.now().toString(36)+"-"+(++steps);
    win.history.replaceState({...state,folkEntry},"");
    return folkEntry;
  };
  if(win.history)win.history.scrollRestoration="manual";
  win.addEventListener?.("pagehide",()=>{win.history.scrollRestoration="auto"});
  win.addEventListener?.("pageshow",()=>{win.history.scrollRestoration="manual"});
  // A swipe back on a phone has already moved the page; moving it once more would show it twice.
  win.addEventListener?.("popstate",event=>{if(event.hasUAVisualTransition)swiped=true});
  return async function change(){
    const mine=++pageTicket,path=route(),key=entryKey();
    const loading=prepare(path);
    if(loading){
      try{await loading}catch{/* render() shows the error */}
      if(mine!==pageTicket)return;
    }
    const direction=pageDirection(shown,path),still=swiped||direction==="none";
    swiped=false;
    let position=null;
    const swap=()=>{
      const from=shown;
      if(shownKey!==null){entries.set(shownKey,win.scrollY);pages.set(from,win.scrollY)}
      if(entries.has(key)&&key!==shownKey)position=entries.get(key);
      else if(from!==null&&direction!=="none"){
        if(direction==="back")position=pages.get(path)??0;
        else if(direction!=="fade"||segments(path)[0]==="projects")position=0;
      }
      shown=path;shownKey=key;
      if(from===null)seen.add(path);
      const done=render();
      if(position!==null)win.scrollTo({top:position,behavior:"instant"});
      return done;
    };
    if(still||!canAnimate(win,doc)){
      pagePending=false;
      if(still||!canMove(win,doc))return swap();
      enter(doc,direction);
      const done=swap();
      return Promise.resolve(done).then(()=>{if(mine===pageTicket)firstLook(doc,seen,path)});
    }
    clearNames();
    const from=shown,back=direction==="back";
    // Picked before the old page is photographed.
    const before=back?pageParts(doc):linkParts(doc,path);
    pagePending=true;
    mark(doc,before);
    if(back&&before.title)for(const line of doc.querySelectorAll("#app main :is(.pin-line,.ps-back,.ps-badge,.crumbs)"))line.classList.add("vt-leaving");
    const pictureSource=before.picture?.getAttribute?.("src");
    const titleText=words(before.title);
    start(doc,direction,async()=>{
      if(mine!==pageTicket)return;
      pagePending=false;
      clearNames();
      const done=swap();
      // Pages that fill in later must not hold the screen still.
      await Promise.race([done,wait(100)]);
      if(mine!==pageTicket)return;
      if(position!==null)win.scrollTo({top:position,behavior:"instant"});
      firstLook(doc,seen,path);
      const after=back?linkParts(doc,from):pageParts(doc);
      if(!before.picture)after.picture=null;
      const same=sameWords(titleText,words(after.title));
      mark(doc,{picture:after.picture,title:same?after.title:null});
      if(same)doc.documentElement.dataset.shared="title";
      if(pictureSource&&after.picture?.getAttribute("src")===pictureSource)doc.documentElement.dataset.twin="";
      // A heading that did not grow from a link arrives on its own, a moment after its page.
      const heading=!same&&direction!=="fade"&&doc.querySelector("#app main h1");
      if(heading&&inView(heading))name(heading,"heading");
      if(after.picture?.decode)await Promise.race([after.picture.decode().catch(()=>{}),wait(120)]);
    });
  };
}
