import { useState } from "react";

export default function QuizPlayer({ quiz, onFinish }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongIds, setWrongIds] = useState([]);

  const question = quiz[index];
  const isLast = index === quiz.length - 1;

  function choose(optionIndex) {
    if (selected !== null) return;
    setSelected(optionIndex);
    const isCorrect = optionIndex === question.correctIndex;
    if (isCorrect) setCorrectCount((c) => c + 1);
    else setWrongIds((w) => [...w, question.id]);
  }

  function next() {
    if (isLast) {
      onFinish(correctCount, quiz.length, wrongIds);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  }

  return (
    <div className="rounded-xl border border-teal/30 dark:border-gold-soft/30 p-5">
      <div className="text-xs opacity-60 mb-2">
        প্রশ্ন {index + 1} / {quiz.length}
      </div>
      <div className="progress-track mb-4">
        <div className="progress-fill" style={{ width: `${Math.round(((index + (selected !== null ? 1 : 0)) / quiz.length) * 100)}%` }} />
      </div>
      <div className="font-semibold mb-4 arabic-text text-xl text-left" dir="auto">
        {question.questionBn}
      </div>
      <div className="grid gap-2">
        {question.options.map((opt, i) => {
          const isChosen = selected === i;
          const isRight = i === question.correctIndex;
          let style = "border-teal/30 dark:border-gold-soft/30";
          if (selected !== null && isRight) style = "border-green-600 bg-green-50 dark:bg-green-900/30";
          else if (isChosen && !isRight) style = "border-red-500 bg-red-50 dark:bg-red-900/30";
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              className={`text-left px-4 py-2 rounded-lg border ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <button
          onClick={next}
          className="mt-4 px-4 py-2 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink text-sm"
        >
          {isLast ? "ফলাফল দেখুন" : "পরবর্তী প্রশ্ন"}
        </button>
      )}
    </div>
  );
}
