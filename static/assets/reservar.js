/* 7vuit7 · formulari de reserva */
{
  // Formulari provisional fins que el restaurant contracti un sistema de reserves (CoverManager o similar):
  // llavors es substitueix per l'enllaç o el widget del sistema.
  const ca = document.documentElement.lang !== "es";
  const H = { 0: [["12:00","17:00"]], 1: [], 2: [["19:00","24:00"]], 3: [["19:30","24:00"]], 4: [["19:00","24:00"]], 5: [["13:00","16:00"],["19:30","25:00"]], 6: [["12:00","17:00"],["19:30","25:00"]] };
  const HA = { 0: [], 1: [["19:00","24:00"]], 2: [["19:00","24:00"]], 3: [["19:00","24:00"]], 4: [["19:00","24:00"]], 5: [["19:00","24:00"]], 6: [["19:00","24:00"]] };
  const WA = "34642595272", MAIL = "7vuit7@gmail.com";
  const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const fm = n => `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const rd = document.getElementById("rd"), slots = document.getElementById("slots");
  let n = 2;
  const now = new Date();
  rd.min = iso(now);
  const mx = new Date(now); mx.setDate(mx.getDate() + 90); rd.max = iso(mx);
  // primer dia obert a partir d'avui
  for (let k = 0; k < 14; k++) { const d = new Date(now); d.setDate(now.getDate() + k); if (((d.getMonth() === 7 ? HA : H)[d.getDay()] || []).length) { rd.value = iso(d); break; } }

  function draw() {
    if (!rd.value) { slots.innerHTML = ""; return; }
    const [y, m, dd] = rd.value.split("-").map(Number), d = new Date(y, m - 1, dd);
    const tbl = (d.getMonth() === 7 ? HA : H)[d.getDay()] || [];
    const today = iso(now) === rd.value, nowMin = now.getHours() * 60 + now.getMinutes() + 60;
    const out = [];
    tbl.forEach(([a, b]) => { for (let t = toMin(a); t <= toMin(b) - 90; t += 30) if (!today || t > nowMin) out.push(t); });
    slots.innerHTML = out.length
      ? out.map((t, i) => `<label><input type="radio" name="hora" value="${fm(t)}" ${i === 0 ? "" : ""} required><span>${fm(t)}</span></label>`).join("")
      : `<p>${ca ? "Aquest dia no tenim servei o ja no queden hores. Tria un altre dia." : "Este día no tenemos servicio o ya no quedan horas. Elige otro día."}</p>`;
  }
  rd.addEventListener("change", draw); draw();

  const pn = document.getElementById("pn");
  document.getElementById("pm").addEventListener("click", () => { n = Math.max(1, n - 1); pn.textContent = n; });
  document.getElementById("pp").addEventListener("click", () => { n = Math.min(10, n + 1); pn.textContent = n; });

  const f = document.getElementById("rf"), sum = document.getElementById("sum");
  f.addEventListener("submit", e => {
    e.preventDefault();
    const h = f.querySelector('input[name="hora"]:checked');
    if (!f.checkValidity() || !h) { (h ? f : slots.querySelector("input") || rd) && f.reportValidity(); if (!h && slots.querySelector("input")) slots.querySelector("input").focus(); return; }
    const [y, m, dd] = rd.value.split("-").map(Number), d = new Date(y, m - 1, dd);
    const dia = d.toLocaleDateString(ca ? "ca-ES" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
    const nom = f.nom.value.trim(), tel = f.tel.value.trim(), com = f.comentaris.value.trim();
    const txt = ca
      ? `Hola! Voldria reservar taula al 7vuit7 Matadepera.\nDia: ${dia}\nHora: ${h.value}\nPersones: ${n}\nNom: ${nom}\nTelèfon: ${tel}${com ? "\nComentaris: " + com : ""}`
      : `¡Hola! Quería reservar mesa en el 7vuit7 Matadepera.\nDía: ${dia}\nHora: ${h.value}\nPersonas: ${n}\nNombre: ${nom}\nTeléfono: ${tel}${com ? "\nComentarios: " + com : ""}`;
    document.getElementById("sumTxt").textContent = ca
      ? `${n} ${n === 1 ? "persona" : "persones"}, ${dia} a les ${h.value}. Envia'ns la sol·licitud i et confirmarem la taula.`
      : `${n} ${n === 1 ? "persona" : "personas"}, ${dia} a las ${h.value}. Envíanos la solicitud y te confirmaremos la mesa.`;
    document.getElementById("sWa").href = `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
    document.getElementById("sMail").href = `mailto:${MAIL}?subject=${encodeURIComponent(ca ? "Reserva 7vuit7" : "Reserva 7vuit7")}&body=${encodeURIComponent(txt)}`;
    sum.hidden = false; sum.focus();
  });
}
