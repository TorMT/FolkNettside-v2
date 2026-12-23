import test from "node:test";
import assert from "node:assert/strict";
import {renderModels} from "../src/components/project-card.js";

const models = [
  {title: "Termisk", group: "Termisk", url: "./assets/builds/index.html?modell=a"},
  {title: "NVG", group: "NVG", url: "./assets/builds/index.html?modell=b"},
];

test("model groups become accessible tabs only when asked for", () => {
  const html = renderModels(models, {tabs: true, slug: "nattoptikk", groupText: {NVG: "Lavlys <b>"}});
  assert.equal((html.match(/role="tab"/g) || []).length, 2);
  assert.equal((html.match(/role="tabpanel"/g) || []).length, 2);
  assert.match(html, /aria-selected="true"[^>]*>Termisk/);
  assert.match(html, /id="pt-nattoptikk-panel-1"[^>]*hidden/);
  assert.ok(html.includes("Lavlys &lt;b&gt;"));
  assert.ok(!renderModels(models).includes('role="tab"'));
  assert.ok(!renderModels([models[0]], {tabs: true}).includes('role="tab"'));
});

test("tab ids cannot carry markup from the slug", () => {
  assert.ok(!renderModels(models, {tabs: true, slug: '"><script>'}).includes("<script>"));
});
