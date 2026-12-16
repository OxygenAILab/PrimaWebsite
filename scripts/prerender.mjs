import { readFile, readdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const distDir = join(root, "dist");
const ssrDir = join(root, ".seo-ssr");

function createStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

const location = {
  pathname: "/",
  search: "",
  hash: "",
  hostname: "prima.oxygenai.top",
  origin: "https://prima.oxygenai.top",
  href: "https://prima.oxygenai.top/",
  assign() {},
};

const matchMedia = () => ({
  matches: false,
  media: "",
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return false;
  },
});

Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: {
    onLine: true,
    language: "zh-CN",
    languages: ["zh-CN", "en"],
    serviceWorker: undefined,
  },
});

globalThis.window = {
  localStorage: createStorage(),
  sessionStorage: createStorage(),
  location,
  matchMedia,
  addEventListener() {},
  removeEventListener() {},
  requestAnimationFrame() {
    return 0;
  },
  cancelAnimationFrame() {},
  innerWidth: 1440,
  innerHeight: 900,
  visualViewport: null,
};

globalThis.document = {
  title: "",
  visibilityState: "visible",
  body: {
    dataset: {},
  },
  documentElement: {
    lang: "zh-CN",
    classList: {
      add() {},
      remove() {},
    },
  },
  querySelector() {
    return null;
  },
  querySelectorAll() {
    return [];
  },
  addEventListener() {},
  removeEventListener() {},
};

async function listHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listHtmlFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".html") && entry.name !== "404.html") {
      files.push(fullPath);
    }
  }
  return files;
}

function parseBodyAttributes(html) {
  const match = /<body\b([^>]*)>/i.exec(html);
  const attributes = match?.[1] ?? "";
  const dataset = {};
  for (const item of attributes.matchAll(/\bdata-([a-z0-9-]+)="([^"]*)"/gi)) {
    const key = item[1].replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    dataset[key] = item[2];
  }
  return dataset;
}

function publicPathFor(filePath) {
  const relativePath = relative(distDir, filePath).replaceAll("\\", "/");
  if (relativePath === "index.html") return "/";
  return `/${relativePath.replace(/index\.html$/, "")}`;
}

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&nbsp;", " ");
}

function extractHead(html, canonical) {
  const title = decodeHtml(
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim() ?? "Prima",
  );
  const description = decodeHtml(
    /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i.exec(html)?.[1]
      ?? /<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i.exec(html)?.[1]
      ?? title,
  );
  return { title, description, canonical };
}

function structuredData({ title, description, canonical }) {
  const origin = new URL(canonical).origin;
  const organizationId = "https://oxygenai.top/#organization";
  const websiteId = `${origin}/#website`;
  const applicationId = `${origin}/#software`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "OxygenAI Lab",
        alternateName: "OxygenAI",
        url: "https://oxygenai.top/",
        sameAs: ["https://github.com/OxygenAILab"],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${origin}/`,
        name: "Prima",
        inLanguage: ["zh-CN", "en"],
        publisher: { "@id": organizationId },
        about: { "@id": applicationId },
      },
      {
        "@type": "SoftwareApplication",
        "@id": applicationId,
        name: "Prima",
        applicationCategory: "ProductivityApplication",
        url: `${origin}/`,
        publisher: { "@id": organizationId },
        description,
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        isPartOf: { "@id": websiteId },
        about: { "@id": applicationId },
        inLanguage: "zh-CN",
      },
    ],
  };
}

const ssrEntry = join(ssrDir, "ssr-entry.js");
const { renderPage } = await import(pathToFileURL(ssrEntry).href);
const files = await listHtmlFiles(distDir);
let renderedCount = 0;

for (const filePath of files) {
  const html = await readFile(filePath, "utf8");
  if (!html.includes('<div id="root"></div>')) continue;
  const dataset = parseBodyAttributes(html);
  const pageId = dataset.page || "home";
  const pathname = publicPathFor(filePath);
  document.body.dataset = dataset;
  window.location.pathname = pathname;
  window.location.search = "";
  window.location.hash = "";
  window.location.href = `https://prima.oxygenai.top${pathname}`;

  const markup = renderPage(pageId);
  let rendered = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root" data-static-render="true">${markup}</div>`,
  );
  if (rendered === html) {
    throw new Error(`Could not inject prerendered markup into ${relative(root, filePath)}`);
  }
  const canonical =
    /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i.exec(rendered)?.[1]
    ?? `https://prima.oxygenai.top${pathname}`;
  const head = extractHead(rendered, decodeHtml(canonical));
  const json = JSON.stringify(structuredData(head)).replaceAll("<", "\\u003c");
  rendered = rendered.replace(
    /<\/head>/i,
    `  <script type="application/ld+json" data-seo-jsonld="true">${json}</script>\n  </head>`,
  );
  await writeFile(filePath, rendered);
  renderedCount += 1;
}

console.log(`[seo-prerender] rendered ${renderedCount} HTML entries`);
