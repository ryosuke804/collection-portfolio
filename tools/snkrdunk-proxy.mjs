import express from "express";

const app = express();
const PORT = Number(process.env.SNKR_PROXY_PORT || 8787);
const ORIGIN = "https://snkrdunk.com";

const BASE_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
  Accept: "text/html,application/xhtml+xml,application/json",
  "Accept-Language": "ja",
};

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

app.use((_, res, next) => {
  setCors(res);
  next();
});

app.options("*", (_, res) => {
  res.status(204).end();
});

app.get("/health", (_, res) => {
  res.json({ ok: true });
});

async function proxy(req, res, targetPath, mode = "json") {
  try {
    const url = new URL(`${ORIGIN}${targetPath}`);
    Object.entries(req.query).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        v.forEach((x) => url.searchParams.append(k, String(x)));
      } else if (v !== undefined) {
        url.searchParams.set(k, String(v));
      }
    });

    const upstream = await fetch(url.toString(), {
      headers: BASE_HEADERS,
      redirect: "follow",
    });

    if (!upstream.ok) {
      res.status(upstream.status).send(`upstream error: ${upstream.status}`);
      return;
    }

    if (mode === "text") {
      res.type("text/html; charset=utf-8").send(await upstream.text());
      return;
    }

    const data = await upstream.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({
      message: "proxy_error",
      detail: e instanceof Error ? e.message : String(e),
    });
  }
}

app.get("/v1/search/relatives", (req, res) => proxy(req, res, "/v1/search/relatives"));
app.get("/v1/apparels/:id/sales-chart", (req, res) =>
  proxy(req, res, `/v1/apparels/${req.params.id}/sales-chart`)
);
app.get("/v1/apparels/:id/sales-chart/used", (req, res) =>
  proxy(req, res, `/v1/apparels/${req.params.id}/sales-chart/used`)
);
app.get("/apparels/:id", (req, res) => proxy(req, res, `/apparels/${req.params.id}`, "text"));
app.get("/articles/:id", (req, res) => proxy(req, res, `/articles/${req.params.id}/`, "text"));

app.listen(PORT, () => {
  console.log(`snkrdunk proxy listening on http://localhost:${PORT}`);
});

