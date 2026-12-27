let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789")
      .then(module=>module.default||module);
  }
  return promise;
}
