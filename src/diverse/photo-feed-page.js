import {pageHead,stateMessage} from "../shell/page-parts.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {filterPhotoAlbums,publishedAlbums,photoCarouselWindow} from "./photo-feed-model.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const MANIFEST="./data/diverse/photo-feed.json";
const CONFIG="./data/diverse/photo-feed-config.json";
const SOURCE="https://drive.google.com/drive/folders/1lBkBhTHl7CkVoAaUgWn2RAtKZXqRre3k";
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function photoFeedPageHTML(){
  return '<main class="section dv diverse-page photo-page" id="main" tabindex="-1">'+
    pageHead({crumb:{route:"/diverse",label:"Diverse"},crumbAttributes:"data-photo-back",title:"Bilder",lead:"Album fra turer, jakt og dykking. Trykk på et bilde for å se det stort."})+
    '<section class="photo-shell" aria-label="Bildealbum"><div class="photo-toolbar dv-fields">'+
    '<label>Søk<input id="photo-search" type="search" autocomplete="off" placeholder="Album eller bildenavn"></label>'+
    '<label>Album<select id="photo-category"><option value="">Alle album</option></select></label>'+
    '<label>Sortering<select id="photo-sort"><option value="new">Nyeste først</option><option value="alpha">Alfabetisk</option></select></label>'+
    '<button class="btn" type="button" data-photo-refresh>Oppdater</button></div>'+
    '<p class="photo-info" id="photo-info" role="status" aria-live="polite">Leser album …</p>'+
    '<div id="photo-broken" hidden>'+stateMessage({kind:"error",title:"Noen bilder kunne ikke hentes",text:"Prøv igjen, eller åpne mappen i Google Drive.",action:{label:"Prøv igjen",attributes:"data-photo-retry"}})+'</div>'+
    '<div class="photo-feed" id="photo-feed"></div>'+
    '<p class="dv-note dv-foot">Bildene hentes fra <a href="'+SOURCE+'" target="_blank" rel="noopener noreferrer">mappen Bilder i Google Drive</a>.</p>'+
    '</section><dialog class="photo-lightbox" id="photo-lightbox" aria-label="Bilde i fullskjerm">'+
    '<div id="photo-lightbox-body"></div></dialog></main>';
}

