// The paper-craft kit: every model on the site, and every project cover, is cut and folded from these.
import * as T from "three";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";

export const WHITE = "#ffffff", INK = "#26315c";
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Matte paper with a faint grain. A little of its own colour glows back, so shaded sides stay colourful, not grey.
const grain = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const n = 120 + rnd() * 60; d.data.set([n, n, n, 255], i); } x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); return t; })();
const mats = {}, sheet = (c, flat) => new T.MeshStandardMaterial({ color: c, roughness: 1, bumpMap: flat ? null : grain, bumpScale: .6, side: T.DoubleSide, flatShading: flat, emissive: c, emissiveIntensity: c === WHITE ? .08 : .16 });
export const paper = (c) => (mats[c] ??= sheet(c, false)), folded = (c) => (mats["f" + c] ??= sheet(c, true));
export const mesh = (geo, c, x, y, z, p) => { const m = new T.Mesh(geo, typeof c === "string" ? paper(c) : c); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
export const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const box = (w, h, d, c, x, y, z, p, r = .05) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), c, x, y, z, p);
export const cut = (pts, depth, c, x, y, z, p) => { const s = new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b))); return mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), c, x, y, z, p); };
export const disc = (r, d, c, x, y, z, p) => { const m = mesh(new T.CylinderGeometry(r, r, d, 32), c, x, y, z, p); m.rotation.x = Math.PI / 2; return m; };
export const round = (w, d, r) => { const s = new T.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
export const tri = (c, pts, p) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); const m = new T.Mesh(g, folded(c)); m.castShadow = true; p.add(m); return m; };

// ---------------------------------------------------------------- scenery
// A folded mountain: crisp faces, a lighter peak.
export const peak = (p, x, z, r, h, c, cap = WHITE, turn = .4) => { const g = group(p, x, 0, z); g.rotation.y = turn; const cone = (s, k) => { const m = mesh(new T.ConeGeometry(r * s, h * s, 5, 1), folded(k), 0, h - h * s / 2, 0, g); m.scale.z = .7; return m; }; cone(1, c); if (cap) { const m = cone(.36, cap); m.scale.x *= 1.04; m.scale.z *= 1.06; m.position.y += .015; } return g; };
export const tree = (p, x, z, s = 1, c = "#2fa36f", c2 = "#48bd86") => { const g = group(p, x, 0, z); g.scale.setScalar(s); g.rotation.y = x * 3 + z; box(.12, .4, .12, "#9a5b3c", 0, .2, 0, g, .02); [[.52, .72, .62], [.42, .62, 1], [.3, .55, 1.36]].forEach(([r, h, y], i) => { const m = mesh(new T.ConeGeometry(r, h, 6), folded(i % 2 ? c2 : c), 0, y, 0, g); m.rotation.y = i * .5; }); return g; };
export const cloud = (p, x, y, z, s = 1, c = WHITE) => { const g = group(p, x, y, z), q = new T.Shape(); g.scale.setScalar(s); q.moveTo(-.95, 0); q.absarc(-.62, .3, .32, Math.PI * 1.2, Math.PI * .45, true); q.absarc(-.08, .52, .48, Math.PI * .92, Math.PI * .12, true); q.absarc(.62, .3, .36, Math.PI * .62, -Math.PI * .4, true); q.lineTo(-.95, 0); mesh(new T.ExtrudeGeometry(q, { depth: .12, bevelEnabled: false, curveSegments: 10 }), c, 0, 0, 0, g).receiveShadow = false; g.children[0].castShadow = false; return g; };
export const tuft = (p, x, z, c) => [-.12, 0, .12].forEach((d, i) => { const m = cut([[-.05, 0], [.05, 0], [.02 + d, .3 + (i === 1 ? .12 : 0)]], .03, c, x + d, 0, z, p); m.rotation.y = .5; });

