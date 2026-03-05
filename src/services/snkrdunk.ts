export interface SnkrdunkSearchResult {
  id: number;
  title: string;
  imageUrl: string | null;
  type: "product";
}

export type SearchCategory = "card" | "box";

interface SalesChartResponse {
  points?: [number, number][];
  salesChartOption?: { id: number; localizedName: string }[];
}

interface RelativeItem {
  dataType?: string;
  objectId?: string | number;
}

const IS_WEB = typeof window !== "undefined" && typeof document !== "undefined";
const SNKR_BASE = "https://snkrdunk.com";
const WEB_PROXY_BASE =
  (typeof process !== "undefined" && process.env.EXPO_PUBLIC_SNKR_PROXY_ORIGIN) ||
  "http://localhost:8787";

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
  Accept: "text/html,application/xhtml+xml,application/json",
  "Accept-Language": "ja",
};

const SEARCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  Accept: "text/html",
  "Accept-Language": "ja",
};

const BOX_CONDITIONS = new Set(["shrink_yes", "shrink_no"]);

function getRequestHeaders(base: Record<string, string>) {
  return IS_WEB ? undefined : base;
}

function buildSnkrdunkUrl(path: string): string {
  return `${IS_WEB ? WEB_PROXY_BASE : SNKR_BASE}${path}`;
}

function normalizeKeyword(keyword: string): string {
  return keyword.normalize("NFKC").replace(/\s+/g, " ").trim();
}

function tokenizeKeyword(keyword: string): string[] {
  const normalized = normalizeKeyword(keyword).toLowerCase();
  if (!normalized) return [];

  const compact = normalized.replace(/\s+/g, "");
  const tokens = new Set<string>([normalized, compact]);
  normalized
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .forEach((t) => tokens.add(t));

  return Array.from(tokens);
}

function scoreTitle(title: string, keyword: string): number {
  const text = normalizeKeyword(title).toLowerCase();
  const tokens = tokenizeKeyword(keyword);
  let score = 0;

  for (const token of tokens) {
    if (text.includes(token)) {
      score += token.length >= 6 ? 5 : 2;
    }
  }

  return score;
}

function isBoxLikeTitle(title: string): boolean {
  const t = title.toLowerCase();
  return t.includes("box") || title.includes("ボックス");
}

function buildSearchQueries(keyword: string, category: SearchCategory): string[] {
  const suffix = category === "box" ? " BOX" : "";
  const normalized = normalizeKeyword(keyword);
  const compact = normalized.replace(/\s+/g, "");

  const queries = [
    `ポケモンカード ${normalized}${suffix}`,
    `${normalized}${suffix}`,
    `${compact}${suffix}`,
    `${normalized} ポケカ${suffix}`,
  ];

  return Array.from(new Set(queries.map((q) => q.trim()).filter(Boolean)));
}

function extractApparelIds(html: string): number[] {
  const seen = new Set<number>();
  const ids: number[] = [];

  const patterns = [
    /snkrdunk\.com(?:%2F|\/)apparels(?:%2F|\/)(\d+)/gi,
    /(?:https?:\/\/)?(?:www\.)?snkrdunk\.com\/apparels\/(\d+)/gi,
    /\/apparels\/(\d+)/gi,
  ];

  for (const pattern of patterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(html)) !== null) {
      const id = parseInt(match[1], 10);
      if (!Number.isFinite(id) || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
    }
  }

  return ids;
}

async function searchViaBrave(keyword: string): Promise<number[]> {
  if (IS_WEB) return [];
  try {
    const query = encodeURIComponent(`site:snkrdunk.com/apparels ${keyword}`);
    const url = `https://search.brave.com/search?q=${query}`;
    const res = await fetch(url, {
      headers: getRequestHeaders(SEARCH_HEADERS),
      redirect: "follow",
    });
    if (!res.ok) return [];
    return extractApparelIds(await res.text());
  } catch {
    return [];
  }
}

async function searchViaDuckDuckGo(keyword: string): Promise<number[]> {
  if (IS_WEB) return [];
  try {
    const query = encodeURIComponent(`site:snkrdunk.com/apparels ${keyword}`);
    const url = `https://html.duckduckgo.com/html/?q=${query}`;
    const res = await fetch(url, {
      headers: getRequestHeaders(SEARCH_HEADERS),
      redirect: "follow",
    });
    if (!res.ok) return [];
    const html = await res.text();
    if (html.includes("anomaly-modal")) return [];
    return extractApparelIds(html);
  } catch {
    return [];
  }
}

async function searchViaRelatives(keyword: string): Promise<number[]> {
  try {
    const url = `${buildSnkrdunkUrl("/v1/search/relatives")}?keywords=${encodeURIComponent(keyword)}`;
    const res = await fetch(url, { headers: getRequestHeaders(HEADERS) });
    if (!res.ok) return [];

    const json = (await res.json()) as { data?: RelativeItem[] };
    const items = Array.isArray(json.data) ? json.data : [];

    const idSet = new Set<number>();
    const articleIds: number[] = [];

    for (const item of items) {
      const type = String(item.dataType ?? "");
      const objectId = String(item.objectId ?? "");

      if (type === "apparel" && /^\d+$/.test(objectId)) {
        idSet.add(Number(objectId));
      }

      if (type === "article" && /^\d+$/.test(objectId)) {
        articleIds.push(Number(objectId));
      }
    }

    const articleHtmlList = await Promise.all(
      articleIds.slice(0, 8).map(async (articleId) => {
        try {
          const articleRes = await fetch(buildSnkrdunkUrl(`/articles/${articleId}`), {
            headers: getRequestHeaders(HEADERS),
          });
          if (!articleRes.ok) return "";
          return await articleRes.text();
        } catch {
          return "";
        }
      })
    );

    for (const html of articleHtmlList) {
      if (!html) continue;
      for (const id of extractApparelIds(html)) {
        idSet.add(id);
      }
    }

    return Array.from(idSet);
  } catch {
    return [];
  }
}

