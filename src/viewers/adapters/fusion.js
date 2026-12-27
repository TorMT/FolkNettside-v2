import {renderFusionPackage} from "../fusion-package-view.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {extension,previewContentURL} from "../utils.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";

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
