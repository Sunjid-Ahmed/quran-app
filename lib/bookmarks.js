// Ayah bookmarks with personal notes, stored locally.
const KEY = "quran-bookmarks-v1";
const EVENT = "quran-bookmarks";

export function loadBookmarks() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function save(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
  return list;
}

export function isBookmarked(verseKey) {
  return loadBookmarks().some((b) => b.verseKey === verseKey);
}

export function toggleBookmark(entry) {
  const list = loadBookmarks();
  if (list.some((b) => b.verseKey === entry.verseKey)) {
    return save(list.filter((b) => b.verseKey !== entry.verseKey));
  }
  return save([{ ...entry, note: "", at: Date.now() }, ...list]);
}

export function setBookmarkNote(verseKey, note) {
  return save(loadBookmarks().map((b) => (b.verseKey === verseKey ? { ...b, note } : b)));
}

export function onBookmarksChange(fn) {
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", fn);
  };
}
