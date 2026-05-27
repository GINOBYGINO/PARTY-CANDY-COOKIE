/** 全域設定 */
const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_MAX_PLAYERS = 30;
const envMax = Number.parseInt(process.env.MAX_PLAYERS, 10);
const MAX_PLAYERS =
  Number.isFinite(envMax) && envMax > 0
    ? Math.min(200, Math.floor(envMax))
    : DEFAULT_MAX_PLAYERS;

module.exports = {
  PORT,
  MAX_PLAYERS,
  PUBLIC_URL: (process.env.PUBLIC_URL || "").replace(/\/$/, ""),
};
