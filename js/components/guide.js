import { getGuideData, getPlaceByName } from "../dataStore.js";
import { setState } from "../state.js";
import { escapeHtml } from "../utils.js";

export function renderGuideSections() {
  const guide = getGuideData();
  const dishesEl = document.getElementById("dishes-list");
  const zonesEl = document.getElementById("zones-list");
  const tipsEl = document.getElementById("tips-grid");
  const faqEl = document.getElementById("faq-list");
  const airsEl = document.getElementById("airs-grid");
  const datesEl = document.getElementById("dates-list");
  const souvenirsEl = document.getElementById("souvenirs-list");
  const emergencyEl = document.getElementById("emergency-grid");

  if (dishesEl) {
    dishesEl.innerHTML = guide.dishes.map(
      (d) => `
      <div class="dish-item">
        <div class="dish-head">
          <strong>${escapeHtml(d.nombre)}</strong>
          <span class="dish-time">${escapeHtml(d.momento)}</span>
        </div>
        <p>${escapeHtml(d.descripcion)}</p>
      </div>
    `
    ).join("");
  }

  if (zonesEl) {
    zonesEl.innerHTML = guide.zones.map(
      (z) => `
      <article class="zone-card">
        <h3>${escapeHtml(z.nombre)}</h3>
        <div class="zone-ref">${escapeHtml(z.referencia)}</div>
        <p>${escapeHtml(z.ambiente)}</p>
        <div class="zone-places">
          ${z.lugares
            .map((name) => {
              const place = getPlaceByName(name);
              if (!place) return "";
              return `<button type="button" class="zone-place-btn" data-zone-place="${escapeHtml(place.id)}">${escapeHtml(name)}</button>`;
            })
            .join("")}
        </div>
      </article>
    `
    ).join("");
  }

  if (airsEl) {
    airsEl.innerHTML = guide.airs.map(
      (a) => `
      <article class="culture-card">
        <div class="culture-kicker">${escapeHtml(a.ritmo)}</div>
        <h3>${escapeHtml(a.nombre)}</h3>
        <p>${escapeHtml(a.descripcion)}</p>
      </article>
    `
    ).join("");
  }

  if (datesEl) {
    datesEl.innerHTML = guide.dates.map(
      (d) => `
      <div class="dish-item">
        <div class="dish-head">
          <strong>${escapeHtml(d.evento)}</strong>
          <span class="dish-time">${escapeHtml(d.fecha)}</span>
        </div>
        <p>${escapeHtml(d.nota)}</p>
      </div>
    `
    ).join("");
  }

  if (souvenirsEl) {
    souvenirsEl.innerHTML = guide.souvenirs.map(
      (s) => `
      <div class="dish-item">
        <strong>${escapeHtml(s.objeto)}</strong>
        <p>${escapeHtml(s.detalle)}</p>
      </div>
    `
    ).join("");
  }

  if (tipsEl) {
    tipsEl.innerHTML = guide.tips.map(
      (t) => `
      <article class="tip-card">
        <h3>${escapeHtml(t.titulo)}</h3>
        <p>${escapeHtml(t.detalle)}</p>
      </article>
    `
    ).join("");
  }

  if (faqEl) {
    faqEl.innerHTML = guide.faqs.map(
      (f) => `
      <details class="faq-item">
        <summary>${escapeHtml(f.pregunta)}</summary>
        <p>${escapeHtml(f.respuesta)}</p>
      </details>
    `
    ).join("");
  }

  if (emergencyEl) {
    emergencyEl.innerHTML = guide.emergency.map(
      (e) => `
      <article class="emergency-card">
        <div class="emergency-val">${escapeHtml(e.valor)}</div>
        <h3>${escapeHtml(e.titulo)}</h3>
        <p>${escapeHtml(e.detalle)}</p>
      </article>
    `
    ).join("");
  }
}

export function bindGuideEvents() {
  const zonesEl = document.getElementById("zones-list");
  zonesEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-zone-place]");
    if (!btn) return;
    setState({ selectedPlaceId: btn.dataset.zonePlace });
  });

  const filterLunchBtn = document.getElementById("btn-filter-lunch");
  filterLunchBtn?.addEventListener("click", () => {
    setState({ catActual: "alm" });
    document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" });
  });
}
