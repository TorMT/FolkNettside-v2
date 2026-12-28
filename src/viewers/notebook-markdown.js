import {escapeHTML} from "./utils.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {pythonHighlightedLines} from "./python-syntax.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {protectMath} from "./math-text.js?v=71310071537ab16ed64798d79eac7598647afd19";

function renderInline(text,imageURL){
 const parts=String(text).split(/(\u0060[^\u0060\n]+\u0060)/g);
 return parts.map(part=>{
   if(part.startsWith("\u0060")&&part.endsWith("\u0060"))
     return "<code>"+escapeHTML(part.slice(1,-1))+"</code>";
   // Images are pulled out first, so the link rule below never sees them.
   const images=[];
   const marked=part.replace(/!\[([^\]]*)\]\(([^\s<>"')]+)\)/g,(all,alt,target)=>{
     const src=imageURL?.(target);
     if(!src)return alt;
     images.push('<img src="'+escapeHTML(src)+'" alt="'+escapeHTML(alt)+'">');
     return "\u0002"+(images.length-1)+"\u0002";
   });
   let html=escapeHTML(marked);
   // Links are opt-in for http(s) only. Never trust notebook Markdown as HTML.
   html=html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s<>"']+)\)/g,
     (_,title,url)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+"</a>");
   html=html.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>")
     .replace(/__([^_\n]+)__/g,"<strong>$1</strong>")
     .replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>")
     .replace(/~~([^~\n]+)~~/g,"<del>$1</del>");
   return html.replace(/\u0002(\d+)\u0002/g,(all,n)=>images[Number(n)]??"");
 }).join("");
}
const tableCells=line=>line.trim().replace(/^\|/,"").replace(/\|$/,"").split(/(?<!\\)\|/).map(cell=>cell.trim().replace(/\\\|/g,"|"));
const isTableRule=line=>/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line)&&line.includes("-")&&line.includes("|");

/** Keep formulas in the ordinary text safe from the Markdown rules; code blocks stay as written. */
function protectOutsideFences(text,katex){
 const restores=[];
 const out=text.split(/(^[ \t]*\u0060{3}[\s\S]*?(?:^[ \t]*\u0060{3}[ \t]*$|(?![\s\S])))/m).map((part,index)=>{
   if(index%2)return part;
   const result=protectMath(part,katex);
   // Placeholders are numbered per part, so the part number keeps them unique.
   restores.push(result.restore);
   return result.text.replace(/\u0001(\d+)\u0001/g,"\u0001"+(restores.length-1)+"_$1\u0001");
 }).join("");
 return {text:out,restore:html=>html.replace(/\u0001(\d+)_(\d+)\u0001/g,
   (all,part,n)=>restores[Number(part)]("\u0001"+n+"\u0001"))};
}

/** Minimal safe notebook Markdown: headings, lists, tables, inline code, fenced code,
 * emphasis, links, blockquotes and formulas. No arbitrary HTML or scripts; images only
 * from the addresses imageURL() accepts.
 */
export function notebookMarkdownHTML(source,{katex=null,imageURL=null}={}){
 const joined=(Array.isArray(source)?source.join(""):String(source||"")).replace(/\r\n?/g,"\n").replace(/[\u0001\u0002]/g,"");
 const {text,restore}=katex?protectOutsideFences(joined,katex):{text:joined,restore:html=>html};
 const rows=text.split("\n");
 const inline=value=>renderInline(value,imageURL);
 let html="",para=[],list=null,fence=null,code=[],quote=[];
 const flushParagraph=()=>{if(para.length){html+="<p>"+para.map(inline).join(" ")+"</p>";para=[]}};
 const flushList=()=>{if(list){html+="</"+list+">";list=null}};
 const flushQuote=()=>{if(quote.length){html+="<blockquote><p>"+quote.map(inline).join(" ")+"</p></blockquote>";quote=[]}};
 const flushText=()=>{flushParagraph();flushList();flushQuote()};
 const flushCode=()=>{
   const raw=code.join("\n");
   const language=String(fence||"").trim().toLowerCase();
   const highlighted=language==="python"||language==="py"?
     pythonHighlightedLines(raw).join("\n"):escapeHTML(raw);
   html+='<pre class="notebook-fenced-code"><code>'+highlighted+"</code></pre>";
   code=[];fence=null;
 };
 for(let index=0;index<rows.length;index++){
   const line=rows[index];
   if(fence!==null){
     if(/^\s*\u0060{3}\s*$/.test(line)){flushCode();continue}
     code.push(line);continue;
   }
   const start=line.match(/^\s*\u0060{3}\s*([\w+-]*)\s*$/);
   if(start){flushText();fence=start[1];code=[];continue}
   if(!line.trim()){flushText();continue}
   if(line.includes("|")&&isTableRule(rows[index+1]||"")){
     flushText();
     const head=tableCells(line);
     html+='<div class="md-table"><table class="data-table"><thead><tr>'+head.map(cell=>"<th>"+inline(cell)+"</th>").join("")+"</tr></thead><tbody>";
     for(index+=2;index<rows.length&&rows[index].includes("|");index++){
       const cells=tableCells(rows[index]);
       html+="<tr>"+head.map((_,i)=>"<td>"+inline(cells[i]??"")+"</td>").join("")+"</tr>";
     }
     html+="</tbody></table></div>";index--;continue;
   }
   if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)){flushText();html+="<hr>";continue}
   const header=line.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/);
   if(header){
     flushText();const n=header[1].length;
     html+="<h"+n+">"+inline(header[2])+"</h"+n+">";continue;
   }
   const item=line.match(/^\s*([-*+]|\d+\.)\s+(.+)$/);
   if(item){
     flushParagraph();flushQuote();
     const tag=/^\d/.test(item[1])?"ol":"ul";
     if(list!==tag){flushList();html+="<"+tag+">";list=tag}
     html+="<li>"+inline(item[2])+"</li>";continue;
   }
   if(/^\s*>/.test(line)){
     flushParagraph();flushList();
     quote.push(line.replace(/^\s*>\s?/,""));continue;
   }
   flushList();flushQuote();para.push(line);
 }
 if(fence!==null)flushCode();
 flushText();
 return restore(html)||"<p>Tom tekst.</p>";
}

/** Addresses a course file's Markdown may show pictures from: web, embedded PNG/JPEG, or its own folder. */
export function markdownImageURL(base,attachments=null){
 return target=>{
   if(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(target))return target;
   if(target.startsWith("attachment:")){
     const entry=attachments?.[target.slice(11)];
     const type=entry&&Object.keys(entry).find(key=>/^image\/(png|jpeg|gif)$/.test(key));
     const data=type&&String(Array.isArray(entry[type])?entry[type].join(""):entry[type]).replace(/\s/g,"");
     return data&&/^[A-Za-z0-9+/=]+$/.test(data)?"data:"+type+";base64,"+data:null;
   }
   if(/^https?:\/\//i.test(target))return target;
   if(!base||/^[a-z][a-z0-9+.-]*:/i.test(target)||target.startsWith("/")||target.includes("\\"))return null;
   try{
     const root=new URL(base,globalThis.document?.baseURI||"https://viewer.invalid/");
     const url=new URL(target,root);
     const folder=root.pathname.slice(0,root.pathname.lastIndexOf("/")+1);
     return url.origin===root.origin&&url.pathname.startsWith(folder)?url.href:null;
   }catch{return null}
 };
}
