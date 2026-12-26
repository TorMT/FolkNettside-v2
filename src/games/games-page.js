// Spill-fanen. Nye spill legges til i GAMES; det første vises som hovedspill øverst.
export const GAMES=[
  {
    id:"siving-mon",
    title:"Siving-Mon",
    href:"./games/siving-mon/index.html",
    image:"./assets/games-siving-mon.webp",
    imageAlt:"Bryggene i Trondheim om natten, med Tyholttårnet og Nidarosdomen",
    tagline:"Et monster-samlespill om NTNUs linjeforeninger, laget for gøy sammen med venner.",
    summary:"Start som mannhullitt i havnebyen Mannhullet, fang Siving-Mon og klar de åtte prøvene, fra Hav-prøven i Havbassenget til Data-prøven i Abakus. Stopp Team Dragvoll, vinn ligaen på Gløshaugen og møt Eksamen på Sluppen.",
    features:["139 Siving-Mon fordelt på 12 typer","Åtte byer: Mannhullet, HC, Smørekoppen, Omega, Berg, Aarhønen, Nabla og Abakus","Kart, buss, fiskestang og sykkel","Chat, poengliste, bytte og kamper mot venner","Fungerer på mobil med knapper på skjermen"]
  }
];

function esc(value){
  return String(value??"").replace(/[&<>"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}

const play=game=>`<a class="btn primary" href="${esc(game.href)}">Spill ${esc(game.title)}</a>`;
export function gamesPageHTML(){
  const [featured,...rest]=GAMES;
  return `<main class="games-page" id="main" tabindex="-1">
    <section class="game-hero" data-game="${esc(featured.id)}">
      <img src="${esc(featured.image)}" alt="${esc(featured.imageAlt)}" width="1476" height="818" decoding="async">
      <div>
        <h1>Spill</h1>
        <h2>${esc(featured.title)}</h2>
        <p>${esc(featured.tagline)}</p>
        ${play(featured)}
      </div>
    </section>
    <section class="game-about">
      <p>${esc(featured.summary)}</p>
      <ul>${featured.features.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>
    </section>
    ${rest.length?`<ul class="game-list">${rest.map(game=>`<li data-game="${esc(game.id)}"><h2>${esc(game.title)}</h2><p>${esc(game.summary)}</p>${play(game)}</li>`).join("")}</ul>`:""}
  </main>`;
}
