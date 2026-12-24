/* The five marks and how each one moves. Shared by the page and the logo films.
   The payoff is always the same: the ripple starts at the heart of the mark and travels outward, ring by ring. */
const KEYS = Object.keys(B), YEL = "#EFC40F";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad = (m, p = 12) => `${m.vb[0]-p} ${m.vb[1]-p} ${m.vb[2]+2*p} ${m.vb[3]+2*p}`;
const actor = k => B[k].lock;
const OUT = "cubic-bezier(.16,1,.3,1)", BACK = "cubic-bezier(.34,1.45,.64,1)";
function ripple(root, at, strong = .5){
  root.querySelectorAll(".r").forEach(r => { const i = +r.style.getPropertyValue("--i"); r.animate([{fillOpacity:0},{fillOpacity:strong, offset:.35},{fillOpacity:.14}], {duration:900, delay:at + i * 62, easing:"ease-out", fill:"backwards"}); });
}
function perform(root, k){
  if (calm) return;
  const q = s => root.querySelector(s), C = q(".pC"), L = q(".pL"), R = q(".pR"), n = q(".pn"), svg = q("svg");
  [C, L, R, n].forEach(e => e && (e.style.transformBox = "fill-box", e.style.transformOrigin = "50% 100%"));
  const go = (e, t, d, delay, easing = OUT) => e && e.animate([{transform:t, opacity:0}, {opacity:1, offset:.4}, {transform:"none", opacity:1}], {duration:d, delay, easing, fill:"backwards"});
  let hit = 900;
  if (k === "note"){ go(C, "scale(.6)", 460, 0, BACK); go(L, "translateY(60%)", 520, 160); go(R, "translateY(60%)", 520, 280); go(n, "translateY(-120%)", 460, 520, "cubic-bezier(.5,0,.8,.5)"); hit = 960;
    n.animate([{transform:"none"},{transform:"scale(1.08,.9)"},{transform:"none"}], {duration:260, delay:980, easing:"ease-out"}); }
  if (k === "dee"){ go(n, "translateY(40%) scale(.7)", 460, 0, BACK); go(C, "translateX(-55%)", 560, 300); go(L, "translateX(120%)", 560, 340); go(R, "translateX(120%)", 560, 430); }
  if (k === "gavel"){   /* a yellow gavel taps twice, the C and V close in around it, and it stays as the space between them */
    const d = document.createElementNS("http://www.w3.org/2000/svg", "path"); d.setAttribute("d", B[k].dspace); d.setAttribute("fill", YEL); svg.insertBefore(d, svg.querySelector(".pC"));
    d.style.transformBox = "fill-box"; d.style.transformOrigin = "38% 0%";
    d.animate([{transform:"rotate(-34deg)", easing:"cubic-bezier(.6,0,.9,.5)"},{transform:"rotate(0deg)", offset:.45, easing:"ease-out"},{transform:"rotate(-15deg)", offset:.72, easing:"cubic-bezier(.6,0,.9,.5)"},{transform:"rotate(0deg)"}], {duration:800, fill:"both"});
    d.animate([{opacity:0},{opacity:1, offset:.08},{opacity:1, offset:.8},{opacity:0}], {duration:1900, fill:"both"});
    go(C, "scale(.96)", 480, 810); go(R, "translateY(75%)", 560, 960); hit = 1300; }
  if (k === "eye"){   /* the lid opens, the eye looks around once, then up and ahead */
    const lid = document.createElementNS("http://www.w3.org/2000/svg", "path"); lid.setAttribute("d", B[k].espace); lid.setAttribute("fill", C.getAttribute("fill")); n.after(lid); lid.style.transformBox = "fill-box"; lid.style.transformOrigin = "50% 0%";
    go(C, "translateX(-90px)", 480, 0); go(lid, "translateX(-90px)", 480, 0); go(L, "translateY(60%)", 520, 140); go(R, "translateY(60%)", 520, 260);
    lid.animate([{transform:"none"},{transform:"scaleY(0)"}], {duration:420, delay:560, easing:"cubic-bezier(.3,0,.1,1)", fill:"both"});
    n.animate([{transform:"translate(-26px,10px)", opacity:0},{transform:"translate(-26px,10px)", opacity:1, offset:.01},{transform:"translate(-26px,10px)", offset:.45},{transform:"none"}], {duration:760, delay:520, easing:"cubic-bezier(.5,0,.2,1)", fill:"backwards"}); hit = 1280; }
  if (k === "fifteen"){   /* the chapters come in one by one from all sides, then the shared panel lands on top */
    root.querySelectorAll(".p").forEach((e, i, all) => {
      e.style.transformBox = "fill-box"; e.style.transformOrigin = "50% 50%"; const last = i === all.length - 1, a = i * 2.4;
      go(e, last ? "translateY(-190px)" : `translate(${Math.round(Math.cos(a) * 230)}px,${Math.round(Math.sin(a) * 190)}px) rotate(${i % 2 ? 24 : -24}deg)`, last ? 520 : 560, last ? 1050 : i * 62, last ? "cubic-bezier(.5,0,.75,.6)" : OUT);
    }); hit = 1540; }
  ripple(root, hit);
  const w = q(".w"), j = q("image"); [j, w].forEach((e, i) => e && e.animate([{opacity:0},{opacity:1}], {duration:520, delay:hit + 160 + i * 140, fill:"backwards", easing:"ease-out"}));
}
/* One element lit, the rest quiet. Used to explain the logo part by part. */
function lit(k, id){
  const m = B[k], on = id === "ripple" || id === "rise" || id === "gap" || id === "d" || id === "s" || id === "w" || id === "you" ? "" : id, PALE = "#C6D3E4";
  const grads = (m.lock.match(/<defs>.*?<\/defs>/) || [""])[0].replace(/id="/g, 'id="z'), fill = q => (m.lock.match(new RegExp(`class="p p${q}" fill="([^"]+)"`)) || [])[1]?.replace("url(#", "url(#z");
  const body = Object.entries(m.parts).map(([q, d]) => `<path fill-rule="evenodd" fill="${on.includes(q) ? fill(q) : PALE}" d="${d}"/>`).join("");
  const rings = m.rings.map((d, i) => `<path class="r" style="--i:${i}" d="${d}"/>`).join("");
  const [x1, y1] = m.top[0], [x2, y2] = m.top[1];
  return `<svg viewBox="${pad(m, 34)}" aria-hidden="true">${grads}${id === "gap" ? `<path fill="${YEL}" d="${m.hull}"/>` : ""}${id === "d" ? `<path fill="${YEL}" d="${m.dspace}"/>` : ""}${id === "w" ? `<path fill="${YEL}" d="${m.espace}"/>` : ""}${id === "s" ? `<path fill="${YEL}" d="${m.dletter}"/>` : ""}${body}${id === "ripple" ? `<g fill="#1F4789" fill-opacity=".75">${rings}</g>` : on ? `<g fill="#fff" fill-opacity=".14">${rings}</g>` : ""}${id === "rise" ? `<path d="M${x1} ${y1 - 22}L${x2} ${y2 - 22}" stroke="${YEL}" stroke-width="16" stroke-linecap="round"/>` : ""}</svg>`;
}
/* The Fifteen only: the whole logo, with one chapter's panel lit. Every panel can be pressed. */
function litOne(k, i){
  const m = B[k], c = Object.entries(m.parts), grads = m.lock.match(/<defs>.*?<\/defs>/)[0].replace(/id="/g, 'id="z'), fill = q => m.lock.match(new RegExp(`class="p p${q}" fill="([^"]+)"`))[1].replace("url(#", "url(#z");
  return `<svg viewBox="${pad(m, 34)}" aria-hidden="true">${grads}${c.map(([q, d], n) => `<path fill-rule="evenodd" fill="${n === i ? YEL : n === c.length - 1 ? "#57BCBC" : fill(q)}" d="${d}"${n < c.length - 1 ? ` data-i="${n}"` : ""}/>`).join("")}<g fill="#fff" fill-opacity=".14" style="pointer-events:none">${m.rings.map(d => `<path d="${d}"/>`).join("")}</g></svg>`;
}
