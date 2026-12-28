import {escapeHTML} from "../viewers/utils.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

/** The main menu. The same entries are used in the header, in the phone menu and on the front page. */
export const PRIMARY_NAV=[
  {id:"projects",label:"Prosjekter",route:"/projects"},
  {id:"tools",label:"Verktøy",route:"/tools"},
  {id:"courses",label:"Studier",route:"/courses"},
  {id:"dykking",label:"Dykking",route:"/dykking"},
  {id:"diverse",label:"Diverse",route:"/diverse"},
  {id:"spill",label:"Spill",route:"/spill"},
  {id:"about",label:"Om meg",route:"/about"}
];
/** Also in the phone menu, below the main entries. */
export const SECONDARY_NAV=[
  {id:"cv",label:"CV",route:"/cv"},
  {id:"contact",label:"Kontakt",route:"/contact"},
  {id:"settings",label:"Innstillinger",route:"/settings"}
];
const PAGE_SEARCH={
  projects:["Ting jeg har laget","prosjekt portefølje"],
  tools:["Beregninger og filvisere","verktøy kalkulator"],
  courses:["Fag, øvinger og quiz","studier emner"],
  dykking:["Kart, utstyr og øving","dykk"],
  diverse:["Sideprosjekter","annet"],
  spill:["Siving-Mon","spill game siving mon sivingmon"],
  about:["Hvem jeg er","om meg tor markus"],
  cv:["Utdanning og erfaring","cv curriculum vitae jobb"],
  contact:["E-post og LinkedIn","kontakt epost e-post mail linkedin github"],
  settings:["Utseende, konto og personvern","innstillinger tema mørk lys farge personvern logg inn"]
};
/** The menu entries as search results, so that "cv" or "kontakt" is found as well. */
export function searchablePages(entries=[...PRIMARY_NAV,...SECONDARY_NAV]){
  return entries.map(item=>{const [text,keywords]=PAGE_SEARCH[item.id]||[];return {...item,text,keywords:[keywords]}});
}
/** Pages that belong under another entry. */
const PARENT={portfolio:"home",engineering:"tools",cv:"about",contact:"about"};

