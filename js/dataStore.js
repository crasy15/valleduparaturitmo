import { DAYTRIPS as DEFAULT_DAYTRIPS } from "../data/daytrips.js";
import {
  EMERGENCY_AND_TRANSPORT,
  FAQS,
  KEY_DATES,
  PRACTICAL_TIPS,
  SOUVENIRS,
  TYPICAL_DISHES,
  VALLENATO_AIRS,
  ZONES
} from "../data/guide.js";
import { PLACES as DEFAULT_PLACES } from "../data/places.js";
import { PLANS as DEFAULT_PLANS } from "../data/routes.js";
import { notify } from "./state.js";

const ADMIN_STORAGE_KEY = "valledupar_admin_data_v1";

const DEFAULT_SITE_CONFIG = {
  brandTitle: "Valledupar a tu ritmo",
  brandSub: "Cesar",
  heroKicker: "Guía local · Valledupar, Cesar",
  heroTitle: "¿Qué haces hoy en Valledupar?",
  heroLead:
    "Rutas directas, con horarios y cómo llegar, pensadas para quien viene por trabajo o tiene pocas horas libres y quiere conocer la ciudad sin dar vueltas.",
  heroPhotoCaption: "Río Guatapurí y estribaciones de la Sierra Nevada al caer la tarde.",
  footerNote:
    "Guía piloto de Valledupar. Los horarios, direcciones, coordenadas referenciales y tiempos de viaje marcados como “por verificar” se irán confirmando directamente en cada lugar; cada ficha mostrará su fecha de última revisión."
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getDefaults() {
  return {
    site: clone(DEFAULT_SITE_CONFIG),
    places: clone(DEFAULT_PLACES),
    plans: clone(DEFAULT_PLANS),
    daytrips: clone(DEFAULT_DAYTRIPS),
    guide: {
      dishes: clone(TYPICAL_DISHES),
      zones: clone(ZONES),
      tips: clone(PRACTICAL_TIPS),
      faqs: clone(FAQS),
      airs: clone(VALLENATO_AIRS),
      dates: clone(KEY_DATES),
      souvenirs: clone(SOUVENIRS),
      emergency: clone(EMERGENCY_AND_TRANSPORT)
    }
  };
}

function loadStore() {
  const defaults = getDefaults();
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      site: { ...defaults.site, ...(parsed.site || {}) },
      places: Array.isArray(parsed.places) ? parsed.places : defaults.places,
      plans: Array.isArray(parsed.plans) ? parsed.plans : defaults.plans,
      daytrips: Array.isArray(parsed.daytrips) ? parsed.daytrips : defaults.daytrips,
      guide: { ...defaults.guide, ...(parsed.guide || {}) }
    };
  } catch {
    return defaults;
  }
}

let store = loadStore();

function persistStore() {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignorar si localStorage no está disponible
  }
  notify();
}

export function getSiteConfig() {
  return store.site;
}

export function getPlaces() {
  return store.places;
}

export function getPlaceById(id) {
  return store.places.find((p) => p.id === id) || null;
}

export function getPlaceByName(name) {
  return store.places.find((p) => p.nombre === name) || null;
}

export function getPlans() {
  return store.plans;
}

export function getDaytrips() {
  return store.daytrips;
}

export function getGuideData() {
  return store.guide;
}

export function updateSiteConfig(patch) {
  store.site = { ...store.site, ...patch };
  persistStore();
}

export function upsertPlace(place) {
  const idx = store.places.findIndex((p) => p.id === place.id);
  if (idx >= 0) {
    store.places[idx] = place;
  } else {
    store.places.unshift(place);
  }
  persistStore();
}

export function deletePlace(id) {
  store.places = store.places.filter((p) => p.id !== id);
  persistStore();
}

export function upsertPlan(plan) {
  const idx = store.plans.findIndex((p) => p.id === plan.id);
  if (idx >= 0) {
    store.plans[idx] = plan;
  } else {
    store.plans.push(plan);
  }
  persistStore();
}

export function deletePlan(id) {
  store.plans = store.plans.filter((p) => p.id !== id);
  persistStore();
}

export function upsertDaytrip(trip) {
  const idx = store.daytrips.findIndex((d) => d.id === trip.id);
  if (idx >= 0) {
    store.daytrips[idx] = trip;
  } else {
    store.daytrips.push(trip);
  }
  persistStore();
}

export function deleteDaytrip(id) {
  store.daytrips = store.daytrips.filter((d) => d.id !== id);
  persistStore();
}

export function updateGuideSection(key, items) {
  store.guide = { ...store.guide, [key]: items };
  persistStore();
}

export function resetAllData() {
  store = getDefaults();
  try {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  } catch {
    // Ignorar
  }
  notify();
}

export function exportAllDataJson() {
  return JSON.stringify(store, null, 2);
}

export function importAllDataJson(jsonString) {
  const parsed = JSON.parse(jsonString);
  const defaults = getDefaults();
  store = {
    site: { ...defaults.site, ...(parsed.site || {}) },
    places: Array.isArray(parsed.places) ? parsed.places : defaults.places,
    plans: Array.isArray(parsed.plans) ? parsed.plans : defaults.plans,
    daytrips: Array.isArray(parsed.daytrips) ? parsed.daytrips : defaults.daytrips,
    guide: { ...defaults.guide, ...(parsed.guide || {}) }
  };
  persistStore();
}
