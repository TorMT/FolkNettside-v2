// One dark overview page for Verktøy, Diverse and Studier: a title, groups of links and the model of the
// day as a still picture behind them.
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

/** Items: {title, text, route} for pages here, {title, text, href} for other pages (https or ./assets). */
function hubItem(item){
  const route=/^\/[a-z0-9/-]+$/i.test(item.route||"")?item.route:"";
  const href=/^(?:https:\/\/|\.\/assets\/)/.test(item.href||"")?item.href:"";
  if(!route&&!href)return "";
  return `<li><a href="${esc(route?"#"+route:href)}"${route?"":' target="_blank" rel="noopener noreferrer"'}><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span></a></li>`;
}
export function hubGroupsHTML(groups){
  return `<div class="hub-groups">${groups.map(({name,items})=>{
    const list=items.map(hubItem).join("");
    return list&&`<section aria-label="${esc(name)}"><h2>${esc(name)}</h2><ul>${list}</ul></section>`;
  }).join("")}</div>`;
}
export function hubHTML({title,note="",groups=[],scene=null,extra="",className=""}){
  const style=scene?` style="--ps-accent:${esc(scene.accent)};--ps-ground:${esc(scene.background)}"`:"";
  return `<main class="hub ${className}" id="main" tabindex="-1"${style}>
    ${scene?.poster?`<img class="hub-model" src="${esc(scene.poster)}" alt="" decoding="async">`:""}
    <header><h1>${esc(title)}</h1>${note?`<p>${esc(note)}</p>`:""}</header>${extra}
    ${groups.length?hubGroupsHTML(groups):""}
  </main>`;
}
