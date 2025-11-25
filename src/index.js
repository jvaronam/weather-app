// src/index.js
import './styles.css';
import { initUI } from './modules/dom.js';
import { fetchWeather } from './modules/api.js';

document.addEventListener('DOMContentLoaded', () => {
  initUI(async (location) => {
    // Esta función se ejecuta cuando el usuario envía el formulario
    const data = await fetchWeather(location);
    return data; // dom.js la usará para pintar
  });
});
