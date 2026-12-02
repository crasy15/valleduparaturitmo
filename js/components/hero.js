import { getPlans, getSiteConfig } from "../dataStore.js";
import { icon } from "../icons.js";
import { setState, state } from "../state.js";
import { escapeHtml } from "../utils.js";

export function renderSiteTexts() {
  const site = getSiteConfig();
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt("site-brand-title", site.brandTitle);
  setTxt("site-brand-sub", site.brandSub);
  setTxt("site-hero-kicker", site.heroKicker);
  setTxt("site-hero-title", site.heroTitle);
  setTxt("site-hero-lead", site.heroLead);
  setTxt("site-hero-caption", site.heroPhotoCaption);
  setTxt("site-footer-note", site.footerNote);
}

export function renderHeroPlans() {
  const container = document.getElementById("metas");
  if (!container) return;

  container.innerHTML = getPlans().map((plan) => {
    const active = state.metaActual === plan.id;
    const routesCount = plan.rutas.length;
    const pill = plan.adulto ? "+18" : `${routesCount} ${routesCount === 1 ? "ruta" : "rutas"}`;

    return `
      <button
        type="button"
        class="meta-card"
        data-plan-id="${escapeHtml(plan.id)}"
        aria-pressed="${active}"
      >
        <div class="meta-top">
          <span class="meta-icon">${icon(plan.icon, 18)}</span>
          <span class="meta-pill">${escapeHtml(pill)}</span>
        </div>
        <strong>${escapeHtml(plan.titulo)}</strong>
        <span class="meta-sub">${escapeHtml(plan.subtitulo)}</span>
      </button>
    `;
  }).join("");
}

export function bindHeroEvents() {
  const container = document.getElementById("metas");
  if (!container) return;

  container.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-plan-id]");
    if (!btn) return;
    const planId = btn.dataset.planId;
    setState({ metaActual: planId });
    document.getElementById("rutas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
