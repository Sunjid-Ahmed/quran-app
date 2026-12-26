import { useState } from "react";

// Qaida completion certificate, drawn on canvas and downloaded as PNG.
export default function Certificate({ completed, total }) {
  const [name, setName] = useState("");

  if (completed < total) return null;

  function download() {
    const canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 990;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 1400, 990);
    grad.addColorStop(0, "#00c389");
    grad.addColorStop(1, "#007a5c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1400, 990);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(50, 50, 1300, 890);
    ctx.strokeStyle = "#007a5c";
    ctx.lineWidth = 4;
    ctx.strokeRect(80, 80, 1240, 830);
    ctx.textAlign = "center";
    ctx.fillStyle = "#007a5c";
    ctx.font = "bold 64px sans-serif";
    ctx.fillText("Quran App", 700, 230);
    ctx.font = "40px sans-serif";
    ctx.fillStyle = "#333333";
    ctx.fillText("কায়দা সম্পন্নের সনদ", 700, 330);
    ctx.font = "bold 72px sans-serif";
    ctx.fillStyle = "#005f47";
    ctx.fillText(name.trim() || "শিক্ষার্থী", 700, 500);
    ctx.font = "34px sans-serif";
    ctx.fillStyle = "#333333";
    ctx.fillText(`সফলভাবে কায়দার সব ${total}টি পাঠ সম্পন্ন করেছেন`, 700, 600);
    ctx.font = "28px sans-serif";
    ctx.fillStyle = "#666666";
    ctx.fillText(new Date().toLocaleDateString("bn-BD"), 700, 700);
    ctx.fillText("Developed By : Sunjid Ahmed", 700, 830);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "quran-app-certificate.png";
    a.click();
  }

  return (
    <div className="islamic-card rounded-3xl border border-gold/60 p-4 mb-4">
      <div className="font-bold mb-2">🎓 অভিনন্দন! কায়দার সব পাঠ সম্পন্ন</div>
      <div className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="সনদে আপনার নাম"
          className="flex-1 min-w-[180px] rounded-full border border-teal/30 dark:border-gold-soft/30 bg-white/70 dark:bg-white/5 px-4 py-2 text-sm outline-none focus:border-gold"
        />
        <button onClick={download} className="px-4 py-2 rounded-full bg-teal text-parchment dark:bg-gold dark:text-ink text-sm font-semibold">
          সনদ ডাউনলোড করুন
        </button>
      </div>
    </div>
  );
}
