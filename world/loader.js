// The loading screen: a square of paper folds once for every part of the page that is really ready, then flies to its place in the scene.
(() => {
  const veil = document.querySelector(".veil"), root = document.documentElement, early = window.fold.q ?? [], done = new Set(), quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let again = !!location.hash; try { again ||= sessionStorage.folded; sessionStorage.folded = 1; } catch { /* private mode */ }
  const facets = [...veil.querySelectorAll(".paper polygon")], stack = [...veil.querySelectorAll(".stack g")], bird = veil.querySelector(".paper");
  // Nine points of the square (top, right, bottom, left, four edge middles, centre), through the first three folds.
  const P = [[100, 20, 180, 100, 100, 180, 20, 100, 140, 60, 60, 60, 60, 140, 140, 140, 100, 100], [100, 180, 180, 100, 100, 180, 20, 100, 140, 140, 60, 140, 60, 140, 140, 140, 100, 100], [100, 180, 100, 180, 100, 180, 100, 180, 140, 140, 60, 140, 60, 140, 140, 140, 100, 100], [100, 180, 100, 180, 100, 180, 100, 180, 122, 120, 78, 120, 78, 120, 122, 120, 100, 92]];
  const uses = [[1, 7, 8], [8, 1, 4], [8, 7, 2], [5, 8, 0], [6, 8, 2], [3, 5, 8], [3, 8, 6], [8, 0, 4]]; // tail, far wing, body right, body left, belly, neck, head, near wing
  const poses = P.map((p) => uses.map((u) => u.flatMap((k) => [p[k * 2], p[k * 2 + 1]]))).concat([
    [[112, 182, 126, 112, 100, 120], [100, 98, 110, 24, 124, 110], [100, 96, 126, 112, 100, 150], [74, 112, 100, 96, 100, 150], [84, 122, 116, 122, 100, 150], [88, 182, 74, 112, 100, 120], [88, 182, 92, 172, 84, 172], [92, 104, 92, 20, 118, 106]],
    [[176, 58, 136, 112, 116, 124], [102, 104, 116, 24, 126, 110], [100, 104, 138, 112, 100, 146], [64, 112, 100, 104, 100, 146], [84, 122, 118, 124, 100, 146], [38, 58, 64, 112, 84, 122], [38, 58, 46, 74, 34, 64], [92, 108, 96, 20, 122, 108]],
    [[180, 54, 140, 112, 118, 124], [104, 104, 152, 30, 128, 110], [100, 104, 140, 112, 100, 146], [62, 112, 100, 104, 100, 146], [84, 122, 118, 124, 100, 146], [34, 58, 62, 112, 84, 122], [34, 58, 41, 71, 12, 74], [92, 108, 82, 18, 126, 108]]]);
  const down = poses[6].map((f, i) => i === 1 ? [104, 104, 156, 128, 128, 110] : i === 7 ? [92, 108, 74, 150, 126, 108] : f);
  const flat = ["ff6a54", "ff7561", "ff6a54", "ff7561", "ff6a54", "ff7561", "ff6a54", "ff7561"], made = ["dc3d28", "ff8a76", "dc3d28", "f4553d", "b9301f", "ff6a54", "17203d", "ffb9ac"];
  const hex = (c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const draw = (a, b, k, tone) => facets.forEach((f, i) => { f.setAttribute("points", mix(a[i], b[i], k).map((n) => n.toFixed(1)).join(" ")); const c = `rgb(${mix(hex(flat[i]), hex(made[i]), i === 6 ? Math.max(0, tone * 6 - 5) : Math.min(1, tone * 1.6)).map(Math.round)})`; f.setAttribute("fill", c); f.setAttribute("stroke", c); });
  let at = 0, last = performance.now(), aim, gone = false, beat = 0;
  const end = () => { root.classList.add("ready"); gone = true; setTimeout(() => veil.remove(), 700); };
  const leave = () => {
    veil.classList.add("off"); const to = aim?.(), r = bird.getBoundingClientRect(); if (quick) return end();
    const x = to ? to[0] - r.x - r.width / 2 : innerWidth * .3, y = to ? to[1] - r.y - r.height / 2 : -innerHeight * .7, big = to ? Math.max(.42, Math.min(innerWidth, 1500) / 1500 * .8) : .5;
    bird.animate([{ transform: "none" }, { transform: `translate(${x * .35}px, ${Math.min(y, 0) * .6 - 90}px) rotate(7deg) scale(${(1 + big) / 2})`, offset: .5 }, { transform: `translate(${x}px, ${y}px) scale(${big})` }], { duration: again ? 450 : 750, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" }).finished.then(end, end);
  };
  const step = (now) => {
    if (gone && !veil.isConnected) return; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), goal = done.has("scene") ? 6 : Math.min(5, done.size); last = now;
    if (at < 6) { const next = Math.min(goal, Math.floor(at) + 1); at = Math.min(next, at + dt / (again ? .07 : done.has("scene") ? .13 : .27)); if (at < next || at === Math.floor(at)) { const i = Math.min(5, Math.floor(at)), k = at - i, e = k * k * (3 - 2 * k); draw(poses[i], poses[i + 1], e, at / 6); } stack.forEach((g, i) => g.classList.toggle("in", at > i + .3)); if (at === 6) leave(); }
    else { beat += dt * 13; draw(poses[6], down, (1 - Math.cos(beat)) / 2, 1); }
    requestAnimationFrame(step);
  };
  window.fold = (part, where) => { if (gone) return; if (part === "stop") return end(); done.add(part); if (where) aim = where; if (quick && part === "scene") { at = 6; leave(); } };
  draw(poses[quick ? 6 : 0], poses[quick ? 6 : 1], 0, quick ? 1 : 0); if (quick) stack.forEach((g) => g.classList.add("in")); else requestAnimationFrame(step);
  early.forEach((a) => window.fold(...a)); fold("page"); document.fonts?.ready.then(() => fold("fonts"));
  setTimeout(() => { if (!done.has("scene")) window.fold("stop"); }, 12000); // never keep anyone waiting behind it
})();
