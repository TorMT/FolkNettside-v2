import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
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
