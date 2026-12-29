// 給定資料與情境（'A' 或 'B'），算出畫面要顯示的內容。不接觸 DOM 與地圖。

const BADGES = {
  A: '情境 A：市場遷入蘆洲',
  B: '情境 B：市場不遷入',
};

export const ROUTE_LABELS = {
  official: '市府規劃動線',
  projected: '居民推演路徑',
};

export function describePlaces(data, scenario) {
  return data.features.map(feature => describePlace(feature, scenario, data.sources));
}

function describePlace({ id, geometry, properties }, scenario, sources) {
  const { headline, pros, cons } = properties[`scenario_${scenario}`];
  const view = {
    id,
    coordinates: geometry.coordinates,
    title: properties.name,
    badge: BADGES[scenario],
    headline,
    pros,
    cons,
    // 事實與未確定事項不隨情境改變
    facts: properties.facts.map(fact => ({ text: fact.text, sources: fact.sources.map(key => sources[key]) })),
    unknowns: properties.unknowns,
  };

  return geometry.type === 'Point'
    ? { ...view, kind: 'point', location: properties.location_description }
    : { ...view, kind: 'route', routeType: properties.route_type, routeLabel: ROUTE_LABELS[properties.route_type] };
}

export function describeDashboard(data, scenario) {
  return data.dashboard.map(item => ({ label: item.label, ...item[`scenario_${scenario}`] }));
}
