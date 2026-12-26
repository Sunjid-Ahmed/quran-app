// All Quran text, translation and audio in this file come from verified
// third-party sources at request time — nothing here is generated or
// edited by AI. Sources used, and why:
//
// 1. https://api.quran.com/api/v4  (Quran.com / Quran Foundation, free, no
//    API key for this legacy endpoint)
//    - IndoPak Arabic script (field: text_indopak)
//    - Bangla translation (we look up the Bengali translation's resource id
//      at runtime from /resources/translations, rather than hardcoding a
//      number we can't verify from here — see getBengaliTranslationId)
//    - Continuous per-surah audio with per-ayah + per-word timing
//      (/chapter_recitations/{reciterId}/{chapterId}?segments=true)
//
// 2. https://api.alquran.cloud/v1  (Al Quran Cloud, free, no key)
//    - Tajweed colour-coded text via the "quran-tajweed" text edition,
//      which returns <tajweed class="..."> tags we map to CSS colours.
//
// Attribution is kept in README/LICENSE.

const QURAN_COM_BASE = "https://api.quran.com/api/v4";
const ALQURAN_CLOUD_BASE = "https://api.alquran.cloud/v1";
export const AUDIO_BASE = "https://verses.quran.com/";

// Default reciter for chapter audio with word segments. Mishary Alafasy
// (Murattal) is commonly reciter id 7 on Quran.com's ayah-recitation
// catalog, but chapter-recitation ids are a SEPARATE catalog — verify this
// against /resources/chapter_reciters the first time you run Phase 2 and
// adjust DEFAULT_RECITER_ID if the name doesn't match.
export const DEFAULT_RECITER_ID = 7;

let bengaliTranslationIdCache = null;

export async function getBengaliTranslationId() {
  if (bengaliTranslationIdCache) return bengaliTranslationIdCache;
  const res = await fetch(`${QURAN_COM_BASE}/resources/translations`);
  if (!res.ok) throw new Error("translations list fetch failed");
  const data = await res.json();
  const match = data.translations.find(
    (t) =>
      /bengali|bangla/i.test(t.language_name || "") ||
      /bengali|bangla/i.test(t.name || "")
  );
  if (!match) throw new Error("no Bengali translation found in resource list");
  bengaliTranslationIdCache = match.id;
  return match.id;
}

export async function getChapterReciters() {
  const res = await fetch(`${QURAN_COM_BASE}/resources/chapter_reciters`);
  if (!res.ok) throw new Error("chapter reciters fetch failed");
  const data = await res.json();
  return data.reciters || [];
}

// Returns verses for a chapter with IndoPak text + Bangla translation,
// each verse carrying the translator's name so it can be shown on screen.
export async function fetchChapterVerses(chapterNumber) {
  const translationId = await getBengaliTranslationId();
  const verses = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const url = new URL(`${QURAN_COM_BASE}/verses/by_chapter/${chapterNumber}`);
    url.searchParams.set("language", "bn");
    url.searchParams.set("words", "true");
    url.searchParams.set("word_fields", "text_indopak");
    url.searchParams.set("fields", "text_indopak");
    url.searchParams.set("translations", String(translationId));
    url.searchParams.set("per_page", "50");
    url.searchParams.set("page", String(page));
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`verses fetch failed: ${res.status}`);
    const data = await res.json();
    totalPages = data.pagination?.total_pages || 1;
    verses.push(...data.verses);
    page += 1;
  }
  return verses.map((v) => ({
    verseKey: v.verse_key,
    verseNumber: v.verse_number,
    textIndopak: v.text_indopak,
    words: (v.words || [])
      .filter((w) => w.char_type_name === "word")
      .map((w) => ({
        position: w.position,
        textIndopak: w.text_indopak,
        transliteration: w.transliteration?.text || "",
        meaningBn: w.translation?.text || "",
        audioUrl: w.audio_url ? AUDIO_BASE + w.audio_url : null,
      })),
    translationHtml: v.translations?.[0]?.text ?? "",
    translatorResourceId: translationId,
  }));
}

// Per-ayah mp3 files (small, stream instantly) — verse_key -> full URL.
// Verified live 2026-12-25: /recitations/7/by_chapter/1 returns
// Alafasy/mp3/001001.mp3 etc., served from verses.quran.com.
export async function fetchAyahAudio(chapterNumber, reciterId = DEFAULT_RECITER_ID) {
  const map = {};
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const res = await fetch(
      `${QURAN_COM_BASE}/recitations/${reciterId}/by_chapter/${chapterNumber}?per_page=50&page=${page}`
    );
    if (!res.ok) throw new Error(`ayah audio fetch failed: ${res.status}`);
    const data = await res.json();
    totalPages = data.pagination?.total_pages || 1;
    (data.audio_files || []).forEach((f) => {
      map[f.verse_key] = f.url.startsWith("http") ? f.url : f.url.startsWith("//") ? `https:${f.url}` : AUDIO_BASE + f.url;
    });
    page += 1;
  }
  return map;
}

