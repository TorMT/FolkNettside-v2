import {pageHead,stateMessage} from "../shell/page-parts.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {compareMatprisEan,groupProductsByEan,searchMatpris,matprisBackendAvailable} from "./matpris-api.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

const money=value=>value>0
  ?new Intl.NumberFormat("nb-NO",{style:"currency",currency:"NOK"}).format(value)
  :"Pris mangler";

const esc=value=>String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));

function offerLine(item){
  const unit=item.unitPrice>0?`${money(item.unitPrice)} / ${esc(item.weightUnit||"enhet")}`:"";
  return `<div class="matpris-offer">
    <span>${item.store.name?`<strong>${esc(item.store.name)}</strong>${item.store.code?`<small>${esc(item.store.code)}</small>`:""}`:""}</span>
    <span><strong>${money(item.price)}</strong><small>${unit||"Pris per vare"}</small></span>
  </div>`;
}

function renderGroups(groups){
  if(!groups.length)return `<div class="matpris-empty">${stateMessage({title:"Ingen treff",text:"Prøv et bredere produktnavn eller EAN."})}</div>`;
  return groups.map(group=>{
    const cheapest=group.cheapest;
    return `<article class="matpris-product">
      <div class="matpris-product-main">
        <small>${esc(group.brand||group.vendor||"")}</small>
        <h3>${esc(group.name)}</h3>
        <p>${[group.ean?`EAN ${esc(group.ean)}`:"",group.storeCount?`${group.storeCount} butikk${group.storeCount===1?"":"er"} i søkeresultatet`:""].filter(Boolean).join(" · ")}</p>
      </div>
      <div class="matpris-product-price">${cheapest?.price>0?`<span>Fra</span><strong>${money(cheapest.price)}</strong><small>${esc(cheapest.store.name)}</small>`:'<span class="matpris-no-price">Pris mangler</span>'}</div>
      <div class="matpris-product-actions">
        ${group.ean?`<button class="btn" data-matpris-compare="${esc(group.ean)}">Sammenlign butikker</button><button class="btn" data-matpris-add="${esc(group.ean)}" data-name="${esc(group.name)}">Legg i liste</button>`:""}
      </div>
    </article>`;
  }).join("");
}

function loadList(){
  try{return JSON.parse(localStorage.getItem("matpris.shortlist.v1")||"[]")}catch{return []}
}
function saveList(list){localStorage.setItem("matpris.shortlist.v1",JSON.stringify(list.slice(0,100)))}
function renderList(root,list){
  const holder=root.querySelector("#matpris-list");
  if(!holder)return;
  holder.innerHTML=list.length?list.map(item=>`<button class="matpris-list-item" data-matpris-compare="${esc(item.ean)}"><span>${esc(item.name)}</span><small>${esc(item.ean)}</small></button>`).join("")
    :`<div class="matpris-empty">${stateMessage({text:"Ingen produkter lagret ennå."})}</div>`;
}

export function matprisPageHTML(){
  return `<main class="section dv diverse-page matpris-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/diverse",label:"Diverse"},crumbAttributes:'data-go="/diverse"',title:"Matprissøk",lead:"Sammenlign priser i norske dagligvarebutikker og lag en handleliste."})}
    <form id="matpris-search-form" class="dv-fields matpris-search">
      <label>Produkt eller EAN<input id="matpris-query" type="search" autocomplete="off" placeholder="f.eks. Pepsi Max 1,5 l"></label>
      <label>Sorter<select id="matpris-sort"><option value="price_asc">Laveste pris</option><option value="name_asc">Navn A–Å</option><option value="date_desc">Nyest oppdatert</option></select></label>
      <button class="btn primary" type="submit">Søk</button>
    </form>
    <div id="matpris-status" class="matpris-status" role="status">Skriv et produktnavn og trykk Søk.</div>
    <div class="matpris-workspace">
      <div id="matpris-results" class="matpris-results"></div>
      <aside class="matpris-side">
        <section><h2>Butikkpriser</h2><div id="matpris-compare"><p class="dv-note">Velg et produkt for å sammenligne butikkene.</p></div></section>
        <section><div class="panel-top"><h2>Handleliste</h2><button class="btn" id="matpris-clear-list" type="button">Tøm</button></div><div id="matpris-list"></div><p class="dv-note">Lagres bare i denne nettleseren.</p></section>
      </aside>
    </div>
  </main>`;
}

