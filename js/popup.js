// 點位與路線共用的彈窗與浮動提示

export function popupHtml(view) {
  return `
    <div class="popup-container">
      <div class="popup-header-row">
        <span class="popup-badge popup-badge-${view.tone}">${view.badge}</span>
      </div>
      <h3 class="popup-title">${view.title}</h3>
      <div class="popup-headline-box ${view.tone}">${view.headline}</div>
      <div class="popup-impact-text">${view.impact}</div>
      ${view.flowStatus ? `<div class="popup-flow-note ${view.tone}">🚦 <b>日常路況體感：</b>${view.flowStatus}</div>` : ''}
      ${view.location ? `<div class="popup-location-tag">📍 ${view.location}</div>` : ''}
      <div class="popup-footer-box">
        <div class="popup-disclaimer">
          💡 本站由在地居民依公開資料整理與推演，非官方評估。資料來源請見上方「爭議始末」。
        </div>
      </div>
    </div>
  `;
}

export function tooltipHtml(view) {
  return `
    <div class="tooltip-title">${view.kind === 'point' ? '📍' : '🚦'} ${view.title}</div>
    <div class="tooltip-headline ${view.tone}">${view.headline}</div>
  `;
}

export function tooltipOptions(view) {
  return {
    sticky: true,
    direction: 'top',
    offset: view.kind === 'point' ? [0, -14] : [0, -10],
    className: view.tone === 'danger' ? 'traffic-tooltip' : 'traffic-tooltip traffic-tooltip-safe',
  };
}
