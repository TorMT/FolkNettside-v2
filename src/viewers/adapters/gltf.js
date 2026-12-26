import {getGLTFRuntime} from "../../model/three-runtime.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {modelDocumentFromThree} from "../three-model-import.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {renderModelWorkbench} from "../model-workbench.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
export async function render(container,resource){
  const url=resource.path||resource.url;
  const {GLTFLoader,MeshoptDecoder}=await getGLTFRuntime();
  const loader=new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const model=await loader.loadAsync(url);
  const documentModel=modelDocumentFromThree({
    scene:model.scene,name:resource.label||resource.name||"glTF model",format:"glTF",unit:"meter"
  });
  const viewer=await renderModelWorkbench(container,documentModel);
  return {...viewer,info:"glTF/GLB · "+documentModel.components.length+
    " deler · kun visning, ikke kontrollert for Hydro"};
}
