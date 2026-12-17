const CHANNEL_NAME = "zaincodes-cms";
const STORAGE_KEY = "zaincodes:cms-updated";

/** Notify open public portfolio tabs to refresh immediately after an admin CMS write. */
export function broadcastCmsUpdate(scope = "all") {
  if (typeof window === "undefined") return;
  const payload = { scope, at: Date.now() };
  try {
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.postMessage(payload);
      channel.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts.
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private mode errors.
  }
}

export { CHANNEL_NAME, STORAGE_KEY };
