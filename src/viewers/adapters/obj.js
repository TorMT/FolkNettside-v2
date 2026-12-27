import {modelDocumentFromThree} from "../three-model-import.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {renderModelWorkbench} from "../model-workbench.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {escapeHTML} from "../utils.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
export async function render(container,resource){
  const url=resource.path||resource.url;
  const response=await fetch(url);
  if(!response.ok)throw new Error("Kunne ikke hente OBJ-filen (HTTP "+response.status+").");
  if(Number(response.headers.get("content-length"))>30_000_000)
    throw new Error("OBJ-filen er større enn 30 MB og kan ikke vises her.");
  const text=await response.text();
  if(text.length>30_000_000)throw new Error("OBJ-filen er større enn 30 MB og kan ikke vises her.");
  const {OBJLoader}=await import("../../vendor/three/three-full.min.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75");
  const obj=new OBJLoader().parse(text);
  container.innerHTML=`<section class="obj-viewer">
    <div class="obj-viewer-units">
      <strong>OBJ-filer har ingen måleenhet</strong>
      <label>Tolk tallene som
        <select data-obj-unit>
          <option value="millimeter">millimeter</option>
          <option value="centimeter">centimeter</option>
          <option value="meter" selected>meter (antatt)</option>
          <option value="inch">tommer</option>
          <option value="foot">fot</option>
        </select>
      </label>
      <span role="status">Kun visning. Kontroller enheten før du regner på modellen.</span>
    </div>
    <div class="obj-viewer-scene" data-obj-scene></div>
  </section>`;
  const host=container.querySelector("[data-obj-scene]");
  const picker=container.querySelector("[data-obj-unit]");
  let current=null,generation=0;
  async function reload(){
    const token=++generation;
    current?.cleanup?.();current=null;
    const model=modelDocumentFromThree({
      scene:obj,name:resource.label||resource.name||"OBJ model",
      format:"OBJ",unit:picker.value
    });
    const view=await renderModelWorkbench(host,model);
    if(token!==generation){view.cleanup?.();return}
    current=view;
    container.querySelector(".obj-viewer-units [role=status]").textContent=
      model.components.length+(model.components.length===1?" del":" deler")+" · enhet: "+picker.selectedOptions[0].textContent+
      ". Kun visning, ikke kontrollert for styrke eller Hydro.";
  }
  await reload();
  picker.addEventListener("change",()=>reload().catch(error=>{
    host.innerHTML="Kunne ikke vise OBJ-filen: "+escapeHTML(error?.message||error);
  }));
  return {
    info:"OBJ",
    actions:{
      fit(){current?.actions?.fit?.()},
      resetZoom(){current?.actions?.resetZoom?.()}
    },
    cleanup(){generation++;current?.cleanup?.()}
  };
}
