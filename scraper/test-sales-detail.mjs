const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
  Accept: 'application/json',
  'Accept-Language': 'ja',
};

async function compare(apparelId) {
  // Fetch all and A separately
  const urls = [
    [`/v1/apparels/${apparelId}/sales-chart/used`, 'all (no filter)'],
    [`/v1/apparels/${apparelId}/sales-chart/used?sales_chart_option_id=18`, 'A (id=18)'],
    [`/v1/apparels/${apparelId}/sales-chart/used?sales_chart_option_id=22`, 'PSA10 (id=22)'],
  ];

  for (const [path, label] of urls) {
    const res = await fetch(`https://snkrdunk.com${path}`, { headers: HEADERS });
    const data = await res.json();
    const pts = data.points || [];
    console.log(`${label}: ${pts.length} points`);
    if (pts.length > 0) {
      console.log(`  first: [${new Date(pts[0][0]).toISOString().split('T')[0]}, ¥${pts[0][1]}]`);
      console.log(`  last:  [${new Date(pts[pts.length-1][0]).toISOString().split('T')[0]}, ¥${pts[pts.length-1][1]}]`);
    }
    // Check if points are identical
    if (pts.length > 0) {
      // Look for a point where values differ from the "all" set
      console.log(`  sample mid: [${new Date(pts[Math.floor(pts.length/2)][0]).toISOString().split('T')[0]}, ¥${pts[Math.floor(pts.length/2)][1]}]`);
    }
    console.log();
  }
}

await compare(162095);
