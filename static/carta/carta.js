/* 7vuit7 · La carta */
{
  const MENU = window.MENU || [], AL = window.ALLERGENS || {}, R = window.RESTAURANT || {}, VID = window.VIDEOS || {};
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("787c:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("787c:" + k, JSON.stringify(v)); } catch (e) {} }
  };

  const S = {
    ca: { skip: "Salta a la carta", carta: "La carta", claim: "Cuina catalana de proximitat", open: "Veure la carta", index: "Índex", allergens: "Al·lèrgens",
      allergTitle: "Al·lèrgies i intoleràncies", allergHint: "Marca el que no puguis menjar i assenyalarem els plats que ho contenen.",
      allergNote: "Informació orientativa. Confirma-la sempre amb l'equip de sala abans de demanar.", clear: "Treure", done: "Fet", close: "Tancar",
      prev: "Anterior", next: "Següent", contains: "Conté", noData: "Al·lèrgens per confirmar amb l'equip", perPerson: "per persona",
      house: "Plat de la casa", product: "Producte", allergensL: "Al·lèrgens", pairing: "Per acompanyar", withIt: "Hi recomanem", sides: "Acompanyament",
      orient: "orientatius", askTeam: "Consulta-ho a l'equip", sample: "Vídeo d'exemple", wines: "Vins dolços",
      endT: "Fins aviat", reserve: "Reservar taula", call: "Trucar", web: "Tornar al web",
      prices: "Preus en euros.", demo: "Vídeos d'exemple i al·lèrgens orientatius, pendents de validar pel restaurant.",
      dishes: n => n + (n === 1 ? " plat" : " plats"), unit: "unitat", min2: "Mínim 2 persones" },
    es: { skip: "Saltar a la carta", carta: "La carta", claim: "Cocina catalana de proximidad", open: "Ver la carta", index: "Índice", allergens: "Alérgenos",
      allergTitle: "Alergias e intolerancias", allergHint: "Marca lo que no puedas comer y señalaremos los platos que lo contienen.",
      allergNote: "Información orientativa. Confírmala siempre con el equipo de sala antes de pedir.", clear: "Quitar", done: "Hecho", close: "Cerrar",
      prev: "Anterior", next: "Siguiente", contains: "Contiene", noData: "Alérgenos por confirmar con el equipo", perPerson: "por persona",
      house: "Plato de la casa", product: "Producto", allergensL: "Alérgenos", pairing: "Para acompañar", withIt: "Le recomendamos", sides: "Guarnición",
      orient: "orientativos", askTeam: "Consúltalo al equipo", sample: "Vídeo de ejemplo", wines: "Vinos dulces",
      endT: "Hasta pronto", reserve: "Reservar mesa", call: "Llamar", web: "Volver a la web",
      prices: "Precios en euros.", demo: "Vídeos de ejemplo y alérgenos orientativos, pendientes de validar por el restaurante.",
      dishes: n => n + (n === 1 ? " plato" : " platos"), unit: "unidad", min2: "Mínimo 2 personas" },
    en: { skip: "Skip to the menu", carta: "The menu", claim: "Local Catalan cuisine", open: "View the menu", index: "Contents", allergens: "Allergens",
      allergTitle: "Allergies and intolerances", allergHint: "Select what you cannot eat and we will mark the dishes that contain it.",
      allergNote: "For guidance only. Always confirm with our team before ordering.", clear: "Clear", done: "Done", close: "Close",
      prev: "Previous", next: "Next", contains: "Contains", noData: "Allergens to be confirmed with our team", perPerson: "per person",
      house: "House dish", product: "Produce", allergensL: "Allergens", pairing: "To pair", withIt: "We suggest", sides: "Side",
      orient: "for guidance", askTeam: "Please ask our team", sample: "Sample video", wines: "Dessert wines",
      endT: "See you soon", reserve: "Book a table", call: "Call", web: "Back to website",
      prices: "Prices in euros.", demo: "Sample videos and indicative allergens, pending validation by the restaurant.",
      dishes: n => n + (n === 1 ? " dish" : " dishes"), unit: "each", min2: "Minimum 2 people" }
  };
  const qs = new URLSearchParams(location.search).get("lang");
  let lang = ["ca", "es", "en"].includes(qs) ? qs : store.get("lang", "ca");
  let avoid = new Set(store.get("avoid", []));
  const t = k => (S[lang] && S[lang][k]) || S.ca[k] || k;
  const L = o => (o && (o[lang] != null ? o[lang] : o.ca)) || "";
  const money = n => n.toLocaleString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Fotos del local que il·lustren capítols (sense atribuir-les a cap plat concret)
  const PH = { classics: "gambes", arrossos: "arros", postres: "terrassa" };
  const pic = (k, sizes = "100vw", eager = false) => `<picture><source type="image/webp" srcset="../assets/photos/${k}-640.webp 640w, ../assets/photos/${k}-1200.webp 1200w" sizes="${sizes}"><img src="../assets/photos/${k}-1200.jpg" alt="" width="1200" height="900" ${eager ? "" : 'loading="lazy"'} decoding="async"></picture>`;
  const FLAME = `<svg class="sig" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 15c-3.4 0-4.6-2.3-3.3-4.8.6 1.2 1.4 1.3 1.6.6.4-1.9.9-3.4 2.3-4.6-.3 1.9.8 2.6 1.7 3.8 1.2 1.6 1.4 5-2.3 5z"/></svg>`;
  const ORN = `<svg class="orn" viewBox="0 0 36 30" aria-hidden="true"><path d="M14 2h8l9 18H5z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M3 22q15 4 30 0" fill="none" stroke="currentColor" stroke-width="1"/><path fill="currentColor" d="M18 28c-2.6 0-3.4-1.6-2.4-3.4.4.8 1 .9 1.1.4.3-1.4.6-2.4 1.6-3.2-.2 1.3.6 1.8 1.2 2.6.8 1.2 1 3.6-1.5 3.6z"/></svg>`;

  const DISH = [];
  MENU.forEach(c => c.dishes.forEach(d => {
    d.cat = c; d.chIdx = c.dishes.indexOf(d);
    if (!d.media && VID[d.id]) d.media = { type: "youtube", id: [].concat(VID[d.id])[0], sample: true };
    DISH.push(d);
  }));
  const byId = Object.fromEntries(DISH.map(d => [d.id, d]));
  const isSig = d => (d.tags || []).includes("signature");
  const sub = d => d.unit ? `/ ${esc(L(d.unit) || t("unit"))}` : d.perPerson ? esc(t("perPerson")) : "";
  const hits = d => (d.allergens || []).filter(a => avoid.has(a));

  /* ---------- render ---------- */
  function renderMenu() {
    const html = MENU.map(c => {
      const photo = PH[c.id] ? `<figure class="ph">${pic(PH[c.id])}</figure>` : "";
      const pair = c.pairing ? `<div class="pair"><span>${esc(t("pairing"))}</span><p>${esc(L(c.pairing))}</p></div>` : "";
      const note = c.note ? `<p class="ch-note">${esc(L(c.note))}</p>` : "";
      const items = c.dishes.map(d => {
        const h = hits(d);
        return `<li class="it${h.length ? " dim" : ""}" data-id="${d.id}"><button type="button" aria-haspopup="dialog">
          <span class="nm">${esc(L(d.name))}${isSig(d) ? FLAME : ""}</span>
          <span class="pr">${money(d.price)}${sub(d) ? `<small>${sub(d)}</small>` : ""}</span>
          ${L(d.desc) ? `<span class="ds">${esc(L(d.desc))}</span>` : ""}
          ${d.origin ? `<span class="og">${esc(d.origin)}</span>` : ""}
          <span class="warn">${esc(t("contains"))}: ${h.map(a => esc(L(AL[a]))).join(", ")}</span>
        </button></li>`;
      }).join("");
      return `${photo}<section class="ch${c.compact ? " compact" : ""}" id="c-${c.id}" data-ch="${c.id}" aria-labelledby="h-${c.id}">
        <header class="ch-h">${ORN}<h2 id="h-${c.id}">${esc(L(c.name))}</h2>${L(c.intro) ? `<p>${esc(L(c.intro))}</p>` : ""}</header>
        <ul class="list">${items}</ul>${note}${pair}</section>`;
    }).join("");
    $("#menu").innerHTML = html;
    $("#idxList").innerHTML = MENU.map(c => `<li><a href="#c-${c.id}" data-go="${c.id}">${esc(L(c.name))}<span>${esc(t("dishes")(c.dishes.length))}</span></a></li>`).join("");
    $("#end").innerHTML = `<div class="end-in">
      <img class="lg" src="../assets/img/logo-ink.webp" alt="7vuit7" width="480" height="235" loading="lazy">
      <h2>${esc(t("endT"))}</h2>
      <p>${esc(R.address || "")}</p>
      <div class="row">
        <a class="btn" href="../${lang === "es" ? "es/" : ""}reservar/">${esc(t("reserve"))}</a>
        <a class="btn line" href="tel:+34${esc(R.phone)}">${esc(t("call"))} · ${esc(R.phoneLabel || "")}</a>
      </div>
      <a class="btn line" href="../${lang === "es" ? "es/" : ""}" style="margin-top:4px">${esc(t("web"))}</a>
      <small>${FLAME.replace('class="sig"', 'class="sig" style="margin:0 6px 0 0"')}${esc(t("house"))} · ${esc(t("prices"))} ${esc(t("demo"))}</small>
    </div>`;
    observeChapters();
  }

  function renderAllerg() {
    $("#alList").innerHTML = Object.keys(AL).map(k => `<button type="button" data-al="${k}" aria-pressed="${avoid.has(k)}">${esc(L(AL[k]))}</button>`).join("");
    $("#allergDot").hidden = !avoid.size;
  }

  function applyStatic() {
    document.documentElement.lang = lang;
    $$("[data-t]").forEach(el => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
    $$("[data-t-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.tAria)));
    $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    document.title = `7vuit7 · ${t("carta")}`;
  }

  function setLang(l) {
    if (l === lang || !S[l]) return;
    lang = l; store.set("lang", l);
    applyStatic(); renderMenu(); renderAllerg();
    if (cur) fill(cur, false);
  }

  /* ---------- barra i capítol actual ---------- */
  let chIO;
  function observeChapters() {
    chIO && chIO.disconnect();
    chIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const c = MENU.find(x => x.id === e.target.dataset.ch);
      if (c) $("#barCap").textContent = L(c.name);
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$(".ch").forEach(s => chIO.observe(s));
  }
  const bar = $("#bar"), cover = $(".cover");
  const barIO = new IntersectionObserver(([e]) => {
    bar.classList.toggle("solid", !e.isIntersecting);
    bar.classList.toggle("cap", !e.isIntersecting && !!$("#barCap").textContent);
  }, { rootMargin: "-60px 0px 0px 0px" });
  barIO.observe(cover);
  const capIO = new MutationObserver(() => bar.classList.toggle("cap", bar.classList.contains("solid") && !!$("#barCap").textContent));
  capIO.observe($("#barCap"), { childList: true, characterData: true, subtree: true });

  /* ---------- capes (índex, al·lèrgens) ---------- */
  let lastFocus = null;
  function openOv(el) {
    lastFocus = document.activeElement;
    el.hidden = false; document.body.classList.add("lock");
    requestAnimationFrame(() => el.classList.add("on"));
    const f = el.querySelector("button, a"); f && f.focus({ preventScroll: true });
  }
  function closeOv(el) {
    el.classList.remove("on"); document.body.classList.remove("lock");
    setTimeout(() => { el.hidden = true; }, 350);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }

  /* ---------- fitxa del plat ---------- */
  const dt = $("#dish");
  let cur = null, playT;
  function mediaFor(d) {
    const m = $("#dtMedia");
    $$("iframe, .ph-i, .dt-tag", m).forEach(n => n.remove());
    clearTimeout(playT);
    if (!d.media) return;
    if (d.media.type === "image") { m.insertAdjacentHTML("beforeend", `<img class="ph-i" src="${esc(d.media.src)}" alt="">`); return; }
    if (d.media.type === "video") {
      const v = document.createElement("video"); Object.assign(v, { src: d.media.src, muted: true, loop: true, playsInline: true, autoplay: true });
      v.className = "ph-i"; m.appendChild(v); return;
    }
    if (d.media.type === "youtube") {
      playT = setTimeout(() => {
        const id = d.media.id, f = document.createElement("iframe");
        f.allow = "autoplay; encrypted-media"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
        f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0`;
        f.addEventListener("load", () => setTimeout(() => f.classList.add("on"), 700));
        m.appendChild(f);
        if (d.media.sample) m.insertAdjacentHTML("beforeend", `<span class="dt-tag">${esc(t("sample"))}</span>`);
      }, 250);
    }
  }
  function fill(d, withMedia = true) {
    cur = d;
    const c = d.cat;
    $("#dtCh").textContent = L(c.name);
    $("#dtName").innerHTML = esc(L(d.name)) + (isSig(d) ? FLAME : "");
    $("#dtDesc").textContent = L(d.desc);
    $("#dtDesc").hidden = !L(d.desc);
    $("#dtPrice").innerHTML = `${money(d.price)}${sub(d) ? `<small>${sub(d)}</small>` : ""}`;
    const rows = [];
    if (d.origin) rows.push([t("product"), esc(d.origin)]);
    if (d.allergens && d.allergens.length) rows.push([t("allergensL"), d.allergens.map(a => esc(L(AL[a]))).join(", ") + ` <span style="color:var(--mute)">(${esc(t("orient"))})</span>`]);
    else rows.push([t("allergensL"), esc(t("askTeam"))]);
    if (d.sides && c.note) rows.push([t("sides"), esc(L(c.note).replace(/^[^:]+:\s*/, ""))]);
    if (d.pair) d.pair.forEach(pid => { const p = byId[pid]; if (p) rows.push([t("withIt"), `${esc(L(p.name))} · ${money(p.price)}`]); });
    if (d.pairGroup) { const g = MENU.find(x => x.id === d.pairGroup); if (g) rows.push([t("wines"), g.dishes.map(w => `${esc(L(w.name))} · ${money(w.price)}`).join("<br>")]); }
    else if (c.pairing) rows.push([t("pairing"), esc(L(c.pairing))]);
    $("#dtDl").innerHTML = rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join("");
    const list = c.dishes, i = list.indexOf(d);
    $("#dtPos").textContent = `${i + 1} / ${list.length}`;
    $("#dtPrev").disabled = i === 0; $("#dtNext").disabled = i === list.length - 1;
    if (withMedia) mediaFor(d);
  }
  function openDish(d, push = true) {
    fill(d);
    if (dt.hidden) {
      lastFocus = document.activeElement;
      dt.hidden = false; document.body.classList.add("lock");
      requestAnimationFrame(() => dt.classList.add("on"));
    }
    dt.scrollTop = 0;
    $(".dt-x").focus({ preventScroll: true });
    const h = "#" + d.id;
    if (push) history.pushState({ dish: d.id }, "", h); else history.replaceState({ dish: d.id }, "", h);
  }
  function closeDish(fromPop) {
    if (dt.hidden) return;
    clearTimeout(playT);
    $$("#dtMedia iframe, #dtMedia video, #dtMedia .ph-i, #dtMedia .dt-tag").forEach(n => n.remove());
    dt.classList.remove("on"); document.body.classList.remove("lock");
    setTimeout(() => { dt.hidden = true; }, 350);
    const row = cur && $(`.it[data-id="${cur.id}"] button`);
    cur = null;
    if (row) row.focus({ preventScroll: true });
    if (!fromPop && history.state && history.state.dish) history.back();
  }
  const step = k => { if (!cur) return; const l = cur.cat.dishes, n = l[l.indexOf(cur) + k]; if (n) openDish(n, false); };

  /* ---------- esdeveniments ---------- */
  document.addEventListener("click", e => {
    const lb = e.target.closest("[data-lang]"); if (lb) { setLang(lb.dataset.lang); return; }
    const it = e.target.closest(".it button"); if (it) { openDish(byId[it.parentElement.dataset.id]); return; }
    const go = e.target.closest("[data-go]");
    if (go) { e.preventDefault(); closeOv($("#index")); const s = $("#c-" + go.dataset.go); setTimeout(() => s && s.scrollIntoView({ behavior: "smooth" }), 120); return; }
    const al = e.target.closest("[data-al]");
    if (al) { const k = al.dataset.al; avoid.has(k) ? avoid.delete(k) : avoid.add(k); store.set("avoid", [...avoid]); renderAllerg(); renderMenu(); return; }
    const cl = e.target.closest("[data-close]");
    if (cl) { const o = cl.closest(".ov"); if (o) closeOv(o); else closeDish(); }
  });
  $("#openIndex").addEventListener("click", () => openOv($("#index")));
  $("#openAllerg").addEventListener("click", () => openOv($("#allerg")));
  $("#alClear").addEventListener("click", () => { avoid.clear(); store.set("avoid", []); renderAllerg(); renderMenu(); });
  $("#dtPrev").addEventListener("click", () => step(-1));
  $("#dtNext").addEventListener("click", () => step(1));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { const o = $(".ov.on"); if (o) closeOv(o); else closeDish(); }
    if (!dt.hidden && (e.key === "ArrowRight" || e.key === "ArrowLeft")) step(e.key === "ArrowRight" ? 1 : -1);
  });
  let sx = 0, sy = 0;
  dt.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dt.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });
  addEventListener("popstate", () => {
    const id = location.hash.replace(/^#(v-)?/, "");
    if (byId[id]) openDish(byId[id], false); else closeDish(true);
  });

  applyStatic(); renderMenu(); renderAllerg();
  // enllaç directe a un plat: #id (i #v-id dels QR antics)
  const start = location.hash.replace(/^#(v-)?/, "");
  if (byId[start]) { history.replaceState(null, "", location.pathname + location.search); openDish(byId[start]); }
}
