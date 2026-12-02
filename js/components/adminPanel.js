import { CATEGORIES } from "../../data/categories.js";
import { isAdminAuthenticated, loginAdmin, logoutAdmin } from "../auth.js";
import {
  deleteDaytrip,
  deletePlace,
  deletePlan,
  exportAllDataJson,
  getDaytrips,
  getGuideData,
  getPlaces,
  getPlans,
  getSiteConfig,
  importAllDataJson,
  resetAllData,
  updateGuideSection,
  updateSiteConfig,
  upsertDaytrip,
  upsertPlace,
  upsertPlan
} from "../dataStore.js";
import { escapeHtml, showToast, slugify } from "../utils.js";

let adminOpen = false;
let activeTab = "places"; // "places" | "plans" | "daytrips" | "guide" | "site"
let editingPlaceId = null;
let editingPlanId = null;
let editingRoutePlanId = null;
let editingRouteId = null;
let editingDaytripId = null;
let activeGuideKey = "dishes";
let editingGuideIndex = null;

const GUIDE_SCHEMAS = {
  dishes: {
    label: "Platos típicos",
    fields: [
      { key: "nombre", label: "Nombre del plato" },
      { key: "momento", label: "Momento (ej. Almuerzo)" },
      { key: "descripcion", label: "Descripción", type: "textarea" }
    ]
  },
  zones: {
    label: "Zonas de la ciudad",
    fields: [
      { key: "nombre", label: "Nombre de la zona" },
      { key: "referencia", label: "Referencia" },
      { key: "ambiente", label: "Ambiente", type: "textarea" },
      { key: "lugares", label: "Lugares (separados por coma)", type: "csv" }
    ]
  },
  airs: {
    label: "Aires vallenatos",
    fields: [
      { key: "nombre", label: "Nombre del aire" },
      { key: "ritmo", label: "Ritmo" },
      { key: "descripcion", label: "Descripción", type: "textarea" }
    ]
  },
  dates: {
    label: "Fechas clave",
    fields: [
      { key: "evento", label: "Evento" },
      { key: "fecha", label: "Fecha" },
      { key: "nota", label: "Nota", type: "textarea" }
    ]
  },
  souvenirs: {
    label: "Recuerdos auténticos",
    fields: [
      { key: "objeto", label: "Objeto" },
      { key: "detalle", label: "Detalle", type: "textarea" }
    ]
  },
  tips: {
    label: "Datos útiles",
    fields: [
      { key: "titulo", label: "Título" },
      { key: "detalle", label: "Detalle", type: "textarea" }
    ]
  },
  emergency: {
    label: "Emergencias y transporte",
    fields: [
      { key: "titulo", label: "Título" },
      { key: "valor", label: "Dato / Número" },
      { key: "detalle", label: "Detalle", type: "textarea" }
    ]
  },
  faqs: {
    label: "Preguntas frecuentes",
    fields: [
      { key: "pregunta", label: "Pregunta" },
      { key: "respuesta", label: "Respuesta", type: "textarea" }
    ]
  }
};

export function openAdminPanel() {
  adminOpen = true;
  renderAdminPanel();
}

export function closeAdminPanel() {
  adminOpen = false;
  renderAdminPanel();
}

