import {renderFusionPackage} from "../fusion-package-view.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {extension,previewContentURL} from "../utils.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

export async function render(container,resource){
 const source=previewContentURL(resource);
 const kind=extension(resource.localPreview===true?resource.name:(source||resource.name));
 if(kind!=="f3d"&&kind!=="f3z")throw Error("Filen er ikke et Fusion-arkiv.");
 container.innerHTML='<div class="viewer-loading">Leser Fusion-arkivet …</div>';
 const response=await fetch(source);
 if(!response.ok)throw Error("Kunne ikke hente Fusion-filen (HTTP "+response.status+").");
 const reported=Number(response.headers.get("content-length"));
 if(reported>55*1024*1024)throw Error("Fusion-filen er større enn 55 MiB og kan ikke vises her.");
 const buffer=await response.arrayBuffer();
 return renderFusionPackage(container,buffer,resource.label||resource.name||"model."+kind);
}
