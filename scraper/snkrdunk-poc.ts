/**
 * スニダン スクレイピング PoC
 *
 * 2つのデータソース:
 * 1. /departments/hobby - 人気カードの最安出品価格 (globalThis.__ssp)
 * 2. /articles/{id} - 個別カードの価格推移テーブル
 */

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "ja",
};

// --- 1. ホビーランディングから人気カード一覧を取得 ---

interface SnkrdunkProduct {
  id: number;
  name: string;
  localizedName: string;
  regularPrice: number | null;
  minPrice: number;
  totalListingCount: number;
  releasedAt: string;
  imageUrl: string | null;
}

export async function fetchHotCards(): Promise<SnkrdunkProduct[]> {
  const res = await fetch("https://snkrdunk.com/departments/hobby", {
    headers: HEADERS,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch hobby page: ${res.status}`);
  }

  const html = await res.text();

  // globalThis.__ssp uses JSON.parse() wrappers:
  //   hottestHobbies: JSON.parse("[{...}]"),
  // Extract the hottestHobbies JSON array string
  const hottestMatch = html.match(
    /hottestHobbies:\s*JSON\.parse\("((?:[^"\\]|\\.)*)"\)/
  );
  if (!hottestMatch) {
    // Debug: try to find what __ssp looks like
    const sspSnippet = html.match(/globalThis\.__ssp\s*=\s*\{([^}]{0,200})/);
    throw new Error(
      `Could not find hottestHobbies JSON.parse. SSP snippet: ${sspSnippet?.[1] ?? "not found"}`
    );
  }

  // The JSON string is escaped (e.g., \" inside), unescape it
  const jsonStr = hottestMatch[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  const items: any[] = JSON.parse(jsonStr);

  return items.map((item) => ({
    id: item.id,
    name: item.name,
    localizedName: item.localizedName ?? item.name,
    regularPrice: item.regularPrice ?? null,
    minPrice: item.minPrice ?? 0,
    totalListingCount: item.totalListingCount ?? 0,
    releasedAt: item.releasedAt ?? "",
    imageUrl: item.primaryMedia?.imageUrl ?? null,
  }));
}

// --- 2. 記事ページから価格推移を取得 ---

interface CardPriceInfo {
  cardName: string;
  setName: string;
  cardNumber: string;
  currentPriceA: number | null;
  currentPricePSA10: number | null;
  buyPriceA: number | null;
  buyPricePSA10: number | null;
  priceHistory: {
    date: string;
    priceA: number | null;
    pricePSA10: number | null;
  }[];
  apparelId: string | null;
}

function parseYen(str: string): number | null {
  const cleaned = str.replace(/[,、〜~円¥￥\s]/g, "");
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, "");
}

export async function fetchArticlePrice(
  articleId: number
): Promise<CardPriceInfo> {
  const res = await fetch(`https://snkrdunk.com/articles/${articleId}/`, {
    headers: HEADERS,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch article ${articleId}: ${res.status}`);
  }

  const html = await res.text();

  // Extract from <title>: 【ポケカ】リーリエの決心 SARの買取・相場価格と値段推移｜メガブレイブ | スニーカーダンク
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/);
  const rawTitle = titleMatch ? titleMatch[1].trim() : "Unknown";

  // Parse card name: between 【ポケカ】 and の買取
  const cardName = rawTitle
    .replace(/^【[^】]*】/, "")
    .replace(/の買取.*$/, "")
    .trim();

  // Parse set name: between ｜ and | (second pipe)
  const setNameMatch = rawTitle.match(/[｜]([^|｜]+?)(?:\s*\||\s*$)/);
  const setName = setNameMatch ? setNameMatch[1].trim() : "";

  // Extract card number: pattern like M1L 091/063 or SV6 123/456
  const numberMatch = html.match(/\b([A-Z0-9]{2,5}\s+\d{2,3}\/\d{2,3})\b/);
  const cardNumber = numberMatch ? numberMatch[1] : "";

  // Extract apparel link
  const apparelMatch = html.match(/\/apparels\/(\d+)/);
  const apparelId = apparelMatch ? apparelMatch[1] : null;

  // --- Extract current prices from table ---
  // Actual HTML: <th style="...">一般相場(状態A)</th>\n<td style="...">52,000円〜</td>
  let currentPriceA: number | null = null;
  let currentPricePSA10: number | null = null;
  let buyPriceA: number | null = null;
  let buyPricePSA10: number | null = null;

  const priceRowPattern =
    /<th[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/g;
  let priceRowMatch;
  while ((priceRowMatch = priceRowPattern.exec(html)) !== null) {
    const label = stripTags(priceRowMatch[1]).trim();
    const value = stripTags(priceRowMatch[2]).trim();
    const price = parseYen(value);

    if (label.includes("一般相場") && label.includes("状態A")) {
      currentPriceA = price;
    } else if (label.includes("一般相場") && label.includes("PSA10")) {
      currentPricePSA10 = price;
    } else if (label.includes("買取価格") && label.includes("状態A")) {
      buyPriceA = price;
    } else if (label.includes("買取価格") && label.includes("PSA10")) {
      buyPricePSA10 = price;
    }
  }

  // --- Extract price history from table rows ---
  // Actual HTML: <td style="..."> \n 2025.09.03 \n </td> <td>55,000円</td> <td>155,000円</td>
  const priceHistory: CardPriceInfo["priceHistory"] = [];
  const historyRowPattern =
    /<tr[^>]*>\s*<td[^>]*>\s*(\d{4}\.\d{2}\.\d{2})\s*<\/td>\s*<td[^>]*>\s*([\s\S]*?)\s*<\/td>\s*<td[^>]*>\s*([\s\S]*?)\s*<\/td>\s*<\/tr>/g;
  let historyMatch;
  while ((historyMatch = historyRowPattern.exec(html)) !== null) {
    const date = historyMatch[1].replace(/\./g, "-");
    const priceA = parseYen(stripTags(historyMatch[2]).trim());
    const pricePSA10 = parseYen(stripTags(historyMatch[3]).trim());
    priceHistory.push({ date, priceA, pricePSA10 });
  }

  return {
    cardName,
    setName,
    cardNumber,
    currentPriceA,
    currentPricePSA10,
    buyPriceA,
    buyPricePSA10,
    priceHistory,
    apparelId,
  };
}

// --- テスト実行 ---

async function main() {
  console.log("=== スニダン スクレイピング PoC ===\n");

  // Test 1: Fetch hot cards
  console.log("--- 1. 人気カード一覧 (ホビーランディング) ---");
  try {
    const hotCards = await fetchHotCards();
    console.log(`取得件数: ${hotCards.length}`);
    for (const card of hotCards.slice(0, 8)) {
      console.log(
        `  [${card.id}] ${card.localizedName || card.name} | 最安 ¥${card.minPrice.toLocaleString()} | 出品${card.totalListingCount}`
      );
    }
  } catch (e) {
    console.error("人気カード取得エラー:", e);
  }

  console.log("");

  // Test 2: Fetch article price
  console.log("--- 2. 記事ページ価格 (リーリエの決心 SAR) ---");
  try {
    const priceInfo = await fetchArticlePrice(29003);
    console.log(`  カード名: ${priceInfo.cardName}`);
    console.log(`  セット: ${priceInfo.setName}`);
    console.log(`  番号: ${priceInfo.cardNumber}`);
    console.log(
      `  状態A相場: ${priceInfo.currentPriceA ? `¥${priceInfo.currentPriceA.toLocaleString()}` : "取得不可"}`
    );
    console.log(
      `  PSA10相場: ${priceInfo.currentPricePSA10 ? `¥${priceInfo.currentPricePSA10.toLocaleString()}` : "取得不可"}`
    );
    console.log(
      `  買取(A): ${priceInfo.buyPriceA ? `¥${priceInfo.buyPriceA.toLocaleString()}` : "取得不可"}`
    );
    console.log(
      `  買取(PSA10): ${priceInfo.buyPricePSA10 ? `¥${priceInfo.buyPricePSA10.toLocaleString()}` : "取得不可"}`
    );
    console.log(`  商品ID: ${priceInfo.apparelId}`);
    console.log(`  価格履歴: ${priceInfo.priceHistory.length}件`);
    for (const h of priceInfo.priceHistory.slice(0, 5)) {
      console.log(
        `    ${h.date} | A: ${h.priceA ? `¥${h.priceA.toLocaleString()}` : "—"} | PSA10: ${h.pricePSA10 ? `¥${h.pricePSA10.toLocaleString()}` : "—"}`
      );
    }
  } catch (e) {
    console.error("記事価格取得エラー:", e);
  }
}

main();
