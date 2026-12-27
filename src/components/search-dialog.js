import {searchIndex} from "../search/search-index.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

function make(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}

/** `memory` (src/shell/page-extras.js) gives the pinned and last opened pages, shown before anything is typed. */
export function createSearchController({index,onNavigate,memory=null}){
  let dialog=null;
  let input=null;
  let results=null;
  let current=[];
  let active=0;

  function ensureDialog(){
    if(dialog)return;

    dialog=make("dialog","search-dialog");
    const box=make("div","search-box");
    const inputRow=make("div","search-input-row");
    inputRow.append(make("span","",String.fromCharCode(8981)));
    input=make("input");
    input.type="search";
    input.placeholder="Søk etter verktøy, prosjekt eller emne";
    input.autocomplete="off";
    const closeButton=make("button","search-close","Lukk");
    closeButton.type="button";
    closeButton.setAttribute("data-search-close","");
    closeButton.addEventListener("click",close);
    inputRow.append(input,closeButton);

    results=make("div","search-results");
    const help=make("div","search-help");
    help.append(
      make("span","","Pil opp og ned velger"),
      make("span","","Enter åpner"),
      make("span","","Esc lukker"),
      make("span","","Ctrl/Cmd K")
    );
    box.append(inputRow,results,help);
    dialog.append(box);
    document.body.append(dialog);

    input.addEventListener("input",()=>{active=0;render()});
    input.addEventListener("keydown",event=>{
      if(event.key==="ArrowDown"){
        event.preventDefault();
        active=Math.min(active+1,Math.max(0,current.length-1));
        render();
      }else if(event.key==="ArrowUp"){
        event.preventDefault();
        active=Math.max(0,active-1);
        render();
      }else if(event.key==="Enter"&&current[active]){
        event.preventDefault();
        openEntry(current[active]);
      }else if(event.key==="Delete"&&!input.value&&memory&&current[active]){
        event.preventDefault();
        forget(current[active].id);
      }else if(event.key==="Escape"){
        event.preventDefault();
        close();
      }
    });

    dialog.addEventListener("click",event=>{
      if(event.target===dialog)close();
    });
    dialog.addEventListener("cancel",event=>{
      event.preventDefault();
      close();
    });
  }

  function render(){
    results.replaceChildren();
    const query=input.value.trim();
    if(!query)return renderMemory();
    current=searchIndex(index,query,{limit:14});

    if(!current.length){
      results.append(make("div","search-empty","Ingen treff."));
      return;
    }
    current.forEach((item,position)=>results.append(row(item,position,item.title,item.subtitle,
      {page:"Side",project:"Prosjekt",course:"Fag",tool:"Verktøy",diverse:"Diverse",resource:"Fil"}[item.type]||"")));
    reveal();
  }

  function row(item,position,title,subtitle,kind){
    const button=make("button","search-result"+(position===active?" active":""));
    button.type="button";
    const textWrap=make("span");
    textWrap.append(make("strong","",title),make("small","",subtitle));
    button.append(textWrap,make("span","search-result-type",kind));
    button.addEventListener("click",()=>openEntry(item));
    return button;
  }
  const reveal=()=>results.querySelector(".active")?.scrollIntoView({block:"nearest"});

  function renderMemory(){
    const groups=memory?.groups()||[];
    current=groups.flatMap(group=>group.items);
    if(!current.length){
      results.append(make("div","search-empty","Skriv for å søke i hele siden."));
      return;
    }
    active=Math.min(active,current.length-1);
    let position=0;
    for(const group of groups){
      results.append(make("h2","search-group",group.name));
      for(const item of group.items){
        const line=make("div","search-remembered");
        const remove=make("button","search-forget","×");
        remove.type="button";
        remove.setAttribute("aria-label","Fjern "+item.title+" fra listen");
        remove.addEventListener("click",()=>forget(item.id));
        line.append(row(item,position++,item.title,item.detail,{project:"Prosjekt",course:"Fag",tool:"Verktøy",file:"Fil"}[item.kind]||""),remove);
        results.append(line);
      }
    }
    const clear=make("button","search-clear","Fjern alle");
    clear.type="button";
    clear.addEventListener("click",()=>{memory.recent.clear();active=0;render();input.focus()});
    results.append(clear);
    reveal();
  }

  function forget(id){
    memory.recent.remove(id);
    render();
    input.focus();
  }

  function openEntry(item){
    close();
    onNavigate(item.route);
  }

  function open(){
    ensureDialog();
    if(!dialog.open)dialog.showModal();
    input.value="";
    active=0;
    render();
    requestAnimationFrame(()=>input.focus());
  }

  function close(){
    if(dialog?.open)dialog.close();
  }

  return {open,close};
}
