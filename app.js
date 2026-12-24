/* One state: which logo is on. Every section wears it. The dock radios are the ballot. */
const API = "https://onxdrazvjfbddhopnvet.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_kHlXmivbipWFHeKJpRnMnw_Gxv8q0ia";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let cur = KEYS[0], timers = [], patterns = {}, sounds = {};

/* New logos vote under their own numbers (Gavel 6, Eye 7), so they can never be mixed up with the withdrawn ones. A vote already cast for a withdrawn logo stays and stays visible. */
const GONE = {3:"The Hidden d (withdrawn)", 4:"The Beam (withdrawn)"};
const bal = k => String(B[k].vote ?? B[k].n);
const pic = (k, f = "symbol-colour") => `<img src="b/${k}/${f}.svg" alt="">`;

async function pattern(k){ return patterns[k] ??= fetch(`b/${k}/pattern.svg`).then(r => r.text()); }
async function stage(first){
  const k = cur, white = $("#ledwhite");
  timers.forEach(clearTimeout); timers = [];
  $("#actor").innerHTML = actor(k); $("#led").setAttribute("aria-label", `${B[k].name} on the stage screen`);
  if (calm) return;
  if (first){ perform($("#actor"), k); return; }
  $("#ledpat").innerHTML = await pattern(k); if (k !== cur) return;
  const run = white.animate([{clipPath:"inset(0 0 0 100%)"},{clipPath:"inset(0)"}], {duration:620, delay:380, easing:"cubic-bezier(.7,0,.2,1)", fill:"backwards"});
  $("#ledpat").animate([{transform:"scale(1.12)"},{transform:"none"}], {duration:1000, easing:OUT});
  $("#actor").style.visibility = "hidden";
  timers.push(setTimeout(() => { $("#actor").style.visibility = ""; perform($("#actor"), k); }, 760));
}
$("#play").addEventListener("click", async () => {
  const s = sounds[cur] ??= new Audio(`b/${cur}/sound.mp3`); Object.values(sounds).forEach(a => a.pause()); s.currentTime = 0;
  try { await s.play(); } catch(e){}
  timers.forEach(clearTimeout); $("#ledwhite").getAnimations().forEach(a => a.finish()); $("#actor").style.visibility = ""; $("#actor").innerHTML = actor(cur); perform($("#actor"), cur);
});
/* Touch the logo on the stage and the ripple goes out again. */
$("#led").addEventListener("click", () => calm || ripple($("#actor"), 0, .62));

