"use strict";
/** Zero-dependency Node.js REST API + demo page. Sample data only. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const lib = require("../lib/designSystem");

const PORT = process.env.PORT || 3013;
const indexHtml = path.join(__dirname, "..", "public", "index.html");

function send(res, status, body, type = "application/json") {
  const payload = type === "application/json" ? JSON.stringify(body) : body;
  res.writeHead(status, { "Content-Type": type });
  res.end(payload);
}

function readJson(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => { data += chunk; });
    req.on("end", () => {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch { resolve(null); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const route = url.pathname;

  if (route === "/" || route === "/index.html") {
    return send(res, 200, fs.readFileSync(indexHtml, "utf8"), "text/html; charset=utf-8");
  }
  if (route === "/api/health") return send(res, 200, { status: "ok", sampleDataOnly: true });
  if (route === "/api/meta") return send(res, 200, lib.meta());
  if (route === "/api/audit") return send(res, 200, lib.audit());
  if (route === "/api/tokens") {
    return send(res, 200, { tokens: lib.TOKENS, contrastPairs: lib.contrastReport() });
  }
  if (route === "/api/contrast") {
    const result = lib.checkContrast(url.searchParams.get("fg") || "", url.searchParams.get("bg") || "");
    return send(res, result.ok ? 200 : 422, result);
  }
  if (route === "/api/components") {
    const result = lib.listComponents(Object.fromEntries(url.searchParams));
    return send(res, result.ok ? 200 : 422, result);
  }
  const componentMatch = /^\/api\/components\/([a-z0-9-]+)$/.exec(route);
  if (componentMatch) {
    const component = lib.getComponent(componentMatch[1]);
    return component
      ? send(res, 200, component)
      : send(res, 404, { ok: false, errors: { component: "Component not found." } });
  }
  if (route === "/api/playground/snippet" && req.method === "POST") {
    const body = await readJson(req);
    if (body === null) return send(res, 400, { ok: false, errors: { body: "Request body must be valid JSON." } });
    const result = lib.generateSnippet(body.componentId, body.props || {});
    return send(res, result.ok ? 200 : 422, result);
  }
  if (route === "/api/playground/validate" && req.method === "POST") {
    const body = await readJson(req);
    if (body === null) return send(res, 400, { ok: false, errors: { body: "Request body must be valid JSON." } });
    const result = lib.validateProps(body.componentId, body.props || {});
    return send(res, result.ok ? 200 : 422, result);
  }
  return send(res, 404, { ok: false, errors: { route: "Not found." } });
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Design System Component Library demo: http://localhost:${PORT}`));
}
module.exports = server;
