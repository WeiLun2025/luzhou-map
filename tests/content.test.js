import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateData } from '../js/data.js';
import { describeDashboard, describePlace } from '../js/scenario-content.js';

const readData = () => JSON.parse(readFileSync(new URL('../luzhou_pois.json', import.meta.url), 'utf8'));
const data = readData();
const place = id => data.features.find(f => f.id === id);

test('真實資料檔通過驗證', () => {
  assert.equal(validateData(readData()).features.length, data.features.length);
});

test('每個地點在兩個情境下都有完整的彈窗內容', () => {
  for (const feature of data.features) {
    for (const scenario of ['A', 'B']) {
      const view = describePlace(feature, scenario);
      for (const key of ['title', 'badge', 'headline', 'impact']) {
        assert.ok(view[key]?.trim(), `${feature.id} 情境 ${scenario} 缺少 ${key}`);
      }
    }
  }
});

test('切換情境會換掉推演內容，但地點不變', () => {
  const a = describePlace(place('poi_hospital'), 'A');
  const b = describePlace(place('poi_hospital'), 'B');
  assert.equal(a.title, b.title);
  assert.equal(a.badge, '🔴 若市場遷入蘆洲');
  assert.equal(b.badge, '🟢 若市場不遷入');
  assert.notEqual(a.impact, b.impact);
});

test('點位顯示位置說明，路線顯示路況', () => {
  const point = describePlace(place('poi_market'), 'A');
  assert.equal(point.kind, 'point');
  assert.ok(point.location);
  assert.equal(point.flowStatus, undefined);

  const route = describePlace(place('route_huanti'), 'A');
  assert.equal(route.kind, 'route');
  assert.ok(route.flowStatus);
  assert.equal(route.location, undefined);
});

test('路線在情境 A 為虛線、情境 B 為實線', () => {
  assert.equal(describePlace(place('route_huanti'), 'A').line.dashArray, '18, 8');
  assert.equal(describePlace(place('route_huanti'), 'B').line.dashArray, null);
});

test('儀表板依情境顯示對應文字', () => {
  const [traffic] = describeDashboard(data, 'B');
  assert.deepEqual(traffic, { label: '批發採購車流', text: '不增加三重市場車流', tone: 'safe' });
  assert.equal(describeDashboard(data, 'A').length, data.dashboard.length);
});

test('查無依據的說法不會再出現', () => {
  const text = readFileSync(new URL('../luzhou_pois.json', import.meta.url), 'utf8') +
    readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const claim of ['上千輛', 'km/h', '財務的考量', '找不到', '6-8 米', '若設水肥']) {
    assert.ok(!text.includes(claim), `仍出現「${claim}」`);
  }
});

const broken = [
  ['不是 FeatureCollection', d => { d.type = 'Feature'; }, /FeatureCollection/],
  ['沒有地點', d => { d.features = []; }, /features/],
  ['地點 id 重複', d => { d.features[1].id = d.features[0].id; }, /poi_market.*重複/],
  ['不支援的圖形', d => { d.features[0].geometry.type = 'Polygon'; }, /poi_market.*Polygon/],
  ['座標不是數字', d => { d.features[0].geometry.coordinates = ['121', 25]; }, /poi_market.*座標/],
  ['缺少名稱', d => { delete d.features[0].properties.name; }, /poi_market.*name/],
  ['缺少情境', d => { delete d.features[0].properties.scenario_B; }, /poi_market.*scenario_B/],
  ['推演內容空白', d => { d.features[0].properties.scenario_A.impact = ' '; }, /poi_market.*scenario_A.*impact/],
  ['儀表板缺文字', d => { delete d.dashboard[0].scenario_B.text; }, /dashboard.*scenario_B/],
];
for (const [name, breakIt, message] of broken) {
  test(`資料錯誤時指出位置：${name}`, () => {
    const d = readData();
    breakIt(d);
    assert.throws(() => validateData(d), message);
  });
}
