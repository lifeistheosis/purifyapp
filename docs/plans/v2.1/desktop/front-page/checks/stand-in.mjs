// A local stand-in for the shop's catalogue while the export is built (127.0.0.1 only).
// The export will not build when the catalogue names no piece at all, and no screen here shows the shop,
// so two placeholder pieces and one store are named. Nothing is read from the live database.
import http from "node:http";
http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  let rows = [];
  if (u.pathname.endsWith("/shop_products") && u.searchParams.get("status") === "eq.published")
    rows = [{ id: "1", slug: "stand-in-icon", category: "icons" }, { id: "2", slug: "stand-in-cross", category: "crosses" }];
  if (u.pathname.endsWith("/shop_stores") && u.searchParams.get("status") === "eq.live") rows = [{ slug: "eikon", public_name: "EIKON" }];
  const off = Number(u.searchParams.get("offset") ?? 0);
  const out = rows.slice(off);
  res.writeHead(200, { "content-type": "application/json", "content-range": out.length ? `${off}-${off + out.length - 1}/${rows.length}` : `*/${rows.length}` });
  res.end(JSON.stringify(out));
}).listen(3977, "127.0.0.1");
