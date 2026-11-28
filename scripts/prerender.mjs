// Puts the server-rendered home page inside #root of dist/index.html, so the wordmark and stills
// paint before the JavaScript has loaded. The client then hydrates it (src/main.tsx).
import { readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = path.join(root, "dist/index.html");
const serverEntry = path.join(root, "dist-ssr/entry-server.js");

const { render } = await import(pathToFileURL(serverEntry).href);
const html = await readFile(htmlPath, "utf8");
const marker = "<!--app-->";
if (!html.includes(marker)) throw new Error(`prerender: ${marker} not found in dist/index.html`);

const app = render();
await writeFile(htmlPath, html.replace(marker, app));
await rm(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`prerender: wrote ${(app.length / 1024).toFixed(1)} kB of HTML into dist/index.html`);