const ICONS={
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  user:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.5-5.4 7-5.4s6.2 1.8 7 5.4"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

function courseUpdateCounter(value){
  const count=Math.max(0,Math.min(999,Math.floor(Number(value)||0)));
  return count?'<span class="course-update-count" aria-label="'+count+(count===1?' ny fil':' nye filer')+'">'+count+'</span>':"";
}

function accountChip(account,folkAccount){
  const google=account?.status==="signed-in",folk=folkAccount?.status==="signed-in";
  const text=google&&folk?"FolkNet + Drive":
    folk?(folkAccount.user?.email||"FolkNet-konto"):
    google?(account?.profile?.name||account?.profile?.email||"Google"):"Logg inn";
  return {signedIn:google||folk,text};
}
/** Sessions are restored after the first render, so the chip is updated in place. */
export function updateAccountChip(root,{account={},folkAccount={}}={}){
  const chip=root?.querySelector(".account-chip");
  if(!chip)return;
  const {signedIn,text}=accountChip(account,folkAccount),name=chip.querySelector("em");
  chip.classList.toggle("signed-in",signedIn);
  chip.setAttribute("aria-label",signedIn?"Konto: "+text:"Logg inn");
  if(name)name.textContent=text;
}

export function renderTopShell(active,{account={},folkAccount={},courseUpdates=0,brand="FolkNettside",primary=PRIMARY_NAV,secondary=SECONDARY_NAV,signIn=true}={}){
  const exact=[...primary,...secondary].some(item=>item.id===active)?active:PARENT[active]||active;
  const parent=PARENT[active]||active;
  const button=(item,current,line)=>`<button type="button" data-go="${item.route}"${item.id===current?' class="active" aria-current="page"':""}>${escapeHTML(item.label)}${item.id==="courses"?courseUpdateCounter(courseUpdates):""}${line&&item.id===current?'<span class="nav-line" aria-hidden="true"></span>':""}</button>`;
  const {signedIn,text}=accountChip(account,folkAccount);
  const accountName=escapeHTML(text);
  const inHeader=primary.some(item=>item.id===exact)?exact:parent;

  return `<button type="button" class="skip-to-content" data-skip-content>Hopp til innholdet</button>
  <header class="topbar">
    <button type="button" class="brand" id="home" aria-label="${escapeHTML(brand)}, til forsiden"><span class="brand-mark" aria-hidden="true"></span>${escapeHTML(brand)}</button>
    <nav class="nav" aria-label="Hovedmeny">${primary.map(item=>button(item,inHeader,true)).join("")}</nav>
    <div class="top-actions">
      <button type="button" class="icon-btn" data-search-open aria-label="Søk">${icon("search")}</button>
      ${signIn?`<button type="button" class="icon-btn top-settings" data-go="/settings" aria-label="Innstillinger">${icon("settings")}</button>
      <button type="button" class="account-chip${signedIn?" signed-in":""}" data-go="/settings/connections" aria-label="${signedIn?`Konto: ${accountName}`:"Logg inn"}">${icon("user")}<em>${accountName}</em></button>`:""}
      <button type="button" class="menu-toggle" data-mobile-more-toggle aria-controls="mobile-more-menu" aria-expanded="false">Meny${courseUpdates&&primary.some(item=>item.id==="courses")?'<span class="menu-dot"></span>':""}</button>
    </div>
  </header>
  <nav class="site-menu" id="mobile-more-menu" aria-label="Meny" hidden>
    <div class="site-menu-main">${primary.map(item=>button(item,inHeader)).join("")}</div>
    ${secondary.length?`<div class="site-menu-more">${secondary.map(item=>button(item,exact)).join("")}</div>`:""}
  </nav>`;
}

export function bindShellNavigation(root,{navigate,openSearch,onHome}){
  root.querySelectorAll("[data-go]").forEach(button=>{
    button.addEventListener("click",()=>navigate(button.dataset.go));
  });
  const moreButton=root.querySelector("[data-mobile-more-toggle]");
  const moreMenu=root.querySelector("#mobile-more-menu");
  const setToggleText=text=>{if(moreButton?.firstChild)moreButton.firstChild.data=text};
  // Global listeners are attached only while the popup is open.
  const closeMoreMenu=(restoreFocus=false)=>{
    if(!moreMenu||moreMenu.hidden)return;
    moreMenu.hidden=true;
    moreButton?.setAttribute("aria-expanded","false");
    setToggleText("Meny");
    document.removeEventListener("pointerdown",closeOnOutside);
    document.removeEventListener("focusin",closeOnOutside);
    window.removeEventListener("hashchange",closeOnRoute);
    window.removeEventListener("popstate",closeOnRoute);
    if(restoreFocus)moreButton?.focus();
  };
  function closeOnOutside(event){
    if(moreMenu?.contains(event.target)||moreButton?.contains(event.target))return;
    closeMoreMenu();
  }
  function closeOnRoute(){closeMoreMenu();}
  function closeOnEscape(event){
    if(event.key!=="Escape"||moreMenu?.hidden)return;
    event.preventDefault();
    closeMoreMenu(true);
  }
  moreButton?.addEventListener("click",event=>{
    if(!moreMenu)return;
    if(!moreMenu.hidden){closeMoreMenu();return;}
    moreMenu.hidden=false;
    moreButton.setAttribute("aria-expanded","true");
    setToggleText("Lukk");
    document.addEventListener("pointerdown",closeOnOutside);
    document.addEventListener("focusin",closeOnOutside);
    window.addEventListener("hashchange",closeOnRoute);
    window.addEventListener("popstate",closeOnRoute);
    if(event.detail===0)moreMenu.querySelector("button")?.focus();
  });
  moreButton?.addEventListener("keydown",closeOnEscape);
  moreMenu?.addEventListener("keydown",closeOnEscape);
  moreMenu?.querySelectorAll("[data-go]").forEach(button=>{
    button.addEventListener("click",()=>closeMoreMenu());
  });
  root.querySelector("[data-skip-content]")?.addEventListener("click",()=>{
    // Hash routing owns the URL fragment: using href="#main" would change routes.
    const target=root.querySelector("main, [role='main'], .workspace, .viewer, .layout, .settings, .engineering-cad-page, .kisssoft-page, .python-workbench, .course-admin-page, .diverse-page, .dive-page");
    if(!target)return;
    if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");
    if(target.tagName!=="MAIN"&&!target.hasAttribute("role"))target.setAttribute("role","main");
    target.focus();
  });
  root.querySelector("#home")?.addEventListener("click",onHome);
  root.querySelectorAll("[data-search-open]").forEach(button=>{
    button.addEventListener("click",openSearch);
  });
}
