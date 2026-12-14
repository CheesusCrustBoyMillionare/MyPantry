import { initBotId } from "botid/client/core";

// Vercel BotID: an invisible check that photo scans come from a real browser on this site.
// The scan route verifies it with checkBotId(). It replaces the old scan passcode.
initBotId({
  protect: [{ path: "/api/scan", method: "POST" }],
});
