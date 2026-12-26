import test from "node:test";
import assert from "node:assert/strict";
import {existsSync, readFileSync, readdirSync, statSync} from "node:fs";
import {evaluate, fillText, format} from "../src/builds/formula.js";
import {createLoop} from "../src/builds/electronics.js";
import {measure} from "../src/builds/measure.js";
import {buttonGroups, direction, flattenSteps, planSteps} from "../src/builds/timeline.js";
import {findProject, projectLocalFileURL, renderProjectDetail} from "../src/components/project-card.js";
import {convertBuild, convertTry, parseJoints, parsePart, parseUses, plainAmounts, readAssemblies, readStl, resolveNames, rigidBetween, screwOf, weld, writeGlb} from "../scripts/import_3d_build.mjs";

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test("formulas: arithmetic, units, names and conditions without eval", () => {
  assert.equal(evaluate("2 + 3 * 4 ^ 2"), 50);
  assert.equal(evaluate("-2 ^ 2"), -4);
  near(evaluate("0.75 inch"), 19.05);
  near(evaluate("5 kg + 200 g"), 5200);
  near(evaluate("600 rpm"), 3600);
  near(evaluate("36 km/h"), 10000);
  near(evaluate("sin(30) + cos(60)"), 1);
  assert.equal(evaluate("if(h > 2 cm, 1, 0)", n => ({h: 25})[n]), 1);
  assert.equal(evaluate("lid.thick * 2", n => ({"lid.thick": 4})[n]), 8);
  assert.throws(() => evaluate("constructor(1)"), ReferenceError);
  assert.throws(() => evaluate("alert.x"), ReferenceError);
  assert.throws(() => evaluate("1; 2"), SyntaxError);
  assert.equal(fillText("Minst {t as length (cm):1} tykk", () => 25), "Minst 2,5 cm tykk");
  assert.equal(format(90, "angle"), "90°");
});

test("STL, rigid placement and joint screws", () => {
  const own = new Float64Array([0, 0, 0, 10, 0, 0, 0, 5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 7]);
  const place = v => { const out = new Float64Array(v.length); for (let i = 0; i < v.length; i += 3) { out[i] = -v[i + 1] + 3; out[i + 1] = v[i] - 2; out[i + 2] = v[i + 2] + 9; } return out; };
  const r = rigidBetween(own, place(own));
  near(r.error, 0); near(r.R[0][1], -1); near(r.t[2], 9);
  const s = screwOf(r);
  near(s.angle, 90); near(s.axis[2], 1); near(s.slide, 9); near(s.point[0], 2.5); near(s.point[1], 0.5);
  assert.equal(screwOf(rigidBetween(own, own)), null);
  assert.equal(weld(own).points.length / 3, 4);
  const buf = Buffer.alloc(84 + 50); buf.writeUInt32LE(1, 80); buf.writeFloatLE(4, 96);
  assert.equal(readStl(buf)[0], 4);
  assert.throws(() => readStl(Buffer.alloc(100, 1)));
  const glb = writeGlb([weld(own)], [{name: "a", mesh: 0, place: r}]);
  assert.equal(glb.toString("latin1", 0, 4), "glTF"); assert.equal(glb.readUInt32LE(8), glb.length);
});

