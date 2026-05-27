/** 從 package.json 讀取應用版本（伺服器啟動時載入） */
const { version } = require("../package.json");

/** 客戶端靜態資源版本（與 package 同步，方便對照是否載入新 JS） */
const CLIENT_BUILD = version + "+shake-ack";

module.exports = {
  APP_VERSION: version,
  CLIENT_BUILD,
};
