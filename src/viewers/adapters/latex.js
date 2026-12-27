import {escapeHTML,fetchText} from "../utils.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {getKaTeX} from "../../vendor/katex.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {createDomFinder} from "../dom-search.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {latexBlocks} from "../latex-core.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {latexTextHTML,latexArgument,stripLatexComments} from "../latex-html.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {simpleLatexMathHTML} from "../latex-native.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";

export function latexPreviewHTML(source,katex=null){
 const parts=[];
 // Formulas are swapped for placeholders, so an inline formula stays on its own text line.
 let text="";
// Listings are set aside first, so that "%", "$" and commands in them stay as written.
 const clean=String(source).replace(/[\u0001-\u0004]/g,"")
   .replace(/\\begin\s*\{(verbatim|lstlisting|minted)\*?\}(?:\[[^\]]*\])?(?:\{[^}]*\})?\n?([\s\S]*?)\\end\s*\{\1\*?\}/g,
     (all,env,code)=>"\n\n\u0001"+(parts.push("<pre>"+escapeHTML(code)+"</pre>")-1)+"\u0001\n\n");
 const bare=stripLatexComments(clean);
 for(const block of latexBlocks(bare)){
   if(block.kind==="text"){text+=block.source;continue}
   let html=null,note="";
   if(katex){
     try{
       html='<span class="latex-math '+(block.display?"latex-math-display":"latex-math-inline")+
         '">'+katex.renderToString(block.source,{
           displayMode:block.display,throwOnError:true,
           trust:false,maxExpand:1000,strict:"ignore"
         })+"</span>";
     }catch(error){
       note='<span class="muted">Ligningen kunne ikke vises. LaTeX-koden: </span>';
     }
   }
   // Readable, safe fallback if the renderer is unavailable or TeX uses an
   // unsupported package. Never show an empty preview.
   html??=note+'<span class="latex-math-fallback">'+simpleLatexMathHTML(block.source)+"</span>";
   const mark="\u0001"+(parts.push(html)-1)+"\u0001";
   text+=block.display?"\n"+mark+"\n":mark;
 }
 const out=latexTextHTML(text,{title:latexArgument(bare,"title"),
   author:latexArgument(bare,"author"),date:latexArgument(bare,"date")});
 return out.replace(/(?:<p[^>]*>)?\u0001(\d+)\u0001(?:<\/p>)?/g,(all,n)=>{
   const html=parts[Number(n)]??"";
   return html.startsWith("<pre>")?html:all.replace("\u0001"+n+"\u0001",()=>html);
 })||'<p>Fant ikke noe innhold i LaTeX-dokumentet.</p>';
}
export async function render(container,resource){
 const source=await fetchText(publicCodePreviewURL(resource));
 let renderer=null,warning="";
 try{renderer=await getKaTeX()}catch{
   warning="Full formelvisning er ikke tilgjengelig. Ligningene vises forenklet; bruk «Vis LaTeX-kode» for hele dokumentet.";
 }
 container.innerHTML='<article class="latex-view">'+
   '<div class="latex-viewer-toolbar"><button class="btn latex-formula-toggle" type="button" aria-pressed="false">Vis LaTeX-kode</button></div>'+
   (warning?'<p class="muted latex-preview-warning" role="status">'+escapeHTML(warning)+'</p>':"")+
   '<div class="latex-rendered" data-latex-preview><h2>'+escapeHTML(resource.label||resource.name||"LaTeX document")+
     '</h2>'+latexPreviewHTML(source,renderer)+'</div>'+
   '<pre data-latex-source hidden>'+escapeHTML(source)+'</pre></article>';
 const toggle=container.querySelector(".latex-formula-toggle");
 toggle.addEventListener("click",()=>{
   const show=toggle.getAttribute("aria-pressed")!=="true";
   toggle.setAttribute("aria-pressed",String(show));
   toggle.textContent=show?"Vis ligningene":"Vis LaTeX-kode";
   container.querySelector("[data-latex-preview]").hidden=show;
   container.querySelector("[data-latex-source]").hidden=!show;
 });
 return {info:renderer?"LaTeX":"LaTeX · forenklet formelvisning",
   actions:{find:createDomFinder(container)}};
}
