// 把點位與路線畫到地圖上。顏色由 CSS 依目前情境決定，切換情境時只需更新文字。

import { keepPopupInView, popupOptions } from './layout.js';
import { popupHtml, tooltipHtml, tooltipOptions } from './popup.js';

export function createPlaceLayers(map) {
  const keepInView = keepPopupInView(map);
  closePopupOnEscape(map);
  const points = L.layerGroup().addTo(map);
  const routes = L.layerGroup().addTo(map);
  const layersById = new Map();

  return {
    // views 來自 describePlaces()。第一次呼叫建立圖層，之後原地更新，開啟中的彈窗會保留
    render(views) {
      for (const view of views) {
        const layer = layersById.get(view.id);
        if (layer) updateDetails(layer, view);
        else layersById.set(view.id, view.kind === 'point' ? drawPoint(points, view) : drawRoute(routes, view));
      }
      keepInView();
    },
    setRoutesVisible(visible) {
      if (visible) routes.addTo(map);
      else routes.remove();
    },
  };
}

// GeoJSON 是 [經度, 緯度]，Leaflet 要 [緯度, 經度]
const toLatLng = ([lng, lat]) => [lat, lng];

function drawPoint(group, view) {
  const marker = L.marker(toLatLng(view.coordinates), {
    icon: L.divIcon({
      className: 'poi-custom-container',
      html: '<div class="poi-pulse-marker"><div class="poi-core-dot"></div><div class="poi-pulse-ring"></div></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    }),
  });
  bindDetails(marker, view);
  makeInteractive(marker, marker, 'poi-hover-highlight', view.title);
  return marker.addTo(group);
}

// 路線分兩層：看得見的線不接收事件，另一條較寬的透明線負責點擊與 hover，手指也容易點中
function drawRoute(group, view) {
  const latlngs = view.coordinates.map(toLatLng);
  const visibleLine = L.polyline(latlngs, {
    weight: 6,
    opacity: 0.9,
    dashArray: view.routeType === 'projected' ? '4, 12' : null,
    className: 'route-line',
    interactive: false,
  }).addTo(group);
  const hitbox = L.polyline(latlngs, {
    weight: 24,
    color: '#ffffff',
    opacity: 0.001,
    className: 'traffic-hitbox',
  });
  bindDetails(hitbox, view);
  makeInteractive(hitbox, visibleLine, 'traffic-hover-highlight', `${view.title}（${view.routeLabel}）`);
  return hitbox.addTo(group);
}

function bindDetails(layer, view) {
  layer.bindPopup(popupHtml(view), popupOptions());
  layer.bindTooltip(tooltipHtml(view), tooltipOptions(view));
}

function updateDetails(layer, view) {
  layer.setTooltipContent(tooltipHtml(view));

  // 換掉內容後，還原使用者展開的區塊與捲動位置
  const popup = layer.getPopup();
  const before = popup.isOpen() && popup.getElement().querySelector('.popup-container');
  const openSections = before ? [...before.querySelectorAll('details')].map(section => section.open) : [];
  const scrollTop = before ? before.scrollTop : 0;

  layer.setPopupContent(popupHtml(view));
  if (!before) return;

  const after = popup.getElement().querySelector('.popup-container');
  after.querySelectorAll('details').forEach((section, i) => { section.open = openSections[i]; });
  after.scrollTop = scrollTop;
}

// hover 與鍵盤焦點都會反白；用鍵盤開啟彈窗時焦點移入彈窗，關閉後回到原處
function makeInteractive(layer, highlighted, highlightClass, label) {
  const setHighlight = on => highlighted.getElement()?.classList.toggle(highlightClass, on);
  layer.on('mouseover', () => setHighlight(true));
  layer.on('mouseout', () => setHighlight(false));

  layer.on('add', () => {
    const el = layer.getElement();
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', label);
    el.addEventListener('focus', () => setHighlight(el.matches(':focus-visible')));
    el.addEventListener('blur', () => setHighlight(false));
    el.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      e.stopPropagation();
      layer.openPopup();
      const container = layer.getPopup().getElement().querySelector('.popup-container');
      container.focus({ preventScroll: true });
      layer.once('popupclose', () => el.focus({ preventScroll: true }));
    });
  });
  // Leaflet 點擊時也會開啟浮動提示，彈窗已有相同內容，所以關掉
  layer.on('popupopen click', () => layer.closeTooltip());
}

function closePopupOnEscape(map) {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) map.closePopup();
  });
}
