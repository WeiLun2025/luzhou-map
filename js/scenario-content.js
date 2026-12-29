// 給定資料與情境（'A' 或 'B'），算出畫面要顯示的內容。不接觸 DOM 與地圖。

const SCENARIOS = {
  A: { badge: '🔴 若市場遷入蘆洲', tone: 'danger', markerColor: '#FF3344', line: { color: '#FF2A3A', weight: 7 } },
  B: { badge: '🟢 若市場不遷入', tone: 'safe', markerColor: '#10B981', line: { color: '#10B981', weight: 5 } },
};

export function describePlace(feature, scenario) {
  const { name, location_description: location, [`scenario_${scenario}`]: content } = feature.properties;
  const defaults = SCENARIOS[scenario];

  const view = {
    title: name,
    badge: defaults.badge,
    tone: defaults.tone,
    headline: content.headline,
    impact: content.impact,
  };

  if (feature.geometry.type === 'Point') {
    return { ...view, kind: 'point', location, color: content.badge_color ?? defaults.markerColor };
  }
  return {
    ...view,
    kind: 'route',
    flowStatus: content.flow_status,
    line: {
      color: content.color ?? defaults.line.color,
      weight: content.weight ?? defaults.line.weight,
      opacity: content.opacity ?? 0.85,
      dashArray: content.dashArray ?? null,
    },
  };
}

export function describeDashboard(data, scenario) {
  return data.dashboard.map(item => ({ label: item.label, ...item[`scenario_${scenario}`] }));
}
