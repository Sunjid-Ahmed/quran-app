import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  fetchChapterVerses,
  fetchTajweedBySurah,
  fetchChapterAudioWithSegments,
  fetchAyahAudio,
  RECITERS,
} from "../lib/quranApi";
import AyahRow from "./AyahRow";
import DisplayToggles, { useDisplayPrefs } from "./DisplayToggles";
import { useAudio } from "./AudioProvider";
import { useActiveLineScroll, ReturnToActiveButton } from "./ActiveLineScroll";
import { saveLastRead } from "../lib/lastRead";

// Playback itself lives in the global AudioProvider (single <audio>
// element above the page tree), so a surah keeps playing — with the top
// mini player visible — when the user navigates to the dashboard or any
// other page. This reader only builds the queue, mirrors the shared
// state (repeat / slow / auto-play controls stay in sync with the mini
// player), and auto-scrolls the active ayah into view line by line.


function MosqueSilhouette() {
  return (
    <svg className="surah-panel-mosque" viewBox="0 0 720 90" preserveAspectRatio="none" aria-hidden="true">
      <path fill="rgba(0,95,71,.55)" d="M0 90 L0 74 L46 74 L46 58 L52 58 L52 44 L56 34 L60 44 L60 58 L66 58 L66 74 L118 74 C118 56 132 48 146 42 L146 34 L150 26 L154 34 L154 42 C168 48 182 56 182 74 L236 74 L236 62 L242 62 L242 40 L247 28 L252 40 L252 62 L258 62 L258 74 L300 74 C300 48 324 34 352 26 L352 16 L360 6 L368 16 L368 26 C396 34 420 48 420 74 L462 74 L462 62 L468 62 L468 40 L473 28 L478 40 L478 62 L484 62 L484 74 L538 74 C538 56 552 48 566 42 L566 34 L570 26 L574 34 L574 42 C588 48 602 56 602 74 L654 74 L654 58 L660 58 L660 44 L664 34 L668 44 L668 58 L674 58 L674 74 L720 74 L720 90 Z" />
      <path fill="rgba(0,95,71,.55)" d="M366 2 a7 7 0 1 0 6 11 a5.6 5.6 0 1 1 -6 -11 Z" />
    </svg>
  );
}

