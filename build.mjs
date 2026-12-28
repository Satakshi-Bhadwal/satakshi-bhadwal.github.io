// Writes index.html (interactive), simple/, work/<name>/ and api/*.json from content.mjs. Needs only Node.js:  node build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { person as P, snapshot, layers, experience as job, skills, education, work } from "./content.mjs";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const v = (f) => `${f}?v=${createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 8)}`;
const out = (f, s) => { mkdirSync(f.replace(/[^/]*$/, "") || ".", { recursive: true }); writeFileSync(f, s); };
const mail = `mailto:${P.email}?subject=${encodeURIComponent(P.hello.subject)}&amp;body=${encodeURIComponent(P.hello.body.replace(/\n/g, "\r\n"))}`;
const colours = ["#ff7a66", "#3f9bff", "#ffc42e", "#8f6df2", "#ff86b3", "#3d4f8f"], tints = { rockjumper: "#ffe0d6", oryx: "#d6e9ff", commerce: "#ffeebd", "blog-api": "#e6defd" };
const bird = readFileSync("assets/icon.svg", "utf8").trim().replace("<svg ", '<svg aria-hidden="true" ');
const head = (root, title, desc, css) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700&family=Figtree:wght@400..700&family=JetBrains+Mono:wght@400..700&display=swap">
<link rel="stylesheet" href="${root}${v("assets/base.css")}">
<link rel="stylesheet" href="${root}${v(css)}">`;
const size = (f) => { const b = readFileSync(f), k = b.toString("latin1", 12, 16); return k === "VP8X" ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const img = (root, [f, alt], lazy = true) => { const [w, h] = size("assets/img/" + f); return `<img src="${root}assets/img/${f}" alt="${esc(alt)}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ""}>`; };
// Projects without screenshots get a small paper drawing.
const drawing = (w) => w.slug === "commerce"
  ? `<svg viewBox="0 0 320 180" aria-hidden="true"><path fill="#fff" d="M40 60h110v100H40z"/><path fill="#ffc42e" d="M30 60 48 24h94l18 36z"/><path fill="#17203d" d="M60 92h30v68H60zM104 92h30v28h-30z"/><path fill="none" stroke="#17203d" stroke-width="4" stroke-dasharray="7 7" d="M160 105h54"/><path fill="#ff7a66" d="m222 78 34-15 34 15-34 15z"/><path fill="#e5523d" d="M222 78v46l34 16V93z"/><path fill="#c93d2a" d="M290 78v46l-34 16V93z"/></svg>`
  : `<svg viewBox="0 0 320 180" aria-hidden="true"><path fill="#fff" d="M50 20h130v140H50z"/><path fill="#8f6df2" d="M70 42h90v36H70z"/><path stroke="#17203d" stroke-width="6" d="M70 98h90M70 116h90M70 134h54"/><path fill="#17203d" d="M205 60h84v52h-44l-22 22v-22h-18z"/><path fill="#ff7a66" d="M247 98l-15-15a9 9 0 0 1 15-9 9 9 0 0 1 15 9z"/></svg>`;
const jobCard = (root, w, cls) => `<li><a href="${root}work/${w.slug}/" style="--c:${tints[w.slug]}">${w.images[0] ? (cls ? `<figure>${img(root, w.images[0])}</figure>` : img(root, w.images[0])) : `<div class="fold">${drawing(w)}</div>`}<div class="in"><h3>${esc(w.name)}</h3><p>${esc(w.line)}</p></div></a></li>`;

