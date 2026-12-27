// "Videre": up to three next pages for a project, a tool or a course. Add new relations here; everything
// else (and every new project) gets a sensible choice by its kind. Links that do not exist in the current
// view (?proff, or a renamed course) are dropped by the catalogue.

/** Course code (the folder name on NTNU) → tools that fit the course, best first. */
export const COURSE_TOOLS={
  itgk:["/tools/python"],
  genkjemi:["/tools/periodic","/tools/chemistry-editor"],
  UorgKjemi:["/tools/periodic","/tools/crystal"],
  "organisk-kjemi":["/tools/chemistry-editor","/tools/periodic"],
  TermoDynamikk:["/tools/coolprop","/tools/fluid"],
  FysikalskKjemi:["/tools/coolprop","/tools/periodic"],
  MaterialTeknikk:["/tools/crystal","/tools/periodic"],
  prosessteknikk:["/tools/coolprop","/tools/fluid"],
  Fluid:["/tools/fluid","/tools/python"],
  "Strømming":["/tools/fluid","/engineering/resistance"],
  "marin-Hydro":["/tools/waves","/engineering/hydro","/tools/python"],
  "marine-konstruksjoner":["/engineering/structure","/tools/python"],
  TMR4182:["/engineering/structure","/tools/python"],
  mekanikk1:["/engineering/structure"],
  mekanikk2:["/tools/python"],
  "Marin-Dynamikk":["/tools/waves","/tools/python"],
  Matte3:["/tools/python"],
  statistikk:["/tools/python"],
  fysikk:["/tools/python"],
  "marin-teknikk-4-propulsjon":["/engineering/propulsion","/engineering/resistance"],
  "marin-machinery-design-and-condition-monitoring":["/engineering/kisssoft","/tools/python"]
};

/** Project → routes of what it uses or belongs with. */
export const PROJECT_LINKS={
  dykkecomputer:["/engineering/cad/dykkecomputer","/engineering/gerber/dykkecomputer","/projects/equipment-mount-fixture"],
  "equipment-mount-fixture":["/projects/dykkecomputer"],
  dpv:["/engineering/cad/dpv","/engineering/propulsion"],
  dykkelykt:["/projects/dykkecomputer","/projects/dpv"],
  "sta-plate":["/projects/dykkelykt"],
  korkemagasin:["/projects/siderkjoler"],
  siderkjoler:["/projects/korkemagasin"],
  "festeplate-dor":["/tools/model-inspector"],
  "pitch-drive-wind-turbine":["/engineering/kisssoft"],
  "hydro-tool":["/engineering/hydro"],
  "code-file-viewers":["/tools/python"],
  "quiz-module":["/courses"]
};

export const TOOL_LINKS={
  "/tools/waves":["/engineering/hydro","/tools/python"],
  "/tools/coolprop":["/tools/fluid","/tools/python"],
  "/tools/fluid":["/tools/coolprop","/engineering/resistance"],
  "/tools/python":["/tools/coolprop","/tools/fluid"],
  "/tools/periodic":["/tools/crystal","/tools/chemistry-editor"],
  "/tools/crystal":["/tools/periodic"],
  "/tools/chemistry-editor":["/tools/periodic"],
  "/tools/model-inspector":["/engineering/cad","/engineering/hydro"],
  "/engineering/cad":["/tools/model-inspector","/engineering/gerber","/engineering/kisssoft"],
  "/engineering/gerber":["/engineering/cad"],
  "/engineering/kisssoft":["/engineering/cad"]
};

// Work areas that fill the screen, overviews and the dive pages get nothing at the bottom.
const PAGE=/^\/(?:projects\/[^/]+|tools\/(?!vault$)[^/]+|engineering\/(?:gerber|kisssoft)(?:\/[a-z0-9-]+)?|courses\/\d+\/[^/]+(?:\/section\/\d+)?|study\/\d+\/[^/]+(?:\/section\/\d+)?)$/;
const OTHER={
  "/courses":{title:"Studier",text:"Øvinger, notater og quiz fra fagene mine."},
  "/diverse/diving":{title:"Dykkekart",text:"Dykkesteder på kartet."}
};

export function nextPages(path,catalogue,{allows=()=>true}={}){
  if(!PAGE.test(String(path)))return [];
  const id=catalogue.idFor(path);
  if(!id)return [];
  const found=[],seen=new Set([catalogue.entry(id).route]);
  const add=(route,override)=>{
    if(found.length>=3||!route||seen.has(route)||!allows(route))return;
    const target=catalogue.idFor(route),item=target?catalogue.entry(target):OTHER[route];
    if(!item||seen.has(item.route||route))return;
    seen.add(route);
    found.push({route,title:item.title,text:item.text,...override});
  };
  const courses=catalogue.semesters.flatMap(semester=>(semester.courses||[]).map(course=>({semester,course,
    route:"/courses/"+semester.id+"/"+encodeURIComponent(course.code)})));
  const key=id.slice(2);

  if(id.startsWith("p:")){
    const project=catalogue.projects.find(item=>item.slug===key);
    if(/^\/(?:tools\/|courses$|diverse\/diving$)/.test(project.demoRoute||""))add(project.demoRoute);
    (PROJECT_LINKS[key]||[]).forEach(route=>add(route));
    // Then the next project of the same kind, so a new project also leads somewhere.
    const at=catalogue.projects.indexOf(project),after=[...catalogue.projects.slice(at+1),...catalogue.projects.slice(0,at)];
    const next=[...after.filter(item=>item.type===project.type),...after.filter(item=>item.type!==project.type)]
      .find(item=>!seen.has("/projects/"+encodeURIComponent(item.slug)));
    if(next&&found.length<3)add("/projects/"+encodeURIComponent(next.slug));
  }else if(id.startsWith("t:")){
    const links=TOOL_LINKS[key]||[];
    add(links[0]);
    const project=catalogue.projects.find(item=>item.demoRoute===key)||
      catalogue.projects.find(item=>(PROJECT_LINKS[item.slug]||[]).some(route=>catalogue.idFor(route)===id));
    if(project)add("/projects/"+encodeURIComponent(project.slug));
    const wanted=Object.keys(COURSE_TOOLS).filter(code=>COURSE_TOOLS[code].includes(key))
      .sort((a,b)=>COURSE_TOOLS[a].indexOf(key)-COURSE_TOOLS[b].indexOf(key));
    for(const code of wanted){
      const hit=courses.find(item=>item.course.code===code);
      if(hit){add(hit.route);break}
    }
    links.slice(1).forEach(route=>add(route));
    // A tool without relations leads to another one of its group.
    if(!found.length){
      const own=catalogue.tools.find(tool=>tool.route===key);
      catalogue.tools.filter(tool=>tool.category===own.category).forEach(tool=>add(tool.route));
    }
  }else if(id.startsWith("c:")){
    const {semester,course}=catalogue.course(key);
    (COURSE_TOOLS[course.code]||[]).forEach(route=>add(route));
    const quiz=course.resources.findIndex(resource=>String(resource.kind).toUpperCase()==="QUIZ");
    if(quiz>=0)add("/viewer/"+semester.id+"/"+encodeURIComponent(course.code)+"/"+quiz,{title:"Quiz",text:"Øv på "+course.title+"."});
    if(!(COURSE_TOOLS[course.code]||[]).length&&course.resources.some(resource=>String(resource.kind).toUpperCase()==="PY"))add("/tools/python");
    if(found.length<2){
      const list=semester.courses,next=list[(list.indexOf(course)+1)%list.length];
      add("/courses/"+semester.id+"/"+encodeURIComponent(next.code));
    }
  }
  return found;
}
