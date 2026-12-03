// Storage helpers with the same names as web/src/lib/storage.js, so the api/ and context/
// files are the same on web and mobile.
// The phone keeps the values in memory for now: they last while the app is open. A
// persistent store (AsyncStorage) can replace the Map later without touching the callers.

const memory = new Map();

export function readJson(key, fallback) {
  try {
    const text = memory.get(key);
    return text === undefined ? fallback : JSON.parse(text);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    memory.set(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  memory.delete(key);
}

// All keys in one place (same keys as the web app).
export const STORAGE_KEYS = Object.freeze({
  tripBasket: "mmr.tripBasket.v1",
  savedTrips: "mmr.savedTrips.v1",
  demoAccounts: "mmr.demoAccounts.v1",
  demoSession: "mmr.demoSession.v1",
  preferences: "mmr.preferences.v1",
  savedPlaces: "mmr.savedPlaces.v1",
  lastLocation: "mmr.lastLocation.v1", // last place chosen on Discover (for suggestions)
});
