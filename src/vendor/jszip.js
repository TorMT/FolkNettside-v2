let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=b1777c12a4823fdb3995601441498f1b2acf4246")
      .then(module=>module.default||module);
  }
  return promise;
}
