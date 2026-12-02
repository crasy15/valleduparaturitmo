const STORAGE_KEY = "valledupar_ritmo_v1";

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadRouteFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const rutaParam = params.get("ruta");
    if (!rutaParam) return null;
    return rutaParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  } catch {
    return null;
  }
}

function savePersisted(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        favorites: state.favorites,
        myRoute: state.myRoute,
        checkedSteps: state.checkedSteps
      })
    );
  } catch {
    // Ignorar errores de almacenamiento privado
  }
}

const persisted = loadPersisted();
const urlRoute = loadRouteFromUrl();

export const state = {
  adulto: false,
  metaActual: null,
  catActual: "todos",
  timeFilter: "todos",
  budgetFilter: "todos",
  onlyOpenNow: false,
  searchQuery: "",
  sortBy: "default",
  favorites: Array.isArray(persisted.favorites) ? persisted.favorites : [],
  myRoute: urlRoute && urlRoute.length > 0
    ? urlRoute
    : (Array.isArray(persisted.myRoute) ? persisted.myRoute : []),
  checkedSteps: persisted.checkedSteps && typeof persisted.checkedSteps === "object" ? persisted.checkedSteps : {},
  selectedPlaceId: null,
  drawerOpen: Boolean(urlRoute && urlRoute.length > 0)
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  savePersisted(state);
  listeners.forEach((fn) => fn(state));
}

export function setState(patch) {
  Object.assign(state, patch);
  notify();
}

export function toggleFavorite(placeId) {
  const exists = state.favorites.includes(placeId);
  state.favorites = exists
    ? state.favorites.filter((id) => id !== placeId)
    : [...state.favorites, placeId];
  notify();
  return !exists;
}

export function addToMyRoute(placeId) {
  if (state.myRoute.includes(placeId)) {
    return false;
  }
  state.myRoute = [...state.myRoute, placeId];
  notify();
  return true;
}

export function loadRouteIntoMyRoute(placeIds) {
  state.myRoute = [...new Set(placeIds)];
  state.drawerOpen = true;
  notify();
}

export function moveMyRouteItem(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= state.myRoute.length) return;
  const copy = [...state.myRoute];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  state.myRoute = copy;
  notify();
}

export function removeMyRouteItem(placeId) {
  state.myRoute = state.myRoute.filter((id) => id !== placeId);
  notify();
}

export function clearMyRoute() {
  state.myRoute = [];
  notify();
}

export function toggleStepDone(routeId, placeId) {
  const key = `${routeId}:${placeId}`;
  state.checkedSteps = {
    ...state.checkedSteps,
    [key]: !state.checkedSteps[key]
  };
  notify();
}
