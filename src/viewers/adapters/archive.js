import {getJSZip} from "../../vendor/jszip.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {escapeHTML,fetchBoundedBuffer,previewContentURL} from "../utils.js?v=71310071537ab16ed64798d79eac7598647afd19";
export async function render(container,resource){
 const path=previewContentURL(resource);
 const buffer=await fetchBoundedBuffer(path,{maxBytes:80_000_000});
 const JSZip=await getJSZip();
 let zip;
 try{zip=await JSZip.loadAsync(buffer)}
 catch{throw new Error("Kunne ikke lese ZIP-arkivet. Last det ned og åpne det på maskinen.")}
 const all=Object.values(zip.files);
 if(all.length>10000)throw new Error("Arkivet har over 10 000 filer og kan ikke vises her. Last det ned.");
 const entries=all.filter(entry=>!entry.dir);
 const list=entries.slice(0,3000);
 container.innerHTML=`<section class="archive-viewer">
   <div class="archive-viewer-head"><strong>Innhold i arkivet</strong>
     <span>${entries.length} ${entries.length===1?"fil":"filer"}${entries.length>list.length?" · viser de første 3000":""}</span></div>
   <input class="archive-viewer-search" type="search" placeholder="Filtrer på filnavn" aria-label="Filtrer på filnavn">
   <div class="archive-viewer-scroll"><table class="data-table"><thead><tr><th>Fil</th><th>Størrelse</th><th>Handling</th></tr></thead><tbody></tbody></table></div>
   <p class="muted">Filer pakkes bare ut når du klikker. Ikke kjør kode fra ukjente arkiver.</p>
 </section>`;
 const tbody=container.querySelector("tbody"),filter=container.querySelector("input");
 const blobUrls=new Set();
 const decimal=value=>value.toLocaleString("nb-NO",{maximumFractionDigits:1});
 const fmt=size=>size==null?"—":size<1024?size+" B":size<1048576?decimal(size/1024)+" KiB":decimal(size/1048576)+" MiB";
 function draw(){
   const term=filter.value.toLocaleLowerCase();
   const visible=list.map((entry,index)=>({entry,index})).filter(
     row=>row.entry.name.toLocaleLowerCase().includes(term)).slice(0,500);
   tbody.innerHTML=visible.map(({entry,index})=>`<tr>
      <td>${escapeHTML(entry.name)}</td><td>${fmt(entry._data?.uncompressedSize)}</td>
      <td><button data-archive-index="${index}" type="button">Pakk ut</button></td></tr>`).join("");
   if(!visible.length)tbody.innerHTML='<tr><td colspan="3">Ingen filer passer</td></tr>';
 }
 filter.addEventListener("input",draw);
 const extract=async event=>{
   const btn=event.target.closest("[data-archive-index]");
   if(!btn)return;
   const entry=list[Number(btn.dataset.archiveIndex)];
   if(!entry)return;
   const size=entry._data?.uncompressedSize;
   if(!Number.isFinite(size)||size<0||size>12_000_000){btn.textContent="For stor eller ukjent størrelse";return}
   btn.disabled=true;btn.textContent="Pakker ut …";
   try{
     const blob=await entry.async("blob");
     if(blob.size>12_000_000)throw new Error("for stor");
     const url=URL.createObjectURL(blob);blobUrls.add(url);
     const link=document.createElement("a");link.href=url;
     link.download=entry.name.split("/").pop()||"archive-file";
     link.click();btn.textContent="Lastet ned";
   }catch{btn.textContent="Kunne ikke pakke ut"}
   finally{btn.disabled=false}
 };
 tbody.addEventListener("click",extract);draw();
 return {info:`ZIP-arkiv · ${entries.length} ${entries.length===1?"fil":"filer"}`,
   cleanup:()=>{tbody.removeEventListener("click",extract);for(const url of blobUrls)URL.revokeObjectURL(url)}};
}
