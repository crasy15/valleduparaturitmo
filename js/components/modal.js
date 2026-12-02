import { CATEGORIES } from "../../data/categories.js";
import { getPlaceById } from "../dataStore.js";
import { icon } from "../icons.js";
import { addToMyRoute, setState, state, toggleFavorite } from "../state.js";
import {
  bindImageFallbacks,
  escapeHtml,
  getBudgetLabel,
  getMapsUrl,
  getOpenStatus,
  getSchedule,
  renderPlaceImage,
  showToast
} from "../utils.js";

export function renderModal() {
  const backdrop = document.getElementById("place-modal");
  const body = document.getElementById("modal-content");
  if (!backdrop || !body) return;

  if (!state.selectedPlaceId) {
    backdrop.hidden = true;
    return;
  }

  const place = getPlaceById(state.selectedPlaceId);
  if (!place) {
    backdrop.hidden = true;
    return;
  }

  const cat = CATEGORIES[place.cat];
  const isFav = state.favorites.includes(place.id);
  const inRoute = state.myRoute.includes(place.id);
  const openStatus = getOpenStatus(place);

  body.innerHTML = `
    <div class="place-media" style="aspect-ratio: 16 / 9;">
      ${renderPlaceImage(place)}
    </div>
    <div class="modal-body">
      <div class="place-top-row">
        <span class="place-cat-text" style="color:${cat.color}">${escapeHtml(cat.label)}</span>
        <span class="status-pill status-${openStatus.state}">${escapeHtml(openStatus.label)}</span>
      </div>
      <h3>${escapeHtml(place.nombre)}</h3>
      <p style="margin:0;color:var(--muted);">${escapeHtml(place.resumen)}</p>

      <div class="modal-info-list">
        <div><strong>Horario:</strong> ${escapeHtml(getSchedule(place))}</div>
        <div><strong>Presupuesto estimado:</strong> ${escapeHtml(getBudgetLabel(place.presupuesto))}</div>
        <div><strong>Dirección:</strong> ${escapeHtml(place.direccion)}</div>
        <div><strong>Última revisión:</strong> ${escapeHtml(place.revision)}</div>
      </div>

      <div class="place-actions" style="border-top:none;padding-top:4px;flex-wrap:wrap;">
        <a class="btn btn-primary" href="${getMapsUrl(place.nombre)}" target="_blank" rel="noopener">
          ${icon("mapPin", 16)} Abrir en Google Maps
        </a>
        <button type="button" class="btn btn-ghost" data-modal-add="${escapeHtml(place.id)}">
          ${inRoute ? `${icon("check", 16)} Ya está en Mi Ruta` : `${icon("plus", 16)} Agregar a Mi Ruta`}
        </button>
        <button type="button" class="btn btn-outline" data-modal-fav="${escapeHtml(place.id)}">
          ${icon("heart", 16, isFav)} ${isFav ? "Favorito" : "Guardar"}
        </button>
      </div>
    </div>
  `;

  backdrop.hidden = false;
  bindImageFallbacks(body);
}

export function bindModalEvents() {
  const backdrop = document.getElementById("place-modal");
  const closeBtn = document.getElementById("modal-close");

  closeBtn?.addEventListener("click", () => setState({ selectedPlaceId: null }));

  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) {
      setState({ selectedPlaceId: null });
      return;
    }

    const addBtn = e.target.closest("[data-modal-add]");
    if (addBtn) {
      const id = addBtn.dataset.modalAdd;
      const added = addToMyRoute(id);
      if (added) {
        showToast("Agregado a Mi Ruta");
      } else {
        setState({ selectedPlaceId: null, drawerOpen: true });
      }
      return;
    }

    const favBtn = e.target.closest("[data-modal-fav]");
    if (favBtn) {
      const added = toggleFavorite(favBtn.dataset.modalFav);
      showToast(added ? "Guardado en favoritos" : "Quitado de favoritos");
    }
  });
}