test("design text: parts, uses, joints and names", () => {
  const p = parsePart('partdown 2\npart "Lid" {\n material "ASA" (density: 1 g/cm3)\n color "#aabbcc"\n made by saw then drill\n param t: length = 5 in 3..8 "Thickness"\n let twice = t * 2\n}');
  assert.deepEqual([p.label, p.material, p.color, p.made, p.params], ["Lid", "ASA", "#aabbcc", "saw then drill", {t: 5, twice: 10}]);
  const asm = 'use lid = part("lid.part")\n use s = part("screw.part", copies: 2)\n joint turn = revolute(a.b, c.d, limit: -90..90 deg, at: 30 deg)\n joint gear = revolute(a.b, c.d, follows: turn)\n// joint old = prismatic(a.b, c.d)';
  const uses = parseUses(asm);
  assert.equal(uses.get("s").file, "screw");
  assert.deepEqual(parseJoints(asm), [{name: "turn", kind: "revolute", range: [-90, 90], start: 30}]);
  assert.deepEqual(resolveNames("s", ["lid", "s[1]", "s[2]"], uses), ["s[1]", "s[2]"]);
  assert.deepEqual(resolveNames("screw.part", ["lid", "s[1]"], uses), ["s[1]"]);
  assert.throws(() => resolveNames("missing", ["lid"], uses));
  assert.equal(measure([{name: "lid", file: "lid", bounds: [0, 0, 0, 1, 2, 8]}], {lid: {t: 5}})("lid.zsize"), 8);
});

test("sub-assemblies: bodies, joints and main parameters get their full names", () => {
  const files = {main: 'assembly "M" {\n param hose: length = 13.6 in 11..21 "Slange"\n use left = assembly("box.asm", hose: hose)\n use nut = part("nut.part")\n}', box: 'assembly "B" {\n param hose: length = 10\n use lid = part("lid.part")\n use tail = part("tail.part", hose: hose)\n joint turn = revolute(a.b, c.d, limit: 0..90 deg)\n}'};
  const t = readAssemblies(n => files[n] || "");
  assert.deepEqual([...t.uses.keys()], ["nut", "left.lid", "left.tail"]);
  assert.equal(t.joints[0].name, "left.turn"); assert.equal(t.params.main.hose, 13.6);
  assert.match(t.uses.get("left.tail").args, /@box\(, hose: hose\)$/);
  assert.throws(() => readAssemblies(() => 'use a = assembly("main.asm")'), /for mange nivåer/);
  assert.equal(measure([], t.params)("main.hose"), 13.6);
});

test("Build it: parts bring what is joined to them, and hidden work stays hidden", () => {
  const uses = parseUses('use a = part("a.part")\nuse b = part("b.part")\nuse c = part("c.part")\nuse d = part("d.part")'), names = ["a", "b", "c", "d"];
  const build = convertBuild({title: "Build it", steps: [
    {title: "1", moves: [{add: "b", on: "a", from: "+x", by: "press"}]}, {title: "2", moves: [{add: "a", on: "c", from: "-z"}]}, {title: "3", moves: [{up: "-z", on: "c"}, {add: "d", on: "c", from: [0, 3, 4]}]}
  ]}, names, uses, new Map([["d", {made: "print"}]]), () => 0);
  const steps = flattenSteps(build);
  assert.deepEqual(steps.map(s => s.phase), ["making", "steps", "steps", "steps"]);
  const plans = planSteps(steps, names);
  assert.deepEqual(plans[1].shown.sort(), ["a", "b"]);
  assert.deepEqual(plans[2].moves[0].bodies.sort(), ["a", "b"]);
  assert.deepEqual(plans[3].moves[1].from, [0, 0.6, 0.8]);
  assert.equal(plans[3].up, "-z");
  assert.deepEqual(direction("y"), [0, 1, 0]);
});

test("Try it: buttons, dropped physics, lamps and a sensing loop", () => {
  const t = convertTry({title: "Try it", props: {apple: {model: "apple", grams: 5}, ceil: {shapes: [{box: [1, 1, 1], finish: "glow"}]}}, lights: {lamp: {on: "a", toward: [0, 0, 1], lm: 0}, room: {on: "ceil", lm: 9}},
    electronics: {sensors: {key: {touch: "a"}}, loop: {on: "mod(on + rose(key), 2)"}, outputs: [{light: "lamp", when: "on", lm: 100}]},
    scenes: [{title: "S", steps: [{t: 0, for: 1, change: "a", shift: [1, 0, 0]}, {t: 3, for: 0.2, push: ["a", 0, 0, 0], button: "Trykk"}, {t: 3.5, for: 1, change: "a", shift: [0, 0, 0]}]}]}, ["a"], new Map());
  assert.deepEqual(Object.keys(t.props), []); assert.deepEqual(Object.keys(t.lights), ["lamp"]);
  assert.ok(t.omitted.some(x => x.includes("fysikk"))); assert.ok(t.omitted.some(x => x.includes("apple")));
  const g = buttonGroups(t.scenes[0].steps);
  assert.deepEqual(g.map(x => [x.button, x.steps.map(s => s.at)]), [[null, [0]], ["Trykk", [0, 0.5]]]);
  let key = 0;
  const loop = createLoop(t.electronics.loop, () => ({key}), () => undefined);
  key = 2; loop.run(0.05); loop.run(0.05); assert.equal(loop.values.on, 1);
  key = 0; loop.run(0.05); key = 2; loop.run(0.05); assert.equal(loop.values.on, 0);
});

