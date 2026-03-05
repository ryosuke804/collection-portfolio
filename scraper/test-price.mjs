const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'ja',
};

function parseYen(str) {
  const cleaned = str.replace(/[,、〜~円¥￥\s—-]/g, '');
  if (!cleaned) return null;
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
}

async function test(id) {
  const res = await fetch('https://snkrdunk.com/apparels/' + id, { headers: HEADERS });
  const html = await res.text();

  const usedPriceMatch = html.match(/apparel-summary-used-min-price="([^"]+)"/);
  const newPriceMatch = html.match(/apparel-summary-min-price="([^"]+)"/);
  const priceStr = usedPriceMatch?.[1] ?? newPriceMatch?.[1];

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/);
  const name = titleMatch ? titleMatch[1].replace(/\s*[|｜].*$/, '').replace(/の通販.*$/, '').trim() : '';

  console.log('ID:', id);
  console.log('  usedPrice:', usedPriceMatch?.[1]);
  console.log('  newPrice:', newPriceMatch?.[1]);
  console.log('  parsed:', priceStr ? parseYen(priceStr) : null);
  console.log('  name:', name);
}

// Test with リザードンex SAR
await test(162095);
