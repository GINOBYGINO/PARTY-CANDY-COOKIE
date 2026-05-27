const QRCode = require("qrcode");
const { PORT } = require("./config");

async function makeQrDataUrl(room, baseUrlOverride) {
  const base = baseUrlOverride || room.publicBaseUrl || `http://127.0.0.1:${PORT}`;
  const joinPath = `/player.html?room=${encodeURIComponent(room.id)}`;
  const full = `${base}${joinPath}`;
  try {
    const dataUrl = await QRCode.toDataURL(full, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 280,
    });
    return { dataUrl, joinUrl: full, warning: !room.publicBaseUrl };
  } catch (e) {
    return { dataUrl: "", joinUrl: full, warning: true, error: String(e.message) };
  }
}

module.exports = { makeQrDataUrl };