// The crane. Returns wings that bend in the middle, so it can beat them like a bird.
export const crane = (p, { a = "#ff5d47", b = "#ff8a76", c = "#ffb9ac", d = "#dc3d28", beak = "#17203d", band = "#fff3d6" } = {}) => {
  const g = group(p), top = [0, .3, 0], keel = [0, -.34, 0], f = [0, .02, .62], r = [0, .02, -.62];
  [-1, 1].forEach((s) => { const w = [s * .27, .06, 0]; tri(b, [f, top, w], g); tri(b, [w, top, r], g); tri(s < 0 ? d : a, [f, w, keel], g); tri(s < 0 ? a : d, [w, r, keel], g);
    tri(s < 0 ? a : b, [[s * .13, .05, .3], [0, -.2, .4], [0, .82, 1.12]], g); tri(s < 0 ? a : d, [[s * .12, .05, -.3], [0, -.2, -.4], [0, .82, -1.42]], g); tri(beak, [[0, .82, 1.12], [s * .06, .68, 1.03], [0, .52, 1.52]], g); });
  tri(c, [[-.13, .05, .3], [.13, .05, .3], [0, .82, 1.12]], g); tri(c, [[-.12, .05, -.3], [.12, .05, -.3], [0, .82, -1.42]], g);
  const wings = [-1, 1].map((s) => { const w = group(g, s * .1, .2, 0), o = group(w, s * .8, .04, 0);
    tri(b, [[0, 0, .46], [s * .8, .04, .34], [0, 0, -.46], [s * .8, .04, .34], [s * .8, .04, -.44], [0, 0, -.46]], w);
    tri(c, [[0, 0, .34], [s * .28, 0, .24], [0, 0, -.44], [s * .28, 0, .24], [s * .28, 0, -.43], [0, 0, -.44]], o); tri(band, [[s * .28, 0, .24], [s * .42, 0, .18], [s * .28, 0, -.43], [s * .42, 0, .18], [s * .42, 0, -.42], [s * .28, 0, -.43]], o); tri(a, [[s * .42, 0, .18], [s * 1.12, 0, -.3], [s * .42, 0, -.42]], o);
    return { inner: w, outer: o, s }; });
  g.beat = (k) => wings.forEach(({ inner, outer, s }) => { inner.rotation.z = s * (Math.sin(k) * .5 + .22); outer.rotation.z = s * (Math.sin(k - .9) * .45 - .05); });
  g.beat(1); return g;
};

