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
  let lang = ["ca", "es", "en"].includes(store.get("clang", null)) ? store.get("clang", null) : pageLang;
  const T = { ca: { all: "Al·lèrgens", ask: "Al·lèrgens: consulta-ho a l'equip", sample: "Vídeo d'exemple", more: "Al·lèrgens i maridatge", share: "Compartir", top: "De la casa", copied: "Enllaç copiat" }, es: { all: "Alérgenos", ask: "Alérgenos: consúltalo al equipo", sample: "Vídeo de ejemplo", more: "Alérgenos y maridaje", share: "Compartir", top: "De la casa", copied: "Enlace copiado" }, en: { all: "Allergens", ask: "Allergens: please ask our team", sample: "Sample video", more: "Allergens & pairing", share: "Share", top: "House dishes", copied: "Link copied" } };
  const CH_PH = {};   // foto de capítol: es veu mentre carrega el vídeo, o sola si el plat encara no en té
  const root = vv.dataset.root || "./", toCarta = $("#toCarta"), cartaBase = toCarta ? toCarta.getAttribute("href") : "", prog = $("#prog");
  const L = o => (o && (o[lang] != null ? o[lang] : o.ca)) || "";
  const esc = CR.esc;
  const money = n => n.toLocaleString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const DISH = [];
  const ALL = [];
  MENU.forEach(c => { if (c.compact) return; c.dishes.forEach(d => { d.cat = c; ALL.push(d); }); });
  // primer, els plats de la casa (els que més es demanen); després, tota la carta per capítols
  ALL.filter(d => (d.tags || []).includes("signature")).forEach(d => DISH.push({ d, ch: "top" }));
  ALL.forEach(d => DISH.push({ d, ch: d.cat.id }));
  const canShare = !!(navigator.share || (navigator.clipboard && navigator.clipboard.writeText));
  const endTpl = $("#endTpl").innerHTML;

  function build() {
    $$(".sl:not(.sl-cover)", feed).forEach(n => n.remove());
    feed.insertAdjacentHTML("beforeend", DISH.map(({ d, ch }, i) => {
      const pairing = L(d.cat.pairing);
      const sub = d.unit ? "/ " + (L(d.unit) || "") : d.perPerson ? CR.S[lang].perPerson : "";
      const al = d.allergens && d.allergens.length ? `${T[lang].all}: ${d.allergens.map(a => L(AL[a])).join(", ")}` : T[lang].ask;
      return `<section class="sl" data-i="${i + 1}" data-id="${d.id}" data-ch="${ch}">
        <div class="sl-m">${typeof VID[d.id] === "string" ? `<img class="amb" src="https://i.ytimg.com/vi/${VID[d.id]}/hqdefault.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""}</div>${typeof VID[d.id] === "string" ? `<span class="sl-tag">${esc(T[lang].sample)}</span>` : ""}
        <div class="sl-in"><span class="sl-k">${esc(ch === "top" ? T[lang].top : L(d.cat.name))}</span><h2>${esc(L(d.name))}</h2>
        ${L(d.desc) ? `<p class="sl-d">${esc(L(d.desc))}</p>` : ""}
        <p class="sl-p">${money(d.price)}${sub ? `<small>${esc(sub)}</small>` : ""}</p>
        <div class="sl-x" hidden>${d.origin ? `<p class="sl-o">${esc(d.origin)}</p>` : ""}<p class="sl-a">${esc(al)}</p>${pairing ? `<p class="sl-a">${esc(CR.S[lang].pairing)}: ${esc(pairing)}</p>` : ""}</div>
        <div class="sl-b"><button type="button" data-more aria-expanded="false">${esc(T[lang].more)}</button>${canShare ? `<button type="button" data-share>${esc(T[lang].share)}</button>` : ""}</div></div></section>`;
    }).join("") + endTpl);
    const chs = MENU.filter(c => !c.compact);
    tabs.innerHTML = (DISH.some(x => x.ch === "top") ? `<button type="button" data-tab="top">${esc(T[lang].top)}</button>` : "") + chs.map(c => `<button type="button" data-tab="${c.id}">${esc(CR.nav([c], lang).replace(/<[^>]+>/g, ""))}</button>`).join("");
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
    $$(".sl.act", feed).forEach(x => x.classList.remove("act")); sl.classList.add("act");
    const id = sl.dataset.id;
    count.textContent = id ? `${i} / ${total}` : "";
    if (prog) prog.style.transform = `scaleX(${id ? i / total : 0})`;
    if (toCarta) toCarta.setAttribute("href", cartaBase + (id ? "#" + id : ""));
    $$("[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === sl.dataset.ch));
    const on = $(`[data-tab="${sl.dataset.ch}"]`);
    if (on) tabs.scrollTo({ left: on.offsetLeft - tabs.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" });
    if (id) history.replaceState(null, "", "#" + id);
    clearTimeout(mountT);
    // només dos vídeos carregats: el del plat actual i el següent, que ja espera a punt
    const nx = sl.nextElementSibling;
    $$(".sl-m iframe,.sl-m video", feed).forEach(f => { const s = f.closest(".sl"); if (s !== sl && s !== nx) kill(f); });
    if (id && VID[id]) mount(sl, [].concat(VID[id])[0]);
    mountT = setTimeout(() => { if (active === i && nx && nx.dataset.id && VID[nx.dataset.id]) mount(nx, [].concat(VID[nx.dataset.id])[0]); }, 900);
  }
  function mount(sl, yt) {
    const m = $(".sl-m", sl); if (!m || $("iframe,video", m)) return;
    if (typeof yt === "object") {   // vídeo propi: { src: "assets/video/plat.mp4", poster: "..." }. Clips de 6 a 12 segons, verticals i sense so
      const v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto"; v.setAttribute("aria-hidden", "true");
      if (yt.poster) v.poster = root + yt.poster;
      v.src = root + yt.src; v.addEventListener("playing", () => v.classList.add("on"), { once: true });
      m.appendChild(v); v.play().catch(() => {});
      return;
    }
    const f = document.createElement("iframe");
    f.allow = "autoplay; encrypted-media"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
    f.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=1&controls=0&loop=1&playlist=${yt}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0`;
    f.addEventListener("load", () => setTimeout(() => f.classList.add("on"), 450));
    m.appendChild(f);
  }
  function kill(f) { if (f.tagName === "VIDEO") { f.pause(); f.removeAttribute("src"); f.load(); } f.remove(); }
  function unmountAll() { clearTimeout(mountT); $$(".sl-m iframe,.sl-m video", feed).forEach(kill); }
  const go = dir => feed.scrollBy({ top: dir * feed.clientHeight, behavior: "smooth" });

  tabs.addEventListener("click", e => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    const s = $(`.sl[data-ch="${b.dataset.tab}"]`, feed); if (s) s.scrollIntoView({ behavior: "smooth" });
  });
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g && g.dataset.vlang) { if (g.dataset.vlang !== lang) { lang = g.dataset.vlang; store.set("clang", lang); active = -1; build(); } requestAnimationFrame(() => go(1)); return; }
    if (g) { go(Number(g.dataset.go)); return; }
    const mo = e.target.closest("[data-more]");
    if (mo) { const x = $(".sl-x", mo.closest(".sl")), open = x.hidden; x.hidden = !open; mo.setAttribute("aria-expanded", open); mo.closest(".sl").classList.toggle("open", open); return; }
    const sh = e.target.closest("[data-share]");
    if (sh) {
      const sl = sh.closest(".sl"), url = location.origin + location.pathname + "#" + sl.dataset.id, title = $("h2", sl).textContent + " · 7vuit7";
      if (navigator.share) navigator.share({ title, url }).catch(() => {});
      else navigator.clipboard.writeText(url).then(() => { const t = sh.textContent; sh.textContent = T[lang].copied; setTimeout(() => (sh.textContent = t), 1600); });
      return;
    }
    const b = e.target.closest("[data-vlang]"); if (!b) return;
    lang = b.dataset.vlang; store.set("clang", lang);
    const keep = active; active = -1; build();
    const s = $(`.sl[data-i="${keep}"]`, feed); if (s) s.scrollIntoView();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "PageDown" || e.key === "PageUp" || (e.key === " " && e.target === feed)) { e.preventDefault(); go(e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 1); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) unmountAll(); else { const s = $(`.sl[data-i="${active}"]`, feed); active = -1; s && setActive(s); } });

  vv.classList.add("at-cover");
  build();
  feed.focus({ preventScroll: true });
  const start = location.hash.slice(1), s0 = start && $(`.sl[data-id="${CSS.escape(start)}"]`, feed);
  if (s0) requestAnimationFrame(() => s0.scrollIntoView());
}
