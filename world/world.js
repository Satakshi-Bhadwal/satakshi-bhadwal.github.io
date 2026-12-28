// One request, as a paper bird, flying down through six paper layers. The page scrolls normally;
// the scroll position decides which layer is open. Without WebGL the page stays a plain list.
import * as T from "three";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;

// Header menu, copy button and the "done" line work with or without the scene.
const menu = $(".bar details");
addEventListener("pointerdown", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; }, true);
addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
$("[data-copy]").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = b.dataset.copy; } setTimeout(() => { b.textContent = "Copy email address"; }, 2500); };
const bar = $(".bar"), over = () => bar.classList.toggle("over", $(".work").getBoundingClientRect().top < 60); addEventListener("scroll", over, { passive: true }); over();
const steps = $$(".step"), rail = $$(".rail a");
let react = () => {};
addEventListener("demo", (e) => {
  const step = e.target.closest(".step"), i = steps.indexOf(step); if (i < 1) return;
  if (e.detail.done) { $(".solved", step).hidden = false; rail[i - 1].classList.add("ok"); }
  react(i - 1, e.detail);
});

let gl; try { gl = new T.WebGLRenderer({ canvas: $("#scene"), antialias: true }); } catch { /* plain page */ }
if (gl) start();

function start() {
root.classList.add("live");
const { lerp, clamp, smoothstep } = T.MathUtils, TAU = Math.PI * 2;
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NeutralToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Paper: matte, with a faint grain.
const grain = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const n = 120 + rnd() * 60; d.data.set([n, n, n, 255], i); } x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); return t; })();
const mats = {}, paper = (c) => (mats[c] ??= new T.MeshStandardMaterial({ color: c, roughness: 1, bumpMap: grain, bumpScale: .6, side: T.DoubleSide }));
const mesh = (geo, c, x, y, z, p) => { const m = new T.Mesh(geo, typeof c === "string" ? paper(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const box = (w, h, d, c, x, y, z, p, r = .05) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), c, x, y, z, p);
const cut = (pts, depth, c, x, y, z, p) => { const s = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b))); return mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), c, x, y, z, p); };
const round = (w, d, r) => { const s = new T.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const WHITE = "#ffffff", INK = "#26315c";

// ------------------------------------------------------------ six sheets
const N = 6, GAP = 8.5, tops = ["#ff7a66", "#3f9bff", "#ffc42e", "#8f6df2", "#ff86b3", "#3d4f8f"];
const sheets = tops.map((c) => {
  const g = group(scene), slab = new T.ExtrudeGeometry(round(9, 7, .9), { depth: .16, bevelEnabled: false, curveSegments: 12 }); slab.rotateX(-Math.PI / 2);
  mesh(slab, c, 0, 0, 0, g); [.18, .34].forEach((y, i) => { const under = mesh(slab, WHITE, 0, -y, 0, g); under.scale.set(1 - i * .012, .7, 1 - i * .012); });
  const pop = group(g, 0, .16, 0); return { g, pop };
});
const hill = (p, x, z, w, h, c) => cut([[-w / 2, 0], [-w * .2, h * .8], [0, h], [w * .28, h * .62], [w / 2, 0]], .08, c, x, 0, z, p);
const state = Array(N).fill(0), shown = Array(N).fill(0); // what the demos say, and what the scene shows so far
const play = []; // play[i](value, seconds): moves the pieces of a layer

{ // 1. Interface: a browser window that really narrows
  const p = sheets[0].pop, w = group(p, 0, 0, -1.2), back = box(5.2, 3.3, .14, WHITE, 0, 1.75, 0, w), bar = box(5.2, .42, .2, INK, 0, 3.2, .02, w);
  const dots = ["#ff5d47", "#ffc42e", "#3fc58a"].map((c) => mesh(new T.CircleGeometry(.09, 20), c, 0, 3.2, .13, w));
  const hero = box(1, .75, .1, "#ffd9d1", 0, 2.4, .1, w), tiles = ["#3f9bff", "#ffc42e", "#8f6df2"].map((c) => box(1, .95, .1, c, 0, 1.25, .12, w)), lines = [0, 1, 2].map(() => box(1, .1, .08, "#c3cce4", 0, .55, .1, w));
  box(2.2, .16, 1.2, "#ffb3a6", -2.7, .08, 1.6, p); const cursor = group(p, 2.6, 0, 1.5); cut([[0, 0], [0, 1.1], [.28, .84], [.48, 1.24], [.68, 1.14], [.5, .74], [.86, .7]], .12, INK, 0, .25, 0, cursor);
  for (let i = 0; i < 3; i++) box(1.7 - i * .3, .1, .16, WHITE, -2.75, .2, 1.3 + i * .3, p);
  state[0] = shown[0] = 1;
  play[0] = (v, t) => {
    const W = lerp(1.9, 5.2, v), n = v > .72 ? 3 : v > .34 ? 2 : 1, tw = (W - .4 - (n - 1) * .16) / n;
    back.scale.x = bar.scale.x = W / 5.2; dots.forEach((d, i) => { d.position.x = -W / 2 + .25 + i * .26; }); hero.scale.x = W - .4;
    tiles.forEach((b, i) => { b.visible = i < n; b.scale.x = tw; b.position.x = -W / 2 + .2 + tw / 2 + i * (tw + .16); lines[i].visible = i < n; lines[i].scale.x = tw * .8; lines[i].position.x = b.position.x - tw * .1; });
    cursor.position.x = lerp(1.5, 3, v); cursor.position.y = Math.sin(t * 2) * .05;
  };
}
{ // 2. Edge: a globe with places near visitors, and photos that shrink before they leave
  const p = sheets[1].pop, globe = group(p, -1.9, 1.75, -.9);
  mesh(new T.IcosahedronGeometry(1.45, 2), new T.MeshStandardMaterial({ color: "#bfe0ff", flatShading: true, roughness: 1 }), 0, 0, 0, globe); cut([[-.7, 0], [.7, 0], [.45, .45], [-.45, .45]], .5, INK, -1.9, 0, -1.15, p);
  const pins = []; for (let i = 0; i < 11; i++) { const a = i * 2.4, y = 1 - (i + .5) / 11 * 2, r = Math.sqrt(1 - y * y), m = mesh(new T.OctahedronGeometry(.14), "#ff5d47", Math.cos(a) * r * 1.5, y * 1.5, Math.sin(a) * r * 1.5, globe); pins.push(m); }
  const photo = (k) => { const g = group(p); box(1.7, 1.3, .1, WHITE, 0, .65, 0, g); box(1.46, 1.06, .1, k, 0, .65, .02, g); cut([[-.7, 0], [-.3, .5], [0, .2], [.35, .62], [.7, 0]], .05, INK, 0, .14, .07, g); mesh(new T.CircleGeometry(.14, 20), "#fff1c9", .4, .92, .08, g); return g; };
  const big = photo("#ffab6b"), small = photo("#ffab6b"); big.position.set(1.7, 0, -1.5); small.position.z = 1.4;
  cut([[-1.1, 0], [1.1, 0], [.95, .5], [-.95, .5]], .9, "#1f6fcb", 1.7, 0, -.4, p);
  state[1] = shown[1] = .75;
  play[1] = (v, t) => { globe.rotation.y = t * .35; pins.forEach((m, i) => m.scale.setScalar(1 + Math.max(0, Math.sin(t * 2 + i * 1.7)) * .7)); big.scale.setScalar(1.25); const k = lerp(.3, .85, v), c = still ? .3 : (t * .22) % 1; small.scale.setScalar(k * Math.min(1, c * 8, (1 - c) * 8) + .001); small.position.x = lerp(1.7, -2.4, c); small.position.y = Math.sin(c * Math.PI) * .5; };
}
let moved = [0, 0, 0, 0]; const slid = [0, 0, 0, 0];
addEventListener("moved", (e) => { if (e.target.closest(".step")) moved = e.detail.map(Number); });
{ // 3. API: four services cross a bridge from the old platform to the new one
  const p = sheets[2].pop; box(3, .7, 4.6, "#a08be0", -2.6, .35, -.2, p); box(3, 1, 4.6, "#45b985", 2.6, .5, -.2, p);
  [[-2.6, "#7b63c4", .7], [2.6, "#2a9767", 1]].forEach(([x, c, h]) => { for (let i = 0; i < 4; i++) box(2.7, .06, .7, c, x, h + .03, -1.85 + i * 1.1, p, .02); });
  const cars = ["#ff7a66", "#ffffff", "#3f9bff", "#ff86b3"].map((c, i) => { const g = group(p, -2.6, .7, -1.85 + i * 1.1); box(1.15, .85, .78, c, 0, .48, 0, g); box(.7, .1, .06, INK, 0, .62, .4, g, .02); box(.45, .1, .06, INK, -.12, .4, .4, g, .02); return g; });
  const beads = Array.from({ length: 12 }, (_, i) => mesh(new T.OctahedronGeometry(.11), INK, 0, 0, 0, p));
  play[2] = (v, t, dt) => {
    cars.forEach((g, i) => { slid[i] = still ? moved[i] : slid[i] + clamp(moved[i] - slid[i], -dt * .8, dt * .8); const k = smoothstep(slid[i], 0, 1); g.position.x = lerp(-2.6, 2.6, k); g.position.y = lerp(.7, 1, k) + Math.sin(k * Math.PI) * 1.1; g.rotation.z = -Math.sin(k * Math.PI) * .25; });
    beads.forEach((b, i) => { const c = still ? .5 : (t * .3 + i / 12) % 1, g = cars[i % 4]; b.position.set(lerp(i % 2 ? .9 : -.9, g.position.x, c), lerp(3.6, g.position.y + 1, c * c), lerp(2.6, g.position.z, c)); b.scale.setScalar(Math.sin(c * Math.PI)); });
  };
}
let hit = -1;
{ // 4. AI: documents on a shelf, and a cloud of their meanings above
  const p = sheets[3].pop, docs = [0, 1, 2, 3, 4].map((i) => { const g = group(p, -3 + i * 1.5, 0, .7); g.rotation.x = -.16; box(1.15, 1.6, .08, WHITE, 0, .85, 0, g); box(.7, .14, .06, ["#ff7a66", "#3f9bff", "#ffc42e", "#ff86b3", "#45b985"][i], -.12, 1.4, .05, g, .02); for (let k = 0; k < 4; k++) box(k === 3 ? .5 : .85, .06, .05, "#b9c3dc", k === 3 ? -.17 : 0, 1.12 - k * .22, .05, g, .02); return g; });
  box(8, .3, .9, "#5c3fc0", 0, .1, .8, p);
  const cloud = group(p, 0, 2.7, -1.5), dots = []; for (let i = 0; i < 55; i++) { const k = i % 5, m = mesh(new T.TetrahedronGeometry(.13), ["#ff7a66", "#3f9bff", "#ffc42e", "#ff86b3", "#45b985"][k], (k - 2) * 1.3 + (rnd() - .5) * 1.3, (rnd() - .5) * 1.7 + Math.sin(k * 2) * .35, (rnd() - .5) * 1.4, cloud); m.userData = { k, r: rnd() * 6 }; dots.push(m); }
  const lift = [0, 0, 0, 0, 0];
  play[3] = (v, t, dt) => { docs.forEach((g, i) => { lift[i] += ((hit === i) - lift[i]) * Math.min(1, dt * 5); g.position.y = lift[i] * .85; g.position.z = .7 + lift[i] * .5; }); dots.forEach((m) => { const { k, r } = m.userData; m.rotation.set(t * .5 + r, t * .7 + r, 0); m.scale.setScalar(1 + lift[k] * 1.3); }); cloud.rotation.y = Math.sin(t * .4) * .18; };
}
{ // 5. Payments: one coin goes in, its twin bounces off
  const p = sheets[4].pop, box1 = group(p, .4, 0, -.7); box(3.2, 2.1, 1.9, "#c93f77", 0, 1.05, 0, box1, .14); box(1.5, .1, .5, INK, 0, 2.1, 0, box1, .03); box(1.9, .8, .08, WHITE, 0, 1.05, .95, box1); box(1.3, .12, .06, "#c3cce4", -.1, 1.22, 1, box1, .02); box(.8, .12, .06, "#c3cce4", -.35, .95, 1, box1, .02);
  const coin = () => { const g = group(p), m = mesh(new T.CylinderGeometry(.55, .55, .13, 28), "#ffc42e", 0, 0, 0, g); m.rotation.x = Math.PI / 2; const s = mesh(new T.CylinderGeometry(.36, .36, .15, 28), "#ffe08a", 0, 0, 0, g); s.rotation.x = Math.PI / 2; return g; }, one = coin(), two = coin();
  const tick = cut([[0, .42], [.18, .6], [.45, .3], [1.05, .95], [1.22, .78], [.45, 0]], .1, "#1c9a63", .35, .85, .3, p);
  const slip = group(p, -3, 0, .9); box(1.5, 2, .08, WHITE, 0, 1.05, 0, slip); for (let i = 0; i < 5; i++) box(i === 4 ? .5 : 1, .09, .06, i === 4 ? "#1c9a63" : "#c3cce4", i === 4 ? .2 : 0, 1.75 - i * .32, .05, slip, .02); slip.rotation.y = .3;
  play[4] = (v, t) => {
    const a = smoothstep(v, .1, .6), b = smoothstep(v, .6, 1); one.position.set(.4, lerp(4.2, 1.2, a) + (v ? 0 : Math.sin(t * 2) * .12), -.7); one.visible = a < .97; one.rotation.y = v ? 0 : t;
    two.position.set(.4 + smoothstep(b, .4, 1) * 2.7, b < .4 ? lerp(5, 2.75, b / .4) : lerp(2.75, .1, (b - .4) / .6) + Math.sin((b - .4) / .6 * Math.PI) * 1.4, -.7 + b * 1.4); two.visible = v > .6; two.rotation.set(b > .4 ? -(b - .4) / .6 * Math.PI / 2 : 0, 0, 0); tick.scale.setScalar(Math.max(.001, a)); tick.visible = a > .05;
  };
}
{ // 6. Delivery: boxes ride through four gates to the server, and the flag goes up
  const p = sheets[5].pop; box(7.6, .3, 1.2, "#8b9ad0", -.2, .15, 1.5, p);
  const gates = [0, 1, 2, 3].map((i) => { const g = group(p, -2.9 + i * 1.7, .3, 1.5), c = new T.MeshStandardMaterial({ color: "#c3cce4", roughness: 1 }); [-.62, .62].forEach((z) => mesh(new RoundedBoxGeometry(.18, 1.35, .18, 2, .04), c, 0, .67, z, g)); mesh(new RoundedBoxGeometry(.22, .24, 1.5, 2, .05), c, 0, 1.4, 0, g); return c; });
  const load = group(p); box(.75, .75, .75, "#ff7a66", 0, .38, 0, load); box(.77, .12, .2, WHITE, 0, .5, 0, load, .02);
  [-2.4, -.6].forEach((x, k) => { const g = group(p, x, 0, -1.5); box(1.4, 2.6 + k * .5, 1.2, "#e9eefb", 0, 1.3 + k * .25, 0, g); for (let i = 0; i < 5 + k; i++) { box(1.1, .22, .08, INK, 0, .5 + i * .46, .6, g, .02); mesh(new T.CircleGeometry(.05, 12), "#6ff0b2", .4, .5 + i * .46, .66, g); } });
  const pole = group(p, 2.5, 0, -1.3); box(.12, 3.8, .12, WHITE, 0, 1.9, 0, pole); const flag = cut([[0, 0], [1.5, .4], [0, .85]], .06, "#ffc42e", .06, 0, 0, pole);
  const grey = new T.Color("#c3cce4"), ok = new T.Color("#45d397"), bad = new T.Color("#ff4b3e"); state[5] = shown[5] = 1;
  play[5] = (v, t) => { const broken = state[5] < 0, k = broken ? Math.min(shown[5], .36) : v; gates.forEach((c, i) => c.color.lerp(broken && i === 1 ? bad : k >= (i + .8) / 4 ? ok : grey, .2)); load.position.set(-3.9 + Math.max(0, k) * 6.9, .3, 1.5); flag.position.y = lerp(.3, 2.9, broken ? 0 : smoothstep(v, .8, 1)); flag.rotation.y = Math.sin(t * 3) * .14; };
}
react = (i, { value, done, name }) => { state[i] = value; if (name === "chat") hit = done ? Math.round(value * 4) : -1; if (name === "deploy" && value <= .26 && value >= 0) shown[i] = Math.min(shown[i], value); if (name === "deploy" && value < 0) shown[i] = .4; if (name === "pay" && !value) shown[i] = 0; if (done) joy = 1; };

// Little paper hills and clouds, so each sheet feels like a place.
[["#ff9c8c", "#ffb8ac"], ["#7cbcff", "#a9d3ff"], ["#ffd76e", "#ffe39a"], ["#ab90f7", "#c5b2fb"], ["#ffa9c8", "#ffc6da"], ["#5a6db3", "#7687c6"]].forEach(([a, b], i) => { const p = sheets[i].pop; hill(p, 2.7, -3.05, 3, 1.3 + rnd() * .5, a); hill(p, -2.6, -3.15, 3.6, 1 + rnd() * .7, b); hill(p, .3, -3.25, 3, .8 + rnd() * .5, a); });

// ------------------------------------------------------------- the bird
const bird = new T.Group(), body = group(bird); scene.add(bird);
const tri = (c, pts, p) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 1, side: T.DoubleSide, flatShading: true, emissive: c, emissiveIntensity: .12 })); m.castShadow = true; p.add(m); return m; };
{ const nose = [0, .12, 1], tail = [0, .22, -1.05], keel = [0, -.34, -.05], l = [-.24, .1, 0], r = [.24, .1, 0], top = [0, .2, 0];
  tri("#e8462f", [nose, l, keel, l, tail, keel], body); tri("#f4553d", [nose, keel, r, r, keel, tail], body); tri("#ff8a76", [nose, top, l, l, top, tail, nose, r, top, r, tail, top], body); tri("#17203d", [[0, .5, 1.18], [0, .1, .7], [0, .3, 1.55]], body); tri("#ff6a54", [[0, .1, .55], [-.1, .16, .8], [0, .56, 1.2], [0, .1, .55], [0, .56, 1.2], [.1, .16, .8]], body); tri("#e8462f", [[0, .15, -.8], [-.3, .5, -1.6], [0, .35, -1.35], [0, .15, -.8], [0, .35, -1.35], [.3, .5, -1.6]], body); }
