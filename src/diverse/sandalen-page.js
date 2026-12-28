import {pageHead} from "../shell/page-parts.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
const SANDALEN_LINKS=[
  {label:"Sandalen Gård",url:"https://sandalengard.no/",note:"Hovedside"},
  {label:"Vinmonopolet",url:"https://www.vinmonopolet.no/search?q=sandalen+g%C3%A5rd%3Arelevance",note:"Produkter og tilgjengelighet"},
  {label:"Untappd",url:"https://untappd.com/SandalenGrd",note:"Bryggeri- og ølprofil"}
];

export const SANDALEN_TOOLS_URL="https://tormt.folk.ntnu.no/diverse/SandalenG%C3%A5rd/filer/SandalenTools%20Inview.html";

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}

export function sandalenPageHTML(){
  return `<main class="section dv diverse-page sandalen-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/diverse",label:"Diverse"},crumbAttributes:'data-go="/diverse"',title:"Sandalen Gård",lead:"Lenker og verktøy for gården."})}
    <ul class="sandalen-link-grid rows">
      ${SANDALEN_LINKS.map(item=>`<li><a class="sandalen-link-card" href="${esc(item.url)}" target="_blank" rel="noopener">
        <strong>${esc(item.label)}</strong><span>${esc(item.note)}</span></a></li>`).join("")}
    </ul>
    <section class="sandalen-tools-shell">
      <div class="panel-top"><h2>SandalenTools</h2><a class="btn" href="${SANDALEN_TOOLS_URL}" target="_blank" rel="noopener">Åpne i egen fane</a></div>
      <p class="sandalen-tools-fallback">Vises ikke verktøyet under? <a href="${SANDALEN_TOOLS_URL}" target="_blank" rel="noopener">Åpne det i egen fane</a>.</p>
      <iframe class="sandalen-tools-frame" src="${SANDALEN_TOOLS_URL}" title="SandalenTools" loading="lazy"></iframe>
    </section>
  </main>`;
}
