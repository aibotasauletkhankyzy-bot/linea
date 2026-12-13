import { mkdir, readFile, writeFile } from "node:fs/promises";

const mimeTypes = {
  "index.html": "text/html; charset=utf-8",
  "style.css": "text/css; charset=utf-8",
  "app.js": "text/javascript; charset=utf-8",
  "data.js": "text/javascript; charset=utf-8",
  "flow.js": "text/javascript; charset=utf-8",
  "lab.js": "text/javascript; charset=utf-8",
  "quiz.js": "text/javascript; charset=utf-8",
  "assistant.js": "text/javascript; charset=utf-8"
};
const assets = {};
for (const [file, type] of Object.entries(mimeTypes)) {
  assets["/" + file] = { type, body: await readFile(new URL("../dist/" + file, import.meta.url), "utf8") };
}
assets["/"] = assets["/index.html"];

const serverDirectory = new URL("../dist/server/", import.meta.url);
await mkdir(serverDirectory, { recursive: true });
const tutor = (await readFile(new URL("../worker/tutor.mjs", import.meta.url), "utf8"))
  .replace("export async function serveTutor", "async function serveTutor");
await writeFile(new URL("index.js", serverDirectory), tutor + `
const assets = ${JSON.stringify(assets)};
export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/tutor") return serveTutor(request, env);
    const asset = Object.hasOwn(assets, path) && assets[path];
    if (!asset) return new Response("Not found", { status: 404 });
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    return new Response(request.method === "HEAD" ? null : asset.body, {
      headers: { "Content-Type": asset.type }
    });
  }
};
`);
