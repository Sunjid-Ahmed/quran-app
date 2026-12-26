import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProgress } from "../lib/syncProgress";
import { useAuth } from "../components/AuthContext";
import { qaidaLessons } from "../data/qaidaData";
import { loadLastRead } from "../lib/lastRead";
import { loadBookmarks, onBookmarksChange } from "../lib/bookmarks";
import DailyAyah from "../components/DailyAyah";
import ParaTarget from "../components/ParaTarget";

// Mosque dome + minaret silhouette along the hero's bottom edge,
// like the reference design. Pure SVG, darker teal on the gradient.
function MosqueSilhouette() {
  return (
    <svg className="hero-mosque" viewBox="0 0 720 90" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="rgba(0,95,71,.55)"
        d="M0 90 L0 74 L46 74 L46 58 L52 58 L52 44 L56 34 L60 44 L60 58 L66 58 L66 74 L118 74
           C118 56 132 48 146 42 L146 34 L150 26 L154 34 L154 42 C168 48 182 56 182 74 L236 74
           L236 62 L242 62 L242 40 L247 28 L252 40 L252 62 L258 62 L258 74 L300 74
           C300 48 324 34 352 26 L352 16 L360 6 L368 16 L368 26 C396 34 420 48 420 74 L462 74
           L462 62 L468 62 L468 40 L473 28 L478 40 L478 62 L484 62 L484 74 L538 74
           C538 56 552 48 566 42 L566 34 L570 26 L574 34 L574 42 C588 48 602 56 602 74 L654 74
           L654 58 L660 58 L660 44 L664 34 L668 44 L668 58 L674 58 L674 74 L720 74 L720 90 Z"
      />
      <path
        fill="rgba(0,95,71,.55)"
        d="M366 2 a7 7 0 1 0 6 11 a5.6 5.6 0 1 1 -6 -11 Z"
      />
    </svg>
  );
}

const iconProps = {
  width: 30, height: 30, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round",
  "aria-hidden": true,
};

function QaidaIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M9 7h7M9 11h5" />
    </svg>
  );
}

function AmmaIcon() {
  return (
    <svg {...iconProps}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      <path d="M17.5 3.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function QuranIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 6c-1.8-1.6-4.2-2.4-8-2.4v14.4c3.8 0 6.2.8 8 2.4 1.8-1.6 4.2-2.4 8-2.4V3.6c-3.8 0-6.2.8-8 2.4z" />
      <path d="M12 6v14.4" />
    </svg>
  );
}

export default function Home() {
  const [progress, setProgress] = useState(null);
  const [lastRead, setLastRead] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    setLastRead(loadLastRead());
    const syncBookmarks = () => setBookmarks(loadBookmarks());
    syncBookmarks();
    const offBookmarks = onBookmarksChange(syncBookmarks);
    let active = true;
    loadProgress(user?.id).then((p) => {
      if (active) setProgress(p);
    });
    return () => {
      active = false;
      offBookmarks();
    };
  }, [user?.id]);

  if (!progress) return null;

  const completed = progress.completedLessonIds.length;
  const total = qaidaLessons.length;

  return (
    <div>
      <div className="islamic-hero">
        <div className="hero-ornament text-lg" aria-hidden="true">✦ ✦ ✦</div>
        <h1 className="hero-title mb-2">Quran App</h1>
        <p className="hero-subtitle">আসসালামু আলাইকুম — ধাপে ধাপে কুরআন পড়া শিখুন, আজ থেকেই শুরু করি।</p>
        <span className="hero-chip">কায়দা → আম্মা পারা → সম্পূর্ণ কুরআন</span>
        <MosqueSilhouette />
      </div>

      <div className="hero-overlap-card">
        <div>
          <div className="text-sm opacity-70">ধারাবাহিক দিন (স্ট্রিক)</div>
          <div className="text-xl font-semibold">🔥 {progress.streak.count} দিন</div>
        </div>
        <div className="text-right">
          <div className="text-sm opacity-70">সম্পন্ন কায়দা পাঠ</div>
          <div className="text-xl font-semibold">
            {completed} / {total}
          </div>
        </div>
      </div>

      <DailyAyah />
      <ParaTarget />

      {lastRead && (
        <Link
          href={`${lastRead.href}#ayah-${lastRead.verseKey}`}
          className="islamic-card card-hover rounded-3xl border border-teal/30 dark:border-gold-soft/30 p-4 mb-4 flex items-center justify-between"
        >
          <span>
            <span className="block text-xs opacity-70">যেখানে ছিলেন সেখান থেকে পড়ুন</span>
            <span className="block font-semibold">{lastRead.nameBn} · আয়াত {lastRead.verseNumber}</span>
          </span>
          <span className="px-3 py-1.5 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink text-sm">▶ চালিয়ে যান</span>
        </Link>
      )}

      <div className="grid grid-cols-3 gap-3 stagger">
        <Link href="/qaida" className="module-card module-card-primary">
          <span className="module-icon"><QaidaIcon /></span>
          কায়দা
          <span className="module-card-sub">হরফ ও হরকত শিখুন</span>
        </Link>
        <Link href="/amma" className="module-card">
          <span className="module-icon"><AmmaIcon /></span>
          আম্মা পারা
          <span className="module-card-sub">ছোট সূরা পড়ুন ও শুনুন</span>
        </Link>
        <Link href="/quran" className="module-card">
          <span className="module-icon"><QuranIcon /></span>
          সম্পূর্ণ কুরআন
          <span className="module-card-sub">সূরা, বিষয় বা পারা অনুসারে</span>
        </Link>
      </div>

      {bookmarks.length > 0 && (
        <div className="mt-5">
          <h2 className="font-semibold mb-2">🔖 সেভ করা আয়াত</h2>
          <div className="grid gap-2">
            {bookmarks.map((b) => (
              <Link key={b.verseKey} href={`${b.href}#ayah-${b.verseKey}`}
                className="islamic-card card-hover rounded-2xl border border-teal/25 dark:border-gold-soft/25 p-3">
                <span className="font-semibold">{b.surahNameBn} · আয়াত {b.verseNumber}</span>
                {b.note && <span className="block text-sm opacity-70 mt-1">{b.note}</span>}
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