// Tajweed-colour-coded Uthmani text for a whole surah, from Al Quran Cloud.
// Returns a map of verse_key -> html string with <tajweed class="..."> tags.
export async function fetchTajweedBySurah(surahNumber) {
  const res = await fetch(`${ALQURAN_CLOUD_BASE}/surah/${surahNumber}/quran-tajweed`);
  if (!res.ok) throw new Error("tajweed fetch failed");
  const data = await res.json();
  const ayahs = data.data?.ayahs || [];
  const map = {};
  ayahs.forEach((a) => {
    map[`${surahNumber}:${a.numberInSurah}`] = a.text;
  });
  return map;
}

// One continuous mp3 for the whole surah, plus per-ayah timestamps and
// per-word segments (word index is 1-based; times are ms within this file).
export async function fetchChapterAudioWithSegments(chapterNumber, reciterId = DEFAULT_RECITER_ID) {
  const url = `${QURAN_COM_BASE}/chapter_recitations/${reciterId}/${chapterNumber}?segments=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`chapter audio fetch failed: ${res.status}`);
  const data = await res.json();
  const file = data.audio_file;
  return {
    audioUrl: file.audio_url,
    byVerseKey: Object.fromEntries(
      (file.timestamps || []).map((t) => [
        t.verse_key,
        {
          startMs: t.timestamp_from,
          endMs: t.timestamp_to,
          segments: t.segments || [], // [wordIndex, startMs, endMs][]
        },
      ])
    ),
  };
}

// Single chapter's metadata (Bangla name + ayah count), fetched live so we
// never hand-type all 114 surah names ourselves.
export async function fetchChapterMeta(chapterNumber) {
  const res = await fetch(`${QURAN_COM_BASE}/chapters/${chapterNumber}?language=bn`);
  if (!res.ok) throw new Error("chapter meta fetch failed");
  const data = await res.json();
  const c = data.chapter;
  return {
    number: c.id,
    nameBn: c.translated_name?.name || c.name_simple,
    nameArabic: c.name_arabic,
    ayahCount: c.verses_count,
  };
}

let allChaptersCache = null;

export async function fetchAllChapters() {
  if (allChaptersCache) return allChaptersCache;
  const res = await fetch(`${QURAN_COM_BASE}/chapters?language=bn`);
  if (!res.ok) throw new Error("chapters list fetch failed");
  const data = await res.json();
  allChaptersCache = data.chapters.map((c) => ({
    number: c.id,
    nameBn: c.translated_name?.name || c.name_simple,
    nameSimple: c.name_simple,
    nameArabic: c.name_arabic,
    ayahCount: c.verses_count,
    revelationPlace: c.revelation_place, // "makkah" | "madinah"
    pages: c.pages,
  }));
  return allChaptersCache;
}

let juzListCache = null;

// Returns 30 entries: { juzNumber, sections: [{ chapterNumber, startAyah, endAyah }] }
export async function fetchJuzList() {
  if (juzListCache) return juzListCache;
  const res = await fetch(`${QURAN_COM_BASE}/juzs`);
  if (!res.ok) throw new Error("juz list fetch failed");
  const data = await res.json();
  juzListCache = data.juzs.map((j) => ({
    juzNumber: j.juz_number,
    sections: Object.entries(j.verse_mapping).map(([chapterNumber, range]) => {
      const [startAyah, endAyah] = range.split("-").map(Number);
      return { chapterNumber: Number(chapterNumber), startAyah, endAyah };
    }),
  }));
  return juzListCache;
}


// Single verse by key (e.g. "2:152") — IndoPak text + Bangla translation.
export async function fetchVerseByKey(verseKey) {
  const translationId = await getBengaliTranslationId();
  const url = new URL(`${QURAN_COM_BASE}/verses/by_key/${verseKey}`);
  url.searchParams.set("language", "bn");
  url.searchParams.set("fields", "text_indopak");
  url.searchParams.set("translations", String(translationId));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`verse fetch failed: ${res.status}`);
  const data = await res.json();
  const v = data.verse;
  return {
    verseKey: v.verse_key,
    verseNumber: v.verse_number,
    textIndopak: v.text_indopak,
    translationText: (v.translations?.[0]?.text || "").replace(/<[^>]+>/g, ""),
  };
}

// Bangla meaning search — Quran.com search over translations.
// Returns [{ verseKey, text, translationHtml, translatorName }].
export async function searchBanglaMeaning(query) {
  const url = new URL(`${QURAN_COM_BASE}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("size", "20");
  url.searchParams.set("language", "bn");
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`search failed: ${res.status}`);
  const data = await res.json();
  return (data.search?.results || []).map((r) => ({
    verseKey: r.verse_key,
    text: r.text,
    translationHtml: r.translations?.[0]?.text || "",
    translatorName: r.translations?.[0]?.name || "",
  }));
}

// Reciters verified live against /recitations/{id}/by_chapter (2026-12-26).
export const RECITERS = [
  { id: 7, nameBn: "মিশারি রশিদ আল-আফাসি" },
  { id: 3, nameBn: "আব্দুর রহমান আস-সুদাইস" },
  { id: 4, nameBn: "আবু বকর আশ-শাতরি" },
  { id: 5, nameBn: "হানি আর-রিফাই" },
  { id: 6, nameBn: "মাহমুদ খলিল আল-হুসারি" },
  { id: 9, nameBn: "মোহাম্মদ সিদ্দিক আল-মিনশাভি" },
  { id: 2, nameBn: "আব্দুল বাসিত আব্দুস সামাদ" },
];
