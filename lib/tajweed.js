// AlQuran Cloud "quran-tajweed" edition returns bracket markup like
// [h:8078[ٱ] or [q[د] — convert each code to a coloured span.
// Codes: h hamzat wasl, s silent, l lam shamsiyyah, n/p/m/o madda,
// q qalqalah, c/f ikhafa, w/a/u/d/b idgham, i iqlab, g ghunnah.
export function tajweedToHtml(text) {
  if (!text) return "";
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped.replace(
    /\[([a-z])(?::\d+)?\[([^\]]*)\]/g,
    '<span class="tj tj-$1">$2</span>'
  );
}
