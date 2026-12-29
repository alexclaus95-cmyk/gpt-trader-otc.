\
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OTCFEED_API_KEY;
const ROOT = path.resolve("public");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/status") {
    res.writeHead(200, {"content-type":"application/json"});
    res.end(JSON.stringify({configured: Boolean(API_KEY), provider:"OTCFeed", symbol:"po.EURUSD_otc"}));
    return;
  }

  if (!API_KEY && url.pathname.startsWith("/api/")) {
    res.writeHead(503, {"content-type":"application/json"});
    res.end(JSON.stringify({error:"Set OTCFEED_API_KEY on the server. Never put it in the browser."}));
    return;
  }

  if (url.pathname === "/api/candles") {
    try {
      const tf = url.searchParams.get("tf") === "5m" ? "5m" : "1m";
      const limit = Math.min(500, Math.max(50, Number(url.searchParams.get("limit") || 200)));
      const upstream = await fetch(`https://otcfeed.com/v1/candles?symbol=po.EURUSD_otc&tf=${tf}&limit=${limit}`, {
        headers: { "Authorization": `Bearer ${API_KEY}` }
      });
      const body = await upstream.text();
      res.writeHead(upstream.status, {"content-type":"application/json","cache-control":"no-store"});
      res.end(body);
    } catch (e) {
      res.writeHead(502, {"content-type":"application/json"});
      res.end(JSON.stringify({error:"Could not reach OTCFeed", detail:String(e)}));
    }
    return;
  }

  if (url.pathname === "/api/stream") {
    try {
      const upstream = await fetch("https://otcfeed.com/v1/stream?symbol=po.EURUSD_otc", {
        headers: { "Authorization": `Bearer ${API_KEY}`, "Accept":"text/event-stream" }
      });
      if (!upstream.ok || !upstream.body) {
        res.writeHead(upstream.status || 502, {"content-type":"application/json"});
        res.end(JSON.stringify({error:"Live stream unavailable", status:upstream.status}));
        return;
      }
      res.writeHead(200, {
        "content-type":"text/event-stream",
        "cache-control":"no-cache, no-transform",
        "connection":"keep-alive",
        "x-accel-buffering":"no"
      });
      const reader = upstream.body.getReader();
      req.on("close", () => reader.cancel().catch(()=>{}));
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        res.write(value);
      }
      res.end();
    } catch (e) {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    }
    return;
  }

  const file = url.pathname === "/" ? "index.html" : path.basename(url.pathname);
  const target = path.join(ROOT, file);
  if (!target.startsWith(ROOT)) {
    res.writeHead(403); res.end(); return;
  }
  fs.readFile(target, (err, data) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    const type = target.endsWith(".html") ? "text/html; charset=utf-8" :
      target.endsWith(".js") ? "text/javascript; charset=utf-8" :
      target.endsWith(".json") ? "application/json" : "text/plain";
    res.writeHead(200, {"content-type":type});
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`GPT Trader OTC running on http://localhost:${PORT}`));
