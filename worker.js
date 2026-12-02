// Cloudflare Worker: прокси для ИИ (Groq) и онлайн-компиляторов.
// Ключ хранится в секретах Cloudflare (GROQ_KEY), в браузер не попадает.
const UP = {
  "/ai":      "https://api.groq.com/openai/v1",
  "/wandbox": "https://wandbox.org/api/compile.json",
  "/godbolt": "https://godbolt.org/api/compiler/g132/compile",
};

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "*").split(",").map(s => s.trim());
    const okOrigin = allowed.includes("*") || allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": okOrigin ? (origin || "*") : "null",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,X-Client,Accept",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!okOrigin) return new Response("Forbidden", { status: 403, headers: cors });

    const url = new URL(req.url);
    const prefix = Object.keys(UP).find(p => url.pathname === p || url.pathname.startsWith(p + "/"));
    if (!prefix) return new Response("Not found", { status: 404, headers: cors });

    let target = UP[prefix];
    if (prefix === "/ai") target += url.pathname.slice(3) + url.search;
    // разрешаем только нужные методы ИИ
    if (prefix === "/ai" && !/^\/(models|chat\/completions)$/.test(url.pathname.slice(3)))
      return new Response("Forbidden", { status: 403, headers: cors });

    const headers = new Headers({ "Content-Type": "application/json", "Accept": "application/json" });
    if (prefix === "/ai") headers.set("Authorization", "Bearer " + env.GROQ_KEY);

    const r = await fetch(target, {
      method: req.method,
      headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : req.body,
    });
    const out = new Headers(r.headers);
    for (const [k, v] of Object.entries(cors)) out.set(k, v);
    return new Response(r.body, { status: r.status, headers: out });
  },
};
