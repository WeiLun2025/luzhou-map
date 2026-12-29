import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateData } from '../js/data.js';
import { describeDashboard, describePlaces } from '../js/scenario-content.js';

const readText = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const readData = () => JSON.parse(readText('luzhou_pois.json'));
const data = readData();
const place = (id, scenario) => describePlaces(data, scenario).find(p => p.id === id);

test('真實資料檔通過驗證', () => {
  assert.equal(validateData(readData()).features.length, data.features.length);
});

test('每個地點在兩個情境下都有好處、隱憂、事實與未確定事項', () => {
  for (const scenario of ['A', 'B']) {
    const places = describePlaces(data, scenario);
    assert.equal(places.length, data.features.length);
    for (const view of places) {
      for (const key of ['title', 'badge', 'headline']) assert.ok(view[key]?.trim(), `${view.id} 缺少 ${key}`);
      for (const key of ['pros', 'cons', 'facts', 'unknowns']) {
        assert.ok(view[key].length > 0, `${view.id} 情境 ${scenario} 缺少 ${key}`);
      }
    }
  }
});

test('切換情境只換推演，事實與未確定事項不變', () => {
  for (const { id } of data.features) {
    const a = place(id, 'A');
    const b = place(id, 'B');
    assert.equal(a.title, b.title);
    assert.deepEqual(a.facts, b.facts);
    assert.deepEqual(a.unknowns, b.unknowns);
    assert.notDeepEqual(a.pros, b.pros);
    assert.notDeepEqual(a.cons, b.cons);
  }
});

test('每項事實都帶有可點開的來源', () => {
  for (const view of describePlaces(data, 'A')) {
    for (const fact of view.facts) {
      assert.ok(fact.sources.length > 0, `${view.id}：${fact.text}`);
      for (const source of fact.sources) {
        assert.ok(source.title);
        assert.match(source.url, /^https:\/\//);
      }
    }
  }
});

test('路線標明是市府規劃還是居民推演，點位顯示位置', () => {
  assert.equal(place('route_huanti', 'A').routeLabel, '市府規劃動線');
  assert.equal(place('route_yongan_changrong', 'A').routeLabel, '居民推演路徑');
  assert.equal(place('poi_market', 'A').routeLabel, undefined);
  assert.ok(place('poi_market', 'A').location);
});

test('儀表板依情境顯示對應文字', () => {
  const [traffic] = describeDashboard(data, 'B');
  assert.deepEqual(traffic, { label: '批發採購車流', text: '不增加三重市場車流' });
  assert.equal(describeDashboard(data, 'A').length, data.dashboard.length);
});

test('查無依據的說法不會再出現', () => {
  const text = readText('luzhou_pois.json') + readText('index.html');
  for (const claim of ['上千輛', 'km/h', '財務的考量', '找不到', '6-8 米', '若設水肥']) {
    assert.ok(!text.includes(claim), `仍出現「${claim}」`);
  }
});

test('不用紅綠燈號或警示符號暗示哪個情境比較好', () => {
  const text = readText('luzhou_pois.json') + readText('index.html') + JSON.stringify(describePlaces(data, 'A')) + JSON.stringify(describePlaces(data, 'B'));
  for (const mark of ['🔴', '🟢', '⚠️']) assert.ok(!text.includes(mark), `仍出現「${mark}」`);
});

const props = d => d.features[0].properties;
const broken = [
  ['不是 FeatureCollection', d => { d.type = 'Feature'; }, /FeatureCollection/],
  ['沒有地點', d => { d.features = []; }, /features/],
  ['地點 id 重複', d => { d.features[1].id = d.features[0].id; }, /poi_market.*重複/],
  ['不支援的圖形', d => { d.features[0].geometry.type = 'Polygon'; }, /poi_market.*Polygon/],
  ['座標不是數字', d => { d.features[0].geometry.coordinates = ['121', 25]; }, /poi_market.*座標/],
  ['缺少名稱', d => { delete props(d).name; }, /poi_market.*name/],
  ['缺少情境', d => { delete props(d).scenario_B; }, /poi_market.*scenario_B/],
  ['只寫好處沒寫隱憂', d => { props(d).scenario_B.cons = []; }, /poi_market.*scenario_B.*cons/],
  ['推演內容空白', d => { props(d).scenario_A.pros = [' ']; }, /poi_market.*scenario_A.*pros/],
  ['事實沒有來源', d => { props(d).facts[0].sources = []; }, /poi_market.*第 1 項事實.*來源/],
  ['來源代號不存在', d => { props(d).facts[0].sources = ['nope']; }, /poi_market.*nope/],
  ['來源網址無效', d => { Object.values(d.sources)[0].url = 'javascript:alert(1)'; }, /sources.*https/],
  ['路線沒標明類型', d => { delete d.features.find(f => f.id === 'route_huanti').properties.route_type; }, /route_huanti.*route_type/],
  ['儀表板缺文字', d => { delete d.dashboard[0].scenario_B.text; }, /dashboard.*scenario_B/],
];
for (const [name, breakIt, message] of broken) {
  test(`資料錯誤時指出位置：${name}`, () => {
    const d = readData();
    breakIt(d);
    assert.throws(() => validateData(d), message);
  });
}
