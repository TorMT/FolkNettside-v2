/* Dedicated, disposable Pyodide Web Worker.
 * This isolates long-running computation from the UI thread, but is NOT a
 * security boundary for untrusted Python (Pyodide can access JS APIs).
 * Nothing runs until the user explicitly selects Run.
 */
// Pyodide itself comes from this site; only the packages a script imports come from the CDN.
const PYODIDE_BASE=new URL("../vendor/pyodide/",self.location.href).href;
let runtime=null,bootstrap=null;
const WORKSPACE="/home/pyodide/workspace";
const uploadedFiles=new Set();
const fetchedFiles=new Set();
const missingFiles=new Set();
// Size and time of each file the viewer put there, so a file the script changes is offered for download.
const signatures=new Map();
// Copies of added files under the spelling a script asked for: copy name -> added name.
const aliases=new Map();
// Top names of the standard library and the Pyodide distribution: never looked for next to a script.
const bundledModules=new Set(["js","pyodide","pyodide_js","_pyodide","pyodide_http","micropip"]);
let sourceBase=null, usePublicRelay=false, fetchAttempts=0, moduleAttempts=0, activeRunId=null;
// Matching key -> real name of the files known to exist next to the script; null when unknown.
let siblingList=null;
const MAX_SIBLING_BYTES=16_000_000;
const NTNU_SOURCE_ORIGIN="https://tormt.folk.ntnu.no";
const PUBLIC_CODE_RELAY="https://aeuouzkiyddfjtjfdosp.supabase.co/functions/v1/ntnu-public-code";
const COURSE_FILE_ENDPOINT="https://tormt.folk.ntnu.no/v2-api/course-file.php";
const send=(message)=>self.postMessage(message);

// Browser-native synchronous file resolution is permitted in dedicated Workers.
// Never resolve outside the original script's own folder or across origins.
// A failed lookup is cached, limiting the overhead of absent modules.
function setSourceBase(url,siblingRelayURL="",siblingFiles=null){
  sourceBase=null;usePublicRelay=false;siblingList=siblingListOf(siblingFiles);
  if(!url)return;
  try{
    const target=new URL(url,self.location.href);
    if(!["https:","http:"].includes(target.protocol)||
       target.username||target.password)return;
    // Keep same-origin cache-busting query/fragment URLs working. Only the
    // cross-origin NTNU relay requires a canonical URL without either.
    if(target.origin===self.location.origin){
      sourceBase=new URL(".",target);
      return;
    }
    // GitHub Pages reads public NTNU files through the read-only Edge relay (frozen
    // list) or course-file.php on NTNU. Each of them checks what it may serve.
    const query="?path="+encodeURIComponent(target.pathname);
    const relay=[PUBLIC_CODE_RELAY,COURSE_FILE_ENDPOINT].find(base=>siblingRelayURL===base+query);
    if(target.search||target.hash||target.origin!==NTNU_SOURCE_ORIGIN||!relay)return;
    sourceBase=new URL(".",target);
    usePublicRelay=relay;
  }catch{sourceBase=null;usePublicRelay=false}
}

