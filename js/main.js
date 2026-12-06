/* ==========================================================================
   Portfolio behaviour. Plain JS, no dependencies.
   Recommendation and contact settings live in js/projects.js.
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const R = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (n, c = "i sm") => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const raf = fn => { let t = 0; return (...a) => { if (t) return; t = requestAnimationFrame(() => { t = 0; fn(...a); }); }; };

  /* ---------- derived facts ---------- */
  const now = new Date();
  const months = (now.getFullYear() - FACTS.careerStart[0]) * 12 + now.getMonth() + 1 - FACTS.careerStart[1];
  const yrs = Math.max(1, Math.floor(months / 12));
  const count = k => k === "all" ? P.length : P.filter(p => p.c.includes(k)).length;
  const onStores = P.filter(p => p.plat === "android" || p.plat === "ios" || p.plat === "both").length;
  const awards = 2; // Honors & awards (2) on LinkedIn
  $("#yr").textContent = now.getFullYear();
  $("#expsub").textContent = `${yrs}+ year${yrs > 1 ? "s" : ""} at VirtueNetz since April 2025, plus a BS in Computer Science from KFUEIT.`;

  /* Technology tiles use the theme for fallback initials and keep the original logos. */
  const DV = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/";
  const TECH = {
    Flutter: "flutter/flutter-original", Dart: "dart/dart-original", Firebase: "firebase/firebase-plain",
    Unity: "unity/unity-original", "C#": "csharp/csharp-original", Java: "java/java-original",
    "C++": "cplusplus/cplusplus-original", MySQL: "mysql/mysql-original", Git: "git/git-original",
    GitHub: "github/github-original", "Android development": "android/android-original"
  };
  const PALETTE = ["var(--p)", "var(--c)", "var(--k)", "var(--g)", "var(--a)"];
  function tech(name, size = 22, idx = 0) {
    const path = TECH[name], col = PALETTE[idx % PALETTE.length];
    const ch = esc(name.replace(/[^A-Za-z0-9#+]/g, "").slice(0, 2));
    const img = path ? `<img src="${DV + path}.svg" alt="" aria-hidden="true" loading="lazy" decoding="async" ${name === "Unity" || name === "GitHub" ? 'class="mono-logo"' : ""} onload="this.classList.add('ok');this.parentNode.classList.add('ok')" onerror="this.remove()">` : "";
    return `<span class="ti" style="--sz:${size}px;--tc:${col}" aria-hidden="true">${ch}${img}</span>`;
  }

  // stats in hero (derived)
  $("#hstats").innerHTML = [[P.length, "Projects"], [onStores, "On app stores"], [awards, "Awards in 2026"]].map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("");

  // orbiting tech (decorative)
  $("#orbit").innerHTML = ["Flutter", "Unity", "Firebase", "Dart"].map(n => `<div class="orb"><span>${tech(n, 22)}</span></div>`).join("");

  // Keep the name and role readable immediately. Only animate the decorative role line.
  function typeRoles() {
    const role = $("#hero-role");
    const phrases = [role.textContent, "Unity Game Developer", "Mobile App Developer"];
    let index = 0, length = phrases[0].length, deleting = true;

    function step() {
      const phrase = phrases[index];
      length += deleting ? -1 : 1;
      role.textContent = phrase.slice(0, length);
      let delay = deleting ? 65 : 100;
      if (length === 0) {
        index = (index + 1) % phrases.length;
        deleting = false;
        delay = 450;
      } else if (length === phrase.length) {
        deleting = true;
        delay = 1900;
      }
      setTimeout(step, delay);
    }

    role.classList.add("is-typing");
    setTimeout(step, 1900);
  }
  if (!RM) typeRoles();

  // pointer lighting in hero (desktop only)
  if (FINE && !RM) {
    const hs = $("#home"), hl = $("#hlight");
    const mv = raf(e => {
      if (e.pointerType === "touch" || !hs.matches(":hover")) return;
      const r = hs.getBoundingClientRect();
      hl.style.setProperty("--hx", (e.clientX - r.left) + "px");
      hl.style.setProperty("--hy", (e.clientY - r.top) + "px");
      hl.classList.add("is-tracking");
    });
    hs.addEventListener("pointermove", mv, { passive: true });
    hs.addEventListener("pointerleave", () => hl.classList.remove("is-tracking"));
  }

  /* ---------- stats (count up once) ---------- */
  (function () {
    const S = [
      [P.length, "", "Projects in this portfolio", "var(--p)"],
      [count("mobile"), "", "Mobile apps", "var(--c)"],
      [count("games"), "", "Games", "var(--a)"],
      [yrs, "+", "Years at VirtueNetz", "var(--g)"],
      [awards, "", "Awards in 2026", "var(--k)"]
    ].filter(s => s[0] > 0); // a zero tile (e.g. Games while those projects are hidden) is skipped
    $("#stats").style.setProperty("--n", S.length);
    $("#stats").innerHTML = S.map(s => `<div class="stat" style="--ac:${s[3]}"><div class="num" data-to="${s[0]}" data-suf="${s[1]}">${RM ? s[0] + s[1] : 0}</div><div class="lb">${s[2]}</div></div>`).join("");
    if (RM) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, to = +el.dataset.to, t0 = performance.now();
      (function tick(t) { const p = Math.min((t - t0) / 1000, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + el.dataset.suf; if (p < 1) requestAnimationFrame(tick); })(t0);
    }), { threshold: .6 });
    $$(".num").forEach(n => io.observe(n));
  })();

  /* ---------- skills ---------- */
  (function () {
    const used = n => P.filter(p => p.t.some(t => t.toLowerCase() === n.toLowerCase())).map(p => p.n);
    let idx = 0;
    $("#sk").innerHTML = SK.map((s, i) => {
      const accent = PALETTE[i % PALETTE.length];
      return `<article class="card skc spot rv" style="--ac:${accent};--i:${i % 3}">
        <h3><span class="ico">${icon(s[3], "i sm")}</span>${esc(s[0])}</h3><p class="note">${esc(s[2])}</p>
        <div class="tiles">${s[1].map(n => {
        const u = used(n); const tip = u.length ? "Used in " + u.join(", ") : "Listed on my LinkedIn profile"; idx++;
        return `<span class="tile" tabindex="0" style="--tc:${accent}" aria-label="${esc(n)}. ${esc(tip)}">${tech(n, 22, idx)}${esc(n)}<span class="tip" role="tooltip" aria-hidden="true">${esc(tip)}</span></span>`;
      }).join("")}</div>
      </article>`;
    }).join("");
  })();

  /* ---------- recommendations carousel (no autoplay, swipe, keys) ---------- */
  (function () {
    const track = $("#rtrack"), view = $("#rview"), dots = $("#rdots"); let i = 0;
    const ini = n => n.split(" ").map(w => w[0]).slice(0, 2).join("");
    const avatar = ({ n, avatar: photo }) => {
      const image = photo ? `<img src="assets/recommendations/${esc(photo.file)}" alt="" aria-hidden="true" width="40" height="40" loading="lazy" decoding="async" style="--avatar-zoom:${photo.zoom};--avatar-origin:${photo.origin}" onerror="this.remove()">` : "";
      return `<span class="av" aria-hidden="true">${esc(ini(n))}${image}</span>`;
    };
    track.innerHTML = Q.map((q, k) => `<div class="rslide" role="group" aria-roledescription="slide" aria-label="${k + 1} of ${Q.length}" ${k ? 'aria-hidden="true"' : ""}>
      <figure class="card rcard spot" style="margin:0;--ac:var(--p)">${icon("quote", "i qm")}
        <blockquote>${q.t.map(t => `<p>${esc(t)}</p>`).join("")}</blockquote>
        <figcaption class="rwho">${avatar(q)}<span><b>${esc(q.n)}</b><span>${esc(q.r)}</span><span>${esc(q.rel)}</span></span></figcaption>
      </figure></div>`).join("");
    dots.innerHTML = Q.map((q, k) => `<button type="button" aria-label="Show recommendation ${k + 1} from ${esc(q.n)}" ${k === 0 ? 'aria-current="true"' : ""}></button>`).join("");
    function go(n) {
      i = (n + Q.length) % Q.length; track.style.transform = `translateX(${-i * 100}%)`;
      $$(".rslide", track).forEach((s, k) => { k === i ? s.removeAttribute("aria-hidden") : s.setAttribute("aria-hidden", "true"); });
      $$("button", dots).forEach((b, k) => k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    }
    $("#qn").onclick = () => go(i + 1); $("#qp").onclick = () => go(i - 1);
    dots.addEventListener("click", e => { const b = e.target.closest("button"); if (b) go($$("button", dots).indexOf(b)); });
    $("#rec").addEventListener("keydown", e => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); });
    let sx = null, sy = 0;
    view.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    view.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); sx = null; }, { passive: true });
  })();

  /* ---------- local time (Pakistan) ---------- */
  (function () {
    const els = [$("#localtime"), $("#ftime")].filter(Boolean);
    const f = new Intl.DateTimeFormat([], { hour: "2-digit", minute: "2-digit", timeZone: FACTS.timeZone, timeZoneName: "short" });
    const upd = () => els.forEach(e => e.textContent = f.format(new Date()));
    upd(); setInterval(upd, 30000);
  })();

  /* ---------- contact form ---------- */
  (function () {
    if (!window.FORM_ENDPOINT) return;
    const template = $("#contact-form");
    template.replaceWith(template.content);
    const f = $("#cf"), fs = $("#fs"), sb = $("#sb"), sbt = $("#sbt");
    const show = (type, msg, ic) => { fs.hidden = false; fs.className = "fstatus " + type; fs.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`; };
    const setErr = (id, msg) => { $("#e-" + id).textContent = msg; const inp = $("#f-" + id); inp.setAttribute("aria-invalid", msg ? "true" : "false"); };
    function validate() {
      let ok = true;
      const n = f.name.value.trim(), m = f.email.value.trim(), g = f.message.value.trim();
      setErr("name", n.length < 2 ? (ok = false, "Please enter your name.") : "");
      setErr("email", !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m) ? (ok = false, "Please enter a valid email address.") : "");
      setErr("msg", g.length < 10 ? (ok = false, "Please write at least 10 characters.") : "");
      if (!ok) { const first = $('[aria-invalid="true"]', f); first && first.focus(); }
      return ok;
    }
    ["name", "email", "msg"].forEach(k => $("#f-" + k).addEventListener("input", () => { if ($("#f-" + k).getAttribute("aria-invalid") === "true") validate(); }));
    f.addEventListener("submit", async e => {
      e.preventDefault(); if (f.website.value) return; fs.hidden = true;
      if (!validate()) return;
      sb.disabled = true; sbt.textContent = "Sending…"; show("ok", "Sending your message…", "clock");
      try {
        const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(f) });
        if (!r.ok) throw new Error(r.status);
        f.reset(); show("ok", "Thanks, your message is on its way. I’ll reply as soon as I can.", "check");
      } catch (err) { show("bad", "Couldn’t send your message. Please try again, email me, or use LinkedIn.", "alert"); }
      sb.disabled = false; sbt.textContent = "Send message";
    });
  })();

  /* ---------- mobile menu ---------- */
  const menu = $("#menu"), nl = $("#nlinks");
  function setMenu(open) { nl.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
  menu.addEventListener("click", () => { const o = !nl.classList.contains("open"); setMenu(o); if (o) { const a = $("a", nl); a && a.focus(); } });
  nl.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nl.classList.contains("open")) { setMenu(false); menu.focus(); }
    if (e.key === "Tab" && nl.classList.contains("open") && matchMedia("(max-width:859px)").matches) {
      const f = [menu, ...$$("a", nl)], a = document.activeElement, i = f.indexOf(a);
      if (e.shiftKey && a === f[0]) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && a === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
    }
  });
  document.addEventListener("click", e => { if (nl.classList.contains("open") && !e.target.closest(".nav")) setMenu(false); });

  /* ---------- active section + sliding indicator ---------- */
  const links = $$("a", nl), ind = $("#nind");
  function moveInd(a) {
    if (!a || matchMedia("(max-width:859px)").matches) return;
    ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`; ind.style.opacity = 1;
  }
  let activeId = "";
  function setActive(id) {
    if (id === activeId) return; activeId = id;
    links.forEach(a => { const on = a.getAttribute("href") === "#" + id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); if (on) moveInd(a); });
    if (!id) ind.style.opacity = 0;
  }
  const secs = $$("main section[id]");
  const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: "-40% 0px -55% 0px" });
  secs.forEach(s => so.observe(s));
  addEventListener("resize", raf(() => moveInd($("a.on", nl))), { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveInd($("a.on", nl)));

  /* ---------- scroll: progress, navbar state and back-to-top ---------- */
  const prog = $("#prog"), navw = $("#navw"), tl = $("#tl"), totop = $("#totop");
  const onScroll = raf(() => {
    const h = R.scrollHeight - innerHeight, y = scrollY;
    const r = tl.getBoundingClientRect();
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    navw.classList.toggle("scrolled", y > 24);
    totop.classList.toggle("show", y > innerHeight * .9 && y < h - 360);
    tl.style.setProperty("--pr", Math.max(0, Math.min(r.height - 16, innerHeight * .6 - r.top)) + "px");
  });
  addEventListener("scroll", onScroll, { passive: true });
  if (scrollY) onScroll();

  /* ---------- reveal on scroll (once) with stagger ---------- */
  const rvs = $$(".rv");
  if (RM || !("IntersectionObserver" in window)) rvs.forEach(el => el.classList.add("in"));
  else {
    const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    rvs.forEach(el => ro.observe(el));
  }

  /* ---------- pause decorative loops off-screen ---------- */
  (function () {
    const live = $$("[data-live]"); if (!("IntersectionObserver" in window)) return;
    const po = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("off", !e.isIntersecting)), { rootMargin: "80px" });
    live.forEach(s => po.observe(s));
    // travelling borders sit on cards across the page — pause each when out of view
    $$(".travel").forEach(t => po.observe(t));
  })();

  /* ---------- pointer effects: spotlight, tilt, magnetic (fine pointers only) ---------- */
  if (FINE && !RM) {
    const move = raf(e => {
      const t = e.target.closest && e.target.closest(".spot,.mag");
      if (!t) return;
      const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (t.classList.contains("spot")) { t.style.setProperty("--mx", x + "px"); t.style.setProperty("--my", y + "px"); }
      if (t.classList.contains("tilt")) { t.style.setProperty("--ry", ((x / r.width - .5) * 6).toFixed(2) + "deg"); t.style.setProperty("--rx", ((.5 - y / r.height) * 6).toFixed(2) + "deg"); }
      if (t.classList.contains("mag")) { t.style.transform = `translate(${((x / r.width - .5) * 8).toFixed(1)}px,${((y / r.height - .5) * 6).toFixed(1)}px)`; }
    });
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", e => {
      const t = e.target.closest && e.target.closest(".tilt,.mag"); if (!t || t.contains(e.relatedTarget)) return;
      t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); if (t.classList.contains("mag")) t.style.transform = "";
    }, { passive: true });
  }

  function followProjectFragment() {
    const card = document.getElementById(location.hash.slice(1));
    const link = card?.matches(".fcard") && $("a.cta", card);
    if (link) location.replace(link.href);
  }
  addEventListener("hashchange", followProjectFragment);
  followProjectFragment();
})();
