import { createServer } from "node:http";
import { Readable } from "node:stream";
import "./build.mjs";

const { default: site } = await import("../dist/server/index.js");
const server = createServer(async (req, res) => {
  try {
    const request = new Request(new URL(req.url, base), {
      method: req.method,
      headers: req.headers,
      ...(!["GET", "HEAD"].includes(req.method) && { body: Readable.toWeb(req), duplex: "half" })
    });
    const response = await site.fetch(request, process.env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(400);
    res.end("Bad request");
  }
});
const port = Number(process.env.PORT || 8787);
const base = "http://127.0.0.1:" + port;
server.listen(port, "127.0.0.1", () => console.log(base + "/#/tutor"));
