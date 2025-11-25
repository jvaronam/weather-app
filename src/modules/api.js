// src/modules/api.js
// Lógica para acceder a la API de Visual Crossing usando fetch y async/await

const API_KEY = 'TU_API_KEY_AQUI'; // Sustituye esto por tu key de Visual Crossing
const BASE_URL =
  'https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/';

// Convierte de ºC a ºF
export function cToF(celsius) {
  return (celsius * 9) / 5 + 32;
}

// Procesa el JSON bruto de la API y se queda con lo que necesitamos
function parseWeatherData(raw) {
  // currentConditions suele traer el tiempo actual
  const current = raw.currentConditions || raw.days?.[0] || {};

  return {
    location: raw.resolvedAddress,
    description: current.conditions || 'No description',
    tempC: current.temp, // la API en metric devuelve ºC
    feelsLikeC: current.feelslike,
    humidity: current.humidity,
    windKph: current.windspeed,
    icon: current.icon,
    // Forecast simple para próximos días
    daily: (raw.days || []).slice(0, 5).map((day) => ({
      date: day.datetime,
      tempMaxC: day.tempmax,
      tempMinC: day.tempmin,
      icon: day.icon,
      description: day.conditions,
    })),
  };
}

// Hace la petición a la API y devuelve el objeto procesado
export async function fetchWeather(location) {
  const encodedLocation = encodeURIComponent(location.trim());
  if (!encodedLocation) {
    throw new Error('La localización no puede estar vacía.');
  }

  const url = `${BASE_URL}${encodedLocation}?unitGroup=metric&key=${API_KEY}&contentType=json`;

  try {
    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();
    return parseWeatherData(data);
  } catch (error) {
    console.error('Error al obtener el tiempo:', error);
    throw new Error('No se ha podido obtener el tiempo para esa localización.');
  }
}
