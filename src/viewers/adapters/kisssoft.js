import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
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
