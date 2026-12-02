import { CATEGORIES } from "../../data/categories.js";
import { getPlaceById } from "../dataStore.js";
import { icon } from "../icons.js";
import {
  clearMyRoute,
  moveMyRouteItem,
  removeMyRouteItem,
  setState,
  state
} from "../state.js";
import {
  copyText,
  escapeHtml,
  getMapsUrl,
  getShareRouteUrl,
  getWhatsAppShareUrl,
  showToast
} from "../utils.js";

export function renderMyRouteBadge() {
  const badge = document.getElementById("my-route-count");
  if (badge) {
    badge.textContent = String(state.myRoute.length);
  }
}

export function renderMyRouteDrawer() {
  const backdrop = document.getElementById("my-route-drawer");
  const listEl = document.getElementById("drawer-list");
  if (!backdrop || !listEl) return;

  backdrop.hidden = !state.drawerOpen;
  if (!state.drawerOpen) return;

  const places = state.myRoute.map((id) => getPlaceById(id)).filter(Boolean);

  if (places.length === 0) {
    listEl.innerHTML = `
      <div class="empty-box">
        <span>Aún no has agregado paradas. Usa "+ Mi Ruta" en cualquier lugar o carga una ruta sugerida.</span>
      </div>
    `;
    return;
  }

  listEl.innerHTML = places
    .map((place, index) => {
      const cat = CATEGORIES[place.cat];
      return `
        <div class="drawer-item">
          <div class="drawer-item-info">
            <span class="drawer-num">${index + 1}</span>
            <div style="min-width:0;">
              <div class="drawer-item-title">${escapeHtml(place.nombre)}</div>
              <div class="drawer-item-cat">${escapeHtml(cat.label)}</div>
            </div>
          </div>
          <div class="drawer-item-controls">
            <a
              class="icon-btn"
              href="${getMapsUrl(place.nombre)}"
              target="_blank"
              rel="noopener"
              title="Abrir en mapa"
            >
              ${icon("mapPin", 14)}
            </a>
            <button
              type="button"
              class="icon-btn"
              data-move-up="${index}"
              title="Subir"
              ${index === 0 ? "disabled" : ""}
            >
              ${icon("chevronUp", 14)}
            </button>
            <button
              type="button"
              class="icon-btn"
              data-move-down="${index}"
              title="Bajar"
              ${index === places.length - 1 ? "disabled" : ""}
            >
              ${icon("chevronDown", 14)}
            </button>
            <button
              type="button"
              class="icon-btn"
              data-remove-place="${escapeHtml(place.id)}"
              title="Quitar"
            >
              ${icon("trash", 14)}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function buildRouteShareText(places) {
  const link = getShareRouteUrl(places.map((p) => p.id));
  return [
    "Mi ruta en Valledupar:",
    ...places.map((p, idx) => `${idx + 1}. ${p.nombre}`),
    "",
    `Ábrela aquí: ${link}`
  ].join("\n");
}

export function bindDrawerEvents() {
  const openBtn = document.getElementById("open-my-route");
  const closeBtn = document.getElementById("drawer-close");
  const backdrop = document.getElementById("my-route-drawer");
  const listEl = document.getElementById("drawer-list");
  const copyBtn = document.getElementById("drawer-copy");
  const waBtn = document.getElementById("drawer-whatsapp");
  const clearBtn = document.getElementById("drawer-clear");

  openBtn?.addEventListener("click", () => setState({ drawerOpen: true }));
  closeBtn?.addEventListener("click", () => setState({ drawerOpen: false }));

  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) setState({ drawerOpen: false });
  });

  listEl?.addEventListener("click", (e) => {
    const up = e.target.closest("[data-move-up]");
    if (up) {
      moveMyRouteItem(Number(up.dataset.moveUp), -1);
      return;
    }

    const down = e.target.closest("[data-move-down]");
    if (down) {
      moveMyRouteItem(Number(down.dataset.moveDown), 1);
      return;
    }

    const rem = e.target.closest("[data-remove-place]");
    if (rem) {
      removeMyRouteItem(rem.dataset.removePlace);
    }
  });

  copyBtn?.addEventListener("click", async () => {
    const places = state.myRoute.map((id) => getPlaceById(id)).filter(Boolean);
    if (places.length === 0) {
      showToast("Agrega al menos una parada primero");
      return;
    }
    try {
      await copyText(buildRouteShareText(places));
      showToast("Enlace e itinerario copiados");
    } catch {
      showToast("No se pudo copiar automáticamente");
    }
  });

  waBtn?.addEventListener("click", () => {
    const places = state.myRoute.map((id) => getPlaceById(id)).filter(Boolean);
    if (places.length === 0) {
      showToast("Agrega al menos una parada primero");
      return;
    }
    window.open(getWhatsAppShareUrl(buildRouteShareText(places)), "_blank", "noopener");
  });

  clearBtn?.addEventListener("click", () => {
    if (state.myRoute.length === 0) return;
    clearMyRoute();
    showToast("Mi Ruta limpiada");
  });
}
