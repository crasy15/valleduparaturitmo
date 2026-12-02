import { slugify } from "../js/utils.js";

/*
 * openWindow: [startHour, endHour] en formato 24h (ej. [11, 15.5] = 11:00 a 15:30).
 * Si es [0, 24], es espacio abierto 24 horas. Si es null, el horario está pendiente por verificar.
 * coords: [lat, lng] referenciales en Valledupar para ubicar en el mapa.
 */
const DEFAULT_COORDS_BY_CAT = {
  tur: [10.4748, -73.2435],
  museo: [10.4742, -73.2449],
  alm: [10.4765, -73.2490],
  cena: [10.4835, -73.2555],
  disco: [10.4855, -73.2580],
  calma: [10.4820, -73.2540]
};

const DEFAULT_META_BY_CAT = {
  tur: { tiempo: "1-2h", presupuesto: "libre", openWindow: [0, 24] },
  museo: { tiempo: "1-2h", presupuesto: "$", openWindow: null },
  alm: { tiempo: "1-2h", presupuesto: "$", openWindow: [11, 15.5] },
  cena: { tiempo: "noche", presupuesto: "$$", openWindow: [18, 22] },
  disco: { tiempo: "noche", presupuesto: "$$$", openWindow: [20, 26] },
  calma: { tiempo: "noche", presupuesto: "$$", openWindow: [17, 24] }
};

