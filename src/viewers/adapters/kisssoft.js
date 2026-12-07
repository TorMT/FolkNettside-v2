import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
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