export default function SurahReader({
  chapterNumber,
  nameBn,
  backHref,
  backLabel,
  ayahRange, // optional { start, end } (1-based, inclusive) — used by the Juz view
  hideIntro, // suppress the translator-note paragraph (for repeated sections on a Juz page)
  hideTitle, // suppress the <h1> (Juz page renders its own heading per section)
}) {
  const router = useRouter();
  const audio = useAudio();
  const [verses, setVerses] = useState(null);
  const [tajweedMap, setTajweedMap] = useState({});
  const [ayahAudio, setAyahAudio] = useState({});
  const [segments, setSegments] = useState({});
  const [error, setError] = useState(null);
  const [scriptMode, setScriptMode] = useState("indopak"); // indopak | tajweed
  const prefs = useDisplayPrefs();

  const returnHref = router.asPath.split("#")[0];
  const queueId = `${returnHref}|${chapterNumber}|${ayahRange ? `${ayahRange.start}-${ayahRange.end}` : "full"}`;

  const queue = useMemo(() => {
    if (!verses) return null;
    return {
      queueId,
      chapterNumber,
      titleBn: nameBn || `সূরা ${chapterNumber}`,
      returnHref,
      items: verses.map((v) => ({
        verseKey: v.verseKey,
        verseNumber: v.verseNumber,
        url: ayahAudio[v.verseKey] || null,
        startMs: segments[v.verseKey]?.startMs || 0,
        segments: prefs.reciterId === 7 ? segments[v.verseKey]?.segments || [] : [],
        words: v.words,
      })),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verses, ayahAudio, segments, queueId, chapterNumber, returnHref, prefs.reciterId]);

  const isThisQueue = audio.now?.queueId === queueId;
  const currentVerseKey = isThisQueue ? audio.now.verseKey : null;
  const activeWordIndex = isThisQueue ? audio.now.activeWordIndex : null;
  const isPlaying = isThisQueue && audio.isPlaying;

  const firstReciterRef = useRef(prefs.reciterId);
  useEffect(() => {
    if (firstReciterRef.current === prefs.reciterId || !chapterNumber) return;
    firstReciterRef.current = prefs.reciterId;
    let active = true;
    fetchAyahAudio(chapterNumber, prefs.reciterId)
      .then((map) => { if (active) setAyahAudio(map); })
      .catch(() => {});
    return () => { active = false; };
  }, [prefs.reciterId, chapterNumber]);

  // Bangla name can arrive after playback started — keep mini player fresh.
  useEffect(() => {
    if (nameBn) audio.updateTitle(queueId, nameBn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameBn, queueId]);

  useEffect(() => {
    if (!chapterNumber) return;
    let active = true;
    setVerses(null);
    setError(null);
    Promise.all([
      fetchChapterVerses(chapterNumber),
      fetchTajweedBySurah(chapterNumber),
      fetchChapterAudioWithSegments(chapterNumber).catch(() => null), // timing only
      fetchAyahAudio(chapterNumber, prefs.reciterId),
    ])
      .then(([v, tajweed, chapterAudio, ayahAudioMap]) => {
        if (!active) return;
        const filtered = ayahRange
          ? v.filter((a) => a.verseNumber >= ayahRange.start && a.verseNumber <= ayahRange.end)
          : v;
        setVerses(filtered);
        setTajweedMap(tajweed);
        setSegments(chapterAudio?.byVerseKey || {});
        setAyahAudio(ayahAudioMap);
        audio.preload(ayahAudioMap[filtered[0]?.verseKey]);
      })
      .catch((err) => {
        if (active) setError(err.message || "ডেটা লোড করা যায়নি");
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterNumber]);

  useEffect(() => {
    if (!verses?.length) return;
    saveLastRead({
      href: returnHref,
      chapterNumber,
      nameBn: nameBn || `সূরা ${chapterNumber}`,
      verseKey: currentVerseKey || verses[0].verseKey,
      verseNumber: currentVerseKey ? Number(currentVerseKey.split(":")[1]) : verses[0].verseNumber,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verses, currentVerseKey]);

  // ---- Auto line-wise scroll -------------------------------------------
  // Keeps the active ayah centred; manual scroll pauses only briefly,
  // then the page returns to the playing line (see ActiveLineScroll).
  const scrolledForRef = useRef(null);
  const { offscreen, scrollToActive } = useActiveLineScroll(
    currentVerseKey ? `ayah-${currentVerseKey}` : null,
    isPlaying
  );

  // Returning to the reader mid-playback (or via mini-player title link
  // #ayah-2:5): jump straight to the active / linked ayah once loaded.
  useEffect(() => {
    if (!verses) return;
    const hashKey = window.location.hash.replace("#ayah-", "");
    const targetKey =
      (hashKey && verses.some((v) => v.verseKey === hashKey) && hashKey) ||
      (isThisQueue && currentVerseKey) ||
      null;
    if (!targetKey || scrolledForRef.current === targetKey) return;
    scrolledForRef.current = targetKey;
    const el = document.getElementById(`ayah-${targetKey}`);
    if (!el) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Small delay so layout/toolbar heights settle before centring.
    setTimeout(() => el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verses]);

  return (
    <div>
      {backHref && (
        <Link href={backHref} className="text-xs opacity-60 underline">
          ← {backLabel || "তালিকা"}
        </Link>
      )}
      {!hideTitle ? (
        <div className="surah-panel">
          <div className="surah-panel-ornament" aria-hidden="true">✦ ✦ ✦</div>
          <h1 className="surah-panel-title">{nameBn || `সূরা ${chapterNumber}`}</h1>
          {!hideIntro && (
            <p className="surah-panel-intro">
              বাংলা অনুবাদ: মুহিউদ্দীন খান
            </p>
          )}
          <MosqueSilhouette />
        </div>
      ) : (
        !hideIntro && (
          <p className="text-xs opacity-60 mb-3">
            বাংলা অনুবাদ: মুহিউদ্দীন খান
          </p>
        )
      )}

      {error && (
        <p className="text-sm text-red-500 mb-4">
          লোড করতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে পেজ রিফ্রেশ করুন।
        </p>
      )}

      {!verses && !error && <div className="skeleton-list" aria-label="লোড হচ্ছে"><div className="skeleton-card"/><div className="skeleton-card"/><div className="skeleton-card"/></div>}

      {verses && queue && (
        <div className="reader-shell">
          <DisplayToggles prefs={prefs}>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-1">
              স্ক্রিপ্ট:
              <select
                value={scriptMode}
                onChange={(e) => setScriptMode(e.target.value)}
                className="border rounded px-2 py-1 bg-transparent"
              >
                <option value="indopak">ইন্দোপাক</option>
                <option value="tajweed">তাজবীদ (রঙিন, উসমানী স্ক্রিপ্ট)</option>
              </select>
            </label>
            <label className="flex items-center gap-1">
              ক্বারী:
              <select
                value={prefs.reciterId}
                onChange={(e) => prefs.setReciterId(Number(e.target.value))}
                className="border rounded px-2 py-1 bg-transparent max-w-[170px]"
              >
                {RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>{r.nameBn}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1">
              পুনরাবৃত্তি:
              <select
                value={audio.repeatCount}
                onChange={(e) => audio.setRepeatCount(Number(e.target.value))}
                className="border rounded px-2 py-1 bg-transparent"
              >
                <option value={1}>১ বার</option>
                <option value={3}>৩ বার</option>
                <option value={5}>৫ বার</option>
                <option value={10}>১০ বার</option>
              </select>
            </label>
            <label className="flex items-center gap-1">
              হরফের আকার
              <input
                type="range" min="0.8" max="1.6" step="0.1"
                value={prefs.fontScale}
                onChange={(e) => prefs.setFontScale(Number(e.target.value))}
                className="w-24 accent-teal"
                aria-label="আরবি হরফের আকার"
              />
            </label>
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={audio.slow} onChange={(e) => audio.setSlow(e.target.checked)} />
              ধীর গতি
            </label>
            <button
              onClick={() => {
                if (isThisQueue && audio.autoPlay) {
                  audio.togglePlayPause(); // pause/resume in place
                  return;
                }
                audio.startAutoPlay(queue);
              }}
              className="px-3 py-1 rounded-full border border-teal/40 dark:border-gold-soft/40"
            >
              {isThisQueue && audio.autoPlay
                ? isPlaying ? "⏸ বিরতি দিন" : "▶ আবার চালান"
                : "▶ পুরো সূরা অটো-প্লে করুন"}
            </button>
          </div>
          </DisplayToggles>

          {scriptMode === "tajweed" && (
            <div className="tajweed-legend">
              <span><span className="tj tj-q">■</span> কলকলা</span>
              <span><span className="tj tj-g">■</span> গুন্নাহ</span>
              <span><span className="tj tj-f">■</span> ইখফা</span>
              <span><span className="tj tj-a">■</span> ইদগাম</span>
              <span><span className="tj tj-i">■</span> ইকলাব</span>
              <span><span className="tj tj-n">■</span> মাদ্দ</span>
              <span><span className="tj tj-h">■</span> হামযাতুল ওয়াসল</span>
            </div>
          )}
          {verses.map((ayah) => (
            <AyahRow
              key={ayah.verseKey}
              ayah={ayah}
              tajweedHtml={tajweedMap[ayah.verseKey]}
              scriptMode={scriptMode}
              isActiveAyah={currentVerseKey === ayah.verseKey}
              activeWordIndex={activeWordIndex}
              showPronunciation={prefs.showPronunciation}
              showMeaning={prefs.showMeaning}
              isPlaying={isPlaying && currentVerseKey === ayah.verseKey}
              isPaused={!isPlaying && currentVerseKey === ayah.verseKey && !audio.ended}
              onPlayAyah={() => audio.toggleAyah(queue, ayah.verseKey)}
              onPlayWord={(pos) => audio.playWord(queue, ayah.verseKey, pos)}
              surahNameBn={nameBn || `সূরা ${chapterNumber}`}
              href={returnHref}
              fontScale={prefs.fontScale}
            />
          ))}

        </div>
      )}
      <ReturnToActiveButton offscreen={offscreen} onClick={scrollToActive} />
    </div>
  );
}
