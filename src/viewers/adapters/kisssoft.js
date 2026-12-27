import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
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
 return {info:model.format+" · "+model.moduleCode+" · forhåndsvisning av verdiene i filen",cleanup};
}
