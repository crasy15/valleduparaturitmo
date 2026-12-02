import { CATEGORIES } from "../../data/categories.js";
import { getPlaceById, getPlaces } from "../dataStore.js";
import { addToMyRoute, setState, state } from "../state.js";
import { escapeHtml, getOpenStatus, showToast } from "../utils.js";

let mapInstance = null;
let markersLayer = null;
let routeLine = null;
let mapMode = "all"; // "all" | "route"

export function initMap() {
  const el = document.getElementById("valledupar-map");
  if (!el || typeof window.L === "undefined") {
    if (el) {
      el.innerHTML = `<div class="empty-box" style="height:100%;justify-content:center;">No se pudo cargar el mapa interactivo (verifica tu conexión).</div>`;
    }
    return;
  }

  mapInstance = window.L.map(el, { scrollWheelZoom: false }).setView([10.483, -73.253], 13);

  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
    maxZoom: 18
  }).addTo(mapInstance);

  markersLayer = window.L.layerGroup().addTo(mapInstance);

  // Delegar clics dentro de los popups de Leaflet
  el.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-map-open]");
    if (openBtn) {
      setState({ selectedPlaceId: openBtn.dataset.mapOpen });
      return;
    }
    const addBtn = e.target.closest("[data-map-add]");
    if (addBtn) {
      const id = addBtn.dataset.mapAdd;
      const place = getPlaceById(id);
      const added = addToMyRoute(id);
      showToast(added ? `Agregado a Mi Ruta: ${place?.nombre || ""}` : "Ya está en Mi Ruta");
    }
  });

  bindMapModeButtons();
  renderMap();
}

function bindMapModeButtons() {
  const allBtn = document.getElementById("map-mode-all");
  const routeBtn = document.getElementById("map-mode-route");

  allBtn?.addEventListener("click", () => {
    mapMode = "all";
    allBtn.setAttribute("aria-pressed", "true");
    routeBtn?.setAttribute("aria-pressed", "false");
    renderMap();
  });

  routeBtn?.addEventListener("click", () => {
    mapMode = "route";
    routeBtn.setAttribute("aria-pressed", "true");
    allBtn?.setAttribute("aria-pressed", "false");
    renderMap();
  });
}

export function renderMap() {
  if (!mapInstance || !markersLayer || typeof window.L === "undefined") return;

  markersLayer.clearLayers();
  if (routeLine) {
    mapInstance.removeLayer(routeLine);
    routeLine = null;
  }

  const hintEl = document.getElementById("map-hint");

  let placesToShow = [];
  if (mapMode === "route") {
    placesToShow = state.myRoute.map((id) => getPlaceById(id)).filter(Boolean);
    if (hintEl) {
      hintEl.textContent =
        placesToShow.length > 0
          ? `Mostrando tu ruta personalizada (${placesToShow.length} paradas).`
          : "Tu Mi Ruta está vacía. Agrega paradas o cambia a 'Todos los lugares'.";
    }
  } else {
    placesToShow = getPlaces().filter((p) => {
      if (!state.adulto && p.cat === "disco") return false;
      if (state.catActual !== "todos" && state.catActual !== "favoritos" && p.cat !== state.catActual) {
        return false;
      }
      return true;
    });
    if (hintEl) {
      hintEl.textContent = "Ubicaciones referenciales en Valledupar. Haz clic en cualquier punto para ver su ficha o sumarlo a Mi Ruta.";
    }
  }

  const latLngs = [];

  placesToShow.forEach((place, idx) => {
    if (!place.coords) return;
    const cat = CATEGORIES[place.cat];
    const status = getOpenStatus(place);
    latLngs.push(place.coords);

    const marker = window.L.circleMarker(place.coords, {
      radius: mapMode === "route" ? 9 : 7,
      color: "#FFFDF9",
      weight: 2,
      fillColor: cat.color,
      fillOpacity: 0.92
    });

    const titlePrefix = mapMode === "route" ? `${idx + 1}. ` : "";
    const popupHtml = `
      <div style="min-width:190px;font-family:'DM Sans',sans-serif;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:${cat.color};margin-bottom:2px;">
          ${escapeHtml(cat.label)}
        </div>
        <div style="font-weight:700;font-size:14px;margin-bottom:4px;color:#1F1E1A;">
          ${escapeHtml(titlePrefix + place.nombre)}
        </div>
        <div style="font-size:12px;color:#625D52;margin-bottom:8px;">
          ${escapeHtml(status.label)}
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" data-map-open="${escapeHtml(place.id)}" style="padding:4px 8px;border:1px solid #C9BFA9;background:#FFFDF9;border-radius:5px;cursor:pointer;font-size:12px;font-weight:600;">
            Ver ficha
          </button>
          <button type="button" data-map-add="${escapeHtml(place.id)}" style="padding:4px 8px;border:none;background:#173F35;color:#FFFDF9;border-radius:5px;cursor:pointer;font-size:12px;font-weight:600;">
            + Mi Ruta
          </button>
        </div>
      </div>
    `;

    marker.bindPopup(popupHtml);
    marker.addTo(markersLayer);
  });

  if (mapMode === "route" && latLngs.length > 1) {
    routeLine = window.L.polyline(latLngs, {
      color: "#B84A27",
      weight: 3,
      dashArray: "6, 6"
    }).addTo(mapInstance);
    mapInstance.fitBounds(routeLine.getBounds(), { padding: [32, 32] });
  }
}