// ------------------------------------------------------------- interactive
const title = `${P.name}, ${P.title}`;
out("index.html", `${head("", title, P.intro, "world/world.css")}
<style>.fold{margin:26px 26px 0;aspect-ratio:16/9;padding:6%;background:#fff8;border-radius:12px 12px 0 0}.fold svg{width:100%;height:100%}</style>
<script type="importmap">{"imports":{"three":"./world/vendor/three.module.min.js"}}</script>
<script type="module" src="${v("assets/demos.js")}"></script>
<script type="module" src="${v("world/world.js")}"></script>
</head>
<body>
<a class="skip" href="#interface">Skip to content</a>
<canvas id="scene" aria-hidden="true"></canvas>
<div class="veil" aria-hidden="true">${bird}</div>
<header class="bar">
  <a class="me" href="#top">${esc(P.name)}</a>
  <a class="btn" href="simple/">Simple<span class="long">&nbsp;version</span></a>
  <a class="btn cv" href="${P.resume}">Resume</a>
  <details><summary>Contact</summary><div class="menu"><a href="${mail}">Email me</a><button type="button" data-copy="${P.email}">Copy email address</button><a href="${P.linkedin}">LinkedIn</a><a href="${P.github}">GitHub</a><a href="${P.resume}">Resume</a></div></details>
</header>
<nav class="rail" aria-label="Layers">${layers.map((l, i) => `<a href="#${l.id}" style="--c:${colours[i]}" aria-label="${l.name}"><span>${l.name}</span><i></i></a>`).join("")}</nav>
<main>
  <section class="step intro" id="top"><div class="card">
    <h1>${esc(P.headline)}</h1>
    <p>I'm Satakshi, a full stack engineer. Follow one request as it flies down through six layers, and try what I build in each.</p>
    <div class="acts"><a class="btn hot" href="#${layers[0].id}">Send the request</a><a class="btn line" href="#work">See my work</a></div>
  </div></section>
${layers.map((l, i) => `  <section class="step" id="${l.id}"><div class="card">
    <p class="n">${l.name}</p>
    <h2>${esc(l.title)}</h2>
    <p>${esc(l.text)}</p>
    <div data-demo="${l.demo}"></div>
    <p class="solved" hidden>${esc(l.done)}</p>
  </div></section>`).join("\n")}
  <section class="step back" id="back"><div class="card">
    <h2>And back again, in one piece.</h2>
    <p>Six layers, one engineer who knows how they fit together. If your team needs that, let's talk.</p>
    <div class="acts"><a class="btn hot" href="${mail}">Email me</a><a class="btn line" href="${P.linkedin}">LinkedIn</a><a class="btn line" href="${P.resume}">Resume</a></div>
  </div></section>
</main>
<section class="work" id="work">
  <h2>Where I did this for real</h2>
  <p>Live platforms for travel and retail clients, and one backend you can read on GitHub.</p>
  <ul class="jobs">${work.map((w) => jobCard("", w, true)).join("")}</ul>
</section>
<footer class="end"><div><h2>Hiring a full stack engineer?</h2><p class="acts"><a class="btn hot" href="${mail}">Email me</a><a class="btn line" href="#top">Fly again</a></p></div></footer>
</body>
</html>
`);

