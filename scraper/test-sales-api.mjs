const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'ja',
};

async function fetchSalesPrice(apparelId, optionId, label) {
  const params = optionId ? `?sales_chart_option_id=${optionId}` : '';
  const url = `https://snkrdunk.com/v1/apparels/${apparelId}/sales-chart/used${params}`;
  const res = await fetch(url, { headers: HEADERS });
  const data = await res.json();

  if (data.points && data.points.length > 0) {
    const last = data.points[data.points.length - 1];
    const date = new Date(last[0]).toISOString().split('T')[0];
    console.log(`  ${label}: ¥${last[1].toLocaleString()} (${date}, ${data.points.length}件の履歴)`);
  } else {
    console.log(`  ${label}: 売買履歴なし`);
  }
}

console.log('=== リザードンex SAR (162095) ===');
await fetchSalesPrice(162095, null, '全状態');
await fetchSalesPrice(162095, 18, '状態A');
await fetchSalesPrice(162095, 19, '状態B');
await fetchSalesPrice(162095, 22, 'PSA10');
