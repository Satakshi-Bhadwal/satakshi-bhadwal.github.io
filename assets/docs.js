// "Send" really fetches the JSON files in /api. The side menu follows the page.
const paint = (json) => { const f = document.createDocumentFragment(); JSON.stringify(json, null, 2).split(/("(?:[^"\\]|\\.)*"(?:\s*:)?)/).forEach((t) => { if (t[0] !== '"') return f.append(t); const s = document.createElement("span"); s.className = t.endsWith(":") ? "k" : "s"; s.textContent = t; f.append(s); }); return f; };
document.querySelectorAll(".api").forEach((box) => {
  const out = box.querySelector("pre"), st = box.querySelector(".st");
  box.querySelector("button").onclick = async () => {
    const t = performance.now(); st.textContent = "Sending…";
    try { const r = await fetch(box.dataset.url, { cache: "no-store" }), text = await r.text(); if (!r.ok) throw 0; out.replaceChildren(paint(JSON.parse(text))); st.textContent = `${r.status} OK, ${Math.max(1, Math.round(performance.now() - t))} ms, ${(text.length / 1000).toFixed(1)} KB`; }
    catch { st.textContent = "No answer. Open the site through its local address to use this."; }
  };
});
const links = [...document.querySelectorAll(".side nav a[href^='#']")], parts = links.map((a) => document.querySelector(a.hash));
const mark = () => { let n = 0; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .4) n = i; }); if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) n = parts.length - 1; links.forEach((a, i) => { a.classList.toggle("on", i === n); i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); };
if (links.length) { addEventListener("scroll", mark, { passive: true }); mark(); }
