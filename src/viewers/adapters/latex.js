import {escapeHTML,fetchText} from "../utils.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {getKaTeX} from "../../vendor/katex.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {createDomFinder} from "../dom-search.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {latexBlocks,latexSectionTitle} from "../latex-core.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {simpleLatexMathHTML} from "../latex-native.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";

function textNodes(input){
 return input.split(/\n/).map(line=>{
   const section=latexSectionTitle(line);
   if(section)return "<h"+section.level+">"+escapeHTML(section.title)+"</h"+section.level+">";
   const trimmed=line.trim();
   if(!trimmed)return "";
   return "<p>"+escapeHTML(trimmed)+"</p>";
 }).join("");
}
export function latexPreviewHTML(source,katex=null){
 const nodes=[];
 for(const block of latexBlocks(source)){
   if(block.kind==="text"){nodes.push(textNodes(block.source));continue}
   if(katex){
     try{
       nodes.push('<span class="latex-math '+(block.display?"latex-math-display":"latex-math-inline")+
         '">'+katex.renderToString(block.source,{
           displayMode:block.display,throwOnError:true,
           trust:false,maxExpand:1000,strict:"ignore"
         })+"</span>");
       continue;
     }catch(error){
       nodes.push('<p class="muted">Ligningen kunne ikke vises. LaTeX-koden:</p>');
     }
   }
   // Readable, safe fallback if a CDN is blocked/offline or TeX uses an
   // unsupported package. Never show an empty preview.
   nodes.push('<span class="latex-math-fallback">'+simpleLatexMathHTML(block.source)+"</span>");
 }
 return nodes.join("")||'<p>Fant ikke noe innhold i LaTeX-dokumentet.</p>';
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
