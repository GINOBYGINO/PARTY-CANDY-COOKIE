/**
 * 派對遊戲平台 — 入口
 * Express 靜態 + Socket.io
 */
const path = require("path");
const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const { PORT } = require("./core/config");
const { APP_VERSION, CLIENT_BUILD } = require("./core/version");
const { registerSocketHandlers } = require("./core/socketHandlers");

const app = express();
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/version", (_req, res) => {
  res.json({
    appVersion: APP_VERSION,
    clientBuild: CLIENT_BUILD,
    features: { lobbyJumpAck: true },
  });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true },
});

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`派對遊戲平台 v${APP_VERSION} (client ${CLIENT_BUILD})`);
  console.log(`http://localhost:${PORT}/`);
  console.log(`主機大廳: http://localhost:${PORT}/`);
  console.log(`若手機需相機，請設定 PUBLIC_URL 為 ngrok https 網址後重啟，或於大廳貼上公開網址。`);
});