export function mountMatpris(root,options={}){
  const form=root.querySelector("#matpris-search-form");
  if(!form)return ()=>{};
  const query=root.querySelector("#matpris-query");
  const sort=root.querySelector("#matpris-sort");
  const status=root.querySelector("#matpris-status");
  const results=root.querySelector("#matpris-results");
  const compare=root.querySelector("#matpris-compare");
  let activeController=null;
  let shortlist=loadList();
  renderList(root,shortlist);
  const backendAvailable=matprisBackendAvailable({
    hostname:globalThis.location?.hostname,endpoint:options.endpoint
  });
  // The page is drawn with the button off until the endpoint is known.
  const submit=form.querySelector('button[type="submit"]');
  if(submit)submit.disabled=!backendAvailable;
  if(backendAvailable)status.textContent="Skriv et produktnavn og trykk Søk.";
  if(!backendAvailable){
    status.textContent="Prissøket er ikke tilgjengelig akkurat nå. Handlelisten din beholdes.";
    status.dataset.kind="error";
    form.querySelector('button[type="submit"]').disabled=true;
    form.querySelector('button[type="submit"]').title="Prissøket er ikke tilgjengelig";
  }

  const setStatus=(message,kind="")=>{status.textContent=message;status.dataset.kind=kind};
  async function runSearch(){
    if(!backendAvailable)return;
    const q=query.value.trim();
    if(q.length<2){setStatus("Skriv minst to tegn.","error");return}
    activeController?.abort();
    activeController=new AbortController();
    results.innerHTML=stateMessage({kind:"loading",text:"Henter priser …"});
    setStatus("");
    try{
      const response=await searchMatpris(q,{sort:sort.value,signal:activeController.signal,fetchImpl:options.fetchImpl,endpoint:options.endpoint});
      const groups=groupProductsByEan(response.products,sort.value);
      results.innerHTML=renderGroups(groups);
      const count=groups.length+(groups.length===1?" produkt":" produkter");
      setStatus(response.recentOnly?`${count} med nylig oppdatert pris, billigst først`:count,"ok");
      if(globalThis.history&&globalThis.location){
        const url=new URL(location.href);url.searchParams.set("q",q);history.replaceState(null,"",url);
      }
    }catch(error){
      if(error?.name==="AbortError")return;
      results.innerHTML=stateMessage({kind:"error",title:"Fikk ikke hentet priser",text:"Sjekk nettforbindelsen og prøv igjen om litt.",action:{label:"Prøv igjen",attributes:"data-matpris-retry"}});
    }
  }

  async function runCompare(ean){
    if(!backendAvailable){
      compare.textContent="Butikkpriser er ikke tilgjengelige akkurat nå.";
      return;
    }
    compare.innerHTML=stateMessage({kind:"loading",text:"Henter butikker …"});
    // On narrow screens the prices are below a long result list.
    compare.parentElement?.scrollIntoView?.({block:"nearest"});
    try{
      const response=await compareMatprisEan(ean,{fetchImpl:options.fetchImpl,endpoint:options.endpoint});
      const items=response.products.filter(item=>item.price!==null).sort((a,b)=>a.price-b.price);
      compare.innerHTML=items.length
        ?`<div class="matpris-compare-head"><strong>${esc(items[0].name)}</strong><span>EAN ${esc(ean)} · billigst først</span></div>${items.map(offerLine).join("")}`
        :stateMessage({text:"Ingen butikkpriser funnet for denne EAN-en."});
    }catch(error){
      compare.innerHTML=stateMessage({kind:"error",text:"Fikk ikke hentet butikkprisene.",action:{label:"Prøv igjen",attributes:`data-matpris-compare="${esc(ean)}"`}});
    }
  }

  form.addEventListener("submit",event=>{event.preventDefault();runSearch()});
  // A new order applies at once when there is something to sort.
  sort.addEventListener("change",()=>{if(results.querySelector(".matpris-product"))runSearch()});
  root.addEventListener("click",event=>{
    if(event.target.closest("[data-matpris-retry]")){runSearch();return}
    const compareButton=event.target.closest("[data-matpris-compare]");
    if(compareButton){runCompare(compareButton.dataset.matprisCompare);return}
    const addButton=event.target.closest("[data-matpris-add]");
    if(addButton){
      const item={ean:addButton.dataset.matprisAdd,name:addButton.dataset.name||addButton.dataset.matprisAdd};
      if(!shortlist.some(entry=>entry.ean===item.ean)){shortlist.push(item);saveList(shortlist);renderList(root,shortlist)}
    }
  });
  root.querySelector("#matpris-clear-list")?.addEventListener("click",()=>{shortlist=[];saveList(shortlist);renderList(root,shortlist)});

  const initial=globalThis.location?new URL(location.href).searchParams.get("q"):"";
  if(initial){query.value=initial;queueMicrotask(runSearch)}
  return ()=>activeController?.abort();
}
