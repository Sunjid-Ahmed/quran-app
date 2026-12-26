import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchVerseByKey, fetchChapterMeta } from "../lib/quranApi";

// Verse references only — text/translation always fetched live from the
// verified API, never typed here. One per day, rotating by date.
const DAILY_KEYS = [
  "2:152", "94:5", "94:6", "65:3", "2:286", "13:28", "3:139", "40:60",
  "2:45", "14:7", "55:13", "93:5", "112:1", "2:186", "39:53", "65:2",
  "3:160", "8:46", "29:69", "2:153", "94:7", "93:11", "16:97", "57:4",
  "50:16", "2:255", "3:200", "41:30", "33:56", "18:10",
];

export default function DailyAyah() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const day = Math.floor(Date.now() / 86400000);
    const key = DAILY_KEYS[day % DAILY_KEYS.length];
    let active = true;
    Promise.all([fetchVerseByKey(key), fetchChapterMeta(Number(key.split(":")[0]))])
      .then(([verse, meta]) => active && setData({ verse, meta }))
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (!data) return null;
  const { verse, meta } = data;
  return (
    <Link
      href={`/quran/${meta.number}#ayah-${verse.verseKey}`}
      className="islamic-card card-hover rounded-3xl border border-gold/50 p-4 mb-4 block"
    >
      <span className="block text-xs opacity-70 mb-2">আজকের আয়াত · {meta.nameBn} {verse.verseNumber}</span>
      <span className="arabic-text block text-2xl leading-loose text-right" dir="rtl">{verse.textIndopak}</span>
      <span className="block text-sm mt-2" dir="auto">{verse.translationText}</span>
    </Link>
  );
}
