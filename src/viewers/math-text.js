// Safe text with LaTeX formulas: only the formulas become markup (through KaTeX).
import {escapeHTML} from "./utils.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

// Inline code comes first so that a "$" inside it is left alone.
const TOKEN=/(`[^`\n]+`)|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\\$\p{L}\p{N}])\$(?![\s$])((?:\\\$|[^$\n])+?)(?<![\s\\])\$(?![\p{L}\p{N}])/gu;

export function mathHTML(source,katex,display=false){
  if(!katex)return escapeHTML(display?"$$"+source+"$$":"$"+source+"$");
  try{
    return katex.renderToString(source,{displayMode:display,throwOnError:false,
      trust:false,strict:"ignore",maxExpand:1000});
  }catch{return escapeHTML("$"+source+"$")}
}

/** Swap every formula for a placeholder, so other formatting cannot touch it. */
export function protectMath(text,katex){
  const parts=[];
  const out=String(text??"").replace(/\u0001/g,"").replace(TOKEN,(all,code,dollars,bracket,paren,inline)=>{
    if(code)return code;
    const display=dollars??bracket;
    parts.push(mathHTML((display??paren??inline).trim(),katex,display!==undefined));
    return "\u0001"+(parts.length-1)+"\u0001";
  });
  return {text:out,restore:html=>html.replace(/\u0001(\d+)\u0001/g,(all,n)=>parts[Number(n)]??"")};
}

export function mathTextHTML(text,katex){
  const {text:plain,restore}=protectMath(text,katex);
  return restore(escapeHTML(plain));
}

export const hasMath=text=>{TOKEN.lastIndex=0;return [...String(text??"").matchAll(TOKEN)].some(match=>!match[1])};
