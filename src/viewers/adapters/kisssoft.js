import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=2c54e0be9144ca56f8c6f8a070854553875cc81d";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=2c54e0be9144ca56f8c6f8a070854553875cc81d";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=2c54e0be9144ca56f8c6f8a070854553875cc81d";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=2c54e0be9144ca56f8c6f8a070854553875cc81d";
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
