// One request, as a paper bird, flying left to right across six paper layers. The page scrolls normally;
// the scroll position decides which layer is open. Without WebGL the page stays a plain list.
import * as T from "three";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";
import { WHITE, INK, rnd, paper, folded, mesh, group, box, cut, disc, round, peak, tree, cloud, tuft, crane, planet, photo, owl, coin, parcel, cargo } from "paper";

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;

// Header menu, copy button and the "done" line work with or without the scene.
const menu = $(".bar details");
addEventListener("pointerdown", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; }, true);
addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });
$("[data-copy]").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = b.dataset.copy; } setTimeout(() => { b.textContent = "Copy email address"; }, 2500); };
const bar = $(".bar"), over = () => bar.classList.toggle("over", $(".work").getBoundingClientRect().top < 60); addEventListener("scroll", over, { passive: true }); over();
const steps = $$(".step"), rail = $$(".rail a"), nav = $(".rail"), route = nav.style;
let react = () => {};
addEventListener("demo", (e) => {
  const step = e.target.closest(".step"), i = steps.indexOf(step); if (i < 1) return;
  if (e.detail.done) { $(".solved", step).hidden = false; rail[i - 1].classList.add("ok"); }
  react(i - 1, e.detail);
});

let gl; try { gl = new T.WebGLRenderer({ canvas: $("#scene"), antialias: true }); } catch { /* plain page */ }
const fold = window.fold ?? (() => {}); // the loading screen folds once for every part that is really ready
if (gl) start(); else fold("stop");

async function start() {
root.classList.add("live"); fold("script");
// Let the page breathe between heavy parts, so the loading screen keeps moving.
const breathe = () => new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = ok; requestAnimationFrame(() => c.port2.postMessage(0)); setTimeout(ok, 60); });
const { lerp, clamp, smoothstep } = T.MathUtils, TAU = Math.PI * 2;
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NeutralToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200);

// ------------------------------------------------------------ six sheets
const N = 6, tops = ["#ff7a66", "#3f9bff", "#ffc42e", "#8f6df2", "#ff86b3", "#3d4f8f"];
const sheets = tops.map((c) => {
  const g = group(scene), slab = new T.ExtrudeGeometry(round(9, 7, .9), { depth: .16, bevelEnabled: false, curveSegments: 12 }); slab.rotateX(-Math.PI / 2);
  mesh(slab, c, 0, 0, 0, g); [.18, .34].forEach((y, i) => { const under = mesh(slab, WHITE, 0, -y, 0, g); under.scale.set(1 - i * .012, .7, 1 - i * .012); });
  const pop = group(g, 0, .16, 0); return { g, pop };
});
const state = Array(N).fill(0), shown = Array(N).fill(0); // what the demos say, and what the scene shows so far
const play = []; // play[i](value, seconds): moves the pieces of a layer

