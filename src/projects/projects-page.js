// All projects, grouped. New projects land in a group from their own data.
import {renderProjectCard,scrappedReasons} from "../components/project-card.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";

const GROUPS=[
  ["Pågående",project=>project.current===true&&!scrappedReasons(project).length],
  ["Design og bygg",project=>project.type!=="software"&&!scrappedReasons(project).length],
  ["Programvare",project=>!scrappedReasons(project).length],
  ["Vraket",()=>true]
];
export function groupProjects(projects){
  const left=[...projects];
  return GROUPS.map(([name,test])=>{
    const items=left.filter(test);
    for(const item of items)left.splice(left.indexOf(item),1);
    return {name,items};
  }).filter(group=>group.items.length);
}
export function projectsPageHTML(projects){
  return `<main class="section projects-page" id="main" tabindex="-1"><h1>Prosjekter</h1>
    ${groupProjects(projects).map(({name,items})=>`<section aria-label="${name}"><h2>${name}</h2><div class="project-list">${items.map(renderProjectCard).join("")}</div></section>`).join("")}</main>`;
}
