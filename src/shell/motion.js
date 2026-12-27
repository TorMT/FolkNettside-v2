// Small answers that repeat on every page: the line under tabs slides to the chosen one, and what
// opens comes into view. The movements themselves are in assets/motion.css.
export function bindMotion(doc=document){
  let before=null;
  const still=()=>doc.documentElement.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chosen=list=>list.querySelector('[role="tab"][aria-selected="true"]');
  const box=tab=>({left:tab.offsetLeft,width:tab.offsetWidth,top:tab.offsetTop+tab.offsetHeight});
  const enter=element=>{
    if(!element||element.hidden)return;
    element.classList.add("motion-in");
    element.addEventListener("animationend",()=>element.classList.remove("motion-in"),{once:true});
  };
  function slide(list,from){
    const tab=chosen(list);
    if(!tab||!from||from.tab===tab)return;
    const style=getComputedStyle(tab),height=parseFloat(style.borderBottomWidth);
    enter(doc.getElementById(tab.getAttribute("aria-controls")));
    if(!height)return;
    list.querySelector(".tab-line")?.remove();
    const to=box(tab),line=doc.createElement("span");
    line.className="tab-line";line.setAttribute("aria-hidden","true");
    Object.assign(line.style,{left:to.left+"px",width:to.width+"px",top:to.top-height+"px",height:height+"px",background:style.borderBottomColor});
    list.append(line);list.classList.add("tab-sliding");
    line.style.setProperty("--from-x",from.left-to.left+"px");
    line.style.setProperty("--from-scale",from.width/to.width);
    const end=()=>{line.remove();if(!list.querySelector(".tab-line"))list.classList.remove("tab-sliding")};
    line.addEventListener("animationend",end);line.addEventListener("animationcancel",end);
  }
  const remember=event=>{
    const list=event.target.closest?.('[role="tablist"]'),tab=list&&chosen(list);
    before=tab&&!still()?{list,tab,...box(tab)}:null;
  };
  const answer=event=>{
    if(before){slide(before.list,before);before=null}
    if(event.type!=="click"||still())return;
    const summary=event.target.closest?.("summary");
    if(summary&&!summary.parentElement.open)enter(summary.parentElement);
    const button=event.target.closest?.('button[aria-expanded="true"][aria-controls]');
    if(button)enter(doc.getElementById(button.getAttribute("aria-controls")));
  };
  for(const type of ["click","keydown"]){
    doc.addEventListener(type,remember,true);
    doc.addEventListener(type,answer);
  }
}
