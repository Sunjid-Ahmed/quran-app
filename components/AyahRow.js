import { useEffect, useRef, useState } from "react";
import { tajweedToHtml } from "../lib/tajweed";
import { loadBookmarks, toggleBookmark, setBookmarkNote, onBookmarksChange } from "../lib/bookmarks";
import { latinToBanglaPronunciation, ayahBanglaPronunciation } from "../lib/banglaPronunciation";

export default function AyahRow({
  ayah,
  tajweedHtml,
  scriptMode,
  activeWordIndex,
  isActiveAyah,
  onPlayAyah,
  onPlayWord,
  showPronunciation = true,
  showMeaning = true,
  isPlaying = false,
  isPaused = false,
  surahNameBn = "",
  href = "",
  fontScale = 1,
}) {
  const [bookmark, setBookmark] = useState(null);
  useEffect(() => {
    const sync = () => setBookmark(loadBookmarks().find((b) => b.verseKey === ayah.verseKey) || null);
    sync();
    return onBookmarksChange(sync);
  }, [ayah.verseKey]);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  async function toggleRecording() {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
    } catch {
      alert("মাইক্রোফোন অনুমতি পাওয়া যায়নি।");
    }
  }

  return (
    <div
      id={`ayah-${ayah.verseKey}`}
      className={`islamic-card reader-card ayah-anchor rounded-3xl border p-4 mb-3 ${
        isActiveAyah
          ? "is-active border-gold bg-gold-soft/30 dark:bg-teal/30"
          : "border-teal/20 dark:border-gold-soft/20"
      }`}
    >
      <span className="corner-motif corner-motif-left" aria-hidden="true">✦</span>
      <span className="corner-motif corner-motif-right" aria-hidden="true">✦</span>
      <div className="flex items-start justify-between gap-3">
        <span className="ayah-badge" aria-label={`আয়াত ${ayah.verseNumber}`}>{ayah.verseNumber}</span>

        {scriptMode === "tajweed" ? (
          <div
            className="arabic-text leading-loose flex-1 text-right"
            style={{ fontSize: `${1.875 * fontScale}rem` }}
            dangerouslySetInnerHTML={{ __html: tajweedHtml ? tajweedToHtml(tajweedHtml) : ayah.textIndopak }}
          />
        ) : (
          <div className="flex-1 flex flex-wrap justify-end gap-x-2 gap-y-2" dir="rtl">
            {ayah.words.map((w) => (
              <span key={w.position} className="flex flex-col items-center">
                <button
                  onClick={() => onPlayWord(w.position)}
                  style={{ fontSize: `${1.875 * fontScale}rem` }}
                  className={`word-btn arabic-text leading-loose rounded-lg px-1 ${
                    isActiveAyah && activeWordIndex === w.position
                      ? "bg-gold text-ink dark:bg-gold dark:text-ink"
                      : ""
                  }`}
                >
                  {w.textIndopak}
                </button>
                {showPronunciation && (
                  <span className="text-sm font-medium" dir="auto">
                    {latinToBanglaPronunciation(w.transliteration)}
                  </span>
                )}
                {showMeaning && w.meaningBn && (
                  <span className="text-[11px] opacity-60 max-w-[90px] text-center" dir="auto">
                    {w.meaningBn}
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {showPronunciation && (
        <p className="text-base mt-3" dir="auto">
          <span className="text-xs opacity-60">উচ্চারণ: </span>
          {ayahBanglaPronunciation(ayah.words)}
        </p>
      )}
      {showMeaning && (
        <p className="text-sm mt-1 opacity-90" dir="auto">
          <span className="text-xs opacity-60">অর্থ: </span>
          {ayah.translationHtml}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={onPlayAyah}
          className="px-3 py-1.5 rounded-full bg-teal text-parchment text-sm dark:bg-gold dark:text-ink"
        >
          {isPlaying ? "⏸ বিরতি দিন" : isPaused ? "▶ আবার চালান" : "▶ পুরো আয়াত শুনুন"}
        </button>
        <button
          onClick={toggleRecording}
          className={`px-3 py-1.5 rounded-full text-sm border ${
            recording ? "bg-red-500 text-white border-red-500" : "border-teal/40 dark:border-gold-soft/40"
          }`}
        >
          {recording ? "■ থামান" : "🎙 আমার কণ্ঠ রেকর্ড করুন"}
        </button>
        {recordedUrl && <audio controls src={recordedUrl} className="h-8" />}
        <button
          onClick={() => toggleBookmark({ verseKey: ayah.verseKey, verseNumber: ayah.verseNumber, surahNameBn, href })}
          className={`px-3 py-1.5 rounded-full text-sm border ${bookmark ? "bg-gold text-ink border-gold font-semibold" : "border-teal/40 dark:border-gold-soft/40"}`}
          aria-pressed={!!bookmark}
        >
          {bookmark ? "🔖 সেভ করা" : "🔖 সেভ করুন"}
        </button>
      </div>
      {bookmark && (
        <textarea
          value={bookmark.note}
          onChange={(e) => setBookmarkNote(ayah.verseKey, e.target.value)}
          placeholder="আমার নোট লিখুন…"
          rows={2}
          className="mt-3 w-full rounded-2xl border border-teal/30 dark:border-gold-soft/30 bg-white/70 dark:bg-white/5 px-3 py-2 text-sm outline-none focus:border-gold"
        />
      )}
    </div>
  );
}