test("Try it: outputs can use not()", () => {
  const loop = createLoop({}, () => ({key: 1}), () => undefined);
  loop.run(0.05);
  assert.equal(loop.read("not(key)"), 0); assert.equal(loop.read("key * not(0)"), 1);
});

test("Build it: a step without moves keeps the last picture", () => {
  const plans = planSteps([{phase: "steps", moves: [{do: "add", bodies: ["a"]}], bodies: ["a"]}, {phase: "steps", moves: []}], ["a", "b"]);
  assert.ok(plans[1].shown.length > 0);
});

test("published builds are complete and every step refers to real bodies", () => {
  const root = new URL("../assets/builds/", import.meta.url);
  const slugs = readdirSync(root).filter(n => statSync(new URL(n, root)).isDirectory());
  for (const s of ["dykkelykt", "dpv", "vannstyring"]) assert.ok(slugs.includes(s));
  for (const slug of slugs) {
    const d = JSON.parse(readFileSync(new URL(`${slug}/build.json`, root), "utf8")), names = d.bodies.map(b => b.name), known = new Set(names);
    assert.equal(d.slug, slug); assert.ok(existsSync(new URL(`${slug}/model.glb`, root)));
    const glb = readFileSync(new URL(`${slug}/model.glb`, root)), json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
    assert.deepEqual(new Set(json.nodes.flatMap(n => n.extras?.body ?? [])), known);
    assert.ok(glb.length < 4_000_000, `${slug} is too heavy for phones`);
    assert.ok(d.build || d.try, `${slug} has nothing to show`);
    const steps = d.build ? flattenSteps(d.build) : [], plans = planSteps(steps, names);
    for (const p of plans) for (const b of [...p.shown, ...p.moves.flatMap(m => m.bodies || [])]) assert.ok(known.has(b), `${slug}: ${b}`);
    if (steps.some(s => s.phase === "steps")) assert.equal(plans.at(-1).shown.length, names.length);
    for (const s of d.try?.scenes || []) for (const x of s.steps) for (const b of x.bodies || []) assert.ok(known.has(b));
  }
});

test("project card links to the build page, and only to a plain model name", () => {
  const project = JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url), "utf8")).find(p => p.slug === "dykkelykt");
  assert.match(renderProjectDetail(project), /href="\.\/assets\/builds\/index\.html\?modell=dykkelykt"/);
  for (const p of JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url), "utf8"))) for (const l of p.links || []) {
    const slug = /builds\/index\.html\?modell=(.+)$/.exec(l.url)?.[1];
    if (slug) assert.ok(existsSync(new URL(`../assets/builds/${slug}/build.json`, import.meta.url)), slug);
  }
  for (const bad of ["./assets/builds/index.html?modell=../x", "./assets/builds/index.html?modell=a&b=1", "https://example.com/assets/builds/index.html?modell=a"]) assert.equal(projectLocalFileURL(bad), "");
});

