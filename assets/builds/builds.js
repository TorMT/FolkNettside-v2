import {createPlayer} from "../../src/builds/build-player.js";

const $ = id => document.getElementById(id), query = new URLSearchParams(location.search), slug = query.get("modell") || "";
const el = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
const PHASE = {before: "Før du starter", making: "Lag delene", steps: "Sett sammen"};
const MADE = {print: "3D-printes", machine: "Maskineres", "machine then coat": "Maskineres og overflatebehandles", saw: "Sages", "saw then drill": "Sages og bores", drill: "Bores", turning: "Dreies", laser: "Laserkuttes"};
if (query.has("innebygd")) document.documentElement.classList.add("embedded");

function fillLists(data) {
  const groups = new Map();
  for (const b of data.bodies) {
    if (b.designation === "") continue;
    const g = b.bought ? "Kjøpes" : MADE[b.made] || (b.made ? `Lages: ${b.made}` : "Andre deler");
    if (!groups.has(g)) groups.set(g, new Map());
    const key = `${b.designation || b.label}${b.material && !b.bought ? `, ${b.material}` : ""}`;
    groups.get(g).set(key, (groups.get(g).get(key) || 0) + 1);
  }
  for (const [g, items] of groups) { const ul = document.createElement("ul"); for (const [n, c] of items) ul.append(el("li", c > 1 ? `${c} × ${n}` : n)); $("parts").append(el("h3", g), ul); }
  for (const key of ["buy", "tools"]) {
    for (const x of data.build[key]) $(key).append(el("li", `${x.count > 1 ? `${x.count} × ` : ""}${x.name}${x.note ? `: ${x.note}` : ""}`));
    $(`${key}-box`).hidden = !data.build[key].length;
  }
}

async function main() {
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(slug)) throw new Error("Adressen mangler navnet på en modell.");
  const base = new URL(`${slug}/build.json`, location.href), response = await fetch(base, {cache: "no-cache"});
  if (!response.ok) throw new Error("Fant ikke denne modellen.");
  const data = await response.json();
  $("title").textContent = data.title; document.title = `${data.title} – bygg og prøv`;
  $("back").href = `../../#/projects/${/^[a-z0-9][a-z0-9-]{0,60}$/.test(data.project || "") ? data.project : slug}`;
  const player = await createPlayer($("stage"), data, base);
  $("message").textContent = "";

  const tabs = {build: data.build && $("tab-build"), try: data.try && $("tab-try")}, dark = data.try?.dark ?? (Boolean(data.try) && (/"finish":"glow"/.test(JSON.stringify(data.try)) || [data.try, ...data.try.scenes].some(t => Object.keys(t.lights || {}).length > 0)));
  const show = name => {
    for (const k of ["build", "try"]) { $(`tab-${k}`).setAttribute("aria-selected", String(k === name)); $(`tab-${k}`).tabIndex = k === name ? 0 : -1; $(`panel-${k}`).hidden = k !== name; }
    $("stage").classList.toggle("dark", name === "try" && dark);
    $("fine").textContent = name === "build"
      ? "Animasjonen viser rekkefølgen, ikke hvert håndgrep. Den er laget fra 3D-modellen, og sier ikke at designet er testet."
      : `${data.try.result === "simulated" ? "I Claude er scenen fysikksimulert. Her spilles bevegelsene av uten fysikk." : "Dette er en illustrasjon, ikke en simulering."}${data.try.omitted.length ? ` Ikke tatt med: ${data.try.omitted.join(", ")}.` : ""}`;
    player.show(name);
  };
  for (const [k, b] of Object.entries(tabs)) {
    if (!b) { $(`tab-${k}`).hidden = true; continue; }
    b.addEventListener("click", () => show(k));
    b.addEventListener("keydown", e => { if (/^Arrow(Left|Right)$/.test(e.key) && tabs.build && tabs.try) { const o = k === "build" ? "try" : "build"; show(o); tabs[o].focus(); } });
  }
  document.querySelector(".tabs").hidden = !(tabs.build && tabs.try);

  if (data.build) {
    fillLists(data);
    $("step-range").max = String(player.steps.length);
    player.build.onChange(s => {
      const same = player.steps.filter(x => x.phase === s.step.phase), n = same.indexOf(s.step) + 1;
      $("phase").textContent = `${PHASE[s.step.phase]} · ${n} av ${same.length}`;
      $("step-title").textContent = s.step.title; $("step-note").textContent = s.step.note || "";
      $("step-range").value = String(s.index + 1); $("step-range").setAttribute("aria-valuetext", `Steg ${s.index + 1} av ${s.count}: ${s.step.title}`);
      $("play").textContent = s.playing ? "Pause" : "Spill av"; $("previous").disabled = s.index === 0; $("next").disabled = s.index === s.count - 1;
    });
    $("play").addEventListener("click", () => player.build.toggle());
    $("replay").addEventListener("click", () => player.build.replay());
    for (const [id, f] of [["next", "next"], ["previous", "previous"]]) $(id).addEventListener("click", () => { player.build[f](); player.build.replay(); });
    $("step-range").addEventListener("input", e => { player.build.go(Number(e.target.value) - 1); player.build.replay(); });
  }
  if (data.try) {
    data.try.scenes.forEach((s, i) => { const o = el("option", s.title); o.value = String(i); $("scene").append(o); });
    document.querySelector(".scene-pick").hidden = data.try.scenes.length < 2;
    $("scene").addEventListener("change", e => player.try.open(Number(e.target.value)));
    $("restart").addEventListener("click", () => player.try.restart());
    let shape = "";
    player.try.onChange(s => {
      const next = JSON.stringify([s.index, s.buttons.map(b => b.label), s.sliders.map(x => x.id), s.joints.map(j => j.name)]);
      if (next !== shape) {
        shape = next; $("buttons").replaceChildren(); $("sliders").replaceChildren();
        for (const b of s.buttons) { const e = el("button", b.label); e.dataset.i = String(b.i); e.addEventListener("click", () => player.try.press(b.i)); $("buttons").append(e); }
        const knob = (label, x, act) => { const l = document.createElement("label"), r = document.createElement("input"), row = document.createElement("span"); l.className = "knob"; row.append(el("b", label), document.createElement("output")); r.type = "range"; r.min = x.range[0]; r.max = x.range[1]; r.step = x.step || "any"; r.value = x.value; r.addEventListener("input", () => act(Number(r.value))); l.append(row, r); $("sliders").append(l); };
        s.sliders.forEach(x => knob(x.name, x, v => player.try.slide(x.id, v)));
        s.joints.forEach(j => knob(data.try.jointNames?.[j.name] || j.name.replaceAll("_", " "), j, v => player.try.joint(j.name, v)));
      }
      $("scene").value = String(s.index);
      for (const e of $("buttons").children) e.disabled = !s.buttons.find(b => String(b.i) === e.dataset.i)?.enabled;
      [...$("sliders").children].forEach((l, i) => { const x = [...s.sliders, ...s.joints][i]; l.querySelector("output").textContent = x.text; const r = l.querySelector("input"); if (document.activeElement !== r) r.value = String(x.value); });
    });
  }
  show(query.get("vis") === "try" && data.try ? "try" : data.build ? "build" : "try");
  document.documentElement.dataset.ready = "true";
  if (new URLSearchParams(location.search).has("test")) window.buildPlayer = player;
}
main().catch(e => { console.error(e); $("message").textContent = `${e.message || "Noe gikk galt."} Prøv å laste siden på nytt.`; document.documentElement.dataset.ready = "error"; });