const wings = [-1, 1].map((s) => { const g = group(body, s * .12, .16, 0); tri(s < 0 ? "#ff7561" : "#ff8f7d", [[0, 0, .5], [s * 1.55, .1, -.25], [0, 0, -.45]], g); tri("#ffb0a2", [[s * 1.55, .1, -.25], [s * .75, .05, -.7], [0, 0, -.45]], g); return g; });
bird.scale.setScalar(.72);
// Where it goes: past the edge of each sheet, then a turn above the scene.
const perch = [[0, 1.6, 1.4], [-2.7, 3.5, .9], [2.9, 4, .8], [0, 4.6, -.4], [-3.4, 4.5, .2], [-2.7, 4.2, 0], [3.6, 5, -.6], [0, 2.1, 1.2]];
const layerY = (i, open) => -i * lerp(.62, GAP, open);
const spot = new T.Vector3(), prev = new T.Vector3(), aim = new T.Vector3();
const at = (s, open, out) => {
  const i = clamp(Math.floor(s), 0, 6), f = clamp(s - i, 0, 1), k = f * f * (3 - 2 * f), a = perch[i], b = perch[i + 1], ya = i ? layerY(i - 1, open) : 0, yb = i === 6 ? 0 : layerY(i, open);
  const side = Math.sin(k * Math.PI), dir = i % 2 ? -1 : 1; return out.set(lerp(a[0], b[0], k) + side * 5.6 * dir * open, lerp(ya + a[1], yb + b[1], k), lerp(a[2], b[2], k) + side * 3 * open);
};
let joy = 0;
// The route, as paper dots that colour in behind the bird.
const DOTS = 150, trail = new T.InstancedMesh(new T.OctahedronGeometry(.075), new T.MeshBasicMaterial({ toneMapped: false }), DOTS), dummy = new T.Object3D(), warm = new T.Color("#ff5d47"), pale = new T.Color("#ffffff"); trail.frustumCulled = false; scene.add(trail);

