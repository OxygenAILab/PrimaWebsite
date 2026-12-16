import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const host = process.env.INDEXNOW_HOST ?? "prima.oxygenai.top";
const key = (await readFile(join(root, "public", "5f2ebd8900d9428ab6edf2c018604200.txt"), "utf8")).trim();
const sitemap = await readFile(join(root, "dist", "sitemap.xml"), "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList,
  }),
});

if (![200, 202].includes(response.status)) {
  throw new Error(`IndexNow returned HTTP ${response.status}: ${await response.text()}`);
}

console.log(`[indexnow] submitted ${urlList.length} URLs to ${host} with HTTP ${response.status}`);
