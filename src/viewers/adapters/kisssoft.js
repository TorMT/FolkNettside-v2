import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
export async function render(container,resource){
 // NTNU original stays in resource.url; an explicitly selected local
 // copy lives at resource.path and must take precedence for preview bytes.
 const source=previewContentURL(resource);
 const relay=publicKisssoftRelayURL(resource);
 const data=await fetchBoundedBuffer(relay||source,{maxBytes:12_000_000});
 const model=parseKisssoftBuffer(data,resource.name||source);
 container.innerHTML=kisssoftSummary(model);
 bindKisssoftParameterSearch(container,model);
 const cleanup=await mountKisssoftVisual(container,model);
 return {info:model.format+" · "+model.moduleCode+" · imported parameter preview",cleanup};
}
