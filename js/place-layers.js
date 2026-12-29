// 把點位與路線畫到地圖上

import { popupOptions } from './layout.js';
import { popupHtml, tooltipHtml, tooltipOptions } from './popup.js';

export function createPlaceLayers(map) {
  const points = L.layerGroup().addTo(map);
  const routes = L.layerGroup().addTo(map);

  return {
    // places：[{ feature, view }]，view 來自 describePlace()
    render(places) {
      points.clearLayers();
      routes.clearLayers();
      for (const { feature, view } of places) {
        if (view.kind === 'point') drawPoint(points, feature, view);
        else drawRoute(routes, feature, view);
      }
    },
    setRoutesVisible(visible) {
      if (visible) routes.addTo(map);
      else routes.remove();
    },
  };
}

// GeoJSON 是 [經度, 緯度]，Leaflet 要 [緯度, 經度]
const toLatLng = ([lng, lat]) => [lat, lng];

function drawPoint(group, feature, view) {
  const marker = L.marker(toLatLng(feature.geometry.coordinates), {
    icon: L.divIcon({
      className: 'poi-custom-container',
      html: `
        <div class="poi-pulse-marker" title="${view.title}">
          <div class="poi-core-dot" style="background-color: ${view.color};"></div>
          <div class="poi-pulse-ring" style="background-color: ${view.color};"></div>
        </div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    }),
  }).addTo(group);

  bindDetails(marker, view);
  highlightOnHover(marker, marker, 'poi-hover-highlight');
}

// 路線分兩層：看得見的線不接收事件，另一條較寬的透明線負責點擊與 hover，手指也容易點中
function drawRoute(group, feature, view) {
  const latlngs = feature.geometry.coordinates.map(toLatLng);
  const visibleLine = L.polyline(latlngs, {
    ...view.line,
    className: `traffic-polyline-${view.tone}`,
    interactive: false,
  }).addTo(group);
  const hitbox = L.polyline(latlngs, {
    weight: 24,
    color: '#ffffff',
    opacity: 0.001,
    className: 'traffic-hitbox',
  }).addTo(group);

  bindDetails(hitbox, view);
  highlightOnHover(hitbox, visibleLine, 'traffic-hover-highlight');
}

function bindDetails(layer, view) {
  layer.bindPopup(popupHtml(view), popupOptions());
  layer.bindTooltip(tooltipHtml(view), tooltipOptions(view));
}

function highlightOnHover(source, target, className) {
  source.on('mouseover', () => target.getElement()?.classList.add(className));
  source.on('mouseout', () => target.getElement()?.classList.remove(className));
}
