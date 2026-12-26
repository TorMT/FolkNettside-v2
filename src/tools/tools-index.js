import {visibleTools} from "./tool-registry.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";

export function toolsIndexHTML(){
  const tools=visibleTools();
  return `<main class="tool-page">
    <div class="crumbs">Courses / Tools</div>
    <header class="tool-header">
      <div><span class="project-kicker">Shared tools</span><h1>Engineering tools</h1>
      <p>Calculators, viewers and editors that run in the browser.</p></div>
    </header>
    <section class="tool-index-grid">
      ${tools.map(tool=>`
        <article class="tool-index-card tool-index-card-actions">
          <span class="file-icon">${tool.short}</span>
          <span>
            <strong>${tool.title}</strong>
            <small>${tool.summary}</small>
          </span>
          <div class="tool-card-actions">
            ${tool.route?`<button class="tool-action primary" data-tool-route="${tool.route}">Open</button>`:""}
            ${tool.legacyUrl?`<button class="tool-action" data-tool-legacy="${tool.legacyUrl}">${tool.route?"Old version":"Open old version"}</button>`:""}
          </div>
        </article>`).join("")}
    </section>
  </main>`;
}
