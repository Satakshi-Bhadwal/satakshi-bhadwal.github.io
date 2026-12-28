// Local preview: node scripts/serve.mjs [port]. Supports partial requests, so video chapters work like on GitHub Pages.
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
const root = process.cwd();
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp4": "video/mp4", ".pdf": "application/pdf", ".json": "application/json", ".woff2": "font/woff2" };
createServer((req, res) => {
  try {
    let file = normalize(join(root, decodeURIComponent(req.url.split("?")[0])));
    if (file !== root && !file.startsWith(root + sep)) throw 0;
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    const { size } = statSync(file);
    const head = { "Content-Type": types[extname(file)] ?? "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
    if (m && +m[1] < size) {
      const start = +m[1], end = Math.min(m[2] ? +m[2] : size - 1, size - 1);
      res.writeHead(206, { ...head, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
      return createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...head, "Content-Length": size });
    createReadStream(file).pipe(res);
  } catch { res.writeHead(404).end("Not found"); }
}).listen(+(process.argv[2] ?? 8460), "127.0.0.1");