// Filenames from NTNU can contain Æ/Ø/Å or other Unicode letters. They
// must remain round-trip safe while rejecting traversal, hidden paths,
// embedded escapes, control characters and URL syntax.
function safeSiblingRelativePath(relative){
  if(typeof relative!=="string"||relative.length>300)return null;
  const path=relative.replace(/\\/g,"/");
  const parts=path.split("/");
  if(!parts.length||parts.length>12||
     parts.some(part=>!part||part==="."||part===".."||part.startsWith(".")||
       part.length>140||!/^[\p{L}\p{M}\p{N}_() +.\-]+$/u.test(part)))
    return null;
  return path;
}
// The scripts were written on Windows, where neither letter case nor the form of å matters.
function pathKey(name){return name.normalize("NFC").toLowerCase()}
function siblingListOf(files){
  if(!Array.isArray(files))return null;
  const list=new Map();
  for(const file of files.slice(0,500)){
    const path=safeSiblingRelativePath(file);
    if(path)list.set(pathKey(path),path);
  }
  return list;
}
function writeWorkspaceFile(path,bytes){
  const parts=path.split("/");
  if(parts.length>1)runtime.FS.mkdirTree(WORKSPACE+"/"+parts.slice(0,-1).join("/"));
  runtime.FS.writeFile(WORKSPACE+"/"+path,bytes);
  const signature=fileSignature(runtime,path);
  if(signature)signatures.set(path,signature);
}
function fileSignature(py,path){
  try{const stat=py.FS.stat(WORKSPACE+"/"+path);return stat.size+":"+Number(stat.mtime)}
  catch{return ""}
}
function loadSiblingFile(relative,isModule=false){
  const path=safeSiblingRelativePath(relative);
  if(!path)return false;
  if(uploadedFiles.has(path)||fetchedFiles.has(path))return true;
  try{
    if(runtime.FS.isFile(runtime.FS.stat(WORKSPACE+"/"+path).mode))return true;
  }catch{}
  const key=pathKey(path);
  for(const name of uploadedFiles){
    if(pathKey(name)!==key)continue;
    try{
      writeWorkspaceFile(path,runtime.FS.readFile(WORKSPACE+"/"+name));
      fetchedFiles.add(path);aliases.set(path,name);
      return true;
    }catch{return false}
  }
  if(!sourceBase||missingFiles.has(path))return false;
  // With a list of what exists nothing else is asked for.
  const listed=siblingList?siblingList.get(key):path;
  if(!listed)return false;
  if(isModule&&!siblingList&&bundledModules.has(path.split("/")[0].replace(/\.py$/,"")))return false;
  if((isModule?moduleAttempts:fetchAttempts)>=100)return false;
  try{
    const url=new URL(listed.split("/").map(encodeURIComponent).join("/"),sourceBase);
    if(url.origin!==sourceBase.origin||!url.pathname.startsWith(sourceBase.pathname))
      return false;
    if(isModule)moduleAttempts++;else fetchAttempts++;
    // A sibling of a listed script may itself be newer than the frozen list.
    const query="?path="+encodeURIComponent(url.pathname);
    const sources=!usePublicRelay?[url.href]
      :(usePublicRelay===PUBLIC_CODE_RELAY?[PUBLIC_CODE_RELAY,COURSE_FILE_ENDPOINT]:[usePublicRelay])
        .map(base=>base+query);
    let xhr;
    for(const source of sources){
      xhr=new XMLHttpRequest();
      xhr.open("GET",source,false);
      xhr.responseType="arraybuffer";
      try{
        xhr.send();
        // The relay now and then drops a request: ask once more before giving up.
        if(usePublicRelay&&xhr.status>=500){xhr.open("GET",source,false);xhr.responseType="arraybuffer";xhr.send()}
      }catch(error){if(source===sources.at(-1))throw error;continue}
      if(xhr.status===200)break;
    }
    if(xhr.status!==200||!xhr.response||xhr.response.byteLength>MAX_SIBLING_BYTES)
      throw new Error("not found or over 16 MB");
    if(xhr.response.byteLength===0)throw new Error("empty file");
    writeWorkspaceFile(path,new Uint8Array(xhr.response));
    fetchedFiles.add(path);
    return true;
  }catch{missingFiles.add(path);return false}
}
// A path from a Windows or Mac machine, which cannot exist here.
function isForeignPath(value){
  return /^(\\\\|[A-Za-z]:[\\/]|\/(Users|Volumes)\/)/.test(value);
}
// The names a path written on another machine can have here, best first.
function pathCandidates(value,folder=""){
  const foreign=isForeignPath(value);
  if(!foreign&&!value.includes("\\"))return [value];
  const parts=value.split(/[\\/]+/).filter(part=>part&&part!==".");
  if(!parts.length)return [];
  if(!foreign)return [parts.join("/")];
  const candidates=[];
  if(folder){
    for(let index=parts.length-2;index>=0;index--){
      if(pathKey(parts[index])!==pathKey(folder))continue;
      candidates.push(parts.slice(index+1).join("/"));
      break;
    }
  }
  const name=parts[parts.length-1];
  if(!candidates.includes(name))candidates.push(name);
  return candidates;
}
function sourceFolder(){
  if(!sourceBase)return "";
  try{return decodeURIComponent(sourceBase.pathname.split("/").filter(Boolean).pop()||"")}
  catch{return ""}
}
// Workspace name of a file a script wants to read, or "" when there is none.
function locateFile(value){
  return pathCandidates(value,sourceFolder()).find(path=>loadSiblingFile(path))||"";
}
self._viewerFetchSibling=loadSiblingFile;
self._viewerEmitImage=src=>{
  if(activeRunId!==null)send({id:activeRunId,phase:"output",output:{type:"image",src}});
};
async function ensurePython(){
  if(runtime)return runtime;
  if(!bootstrap)bootstrap=(async()=>{
    importScripts(PYODIDE_BASE+"pyodide.js");
    const loaded=await self.loadPyodide({indexURL:PYODIDE_BASE});
    loaded.FS.mkdirTree(WORKSPACE);
    loaded.runPython('import os; os.chdir("/home/pyodide/workspace")');
    // Runtime helper installs local import/pathlib shims and an inline
    // matplotlib renderer. It is local static code, not an external library.
    const response=await fetch(new URL("./python-runtime-init.py"+self.location.search,self.location.href));
    if(!response.ok)throw new Error("Python viewer initialization HTTP "+response.status);
    loaded.globals.set("_viewer_fetch_module",path=>loadSiblingFile(String(path),true));
    loaded.globals.set("_viewer_locate_file",path=>locateFile(String(path)));
    loaded.globals.set("_viewer_emit_image",src=>self._viewerEmitImage(String(src)));
    runtime=loaded;
    loaded.runPython(await response.text());
    await addBundledModules(loaded);
    return loaded;
  })();
  try{runtime=await bootstrap;return runtime}
  catch(error){bootstrap=null;throw error}
}
async function addBundledModules(py){
  let names=null;
  try{
    names=py.runPython("import sys; list(sys.stdlib_module_names)");
    for(const name of names.toJs())bundledModules.add(name);
    const lock=await (await fetch(PYODIDE_BASE+"pyodide-lock.json")).json();
    for(const entry of Object.values(lock.packages||{}))
      for(const name of entry.imports||[])bundledModules.add(name.split(".")[0]);
  }catch{/* without the list a few needless requests are made */}
  finally{names?.destroy?.()}
}
function safeName(name){
  const value=String(name||"").replace(/\\/g,"/");
  const base=value.split("/").pop();
  if(!base||base==="."||base===".."||!/[\p{L}\p{N}]/u.test(base))
    throw new Error("Invalid Python workspace filename");
  // Keep the original Norwegian/Unicode course filename in Python's __file__;
  // Pyodide's virtual FS already accepts these characters in mounted paths.
  return base.replace(/[^\p{L}\p{M}\p{N}_.() +\-]/gu,"_").slice(0,140);
}
function safeMountPath(name){
  const value=String(name||"").replace(/\\/g,"/");
  const segments=value.split("/");
  if(!segments.length||segments.length>12||value.length>500||
     segments.some(part=>!part||part==="."||part===".."||
       part.startsWith(".")||!/[\p{L}\p{N}]/u.test(part)))
    throw new Error("Invalid Python workspace path");
  return segments.map(part=>part.replace(/[^\p{L}\p{M}\p{N}_.() +\-]/gu,"_").slice(0,140)).join("/");
}
function prepareMountFiles(files){
  if(!Array.isArray(files)||files.length>40)
    throw new Error("Choose at most 40 local files");
  const pending=[],names=new Set();
  let total=0;
  for(const file of files){
    const name=safeMountPath(file?.name);
    if(names.has(name))throw new Error("Duplicate Python workspace path: "+name);
    names.add(name);
    const bytes=file?.data instanceof Uint8Array?file.data:new Uint8Array(file?.data||0);
    total+=bytes.length;
    if(bytes.length>8_000_000||total>25_000_000)
      throw new Error("Input files exceed the 8 MB per-file / 25 MB total limit");
    pending.push({name,bytes});
  }
  return pending;
}
async function mountFiles(files){
  // Validate the whole batch before mutating the Python filesystem.
  const pending=prepareMountFiles(files);
  const py=await ensurePython();
  for(const {name,bytes} of pending){
    if(name.includes("/"))py.FS.mkdirTree(WORKSPACE+"/"+name.slice(0,name.lastIndexOf("/")));
    py.FS.writeFile(WORKSPACE+"/"+name,bytes);
    uploadedFiles.add(name);
    const signature=fileSignature(py,name);
    if(signature)signatures.set(name,signature);
    for(const [copy,original] of aliases)if(pathKey(original)===pathKey(name))writeWorkspaceFile(copy,bytes);
  }
  return {mounted:pending.length,filenames:[...uploadedFiles]};
}
function generatedFiles(py){
  const outputs=[],stack=[{path:"",depth:0}];
  let visited=0;
  while(stack.length&&outputs.length<15&&visited<500){
    const current=stack.pop();
    let names;
    try{names=py.FS.readdir(WORKSPACE+(current.path?"/"+current.path:""))}catch{continue}
    for(const name of names){
      if(outputs.length>=15||visited>=500)break;
      if(name==="."||name===".."||name==="__pycache__"||name.startsWith("."))continue;
      visited++;
      const relative=current.path?current.path+"/"+name:name;
      const path=WORKSPACE+"/"+relative;
      let stat;
      try{stat=py.FS.stat(path)}catch{continue}
      if(py.FS.isDir(stat.mode)){
        if(current.depth<7)stack.push({path:relative,depth:current.depth+1});
        continue;
      }
      // Files put there by the viewer are left out unless the script has changed them.
      if((uploadedFiles.has(relative)||fetchedFiles.has(relative))&&
         (!signatures.has(relative)||signatures.get(relative)===stat.size+":"+Number(stat.mtime)))continue;
      if(!py.FS.isFile(stat.mode)||stat.size>4_000_000||stat.size<1)continue;
      outputs.push({name:relative,bytes:py.FS.readFile(path)});
    }
  }
  return outputs;
}
// Packages that need a desktop or compiled code that is not built for the browser.
const DESKTOP_PACKAGES=new Set(["capytaine","tensorflow","keras","torch","torchvision","jax","tkinter",
  "turtle","pygame","PyQt5","PyQt6","PySide2","PySide6","wx","win32api","win32com","pythoncom","msvcrt",
  "winreg","serial","pyautogui","vtk","open3d","fenics","dolfin","dolfinx","gmsh","customtkinter"]);
