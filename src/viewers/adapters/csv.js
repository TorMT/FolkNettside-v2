import {escapeHTML,fetchText} from "../utils.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {createDomFinder} from "../dom-search.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {detectCSVDelimiter,filterDelimitedRows,parseDelimitedText} from "../csv-core.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {csvTableDisplayLimits} from "../csv-display-limits.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";

export async function render(container,resource){
  const source=await fetchText(publicCodePreviewURL(resource));
  const delimiter=detectCSVDelimiter(source,resource.path);
  const rows=parseDelimitedText(source,delimiter);
  const headers=rows[0]||[];
  const count=Math.max(0,rows.length-1);
  const maxColumns=rows.reduce((largest,row)=>Math.max(largest,row.length),headers.length);
  const visibleColumns=csvTableDisplayLimits(count,maxColumns).columns;
  const header=Array.from({length:visibleColumns},(_,i)=>headers[i]||"Kolonne "+(i+1));
  const rowNumbers=new Map(rows.map((row,index)=>[row,index]));
  container.innerHTML=`<div class="csv-workbench">
    <div class="csv-workbench-toolbar">
      <strong>Tabell</strong>
      <span class="csv-workbench-count" aria-live="polite">${count} rader · ${maxColumns} kolonner · skilletegn ${delimiter==="\t"?"tabulator":escapeHTML(delimiter)}</span>
      <label>Filtrer rader <input type="search" class="csv-filter" placeholder="Søk i cellene"></label>
      <button type="button" class="csv-toggle-raw" aria-pressed="false">Råtekst</button>
    </div>
    <div class="table-wrap csv-workbench-scroll">
      <table class="data-table"><thead><tr><th>#</th>${header.map(col=>`<th>${escapeHTML(col)}</th>`).join("")}</tr></thead>
      <tbody></tbody></table>
      <pre class="csv-source-raw" hidden></pre>
      <p class="csv-no-results" hidden>Ingen rader passer</p>
    </div>
  </div>`;
  const table=container.querySelector("table");
  const tbody=container.querySelector("tbody");
  const input=container.querySelector(".csv-filter");
  const countLabel=container.querySelector(".csv-workbench-count");
  const empty=container.querySelector(".csv-no-results");
  const raw=container.querySelector(".csv-source-raw");
  const toggle=container.querySelector(".csv-toggle-raw");
  raw.textContent=source;
  function update(){
    const match=filterDelimitedRows(rows,input.value).slice(1);
    // Bound DOM work; search always covers the full source and shows count.
    const shown=csvTableDisplayLimits(match.length,maxColumns).rows;
    tbody.innerHTML=match.slice(0,shown).map((row)=>{
      const number=rowNumbers.get(row);
      return `<tr><td>${number}</td>${header.map((_,j)=>`<td>${escapeHTML(row[j]??"")}</td>`).join("")}</tr>`;
    }).join("");
    empty.hidden=raw.hidden===false||match.length!==0;
    countLabel.textContent=`${match.length} / ${count} rader · ${maxColumns} kolonner · skilletegn ${delimiter==="\t"?"tabulator":delimiter}`+
      (match.length>shown?" · viser de første "+shown+" radene":"")+
      (maxColumns>visibleColumns?" · viser de første "+visibleColumns+" kolonnene (råtekst har alle)":"");
  }
  input.addEventListener("input",update);
  toggle.addEventListener("click",()=>{
    const showing=raw.hidden;
    raw.hidden=!showing;table.hidden=showing;empty.hidden=showing||tbody.children.length!==0;
    toggle.textContent=showing?"Tabell":"Råtekst";
    toggle.setAttribute("aria-pressed",String(showing));
  });
  update();
  return {info:`${count} rader · ${maxColumns} kolonner`,
    actions:{find:createDomFinder(container)}};
}
