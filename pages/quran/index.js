import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fetchAllChapters, fetchJuzList, searchBanglaMeaning } from "../../lib/quranApi";
import { TOPIC_COLLECTIONS } from "../../data/topicCollections";

const TABS = [
  { id: "surah", label: "সূরা অনুসারে" },
  { id: "topic", label: "বিষয় অনুসারে" },
  { id: "juz", label: "পারা অনুসারে" },
  { id: "search", label: "অর্থ খুঁজুন" },
];

function SurahCard({ c, juz }) {
  return (
    <Link
      href={`/quran/${c.number}`}
      className="islamic-card rounded-2xl border border-teal/25 dark:border-gold-soft/25 p-3 flex items-center gap-3 card-hover card-hover hover:border-gold/60"
    >
      <span className="shrink-0 w-10 h-10 rounded-full border-2 border-gold/60 bg-teal/10 dark:bg-gold/10 flex items-center justify-center font-bold text-sm">
        {c.number}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold truncate">
          {c.nameSimple} <span className="opacity-60 font-normal">· {c.nameBn}</span>
        </span>
        <span className="block text-xs opacity-60">
          {c.ayahCount} আয়াত · {c.revelationPlace === "makkah" ? "মাক্কী" : "মাদানী"}
          {juz ? ` · পারা ${juz}` : ""}
        </span>
      </span>
      <span className="arabic-text text-2xl shrink-0" dir="rtl">{c.nameArabic}</span>
    </Link>
  );
}