{ // 1. Interface: a browser window that really narrows
  const p = sheets[0].pop, w = group(p, 0, 0, -1.2), back = box(5.2, 3.3, .14, WHITE, 0, 1.75, 0, w), bar = box(5.2, .42, .2, INK, 0, 3.2, .02, w);
  const dots = ["#ff5d47", "#ffc42e", "#3fc58a"].map((c) => mesh(new T.CircleGeometry(.09, 20), c, 0, 3.2, .13, w));
  const hero = box(1, .75, .1, "#ffd9d1", 0, 2.4, .1, w), tiles = ["#3f9bff", "#ffc42e", "#8f6df2"].map((c) => box(1, .95, .1, c, 0, 1.25, .12, w)), lines = [0, 1, 2].map(() => box(1, .1, .08, "#c3cce4", 0, .55, .1, w));
  const view = group(w, 0, 2.03, .16); disc(.17, .03, "#ffc42e", .42, .5, 0, view); cut([[-.72, 0], [-.3, .52], [.02, .22], [.3, .44], [.72, 0]], .03, "#ff7a66", 0, 0, .01, view); cut([[-.72, 0], [-.44, .2], [-.05, .08], [.36, .26], [.72, 0]], .03, "#c9452f", 0, 0, .05, view);
  const phone = group(p, -3.35, 0, 1.25); phone.rotation.set(-.12, .35, 0); box(1.02, 1.9, .14, INK, 0, .97, 0, phone, .12); box(.86, 1.66, .06, WHITE, 0, .97, .06, phone, .06); box(.7, .45, .04, "#ffd9d1", 0, 1.5, .09, phone, .03); box(.7, .38, .04, "#3f9bff", 0, 1.02, .09, phone, .03); box(.7, .38, .04, "#ffc42e", 0, .56, .09, phone, .03); const cursor = group(p, 2.6, 0, 1.5); cut([[0, 0], [0, 1.1], [.28, .84], [.48, 1.24], [.68, 1.14], [.5, .74], [.86, .7]], .12, INK, 0, .25, 0, cursor);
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
  planet(globe, 1.45, 0, 0, 0); cut([[-.8, 0], [.8, 0], [.5, .4], [-.5, .4]], .6, INK, -1.9, 0, -1.2, p); const ring = mesh(new T.TorusGeometry(1.72, .05, 6, 48), INK, -1.9, 1.75, -.9, p); ring.rotation.y = -.5;
  const pins = []; for (let i = 0; i < 11; i++) { const a = i * 2.4, y = 1 - (i + .5) / 11 * 2, r = Math.sqrt(1 - y * y), m = mesh(new T.OctahedronGeometry(.13), "#ff5d47", Math.cos(a) * r * 1.5, y * 1.5, Math.sin(a) * r * 1.5, globe); pins.push(m); }
  const big = photo(p), small = photo(p); big.position.set(1.7, .5, -1.5); small.position.z = 1.4;
  cut([[-1.1, 0], [1.1, 0], [.95, .5], [-.95, .5]], .9, "#1f6fcb", 1.7, 0, -.4, p);
  state[1] = shown[1] = .75;
  play[1] = (v, t) => { globe.rotation.y = t * .35; pins.forEach((m, i) => m.scale.setScalar(1 + Math.max(0, Math.sin(t * 2 + i * 1.7)) * .7)); big.scale.setScalar(1.25); const k = lerp(.3, .85, v), c = still ? .3 : (t * .22) % 1; small.scale.setScalar(k * Math.min(1, c * 8, (1 - c) * 8) + .001); small.position.x = lerp(1.7, -2.4, c); small.position.y = Math.sin(c * Math.PI) * .5; };
}
let moved = [0, 0, 0, 0]; const slid = [0, 0, 0, 0];
addEventListener("moved", (e) => { if (e.target.closest(".step")) moved = e.detail.map(Number); });
await breathe();
{ // 3. API: four services cross a bridge from the old platform to the new one
  const p = sheets[2].pop; box(3, .7, 4.6, "#a08be0", -2.6, .35, -.2, p); box(3, 1, 4.6, "#45b985", 2.6, .5, -.2, p); for (let i = 0; i < 4; i++) cut([[-1.25, 0], [1.25, 0], [1.25, .06], [.8, .2], [-.8, .2], [-1.25, .06]], .6, "#c98a10", 0, .0, -2.15 + i * 1.1, p);
  [[-2.6, "#7b63c4", .7], [2.6, "#2a9767", 1]].forEach(([x, c, h]) => { for (let i = 0; i < 4; i++) box(2.7, .06, .7, c, x, h + .03, -1.85 + i * 1.1, p, .02); });
  const cars = ["#ff7a66", "#ffc42e", "#3f9bff", "#ff86b3"].map((c, i) => { const g = group(p, -2.6, .7, -1.85 + i * 1.1); box(1.6, .3, .82, c, 0, .3, 0, g, .08); [-.5, .5].forEach((x) => [-.42, .42].forEach((z) => { disc(.17, .08, INK, x, .17, z, g); disc(.07, .1, WHITE, x, .17, z, g); })); const load = group(g, 0, .44, 0); load.scale.setScalar(1.12); cargo[i](load); return g; });
  const beads = Array.from({ length: 12 }, (_, i) => mesh(new T.OctahedronGeometry(.11), INK, 0, 0, 0, p));
  play[2] = (v, t, dt) => {
    cars.forEach((g, i) => { slid[i] = still ? moved[i] : slid[i] + clamp(moved[i] - slid[i], -dt * .8, dt * .8); const k = smoothstep(slid[i], 0, 1); g.position.x = lerp(-2.6, 2.6, k); g.position.y = lerp(.7, 1, k) + Math.sin(k * Math.PI) * 1.1; g.rotation.z = -Math.sin(k * Math.PI) * .25; });
    beads.forEach((b, i) => { const c = still ? .5 : (t * .3 + i / 12) % 1, g = cars[i % 4]; b.position.set(lerp(i % 2 ? .9 : -.9, g.position.x, c), lerp(3.6, g.position.y + 1, c * c), lerp(2.6, g.position.z, c)); b.scale.setScalar(Math.sin(c * Math.PI)); });
  };
}
let hit = -1;
await breathe();
{ // 4. AI: documents on a shelf, and a cloud of their meanings above
  const p = sheets[3].pop, docs = [0, 1, 2, 3, 4].map((i) => { const g = group(p, -3 + i * 1.5, 0, .7); g.rotation.x = -.16; box(1.15, 1.6, .08, WHITE, 0, .85, 0, g); box(.7, .14, .06, ["#ff7a66", "#3f9bff", "#ffc42e", "#ff86b3", "#45b985"][i], -.12, 1.4, .05, g, .02); for (let k = 0; k < 4; k++) box(k === 3 ? .5 : .85, .06, .05, "#b9c3dc", k === 3 ? -.17 : 0, 1.12 - k * .22, .05, g, .02); return g; });
  box(8, .3, .9, "#5c3fc0", 0, .1, .8, p); ["#ff7a66", "#ffc42e", "#3f9bff"].forEach((c, i) => { const y = .17 + i * .32; box(1.9 - i * .15, .3, 1.3, c, -2.8 + i * .06, y, -1.35, p, .04); box(1.8 - i * .15, .2, 1.3, WHITE, -2.75 + i * .06, y, -1.32, p, .02); }); const sage = owl(p, -2.75, .97, -1.35, .95); sage.rotation.y = .4;
  const ideas = group(p, .9, 2.95, -1.5), dots = []; for (let i = 0; i < 55; i++) { const k = i % 5, m = mesh(new T.TetrahedronGeometry(.13), ["#ff7a66", "#3f9bff", "#ffc42e", "#ff86b3", "#45b985"][k], (k - 2) * 1.15 + (rnd() - .5) * 1.3, (rnd() - .5) * 1.7 + Math.sin(k * 2) * .35, (rnd() - .5) * 1.4, ideas); m.userData = { k, r: rnd() * 6 }; dots.push(m); }
  const lift = [0, 0, 0, 0, 0];
  play[3] = (v, t, dt) => { docs.forEach((g, i) => { lift[i] += ((hit === i) - lift[i]) * Math.min(1, dt * 5); g.position.y = lift[i] * .85; g.position.z = .7 + lift[i] * .5; }); dots.forEach((m) => { const { k, r } = m.userData; m.rotation.set(t * .5 + r, t * .7 + r, 0); m.scale.setScalar(1 + lift[k] * 1.3); }); ideas.rotation.y = Math.sin(t * .4) * .18; sage.head.rotation.y = hit >= 0 ? (hit - 1) * .16 : Math.sin(t * .7) * .3; sage.head.rotation.z = hit >= 0 ? .12 : 0; };
}
await breathe();
{ // 5. Payments: one coin goes in, its twin bounces off
  const p = sheets[4].pop, box1 = group(p, .4, 0, -.7); box(3.2, 2.1, 1.9, "#c93f77", 0, 1.05, 0, box1, .14); box(1.5, .1, .5, INK, 0, 2.1, 0, box1, .03); box(1.9, .8, .08, WHITE, 0, 1.05, .95, box1); box(1.3, .12, .06, "#c3cce4", -.1, 1.22, 1, box1, .02); box(.8, .12, .06, "#c3cce4", -.35, .95, 1, box1, .02);
  for (let i = 0; i < 4; i++) box(.4, .1, 1.92, "#ffd9e6", -1.02 + i * .68, 2.08, 0, box1, .02);
  const bank = group(p, 3.05, 0, .9), card = group(p, 2.5, 0, 2.2); [5, 3, 7].forEach((n, i) => { for (let k = 0; k < n; k++) { const m = mesh(new T.CylinderGeometry(.36, .36, .12, 28), k % 2 ? "#ffd45c" : "#ffc42e", [.1, -.75, .3][i], .07 + k * .13, [0, .25, -.9][i], bank); m.position.x += Math.sin(k * 2 + i) * .03; } });
  card.rotation.set(-1.25, 0, .25); box(1.7, 1.08, .07, "#3f5bd9", 0, .54, 0, card, .1); box(1.7, .2, .08, INK, 0, .84, .005, card, .01); box(.3, .22, .08, "#ffc42e", -.55, .46, .01, card, .04); box(.7, .07, .08, WHITE, -.35, .2, .01, card, .02);
  const one = coin(p), two = coin(p);
  const tick = cut([[0, .42], [.18, .6], [.45, .3], [1.05, .95], [1.22, .78], [.45, 0]], .1, "#1c9a63", .35, .85, .3, p);
  const slip = group(p, -3, 0, .9); box(1.5, 2, .08, WHITE, 0, 1.05, 0, slip); for (let i = 0; i < 5; i++) box(i === 4 ? .5 : 1, .09, .06, i === 4 ? "#1c9a63" : "#c3cce4", i === 4 ? .2 : 0, 1.75 - i * .32, .05, slip, .02); slip.rotation.y = .3;
  play[4] = (v, t) => {
    const a = smoothstep(v, .1, .6), b = smoothstep(v, .6, 1); one.position.set(.4, lerp(4.2, 1.2, a) + (v ? 0 : Math.sin(t * 2) * .12), -.7); one.visible = a < .97; one.rotation.y = v ? 0 : t;
    two.position.set(.4 + smoothstep(b, .4, 1) * 2.7, b < .4 ? lerp(5, 2.75, b / .4) : lerp(2.75, .1, (b - .4) / .6) + Math.sin((b - .4) / .6 * Math.PI) * 1.4, -.7 + b * 1.4); two.visible = v > .6; two.rotation.set(b > .4 ? -(b - .4) / .6 * Math.PI / 2 : 0, 0, 0); tick.scale.setScalar(Math.max(.001, a)); tick.visible = a > .05;
  };
}
await breathe();
{ // 6. Delivery: boxes ride through four gates to the server, and the flag goes up
  const p = sheets[5].pop; box(7.6, .18, 1.2, "#5d6db3", -.2, .1, 1.5, p); for (let i = 0; i < 17; i++) { const m = mesh(new T.CylinderGeometry(.11, .11, 1.1, 14), i % 2 ? "#a9b6e4" : "#c3cdf0", -3.8 + i * .45, .2, 1.5, p); m.rotation.x = Math.PI / 2; } parcel(p, .8, "#ffc42e", -3.7, 0, -.5, .3); parcel(p, .62, "#ff86b3", -3.62, .69, -.52, -.2); parcel(p, .7, "#3f9bff", -3.55, 0, .32, -.25); cloud(p, .6, 3.05, -1.7, 1.15); [[1.15, -.9], [3.4, .1], [3.75, -.6]].forEach(([x, z], i) => tree(p, x, z, .7 + i * .12, "#2f8f86", "#45b0a0"));
  const gates = [0, 1, 2, 3].map((i) => { const g = group(p, -2.9 + i * 1.7, .3, 1.5), c = new T.MeshStandardMaterial({ color: "#c3cce4", roughness: 1 }); [-.62, .62].forEach((z) => mesh(new RoundedBoxGeometry(.18, 1.35, .18, 2, .04), c, 0, .67, z, g)); mesh(new RoundedBoxGeometry(.22, .24, 1.5, 2, .05), c, 0, 1.4, 0, g); return c; });
  const load = group(p); parcel(load, .86, "#ff7a66", 0, 0, 0);
  [-2.4, -.6].forEach((x, k) => { const g = group(p, x, 0, -1.5); box(1.4, 2.6 + k * .5, 1.2, "#e9eefb", 0, 1.3 + k * .25, 0, g); for (let i = 0; i < 5 + k; i++) { box(1.1, .22, .08, INK, 0, .5 + i * .46, .6, g, .02); mesh(new T.CircleGeometry(.05, 12), "#6ff0b2", .4, .5 + i * .46, .66, g); } });
  const pole = group(p, 2.5, 0, -1.3); box(.12, 3.8, .12, WHITE, 0, 1.9, 0, pole); const flag = cut([[0, 0], [1.5, .4], [0, .85]], .06, "#ffc42e", .06, 0, 0, pole);
  const grey = new T.Color("#c3cce4"), ok = new T.Color("#45d397"), bad = new T.Color("#ff4b3e"); state[5] = shown[5] = 1;
  play[5] = (v, t) => { const broken = state[5] < 0, k = broken ? Math.min(shown[5], .36) : v; gates.forEach((c, i) => c.color.lerp(broken && i === 1 ? bad : k >= (i + .8) / 4 ? ok : grey, .2)); load.position.set(-3.9 + Math.max(0, k) * 6.9, .3, 1.5); flag.position.y = lerp(.3, 2.9, broken ? 0 : smoothstep(v, .8, 1)); flag.rotation.y = Math.sin(t * 3) * .14; };
}
react = (i, { value, done, name }) => { state[i] = value; if (name === "chat") hit = done ? Math.round(value * 4) : -1; if (name === "deploy" && value <= .26 && value >= 0) shown[i] = Math.min(shown[i], value); if (name === "deploy" && value < 0) shown[i] = .4; if (name === "pay" && !value) shown[i] = 0; if (done) joy = 1; };

