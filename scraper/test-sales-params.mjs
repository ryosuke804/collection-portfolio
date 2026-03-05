const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
  Accept: 'application/json',
  'Accept-Language': 'ja',
};

const apparelId = 162095;
const base = `https://snkrdunk.com/v1/apparels/${apparelId}/sales-chart/used`;

// Try different parameter names
const tests = [
  ['no filter', ''],
  ['sales_chart_option_id=22', '?sales_chart_option_id=22'],
  ['salesChartOptionId=22', '?salesChartOptionId=22'],
  ['option_id=22', '?option_id=22'],
  ['condition_id=22', '?condition_id=22'],
  // Try the actual URL from html: maybe /22 at end
  ['path /22', ''],  // will override URL below
];

for (const [label, params] of tests) {
  let url = base + params;
  if (label === 'path /22') {
    url = `https://snkrdunk.com/v1/apparels/${apparelId}/sales-chart/used/22`;
  }
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) {
      console.log(`${label}: HTTP ${res.status}`);
      continue;
    }
    const data = await res.json();
    const pts = data.points || [];
    console.log(`${label}: ${pts.length} points, last=${pts.length > 0 ? pts[pts.length-1][1] : 'N/A'}`);
  } catch(e) {
    console.log(`${label}: error - ${e.message}`);
  }
}

// Also try POST
try {
  const res = await fetch(base, {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sales_chart_option_id: 22 }),
  });
  console.log(`POST body: HTTP ${res.status}`);
} catch(e) {
  console.log(`POST: ${e.message}`);
}
