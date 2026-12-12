/* 7vuit7 · genera l'HTML de la carta. El fa servir el build (HTML estàtic, indexable) i el navegador (canvi d'idioma i filtres). */
(function (root) {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = {
    ca: { perPerson: "per persona", unit: "unitat", pairing: "Per acompanyar", contains: "Conté", house: "Plat de la casa" },
    es: { perPerson: "por persona", unit: "unidad", pairing: "Para acompañar", contains: "Contiene", house: "Plato de la casa" },
    en: { perPerson: "per person", unit: "each", pairing: "To pair", contains: "Contains", house: "House dish" }
  };
  const PH = { classics: "gambes", arrossos: "arros" };
  const FLAME = '<svg class="sig" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 15c-3.4 0-4.6-2.3-3.3-4.8.6 1.2 1.4 1.3 1.6.6.4-1.9.9-3.4 2.3-4.6-.3 1.9.8 2.6 1.7 3.8 1.2 1.6 1.4 5-2.3 5z"/></svg>';

  function render(MENU, AL, lang, opts) {
    opts = opts || {};
    const R = opts.root || "../../";
    const avoid = new Set(opts.avoid || []);
    const t = k => (S[lang] || S.ca)[k];
    const L = o => (o && (o[lang] != null ? o[lang] : o.ca)) || "";
    const money = n => n.toLocaleString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sub = d => d.unit ? "/ " + esc(L(d.unit) || t("unit")) : d.perPerson ? esc(t("perPerson")) : "";
    const pic = k => `<figure class="cph"><picture><source type="image/webp" srcset="${R}assets/photos/${k}-640.webp 640w, ${R}assets/photos/${k}-1200.webp 1200w" sizes="100vw"><img src="${R}assets/photos/${k}-1200.jpg" alt="" width="1200" height="900" loading="lazy" decoding="async"></picture></figure>`;
    return MENU.map(c => {
      const items = c.dishes.map(d => {
        const hits = (d.allergens || []).filter(a => avoid.has(a));
        const sig = (d.tags || []).includes("signature");
        return `<li class="it${hits.length ? " dim" : ""}" data-id="${d.id}"><button type="button" aria-haspopup="dialog">` +
          `<span class="nm">${esc(L(d.name))}${sig ? FLAME : ""}</span>` +
          `<span class="pr">${money(d.price)}${sub(d) ? `<small>${sub(d)}</small>` : ""}</span>` +
          (L(d.desc) ? `<span class="ds">${esc(L(d.desc))}</span>` : "") +
          (d.origin ? `<span class="og">${esc(d.origin)}</span>` : "") +
          (hits.length ? `<span class="warn">${esc(t("contains"))}: ${hits.map(a => esc(L(AL[a]))).join(", ")}</span>` : "") +
          `</button></li>`;
      }).join("");
      return (PH[c.id] ? pic(PH[c.id]) : "") +
        `<section class="ch${c.compact ? " compact" : ""}" id="c-${c.id}" data-ch="${c.id}" aria-labelledby="h-${c.id}">` +
        `<header class="ch-h"><h2 id="h-${c.id}">${esc(L(c.name))}</h2>${L(c.intro) ? `<p>${esc(L(c.intro))}</p>` : ""}` +
        (c.note ? `<p class="ch-note">${esc(L(c.note))}</p>` : "") +
        (c.pairing ? `<p class="pair"><span>${esc(t("pairing"))}</span>${esc(L(c.pairing))}</p>` : "") +
        `</header><ul class="list">${items}</ul></section>`;
    }).join("");
  }
  const SHORT = {
    ca: { amanides: "Amanides", classics: "Clàssics", platets: "Platets", carns: "Carns", peixos: "Peixos", arrossos: "Arrossos", pans: "Pans", postres: "Postres", vins: "Vins dolços" },
    es: { amanides: "Ensaladas", classics: "Clásicos", platets: "Platillos", carns: "Carnes", peixos: "Pescados", arrossos: "Arroces", pans: "Panes", postres: "Postres", vins: "Vinos dulces" },
    en: { amanides: "Salads", classics: "Classics", platets: "Small plates", carns: "Meat", peixos: "Fish", arrossos: "Rice", pans: "Bread", postres: "Desserts", vins: "Dessert wines" }
  };
  const nav = (MENU, lang) => MENU.map(c => `<a href="#c-${c.id}" data-nav="${c.id}">${esc((SHORT[lang] || SHORT.ca)[c.id] || c.name.ca)}</a>`).join("");
  const api = { render, nav, FLAME, S, esc };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CartaRender = api;
})(typeof window !== "undefined" ? window : this);