// Folded mountains, trees and clouds, so each sheet feels like a place.
const lands = [["#ff9a88", "#e95f49", "#ffe3dc"], ["#5aa9ff", "#2f7fe0", WHITE], ["#ffb62e", "#f29a1f", "#fff3d0"], ["#a78af5", "#6f4bdc", "#ece4ff"], ["#ff9fc2", "#e8588f", "#ffe6ef"], ["#5669b8", "#34458a", "#dfe6ff"]], leaves = [["#2fa36f", "#48bd86"], ["#1f9a8a", "#38b8a4"], ["#2fa36f", "#55c48d"], ["#4b34a8", "#6d53d0"], ["#c2356f", "#dc5089"], ["#2f8f86", "#45b0a0"]], drift = [];
sheets.forEach(({ pop }, i) => { const [a, b, c] = lands[i]; peak(pop, 3.1, -2.75, 1.25, 1.9 + rnd() * .4, a, c, .5); peak(pop, 1.75, -2.95, .95, 1.25 + rnd() * .3, b, c, 1.1); peak(pop, -3.35, -2.85, 1.05, 1.5 + rnd() * .3, a, c, .2); peak(pop, -2.2, -3, .8, 1 + rnd() * .2, b, null, .9);
  if (i < 5) [[3.95, -1.5, .75], [3.5, -1.75, .55], [-4, -1.9, .7]].concat(i === 0 ? [[-3.95, -.6, .6], [3.9, .6, .62]] : []).forEach(([x, z, k]) => tree(pop, x, z, k, ...leaves[i])); [[3.9, 2.4], [-3.7, 2.7], [1.2, 2.95]].forEach(([x, z]) => tuft(pop, x, z, b));
  if (i < 3 || i === 4) drift.push([cloud(pop, i === 1 ? .7 : 2.5, 3.4, -2.6, .95), i], [cloud(pop, -3.1, i === 0 ? 3.7 : 3.9, -2.7, .65), i + 2]); });
