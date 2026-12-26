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
  return `<main class="diverse-page sandalen-page">
    <header class="diverse-hero sandalen-hero">
      <div>
        <span class="project-kicker">Diverse</span>
        <h1>Sandalen Gård</h1>
        <p>Lenker og verktøy for gården.</p>
      </div>
      <button class="btn" data-go="/diverse">Til Diverse</button>
    </header>
    <section class="sandalen-link-grid">
      ${SANDALEN_LINKS.map(item=>`<a class="sandalen-link-card" href="${esc(item.url)}" target="_blank" rel="noopener">
        <span>${esc(item.note)}</span><strong>${esc(item.label)}</strong><em>Åpne ↗</em>
      </a>`).join("")}
    </section>
    <section class="sandalen-tools-shell">
      <div class="sandalen-tools-head">
        <div><h2>SandalenTools</h2></div>
        <a class="btn" href="${SANDALEN_TOOLS_URL}" target="_blank" rel="noopener">Åpne i egen fane</a>
      </div>
      <iframe class="sandalen-tools-frame" src="${SANDALEN_TOOLS_URL}" title="SandalenTools inview" loading="lazy"></iframe>
      <p class="sandalen-tools-fallback">Vises ikke verktøyet? <a href="${SANDALEN_TOOLS_URL}" target="_blank" rel="noopener">Åpne det i egen fane</a>.</p>
    </section>
  </main>`;
}
