let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc")
      .then(module=>module.default||module);
  }
  return promise;
}