// ------------------------------------------------------------- the bird
const bird = new T.Group(); scene.add(bird); const body = crane(bird); bird.scale.setScalar(.7);
// Where it goes: past the edge of each sheet, then a turn above the scene.
const perch = [[0, 1.6, 1.4], [-2.7, 3.5, .9], [2.9, 4, .8], [0, 4.6, -.4], [-3.4, 4.5, .2], [-2.7, 4.2, 0], [3.6, 5, -.6], [0, 2.1, 1.2]];
// Closed, the layers are a stack. Open, they stand in a row that runs exactly left to right on the screen.
const VIEW = .55, rowX = Math.cos(VIEW), rowZ = -Math.sin(VIEW); let gap = 19;
const layerAt = (i, open, out) => out.set(i * gap * open * rowX, -i * .62 * (1 - smoothstep(open, .6, 1)), i * gap * open * rowZ), A = new T.Vector3(), B = new T.Vector3();
const spot = new T.Vector3(), prev = new T.Vector3(), aim = new T.Vector3();
const at = (s, open, out) => {
  const i = clamp(Math.floor(s), 0, 6), f = clamp(s - i, 0, 1), k = f * f * (3 - 2 * f), a = perch[i], b = perch[i + 1]; i ? layerAt(i - 1, open, A) : A.set(0, 0, 0); i === 6 ? B.set(0, 0, 0) : layerAt(i, open, B);
  const side = Math.sin(k * Math.PI) * open, wave = Math.sin(k * TAU) * open; return out.set(lerp(A.x + a[0], B.x + b[0], k), lerp(A.y + a[1], B.y + b[1], k) + side * .5 + wave * .7, lerp(A.z + a[2], B.z + b[2], k) + side * 1.5);
};
let joy = 0, wing = 0;
// The route, as paper dots that colour in behind the bird.
const DOTS = 150, trail = new T.InstancedMesh(new T.OctahedronGeometry(.075), new T.MeshBasicMaterial({ toneMapped: false }), DOTS), dummy = new T.Object3D(), warm = new T.Color("#ff5d47"), pale = new T.Color("#ffffff"); trail.frustumCulled = false; for (let i = 0; i < DOTS; i++) trail.setColorAt(i, pale); scene.add(trail);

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
// Sideways ways to travel: arrow buttons, arrow keys, a swipe, or a sideways scroll. All of them just scroll the page.
let gliding = 0; const stop = () => { cancelAnimationFrame(gliding); gliding = 0; };
const glide = (to) => { stop(); const from = scrollY, far = Math.abs(to - from), t0 = performance.now(), time = Math.min(2200, 750 + far / innerHeight * 260); if (still || far < 2) return scrollTo({ top: to, behavior: "instant" }); const tick = (now) => { const k = clamp((now - t0) / time, 0, 1); scrollTo({ top: from + (to - from) * (k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2), behavior: "instant" }); gliding = k < 1 ? requestAnimationFrame(tick) : 0; }; gliding = requestAnimationFrame(tick); };
["wheel", "touchstart", "pointerdown"].forEach((n) => addEventListener(n, stop, { passive: true }));
document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'), i = a ? steps.findIndex((s) => "#" + s.id === a.getAttribute("href")) : -1; if (i < 0 || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.replaceState(null, "", i ? "#" + steps[i].id : location.pathname); go(i); });
const cards = steps.map((s) => s.firstElementChild), go = (i) => { i = clamp(i, 0, 7); glide(i ? marks[i][0] + marks[i][1] * .55 - innerHeight / 2 : 0); }, travelling = () => scrollY < marks[7][0] + marks[7][1] - innerHeight * .8, own = "input, textarea, select, .chips, .compare";
$$(".rail button").forEach((b) => { b.onclick = () => go(Math.round(where()) + Number(b.dataset.go)); });
addEventListener("keydown", (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k || e.altKey || e.ctrlKey || e.metaKey || !travelling() || e.target.closest?.(own)) return; e.preventDefault(); if (!gliding) go(Math.round(where()) + k); });
addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.shiftKey || !travelling() || e.target.closest(".chips")) return; e.preventDefault(); scrollBy({ top: e.deltaX, behavior: "instant" }); }, { passive: false });
let touch = null, rest; addEventListener("touchstart", (e) => { touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, own: e.target.closest?.(own) } : null; clearTimeout(rest); }, { passive: true });
addEventListener("touchend", (e) => { const t = touch, p = e.changedTouches[0]; touch = null; if (!t) return; const x = p.clientX - t.x, y = p.clientY - t.y; if (!t.own && travelling() && Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.6) go(Math.round(where()) - Math.sign(x)); else settle(); }, { passive: true });
// Stopping between two layers glides on to the nearer one.
const settle = () => { clearTimeout(rest); rest = setTimeout(() => { const s = where(); if (!touch && !gliding && !still && travelling() && Math.abs(s - Math.round(s)) > .02) go(Math.round(s)); }, 260); }; addEventListener("scroll", settle, { passive: true });
cards.forEach((c, i) => c.addEventListener("focusin", () => { if (!c.classList.contains("here")) go(i); }));
let S = where(), last = performance.now(), W = 0, H = 0, dark = false, heading = 0;
const resize = () => { const w = innerWidth, h = innerHeight; if (w === W && Math.abs(h - H) < 90 && h <= H && matchMedia("(pointer: coarse)").matches) return; W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); }; addEventListener("resize", resize); resize();
const look = new T.Vector3();
let turn = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05), t = still ? 0 : now / 1000; last = now;
  if (scrollY > marks[7][0] + marks[7][1] + 50) return; // the stack is covered
  const goal = still ? Math.round(where()) : where(); S = still ? goal : S + (goal - S) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(goal - S) < .0004) S = goal;
  // 0 closed, 1 to 6 open at a layer, 7 closed again
  const open = smoothstep(S, 0, 1) * (1 - smoothstep(S, 6.05, 7)), here = clamp(S - 1, 0, N - 1);
  // Camera: fits the open sheet into the space the card leaves free.
  const w = innerWidth, h = innerHeight, low = h <= 520 && w >= 600, phone = w <= 860 && !low, cardEl = steps[clamp(Math.round(S), 0, 7)].firstElementChild;
  const left = phone ? 0 : low ? Math.min(400, w * .55) : (S < .5 || S > 6.5 ? w * .42 : 420 + w * .05), roomW = w - left, top = phone ? 112 : 70, cardH = phone ? Math.min(cardEl.offsetHeight + 20, h * .72) : 0, foot = phone ? cardH : low ? 0 : 70, roomH = Math.max(150, h - top - foot);
  const needW = lerp(phone ? 12 : 13.4, 12.4, open), needH = lerp(8.6, 8.8, open), tan = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(needW / (2 * tan) * h / roomW, needH / (2 * tan) * h / roomH) * (still ? 1 : 1 + Math.sin(clamp((S % 1), 0, 1) * Math.PI) * .12 * open);
  // Far enough apart that the neighbours wait just outside the screen.
  gap = Math.max(17, tan * dist * (w + left) / h + 6.6);
  sheets.forEach(({ g, pop }, i) => { layerAt(i, open, g.position); g.rotation.y = (1 - open) * ((i % 2 ? .06 : -.05) + i * .035); const near = smoothstep(1.35 - Math.abs(S - 1 - i), .45, 1.1); pop.scale.set(1, Math.max(.001, near), 1); pop.visible = near > .01; g.position.y -= (1 - near) * open * 2.4; });
  for (let i = 0; i < N; i++) if (Math.abs(S - 1 - i) < 1.4) { const target = Math.max(0, state[i]); shown[i] = still ? target : i === 4 || i === 5 ? shown[i] + clamp(target - shown[i], -dt * 3, dt * .55) : shown[i] + (target - shown[i]) * Math.min(1, dt * 8); play[i](shown[i], t, dt); }

  // Bird
  at(S, open, spot); prev.copy(bird.position); joy = Math.max(0, joy - dt / 1.5); const j = still ? 0 : (1 - joy) * TAU, loop = joy > 0;
  bird.position.set(spot.x + (loop ? Math.sin(j) * 1.1 : 0) + Math.sin(t * .9) * .12, spot.y + (loop ? (1 - Math.cos(j)) * .7 : 0) + Math.sin(t * 1.7) * .14, spot.z);
  aim.subVectors(bird.position, prev); const speed = aim.length() / Math.max(dt, .001), want = speed > 1.2 ? Math.atan2(aim.x, aim.z) : (S < .5 || S > 6.5 ? -.75 : 1.5) + Math.sin(t * .5) * .3; heading += Math.atan2(Math.sin(want - heading), Math.cos(want - heading)) * Math.min(1, dt * 5);
  bird.rotation.set(clamp(-aim.y / Math.max(dt, .001) * .05, -.7, .7) + (loop ? -j : 0), heading, 0, "YXZ"); wing += dt * (5 + Math.min(speed, 9)); body.beat(still ? 1 : wing); drift.forEach(([c, k]) => { c.position.z = -2.65 + Math.sin(t * .4 + k) * .12; c.rotation.z = Math.sin(t * .6 + k) * .04; });
  trail.visible = open > .5; if (trail.visible) { for (let i = 0; i < DOTS; i++) { const s = i / (DOTS - 1) * 6; at(s, open, dummy.position); const d = Math.abs(s - S); dummy.scale.setScalar(clamp(d * 3 - .3, 0, 1) * (open - .5) * 2 * (Math.abs(s - Math.round(s)) < .2 && Math.round(s) > 0 ? 0 : 1)); dummy.updateMatrix(); trail.setMatrixAt(i, dummy.matrix); trail.setColorAt(i, s < S ? warm : pale); } trail.instanceMatrix.needsUpdate = trail.instanceColor.needsUpdate = true; }

  drag.x += (drag.to - drag.x) * Math.min(1, dt * 3); const high = lerp(.52, .42, open);
  layerAt(here, open, look); look.y = lerp(-.9, 1.6, open); frameShift(w, h, left, top, foot);
  // Turning while closed must not snap when it opens, so the turn eases back to the front.
  turn += ((1 - open) * (still ? .4 : Math.sin(t * .25) * .9) - turn) * Math.min(1, dt * 4); const a = VIEW + drag.x + turn;
  cam.position.set(look.x + Math.sin(a) * Math.cos(high) * dist, look.y + Math.sin(high) * dist, look.z + Math.cos(a) * Math.cos(high) * dist); cam.lookAt(look); cam.far = dist + 70; scene.fog.near = dist + 5; scene.fog.far = dist + 26; cam.aspect = w / h; cam.updateProjectionMatrix();
  sun.position.set(look.x + 7, look.y + 15, look.z + 8); sun.target.position.copy(look);
  const k = clamp(Math.floor(S), 0, 6); scene.background.lerpColors(skies[k], skies[k + 1], smoothstep(S - k, .3, .7)); scene.fog.color.copy(scene.background); document.body.style.setProperty("--bg", "#" + scene.background.getHexString());
  const inside = S > .5 && S < 6.5; root.classList.toggle("inside", inside); if (nav.inert === inside) nav.inert = !inside; const night = S > 5.5 && S < 6.5; if (night !== dark) { dark = night; root.classList.toggle("dark", dark); }
  // Waiting cards keep a trace of opacity: at zero the browser would only draw them, with a pause, when they arrive. They wait in place, not off screen, for the same reason.
  cards.forEach((c, i) => { const d = clamp(i - S, -1, 1).toFixed(3); if (c.dataset.d === d) return; c.dataset.d = d; c.style.setProperty("--d", Math.abs(d) > .7 ? 0 : d); c.style.setProperty("--o", clamp(1.25 - Math.abs(d) * 2.6, .0015, 1).toFixed(4)); c.classList.toggle("here", Math.abs(d) < .3); });
  route.setProperty("--at", clamp(S - 1, 0, 5).toFixed(3)); rail.forEach((r, i) => { const on = Math.round(S) === i + 1; if (r.classList.contains("on") !== on) { r.classList.toggle("on", on); on ? r.setAttribute("aria-current", "step") : r.removeAttribute("aria-current"); } });
  gl.render(scene, cam);
}
const shift = { x: null, y: 0 };
function frameShift(w, h, left, top, cardH) { const x = -left / 2, y = (cardH - top) / 2; if (shift.x === null || still) { shift.x = x; shift.y = y; } else { shift.x += (x - shift.x) * .08; shift.y += (y - shift.y) * .08; } cam.setViewOffset(w, h, shift.x, shift.y, w, h); }
$("#scene").addEventListener("webglcontextlost", () => { gl.setAnimationLoop(null); nav.inert = false; root.classList.remove("live"); });
// Draw once while still covered, then tell the loading bird where the real one is waiting.
await breathe(); await gl.compileAsync(scene, cam); fold("models");

// Draw the first two layers once behind the loading screen, so the first glide never stutters.
trail.visible = true; for (const { g, pop } of sheets.slice(0, 2)) { sheets.forEach((o) => { o.g.visible = o.g === g; }); pop.visible = true; pop.scale.setScalar(1); const all = []; g.traverse((m) => { if (m.isMesh) all.push([m, m.frustumCulled, m.visible]); m.isMesh && (m.frustumCulled = false, m.visible = true); }); sun.shadow.camera.updateProjectionMatrix(); gl.render(scene, cam); all.forEach(([m, c, v]) => { m.frustumCulled = c; m.visible = v; }); await breathe(); }
sheets.forEach(({ g }) => { g.visible = true; }); last = performance.now(); frame(last); gl.setAnimationLoop(frame);
const seen = () => { const p = bird.position.clone().project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
fold("scene", S < .5 ? seen : null);
}