export function mountPhotoFeed(root,{onBack=()=>{}}={}){
  const page=root.querySelector(".photo-page");
  if(!page)return {cleanup(){}};
  const feed=page.querySelector("#photo-feed"),info=page.querySelector("#photo-info");
  const category=page.querySelector("#photo-category"),search=page.querySelector("#photo-search"),sort=page.querySelector("#photo-sort");
  const broken=page.querySelector("#photo-broken");
  const dialog=page.querySelector("#photo-lightbox"),modal=page.querySelector("#photo-lightbox-body");
  const controller=new AbortController(),signal=controller.signal;
  let albums=[],disposed=false,selected=null,loadController=null;
  const positions=new Map(),modalPositions=new Map();
  let ignoreOpenUntil=0;

  function refreshCategory(){
    const prev=category.value;
    const categories=[...new Set(albums.map(a=>a.category))].sort((a,b)=>a.localeCompare(b,"nb"));
    category.replaceChildren(new Option("Alle album",""),...categories.map(name=>new Option(name,name)));
    category.value=categories.includes(prev)?prev:"";
  }
  function figure(photo){
    return '<img loading="lazy" decoding="async" src="'+esc(photo.src)+'" alt="'+esc(photo.name)+'" draggable="false">';
  }
  function albumHTML(album){
    const window=photoCarouselWindow(album.photos.length,positions.get(album.id)||0);
    positions.set(album.id,window.page);
    const visible=album.photos.slice(window.start,window.end),many=window.pages>1;
    const folder="https://drive.google.com/drive/folders/"+encodeURIComponent(album.id);
    return '<article class="photo-post" data-photo-album="'+esc(album.id)+'" tabindex="0" aria-label="Album '+esc(album.title)+'">'+
      '<div class="photo-post-head">'+
      '<div class="photo-post-heading"><h2>'+esc(album.title)+'</h2><span>'+album.photos.length+' '+(album.photos.length===1?'bilde':'bilder')+'</span></div>'+
      '<a href="'+esc(folder)+'" target="_blank" rel="noopener noreferrer" class="photo-post-source">Åpne i Drive</a></div>'+
      '<div class="photo-stage"><div class="photo-strip" style="--photo-cols:'+visible.length+'" role="group" aria-label="Bilder '+(window.start+1)+' til '+window.end+'">'+
      visible.map((photo,offset)=>'<button type="button" class="photo-open" data-photo-open="'+(window.start+offset)+'" aria-label="Vis '+esc(photo.name)+' i fullskjerm">'+figure(photo)+'</button>').join('')+'</div>'+
      (many?'<button class="photo-arrow previous" type="button" data-photo-step="-1" aria-label="Forrige fire bilder" '+(window.page===0?'disabled':'')+'>‹</button>'+
      '<button class="photo-arrow next" type="button" data-photo-step="1" aria-label="Neste fire bilder" '+(window.page===window.pages-1?'disabled':'')+'>›</button>':'')+
      '<span class="photo-counter" aria-live="polite">'+(window.start+1)+'–'+window.end+' / '+album.photos.length+'</span></div>'+
      '<div class="photo-post-footer"><div class="photo-dots" aria-label="Velg bilderekke">'+
      (many?Array.from({length:window.pages},(_,k)=>'<button class="photo-dot '+(k===window.page?'active':'')+'" type="button" data-photo-index="'+k+'" aria-label="Bilderekke '+(k+1)+' av '+window.pages+'" aria-current="'+(k===window.page)+'"></button>').join(''):'')+
      '</div></div></article>';
  }
  function render(){
    if(disposed)return;
    const visible=filterPhotoAlbums(albums,{category:category.value,query:search.value,sort:sort.value});
    info.textContent=visible.length+' album · '+visible.reduce((n,a)=>n+a.photos.length,0)+' bilder';
    feed.innerHTML=visible.length?visible.map(albumHTML).join(''):
      '<div class="photo-empty">'+stateMessage({title:"Ingen bilder funnet",text:"Prøv et annet søk eller album."})+'</div>';
  }
  function findAlbum(id){return albums.find(a=>a.id===id);}
  function updateAlbumCard(album){
    const existing=[...feed.querySelectorAll("[data-photo-album]")].find(el=>el.dataset.photoAlbum===album.id);
    if(existing)existing.outerHTML=albumHTML(album);
  }
  function move(album,step){
    const window=photoCarouselWindow(album.photos.length,positions.get(album.id)||0);
    const next=Math.max(0,Math.min(window.pages-1,window.page+step));
    if(next===window.page)return;
    positions.set(album.id,next);
    updateAlbumCard(album);
  }
  function moveModal(album,step){
    const index=modalPositions.get(album.id)||0;
    const next=Math.max(0,Math.min(album.photos.length-1,index+step));
    if(next===index)return;
    modalPositions.set(album.id,next);
    showModal();
  }
  function showModal(){
    const album=findAlbum(selected);
    if(!album)return;
    const index=Math.max(0,Math.min(album.photos.length-1,modalPositions.get(album.id)||0));
    const photo=album.photos[index];
    modal.innerHTML='<div class="photo-modal-head"><strong>'+esc(album.title)+'</strong>'+
      '<button type="button" class="photo-modal-close" data-photo-close aria-label="Lukk">×</button></div>'+
      '<div class="photo-modal-image"><img src="'+esc(photo.src)+'" alt="'+esc(photo.name)+'">'+
      (index>0?'<button class="photo-modal-arrow left" type="button" data-photo-modal-step="-1" aria-label="Forrige bilde">‹</button>':'')+
      (index<album.photos.length-1?'<button class="photo-modal-arrow right" type="button" data-photo-modal-step="1" aria-label="Neste bilde">›</button>':'')+'</div>'+
      '<div class="photo-modal-footer"><span>'+esc(photo.name)+' · '+(index+1)+'/'+album.photos.length+'</span>'+
      '<a href="'+esc(photo.original)+'" target="_blank" rel="noopener noreferrer">Original i Drive</a></div>';
    if(!dialog.open)dialog.showModal();
    modal.querySelector("[data-photo-close]")?.focus({preventScroll:true});
  }
  async function load(){
    loadController?.abort();
    const ctl=new AbortController();loadController=ctl;
    info.textContent="Henter bilder …";
    broken.hidden=true;
    try{
      let endpoint=MANIFEST;
      try{
        const configResponse=await fetch(CONFIG,{cache:"no-store",signal:ctl.signal});
        if(configResponse.ok){
          const config=await configResponse.json();
          if(typeof config.liveEndpoint==="string"&&/^https:\/\//.test(config.liveEndpoint)){
            endpoint=config.liveEndpoint;
          }
        }
      }catch(error){if(ctl.signal.aborted)return;}
      let response;
      try{
        response=await fetch(endpoint,{cache:"no-store",signal:ctl.signal});
        if(!response.ok)throw Error("HTTP "+response.status);
      }catch(error){
        if(endpoint===MANIFEST||ctl.signal.aborted)throw error;
        response=await fetch(MANIFEST,{cache:"no-store",signal:ctl.signal});
        if(!response.ok)throw Error("Fallback HTTP "+response.status);
      }
      const payload=await response.json();
      if(disposed||ctl.signal.aborted)return;
      albums=publishedAlbums(payload);
      refreshCategory();render();
    }catch(error){
      if(disposed||ctl.signal.aborted)return;
      info.textContent="";
      feed.innerHTML='<div class="photo-empty">'+stateMessage({kind:"error",title:"Fikk ikke hentet bildene",text:"Prøv igjen, eller åpne mappen i Google Drive.",action:{label:"Prøv igjen",attributes:"data-photo-retry"}})+'</div>';
    }
  }
  page.querySelector("[data-photo-back]")?.addEventListener("click",onBack,{signal});
  page.querySelector("[data-photo-refresh]")?.addEventListener("click",load,{signal});
  page.addEventListener("click",event=>{if(event.target.closest("[data-photo-retry]"))load();},{signal});
  // A picture that cannot be fetched is said once for the whole page.
  feed.addEventListener("error",event=>{if(event.target.matches?.("img")){event.target.hidden=true;broken.hidden=false;}},{capture:true,signal});
  for(const control of [search,sort,category])control.addEventListener(control===search?"input":"change",render,{signal});
  feed.addEventListener("click",event=>{
    const el=event.target.closest("[data-photo-step],[data-photo-index],[data-photo-open]");
    if(!el)return;
    const post=el.closest("[data-photo-album]"),album=findAlbum(post?.dataset.photoAlbum);
    if(!album)return;
    if(el.hasAttribute("data-photo-step"))move(album,Number(el.dataset.photoStep));
    if(el.hasAttribute("data-photo-index")){positions.set(album.id,Number(el.dataset.photoIndex));updateAlbumCard(album);}
    if(el.hasAttribute("data-photo-open")&&Date.now()>ignoreOpenUntil){selected=album.id;modalPositions.set(album.id,Number(el.dataset.photoOpen));showModal();}
  },{signal});
  feed.addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight"].includes(event.key)||event.target.closest("a,input"))return;
    const album=findAlbum(event.target.closest("[data-photo-album]")?.dataset.photoAlbum);
    if(album){event.preventDefault();move(album,event.key==="ArrowRight"?1:-1);}
  },{signal});
  const starts=new WeakMap();
  feed.addEventListener("touchstart",event=>{
    const post=event.target.closest("[data-photo-album]");
    if(post&&event.touches.length===1)starts.set(post,{x:event.touches[0].clientX,y:event.touches[0].clientY});
  },{passive:true,signal});
  feed.addEventListener("touchend",event=>{
    const post=event.target.closest("[data-photo-album]"),begin=post&&starts.get(post);
    if(!begin||!event.changedTouches.length)return;
    starts.delete(post);
    const dx=event.changedTouches[0].clientX-begin.x,dy=event.changedTouches[0].clientY-begin.y;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3){
      const album=findAlbum(post.dataset.photoAlbum);
      if(album){ignoreOpenUntil=Date.now()+450;move(album,dx<0?1:-1);}
    }
  },{passive:true,signal});
  modal.addEventListener("click",event=>{
    if(event.target===dialog||event.target.closest("[data-photo-close]")){dialog.close();return;}
    const button=event.target.closest("[data-photo-modal-step]");
    if(button&&selected){const album=findAlbum(selected);if(album)moveModal(album,Number(button.dataset.photoModalStep));}
  },{signal});
  dialog.addEventListener("close",()=>{selected=null;},{signal});
  let modalStart=null;
  dialog.addEventListener("touchstart",event=>{
    modalStart=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;
  },{passive:true,signal});
  dialog.addEventListener("touchend",event=>{
    const begin=modalStart;modalStart=null;
    if(!begin||!selected||!event.changedTouches.length)return;
    const dx=event.changedTouches[0].clientX-begin.x,dy=event.changedTouches[0].clientY-begin.y;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3){
      const album=findAlbum(selected);
      if(album)moveModal(album,dx<0?1:-1);
    }
  },{passive:true,signal});
  dialog.addEventListener("keydown",event=>{
    if(!selected)return;
    const album=findAlbum(selected);
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();if(album)moveModal(album,event.key==="ArrowLeft"?-1:1);}
  },{signal});
  load();
  return {cleanup(){disposed=true;loadController?.abort();controller.abort();if(dialog.open)dialog.close();}};
}
