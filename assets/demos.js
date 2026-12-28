// Six small working demos. Each fills an element with data-demo="name" and tells the page
// what happened with a "demo" event: { name, value: 0 to 1, done }.
const make = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in el && k !== "list" ? (el[k] = v) : el.setAttribute(k, v);
  el.append(...kids); return el;
};
const wait = (ms) => new Promise((r) => setTimeout(r, still ? Math.min(ms, 60) : ms));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tell = (el, name, value, done = false) => el.dispatchEvent(new CustomEvent("demo", { bubbles: true, detail: { name, value, done } }));
const note = (text) => make("p", { className: "d-note" }, text);
let ids = 0;
const range = (label, min, max, value, oninput) => {
  const id = "r" + ++ids, input = make("input", { type: "range", id, min, max, value });
  input.oninput = () => oninput(+input.value);
  return [make("label", { className: "d-range", htmlFor: id }, make("span", {}, label), input), input];
};

const demos = {
  responsive(el) {
    const FULL = 960;
    const page = make("div", { className: "mini", inert: true });
    page.innerHTML = `<header><b>Trails</b><i>Trips</i><i>Guides</i><i>Journal</i><u></u></header><h4>Go where the birds are</h4><ul>${["Coast", "Forest", "Wetland"].map((n, i) => `<li class="p${i}"><span></span>${n}</li>`).join("")}</ul>`;
    const frame = make("div", { className: "frame" }, page), stage = make("div", { className: "stage" }, frame);
    const name = make("output", { className: "d-chip" });
    let first = true;
    const set = (w) => {
      const k = stage.clientWidth / FULL; if (!k) return;
      frame.style.width = w * k + "px"; Object.assign(page.style, { width: w + "px", height: stage.clientHeight / k + "px", transform: `scale(${k})` });
      name.textContent = `${w < 560 ? "Phone" : w < 800 ? "Tablet" : "Laptop"}, ${w} px`;
      tell(el, "responsive", (w - 360) / 600, !first && w < 560); first = false;
    };
    const [label, input] = range("Screen width", 360, FULL, FULL, set);
    el.append(stage, label, name);
    new ResizeObserver(() => { first = true; set(+input.value); }).observe(stage);
  },

  image(el) {
    const big = make("canvas", { width: 1600, height: 900 }), small = make("canvas", { width: 1000, height: 563 });
    const before = make("img", { alt: "Drawn wetland at sunset, original file" }), after = make("img", { alt: "The same picture, compressed" });
    const split = make("input", { type: "range", min: 0, max: 100, value: 36, ariaLabel: "Compare original and compressed" });
    const view = make("div", { className: "compare" }, before, after, make("i"), make("span", {}, "Original"), make("span", {}, "Compressed"), split);
    split.oninput = () => view.style.setProperty("--x", split.value + "%");
    const sizes = make("p", { className: "d-sizes", ariaLive: "polite" }, "Drawing the picture…");
    const kb = (n) => n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.round(n / 1e3) + " KB";
    const blob = (c, type, q) => new Promise((r) => c.toBlob(r, type, q));
    let whole = 0, job = 0;
    const squeeze = async (q, by = true) => {
      const mine = ++job, b = await blob(small, "image/webp", q / 100); if (mine !== job || !whole) return;
      const old = after.src; after.src = URL.createObjectURL(b); if (old) URL.revokeObjectURL(old);
      const less = Math.round((1 - b.size / whole) * 100);
      sizes.replaceChildren(make("span", {}, kb(whole)), make("b", {}, kb(b.size)), make("em", {}, `${less}% smaller`));
      tell(el, "image", q / 100, by);
    };
    const [label] = range("Quality", 5, 95, 75, (q) => squeeze(q));
    el.append(view, sizes, label, note("Resized and compressed right here in your browser. The picture is drawn, not a client photo."));
    const paint = async () => {
      const c = big.getContext("2d"), W = 1600, H = 900, g = c.createLinearGradient(0, 0, 0, 620);
      [[0, "#2c3f77"], [.45, "#c76b8e"], [.8, "#ffab6b"], [1, "#ffe0a0"]].forEach(([k, v]) => g.addColorStop(k, v)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = "#fff1c9"; c.beginPath(); c.arc(1080, 500, 92, 0, 7); c.fill();
      let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      [["#8a4a76", 520, 60], ["#5b3465", 580, 46], ["#36264f", 640, 30]].forEach(([v, y, a], n) => { c.fillStyle = v; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, y + Math.sin(x / (190 - n * 40) + n * 2) * a + Math.sin(x / 47 + n) * a * .3); c.lineTo(W, H); c.fill(); });
      const w = c.createLinearGradient(0, 690, 0, H); w.addColorStop(0, "#e58b74"); w.addColorStop(1, "#3a2b56"); c.fillStyle = w; c.fillRect(0, 700, W, 200);
      for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,226,170,${rnd() * .35})`; c.fillRect(1080 + (rnd() - .5) * 520, 705 + rnd() * 185, 20 + rnd() * 90, 2); }
      c.strokeStyle = "#1c1634"; for (let i = 0; i < 420; i++) { const x = rnd() < .6 ? rnd() * 560 : 1250 + rnd() * 350, h = 60 + rnd() * 210; c.lineWidth = 1 + rnd() * 3; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x, H - h * .6, x + (rnd() - .5) * 70, H - h); c.stroke(); }
      // A crane standing in the water, and three more in the air.
      c.fillStyle = c.strokeStyle = "#1c1634"; c.lineCap = "round"; c.beginPath(); c.ellipse(770, 610, 78, 36, -.25, 0, 7); c.fill();
      c.lineWidth = 13; c.beginPath(); c.moveTo(832, 590); c.bezierCurveTo(885, 545, 818, 490, 862, 432); c.stroke(); c.beginPath(); c.arc(866, 428, 15, 0, 7); c.fill(); c.lineWidth = 7; c.beginPath(); c.moveTo(874, 428); c.lineTo(928, 440); c.stroke(); c.lineWidth = 6; [[760, 755], [796, 745]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x + 6, 638); c.lineTo(x, y); c.stroke(); });
      c.lineWidth = 6; [[420, 230, 1], [530, 180, .8], [640, 250, .7]].forEach(([x, y, k]) => { c.beginPath(); c.moveTo(x - 60 * k, y - 12 * k); c.quadraticCurveTo(x - 20 * k, y - 34 * k, x, y); c.quadraticCurveTo(x + 24 * k, y - 34 * k, x + 62 * k, y - 8 * k); c.stroke(); });
      const d = c.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (rnd() - .5) * 15; p[i] += n; p[i + 1] += n; p[i + 2] += n; } c.putImageData(d, 0, 0); // camera grain
      small.getContext("2d").drawImage(big, 0, 0, 1000, 563);
      const b = await blob(big, "image/jpeg", .97); whole = b.size; before.src = URL.createObjectURL(b); squeeze(75, false);
    };
    new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); paint(); } }, { rootMargin: "600px" }).observe(el);
  },

  migrate(el) {
    const names = ["Tours", "Bookings", "Guides", "Emails"], on = names.map(() => false);
    let served = 0; const count = make("b", {}, "0"), say = make("p", { className: "d-say", ariaLive: "polite" }, "Everything runs on PHP. Pick a service to move.");
    const rows = names.map((n, i) => {
      const b = make("button", { type: "button", role: "switch", ariaChecked: "false" }, make("i"), n);
      b.setAttribute("aria-label", `${n} on Node.js`);
      b.onclick = async () => {
        if (b.dataset.busy) return; b.dataset.busy = 1; on[i] = !on[i];
        b.classList.add("both"); say.textContent = `${n}: the old and new versions run side by side.`; await wait(900);
        b.classList.remove("both"); b.setAttribute("aria-checked", on[i]); delete b.dataset.busy;
        const left = on.filter((x) => !x).length; say.textContent = left ? `${n} now runs on ${on[i] ? "Node.js" : "PHP"}. ${left} still on PHP.` : "All four run on Node.js. The old system can retire.";
        tell(el, "migrate", 1 - left / 4, !left); el.dispatchEvent(new CustomEvent("moved", { detail: on.slice(), bubbles: true }));
      };
      return b;
    });
    el.append(make("div", { className: "lanes" }, make("div", { className: "heads" }, make("span", {}, "PHP"), make("span", {}, "Node.js")), ...rows), say,
      make("p", { className: "d-count" }, count, " requests served, ", make("b", {}, "0"), " dropped"), note("A simulation of the method, not live client traffic."));
    let seen = false; new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(el);
    setInterval(() => { if (!seen || document.hidden) return; served += 1 + Math.floor(Math.random() * 3); count.textContent = served.toLocaleString("en-US"); if (!still) { const i = rows[Math.floor(Math.random() * 4)].firstChild; i.animate([{ scale: 1 }, { scale: 1.7 }, { scale: 1 }], 380); } }, 420);
  },

  chat(el) {
    const docs = [
      ["Cancellation policy", "If you cancel more than 90 days before departure, you get a refund of everything except the deposit. After that, the refund depends on how many days are left."],
      ["Packing list", "Bring binoculars, a rain jacket, walking boots and a hat. Pack neutral colours, because bright clothes scare birds away."],
      ["Group size", "Tours have up to eight guests with one guide. Larger groups travel with two guides."],
      ["Paying for a tour", "Pay a deposit to hold your place. The balance is due 120 days before departure, by card or bank transfer."],
      ["Fitness", "Most walks are slow and flat, two to four kilometres a day. Mountain tours are harder and need good fitness."],
    ];
    const same = { cancellation: "cancel", refunded: "refund", packing: "pack", bring: "pack", clothe: "pack", wear: "pack", people: "guest", person: "guest", paying: "pay", payment: "pay", cost: "pay", walk: "walk", hike: "walk", walking: "walk", harder: "hard", difficult: "hard", mountains: "mountain", shoe: "boot", boots: "boot", clothing: "pack", clothes: "pack", balance: "money", balances: "money", group: "guest", fit: "fitness", many: "", much: "", big: "size", large: "size" };
    const stop = new Set("a an the of to is are i my me we you your do does what how if in on for and or with by at it can will should be have get when than that before after then need tour day most up".split(" "));
    const words = (t) => t.toLowerCase().match(/[a-z]+/g)?.map((w) => { const s = w.replace(/(?<=\w{3})(ies|es|s)$/, (m) => m === "ies" ? "y" : m === "es" && !/(ch|sh|ss)es$/.test(w) ? "e" : ""); return same[w] ?? same[s] ?? s; }).filter((w) => w && !stop.has(w)) ?? [];
    const bags = docs.map(([t, d]) => words(t + " " + t + " " + d)), idf = (w) => Math.log(1 + 5 / (1 + bags.filter((b) => b.includes(w)).length));
    const vec = (ws) => { const v = {}; ws.forEach((w) => { v[w] = (v[w] ?? 0) + idf(w); }); return v; }, len = (v) => Math.hypot(...Object.values(v)) || 1, vecs = bags.map(vec);
    const score = (q) => { const a = vec(words(q)); return vecs.map((b) => Object.keys(a).reduce((s, w) => s + a[w] * (b[w] ?? 0), 0) / len(a) / len(b)); };
    const list = make("ul", { className: "found" }, ...docs.map(([t]) => make("li", {}, make("span", {}, t), make("i"))));
    const answer = make("p", { className: "d-answer", ariaLive: "polite" }, "Pick a question, or type your own.");
    const input = make("input", { type: "text", placeholder: "Ask about a tour", ariaLabel: "Ask about a tour", maxLength: 120, autocomplete: "off" });
    let run = 0;
    const ask = async (q) => {
      if (!q.trim()) return; const mine = ++run, s = score(q), top = s.indexOf(Math.max(...s)), known = words(q).filter((w) => bags.some((b) => b.includes(w))).length, found = known * 2 > words(q).length && s[top] > .08;
      input.value = q; answer.textContent = "Searching the documents…"; [...list.children].forEach((li, i) => { li.className = ""; li.lastChild.style.width = Math.min(100, s[i] * 160) + "%"; });
      await wait(650); if (mine !== run) return; if (found) list.children[top].className = "hit";
      await wait(350); if (mine !== run) return;
      if (found) answer.replaceChildren(docs[top][1], make("cite", {}, "From: " + docs[top][0])); else answer.textContent = "That is not in the documents, so I won't guess.";
      tell(el, "chat", top / 4, found);
    };
    const form = make("form", { className: "d-ask" }, input, make("button", { type: "submit" }, "Ask")); form.onsubmit = (e) => { e.preventDefault(); ask(input.value); };
    el.append(make("div", { className: "chips" }, ...["Can I get a refund?", "What should I pack?", "How big are the groups?"].map((q) => make("button", { type: "button", onclick: () => ask(q) }, q))), form, list, answer, note("Example documents and a small word search in your browser. The real one uses OpenAI embeddings."));
  },

  pay(el) {
    const price = { USD: 2400, GBP: 1900, AUD: 3700 }; let cur = "USD", plan = "Deposit", paid = 0, id = 0, busy = false;
    const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n);
    const due = () => plan === "Deposit" ? price[cur] * .2 : price[cur];
    const pick = (label, list, set) => { const g = make("div", { className: "seg", role: "group", ariaLabel: label }); list.forEach((v, i) => g.append(make("button", { type: "button", ariaPressed: String(!i), onclick: (e) => { if (busy || paid) return; [...g.children].forEach((b) => b.setAttribute("aria-pressed", b === e.currentTarget)); set(v); draw(); } }, v))); return g; };
    const go = make("button", { type: "button", className: "d-go" }), log = make("ol", { className: "d-log", ariaLive: "polite" }), sum = make("p", { className: "d-sum" });
    const draw = () => { sum.replaceChildren(make("span", {}, "Example tour, 8 days"), make("b", {}, money(price[cur]))); go.textContent = paid ? "Start over" : `Pay ${money(due())}`; };
    const idle = () => log.replaceChildren(make("li", { className: "idle" }, "Pay, and watch the messages arrive."));
    const line = (t, cls = "") => log.append(make("li", { className: cls }, t));
    go.onclick = async () => {
      if (busy) return; if (paid) { paid = 0; idle(); tell(el, "pay", 0); return draw(); }
      busy = go.disabled = true; id++; const amount = due(), ref = "evt_" + (4170 + id * 13);
      log.replaceChildren(); line("Card approved"); tell(el, "pay", .3); await wait(700); line(`Message ${ref} arrives. Booking marked paid.`, "ok"); tell(el, "pay", .6);
      await wait(1000); line(`Message ${ref} arrives again.`); await wait(800); line("Already handled, so it is ignored.", "ok");
      paid = amount; busy = go.disabled = false; draw(); line(`Charged once: ${money(amount)}` + (plan === "Deposit" ? `. ${money(price[cur] - amount)} due later.` : "."), "sum"); tell(el, "pay", 1, true);
    };
    el.append(sum, pick("Currency", Object.keys(price), (v) => { cur = v; }), pick("Plan", ["Deposit", "Pay in full"], (v) => { plan = v; }), go, log, note("A simulation. No card, no real payment.")); draw(); idle();
  },

  deploy(el) {
    const steps = ["Push", "Test", "Build", "Release"]; let version = 41, busy = false;
    const list = make("ol", { className: "d-steps" }, ...steps.map((s) => make("li", {}, s))), live = make("b", {}, "v41"), say = make("p", { className: "d-say", ariaLive: "polite" }, "The site is live. Push a change to update it.");
    const id = "c" + ++ids, bug = make("input", { type: "checkbox", id }), go = make("button", { type: "button", className: "d-go" }, "Push a change");
    go.onclick = async () => {
      if (busy) return; busy = go.disabled = true; [...list.children].forEach((l) => { l.className = ""; }); const broken = bug.checked; tell(el, "deploy", 0);
      for (let i = 0; i < 4; i++) {
        const li = list.children[i]; li.className = "run"; say.textContent = ["Sending the code…", "Running the tests…", "Building the release…", "Switching the server over…"][i]; await wait(750);
        if (broken && i === 1) { li.className = "bad"; say.textContent = `A test failed, so nothing was released. Visitors still see v${version}.`; tell(el, "deploy", -1); busy = go.disabled = false; return; }
        li.className = "ok"; tell(el, "deploy", (i + 1) / 4, i === 3);
      }
      live.textContent = "v" + ++version; say.textContent = `v${version} is live. Nobody had to log in to the server.`; busy = go.disabled = false;
    };
    el.append(list, say, make("p", { className: "d-live" }, make("i"), "Live now: ", live), make("label", { className: "d-check", htmlFor: id }, bug, "Hide a bug in this change"), go, note("A simulation of the release steps."));
  },
};
document.querySelectorAll("[data-demo]").forEach((el) => { el.classList.add("demo"); demos[el.dataset.demo]?.(el); });
