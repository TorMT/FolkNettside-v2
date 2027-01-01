import {escapeHTML,extension,fetchBoundedBuffer,previewContentURL} from "../utils.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {OFFICE_LIMITS,validateOfficeArchive,limitedOfficeXML,assertOfficeWorksheetBounds} from "../office-safety.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {getJSZip} from "../../vendor/jszip.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {spreadsheetCellHTML} from "../xlsx-formulas.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createDomFinder} from "../dom-search.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

function parseXML(text){
  const doc=new DOMParser().parseFromString(text,"application/xml");
  if(doc.querySelector("parsererror")) throw new Error("Filen er skadet og kan ikke leses.");
  return doc;
}

async function loadArchive(path){
  const JSZip=await getJSZip();
  return validateOfficeArchive(await JSZip.loadAsync(await fetchBoundedBuffer(path,{maxBytes:OFFICE_LIMITS.archiveBytes})));
}

function textContent(node){
  return [...node.getElementsByTagNameNS("*","t")].map(n=>n.textContent||"").join("");
}

const attr=(node,name)=>node?[...node.attributes].find(item=>item.localName===name)?.value??null:null;
const childrenOf=(node,name)=>[...(node?.children||[])].filter(child=>child.localName===name);
const childOf=(node,name)=>childrenOf(node,name)[0]||null;

/** Relationship id → path inside the archive, for one part such as "word/document.xml". */
async function relationships(zip,part){
  const slash=part.lastIndexOf("/");
  const entry=zip.file(part.slice(0,slash)+"/_rels/"+part.slice(slash+1)+".rels");
  const map=new Map();
  if(!entry)return map;
  for(const rel of parseXML(await limitedOfficeXML(entry,part+" relationships")).getElementsByTagNameNS("*","Relationship")){
    if(rel.getAttribute("TargetMode")==="External")continue;
    const target=rel.getAttribute("Target")||"";
    const segments=[];
    for(const step of (target.startsWith("/")?target.slice(1):part.slice(0,slash+1)+target).split("/")){
      if(step==="..")segments.pop();else if(step&&step!==".")segments.push(step);
    }
    map.set(rel.getAttribute("Id"),segments.join("/"));
  }
  return map;
}

