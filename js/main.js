// 進入點：載入資料、保存目前情境，並串接各模組

import { createMap } from './base-map.js';
import { renderDashboard } from './dashboard.js';
import { loadData } from './data.js';
import { initLandingModal } from './landing-modal.js';
import { initLayout } from './layout.js';
import { createPlaceLayers } from './place-layers.js';
import { describeDashboard, describePlace } from './scenario-content.js';

const btnA = document.getElementById('btnScenarioA');
const btnB = document.getElementById('btnScenarioB');
const btnTraffic = document.getElementById('btnToggleTraffic');

const layers = createPlaceLayers(createMap());
let data = null;
let scenario = 'A';
let routesVisible = true;

function render() {
  btnA.classList.toggle('active', scenario === 'A');
  btnB.classList.toggle('active', scenario === 'B');
  if (!data) return;
  layers.render(data.features.map(feature => ({ feature, view: describePlace(feature, scenario) })));
  renderDashboard(describeDashboard(data, scenario));
}

function setScenario(next) {
  scenario = next;
  render();
}

btnA.addEventListener('click', () => setScenario('A'));
btnB.addEventListener('click', () => setScenario('B'));
btnTraffic.addEventListener('click', () => {
  routesVisible = !routesVisible;
  btnTraffic.classList.toggle('active-filter', routesVisible);
  btnTraffic.textContent = `🚦 車流圖層：已${routesVisible ? '開啟' : '關閉'}`;
  layers.setRoutesVisible(routesVisible);
});

initLayout();
initLandingModal();

try {
  data = await loadData();
  render();
} catch (err) {
  console.error('資料載入失敗：', err);
  alert('無法載入地圖資料，請稍後重新整理頁面。');
}
