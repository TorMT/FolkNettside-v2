// highlight.js 11.11.1 with the common languages and those used in the courses, served from this site.
// Python and notebooks use the built-in lexer.
let promise;
export function getHighlighter(){
 if(!promise)promise=import("./highlight/highlight.min.mjs").then(module=>module.default).catch(error=>{
   promise=null; // Permit retry if network availability changes.
   throw error;
 });
 return promise;
}
