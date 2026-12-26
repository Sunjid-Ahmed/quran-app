// Last-read position, saved locally so the home page can offer
// "continue where you left off".
const KEY = "quran-last-read-v1";

export function saveLastRead(entry) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...entry, at: Date.now() }));
  } catch {}
}

export function loadLastRead() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
