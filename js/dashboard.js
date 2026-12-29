// 底部儀表板

export function renderDashboard(items) {
  document.getElementById('hudBar').innerHTML = items.map(item => `
    <div class="hud-item">
      <span class="hud-label">${item.label}</span>
      <span class="hud-value ${item.tone}">${item.text}</span>
    </div>
  `).join('');
}
