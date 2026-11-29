import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const file = process.argv[2] || "dist/index.html";
const html = readFileSync(file, "utf8");
const origin = "https://myhostvip.vercel.app/";
const matches = [...html.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)];
assert.equal(matches.length, 1, "A SPA atual deve anunciar exatamente um grafo JSON-LD de identidade");
const site = JSON.parse(matches[0][1]);
assert.equal(site["@context"], "https://schema.org");
assert.equal(site["@type"], "WebSite");
assert.equal(site["@id"], origin + "#website");
assert.equal(site.name, "MyHostVIP");
assert.equal(site.url, origin);
assert.ok(typeof site.description === "string" && site.description.trim());
assert.ok(html.includes('rel="canonical" href="' + origin + '"'));
assert.ok(html.includes('property="og:url" content="' + origin + '"'));

assert.deepEqual(site.publisher, {
  "@type": "Organization",
  "@id": origin + "#organization",
  name: "MyHostVIP",
  url: origin,
});
assert.deepEqual(site.about, {
  "@type": "Service",
  "@id": origin + "#hosting-service",
  name: "Hospedagem para sites, landing pages e WordPress",
  serviceType: "Hospedagem de sites",
  url: origin + "#planos",
  provider: { "@id": site.publisher["@id"] },
});
assert.equal(new Set([site["@id"], site.publisher["@id"], site.about["@id"]]).size, 3);

const hero = readFileSync(new URL("../src/components/landing/Hero.tsx", import.meta.url), "utf8");
const pricing = readFileSync(new URL("../src/components/landing/PricingSection.tsx", import.meta.url), "utf8");
assert.ok(hero.includes(site.about.name), "Escopo do serviço precisa constar na Home");
assert.ok(pricing.includes('id="planos"'), "O destino público do serviço deve existir");
assert.ok(pricing.includes("Valores, recursos e limites sujeitos à confirmação"), "Preservar a condição comercial da página");

const forbiddenKeys = new Set(["offers", "price", "priceCurrency", "priceRange", "aggregateRating", "review", "ratingValue", "telephone", "email", "address", "contactPoint", "potentialAction"]);
const allowedTypes = new Set(["WebSite", "Organization", "Service"]);
function validate(value) {
  if (!value || typeof value !== "object") return;
  for (const [key, entry] of Object.entries(value)) {
    assert.ok(!forbiddenKeys.has(key), "Campo não confirmado ou privado no JSON-LD: " + key);
    if (key === "@type") assert.ok(allowedTypes.has(entry), "Tipo não homologado para esta SPA: " + entry);
    if (key === "@id" || key === "url") {
      assert.equal(typeof entry, "string");
      assert.ok(entry.startsWith(origin), "URL fora do domínio verificado: " + entry);
    }
    validate(entry);
  }
}
validate(site);
console.log("PASS R22 — JSON-LD do HTML (" + file + "): WebSite, Organization, Service, identidade, canonical, origem, sem ofertas não confirmadas");
