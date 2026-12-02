import { getDaytrips } from "../dataStore.js";
import { escapeHtml, getMapsUrl } from "../utils.js";

const expanded = new Set();

export function renderDaytrips() {
  const grid = document.getElementById("daytrips-grid");
  if (!grid) return;

  grid.innerHTML = getDaytrips().map((trip) => {
    const isOpen = expanded.has(trip.id);
    return `
      <article class="daytrip-card">
        <h3>${escapeHtml(trip.nombre)}</h3>
        <div class="daytrip-tags">
          <span class="daytrip-tag">Viaje: ${escapeHtml(trip.tiempo)}</span>
          <span class="daytrip-tag">Transporte: ${escapeHtml(trip.transporte)}</span>
        </div>
        <p>${escapeHtml(trip.enfoque)}</p>
        ${isOpen ? `<p style="color:#F2B134;">Tip: ${escapeHtml(trip.consejo)}</p>` : ""}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;">
          <button
            type="button"
            class="daytrip-toggle"
            data-trip-toggle="${escapeHtml(trip.id)}"
          >
            ${isOpen ? "Ocultar tip" : "Ver recomendación"}
          </button>
          <a
            class="daytrip-toggle"
            href="${getMapsUrl(trip.nombre)}"
            target="_blank"
            rel="noopener"
          >
            Ver mapa
          </a>
        </div>
      </article>
    `;
  }).join("");
}

export function bindDaytripsEvents() {
  const grid = document.getElementById("daytrips-grid");
  grid?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-trip-toggle]");
    if (!btn) return;
    const id = btn.dataset.tripToggle;
    if (expanded.has(id)) {
      expanded.delete(id);
    } else {
      expanded.add(id);
    }
    renderDaytrips();
  });
}
