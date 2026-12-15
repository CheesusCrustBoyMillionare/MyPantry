import { initBotId } from "botid/client/core";

// Vercel BotID: an invisible check that photo scans and barcode lookups come from a real
// browser on this site. The routes verify it with checkBotId().
initBotId({
  protect: [
    { path: "/api/scan", method: "POST" },
    { path: "/api/barcode", method: "POST" },
  ],
});
