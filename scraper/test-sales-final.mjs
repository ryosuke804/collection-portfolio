const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
  Accept: 'application/json',
  'Accept-Language': 'ja',
};

async function fetchPrice(apparelId, optionId, label) {
  const params = optionId != null ? `?salesChartOptionId=${optionId}` : '';
  const url = `https://snkrdunk.com/v1/apparels/${apparelId}/sales-chart/used${params}`;
  const res = await fetch(url, { headers: HEADERS });
  const data = await res.json();
  const pts = data.points || [];
  if (pts.length > 0) {
    const last = pts[pts.length - 1];
    console.log(`  ${label}: ¥${last[1].toLocaleString()} (${new Date(last[0]).toISOString().split('T')[0]}, ${pts.length}件)`);
  } else {
    console.log(`  ${label}: 売買履歴なし`);
  }
}

console.log('=== リザードンex SAR (162095) ===');
await fetchPrice(162095, null, '全状態');
await fetchPrice(162095, 18, '状態A');
await fetchPrice(162095, 19, '状態B');
await fetchPrice(162095, 20, '状態C');
await fetchPrice(162095, 22, 'PSA10');
await fetchPrice(162095, 23, 'PSA9');