// ------------------------------------------------------------------ simple
const nav = [["about", "About"], ["experience", "Experience"], ["projects", "Projects"], ["skills", "Skills"], ["contact", "Contact"]];
const docs = (root, t, desc, body, menu) => `${head(root, t, desc, "assets/docs.css")}
<script type="module" src="${root}${v("assets/docs.js")}"></script>${body.includes("data-demo") ? `\n<script type="module" src="${root}${v("assets/demos.js")}"></script>` : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="shell">
<header class="side">
  <a class="me" href="${root}simple/">${esc(P.name)}</a>
  <nav aria-label="Main">${menu}</nav>
  <a class="fly" href="${root}">${bird}<span>Fly through<i style="font-style:normal"> the stack</i></span></a>
</header>
<main id="main">
${body}
</main>
</div>
</body>
</html>
`;
const api = (name) => `<div class="api" data-url="../api/${name}.json"><header><code><b>GET</b> /api/${name}.json</code><button type="button">Send</button></header><pre>Press Send to get this section as data.</pre><p class="st" aria-live="polite">Not sent yet</p></div>`;
const strands = [
  ["Rockjumper Birding Tours, lead engineer", ["Led the migration of a global birding-tour platform from legacy PHP to Node.js and Express.js, with zero downtime and every feature kept.", "Designed and shipped a RAG chatbot with the OpenAI API, embeddings and vector storage. It answers questions on tours, destinations and booking policies.", "Built Stripe booking for 300+ scheduled tours a year, with several currencies, deposits and pay later.", "Built the tour-guide workflow for assignments, availability and scheduling, plus automated booking and promotional emails."]],
  ["ORYX Photo Tours, full stack and cloud", ["Built a serverless image pipeline on AWS Lambda and S3 that cut image sizes by about 70% with no visible quality loss.", "Served images through Cloudflare's edge cache, so pages load about 40% faster for international visitors.", "Set up and secured AWS EC2, and automated testing and deployment with GitHub Actions."]],
  ["E-commerce and client platforms, 5+ clients", ["Built Node.js APIs and event-driven webhooks for real-time orders and inventory.", "Wrote PHP plugins and WooCommerce features: custom checkout, dynamic pricing and role-based access.", "Connected payment gateways and shipping APIs, and moved data between platforms."]],
];
const contact = [["Email", mail, P.email], ["LinkedIn", P.linkedin, P.linkedin.replace("https://", "")], ["GitHub", P.github, P.github.replace("https://", "")]];
out("simple/index.html", docs("../", title, P.intro, `
<section class="sec" id="about"><div>
  <h1>${esc(P.headline)}</h1>
  <p class="lead">${esc(P.intro)}</p>
  <p class="acts"><a class="btn hot" href="${mail}">Email me</a><a class="btn line" href="../${P.resume}">Download resume</a><a class="btn line" href="${P.linkedin}">LinkedIn</a><a class="btn line" href="${P.github}">GitHub</a></p>
  <dl class="facts" style="margin-top:44px">${snapshot.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
</div>${api("profile")}</section>
<section class="sec" id="experience"><div class="role">
  <h2>Experience</h2>
  <h3>${esc(job.role)}</h3><p>${esc(job.company)} ${esc(job.place)}. ${esc(job.dates)}</p>
  ${strands.map(([h, l]) => `<div class="strand"><h4>${esc(h)}</h4><ul>${l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("\n  ")}
</div>${api("experience")}</section>
<section class="sec one" id="projects"><div>
  <h2>Projects</h2>
  <ul class="projects">${work.map((w) => jobCard("../", w)).join("")}</ul>
</div></section>
<section class="sec" id="skills"><div>
  <h2>Skills</h2>
  <dl class="facts">${skills.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}<div><dt>Education</dt><dd>${education.map(esc).join("<br>")}</dd></div></dl>
</div>${api("skills")}</section>
<section class="sec one contact" id="contact"><div>
  <h2>Hiring a full stack engineer? Let's talk.</h2>
  <dl>${contact.map(([k, h, t]) => `<div><dt>${k}</dt><dd><a href="${h}">${esc(t)}</a></dd></div>`).join("")}</dl>
  <p class="acts"><a class="btn hot" href="${mail}">Email me</a><a class="btn line" href="../${P.resume}">Download resume</a></p>
</div></section>`, nav.map(([h, t]) => `<a href="#${h}">${t}</a>`).join("")));
const json = (n, d) => out(`api/${n}.json`, JSON.stringify(d, null, 2) + "\n");
json("profile", { name: P.name, title: P.title, location: P.place, experience: "4+ years", core: ["Node.js", "TypeScript", "React", "AWS"], email: P.email, linkedin: P.linkedin, github: P.github });
json("experience", { company: job.company, role: job.role, dates: job.dates, projects: strands.map(([name, points]) => ({ name, points })) });
json("skills", Object.fromEntries(skills.map(([k, x]) => [k, x.replace(/\(([^)]*)\)/g, (m) => m.replace(/, /g, " | ")).split(", ").map((y) => y.replace(/ \| /g, ", "))])));

// ----------------------------------------------------------- project pages
work.forEach((w, i) => {
  const root = "../../", next = work[(i + 1) % work.length];
  out(`work/${w.slug}/index.html`, docs(root, `${w.name} | ${P.name}`, w.line, `<article style="--c:${tints[w.slug]}">
<header class="head">
  <p class="up"><a href="${root}simple/#projects">All projects</a></p>
  <h1>${esc(w.name)}</h1>
  <p class="lead">${esc(w.line)}</p>
  <p class="acts">${w.live ? `<a class="btn" href="${w.live}">Visit the live site</a>` : ""}${w.repo ? `<a class="btn" href="${w.repo}">Read the code on GitHub</a>` : ""}</p>
  <dl class="facts3">${w.facts.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
</header>
<section class="block"><h2>The problem</h2><p>${esc(w.problem)}</p></section>
<section class="block"><h2>What I did</h2><dl class="facts">${w.did.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl></section>
<section class="block"><h2>How it fits together</h2><ol class="flow">${w.flow.map(([k, x]) => `<li><b>${esc(k)}</b>${esc(x)}</li>`).join("")}</ol></section>
${w.demos.length ? `<section class="block"><h2>Try it</h2><div class="trydemo">${w.demos.map(([d, t]) => `<div><h3>${esc(t)}</h3><div data-demo="${d}"></div></div>`).join("")}</div></section>` : ""}
${w.endpoints ? `<section class="block"><h2>What the API offers</h2><table class="calls"><tbody>${w.endpoints.map(([m, p, t]) => `<tr><td><code>${m}</code></td><td><code>${esc(p)}</code></td><td>${esc(t)}</td></tr>`).join("")}</tbody></table></section>` : ""}
${w.images.length ? `<section class="block"><h2>The live site</h2><div class="shots">${w.images.map((im) => `<figure>${img(root, im)}<figcaption>${esc(im[2])}</figcaption></figure>`).join("")}</div></section>` : ""}
<section class="block"><h2>Built with</h2><p>${esc(w.stack)}</p>${w.note ? `<p style="margin-top:12px">${esc(w.note)}</p>` : ""}</section>
<a class="next" href="../${next.slug}/">Next project<strong>${esc(next.name)}</strong></a>
</article>`, work.map((x) => `<a href="../${x.slug}/"${x === w ? ' class="on" aria-current="page"' : ""}>${esc(x.name)}</a>`).join("")));
});
console.log(`Built both versions and ${work.length} project pages.`);