/* ---------- dress the page ---------- */
const ALT = {poster:n => `Three posters with ${n} logo and pattern on a wall`, tote:n => `Two canvas bags, one with ${n} logo and one with its pattern`, flag:n => `White flag with ${n} logo flying on a pole`, id:n => `Delegate ID card and lanyard with ${n} logo and pattern`, pin:n => `Enamel lapel pin of ${n} logo on suit cloth`, tee:n => `Navy shirt with ${n} logo on the chest`, award:n => `Glass award with ${n} logo`};
function photos(){
  const k = cur, g = $("#gal"); g.classList.add("swap");
  $$("[data-r]").forEach(i => { i.src = `img/${i.dataset.r}-${k}.webp`; i.alt = ALT[i.dataset.r](B[k].name); });
  Promise.allSettled($$("[data-r]").filter(i => i.getBoundingClientRect().top < innerHeight * 2).map(i => i.decode())).then(() => k === cur && g.classList.remove("swap"));
}
const CH = () => B[cur].chapters || [];
let tour = 0;
function own(i){ $("#lit").innerHTML = litOne(cur, i); $("#whose").value = CH()[i]; }
function light(id, quiet){
  clearInterval(tour); $("#who").hidden = id !== "you";
  if (id === "you"){   /* the light visits every chapter once, then rests on yours */
    $$("#els button").forEach(b => b.setAttribute("aria-pressed", b.dataset.e === id));
    if (!$("#whose").options.length) CH().forEach(c => $("#whose").add(new Option(c, c)));
    const home = Math.max(0, CH().indexOf(id_("my").value)); if (calm) return own(home);
    let n = 0; own(0); tour = setInterval(() => { n++; if (n < CH().length) own(n); else { clearInterval(tour); own(home); } }, 230); return;
  }
  $("#lit").innerHTML = lit(cur, id); $$("#els button").forEach(b => b.setAttribute("aria-pressed", b.dataset.e === id));
  if (calm || quiet) return;
  if (id === "ripple") $$("#lit .r").forEach(r => r.animate([{opacity:0},{opacity:1}], {duration:420, delay:+r.style.getPropertyValue("--i") * 55, fill:"backwards"}));
  else $("#lit svg").animate([{opacity:.35},{opacity:1}], {duration:260, easing:"ease-out"});
}
const id_ = s => document.getElementById(s);
$("#lit").addEventListener("click", e => { const p = e.target.closest("[data-i]"); if (p){ clearInterval(tour); own(+p.dataset.i); setMy(CH()[+p.dataset.i]); } });
$("#whose").addEventListener("change", e => { clearInterval(tour); own(CH().indexOf(e.target.value)); setMy(e.target.value); });
$("#els").addEventListener("click", e => { const b = e.target.closest("button"); b && light(b.dataset.e); });
/* The Fifteen shows the voter's own chapter lit on the ballot. */
function yours(){ const c = id_("chapter").value, own = cur === "fifteen" && c.startsWith("JCI "); $("#yours").innerHTML = own ? pic(cur, `chapters/${c.replace(/ /g, "-")}-colour`) : pic(cur, "main-colour"); }
async function dress(k, first){
  cur = k; const m = B[k]; document.body.dataset.k = k;
  $$("[data-t]").forEach(e => { e.textContent = m[e.dataset.t] ?? ""; });
  $$("[data-f]").forEach(i => { i.src = `b/${k}/${i.dataset.f}.svg`; });
  $("#els").innerHTML = m.e.map(([id, h, t], i) => `<button type="button" data-e="${id}" aria-pressed="${!i}"><b>${h}</b><span>${t}</span></button>`).join(""); light(m.e[0][0], true);
  yours(); setMy(); $("#build").hidden = k !== "fifteen"; $("#dl").href = `b/${k}/${m.zip}`;
  $$("#cmp button").forEach(b => b.setAttribute("aria-current", b.dataset.k === k));
  const r = $(`#tiles input[value="${m.n}"]`); r.checked = true;
  stage(first); photos();
  const t = await pattern(k); if (k === cur){ $("#pattern").innerHTML = t; $("#pattern").dataset.k = k; }
  history.replaceState(null, "", k === KEYS[0] && first ? location.pathname + location.hash : `?logo=${m.n}${location.hash}`);
}
$("#tiles").innerHTML = KEYS.map(k => `<label class="tile"><input type="radio" name="choice" value="${B[k].n}" data-k="${k}">${pic(k)}<span>${B[k].name}</span></label>`).join("");
$("#tiles").addEventListener("change", e => dress(e.target.dataset.k));
const cmp = $("#cmp"); cmp.innerHTML = KEYS.map(k => `<button type="button" data-k="${k}"><span class="m"></span>${B[k].name}</button>`).join("");
function test(t){
  cmp.dataset.test = t;
  $$("#cmp button").forEach(b => { const k = b.dataset.k, s = pic(k, {navy:"symbol-dark", mono:"symbol-navy", tiny:"symbol-small"}[t]); b.firstChild.innerHTML = t === "tiny" ? s + s + s : s; });
  $$(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.test === t));
}
$$(".seg button").forEach(b => b.addEventListener("click", () => test(b.dataset.test))); test("colour");
cmp.addEventListener("click", e => { const b = e.target.closest("button"); if (b){ dress(b.dataset.k); scrollTo({top:0, behavior: calm ? "auto" : "smooth"}); } });
$$(".cols button").forEach(b => b.addEventListener("click", async () => { const s = b.lastElementChild; try { await navigator.clipboard.writeText(b.dataset.hex); s.textContent = "Copied"; } catch(e){ s.textContent = "Copy failed"; } setTimeout(() => s.textContent = b.dataset.hex, 1300); }));
new IntersectionObserver(es => es.forEach(e => $("#pattern").classList.toggle("live", e.isIntersecting)), {threshold:.12}).observe($("#pattern"));

