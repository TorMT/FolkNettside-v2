import {escapeHTML} from "./utils.js?v=2de50623495ccb059754474b55a24fd868197ddf";
import {getHighlighter} from "../vendor/highlight.js?v=2de50623495ccb059754474b55a24fd868197ddf";

/*
 * A question may carry its own figure, so no picture file is needed:
 *   "svg":  "<svg viewBox=…>…</svg>"            a drawing, in the colours of the page (currentColor, var(--accent))
 *   "code": "for i in range(3):\n    print(i)"  shown as code ("codeLanguage", python when left out)
 * Quiz files are data from another server, so a drawing is rebuilt from a short list of shapes and
 * properties. Everything else (scripts, links, foreign content, outside addresses) is left out.
 */
const MAX_SVG=200_000,MAX_NODES=4_000,MAX_CODE=20_000;
const SHAPES=new Set("svg g path rect circle ellipse line polyline polygon text tspan defs marker title desc linearGradient radialGradient stop clipPath pattern".split(" "));
const PROPERTIES=new Set(`viewBox preserveAspectRatio x y x1 y1 x2 y2 cx cy r rx ry fx fy width height d points dx dy rotate transform
 fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit
 opacity color font-size font-family font-weight font-style text-anchor dominant-baseline alignment-baseline baseline-shift letter-spacing textLength lengthAdjust
 marker-start marker-mid marker-end markerWidth markerHeight markerUnits refX refY orient id offset stop-color stop-opacity gradientUnits gradientTransform
 patternUnits patternContentUnits patternTransform clipPathUnits clip-path clip-rule vector-effect paint-order`.split(/\s+/));
const NS="http://www.w3.org/2000/svg";
let drawings=0;

/** Only url(#name) inside the drawing itself, and nothing that could load or run. */
export function safeProperty(name,value,prefix=""){
  const text=String(value);
  if(!PROPERTIES.has(name)||text.length>MAX_SVG||/[<>\\]|javascript:|data:|expression\(|@import/i.test(text))return null;
  if(name==="id")return /^[\w.-]{1,80}$/.test(text)?prefix+text:null;
  if(/url\s*\(/i.test(text)){
    const own=/^\s*url\(\s*["']?#([\w.-]{1,80})["']?\s*\)\s*$/.exec(text);
    return own?`url(#${prefix}${own[1]})`:null;
  }
  return text;
}

/** An SVG element built from the text, or null when it is not a usable drawing. */
export function buildSVG(source,label="",{doc=document,Parser=DOMParser}={}){
  if(typeof source!=="string"||source.length>MAX_SVG||!/<svg[\s>]/i.test(source))return null;
  const start=source.search(/<svg[\s>]/i);
  let text=source.slice(start);
  if(!/^<svg[^>]*\sxmlns=/i.test(text))text=text.replace(/^<svg/i,`<svg xmlns="${NS}"`);
  const parsed=new Parser().parseFromString(text,"image/svg+xml"),root=parsed.documentElement;
  if(root?.localName!=="svg"||parsed.getElementsByTagName("parsererror").length)return null;
  const prefix="qf"+(++drawings)+"-";
  let left=MAX_NODES;
  const copy=node=>{
    if(node.namespaceURI!==NS||!SHAPES.has(node.localName)||--left<0)return null;
    const made=doc.createElementNS(NS,node.localName);
    const set=(name,value)=>{const safe=safeProperty(name,value,prefix);if(safe!==null)made.setAttribute(name,safe)};
    for(const {name,value} of node.attributes){
      // Drawing programs often write style="fill:#000;stroke:…"; the same rules apply to each part.
      if(name==="style")for(const part of value.split(";")){const at=part.indexOf(":");if(at>0)set(part.slice(0,at).trim(),part.slice(at+1).trim())}
      else set(name,value);
    }
    for(const child of node.childNodes){
      if(child.nodeType===3)made.append(child.data);
      else if(child.nodeType===1){const inner=copy(child);if(inner)made.append(inner)}
    }
    return made;
  };
  const svg=copy(root);
  if(!svg)return null;
  if(!svg.hasAttribute("viewBox")){
    const width=parseFloat(svg.getAttribute("width")),height=parseFloat(svg.getAttribute("height"));
    if(!(width>0&&height>0))return null;
    svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
  }
  // The page decides the size; the drawing keeps its shape.
  svg.removeAttribute("width");svg.removeAttribute("height");
  const [,,width]=svg.getAttribute("viewBox").trim().split(/[\s,]+/).map(Number);
  svg.setAttribute("style",`--figure-width:${Math.min(Math.max(width||320,320),760)}px`);
  svg.setAttribute("role","img");
  const title=[...svg.children].find(child=>child.localName==="title")?.textContent.trim();
  svg.setAttribute("aria-label",title||label);
  return svg;
}

export const hasFigure=question=>Boolean(question.svg||question.code);

/** The place in the page; fillFigure() puts the drawing or the code there. */
export function figureHTML(question,imageURL,label){
  if(question.svg)return '<figure class="quiz-illustration" data-quiz-figure="svg"></figure>';
  if(question.code)return `<figure class="quiz-illustration quiz-code"><pre tabindex="0" aria-label="${escapeHTML(label)}"><code data-quiz-figure="code">${escapeHTML(question.code.slice(0,MAX_CODE))}</code></pre></figure>`;
  if(!imageURL)return "";
  return `<figure class="quiz-illustration"><img src="${escapeHTML(imageURL)}" alt="${escapeHTML(label)}" loading="lazy"></figure>`;
}

export function fillFigure(root,question,label){
  const place=root.querySelector("[data-quiz-figure]");
  if(place?.dataset.quizFigure==="svg"){
    const svg=buildSVG(question.svg,label);
    if(svg)place.replaceChildren(svg);else place.remove();
  }else if(place){
    void getHighlighter().then(highlighter=>{
      const language=highlighter.getLanguage(question.codeLanguage)?question.codeLanguage:"python";
      place.innerHTML=highlighter.highlight(place.textContent,{language,ignoreIllegals:true}).value;
      place.classList.add("hljs");
    }).catch(()=>{});
  }
  // A picture that is missing on the server leaves no broken frame.
  root.querySelector(".quiz-illustration img")?.addEventListener("error",event=>event.target.closest("figure").remove(),{once:true});
}
