import {parseKisssoftBuffer} from "../../engineering/kisssoft-core.js?v=b1777c12a4823fdb3995601441498f1b2acf4246";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=b1777c12a4823fdb3995601441498f1b2acf4246";
import {publicKisssoftRelayURL} from "../ntnu-kisssoft-proxy.js?v=b1777c12a4823fdb3995601441498f1b2acf4246";
import {kisssoftSummary,mountKisssoftVisual,bindKisssoftParameterSearch} from "../../engineering/kisssoft-tool.js?v=b1777c12a4823fdb3995601441498f1b2acf4246";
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