test("a scene can start with a joint in another position than the model was drawn in", () => {
  const tab = {title: "T", joints: {lid: {start: 0, sound: "plain"}, knob: {start: "sett * 2"}}, scenes: []};
  assert.deepEqual(convertTry(tab, ["a"], new Map()).starts, {lid: 0});
  assert.equal(convertTry({title: "T", scenes: []}, ["a"], new Map()).starts, undefined);
});

test("the irrigation project gathers its models, and the two earlier project links still lead there", () => {
  const projects = JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url), "utf8")), project = projects.find(p => p.slug === "vanningsanlegg"), html = renderProjectDetail(project);
  for (const old of ["vanningsanlegg", "vannstyring", "dryppvanning-tommeventil"]) assert.equal(findProject(projects, old), project);
  assert.equal(findProject(projects, "finnes-ikke"), undefined);
  assert.ok(html.indexOf("Valgt løsning</h2>") < html.indexOf("Alternativer</h2>"));
  assert.equal(project.models.length, 4);
  for (const m of project.models) {
    assert.ok(html.includes(`href="${m.url}"`)); assert.ok(existsSync(new URL(`../${m.image.slice(2)}`, import.meta.url)), m.image);
    const slug = m.url.split("=")[1];
    assert.equal(JSON.parse(readFileSync(new URL(`../assets/builds/${slug}/build.json`, import.meta.url), "utf8")).project, "vanningsanlegg");
  }
  assert.ok(!renderProjectDetail({...project, models: [{title: "x", url: "javascript:alert(1)"}]}).includes("project-build"));
});

test("the DPV project shows two designs with pros and cons, and imported STEP bodies have readable names", () => {
  const project = JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url), "utf8")).find(p => p.slug === "dpv"), html = renderProjectDetail(project);
  assert.deepEqual(project.models.map(m => m.url.split("=")[1]), ["dpv-linje", "dpv"]);
  for (const m of project.models) {
    assert.ok(m.pros.length && m.cons.length && html.includes(`<li>${m.pros[0]}</li>`) && html.includes(`<li>${m.cons[0]}</li>`));
    const d = JSON.parse(readFileSync(new URL(`../assets/builds/${m.url.split("=")[1]}/build.json`, import.meta.url), "utf8"));
    assert.equal(d.project, "dpv"); assert.ok(d.build && d.try);
    assert.equal(d.bodies.find(b => b.name === "dpv.dyse").made, "print"); assert.ok(d.bodies.every(b => !/^(dpv|av|rotor)\./.test(b.label)));
  }
  assert.ok(renderProjectDetail({...project, models: [{...project.models[0], pros: ["<b>x</b>"]}]}).includes("&lt;b&gt;x"));
  assert.deepEqual(resolveNames("main.asm#a", ["a", "b"], new Map()), ["a"]);
});

test("newer tabs with units on every amount become plain numbers, and copies of a prop become shapes", () => {
  const tab = plainAmounts({title: "3 m", camera: {from: ["24 deg", "6 deg"], span: "82 cm"}, scenes: [{title: "S", steps: [{t: "0.7 s", for: "500 ms", drive: "lift", to: "30 mm", button: "2 s"}]}], props: {cap: {at: ["a.x + 5 mm", 0, 0], copies: [{at: ["1 mm", 0, 0]}, {at: ["b.x", 0, "2 mm"]}], shapes: [{ball: "3 mm", at: ["4 mm", 0, 0]}]}}});
  assert.equal(tab.title, "3 m"); assert.deepEqual(tab.camera, {from: [24, 6], span: 820});
  assert.deepEqual(tab.scenes[0].steps[0], {t: 0.7, for: 0.5, drive: "lift", to: 30, button: "2 s"});
  assert.equal(tab.props.cap.at[0], "a.x + 5 mm");
  const {shapes} = convertTry(tab, ["lift"], new Map()).props.cap;
  assert.equal(shapes.length, 2); assert.equal(evaluate(shapes[0].at[0]), 5); assert.equal(evaluate(shapes[1].at[0], n => (n === "b.x" ? 6 : undefined)), 10);
  assert.equal(shapes[1].at[2], 2);
});
