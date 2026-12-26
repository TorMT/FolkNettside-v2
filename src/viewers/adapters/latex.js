import {escapeHTML,fetchText} from "../utils.js";
import {publicCodePreviewURL} from "../ntnu-public-code.js";
import {getKaTeX} from "../../vendor/katex.js";
import {createDomFinder} from "../dom-search.js";
import {latexBlocks,latexSectionTitle} from "../latex-core.js";
import {simpleLatexMathHTML} from "../latex-native.js";

// The common text commands of course documents. Anything else stays as written.
function inlineHTML(text){
 let html=escapeHTML(text.replace(/\\%/g,"\u0004").replace(/(^|[^\\])%.*$/,"$1").replace(/\u0004/g,"%")
   .replace(/~/g," ").replace(/\\(?:noindent|centering|newpage|clearpage|maketitle|tableofcontents)\b/g,"")
   .replace(/\\([&_#$])/g,"$1").replace(/\\\\/g," ").replace(/---/g,"—").replace(/--/g,"–"));
 for(const [command,tag] of [["textbf","strong"],["textit","em"],["emph","em"],["texttt","code"],["underline","u"]])
   html=html.replace(new RegExp("\\\\"+command+"\\{([^{}]*)\\}","g"),"<"+tag+">$1</"+tag+">");
 return html;
}
function textNodes(input,state){
 return input.split(/\n/).map(line=>{
   const section=latexSectionTitle(line);
   if(section)return "<h"+section.level+">"+inlineHTML(section.title)+"</h"+section.level+">";
   const trimmed=line.trim();
   if(!trimmed)return "";
   const list=trimmed.match(/^\\(begin|end)\{(itemize|enumerate)\}$/);
   if(list){
     const tag=list[2]==="itemize"?"ul":"ol";
     if(list[1]==="begin"){state.lists.push(tag);return "<"+tag+">"}
     return state.lists.pop()?"</"+tag+">":"";
   }
   const item=trimmed.match(/^\\item\b\s*(.*)$/);
   if(item&&state.lists.length)return "<li>"+inlineHTML(item[1])+"</li>";
   const body=inlineHTML(trimmed).trim();
   return body?"<p>"+body+"</p>":"";
 }).join("");
}
export function latexPreviewHTML(source,katex=null){
 const parts=[];
 // Formulas are swapped for placeholders, so an inline formula stays on its own text line.
 let text="";
 for(const block of latexBlocks(source)){
   if(block.kind==="text"){text+=block.source.replace(/[\u0001\u0004]/g,"");continue}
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
 const state={lists:[]};
 let out=textNodes(text,state);
 for(const tag of state.lists.reverse())out+="</"+tag+">";
 return out.replace(/\u0001(\d+)\u0001/g,(all,n)=>parts[Number(n)])||'<p>Fant ikke noe innhold i LaTeX-dokumentet.</p>';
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
