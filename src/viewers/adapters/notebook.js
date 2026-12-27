import {pythonSourceURL} from "../python-source.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {escapeHTML,fetchJSON} from "../utils.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {publicCodePreviewURL,publicCodeRelayURL,publicCodeSiblingFiles} from "../ntnu-public-code.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {addFilesControl} from "../python-add-files.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {createDomFinder} from "../dom-search.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {mountPythonCodeCell} from "../python-code-cell.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {createPythonSession} from "../python-session.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {notebookMarkdownHTML,markdownImageURL} from "../notebook-markdown.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {getKaTeX} from "../../vendor/katex.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {notebookPreviewCells,notebookSavedOutputs,limitedNotebookText,notebookPNGData} from "../notebook-preview-limits.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";

export const cellText=value=>Array.isArray(value)?value.join(""):String(value||"");
export function renderNotebookOutput(output={}){
  const candidate=output?.text||output?.data?.["text/plain"];
  const {text:stdout,truncated}=limitedNotebookText(candidate);
  const {data:image,omitted:imageOmitted}=notebookPNGData(output?.data?.["image/png"]);
  let html=stdout?`<pre class="notebook-saved-output">${escapeHTML(stdout)}</pre>`:"";
  if(truncated)html+='<p class="muted notebook-output-truncated" role="note">Lagret tekst er forkortet; åpne originalfilen for å se alt.</p>';
  if(image)html+=`<img class="notebook-saved-plot" src="data:image/png;base64,${image}" alt="Lagret figur">`;
  else if(imageOmitted)html+='<p class="muted notebook-output-truncated" role="note">En stor figur er utelatt; åpne originalfilen.</p>';
  if(output?.ename||output?.evalue){
    const detail=limitedNotebookText(String(output.ename||"Feil")+": "+String(output.evalue||""));
    html+=`<pre class="notebook-saved-error">${escapeHTML(detail.text)}</pre>`;
    if(detail.truncated)html+='<p class="muted notebook-output-truncated" role="note">Lagret feilmelding er forkortet.</p>';
  }
  return html;
}
/** Jupyter's own commands (%matplotlib inline, !pip install) are not Python. Lines keep their numbers. */
export function withoutMagics(source){
  let quote="";
  return String(source).split("\n").map(line=>{
    const inText=quote;
    for(const mark of line.match(/"""|'''/g)||[])quote=quote?(quote===mark?"":quote):mark;
    if(inText)return line;
    const timed=/^(\s*)%(?:time|timeit)\s+(?:-\S+\s+(?:\d+\s+)?)*(\S.*)$/.exec(line);
    if(timed)return timed[1]+timed[2];
    return line.replace(/^(\s*)(?:%%?[a-z_]\w*|!)(?=\s|\S|$).*$/i,"$1pass  # $&").replace(/# \s*/,"# ");
  }).join("\n");
}
export function renderMarkdownCell(source,options){
  return notebookMarkdownHTML(cellText(source),options);
}
export async function render(container,resource,{sessionFactory=createPythonSession}={}){
  const notebook=await fetchJSON(publicCodePreviewURL(resource));
  // Formulas stay readable as source if the renderer cannot be loaded.
  const katex=await getKaTeX().catch(()=>null);
  const preview=notebookPreviewCells(notebook.cells);
  const cells=preview.items;
  const session=sessionFactory(),editable=[];
  const siblingRelayURL=publicCodeRelayURL(resource);
  const siblingFiles=resource.siblingFiles||publicCodeSiblingFiles(resource);
  let stopped=false,busy=false,disposed=false;
  container.innerHTML=`<section class="python-workbench notebook-workbench">
    <div class="python-workbench-head">
      <div><strong>Jupyter notebook</strong><p>${preview.total} celler · viser ${cells.length} · du kan endre og kjøre kodecellene</p></div>
      <div class="python-workbench-actions">
        <button type="button" data-nb-run-all>Kjør alle</button>
        <button type="button" data-nb-stop>Stopp</button>
        <button type="button" data-nb-reset>Start Python på nytt</button>
        <button type="button" data-nb-collapse aria-expanded="true">Skjul kode</button>
        <label class="python-upload-label">Legg til filer<input data-nb-files type="file" multiple hidden></label>
        <span class="python-files-status" role="status"></span>
      </div>
    </div>
    <label class="python-stdin-label">Svar til input() (ett svar per linje)
      <textarea data-nb-stdin spellcheck="false" rows="2" placeholder="Valgfritt, til neste kodecelle"></textarea>
    </label>
    ${preview.omitted?'<p class="python-runtime-notice notebook-output-truncated" role="status">Viser bare de første '+cells.length+' cellene ('+preview.omitted+' utelatt). Åpne originalfilen for å se alt.</p>':""}
    <div class="notebook-cells"></div>
    <p class="python-runtime-notice">Koden kjører i nettleseren, og bare når du ber om det. Kjør bare kode du stoler på.</p>
  </section>`;
  const wrap=container.querySelector(".notebook-cells");
  const runAll=container.querySelector("[data-nb-run-all]");
  const stop=container.querySelector("[data-nb-stop]");
  const collapse=container.querySelector("[data-nb-collapse]");
  function toggle(running){
    busy=running;runAll.disabled=running;
    for(const {cell} of editable)cell.setRunning(running);
  }
  let current=null;
  function halt(){
    const running=busy?current:null;
    stopped=true;session.stop();toggle(false);
    running?.setStatus("Stoppet · Python er startet på nytt");
  }
  async function execute(entry){
    if(disposed||stopped)return;
    current=entry.cell;
    entry.cell.setStatus("Kjører …");
    try{
      const result=await session.run(withoutMagics(entry.cell.getSource()),{
        status:s=>entry.cell.setStatus(s),
        stdin:container.querySelector("[data-nb-stdin]")?.value||"",
        sourceURL:siblingRelayURL?resource.url:pythonSourceURL(resource,document.baseURI),
        siblingRelayURL:siblingRelayURL||"",siblingFiles,
        onOutput:output=>entry.cell.pushOutput(output)
      });
      if(!disposed&&!stopped)entry.cell.showOutput(result);
    }catch(error){
      if(!stopped&&!disposed)entry.cell.showOutput({error:String(error?.message||error),
        stdout:error.stdout,stderr:error.stderr||String(error?.message||error)});
      if(!stopped)throw error;
    }
  }
  for(let i=0;i<cells.length;i++){
    const data=cells[i]&&typeof cells[i]==="object"?cells[i]:{},section=document.createElement("section");
    section.className="notebook-entry nb-cell";section.dataset.cellIndex=String(i);
    const title=document.createElement("div");title.className="nb-kind";
    title.textContent=({code:"Kode",markdown:"Tekst"}[data.cell_type]||"Celle")+" · celle "+(i+1);
    section.append(title);
    const body=document.createElement("div");body.className="notebook-entry-body";
    section.append(body);wrap.append(section);
    if(data.cell_type==="code"){
      const cell=mountPythonCodeCell(body,{
        source:cellText(data.source),
        title:"In ["+(Number.isInteger(data.execution_count)?data.execution_count:i+1)+"]",
        maxEditorHeight:360,
        onRun:async self=>{
          if(busy)return;stopped=false;toggle(true);
          try{await execute({cell:self})}
          catch{/* output already reported to this cell */}
          finally{toggle(false)}
        },
        onStop:halt
      });
      if(Array.isArray(data.outputs)&&data.outputs.length){
        const previewOutputs=notebookSavedOutputs(data.outputs);
        const saved=document.createElement("section");saved.className="notebook-saved";
        saved.innerHTML='<div class="python-output-label">Lagret resultat</div>'+
          previewOutputs.items.map(renderNotebookOutput).join("")+
          (previewOutputs.omitted?'<p class="muted notebook-output-truncated" role="note">'+previewOutputs.omitted+' lagrede resultater er utelatt. Åpne originalfilen for å se alle.</p>':"");
        body.append(saved);
      }
      editable.push({cell,index:i});
    }else if(data.cell_type==="markdown"){
      body.className+=" notebook-markdown";
      body.innerHTML=renderMarkdownCell(data.source,{katex,imageURL:markdownImageURL(publicCodePreviewURL(resource),data.attachments)});
    }else{
      const pre=document.createElement("pre");pre.textContent=cellText(data.source);body.append(pre);
    }
  }
  const fileStatus=container.querySelector(".python-files-status");
  addFilesControl(container.querySelector("[data-nb-files]"),{session,
    onAdded:count=>{fileStatus.textContent=count+" filer lagt til"},
    onFailed:message=>{fileStatus.textContent=message}
  });
  collapse?.addEventListener("click",()=>{
    const collapsed=collapse.getAttribute("aria-expanded")==="true";
    collapse.setAttribute("aria-expanded",String(!collapsed));
    collapse.textContent=collapsed?"Vis kode":"Skjul kode";
    wrap.classList.toggle("notebook-code-collapsed",collapsed);
  });
  runAll.addEventListener("click",async()=>{
    if(busy)return;stopped=false;toggle(true);
    try{
      for(const entry of editable){
        if(disposed||stopped)break;
        await execute(entry);
      }
    }catch{/* stop at failed cell; preserve traceback and previous output */}
    finally{toggle(false)}
  });
  stop.addEventListener("click",halt);
  container.querySelector("[data-nb-reset]").addEventListener("click",()=>{
    stopped=true;session.stop();toggle(false);
    for(const {cell} of editable)cell.setStatus("Python er startet på nytt");
  });
  return {info:preview.total+" celler · "+editable.length+" kan kjøres"+
      (preview.omitted?" · "+preview.omitted+" utelatt":""),
    cleanup:()=>{disposed=true;stopped=true;editable.forEach(x=>x.cell.dispose());session.dispose()},
    actions:{find:createDomFinder(container)}
  };
}
