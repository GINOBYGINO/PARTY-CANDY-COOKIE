/** 大廳可選頭貼預設 */
const AVATARS = [
  { id: "crimson", emoji: "🔴", color: "#ef4444" },
  { id: "orange", emoji: "🟠", color: "#f97316" },
  { id: "amber", emoji: "🟡", color: "#eab308" },
  { id: "lime", emoji: "🟢", color: "#22c55e" },
  { id: "teal", emoji: "🩵", color: "#14b8a6" },
  { id: "blue", emoji: "🔵", color: "#3b82f6" },
  { id: "violet", emoji: "🟣", color: "#8b5cf6" },
  { id: "pink", emoji: "🩷", color: "#ec4899" },
  { id: "brown", emoji: "🟤", color: "#a16207" },
  { id: "white", emoji: "⚪", color: "#e2e8f0" },
  { id: "black", emoji: "⚫", color: "#334155" },
  { id: "star", emoji: "⭐", color: "#fbbf24" },
];

const DEFAULT_AVATAR_ID = "blue";

function getAvatar(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS.find((a) => a.id === DEFAULT_AVATAR_ID);
}

function isValidAvatarId(id) {
  return AVATARS.some((a) => a.id === id);
}

module.exports = {
  AVATARS,
  DEFAULT_AVATAR_ID,
  getAvatar,
  isValidAvatarId,
};