export default function QuranHome() {
  const [tab, setTab] = useState("surah");
  const [chapters, setChapters] = useState(null);
  const [juzs, setJuzs] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState("all"); // all | makkah | madinah
  const [meaningQuery, setMeaningQuery] = useState("");
  const [meaningResults, setMeaningResults] = useState(null);
  const [searching, setSearching] = useState(false);

  async function runMeaningSearch(e) {
    e.preventDefault();
    const q = meaningQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      setMeaningResults(await searchBanglaMeaning(q));
    } catch {
      setMeaningResults([]);
    } finally {
      setSearching(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetchAllChapters(), fetchJuzList()])
      .then(([ch, jz]) => {
        if (!active) return;
        setChapters(ch);
        setJuzs(jz);
      })
      .catch((err) => active && setError(err.message || "লোড করা যায়নি"));
    return () => { active = false; };
  }, []);

  // surah number -> first juz it appears in
  const juzBySurah = useMemo(() => {
    const map = {};
    (juzs || []).forEach((j) =>
      j.sections.forEach((s) => {
        if (map[s.chapterNumber] == null) map[s.chapterNumber] = j.juzNumber;
      })
    );
    return map;
  }, [juzs]);

  const byNumber = useMemo(() => {
    const map = {};
    (chapters || []).forEach((c) => { map[c.number] = c; });
    return map;
  }, [chapters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (chapters || []).filter((c) => {
      if (place !== "all" && c.revelationPlace !== place) return false;
      if (!q) return true;
      return (
        String(c.number) === q ||
        c.nameSimple.toLowerCase().includes(q) ||
        c.nameBn.includes(query.trim()) ||
        c.nameArabic.includes(query.trim())
      );
    });
  }, [chapters, query, place]);

  return (
    <div>
      <h1 className="text-xl font-semibold mb-1">সম্পূর্ণ কুরআন</h1>
      <p className="text-xs opacity-60 mb-4">
        সূরা, বিষয় অথবা পারা অনুসারে পড়ুন।
      </p>

      <div className="islamic-toolbar sticky top-2 z-10 flex flex-wrap gap-2 p-2 mb-4 text-sm">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-full border ${
              tab === t.id
                ? "bg-teal text-parchment dark:bg-gold dark:text-ink border-transparent font-semibold"
                : "border-teal/40 dark:border-gold-soft/40"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-500">লোড করতে সমস্যা হয়েছে। পেজ রিফ্রেশ করুন।</p>}
      {!chapters && !error && <div className="skeleton-list" aria-label="লোড হচ্ছে"><div className="skeleton-card"/><div className="skeleton-card"/><div className="skeleton-card"/></div>}

      {tab === "surah" && chapters && (
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="সূরা খুঁজুন — নাম বা নম্বর (যেমন: Kahf, কাহফ, 18)"
              className="flex-1 min-w-[200px] rounded-full border border-teal/30 dark:border-gold-soft/30 bg-white/70 dark:bg-white/5 px-4 py-2 text-sm outline-none focus:border-gold"
            />
            {[
              { id: "all", label: "সব" },
              { id: "makkah", label: "মাক্কী" },
              { id: "madinah", label: "মাদানী" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPlace(p.id)}
                className={`px-3 py-1.5 rounded-full border text-sm ${
                  place === p.id
                    ? "bg-teal text-parchment dark:bg-gold dark:text-ink border-transparent font-semibold"
                    : "border-teal/40 dark:border-gold-soft/40"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="text-xs opacity-60 mb-2">{filtered.length}টি সূরা</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {filtered.map((c) => (
              <SurahCard key={c.number} c={c} juz={juzBySurah[c.number]} />
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="text-sm opacity-70 mt-4">কোনো সূরা পাওয়া যায়নি — অন্য নামে খুঁজে দেখুন।</p>
          )}
        </div>
      )}

      {tab === "topic" && chapters && (
        <div className="grid gap-5">
          {TOPIC_COLLECTIONS.map((topic) => (
            <section key={topic.id} className="islamic-card rounded-3xl border border-gold/40 p-4">
              <h2 className="font-bold text-base mb-1">{topic.icon} {topic.titleBn}</h2>
              <p className="text-xs opacity-70 mb-3">{topic.descBn}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {topic.surahs.map((n) => byNumber[n] && (
                  <SurahCard key={n} c={byNumber[n]} juz={juzBySurah[n]} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {tab === "search" && (
        <div>
          <form onSubmit={runMeaningSearch} className="flex gap-2 mb-3">
            <input
              value={meaningQuery}
              onChange={(e) => setMeaningQuery(e.target.value)}
              placeholder="বাংলা অর্থে খুঁজুন — যেমন: ধৈর্য, দয়া, জান্নাত"
              className="flex-1 min-w-[200px] rounded-full border border-teal/30 dark:border-gold-soft/30 bg-white/70 dark:bg-white/5 px-4 py-2 text-sm outline-none focus:border-gold"
            />
            <button type="submit" className="px-4 py-2 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink text-sm font-semibold">
              {searching ? "খুঁজছি…" : "খুঁজুন"}
            </button>
          </form>
          {meaningResults && meaningResults.length === 0 && !searching && (
            <p className="text-sm opacity-70">কিছু পাওয়া যায়নি — অন্য শব্দে খুঁজে দেখুন।</p>
          )}
          <div className="grid gap-2">
            {(meaningResults || []).map((r) => {
              const [surah, ayah] = r.verseKey.split(":");
              return (
                <Link key={r.verseKey} href={`/quran/${surah}#ayah-${r.verseKey}`}
                  className="islamic-card card-hover rounded-2xl border border-teal/25 dark:border-gold-soft/25 p-3">
                  <span className="block text-xs opacity-60 mb-1">
                    {byNumber[surah]?.nameBn || `সূরা ${surah}`} · আয়াত {ayah}
                  </span>
                  <span className="arabic-text block text-xl leading-loose text-right" dir="rtl">{r.text}</span>
                  <span className="block text-sm mt-1" dir="auto" dangerouslySetInnerHTML={{ __html: r.translationHtml }} />
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {tab === "juz" && (
        <div className="grid grid-cols-3 gap-2">
          {!juzs && !error && <div className="skeleton-list col-span-3" aria-label="লোড হচ্ছে"><div className="skeleton-card"/><div className="skeleton-card"/></div>}
          {juzs?.map((j) => (
            <Link
              key={j.juzNumber}
              href={`/quran/juz/${j.juzNumber}`}
              className="islamic-card rounded-2xl border border-teal/25 dark:border-gold-soft/25 p-3 text-center font-semibold card-hover hover:border-gold/60"
            >
              পারা {j.juzNumber}
              <span className="block text-[11px] font-normal opacity-60 mt-1">
                {j.sections.map((s) => byNumber[s.chapterNumber]?.nameSimple || s.chapterNumber).join(" · ")}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
