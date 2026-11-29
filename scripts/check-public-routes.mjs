import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const app = read("src/App.tsx");
const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]);
assert.ok(routes.includes("/") && routes.includes("*"));
const publicPaths = routes.filter((route) => route !== "/" && route !== "*");
assert.ok(publicPaths.every((route) => /^\/[a-z0-9-]+$/.test(route)));

const config = JSON.parse(read("vercel.json"));
assert.equal(config.trailingSlash, false, "Normalize trailing slash deep links before rewrites");
assert.deepEqual(
  config.rewrites.map(({ source }) => source).sort(),
  [...publicPaths].sort(),
  "Only real SPA paths may rewrite to the app shell",
);
assert.ok(config.rewrites.every(({ destination }) => destination === "/index.html"));
assert.equal(new Set(publicPaths).size, publicPaths.length);

const html = read("dist/404.html");
assert.match(html, /<html lang="pt-BR">/i);
assert.match(html, /<title>Página não encontrada \| MyHostVIP<\/title>/i);
assert.match(html, /<meta name="robots" content="noindex"\s*\/?\s*>/i);
assert.match(html, /<h1>Página não encontrada<\/h1>/i);
assert.match(html, /href="\/"|href='\/'/);
assert.doesNotMatch(html, /rel=["']canonical["']|property=["']og:|name=["']twitter:|application\/ld\+json/i);
assert.equal(html, read("public/404.html"));
const sitemap = read("dist/sitemap.xml");
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]), [
  "https://myhostvip.vercel.app/",
]);
for (const name of ["robots.txt", "sitemap.xml", "social-preview.png", "favicon.ico"]) {
  assert.ok(readFileSync(new URL("../dist/" + name, import.meta.url)).length > 0);
}
console.log(`PASS R23 — ${publicPaths.length} deep links reais, 404 estático/noindex, sitemap e assets preservados`);
