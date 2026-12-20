/* 7vuit7 · v7: capçalera, aparicions, pestanyes de la carta, menús de temporada caducats */
(function () {
  var d = document, b = d.body, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var hd = d.getElementById("hd");
  if (hd && b.classList.contains("z-over")) {
    var set = function () { hd.classList.toggle("sol", scrollY > innerHeight * .72); };
    set(); addEventListener("scroll", set, { passive: true });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-r]").forEach(function (el) { io.observe(el); });
  } else $$("[data-r]").forEach(function (el) { el.classList.add("in"); });
  /* menús amb data: s'amaguen sols l'endemà */
  var today = new Date().toISOString().slice(0, 10);
  $$("[data-until]").forEach(function (el) { if (el.dataset.until < today) el.remove(); });
  $$("[data-season]").forEach(function (s) { if (!s.querySelector("[data-until]")) s.remove(); });
  /* pestanyes */
  var tabs = $$(".z-tabs button[data-tab]");
  if (tabs.length) {
    var show = function (id, push) {
      if (!d.getElementById("p-" + id)) id = tabs[0].dataset.tab;
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.tab === id)); });
      $$(".z-pn").forEach(function (p) { p.hidden = p.id !== "p-" + id; });
      $$(".z-pn:not([hidden]) [data-r]").forEach(function (el) { el.classList.add("in"); });
      if (push) { history.replaceState(null, "", "#" + id); var tb = d.querySelector(".z-tabs"); scrollTo({ top: tb.offsetTop - hd.offsetHeight + 1 }); }
      var on = d.querySelector('.z-tabs [aria-selected="true"]'); on && on.scrollIntoView({ inline: "center", block: "nearest" });
    };
    tabs.forEach(function (t) { t.addEventListener("click", function () { show(t.dataset.tab, true); }); });
    var h = location.hash.slice(1), sec = h && d.getElementById(h);
    if (sec && sec.classList.contains("z-cs")) { show("carta"); sec.scrollIntoView(); }
    else show(h || (d.querySelector(".z-tabs [data-default]") || tabs[0]).dataset.tab);
    addEventListener("hashchange", function () { var k = location.hash.slice(1); if (d.getElementById("p-" + k)) show(k); });
  }
  var v = d.querySelector(".z-hero video");
  if (v && matchMedia("(prefers-reduced-motion:reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); }
})();
