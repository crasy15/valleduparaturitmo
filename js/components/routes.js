import { CATEGORIES } from "../../data/categories.js";
import { getPlaceByName, getPlans } from "../dataStore.js";
import { icon } from "../icons.js";
import {
  loadRouteIntoMyRoute,
  setState,
  state,
  toggleStepDone
} from "../state.js";
import {
  copyText,
  escapeHtml,
  getMapsUrl,
  getSchedule,
  getShareRouteUrl,
  getWhatsAppShareUrl,
  showToast
} from "../utils.js";

export function renderRoutes() {
  const out = document.getElementById("rutas-out");
  if (!out) return;

  const plan = getPlans().find((p) => p.id === state.metaActual);

  if (!plan) {
    out.innerHTML = `
      <div class="empty-box">
        <span>Elige un plan arriba para ver rutas organizadas paso a paso.</span>
        <button type="button" class="btn btn-outline btn-sm" data-quick-plan="dia">
          ${icon("compass", 15)} Ver plan sugerido de día
        </button>
      </div>
    `;
    return;
  }

  if (plan.adulto && !state.adulto) {
    out.innerHTML = `
      <div class="notice-box">
        <span>Este plan incluye discotecas y es solo para mayores de 18 años. Activa la casilla arriba para desbloquearlo (no se guarda ningún dato).</span>
        <button type="button" class="btn btn-primary btn-sm" data-unlock-adult>
          Confirmar +18 y ver rutas
        </button>
      </div>
    `;
    return;
  }

  out.innerHTML = `<div class="routes-grid">${plan.rutas
    .map((ruta) => {
      const places = ruta.paradas
        .map((name) => getPlaceByName(name))
        .filter(Boolean);

      const doneCount = places.filter(
        (p) => state.checkedSteps[`${ruta.id}:${p.id}`]
      ).length;
      const total = places.length || 1;
      const pct = Math.round((doneCount / total) * 100);

      const waText = [
        `Valledupar a tu ritmo — ${ruta.titulo} (${ruta.duracion})`,
        ...places.map((p, idx) => `${idx + 1}. ${p.nombre}`),
        `Ver ruta: ${getShareRouteUrl(places.map((p) => p.id))}`
      ].join("\n");

      const stepsHtml = places
        .map((place) => {
          const cat = CATEGORIES[place.cat];
          const isDone = Boolean(state.checkedSteps[`${ruta.id}:${place.id}`]);
          return `
            <li class="route-step ${isDone ? "is-done" : ""}">
              <div class="step-header">
                <label class="step-check">
                  <input
                    type="checkbox"
                    data-step-route="${escapeHtml(ruta.id)}"
                    data-step-place="${escapeHtml(place.id)}"
                    ${isDone ? "checked" : ""}
                  >
                  <span class="step-title">${escapeHtml(place.nombre)}</span>
                </label>
              </div>
              <div class="step-details">${escapeHtml(cat.label)} · ${escapeHtml(getSchedule(place))}</div>
              <div class="step-details">Dirección: ${escapeHtml(place.direccion)} · Revisión: ${escapeHtml(place.revision)}</div>
              <div class="step-actions">
                <a class="link-map" href="${getMapsUrl(place.nombre)}" target="_blank" rel="noopener">
                  ${icon("mapPin", 14)} Cómo llegar
                </a>
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  data-open-place="${escapeHtml(place.id)}"
                >
                  Ver ficha
                </button>
              </div>
            </li>
          `;
        })
        .join("");

      return `
        <article class="route-card">
          <div class="route-head">
            <div>
              <h3>${escapeHtml(ruta.titulo)}</h3>
              <div class="route-meta">
                <span>${escapeHtml(ruta.duracion)}</span>
                <span>·</span>
                <span>${places.length} paradas</span>
              </div>
            </div>
          </div>

          <div class="route-progress-wrap">
            <div class="route-progress-label">
              <span>Progreso del recorrido</span>
              <span>${doneCount}/${places.length}</span>
            </div>
            <div class="route-progress-bar">
              <div class="route-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <ol class="route-steps">${stepsHtml}</ol>

          <div class="route-footer">
            <span class="route-note">${escapeHtml(ruta.nota)}</span>
            <div class="route-actions">
              <a
                class="btn btn-outline btn-sm"
                href="${getWhatsAppShareUrl(waText)}"
                target="_blank"
                rel="noopener"
              >
                WhatsApp
              </a>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                data-copy-route="${escapeHtml(ruta.id)}"
              >
                ${icon("share", 14)} Copiar
              </button>
              <button
                type="button"
                class="btn btn-primary btn-sm"
                data-customize-route="${escapeHtml(ruta.id)}"
              >
                ${icon("route", 14)} Usar en Mi Ruta
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("")}</div>`;
}

export function bindRoutesEvents() {
  const out = document.getElementById("rutas-out");
  if (!out) return;

  out.addEventListener("change", (e) => {
    const cb = e.target.closest("input[data-step-route]");
    if (!cb) return;
    toggleStepDone(cb.dataset.stepRoute, cb.dataset.stepPlace);
  });

  out.addEventListener("click", async (e) => {
    const quick = e.target.closest("[data-quick-plan]");
    if (quick) {
      setState({ metaActual: quick.dataset.quickPlan });
      return;
    }

    const unlock = e.target.closest("[data-unlock-adult]");
    if (unlock) {
      const adultCheckbox = document.getElementById("adulto");
      if (adultCheckbox) adultCheckbox.checked = true;
      setState({ adulto: true });
      return;
    }

    const openPlace = e.target.closest("[data-open-place]");
    if (openPlace) {
      setState({ selectedPlaceId: openPlace.dataset.openPlace });
      return;
    }

    const customBtn = e.target.closest("[data-customize-route]");
    if (customBtn) {
      const routeId = customBtn.dataset.customizeRoute;
      const plan = getPlans().find((p) => p.id === state.metaActual);
      const ruta = plan?.rutas.find((r) => r.id === routeId);
      if (!ruta) return;
      const ids = ruta.paradas
        .map((n) => getPlaceByName(n)?.id)
        .filter(Boolean);
      loadRouteIntoMyRoute(ids);
      showToast(`Ruta "${ruta.titulo}" cargada en Mi Ruta`);
      return;
    }

    const copyBtn = e.target.closest("[data-copy-route]");
    if (copyBtn) {
      const routeId = copyBtn.dataset.copyRoute;
      const plan = getPlans().find((p) => p.id === state.metaActual);
      const ruta = plan?.rutas.find((r) => r.id === routeId);
      if (!ruta) return;
      const places = ruta.paradas.map((n) => getPlaceByName(n)).filter(Boolean);
      const text = [
        `Valledupar a tu ritmo — ${ruta.titulo} (${ruta.duracion})`,
        ...places.map((p, idx) => `${idx + 1}. ${p.nombre}`),
        `Enlace directo: ${getShareRouteUrl(places.map((p) => p.id))}`
      ].join("\n");
      try {
        await copyText(text);
        showToast("Itinerario y enlace copiados");
      } catch {
        showToast("No se pudo copiar automáticamente");
      }
    }
  });
}
