import {parseCADBuffer} from "../../model/parsers/cad-runtime.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {renderModelWorkbench} from "../model-workbench.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {extension} from "../utils.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
export async function render(container,resource){
 const source=resource.path||resource.url;
 const kind=extension(source||resource.name);
 const label=resource.label||resource.name||"CAD model";
 container.textContent="Laster CAD-leseren for STEP, IGES og BREP …";
 const resp=await fetch(source);
 if(!resp.ok)throw Error("CAD file HTTP "+resp.status);
 const declared=Number(resp.headers.get("content-length"));
 if(Number.isFinite(declared)&&declared>25*1024*1024)
   throw Error("CAD file exceeds 25 MB browser limit");
 const bytes=await resp.arrayBuffer();
 const model=await parseCADBuffer(bytes,label,{format:kind});
 const viewer=await renderModelWorkbench(container,model);
 return {...viewer,info:kind.toUpperCase()+" · forenklet til mesh · "+model.source.triangles+
   " trekanter · "+model.components.filter(c=>c.geometry).length+" deler (ikke eksakt geometri)"};
}
