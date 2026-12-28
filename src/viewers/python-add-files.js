import {pythonUploadPaths} from "./python-folder-paths.js?v=71310071537ab16ed64798d79eac7598647afd19";

/** "Legg til filer": put files the visitor picks into the Python workspace. */
export function addFilesControl(input,{session,folder=false,onAdded=()=>{},onFailed=()=>{}}){
  const label=input.closest("label");
  // The input is hidden, so the label itself must work from the keyboard.
  label.tabIndex=0;
  label.setAttribute("role","button");
  label.addEventListener("keydown",event=>{
    if(event.key!=="Enter"&&event.key!==" ")return;
    event.preventDefault();input.click();
  });
  input.addEventListener("change",async()=>{
    const selected=[...input.files||[]];
    if(!selected.length)return;
    try{
      if(selected.length>40||selected.some(file=>file.size>8_000_000)||
         selected.reduce((size,file)=>size+file.size,0)>25_000_000)
        throw new Error("Velg høyst 40 filer, 8 MB per fil og 25 MB til sammen");
      const files=[];
      for(const item of pythonUploadPaths(selected,{folder}))files.push({
        name:item.name,data:new Uint8Array(await item.file.arrayBuffer())
      });
      onAdded((await session.mount(files)).mounted);
    }catch(error){onFailed(String(error?.message||error))}
    input.value="";
  });
}