export async function searchApparel(
  keyword: string,
  category: SearchCategory = "card"
): Promise<SnkrdunkSearchResult[]> {
  const normalized = normalizeKeyword(keyword);
  if (!normalized) return [];

  const idSet = new Set<number>();

  const relatedIds = await searchViaRelatives(normalized);
  for (const id of relatedIds) {
    idSet.add(id);
  }

  if (!IS_WEB) {
    const queries = buildSearchQueries(normalized, category);
    for (const query of queries) {
      const [braveIds, ddgIds] = await Promise.all([
        searchViaBrave(query),
        searchViaDuckDuckGo(query),
      ]);
      for (const id of [...braveIds, ...ddgIds]) {
        idSet.add(id);
        if (idSet.size >= 40) break;
      }
      if (idSet.size >= 40) break;
    }
  }

  const ids = Array.from(idSet);
  if (ids.length === 0) return [];

  const fetched = await Promise.all(
    ids.slice(0, 40).map(async (id): Promise<SnkrdunkSearchResult | null> => {
      const meta = await fetchApparelMeta(id);
      if (!meta || !meta.title) return null;
      return {
        id,
        title: meta.title,
        imageUrl: meta.imageUrl,
        type: "product",
      };
    })
  );

  let scored = fetched
    .filter((r): r is SnkrdunkSearchResult => r !== null)
    .map((item) => ({ item, score: scoreTitle(item.title, normalized) }));

  if (category === "box") {
    const boxOnly = scored.filter((x) => isBoxLikeTitle(x.item.title));
    if (boxOnly.length > 0) {
      scored = boxOnly;
    }
  }

  const matched = scored.filter((x) => x.score > 0);
  const base = matched.length > 0 ? matched : scored;

  return base
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item)
    .slice(0, 20);
}

export async function fetchApparelMeta(
  apparelId: string | number
): Promise<{
  title: string;
  setName: string;
  cardNumber: string;
  imageUrl: string | null;
} | null> {
  try {
    const res = await fetch(buildSnkrdunkUrl(`/apparels/${apparelId}`), {
      headers: getRequestHeaders(HEADERS),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const ogTitle = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i)?.[1] ?? "";
    const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
    const rawTitle = ogTitle || titleTag;

    const title = rawTitle
      .replace(/\s*\|\s*スニーカーダンク.*$/i, "")
      .replace(/\s*\(.*?\)\s*$/, "")
      .trim();

    const cardNumber =
      rawTitle.match(/\b([A-Za-z0-9]{2,6}\s+\d{1,3}\/\d{1,3})\b/)?.[1] ?? "";

    const setName =
      rawTitle.match(/\(([^()]{2,80})\)/)?.[1]?.replace(/\s*の新品.*/, "").trim() ?? "";

    const imageUrl =
      html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1] ??
      html.match(/https:\/\/cdn\.snkrdunk\.com\/[^"'\s]+/)?.[0] ??
      null;

    return {
      title: title || String(apparelId),
      setName,
      cardNumber,
      imageUrl,
    };
  } catch {
    return null;
  }
}

function extractLastPrice(data: SalesChartResponse): number | null {
  if (!data.points || data.points.length === 0) return null;
  const price = data.points[data.points.length - 1][1];
  return price > 0 ? price : null;
}

async function fetchBoxPrice(
  apparelId: string | number
): Promise<{ minPrice: number; name: string } | null> {
  const baseUrl = buildSnkrdunkUrl(`/v1/apparels/${apparelId}/sales-chart`);

  try {
    const res = await fetch(baseUrl, { headers: getRequestHeaders(HEADERS) });
    if (!res.ok) return null;
    const data = (await res.json()) as SalesChartResponse;

    const oneBoxOption = data.salesChartOption?.find(
      (opt) => opt.localizedName.includes("1") && opt.localizedName.includes("個")
    );

    if (oneBoxOption) {
      const filteredRes = await fetch(`${baseUrl}?salesChartOptionId=${oneBoxOption.id}`, {
        headers: getRequestHeaders(HEADERS),
      });
      if (filteredRes.ok) {
        const filteredData = (await filteredRes.json()) as SalesChartResponse;
        const filteredPrice = extractLastPrice(filteredData);
        if (filteredPrice) return { minPrice: filteredPrice, name: "" };
      }
    }

    const price = extractLastPrice(data);
    if (price) return { minPrice: price, name: "" };

    return null;
  } catch {
    return null;
  }
}

export async function fetchApparelPrice(
  apparelId: string | number,
  condition?: string
): Promise<{ minPrice: number; name: string } | null> {
  if (condition && BOX_CONDITIONS.has(condition)) {
    return fetchBoxPrice(apparelId);
  }

  let optionId: number | null = null;
  if (condition) {
    const { getSnkrdunkOptionId } = await import("../constants/condition");
    optionId = getSnkrdunkOptionId(condition);
  }

  const params = optionId ? `?salesChartOptionId=${optionId}` : "";
  const apiUrl = `${buildSnkrdunkUrl(`/v1/apparels/${apparelId}/sales-chart/used`)}${params}`;

  try {
    const res = await fetch(apiUrl, { headers: getRequestHeaders(HEADERS) });
    if (!res.ok) return null;
    const data = (await res.json()) as SalesChartResponse;
    const price = extractLastPrice(data);
    if (!price) return null;
    return { minPrice: price, name: "" };
  } catch {
    return null;
  }
}
