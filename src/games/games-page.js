// Spill-fanen. Nye spill legges til i GAMES; det første vises som hovedspill øverst.
export const GAMES=[
  {
    id:"siving-mon",
    title:"Siving-Mon",
    href:"./games/siving-mon/index.html",
    tagline:"Et monster-samlespill om NTNUs linjeforeninger, laget for gøy.",
    summary:"Start som mannhullitt i havnebyen Mannhullet, fang Siving-Mon og klar de åtte prøvene – fra Hav-prøven i Havbassenget til Data-prøven i Abakus. Stopp Team Dragvoll, vinn ligaen på Gløshaugen og møt Eksamen på Sluppen.",
    features:["139 Siving-Mon fordelt på 12 typer","Åtte byer: Mannhullet, HC, Smørekoppen, Omega, Berg, Aarhønen, Nabla og Abakus","Kart, buss, fiskestang og sykkel","Chat, leaderboard, bytte og kamper mot venner","Fungerer på mobil med touch-kontroller"],
    status:"Tidlig versjon"
  }
];

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}

export function gamesPageHTML(){
  const [featured,...rest]=GAMES;
  return `<main class="diverse-page games-page">
    <header class="diverse-hero">
      <div>
        <span class="project-kicker">For gøy</span>
        <h1>Spill</h1>
        <p>Små spill laget sammen med venner fra studiet. De kjører rett i nettleseren, også på mobil.</p>
      </div>
    </header>
    <section class="games-featured" data-game="${esc(featured.id)}">
      <div class="games-featured-art" aria-hidden="true"><span>🌊</span><span>⚙️</span><span>⚡</span></div>
      <div class="games-featured-body">
        <span class="diverse-status native">${esc(featured.status)}</span>
        <h2>${esc(featured.title)}</h2>
        <p class="games-tagline">${esc(featured.tagline)}</p>
        <p>${esc(featured.summary)}</p>
        <ul>${featured.features.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>
        <a class="btn primary" href="${esc(featured.href)}">Spill ${esc(featured.title)}</a>
      </div>
    </section>
    ${rest.length?`<section class="diverse-grid">${rest.map(game=>`<article class="diverse-card" data-game="${esc(game.id)}"><strong>${esc(game.title)}</strong><p>${esc(game.summary)}</p><a class="btn" href="${esc(game.href)}">Spill</a></article>`).join("")}</section>`:""}
  </main>`;
}
