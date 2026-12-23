import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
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
