import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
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
