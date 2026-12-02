import { CATEGORIES } from "../data/categories.js";
import { icon } from "./icons.js";

export function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function getMapsUrl(placeName) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(`${placeName} Valledupar`)
  );
}

export function getWhatsAppShareUrl(text) {
  return "https://wa.me/?text=" + encodeURIComponent(text);
}

export function getShareRouteUrl(placeIds) {
  const base = window.location.origin + window.location.pathname;
  if (!placeIds || placeIds.length === 0) return base;
  return `${base}?ruta=${encodeURIComponent(placeIds.join(","))}`;
}

export function getSchedule(place) {
  return place.horario || CATEGORIES[place.cat]?.defaultSchedule || "Horario: por verificar";
}

export function getOpenStatus(place, now = new Date()) {
  if (!place.openWindow) {
    return { state: "unknown", label: "Horario por verificar" };
  }
  const [start, end] = place.openWindow;
  if (start === 0 && end === 24) {
    return { state: "open", label: "Abierto (espacio público)" };
  }
  const hour = now.getHours() + now.getMinutes() / 60;
  // Maneja horarios que cruzan medianoche (ej. 20 a 26)
  const effectiveHour = end > 24 && hour < 6 ? hour + 24 : hour;
  const isOpen = effectiveHour >= start && effectiveHour < end;
  return isOpen
    ? { state: "open", label: "Abierto ahora (aprox.)" }
    : { state: "closed", label: "Cerrado ahora (aprox.)" };
}

export function getBudgetLabel(presupuesto) {
  const map = {
    libre: "Acceso libre",
    $: "Económico ($)",
    $$: "Moderado ($$)",
    $$$: "Noche / alto ($$$)"
  };
  return map[presupuesto] || presupuesto;
}

export function renderPlaceImage(place) {
  return `
    <img
      src="${escapeHtml(place.img)}"
      alt="${escapeHtml(place.nombre)}"
      loading="lazy"
      data-fallback-cat="${escapeHtml(place.cat)}"
      data-fallback-name="${escapeHtml(place.nombre)}"
    >
  `;
}

export function bindImageFallbacks(root = document) {
  root.querySelectorAll("img[data-fallback-cat]").forEach((img) => {
    if (img.dataset.boundFallback) return;
    img.dataset.boundFallback = "1";
    img.addEventListener("error", () => {
      const catId = img.dataset.fallbackCat;
      const cat = CATEGORIES[catId] || CATEGORIES.tur;
      const wrapper = document.createElement("div");
      wrapper.className = "place-editorial-stamp";
      wrapper.style.setProperty("--stamp-color", cat.color);
      wrapper.innerHTML = `
        <span class="place-editorial-icon">${icon(cat.icon, 24)}</span>
        <span class="place-editorial-note">${escapeHtml(cat.label)} en Valledupar</span>
      `;
      img.replaceWith(wrapper);
    });
  });
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  textarea.remove();
  return ok;
}

export function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2800);
}
