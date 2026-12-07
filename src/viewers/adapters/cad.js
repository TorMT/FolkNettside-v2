import {parseCADBuffer} from "../../model/parsers/cad-runtime.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {renderModelWorkbench} from "../model-workbench.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {extension} from "../utils.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
export async function render(container,resource){
 const source=resource.path||resource.url;
 const kind=extension(source||resource.name);
 const label=resource.label||resource.name||"CAD model";
 container.textContent="Loading OpenCascade for STEP/IGES/BREP tessellation (locally in browser)…";
 const resp=await fetch(source);
 if(!resp.ok)throw Error("CAD file HTTP "+resp.status);
 const declared=Number(resp.headers.get("content-length"));
 if(Number.isFinite(declared)&&declared>25*1024*1024)
   throw Error("CAD file exceeds 25 MB browser limit");
 const bytes=await resp.arrayBuffer();
 const model=await parseCADBuffer(bytes,label,{format:kind});
 const viewer=await renderModelWorkbench(container,model);
 return {...viewer,info:kind.toUpperCase()+" · OpenCascade tessellation · "+model.source.triangles+
   " triangles · "+model.components.filter(c=>c.geometry).length+" mesh parts (not native B-Rep)"};
}