const RAW_PLACES = [
  { nombre: "Plaza Alfonso López", cat: "tur", resumen: "Corazón histórico y cultural de Valledupar, punto de encuentro y eventos vallenatos.", coords: [10.4748, -73.2435], horario: "Espacio público abierto (24 h)" },
  { nombre: "Casa de Beto Murgas (Museo del Acordeón)", cat: "museo", resumen: "Colección dedicada a la historia, evolución y sonidos del acordeón en el folclor vallenato.", coords: [10.4742, -73.2449] },
  { nombre: "Parque de la Leyenda Vallenata", cat: "tur", resumen: "Escenario emblemático del Festival de la Leyenda Vallenata, rodeado de naturaleza.", coords: [10.4932, -73.2611], tiempo: "medio-dia" },
  { nombre: "Sirena del Río Guatapurí", cat: "tur", resumen: "Icónica escultura dorada junto al río Guatapurí, parada clásica para fotos y brisa.", coords: [10.5028, -73.2685], horario: "Espacio público abierto (recomendado de día)" },
  { nombre: "Centro Histórico y Callejón del Purrututú", cat: "tur", resumen: "Calles coloniales, arquitectura tradicional y murales con historia local.", coords: [10.4755, -73.2422] },
  { nombre: "Balneario del Río Guatapurí", cat: "tur", resumen: "Aguas frescas que bajan de la Sierra Nevada; ideal para descansar y refrescarse.", coords: [10.5034, -73.2692], tiempo: "medio-dia", horario: "Espacio natural abierto (recomendado 7:00 a. m. – 5:30 p. m.)", openWindow: [7, 17.5] },
  { nombre: "Parque de la Provincia", cat: "tur", resumen: "Espacio moderno frente al río con esculturas de grandes exponentes del vallenato.", coords: [10.4982, -73.2641], horario: "Espacio público abierto" },

  { nombre: "Museo del Compositor", cat: "museo", resumen: "Homenaje a los autores y letristas que dieron vida a las canciones tradicionales.", coords: [10.4738, -73.2458] },
  { nombre: "Museo Cocha Molina", cat: "museo", resumen: "Espacio dedicado a la trayectoria del rey vallenato Gonzalo 'Cocha' Molina.", coords: [10.4760, -73.2468] },
  { nombre: "Huellas del Maestro", cat: "museo", resumen: "Recorrido por la memoria musical y objetos representativos de juglares vallenatos.", coords: [10.4772, -73.2440] },
  { nombre: "Museo del Arte de Valledupar y Casa de Mamavila", cat: "museo", resumen: "Arte regional, exposiciones culturales y patrimonio arquitectónico en el centro.", coords: [10.4745, -73.2428] },

  { nombre: "Rey del Verso", cat: "alm", resumen: "Opción tradicional para almuerzo típico en la ciudad.", coords: [10.4780, -73.2485] },
  { nombre: "Tutumazo el Gordo", cat: "alm", resumen: "Cocina criolla y platos abundantes para el mediodía.", coords: [10.4810, -73.2512] },
  { nombre: "El Calderito", cat: "alm", resumen: "Sabores caseros y almuerzos ejecutivos o típicos.", coords: [10.4762, -73.2470] },
  { nombre: "Palo de Mango", cat: "alm", resumen: "Ambiente fresco para almorzar comida tradicional.", coords: [10.4795, -73.2528] },
  { nombre: "Compachipuco", cat: "alm", resumen: "Parada gastronómica de almuerzo típico local.", coords: [10.4832, -73.2545] },

  { nombre: "La Martina", cat: "cena", resumen: "Restaurante para cenar en ambiente agradable antes de salir.", coords: [10.4860, -73.2562] },
  { nombre: "Dalila", cat: "cena", resumen: "Propuesta nocturna para cena tranquila en la ciudad.", coords: [10.4848, -73.2548] },
  { nombre: "Alparrilla", cat: "cena", resumen: "Cortes y parrilla para disfrutar en la noche.", coords: [10.4872, -73.2575] },
  { nombre: "Galeón", cat: "cena", resumen: "Restaurante de cena con ambiente para compartir.", coords: [10.4830, -73.2535] },
  { nombre: "Ankara", cat: "cena", resumen: "Espacio moderno para cenar y conversar.", coords: [10.4885, -73.2582] },
  { nombre: "Cipriano", cat: "cena", resumen: "Opción de cena para cerrar el día con buena mesa.", coords: [10.4852, -73.2558] },
  { nombre: "Cataleya", cat: "cena", resumen: "Restaurante nocturno ideal para iniciar un plan de noche.", coords: [10.4890, -73.2568] },

  { nombre: "Las Chelas DLG", cat: "disco", resumen: "Ambiente nocturno, música y rumba para mayores de 18 años.", coords: [10.4865, -73.2590] },
  { nombre: "Eclipse", cat: "disco", resumen: "Discoteca para salir a bailar en la noche vallenata.", coords: [10.4878, -73.2602] },
  { nombre: "La Bonita", cat: "disco", resumen: "Plan de fiesta y música hasta la madrugada.", coords: [10.4845, -73.2585] },
  { nombre: "Medallo", cat: "disco", resumen: "Ambiente crossover y rumba nocturna.", coords: [10.4892, -73.2598] },
  { nombre: "Hora de Beber", cat: "disco", resumen: "Espacio nocturno para compartir tragos y música.", coords: [10.4858, -73.2610] },

  { nombre: "Piso 3 Bar", cat: "calma", resumen: "Bar tranquilo para conversar, tomar algo y disfrutar la noche sin afán.", coords: [10.4840, -73.2550] },
  { nombre: "La Bodeguita", cat: "calma", resumen: "Ambiente relajado ideal para cerrar la jornada.", coords: [10.4825, -73.2530] }
];

export const PLACES = RAW_PLACES.map((item) => {
  const id = slugify(item.nombre);
  const defaults = DEFAULT_META_BY_CAT[item.cat] || DEFAULT_META_BY_CAT.tur;
  return {
    id,
    nombre: item.nombre,
    cat: item.cat,
    resumen: item.resumen || "",
    horario: item.horario || null,
    direccion: item.direccion || "por verificar",
    revision: item.revision || "pendiente",
    tiempo: item.tiempo || defaults.tiempo,
    presupuesto: item.presupuesto || defaults.presupuesto,
    openWindow: item.openWindow !== undefined ? item.openWindow : defaults.openWindow,
    coords: item.coords || DEFAULT_COORDS_BY_CAT[item.cat],
    img: `img/${id}.jpg`
  };
});

export const PLACES_BY_NAME = Object.fromEntries(
  PLACES.map((place) => [place.nombre, place])
);

export const PLACES_BY_ID = Object.fromEntries(
  PLACES.map((place) => [place.id, place])
);
