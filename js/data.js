// 讀取並驗證資料檔。資料有誤時，錯誤訊息會指出是哪一筆、哪個欄位。

import { ROUTE_LABELS } from './scenario-content.js';

const DATA_URL = new URL('../luzhou_pois.json', import.meta.url);
const SCENARIO_KEYS = ['scenario_A', 'scenario_B'];

export async function loadData() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`無法載入 luzhou_pois.json（HTTP ${res.status}）`);
  return validateData(await res.json());
}

export function validateData(data) {
  if (data?.type !== 'FeatureCollection') throw new Error('資料檔的 type 必須是 FeatureCollection');
  if (!data.features?.length) throw new Error('資料檔沒有任何地點（features）');

  const sources = data.sources ?? {};
  for (const [key, source] of Object.entries(sources)) {
    requireText(`sources 的 ${key}`, source, 'title');
    if (!/^https:\/\//.test(source.url)) throw new Error(`sources 的 ${key}：url 必須以 https:// 開頭`);
  }

  const ids = new Set();
  for (const feature of data.features) {
    const { id } = feature;
    if (!isText(id)) throw new Error('有地點缺少 id');
    if (ids.has(id)) throw new Error(`${id}：id 重複`);
    ids.add(id);

    validateGeometry(id, feature.geometry);
    validateProperties(id, feature, sources);
  }

  if (!data.dashboard?.length) throw new Error('資料檔沒有儀表板項目（dashboard）');
  data.dashboard.forEach((item, i) => {
    requireText(`dashboard 第 ${i + 1} 項`, item, 'label');
    for (const key of SCENARIO_KEYS) {
      requireText(`dashboard 第 ${i + 1} 項的 ${key}`, item[key], 'text');
      requireText(`dashboard 第 ${i + 1} 項的 ${key}`, item[key], 'tone');
    }
  });

  return data;
}

function validateProperties(id, { geometry, properties }, sources) {
  requireText(id, properties, 'name');
  if (geometry.type === 'LineString' && !ROUTE_LABELS[properties.route_type]) {
    throw new Error(`${id}：route_type 必須是 ${Object.keys(ROUTE_LABELS).join(' 或 ')}`);
  }

  if (!properties.facts?.length) throw new Error(`${id}：缺少 facts`);
  properties.facts.forEach((fact, i) => {
    const where = `${id} 的第 ${i + 1} 項事實`;
    requireText(where, fact, 'text');
    if (!fact.sources?.length) throw new Error(`${where}：缺少來源`);
    for (const key of fact.sources) {
      if (!sources[key]) throw new Error(`${where}：來源「${key}」不在 sources 清單中`);
    }
  });
  requireTextList(id, properties, 'unknowns');

  for (const key of SCENARIO_KEYS) {
    const where = `${id} 的 ${key}`;
    requireText(where, properties[key], 'headline');
    requireTextList(where, properties[key], 'pros');
    requireTextList(where, properties[key], 'cons');
  }
}

function validateGeometry(id, geometry) {
  const { type, coordinates } = geometry ?? {};
  if (type !== 'Point' && type !== 'LineString') throw new Error(`${id}：不支援的圖形 ${type}`);

  const points = type === 'Point' ? [coordinates] : coordinates;
  const valid = Array.isArray(points) && points.length > 0 &&
    points.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite));
  if (!valid) throw new Error(`${id}：座標必須是 [經度, 緯度] 數字`);
}

function requireText(where, object, key) {
  if (!isText(object?.[key])) throw new Error(`${where}：缺少 ${key}`);
}

function requireTextList(where, object, key) {
  const list = object?.[key];
  if (!list?.length || !list.every(isText)) throw new Error(`${where}：${key} 至少要有一項，且不可空白`);
}

function isText(value) {
  return typeof value === 'string' && value.trim() !== '';
}
