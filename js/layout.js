// 量測頂部導覽列與底部儀表板，讓彈窗與地圖控制項避開它們（桌機與手機通用）

// 所有彈窗共用同一組 Point 物件，視窗尺寸改變時直接修改數值，不需重新綁定彈窗
const paddingTopLeft = L.point(20, 95);
const paddingBottomRight = L.point(20, 90);

export function popupOptions() {
  return {
    autoPan: true,
    autoPanPaddingTopLeft: paddingTopLeft,
    autoPanPaddingBottomRight: paddingBottomRight,
    maxWidth: Math.min(300, window.innerWidth - 48),
  };
}

// 展開或收合彈窗內的區塊會改變高度，超出導覽列時把地圖往下移
export function keepPopupInView(map) {
  map.on('popupopen', ({ popup }) => {
    popup.getElement().addEventListener('toggle', () => {
      const overflow = paddingTopLeft.y - popup.getElement().getBoundingClientRect().top;
      if (overflow > 0) map.panBy([0, -overflow]);
    }, true); // toggle 事件不會冒泡，需在捕獲階段接收
  });
}

export function initLayout() {
  const nav = document.querySelector('.top-navbar');
  const hud = document.getElementById('hudBar');

  const sync = () => {
    const root = document.documentElement.style;
    root.setProperty('--navbar-h', `${nav.offsetHeight}px`);
    root.setProperty('--hud-h', `${hud.offsetHeight}px`);
    paddingTopLeft.y = Math.round(nav.getBoundingClientRect().bottom) + 12;
    paddingBottomRight.y = Math.max(0, Math.round(window.innerHeight - hud.getBoundingClientRect().top)) + 12;
  };

  sync();
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', sync);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(sync);
    observer.observe(nav);
    observer.observe(hud);
  }
}
