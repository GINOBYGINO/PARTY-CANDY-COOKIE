const colorHunt = require("./color-hunt");

/** 已實作遊戲 */
const GAMES = {
  "color-hunt": colorHunt,
};

/** 大廳顯示用（含尚未實作） */
const GAME_CATALOG = [
  {
    id: "color-hunt",
    name: "色彩尋寶",
    description: "用手機相機捕捉目標色，ΔE94 計分",
    minPlayers: 1,
    available: true,
    icon: "🎨",
  },
  {
    id: "quiz",
    name: "快問快答",
    description: "即將推出",
    minPlayers: 2,
    available: false,
    icon: "❓",
  },
  {
    id: "draw",
    name: "你畫我猜",
    description: "即將推出",
    minPlayers: 3,
    available: false,
    icon: "✏️",
  },
  {
    id: "reaction",
    name: "反應大賽",
    description: "即將推出",
    minPlayers: 2,
    available: false,
    icon: "⚡",
  },
];

function getGame(gameId) {
  return GAMES[gameId] || null;
}

function getCatalog() {
  return GAME_CATALOG;
}

module.exports = {
  GAMES,
  GAME_CATALOG,
  getGame,
  getCatalog,
};
