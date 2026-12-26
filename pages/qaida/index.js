import Link from "next/link";
import { useEffect, useState } from "react";
import { qaidaLessons } from "../../data/qaidaData";
import { loadProgress, isLessonUnlocked } from "../../lib/syncProgress";
import { useAuth } from "../../components/AuthContext";
import Certificate from "../../components/Certificate";

export default function QaidaList() {
  const [progress, setProgress] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    loadProgress(user?.id).then((p) => {
      if (active) setProgress(p);
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  if (!progress) return null;

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">কায়দা — পাঠসমূহ</h1>
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span>সার্বিক অগ্রগতি</span>
          <span className="font-semibold">{progress.completedLessonIds.length} / {qaidaLessons.length} পাঠ</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${Math.round((progress.completedLessonIds.length / qaidaLessons.length) * 100)}%` }} />
        </div>
      </div>
      <Certificate completed={progress.completedLessonIds.length} total={qaidaLessons.length} />
      <div className="grid gap-3 stagger">
        {qaidaLessons.map((lesson) => {
          const unlocked = isLessonUnlocked(progress, lesson.id);
          const done = progress.completedLessonIds.includes(lesson.id);
          const score = progress.scores[lesson.id];
          return (
            <div
              key={lesson.id}
              className={`islamic-card card-hover rounded-2xl border p-4 flex items-center justify-between ${
                unlocked
                  ? "border-teal/30 dark:border-gold-soft/30"
                  : "border-teal/10 dark:border-gold-soft/10 opacity-50"
              }`}
            >
              <div>
                <div className="font-semibold">{lesson.titleBn}</div>
                <div className="text-xs opacity-60">
                  {lesson.lines.length} টি লাইন
                  {score ? ` · স্কোর ${score.correct}/${score.total}` : ""}
                </div>
              </div>
              {unlocked ? (
                <Link
                  href={`/qaida/${lesson.id}`}
                  className="px-3 py-1.5 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink text-sm"
                >
                  {done ? "পুনরায় দেখুন" : "শুরু করুন"}
                </Link>
              ) : (
                <span className="text-xs">🔒 লক করা</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
