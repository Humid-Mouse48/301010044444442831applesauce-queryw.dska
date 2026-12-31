import http from "node:http";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";
const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable("x-powered-by");
const allowedOrigin = process.env.PUBLIC_ORIGIN;
app.use((req,res,next) => {
  if (req.path.split("/").some(p => p.startsWith(".")) || /\.(sh|ya?ml|lock|env)$/i.test(req.path) || /^\/(package(-lock)?\.json|server\.mjs)$/i.test(req.path) || /^\/(server\.mjs|Dockerfile|package)/i.test(req.path)) return res.sendStatus(404);
  next();
});
app.use(express.static(root, {dotfiles:"deny", index:"index.html"}));
app.use((req,res) => res.sendStatus(404));
const srv = http.createServer(app);
wisp.options.port_whitelist = [80,443];
srv.on("upgrade", (req,socket,head) => {
  const origin = req.headers.origin;
  let expected = allowedOrigin;
  if (!expected && req.headers.host) expected = (req.socket.encrypted ? "https://" : "http://") + req.headers.host;
  if (req.url?.split("?")[0] !== "/wisp/" || !origin || origin !== expected) return socket.destroy();
  wisp.routeRequest(req,socket,head);
});
srv.listen(Number(process.env.PORT || 3000),"0.0.0.0");
