// The one way a file is chosen on these pages: a round button, and beside it the name of what was chosen.
// The real file field lies invisibly over the button, so keyboard, drop and "required" work as usual.
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

export function fileFieldHTML({id="",label="",button="Velg fil",empty="Ingen fil valgt",accept="",multiple=false,required=false}){
  const name=label||button;
  return `<div class="file-field">${label?`<span class="file-field-label" aria-hidden="true">${esc(label)}</span>`:""}<span class="file-field-row">`+
    `<span class="btn file-field-btn"><input${id?` id="${esc(id)}"`:""} type="file"${accept?` accept="${esc(accept)}"`:""}${multiple?" multiple":""}${required?" required":""} aria-label="${esc(name)}">`+
    `<span aria-hidden="true">${esc(button)}</span></span><span class="file-field-name" data-empty="${esc(empty)}" aria-live="polite">${esc(empty)}</span></span></div>`;
}

/** Writes the chosen name beside the button; with no names, says that nothing is chosen. */
export function showFileNames(input,names=[...(input?.files||[])].map(file=>file.name)){
  const target=input?.closest?.(".file-field")?.querySelector(".file-field-name");
  if(!target)return;
  target.textContent=names.length>1?`${names[0]} og ${names.length-1} til`:names[0]||target.dataset.empty;
}

// In the capture phase, so the name is read before a page empties the field to allow the same file again.
globalThis.document?.addEventListener("change",event=>{if(event.target.type==="file")showFileNames(event.target)},true);
globalThis.document?.addEventListener("reset",event=>{
  for(const input of event.target.querySelectorAll?.('.file-field input[type="file"]')||[])showFileNames(input,[]);
},true);
