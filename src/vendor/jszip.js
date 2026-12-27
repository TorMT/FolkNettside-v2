let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28")
      .then(module=>module.default||module);
  }
  return promise;
}