// ------------------------------------------------------------------ props
// A globe with folded land: a handful of round continents, coloured face by face.
export const planet = (p, r, x, y, z) => {
  const geo = new T.IcosahedronGeometry(r, 5), q = geo.attributes.position, col = [], v = new T.Vector3(), lands = [[.1, .35, .95, .52], [.35, -.35, .85, .42], [-.8, .5, .3, .6], [-.6, -.45, .65, .4], [.9, .45, .05, .62], [.75, -.55, -.3, .4], [-.1, .5, -.9, .6], [-.55, -.3, -.8, .42], [0, 1, 0, .36], [0, -1, 0, .4]].map(([a, b, c, k]) => [new T.Vector3(a, b, c).normalize(), k]);
  for (let i = 0; i < q.count; i += 3) { v.set(0, 0, 0); for (let j = 0; j < 3; j++) v.add(new T.Vector3().fromBufferAttribute(q, i + j)); v.normalize(); const wob = Math.sin(v.x * 9 + v.y * 5) * .09 + Math.sin(v.z * 11 - v.y * 7) * .08, near = lands.findIndex(([l, k]) => v.angleTo(l) + wob < k), land = near >= 0, k = new T.Color(land ? near > 7 ? "#ffffff" : (i / 3) % 3 ? "#57c98d" : "#45b67b" : (i / 3) % 4 ? "#d5ebff" : "#c3e1ff"); for (let j = 0; j < 3; j++) { col.push(k.r, k.g, k.b); if (land) { const w = new T.Vector3().fromBufferAttribute(q, i + j).multiplyScalar(1.025); q.setXYZ(i + j, w.x, w.y, w.z); } } }
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), x, y, z, p);
};
export const photo = (p, sky = "#ffab6b", land = INK, land2 = "#6a4d8f") => { const g = group(p); box(1.7, 1.3, .1, WHITE, 0, .65, 0, g); box(1.46, 1.06, .1, sky, 0, .65, .02, g); disc(.17, .02, "#fff1c9", .34, .86, .08, g); cut([[-.7, 0], [-.7, .34], [-.32, .62], [.06, .3], [.36, .52], [.7, .3], [.7, 0]], .02, land2, 0, .13, .075, g); cut([[-.7, 0], [-.7, .16], [-.36, .3], [0, .12], [.4, .34], [.7, .12], [.7, 0]], .02, land, 0, .13, .1, g); return g; };
export const owl = (p, x, y, z, s = 1) => {
  const g = group(p, x, y, z); g.scale.setScalar(s); cut([[-.5, 0], [.5, 0], [.62, .55], [.5, 1.05], [-.5, 1.05], [-.62, .55]], .5, "#5b3fc0", 0, 0, -.25, g); cut([[-.32, 0], [.32, 0], [.4, .45], [0, .85], [-.4, .45]], .06, "#e6dcff", 0, .04, .25, g);
  [0, 1].forEach((r) => [-1, 0, 1].slice(r).forEach((k) => cut([[-.08, 0], [.08, 0], [0, -.12]], .03, "#a98cf5", (k - r * .5) * .2, .42 - r * .14, .31, g)));
  [-1, 1].forEach((k) => { const w = cut([[0, 0], [k * .22, .2], [k * .16, .85], [0, .95]], .4, "#7a59e0", k * .56, .06, -.2, g); w.rotation.z = -k * .06; });
  const head = group(g, 0, 1.0, 0); cut([[-.52, 0], [.52, 0], [.6, .35], [.52, .86], [.26, .62], [-.26, .62], [-.52, .86], [-.6, .35]], .5, "#7a59e0", 0, 0, -.25, head); [-1, 1].forEach((k) => { disc(.23, .06, WHITE, k * .25, .34, .28, head); disc(.12, .05, INK, k * .25, .34, .32, head); disc(.04, .05, WHITE, k * .25 + .05, .39, .35, head); }); cut([[-.09, 0], [.09, 0], [0, -.2]], .12, "#ffc42e", 0, .26, .28, head); g.head = head; return g;
};
export const coin = (p, c = "#ffc42e") => { const g = group(p); disc(.55, .13, c, 0, 0, 0, g); disc(.4, .16, "#ffe08a", 0, 0, 0, g); box(.1, .42, .2, "#e0a200", 0, 0, 0, g, .03); return g; };
export const parcel = (p, s, c, x, y, z, turn = 0) => { const g = group(p, x, y, z); g.rotation.y = turn; g.scale.setScalar(s); box(1, .86, 1, c, 0, .43, 0, g, .04); box(1.02, .88, .2, "#fff3d6", 0, .43, 0, g, .02); box(.34, .24, .03, WHITE, .24, .5, .51, g, .02); return g; };
// What each service carries across the bridge.
export const cargo = [
  (p) => { [-1, 0, 1].forEach((k) => { const m = box(.36, .62, .05, k ? "#e9f6ea" : WHITE, k * .33, .34, k ? .05 : 0, p, .02); m.rotation.y = k * .35; }); cut([[0, 0], [.13, .2], [.07, .33], [-.07, .33], [-.13, .2]], .05, "#ff5d47", .05, .3, .07, p); box(.5, .05, .03, "#45b985", -.1, .2, .06, p, .01); },
  (p) => { box(.82, .7, .12, WHITE, 0, .36, 0, p, .04); box(.84, .2, .14, "#ff5d47", 0, .66, 0, p, .04); for (let i = 0; i < 6; i++) box(.14, .12, .03, i === 4 ? "#ffc42e" : "#c3cce4", -.24 + (i % 3) * .24, .42 - (i > 2) * .2, .07, p, .02); },
  (p) => { [-1, 1].forEach((k) => { const a = mesh(new T.CylinderGeometry(.13, .2, .55, 16), INK, k * .22, .3, 0, p); a.rotation.x = Math.PI / 2 - .25; const l = mesh(new T.CylinderGeometry(.16, .16, .03, 16), "#9fd4ff", k * .22, .23, .28, p); l.rotation.x = Math.PI / 2 - .25; }); box(.3, .1, .2, "#5c6db0", 0, .34, 0, p); },
  (p) => { box(.9, .6, .1, WHITE, 0, .34, 0, p, .03); cut([[-.44, 0], [.44, 0], [0, -.36]], .04, "#ffd9e6", 0, .62, .05, p); disc(.08, .06, "#ff5d47", 0, .3, .09, p); },
];
