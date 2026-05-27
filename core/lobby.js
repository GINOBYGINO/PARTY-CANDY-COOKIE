const { makeQrDataUrl } = require("./qr");
const { MAX_PLAYERS } = require("./config");
const { APP_VERSION, CLIENT_BUILD } = require("./version");
const { AVATARS } = require("./avatars");
const { playerListPayload, isInLobby, TEAMS } = require("./roomManager");
const { getCatalog } = require("../games/registry");
const colorHunt = require("../games/color-hunt");

function lobbyTeamPayload(room) {
  return {
    teamScores: { ...room.teamScores },
    gamesPlayed: room.gamesPlayed,
    teams: TEAMS,
  };
}

function emitLobby(io, room) {
  makeQrDataUrl(room).then((qr) => {
    io.to(room.id).emit("lobby:update", {
      roomId: room.id,
      phase: room.phase,
      activeGameId: room.activeGameId,
      players: playerListPayload(room),
      qr,
      maxPlayers: MAX_PLAYERS,
      avatars: AVATARS,
      games: getCatalog(),
      colorHuntRounds:
        room.lobbyTotalRounds != null
          ? room.lobbyTotalRounds
          : colorHunt.meta.defaultRounds,
      colorHuntMinRounds: colorHunt.meta.minRounds,
      colorHuntMaxRounds: colorHunt.meta.maxRounds,
      appVersion: APP_VERSION,
      clientBuild: CLIENT_BUILD,
      ...lobbyTeamPayload(room),
    });
  });
}

async function hostInitPayload(room) {
  const qr = await makeQrDataUrl(room);
  return {
    roomId: room.id,
    qr,
    maxPlayers: MAX_PLAYERS,
    avatars: AVATARS,
    games: getCatalog(),
    colorHuntRounds:
      room.lobbyTotalRounds != null
        ? room.lobbyTotalRounds
        : colorHunt.meta.defaultRounds,
    colorHuntMinRounds: colorHunt.meta.minRounds,
    colorHuntMaxRounds: colorHunt.meta.maxRounds,
    appVersion: APP_VERSION,
    clientBuild: CLIENT_BUILD,
    ...lobbyTeamPayload(room),
  };
}

module.exports = {
  emitLobby,
  hostInitPayload,
  isInLobby,
};
