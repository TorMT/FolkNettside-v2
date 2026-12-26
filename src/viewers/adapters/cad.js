import {parseCADBuffer} from "../../model/parsers/cad-runtime.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
import {renderModelWorkbench} from "../model-workbench.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
import {extension} from "../utils.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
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
