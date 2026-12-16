import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const sitemap = await readFile(join(dist, "sitemap.xml"), "utf8");
const robots = await readFile(join(dist, "robots.txt"), "utf8");
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const failures = [];

if (!/^\s*Sitemap:\s*https:\/\/prima\.oxygenai\.top\/sitemap\.xml\s*$/im.test(robots)) {
  failures.push("robots.txt does not declare the canonical sitemap");
}

for (const route of routes) {
  const url = new URL(route);
  const pathname = decodeURIComponent(url.pathname);
  const filePath = pathname === "/"
    ? join(dist, "index.html")
    : join(dist, pathname, "index.html");
  let html;
  try {
    html = await readFile(filePath, "utf8");
  } catch {
    failures.push(`${route}: missing built HTML`);
    continue;
  }
  if (!/data-static-render="true"/.test(html)) {
    failures.push(`${route}: missing prerendered root`);
  }
  if ((html.match(/<h1\b/gi) ?? []).length < 1) {
    failures.push(`${route}: missing H1`);
  }
  if ((html.match(/<p\b/gi) ?? []).length < 1) {
    failures.push(`${route}: missing paragraph content`);
  }
  if (!html.includes(`href="${route}"`)) {
    failures.push(`${route}: canonical target not found in HTML`);
  }
  const jsonLd = /<script type="application\/ld\+json" data-seo-jsonld="true">([\s\S]*?)<\/script>/i.exec(html)?.[1];
  if (!jsonLd) {
    failures.push(`${route}: missing JSON-LD`);
  } else {
    try {
      JSON.parse(jsonLd);
    } catch {
      failures.push(`${route}: invalid JSON-LD`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`[seo-verify] ${routes.length} sitemap routes expose static HTML content`);
