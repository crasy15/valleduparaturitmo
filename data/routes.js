export const PLANS = [
  {
    id: "dia",
    titulo: "Conocer Valledupar",
    subtitulo: "De día, lugares emblemáticos",
    momento: "Mañana / Tarde",
    icon: "sun",
    adulto: false,
    rutas: [
      {
        id: "dia-centro",
        titulo: "Centro y cultura",
        duracion: "Medio día",
        nota: "Orden sugerido. Tiempos de traslado por verificar.",
        paradas: [
          "Plaza Alfonso López",
          "Centro Histórico y Callejón del Purrututú",
          "Casa de Beto Murgas (Museo del Acordeón)"
        ]
      },
      {
        id: "dia-rio",
        titulo: "Río y leyenda",
        duracion: "Medio día",
        nota: "Orden sugerido. Tiempos de traslado por verificar.",
        paradas: [
          "Sirena del Río Guatapurí",
          "Balneario del Río Guatapurí",
          "Parque de la Leyenda Vallenata"
        ]
      },
      {
        id: "dia-parque",
        titulo: "Parque y plaza",
        duracion: "Unas 2 horas",
        nota: "Ideal si tienes una ventana corta entre reuniones.",
        paradas: [
          "Parque de la Provincia",
          "Plaza Alfonso López"
        ]
      }
    ]
  },
  {
    id: "museos",
    titulo: "Visitar museos",
    subtitulo: "De día, música, memoria y arte",
    momento: "De día",
    icon: "landmark",
    adulto: false,
    rutas: [
      {
        id: "museos-ruta",
        titulo: "Ruta de museos",
        duracion: "Medio día o más",
        nota: "Verifica días de apertura de cada museo antes de salir.",
        paradas: [
          "Casa de Beto Murgas (Museo del Acordeón)",
          "Museo del Compositor",
          "Museo Cocha Molina",
          "Huellas del Maestro",
          "Museo del Arte de Valledupar y Casa de Mamavila"
        ]
      }
    ]
  },
  {
    id: "almuerzo",
    titulo: "Almorzar comida típica",
    subtitulo: "Almuerzo y un plan después",
    momento: "Mediodía",
    icon: "utensils",
    adulto: false,
    rutas: [
      {
        id: "alm-museo",
        titulo: "Almuerzo y museo",
        duracion: "Tarde",
        nota: "Orden sugerido. Tiempos de traslado por verificar.",
        paradas: [
          "Palo de Mango",
          "Casa de Beto Murgas (Museo del Acordeón)"
        ]
      },
      {
        id: "alm-rio",
        titulo: "Almuerzo y río",
        duracion: "Tarde",
        nota: "Orden sugerido. Tiempos de traslado por verificar.",
        paradas: [
          "Tutumazo el Gordo",
          "Balneario del Río Guatapurí"
        ]
      },
      {
        id: "alm-leyenda",
        titulo: "Almuerzo y leyenda",
        duracion: "Tarde",
        nota: "Orden sugerido. Tiempos de traslado por verificar.",
        paradas: [
          "Compachipuco",
          "Parque de la Leyenda Vallenata"
        ]
      }
    ]
  },
  {
    id: "baile",
    titulo: "Cenar y salir a bailar",
    subtitulo: "Noche, solo mayores de 18",
    momento: "Noche (+18)",
    icon: "music",
    adulto: true,
    rutas: [
      {
        id: "baile-1",
        titulo: "Cena y baile 1",
        duracion: "Noche",
        nota: "Planes nocturnos recomendados para mayores de 18 años.",
        paradas: ["La Martina", "Eclipse"]
      },
      {
        id: "baile-2",
        titulo: "Cena y baile 2",
        duracion: "Noche",
        nota: "Planes nocturnos recomendados para mayores de 18 años.",
        paradas: ["Alparrilla", "Las Chelas DLG"]
      },
      {
        id: "baile-3",
        titulo: "Cena y baile 3",
        duracion: "Noche",
        nota: "Planes nocturnos recomendados para mayores de 18 años.",
        paradas: ["Cataleya", "La Bonita"]
      }
    ]
  },
  {
    id: "calma",
    titulo: "Cenar y algo tranquilo",
    subtitulo: "Noche, planes suaves",
    momento: "Noche",
    icon: "coffee",
    adulto: false,
    rutas: [
      {
        id: "calma-bar",
        titulo: "Cena y bar",
        duracion: "Noche",
        nota: "Ideal para conversar y descansar después del trabajo.",
        paradas: ["Dalila", "Piso 3 Bar"]
      },
      {
        id: "calma-terraza",
        titulo: "Cena y terraza",
        duracion: "Noche",
        nota: "Ideal para conversar y descansar después del trabajo.",
        paradas: ["Ankara", "La Bodeguita"]
      },
      {
        id: "calma-brindis",
        titulo: "Cena y brindis",
        duracion: "Noche",
        nota: "Ideal para conversar y descansar después del trabajo.",
        paradas: ["Cipriano", "Piso 3 Bar"]
      }
    ]
  }
];
