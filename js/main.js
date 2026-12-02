import { bindAdminEvents, closeAdminPanel } from "./components/adminPanel.js";
import { bindDaytripsEvents, renderDaytrips } from "./components/daytrips.js";
import { bindExploreEvents, renderChips, renderExploreGrid } from "./components/explore.js";
import { bindGuideEvents, renderGuideSections } from "./components/guide.js";
import { bindHeroEvents, renderHeroPlans, renderSiteTexts } from "./components/hero.js";
import { initMap, renderMap } from "./components/map.js";
import { bindModalEvents, renderModal } from "./components/modal.js";
import {
  bindDrawerEvents,
  renderMyRouteBadge,
  renderMyRouteDrawer
} from "./components/myRouteDrawer.js";
import { bindRoutesEvents, renderRoutes } from "./components/routes.js";
import { initWeatherWidget } from "./components/weather.js";
import { setState, subscribe } from "./state.js";

function renderAll() {
  renderSiteTexts();
  renderHeroPlans();
  renderRoutes();
  renderChips();
  renderExploreGrid();
  renderDaytrips();
  renderGuideSections();
  renderModal();
  renderMyRouteBadge();
  renderMyRouteDrawer();
  renderMap();
}

function bindGlobalEvents() {
  const adultCheckbox = document.getElementById("adulto");
  adultCheckbox?.addEventListener("change", (e) => {
    setState({ adulto: e.target.checked });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setState({ selectedPlaceId: null, drawerOpen: false });
      closeAdminPanel();
    }
    if (
      e.key === "/" &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)
    ) {
      e.preventDefault();
      document.getElementById("search-input")?.focus();
    }
  });
}

function init() {
  subscribe(renderAll);
  bindHeroEvents();
  bindRoutesEvents();
  bindExploreEvents();
  bindModalEvents();
  bindDrawerEvents();
  bindDaytripsEvents();
  bindGuideEvents();
  bindAdminEvents();
  bindGlobalEvents();

  renderAll();
  initMap();
  initWeatherWidget();
}

init();
