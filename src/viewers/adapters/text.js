import {escapeHTML,fetchText,extension} from "../utils.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {getHighlighter} from "../../vendor/highlight.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {createDomFinder} from "../dom-search.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {codeRows} from "../highlighted-lines.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {codePreview} from "../code-preview-limits.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {notebookMarkdownHTML,markdownImageURL} from "../notebook-markdown.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {getKaTeX} from "../../vendor/katex.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";

const languageByExtension={
  py:"python",js:"javascript",mjs:"javascript",ts:"typescript",tsx:"typescript",jsx:"javascript",
  json:"json",jsonl:"json",ndjson:"json",yaml:"yaml",yml:"yaml",md:"markdown",tex:"latex",c:"c",cpp:"cpp",
  h:"c",hpp:"cpp",cs:"csharp",java:"java",rs:"rust",go:"go",php:"php",sql:"sql",
  css:"css",scss:"scss",less:"less",xml:"xml",drawio:"xml",sh:"bash",bash:"bash",zsh:"bash",toml:"ini",ini:"ini",cfg:"ini",conf:"ini",
  rb:"ruby",swift:"swift",kt:"kotlin",r:"r",m:"matlab",bat:"dos",ps1:"powershell",cc:"cpp",cxx:"cpp",cjs:"javascript",
  geojson:"json",sty:"latex",cls:"latex"
};
const labelByExtension={
  py:"Python",js:"JavaScript",mjs:"JavaScript",ts:"TypeScript",tsx:"TSX",jsx:"JSX",
  json:"JSON",yaml:"YAML",yml:"YAML",md:"Markdown",tex:"LaTeX",c:"C",cpp:"C++",
  h:"C/C++ header",hpp:"C++ header",cs:"C#",java:"Java",txt:"Tekst",m:"MATLAB",kt:"Kotlin",rs:"Rust",rb:"Ruby",
  sh:"Shell",bash:"Shell",ps1:"PowerShell",bat:"Batch"
};

export async function render(container,resource){
  const text=await fetchText(publicCodePreviewURL(resource));
  const ext=extension(resource.name||resource.path);
  const language=languageByExtension[ext];
  const preview=codePreview(text);
  let highlighted=escapeHTML(preview.text);

  if(language){
    try{
      const hljs=await getHighlighter();
      highlighted=hljs.highlight(preview.text,{language,ignoreIllegals:true}).value;
    }catch{
      highlighted=escapeHTML(preview.text);
    }
  }

  // Markdown is shown formatted, with the source one click away.
  const markdown=ext==="md";
  let formatted="";
  if(markdown){
    const katex=await getKaTeX().catch(()=>null);
    formatted=notebookMarkdownHTML(preview.text,{katex,imageURL:markdownImageURL(publicCodePreviewURL(resource))});
  }

  container.innerHTML=`<div class="code-shell${markdown?" is-formatted":""}">
    <div class="code-meta"><span>${escapeHTML(labelByExtension[ext]||ext.toUpperCase())}</span>
      <div class="code-view-actions" role="group" aria-label="Visning av koden">
        ${markdown?'<button type="button" class="code-source" aria-pressed="false">Kildetekst</button>':""}
        <button type="button" class="code-wrap" aria-pressed="false">Bryt linjer</button>
        <button type="button" class="code-lines" aria-pressed="true">Linjenummer</button>
        <button type="button" class="code-copy">Kopier</button>
      </div>
    </div>
    ${preview.truncated?'<p class="muted code-preview-notice" role="status">Stor fil: viser bare de første '+preview.displayedLines+' linjene ('+preview.displayedChars.toLocaleString("nb-NO")+' av '+preview.totalChars.toLocaleString("nb-NO")+' tegn). Søk gjelder bare det som vises; Kopier tar med hele filen. Bruk «Åpne originalen» for å se alt.</p>':""}
    ${markdown?'<article class="md-view notebook-markdown">'+formatted+"</article>":""}
    <pre class="code-view"><code>${codeRows(highlighted)}</code></pre>
  </div>`;

  const block=container.querySelector(".code-view");
  container.querySelector(".code-source")?.addEventListener("click",event=>{
    const source=event.currentTarget.getAttribute("aria-pressed")!=="true";
    event.currentTarget.setAttribute("aria-pressed",String(source));
    container.querySelector(".code-shell").classList.toggle("is-formatted",!source);
  });
  container.querySelector(".code-wrap").addEventListener("click",event=>{
    const enabled=event.currentTarget.getAttribute("aria-pressed")!=="true";
    event.currentTarget.setAttribute("aria-pressed",String(enabled));
    block.classList.toggle("is-wrapped",enabled);
  });
  container.querySelector(".code-lines").addEventListener("click",event=>{
    const enabled=event.currentTarget.getAttribute("aria-pressed")!=="true";
    event.currentTarget.setAttribute("aria-pressed",String(enabled));
    block.classList.toggle("no-line-numbers",!enabled);
  });

  container.querySelector(".code-copy").onclick=async event=>{
    // event.currentTarget is null after the first await: keep the button.
    const button=event.currentTarget;
    try{if(!navigator.clipboard?.writeText)throw Error("Utklippstavlen er ikke tilgjengelig");
      await navigator.clipboard.writeText(text);
      button.textContent="Kopiert";
    }catch{button.textContent="Kunne ikke kopiere"}
    setTimeout(()=>{if(button.isConnected)button.textContent="Kopier"},1200);
  };

  return {info:`${labelByExtension[ext]||"Tekst"} · ${preview.displayedLines} linjer vist · ${text.length.toLocaleString("nb-NO")} tegn totalt`+
    (preview.truncated?" · forkortet":""),actions:{find:createDomFinder(container)}};
}