// A line in plain Norwegian above the traceback for the two common things a visitor can act on.
function explainError(traceback){
  const module=/ModuleNotFoundError: (?:No module named |The module )'([^'.]+)/.exec(traceback);
  if(module&&DESKTOP_PACKAGES.has(module[1]))
    return "Pakken "+module[1]+" kjører ikke i nettleseren. Filen må kjøres på en PC.";
  const file=/^FileNotFoundError: (?:\[Errno \d+\] No such file or directory: ['"](.+)['"]|(.+) not found\.)\s*$/m.exec(traceback);
  if(file){
    const name=(file[1]||file[2]).split(/[\\/]+/).filter(Boolean).pop();
    if(name&&/\.[A-Za-z0-9]{1,8}$/.test(name))
      return "Filen «"+name+"» mangler. Legg den til med «Legg til filer» og kjør på nytt.";
  }
  return "";
}
// Keep the traceback to the visitor's own code: drop the frames of Pyodide and of the helpers here.
function readableTraceback(text){
  const lines=String(text).split("\n"),kept=[];
  let skipping=false;
  for(const line of lines){
    if(line.startsWith('  File "'))
      skipping=/\/_pyodide\/|in _viewer_/.test(line);
    else if(!line.startsWith("    "))skipping=false;
    if(!skipping)kept.push(line);
  }
  const clean=kept.join("\n");
  const missing=/ModuleNotFoundError: The module '([^']+)' is included in the Pyodide distribution|The module '([^']+)' is included in the Pyodide distribution/.exec(clean);
  if(!missing)return clean;
  const name=missing[1]||missing[2];
  return clean.slice(0,clean.indexOf("The module '")).trimEnd()+
    "\nPakken "+name+" kunne ikke lastes ned. Sjekk nettforbindelsen og kjør på nytt.";
}
// One retry: a download can fail once without the connection being gone.
async function loadPackagesFailed(py,code,sources){
  let failed=false;
  for(let attempt=0;attempt<2;attempt++){
    failed=false;
    try{
      // One text at a time: a syntax error in one file must not hide what the others import.
      const wanted=new Set();
      for(const source of [code,...sources]){
        const found=py.pyodide_py.code.find_imports(source);
        for(const name of found.toJs())wanted.add(name);
        found.destroy();
      }
      await py.loadPackagesFromImports([...wanted].map(name=>"import "+name).join("\n"),
        {messageCallback:()=>{},errorCallback:()=>{failed=true}});
    }catch(error){if(attempt)throw error;failed=true}
    if(!failed)break;
  }
  return failed;
}
async function run(code,stdin="",sourceURL="",siblingRelayURL="",onStart=()=>{},siblingFiles=null){
  const py=await ensurePython();
  if(typeof code!=="string"||code.length>500000)
    throw new Error("Python source must be text under 500 KB");
  setSourceBase(sourceURL,siblingRelayURL,siblingFiles);
  // Provide a real __file__ path so Path(__file__).parent works in local
  // course scripts, including those loading sibling CSV/JSON dependencies.
  let scriptName="scratch.py";
  if(sourceBase&&sourceURL){
    try{scriptName=safeName(decodeURIComponent(
      new URL(sourceURL,self.location.href).pathname.split("/").pop()))}
    catch{scriptName="script.py"}
  }
  py.globals.set("__file__",WORKSPACE+"/"+scriptName);
  fetchAttempts=0;moduleAttempts=0;missingFiles.clear();
  py.runPython("_viewer_images.clear()");
  let stdout="",stderr="";
  const limit=200000;
  const append=(target,msg)=>String(target+msg+"\n").slice(-limit);
  py.setStdout({batched:msg=>{stdout=append(stdout,msg)}});
  py.setStderr({batched:msg=>{stderr=append(stderr,msg)}});
  if(typeof stdin!=="string"||stdin.length>100000)
    throw new Error("Python stdin must be text under 100 KB");
  py.globals.set("_viewer_stdin_text",stdin);
  py.runPython(`import builtins
if not hasattr(builtins, "_viewer_original_input"):
    builtins._viewer_original_input = builtins.input
_viewer_input_lines = iter(_viewer_stdin_text.splitlines())
def _viewer_input(prompt=""):
    if prompt:
        print(prompt, end="")
    try:
        return next(_viewer_input_lines)
    except StopIteration:
        raise EOFError("input() mangler svar. Skriv ett svar per linje i feltet «Svar til input()».") from None
builtins.input = _viewer_input
`);
  // loadPackagesFromImports(code) misses imports made by nearby modules.
  // Inspect approved sibling sources with Python AST, without executing them,
  // then preload distribution packages before main.py imports those modules.
  py.globals.set("_viewer_source_for_imports",code);
  let moduleList=null,sources=[];
  try{
    moduleList=py.runPython("_viewer_import_sources(_viewer_source_for_imports)");
    sources=moduleList.toJs();
  }finally{moduleList?.destroy?.()}
  // The loader's progress lines do not belong in the script's output.
  if(await loadPackagesFailed(py,code,sources))stderr=append(stderr,"Kunne ikke laste alle Python-pakkene. Sjekk nettet og prøv igjen.");
  onStart();
  let result=null;
  try{
    const value=await py.runPythonAsync(code);
    if(value!==undefined&&value!==null){
      result=String(value);
      value?.destroy?.();
    }
  }catch(error){
    const traceback=readableTraceback(error?.message||error);
    const advice=explainError(traceback);
    const message=advice?advice+"\n\n"+traceback:traceback;
    stderr=append(stderr,message);
    throw {message,stdout,stderr};
  }
  // Every plt.show()/Figure.show() already emitted a figure into the UI feed.
  // Capture still-open figures only, so scripts without show() retain previews.
  let figures=[];
  try{
    const proxy=py.runPython("_viewer_complete_figures()");
    figures=proxy.toJs();
    proxy.destroy?.();
  }catch(error){stderr=append(stderr,"Figure preview: "+String(error))}
  return {stdout,stderr,result,figures,files:generatedFiles(py)};
}
self.onmessage=async({data})=>{
  const id=data?.id,command=data?.type;
  try{
    if(command==="run"){
      send({id,phase:"loading"});
      activeRunId=id;
      try{
        const result=await run(data.code,data.stdin||"",data.sourceURL||"",data.siblingRelayURL||"",
          ()=>send({id,phase:"running"}),data.siblingFiles??null);
        send({id,phase:"done",ok:true,...result});
      }finally{activeRunId=null}
    }else if(command==="mount"){
      send({id,phase:"loading"});
      const result=await mountFiles(data.files);
      send({id,phase:"done",ok:true,...result});
    }else if(command==="ping"){
      send({id,phase:"done",ok:true,message:"Python Worker ready"});
    }else throw new Error("Unknown Python Worker command");
  }catch(error){
    send({id,phase:"done",ok:false,error:error?.message||String(error),
      stdout:error?.stdout||"",stderr:error?.stderr||""});
  }
};
