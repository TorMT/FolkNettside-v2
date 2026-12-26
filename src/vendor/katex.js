// KaTeX 0.16.11, served from this site. The style sheet loads together with the renderer.
let promise;
async function load(){
 // The ES module has only a default export.
 const module=(await import("./katex/katex.min.mjs")).default;
 if(!document.querySelector("link[data-v2-katex]")){
   const link=document.createElement("link");
   link.rel="stylesheet";link.href=new URL("./katex/katex.min.css",import.meta.url).href;
   link.dataset.v2Katex="";
   document.head.append(link);
 }
 return module;
}
export function getKaTeX(){
 if(!promise)promise=load().catch(error=>{promise=null;throw error});
 return promise;
}
