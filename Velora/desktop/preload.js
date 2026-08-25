const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("veloraDesktop", {
  platform: process.platform,
  stage: 1
});
