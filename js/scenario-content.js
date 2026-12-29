// 給定資料與情境（'A' 或 'B'），算出畫面要顯示的內容。不接觸 DOM 與地圖。

const SCENARIOS = {
  A: { badge: '🔴 若市場遷入蘆洲', tone: 'danger' },
  B: { badge: '🟢 若市場不遷入', tone: 'safe' },
};

export const ROUTE_LABELS = {
  official: '市府規劃動線',
  projected: '居民推演路徑',
};

export function describePlaces(data, scenario) {
  return data.features.map(feature => describePlace(feature, scenario, data.sources));
}

function describePlace({ id, geometry, properties }, scenario, sources) {
  const { headline, pros, cons, badge_color, color, weight, opacity, dashArray } = properties[`scenario_${scenario}`];
  const view = {
    id,
    coordinates: geometry.coordinates,
    title: properties.name,
    ...SCENARIOS[scenario],
    headline,
    pros,
    cons,
    // 事實與未確定事項不隨情境改變
    facts: properties.facts.map(fact => ({ text: fact.text, sources: fact.sources.map(key => sources[key]) })),
    unknowns: properties.unknowns,
  };

  return geometry.type === 'Point'
    ? { ...view, kind: 'point', location: properties.location_description, color: badge_color }
    : { ...view, kind: 'route', routeLabel: ROUTE_LABELS[properties.route_type], line: { color, weight, opacity, dashArray } };
}

export function describeDashboard(data, scenario) {
  return data.dashboard.map(item => ({ label: item.label, ...item[`scenario_${scenario}`] }));
}
