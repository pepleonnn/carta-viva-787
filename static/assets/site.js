/* 7vuit7 · web: horari en directe, menú mòbil, formulari d'avís d'obertura */
{
  const lang = document.documentElement.lang === "es" ? "es" : "ca";

  // Font: web 787matadepera.cat. 0 = diumenge. "25:00" = 01:00 de l'endemà.
  const LOCALS = {
    matadepera: {
      hours: { 0: [["12:00","17:00"]], 1: [], 2: [["19:00","24:00"]], 3: [["19:30","24:00"]], 4: [["19:00","24:00"]],
               5: [["13:00","16:00"],["19:30","25:00"]], 6: [["12:00","17:00"],["19:30","25:00"]] },
      august: { 0: [], 1: [["19:00","24:00"]], 2: [["19:00","24:00"]], 3: [["19:00","24:00"]], 4: [["19:00","24:00"]], 5: [["19:00","24:00"]], 6: [["19:00","24:00"]] }
    }
  };
  const T = {
    ca: { open: "Obert ara", closed: "Tancat ara", opens: "obre", today: "avui", tomorrow: "demà", at: "a les", closedDay: "Tancat",
          days: ["Diumenge","Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte"], until: "fins a les" },
    es: { open: "Abierto ahora", closed: "Cerrado ahora", opens: "abre", today: "hoy", tomorrow: "mañana", at: "a las", closedDay: "Cerrado",
          days: ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"], until: "hasta las" }
  }[lang];

  const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const fmt = s => { const [h, m] = s.split(":").map(Number); return `${String(h % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`; };
  const table = (L, d) => (d.getMonth() === 7 ? L.august : L.hours);

  function status(L, now = new Date()) {
    const t = table(L, now), day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    for (const [a, b] of t[day] || []) if (mins >= toMin(a) && mins < toMin(b)) return { on: true, txt: `${T.open} · ${T.until} ${fmt(b)}` };
    for (const [, b] of t[(day + 6) % 7] || []) if (toMin(b) > 1440 && mins < toMin(b) - 1440) return { on: true, txt: `${T.open} · ${T.until} ${fmt(b)}` };
    for (const [a] of t[day] || []) if (toMin(a) > mins) return { on: false, txt: `${T.closed} · ${T.opens} ${T.today} ${T.at} ${fmt(a)}` };
    for (let k = 1; k < 8; k++) {
      const dd = new Date(now); dd.setDate(now.getDate() + k);
      const s = (table(L, dd)[dd.getDay()] || [])[0];
      if (s) return { on: false, txt: `${T.closed} · ${T.opens} ${k === 1 ? T.tomorrow : T.days[dd.getDay()].toLowerCase()} ${T.at} ${fmt(s[0])}` };
    }
    return { on: false, txt: T.closed };
  }

  document.querySelectorAll("[data-live]").forEach(el => {
    const L = LOCALS[el.dataset.live]; if (!L) return;
    const s = status(L);
    el.classList.toggle("on", s.on);
    el.innerHTML = "<i></i>";
    el.append(s.txt);
  });

  document.querySelectorAll("[data-hours]").forEach(el => {
    const L = LOCALS[el.dataset.hours]; if (!L) return;
    const now = new Date(), t = table(L, now);
    el.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
      const v = (t[d] || []).map(([a, b]) => `${fmt(a)}–${fmt(b)}`).join(" · ") || T.closedDay;
      return `<div class="${d === now.getDay() ? "today" : ""}"><span>${T.days[d]}</span><span>${v}</span></div>`;
    }).join("");
  });

  // menú mòbil
  const nb = document.querySelector(".menu-b"), nav = document.querySelector(".nav");
  if (nb && nav) {
    nb.addEventListener("click", () => { const o = nav.classList.toggle("open"); nb.setAttribute("aria-expanded", o); });
    nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); nb.setAttribute("aria-expanded", "false"); } });
  }

  // Formulari "avisa'm de l'obertura": no envia res fins que s'hi connecti el servei (Brevo, Mailchimp...).
  // Per connectar-lo: posa l'URL del servei a data-endpoint del <form>.
  document.querySelectorAll("form[data-optin]").forEach(f => {
    f.addEventListener("submit", e => {
      e.preventDefault();
      const out = f.querySelector(".out");
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const ep = f.dataset.endpoint;
      if (!ep) { out.textContent = f.dataset.demo; out.hidden = false; return; }
      fetch(ep, { method: "POST", body: new FormData(f) })
        .then(r => { out.textContent = r.ok ? f.dataset.ok : f.dataset.err; })
        .catch(() => { out.textContent = f.dataset.err; })
        .finally(() => { out.hidden = false; });
    });
  });
}
