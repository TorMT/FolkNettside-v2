/* Build it and Try it player for designs imported from Claude's 3D Builds (scripts/import_3d_build.mjs). */
import {evaluate, format} from "./formula.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";
import {createLoop} from "./electronics.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";
import {measure} from "./measure.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";
import {buttonGroups, direction, flattenSteps, planSteps} from "./timeline.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";

const THREE_URL = "https://esm.sh/three@0.180.0";
const SECONDS = {place: 1.1, press: 1.3, snap: 1.2, screw: 2, turn: 0.8};
const ease = u => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
const clamp01 = u => Math.min(1, Math.max(0, u));

export async function createPlayer(stage, data, base) {
  const [THREE, {OrbitControls}, {GLTFLoader}, {toCreasedNormals}] = await Promise.all([
    import(THREE_URL), import(`${THREE_URL}/examples/jsm/controls/OrbitControls.js`),
    import(`${THREE_URL}/examples/jsm/loaders/GLTFLoader.js`), import(`${THREE_URL}/examples/jsm/utils/BufferGeometryUtils.js`)
  ]);
  const gltf = await new GLTFLoader().loadAsync(new URL(data.model, base).href);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const V = (...a) => new THREE.Vector3(...a), M = () => new THREE.Matrix4();

  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.localClippingEnabled = true;
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 1, 20000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x70808f, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(0.5, 0.9, 0.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(-0.6, 0.2, -0.6); scene.add(rim);
  camera.position.set(500, 340, 620);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.12;

  const Z_UP = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), data.up === "y" ? 0 : -Math.PI / 2);
  const root = new THREE.Group(); root.quaternion.copy(Z_UP); scene.add(root);
  const info = new Map(data.bodies.map(b => [b.name, b]));

  const bodies = new Map();
  gltf.scene.updateMatrixWorld(true);
  const nodes = [];
  gltf.scene.traverse(o => { if (o.userData?.body) nodes.push(o); });
  const shared = new Map();
  for (const node of nodes) {
    const b = info.get(node.userData.body), mesh = node.children[0];
    if (!b || !mesh) continue;
    if (!shared.has(mesh.geometry)) {
      const g = mesh.geometry.clone(), src = g.getAttribute("position"), pos = new Float32Array(src.count * 3);
      for (let i = 0; i < src.count; i++) { pos[i * 3] = src.getX(i) * mesh.scale.x + mesh.position.x; pos[i * 3 + 1] = src.getY(i) * mesh.scale.y + mesh.position.y; pos[i * 3 + 2] = src.getZ(i) * mesh.scale.z + mesh.position.z; }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const smooth = toCreasedNormals(g, 0.6); smooth.computeBoundingBox(); shared.set(mesh.geometry, smooth);
    }
    const glass = /glass/i.test(b.material || ""), metal = /6061|7075|alumin|steel|stainless|copper|brass|titan/i.test(b.material || "");
    const material = new THREE.MeshStandardMaterial({color: b.color, roughness: metal ? 0.42 : 0.68, metalness: metal ? 0.35 : 0, side: THREE.DoubleSide});
    const m = new THREE.Mesh(shared.get(mesh.geometry), material);
    m.matrixAutoUpdate = false; m.visible = false; root.add(m);
    const lo = V(...b.bounds.slice(0, 3)), hi = V(...b.bounds.slice(3));
    bodies.set(b.name, {name: b.name, mesh: m, material, color: new THREE.Color(b.color), place: node.matrix.clone(), box: new THREE.Box3(lo, hi), local: m.geometry.boundingBox, opacity: glass ? 0.4 : 1});
  }
  const names = [...bodies.keys()];

  /* ----- drawing ----- */
  let dirty = true, tick = null, camTween = null, last = 0, alive = true;
  const look = (b, {opacity = 1, tint = 0, color = null, glow = 0} = {}) => {
    const o = b.opacity * opacity, m = b.material;
    m.opacity = o; m.transparent = o < 0.999; m.depthWrite = o > 0.6;
    m.color.copy(color || b.color);
    m.emissive.set(glow ? 0xffe2a0 : 0x2f7fd6); m.emissiveIntensity = glow || tint;
    m.clippingPlanes = null;
    b.mesh.renderOrder = o < 0.999 ? 1 : 0;
  };
  const put = (b, matrix) => { b.mesh.matrix.copy(matrix); b.mesh.matrixWorldNeedsUpdate = true; };
  const hideAll = () => { for (const b of bodies.values()) b.mesh.visible = false; };
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  };
  const watcher = new ResizeObserver(resize); watcher.observe(stage); resize();
  controls.addEventListener("change", () => { dirty = true; });
  controls.addEventListener("start", () => { camTween = null; });
  const frame = now => {
    if (!alive) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (document.hidden) return;
    if (tick?.(dt)) dirty = true;
    if (camTween) {
      camTween.u = reduced ? 1 : Math.min(1, camTween.u + dt / camTween.seconds);
      const e = ease(camTween.u);
      camera.position.lerpVectors(camTween.p0, camTween.p1, e); controls.target.lerpVectors(camTween.t0, camTween.t1, e);
      if (camTween.u >= 1) camTween = null;
      dirty = true;
    }
    controls.update();
    if (dirty) { dirty = false; renderer.render(scene, camera); }
  };
  requestAnimationFrame(frame);
  const moveCamera = (position, target, seconds = 0.8) => { camTween = {p0: camera.position.clone(), p1: position, t0: controls.target.clone(), t1: target, u: 0, seconds}; };
  const distanceFor = radius => { const v = camera.fov * Math.PI / 360, h = Math.atan(Math.tan(v) * camera.aspect); return radius / Math.sin(Math.min(v, h)); };
  const fit = (box, dir = null) => {
    const c = box.getCenter(V()), r = Math.max(box.getSize(V()).length() / 2, 8);
    const d = (dir || camera.position.clone().sub(controls.target)).normalize().multiplyScalar(distanceFor(r) * 0.92);
    camera.near = Math.max(0.5, r / 50); camera.far = r * 60 + 5000; camera.updateProjectionMatrix();
    controls.minDistance = r * 0.4; controls.maxDistance = r * 14;
    moveCamera(c.clone().add(d), c);
  };

  /* ----- Build it ----- */
  const steps = flattenSteps(data.build), plans = planSteps(steps, names);
  const upTurn = up => new THREE.Quaternion().setFromUnitVectors(V(...direction(up)), data.up === "y" ? V(0, 1, 0) : V(0, 0, 1));
  const stock = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({color: 0xaeb6bf, transparent: true, roughness: 0.5, metalness: 0.2, depthWrite: false}));
  stock.visible = false; stock.renderOrder = 2; root.add(stock);
  const cut = new THREE.Plane(V(0, -1, 0), 0);

  function segments(plan) {
    const list = []; let t = 0.15;
    for (const m of plan.moves) {
      if (m.turn) { list.push({turn: m.turn, start: t, end: t + SECONDS.turn}); t += SECONDS.turn; }
      if (m.bodies) { const d = SECONDS[m.by] || SECONDS.place; list.push({move: m, start: t, end: t + d}); t += d + 0.12; }
    }
    return list;
  }
  const lengths = plans.map((p, i) => steps[i].phase === "steps" ? Math.max(1.2, (segments(p).at(-1)?.end || 0) + 0.25) : steps[i].phase === "making" ? 2.8 : 2);

  const layouts = new Map();
  function layout(plan) { // parts being made: in their own axes, standing on the floor in rows
    if (layouts.has(plan)) return layouts.get(plan);
    const list = plan.shown.map(n => bodies.get(n)).filter(Boolean).map(b => ({b, size: b.local.getSize(V()), c: b.local.getCenter(V())}));
    if (list.length > 2) list.sort((a, b) => b.size.y - a.size.y);
    const gap = Math.max(...list.map(x => Math.max(x.size.x, x.size.y))) * 0.1, area = list.reduce((s, x) => s + (x.size.x + gap) * (x.size.y + gap), 0);
    const width = Math.max(Math.sqrt(area * 1.7), ...list.map(x => x.size.x + gap)), spots = [];
    let x = 0, y = 0, deep = 0;
    for (const o of list) {
      if (x && x + o.size.x > width) { x = 0; y -= deep + gap; deep = 0; }
      spots.push({b: o.b, at: V(x + o.size.x / 2 - o.c.x, y - o.size.y / 2 - o.c.y, -o.b.local.min.z)});
      x += o.size.x + gap; deep = Math.max(deep, o.size.y);
    }
    layouts.set(plan, spots);
    return spots;
  }

  function drawStep(i, t) {
    const step = steps[i], plan = plans[i], turnQ = new THREE.Quaternion();
    hideAll(); stock.visible = false;
    if (step.phase === "making") {
      const u = clamp01(t / (lengths[i] - 0.5)), spots = layout(plan), top = Math.max(...spots.map(s => s.b.local.max.z - s.b.local.min.z));
      const by = step.by, bare = new THREE.Color(step.color || "#b4bac1");
      for (const {b, at} of spots) {
        const spin = M(), c = b.local.getCenter(V());
        const angle = by === "turn" ? (1 - ease(u)) * Math.PI * 10 : by === "print" || step.first ? 0 : (1 - ease(u)) * -0.7;
        spin.makeTranslation(at.x + c.x, at.y + c.y, 0).multiply(M().makeRotationZ(angle)).multiply(M().makeTranslation(-c.x, -c.y, at.z));
        put(b, spin); b.mesh.visible = true;
        look(b, {color: step.bare ? (by === "coat" ? bare.clone().lerp(b.color, ease(u)) : bare) : null});
        if (by === "print") { cut.constant = u * top * 1.002 + 0.01; if (u < 1) b.material.clippingPlanes = [cut]; }
        if (step.first && by && !["print", "coat", "drill", "thread"].includes(by) && u < 1) {
          const s = b.local.getSize(V()).multiplyScalar(1.03), round = by === "turn";
          const kind = `${b.name}|${round}`;
          if (stock.userData.kind !== kind) { stock.geometry.dispose(); stock.geometry = round ? new THREE.CylinderGeometry(Math.max(s.x, s.y) / 2, Math.max(s.x, s.y) / 2, s.z, 64).rotateX(Math.PI / 2) : new THREE.BoxGeometry(s.x, s.y, s.z); stock.userData.kind = kind; }
          stock.position.set(at.x + c.x, at.y + c.y, s.z / 2); stock.material.opacity = 0.92 * (1 - ease(u)); stock.visible = true;
        }
      }
      root.quaternion.copy(Z_UP);
      return;
    }
    const shown = new Set(plan.shown), coming = new Map();
    let up = plan.upBefore || "+z";
    turnQ.copy(upTurn(up));
    const list = segments(plan);
    for (const s of list) {
      if (s.turn) { const u = ease((t - s.start) / (s.end - s.start)); turnQ.slerp(upTurn(s.turn), u); }
      else for (const n of s.move.bodies) if (!coming.has(n)) coming.set(n, s);
    }
    const reach = reachOf(plan);
    const enclosing = new Set();
    for (const [n, s] of coming) {
      const inner = bodies.get(n)?.box; if (!inner) continue;
      const c = inner.getCenter(V()), size = inner.getSize(V()).length();
      for (const o of shown) { const b = bodies.get(o); if (o !== n && !s.move.bodies.includes(o) && b.box.containsPoint(c) && b.box.getSize(V()).length() > size * 1.02) enclosing.add(o); }
    }
    for (const n of shown) {
      const b = bodies.get(n), s = coming.get(n);
      if (!b) continue;
      if (!s) { put(b, b.place); b.mesh.visible = true; look(b, {opacity: enclosing.has(n) ? 0.24 : 1}); continue; }
      const raw = (t - s.start) / (s.end - s.start);
      if (raw < 0) continue;
      const u = ease(raw), d = V(...s.move.from), shift = d.clone().multiplyScalar((1 - u) * reach), A = M().makeTranslation(shift.x, shift.y, shift.z);
      if (s.move.by === "screw" && u < 1) {
        const c = b.box.getCenter(V());
        A.multiply(M().makeTranslation(c.x, c.y, c.z)).multiply(M().makeRotationAxis(d, (1 - u) * Math.PI * 6)).multiply(M().makeTranslation(-c.x, -c.y, -c.z));
      }
      put(b, A.multiply(b.place)); b.mesh.visible = true;
      const done = clamp01((t - s.end) / 0.3);
      look(b, {opacity: Math.min(1, raw * 6) * (enclosing.has(n) && done >= 1 ? 0.24 : 1), tint: (s.move.glue ? 0.42 : 0.2) * (1 - done)});
    }
    root.quaternion.copy(Z_UP).multiply(turnQ);
  }
  /* How far away parts start. Small parts on a big thing come from nearby, so that the view can stay close. */
  function reachOf(plan) {
    const all = unionBox(plan.shown).getSize(V()).length(), mine = unionBox(plan.moves.flatMap(m => m.bodies || []));
    return Math.max(45, Math.min(all * 0.42, mine.isEmpty() ? Infinity : mine.getSize(V()).length() * 1.5));
  }
  function unionBox(list) { const box = new THREE.Box3(); for (const n of list) if (bodies.has(n)) box.union(bodies.get(n).box); return box; }
  function stepBox(i) {
    const step = steps[i], plan = plans[i], box = new THREE.Box3();
    if (step.phase === "making") { for (const {b, at} of layout(plan)) box.union(b.local.clone().translate(at)); return box.applyMatrix4(M().makeRotationFromQuaternion(Z_UP)); }
    box.copy(unionBox(plan.shown));
    const mine = unionBox(plan.moves.flatMap(m => m.bodies || []));
    if (!mine.isEmpty() && mine.getSize(V()).length() < box.getSize(V()).length() * 0.35) box.copy(mine.expandByScalar(Math.max(reachOf(plan) * 0.9, mine.getSize(V()).length() * 0.6)).intersect(box));
    const q = Z_UP.clone().multiply(upTurn(plan.up));
    const out = box.applyMatrix4(M().makeRotationFromQuaternion(q)), pad = plan.moves.length ? out.getSize(V()).length() * 0.12 : 0;
    return out.expandByScalar(pad);
  }

  let current = 0, time = 0, playing = false, onStep = () => {}, mode = null;
  const buildTick = dt => {
    if (!playing) return false;
    time += dt;
    if (time >= lengths[current] + 0.7) {
      if (current < steps.length - 1) go(current + 1, true); else { playing = false; time = lengths[current]; onStep(state()); }
    }
    drawStep(current, Math.min(time, lengths[current]));
    return true;
  };
  const state = () => ({index: current, step: steps[current], count: steps.length, playing});
  function go(i, play = playing) {
    current = Math.max(0, Math.min(steps.length - 1, i)); playing = play; time = reduced ? lengths[current] : 0;
    drawStep(current, time); fit(stepBox(current)); dirty = true; onStep(state());
  }

  /* ----- Try it ----- */
  const facts = measure(data.bodies, data.params);
  const joints = new Map(data.joints.map(j => [j.name, j]));
  let world = null;
  const nameLookup = w => {
    const busy = new Set();
    const get = n => {
      if (w.sliders.has(n)) return w.sliders.get(n).value;
      if (w.vars.has(n)) return w.vars.get(n);
      if (Object.hasOwn(w.let, n)) { if (busy.has(n)) throw new ReferenceError(`«${n}» viser til seg selv`); busy.add(n); try { return evaluate(w.let[n], get); } finally { busy.delete(n); } }
      if (w.joints.has(n)) return w.joints.get(n);
      return facts(n);
    };
    return get;
  };
  const num = (x, otherwise = 0) => { try { const v = evaluate(x, world.get); return Number.isFinite(v) ? v : otherwise; } catch { return otherwise; } };
  const vec = a => V(...a.map(x => num(x)));

  function shapeMesh(s) {
    const v = a => a.map(p => p.map(x => num(x)));
    let g;
    if (s.box) g = new THREE.BoxGeometry(...s.box.map(x => num(x, 1)));
    else if (s.cylinder) g = new THREE.CylinderGeometry(num(s.cylinder[0]) / 2, num(s.cylinder[0]) / 2, num(s.cylinder[1]), 48).rotateX(Math.PI / 2);
    else if (s.ball !== undefined) { const d = Array.isArray(s.ball) ? s.ball.map(x => num(x, 1)) : [1, 1, 1].map(() => num(s.ball, 1)); g = new THREE.SphereGeometry(0.5, 40, 24).scale(...d); }
    else if (s.lathe) g = new THREE.LatheGeometry(v(s.lathe).map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), 64).rotateX(Math.PI / 2);
    else if (s.tube) {
      const p = v(s.tube).map(a => V(...a)), d = (Array.isArray(s.d) ? s.d : [s.d ?? 2]).map(x => num(x, 2)), rings = Math.max(12, p.length * 8), curve = new THREE.CatmullRomCurve3(p, false, "catmullrom", s.flow ? 0.5 : 0.1);
      g = new THREE.TubeGeometry(curve, rings, 0.5, 16);
      const q = g.getAttribute("position");
      for (let i = 0; i <= rings; i++) {
        const at = i / rings * (d.length - 1), k = Math.min(d.length - 1, Math.floor(at)), w = d[k] + ((d[k + 1] ?? d[k]) - d[k]) * (at - k), c = curve.getPointAt(i / rings);
        for (let j = 0; j <= 16; j++) { const n = i * 17 + j; q.setXYZ(n, c.x + (q.getX(n) - c.x) * w, c.y + (q.getY(n) - c.y) * w, c.z + (q.getZ(n) - c.z) * w); }
      }
      g.userData.long = curve.getLength();
      g.computeVertexNormals();
    }
    else { const p = v(s.prism), w = num(s.width, 10); g = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(a => new THREE.Vector2(a[0], a[1]))), {depth: w, bevelEnabled: false}).translate(0, 0, -w / 2).rotateX(Math.PI / 2); }
    const color = Array.isArray(s.color) ? s.color[0] : s.color || "#9aa4ae", glow = s.finish === "glow";
    const m = glow ? new THREE.MeshBasicMaterial({color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide})
      : new THREE.MeshStandardMaterial({color, transparent: true, roughness: s.finish === "metal" ? 0.35 : s.finish === "gloss" ? 0.25 : 0.7, metalness: s.finish === "metal" ? 0.5 : 0});
    if (glow && s.lathe) { // light fades along its beam
      g.computeBoundingBox();
      const z = g.getAttribute("position"), lo = g.boundingBox.min.z, span = Math.max(1, g.boundingBox.max.z - lo), c = new Float32Array(z.count * 3);
      for (let i = 0; i < z.count; i++) c.fill((1 - (z.getZ(i) - lo) / span) ** 1.4, i * 3, i * 3 + 3);
      g.setAttribute("color", new THREE.BufferAttribute(c, 3)); m.vertexColors = true;
    }
    if (s.lathe && !glow) m.side = THREE.DoubleSide;
    if (s.flow && s.tube) { // streaks that run along the stream
      const c = document.createElement("canvas"); c.width = 128; c.height = 32;
      const x = c.getContext("2d"); x.fillStyle = "#bbb"; x.fillRect(0, 0, 128, 32);
      for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + (i * 37 % 60) / 100})`; x.fillRect(i * 53 % 128, i * 11 % 32, 8 + i * 7 % 22, 1.5); }
      m.map = new THREE.CanvasTexture(c); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(Math.max(1, g.userData.long / 160), 2);
      m.depthWrite = false; m.side = THREE.DoubleSide;
    }
    const mesh = new THREE.Mesh(g, m); mesh.userData.flow = m.map ? num(s.flow) / 160 : 0; mesh.userData.base = glow ? 1 : s.finish === "glass" ? 0.35 : s.flow ? 0.6 : 1; mesh.renderOrder = glow ? 3 : 0;
    if (s.at) mesh.position.copy(vec(s.at));
    if (s.turn) mesh.rotation.set(...s.turn.map(x => num(x) * Math.PI / 180), "ZYX");
    return mesh;
  }

  /* A lamp's beam: a cone from the lit face, fading with distance. */
  const KELVIN = k => new THREE.Color(k < 3500 ? "#ffd49a" : k < 5000 ? "#fff0cf" : "#eef5ff");
  function lightMesh(l) {
    const host = bodies.get(l.on), box = host?.local || new THREE.Box3(V(-5, -5, -5), V(5, 5, 5)), d = vec(l.toward).normalize(), size = box.getSize(V()), c = box.getCenter(V());
    const depth = Math.abs(size.x * d.x) + Math.abs(size.y * d.y) + Math.abs(size.z * d.z), r0 = Math.max(2, (size.length() ** 2 - depth ** 2) ** 0.5 / Math.SQRT2 / 2 * 0.8), long = Math.max(400, r0 * 22);
    const r1 = r0 + long * Math.tan(num(l.beam, 60) * Math.PI / 360);
    const cone = shapeMesh({lathe: [[0, 0], [r0, 0], [r1, long], [0, long]], finish: "glow", color: "#ffffff"});
    cone.material.color.copy(l.color ? new THREE.Color(Array.isArray(l.color) ? l.color[0] : l.color) : KELVIN(num(l.kelvin, 5000)));
    cone.position.copy(c).addScaledVector(d, depth / 2); cone.quaternion.setFromUnitVectors(V(0, 0, 1), d);
    return cone;
  }

  const fresh = p => ({opacity: p?.opacity === undefined ? 1 : num(p.opacity, 1), shift: V(), scale: V(1, 1, 1).multiplyScalar(typeof p?.scale === "number" ? p.scale : 1), carry: V(), color: null, glow: 0});
  function bodyMatrix(n, bare = false) {
    const b = bodies.get(n), s = world.state.get(n), A = M().makeTranslation(s.carry.x, s.carry.y, s.carry.z);
    for (const j of joints.values()) {
      const k = j.screws[n], q = world.joints.get(j.name) - j.start;
      if (!k || Math.abs(q) < 1e-9) continue;
      const a = V(...k.axis), p = V(...k.point), d = a.clone().multiplyScalar(k.slide * q);
      A.multiply(M().makeTranslation(p.x + d.x, p.y + d.y, p.z + d.z)).multiply(M().makeRotationAxis(a, k.turn * q * Math.PI / 180)).multiply(M().makeTranslation(-p.x, -p.y, -p.z));
    }
    if (world.pressed.has(n)) { const f = world.pressed.get(n); A.premultiply(M().makeTranslation(f.x, f.y, f.z)); }
    A.premultiply(world.base).multiply(b.place);
    return bare ? A : A.multiply(M().makeTranslation(s.shift.x, s.shift.y, s.shift.z)).multiply(M().makeScale(s.scale.x, s.scale.y, s.scale.z));
  }
  const frameOf = n => (n === "design" ? world.base.clone() : bodies.has(n) ? bodyMatrix(n) : world.props.has(n) ? world.props.get(n).group.matrix.clone() : M());
  const point = p => (typeof p[0] === "string" && p.length === 4 ? vec(p.slice(1)).applyMatrix4(frameOf(p[0])) : vec(p));

  function drawTry() {
    for (const [n, b] of bodies) {
      const s = world.state.get(n);
      put(b, bodyMatrix(n)); b.mesh.visible = s.opacity > 0.01; look(b, {opacity: s.opacity, color: s.color, glow: s.glow});
    }
    for (const p of world.props.values()) {
      const s = p.state, at = p.def.at || [0, 0, 0], named = typeof at[0] === "string";
      const m = p.def.on ? frameOf(p.def.on) : named ? frameOf(at[0]) : M();
      const o = vec(named ? at.slice(1) : at), r = (p.def.turn || [0, 0, 0]).map(x => num(x) * Math.PI / 180);
      m.multiply(M().makeTranslation(o.x, o.y, o.z)).multiply(M().makeRotationFromEuler(new THREE.Euler(...r, "ZYX"))).multiply(M().makeTranslation(s.shift.x, s.shift.y, s.shift.z)).multiply(M().makeScale(s.scale.x, s.scale.y, s.scale.z));
      p.group.matrix.copy(M().makeTranslation(s.carry.x, s.carry.y, s.carry.z).multiply(m)); p.group.matrixWorldNeedsUpdate = true;
      p.group.visible = s.opacity > 0.005;
      p.group.children.forEach(c => { c.material.opacity = c.userData.base * s.opacity; if (s.color) c.material.color.copy(s.color); });
    }
    drawLights(); drawTaps();
  }
  function drawLights() {
    for (const l of world.lights.values()) {
      const lit = Math.sqrt(clamp01(l.now / 1500));
      l.group.matrix.copy(frameOf(l.def.on)); l.group.matrixWorldNeedsUpdate = true; l.group.visible = lit > 0.01;
      l.group.children[0].material.opacity = 0.42 * lit;
      const b = bodies.get(l.def.on);
      if (b && lit > 0.01) { b.material.emissive.set(0xfff4d8); b.material.emissiveIntensity = lit * 0.9; }
    }
  }
  const middle = n => { const b = bodies.get(n), p = world.props.get(n); return b ? b.local.getCenter(V()).applyMatrix4(bodyMatrix(n)) : p ? V().setFromMatrixPosition(p.group.matrix) : V(); };
  function readSensors() {
    const out = {};
    for (const [name, s] of Object.entries(world.electronics.sensors)) {
      if (s.touch) out[name] = world.touch.get(s.touch) || 0;
      else if (s.joint) out[name] = world.joints.get(s.joint) ?? 0;
      else if (s.track) {
        const from = s.from || [0, 0, 0], named = typeof from[0] === "string", local = named ? from.slice(1) : from, inverse = frameOf(named ? from[0] : "").invert();
        const p = middle(s.track).applyMatrix4(inverse).sub(vec(local));
        Object.assign(out, {[name]: p.length(), [`${name}.x`]: p.x, [`${name}.y`]: p.y, [`${name}.z`]: p.z});
      }
    }
    return out;
  }
  function applyOutputs(dt) {
    const rate = Math.min(1, dt * 14), value = x => { try { return world.loop.read(x, x); } catch (e) { console.warn(e.message); return 0; } }, chosen = new Map();
    for (const o of world.electronics.outputs) { const id = o.light ? `light:${o.light}` : o.motor ? `motor:${o.motor}` : `change:${o.change}`; if (!chosen.has(id)) chosen.set(id, null); if (o.when === undefined || value(o.when) > 0) chosen.set(id, o); }
    let moving = false;
    const glide = (now, goal) => { if (Math.abs(goal - now) < 1e-3) return goal; moving = true; return now + (goal - now) * rate; };
    for (const [id, o] of chosen) {
      const [kind, name] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)];
      if (kind === "light" && world.lights.has(name)) { const l = world.lights.get(name); l.now = glide(l.now, o ? value(o.lm ?? l.def.lm ?? 0) : num(l.def.lm)); }
      if (kind === "motor" && o && world.joints.has(name)) { const now = world.joints.get(name), goal = value(o.to), most = value(o.speed ?? 90) * dt; if (Math.abs(goal - now) > 1e-3) { moving = true; world.joints.set(name, now + Math.max(-most, Math.min(most, goal - now))); } }
      if (kind === "change") for (const {s: st} of aims({change: name, bodies: resolveBodies(name)})) { st.glow = glide(st.glow, o?.glow === undefined ? 0 : value(o.glow)); if (o?.opacity !== undefined) st.opacity = glide(st.opacity, value(o.opacity)); if (o?.color) st.color = new THREE.Color(o.color); else if (!o) st.color = null; }
    }
    return moving;
  }
  const resolveBodies = name => { const hit = names.filter(b => b === name || b.startsWith(`${name}[`) || b.startsWith(`${name}.`)); return hit.length ? hit : undefined; };
  /** Press on a part for a moment, as a finger would: sensors feel it, and it gives way a little. */
  function press(target, list, seconds, force, hand = true) {
    if (!hand || Object.entries(world.rules).some(([n, r]) => r.spring !== undefined && list.some(b => joints.get(n)?.screws[b]))) {
      const id = Symbol(target); world.forces.set(id, {list, f: force || V()});
      world.touch.set(target, force?.length() || 2);
      world.holds.push({until: world.time + seconds, end() { world.forces.delete(id); world.touch.delete(target); }});
      return;
    }
    const f = force || V(0, 0, 0), newtons = f.length() || 2, dip = f.length() ? f.clone().normalize().multiplyScalar(1.2) : V();
    world.touch.set(target, newtons); for (const n of list) world.pressed.set(n, dip);
    world.holds.push({until: world.time + Math.max(0.2, seconds), end() { world.touch.delete(target); for (const n of list) world.pressed.delete(n); }});
  }

  const sceneCamera = (c, seconds) => {
    if (!c) return;
    const w = Object.assign(world.camera, c), from = (w.from || [-35, 14]).map(x => num(x) * Math.PI / 180);
    const [a, e] = from, dir = V(Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)).applyQuaternion(Z_UP);
    const target = point(w.at || unionBox(names).getCenter(V()).toArray()).applyQuaternion(Z_UP), span = num(w.span, 0) || unionBox(names).getSize(V()).length();
    const v = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(span / 1.6 / 2 / v, span / 2 / (v * camera.aspect));
    camera.near = Math.max(0.5, dist / 200); camera.far = dist * 40; camera.updateProjectionMatrix(); controls.minDistance = dist * 0.2; controls.maxDistance = dist * 6;
    moveCamera(target.clone().add(dir.multiplyScalar(dist)), target, seconds);
  };

  /* A joint with a spring stands where the spring balances the push on it. Others start where the tab says. */
  function settle(first, dt = 0) {
    let moving = false;
    for (const [n, rule] of Object.entries(world.rules)) {
      const j = joints.get(n);
      if (!j) continue;
      const lo = j.range?.[0] ?? -Infinity, hi = j.range?.[1] ?? Infinity;
      if (rule.spring === undefined) { if (rule.start !== undefined) world.joints.set(n, Math.min(hi, Math.max(lo, num(rule.start, j.start)))); continue; }
      let force = 0;
      for (const {list, f} of world.forces.values()) { const k = list.map(b => j.screws[b]).find(Boolean); if (k) force += V(...k.axis).multiplyScalar(k.slide || 0).dot(f); }
      const goal = Math.min(hi, Math.max(lo, num(rule.rest, j.start) + force / Math.max(1e-6, num(rule.spring, 1)))), now = world.joints.get(n);
      const next = first ? goal : Math.abs(goal - now) < 1e-3 ? goal : now + (goal - now) * Math.min(1, dt * 9);
      if (next !== now) { world.joints.set(n, next); moving = true; }
    }
    return moving;
  }
  function drawTaps() {
    for (const t of world.taps.values()) {
      const rate = Math.max(0, num(t.def.rate, 0)), m = frameOf(typeof t.def.at[0] === "string" ? t.def.at[0] : ""), from = point(t.def.at);
      const d = vec(t.def.toward || [0, 0, -1]).transformDirection(m), long = d.z < -0.3 ? Math.max(1, (from.z - num(data.try.floor)) / -d.z) : 150;
      t.group.visible = rate > 1; if (!t.group.visible) continue;
      const wide = Math.min(1, 0.25 + Math.sqrt(rate / 1e5) * 0.75);
      t.group.matrix.makeTranslation(from.x, from.y, from.z).multiply(M().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d))).multiply(M().makeScale(wide, wide, long));
      t.group.matrixWorldNeedsUpdate = true;
    }
  }

  const aims = s => (s.bodies || [s.change || s.carry]).map(n => ({n, s: world.state.get(n) || world.props.get(n)?.state})).filter(x => x.s);
  function start(s) { // turn one step into tweens from wherever things are now
    const seconds = reduced ? 0 : Math.max(0, num(s.for)), t0 = world.time, add = run => world.tweens.push({t0, seconds, run});
    if (s.change) for (const {s: st} of aims(s)) {
      if (s.opacity !== undefined) { const a = st.opacity, b = num(s.opacity, 1); add(u => { st.opacity = a + (b - a) * u; }); }
      if (s.glow !== undefined) { const a = st.glow, b = num(s.glow); add(u => { st.glow = a + (b - a) * u; }); }
      if (s.shift) { const a = st.shift.clone(), b = vec(s.shift); add(u => st.shift.lerpVectors(a, b, u)); }
      if (s.scale !== undefined) { const a = st.scale.clone(), b = Array.isArray(s.scale) ? vec(s.scale) : V(1, 1, 1).multiplyScalar(num(s.scale, 1)); add(u => st.scale.lerpVectors(a, b, u)); }
      if (s.color) { const b = new THREE.Color(s.color), a = st.color?.clone() || b.clone(); add(u => { st.color = a.clone().lerp(b, u); }); }
    }
    if (s.drive && joints.has(s.drive)) { const a = world.joints.get(s.drive), b = num(s.to, a); add(u => { world.joints.set(s.drive, a + (b - a) * u); }); }
    if (s.carry) {
      const list = aims(s), lead = bodies.has(s.carry) || world.props.has(s.carry) ? s.carry : s.bodies?.[0], from = s.carry === "design" ? V() : V().setFromMatrixPosition(frameOf(lead));
      const total = point(s.to || [0, 0, 0]).sub(from), lift = num(s.lift, 40);
      for (const {s: st} of list) { const a = st.carry.clone(); add(u => { st.carry.copy(a).addScaledVector(total, u); st.carry.z += Math.sin(Math.PI * u) * lift; }); }
    }
    if (s.light && world.lights.has(s.light)) { const l = world.lights.get(s.light), a = l.now, b = num(s.lm); add(u => { l.now = a + (b - a) * u; }); }
    if (s.set) world.vars.set(s.set, num(s.to));
    if (s.push) press(s.push, s.bodies || [], num(s.for), s.force ? vec(s.force) : null, s.hand !== false);
    if (s.camera) sceneCamera(s.camera, seconds || 0.01);
  }
  let onTry = () => {};
  const tryTick = dt => {
    if (!world) return false;
    const active = world.queue.length + world.tweens.length + world.holds.length > 0;
    const springy = Object.values(world.rules).some(r => r.spring !== undefined);
    let flowing = false;
    if (!reduced) for (const f of world.flows) if (f.mesh.parent.visible) { f.map.offset.x -= f.speed * dt; flowing = true; }
    if (!active && !world.loop && !springy) return flowing;
    world.time += dt;
    world.holds = world.holds.filter(h => { if (h.until > world.time) return true; h.end(); return false; });
    world.queue = world.queue.filter(q => { if (q.at > world.time + 1e-9) return true; start(q.step); return false; });
    world.tweens = world.tweens.filter(w => { const u = w.seconds ? clamp01((world.time - w.t0) / w.seconds) : 1; w.run(ease(u)); return u < 1; });
    let moving = settle(false, dt);
    if (world.loop) { world.loop.run(dt); moving = applyOutputs(dt); }
    if (!active && !moving) return flowing;
    drawTry();
    if (active && !world.queue.length && !world.tweens.length && !world.holds.length) onTry(tryState());
    return true;
  };
  const wouldChange = g => g.steps.some(s => {
    if (s.change) return aims(s).some(({s: st}) => (s.opacity !== undefined && Math.abs(st.opacity - num(s.opacity, 1)) > 1e-3) || (s.glow !== undefined && Math.abs(st.glow - num(s.glow)) > 1e-3) || (s.shift && st.shift.distanceTo(vec(s.shift)) > 1e-3) || s.scale !== undefined || Boolean(s.color));
    if (s.light) return world.lights.has(s.light) && Math.abs(world.lights.get(s.light).now - num(s.lm)) > 1;
    if (s.carry && bodies.has(s.bodies?.[0]) && s.carry !== "design") return V().setFromMatrixPosition(frameOf(s.bodies[0])).distanceTo(point(s.to || [0, 0, 0])) > 0.5;
    if (s.set) return Math.abs((world.vars.get(s.set) || 0) - num(s.to)) > 1e-9;
    if (s.drive) return joints.has(s.drive) && Math.abs(world.joints.get(s.drive) - num(s.to)) > 1e-3;
    return true;
  });
  const tryState = () => ({
    index: world.index, title: world.def.title, busy: Boolean(world.queue.length || world.tweens.length),
    buttons: world.groups.map((g, i) => ({i, label: g.button, enabled: wouldChange(g)})).filter(b => b.label),
    sliders: [...world.sliders.values()].map(s => ({...s, text: s.shownAs ? format(s.value, s.shownAs) : `${format(s.value)}${s.unit ? ` ${s.unit}` : ""}`})),
    joints: [...joints.values()].filter(j => j.range && world.rules[j.name]?.spring === undefined && typeof world.rules[j.name]?.start !== "string").map(j => ({name: j.name, range: j.range, value: world.joints.get(j.name), text: `${format(world.joints.get(j.name))}${j.kind === "revolute" ? "°" : " mm"}`}))
  });
  function clearWorld() { if (world) for (const p of [...world.props.values(), ...world.lights.values(), ...world.taps.values()]) { root.remove(p.group); p.group.children.forEach(c => { c.geometry.dispose(); c.material.dispose(); }); } }
  function openScene(i, keep = null) {
    clearWorld();
    const tab = data.try, def = tab.scenes[i];
    world = {index: i, def, let: {...tab.let, ...def.let}, sliders: new Map(), joints: new Map([...joints.values()].map(j => [j.name, tab.starts?.[j.name] ?? j.start])), props: new Map(), state: new Map(), time: 0, queue: [], tweens: [], camera: {}, base: M(), vars: new Map(), forces: new Map(), rules: {...tab.joints, ...def.joints}, taps: new Map(), flows: [], lights: new Map(), touch: new Map(), pressed: new Map(), holds: [], loop: null, electronics: null, groups: buttonGroups(def.steps)};
    world.get = nameLookup(world);
    for (const s of def.steps) if (s.set) world.vars.set(s.set, 0);
    for (const s of [...tab.sliders, ...def.sliders]) {
      const range = (s.range || [0, 1]).map(x => num(x)), value = keep?.get(s.id) ?? (s.value === undefined ? range[0] : num(s.value, range[0]));
      world.sliders.set(s.id, {id: s.id, name: s.name, range, value, step: s.step === undefined ? (range[1] - range[0]) / 100 : num(s.step, 1), shownAs: s.shownAs, unit: s.unit});
    }
    if (tab.design?.at) world.base.makeTranslation(...tab.design.at.map(x => num(x)));
    if (tab.design?.turn) world.base.multiply(M().makeRotationFromEuler(new THREE.Euler(...tab.design.turn.map(x => num(x) * Math.PI / 180), "ZYX")));
    settle(true);
    for (const n of names) world.state.set(n, fresh());
    const merged = {...tab.props};
    for (const [n, p] of Object.entries(def.props)) { if (p === null) delete merged[n]; else merged[n] = {...merged[n], ...p, shapes: p.shapes?.length ? p.shapes : merged[n]?.shapes || []}; }
    for (const [n, p] of Object.entries(merged)) {
      const group = new THREE.Group(); group.matrixAutoUpdate = false; p.shapes.forEach(s => group.add(shapeMesh(s))); root.add(group);
      world.props.set(n, {def: p, group, state: fresh(p)});
    }
    for (const p of world.props.values()) for (const c of p.group.children) if (c.userData.flow) world.flows.push({mesh: c, map: c.material.map, speed: c.userData.flow});
    for (const [n, t] of Object.entries({...tab.taps, ...def.taps})) {
      const group = new THREE.Group(); group.matrixAutoUpdate = false;
      const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 20, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5).scale(num(t.d, 5), num(t.d, 5), 1);
      const m = new THREE.MeshStandardMaterial({color: t.color || "#7db9e0", transparent: true, opacity: 0.6, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false});
      group.add(new THREE.Mesh(g, m)); root.add(group); world.taps.set(n, {def: t, group});
    }
    for (const [n, l] of Object.entries({...tab.lights, ...def.lights})) {
      const group = new THREE.Group(); group.matrixAutoUpdate = false; group.add(lightMesh(l)); root.add(group);
      world.lights.set(n, {def: l, group, now: num(l.lm)});
    }
    if (tab.electronics || def.electronics) {
      const a = tab.electronics || {}, b = def.electronics || {};
      world.electronics = {sensors: {...a.sensors, ...b.sensors}, loop: {...a.loop, ...b.loop}, outputs: b.outputs?.length ? b.outputs : a.outputs || []};
      world.loop = createLoop(world.electronics.loop, readSensors, world.get);
    }
    root.quaternion.copy(Z_UP); stock.visible = false;
    drawTry();
    if (!keep) sceneCamera({...tab.camera, ...def.camera}, 0.9);
    const opening = world.groups.find(g => !g.button);
    if (opening) world.queue.push(...opening.steps.map(step => ({at: num(step.at), step})));
    dirty = true; onTry(tryState());
  }

  /* A tap on a part that a sensor feels works like a finger on it. */
  let down = null;
  const ray = new THREE.Raycaster(), spot = e => { const r = renderer.domElement.getBoundingClientRect(); return new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  renderer.domElement.addEventListener("pointerdown", e => { down = {x: e.clientX, y: e.clientY}; });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!world?.electronics || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    ray.setFromCamera(spot(e), camera);
    const hit = ray.intersectObjects([...bodies.values()].filter(b => b.mesh.visible).map(b => b.mesh), false)[0], body = hit && [...bodies.values()].find(b => b.mesh === hit.object)?.name;
    const sensor = body && Object.values(world.electronics.sensors).find(s => s.touch && (s.touch === body || resolveBodies(s.touch)?.includes(body)));
    if (sensor) press(sensor.touch, resolveBodies(sensor.touch) || [], 0.25, null);
  });

  return {
    steps, reduced,
    show(next) {
      mode = next; playing = false;
      if (next === "build") { clearWorld(); world = null; tick = buildTick; go(current, false); } else { tick = tryTick; openScene(0); }
    },
    build: {
      onChange(f) { onStep = f; }, go: i => go(i, false), next: () => go(current + 1, false), previous: () => go(current - 1, false),
      toggle() { if (playing) { playing = false; onStep(state()); } else if (current === steps.length - 1 && time >= lengths[current]) go(0, true); else { playing = true; if (time >= lengths[current] && current < steps.length - 1) go(current + 1, true); onStep(state()); } },
      replay() { time = 0; playing = false; const t = lengths[current]; tick = dt => { time += dt; drawStep(current, Math.min(time, t)); if (time >= t) tick = buildTick; return true; }; }
    },
    try: {
      onChange(f) { onTry = f; }, open: i => openScene(i), restart: () => openScene(world.index),
      press(i) { const g = world.groups[i]; if (g.restarts) { openScene(world.index, new Map([...world.sliders].map(([k, s]) => [k, s.value]))); } const t = world.time; world.queue.push(...world.groups[i].steps.map(step => ({at: t + num(step.at), step}))); onTry(tryState()); },
      slide(id, value) { world.sliders.get(id).value = value; settle(false, 1); drawTry(); dirty = true; onTry(tryState()); },
      joint(name, value) { world.joints.set(name, value); drawTry(); dirty = true; onTry(tryState()); }
    },
    dispose() { alive = false; watcher.disconnect(); clearWorld(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); }
  };
}
