let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4")
      .then(module=>module.default||module);
  }
  return promise;
}
