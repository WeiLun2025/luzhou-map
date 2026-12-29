// 讀取並驗證資料檔。資料有誤時，錯誤訊息會指出是哪一筆、哪個欄位。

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

  const ids = new Set();
  for (const feature of data.features) {
    const { id } = feature;
    if (!isText(id)) throw new Error('有地點缺少 id');
    if (ids.has(id)) throw new Error(`${id}：id 重複`);
    ids.add(id);

    validateGeometry(id, feature.geometry);
    requireText(id, feature.properties, 'name');
    for (const key of SCENARIO_KEYS) {
      requireText(`${id} 的 ${key}`, feature.properties[key], 'headline');
      requireText(`${id} 的 ${key}`, feature.properties[key], 'impact');
    }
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

function isText(value) {
  return typeof value === 'string' && value.trim() !== '';
}
