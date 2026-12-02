function describeWeatherCode(code) {
  if (code === 0) return "Despejado";
  if (code <= 3) return "Parcialmente nublado";
  if (code <= 48) return "Bruma o neblina";
  if (code <= 67) return "Lluvia ligera";
  if (code <= 82) return "Chubascos";
  return "Tormenta eléctrica";
}

function getLocalTip(temp, hour) {
  if (hour >= 11 && hour < 15 && temp >= 31) {
    return "Hace calor fuerte: buen momento para almorzar o visitar un museo con aire.";
  }
  if (hour >= 16 && hour < 19) {
    return "Hora ideal para caminar por el Parque de la Provincia o bajar al río Guatapurí.";
  }
  if (hour >= 19) {
    return "Noche agradable en Valledupar para cenar en terraza o tomar algo tranquilo.";
  }
  return "Buen momento para recorrer la Plaza Alfonso López y el Centro Histórico.";
}

export async function initWeatherWidget() {
  const widget = document.getElementById("weather-widget");
  if (!widget) return;

  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=10.4631&longitude=-73.2532&current=temperature_2m,weather_code&timezone=America%2FBogota";

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    const temp = Math.round(data.current?.temperature_2m ?? 30);
    const desc = describeWeatherCode(data.current?.weather_code ?? 1);
    const hour = new Date().getHours();
    const tip = getLocalTip(temp, hour);

    widget.innerHTML = `
      <span class="weather-temp">${temp}°C · ${desc}</span>
      <span class="weather-sep">·</span>
      <span class="weather-tip">${tip}</span>
    `;
  } catch {
    widget.innerHTML = `
      <span class="weather-temp">Clima cálido en Valledupar</span>
      <span class="weather-sep">·</span>
      <span class="weather-tip">Mejor hora para caminar al aire libre: antes de las 10:00 a. m. o después de las 4:00 p. m.</span>
    `;
  }
}
