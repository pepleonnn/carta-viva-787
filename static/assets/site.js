/* 7vuit7 · comportament comú: capçalera, menú, horari en directe, galeries i formularis */
{
  const lang = document.documentElement.lang === "es" ? "es" : "ca";
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* capçalera: transparent sobre la foto, blanca en fer scroll */
  const hd = $("#hd"), body = document.body;
  if (hd && body.classList.contains("over")) {
    const hero = $(".hero, .nh");
    const set = () => hd.classList.toggle("sol", !hero || hero.getBoundingClientRect().bottom < 80);
    set(); addEventListener("scroll", set, { passive: true });
  }

  /* menú */
  const mb = $("#mb"), mn = $("#mn");
  let last;
  function openMenu() {
    last = document.activeElement;
    mn.hidden = false; body.classList.add("menu-on", "lock"); mb.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => mn.classList.add("on"));
    const f = $("a", mn); f && f.focus({ preventScroll: true });
  }
  function closeMenu() {
    mn.classList.remove("on"); body.classList.remove("menu-on", "lock"); mb.setAttribute("aria-expanded", "false");
    setTimeout(() => { if (!mn.classList.contains("on")) mn.hidden = true; }, 400);
    last && last.focus && last.focus({ preventScroll: true });
  }
  if (mb && mn) {
    mb.addEventListener("click", () => (mn.hidden ? openMenu() : closeMenu()));
    mn.addEventListener("click", e => { const a = e.target.closest("a"); if (a) { body.classList.remove("menu-on", "lock"); mn.classList.remove("on"); mn.hidden = true; mb.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", e => {
      if (mn.hidden) return;
      if (e.key === "Escape") closeMenu();
      if (e.key === "Tab") { // focus dins el menú
        const f = [mb, ...$$("a", mn)], i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* horari en directe. Font: web 787matadepera.cat. 0 = diumenge; "25:00" = 01:00 de l'endemà */
  const HOURS = {
    matadepera: {
      std: { 0: [["12:00","17:00"]], 1: [], 2: [["19:00","24:00"]], 3: [["19:30","24:00"]], 4: [["19:00","24:00"]], 5: [["13:00","16:00"],["19:30","25:00"]], 6: [["12:00","17:00"],["19:30","25:00"]] },
      aug: { 0: [], 1: [["19:00","24:00"]], 2: [["19:00","24:00"]], 3: [["19:00","24:00"]], 4: [["19:00","24:00"]], 5: [["19:00","24:00"]], 6: [["19:00","24:00"]] }
    }
  };
  window.HOURS787 = HOURS;
  const T = {
    ca: { open: "Obert ara", closed: "Tancat", until: "fins a les", opens: "obre", today: "avui", tomorrow: "demà", at: "a les", none: "Tancat",
          days: ["Diumenge","Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte"] },
    es: { open: "Abierto ahora", closed: "Cerrado", until: "hasta las", opens: "abre", today: "hoy", tomorrow: "mañana", at: "a las", none: "Cerrado",
          days: ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] }
  }[lang];
  const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const fmt = s => { const [h, m] = s.split(":").map(Number); return `${String(h % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`; };
  const tbl = (L, d) => (d.getMonth() === 7 ? L.aug : L.std);
  function status(L, now = new Date()) {
    const t = tbl(L, now), day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    for (const [a, b] of t[day] || []) if (mins >= toMin(a) && mins < toMin(b)) return [true, `${T.open} · ${T.until} ${fmt(b)}`];
    for (const [, b] of t[(day + 6) % 7] || []) if (toMin(b) > 1440 && mins < toMin(b) - 1440) return [true, `${T.open} · ${T.until} ${fmt(b)}`];
    for (const [a] of t[day] || []) if (toMin(a) > mins) return [false, `${T.closed} · ${T.opens} ${T.today} ${T.at} ${fmt(a)}`];
    for (let k = 1; k < 8; k++) {
      const d = new Date(now); d.setDate(now.getDate() + k);
      const s = (tbl(L, d)[d.getDay()] || [])[0];
      if (s) return [false, `${T.closed} · ${T.opens} ${k === 1 ? T.tomorrow : T.days[d.getDay()].toLowerCase()} ${T.at} ${fmt(s[0])}`];
    }
    return [false, T.closed];
  }
  $$("[data-live]").forEach(el => {
    const L = HOURS[el.dataset.live]; if (!L) return;
    const [on, txt] = status(L);
    el.classList.toggle("on", on); el.innerHTML = "<i></i>"; el.append(txt);
  });
  $$("[data-hours]").forEach(el => {
    const L = HOURS[el.dataset.hours]; if (!L) return;
    const now = new Date(), t = tbl(L, now);
    el.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<div class="${d === now.getDay() ? "today" : ""}"><span>${T.days[d]}</span><span>${(t[d] || []).map(([a, b]) => `${fmt(a)} – ${fmt(b)}`).join(" · ") || T.none}</span></div>`).join("");
  });

  /* galeries: fletxes */
  $$("[data-gal]").forEach(w => {
    const g = $(".gal", w);
    $$("[data-dir]", w).forEach(b => b.addEventListener("click", () => {
      const it = g.firstElementChild; const step = it ? it.getBoundingClientRect().width + 14 : 300;
      g.scrollBy({ left: step * Number(b.dataset.dir), behavior: "smooth" });
    }));
  });

  /* mapa de Google: es carrega sol quan la secció s'acosta a la pantalla (no pesa a la càrrega inicial) */
  $$("[data-map]").forEach(m => {
    const load = () => {
      if ($("iframe", m)) return;
      const f = document.createElement("iframe");
      f.src = m.dataset.map; f.title = m.dataset.title || "Google Maps"; f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
      m.append(f);
    };
    if (!("IntersectionObserver" in window)) return load();
    const mo = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { load(); mo.disconnect(); } }, { rootMargin: "700px 0px" });
    mo.observe(m);
  });

  /* moviment: els blocs apareixen en fer scroll i la foto de portada s'obre fins a les vores */
  const rs = $$("main .eye, main .h2, main .lead, main .txt, main .pic, main .pend, main .chs, main .acts, main .loc-t, main .faq, main .hours, main .nap, main .news li, main form, main .g-list, main .mq, main .nd, main .np, main .hs, main .idx-l li, main .idx-p, main .prog-c, main .grp-t, main .grp>.pic, main .ann, main .ni-p, main .nc-l, main .nrow, main .npress li, main .ninfo a, main .nrows, main .nev-l, main .nfacts, main .ntog").filter(el => !el.closest(".hx, .map, .rv-ph, .sum, .nh, .nban, .nev-ph, .idx-p, .hs, .idx-l") || el.matches(".hs, .idx-l li, .idx-p") && !(el.matches(".pic") && el.closest(".nc")));
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }), { rootMargin: "0px 0px -7% 0px", threshold: .08 });
    rs.forEach(el => { el.classList.add("r"); ro.observe(el); });
  }
  /* un dia al 7vuit7: migdia o vespre */
  $$("[data-day]").forEach(w => {
    const show = k => {
      $$("[data-day-b]", w).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.dayB === k)));
      $$("[data-day-p]", w).forEach(p => { p.hidden = p.dataset.dayP !== k; if (!p.hidden) { p.classList.remove("in"); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add("in"))); } });
      $$("[data-day-t]", w).forEach(t => { t.hidden = t.dataset.dayT !== k; });
    };
    $$("[data-day-b]", w).forEach(b => b.addEventListener("click", () => show(b.dataset.dayB)));
    const tl = $$(".ntl", w);
    if ("IntersectionObserver" in window) { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { tl.forEach(t => t.classList.add("in")); o.disconnect(); } }), { threshold: .15 }); tl.forEach(t => o.observe(t)); o.observe(w); }
    else tl.forEach(t => t.classList.add("in"));
  });
  /* índex de la carta: la foto segueix el capítol */
  $$("[data-idx]").forEach(w => $$("[data-idx-b]", w).forEach(b => { const on = () => {
    $$("[data-idx-b]", w).forEach(x => x.classList.toggle("on", x === b));
    $$("[data-idx-i]", w).forEach(i => i.classList.toggle("on", i.dataset.idxI === b.dataset.idxB)); };
    b.addEventListener("mouseenter", on); b.addEventListener("focusin", on); }));
  /* grups: cada opció canvia la foto */
  $$("[data-ev]").forEach(w => $$("[data-ev-b]", w).forEach(b => b.addEventListener("click", () => {
    $$("[data-ev-b]", w).forEach(x => x.classList.toggle("on", x === b));
    $$("[data-ev-i]", w).forEach(i => i.classList.toggle("on", i.dataset.evI === b.dataset.evB));
  })));
  const grow = $("[data-grow]");
  if (grow) {
    const gp = () => { const r = grow.getBoundingClientRect(); grow.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .85))).toFixed(3)); };
    gp(); addEventListener("scroll", gp, { passive: true }); addEventListener("resize", gp);
  }

  /* barra d'accions al mòbil: apareix quan s'ha passat la foto principal */
  const mbar = $(".mbar");
  if (mbar) {
    body.classList.add("has-mbar");
    const tg = () => mbar.classList.toggle("on", scrollY > innerHeight * .6);
    tg(); addEventListener("scroll", tg, { passive: true });
  }

  /* formularis de sol·licitud (grups): preparen el missatge i l'envien per WhatsApp o email.
     Quan hi hagi un servei de formularis, posa'n l'URL a data-endpoint i s'enviarà directament. */
  $$("form[data-req]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const lines = [f.dataset.intro];
    $$("[name]", f).forEach(el => { if (el.type === "checkbox" || !el.value.trim()) return; lines.push(`${el.dataset.l || el.name}: ${el.value.trim()}`); });
    const txt = lines.join("\n"), sum = $(".sum", f);
    $("[data-wa]", sum).href = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(txt)}`;
    $("[data-mail]", sum).href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent(f.dataset.subject)}&body=${encodeURIComponent(txt)}`;
    sum.hidden = false; sum.focus();
  }));

  /* formulari d'avís (Terrassa). Per connectar-lo, posa l'URL del servei a data-endpoint */
  $$("form[data-optin]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const out = $(".out", f);
    if (!f.checkValidity()) { f.reportValidity(); return; }
    if (!f.dataset.endpoint) { out.textContent = f.dataset.demo; out.hidden = false; return; }
    fetch(f.dataset.endpoint, { method: "POST", body: new FormData(f) })
      .then(r => { out.textContent = r.ok ? f.dataset.ok : f.dataset.err; })
      .catch(() => { out.textContent = f.dataset.err; })
      .finally(() => { out.hidden = false; });
  }));
}
