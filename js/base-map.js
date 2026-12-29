// 建立 Leaflet 地圖：底圖、縮放與「回到初始視角」按鈕

import { prefersReducedMotion } from './motion.js';

const INITIAL_VIEW = { center: [25.091075081217646, 121.4707620829601], zoom: 15 };

const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_OPTIONS = {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> 貢獻者',
  maxZoom: 19,
  crossOrigin: true,
};

export function createMap() {
  const animate = !prefersReducedMotion();
  const map = L.map('map', {
    zoomControl: false,
    minZoom: 13,
    maxZoom: 19,
    zoomAnimation: animate,
    fadeAnimation: animate,
    markerZoomAnimation: animate,
  })
    .setView(INITIAL_VIEW.center, INITIAL_VIEW.zoom);

  L.control.zoom({ position: 'bottomright' }).addTo(map);
  addResetControl(map); // 加在縮放按鈕之後，Leaflet 會把它疊在縮放按鈕上方

  // 深色底圖是同一份 OpenStreetMap 圖資，由 CSS 濾鏡（.map-tiles-dark）轉成深色
  const dark = L.tileLayer(OSM_URL, { ...OSM_OPTIONS, className: 'map-tiles-dark' }).addTo(map);
  const standard = L.tileLayer(OSM_URL, OSM_OPTIONS);
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
    maxZoom: 18,
    crossOrigin: true,
  });
  L.control.layers({
    '🌑 深色底圖': dark,
    '🗺️ 標準繁中街道': standard,
    '🛰️ 真實衛星空照': satellite,
  }, null, { position: 'topright' }).addTo(map);

  return map;
}

function addResetControl(map) {
  const control = L.control({ position: 'bottomright' });
  control.onAdd = () => {
    const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control reset-view-control');
    container.innerHTML = `
      <a class="reset-view-btn" href="#" role="button" title="回到初始視角" aria-label="回到初始視角">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/>
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
        </svg>
      </a>`;
    L.DomEvent.disableClickPropagation(container); // 避免同時觸發地圖拖曳或雙擊縮放
    L.DomEvent.on(container.firstElementChild, 'click', e => {
      L.DomEvent.preventDefault(e);
      resetView(map);
    });
    return container;
  };
  control.addTo(map);
}

function resetView(map) {
  map.closePopup();
  map.stop(); // 取消進行中的平移或縮放動畫
  if (prefersReducedMotion()) {
    map.setView(INITIAL_VIEW.center, INITIAL_VIEW.zoom, { animate: false });
  } else {
    map.flyTo(INITIAL_VIEW.center, INITIAL_VIEW.zoom, { duration: 0.8 });
  }
}
