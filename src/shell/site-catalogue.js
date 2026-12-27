// The pages that can be remembered, pinned and suggested: course files, courses, projects and tools of
// this site. In ?proff it is given no semesters and only the allowed tools, so nothing from school exists.
// Diverse, settings, the vault and every other page are left out on purpose.
import {readableSection} from "../courses/ntnu-catalog.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

const LEFT_OUT=/^\/(?:settings|diverse)(?:\/|$)|^\/tools\/vault$/;
const decode=value=>{try{return decodeURIComponent(value)}catch{return ""}};
const fileKey=resource=>String(resource.relativePath||resource.name||resource.path||"");

export function createSiteCatalogue({semesters=[],projects=[],tools=[]}={}){
  const toolMap=new Map(tools.filter(tool=>tool.route&&!LEFT_OUT.test(tool.route)).map(tool=>[tool.route,tool]));
  const projectMap=new Map(projects.map(project=>[project.slug,project]));
  for(const project of projects)for(const alias of project.aliases||[])if(!projectMap.has(alias))projectMap.set(alias,project);
  const courseMap=new Map();
  for(const semester of semesters)for(const course of semester.courses||[])courseMap.set(semester.id+"/"+course.code,{semester,course});
  const fileMaps=new Map();
  const filesOf=key=>{
    if(!fileMaps.has(key))fileMaps.set(key,new Map(courseMap.get(key).course.resources.map((resource,index)=>[fileKey(resource),index])));
    return fileMaps.get(key);
  };
  const courseRoute=(semester,course)=>"/courses/"+semester.id+"/"+encodeURIComponent(course.code);

  function idFor(route){
    const path=String(route||"");
    let match=path.match(/^\/viewer\/(\d+)\/([^/]+)\/(\d+)$/);
    if(match){
      const key=match[1]+"/"+decode(match[2]),resource=courseMap.get(key)?.course.resources[Number(match[3])];
      return resource?"f:"+key+"/"+fileKey(resource):null;
    }
    match=path.match(/^\/(?:courses|study)\/(\d+)\/([^/]+)(?:\/section\/\d+)?$/);
    if(match){
      const key=match[1]+"/"+decode(match[2]);
      return courseMap.has(key)?"c:"+key:null;
    }
    match=path.match(/^\/projects\/([^/]+)$/);
    if(match){
      const project=projectMap.get(decode(match[1]));
      return project?"p:"+project.slug:null;
    }
    // A link to one example inside a tool is the tool.
    const tool=path.replace(/^(\/engineering\/(?:cad|gerber))\/[a-z0-9-]+$/,"$1");
    return toolMap.has(tool)?"t:"+tool:null;
  }

  /** What an id points to now, or null when it is gone (or hidden in this view). */
  function entry(id){
    const kind=String(id).slice(0,1),rest=String(id).slice(2);
    if(kind==="t"){
      const tool=toolMap.get(rest);
      return tool?{id,kind:"tool",route:rest,title:tool.title,context:"Verktøy",text:tool.summary||""}:null;
    }
    if(kind==="p"){
      const project=projectMap.get(rest);
      return project?{id,kind:"project",route:"/projects/"+encodeURIComponent(project.slug),title:project.shortTitle||project.title,context:"Prosjekt",text:project.summary||""}:null;
    }
    const [number,code,...path]=rest.split("/"),key=number+"/"+code,found=courseMap.get(key);
    if(!found)return null;
    const {semester,course}=found;
    if(kind==="c")return {id,kind:"course",route:courseRoute(semester,course),title:course.title,context:"Fag",text:"Fag · "+semester.label};
    const index=filesOf(key).get(path.join("/"));
    if(index===undefined)return null;
    const resource=course.resources[index];
    const place=resource.folders?.at(-1)||(resource.section&&readableSection(resource.section))||"";
    return {id,kind:"file",route:"/viewer/"+semester.id+"/"+encodeURIComponent(course.code)+"/"+index,
      title:resource.label||resource.name,context:[course.title,place].filter(Boolean).join(" · "),text:course.title,
      resource:{...resource,courseCode:course.code,semester:semester.id}};
  }

  return {idFor,entry,semesters,projects,tools:[...toolMap.values()],
    course:key=>courseMap.get(key)||null};
}
