import {pythonSourceURL} from "../python-source.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {addFilesControl} from "../python-add-files.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {pythonDownloadFilename} from "../python-download-name.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {fetchText} from "../utils.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {publicCodePreviewURL,publicCodeRelayURL,publicCodeSiblingFiles} from "../ntnu-public-code.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {mountPythonCodeCell} from "../python-code-cell.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {createPythonSession} from "../python-session.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {createDomFinder} from "../dom-search.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";

export async function render(container,resource,{sessionFactory=createPythonSession}={}){
  const source=resource.sourceText!==undefined?String(resource.sourceText):await fetchText(publicCodePreviewURL(resource));
  const session=sessionFactory();
  const siblingRelayURL=publicCodeRelayURL(resource);
  const siblingFiles=resource.siblingFiles||publicCodeSiblingFiles(resource);
  container.innerHTML=`<section class="python-workbench">
    <div class="python-workbench-head">
      <div class="python-workbench-actions">
        <label class="python-upload-label">Legg til filer<input id="python-local-files" type="file" multiple hidden></label>
        <label class="python-upload-label">Legg til mappe<input id="python-local-folder" type="file" webkitdirectory directory multiple hidden></label>
        <button type="button" id="python-download">Lagre .py</button>
        <button type="button" id="python-open-vscode">VS Code</button>
        <button type="button" id="python-restart">Start Python på nytt</button>
      </div>
    </div>
    <div id="python-script-cell"></div>
    <label class="python-stdin-label">Svar til input() (ett per linje)
      <textarea id="python-stdin" spellcheck="false" rows="2" placeholder="Valgfritt"></textarea>
    </label>
    <details class="python-runtime-notice"><summary>Om kjøringen</summary>
      <p>Koden kjører i nettleseren med Pyodide og lastes ikke opp. Kjør bare kode du stoler på, for dette er ikke en sikkerhetssandkasse.
      Python-filer og data i samme mappe lastes automatisk (fra NTNU bare når den offentlige videresendingen er tilgjengelig). Andre filer og mapper med pakker kan du legge til selv.
      plt.show() vises rett under koden. Noen pakker krever nettilgang.</p></details>
  </section>`;
  const host=container.querySelector("#python-script-cell");
  let stopped=false;
  const cell=mountPythonCodeCell(host,{
    source,title:resource.label||resource.name||"Python script",
    onRun:async api=>{
      stopped=false;
      api.setRunning(true);
      try{
        const value=await session.run(api.getSource(),{
          status:message=>api.setStatus(message),
          stdin:container.querySelector("#python-stdin").value,
          sourceURL:siblingRelayURL?resource.url:pythonSourceURL(resource,document.baseURI),
          siblingRelayURL:siblingRelayURL||"",siblingFiles,
          onOutput:output=>api.pushOutput(output)
        });
        api.showOutput(value);
      }catch(error){
        const message=String(error?.message||error);
        // A stopped run is not a failed one: the stop message stays.
        if(!stopped)api.showOutput({error:message,stdout:error.stdout||"",stderr:error.stderr||message});
      }
      finally{api.setRunning(false)}
    },
    onStop:api=>{
      stopped=true;session.stop();
      api.showOutput({stdout:"Kjøringen ble stoppet."});
      api.setRunning(false);api.setStatus("Stoppet. Python er startet på nytt.");
    }
  });
  container.querySelector("#python-open-vscode").addEventListener("click",()=>{
    const target=resource.path||resource.url;
    const url=target?"https://vscode.dev/?url="+encodeURIComponent(
      new URL(target,location.href).href):"https://vscode.dev/";
    window.open(url,"_blank","noopener");
  });
  container.querySelector("#python-download").addEventListener("click",()=>{
    const blob=new Blob([cell.getSource()],{type:"text/x-python;charset=utf-8"});
    const url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download=pythonDownloadFilename(resource.name);
    link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
  });
  if(resource.initialEdit)host.querySelector("[data-py-edit]")?.click();
  const localFiles=container.querySelector("#python-local-files");
  const fileStatus=document.createElement("span");
  fileStatus.className="python-files-status";
  localFiles.closest("label").append(fileStatus);
  const localFolder=container.querySelector("#python-local-folder");
  const added={
    onAdded:count=>{fileStatus.textContent=count+" filer lagt til";cell.setStatus("Filene er klare")},
    onFailed:message=>{fileStatus.textContent=message;cell.setStatus("Kunne ikke lese filene")}
  };
  addFilesControl(localFiles,{session,...added});
  addFilesControl(localFolder,{session,folder:true,...added});
  container.querySelector("#python-restart").addEventListener("click",()=>{
    session.stop();cell.setStatus("Python er startet på nytt");cell.setRunning(false);
  });
  return {info:"Python · "+source.split("\n").length+" linjer · kan redigeres og kjøres",
    cleanup:()=>{cell.dispose();session.dispose()},
    actions:{find:createDomFinder(container)}
  };
}
