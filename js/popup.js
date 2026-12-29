// 點位與路線共用的彈窗與浮動提示

export function popupHtml(view) {
  return `
    <div class="popup-container">
      <div class="popup-header-row">
        <span class="popup-badge popup-badge-${view.tone}">${view.badge}</span>
        ${view.routeLabel ? `<span class="popup-route-label">${view.routeLabel}</span>` : ''}
      </div>
      <h3 class="popup-title">${view.title}</h3>
      ${view.location ? `<div class="popup-location-tag">📍 ${view.location}</div>` : ''}
      <div class="popup-headline-box ${view.tone}">${view.headline}</div>

      <section class="popup-projection">
        <h4>💭 居民推演</h4>
        <h5>可能的好處</h5>
        ${listHtml(view.pros)}
        <h5>可能的隱憂</h5>
        ${listHtml(view.cons)}
      </section>

      <details class="popup-section">
        <summary>✅ 已查證事實（${view.facts.length}）</summary>
        ${listHtml(view.facts.map(factHtml))}
      </details>
      <details class="popup-section">
        <summary>❓ 尚未確定（${view.unknowns.length}）</summary>
        ${listHtml(view.unknowns)}
      </details>

      <div class="popup-disclaimer">由在地居民依公開資料整理與推演，非官方評估。</div>
    </div>
  `;
}

function listHtml(items) {
  return `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
}

function factHtml({ text, sources }) {
  const links = sources.map(({ title, url }) => `<a href="${url}" target="_blank" rel="noopener">${title}</a>`);
  return `${text}<span class="popup-source">來源：${links.join('、')}</span>`;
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
