/* 7vuit7 · carta: idioma, al·lèrgens, capítol actiu i fitxa de cada plat */
{
  const MENU = window.MENU || [], AL = window.ALLERGENS || {}, VID = window.VIDEOS || {}, CR = window.CartaRender;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const main = $("#main"), ROOT = main.dataset.root || "../../";
  const pageLang = document.documentElement.lang === "es" ? "es" : "ca";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("787c:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("787c:" + k, JSON.stringify(v)); } catch (e) {} }
  };
  let lang = store.get("clang", null) || pageLang;
  if (lang !== "en" && lang !== pageLang) lang = pageLang; // la pàgina en castellà sempre arrenca en castellà
  let avoid = new Set(store.get("avoid", []));
  const U = {
    ca: { contains: "Conté", product: "Producte", allergens: "Al·lèrgens", orient: "orientatius", ask: "Consulta-ho a l'equip", withIt: "Hi recomanem", sides: "Acompanyament", pairing: "Per acompanyar", wines: "Vins dolços", sample: "Vídeo d'exemple" },
    es: { contains: "Contiene", product: "Producto", allergens: "Alérgenos", orient: "orientativos", ask: "Consúltalo al equipo", withIt: "Le recomendamos", sides: "Guarnición", pairing: "Para acompañar", wines: "Vinos dulces", sample: "Vídeo de ejemplo" },
    en: { contains: "Contains", product: "Produce", allergens: "Allergens", orient: "for guidance", ask: "Please ask our team", withIt: "We suggest", sides: "Side", pairing: "To pair", wines: "Dessert wines", sample: "Sample video" }
  };
  const u = k => U[lang][k];
  const L = o => (o && (o[lang] != null ? o[lang] : o.ca)) || "";
  const esc = CR.esc;
  const money = n => n.toLocaleString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const DISH = [];
  MENU.forEach(c => c.dishes.forEach(d => { d.cat = c; if (!d.media && VID[d.id]) d.media = { type: "youtube", id: [].concat(VID[d.id])[0], sample: true }; DISH.push(d); }));
  const byId = Object.fromEntries(DISH.map(d => [d.id, d]));

  function draw() {
    $("#carta").innerHTML = CR.render(MENU, AL, lang, { root: ROOT, avoid: [...avoid] });
    $(".cnav-in").innerHTML = CR.nav(MENU, lang);
    $$("[data-clang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.clang === lang));
    $("#alList").innerHTML = Object.keys(AL).map(k => `<button type="button" data-al="${k}" aria-pressed="${avoid.has(k)}">${esc(L(AL[k]))}</button>`).join("");
    $("#allergDot").hidden = !avoid.size;
    spy();
  }

  /* capítol actiu a la barra */
  let io;
  function spy() {
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.dataset.ch;
      $$(".cnav a").forEach(a => a.classList.toggle("on", a.dataset.nav === id));
      const on = $(`.cnav a[data-nav="${id}"]`);
      if (on) { const p = on.parentElement; p.scrollTo({ left: on.offsetLeft - p.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" }); }
    }), { rootMargin: "-40% 0px -55% 0px" });
    $$(".ch").forEach(s => io.observe(s));
  }

  /* capes */
  let lastFocus = null;
  const open = el => { lastFocus = document.activeElement; el.hidden = false; document.body.classList.add("lock"); requestAnimationFrame(() => el.classList.add("on")); const f = $(".x", el); f && f.focus({ preventScroll: true }); };
  const close = el => { el.classList.remove("on"); document.body.classList.remove("lock"); setTimeout(() => { el.hidden = true; }, 350); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };

  /* fitxa */
  const dt = $("#dish");
  let cur = null, playT;
  function media(d) {
    const m = $("#dtMedia"); m.innerHTML = ""; clearTimeout(playT);
    if (!d.media) return;
    if (d.media.type === "image") { m.innerHTML = `<img src="${esc(d.media.src)}" alt="">`; return; }
    if (d.media.type === "video") { const v = document.createElement("video"); Object.assign(v, { src: d.media.src, muted: true, loop: true, playsInline: true, autoplay: true }); m.appendChild(v); return; }
    playT = setTimeout(() => {
      const f = document.createElement("iframe"), id = d.media.id;
      f.allow = "autoplay; encrypted-media"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0`;
      f.addEventListener("load", () => setTimeout(() => f.classList.add("on"), 700));
      m.appendChild(f);
      if (d.media.sample) m.insertAdjacentHTML("beforeend", `<span class="dt-tag">${esc(u("sample"))}</span>`);
    }, 250);
  }
  function fill(d, withMedia) {
    cur = d; const c = d.cat, sig = (d.tags || []).includes("signature");
    $("#dtCh").textContent = L(c.name);
    $("#dtName").innerHTML = esc(L(d.name)) + (sig ? CR.FLAME : "");
    $("#dtDesc").textContent = L(d.desc); $("#dtDesc").hidden = !L(d.desc);
    const sub = d.unit ? "/ " + (L(d.unit) || "") : d.perPerson ? CR.S[lang].perPerson : "";
    $("#dtPrice").innerHTML = `${money(d.price)}${sub ? `<small>${esc(sub)}</small>` : ""}`;
    const rows = [];
    if (d.origin) rows.push([u("product"), esc(d.origin)]);
    rows.push([u("allergens"), d.allergens && d.allergens.length ? d.allergens.map(a => esc(L(AL[a]))).join(", ") + ` <span style="color:var(--mute)">(${esc(u("orient"))})</span>` : esc(u("ask"))]);
    if (d.sides && c.note) rows.push([u("sides"), esc(L(c.note).replace(/^[^:]+:\s*/, ""))]);
    (d.pair || []).forEach(pid => { const p = byId[pid]; if (p) rows.push([u("withIt"), `${esc(L(p.name))} · ${money(p.price)}`]); });
    if (d.pairGroup) { const g = MENU.find(x => x.id === d.pairGroup); if (g) rows.push([u("wines"), g.dishes.map(w => `${esc(L(w.name))} · ${money(w.price)}`).join("<br>")]); }
    else if (c.pairing) rows.push([u("pairing"), esc(L(c.pairing))]);
    $("#dtDl").innerHTML = rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join("");
    const l = c.dishes, i = l.indexOf(d);
    $("#dtPos").textContent = `${i + 1} / ${l.length}`;
    $("#dtPrev").disabled = i === 0; $("#dtNext").disabled = i === l.length - 1;
    if (withMedia) media(d);
  }
  function openDish(d, push) {
    fill(d, true);
    if (dt.hidden) open(dt);
    dt.scrollTop = 0;
    const h = "#" + d.id;
    if (push) history.pushState({ dish: d.id }, "", h); else history.replaceState({ dish: d.id }, "", h);
  }
  function closeDish(fromPop) {
    if (dt.hidden) return;
    clearTimeout(playT); $("#dtMedia").innerHTML = "";
    const row = cur && $(`.it[data-id="${cur.id}"] button`); cur = null;
    close(dt); row && row.focus({ preventScroll: true });
    if (!fromPop && history.state && history.state.dish) history.back();
  }
  const step = k => { if (!cur) return; const l = cur.cat.dishes, n = l[l.indexOf(cur) + k]; if (n) openDish(n, false); };

  document.addEventListener("click", e => {
    const it = e.target.closest(".it button"); if (it) { openDish(byId[it.parentElement.dataset.id], true); return; }
    const cl = e.target.closest("[data-clang]"); if (cl) { lang = cl.dataset.clang; store.set("clang", lang); draw(); return; }
    const al = e.target.closest("[data-al]");
    if (al) { const k = al.dataset.al; avoid.has(k) ? avoid.delete(k) : avoid.add(k); store.set("avoid", [...avoid]); draw(); return; }
    const x = e.target.closest("[data-close]");
    if (x) { if (x.closest("#dish")) closeDish(); else close($("#allerg")); }
  });
  $("#openAllerg").addEventListener("click", () => open($("#allerg")));
  $("#alClear").addEventListener("click", () => { avoid.clear(); store.set("avoid", []); draw(); });
  $("#dtPrev").addEventListener("click", () => step(-1));
  $("#dtNext").addEventListener("click", () => step(1));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { if (!dt.hidden) closeDish(); else if (!$("#allerg").hidden) close($("#allerg")); }
    if (!dt.hidden && (e.key === "ArrowRight" || e.key === "ArrowLeft")) step(e.key === "ArrowRight" ? 1 : -1);
  });
  let sx = 0, sy = 0;
  dt.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dt.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); }, { passive: true });
  addEventListener("popstate", () => { const id = location.hash.slice(1); if (byId[id]) openDish(byId[id], false); else closeDish(true); });

  if (lang !== pageLang || avoid.size) draw(); else { $$("[data-clang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.clang === lang)); $("#alList").innerHTML = Object.keys(AL).map(k => `<button type="button" data-al="${k}" aria-pressed="false">${esc(L(AL[k]))}</button>`).join(""); spy(); }
  const start = location.hash.slice(1);
  if (byId[start]) { history.replaceState(null, "", location.pathname + location.search); openDish(byId[start], true); }
}