export function renderAdminPanel() {
  const backdrop = document.getElementById("admin-modal");
  const body = document.getElementById("admin-body");
  if (!backdrop || !body) return;

  backdrop.hidden = !adminOpen;
  if (!adminOpen) return;

  if (!isAdminAuthenticated()) {
    body.innerHTML = `
      <form id="admin-login-form" class="admin-form admin-login-box">
        <h4>Acceso privado del propietario</h4>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">
          Ingresa tu usuario y clave de administrador para editar los lugares, rutas y textos de la página.
        </p>
        <label style="display:block;margin-bottom:10px;">
          Usuario
          <input type="text" name="username" autocomplete="username" required placeholder="Usuario">
        </label>
        <label style="display:block;margin-bottom:12px;">
          Clave
          <input type="password" name="password" autocomplete="current-password" required placeholder="Clave">
        </label>
        <div id="admin-login-error" class="admin-login-error" hidden>
          Usuario o clave incorrectos.
        </div>
        <div class="admin-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Entrar al panel</button>
          <button type="button" class="btn btn-outline btn-sm" id="admin-login-cancel">Cancelar</button>
        </div>
      </form>
    `;
    return;
  }

  const tabs = [
    { id: "places", label: `Lugares (${getPlaces().length})` },
    { id: "plans", label: `Planes y rutas (${getPlans().length})` },
    { id: "daytrips", label: `Escapadas (${getDaytrips().length})` },
    { id: "guide", label: "Guía y cultura" },
    { id: "site", label: "Textos y respaldo" }
  ];

  const tabsHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="chip" data-admin-tab="${t.id}" aria-pressed="${activeTab === t.id}">${escapeHtml(t.label)}</button>`
    )
    .join("");

  let contentHtml = "";
  if (activeTab === "places") contentHtml = renderPlacesTab();
  else if (activeTab === "plans") contentHtml = renderPlansTab();
  else if (activeTab === "daytrips") contentHtml = renderDaytripsTab();
  else if (activeTab === "guide") contentHtml = renderGuideTab();
  else contentHtml = renderSiteTab();

  body.innerHTML = `
    <div class="admin-topbar">
      <div class="admin-tabs">${tabsHtml}</div>
      <button type="button" class="btn btn-outline btn-sm" id="admin-logout">Cerrar sesión</button>
    </div>
    <div class="admin-content">${contentHtml}</div>
  `;
}

function renderPlacesTab() {
  const places = getPlaces();
  const editing = editingPlaceId === "__new__" ? {} : places.find((p) => p.id === editingPlaceId);

  const formHtml = editing
    ? `
      <form id="admin-place-form" class="admin-form">
        <h4>${editingPlaceId === "__new__" ? "Agregar nuevo lugar" : `Editando: ${escapeHtml(editing.nombre)}`}</h4>
        <div class="admin-form-grid">
          <label>Nombre*<input name="nombre" required value="${escapeHtml(editing.nombre || "")}"></label>
          <label>Categoría
            <select name="cat">
              ${Object.values(CATEGORIES)
                .map((c) => `<option value="${c.id}" ${editing.cat === c.id ? "selected" : ""}>${escapeHtml(c.label)}</option>`)
                .join("")}
            </select>
          </label>
          <label>Horario<input name="horario" placeholder="ej. 8:00 a. m. – 6:00 p. m." value="${escapeHtml(editing.horario || "")}"></label>
          <label>Dirección<input name="direccion" value="${escapeHtml(editing.direccion || "por verificar")}"></label>
          <label>Última revisión<input name="revision" value="${escapeHtml(editing.revision || "pendiente")}"></label>
          <label>Tiempo sugerido
            <select name="tiempo">
              <option value="1-2h" ${editing.tiempo === "1-2h" ? "selected" : ""}>1 a 2 horas</option>
              <option value="medio-dia" ${editing.tiempo === "medio-dia" ? "selected" : ""}>Medio día</option>
              <option value="noche" ${editing.tiempo === "noche" ? "selected" : ""}>Plan de noche</option>
            </select>
          </label>
          <label>Presupuesto
            <select name="presupuesto">
              <option value="libre" ${editing.presupuesto === "libre" ? "selected" : ""}>Acceso libre</option>
              <option value="$" ${editing.presupuesto === "$" ? "selected" : ""}>$ Económico</option>
              <option value="$$" ${editing.presupuesto === "$$" ? "selected" : ""}>$$ Moderado</option>
              <option value="$$$" ${editing.presupuesto === "$$$" ? "selected" : ""}>$$$ Noche / alto</option>
            </select>
          </label>
          <label>Imagen (ruta)<input name="img" placeholder="img/mi-lugar.jpg" value="${escapeHtml(editing.img || "")}"></label>
          <label>Latitud<input name="lat" type="number" step="any" value="${editing.coords?.[0] ?? 10.4748}"></label>
          <label>Longitud<input name="lng" type="number" step="any" value="${editing.coords?.[1] ?? -73.2435}"></label>
        </div>
        <label style="margin-top:8px;display:block;">Resumen / descripción
          <textarea name="resumen" rows="2">${escapeHtml(editing.resumen || "")}</textarea>
        </label>
        <div class="admin-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Guardar lugar</button>
          <button type="button" class="btn btn-outline btn-sm" data-cancel-place>Cancelar</button>
        </div>
      </form>
    `
    : `<button type="button" class="btn btn-primary btn-sm" data-new-place>+ Agregar lugar</button>`;

  const listHtml = places
    .map(
      (p) => `
      <div class="admin-row">
        <div>
          <strong>${escapeHtml(p.nombre)}</strong>
          <div class="admin-row-sub">${escapeHtml(CATEGORIES[p.cat]?.label || p.cat)} · ${escapeHtml(p.direccion)} · Rev: ${escapeHtml(p.revision)}</div>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edit-place="${escapeHtml(p.id)}">Editar</button>
          <button type="button" class="btn btn-outline btn-sm" data-del-place="${escapeHtml(p.id)}">Eliminar</button>
        </div>
      </div>
    `
    )
    .join("");

  return `${formHtml}<div class="admin-list">${listHtml}</div>`;
}

function renderPlansTab() {
  const plans = getPlans();
  const editingPlan = editingPlanId === "__new__" ? {} : plans.find((p) => p.id === editingPlanId);

  const planForm = editingPlan
    ? `
      <form id="admin-plan-form" class="admin-form">
        <h4>${editingPlanId === "__new__" ? "Nuevo plan" : `Editando plan: ${escapeHtml(editingPlan.titulo)}`}</h4>
        <div class="admin-form-grid">
          <label>Título*<input name="titulo" required value="${escapeHtml(editingPlan.titulo || "")}"></label>
          <label>Subtítulo<input name="subtitulo" value="${escapeHtml(editingPlan.subtitulo || "")}"></label>
          <label>Momento<input name="momento" value="${escapeHtml(editingPlan.momento || "De día")}"></label>
          <label>Ícono
            <select name="icon">
              ${["sun", "landmark", "utensils", "music", "coffee", "compass"]
                .map((ic) => `<option value="${ic}" ${editingPlan.icon === ic ? "selected" : ""}>${ic}</option>`)
                .join("")}
            </select>
          </label>
          <label style="flex-direction:row;align-items:center;gap:8px;">
            <input type="checkbox" name="adulto" ${editingPlan.adulto ? "checked" : ""}> Solo +18 años
          </label>
        </div>
        <div class="admin-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Guardar plan</button>
          <button type="button" class="btn btn-outline btn-sm" data-cancel-plan>Cancelar</button>
        </div>
      </form>
    `
    : `<button type="button" class="btn btn-primary btn-sm" data-new-plan>+ Agregar plan</button>`;

  let routeForm = "";
  if (editingRoutePlanId) {
    const targetPlan = plans.find((p) => p.id === editingRoutePlanId);
    const r =
      editingRouteId === "__new__"
        ? {}
        : targetPlan?.rutas.find((x) => x.id === editingRouteId) || {};
    routeForm = `
      <form id="admin-route-form" class="admin-form">
        <h4>${editingRouteId === "__new__" ? `Nueva ruta en "${escapeHtml(targetPlan?.titulo || "")}"` : `Editando ruta: ${escapeHtml(r.titulo)}`}</h4>
        <div class="admin-form-grid">
          <label>Título de ruta*<input name="titulo" required value="${escapeHtml(r.titulo || "")}"></label>
          <label>Duración<input name="duracion" value="${escapeHtml(r.duracion || "Medio día")}"></label>
        </div>
        <label style="margin-top:8px;display:block;">Paradas (nombres exactos separados por coma)
          <textarea name="paradas" rows="2">${escapeHtml((r.paradas || []).join(", "))}</textarea>
        </label>
        <label style="margin-top:8px;display:block;">Nota
          <input name="nota" value="${escapeHtml(r.nota || "")}">
        </label>
        <div class="admin-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Guardar ruta</button>
          <button type="button" class="btn btn-outline btn-sm" data-cancel-route>Cancelar</button>
        </div>
      </form>
    `;
  }

  const plansList = plans
    .map(
      (p) => `
      <div class="admin-card-group">
        <div class="admin-row">
          <div>
            <strong>${escapeHtml(p.titulo)}</strong>
            <div class="admin-row-sub">${escapeHtml(p.subtitulo)} · ${p.rutas.length} rutas ${p.adulto ? "· +18" : ""}</div>
          </div>
          <div class="admin-row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-new-route="${escapeHtml(p.id)}">+ Ruta</button>
            <button type="button" class="btn btn-outline btn-sm" data-edit-plan="${escapeHtml(p.id)}">Editar</button>
            <button type="button" class="btn btn-outline btn-sm" data-del-plan="${escapeHtml(p.id)}">Eliminar</button>
          </div>
        </div>
        <div class="admin-sublist">
          ${p.rutas
            .map(
              (r) => `
            <div class="admin-row">
              <div>
                <strong>${escapeHtml(r.titulo)}</strong> (${escapeHtml(r.duracion)})
                <div class="admin-row-sub">${escapeHtml(r.paradas.join(" → "))}</div>
              </div>
              <div class="admin-row-actions">
                <button type="button" class="btn btn-outline btn-sm" data-edit-route="${escapeHtml(p.id)}:${escapeHtml(r.id)}">Editar</button>
                <button type="button" class="btn btn-outline btn-sm" data-del-route="${escapeHtml(p.id)}:${escapeHtml(r.id)}">Eliminar</button>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `
    )
    .join("");

  return `${planForm}${routeForm}<div class="admin-list">${plansList}</div>`;
}

function renderDaytripsTab() {
  const trips = getDaytrips();
  const editing = editingDaytripId === "__new__" ? {} : trips.find((d) => d.id === editingDaytripId);

  const formHtml = editing
    ? `
      <form id="admin-daytrip-form" class="admin-form">
        <h4>${editingDaytripId === "__new__" ? "Nueva escapada" : `Editando: ${escapeHtml(editing.nombre)}`}</h4>
        <div class="admin-form-grid">
          <label>Nombre*<input name="nombre" required value="${escapeHtml(editing.nombre || "")}"></label>
          <label>Tiempo de viaje<input name="tiempo" value="${escapeHtml(editing.tiempo || "Por verificar")}"></label>
          <label>Transporte<input name="transporte" value="${escapeHtml(editing.transporte || "Por verificar")}"></label>
        </div>
        <label style="margin-top:8px;display:block;">Enfoque / descripción
          <textarea name="enfoque" rows="2">${escapeHtml(editing.enfoque || "")}</textarea>
        </label>
        <label style="margin-top:8px;display:block;">Consejo / tip
          <input name="consejo" value="${escapeHtml(editing.consejo || "")}">
        </label>
        <div class="admin-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Guardar escapada</button>
          <button type="button" class="btn btn-outline btn-sm" data-cancel-daytrip>Cancelar</button>
        </div>
      </form>
    `
    : `<button type="button" class="btn btn-primary btn-sm" data-new-daytrip>+ Agregar escapada</button>`;

  const listHtml = trips
    .map(
      (t) => `
      <div class="admin-row">
        <div>
          <strong>${escapeHtml(t.nombre)}</strong>
          <div class="admin-row-sub">Viaje: ${escapeHtml(t.tiempo)} · Transporte: ${escapeHtml(t.transporte)}</div>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edit-daytrip="${escapeHtml(t.id)}">Editar</button>
          <button type="button" class="btn btn-outline btn-sm" data-del-daytrip="${escapeHtml(t.id)}">Eliminar</button>
        </div>
      </div>
    `
    )
    .join("");

  return `${formHtml}<div class="admin-list">${listHtml}</div>`;
}

function renderGuideTab() {
  const guide = getGuideData();
  const schema = GUIDE_SCHEMAS[activeGuideKey];
  const items = guide[activeGuideKey] || [];

  const selectorHtml = `
    <div class="admin-guide-bar">
      <label style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:0.88rem;">
        Sección a editar:
        <select id="admin-guide-select" class="sort-select">
          ${Object.entries(GUIDE_SCHEMAS)
            .map(([k, s]) => `<option value="${k}" ${activeGuideKey === k ? "selected" : ""}>${escapeHtml(s.label)} (${(guide[k] || []).length})</option>`)
            .join("")}
        </select>
      </label>
      <button type="button" class="btn btn-primary btn-sm" data-new-guide>+ Agregar elemento</button>
    </div>
  `;

  let formHtml = "";
  if (editingGuideIndex !== null) {
    const current = editingGuideIndex === "__new__" ? {} : items[editingGuideIndex] || {};
    formHtml = `
      <form id="admin-guide-form" class="admin-form">
        <h4>${editingGuideIndex === "__new__" ? `Agregar a ${schema.label}` : `Editando elemento de ${schema.label}`}</h4>
        ${schema.fields
          .map((f) => {
            const rawVal = f.type === "csv" ? (current[f.key] || []).join(", ") : current[f.key] || "";
            if (f.type === "textarea" || f.type === "csv") {
              return `<label style="display:block;margin-top:8px;">${escapeHtml(f.label)}<textarea name="${f.key}" rows="2">${escapeHtml(rawVal)}</textarea></label>`;
            }
            return `<label style="display:block;margin-top:8px;">${escapeHtml(f.label)}<input name="${f.key}" value="${escapeHtml(rawVal)}"></label>`;
          })
          .join("")}
        <div class="admin-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Guardar</button>
          <button type="button" class="btn btn-outline btn-sm" data-cancel-guide>Cancelar</button>
        </div>
      </form>
    `;
  }

  const listHtml = items
    .map((item, idx) => {
      const title = item.nombre || item.titulo || item.evento || item.objeto || item.pregunta || `Elemento ${idx + 1}`;
      const sub = item.descripcion || item.detalle || item.ambiente || item.respuesta || item.nota || "";
      return `
        <div class="admin-row">
          <div style="min-width:0;">
            <strong>${escapeHtml(title)}</strong>
            <div class="admin-row-sub">${escapeHtml(sub)}</div>
          </div>
          <div class="admin-row-actions">
            <button type="button" class="btn btn-outline btn-sm" data-edit-guide="${idx}">Editar</button>
            <button type="button" class="btn btn-outline btn-sm" data-del-guide="${idx}">Eliminar</button>
          </div>
        </div>
      `;
    })
    .join("");

  return `${selectorHtml}${formHtml}<div class="admin-list">${listHtml}</div>`;
}

function renderSiteTab() {
  const site = getSiteConfig();
  return `
    <form id="admin-site-form" class="admin-form">
      <h4>Textos principales de la página</h4>
      <div class="admin-form-grid">
        <label>Nombre del sitio<input name="brandTitle" value="${escapeHtml(site.brandTitle)}"></label>
        <label>Subtítulo marca<input name="brandSub" value="${escapeHtml(site.brandSub)}"></label>
        <label>Antetítulo portada<input name="heroKicker" value="${escapeHtml(site.heroKicker)}"></label>
        <label>Título principal<input name="heroTitle" value="${escapeHtml(site.heroTitle)}"></label>
      </div>
      <label style="display:block;margin-top:8px;">Descripción de portada
        <textarea name="heroLead" rows="2">${escapeHtml(site.heroLead)}</textarea>
      </label>
      <label style="display:block;margin-top:8px;">Pie de foto portada
        <input name="heroPhotoCaption" value="${escapeHtml(site.heroPhotoCaption)}">
      </label>
      <label style="display:block;margin-top:8px;">Nota del pie de página
        <textarea name="footerNote" rows="2">${escapeHtml(site.footerNote)}</textarea>
      </label>
      <div class="admin-form-actions">
        <button type="submit" class="btn btn-primary btn-sm">Guardar textos</button>
      </div>
    </form>

    <div class="admin-form" style="margin-top:14px;">
      <h4>Respaldo e importación de datos</h4>
      <p style="margin:0 0 10px;font-size:0.85rem;color:var(--muted);">
        Todos los cambios se guardan automáticamente en este navegador. Puedes exportar un archivo JSON para respaldar o compartir tu configuración.
      </p>
      <div class="admin-form-actions">
        <button type="button" class="btn btn-primary btn-sm" id="admin-export-json">Exportar JSON</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          Importar JSON
          <input type="file" id="admin-import-json" accept="application/json" hidden>
        </label>
        <button type="button" class="btn btn-outline btn-sm" id="admin-reset-all" style="color:var(--danger);border-color:var(--danger);">
          Restaurar valores originales
        </button>
      </div>
    </div>
  `;
}

export function bindAdminEvents() {
  const openBtn = document.getElementById("open-admin");
  const closeBtn = document.getElementById("admin-close");
  const backdrop = document.getElementById("admin-modal");

  openBtn?.addEventListener("click", openAdminPanel);
  closeBtn?.addEventListener("click", closeAdminPanel);

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "1") {
      openAdminPanel();
    }
  } catch {
    // Ignorar
  }

  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest("#admin-login-cancel")) {
      closeAdminPanel();
      return;
    }

    if (e.target.closest("#admin-logout")) {
      logoutAdmin();
      showToast("Sesión cerrada");
      renderAdminPanel();
      return;
    }

    if (!isAdminAuthenticated()) return;

    const tabBtn = e.target.closest("[data-admin-tab]");
    if (tabBtn) {
      activeTab = tabBtn.dataset.adminTab;
      renderAdminPanel();
      return;
    }

    // Lugares
    if (e.target.closest("[data-new-place]")) { editingPlaceId = "__new__"; renderAdminPanel(); return; }
    if (e.target.closest("[data-cancel-place]")) { editingPlaceId = null; renderAdminPanel(); return; }
    const editPlace = e.target.closest("[data-edit-place]");
    if (editPlace) { editingPlaceId = editPlace.dataset.editPlace; renderAdminPanel(); return; }
    const delPlace = e.target.closest("[data-del-place]");
    if (delPlace) {
      deletePlace(delPlace.dataset.delPlace);
      showToast("Lugar eliminado");
      renderAdminPanel();
      return;
    }

    // Planes y rutas
    if (e.target.closest("[data-new-plan]")) { editingPlanId = "__new__"; renderAdminPanel(); return; }
    if (e.target.closest("[data-cancel-plan]")) { editingPlanId = null; renderAdminPanel(); return; }
    const editPlan = e.target.closest("[data-edit-plan]");
    if (editPlan) { editingPlanId = editPlan.dataset.editPlan; renderAdminPanel(); return; }
    const delPlan = e.target.closest("[data-del-plan]");
    if (delPlan) {
      deletePlan(delPlan.dataset.delPlan);
      showToast("Plan eliminado");
      renderAdminPanel();
      return;
    }

    const newRoute = e.target.closest("[data-new-route]");
    if (newRoute) { editingRoutePlanId = newRoute.dataset.newRoute; editingRouteId = "__new__"; renderAdminPanel(); return; }
    if (e.target.closest("[data-cancel-route]")) { editingRoutePlanId = null; editingRouteId = null; renderAdminPanel(); return; }
    const editRoute = e.target.closest("[data-edit-route]");
    if (editRoute) {
      const [pId, rId] = editRoute.dataset.editRoute.split(":");
      editingRoutePlanId = pId;
      editingRouteId = rId;
      renderAdminPanel();
      return;
    }
    const delRoute = e.target.closest("[data-del-route]");
    if (delRoute) {
      const [pId, rId] = delRoute.dataset.delRoute.split(":");
      const plan = getPlans().find((p) => p.id === pId);
      if (plan) {
        upsertPlan({ ...plan, rutas: plan.rutas.filter((r) => r.id !== rId) });
        showToast("Ruta eliminada");
        renderAdminPanel();
      }
      return;
    }

    // Escapadas
    if (e.target.closest("[data-new-daytrip]")) { editingDaytripId = "__new__"; renderAdminPanel(); return; }
    if (e.target.closest("[data-cancel-daytrip]")) { editingDaytripId = null; renderAdminPanel(); return; }
    const editTrip = e.target.closest("[data-edit-daytrip]");
    if (editTrip) { editingDaytripId = editTrip.dataset.editDaytrip; renderAdminPanel(); return; }
    const delTrip = e.target.closest("[data-del-daytrip]");
    if (delTrip) {
      deleteDaytrip(delTrip.dataset.delDaytrip);
      showToast("Escapada eliminada");
      renderAdminPanel();
      return;
    }

    // Guía
    if (e.target.closest("[data-new-guide]")) { editingGuideIndex = "__new__"; renderAdminPanel(); return; }
    if (e.target.closest("[data-cancel-guide]")) { editingGuideIndex = null; renderAdminPanel(); return; }
    const editGuide = e.target.closest("[data-edit-guide]");
    if (editGuide) { editingGuideIndex = Number(editGuide.dataset.editGuide); renderAdminPanel(); return; }
    const delGuide = e.target.closest("[data-del-guide]");
    if (delGuide) {
      const idx = Number(delGuide.dataset.delGuide);
      const list = [...(getGuideData()[activeGuideKey] || [])];
      list.splice(idx, 1);
      updateGuideSection(activeGuideKey, list);
      showToast("Elemento eliminado");
      renderAdminPanel();
      return;
    }

    // Export / Reset
    if (e.target.closest("#admin-export-json")) {
      const blob = new Blob([exportAllDataJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "valledupar-datos.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Archivo JSON descargado");
      return;
    }

    if (e.target.closest("#admin-reset-all")) {
      if (window.confirm("¿Restaurar todos los datos a los valores originales?")) {
        resetAllData();
        showToast("Datos originales restaurados");
        renderAdminPanel();
      }
    }
  });

  backdrop?.addEventListener("change", (e) => {
    if (e.target.id === "admin-guide-select") {
      activeGuideKey = e.target.value;
      editingGuideIndex = null;
      renderAdminPanel();
      return;
    }

    if (e.target.id === "admin-import-json") {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importAllDataJson(String(reader.result));
          showToast("Datos importados correctamente");
          renderAdminPanel();
        } catch {
          showToast("El archivo JSON no es válido");
        }
      };
      reader.readAsText(file);
    }
  });

  backdrop?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);

    if (form.id === "admin-login-form") {
      const ok = loginAdmin(fd.get("username"), fd.get("password"));
      if (ok) {
        showToast("Bienvenido, administrador");
        renderAdminPanel();
      } else {
        const err = document.getElementById("admin-login-error");
        if (err) err.hidden = false;
      }
      return;
    }

    if (!isAdminAuthenticated()) return;

    if (form.id === "admin-place-form") {
      const nombre = String(fd.get("nombre")).trim();
      const cat = String(fd.get("cat"));
      const existing = editingPlaceId === "__new__" ? null : getPlaces().find((p) => p.id === editingPlaceId);
      const id = existing ? existing.id : `${slugify(nombre)}-${Date.now().toString(36).slice(-4)}`;
      upsertPlace({
        ...(existing || {}),
        id,
        nombre,
        cat,
        horario: String(fd.get("horario")).trim() || null,
        direccion: String(fd.get("direccion")).trim() || "por verificar",
        revision: String(fd.get("revision")).trim() || "pendiente",
        tiempo: String(fd.get("tiempo")),
        presupuesto: String(fd.get("presupuesto")),
        img: String(fd.get("img")).trim() || `img/${id}.jpg`,
        coords: [Number(fd.get("lat")) || 10.4748, Number(fd.get("lng")) || -73.2435],
        resumen: String(fd.get("resumen")).trim(),
        openWindow: existing?.openWindow ?? null
      });
      editingPlaceId = null;
      showToast("Lugar guardado");
      renderAdminPanel();
      return;
    }

    if (form.id === "admin-plan-form") {
      const titulo = String(fd.get("titulo")).trim();
      const existing = editingPlanId === "__new__" ? null : getPlans().find((p) => p.id === editingPlanId);
      const id = existing ? existing.id : `${slugify(titulo)}-${Date.now().toString(36).slice(-3)}`;
      upsertPlan({
        ...(existing || { rutas: [] }),
        id,
        titulo,
        subtitulo: String(fd.get("subtitulo")).trim(),
        momento: String(fd.get("momento")).trim(),
        icon: String(fd.get("icon")),
        adulto: form.querySelector('[name="adulto"]').checked
      });
      editingPlanId = null;
      showToast("Plan guardado");
      renderAdminPanel();
      return;
    }

    if (form.id === "admin-route-form") {
      const plan = getPlans().find((p) => p.id === editingRoutePlanId);
      if (!plan) return;
      const titulo = String(fd.get("titulo")).trim();
      const paradas = String(fd.get("paradas"))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const routeObj = {
        id: editingRouteId === "__new__" ? `${slugify(titulo)}-${Date.now().toString(36).slice(-3)}` : editingRouteId,
        titulo,
        duracion: String(fd.get("duracion")).trim(),
        nota: String(fd.get("nota")).trim(),
        paradas
      };
      const rutas =
        editingRouteId === "__new__"
          ? [...plan.rutas, routeObj]
          : plan.rutas.map((r) => (r.id === editingRouteId ? routeObj : r));
      upsertPlan({ ...plan, rutas });
      editingRoutePlanId = null;
      editingRouteId = null;
      showToast("Ruta guardada");
      renderAdminPanel();
      return;
    }

    if (form.id === "admin-daytrip-form") {
      const nombre = String(fd.get("nombre")).trim();
      const existing = editingDaytripId === "__new__" ? null : getDaytrips().find((d) => d.id === editingDaytripId);
      upsertDaytrip({
        id: existing ? existing.id : slugify(nombre),
        nombre,
        tiempo: String(fd.get("tiempo")).trim() || "Por verificar",
        transporte: String(fd.get("transporte")).trim() || "Por verificar",
        enfoque: String(fd.get("enfoque")).trim(),
        consejo: String(fd.get("consejo")).trim()
      });
      editingDaytripId = null;
      showToast("Escapada guardada");
      renderAdminPanel();
      return;
    }

    if (form.id === "admin-guide-form") {
      const schema = GUIDE_SCHEMAS[activeGuideKey];
      const list = [...(getGuideData()[activeGuideKey] || [])];
      const obj = editingGuideIndex === "__new__" ? {} : { ...list[editingGuideIndex] };
      schema.fields.forEach((f) => {
        const val = String(fd.get(f.key) || "").trim();
        obj[f.key] =
          f.type === "csv"
            ? val.split(",").map((s) => s.trim()).filter(Boolean)
            : val;
      });
      if (!obj.id && obj.nombre) obj.id = slugify(obj.nombre);
      if (editingGuideIndex === "__new__") {
        list.push(obj);
      } else {
        list[editingGuideIndex] = obj;
      }
      updateGuideSection(activeGuideKey, list);
      editingGuideIndex = null;
      showToast("Contenido actualizado");
      renderAdminPanel();
      return;
    }

    if (form.id === "admin-site-form") {
      updateSiteConfig({
        brandTitle: String(fd.get("brandTitle")).trim(),
        brandSub: String(fd.get("brandSub")).trim(),
        heroKicker: String(fd.get("heroKicker")).trim(),
        heroTitle: String(fd.get("heroTitle")).trim(),
        heroLead: String(fd.get("heroLead")).trim(),
        heroPhotoCaption: String(fd.get("heroPhotoCaption")).trim(),
        footerNote: String(fd.get("footerNote")).trim()
      });
      showToast("Textos del sitio guardados");
    }
  });
}