/* ---------- vote ---------- */
const id = s => document.getElementById(s), chapter = id("chapter"), other = id("chapterOther"), box = id("otherBox");
const showOther = () => { box.hidden = chapter.value !== "__other"; other.required = !box.hidden; };
chapter.addEventListener("change", showOther);
try { const s = JSON.parse(localStorage.getItem("cvv") || "{}"); ["name","position","code"].forEach(k => s[k] && (id(k).value = s[k])); if (s.chapter){ if ([...chapter.options].some(o => o.value === s.chapter)) chapter.value = s.chapter; else { chapter.value = "__other"; other.value = s.chapter; } showOther(); } } catch(e){}
const say = (t, bad) => { const m = id("msg"); m.textContent = t; m.className = bad ? "bad" : ""; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function rpc(fn, body){
  const r = await fetch(API + fn, {method:"POST", headers:{apikey:KEY, "Content-Type":"application/json"}, body:JSON.stringify(body)}), t = await r.text();
  if (!r.ok){ let m = t; try { m = JSON.parse(t).message || t; } catch(e){} throw new Error(m); } return JSON.parse(t);
}
const plain = e => /wrong code/.test(e.message) ? "That access code is not right. Please check it with the region." : /closed/.test(e.message) ? "Voting is closed." : /fetch|network|load failed/i.test(e.message) ? "No connection. Your vote was not sent. Please try again." : "Your vote was not sent. Please try again.";
function results(d){
  const n = d.total || 0, ch = d.choices || {}, top = Math.max(0, ...Object.values(ch).map(Number)), R = id("results"); R.hidden = false;
  id("total").textContent = n === 1 ? "1 vote so far" : `${n} votes so far`;
  id("bars").innerHTML = [...KEYS.map(k => [bal(k), B[k].name]), ...Object.entries(GONE).filter(([c]) => ch[c])].map(([c, name]) => { const v = +(ch[c] || 0); return `<div${v && v === top ? ' class="top"' : ""}><b>${name}</b><i style="--p:${top ? v / top : 0}">${v}</i></div>`; }).join("");
  const nm = Object.fromEntries([...Object.entries(GONE), ...KEYS.map(k => [bal(k), B[k].name])]), cs = d.comments || [];
  id("comments").innerHTML = cs.length ? cs.map(c => `<div class="c"><b>${esc(c.name)}</b> <span>${esc(c.chapter)}${c.position ? ", " + esc(c.position) : ""}. Voted for ${esc(nm[c.choice] || "")}.</span><p>${esc(c.comment)}</p></div>`).join("") : "<p>No suggestions yet.</p>";
  R.scrollIntoView({behavior: calm ? "auto" : "smooth"}); R.focus({preventScroll:true});
}
/* An error shows only after the person has left a field or pressed Submit, and clears as soon as it is right. */
/* Starters: put the first words in the box and leave the cursor after them. */
$$(".starts button").forEach(b => b.addEventListener("click", () => {
  const t = id("comment"), v = t.value.trimEnd(), n = (v ? v + "\n" : "") + b.dataset.s;
  if (n.length <= 2000) t.value = n;
  t.focus(); t.setSelectionRange(t.value.length, t.value.length);
}));
const need = ["name","chapter","code"].map(id);
const mark = f => { const ok = f.validity.valid && f.value.trim() !== "", hint = f.id === "code" ? "h-code" : ""; f.toggleAttribute("aria-invalid", !ok); if (!ok) f.setAttribute("aria-invalid", "true"); const d = [hint, ok ? "" : "e-" + f.id].filter(Boolean).join(" "); d ? f.setAttribute("aria-describedby", d) : f.removeAttribute("aria-describedby"); return ok; };
need.forEach(f => { f.addEventListener("change", () => mark(f)); f.addEventListener("input", () => f.hasAttribute("aria-invalid") && mark(f)); });
id("form").addEventListener("submit", async e => {
  e.preventDefault(); const bad = need.filter(f => !mark(f))[0] || (other.required && !other.value.trim() ? other : null);
  if (bad){ bad.focus(); return say("Please fill in the marked fields.", true); }
  const m = B[cur], ch = chapter.value === "__other" ? other.value.trim() : chapter.value, b = id("submit"); b.disabled = true; b.textContent = "Sending"; say("");
  try {
    const d = await rpc("cvv_cast", {p_code:id("code").value, p_name:id("name").value, p_chapter:ch, p_position:id("position").value, p_choice:bal(cur), p_word:m.WORD, p_comment:id("comment").value});
    localStorage.setItem("cvv", JSON.stringify({name:id("name").value, chapter:ch, position:id("position").value, code:id("code").value}));
    say(`Thank you. Your vote for ${m.name} is in.`); results(d);
  } catch(err){ say(plain(err), true); } finally { b.disabled = false; b.textContent = "Submit my vote"; }
});
id("peek").addEventListener("click", async () => {
  if (!id("code").value.trim()){ id("code").focus(); return say("Enter the access code to see the results.", true); }
  try { results(await rpc("cvv_results", {p_code:id("code").value})); say(""); } catch(err){ say(plain(err).replace("Your vote was not sent.", "The results did not load."), true); }
});
/* a version for every chapter */
const my = id("my"); [...chapter.options].filter(o => o.value.startsWith("JCI ")).forEach(o => my.add(new Option(o.text, o.text)));
function setMy(v = my.value){ if (!v) return; my.value = v; const i = id("myLogo"); i.src = `b/${cur}/chapters/${v.replace(/ /g, "-")}-colour.svg`; i.alt = `${B[cur].name} with the name ${v}`; }
my.addEventListener("change", () => { setMy(my.value); if (!chapter.value){ chapter.value = my.value; showOther(); } yours(); });
chapter.addEventListener("change", () => { if (chapter.value.startsWith("JCI ")) setMy(chapter.value); yours(); });
setMy(chapter.value.startsWith("JCI ") ? chapter.value : "JCI Cebu");
const want = new URLSearchParams(location.search).get("logo");
dress(KEYS[+want - 1] || KEYS[0], true);
