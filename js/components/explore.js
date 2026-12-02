import { CATEGORIES } from "../../data/categories.js";
import { getPlaceById, getPlaces } from "../dataStore.js";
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

function getVisiblePlaces() {
  const q = state.searchQuery.trim().toLowerCase();

  let list = getPlaces().filter((place) => {
    if (!state.adulto && place.cat === "disco") return false;

    if (state.catActual === "favoritos") {
      if (!state.favorites.includes(place.id)) return false;
    } else if (state.catActual !== "todos" && place.cat !== state.catActual) {
      return false;
    }

    if (state.timeFilter !== "todos" && place.tiempo !== state.timeFilter) {
      return false;
    }

    if (state.budgetFilter !== "todos" && place.presupuesto !== state.budgetFilter) {
      return false;
    }

    if (state.onlyOpenNow) {
      const status = getOpenStatus(place);
      if (status.state !== "open") return false;
    }

    if (q) {
      const catLabel = CATEGORIES[place.cat]?.label.toLowerCase() || "";
      const haystack = `${place.nombre} ${place.resumen} ${catLabel}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (state.sortBy === "az") {
    list = [...list].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  } else if (state.sortBy === "cat") {
    list = [...list].sort((a, b) => a.cat.localeCompare(b.cat, "es"));
  }

  return list;
}

export function renderChips() {
  const container = document.getElementById("chips");
  if (!container) return;

  const baseVisible = getPlaces().filter((p) => state.adulto || p.cat !== "disco");
  const favCount = baseVisible.filter((p) => state.favorites.includes(p.id)).length;

  const chips = [
    { id: "todos", label: "Todos", count: baseVisible.length },
    ...Object.values(CATEGORIES).map((c) => ({
      id: c.id,
      label: c.label,
      count: baseVisible.filter((p) => p.cat === c.id).length
    })),
    { id: "favoritos", label: "Favoritos", count: favCount }
  ];

  container.innerHTML = chips
    .map(
      (chip) => `
      <button
        type="button"
        class="chip"
        data-cat="${escapeHtml(chip.id)}"
        aria-pressed="${state.catActual === chip.id}"
      >
        <span>${escapeHtml(chip.label)}</span>
        <span class="chip-count">${chip.count}</span>
      </button>
    `
    )
    .join("");
}

export function renderExploreGrid() {
  const grid = document.getElementById("grid");
  const sub = document.getElementById("explorar-sub");
  const aviso = document.getElementById("aviso-edad");
  if (!grid) return;

  const list = getVisiblePlaces();

  if (aviso) {
    aviso.hidden = !(!state.adulto && (state.catActual === "disco" || state.catActual === "todos"));
  }

  if (sub) {
    sub.textContent = `${list.length} ${list.length === 1 ? "lugar" : "lugares"} disponibles. Cada ficha mostrará la fecha de última revisión cuando esté verificada.`;
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-box" style="grid-column: 1 / -1;">
        <span>No encontramos lugares con esa combinación de filtros.</span>
        <button type="button" class="btn btn-outline btn-sm" data-reset-explore>
          Limpiar filtros
        </button>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((place) => {
      const cat = CATEGORIES[place.cat];
      const isFav = state.favorites.includes(place.id);
      const inRoute = state.myRoute.includes(place.id);
      const openStatus = getOpenStatus(place);

      return `
        <article class="place-card">
          <div class="place-media">
            ${renderPlaceImage(place)}
            <button
              type="button"
              class="place-fav-btn ${isFav ? "is-fav" : ""}"
              data-fav-id="${escapeHtml(place.id)}"
              aria-label="${isFav ? "Quitar de favoritos" : "Guardar en favoritos"}"
              aria-pressed="${isFav}"
            >
              ${icon("heart", 17, isFav)}
            </button>
          </div>

          <div class="place-body">
            <div class="place-top-row">
              <span class="place-cat-text" style="color:${cat.color}">${escapeHtml(cat.label)}</span>
              <span class="status-pill status-${openStatus.state}">${escapeHtml(openStatus.label)}</span>
            </div>
            <h3>${escapeHtml(place.nombre)}</h3>
            <p class="place-summary">${escapeHtml(place.resumen)}</p>

            <div class="place-meta-info">
              <span>${escapeHtml(getBudgetLabel(place.presupuesto))} · ${escapeHtml(getSchedule(place))}</span>
              <span>Dirección: ${escapeHtml(place.direccion)} · Revisión: ${escapeHtml(place.revision)}</span>
            </div>

            <div class="place-actions">
              <button
                type="button"
                class="btn btn-outline btn-sm"
                data-open-place="${escapeHtml(place.id)}"
              >
                Ver ficha
              </button>
              <button
                type="button"
                class="btn ${inRoute ? "btn-ghost" : "btn-primary"} btn-sm"
                data-add-route="${escapeHtml(place.id)}"
              >
                ${inRoute ? `${icon("check", 14)} En Mi Ruta` : `${icon("plus", 14)} Mi Ruta`}
              </button>
              <a
                class="link-map"
                style="margin-left:auto"
                href="${getMapsUrl(place.nombre)}"
                target="_blank"
                rel="noopener"
                aria-label="Cómo llegar a ${escapeHtml(place.nombre)}"
              >
                ${icon("externalLink", 15)}
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  bindImageFallbacks(grid);
}

export function bindExploreEvents() {
  const chips = document.getElementById("chips");
  const grid = document.getElementById("grid");
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const sortSelect = document.getElementById("sort-select");
  const timeSelect = document.getElementById("time-filter");
  const budgetSelect = document.getElementById("budget-filter");
  const openNowToggle = document.getElementById("open-now-toggle");

  chips?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    setState({ catActual: btn.dataset.cat });
  });

  searchInput?.addEventListener("input", (e) => {
    const value = e.target.value;
    if (searchClear) searchClear.hidden = value.length === 0;
    setState({ searchQuery: value });
  });

  searchClear?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    searchClear.hidden = true;
    setState({ searchQuery: "" });
    searchInput?.focus();
  });

  sortSelect?.addEventListener("change", (e) => setState({ sortBy: e.target.value }));
  timeSelect?.addEventListener("change", (e) => setState({ timeFilter: e.target.value }));
  budgetSelect?.addEventListener("change", (e) => setState({ budgetFilter: e.target.value }));
  openNowToggle?.addEventListener("change", (e) => setState({ onlyOpenNow: e.target.checked }));

  grid?.addEventListener("click", (e) => {
    const resetBtn = e.target.closest("[data-reset-explore]");
    if (resetBtn) {
      if (searchInput) searchInput.value = "";
      if (searchClear) searchClear.hidden = true;
      if (timeSelect) timeSelect.value = "todos";
      if (budgetSelect) budgetSelect.value = "todos";
      if (openNowToggle) openNowToggle.checked = false;
      setState({
        catActual: "todos",
        searchQuery: "",
        timeFilter: "todos",
        budgetFilter: "todos",
        onlyOpenNow: false
      });
      return;
    }

    const favBtn = e.target.closest("[data-fav-id]");
    if (favBtn) {
      const added = toggleFavorite(favBtn.dataset.favId);
      const place = getPlaceById(favBtn.dataset.favId);
      showToast(added ? `Guardado en favoritos: ${place?.nombre || ""}` : "Quitado de favoritos");
      return;
    }

    const addBtn = e.target.closest("[data-add-route]");
    if (addBtn) {
      const id = addBtn.dataset.addRoute;
      const place = getPlaceById(id);
      const added = addToMyRoute(id);
      if (added) {
        showToast(`Agregado a Mi Ruta: ${place?.nombre || ""}`);
      } else {
        setState({ drawerOpen: true });
      }
      return;
    }

    const openBtn = e.target.closest("[data-open-place]");
    if (openBtn) {
      setState({ selectedPlaceId: openBtn.dataset.openPlace });
    }
  });
}
