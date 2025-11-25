// src/modules/dom.js
// Todo el manejo del DOM: formulario, loading, mostrar resultados, cambiar unidad

import { cToF } from './api.js';

let currentData = null; // Últimos datos recibidos
let currentUnit = 'C'; // 'C' o 'F'

// Helpers DOM
const $ = (selector) => document.querySelector(selector);

function setLoading(isLoading) {
  const loadingEl = $('#loading');
  if (!loadingEl) return;
  loadingEl.classList.toggle('hidden', !isLoading);
}

function showError(message) {
  const errorEl = $('#error');
  if (!errorEl) return;
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function clearError() {
  const errorEl = $('#error');
  if (!errorEl) return;
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

function updateBackground(description, tempC) {
  const body = document.body;
  body.className = ''; // reseteamos clases

  if (!description) return;

  const desc = description.toLowerCase();

  if (desc.includes('rain') || desc.includes('lluvia')) {
    body.classList.add('weather-rain');
  } else if (desc.includes('snow') || desc.includes('nieve')) {
    body.classList.add('weather-snow');
  } else if (tempC >= 25) {
    body.classList.add('weather-warm');
  } else if (tempC <= 5) {
    body.classList.add('weather-cold');
  } else {
    body.classList.add('weather-mild');
  }
}

function formatTemp(tempC) {
  if (tempC == null || Number.isNaN(tempC)) return 'N/A';

  if (currentUnit === 'C') {
    return `${tempC.toFixed(1)} °C`;
  }
  const tempF = cToF(tempC);
  return `${tempF.toFixed(1)} °F`;
}

function renderDailyForecast(daily) {
  const container = $('#forecast');
  if (!container) return;

  container.innerHTML = '';

  if (!daily || !daily.length) {
    container.textContent = 'No hay datos de previsión.';
    return;
  }

  daily.forEach((day) => {
    const card = document.createElement('div');
    card.className = 'forecast-day';

    const dateEl = document.createElement('div');
    dateEl.className = 'forecast-date';
    dateEl.textContent = day.date;

    const tempsEl = document.createElement('div');
    tempsEl.className = 'forecast-temps';
    tempsEl.textContent = `${formatTemp(day.tempMinC)} / ${formatTemp(
      day.tempMaxC
    )}`;

    const descEl = document.createElement('div');
    descEl.className = 'forecast-desc';
    descEl.textContent = day.description;

    card.appendChild(dateEl);
    card.appendChild(tempsEl);
    card.appendChild(descEl);

    container.appendChild(card);
  });
}

function renderCurrent(data) {
  const card = $('#weather-card');
  if (!card) return;

  const locationEl = $('#weather-location');
  const descEl = $('#weather-description');
  const tempEl = $('#weather-temp');
  const feelsEl = $('#weather-feels');
  const extraEl = $('#weather-extra');

  card.classList.remove('hidden');

  locationEl.textContent = data.location;
  descEl.textContent = data.description;
  tempEl.textContent = formatTemp(data.tempC);

  if (data.feelsLikeC != null) {
    feelsEl.textContent = `Sensación: ${formatTemp(data.feelsLikeC)}`;
  } else {
    feelsEl.textContent = '';
  }

  extraEl.textContent = `Humedad: ${data.humidity ?? 'N/A'}% · Viento: ${
    data.windKph ?? 'N/A'
  } km/h`;

  updateBackground(data.description, data.tempC);
  renderDailyForecast(data.daily);
}

function updateUnitButtons() {
  const btnC = $('#unit-c');
  const btnF = $('#unit-f');
  if (!btnC || !btnF) return;

  btnC.classList.toggle('active', currentUnit === 'C');
  btnF.classList.toggle('active', currentUnit === 'F');
}

export function initUI(onSearch) {
  const form = $('#search-form');
  const input = $('#location-input');
  const btnC = $('#unit-c');
  const btnF = $('#unit-f');

  if (!form || !input) {
    console.error('Faltan el formulario o el input en el HTML');
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const location = input.value;
    if (!location.trim()) {
      showError('Write a city.');
      return;
    }

    clearError();
    setLoading(true);

    try {
      const data = await onSearch(location);
      currentData = data;
      renderCurrent(data);
    } catch (error) {
      showError(error.message || 'Ha ocurrido un error.');
    } finally {
      setLoading(false);
    }
  });

  if (btnC && btnF) {
    btnC.addEventListener('click', () => {
      currentUnit = 'C';
      updateUnitButtons();
      if (currentData) renderCurrent(currentData);
    });

    btnF.addEventListener('click', () => {
      currentUnit = 'F';
      updateUnitButtons();
      if (currentData) renderCurrent(currentData);
    });
  }

  updateUnitButtons();
}
