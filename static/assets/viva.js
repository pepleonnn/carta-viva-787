/* 7vuit7 · carta viva: un plat per pantalla, un sol vídeo carregat alhora (memòria del mòbil) */
{
  const MENU = window.MENU || [], AL = window.ALLERGENS || {}, VID = window.VIDEOS || {}, CR = window.CartaRender;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const vv = $("#vv"), feed = $("#feed"), tabs = $("#tabs"), count = $("#count");
  const pageLang = document.documentElement.lang === "es" ? "es" : "ca";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("787c:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("787c:" + k, JSON.stringify(v)); } catch (e) {} }
  };
  let lang = store.get("clang", null) === "en" ? "en" : pageLang;
  const T = { ca: { all: "Al·lèrgens", ask: "Al·lèrgens: consulta-ho a l'equip", sample: "Vídeo d'exemple" }, es: { all: "Alérgenos", ask: "Alérgenos: consúltalo al equipo", sample: "Vídeo de ejemplo" }, en: { all: "Allergens", ask: "Allergens: please ask our team", sample: "Sample video" } };
  const L = o => (o && (o[lang] != null ? o[lang] : o.ca)) || "";
  const esc = CR.esc;
  const money = n => n.toLocaleString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const DISH = [];
  MENU.forEach(c => { if (c.compact) return; c.dishes.forEach(d => { d.cat = c; DISH.push(d); }); });
  const endTpl = $("#endTpl").innerHTML;

  function build() {
    $$(".sl:not(.sl-cover)", feed).forEach(n => n.remove());
    feed.insertAdjacentHTML("beforeend", DISH.map((d, i) => {
      const sub = d.unit ? "/ " + (L(d.unit) || "") : d.perPerson ? CR.S[lang].perPerson : "";
      const al = d.allergens && d.allergens.length ? `${T[lang].all}: ${d.allergens.map(a => L(AL[a])).join(", ")}` : T[lang].ask;
      return `<section class="sl" data-i="${i + 1}" data-id="${d.id}" data-ch="${d.cat.id}">
        <div class="sl-m"></div>${VID[d.id] ? `<span class="sl-tag">${esc(T[lang].sample)}</span>` : ""}
        <div class="sl-in"><span class="sl-k">${esc(L(d.cat.name))}</span><h2>${esc(L(d.name))}</h2>
        ${L(d.desc) ? `<p class="sl-d">${esc(L(d.desc))}</p>` : ""}
        <p class="sl-p">${money(d.price)}${sub ? `<small>${esc(sub)}</small>` : ""}</p>
        ${d.origin ? `<p class="sl-o">${esc(d.origin)}</p>` : ""}<p class="sl-a">${esc(al)}</p></div></section>`;
    }).join("") + endTpl);
    tabs.innerHTML = MENU.filter(c => !c.compact).map(c => `<button type="button" data-tab="${c.id}">${esc(CR.nav([c], lang).replace(/<[^>]+>/g, ""))}</button>`).join("");
    $$("[data-vlang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vlang === lang));
    observe();
  }

  let io, active = -1, mountT;
  const total = DISH.length;
  function observe() {
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target); }), { root: feed, threshold: .6 });
    $$(".sl", feed).forEach(s => io.observe(s));
  }
  function setActive(sl) {
    const i = Number(sl.dataset.i || 0);
    if (sl.classList.contains("sl-end")) { vv.classList.add("at-end"); unmountAll(); return; }
    vv.classList.remove("at-end");
    if (i === active) return;
    active = i;
    vv.classList.toggle("at-cover", sl.classList.contains("sl-cover"));
    unmountAll();
    const id = sl.dataset.id;
    count.textContent = id ? `${i} / ${total}` : "";
    $$("[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === sl.dataset.ch));
    const on = $(`[data-tab="${sl.dataset.ch}"]`);
    if (on) tabs.scrollTo({ left: on.offsetLeft - tabs.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" });
    if (id) history.replaceState(null, "", "#" + id);
    clearTimeout(mountT);
    if (id && VID[id]) mountT = setTimeout(() => { if (active === i) mount(sl, [].concat(VID[id])[0]); }, 300);
  }
  function mount(sl, yt) {
    const m = $(".sl-m", sl); if (!m || $("iframe", m)) return;
    const f = document.createElement("iframe");
    f.allow = "autoplay; encrypted-media"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
    f.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=1&controls=0&loop=1&playlist=${yt}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0`;
    f.addEventListener("load", () => setTimeout(() => f.classList.add("on"), 700));
    m.appendChild(f);
  }
  function unmountAll() { clearTimeout(mountT); $$(".sl-m iframe", feed).forEach(f => f.remove()); }

  tabs.addEventListener("click", e => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    const s = $(`.sl[data-ch="${b.dataset.tab}"]`, feed); if (s) s.scrollIntoView({ behavior: "smooth" });
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-vlang]"); if (!b) return;
    lang = b.dataset.vlang; store.set("clang", lang);
    const keep = active; active = -1; build();
    const s = $(`.sl[data-i="${keep}"]`, feed); if (s) s.scrollIntoView();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); feed.scrollBy({ top: (e.key === "ArrowDown" ? 1 : -1) * feed.clientHeight, behavior: "smooth" }); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) unmountAll(); else { const s = $(`.sl[data-i="${active}"]`, feed); active = -1; s && setActive(s); } });

  build();
  feed.focus({ preventScroll: true });
  const start = location.hash.slice(1), s0 = start && $(`.sl[data-id="${CSS.escape(start)}"]`, feed);
  if (s0) requestAnimationFrame(() => s0.scrollIntoView());
}