// ------------------------------------------------------ light and camera
const skies = ["#cfe0ff", "#ffd9d1", "#cfe6ff", "#fff0c4", "#e2d8ff", "#ffdbe8", "#1f2a52", "#cfe0ff"].map((c) => new T.Color(c)); scene.background = skies[0].clone(); scene.fog = new T.Fog(skies[0].clone(), 34, 62);
const sun = new T.DirectionalLight("#fff6ea", 2.6), air = new T.HemisphereLight("#ffffff", "#c9cfe6", 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .04; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); scene.add(sun, sun.target, air);
const drag = { x: 0, to: 0 }; addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") drag.to = (e.clientX / innerWidth - .5) * .28; });

// Each section holds its layer in the middle of its scroll, and moves on at its ends.
let marks = []; const measure = () => { marks = steps.map((s) => [s.offsetTop, s.offsetHeight]); };
new ResizeObserver(measure).observe($("main")); measure();
const where = () => {
  const y = scrollY + innerHeight / 2; let i = marks.length - 1; while (i > 0 && y < marks[i][0]) i--;
  const p = clamp((y - marks[i][0]) / marks[i][1], 0, 1); if (i === 0) return smoothstep(p, .62, 1) * .5; if (i === 7) return 6.5 + smoothstep(p, 0, .4) * .5;
  return i - .5 + smoothstep(p, 0, .3) * .5 + smoothstep(p, .8, 1) * .5;
};
let S = where(), last = performance.now(), W = 0, H = 0, dark = false, heading = 0;
const resize = () => { const w = innerWidth, h = innerHeight; if (w === W && Math.abs(h - H) < 90 && h <= H && matchMedia("(pointer: coarse)").matches) return; W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); }; addEventListener("resize", resize); resize();
const look = new T.Vector3();
let turn = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05), t = still ? 0 : now / 1000; last = now;
  if (scrollY > marks[7][0] + marks[7][1] + 50) return; // the stack is covered
  const goal = where(); S = still ? goal : S + (goal - S) * (1 - Math.exp(-dt * 5)); if (Math.abs(goal - S) < .0004) S = goal;
  // 0 closed, 1 to 6 open at a layer, 7 closed again
  const open = smoothstep(S, 0, 1) * (1 - smoothstep(S, 6.05, 7)), here = clamp(S - 1, 0, N - 1);
  sheets.forEach(({ g, pop }, i) => { g.position.y = layerY(i, open); g.rotation.y = (1 - open) * ((i % 2 ? .06 : -.05) + i * .035); const near = smoothstep(1.35 - Math.abs(S - 1 - i), .45, 1.1); pop.scale.set(1, Math.max(.001, near), 1); pop.visible = near > .01; });
  for (let i = 0; i < N; i++) if (Math.abs(S - 1 - i) < 1.4) { const target = Math.max(0, state[i]); shown[i] = still ? target : i === 4 || i === 5 ? shown[i] + clamp(target - shown[i], -dt * 3, dt * .55) : shown[i] + (target - shown[i]) * Math.min(1, dt * 8); play[i](shown[i], t, dt); }

  // Bird
  at(S, open, spot); prev.copy(bird.position); joy = Math.max(0, joy - dt / 1.5); const j = still ? 0 : (1 - joy) * TAU, loop = joy > 0;
  bird.position.set(spot.x + (loop ? Math.sin(j) * 1.1 : 0) + Math.sin(t * .9) * .12, spot.y + (loop ? (1 - Math.cos(j)) * .7 : 0) + Math.sin(t * 1.7) * .14, spot.z);
  aim.subVectors(bird.position, prev); const speed = aim.length() / Math.max(dt, .001), want = speed > 1.2 ? Math.atan2(aim.x, aim.z) : -.75 + Math.sin(t * .5) * .3; heading += Math.atan2(Math.sin(want - heading), Math.cos(want - heading)) * Math.min(1, dt * 5);
  bird.rotation.set(clamp(-aim.y / Math.max(dt, .001) * .05, -.7, .7) + (loop ? -j : 0), heading, 0, "YXZ"); const flap = still ? .25 : Math.sin(t * (5 + Math.min(speed, 9))) * .55 + .15; wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * flap; });
  trail.visible = open > .5; if (trail.visible) { for (let i = 0; i < DOTS; i++) { const s = i / (DOTS - 1) * 6; at(s, open, dummy.position); const d = Math.abs(s - S); dummy.scale.setScalar(clamp(d * 3 - .3, 0, 1) * (open - .5) * 2 * (Math.abs(s - Math.round(s)) < .2 && Math.round(s) > 0 ? 0 : 1)); dummy.updateMatrix(); trail.setMatrixAt(i, dummy.matrix); trail.setColorAt(i, s < S ? warm : pale); } trail.instanceMatrix.needsUpdate = trail.instanceColor.needsUpdate = true; }

  // Camera: fits the open sheet into the space the card leaves free.
  const w = innerWidth, h = innerHeight, low = h <= 520 && w >= 600, phone = w <= 860 && !low, cardEl = steps[clamp(Math.round(S), 0, 7)].firstElementChild;
  const left = phone ? 0 : low ? Math.min(400, w * .55) : (S < .5 || S > 6.5 ? w * .4 : 420 + w * .05), roomW = w - left, top = phone ? 112 : 70, cardH = phone ? Math.min(cardEl.offsetHeight + 20, h * .72) : 0, roomH = Math.max(150, h - top - cardH);
  const needW = lerp(11.6, 12.4, open), needH = lerp(8.6, 8.8, open), tan = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(needW / (2 * tan) * h / roomW, needH / (2 * tan) * h / roomH) * (still ? 1 : 1 + Math.sin(clamp((S % 1), 0, 1) * Math.PI) * .12 * open);
  drag.x += (drag.to - drag.x) * Math.min(1, dt * 3); const high = lerp(.52, .42, open);
  look.set(0, lerp(-.9, -here * GAP + 1.6, open), 0); frameShift(w, h, left, top, cardH);
  // Turning while closed must not snap when it opens, so the turn eases back to the front.
  turn += ((1 - open) * (still ? .4 : Math.sin(t * .25) * .9) - turn) * Math.min(1, dt * 4); const a = .55 + drag.x + turn;
  cam.position.set(look.x + Math.sin(a) * Math.cos(high) * dist, look.y + Math.sin(high) * dist, look.z + Math.cos(a) * Math.cos(high) * dist); cam.lookAt(look); cam.far = dist + 70; scene.fog.near = dist + 5; scene.fog.far = dist + 26; cam.aspect = w / h; cam.updateProjectionMatrix();
  sun.position.set(look.x + 7, look.y + 15, look.z + 8); sun.target.position.copy(look);
  const k = clamp(Math.floor(S), 0, 6); scene.background.lerpColors(skies[k], skies[k + 1], smoothstep(S - k, .3, .7)); scene.fog.color.copy(scene.background); document.body.style.setProperty("--bg", "#" + scene.background.getHexString());
  root.classList.toggle("inside", S > .5 && S < 6.5); const night = S > 5.5 && S < 6.5; if (night !== dark) { dark = night; root.classList.toggle("dark", dark); }
  rail.forEach((r, i) => { const on = Math.round(S) === i + 1; if (r.classList.contains("on") !== on) { r.classList.toggle("on", on); on ? r.setAttribute("aria-current", "step") : r.removeAttribute("aria-current"); } });
  gl.render(scene, cam);
}
const shift = { x: null, y: 0 };
function frameShift(w, h, left, top, cardH) { const x = -left / 2, y = (cardH - top) / 2; if (shift.x === null || still) { shift.x = x; shift.y = y; } else { shift.x += (x - shift.x) * .08; shift.y += (y - shift.y) * .08; } cam.setViewOffset(w, h, shift.x, shift.y, w, h); }
$("#scene").addEventListener("webglcontextlost", () => { gl.setAnimationLoop(null); root.classList.remove("live"); });
// The scene is ready once it has been drawn; the loading bird then makes way.
gl.compile(scene, cam); gl.setAnimationLoop(frame); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("ready")));
}