const PICTURE_TYPES={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",bmp:"image/bmp"};
/** Pictures become blob addresses, released again when the viewer closes. */
function pictureStore(zip){
  const urls=new Map();
  let bytes=0;
  return {
    async url(path){
      if(urls.has(path))return urls.get(path);
      const type=PICTURE_TYPES[extension(path)],entry=type&&zip.file(path);
      const size=entry?._data?.uncompressedSize;
      if(!entry||!(size<=8_000_000)||urls.size>=60||bytes+size>40_000_000)return null;
      bytes+=size;
      const url=URL.createObjectURL(new Blob([await entry.async("uint8array")],{type}));
      urls.set(path,url);
      return url;
    },
    release(){for(const url of urls.values())URL.revokeObjectURL(url)}
  };
}
async function pictureHTML(node,rels,pictures){
  let html="";
  for(const blip of node.getElementsByTagNameNS("*","blip")){
    const path=rels.get(attr(blip,"embed"));
    const url=path&&await pictures.url(path);
    html+=url?`<img class="office-picture" src="${url}" alt="Bilde i dokumentet">`
      :'<p class="muted">[Bilde som ikke kan vises her]</p>';
  }
  return html;
}

async function renderDocx(container,zip){
  const entry=zip.file("word/document.xml");
  if(!entry) throw new Error("Filen mangler selve dokumentet (word/document.xml).");
  const doc=parseXML(await limitedOfficeXML(entry,"DOCX document.xml"));
  if(doc.getElementsByTagNameNS("*","p").length>OFFICE_LIMITS.paragraphs)
    throw Error("Dokumentet har for mange avsnitt til å vises her. Last ned originalen.");
  const rels=await relationships(zip,"word/document.xml"),pictures=pictureStore(zip);
  let count=0;

  // Text, tabs, line breaks, bold and italic of one paragraph, in document order.
  function runsHTML(node){
    let html="";
    for(const child of node.children){
      if(child.localName==="r"){
        const style=childOf(child,"rPr");
        let text="";
        for(const part of child.children){
          if(part.localName==="t")text+=escapeHTML(part.textContent);
          else if(part.localName==="tab")text+="\u2003";
          else if(part.localName==="br"&&attr(part,"type")!=="page")text+="<br>";
        }
        const on=name=>{const mark=childOf(style,name);return mark&&!["0","false","none"].includes(attr(mark,"val"))};
        if(text&&on("b"))text="<strong>"+text+"</strong>";
        if(text&&on("i"))text="<em>"+text+"</em>";
        html+=text;
      }else if(!["pPr","del","instrText"].includes(child.localName))html+=runsHTML(child);
    }
    return html;
  }
  async function blocksHTML(parent){
    let html="",list=false;
    const closeList=()=>{if(list){html+="</ul>";list=false}};
    for(const node of parent.children){
      if(node.localName==="p"){
        const properties=childOf(node,"pPr");
        const style=attr(childOf(properties,"pStyle"),"val")||"";
        const heading=style.match(/^(?:Heading|Overskrift)(\d)/i);
        const level=/^(?:Title|Tittel)$/i.test(style)?1:heading?Math.min(6,Number(heading[1])+1):0;
        const text=runsHTML(node),images=await pictureHTML(node,rels,pictures);
        if(text.trim())count++;
        if(text.trim()&&(childOf(properties,"numPr")||/^(?:List|Liste)/i.test(style))){
          if(!list){html+="<ul>";list=true}
          html+="<li>"+text+"</li>";
        }else{
          closeList();
          if(text.trim())html+=level?`<h${level}>${text}</h${level}>`:`<p>${text}</p>`;
        }
        html+=images;
      }else if(node.localName==="tbl"){
        closeList();
        let rows="";
        for(const row of childrenOf(node,"tr")){
          let cells="";
          for(const cell of childrenOf(row,"tc"))cells+="<td>"+await blocksHTML(cell)+"</td>";
          rows+="<tr>"+cells+"</tr>";
        }
        html+=`<div class="table-wrap"><table class="data-table office-table"><tbody>${rows}</tbody></table></div>`;
      }else if(["sdt","sdtContent","customXml"].includes(node.localName)){
        closeList();
        html+=await blocksHTML(node);
      }
    }
    closeList();
    return html;
  }
  const body=doc.getElementsByTagNameNS("*","body")[0];
  const html=body?await blocksHTML(body):"";
  container.innerHTML=`<article class="office-doc"><div class="office-page">${html||'<p class="muted">Dokumentet er tomt.</p>'}</div></article>`;
  return {info:`DOCX · ${count} avsnitt`,cleanup:pictures.release};
}

function colIndex(reference){
  const letters=(reference.match(/[A-Z]+/i)?.[0]||"A").toUpperCase();
  let value=0;
  for(const char of letters)value=value*26+(char.charCodeAt(0)-64);
  return value-1;
}

async function sharedStrings(zip){
  const entry=zip.file("xl/sharedStrings.xml");
  if(!entry)return[];
  const doc=parseXML(await limitedOfficeXML(entry,"XLSX shared strings"));
  return [...doc.getElementsByTagNameNS("*","si")].map(si=>textContent(si));
}

function cellValue(cell,strings){
  const type=cell.getAttribute("t");
  if(type==="inlineStr")return textContent(cell);
  const value=cell.getElementsByTagNameNS("*","v")[0]?.textContent??"";
  if(type==="s")return strings[Number(value)]??value;
  return value;
}

function sheetCell(cell,strings){
  const formula=cell.getElementsByTagNameNS("*","f")[0];
  return {
    value:cellValue(cell,strings),
    hasFormula:Boolean(formula),
    formula:formula?.textContent||null
  };
}

async function renderXlsx(container,zip){
  const strings=await sharedStrings(zip);
  const worksheetPaths=Object.keys(zip.files)
    .filter(name=>/^xl\/worksheets\/sheet\d+\.xml$/i.test(name))
    .sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  if(!worksheetPaths.length)throw new Error("Arbeidsboken har ingen ark.");
  if(worksheetPaths.length>OFFICE_LIMITS.worksheets)throw Error("Arbeidsboken har for mange ark til å vises her. Last ned originalen.");

  // Tab names and their order come from the workbook itself.
  const named=new Map(),bookEntry=zip.file("xl/workbook.xml");
  if(bookEntry){
    const rels=await relationships(zip,"xl/workbook.xml");
    for(const sheet of parseXML(await limitedOfficeXML(bookEntry,"XLSX workbook")).getElementsByTagNameNS("*","sheet")){
      const path=rels.get(attr(sheet,"id"));
      if(path&&worksheetPaths.includes(path))named.set(path,sheet.getAttribute("name"));
    }
  }
  const sheets=[];
  let formulaCount=0;
  for(const path of [...named.keys(),...worksheetPaths.filter(item=>!named.has(item))]){
    const doc=parseXML(await limitedOfficeXML(zip.file(path),path));
    const sourceRows=[...doc.getElementsByTagNameNS("*","row")];
    if(sourceRows.length>OFFICE_LIMITS.worksheetRows)
      throw Error("XLSX worksheet has too many rows for browser preview.");
    let cells=0,maxColumns=0;
    const rows=[];
    for(const row of sourceRows){
      // Empty rows are not stored in the file; keep them, so cells stay in place.
      const at=Number(row.getAttribute("r"))-1;
      while(rows.length<at&&rows.length<OFFICE_LIMITS.worksheetRows)rows.push([]);
      const values=[];
      for(const cell of row.getElementsByTagNameNS("*","c")){
        cells++;
        if(cells>OFFICE_LIMITS.worksheetCells)
          throw Error("XLSX worksheet has too many cells for browser preview.");
        const column=colIndex(cell.getAttribute("r")||"A1");
        if(column>=OFFICE_LIMITS.worksheetColumns)
          throw Error("XLSX worksheet has too many columns for browser preview.");
        maxColumns=Math.max(maxColumns,column+1);
        const entry=sheetCell(cell,strings);
        if(entry.hasFormula)formulaCount++;
        // A formula without a saved result would otherwise look like an empty cell.
        if(entry.formula&&entry.value==="")entry.value="="+entry.formula;
        values[column]=entry;
      }
      rows.push(values);
    }
    assertOfficeWorksheetBounds({rows:rows.length,columns:maxColumns,cells});
    sheets.push({path,rows,name:named.get(path)||"Ark "+(sheets.length+1)});
  }

  container.innerHTML=`<div class="office-workbook">
    <div class="office-workbook-toolbar"><strong>Excel-arbeidsbok</strong><span>${sheets.length} ark</span>
      ${formulaCount?`<button type="button" class="btn office-formula-toggle" aria-pressed="false">Vis formler (${formulaCount})</button>`
        :'<span class="muted">Ingen formler</span>'}
    </div>
    ${sheets.map((sheet,index)=>{
      const width=Math.max(0,...sheet.rows.map(r=>r.length));
      return `<section class="office-sheet"><h2>${escapeHTML(sheet.name)}</h2><div class="table-wrap"><table class="data-table"><tbody>
        ${sheet.rows.map((row,rowIndex)=>`<tr>${Array.from({length:width},(_,i)=>rowIndex===0?`<th>${spreadsheetCellHTML(row[i])}</th>`:`<td>${spreadsheetCellHTML(row[i])}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div></section>`;
    }).join("")}
  </div>`;
  const toggle=container.querySelector(".office-formula-toggle");
  toggle?.addEventListener("click",()=>{
    const show=toggle.getAttribute("aria-pressed")!=="true";
    toggle.setAttribute("aria-pressed",String(show));
    toggle.textContent=show?"Vis verdier":"Vis formler ("+formulaCount+")";
    for(const span of container.querySelectorAll(".office-cell-value")){
      const hasFormula=span.nextElementSibling?.classList.contains("office-cell-formula");
      span.hidden=show&&hasFormula;
    }
    for(const span of container.querySelectorAll(".office-cell-formula"))span.hidden=!show;
  });
  return {info:`XLSX · ${sheets.length} ark`+(formulaCount?` · ${formulaCount} formelceller (ikke beregnet på nytt)`:"")};
}

async function renderPptx(container,zip){
  let slidePaths=Object.keys(zip.files)
    .filter(name=>/^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  if(!slidePaths.length)throw new Error("Presentasjonen har ingen lysbilder.");
  if(slidePaths.length>OFFICE_LIMITS.slides)throw Error("Presentasjonen har for mange lysbilder til å vises her. Last ned originalen.");
  const presentation=zip.file("ppt/presentation.xml");
  if(presentation){
    const rels=await relationships(zip,"ppt/presentation.xml");
    const ordered=[...parseXML(await limitedOfficeXML(presentation,"PPTX presentation")).getElementsByTagNameNS("*","sldId")]
      .map(slide=>rels.get([...slide.attributes].find(item=>item.localName==="id"&&item.prefix)?.value))
      .filter(path=>path&&slidePaths.includes(path));
    if(ordered.length===slidePaths.length)slidePaths=ordered;
  }
  const pictures=pictureStore(zip),slides=[];
  for(const path of slidePaths){
    const doc=parseXML(await limitedOfficeXML(zip.file(path),path));
    const paragraphs=[...doc.getElementsByTagNameNS("*","p")];
    if(paragraphs.length>OFFICE_LIMITS.paragraphs)throw Error("Et lysbilde har for mye tekst til å vises her.");
    const lines=paragraphs.map(p=>textContent(p).trim()).filter(Boolean);
    slides.push({lines,pictures:await pictureHTML(doc,await relationships(zip,path),pictures)});
  }

  container.innerHTML=`<div class="office-slides">
    ${slides.map((slide,index)=>`<section class="office-slide"><div class="office-slide-number">${index+1}</div>
      ${slide.lines.map((line,i)=>i===0?`<h2>${escapeHTML(line)}</h2>`:`<p>${escapeHTML(line)}</p>`).join("")}${slide.pictures}
    </section>`).join("")}
  </div>`;
  return {info:`PPTX · ${slides.length} lysbilder`,cleanup:pictures.release};
}

export async function render(container,resource){
  const path=previewContentURL(resource);
  const zip=await loadArchive(path);
  const ext=extension(resource.name||path);
  let result;
  if(ext==="docx")result=await renderDocx(container,zip);
  else if(ext==="xlsx")result=await renderXlsx(container,zip);
  else if(ext==="pptx")result=await renderPptx(container,zip);
  else throw new Error(`Office-formatet .${ext} kan ikke vises her.`);
  return {...result,actions:{find:createDomFinder(container)}};
}
