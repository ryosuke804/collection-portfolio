const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'ja',
};

function extractJsonParse(html, key) {
  const startMarker = key + ': JSON.parse("';
  const startIdx = html.indexOf(startMarker);
  if (startIdx === -1) return null;
  const jsonStart = startIdx + startMarker.length;
  let i = jsonStart;
  while (i < html.length) {
    if (html[i] === '\\') { i += 2; continue; }
    if (html[i] === '"') break;
    i++;
  }
  const raw = html.substring(jsonStart, i);
  const unescaped = raw.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  return JSON.parse(unescaped);
}

// Fetch 100 pages in parallel for comprehensive article coverage
console.log('=== Parallel fetch: 100 pages ===');
const start = Date.now();

// Batch into groups of 20 to avoid overwhelming the server
const allArticles = [];
for (let batch = 0; batch < 5; batch++) {
  const promises = [];
  for (let i = 0; i < 20; i++) {
    const page = batch * 20 + i + 1;
    promises.push(
      fetch(`https://snkrdunk.com/departments/hobby?page=${page}`, { headers: HEADERS })
        .then(r => r.text())
        .then(html => {
          // Also get hottest products from page 1
          if (page === 1) {
            const keys = ['hottestHobbies', 'latestHobbies', 'usedHobbies', 'beforeReleaseHobbies'];
            for (const k of keys) {
              const items = extractJsonParse(html, k);
              if (items) items.forEach(item => allArticles.push({ _isProduct: true, ...item }));
            }
          }
          return extractJsonParse(html, 'articles');
        })
        .catch(() => [])
    );
  }
  const results = await Promise.all(promises);
  results.flat().filter(Boolean).forEach(a => allArticles.push(a));
}

const elapsed = Date.now() - start;
console.log(`${allArticles.length} items in ${elapsed}ms`);

// Deduplicate by id
const seen = new Set();
const unique = allArticles.filter(a => {
  if (seen.has(a.id)) return false;
  seen.add(a.id);
  return true;
});
console.log(`Unique: ${unique.length}`);

// Search tests
function search(keyword) {
  const q = keyword.toLowerCase();
  return unique.filter(a => {
    const text = (a.title || a.localizedName || a.name || '').toLowerCase();
    return text.includes(q);
  });
}

const tests = ['リザードン', 'ピカチュウ', 'ミュウツー', 'リーリエ', 'カイリュー', 'ゲッコウガ', 'ナンジャモ', 'カシオペア', 'ルギア', 'ブラッキー'];
for (const keyword of tests) {
  const results = search(keyword);
  console.log(`\n${keyword}: ${results.length} hits`);
  results.slice(0, 5).forEach(a => {
    const title = a.title || a.localizedName || a.name;
    const isProduct = a._isProduct ? ' [商品]' : ' [記事]';
    console.log(`  id:${a.id} ${title.substring(0, 70)}${isProduct}`);
  });
  if (results.length > 5) console.log(`  ... +${results.length - 5} more`);
}
