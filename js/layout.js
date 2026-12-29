import { prefersReducedMotion } from './motion.js';

// 量測頂部導覽列與底部儀表板，讓彈窗與地圖控制項避開它們（桌機與手機通用）

const GAP = 12;

const nav = document.querySelector('.top-navbar');
const hud = document.getElementById('hudBar');

export function popupOptions() {
  return {
    autoPan: false, // 改由 keepPopupInView() 處理
    maxWidth: Math.min(340, window.innerWidth - 48),
  };
}

// 讓開啟中的彈窗留在導覽列與儀表板之間。回傳的函式供彈窗內容改變後呼叫。
// 不用 Leaflet 內建的 autoPan，因為地圖還在移動時開啟彈窗，它會失效。
export function keepPopupInView(map) {
  let popup = null;
  let attempts = 0;

  const adjust = () => {
    if (!popup || attempts === 0) return;
    attempts -= 1;
    const offset = offsetIntoView(popup.getElement().getBoundingClientRect());
    if (offset.some(value => Math.abs(value) > 1)) {
      map.panBy(offset, { animate: !prefersReducedMotion() });
    }
  };
  const request = () => {
    attempts = 4; // 地圖可能正在移動，每次移動結束後再確認
    adjust();
  };

  map.on('popupopen', e => {
    popup = e.popup;
    popup.getElement().addEventListener('toggle', request, true); // toggle 不會冒泡，需在捕獲階段接收
    request();
  });
  map.on('popupclose', () => { popup = null; });
  map.on('moveend', adjust);
  map.on('dragstart', () => { attempts = 0; }); // 使用者自己移動地圖時不干預

  return request;
}

// 地圖要平移多少，才能讓 rect 進入可視範圍；放不下時優先露出上緣與左緣
function offsetIntoView(rect) {
  const top = nav.getBoundingClientRect().bottom + GAP;
  const bottom = hud.getBoundingClientRect().top - GAP;
  const x = Math.min(rect.left - GAP, Math.max(0, rect.right - (window.innerWidth - GAP)));
  const y = Math.min(rect.top - top, Math.max(0, rect.bottom - bottom));
  return [Math.round(x), Math.round(y)];
}

export function initLayout() {
  const sync = () => {
    const root = document.documentElement.style;
    root.setProperty('--navbar-h', `${nav.offsetHeight}px`);
    root.setProperty('--hud-h', `${hud.offsetHeight}px`);
  };

  sync();
  window.addEventListener('resize', sync);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(sync);
    observer.observe(nav);
    observer.observe(hud);
  }
}
