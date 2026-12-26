import Link from "next/link";
import { useEffect, useState } from "react";

// Daily para target plan (e.g. Ramadan: 1 para/day for 30 days).
// Plan + completed days stored locally.
const KEY = "quran-para-target-v1";

function load() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

export default function ParaTarget() {
  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    setPlan(load());
  }, []);

  function save(next) {
    setPlan(next);
    try {
      if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
      else window.localStorage.removeItem(KEY);
    } catch {}
  }

  function start() {
    save({
      startDate: new Date().toISOString().slice(0, 10),
      totalDays: days,
      doneDays: [],
    });
  }

  if (!plan) {
    return (
      <div className="islamic-card rounded-3xl border border-teal/30 dark:border-gold-soft/30 p-4 mb-4">
        <div className="font-semibold mb-2">🌙 পারা পড়ার লক্ষ্য</div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex items-center gap-1">
            কত দিনে শেষ করবেন
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}
              className="border rounded px-2 py-1 bg-transparent">
              <option value={30}>৩০ দিন</option>
              <option value={15}>১৫ দিন</option>
              <option value={10}>১০ দিন</option>
              <option value={60}>৬০ দিন</option>
            </select>
          </label>
          <button onClick={start} className="px-4 py-1.5 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink font-semibold">
            শুরু করুন
          </button>
        </div>
      </div>
    );
  }

  const elapsed = Math.floor((Date.now() - new Date(plan.startDate).getTime()) / 86400000);
  const dayIndex = Math.min(elapsed, plan.totalDays - 1);
  const perDay = 30 / plan.totalDays;
  const fromJuz = Math.floor(dayIndex * perDay) + 1;
  const toJuz = Math.min(30, Math.ceil((dayIndex + 1) * perDay));
  const doneToday = plan.doneDays.includes(dayIndex);
  const finished = plan.doneDays.length >= plan.totalDays;

  return (
    <div className="islamic-card rounded-3xl border border-teal/30 dark:border-gold-soft/30 p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold">🌙 আজকের লক্ষ্য</span>
        <button onClick={() => save(null)} className="text-xs opacity-60 underline">নতুন করে শুরু</button>
      </div>
      {finished ? (
        <p className="text-sm">🎉 আলহামদুলিল্লাহ! পুরো কুরআন শেষ হয়েছে।</p>
      ) : (
        <>
          <p className="text-sm mb-2">
            দিন {dayIndex + 1} / {plan.totalDays} · পারা {fromJuz}{toJuz > fromJuz ? `–${toJuz}` : ""}
          </p>
          <div className="progress-track mb-3">
            <div className="progress-fill" style={{ width: `${Math.round((plan.doneDays.length / plan.totalDays) * 100)}%` }} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/quran/juz/${fromJuz}`}
              className="px-4 py-1.5 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink text-sm font-semibold">
              ▶ পারা {fromJuz} পড়ুন
            </Link>
            <button
              onClick={() => save({
                ...plan,
                doneDays: doneToday
                  ? plan.doneDays.filter((d) => d !== dayIndex)
                  : [...plan.doneDays, dayIndex],
              })}
              className={`px-4 py-1.5 rounded-full text-sm border ${doneToday ? "bg-gold text-ink border-gold font-semibold" : "border-teal/40 dark:border-gold-soft/40"}`}
            >
              {doneToday ? "✓ আজকের পড়া শেষ" : "আজকের পড়া শেষ হলে টিক দিন"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
