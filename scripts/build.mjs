import { mkdir, readFile, writeFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const mimeTypes = {
  "index.html": "text/html; charset=utf-8",
  "style.css": "text/css; charset=utf-8",
  "app.js": "text/javascript; charset=utf-8",
  "data.js": "text/javascript; charset=utf-8",
  "flow.js": "text/javascript; charset=utf-8",
  "profile.js": "text/javascript; charset=utf-8",
  "lab.js": "text/javascript; charset=utf-8",
  "quiz.js": "text/javascript; charset=utf-8",
  "assistant.js": "text/javascript; charset=utf-8"
};
const assets = {};
for (const [file, type] of Object.entries(mimeTypes)) {
  assets["/" + file] = { type, body: await readFile(new URL("../dist/" + file, import.meta.url), "utf8") };
}
assets["/"] = assets["/index.html"];
const admissionFacts = runInNewContext(assets["/data.js"].body + String.raw`
programs.map(([id, name, city, field, code, url, exams]) => {
  const subjects = exams.map(index => disciplines[index][0]).join(", ");
  return name + " (" + city + "), " + field + " " + code + ": " +
    (subjects || "требования пока не подтверждены") + ". Источник: " + url;
}).join("\n");
`);

const serverDirectory = new URL("../dist/server/", import.meta.url);
await mkdir(serverDirectory, { recursive: true });
const tutor = (await readFile(new URL("../worker/tutor.mjs", import.meta.url), "utf8"))
  .replace("export async function serveTutor", "async function serveTutor");
const profile = await readFile(new URL("../worker/profile.mjs", import.meta.url), "utf8");
await writeFile(new URL("index.js", serverDirectory), profile + "\n" + tutor + `
const assets = ${JSON.stringify(assets)};
const admissionFacts = ${JSON.stringify(admissionFacts)};
export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/profile") return serveProfile(request, env);
    if (path === "/api/tutor") return serveTutor(request, env, admissionFacts);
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
